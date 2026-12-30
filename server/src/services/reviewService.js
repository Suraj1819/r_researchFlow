import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

const FACULTY_ROLES = ['faculty', 'reviewer', 'coordinator', 'admin'];
const ADMIN_ROLES = ['coordinator', 'admin'];

const REVIEWABLE_STATUSES = [
  'submitted',
  'under_review',
  'changes_requested',
];

const DASHBOARD_STATUSES = [...REVIEWABLE_STATUSES, 'approved', 'rejected'];

// Reuse the review notification types already written by this service.
// A notification failure must not turn a saved review into a failed API request.
const uniqueRecipients = ids => [...new Set(ids.filter(Boolean))];
const stableReviewValue = value => JSON.stringify(value ?? null, (key, item) =>
  item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(k => [k, item[k]]))
    : item
);

async function activeReviewTeam(project) {
  try {
    const { data, error } = await supabaseAdmin.from('project_members')
      .select('student_id').eq('project_id', project.id).eq('membership_status', 'active');
    if (error) throw error;
    return uniqueRecipients([project.created_by, ...(data || []).map(member => member.student_id)]);
  } catch (error) {
    console.warn('[review notification members]', error?.code || error?.message);
    // The owner is already known from the authorized project lookup.
    return uniqueRecipients([project.created_by]);
  }
}

async function insertReviewNotifications(rows) {
  for (let offset = 0; offset < rows.length; offset += 200) {
    try {
      const { error } = await supabaseAdmin.from('notifications').insert(rows.slice(offset, offset + 200));
      if (error) throw error;
    } catch (error) {
      console.warn('[review notifications]', error?.code || error?.message);
    }
  }
}

const reviewDecisionLabels = {
  approved: ['Project approved', 'approved your project'],
  rejected: ['Project rejected', 'rejected your project'],
  changes_requested: ['Changes requested', 'requested changes to your project'],
};

async function notifyReviewDecision(project, review, reviewerId, profile) {
  const decision = review.decision;
  const labels = reviewDecisionLabels[decision];
  if (!labels || project.visibility !== 'faculty') return;
  const recipients = (await activeReviewTeam(project)).filter(id => id !== reviewerId);
  const facultyName = typeof profile?.full_name === 'string' && profile.full_name.trim()
    ? profile.full_name.trim() : 'Faculty';
  const feedback = [review.overall_comment, review.requested_changes].filter(Boolean).join(' — ');
  // Keep the full text in project_reviews; notification stores a small preview.
  const preview = feedback.replace(/\s+/g, ' ').trim();
  const shortPreview = preview.length > 220 ? preview.slice(0, 217) + '…' : preview;
  const isFeedbackUpdate = project.status === 'changes_requested' && decision === 'changes_requested';
  const title = isFeedbackUpdate ? 'Faculty feedback updated' : labels[0];
  const summary = (project.title || 'Your project') + ' — ' + facultyName + ' ' +
    (isFeedbackUpdate ? 'updated the requested changes' : labels[1]) + '.';
  const message = [summary, shortPreview, preview ? 'Open the project review for full feedback.' : ''].filter(Boolean).join(' ');
  await insertReviewNotifications(recipients.map(recipient_id => ({
    recipient_id, type: 'review_' + decision, title, message, project_id: project.id,
    metadata: {
      event: isFeedbackUpdate ? 'faculty_feedback_updated' : 'review_' + decision,
      review_id: review.id, decision, revision: review.revision ?? project.current_revision ?? 1,
      reviewer_id: reviewerId, faculty_name: facultyName, previous_status: project.status,
      status: decision, has_feedback: Boolean(preview),
    },
  })));
}

async function notifyReviewResubmission(project, actorId, revision) {
  if (project.visibility !== 'faculty') return;
  const team = await activeReviewTeam(project);
  const faculty = Array.isArray(project.assigned_faculty_ids) ? project.assigned_faculty_ids : [];
  const recipients = uniqueRecipients([...faculty, ...team]).filter(id => id !== actorId);
  const facultySet = new Set(faculty);
  await insertReviewNotifications(recipients.map(recipient_id => ({
    recipient_id, project_id: project.id,
    type: facultySet.has(recipient_id) ? 'project' : 'project_update',
    title: 'Project resubmitted',
    message: (project.title || 'Project') + ' — Revision ' + revision + ' has been resubmitted for faculty review.',
    metadata: { event: 'project_resubmitted', revision, actor_id: actorId,
      previous_status: 'changes_requested', status: 'submitted' },
  })));
}

function assertFaculty(profile) {
  if (!profile || !FACULTY_ROLES.includes(profile.role)) {
    throw AppError(403, 'FORBIDDEN', 'Faculty access required');
  }
}

function assertAdmin(profile) {
  if (!profile || !ADMIN_ROLES.includes(profile.role)) {
    throw AppError(403, 'FORBIDDEN', 'Administrator access required');
  }
}

function throwQueryError(error, code, message) {
  if (error) {
    console.error(`[reviewService:${code}]`, error);
    throw AppError(500, code, message);
  }
}

async function getProjectForReview(projectId) {
  const { data: project, error } = await supabaseAdmin
    .from('projects')
    .select('id, title, status, created_by, current_revision, visibility, assigned_faculty_ids')
    .eq('id', projectId)
    .maybeSingle();

  throwQueryError(error, 'QUERY_FAILED', 'Failed to load project');

  if (!project) {
    throw AppError(404, 'NOT_FOUND', 'Project not found');
  }

  return project;
}

function assertAssigned(project, userId, profile) {
  if (
    project.visibility !== 'faculty' ||
    (profile.role !== 'admin' && !(project.assigned_faculty_ids || []).includes(userId))
  ) {
    throw AppError(403, 'FORBIDDEN', 'This project is not assigned to you');
  }
}

export async function getReviewQueue(profile, { status, reviewerId } = {}) {
  assertFaculty(profile);

  if (status && status !== 'all' && !DASHBOARD_STATUSES.includes(status)) {
    throw AppError(400, 'VALIDATION_ERROR', 'Invalid review queue status');
  }

  const includeDecisions = status === 'all';
  const statuses = includeDecisions
    ? DASHBOARD_STATUSES
    : status
      ? [status]
      : REVIEWABLE_STATUSES;

  function buildQuery() {
    let query = supabaseAdmin
      .from('projects')
      .select(`
        id,
        project_code,
        title,
        short_description,
        project_type,
        status,
        submitted_at,
        updated_at,
        current_revision,
        created_by,
        creator:profiles!projects_created_by_fkey(id, full_name),
        category:project_categories(id, name)${includeDecisions ? `,
        latest_reviews:project_reviews(id, revision, decision, overall_comment, created_at)` : ''}
      `)
      .in('status', statuses)
      .eq('visibility', 'faculty');

    if (profile.role !== 'admin') {
      query = query.contains('assigned_faculty_ids', [reviewerId]);
    }

    if (reviewerId) {
      query = query.neq('created_by', reviewerId);
    }

    return includeDecisions
      ? query
          .order('id', { ascending: true })
          .order('created_at', { referencedTable: 'latest_reviews', ascending: false })
          .order('id', { referencedTable: 'latest_reviews', ascending: false })
          .limit(1, { referencedTable: 'latest_reviews' })
      : query.order('submitted_at', { ascending: true });
  }

  if (!includeDecisions) {
    const { data, error } = await buildQuery();
    throwQueryError(error, 'QUERY_FAILED', 'Failed to load review queue');
    return data || [];
  }

  const projects = [];
  const pageSize = 500;
  let lastId;

  while (true) {
    let query = buildQuery().limit(pageSize);
    if (lastId) query = query.gt('id', lastId);

    const { data, error } = await query;
    throwQueryError(error, 'QUERY_FAILED', 'Failed to load review queue');
    if (!data?.length) break;

    for (const { latest_reviews, ...project } of data) {
      const review = latest_reviews?.[0];
      if (
        project.status === 'rejected' &&
        review?.decision === 'rejected' &&
        review.revision === (project.current_revision || 1)
      ) {
        project.latest_rejection = {
          overall_comment: review.overall_comment,
          created_at: review.created_at,
        };
      }
      projects.push(project);
    }
    lastId = data[data.length - 1].id;
  }

  return projects.sort(
    (a, b) =>
      (Date.parse(b.updated_at || b.submitted_at) || 0) -
      (Date.parse(a.updated_at || a.submitted_at) || 0),
  );
}

export async function getProjectReviews(projectId, userId, profile) {
  const isFaculty = profile && FACULTY_ROLES.includes(profile.role);

  if (isFaculty) {
    assertAssigned(await getProjectForReview(projectId), userId, profile);
  } else {
    const { data: member, error: memberError } = await supabaseAdmin
      .from('project_members')
      .select('id')
      .eq('project_id', projectId)
      .eq('student_id', userId)
      .eq('membership_status', 'active')
      .maybeSingle();

    throwQueryError(memberError, 'QUERY_FAILED', 'Failed to verify project membership');

    if (!member) {
      throw AppError(403, 'FORBIDDEN', 'Access denied');
    }
  }

  const { data, error } = await supabaseAdmin
    .from('project_reviews')
    .select(`
      *,
      reviewer:profiles!project_reviews_reviewer_id_fkey(id, full_name),
      rubric:review_rubrics(id, name, criteria)
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  throwQueryError(error, 'QUERY_FAILED', 'Failed to load reviews');

  return data || [];
}

export async function submitReview(projectId, reviewerId, profile, payload) {
  assertFaculty(profile);

  const project = await getProjectForReview(projectId);
  assertAssigned(project, reviewerId, profile);

  if (project.created_by === reviewerId) {
    throw AppError(403, 'FORBIDDEN', 'You cannot review your own project');
  }

  if (!REVIEWABLE_STATUSES.includes(project.status)) {
    throw AppError(400, 'INVALID_STATE', 'Project is not under review');
  }

  const decision = payload.decision;

  if (!['changes_requested', 'approved', 'rejected'].includes(decision)) {
    throw AppError(400, 'VALIDATION_ERROR', 'Invalid decision');
  }

  const overallComment = payload.overall_comment?.trim() || null;
  const requestedChanges = payload.requested_changes?.trim() || null;

  if (decision === 'changes_requested' && !requestedChanges) {
    throw AppError(400, 'VALIDATION_ERROR', 'Please specify the changes required');
  }

  if (
    (overallComment && overallComment.length > 5000) ||
    (requestedChanges && requestedChanges.length > 5000)
  ) {
    throw AppError(400, 'VALIDATION_ERROR', 'Review feedback must not exceed 5000 characters');
  }

  const scores = payload.scores || {};

  for (const [key, value] of Object.entries(scores)) {
    if (!key.trim() || typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw AppError(400, 'VALIDATION_ERROR', 'Invalid rubric scores');
    }
  }

  if (payload.rubric_id) {
    const { data: rubric, error: rubricError } = await supabaseAdmin
      .from('review_rubrics')
      .select('id, criteria')
      .eq('id', payload.rubric_id)
      .eq('is_active', true)
      .maybeSingle();

    throwQueryError(rubricError, 'QUERY_FAILED', 'Failed to validate review rubric');

    if (!rubric) {
      throw AppError(400, 'VALIDATION_ERROR', 'The selected rubric is unavailable');
    }

    const criteria = Array.isArray(rubric.criteria) ? rubric.criteria : [];

    for (const criterion of criteria) {
      const key = criterion?.key;
      const maxScore = Number(criterion?.max_score);

      if (!key || !Number.isFinite(maxScore) || maxScore < 0) {
        throw AppError(400, 'INVALID_RUBRIC', 'The configured rubric contains invalid criteria');
      }

      if (
        !Object.prototype.hasOwnProperty.call(scores, key) ||
        !Number.isFinite(scores[key]) ||
        scores[key] < 0 ||
        scores[key] > maxScore
      ) {
        throw AppError(
          400,
          'VALIDATION_ERROR',
          `A valid score is required for "${criterion.label || key}"`,
        );
      }
    }

    const validKeys = new Set(criteria.map((criterion) => criterion.key));

    if (Object.keys(scores).some((key) => !validKeys.has(key))) {
      throw AppError(
        400,
        'VALIDATION_ERROR',
        'Scores contain criteria that do not belong to this rubric',
      );
    }
  }

  // A repeated save of the exact same latest feedback is idempotent. Do not
  // create another review row or notification for an unchanged revision.
  if (project.status === 'changes_requested' && decision === 'changes_requested') {
    const { data: latest, error: latestError } = await supabaseAdmin.from('project_reviews')
      .select('*').eq('project_id', projectId).eq('revision', project.current_revision || 1)
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .limit(1).maybeSingle();
    if (latestError) console.warn('[review duplicate check]', latestError.code || latestError.message);
    if (!latestError && latest?.reviewer_id === reviewerId && latest.decision === decision &&
      (latest.overall_comment || null) === overallComment &&
      (latest.requested_changes || null) === requestedChanges &&
      (latest.rubric_id || null) === (payload.rubric_id || null) &&
      stableReviewValue(latest.scores || {}) === stableReviewValue(scores)) {
      return latest;
    }
  }

  const { data: review, error: reviewError } = await supabaseAdmin
    .from('project_reviews')
    .insert({
      project_id: projectId,
      reviewer_id: reviewerId,
      revision: project.current_revision || 1,
      decision,
      overall_comment: overallComment,
      rubric_id: payload.rubric_id || null,
      scores,
      requested_changes: decision === 'changes_requested' ? requestedChanges : null,
    })
    .select()
    .single();

  if (reviewError) {
    console.error('[submitReview]', reviewError);
    throw AppError(500, 'CREATE_FAILED', 'Failed to save review');
  }

  const newStatus =
    decision === 'approved'
      ? 'approved'
      : decision === 'rejected'
        ? 'rejected'
        : 'changes_requested';

  let statusWrite = supabaseAdmin.from('projects')
    .update({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)
    .eq('status', project.status)
    .eq('visibility', 'faculty');
  if (profile.role !== 'admin') statusWrite = statusWrite.contains('assigned_faculty_ids', [reviewerId]);
  statusWrite = project.current_revision == null
    ? statusWrite.is('current_revision', null)
    : statusWrite.eq('current_revision', project.current_revision);
  const { data: updatedProject, error: statusError } = await statusWrite.select('id').maybeSingle();

  if (statusError || !updatedProject) {
    console.error('[submitReview:status]', statusError);
    throw AppError(
      500,
      'UPDATE_FAILED',
      'Review was saved, but the project status could not be updated. Refresh and verify the project before retrying.',
    );
  }

  // Only send after both the review and project status have been saved.
  await notifyReviewDecision(project, review, reviewerId, profile);

  const { error: auditError } = await supabaseAdmin.from('audit_logs').insert({
    actor_id: reviewerId,
    action: `review.${decision}`,
    entity_type: 'project',
    entity_id: projectId,
    metadata: {
      review_id: review.id,
    },
  });

  if (auditError) {
    console.warn('[submitReview:audit]', auditError.message);
  }

  return review;
}

export async function resubmitProject(projectId, userId) {
  const project = await getProjectForReview(projectId);

  if (project.created_by !== userId) {
    throw AppError(403, 'FORBIDDEN', 'Only the leader can resubmit');
  }

  if (project.status !== 'changes_requested' || project.visibility !== 'faculty') {
    throw AppError(400, 'INVALID_STATE', 'Project is not in changes_requested state or is not faculty-visible');
  }

  const nextRevision = (project.current_revision || 1) + 1;

  const { error: revisionError } = await supabaseAdmin
    .from('project_revisions')
    .insert({
      project_id: projectId,
      revision_number: nextRevision,
      submitted_by: userId,
      notes: 'Resubmission after changes requested',
    });

  throwQueryError(revisionError, 'CREATE_FAILED', 'Failed to create project revision');

  let resubmitWrite = supabaseAdmin.from('projects')
    .update({
      status: 'submitted',
      current_revision: nextRevision,
      submitted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)
    .eq('created_by', userId)
    .eq('visibility', 'faculty')
    .eq('status', 'changes_requested');
  resubmitWrite = project.current_revision == null
    ? resubmitWrite.is('current_revision', null)
    : resubmitWrite.eq('current_revision', project.current_revision);
  const { data: updated, error: updateError } = await resubmitWrite.select().maybeSingle();

  throwQueryError(updateError, 'UPDATE_FAILED', 'Failed to resubmit project');

  if (!updated) {
    throw AppError(
      409,
      'INVALID_STATE',
      'Project status changed before resubmission. Refresh and try again.',
    );
  }

  // Direct review resubmission is a separate route from projectService.submitProject.
  // Only the successful state transition above sends this notification.
  await notifyReviewResubmission(updated, userId, nextRevision);

  const { error: auditError } = await supabaseAdmin.from('audit_logs').insert({
    actor_id: userId,
    action: 'project.resubmitted',
    entity_type: 'project',
    entity_id: projectId,
    metadata: {
      revision: nextRevision,
    },
  });

  if (auditError) {
    console.warn('[resubmitProject:audit]', auditError.message);
  }

  return updated;
}

export async function listRubrics() {
  const { data, error } = await supabaseAdmin
    .from('review_rubrics')
    .select('*')
    .eq('is_active', true)
    .order('is_default', { ascending: false });

  throwQueryError(error, 'QUERY_FAILED', 'Failed to load review rubrics');

  return data || [];
}

// ─── Ideas ─────────────────────────────────────────────────

export async function listIdeas({ publishedOnly = true } = {}) {
  let query = supabaseAdmin
    .from('project_ideas')
    .select('*, category:project_categories(id, name)')
    .order('created_at', { ascending: false });

  if (publishedOnly) {
    query = query.eq('is_published', true);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[listIdeas]', error);
    return [];
  }

  return data || [];
}

export async function getIdea(id) {
  const { data, error } = await supabaseAdmin
    .from('project_ideas')
    .select('*, category:project_categories(id, name)')
    .eq('id', id)
    .maybeSingle();

  throwQueryError(error, 'QUERY_FAILED', 'Failed to load project idea');

  if (!data) {
    throw AppError(404, 'NOT_FOUND', 'Idea not found');
  }

  return data;
}

async function resolveCategoryId(payload) {
  if (payload.category_id) return payload.category_id;
  const name = payload.category_name?.trim();
  if (!name) return null;

  const { data } = await supabaseAdmin
    .from('project_categories')
    .select('id')
    .ilike('name', name)
    .maybeSingle();

  return data?.id || null;
}

export async function createIdea(authorId, profile, payload) {
  const categoryId = await resolveCategoryId(payload);

  const insertRow = {
    title: payload.title,
    problem_statement: payload.problem_statement || null,
    description: payload.description || null,
    suggested_features: payload.suggested_features || [],
    recommended_technologies: payload.recommended_technologies || [],
    difficulty: payload.difficulty || 'medium',
    estimated_duration: payload.estimated_duration || null,
    expected_outcome: payload.expected_outcome || null,
    category_id: categoryId,
    author_id: authorId,
    is_published: Boolean(payload.is_published),
  };

  if (payload.branch) insertRow.branch = payload.branch;
  if (Array.isArray(payload.branches) && payload.branches.length) {
    insertRow.branches = payload.branches;
  }
  if (payload.department_id) insertRow.department_id = payload.department_id;
  if (Array.isArray(payload.department_ids) && payload.department_ids.length) {
    insertRow.department_ids = payload.department_ids;
  }
  if (payload.target_track) insertRow.target_track = payload.target_track;
  if (payload.evaluation_criteria) {
    insertRow.evaluation_criteria = payload.evaluation_criteria;
  }

  const { data, error } = await supabaseAdmin
    .from('project_ideas')
    .insert(insertRow)
    .select()
    .single();

  throwQueryError(error, 'CREATE_FAILED', 'Failed to create project idea');

  return data;
}

export async function deleteIdea(ideaId, userId, profile) {
  const idea = await getIdea(ideaId);
  const isAdmin = Boolean(profile && ADMIN_ROLES.includes(profile.role));

  if (!isAdmin && idea.author_id !== userId) {
    throw AppError(403, 'FORBIDDEN', 'Only the author can delete this idea');
  }

  const { error } = await supabaseAdmin
    .from('project_ideas')
    .delete()
    .eq('id', ideaId);

  throwQueryError(error, 'DELETE_FAILED', 'Failed to delete project idea');
}

export async function useIdeaAsDraft(ideaId, userId) {
  const idea = await getIdea(ideaId);

  if (!idea.is_published) {
    throw AppError(404, 'NOT_FOUND', 'Idea not found');
  }

  const code = `RF-${new Date().getFullYear()}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;

  const { data: project, error } = await supabaseAdmin
    .from('projects')
    .insert({
      project_code: code,
      title: idea.title,
      short_description: (idea.description || '').slice(0, 500) || idea.title,
      problem_statement: idea.problem_statement,
      objectives: idea.suggested_features || [],
      project_type: 'major',
      ownership_mode: 'team',
      category_id: idea.category_id,
      stage: 'idea',
      duration_min_months: 3,
      duration_max_months: 6,
      visibility: 'team',
      status: 'draft',
      created_by: userId,
    })
    .select()
    .single();

  throwQueryError(error, 'CREATE_FAILED', 'Failed to create draft from idea');

  const { error: memberError } = await supabaseAdmin
    .from('project_members')
    .insert({
      project_id: project.id,
      student_id: userId,
      team_role: 'leader',
      membership_status: 'active',
      accepted_at: new Date().toISOString(),
    });

  throwQueryError(
    memberError,
    'CREATE_FAILED',
    'Project was created but the project membership could not be created',
  );

  return project;
}

// ─── Admin stats ───────────────────────────────────────────

export async function getCoordinatorStats(profile) {
  assertAdmin(profile);
  const projectScope = (query) =>
    profile.role === 'admin'
      ? query
      : query
          .contains('assigned_faculty_ids', [profile.id])
          .eq('visibility', 'faculty');

  const { count: total, error: totalError } = await projectScope(
    supabaseAdmin.from('projects').select('id', { count: 'exact', head: true }),
  );

  throwQueryError(totalError, 'QUERY_FAILED', 'Failed to load project statistics');

  const statuses = [
    'draft',
    'awaiting_members',
    'submitted',
    'under_review',
    'changes_requested',
    'approved',
    'rejected',
    'archived',
  ];

  const counts = {};

  for (const status of statuses) {
    const { count, error } = await projectScope(
      supabaseAdmin
        .from('projects')
        .select('id', { count: 'exact', head: true })
        .eq('status', status),
    );

    throwQueryError(error, 'QUERY_FAILED', `Failed to count ${status} projects`);

    counts[status] = count || 0;
  }

  const { count: students, error: studentsError } = await supabaseAdmin
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'student');

  throwQueryError(studentsError, 'QUERY_FAILED', 'Failed to count students');

  const { count: faculty, error: facultyError } = await supabaseAdmin
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .in('role', ['faculty', 'reviewer']);

  throwQueryError(facultyError, 'QUERY_FAILED', 'Failed to count faculty');

  const { data: recent, error: recentError } = await projectScope(
    supabaseAdmin
      .from('projects')
      .select(`
        id,
        project_code,
        title,
        status,
        submitted_at,
        updated_at,
        created_at,
        creator:profiles!projects_created_by_fkey(id, full_name),
        category:project_categories(id, name)
      `)
      .order('updated_at', { ascending: false })
      .limit(12),
  );

  throwQueryError(recentError, 'QUERY_FAILED', 'Failed to load recent projects');

  const { data: queue, error: queueError } = await projectScope(
    supabaseAdmin
      .from('projects')
      .select(`
        id,
        project_code,
        title,
        status,
        submitted_at,
        creator:profiles!projects_created_by_fkey(id, full_name),
        category:project_categories(id, name)
      `)
      .in('status', REVIEWABLE_STATUSES)
      .order('submitted_at', { ascending: true })
      .limit(20),
  );

  throwQueryError(queueError, 'QUERY_FAILED', 'Failed to load review queue');

  return {
    total_projects: total || 0,
    by_status: counts,
    active:
      (counts.draft || 0) +
      (counts.awaiting_members || 0) +
      (counts.under_review || 0) +
      (counts.changes_requested || 0),
    awaiting_review: (counts.submitted || 0) + (counts.under_review || 0),
    students: students || 0,
    faculty: faculty || 0,
    recent_projects: recent || [],
    review_queue: queue || [],
  };
}

export async function listCategories() {
  const { data, error } = await supabaseAdmin
    .from('project_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');

  throwQueryError(error, 'QUERY_FAILED', 'Failed to load project categories');

  return data || [];
}