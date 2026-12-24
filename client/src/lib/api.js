// src/lib/api.js
import { supabase } from './supabase';

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || '/api/v1'
).replace(/\/+$/, '');

const pendingGets = new Map();
let mutationEpoch = 0;

function getAccessToken() {
  return readAccessToken();
}

async function readAccessToken() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    console.error('[API] Failed to get session:', error.message);
    throw new Error('Unable to verify your session. Please log in again.');
  }

  if (!session?.access_token) {
    throw new Error('Your session has expired. Please log out and log in again.');
  }

  return session.access_token;
}

function jsonBody(data) {
  return JSON.stringify(data);
}

function queryString(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach((item) => searchParams.append(key, String(item)));
      } else {
        searchParams.set(key, String(value));
      }
    }
  });

  return searchParams.toString();
}

function normalizeStringArray(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item : item?.name || item?.title || ''))
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeIdeaDifficulty(value) {
  const raw = String(value || 'medium').toLowerCase().trim();
  if (raw === 'easy' || raw.includes('beginner')) return 'easy';
  if (raw === 'medium' || raw === 'intermediate') return 'medium';
  if (raw === 'hard' || raw.includes('expert')) return 'hard';
  if (raw === 'advanced') return 'advanced';
  return 'medium';
}

function sanitizeIdeaPayload(raw = {}) {
  const title = String(raw.title || raw.name || '').trim();
  const payload = {
    title,
    difficulty: normalizeIdeaDifficulty(raw.difficulty),
    is_published: raw.is_published !== undefined ? Boolean(raw.is_published) : true,
  };

  const problemStatement = String(raw.problem_statement || '').trim();
  if (problemStatement) payload.problem_statement = problemStatement;

  const description = String(raw.description || '').trim();
  if (description) payload.description = description;

  const expectedOutcome = String(raw.expected_outcome || '').trim();
  if (expectedOutcome) payload.expected_outcome = expectedOutcome;

  const estimatedDuration = String(raw.estimated_duration || '').trim();
  if (estimatedDuration) payload.estimated_duration = estimatedDuration;

  const features = normalizeStringArray(raw.suggested_features ?? raw.features);
  if (features.length > 0) payload.suggested_features = features;

  const technologies = normalizeStringArray(
    raw.recommended_technologies ?? raw.technologies ?? raw.tech_stack
  );
  if (technologies.length > 0) payload.recommended_technologies = technologies;

  const categoryId = raw.category_id || raw.categoryId;
  if (typeof categoryId === 'string' && categoryId.trim()) {
    payload.category_id = categoryId.trim();
  }

  return payload;
}

function getErrorMessage(body, fallback) {
  return (
    body?.error?.message ||
    body?.message ||
    (typeof body?.error === 'string' ? body.error : null) ||
    fallback
  );
}

function createApiError(body, status, fallback) {
  const err = new Error(getErrorMessage(body, fallback));

  err.status = status;
  err.code =
    typeof body?.error === 'object'
      ? body.error?.code
      : body?.code;
  err.fieldErrors = body?.error?.fieldErrors || body?.details || body?.errors;
  err.response = body;

  return err;
}

async function request(path, options = {}) {
  const token = await getAccessToken();
  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET') {
    mutationEpoch++;
    try {
      return await executeRequest(path, options, token);
    } finally {
      mutationEpoch++;
    }
  }
  const share =
    method === 'GET' &&
    Object.keys(options).every((key) => key === 'method') &&
    !/\/(download|ppt|zip)(?:\?|$)/i.test(path);

  if (!share) return executeRequest(path, options, token);

  const key = JSON.stringify([token, path, mutationEpoch]);
  if (!pendingGets.has(key)) {
    const pending = executeRequest(path, options, token).finally(() => {
      pendingGets.delete(key);
    });
    pendingGets.set(key, pending);
  }
  return structuredClone(await pendingGets.get(key));
}

async function executeRequest(path, options, token) {
  const headers = new Headers(options.headers || {});

  headers.set('Authorization', `Bearer ${token}`);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = createApiError(
      body,
      response.status,
      `Request failed (${response.status})`
    );

    console.error('[API] Request failed:', {
      path,
      status: response.status,
      code: err.code,
      message: err.message,
      fieldErrors: err.fieldErrors,
    });

    throw err;
  }

  return body;
}

async function requestBlob(path, options = {}) {
  const token = await getAccessToken();
  const headers = new Headers(options.headers || {});

  headers.set('Authorization', `Bearer ${token}`);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));

    throw createApiError(
      body,
      response.status,
      `Download failed (${response.status})`
    );
  }

  return response.blob();
}

async function uploadGroupPpt(groupId, file) {
  if (!file) {
    throw new Error('Please select a PPT, PPTX or PDF file.');
  }

  const token = await getAccessToken();
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    `${API_BASE}/groups/${encodeURIComponent(groupId)}/ppt`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw createApiError(body, response.status, `Upload failed (${response.status})`);
  }

  return body;
}

async function uploadGroupFile(groupId, file) {
  if (!groupId) throw new Error('Group ID is missing.');
  if (!file) throw new Error('Please select a file.');

  const token = await getAccessToken();
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    `${API_BASE}/groups/${encodeURIComponent(groupId)}/files`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw createApiError(body, response.status, `File upload failed (${response.status})`);
  }

  return body;
}

function getFileNameFromDisposition(disposition, fallback = 'project-files.zip') {
  if (!disposition) return fallback;

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/["']/g, ''));
    } catch {
      // fall through
    }
  }

  const match = disposition.match(/filename="?([^";]+)"?/i);
  return match?.[1] || fallback;
}

async function downloadGroupFilesZip(groupId) {
  if (!groupId) throw new Error('Group ID is missing.');

  const token = await getAccessToken();

  const response = await fetch(
    `${API_BASE}/groups/${encodeURIComponent(groupId)}/files/zip`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw createApiError(body, response.status, `ZIP download failed (${response.status})`);
  }

  const blob = await response.blob();
  const filename = getFileNameFromDisposition(
    response.headers.get('Content-Disposition'),
    `group-${groupId}-files.zip`
  );

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);

  return { success: true, filename };
}

function normalizeProjectStatus(status) {
  return String(status || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

async function resubmitProjectForReview(projectId, { status, facultyIds = [] } = {}) {
  const s = normalizeProjectStatus(status);
  const id = encodeURIComponent(projectId);
  const ids = Array.isArray(facultyIds) ? facultyIds.filter(Boolean) : [];

  const isResubmittable =
    s === 'changes_requested' ||
    s === 'rejected' ||
    s === 'declined' ||
    s === 'not_approved' ||
    s === 'disapproved';

  if (isResubmittable || !s) {
    try {
      return await request(`/reviews/${id}/resubmit`, {
        method: 'POST',
        body: jsonBody({
          faculty_ids: ids,
          from_status: s || undefined,
          allow_rejected: true,
        }),
      });
    } catch (err) {
      if (err?.status === 400 || err?.status === 415 || err?.code === 'INVALID_STATE') {
        try {
          return await request(`/reviews/${id}/resubmit`, { method: 'POST' });
        } catch (err2) {
          if (err2?.code !== 'INVALID_STATE' && err2?.status !== 400) throw err2;
        }
      } else {
        throw err;
      }
    }

    try {
      return await request(`/projects/${id}/resubmit`, {
        method: 'POST',
        body: jsonBody({
          faculty_ids: ids,
          from_status: s || undefined,
        }),
      });
    } catch (err) {
      if (err?.code !== 'INVALID_STATE' && err?.status !== 404 && err?.status !== 400) {
        throw err;
      }
    }

    try {
      return await request(`/projects/${id}/submit`, {
        method: 'POST',
        body: jsonBody({
          faculty_ids: ids,
          resubmit: true,
          allow_rejected: true,
          from_status: s || undefined,
        }),
      });
    } catch (err) {
      if (err?.code === 'INVALID_STATE' || err?.status === 400) {
        const e = new Error(
          err.message ||
            'Could not resubmit this project. Ensure the backend allows resubmit for rejected and changes_requested statuses.'
        );
        e.code = err.code || 'INVALID_STATE';
        e.status = err.status || 400;
        e.response = err.response;
        throw e;
      }
      throw err;
    }
  }

  return request(`/projects/${id}/submit`, {
    method: 'POST',
    body: jsonBody({ faculty_ids: ids }),
  });
}

export const api = {
  transcribeWorkspaceAudio: (audio, language, signal) => {
    const formData = new FormData();
    formData.append('audio', audio, 'recording');
    formData.append('language', language);
    return request('/ai/transcribe', { method: 'POST', body: formData, signal });
  },

  askWorkspaceAssistant: (data, signal) =>
    request('/ai/chat', { method: 'POST', body: jsonBody(data), signal }),

  // Projects
  createDraft: (data) =>
    request('/projects/drafts', { method: 'POST', body: jsonBody(data) }),

  listProjects: () => request('/projects'),

  getProject: (id) => request(`/projects/${encodeURIComponent(id)}`),

  getProjectByCode: (code) =>
    request(`/projects/lookup/${encodeURIComponent(code.trim())}`),

  lookupByCode: (code) =>
    request(`/projects/lookup/${encodeURIComponent(code.trim())}`),

  updateProject: (id, data) =>
    request(`/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: jsonBody(data),
    }),

  deleteProject: (id) =>
    request(`/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  finalizeProject: (id) =>
    request(`/projects/${encodeURIComponent(id)}/finalize`, { method: 'POST' }),

  projectFacultyOptions: (q = '') =>
    request(`/projects/faculty-options?q=${encodeURIComponent(q)}`),

  submitProject: (id, facultyIds = []) =>
    request(`/projects/${encodeURIComponent(id)}/submit`, {
      method: 'POST',
      body: jsonBody({ faculty_ids: facultyIds }),
    }),

  /** @deprecated prefer resubmitProjectForReview — kept for workspace callers */
  requestProjectApproval: (id, data = {}) =>
    resubmitProjectForReview(id, {
      status: data.status || data.current_status || 'changes_requested',
      facultyIds: data.faculty_ids || data.facultyIds || [],
    }),

  resubmitProjectForReview,

  saveRoster: (projectId, members) =>
    request(`/projects/${encodeURIComponent(projectId)}/roster`, {
      method: 'POST',
      body: jsonBody({ members }),
    }),

  joinByCode: (projectCode) =>
    request('/projects/join', {
      method: 'POST',
      body: jsonBody({ project_code: projectCode.trim() }),
    }),

  kickMember: (projectId, studentId) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/members/${encodeURIComponent(studentId)}/remove`,
      { method: 'POST' }
    ),

  // Project invitations
  inviteMember: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/invitations`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  listProjectInvitations: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/invitations`),

  listMyInvitations: () => request('/invitations'),

  clearMyInvitationInbox: async (invitationId) => {
    const path = invitationId
      ? `/invitations/${encodeURIComponent(invitationId)}/inbox`
      : '/invitations/clear-inbox';
    const result = await request(path, { method: invitationId ? 'DELETE' : 'POST' });
    if (!Number.isInteger(result?.cleared_count)) {
      throw new Error(
        'The invitations endpoint returned an unexpected response. Expected cleared_count.'
      );
    }
    return result;
  },

  acceptInvitation: (id) =>
    request(`/invitations/${encodeURIComponent(id)}/accept`, { method: 'POST' }),

  declineInvitation: (id) =>
    request(`/invitations/${encodeURIComponent(id)}/decline`, { method: 'POST' }),

  // Technologies
  listTechnologies: (params = {}) => {
    const qs = queryString(params);
    return request(`/technologies${qs ? `?${qs}` : ''}`);
  },

  addProjectTechnology: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/technologies`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  removeProjectTechnology: (projectId, techId) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/technologies/${encodeURIComponent(techId)}`,
      { method: 'DELETE' }
    ),

  updateProjectTechnology: (projectId, techId, data) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/technologies/${encodeURIComponent(techId)}`,
      { method: 'PATCH', body: jsonBody(data) }
    ),

  // Students
  searchStudents: (q, exclude = []) => {
    const params = new URLSearchParams({ q: q.trim() });
    if (exclude.length) params.set('exclude', exclude.join(','));
    return request(`/students/search?${params.toString()}`);
  },

  getStudentByIdentifiers: (registrationNumber, rollNumber) => {
    const params = new URLSearchParams({
      registration_number: registrationNumber.trim(),
      roll_number: rollNumber.trim(),
    });
    return request(`/students/search?${params.toString()}`);
  },

  lookupTeamStudent: (registrationNumber = '', rollNumber = '') =>
    request(
      '/students/search?' +
        queryString({
          view: 'team',
          registration_number: String(registrationNumber).trim(),
          roll_number: String(rollNumber).trim(),
        })
    ),

  // Faculty
  searchFaculty: (q = '') => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    const qs = params.toString();
    return request(`/faculty/search${qs ? `?${qs}` : ''}`);
  },

  assignSupervisor: (projectId, facultyId) =>
    request(`/projects/${encodeURIComponent(projectId)}/supervisors`, {
      method: 'POST',
      body: jsonBody({ faculty_id: facultyId }),
    }),

  removeSupervisor: (projectId, facultyId) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/supervisors/${encodeURIComponent(facultyId)}`,
      { method: 'DELETE' }
    ),

  // Profile
  getMe: () => request('/me'),

  updateProfile: (data) =>
    request('/me/profile', { method: 'PATCH', body: jsonBody(data) }),

  // Modules
  listModules: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/modules`),

  createModule: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/modules`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  updateModule: (projectId, moduleId, data) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/modules/${encodeURIComponent(moduleId)}`,
      { method: 'PATCH', body: jsonBody(data) }
    ),

  // Tasks
  listMyTasks: () => request('/projects/my-tasks'),

  deleteMyTasks: (taskIds) =>
    request('/projects/my-tasks/bulk-delete', {
      method: 'POST',
      body: jsonBody({ task_ids: taskIds }),
    }),

  listTasks: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/tasks`),

  createTask: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/tasks`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  updateTask: (projectId, taskId, data) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
      { method: 'PATCH', body: jsonBody(data) }
    ),

  // Milestones
  listMilestones: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/milestones`),

  createMilestone: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/milestones`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  updateMilestone: (projectId, milestoneId, data) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/milestones/${encodeURIComponent(milestoneId)}`,
      { method: 'PATCH', body: jsonBody(data) }
    ),

  // Progress and activity
  getProgress: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/progress`),

  listActivity: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/activity`),

  // Project files
  getUploadUrl: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/files/upload-url`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  confirmUpload: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/files/confirm`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  listFiles: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/files`),

  getDownloadUrl: (projectId, fileId) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/files/${encodeURIComponent(fileId)}/download`
    ),

  getFileUrl: (projectId, fileId) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/files/${encodeURIComponent(fileId)}/download`
    ),

  deleteFile: (projectId, fileId) =>
    request(
      `/projects/${encodeURIComponent(projectId)}/files/${encodeURIComponent(fileId)}`,
      { method: 'DELETE' }
    ),

  // Project links
  listLinks: (projectId) =>
    request(`/projects/${encodeURIComponent(projectId)}/links`),

  createLink: (projectId, data) =>
    request(`/projects/${encodeURIComponent(projectId)}/links`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  // Notifications
  listNotifications: (unreadOnly = false) =>
    request(`/notifications${unreadOnly ? '?unread=true' : ''}`),

  markNotificationRead: (id) =>
    request(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),

  markAllNotificationsRead: () =>
    request('/notifications/read-all', { method: 'POST' }),

  deleteNotification: (id) =>
    request(`/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  deleteAllNotifications: () => request('/notifications', { method: 'DELETE' }),

  deleteGroupPpt: (groupId, submissionId) =>
    request(
      `/groups/${encodeURIComponent(groupId)}/submissions/${encodeURIComponent(submissionId)}/ppt`,
      { method: 'DELETE' }
    ),

  // Reviews
  getReviewQueue: (status) =>
    request(
      `/reviews/queue${status ? `?status=${encodeURIComponent(status)}` : ''}`
    ),

  getProjectReviews: (projectId) =>
    request(`/reviews/project/${encodeURIComponent(projectId)}`),

  submitReview: (projectId, data) =>
    request(`/reviews/${encodeURIComponent(projectId)}`, {
      method: 'POST',
      body: jsonBody(data),
    }),

  resubmitProject: (projectId) =>
    request(`/reviews/${encodeURIComponent(projectId)}/resubmit`, {
      method: 'POST',
      body: jsonBody({ allow_rejected: true }),
    }),

  listRubrics: () => request('/reviews/rubrics'),

  // Ideas
  listIdeas: (all = false) => request(`/ideas${all ? '?all=true' : ''}`),

  getIdea: (id) => request(`/ideas/${encodeURIComponent(id)}`),

  createIdea: (data) =>
    request('/ideas', { method: 'POST', body: jsonBody(sanitizeIdeaPayload(data)) }),

  deleteIdea: (id) =>
    request(`/ideas/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  useIdea: (id) =>
    request(`/ideas/${encodeURIComponent(id)}/use`, { method: 'POST' }),

  // Admin
  getAdminStats: () => request('/admin/stats'),

  listCategories: () => request('/admin/categories'),

  // Submission groups
  listGroups: () => request('/groups'),

  draftGroupWithAI: (data) =>
    request('/groups/ai-draft', { method: 'POST', body: jsonBody(data) }),

  createGroup: (data) =>
    request('/groups', { method: 'POST', body: jsonBody(data) }),

  getGroup: (id) => request(`/groups/${encodeURIComponent(id)}`),

  updateGroup: (id, data) =>
    request(`/groups/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: jsonBody(data),
    }),

  deleteGroup: (id) =>
    request(`/groups/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  joinGroup: (id) =>
    request(`/groups/${encodeURIComponent(id)}/join`, { method: 'POST' }),

  saveGroupSubmission: (id, data) =>
    request(`/groups/${encodeURIComponent(id)}/submission`, {
      method: 'PATCH',
      body: jsonBody(data),
    }),

  requestGroupResubmission: (groupId, reason) =>
    request(`/groups/${encodeURIComponent(groupId)}/resubmission-request`, {
      method: 'POST',
      body: jsonBody({ reason }),
    }),

  reviewGroupSubmission: (groupId, submissionId, data) =>
    request(
      `/groups/${encodeURIComponent(groupId)}/submissions/${encodeURIComponent(submissionId)}/review`,
      { method: 'POST', body: jsonBody(data) }
    ),

  reviewGroupResubmission: (groupId, submissionId, data) =>
    request(
      `/groups/${encodeURIComponent(groupId)}/submissions/${encodeURIComponent(submissionId)}/resubmission-review`,
      { method: 'POST', body: jsonBody(data) }
    ),

  uploadGroupPpt,

  getGroupPptUrl: (groupId, submissionId) =>
    request(
      `/groups/${encodeURIComponent(groupId)}/submissions/${encodeURIComponent(submissionId)}/ppt`
    ),

  uploadGroupFile,

  listGroupFiles: (groupId) =>
    request(`/groups/${encodeURIComponent(groupId)}/files`),

  getGroupFileUrl: (groupId, fileId) =>
    request(
      `/groups/${encodeURIComponent(groupId)}/files/${encodeURIComponent(fileId)}/download`
    ),

  deleteGroupFile: (groupId, fileId) =>
    request(
      `/groups/${encodeURIComponent(groupId)}/files/${encodeURIComponent(fileId)}`,
      { method: 'DELETE' }
    ),

  downloadGroupFilesZip,

  // Supervision meetings
  listSupervisionMeetings: (params = {}) => {
    const qs = queryString(params);
    return request(`/supervision/meetings${qs ? `?${qs}` : ''}`);
  },

  listSupervisionSupervisors: () => request('/supervision/eligible-supervisors'),

  listSupervisionInviteStudents: () => request('/supervision/eligible-students'),

  getSupervisionMeeting: (meetingId) =>
    request(`/supervision/meetings/${encodeURIComponent(meetingId)}`),

  createSupervisionMeeting: (data) =>
    request('/supervision/meetings', { method: 'POST', body: jsonBody(data) }),

  updateSupervisionMeeting: (meetingId, data) =>
    request(`/supervision/meetings/${encodeURIComponent(meetingId)}`, {
      method: 'PATCH',
      body: jsonBody(data),
    }),

  cancelSupervisionMeeting: (meetingId) =>
    request(`/supervision/meetings/${encodeURIComponent(meetingId)}`, {
      method: 'DELETE',
    }),

  deleteSupervisionMeeting: (meetingId) =>
    request(
      `/supervision/meetings/${encodeURIComponent(meetingId)}?permanent=true`,
      { method: 'DELETE' }
    ),

  respondToSupervisionMeeting: (meetingId, response) =>
    request(`/supervision/meetings/${encodeURIComponent(meetingId)}/respond`, {
      method: 'POST',
      body: jsonBody({ response }),
    }),

  joinSupervisionMeetingByCode: (code) =>
    request('/supervision/meetings/join-by-code', {
      method: 'POST',
      body: jsonBody({ code: code.trim().toUpperCase() }),
    }),

  // Supervision messages
  listSupervisionConversations: () => request('/supervision/messages/conversations'),

  listSupervisionMessages: (userId) =>
    request(`/supervision/messages/${encodeURIComponent(userId)}`),

  sendSupervisionMessage: (data) =>
    request('/supervision/messages', { method: 'POST', body: jsonBody(data) }),

  markSupervisionMessagesRead: (userId) =>
    request(`/supervision/messages/${encodeURIComponent(userId)}/read`, {
      method: 'POST',
    }),

  // Supervision notes
  listSupervisionNotes: (params = {}) => {
    const qs = queryString(params);
    return request(`/supervision/notes${qs ? `?${qs}` : ''}`);
  },

  createSupervisionNote: (data) =>
    request('/supervision/notes', { method: 'POST', body: jsonBody(data) }),

  updateSupervisionNote: (noteId, data) =>
    request(`/supervision/notes/${encodeURIComponent(noteId)}`, {
      method: 'PATCH',
      body: jsonBody(data),
    }),

  deleteSupervisionNote: (noteId) =>
    request(`/supervision/notes/${encodeURIComponent(noteId)}`, {
      method: 'DELETE',
    }),

  // Personal space
  listPersonalSpaceItems: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/personal-space${qs ? `?${qs}` : ''}`);
  },
  createPersonalSpaceItem: (payload) =>
    request('/personal-space', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updatePersonalSpaceItem: (id, payload) =>
    request(`/personal-space/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deletePersonalSpaceItem: (id) =>
    request(`/personal-space/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export default api;