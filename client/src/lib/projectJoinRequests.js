import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from './api';

export const joinRequestEvent = item => /^project_join_(requested|approved|rejected)$/.test(item?.metadata?.event || '');
export const joinRequestStatus = item => {
  const metadata = item?.metadata || {};
  if (metadata.join_request_status) return metadata.join_request_status;
  return metadata.event === 'project_join_approved' ? 'approved' : metadata.event === 'project_join_rejected' ? 'rejected' : 'pending';
};

export function useProjectJoinRequestsQuery(userId, notifications, enabled = true) {
  const queryClient = useQueryClient();
  const key = ['project-join-requests', userId];
  const active = Boolean(userId && enabled);
  const query = useQuery({
    queryKey: key,
    queryFn: async () => {
      if (typeof api.listProjectJoinRequests !== 'function') throw new Error('Join requests API is not configured. Update api.js.');
      const payload = await api.listProjectJoinRequests();
      if (!Array.isArray(payload?.received) || !Array.isArray(payload?.sent)) throw new Error('Invalid join requests response.');
      return payload;
    },
    enabled: active,
    staleTime: 30_000,
    refetchOnMount: 'always',
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const signature = (notifications || []).filter(joinRequestEvent)
    .map(item => [item.id, item.metadata.join_request_id, joinRequestStatus(item)].join(':')).sort().join('|');
  const prior = useRef(null);
  useEffect(() => {
    if (!active) { prior.current = null; return; }
    if (prior.current?.userId === userId && prior.current.signature !== signature && signature) {
      queryClient.invalidateQueries({ queryKey: ['project-join-requests', userId] });
    }
    prior.current = { userId, signature };
  }, [active, userId, signature, queryClient]);
  return { query, received: query.data?.received || [], sent: query.data?.sent || [] };
}

export function useProjectJoinRequests(userId, notifications, enabled = true) {
  const read = useProjectJoinRequestsQuery(userId, notifications, enabled);
  const queryClient = useQueryClient();
  const key = ['project-join-requests', userId];
  const decision = useMutation({
    mutationFn: async ({ id, action }) => {
      if (!userId || !id || !['approve','reject'].includes(action)) throw new Error('Invalid join request decision.');
      const current = queryClient.getQueryData(key)?.received?.find(row => String(row.id) === String(id));
      if (current?.can_decide === false) throw new Error('Your permission to manage this join request is disabled.');
      if (typeof api.decideProjectJoinRequest !== 'function') throw new Error('Join requests API is not configured. Update api.js.');
      const result = await api.decideProjectJoinRequest(id, action);
      if (!['approved','rejected'].includes(result?.status) || !result?.request) throw new Error('Unexpected decision response. Refresh to verify.');
      return result;
    },
    onSuccess: (result, { id }) => {
      const status = result.status;
      queryClient.setQueryData(key, previous => {
        if (!previous) return previous;
        const update = row => row.id === id ? { ...row, ...result.request, status, already_member: status === 'approved' || row.already_member } : row;
        return { received: previous.received.map(update), sent: previous.sent.map(update) };
      });
      queryClient.setQueryData(['notifications'], previous => previous?.notifications ? {
        ...previous, notifications: previous.notifications.map(item => item.metadata?.event === 'project_join_requested' && item.metadata.join_request_id === id
          ? { ...item, is_read: true, metadata: { ...item.metadata, join_request_status: status } } : item),
      } : previous);
      toast.success(status === 'approved' ? 'Join request approved' : 'Join request rejected');
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', result.request.project_id] });
    },
    onError: error => {
      toast.error(error.message || 'Could not update join request.');
      queryClient.invalidateQueries({ queryKey: key });
    },
  });
  const remove = useMutation({
    mutationFn: async ({direction,id}) => {
      const current = id && queryClient.getQueryData(key)?.received?.find(row => String(row.id) === String(id));
      if (direction === 'received' && current?.can_delete_received === false) throw new Error('Only the current leader can remove received requests.');
      const result = await api.deleteProjectJoinRequests(direction,id);
      if (!Number.isInteger(result?.deleted_count)) throw new Error('Unexpected delete response.');
      return result;
    },
    onSuccess: async (result,{direction,id}) => {
      queryClient.setQueryData(key, old => old ? {...old,[direction]:id ? old[direction].filter(row=>row.id!==id) : []} : old);
      toast.success(result.deleted_count ? 'Request history updated' : 'No requests to delete');
      await Promise.all([queryClient.invalidateQueries({queryKey:key}),queryClient.invalidateQueries({queryKey:['notifications']}),queryClient.invalidateQueries({queryKey:['projects']})]);
    },
    onError: error => {toast.error(error.message || 'Could not delete requests');queryClient.invalidateQueries({queryKey:key});},
  });
  return { ...read, decision, remove };
}
