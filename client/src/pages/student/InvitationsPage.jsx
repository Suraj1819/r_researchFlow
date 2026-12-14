import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';

import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const Mail = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 3v2l8 5 8-5V7l-8 5Z" />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const Circle = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" />
  </Icon>
);

const Check = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 12l2-2 4 4 10-10 2 2L9 18Z" />
  </Icon>
);

const Inbox = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 3h14l3 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6Zm1.5 2-2 7h4l1.5 3h4l1.5-3h4l-2-7Z" />
  </Icon>
);

const UserPlus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM2 19c0-3.3 3-6 7-6 2 0 4 .7 5 2v5H2Zm15-9h2v3h3v2h-3v3h-2v-3h-3v-2h3Z" />
  </Icon>
);

const FolderOpen = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);

const AlertCircle = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);

const Clock = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const X = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);

const ExternalLink = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const UserRound = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

const MessageSquareText = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4v-5a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2Zm2 4v2h12V7Zm0 4v2h8v-2Z" />
  </Icon>
);

const XCircle = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8.5 7 12 10.5 15.5 7 17 8.5 13.5 12l3.5 3.5-1.5 1.5-3.5-3.5L8.5 17 7 15.5l3.5-3.5L7 8.5Z" />
  </Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z" />
  </Icon>
);

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const layoutStyles = `
  .invitations-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: invitations / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }

  .invitations-card { border-radius: 18px; }
  @media (min-width: 640px) {
    .invitations-card { border-radius: 22px; }
  }
  .invitations-panel { border-radius: 24px; }
  .invitations-option { border-radius: 20px; }
  .invitations-control { border-radius: 9999px; }
  .invitations-icon { border-radius: 9999px; }

  .invitations-stats { grid-template-columns: minmax(0, 1fr); }
  @container invitations (min-width: 24rem) {
    .invitations-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container invitations (min-width: 47rem) {
    .invitations-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
`;

const inputClass =
  'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm px-3 sm:px-3.5 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15';

const card =
  'invitations-card min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'invitations-icon inline-flex shrink-0 items-center justify-center';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  orange: 'text-orange-600 dark:text-orange-300',
  violet: 'text-indigo-600 dark:text-indigo-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const buttonBase =
  'inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
);

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

const FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
];

function getInvitationStatus(status) {
  switch (status) {
    case 'pending':
      return {
        label: 'Awaiting response',
        tone: 'amber',
        icon: Clock,
      };

    case 'accepted':
      return {
        label: 'Accepted',
        tone: 'emerald',
        icon: CheckCircle2,
      };

    case 'declined':
      return {
        label: 'Declined',
        tone: 'neutral',
        icon: XCircle,
      };

    default:
      return {
        label: status || 'Unknown',
        tone: 'neutral',
        icon: Mail,
      };
  }
}

function getInitials(name) {
  if (!name || name === 'Someone') return '?';

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div
      className={cn(
        card,
        'flex min-w-0 items-start justify-between gap-3 p-4',
      )}
    >
      <div className="min-w-0">
        <p className={cn('text-sm', muted)}>{label}</p>

        <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          {value}
        </p>

        {hint && <p className={cn('mt-1 text-xs', muted)}>{hint}</p>}
      </div>

      <div className={cn(iconBox, 'h-11 w-11', ICON[tone])}>
        <Icon size={19} />
      </div>
    </div>
  );
}

function InvitationSkeleton() {
  return (
    <div className={cn(card, 'animate-pulse p-5')}>
      <div className="flex gap-4">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-zinc-100 dark:bg-white/10" />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-28 rounded bg-zinc-100 dark:bg-white/10" />
          <div className="h-4 w-3/4 rounded bg-zinc-100 dark:bg-white/10" />
          <div className="h-3 w-full max-w-lg rounded bg-zinc-100 dark:bg-white/10" />
          <div className="h-3 w-2/3 rounded bg-zinc-100 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

function ClearInvitationsDialog({ selection, pending, error, onClose, onConfirm }) {
  const open = Boolean(selection);
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const dialog = dialogRef.current;
    dialog.showModal();
    cancelRef.current?.focus();
    return () => dialog.close();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="clear-invitations-title"
      aria-describedby="clear-invitations-description"
      aria-busy={pending}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-[22px] border border-zinc-200 bg-white p-0 text-zinc-950 shadow-xl backdrop:bg-zinc-950/45 backdrop:backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:rounded-[28px]"
    >
      <div className="flex items-start gap-3 border-b border-zinc-100 bg-zinc-50/75 p-4 dark:border-zinc-500/25 dark:bg-zinc-950/35 sm:p-5">
        <span className={cn(iconBox, 'h-11 w-11 rounded-full', ICON.red)}>
          <Trash2 size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="clear-invitations-title" className="text-lg font-semibold">
            {selection.id ? 'Delete invitation?' : 'Delete all invitations?'}
          </h2>
          <p id="clear-invitations-description" className={cn('mt-1 text-sm leading-5', muted)}>
            {selection.id
              ? `Remove the invitation for "${selection.title}" from your inbox? Your team membership stays as it is.`
              : 'This clears your inbox, including invitations outside your current search. Your team memberships stay active.'}
          </p>
        </div>
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        {error && (
          <p role="alert" className="break-words rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-800 dark:border-zinc-500/30 dark:bg-zinc-950/40 dark:text-zinc-200">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
          <button ref={cancelRef} type="button" className={secondaryButton} disabled={pending} onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="invitations-control inline-flex min-h-11 items-center justify-center gap-2 bg-zinc-900 px-3 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/30 disabled:opacity-50 "
            disabled={pending}
            onClick={onConfirm}
          >
            {pending && <Loader2 size={15} aria-hidden="true" className="shrink-0 motion-safe:animate-spin" />}
            {pending ? 'Deleting…' : error ? 'Retry delete' : selection.id ? 'Delete invitation' : 'Delete all'}
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

export default function InvitationsPage() {
  const queryClient = useQueryClient();
  const pageRef = useRef(null);
  const [deleteSelection, setDeleteSelection] = useState(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });

      // The app shell can scroll independently of the browser window.
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);


  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['invitations'],
    queryFn: api.listMyInvitations,
  });

  const invitations = useMemo(
    () =>
      Array.isArray(data?.invitations)
        ? data.invitations
        : [],
    [data],
  );

  const counts = useMemo(
    () => ({
      all: invitations.length,
      pending: invitations.filter((item) => item.status === 'pending').length,
      accepted: invitations.filter((item) => item.status === 'accepted').length,
      declined: invitations.filter((item) => item.status === 'declined').length,
    }),
    [invitations],
  );

  async function refresh() {
    const result = await refetch({ cancelRefetch: false });
    if (result.isError) toast.error(result.error?.message || 'Could not refresh invitations.');
  }

  const clearInboxMutation = useMutation({
    mutationFn: async ({ id }) => {
      if (typeof api.clearMyInvitationInbox !== 'function') {
        throw new Error('The loaded API client is missing clearMyInvitationInbox.');
      }
      return api.clearMyInvitationInbox(id);
    },
    onSuccess: async ({ cleared_count: count }, selection) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['invitations'] }),
        queryClient.invalidateQueries({ queryKey: ['student-dashboard-invitations'] }),
      ]);
      if (!selection.id) {
        setActiveFilter('all');
        setSearch('');
      }
      setDeleteSelection(null);
      toast.success(count ? `${count} ${count === 1 ? 'invitation' : 'invitations'} removed from your inbox.` : 'No matching invitations remained in your inbox.');
    },
  });

  function openDeleteDialog(selection) {
    clearInboxMutation.reset();
    setDeleteSelection(selection);
  }

  const acceptMutation = useMutation({
    mutationFn: (invitationId) => api.acceptInvitation(invitationId),

    onSuccess: async () => {
      toast.success('Invitation accepted successfully');

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['invitations'] }),
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['my-projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project-members'] }),
      ]);
    },

    onError: (err) => {
      toast.error(err.message || 'Failed to accept invitation');
    },
  });

  const declineMutation = useMutation({
    mutationFn: (invitationId) => api.declineInvitation(invitationId),

    onSuccess: async () => {
      toast.success('Invitation declined');

      await queryClient.invalidateQueries({
        queryKey: ['invitations'],
      });
    },

    onError: (err) => {
      toast.error(err.message || 'Failed to decline invitation');
    },
  });

  const filteredInvitations = useMemo(() => {
    const term = search.trim().toLowerCase();

    return invitations.filter((invitation) => {
      const matchesStatus =
        activeFilter === 'all' ||
        invitation.status === activeFilter;

      const matchesSearch =
        !term ||
        (invitation.project?.title || '').toLowerCase().includes(term) ||
        (invitation.inviter?.full_name || '').toLowerCase().includes(term) ||
        (invitation.message || '').toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [invitations, activeFilter, search]);

  const isResponding =
    acceptMutation.isPending || declineMutation.isPending || clearInboxMutation.isPending;

  const hasError = Boolean(error);
  const deleteError = clearInboxMutation.error;
  const deleteErrorDetails = deleteError
    ? [deleteError.status ? `HTTP ${deleteError.status}` : null, deleteError.code, deleteError.message]
      .filter(Boolean).join(' ·')
    : '';

  return (
    <div ref={pageRef} className="invitations-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Invitations', icon: Mail }]} />
      </div>

      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-11 w-11 rounded-full sm:h-14 sm:w-14', ICON.violet)}>
              <Mail aria-hidden="true" size={23} />
            </span>
            <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                Invitations
              </h1>

              {!isLoading && !hasError && counts.pending > 0 && (
                <span className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300 md:inline-flex">
                  <Circle size={7} className="fill-current" />
                  {counts.pending} pending
                </span>
              )}
            </div>

            <p className={cn('mt-2 hidden max-w-2xl text-sm leading-6 sm:block', muted)}>
              Review project invitations and respond to requests to join a team.
            </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <button type="button" onClick={refresh} disabled={isFetching || isResponding} className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
              <RefreshCw size={15} aria-hidden="true" className={isFetching ? 'motion-safe:animate-spin' : ''} />
              {isFetching ? 'Refreshing…' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={() => openDeleteDialog({})}
              disabled={!invitations.length || hasError || isFetching || isResponding}
              className={cn(secondaryButton, 'flex-1 border-zinc-200 text-zinc-700 dark:border-zinc-500/30 dark:text-zinc-300 sm:flex-none')}
            >
              <Trash2 size={15} aria-hidden="true" />
              Delete all
            </button>
          </div>
        </div>
      </section>

      {/* Statistics */}

      <section className="invitations-stats hidden gap-4 md:grid">
        <StatCard
          label="Total invitations"
          value={isLoading || hasError ? '—' : counts.all}
          hint="All received invitations"
          icon={Inbox}
          tone="sky"
        />

        <StatCard
          label="Pending"
          value={isLoading || hasError ? '—' : counts.pending}
          hint="Awaiting your response"
          icon={Clock}
          tone="amber"
        />

        <StatCard
          label="Accepted"
          value={isLoading || hasError ? '—' : counts.accepted}
          hint="Projects you joined"
          icon={CheckCircle2}
          tone="emerald"
        />

        <StatCard
          label="Declined"
          value={isLoading || hasError ? '—' : counts.declined}
          hint="Invitations declined"
          icon={XCircle}
          tone="neutral"
        />
      </section>

      {/* Main invitation section */}

      <section className={cn(card, 'overflow-hidden')} aria-labelledby="received-invitations-heading">
        <h2 id="received-invitations-heading" className="sr-only">Received invitations</h2>
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 px-3.5 py-3 dark:border-zinc-700 sm:px-5">
          <div className="relative min-w-[9rem] max-w-sm flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search invitations"
              aria-label="Search invitations"
              className={cn(inputClass, 'pl-9 sm:pl-9')}
            />
          </div>
          <select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
            aria-label="Invitation status"
            className={cn(inputClass, 'w-auto max-w-full')}
          >
            {FILTERS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Loading */}

        {isLoading && (
          <div className="space-y-3 p-4 sm:p-5">
            <div className={cn('flex items-center gap-2 pb-1 text-sm', muted)}>
              <Loader2 size={16} className="animate-spin" />
              Loading invitations...
            </div>

            <InvitationSkeleton />
            <InvitationSkeleton />
            <InvitationSkeleton />
          </div>
        )}

        {/* Error */}

        {!isLoading && hasError && (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <div className={cn(iconBox, 'h-14 w-14', ICON.red)}>
              <AlertCircle size={26} />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">
              Unable to load invitations
            </h2>

            <p className={cn('mt-2 max-w-md break-words text-sm leading-6', muted)}>
              {error?.message ||
                'Something went wrong while fetching your invitations.'}
            </p>

            <button
              type="button"
              onClick={refresh}
              disabled={isFetching}
              className={cn(primaryButton, 'mt-5')}
            >
              {isFetching ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <RefreshCw size={15} />
              )}
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}

        {!isLoading && !hasError && invitations.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
            <div className={cn(iconBox, 'h-16 w-16 rounded-2xl', ICON.violet)}>
              <Mail size={28} />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-zinc-900 dark:text-white">
              No invitations yet
            </h2>

            <p className={cn('mt-2 max-w-sm text-sm leading-6', muted)}>
              When someone invites you to join a project, the invitation will
              appear here. You can review the project details before responding.
            </p>

            <button
              type="button"
              onClick={refresh}
              disabled={isFetching}
              className={cn(secondaryButton, 'mt-5')}
            >
              <RefreshCw
                size={15}
                className={isFetching ? 'animate-spin' : ''}
              />
              Check again
            </button>
          </div>
        )}

        {/* No filter matches */}

        {!isLoading &&
          !hasError &&
          invitations.length > 0 &&
          filteredInvitations.length === 0 && (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <div className={cn(iconBox, 'h-12 w-12', ICON.neutral)}>
                <Search size={22} />
              </div>

              <h3 className="mt-4 font-semibold text-zinc-900 dark:text-white">
                No matching invitations
              </h3>

              <p className={cn('mt-2 text-sm', muted)}>
                Try another search term or select a different status.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveFilter('all');
                }}
                className="mt-4 text-sm font-medium text-zinc-900 underline underline-offset-4 dark:text-white"
              >
                Clear filters
              </button>
            </div>
          )}

        {/* Invitation cards */}

        {!isLoading && !hasError && filteredInvitations.length > 0 && (
          <ul className="space-y-3 p-4 sm:p-5">
            {filteredInvitations.map((invitation) => {
              const status = getInvitationStatus(invitation.status);
              const StatusIcon = status.icon;
              const inviterName =
                invitation.inviter?.full_name || 'Someone';

              const isAccepting =
                acceptMutation.isPending &&
                acceptMutation.variables === invitation.id;

              const isDeclining =
                declineMutation.isPending &&
                declineMutation.variables === invitation.id;

              const responding = isAccepting || isDeclining;

              return (
                <li
                  key={invitation.id}
                  className={cn(
                    card,

                    'relative overflow-hidden p-3.5 focus-within:ring-2 focus-within:ring-zinc-500/25 sm:p-5',
                    invitation.status === 'pending' &&
                      'border-l-[3px] border-l-amber-400 dark:border-l-amber-400',
                  )}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-4">
                    {/* Project icon */}

                    <div className={cn(iconBox, 'h-12 w-12', ICON.violet)}>
                      <FolderOpen size={21} />
                    </div>

                    {/* Invitation information */}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span className={cn('text-[11px] font-medium', muted)}>
                              Project invitation
                            </span>

                            {invitation.status === 'pending' && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:border-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300">
                                <Circle size={6} className="fill-current" />
                                ACTION REQUIRED
                              </span>
                            )}
                          </div>

                          <h3 className="break-words text-base font-semibold leading-6 text-zinc-900 dark:text-white sm:text-lg">
                            {invitation.project?.title || 'Untitled project'}
                          </h3>
                        </div>

                        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium dark:border-zinc-700">
                          <StatusIcon size={13} className={ICON[status.tone]} />
                          {status.label}
                        </span>
                      </div>

                      {/* Inviter and date */}

                      <div className={cn('mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm', muted)}>
                        <span className="inline-flex items-center gap-2">
                          <span className={cn(iconBox, 'h-7 w-7', ICON.neutral)}>
                            <UserRound size={13} />
                          </span>
                          <span>
                            <span className="block text-[10px] uppercase tracking-wide">
                              Invited by
                            </span>
                            <span className="font-medium text-zinc-700 dark:text-zinc-200">
                              {inviterName}
                            </span>
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-2">
                          <span className={cn(iconBox, 'h-7 w-7', ICON.neutral)}>
                            <CalendarDays size={13} />
                          </span>
                          <span>
                            <span className="block text-[10px] uppercase tracking-wide">
                              Invitation date
                            </span>
                            <span className="font-medium text-zinc-700 dark:text-zinc-200">
                              {formatDate(invitation.created_at)}
                            </span>
                          </span>
                        </span>
                      </div>

                      {/* Message */}

                      {invitation.message && (
                        <div className="mt-4 invitations-option border border-zinc-200 bg-zinc-50 p-3.5 dark:border-white/10 dark:bg-white/[0.025] sm:p-4">
                          <div className="flex items-center gap-2">
                            <MessageSquareText
                              size={15}
                              className={ICON.violet}
                            />
                            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                              Message from inviter
                            </p>
                          </div>

                          <p className={cn('mt-2 whitespace-pre-wrap break-words text-sm leading-6', muted)}>
                            {invitation.message}
                          </p>
                        </div>
                      )}

                      {/* Pending explanation */}

                      {invitation.status === 'pending' && (
                        <p className={cn('mt-3 text-xs leading-5', muted)}>
                          Review this invitation and choose whether to join the
                          project team.
                        </p>
                      )}

                      {invitation.status === 'accepted' && (
                        <p className={cn('mt-3 flex items-center gap-2 text-xs font-medium', ICON.emerald)}>
                          <CheckCircle2 size={14} />
                          You accepted this invitation.
                        </p>
                      )}

                      {invitation.status === 'declined' && (
                        <p className={cn('mt-3 flex items-center gap-2 text-xs', muted)}>
                          <XCircle size={14} />
                          You declined this invitation.
                        </p>
                      )}

                      {/* Actions */}

                      <div className="mt-4 flex flex-wrap gap-2">
                        {invitation.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={isResponding}
                              onClick={() => acceptMutation.mutate(invitation.id)}
                              className={primaryButton}
                            >
                              {isAccepting ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <Check size={15} />
                              )}
                              {isAccepting ? 'Accepting...' : 'Accept invitation'}
                            </button>

                            <button
                              type="button"
                              disabled={isResponding}
                              onClick={() => declineMutation.mutate(invitation.id)}
                              className={secondaryButton}
                            >
                              {isDeclining ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <X size={15} />
                              )}
                              {isDeclining ? 'Declining...' : 'Decline'}
                            </button>
                          </>
                        )}

                        {invitation.status === 'accepted' && invitation.project?.id && (
                          <Link
                            to={`/app/projects/${invitation.project.id}`}
                            className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}
                          >
                            Open project
                            <ExternalLink size={13} />
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={isResponding || !invitation.id}
                          onClick={() => openDeleteDialog({
                            id: invitation.id,
                            title: invitation.project?.title || 'Untitled project',
                          })}
                          className={cn(secondaryButton, 'min-h-9 border-zinc-200 px-3 text-xs text-zinc-700 dark:border-zinc-500/30 dark:text-zinc-300')}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

      </section>

      <ClearInvitationsDialog
        selection={deleteSelection}
        pending={clearInboxMutation.isPending}
        error={deleteErrorDetails}
        onClose={() => setDeleteSelection(null)}
        onConfirm={() => {
          if (deleteSelection && !clearInboxMutation.isPending) clearInboxMutation.mutate(deleteSelection);
        }}
      />
    </div>
  );
}
