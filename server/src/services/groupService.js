import { randomUUID } from 'node:crypto';
import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

const STAFF_ROLES = ['faculty', 'reviewer', 'coordinator', 'admin'];

function assertStaff(profile) {
  if (!profile || !STAFF_ROLES.includes(profile.role)) {
    throw AppError(403, 'FORBIDDEN', 'Faculty or coordinator role required');
  }
}

function canManageGroup(group, userId, profile) {
  return Boolean(
    group && userId && STAFF_ROLES.includes(profile?.role) &&
    (group.created_by === userId || profile.role === 'admin')
  );
}

/* -------------------------------------------------------
   Strict 4-Field Academic Matching Helpers
   (Branch + Semester + Session + Academic Year)
------------------------------------------------------- */

function normalizeBranch(v) {
  return String(v || '').trim().toUpperCase();
}

function normalizeSemester(v) {
  const m = String(v || '').match(/([1-8])/);
  return m ? m[1] : String(v || '').trim();
}

/* 4th Year and Final Year are treated as identical */
function normalizeYear(v) {
  const s = String(v || '').trim().toLowerCase();
  if (!s) return '';
  if (s.startsWith('1') || s.includes('first')) return '1st_year';
  if (s.startsWith('2') || s.includes('second')) return '2nd_year';
  if (s.startsWith('3') || s.includes('third')) return '3rd_year';
  if (
    s === '4' ||
    s.startsWith('4th') ||
    s.includes('fourth') ||
    s.includes('final')
  ) {
    return 'final_4th_year';
  }
  return s;
}

function isYearLabelString(v) {
  const s = String(v || '').trim().toLowerCase();
  if (!s) return false;
  return (
    s.includes('year') ||
    s.includes('final') ||
    ['1st', '2nd', '3rd', '4th', '1', '2', '3', '4'].includes(s)
  );
}

/* Canonical session key so "23-27", "2023-27", and "2023-2027" match cleanly */
function normalizeSession(raw) {
  const trimmed = String(raw || '').trim().toLowerCase();
  if (!trimmed || isYearLabelString(trimmed)) return '';
  const nums = trimmed.match(/\d{2,4}/g);
  if (nums && nums.length >= 2) {
    const startYear = nums[0].length === 2 ? `20${nums[0]}` : nums[0];
    const endYear = nums[1].length === 2 ? `20${nums[1]}` : nums[1];
    return `${startYear}-${endYear}`;
  }
  return trimmed.replace(/\s+/g, '');
}

function isStudentEligibleForGroup(studentProfile, group) {
  if (studentProfile?.role !== 'student' || !group) return false;

  // 1. Exact Branch Match (e.g. CSE == CSE, CE != CSE)
  const sBranch = normalizeBranch(studentProfile.branch);
  const gBranch = normalizeBranch(group.branch);
  if (!sBranch || !gBranch || sBranch !== gBranch) return false;

  // 2. Exact Semester Match (e.g. Semester 7 != Semester 8)
  const sSem = normalizeSemester(studentProfile.semester);
  const gSem = normalizeSemester(group.semester);
  if (!sSem || !gSem || sSem !== gSem) return false;

  // 3. Exact Academic Year Match (4th Year == Final Year)
  const rawGroupYear =
    group.academic_year ||
    (isYearLabelString(group.session_year) ? group.session_year : '');
  const gYear = normalizeYear(rawGroupYear);
  const sYear = normalizeYear(studentProfile.academic_year);
  if (!sYear || !gYear || sYear !== gYear) return false;

  // 4. Exact Session Match
  // If group has a batch session (e.g. "2023-27"), student's session_year must match it.
  // If legacy group stored "Final Year" / "4th Year" in session_year, match against student's academic_year/session_year.
  if (isYearLabelString(group.session_year)) {
    const gSessionYear = normalizeYear(group.session_year);
    const sSessionOrAcademicYear = normalizeYear(
      isYearLabelString(studentProfile.session_year)
        ? studentProfile.session_year
        : studentProfile.academic_year
    );
    if (!sSessionOrAcademicYear || sSessionOrAcademicYear !== gSessionYear) {
      return false;
    }
  } else {
    const gSession = normalizeSession(group.session_year);
    const sSession = normalizeSession(studentProfile.session_year);
    if (!sSession || !gSession || sSession !== gSession) {
      return false;
    }
  }

  return true;
}

async function getGroupForManagement(groupId, userId, profile) {
  assertStaff(profile);

  const { data: group, error } = await supabaseAdmin
    .from('submission_groups')
    .select('*')
    .eq('id', groupId)
    .maybeSingle();

  if (error) {
    console.error('[getGroupForManagement]', error);
    throw AppError(500, 'QUERY_FAILED', 'Failed to load group');
  }

  if (!group) {
    throw AppError(404, 'NOT_FOUND', 'Group not found');
  }

  if (!canManageGroup(group, userId, profile)) {
    throw AppError(
      403,
      'FORBIDDEN',
      'Only the group creator or an admin can manage this group'
    );
  }

  return group;
}

async function getStudentSubmission(groupId, userId) {
  const { data, error } = await supabaseAdmin
    .from('group_submissions')
    .select('*, group_submission_reviews(*)')
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .maybeSingle();

  if (error) {
    console.error('[getStudentSubmission]', {
      groupId,
      userId,
      error,
    });

    throw AppError(500, 'QUERY_FAILED', error.message);
  }

  return data ? withCurrentSubmissionReview(data) : null;
}

function assertSubmissionEditable(submission) {
  if (!submission) {
    throw AppError(404, 'NOT_FOUND', 'Submission not found');
  }

  if (submission.faculty_review?.decision === 'approved') {
    throw AppError(409, 'ALREADY_ACCEPTED', 'Faculty has already accepted this submission.');
  }

  if (submission.status !== 'submitted' || submission.faculty_review?.decision === 'rejected') return;

  if (submission.resubmission_status === 'approved') return;

  if (submission.resubmission_status === 'pending') {
    throw AppError(
      409,
      'RESUBMISSION_PENDING',
      'Your resubmission request is waiting for faculty approval'
    );
  }

  throw AppError(
    403,
    'SUBMISSION_LOCKED',
    'Your submission is locked. Request faculty approval before editing it.'
  );
}

// Notification writes are best-effort after successful mutations.
async function notifyGroupAudience(group, actor, event, title, message, details = {}) {
  if (!group.is_published) return;
  try {
    const ids = new Set();
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabaseAdmin.from('profiles')
        .select('id,role,branch,semester,session_year,academic_year')
        .eq('role', 'student').eq('is_active', true)
        .ilike('branch', normalizeBranch(group.branch).replace(/[\\%_]/g, '\\$&'))
        .order('id').range(offset, offset + 499);
      if (error) throw error;
      for (const student of data || []) {
        if (isStudentEligibleForGroup(student, group)) ids.add(student.id);
      }
      if ((data || []).length < 500) break;
    }
    const rows = [...ids].map(recipient_id => ({ recipient_id,
      type: 'submission_group', title, message,
      metadata: { group_id: group.id, event, faculty_name: actor.full_name || group.coordinator_name || 'Faculty', ...details }
    }));
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await supabaseAdmin.from('notifications').insert(rows.slice(i, i + 500));
      if (error) throw error;
    }
  } catch (error) { console.error('[group notification]', event, error.code || error.message); }
}

function notificationDate(value) {
  return value ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST' : 'Not set';
}

export async function createGroup(userId, profile, payload) {
  assertStaff(profile);

  const cleanBranch = normalizeBranch(payload.branch);
  const cleanSemester = normalizeSemester(payload.semester);
  const cleanSession = String(payload.session_year || '').trim();
  const cleanYear = String(payload.academic_year || '').trim();

  if (!cleanBranch || !cleanSemester || !cleanSession || !cleanYear) {
    throw AppError(
      400,
      'INVALID_INPUT',
      'Academic year, session, semester, and branch are required'
    );
  }

  const { data: group, error: groupError } = await supabaseAdmin
    .from('submission_groups')
    .insert({
      title: payload.title,
      description: payload.description || null,
      academic_year: cleanYear,
      semester: cleanSemester,
      branch: cleanBranch,
      session_year: cleanSession,
      coordinator_name: payload.coordinator_name || profile.full_name || null,
      starts_at: payload.starts_at || null,
      submission_deadline: payload.submission_deadline || null,
      created_by: userId,
      is_published: payload.is_published !== false,
    })
    .select()
    .single();

  if (groupError) {
    console.error('[createGroup] group insert failed:', groupError);
    throw AppError(
      500,
      'CREATE_FAILED',
      groupError.message || 'Failed to create group'
    );
  }

  await notifyGroupAudience(group, profile, 'group_created', 'New project submission open',
    `${group.title} — deadline ${notificationDate(group.submission_deadline)}.`);

  return group;
}

export async function listGroups(profile, userId) {
  const isStaff = profile && STAFF_ROLES.includes(profile.role);

  let query = supabaseAdmin
    .from('submission_groups')
    .select('*, creator:profiles!submission_groups_created_by_fkey(id, full_name)')
    .order('created_at', { ascending: false });

  if (isStaff && profile.role !== 'admin') {
    query = query.eq('created_by', userId);
  } else if (!isStaff) {
    if (profile?.role !== 'student') throw AppError(403, 'FORBIDDEN', 'Student or staff role required');
    query = query.eq('is_published', true);
  }

  const { data, error } = await query;

  if (error) throw AppError(500, 'QUERY_FAILED', error.message);

  if (isStaff) return data || [];

  // requireAuth already loaded this user's current profile for this request.
  const studentProfile = profile;

  // Strict 4-field check: no bypass for previously joined groups of another semester
  const visibleGroups = (data || []).filter((group) =>
    isStudentEligibleForGroup(studentProfile, group)
  );

  if (!visibleGroups.length) return visibleGroups;

  const { data: links, error: linkError } = await supabaseAdmin
    .from('group_submission_team')
    .select('group_id, submission:group_submissions(status, project_title, submitted_at, approval_requested_at, group_submission_reviews(decision, submitted_at))')
    .eq('student_id', userId)
    .in('group_id', visibleGroups.map((group) => group.id));
  if (linkError) throw AppError(500, 'QUERY_FAILED', linkError.message);
  const submissionsByGroup = new Map((links || []).map(({ group_id, submission }) =>
    [group_id, submission && withCurrentSubmissionReview(submission)]
  ));
  return visibleGroups.map((group) => {
    const submission = submissionsByGroup.get(group.id);
    return {
      ...group,
      submission_status: submission?.faculty_review?.decision ||
        (submission?.approval_requested_at ? 'approval_requested' : submission?.status) || null,
      submission_project_title: submission?.project_title || null,
    };
  });
}

function withCurrentSubmissionReview({ group_submission_reviews: reviews, ...submission }) {
  return {
    ...submission,
    faculty_review: reviews?.find((review) => review.submitted_at === submission.submitted_at) ?? null,
  };
}

export async function reviewGroupSubmission(groupId, submissionId, userId, profile, payload) {
  await getGroupForManagement(groupId, userId, profile);
  const { data, error } = await supabaseAdmin.rpc('review_group_submission', {
    p_group_id: groupId,
    p_submission_id: submissionId,
    p_reviewer_id: userId,
    p_submitted_at: payload.submitted_at,
    p_decision: payload.decision,
    p_feedback: payload.feedback,
  });

  if (!error) return data;
  if (error.code === '23505') {
    throw AppError(409, 'ALREADY_REVIEWED', 'This submission has already been reviewed.');
  }
  if (error.code === 'P0001') throw AppError(409, 'SUBMISSION_CHANGED', error.message);
  if (error.code === 'P0002') throw AppError(404, 'NOT_FOUND', error.message);
  if (error.code === '42501') throw AppError(403, 'FORBIDDEN', error.message);
  console.error('[reviewGroupSubmission]', error);
  throw AppError(500, 'REVIEW_FAILED', 'Could not save the review. Please try again.');
}

export async function requestGroupSubmissionApproval(groupId, userId) {
  const { data, error } = await supabaseAdmin.rpc('request_group_submission_approval', {
    p_group_id: groupId,
    p_student_id: userId,
  });
  if (error?.code === 'P0002') throw AppError(404, 'SUBMISSION_NOT_FOUND', error.message);
  if (error?.code === 'P0001') throw AppError(409, 'ALREADY_REVIEWED', error.message);
  if (error) throw AppError(500, 'APPROVAL_REQUEST_FAILED', 'Unable to send the approval request');
  return { approval_requested_at: data };
}

// Enrich only the authorized submission; legacy saved identifiers do not grant membership.
function savedMemberIdentifiers(summary) {
  const raw = String(summary || '');
  const starts = [...raw.matchAll(/Team member\s*1\s*:/gi)];
  if (!starts.length) return [];
  const chunk = raw.slice(starts.at(-1).index);
  const blocks = [...chunk.matchAll(/Team member\s*\d+\s*:\s*\n([\s\S]*?)(?=\n\s*\nTeam member\s*\d+\s*:|$)/gi)];
  return blocks.slice(0, 20).map(([, block]) => {
    const registration = block.match(/^Registration No:\s*([^\r\n]+)/im)?.[1]?.trim();
    const roll = block.match(/^Roll No:\s*([^\r\n]+)/im)?.[1]?.trim();
    return { registration, roll };
  }).filter(({registration, roll}) => registration && roll && /^[a-z0-9-]{1,50}$/i.test(registration) && /^[a-z0-9-]{1,50}$/i.test(roll));
}

async function loadSubmissionMembers(groupId, submission, group) {
  if (!submission?.id) return [];
  const { data: links, error } = await supabaseAdmin
    .from('group_submission_team').select('student_id')
    .eq('group_id', groupId).eq('submission_id', submission.id);
  if (error) console.warn('[group members]', error.code);
  const ids = [...new Set([submission.student_id, ...(links || []).map(row => row.student_id)].filter(Boolean))];
  const pairs = savedMemberIdentifiers(submission.project_summary);
  const columns = 'id,full_name,avatar_url,registration_number,roll_number,branch,semester,session_year,academic_year,role';
  const norm = value => String(value ?? '').trim().toLowerCase();
  const filters = [...ids.map(id => `id.eq.${id}`), ...pairs.map(({registration, roll}) => `and(registration_number.ilike.${registration},roll_number.ilike.${roll})`)];
  if (!filters.length) return [];
  const result = await supabaseAdmin.from('profiles').select(columns)
    .eq('role', 'student').eq('is_active', true).or(filters.join(','));
  if (result.error) {
    console.warn('[group member profiles]', result.error.code);
    return [];
  }
  const rows = result.data || [];
  const verified = new Map(rows.filter(row => ids.includes(row.id)).map(row => [row.id, row]));
  for (const pair of pairs) {
    const matches = rows.filter(row => norm(row.registration_number) === norm(pair.registration) && norm(row.roll_number) === norm(pair.roll));
    if (matches.length === 1 && isStudentEligibleForGroup(matches[0], group)) verified.set(matches[0].id, matches[0]);
  }
  return [...verified.values()].map(({role, ...row}) => row);
}

export async function getGroup(groupId, userId, profile, { includeMembers = true } = {}) {
  const { data: group, error } = await supabaseAdmin
    .from('submission_groups')
    .select('*, creator:profiles!submission_groups_created_by_fkey(id, full_name)')
    .eq('id', groupId)
    .maybeSingle();

  if (error) throw AppError(500, 'QUERY_FAILED', error.message);
  if (!group) throw AppError(404, 'NOT_FOUND', 'Group not found');

  const isStaff = profile && STAFF_ROLES.includes(profile.role);

  if (isStaff && !canManageGroup(group, userId, profile)) {
    throw AppError(403, 'FORBIDDEN', 'You can access only your own groups');
  }
  if (!isStaff && !group.is_published) {
    throw AppError(403, 'FORBIDDEN', 'Group not available');
  }

  // Strictly enforce 4-field profile match for students even on direct URL access
  if (!isStaff) {
    if (!isStudentEligibleForGroup(profile, group)) {
      throw AppError(
        403,
        'FORBIDDEN',
        'This group is restricted to another branch, semester, session, or academic year'
      );
    }
  }

  const { data: membership, error: membershipError } = await supabaseAdmin
    .from('submission_group_members')
    .select('id')
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .maybeSingle();

  if (membershipError) {
    throw AppError(500, 'QUERY_FAILED', membershipError.message);
  }

  if (isStaff) {
    const { data: submissions, error: submissionError } = await supabaseAdmin
      .from('group_submissions')
      .select(`
        *,
        group_submission_reviews(*),
        student:profiles!group_submissions_student_id_fkey(
          id,
          full_name,
          registration_number,
          roll_number,
          avatar_url
        )
      `)
      .eq('group_id', groupId)
      .order('submitted_at', { ascending: false });

    if (submissionError) {
      throw AppError(500, 'QUERY_FAILED', submissionError.message);
    }

    return {
      group,
      joined: Boolean(membership),
      submissions: (submissions || []).map(withCurrentSubmissionReview),
    };
  }

  const { data: teamLink, error: teamError } = await supabaseAdmin
    .from('group_submission_team')
    .select('submission:group_submissions(*, group_submission_reviews(*))')
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .maybeSingle();
  if (teamError) throw AppError(500, 'QUERY_FAILED', teamError.message);
  if (teamLink?.submission) {
    return {
      group,
      joined: true,
      submission: withCurrentSubmissionReview(teamLink.submission),
      members: includeMembers ? await loadSubmissionMembers(groupId, teamLink.submission, group) : [],
      team_read_only: teamLink.submission.student_id !== userId,
    };
  }

  const { data: submission, error: submissionError } = await supabaseAdmin
    .from('group_submissions')
    .select('*, group_submission_reviews(*)')
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .maybeSingle();

  if (submissionError) {
    throw AppError(500, 'QUERY_FAILED', submissionError.message);
  }

  return {
    group,
    joined: Boolean(membership),
    submission: submission ? withCurrentSubmissionReview(submission) : null,
    members: includeMembers ? await loadSubmissionMembers(groupId, submission, group) : [],
  };
}

export async function updateGroup(groupId, userId, profile, payload) {
  const existingGroup = await getGroupForManagement(
    groupId,
    userId,
    profile
  );

  const updates = {};
  const allowedFields = [
    'title',
    'description',
    'academic_year',
    'semester',
    'branch',
    'session_year',
    'coordinator_name',
    'starts_at',
    'submission_deadline',
    'is_published',
  ];

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      updates[field] = payload[field];
    }
  }

  if (!Object.keys(updates).length) {
    throw AppError(400, 'INVALID_INPUT', 'No fields provided to update');
  }

  if (updates.title !== undefined) updates.title = updates.title.trim();

  if (updates.academic_year !== undefined) {
    updates.academic_year = updates.academic_year.trim();
  }

  if (updates.branch !== undefined && updates.branch !== null) {
    updates.branch = normalizeBranch(updates.branch);
  }

  if (updates.semester !== undefined && updates.semester !== null) {
    updates.semester = normalizeSemester(updates.semester);
  }

  if (updates.session_year !== undefined && updates.session_year !== null) {
    updates.session_year = String(updates.session_year).trim();
  }

  const dateFields = new Set(['starts_at', 'submission_deadline']);
  const changed = Object.keys(updates).filter(key => {
    const before = existingGroup[key], after = updates[key];
    if (dateFields.has(key) && before && after) return Date.parse(before) !== Date.parse(after);
    return (before ?? null) !== (after ?? null);
  });
  if (!changed.length) return existingGroup;

  const { data, error } = await supabaseAdmin
    .from('submission_groups')
    .update(updates)
    .eq('id', existingGroup.id)
    .select()
    .single();

  if (error) {
    console.error('[updateGroup]', error);
    throw AppError(500, 'UPDATE_FAILED', error.message);
  }

  const deadlineChanged = changed.includes('submission_deadline');
  const published = !existingGroup.is_published && data.is_published;
  const unpublished = existingGroup.is_published && !data.is_published;
  const labels = { title: 'title', description: 'description', academic_year: 'academic year', semester: 'semester', branch: 'branch', session_year: 'session', coordinator_name: 'faculty', starts_at: 'start date', submission_deadline: 'deadline', is_published: 'visibility' };
  const event = unpublished ? 'group_unpublished' : published ? 'group_published' : deadlineChanged ? 'deadline_updated' : 'group_updated';
  const title = unpublished ? 'Group is no longer available' : published ? 'New project submission open' : deadlineChanged ? 'Submission deadline updated' : 'Group details updated';
  const message = unpublished ? `${existingGroup.title} is no longer published.` : `${data.title}: ${changed.map(key => labels[key]).join(', ')} updated.${deadlineChanged ? ` Deadline: ${notificationDate(existingGroup.submission_deadline)} → ${notificationDate(data.submission_deadline)}.` : ''}`;
  await notifyGroupAudience(unpublished ? existingGroup : data, profile, event, title, message, {
    changed_fields: changed,
    ...(deadlineChanged && !unpublished ? { old_deadline: existingGroup.submission_deadline, new_deadline: data.submission_deadline } : {})
  });
  return data;
}

export async function deleteGroup(groupId, userId, profile) {
  const group = await getGroupForManagement(groupId, userId, profile);

  const { data: submissions, error: submissionsError } = await supabaseAdmin
    .from('group_submissions')
    .select('id, ppt_path')
    .eq('group_id', group.id);

  if (submissionsError) {
    throw AppError(500, 'DELETE_FAILED', 'Could not verify group submissions');
  }

  const { error: membersError } = await supabaseAdmin
    .from('submission_group_members')
    .select('id')
    .eq('group_id', group.id)
    .limit(1);

  if (membersError) {
    throw AppError(500, 'DELETE_FAILED', 'Could not verify group members');
  }

  await removeSupportingFilesForGroup(group.id);

  const pptPaths = (submissions || [])
    .map((submission) => submission.ppt_path)
    .filter(Boolean);

  if (pptPaths.length) {
    const { error: storageError } = await supabaseAdmin.storage
      .from('project-files')
      .remove(pptPaths);

    if (storageError) {
      throw AppError(500, 'DELETE_FAILED', 'Could not remove presentation files');
    }
  }

  const { error: submissionDeleteError } = await supabaseAdmin
    .from('group_submissions')
    .delete()
    .eq('group_id', group.id);

  if (submissionDeleteError) {
    throw AppError(500, 'DELETE_FAILED', submissionDeleteError.message);
  }

  const { error: memberDeleteError } = await supabaseAdmin
    .from('submission_group_members')
    .delete()
    .eq('group_id', group.id);

  if (memberDeleteError) {
    throw AppError(500, 'DELETE_FAILED', memberDeleteError.message);
  }

  const { error: notificationCleanupError } = await supabaseAdmin.from('notifications')
    .delete().in('type', ['submission_group', 'group_submission_review'])
    .contains('metadata', { group_id: group.id });
  if (notificationCleanupError) throw AppError(500, 'DELETE_FAILED', notificationCleanupError.message);

  const { error: groupDeleteError } = await supabaseAdmin
    .from('submission_groups')
    .delete()
    .eq('id', group.id);

  if (groupDeleteError) {
    throw AppError(500, 'DELETE_FAILED', groupDeleteError.message);
  }

  await notifyGroupAudience(group, profile, 'group_deleted', 'Group cancelled',
    `${group.title} has been removed by faculty.`, { deleted: true });
  return { success: true, id: group.id };
}

export async function joinGroup(groupId, userId) {
  const { data: group, error: groupError } = await supabaseAdmin
    .from('submission_groups')
    .select('id, is_published, branch, semester, session_year, academic_year')
    .eq('id', groupId)
    .maybeSingle();

  if (groupError) {
    throw AppError(500, 'QUERY_FAILED', groupError.message);
  }

  if (!group || !group.is_published) {
    throw AppError(404, 'NOT_FOUND', 'Group not found');
  }

  const { data: studentProfile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, role, branch, semester, session_year, academic_year')
    .eq('id', userId)
    .maybeSingle();

  if (profileError) {
    throw AppError(500, 'QUERY_FAILED', profileError.message);
  }

  if (!isStudentEligibleForGroup(studentProfile, group)) {
    throw AppError(
      403,
      'FORBIDDEN',
      'Your profile branch, semester, session, or academic year does not match this group'
    );
  }

  const { error: membershipError } = await supabaseAdmin
    .from('submission_group_members')
    .upsert(
      { group_id: groupId, student_id: userId },
      { onConflict: 'group_id,student_id' }
    );

  if (membershipError) {
    console.error('[joinGroup] Membership error:', membershipError);
    throw AppError(500, 'JOIN_FAILED', membershipError.message);
  }

  const { error: submissionError } = await supabaseAdmin
    .from('group_submissions')
    .upsert(
      {
        group_id: groupId,
        student_id: userId,
        team_name: 'My Team',
        project_title: 'Untitled project',
        status: 'draft',
      },
      {
        onConflict: 'group_id,student_id',
        ignoreDuplicates: true,
      }
    );

  if (submissionError) {
    console.error('[joinGroup] Submission error:', submissionError);
    throw AppError(500, 'JOIN_FAILED', submissionError.message);
  }

  return { success: true, joined: true };
}

export async function saveSubmission(groupId, userId, payload) {
  const { data: membership, error: membershipError } = await supabaseAdmin
    .from('submission_group_members')
    .select('id')
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .maybeSingle();

  if (membershipError) {
    throw AppError(500, 'QUERY_FAILED', membershipError.message);
  }

  if (!membership) throw AppError(403, 'FORBIDDEN', 'Join the group first');

  const submission = await getStudentSubmission(groupId, userId);

  if (!submission) {
    throw AppError(404, 'NOT_FOUND', 'Submission not found. Rejoin the group.');
  }

  assertSubmissionEditable(submission);

  if (payload.submit && !submission.ppt_path) {
    throw AppError(
      400,
      'PRESENTATION_REQUIRED',
      'Upload your presentation before submitting'
    );
  }

  const updates = {
    team_name: payload.team_name,
    member_names: payload.member_names || [],
    project_title: payload.project_title,
    project_summary: payload.project_summary || null,
    project_id: payload.project_id || null,
    github_url: payload.github_url || null,
    linkedin_url: payload.linkedin_url || null,
    demo_url: payload.demo_url || null,
    phone: payload.phone || null,
    extra_links: payload.extra_links || [],
    updated_at: new Date().toISOString(),
  };

  if (payload.submit) {
    updates.status = 'submitted';
    updates.approval_requested_at = null;
    updates.submitted_at = new Date().toISOString();

    if (submission.resubmission_status === 'approved' || submission.faculty_review?.decision === 'rejected') {
      updates.resubmission_status = 'none';
      updates.resubmission_reason = null;
      updates.resubmission_requested_at = null;
      updates.resubmission_reviewed_by = null;
      updates.resubmission_reviewed_at = null;
      updates.resubmission_feedback = null;
    }
  }

  let query = supabaseAdmin
    .from('group_submissions')
    .update(updates)
    .eq('id', submission.id);

  if (submission.status === 'submitted') {
    query = query.eq('status', 'submitted');
    query = submission.submitted_at
      ? query.eq('submitted_at', submission.submitted_at)
      : query.is('submitted_at', null);
    if (submission.faculty_review?.decision !== 'rejected') {
      query = query.eq('resubmission_status', 'approved');
    }
  } else {
    query = query.eq('status', 'draft');
  }

  const { data, error } = await query.select().maybeSingle();

  if (error?.code === '23505') {
    throw AppError(409, 'TEAM_ALREADY_SUBMITTED', 'A team member already belongs to a submitted project in this group.');
  }
  if (error?.code === '22023') throw AppError(400, 'INVALID_TEAM_MEMBER', error.message);
  if (error) throw AppError(500, 'UPDATE_FAILED', error.message);

  if (!data) {
    throw AppError(
      409,
      'SUBMISSION_LOCKED',
      'Submission state changed. Refresh the page and try again.'
    );
  }

  return data;
}

export async function uploadPpt(groupId, userId, file) {
  if (!file) {
    throw AppError(400, 'INVALID_FILE', 'Choose a presentation file');
  }

  const { data: membership, error: membershipError } = await supabaseAdmin
    .from('submission_group_members')
    .select('id')
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .maybeSingle();

  if (membershipError) {
    console.error('[uploadPpt] Membership lookup failed:', membershipError);
    throw AppError(500, 'QUERY_FAILED', membershipError.message);
  }

  if (!membership) {
    throw AppError(
      403,
      'FORBIDDEN',
      'Membership record not found. Please leave and rejoin the group.'
    );
  }

  let submission = await getStudentSubmission(groupId, userId);

  if (!submission) {
    const { error: createError } = await supabaseAdmin
      .from('group_submissions')
      .upsert(
        {
          group_id: groupId,
          student_id: userId,
          team_name: 'My Team',
          project_title: 'Untitled project',
          status: 'draft',
        },
        {
          onConflict: 'group_id,student_id',
          ignoreDuplicates: true,
        }
      );

    if (createError) {
      console.error('[uploadPpt] Submission creation failed:', createError);
      throw AppError(500, 'SUBMISSION_CREATE_FAILED', createError.message);
    }

    submission = await getStudentSubmission(groupId, userId);
  }

  if (!submission) {
    throw AppError(
      500,
      'SUBMISSION_NOT_FOUND',
      'Could not create your submission record. Please contact the administrator.'
    );
  }

  assertSubmissionEditable(submission);

  const ext = (file.originalname || '')
    .split('.')
    .pop()
    .toLowerCase();

  const allowedMimeTypes = {
    pdf: ['application/pdf', 'application/octet-stream'],
    ppt: ['application/vnd.ms-powerpoint', 'application/octet-stream'],
    pptx: [
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/octet-stream',
    ],
  };

  if (!['ppt', 'pptx', 'pdf'].includes(ext)) {
    throw AppError(
      400,
      'INVALID_FILE',
      'Only PPT, PPTX or PDF files are allowed'
    );
  }

  if (file.mimetype && !allowedMimeTypes[ext].includes(file.mimetype)) {
    throw AppError(
      400,
      'INVALID_FILE',
      'The selected file type does not match its extension'
    );
  }

  const path = `${groupId}/${userId}/presentation.${ext}`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from('project-files')
    .upload(path, file.buffer, {
      contentType: file.mimetype || 'application/octet-stream',
      upsert: true,
    });

  if (uploadError) {
    console.error('[uploadPpt] Storage upload failed:', uploadError);
    throw AppError(500, 'UPLOAD_FAILED', uploadError.message);
  }

  const { data, error: updateError } = await supabaseAdmin
    .from('group_submissions')
    .update({
      ppt_path: path,
      ppt_name: file.originalname,
      ppt_mime: file.mimetype || 'application/octet-stream',
      ppt_size: file.size,
      updated_at: new Date().toISOString(),
    })
    .eq('id', submission.id)
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .select()
    .single();

  if (updateError) {
    console.error('[uploadPpt] Submission update failed:', updateError);
    throw AppError(500, 'UPDATE_FAILED', updateError.message);
  }

  return data;
}

export async function requestResubmission(groupId, userId, reason) {
  const cleanReason = String(reason || '').trim();

  if (cleanReason.length < 10) {
    throw AppError(
      400,
      'INVALID_REASON',
      'Please explain why resubmission is needed (at least 10 characters)'
    );
  }

  if (cleanReason.length > 2000) {
    throw AppError(400, 'INVALID_REASON', 'Reason cannot exceed 2000 characters');
  }

  const { data: membership, error: membershipError } = await supabaseAdmin
    .from('submission_group_members')
    .select('id')
    .eq('group_id', groupId)
    .eq('student_id', userId)
    .maybeSingle();

  if (membershipError) {
    throw AppError(500, 'QUERY_FAILED', membershipError.message);
  }

  if (!membership) throw AppError(403, 'FORBIDDEN', 'Join the group first');

  const submission = await getStudentSubmission(groupId, userId);

  if (!submission) {
    throw AppError(404, 'NOT_FOUND', 'Submission not found');
  }

  if (submission.faculty_review?.decision === 'approved') {
    throw AppError(409, 'ALREADY_ACCEPTED', 'Faculty has already accepted this submission.');
  }
  if (submission.faculty_review?.decision === 'rejected') {
    throw AppError(409, 'ALREADY_EDITABLE', 'Edit and resubmit this rejected project directly.');
  }

  if (submission.status !== 'submitted') {
    throw AppError(
      409,
      'INVALID_STATE',
      'Submit your project before requesting resubmission'
    );
  }

  if (submission.resubmission_status === 'pending') {
    throw AppError(409, 'REQUEST_PENDING', 'A resubmission request is already pending');
  }

  if (submission.resubmission_status === 'approved') {
    throw AppError(409, 'ALREADY_APPROVED', 'Resubmission is already approved. You can edit now.');
  }

  const { data, error } = await supabaseAdmin
    .from('group_submissions')
    .update({
      resubmission_status: 'pending',
      resubmission_reason: cleanReason,
      resubmission_requested_at: new Date().toISOString(),
      resubmission_reviewed_by: null,
      resubmission_reviewed_at: null,
      resubmission_feedback: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', submission.id)
    .eq('status', 'submitted')
    .neq('resubmission_status', 'approved')
    .select()
    .maybeSingle();

  if (error) throw AppError(500, 'UPDATE_FAILED', error.message);

  if (!data) {
    throw AppError(409, 'INVALID_STATE', 'Submission changed. Refresh and try again.');
  }

  return data;
}

export async function reviewResubmission(
  groupId,
  submissionId,
  userId,
  profile,
  payload
) {
  await getGroupForManagement(groupId, userId, profile);

  const decision = String(payload.decision || '').trim().toLowerCase();
  const feedback = String(payload.feedback || '').trim();

  if (!['approved', 'rejected'].includes(decision)) {
    throw AppError(400, 'INVALID_DECISION', 'Decision must be approved or rejected');
  }

  if (decision === 'rejected' && !feedback) {
    throw AppError(400, 'FEEDBACK_REQUIRED', 'Feedback is required when rejecting a request');
  }

  if (feedback.length > 2000) {
    throw AppError(400, 'INVALID_FEEDBACK', 'Feedback cannot exceed 2000 characters');
  }

  const { data: submission, error: lookupError } = await supabaseAdmin
    .from('group_submissions')
    .select('id, status, resubmission_status')
    .eq('id', submissionId)
    .eq('group_id', groupId)
    .maybeSingle();

  if (lookupError) throw AppError(500, 'QUERY_FAILED', lookupError.message);
  if (!submission) throw AppError(404, 'NOT_FOUND', 'Submission not found');

  if (
    submission.status !== 'submitted' ||
    submission.resubmission_status !== 'pending'
  ) {
    throw AppError(409, 'INVALID_STATE', 'There is no pending resubmission request to review');
  }

  const { data, error } = await supabaseAdmin
    .from('group_submissions')
    .update({
      resubmission_status: decision,
      resubmission_reviewed_by: userId,
      resubmission_reviewed_at: new Date().toISOString(),
      resubmission_feedback: feedback || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', submissionId)
    .eq('group_id', groupId)
    .eq('resubmission_status', 'pending')
    .select()
    .maybeSingle();

  if (error) throw AppError(500, 'UPDATE_FAILED', error.message);

  if (!data) {
    throw AppError(409, 'INVALID_STATE', 'Request was already reviewed. Refresh the page.');
  }

  return data;
}

export async function getPptUrl(groupId, submissionId, userId, profile) {
  await getGroupForManagement(groupId, userId, profile);

  const { data: submission, error: lookupError } = await supabaseAdmin
    .from('group_submissions')
    .select('ppt_path, ppt_name')
    .eq('id', submissionId)
    .eq('group_id', groupId)
    .maybeSingle();

  if (lookupError) throw AppError(500, 'QUERY_FAILED', lookupError.message);

  if (!submission?.ppt_path) {
    throw AppError(404, 'NOT_FOUND', 'No PPT uploaded');
  }

  const { data, error } = await supabaseAdmin.storage
    .from('project-files')
    .createSignedUrl(submission.ppt_path, 60 * 15);

  if (error) throw AppError(500, 'SIGN_FAILED', error.message);

  return {
    url: data.signedUrl,
    filename: submission.ppt_name,
  };
}

export async function deletePpt(groupId, submissionId, userId, profile) {
  const isStaff = profile && STAFF_ROLES.includes(profile.role);
  if (isStaff) await getGroupForManagement(groupId, userId, profile);
  else if (profile?.role !== 'student') throw AppError(403, 'FORBIDDEN', 'Student role required');

  const { data: submission, error: lookupError } = await supabaseAdmin
    .from('group_submissions')
    .select('*, group_submission_reviews(*)')
    .eq('id', submissionId)
    .eq('group_id', groupId)
    .maybeSingle();

  if (lookupError) {
    console.error('[deletePpt] Submission lookup failed:', lookupError);
    throw AppError(500, 'QUERY_FAILED', 'Failed to load submission');
  }

  if (!submission) {
    throw AppError(404, 'NOT_FOUND', 'Submission not found');
  }

  if (!isStaff) {
    if (submission.student_id !== userId) {
      throw AppError(
        403,
        'FORBIDDEN',
        'You can delete only your own presentation'
      );
    }

    const { data: membership, error: membershipError } =
      await supabaseAdmin
        .from('submission_group_members')
        .select('id')
        .eq('group_id', groupId)
        .eq('student_id', userId)
        .maybeSingle();

    if (membershipError) {
      throw AppError(500, 'QUERY_FAILED', membershipError.message);
    }

    if (!membership) {
      throw AppError(403, 'FORBIDDEN', 'Join the group first');
    }

    assertSubmissionEditable(withCurrentSubmissionReview(submission));
  }

  if (!submission.ppt_path) {
    throw AppError(404, 'NOT_FOUND', 'No presentation is uploaded');
  }

  const { error: storageError } = await supabaseAdmin.storage
    .from('project-files')
    .remove([submission.ppt_path]);

  if (storageError) {
    console.error('[deletePpt] Storage deletion failed:', storageError);
    throw AppError(
      500,
      'DELETE_FAILED',
      'Could not delete the presentation file'
    );
  }

  const { data: updatedSubmission, error: updateError } =
    await supabaseAdmin
      .from('group_submissions')
      .update({
        ppt_path: null,
        ppt_name: null,
        ppt_mime: null,
        ppt_size: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', submission.id)
      .eq('group_id', groupId)
      .select()
      .maybeSingle();

  if (updateError || !updatedSubmission) {
    console.error('[deletePpt] Database update failed:', updateError);

    throw AppError(
      500,
      'UPDATE_FAILED',
      'File was removed, but the submission record could not be updated. Contact the administrator.'
    );
  }

  return {
    success: true,
    submission: updatedSubmission,
  };
}
// Supporting documents are scoped to a single submission, not the entire group.
const SUPPORT_BUCKET = 'group-supporting-files';
const SUPPORT_TABLE = 'group_submission_files';
// The existing production table uses file_name, file_path, file_size and student_id.
// Keep its schema and normalize the API response for existing frontend consumers.
const SUPPORT_FIELDS = 'id, group_id, submission_id, file_name, mime_type, file_size, created_at';
function normalizeSupportingFile(row) {
  if(!row)return row;
  return {...row,original_name:row.file_name,size_bytes:row.file_size,...('file_path' in row?{storage_path:row.file_path}:{})};
}
const SUPPORT_MAX = 50 * 1024 * 1024;
const MAX_FILES = 30;
const MAX_ZIP_BYTES = 100 * 1024 * 1024;
const SUPPORT_EXTENSIONS = new Set('ppt pptx pdf doc docx xls xlsx csv zip png jpg jpeg webp gif txt md cpp c h hpp js jsx ts tsx py java html css json xml sql mp4 webm mp3 wav'.split(' '));
const PREVIEW_MIME = {pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'};

function safeFileName(name) {
  const clean = String(name || '').split(/[\\/]/).pop().replace(/[\x00-\x1f\x7f]/g,'').trim();
  if(!clean || clean==='.' || clean==='..' || clean.length>240) throw AppError(400,'INVALID_FILE','Invalid file name');
  return clean;
}
function canPreviewBytes(ext, bytes) {
  if(ext==='pdf')return bytes.subarray(0,5).toString()==='%PDF-';
  if(ext==='png')return bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if(ext==='jpg'||ext==='jpeg')return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  if(ext==='gif')return ['GIF87a','GIF89a'].includes(bytes.subarray(0,6).toString());
  if(ext==='webp')return bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP';
  return false;
}
function supportError(err, operation) {
  console.error('[group-supporting-files]',operation,err?.message||err);
  if(err?.code==='42P01'||err?.code==='PGRST205')return AppError(503,'FILES_NOT_CONFIGURED','Supporting files migration has not been installed');
  if(['42703','PGRST204'].includes(err?.code))return AppError(503,'FILES_SCHEMA_MISMATCH','Supporting files table columns do not match the configured service');
  return AppError(500,'SUPPORTING_FILES_FAILED','Unable to '+operation+' supporting files');
}
function assertUuid(value, label) {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value)))throw AppError(400,'INVALID_INPUT','Invalid '+label);
  return String(value);
}
async function groupFilesScope(groupId,userId,profile,{write=false,submissionId}={}) {
  assertUuid(groupId,'group ID');
  assertUuid(userId,'user ID');
  if(STAFF_ROLES.includes(profile?.role)){
    if(write)throw AppError(403,'FORBIDDEN','Only the student who owns the submission can modify supporting files');
    await getGroupForManagement(groupId,userId,profile);
    if(!submissionId)throw AppError(400,'SUBMISSION_REQUIRED','Choose a submission to view its files');
    assertUuid(submissionId,'submission ID');
    const {data,error}=await supabaseAdmin.from('group_submissions').select('id,group_id,status').eq('group_id',groupId).eq('id',submissionId).maybeSingle();
    if(error)throw supportError(error,'verify');
    if(!data||!['submitted','accepted','rejected','approved','under_review','resubmitted'].includes(data.status))throw AppError(404,'NOT_FOUND','Submitted project not found');
    return {groupId,submissionId:data.id};
  }
  if(profile?.role!=='student')throw AppError(403,'FORBIDDEN','Student role required');
  const {group,joined,submission,team_read_only:readOnly}=await getGroup(groupId,userId,profile,{includeMembers:false});
  if(!joined||!submission||submission.group_id!==groupId)throw AppError(403,'FORBIDDEN','Join the group before accessing your submission files');
  if(submissionId&&submissionId!==submission.id)throw AppError(403,'FORBIDDEN','You cannot access another submission');
  if(write){
    if(readOnly||submission.student_id!==userId)throw AppError(403,'FORBIDDEN','Only the submission owner can modify files');
    if(group.submission_deadline&&Date.parse(group.submission_deadline)<=Date.now())throw AppError(403,'DEADLINE_PASSED','The submission deadline has passed');
    assertSubmissionEditable(submission);
  }
  return {groupId,submissionId:submission.id};
}
async function supportingRows(scope,{internal=false}={}) {
  const {data,error}=await supabaseAdmin.from(SUPPORT_TABLE).select(internal?SUPPORT_FIELDS+',file_path':SUPPORT_FIELDS).eq('group_id',scope.groupId).eq('submission_id',scope.submissionId).order('created_at',{ascending:false}).limit(100);
  if(error)throw supportError(error,'list');
  return (data||[]).map(normalizeSupportingFile);
}
export async function listGroupFiles(groupId,userId,profile,submissionId) {
  const scope=await groupFilesScope(groupId,userId,profile,{submissionId});
  return supportingRows(scope);
}
export async function uploadGroupFile(groupId,userId,profile,file) {
  const scope=await groupFilesScope(groupId,userId,profile,{write:true});
  if(!file||!Buffer.isBuffer(file.buffer)||file.buffer.length===0||file.buffer.length>SUPPORT_MAX)throw AppError(400,'INVALID_FILE','Choose a non-empty file up to 50 MB');
  const name=safeFileName(file.originalname);
  const ext=name.split('.').pop().toLowerCase();
  if(!SUPPORT_EXTENSIONS.has(ext))throw AppError(400,'INVALID_FILE','This file type is not supported');
  const rows=await supportingRows(scope);
  if(rows.length>=MAX_FILES)throw AppError(409,'FILE_LIMIT','A submission supports at most 30 supporting files');
  const id=randomUUID(),path=scope.groupId+'/'+scope.submissionId+'/'+id+'.'+ext;
  // Never serve HTML, SVG or other active content inline. Only recognized image/PDF headers receive inline types.
  const mime=PREVIEW_MIME[ext]&&canPreviewBytes(ext,file.buffer)?PREVIEW_MIME[ext]:'application/octet-stream';
  const {error:uploadError}=await supabaseAdmin.storage.from(SUPPORT_BUCKET).upload(path,file.buffer,{contentType:mime,upsert:false});
  if(uploadError)throw supportError(uploadError,'upload');
  // Recheck permission after storage upload, because submission may have been finalized in the meantime.
  try{
    const latest=await groupFilesScope(groupId,userId,profile,{write:true});
    if(latest.submissionId!==scope.submissionId)throw AppError(409,'SUBMISSION_CHANGED','Submission changed. Refresh and try again');
    const {data,error}=await supabaseAdmin.from(SUPPORT_TABLE).insert({id,group_id:scope.groupId,submission_id:scope.submissionId,student_id:userId,file_path:path,file_name:name,mime_type:mime,file_size:file.buffer.length}).select(SUPPORT_FIELDS).single();
    if(error?.code==='23514')throw AppError(409,'FILE_LIMIT','Submission changed or the 30-file limit has been reached');
    if(error)throw supportError(error,'save');
    return normalizeSupportingFile(data);
  }catch(err){
    const {error:cleanup}=await supabaseAdmin.storage.from(SUPPORT_BUCKET).remove([path]);
    if(cleanup)console.error('[group-supporting-files] orphan cleanup failed',path);
    throw err;
  }
}
async function supportingFile(groupId,fileId,userId,profile,{write=false}={}) {
  assertUuid(fileId,'file ID');
  // Staff must pass group ownership, and scope is inferred from the actual associated submission.
  let submissionId;
  if(STAFF_ROLES.includes(profile?.role)){
    await getGroupForManagement(groupId,userId,profile);
    const {data,error}=await supabaseAdmin.from(SUPPORT_TABLE).select('submission_id').eq('group_id',groupId).eq('id',fileId).maybeSingle();
    if(error)throw supportError(error,'verify');
    if(!data)throw AppError(404,'NOT_FOUND','File not found');
    submissionId=data.submission_id;
  }
  const scope=await groupFilesScope(groupId,userId,profile,{write,submissionId});
  const {data,error}=await supabaseAdmin.from(SUPPORT_TABLE).select(SUPPORT_FIELDS+',file_path').eq('group_id',scope.groupId).eq('submission_id',scope.submissionId).eq('id',fileId).maybeSingle();
  if(error)throw supportError(error,'load');
  if(!data)throw AppError(404,'NOT_FOUND','File not found');
  return normalizeSupportingFile(data);
}
export async function getGroupFileUrl(groupId,fileId,userId,profile) {
  const file=await supportingFile(groupId,fileId,userId,profile);
  const bucket=supabaseAdmin.storage.from(SUPPORT_BUCKET);
  const {data,error}=await bucket.createSignedUrl(file.storage_path,600,{download:file.original_name});
  if(error)throw supportError(error,'sign');
  let preview_url=null;
  if(Object.values(PREVIEW_MIME).includes(file.mime_type)){
    const preview=await bucket.createSignedUrl(file.storage_path,600);
    if(!preview.error)preview_url=preview.data?.signedUrl||null;
  }
  return {url:data.signedUrl,preview_url,filename:file.original_name};
}
export async function deleteGroupFile(groupId,fileId,userId,profile) {
  const file=await supportingFile(groupId,fileId,userId,profile,{write:true});
  const {error:storageError}=await supabaseAdmin.storage.from(SUPPORT_BUCKET).remove([file.storage_path]);
  if(storageError)throw supportError(storageError,'delete');
  const {error}=await supabaseAdmin.from(SUPPORT_TABLE).delete().eq('id',file.id).eq('group_id',file.group_id).eq('submission_id',file.submission_id);
  if(error)throw supportError(error,'remove metadata for');
  return {success:true,id:file.id};
}
export async function getGroupZipFiles(groupId,userId,profile,submissionId) {
  const scope=await groupFilesScope(groupId,userId,profile,{submissionId});
  const rows=await supportingRows(scope,{internal:true});
  if(!rows.length)throw AppError(404,'NOT_FOUND','No supporting files uploaded');
  if(rows.reduce((total,row)=>total+Number(row.size_bytes||0),0)>MAX_ZIP_BYTES)throw AppError(413,'ZIP_TOO_LARGE','ZIP downloads are limited to 100 MB. Download larger files individually.');
  return rows;
}
export async function readSupportingFileForZip(file) {
  const {data,error}=await supabaseAdmin.storage.from(SUPPORT_BUCKET).download(file.storage_path);
  if(error||!data)throw supportError(error,'download');
  return Buffer.from(await data.arrayBuffer());
}
async function removeSupportingFilesForGroup(groupId) {
  // Batch small lists so group deletion doesn't fetch all metadata or download bytes.
  while(true){
    const {data,error}=await supabaseAdmin.from(SUPPORT_TABLE).select('id,file_path').eq('group_id',groupId).limit(100);
    if(error)throw supportError(error,'list');
    if(!data?.length)return;
    const {error:storageError}=await supabaseAdmin.storage.from(SUPPORT_BUCKET).remove(data.map(file=>file.file_path));
    if(storageError)throw supportError(storageError,'delete');
    const {error:deleteError}=await supabaseAdmin.from(SUPPORT_TABLE).delete().eq('group_id',groupId).in('id',data.map(file=>file.id));
    if(deleteError)throw supportError(deleteError,'delete metadata for');
  }
}
