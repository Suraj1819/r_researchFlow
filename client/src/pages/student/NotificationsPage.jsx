import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Loader2,
  Bell,
  CalendarDays,
  CheckCheck,
  RefreshCw,
  Circle,
  Check,
  Inbox,
  Users,
  UserPlus,
  FolderOpen,
  AlertCircle,
  Clock,
  Activity,
  CircleCheck,
  X,
  ChevronRight,
  Home,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';

/* -------------------------------------------------------
   Styles (neutral cards, coloured icons) — matches Projects page
------------------------------------------------------- */

const layoutStyles = `
  :where(main, [role="main"]):has(.workspace-page),
  :where(main, [role="main"]) :where(div, section, article):has(.workspace-page),
  :where(div, section, article):has(> .workspace-page) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.workspace-page),
  :where(div, section, article):has(> .workspace-page) {
    padding-block-start: 0 !important;
  }

  .workspace-page {
    padding-block-start: 0.5rem;
    box-sizing: border-box;
    container: workspace-page / inline-size;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
    overflow-wrap: anywhere;
  }

  .dashboard-panel { border-radius: 24px; }

  @container workspace-page (max-width: 24rem) {
    .workspace-metric-grid { grid-template-columns: minmax(0, 1fr); }
  }
  .notifications-card { border-radius: 28px; }
  .notifications-panel { border-radius: 24px; }
  .notifications-option { border-radius: 20px; }
  .notifications-control { border-radius: 16px; }
  .notifications-icon { border-radius: 14px; }

  .notifications-stats { grid-template-columns: minmax(0, 1fr); }
  @container workspace-page (min-width: 24rem) {
    .notifications-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container workspace-page (min-width: 62rem) {
    .notifications-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
`;

const BRAND = {
  name: 'ProjectHub',
  tagline: 'Student project workspace',
};

function BrandMark({ size = 40, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${BRAND.name} logo`}
      className={cn('shrink-0', className)}
    >
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      {/* stacked layers = modules of a project */}
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="progressbar" aria-label="Notifications read" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-slate-200 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-indigo-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-indigo-400"
        />
      </svg>
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-slate-950 dark:text-white',
          size < 48 ? 'text-[10px]' : 'text-sm',
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

const card =
  'notifications-card min-w-0 border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-[#161616]';

const metricSurface = {
  sky: 'border-sky-100 bg-sky-50/75 dark:border-sky-400/20',
  violet: 'border-indigo-100 bg-indigo-50/75 dark:border-indigo-400/20',
  emerald: 'border-emerald-100 bg-emerald-50/75 dark:border-emerald-400/20',
  amber: 'border-amber-100 bg-amber-50/75 dark:border-amber-400/20',
  orange: 'border-orange-100 bg-orange-50/75 dark:border-orange-400/20',
  red: 'border-rose-100 bg-rose-50/75 dark:border-rose-400/20',
};

const muted = 'text-slate-600 dark:text-neutral-400';

const iconBox = 'notifications-icon inline-flex shrink-0 items-center justify-center';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  orange: 'text-orange-600 dark:text-orange-300',
  violet: 'text-indigo-600 dark:text-indigo-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 notifications-control bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 notifications-control border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05] sm:px-4';

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

function getNotificationStyle(type) {
  if (type === 'supervision_meeting') {
    return { icon: CalendarDays, label: 'Meeting invitation', tone: 'sky' };
  }

  if (type === 'submission_group') {
    return {
      icon: Users,
      label: 'Submission group',
      tone: 'violet',
    };
  }

  if (type === 'invitation') {
    return {
      icon: UserPlus,
      label: 'Project invitation',
      tone: 'violet',
    };
  }

  if (type === 'project' || type === 'project_update') {
    return {
      icon: FolderOpen,
      label: 'Project update',
      tone: 'sky',
    };
  }

  return {
    icon: Bell,
    label: 'General notification',
    tone: 'neutral',
  };
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div className={cn(card, metricSurface[tone], 'flex min-w-0 items-start justify-between gap-3 p-5')}>
      <div className="min-w-0">
        <p className={cn('text-sm', muted)}>{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white">
          {value}
        </p>
        {hint && <p className={cn('mt-1 text-xs', muted)}>{hint}</p>}
      </div>

      <div className={cn(iconBox, 'h-11 w-11', TONES[tone])}>
        <Icon size={19} />
      </div>
    </div>
  );
}

function NotificationSkeleton() {
  return (
    <div className={cn(card, 'animate-pulse p-5')}>
      <div className="flex gap-4">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-neutral-100 dark:bg-white/10" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-28 rounded bg-neutral-100 dark:bg-white/10" />
          <div className="h-4 w-3/4 rounded bg-neutral-100 dark:bg-white/10" />
          <div className="h-3 w-full max-w-lg rounded bg-neutral-100 dark:bg-white/10" />
          <div className="h-3 w-2/3 rounded bg-neutral-100 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({
  title,
  description,
  confirmLabel = 'Delete',
  isPending,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) {
          onCancel();
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="notification-dialog-title"
        aria-describedby="notification-dialog-description"
        className={cn(card, 'w-full max-w-md p-6 shadow-2xl')}
      >
        <div className={cn(iconBox, 'h-12 w-12', TONES.red)}>
          <Trash2 size={22} />
        </div>

        <h2
          id="notification-dialog-title"
          className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white"
        >
          {title}
        </h2>

        <p
          id="notification-dialog-description"
          className={cn('mt-2 break-words text-sm leading-6', muted)}
        >
          {description}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={onCancel}
            className={secondaryButton}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={onConfirm}
            className="inline-flex min-h-10 items-center justify-center gap-2 notifications-control bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
            {isPending ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

function PageBreadcrumb() {
  return (
    <header className={cn(card, 'dashboard-panel flex items-center gap-2.5 px-2.5 py-2 shadow-sm sm:gap-3 sm:px-4 sm:py-2.5')}>
      <BrandMark size={32} className="sm:h-9 sm:w-9" />
      <div className="hidden min-w-0 md:block">
        <p className="text-sm font-semibold leading-4 tracking-tight text-slate-950 dark:text-white">{BRAND.name}</p>
        <p className={cn('mt-0.5 text-xs leading-4', muted)}>{BRAND.tagline}</p>
      </div>

      <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-slate-200 dark:bg-white/10 md:block" />

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-xs font-medium text-slate-600 dark:text-neutral-300 sm:text-sm">
          <li className="hidden items-center gap-1.5 px-1.5 sm:inline-flex">
            <Home aria-hidden="true" size={14} className="text-slate-400" />
            <span>Workspace</span>
          </li>
          <li className="inline-flex min-w-0 items-center gap-1">
            <ChevronRight aria-hidden="true" size={14} className="hidden shrink-0 text-slate-400 sm:block" />
            <span
              aria-current="page"
              className="inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-lg bg-indigo-50 px-1.5 font-medium text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20"
            >
              <Bell aria-hidden="true" size={14} className="shrink-0" />
              <span>Notifications</span>
            </span>
          </li>
        </ol>
      </nav>
    </header>
  );
}

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDeleteAll, setShowDeleteAll] = useState(false);

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
  });

  const items = useMemo(
    () => (Array.isArray(data?.notifications) ? data.notifications : []),
    [data],
  );

  const unreadCount = items.filter((item) => !item.is_read).length;
  const readCount = items.length - unreadCount;

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['notifications'] });

  const markRead = useMutation({
    mutationFn: (id) => api.markNotificationRead(id),
    onSuccess: refresh,
  });

  const markAllRead = useMutation({
    mutationFn: () => api.markAllNotificationsRead(),
    onSuccess: refresh,
  });

  const respondToInvitation = useMutation({
    mutationFn: ({ invitationId, accept }) => {
      if (!invitationId) {
        throw new Error(
          'Invitation ID nahi mila. Page refresh karke dobara try karein.',
        );
      }

      return accept
        ? api.acceptInvitation(invitationId)
        : api.declineInvitation(invitationId);
    },

    onMutate: async ({ invitationId, accept }) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });

      const previousData = queryClient.getQueryData(['notifications']);

      queryClient.setQueryData(['notifications'], (old) => {
        if (!old || !Array.isArray(old.notifications)) return old;

        return {
          ...old,
          notifications: old.notifications.map((item) => {
            if (
              String(item.metadata?.invitation_id) !== String(invitationId)
            ) {
              return item;
            }

            return {
              ...item,
              metadata: {
                ...item.metadata,
                invitation_status: accept ? 'accepted' : 'declined',
              },
            };
          }),
        };
      });

      return { previousData };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['notifications'], context.previousData);
      }
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project-members'] }),
        queryClient.invalidateQueries({ queryKey: ['my-invitations'] }),
      ]);
    },
  });

  const deleteNotification = useMutation({
    mutationFn: (id) => api.deleteNotification(id),
    onSuccess: () => {
      setDeleteTarget(null);
      refresh();
    },
  });

  const deleteAllNotifications = useMutation({
    mutationFn: () => api.deleteAllNotifications(),
    onSuccess: () => {
      setShowDeleteAll(false);
      refresh();
    },
  });

  const mutationError =
    respondToInvitation.error ||
    deleteAllNotifications.error ||
    deleteNotification.error ||
    markAllRead.error ||
    markRead.error;

  const dismissMutationError = () => {
    respondToInvitation.reset();
    deleteAllNotifications.reset();
    deleteNotification.reset();
    markAllRead.reset();
    markRead.reset();
  };

  const anyDeletePending =
    deleteNotification.isPending || deleteAllNotifications.isPending;

  const handleCancelDelete = () => {
    if (anyDeletePending) return;
    setDeleteTarget(null);
    setShowDeleteAll(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteNotification.mutate(deleteTarget.id);
  };

  const confirmDeleteAll = () => {
    if (items.length === 0) return;
    deleteAllNotifications.mutate();
  };

  const dash = isLoading || Boolean(error);
  const readPercent = items.length ? Math.round((readCount / items.length) * 100) : 0;

  return (
    <div className="workspace-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <PageBreadcrumb />

      <section className={cn(card, 'border-indigo-100 bg-indigo-50/70 p-4 dark:border-white/10 dark:bg-[#161616] sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-11 w-11 ring-1 ring-inset ring-indigo-100 dark:ring-indigo-400/20 sm:h-14 sm:w-14', TONES.violet)}>
              <Bell aria-hidden="true" size={23} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                  Notifications
                </h1>
  
                {unreadCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className={cn('mt-2 max-w-2xl text-sm leading-6', muted)}>
                Keep track of project updates, invitations, submissions and team activity.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className={secondaryButton}
            >
              <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending || anyDeletePending}
                className={primaryButton}
              >
                {markAllRead.isPending ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <CheckCheck size={15} />
                )}
                Mark all read
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowDeleteAll(true)}
              disabled={items.length === 0 || anyDeletePending}
              className="inline-flex min-h-10 items-center justify-center gap-2 notifications-control border border-red-200 bg-white px-4 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/20 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-500/10"
            >
              {deleteAllNotifications.isPending ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Trash2 size={15} />
              )}
              Delete all
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="notifications-stats grid gap-3 sm:gap-4">
        <StatCard
          label="Total notifications"
          value={dash ? '—' : items.length}
          hint="All recent activity"
          icon={Bell}
          tone="sky"
        />
        <StatCard
          label="Unread"
          value={dash ? '—' : unreadCount}
          hint={unreadCount > 0 ? 'Waiting for your attention' : 'You are all caught up'}
          icon={Circle}
          tone="violet"
        />
        <StatCard
          label="Already read"
          value={dash ? '—' : readCount}
          hint="Notifications you have checked"
          icon={CircleCheck}
          tone="emerald"
        />
        <StatCard
          label="Project activity"
          value={
            dash
              ? '—'
              : items.filter((item) =>
                  [
                    'project',
                    'project_update',
                    'submission_group',
                    'invitation',
                  ].includes(item.type),
                ).length
          }
          hint="Projects, invitations and groups"
          icon={Activity}
          tone="amber"
        />
      </section>

      {!dash && items.length > 0 && (
        <section aria-label="Reading progress" className={cn(card, 'flex items-center gap-4 p-4 sm:p-5')}>
          <ProgressRing percent={readPercent} size={56} stroke={5} />
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Reading progress</h2>
            <p className={cn('mt-1 text-sm', muted)}>
              {readCount} of {items.length} notifications read
            </p>
          </div>
        </section>
      )}

      {/* Mutation error */}
      {mutationError && (
        <div
          role="alert"
          className={cn(card, 'flex items-start gap-3 p-4 text-sm')}
        >
          <span className={cn(iconBox, 'h-9 w-9', TONES.red)}>
            <AlertCircle size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-neutral-900 dark:text-white">
              Could not update notifications
            </p>
            <p className={cn('mt-1 break-words', muted)}>
              {mutationError.message || 'Please try again.'}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissMutationError}
            aria-label="Dismiss error"
            className="rounded-lg p-1 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Load error */}
      {error && !isLoading && (
        <section className={cn(card, 'flex flex-col items-center px-5 py-12 text-center')}>
          <div className={cn(iconBox, 'h-14 w-14', TONES.red)}>
            <AlertCircle size={26} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
            Unable to load notifications
          </h2>
          <p className={cn('mt-2 max-w-md break-words text-sm leading-6', muted)}>
            {error.message || 'Something went wrong. Please try again.'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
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
        </section>
      )}

      {/* Loading */}
      {isLoading && (
        <section className="space-y-3" aria-label="Loading notifications">
          <div className="flex items-center gap-2 pb-1">
            <Loader2 size={16} className={cn('animate-spin', ICON.violet)} />
            <p className={cn('text-sm', muted)}>Loading notifications...</p>
          </div>
          <NotificationSkeleton />
          <NotificationSkeleton />
          <NotificationSkeleton />
        </section>
      )}

      {/* Empty */}
      {!isLoading && !error && items.length === 0 && (
        <section
          className={cn(
            card,
            'flex min-h-72 flex-col items-center justify-center border-dashed px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-16 w-16 rounded-2xl', TONES.violet)}>
            <Inbox size={28} />
          </div>
          <h2 className="mt-5 text-lg font-semibold text-neutral-900 dark:text-white">
            You're all caught up
          </h2>
          <p className={cn('mt-2 max-w-sm text-sm leading-6', muted)}>
            There are no notifications right now. Project invitations, updates,
            submission groups and faculty activity will appear here.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className={cn(secondaryButton, 'mt-5')}
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            Check again
          </button>
        </section>
      )}

      {/* List */}
      {!isLoading && !error && items.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className={cn(iconBox, 'h-9 w-9', TONES.emerald)}>
              <Activity size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-white">
                Recent activity
              </h2>
              <p className={cn('text-sm', muted)}>
                Your latest updates, invitations and announcements.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 dark:border-white/10 dark:bg-[#1c1c1c] dark:text-neutral-300">
              <Bell size={13} className={ICON.sky} />
              {items.length} {items.length === 1 ? 'notification' : 'notifications'}
            </span>
          </div>

          <ul className="space-y-3">
            {items.map((item) => {
              const unread = !item.is_read;
              const style = getNotificationStyle(item.type);
              const NotificationIcon = style.icon;

              const invitationId = item.metadata?.invitation_id;
              const invitationStatus = String(
                item.metadata?.invitation_status || 'pending',
              ).toLowerCase();

              const isInvitationNotification = item.type === 'invitation';
              const isInvitation =
                isInvitationNotification &&
                Boolean(invitationId) &&
                invitationStatus === 'pending';

              const invitationAccepted = invitationStatus === 'accepted';

              const responding =
                respondToInvitation.isPending &&
                String(respondToInvitation.variables?.invitationId) ===
                  String(invitationId);

              const projectUrl = item.project_id
                ? `/app/projects/${item.project_id}`
                : null;

              const groupUrl = item.metadata?.group_id
                ? `/app/groups/${item.metadata.group_id}`
                : null;

              const meetingUrl = item.type === 'supervision_meeting' && item.metadata?.meeting_id
                ? `/app/meetings/${encodeURIComponent(item.metadata.meeting_id)}`
                : null;
              const destination = meetingUrl || groupUrl || projectUrl;

              const deleting =
                deleteNotification.isPending &&
                deleteNotification.variables === item.id;

              const markingRead =
                markRead.isPending && markRead.variables === item.id;

              return (
                <li
                  key={item.id}
                  className={cn(
                    card,
                    'relative overflow-hidden p-4 transition-[transform,box-shadow,border-color] duration-200 hover:border-neutral-300 hover:shadow-md focus-within:ring-2 focus-within:ring-indigo-500/25 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20 sm:p-5',
                    unread &&
                      'border-l-[3px] border-l-violet-500 bg-violet-50/30 dark:border-l-violet-400 dark:bg-violet-500/[0.025]',
                  )}
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div className={cn(iconBox, 'h-11 w-11', TONES[style.tone])}>
                      <NotificationIcon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <span className={cn('text-[11px] font-medium', muted)}>
                              {style.label}
                            </span>
                            {unread && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/15 dark:text-violet-300">
                                <Circle size={6} className="fill-current" />
                                NEW
                              </span>
                            )}
                          </div>
                          <h3
                            className={cn(
                              'break-words text-sm leading-6 text-neutral-900 dark:text-white sm:text-[15px]',
                              unread ? 'font-semibold' : 'font-medium',
                            )}
                          >
                            {meetingUrl ? (
                              <Link to={meetingUrl} onClick={() => { if (unread) markRead.mutate(item.id); }} className="hover:text-indigo-600 hover:underline dark:hover:text-indigo-300">
                                {item.title || 'Meeting invitation'}
                              </Link>
                            ) : item.title || 'Notification'}
                          </h3>
                        </div>

                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center gap-1.5 text-[11px]',
                            muted,
                          )}
                        >
                          <Clock size={13} className={ICON.sky} />
                          {formatDate(item.created_at)}
                        </span>
                      </div>

                      {item.message && (
                        <p
                          className={cn(
                            'mt-2 whitespace-pre-wrap break-words text-sm leading-6',
                            muted,
                          )}
                        >
                          {item.message}
                        </p>
                      )}

                      {isInvitation && (
                        <div className="mt-4 notifications-option border border-indigo-100 bg-indigo-50/70 p-3 dark:border-indigo-400/20 dark:bg-indigo-400/[0.06]">
                          <div className="flex items-start gap-2">
                            <span className={cn(iconBox, 'h-8 w-8', TONES.violet)}>
                              <UserPlus size={14} />
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                                Project team invitation
                              </p>
                              <p className={cn('mt-1 text-xs', muted)}>
                                Accept to join the project team, or reject this
                                invitation.
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={
                                respondToInvitation.isPending || anyDeletePending
                              }
                              onClick={() =>
                                respondToInvitation.mutate({
                                  invitationId,
                                  accept: true,
                                })
                              }
                              className="inline-flex min-h-9 items-center justify-center gap-2 notifications-control bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {responding &&
                              respondToInvitation.variables?.accept ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Check size={14} />
                              )}
                              Accept
                            </button>

                            <button
                              type="button"
                              disabled={
                                respondToInvitation.isPending || anyDeletePending
                              }
                              onClick={() =>
                                respondToInvitation.mutate({
                                  invitationId,
                                  accept: false,
                                })
                              }
                              className="inline-flex min-h-9 items-center justify-center gap-2 notifications-control border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/20 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-500/10"
                            >
                              {responding &&
                              !respondToInvitation.variables?.accept ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <X size={14} />
                              )}
                              Reject
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {destination &&
                          (!isInvitationNotification || invitationAccepted) && (
                            <Link
                              to={destination}
                              onClick={() => {
                                if (unread) markRead.mutate(item.id);
                              }}
                              className={cn(primaryButton, 'min-h-9 px-3.5 text-xs')}
                            >
                              {meetingUrl ? 'Open Meeting Room' : groupUrl ? 'Open group' : 'Open project'}
                              <ExternalLink size={13} />
                            </Link>
                          )}

                        {unread ? (
                          <button
                            type="button"
                            onClick={() => markRead.mutate(item.id)}
                            disabled={
                              markRead.isPending ||
                              anyDeletePending ||
                              respondToInvitation.isPending
                            }
                            className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}
                          >
                            {markingRead ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Check size={13} />
                            )}
                            Mark as read
                          </button>
                        ) : (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 text-xs font-medium',
                              ICON.emerald,
                            )}
                          >
                            <CheckCheck size={13} />
                            Read
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          disabled={
                            anyDeletePending ||
                            markRead.isPending ||
                            markAllRead.isPending ||
                            respondToInvitation.isPending
                          }
                          aria-label={`Delete ${item.title || 'notification'}`}
                          title="Delete notification"
                          className="inline-flex min-h-9 items-center justify-center gap-1.5 notifications-control border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/20 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-500/10"
                        >
                          {deleting ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                          {deleting ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {(deleteTarget || showDeleteAll) && (
        <ConfirmModal
          title={
            showDeleteAll
              ? 'Delete all notifications?'
              : 'Delete notification?'
          }
          description={
            showDeleteAll
              ? `You are about to permanently delete all ${items.length} notifications. This action cannot be undone.`
              : `Are you sure you want to delete "${deleteTarget?.title || 'this notification'}"? This action cannot be undone.`
          }
          confirmLabel={showDeleteAll ? 'Delete all' : 'Delete'}
          isPending={anyDeletePending}
          onCancel={handleCancelDelete}
          onConfirm={showDeleteAll ? confirmDeleteAll : confirmDelete}
        />
      )}
    </div>
  );
}