const UUID_PATTERN = /^[a-f\d-]{36}$/i;

const DRAFT_STATUSES = new Set([
  'draft',
  'in_draft',
  'awaiting_members',
  'pending_members',
  'incomplete',
]);

const UNAVAILABLE_STATUSES = new Set([
  'archived',
  'deleted',
  'rejected',
]);

/**
 * Normalizes a project ID and checks whether it matches the expected UUID format.
 */
export function isValidProjectId(projectId) {
  return UUID_PATTERN.test(String(projectId ?? '').trim());
}

/**
 * Unwraps common API/query payloads so callers can pass either a project object
 * or `{ project }` / `{ data: { project } }` responses safely.
 */
export function unwrapProjectPayload(input) {
  if (!input || typeof input !== 'object') return null;
  if (input.project && typeof input.project === 'object') return input.project;
  if (input.data?.project && typeof input.data.project === 'object') return input.data.project;
  return input;
}

/**
 * Normalizes raw workflow status strings (e.g. "Awaiting Members", "in-draft")
 * into snake_case tokens.
 */
export function normalizeProjectStatus(projectOrStatus) {
  const raw = typeof projectOrStatus === 'string'
    ? projectOrStatus
    : unwrapProjectPayload(projectOrStatus)?.status;

  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

/**
 * Mirrors the wizard's existing distinction between unfinished, blocked/unavailable,
 * and finalized workspace-ready projects.
 * Returns: 'draft' | 'unavailable' | 'available' | 'unknown'
 */
export function classifyProjectWorkspace(project) {
  const status = normalizeProjectStatus(project);
  if (!status) return 'unknown';
  if (DRAFT_STATUSES.has(status)) return 'draft';
  if (UNAVAILABLE_STATUSES.has(status)) return 'unavailable';
  return 'available';
}

/**
 * Returns true only when the project is finalized and eligible to open.
 */
export function isProjectWorkspaceOpenable(project) {
  return classifyProjectWorkspace(project) === 'available';
}

/**
 * Reuses the wizard and workspace query key. Fresh verified status needs no new GET.
 * Guards against invalid IDs and normalizes the returned project payload.
 */
export const workspaceProjectQuery = (api, projectId) => ({
  queryKey: ['project', projectId],
  queryFn: async () => {
    const normalizedId = String(projectId ?? '').trim();
    if (!isValidProjectId(normalizedId)) {
      throw new Error('Invalid project ID.');
    }

    const response = await api.getProject(normalizedId);
    const project = unwrapProjectPayload(response);

    if (response && typeof response === 'object') {
      return { ...response, project };
    }

    return { project };
  },
  staleTime: 60_000,
  retry: false,
});