
import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

// Reuse existing notification types for compatibility with the current inbox.
async function notifyWorkspaceChange(projectId, actorId, event, item, changes = {}, assigned = false) {
  try {
    const { data: members, error } = await supabaseAdmin.from('project_members')
      .select('student_id').eq('project_id', projectId).eq('membership_status', 'active');
    if (error) throw error;
    const recipients = [...new Set((members || []).map(m => m.student_id))].filter(id => id && id !== actorId);
    if (!recipients.length) return;
    const { data: actor } = await supabaseAdmin.from('profiles').select('full_name').eq('id', actorId).maybeSingle();
    const name = actor?.full_name || 'A project member';
    const label = event.replaceAll('_', ' ');
    const dates = changes.due_date || changes.planned_date;
    const dateText = dates ? ` — deadline: ${dates.from || 'Not set'} → ${dates.to || 'Not set'}` : '';
    const rows = recipients.map(id => ({
      recipient_id: id, project_id: projectId,
      type: assigned && item.assigned_to === id ? 'task_assigned' : 'task_created',
      title: assigned && item.assigned_to === id ? 'Task assigned to you' : label.charAt(0).toUpperCase() + label.slice(1),
      message: `${name}: ${item.title || 'Project item'}${dateText}`,
      metadata: { event, actor_id: actorId, actor_name: name, item_id: item.id,
        ...(event.startsWith('task_') ? { task_id: item.id, assigned_to: item.assigned_to } : {}), changes }
    }));
    const result = await supabaseAdmin.from('notifications').insert(rows);
    if (result.error) throw result.error;
  } catch (error) { console.warn('[workspace notification]', error.message); }
}

function workspaceChanges(before, after, fields) {
  return Object.fromEntries(fields.filter(key => JSON.stringify(before[key] ?? null) !== JSON.stringify(after[key] ?? null))
    .map(key => [key, { from: before[key] ?? null, to: after[key] ?? null }]));
}

async function assertProjectMember(
  projectId,
  userId,
  { leaderOnly = false, allowFaculty = false, permission = null } = {},
) {
  const { data: project, error: projectError } = await supabaseAdmin
    .from('projects')
    .select('visibility, created_by, status, assigned_faculty_ids')
    .eq('id', projectId)
    .maybeSingle();

  if (projectError) throw AppError(500, 'QUERY_FAILED', 'Failed to verify project visibility');
  if (!project) throw AppError(404, 'NOT_FOUND', 'Project not found');
  if (project.visibility === 'private' && project.created_by !== userId) {
    throw AppError(403, 'FORBIDDEN', 'This project is private');
  }

  const { data: membership, error } = await supabaseAdmin
    .from('project_members')
    .select('team_role, membership_status')
    .eq('project_id', projectId)
    .eq('student_id', userId)
    .eq('membership_status', 'active')
    .maybeSingle();

  if (error) {
    console.error('[assertProjectMember]', error);
    throw AppError(500, 'QUERY_FAILED', 'Failed to verify project membership');
  }

  if (membership) {
    if (leaderOnly && membership.team_role !== 'leader') {
      throw AppError(403, 'FORBIDDEN', 'Only the project leader can perform this action');
    }

    if (permission && membership.team_role !== 'leader') {
      const {data: settings,error: settingsError}=await supabaseAdmin.from('rf_project_settings').select('read_only,member_permissions').eq('project_id',projectId).maybeSingle();
      if(settingsError) throw AppError(500,'QUERY_FAILED','Unable to verify permissions');
      if(settings?.read_only || settings?.member_permissions?.[userId]?.[permission]===false) throw AppError(403,'FORBIDDEN','This action is restricted by the project leader');
    }
    return membership;
  }

  if (allowFaculty) {
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) {
      throw AppError(500, 'QUERY_FAILED', 'Failed to verify user role');
    }

    if (
      profile &&
      ['faculty', 'reviewer', 'coordinator', 'admin'].includes(profile.role) &&
      project.visibility === 'faculty' &&
      ['submitted','under_review','changes_requested','approved','rejected'].includes(project.status) &&
      (profile.role === 'admin' || (project.assigned_faculty_ids || []).includes(userId))
    ) {
      return {
        team_role: 'faculty',
        membership_status: 'active',
      };
    }
  }

  throw AppError(403, 'FORBIDDEN', 'You are not an active member of this project');
}

// Private project-wide rights: absent settings are off; failed reads fail closed.
async function taskAccessEnabled(projectId, flag) {
  const { data, error } = await supabaseAdmin.from('rf_project_task_access')
    .select(flag).eq('project_id', projectId).maybeSingle();
  if (error) throw AppError(503, 'TASK_ACCESS_UNAVAILABLE', 'Task access could not be verified');
  return data?.[flag] === true;
}

// Completed tasks are protected even when the new row/setting is absent.
async function completedAssignmentLocked(projectId) {
  const {data,error}=await supabaseAdmin.from('rf_project_task_access')
    .select('lock_completed_assignment').eq('project_id',projectId).maybeSingle();
  if(error)throw AppError(503,'TASK_ACCESS_UNAVAILABLE','Completed task access could not be verified');
  return data?.lock_completed_assignment !== false;
}
function completedLockError() {
  return AppError(403,'COMPLETED_ASSIGNMENT_LOCKED','Completed task assignment is locked. The leader can reopen it or change task access.');
}

// ─── Modules ───────────────────────────────────────────────

export async function listModules(projectId, userId) {
  await assertProjectMember(projectId, userId);

  const { data, error } = await supabaseAdmin
    .from('project_modules')
    .select('*')
    .eq('project_id', projectId)
    .order('sort_order')
    .order('created_at');

  if (error) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load modules');
  }

  return data || [];
}

export async function createModule(projectId, userId, payload) {
  await assertProjectMember(projectId, userId, { leaderOnly: true });

  const { data, error } = await supabaseAdmin
    .from('project_modules')
    .insert({
      project_id: projectId,
      title: payload.title,
      description: payload.description || null,
      responsible_member_id: payload.responsible_member_id || null,
      start_date: payload.start_date || null,
      due_date: payload.due_date || null,
      status: payload.status || 'todo',
      expected_deliverables: payload.expected_deliverables || null,
    })
    .select()
    .single();

  if (error) {
    console.error('[createModule]', error);
    throw AppError(500, 'CREATE_FAILED', 'Failed to create module');
  }

  await logActivity(projectId, userId, 'module.created', {
    module_id: data.id,
    title: data.title,
  });

  await notifyWorkspaceChange(projectId, userId, 'module_created', data);
  return data;
}

export async function updateModule(projectId, moduleId, userId, payload) {
  await assertProjectMember(projectId, userId, { leaderOnly: true });
  const { data: before, error: lookupError } = await supabaseAdmin.from('project_modules').select('title,description,responsible_member_id,start_date,due_date,status,expected_deliverables').eq('id', moduleId).eq('project_id', projectId).maybeSingle();
  if (lookupError) throw AppError(500, 'QUERY_FAILED', 'Failed to load item');
  if (!before) throw AppError(404, 'NOT_FOUND', 'Item not found');

  const { data, error } = await supabaseAdmin
    .from('project_modules')
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq('id', moduleId)
    .eq('project_id', projectId)
    .select()
    .single();

  if (error) {
    throw AppError(500, 'UPDATE_FAILED', 'Failed to update module');
  }

  const changes = workspaceChanges(before, data, ['title', 'description', 'responsible_member_id', 'start_date', 'due_date', 'status', 'expected_deliverables']);
  if (Object.keys(changes).length) {
    await logActivity(projectId,userId,'module.updated',{module_id:data.id,title:data.title,changes});
    await notifyWorkspaceChange(projectId, userId, 'module_updated', data, changes);
  }
  return data;
}

// ─── Tasks ─────────────────────────────────────────────────

export async function listTasks(projectId, userId) {
  await assertProjectMember(projectId, userId);

  const { data, error } = await supabaseAdmin
    .from('tasks')
    .select(`
      *,
      assignee:profiles!tasks_assigned_to_fkey(id, full_name),
      module:project_modules(id, title)
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load tasks');
  }

  return data || [];
}

export async function createTask(projectId, userId, payload) {
  const membership = await assertProjectMember(projectId, userId, { permission: 'tasks' });

  if (payload.assigned_to) {
    const { data: assigneeMember, error: assigneeError } = await supabaseAdmin
      .from('project_members')
      .select('id')
      .eq('project_id', projectId)
      .eq('student_id', payload.assigned_to)
      .eq('membership_status', 'active')
      .maybeSingle();

    if (assigneeError) {
      throw AppError(500, 'QUERY_FAILED', 'Failed to verify task assignee');
    }

    if (!assigneeMember) {
      throw AppError(400, 'INVALID_ASSIGNEE', 'Assignee must be an active project member');
    }
  }

  if (
    payload.assigned_to &&
    payload.assigned_to !== userId &&
    membership.team_role !== 'leader' &&
    !(await taskAccessEnabled(projectId, 'allow_create_assign'))
  ) {
    throw AppError(403, 'FORBIDDEN', 'The leader has not enabled creating tasks assigned to others');
  }

  const { data, error } = await supabaseAdmin
    .from('tasks')
    .insert({
      project_id: projectId,
      module_id: payload.module_id || null,
      title: payload.title,
      description: payload.description || null,
      assigned_to: payload.assigned_to || null,
      priority: payload.priority || 'medium',
      status: payload.status || 'todo',
      due_date: payload.due_date || null,
      estimated_effort: payload.estimated_effort || null,
      created_by: userId,
      rf_activity_actor_id: userId,
    })
    .select(`
      *,
      assignee:profiles!tasks_assigned_to_fkey(id, full_name),
      module:project_modules(id, title)
    `)
    .single();

  if (error) {
    console.error('[createTask]', error);
    throw AppError(500, 'CREATE_FAILED', 'Failed to create task');
  }

  // Task creation is audited atomically by rf_record_task_activity.

  const { data: members, error: membersError } = await supabaseAdmin
    .from('project_members')
    .select('student_id')
    .eq('project_id', projectId)
    .eq('membership_status', 'active');

  if (membersError) {
    console.warn('[createTask:members]', membersError.message);
  } else {
    const recipients = [...new Set((members || []).map(member => member.student_id))]
      .filter(recipientId => recipientId && recipientId !== userId);
    // One lookup for the entire batch, only if somebody will receive a notice.
    let actorName = null;
    if (recipients.length) {
      try {
        const { data: actor, error: actorError } = await supabaseAdmin.from('profiles')
          .select('full_name').eq('id', userId).maybeSingle();
        if (!actorError) actorName = actor?.full_name || null;
      } catch (err) {
        console.warn('[createTask:actor]', err.message);
      }
    }
    const rows = recipients.map((recipientId) => ({
        recipient_id: recipientId,
        type: data.assigned_to === recipientId ? 'task_assigned' : 'task_created',
        title:
          data.assigned_to === recipientId
            ? 'Task assigned to you'
            : 'New task on project',
        message:
          data.assigned_to === recipientId
            ? `You were assigned: ${data.title}`
            : `New task added: ${data.title}`,
        project_id: projectId,
        metadata: {
          event: 'task_created',
          actor_id: userId,
          actor_name: actorName,
          task_id: data.id,
          assigned_to: data.assigned_to,
        },
      }));

    if (rows.length) {
      const { error: notificationError } = await supabaseAdmin
        .from('notifications')
        .insert(rows);

      if (notificationError) {
        console.warn('[createTask:notifications]', notificationError.message);
      }
    }
  }

  return data;
}

export async function updateTask(projectId, taskId, userId, payload) {
  const membership = await assertProjectMember(projectId, userId, { permission: 'tasks' });

  const { data: existing, error: existingError } = await supabaseAdmin
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .eq('project_id', projectId)
    .maybeSingle();

  if (existingError) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load task');
  }

  if (!existing) {
    throw AppError(404, 'NOT_FOUND', 'Task not found');
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw AppError(400, 'INVALID_TASK_UPDATE', 'Provide a task update');
  }
  const isLeader = membership.team_role === 'leader';
  const explicitClaim = Object.prototype.hasOwnProperty.call(payload, 'claim_for_me');
  if (explicitClaim) {
    if (payload.claim_for_me !== true ||
        !Object.prototype.hasOwnProperty.call(payload, 'expected_assignee') ||
        Object.keys(payload).some(key => !['claim_for_me', 'expected_assignee'].includes(key))) {
      throw AppError(400, 'INVALID_TASK_UPDATE', 'A claim can only assign the task to yourself');
    }
    if (!isLeader && !(await taskAccessEnabled(projectId, 'allow_claim_assigned'))) {
      throw AppError(403, 'FORBIDDEN', 'The leader has not enabled taking ownership of tasks');
    }
    if (payload.expected_assignee !== (existing.assigned_to ?? null)) {
      throw AppError(409, 'TASK_CONFLICT', 'The assignee changed. Refresh and try again.');
    }
    payload = { assigned_to: userId };
  }
  const editableFields = new Set(['title', 'description', 'priority', 'status', 'assigned_to',
    'due_date', 'module_id', 'estimated_effort', 'actual_effort']);
  if (Object.keys(payload).some(key => !editableFields.has(key))) {
    throw AppError(400, 'INVALID_TASK_UPDATE', 'Unsupported task field');
  }
  const hasStatus = Object.prototype.hasOwnProperty.call(payload, 'status');
  if (hasStatus && !['todo', 'in_progress', 'blocked', 'completed'].includes(payload.status)) {
    throw AppError(400, 'INVALID_TASK_STATUS', 'Select a valid task status');
  }
  const unassigned = existing.assigned_to == null;
  const statusChanged = hasStatus && payload.status !== existing.status;
  const claiming = unassigned && statusChanged;
  const ownsTask = existing.assigned_to === userId || existing.created_by === userId;
  const hasAssignment = Object.prototype.hasOwnProperty.call(payload, 'assigned_to');

  // Leaders can change any task status without taking ownership.
  // Other members must already own an assigned task before changing status.
  if (!isLeader && statusChanged && !unassigned && existing.assigned_to !== userId) {
    if (existing.status === 'completed' && hasAssignment && payload.assigned_to !== existing.assigned_to && await completedAssignmentLocked(projectId)) throw completedLockError();
    throw AppError(403, 'FORBIDDEN', 'Assign this task to yourself before changing its status');
  }

  // An active member with task permission can claim a free task, but cannot
  // edit someone else's task metadata or assign it to another person.
  if (!isLeader && !ownsTask && !explicitClaim) {
    const statusOnly = Object.keys(payload).every(key => key === 'status' || key === 'assigned_to');
    if (!claiming || !statusOnly) {
      throw AppError(403, 'FORBIDDEN', 'You can only edit your own tasks or change the status of an unassigned task');
    }
  }
  if (!isLeader && !explicitClaim && hasAssignment && payload.assigned_to !== existing.assigned_to &&
      !(claiming && payload.assigned_to === userId)) {
    throw AppError(403, 'FORBIDDEN', 'Only the leader can reassign tasks');
  }
  if (!isLeader && !unassigned && existing.status === 'completed' && statusChanged) {
    throw AppError(403, 'FORBIDDEN', 'Only the leader can reopen an assigned completed task');
  }

  const updates = { ...payload };
  // Leader status changes preserve the existing assignment unless explicitly changed.
  // Normal members retain the existing automatic claim behavior for free tasks.
  if (claiming && !isLeader) {
    updates.assigned_to = userId;
  }
  if (existing.status === 'completed' &&
      Object.prototype.hasOwnProperty.call(updates,'assigned_to') &&
      (updates.assigned_to ?? null) !== (existing.assigned_to ?? null) &&
      await completedAssignmentLocked(projectId)) {
    // A leader may reopen an unassigned completed task without claiming it;
    // any explicitly requested assignment must wait until after reopening.
    if (isLeader && claiming && !hasAssignment && !explicitClaim) delete updates.assigned_to;
    else throw completedLockError();
  }
  if (updates.assigned_to && updates.assigned_to !== userId) {
    const { data: assignee, error: assigneeError } = await supabaseAdmin
      .from('project_members')
      .select('id')
      .eq('project_id', projectId)
      .eq('student_id', updates.assigned_to)
      .eq('membership_status', 'active')
      .maybeSingle();

    if (assigneeError) {
      throw AppError(500, 'QUERY_FAILED', 'Failed to verify task assignee');
    }

    if (!assignee) {
      throw AppError(400, 'INVALID_ASSIGNEE', 'Assignee must be an active project member');
    }
  }

  // Compare-and-set: a member who claimed it first cannot be overwritten by
  // another stale request. The status and assignment change in one UPDATE.
  let updateQuery = supabaseAdmin
    .from('tasks')
    .update({ ...updates, rf_activity_actor_id: userId, updated_at: new Date().toISOString() })
    .eq('id', taskId)
    .eq('project_id', projectId);
  updateQuery = unassigned
    ? updateQuery.is('assigned_to', null)
    : updateQuery.eq('assigned_to', existing.assigned_to);
  if (hasStatus || explicitClaim || Object.prototype.hasOwnProperty.call(updates,'assigned_to')) updateQuery = updateQuery.eq('status', existing.status);
  const { data, error } = await updateQuery
    .select(`
      *,
      assignee:profiles!tasks_assigned_to_fkey(id, full_name),
      module:project_modules(id, title)
    `)
    .maybeSingle();

  if (error) {
    if(error.message?.includes('COMPLETED_ASSIGNMENT_LOCKED')) throw completedLockError();
    throw AppError(500, 'UPDATE_FAILED', 'Failed to update task');
  }
  if (!data) {
    throw AppError(409, 'TASK_CONFLICT', 'This task changed while you were editing. Refresh and try again.');
  }

  // All task changes, including ordinary reassignment, are now audited inside the DB transaction.
  const changes = workspaceChanges(existing, data, ['title','description','assigned_to','priority','status','due_date','module_id','estimated_effort','actual_effort']);
  if (Object.keys(changes).length) {
    const event = changes.due_date ? 'task_deadline_updated' : changes.status ? 'task_status_updated' : 'task_updated';
    await notifyWorkspaceChange(projectId, userId, event, data, changes, Boolean(changes.assigned_to));
  }
  return data;
}

// ─── Milestones ────────────────────────────────────────────

export async function listMilestones(projectId, userId) {
  await assertProjectMember(projectId, userId);

  const { data, error } = await supabaseAdmin
    .from('milestones')
    .select('*')
    .eq('project_id', projectId)
    .order('sort_order')
    .order('planned_date');

  if (error) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load milestones');
  }

  return data || [];
}

export async function createMilestone(projectId, userId, payload) {
  await assertProjectMember(projectId, userId, { leaderOnly: true });

  const { data, error } = await supabaseAdmin
    .from('milestones')
    .insert({
      project_id: projectId,
      title: payload.title,
      description: payload.description || null,
      planned_date: payload.planned_date || null,
      status: payload.status || 'pending',
    })
    .select()
    .single();

  if (error) {
    throw AppError(500, 'CREATE_FAILED', 'Failed to create milestone');
  }

  await logActivity(projectId, userId, 'milestone.created', {
    milestone_id: data.id,
    title: data.title,
  });

  await notifyWorkspaceChange(projectId, userId, 'milestone_created', data);
  return data;
}

export async function updateMilestone(projectId, milestoneId, userId, payload) {
  await assertProjectMember(projectId, userId, { leaderOnly: true });
  const { data: before, error: lookupError } = await supabaseAdmin.from('milestones').select('title,description,planned_date,status,completed_at').eq('id', milestoneId).eq('project_id', projectId).maybeSingle();
  if (lookupError) throw AppError(500, 'QUERY_FAILED', 'Failed to load item');
  if (!before) throw AppError(404, 'NOT_FOUND', 'Item not found');

  const updates = {
    ...payload,
    updated_at: new Date().toISOString(),
  };

  if (payload.status === 'completed' && !payload.completed_at) {
    updates.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabaseAdmin
    .from('milestones')
    .update(updates)
    .eq('id', milestoneId)
    .eq('project_id', projectId)
    .select()
    .single();

  if (error) {
    throw AppError(500, 'UPDATE_FAILED', 'Failed to update milestone');
  }

  const changes = workspaceChanges(before, data, ['title', 'description', 'planned_date', 'status', 'completed_at']);
  if (Object.keys(changes).length) {
    await logActivity(projectId,userId,'milestone.updated',{milestone_id:data.id,title:data.title,changes});
    await notifyWorkspaceChange(projectId, userId, 'milestone_updated', data, changes);
  }
  return data;
}

// ─── Progress ──────────────────────────────────────────────

export async function calculateProgress(projectId, userId) {
  await assertProjectMember(projectId, userId);

  const { data: tasks, error: tasksError } = await supabaseAdmin
    .from('tasks')
    .select('id, status, priority, due_date')
    .eq('project_id', projectId);

  if (tasksError) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to calculate task progress');
  }

  const { data: milestones, error: milestonesError } = await supabaseAdmin
    .from('milestones')
    .select('id, status, planned_date')
    .eq('project_id', projectId);

  if (milestonesError) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to calculate milestone progress');
  }

  const allTasks = tasks || [];
  const eligible = allTasks.filter((task) => task.status !== 'cancelled');
  const completed = eligible.filter((task) => task.status === 'completed');
  const blocked = eligible.filter((task) => task.status === 'blocked');

  const now = new Date();

  const overdue = eligible.filter(
    (task) =>
      task.due_date &&
      task.status !== 'completed' &&
      new Date(task.due_date) < now,
  );

  const taskProgress =
    eligible.length === 0
      ? 0
      : Math.round((completed.length / eligible.length) * 100);

  const allMilestones = milestones || [];
  const completedMilestones = allMilestones.filter(
    (milestone) => milestone.status === 'completed',
  );

  const milestoneProgress =
    allMilestones.length === 0
      ? null
      : Math.round((completedMilestones.length / allMilestones.length) * 100);

  let health = 'on_track';

  if (eligible.length > 0 && blocked.length / eligible.length > 0.3) {
    health = 'blocked';
  } else if (overdue.length > 0) {
    health = 'at_risk';
  } else if (
    eligible.length > 3 &&
    completed.length === 0
  ) {
    health = 'delayed';
  }

  if (
    eligible.length > 0 &&
    completed.length === eligible.length &&
    (allMilestones.length === 0 ||
      completedMilestones.length === allMilestones.length)
  ) {
    health = 'completed';
  }

  return {
    task_progress: taskProgress,
    milestone_progress: milestoneProgress,
    completed_tasks: completed.length,
    total_tasks: eligible.length,
    blocked_tasks: blocked.length,
    overdue_tasks: overdue.length,
    completed_milestones: completedMilestones.length,
    total_milestones: allMilestones.length,
    health,
  };
}

// ─── Activity / audit ──────────────────────────────────────

async function logActivity(projectId, actorId, action, metadata = {}) {
  const { error } = await supabaseAdmin.from('audit_logs').insert({
    actor_id: actorId,
    action,
    entity_type: 'project',
    entity_id: projectId,
    metadata,
  });

  if (error) {
    console.warn('[logActivity]', error.message);
  }
}

export async function listActivity(projectId, userId, { limit = 50 } = {}) {
  await assertProjectMember(projectId, userId);

  const { data, error } = await supabaseAdmin
    .from('audit_logs')
    .select(`
      id, action, metadata, created_at,
      actor:profiles!audit_logs_actor_id_fkey(id, full_name)
    `)
    .eq('entity_type', 'project')
    .eq('entity_id', projectId)
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 100));

  if (error) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load activity');
  }

  return data || [];
}

// ─── Files ─────────────────────────────────────────────────

export async function getUploadUrl(
  projectId,
  userId,
  { filename, mime_type, size_bytes, file_kind },
) {
  await assertProjectMember(projectId, userId, { permission: 'upload' });

  const maxSize = 20 * 1024 * 1024;

  if (size_bytes && size_bytes > maxSize) {
    throw AppError(400, 'FILE_TOO_LARGE', 'File exceeds 20 MB limit');
  }

  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp',
    'text/plain',
    'text/csv',
    'video/mp4',
    'video/webm',
  ];

  if (mime_type && !allowed.includes(mime_type)) {
    throw AppError(400, 'INVALID_TYPE', 'File type not allowed');
  }

  const safeName = String(filename || 'upload')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);

  const storagePath = `${projectId}/${userId}/${Date.now()}_${safeName}`;

  const { data, error } = await supabaseAdmin.storage
    .from('project-files')
    .createSignedUploadUrl(storagePath);

  if (error) {
    console.error('[getUploadUrl]', error);

    return {
      storage_path: storagePath,
      signed_url: null,
      token: null,
      error: 'Storage bucket may not be configured. Create a private bucket named "project-files".',
      meta: { filename: safeName, mime_type, size_bytes, file_kind },
    };
  }

  return {
    storage_path: storagePath,
    signed_url: data.signedUrl,
    token: data.token,
    meta: { filename: safeName, mime_type, size_bytes, file_kind },
  };
}

export async function confirmUpload(
  projectId,
  userId,
  { storage_path, original_name, mime_type, size_bytes, file_kind },
) {
  await assertProjectMember(projectId, userId, { permission: 'upload' });

  if (!storage_path || !storage_path.startsWith(`${projectId}/${userId}/`)) {
    throw AppError(400, 'INVALID_PATH', 'Invalid storage path');
  }

  const { data, error } = await supabaseAdmin
    .from('project_files')
    .insert({
      project_id: projectId,
      uploaded_by: userId,
      original_name: original_name || storage_path.split('/').pop(),
      storage_path,
      mime_type: mime_type || null,
      size_bytes: size_bytes || null,
      file_kind: file_kind || 'other',
      visibility: 'team',
    })
    .select()
    .single();

  if (error) {
    console.error('[confirmUpload]', error);
    throw AppError(
      500,
      'CONFIRM_FAILED',
      'Failed to record file metadata. Ensure project_files table exists.',
    );
  }

  await logActivity(projectId, userId, 'file.uploaded', {
    file_id: data.id,
    name: data.original_name, size_bytes:data.size_bytes, file_kind:data.file_kind,
  });

  return data;
}

export async function listFiles(projectId, userId) {
  await assertProjectMember(projectId, userId, { allowFaculty: true });

  const { data, error } = await supabaseAdmin
    .from('project_files')
    .select(`
      id, original_name, mime_type, size_bytes, file_kind, visibility, version, created_at,
      uploader:profiles!project_files_uploaded_by_fkey(id, full_name)
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[listFiles]', error);
    throw AppError(500, 'QUERY_FAILED', 'Failed to load project files');
  }

  return data || [];
}

export async function getDownloadUrl(projectId, fileId, userId) {
  await assertProjectMember(projectId, userId, { allowFaculty: true });

  const { data: file, error } = await supabaseAdmin
    .from('project_files')
    .select('storage_path, original_name')
    .eq('id', fileId)
    .eq('project_id', projectId)
    .maybeSingle();

  if (error) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load file');
  }

  if (!file) {
    throw AppError(404, 'NOT_FOUND', 'File not found');
  }

  const { data, error: signError } = await supabaseAdmin.storage
    .from('project-files')
    .createSignedUrl(file.storage_path, 60 * 10);

  if (signError) {
    throw AppError(500, 'SIGN_FAILED', 'Failed to generate download URL');
  }

  return {
    url: data.signedUrl,
    filename: file.original_name,
  };
}

export async function deleteFile(projectId, fileId, userId) {
  const membership = await assertProjectMember(projectId, userId, { permission: 'delete_files' });

  const { data: file, error } = await supabaseAdmin
    .from('project_files')
    .select('*')
    .eq('id', fileId)
    .eq('project_id', projectId)
    .maybeSingle();

  if (error) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load file');
  }

  if (!file) {
    throw AppError(404, 'NOT_FOUND', 'File not found');
  }

  if (membership.team_role !== 'leader' && file.uploaded_by !== userId) {
    throw AppError(403, 'FORBIDDEN', 'You can only delete files you uploaded');
  }

  const { error: storageError } = await supabaseAdmin.storage
    .from('project-files')
    .remove([file.storage_path]);

  if (storageError) {
    console.warn('[deleteFile:storage]', storageError.message);
  }

  const { error: deleteError } = await supabaseAdmin
    .from('project_files')
    .delete()
    .eq('id', fileId)
    .eq('project_id', projectId);

  if (deleteError) {
    throw AppError(500, 'DELETE_FAILED', 'Failed to delete file metadata');
  }

  await logActivity(projectId, userId, 'file.deleted', {
    file_id: fileId,
    name: file.original_name,
  });

  return { success: true };
}

// ─── Links ─────────────────────────────────────────────────

export async function listLinks(projectId, userId) {
  await assertProjectMember(projectId, userId);

  const { data, error } = await supabaseAdmin
    .from('project_links')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) {
    throw AppError(500, 'QUERY_FAILED', 'Failed to load project links');
  }

  return data || [];
}

export async function createLink(projectId, userId, payload) {
  await assertProjectMember(projectId, userId, { permission: 'links' });

  const { data, error } = await supabaseAdmin
    .from('project_links')
    .insert({
      project_id: projectId,
      label: payload.label,
      url: payload.url,
      link_type: payload.link_type || 'other',
      created_by: userId,
    })
    .select()
    .single();

  if (error) {
    throw AppError(500, 'CREATE_FAILED', 'Failed to create link');
  }

  await logActivity(projectId,userId,'link.created',{link_id:data.id,title:data.label,link_type:data.link_type});
  return data;
}

// ─── My tasks ──────────────────────────────────────────────

export async function deleteMyTasks(userId, taskIds) {
  // Legacy endpoint name kept for backwards compatibility only.
  // It now dismisses inbox entries; never deletes or updates project tasks.
  const { data: removedIds, error } = await supabaseAdmin.rpc('rf_dismiss_task_inbox_for_user', {
    p_user_id: userId,
    p_task_ids: taskIds,
    p_clear_all: false,
  });
  if (error) {
    console.error('[dismissMyTasks]', error);
    throw AppError(500, 'DISMISS_FAILED', 'Could not remove tasks from your inbox');
  }
  return Array.isArray(removedIds) ? removedIds.length : 0;
}

export async function listMyTasks(userId) {
  const { data, error } = await supabaseAdmin
    .from('tasks')
    .select(`
      *,
      project:projects(id, title, project_code, status),
      assignee:profiles!tasks_assigned_to_fkey(id, full_name)
    `)
    .eq('assigned_to', userId)
    .order('updated_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('[listMyTasks]', error);
    throw AppError(500, 'QUERY_FAILED', 'Failed to load your tasks');
  }

  return data || [];
}

// ─── Notifications ─────────────────────────────────────────


export async function listNotifications(userId, { unreadOnly = false } = {}) {
  let query = supabaseAdmin
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (unreadOnly) {
    query = query.eq('is_read', false);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[listNotifications]', error);
    throw AppError(500, 'QUERY_FAILED', 'Failed to load notifications');
  }

  return data || [];
}

export async function markNotificationRead(notificationId, userId) {
  const { data, error } = await supabaseAdmin
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('recipient_id', userId)
    .select()
    .maybeSingle();

  if (error) {
    console.error('[markNotificationRead]', error);
    throw AppError(500, 'UPDATE_FAILED', 'Failed to update notification');
  }

  if (!data) {
    throw AppError(404, 'NOT_FOUND', 'Notification not found');
  }

  return data;
}

export async function markAllNotificationsRead(userId) {
  const { count, error } = await supabaseAdmin
    .from('notifications')
    .update({ is_read: true }, { count: 'exact' })
    .eq('recipient_id', userId)
    .eq('is_read', false);

  if (error) {
    console.error('[markAllNotificationsRead]', error);
    throw AppError(
      500,
      'UPDATE_FAILED',
      'Failed to mark all notifications as read',
    );
  }

  return {
    success: true,
    updated: count ?? 0,
  };
}

export async function deleteNotification(notificationId, userId) {
  const { data, error } = await supabaseAdmin
    .from('notifications')
    .delete()
    .eq('id', notificationId)
    .eq('recipient_id', userId)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('[deleteNotification]', error);
    throw AppError(500, 'DELETE_FAILED', 'Failed to delete notification');
  }

  if (!data) {
    throw AppError(404, 'NOT_FOUND', 'Notification not found');
  }

  return {
    success: true,
    deleted: data.id,
  };
}


export async function deleteAllNotifications(userId) {
  const { count, error } = await supabaseAdmin
    .from('notifications')
    .delete({ count: 'exact' })
    .eq('recipient_id', userId);

  if (error) {
    console.error('[deleteAllNotifications]', error);
    throw AppError(
      500,
      'DELETE_FAILED',
      'Failed to delete notifications',
    );
  }

  return {
    success: true,
    deleted: count ?? 0,
  };
}


