// Mirror the wizard's existing distinction between unfinished and finalized projects.
export function classifyProjectWorkspace(project) {
  const status = String(project?.status ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!status) return 'unknown';
  if (status === 'draft' || status === 'awaiting_members') return 'draft';
  return 'available';
}

// Reuse the wizard and workspace query key. Fresh verified status needs no new GET.
export const workspaceProjectQuery = (api, projectId) => ({
  queryKey: ['project', projectId],
  queryFn: () => api.getProject(projectId),
  staleTime: 60_000,
  retry: false,
});
