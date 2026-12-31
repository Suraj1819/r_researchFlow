import { supabaseAdmin } from '../config/supabase.js';

const TEAM_LIMIT = 5;
const INVITATION_DAYS = 14;

const ACTIVE = 'active';
const PENDING = 'pending';

function createError(
  message,
  status = 400,
  code = 'INVITATION_ERROR',
) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function throwDatabaseError(error, message) {
  if (!error) return;

  console.error('[invitationService]', error);

  throw createError(
    message,
    error.status || 500,
    error.code || 'DATABASE_ERROR',
  );
}

function isExpired(invitation) {
  if (!invitation?.expires_at) return true;

  const expiry = new Date(invitation.expires_at).getTime();

  return !Number.isFinite(expiry) || expiry <= Date.now();
}

function getExpiryDate() {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + INVITATION_DAYS);
  return expiry.toISOString();
}

/**
 * Synchronize the original invitation notification with the
 * actual invitation status in project_invitations.
 *
 * Notification synchronization must not undo a successful
 * invitation response if a notification update fails.
 */

async function syncInvitationNotificationStatuses(changes) {
  if (!changes.length) return;
  // Read only actionable notifications for the changed invitation IDs, never
  // the entire notification inbox. Preserve unrelated metadata.
  const changed = new Map(changes.map(item => [String(item.invitationId), item]));
  try {
    for (let offset = 0; offset < changes.length; offset += 50) {
      const ids = changes.slice(offset, offset + 50).map(item => String(item.invitationId));
      let query = supabaseAdmin.from('notifications')
        .select('id, metadata, recipient_id').eq('type', 'invitation');
      query = ids.length === 1
        ? query.eq('metadata->>invitation_id', ids[0])
        : query.in('metadata->>invitation_id', ids);
      // The common single-invitation path also filters the recipient in SQL.
      if (ids.length === 1 && changed.get(ids[0])?.userId) {
        query = query.eq('recipient_id', changed.get(ids[0]).userId);
      }
      const { data, error } = await query;
      if (error) throw error;
      for (const notification of data || []) {
        const metadata = notification.metadata || {};
        const next = changed.get(String(metadata.invitation_id));
        if (!next || notification.recipient_id !== next.userId ||
          metadata.invitation_status === next.status) continue;
        // Do not let a response from a previous invitation generation overwrite
        // the unread/pending state of a newly resent invitation.
        if (metadata.expires_at && next.expiresAt && metadata.expires_at !== next.expiresAt) continue;
        let write = supabaseAdmin.from('notifications')
          .update({ metadata: { ...metadata, invitation_status: next.status } })
          .eq('id', notification.id).eq('recipient_id', next.userId).eq('type', 'invitation');
        if (metadata.expires_at) write = write.eq('metadata->>expires_at', metadata.expires_at);
        const { error: updateError } = await write;
        if (updateError) console.warn('[invitation notification sync]', updateError.code || updateError.message);
      }
    }
  } catch (error) {
    console.warn('[invitation notification sync]', error?.code || error?.message);
  }
}

async function syncInvitationNotificationStatus(change) {
  return syncInvitationNotificationStatuses([change]);
}

// Retain previous invitation messages as read-only history. A resent
// invitation has the same database ID, so older cards must no longer be actionable.
async function archivePreviousInvitationCards(invitation) {
  try {
    const { error } = await supabaseAdmin.from('notifications')
      .update({ type: 'info' })
      .eq('recipient_id', invitation.invitee_id)
      .eq('type', 'invitation')
      .eq('metadata->>invitation_id', String(invitation.id));
    if (error) throw error;
  } catch (error) {
    console.warn('[invitation history]', error?.code || error?.message);
  }
}

async function getTeamProject(projectId) {
  const { data: project, error } = await supabaseAdmin
    .from('projects')
    .select('id, title, status, ownership_mode, visibility, created_by')
    .eq('id', projectId)
    .maybeSingle();

  throwDatabaseError(error, 'Unable to load project.');

  if (!project) {
    throw createError(
      'Project not found.',
      404,
      'PROJECT_NOT_FOUND',
    );
  }

  if (project.visibility === 'private') {
    throw createError('Invitations are unavailable for private projects.', 403, 'PRIVATE_PROJECT');
  }

  if (project.ownership_mode !== 'team') {
    throw createError(
      'Invitations are only available for team projects.',
      400,
      'SOLO_PROJECT',
    );
  }

  return project;
}

// Authoritative permissions are shared with the Settings and Team tabs.
async function requireProjectCreator(projectId, userId, sending = false) {
  const project = await getTeamProject(projectId);
  const { data: access, error } = await supabaseAdmin.rpc('rf_team_request_access', {
    p_project: projectId, p_actor: userId,
  });
  throwDatabaseError(error, 'Unable to verify team permissions.');
  if (!access?.active_member) throw createError('Active membership required.', 403, 'FORBIDDEN');
  if (sending && !access.can_invite) {
    if (access.invitations_locked_by_status) throw createError('Invitations are unavailable while the project is locked.', 409, 'PROJECT_LOCKED');
    throw createError('The team leader has disabled your invitation permission.', 403, 'INVITATIONS_LOCKED');
  }
  if (!sending && !access.can_list_invitations) throw createError('Invitation access is disabled.', 403, 'FORBIDDEN');
  return { ...project, invitation_access: access };
}

async function resolveInvitee({
  invitee_id,
  registration_number,
}) {
  if (invitee_id) {
    const { data, error } = await supabaseAdmin.from('profiles')
      .select('id, full_name, registration_number, role, is_active')
      .eq('id', invitee_id).eq('role', 'student').eq('is_active', true).maybeSingle();
    throwDatabaseError(error, 'Unable to verify selected student.');
    if (!data) throw createError('The selected student is inactive or does not exist.', 404, 'STUDENT_NOT_FOUND');
    const norm = value => String(value ?? '').trim().toLowerCase();
    if (registration_number != null && (!norm(registration_number) || norm(registration_number) !== norm(data.registration_number))) {
      throw createError('The selected student does not match the registration number.', 400, 'STUDENT_MISMATCH');
    }
    return data;
  }
  if (
    registration_number !== undefined &&
    registration_number !== null
  ) {
    const regNo = String(registration_number).trim();

    if (!regNo) {
      throw createError('Registration number cannot be empty.');
    }

    const activeStudents = () => supabaseAdmin
      .from('profiles')
      .select('id, full_name, registration_number, role, is_active')
      .eq('role', 'student')
      .eq('is_active', true);

    const exact = await activeStudents().eq('registration_number', regNo).maybeSingle();
    throwDatabaseError(exact.error, 'Unable to verify the registration number.');
    let data = exact.data;

    // PostgREST also treats '*' as a LIKE wildcard.
    if (!data && !regNo.includes('*')) {
      const literal = regNo.replace(/[\\%_]/g, '\\$&');
      const folded = await activeStudents().ilike('registration_number', literal).limit(2);
      throwDatabaseError(folded.error, 'Unable to verify the registration number.');

      if (folded.data?.length > 1) {
        throw createError('Enter the registration number exactly as it appears on the student profile.', 409, 'AMBIGUOUS_REGISTRATION');
      }
      data = folded.data?.[0];
    }

    if (!data) {
      throw createError(
        'No active student has this registration number. Check the number saved on their profile.',
        404,
        'STUDENT_NOT_FOUND',
      );
    }

    if (invitee_id && data.id !== invitee_id) {
      throw createError(
        'The selected student does not match the registration number.',
        400,
        'STUDENT_MISMATCH',
      );
    }

    return data;
  }

  if (!invitee_id) {
    throw createError(
      'Provide an exact registration number or a selected student profile.',
    );
  }

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('id, full_name, registration_number, role, is_active')
    .eq('id', invitee_id)
    .eq('role', 'student')
    .eq('is_active', true)
    .maybeSingle();

  throwDatabaseError(
    error,
    'Unable to verify the selected student.',
  );

  if (!data) {
    throw createError(
      'The selected student is inactive or does not exist.',
      404,
      'STUDENT_NOT_FOUND',
    );
  }

  return data;
}

async function getExistingMembership(projectId, studentId) {
  const { data, error } = await supabaseAdmin
    .from('project_members')
    .select('id, student_id, team_role, membership_status')
    .eq('project_id', projectId)
    .eq('student_id', studentId)
    .maybeSingle();

  throwDatabaseError(
    error,
    'Unable to check project membership.',
  );

  return data;
}

async function getExistingInvitation(projectId, inviteeId) {
  const { data, error } = await supabaseAdmin
    .from('project_invitations')
    .select(
      'id, project_id, invitee_id, invited_by, status, expires_at, message, created_at',
    )
    .eq('project_id', projectId)
    .eq('invitee_id', inviteeId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  throwDatabaseError(
    error,
    'Unable to check existing invitations.',
  );

  return data;
}


async function getTeamCounts(projectId) {
  const [membersResult, invitationsResult] = await Promise.all([
    supabaseAdmin
      .from('project_members')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId)
      .eq('membership_status', ACTIVE),

    supabaseAdmin
      .from('project_invitations')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId)
      .eq('status', PENDING)
      .gt('expires_at', new Date().toISOString()),
  ]);

  throwDatabaseError(
    membersResult.error,
    'Unable to count active team members.',
  );

  throwDatabaseError(
    invitationsResult.error,
    'Unable to count pending invitations.',
  );

  return {
    activeCount: membersResult.count ?? 0,
    pendingCount: invitationsResult.count ?? 0,
  };
}


// Expire only invitations that are still pending and actually expired at
// write time. List endpoints already hold the IDs; no extra individual reads.
async function expireInvitations(invitations) {
  const ids = [...new Set(invitations.filter(item => item?.status === PENDING && isExpired(item)).map(item => item.id))];
  if (!ids.length) return new Map();
  const expired = [];
  const now = new Date().toISOString();
  for (let offset = 0; offset < ids.length; offset += 100) {
    const { data, error } = await supabaseAdmin.from('project_invitations')
      .update({ status: 'expired', updated_at: now })
      .in('id', ids.slice(offset, offset + 100)).eq('status', PENDING)
      .or('expires_at.is.null,expires_at.lte.' + now)
      .select('id, invitee_id, invited_by, project_id, expires_at');
    throwDatabaseError(error, 'Unable to expire the invitation.');
    expired.push(...(data || []));
  }
  await syncInvitationNotificationStatuses(expired.map(item => ({
    invitationId: item.id, userId: item.invitee_id, status: 'expired', expiresAt: item.expires_at,
  })));
  // Only the successful pending -> expired transition creates a notification.
  await notifyUsers(expired.filter(item => item.invited_by && item.invited_by !== item.invitee_id).map(item => ({
    userId: item.invited_by, title: 'Invitation expired',
    message: 'A team invitation expired without a response.',
    type: 'info', projectId: item.project_id,
    metadata: { event: 'invitation_expired', invitation_id: item.id,
      invitation_status: 'expired', expires_at: item.expires_at },
  })));
  return new Map(expired.map(item => [item.id, item]));
}

async function notifyUsers(notices) {
  const rows = notices.filter(notice => notice.userId).map(notice => ({
    recipient_id: notice.userId, title: notice.title, message: notice.message,
    type: notice.type || 'info', project_id: notice.projectId || null,
    metadata: notice.metadata || {}, is_read: false,
  }));
  for (let offset = 0; offset < rows.length; offset += 200) {
    try {
      const { error } = await supabaseAdmin.from('notifications').insert(rows.slice(offset, offset + 200));
      if (error) throw error;
    } catch (error) {
      console.warn('[invitation notification]', error?.code || error?.message);
    }
  }
}

async function notifyUser(notice) {
  return notifyUsers([notice]);
}

export async function createInvitation(
  projectId,
  inviterId,
  {
    invitee_id,
    registration_number,
    message = '',
  } = {},
) {
  if (!projectId || !inviterId) {
    throw createError('Project ID and inviter ID are required.');
  }

  if (!invitee_id && !registration_number) {
    throw createError(
      'Provide an exact registration number or selected student profile.',
    );
  }

  const project = await requireProjectCreator(
    projectId,
    inviterId,
    true,
  );

  const invitee = await resolveInvitee({
    invitee_id,
    registration_number,
  });

  if (invitee.id === inviterId) {
    throw createError('You cannot invite yourself.');
  }

  const existingMember = await getExistingMembership(
    projectId,
    invitee.id,
  );

  if (existingMember?.membership_status === ACTIVE) {
    throw createError(
      'This student is already an active team member.',
      409,
      'ALREADY_MEMBER',
    );
  }

  let existingInvitation = await getExistingInvitation(
    projectId,
    invitee.id,
  );

  if (
    existingInvitation?.status === PENDING &&
    isExpired(existingInvitation)
  ) {
    const expired = await expireInvitations([existingInvitation]);
    existingInvitation = expired.has(existingInvitation.id)
      ? { ...existingInvitation, status: 'expired' }
      : await getExistingInvitation(projectId, invitee.id);
  }

  if (
    existingInvitation?.status === PENDING &&
    !isExpired(existingInvitation)
  ) {
    throw createError(
      'A pending invitation already exists for this student.',
      409,
      'INVITATION_EXISTS',
    );
  }

  const { activeCount, pendingCount } =
    await getTeamCounts(projectId);

  if (activeCount + pendingCount >= TEAM_LIMIT) {
    throw createError(
      `The team limit is ${TEAM_LIMIT}, counting active members and pending invitations together.`,
      409,
      'TEAM_LIMIT_REACHED',
    );
  }

  const now = new Date().toISOString();

  const invitationPayload = {
    project_id: projectId,
    invitee_id: invitee.id,
    invited_by: inviterId,
    status: PENDING,
    message: String(message || '').trim() || null,
    expires_at: getExpiryDate(),
    responded_at: null,
    inbox_hidden_at: null,
    updated_at: now,
  };

  // Recheck permissions immediately before the invitation write.
  const { data: permissionNow, error: permissionError } = await supabaseAdmin.rpc('rf_team_request_access', {
    p_project: projectId, p_actor: inviterId,
  });
  throwDatabaseError(permissionError, 'Unable to verify invitation permissions.');
  if (!permissionNow?.can_invite) throw createError('Invitation access has changed. Refresh and try again.', 403, 'INVITATIONS_LOCKED');

  let invitation;
  let invitationError;

  if (existingInvitation?.id) {
    const result = await supabaseAdmin
      .from('project_invitations')
      .update(invitationPayload)
      .eq('id', existingInvitation.id)
      .eq('status', existingInvitation.status)
      .select('*')
      .maybeSingle();

    invitation = result.data;
    invitationError = result.error;
  } else {
    const result = await supabaseAdmin
      .from('project_invitations')
      .insert({
        ...invitationPayload,
        created_at: now,
      })
      .select('*')
      .single();

    invitation = result.data;
    invitationError = result.error;
  }

  throwDatabaseError(
    invitationError,
    'Unable to create the invitation.',
  );

  if (!invitation) {
    throw createError(
      'The invitation changed. Refresh and try again.',
      409,
    );
  }

  if (project.status === 'draft') {
    const { error } = await supabaseAdmin
      .from('projects')
      .update({
        status: 'awaiting_members',
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId)
      .eq('status', 'draft');

    if (error) {
      console.error(
        '[createInvitation] project status update:',
        error,
      );
    }
  }

  const resent = Boolean(existingInvitation?.id);
  if (resent) await archivePreviousInvitationCards(invitation);
  await notifyUser({
    userId: invitee.id,
    title: resent ? 'Project invitation resent' : 'Project team invitation',
    message: `You have been invited to join "${project.title}".`,
    type: 'invitation',
    projectId,
    metadata: {
      event: resent ? 'invitation_resent' : 'invitation_created',
      invitation_id: invitation.id,
      invitation_status: invitation.status,
      invited_by: inviterId,
      expires_at: invitation.expires_at,
    },
  });

  return {
    invitation,
    invitee: {
      id: invitee.id,
      full_name: invitee.full_name,
      registration_number: invitee.registration_number,
    },
    team: {
      activeCount,
      pendingCount: pendingCount + 1,
      limit: TEAM_LIMIT,
    },
  };
}

export async function respondToInvitation(
  invitationId,
  userId,
  accept,
) {
  if (!invitationId || !userId) {
    throw createError(
      'Invitation ID and authenticated user are required.',
    );
  }

  const { data: invitation, error } = await supabaseAdmin
    .from('project_invitations')
    .select(`
      *,
      project:projects (
        id,
        title,
        status,
        ownership_mode,
        visibility,
        created_by
      )
    `)
    .eq('id', invitationId)
    .maybeSingle();

  throwDatabaseError(
    error,
    'Unable to load the invitation.',
  );

  if (!invitation) {
    throw createError(
      'Invitation not found.',
      404,
      'NOT_FOUND',
    );
  }

  if (invitation.invitee_id !== userId) {
    throw createError(
      'You are not authorized to respond to this invitation.',
      403,
      'FORBIDDEN',
    );
  }

  if (invitation.status !== PENDING) {
    await syncInvitationNotificationStatus({
      invitationId: invitation.id,
      userId,
      status: invitation.status,
      expiresAt: invitation.expires_at,
    });

    throw createError(
      'This invitation is no longer pending.',
      409,
      'INVITATION_NOT_PENDING',
    );
  }

  if (isExpired(invitation)) {
    await expireInvitations([invitation]);

    throw createError(
      'This invitation has expired.',
      410,
      'INVITATION_EXPIRED',
    );
  }

  const project = invitation.project;

  if (!project) {
    throw createError(
      'The associated project no longer exists.',
      404,
    );
  }

  const now = new Date().toISOString();

  if (accept) {
    if (project.visibility === 'private') {
      throw createError('This project is private.', 403, 'PRIVATE_PROJECT');
    }
    if (project.ownership_mode !== 'team') {
      throw createError(
        'Invitations cannot be accepted for solo projects.',
        409,
        'SOLO_PROJECT',
      );
    }

    // Allow previously created invitations to be accepted
    // even if the project is locked.
    // New invitations remain blocked by requireProjectCreator()
    // and getTeamProject().

    const existingMember = await getExistingMembership(
      invitation.project_id,
      userId,
    );

    if (existingMember?.membership_status === ACTIVE) {
      throw createError(
        'You are already an active member of this project.',
        409,
        'ALREADY_MEMBER',
      );
    }

    const { activeCount, pendingCount } =
      await getTeamCounts(invitation.project_id);

    if (activeCount >= TEAM_LIMIT) {
      throw createError(
        'The team has reached its member limit.',
        409,
        'TEAM_LIMIT_REACHED',
      );
    }

    const membershipPayload = {
      project_id: invitation.project_id,
      student_id: userId,
      team_role: 'member',
      membership_status: ACTIVE,
      invited_by: invitation.invited_by,
      invited_at: invitation.created_at || now,
      accepted_at: now,
      removed_at: null,
      updated_at: now,
    };

    const { data: membership, error: membershipError } =
      await supabaseAdmin
        .from('project_members')
        .upsert(membershipPayload, {
          onConflict: 'project_id,student_id',
        })
        .select('*')
        .single();

    throwDatabaseError(
      membershipError,
      'Unable to activate your team membership.',
    );

    const {
      data: acceptedInvitation,
      error: acceptError,
    } = await supabaseAdmin
      .from('project_invitations')
      .update({
        status: 'accepted',
        responded_at: now,
        updated_at: now,
      })
      .eq('id', invitationId)
      .eq('invitee_id', userId)
      .eq('status', PENDING)
      .gt('expires_at', now)
      .select('*')
      .maybeSingle();

    if (acceptError || !acceptedInvitation) {
      if (existingMember) {
        await supabaseAdmin
          .from('project_members')
          .update({
            membership_status:
              existingMember.membership_status,
            removed_at:
              existingMember.membership_status === 'removed'
                ? now
                : null,
            updated_at: now,
          })
          .eq('id', existingMember.id);
      } else {
        await supabaseAdmin
          .from('project_members')
          .delete()
          .eq('project_id', invitation.project_id)
          .eq('student_id', userId)
          .eq('membership_status', ACTIVE);
      }

      throwDatabaseError(
        acceptError,
        'Unable to accept the invitation.',
      );

      throw createError(
        'The invitation changed while being accepted. Refresh and try again.',
        409,
        'INVITATION_CONFLICT',
      );
    }

    await syncInvitationNotificationStatus({
      invitationId: invitation.id,
      userId,
      status: 'accepted',
      expiresAt: invitation.expires_at,
    });

    await notifyUser({
      userId: invitation.invited_by,
      title: 'Invitation accepted',
      message: `Your invitation to "${project.title}" was accepted.`,
      type: 'success',
      projectId: invitation.project_id,
      metadata: {
        event: 'invitation_accepted',
        invitation_id: invitation.id,
        invitation_status: 'accepted',
        actor_id: userId,
        expires_at: invitation.expires_at,
      },
    });

    return {
      invitation: acceptedInvitation,
      membership,
      accepted: true,
      team: {
        activeCount: activeCount + 1,
        pendingCount: Math.max(0, pendingCount - 1),
        limit: TEAM_LIMIT,
      },
    };
  }

  const {
    data: declinedInvitation,
    error: declineError,
  } = await supabaseAdmin
    .from('project_invitations')
    .update({
      status: 'declined',
      responded_at: now,
      updated_at: now,
    })
    .eq('id', invitationId)
    .eq('invitee_id', userId)
    .eq('status', PENDING)
    .gt('expires_at', now)
    .select('*')
    .maybeSingle();

  throwDatabaseError(
    declineError,
    'Unable to decline the invitation.',
  );

  if (!declinedInvitation) {
    throw createError(
      'The invitation expired or changed. Refresh and try again.',
      409,
      'INVITATION_CONFLICT',
    );
  }

  await syncInvitationNotificationStatus({
    invitationId: invitation.id,
    userId,
    status: 'declined',
    expiresAt: invitation.expires_at,
  });

  await notifyUser({
    userId: invitation.invited_by,
    title: 'Invitation declined',
    message: `Your invitation to "${project.title}" was declined.`,
    type: 'info',
    projectId: invitation.project_id,
    metadata: {
      event: 'invitation_declined',
      invitation_id: invitation.id,
      invitation_status: 'declined',
      actor_id: userId,
      expires_at: invitation.expires_at,
    },
  });

  return {
    invitation: declinedInvitation,
    accepted: false,
  };
}

export async function clearMyInvitationInbox(userId, invitationId) {
  if (!userId) throw createError('Authenticated user is required.', 401);
  const now = new Date().toISOString();
  // Dismissing an unanswered invitation releases its reserved team slot.
  let pending = supabaseAdmin.from('project_invitations')
    .update({ status: 'declined', inbox_hidden_at: now, responded_at: now, updated_at: now })
    .eq('invitee_id', userId).eq('status', PENDING);
  if (invitationId) pending = pending.eq('id', invitationId);
  else pending = pending.is('inbox_hidden_at', null);
  const { data: dismissed, error: dismissError } = await pending
    .select('id, invitee_id, expires_at');
  throwDatabaseError(dismissError, 'Unable to dismiss pending invitations.');
  await syncInvitationNotificationStatuses((dismissed || []).map(item => ({
    invitationId: item.id, userId: item.invitee_id, status: 'declined', expiresAt: item.expires_at,
  })));
  // Resolved invitations are only hidden; membership is never modified.
  let history = supabaseAdmin.from('project_invitations')
    .update({ inbox_hidden_at: now }, { count: 'exact' })
    .eq('invitee_id', userId).is('inbox_hidden_at', null).neq('status', PENDING);
  if (invitationId) history = history.eq('id', invitationId);
  const { count, error } = await history;
  throwDatabaseError(error, 'Unable to clear your invitation inbox.');
  return (dismissed || []).length + (count ?? 0);
}


export async function listMyInvitations(userId) {
  if (!userId) {
    throw createError(
      'Authenticated user is required.',
      401,
    );
  }

  const { data, error } = await supabaseAdmin
    .from('project_invitations')
    .select(`
      *,
      project:projects (
        id,
        title,
        status,
        ownership_mode,
        created_by
      ),
      inviter:profiles!project_invitations_invited_by_fkey (
        id,
        full_name
      )
    `)
    .eq('invitee_id', userId)
    .is('inbox_hidden_at', null)
    .order('created_at', { ascending: false });

  throwDatabaseError(
    error,
    'Unable to load your invitations.',
  );

  const invitations = data || [];

  const expired = await expireInvitations(invitations);
  for (const invitation of invitations) {
    if (expired.has(invitation.id)) invitation.status = 'expired';
  }

  return invitations.map((invitation) => ({
    ...invitation,
    is_expired: invitation.status === 'expired',
  }));
}

export async function listProjectInvitations(
  projectId,
  userId,
) {
  if (!projectId || !userId) {
    throw createError(
      'Project ID and authenticated user are required.',
    );
  }

  const project = await requireProjectCreator(projectId, userId);

  let query = supabaseAdmin
    .from('project_invitations')
    .select(`
      *,
      invitee:profiles!project_invitations_invitee_id_fkey (
        id,
        full_name,
        registration_number, roll_number, avatar_url
      ),
      inviter:profiles!project_invitations_invited_by_fkey (
        id,
        full_name
      )
    `)
    .eq('project_id', projectId);
  // Team-wide read access is separate from sending and join-request decisions.
  // Unknown/missing permissions fail closed to the caller's own invitations.
  if (project.invitation_access.is_leader !== true && project.invitation_access.can_view_all_invitations !== true) {
    query = query.eq('invited_by', userId);
  }
  const { data, error } = await query.order('created_at', { ascending: false });

  throwDatabaseError(
    error,
    'Unable to load project invitations.',
  );

  // Apply the sender's matching deletion marker to all authorized viewers,
  // not only the sender. A new invitation attempt has a new expires_at.
  const { data: hiddenIds, error: hiddenError } = await supabaseAdmin.rpc(
    'rf_hidden_team_invitation_ids',
    { p_project: projectId, p_actor: userId },
  );
  throwDatabaseError(hiddenError, 'Unable to verify invitation deletion history.');
  if (!Array.isArray(hiddenIds)) throw createError('Invalid invitation history response.', 500, 'DATABASE_ERROR');
  const hidden = new Set(hiddenIds.map(String));
  // Pending requests that were merely hidden from a personal inbox remain
  // visible/actionable in the project. Only closed attempts are suppressed.
  const invitations = (data || []).filter(row => !hidden.has(String(row.id)));

  const expired = await expireInvitations(invitations);
  for (const invitation of invitations) {
    if (expired.has(invitation.id)) invitation.status = 'expired';
  }

  return invitations.map((invitation) => ({
    ...invitation,
    is_expired: invitation.status === 'expired',
  }));
}
