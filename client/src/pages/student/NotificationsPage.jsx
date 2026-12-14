import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCheck,
  Activity,
  Sparkles,
} from 'lucide-react';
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

const Bell = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M12 2a2 2 0 0 1 2 2v.3a6.5 6.5 0 0 1 4.5 6.2V14l2 2.5a1 1 0 0 1-.8 1.6H4.3a1 1 0 0 1-.8-1.6l2-2.5v-3.5A6.5 6.5 0 0 1 10 4.3V4a2 2 0 0 1 2-2Zm-3 17h6a3 3 0 0 1-6 0Z" /></Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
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

const Users = (p) => (
  <Icon {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></Icon>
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

const CircleCheck = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const X = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);

const ExternalLink = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z" />
  </Icon>
);

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const layoutStyles = `
  .notifications-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: notifications-page / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }

  .dashboard-panel { border-radius: 24px; }

  .notifications-card { border-radius: 18px; }
  @media (min-width: 640px) {
    .notifications-card { border-radius: 22px; }
  }
  .notifications-panel { border-radius: 24px; }
  .notifications-option { border-radius: 20px; }
  .notifications-control { border-radius: 9999px; }
  .notifications-icon { border-radius: 14px; }
`;

function ProgressRing({ percent, size = 52, stroke = 5 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Notifications read"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-zinc-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-zinc-400"
        />
      </svg>
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-zinc-950 dark:text-white',
          size < 48 ? 'text-[10px]' : 'text-xs',
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

const card =
  'notifications-card min-w-0 border border-zinc-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-900';

const muted = 'text-zinc-600 dark:text-zinc-400';

const iconBox =
  'notifications-icon inline-flex shrink-0 items-center justify-center';

const TONES = {
  sky: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  emerald:
    'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  amber:
    'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  orange:
    'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  violet:
    'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-200 dark:ring-zinc-400/20',
  red: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  neutral:
    'bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200/70 dark:bg-white/[0.07] dark:text-zinc-300 dark:ring-white/10',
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
  'inline-flex min-h-10 items-center justify-center gap-2 notifications-control bg-zinc-900 px-4 text-sm font-semibold text-white shadow-sm transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 ';

const secondaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 notifications-control border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 shadow-sm transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.03] dark:text-zinc-200 ';

const dangerOutlineButton =
  'inline-flex min-h-10 items-center justify-center gap-2 notifications-control border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 shadow-sm transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-500/30 dark:bg-white/[0.03] dark:text-zinc-300 ';

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

function getNotificationStyle(type) {
  if (type === 'supervision_meeting') {
    return {
      icon: CalendarDays,
      label: 'Meeting invitation',
      tone: 'sky',
      unreadSurface:
        'border-l-[3px] border-l-sky-500 bg-zinc-50/35 dark:border-l-sky-400 dark:bg-zinc-500/[0.03]',
    };
  }

  if (type === 'submission_group') {
    return {
      icon: Users,
      label: 'Submission group',
      tone: 'violet',
      unreadSurface:
        'border-l-[3px] border-l-indigo-500 bg-zinc-50/35 dark:border-l-indigo-400 dark:bg-zinc-500/[0.03]',
    };
  }

  if (type === 'invitation') {
    return {
      icon: UserPlus,
      label: 'Project invitation',
      tone: 'violet',
      unreadSurface:
        'border-l-[3px] border-l-violet-500 bg-zinc-50/40 dark:border-l-violet-400 dark:bg-zinc-500/[0.035]',
    };
  }

  if (type === 'project' || type === 'project_update') {
    return {
      icon: FolderOpen,
      label: 'Project update',
      tone: 'emerald',
      unreadSurface:
        'border-l-[3px] border-l-emerald-500 bg-zinc-50/35 dark:border-l-emerald-400 dark:bg-zinc-500/[0.03]',
    };
  }

  return {
    icon: Bell,
    label: 'General notification',
    tone: 'neutral',
    unreadSurface:
      'border-l-[3px] border-l-indigo-500 bg-zinc-50/25 dark:border-l-indigo-400 dark:bg-zinc-500/[0.025]',
  };
}

function formatRelativeOrDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return formatDate(dateValue);

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 172800) return 'Yesterday';
  return formatDate(dateValue);
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div
      className={cn(
        card,
        'flex min-w-0 items-start justify-between gap-3 p-4 motion-reduce:transition-none ',
      )}
    >
      <div className="min-w-0">
        <p className={cn('break-words text-sm font-medium', muted)}>{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          {value}
        </p>
        {hint && <p className={cn('mt-1 text-xs', muted)}>{hint}</p>}
      </div>

      <div className={cn(iconBox, 'h-11 w-11 rounded-full', ICON[tone])}>
        <Icon aria-hidden="true" className="h-5 w-5" />
      </div>
    </div>
  );
}

function NotificationSkeleton() {
  return (
    <div className={cn(card, 'animate-pulse p-4 sm:p-5')}>
      <div className="flex gap-3.5 sm:gap-4">
        <div className="h-11 w-11 shrink-0 rounded-2xl bg-zinc-100 dark:bg-white/10" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-28 rounded-full bg-zinc-100 dark:bg-white/10" />
          <div className="h-4 w-3/4 rounded-full bg-zinc-100 dark:bg-white/10" />
          <div className="h-3 w-full max-w-lg rounded-full bg-zinc-100 dark:bg-white/10" />
          <div className="h-3 w-2/3 rounded-full bg-zinc-100 dark:bg-white/10" />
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
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    dialog.showModal();
    document.body.style.overflow = 'hidden';
    cancelRef.current?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby="notification-dialog-title"
      aria-describedby="notification-dialog-description"
      aria-busy={isPending}
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onCancel();
      }}
      className={cn(
        card,
        'fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto p-5 shadow-2xl backdrop:bg-zinc-950/50 backdrop:backdrop-blur-sm sm:p-6',
      )}
    >
      <div className={cn(iconBox, 'h-12 w-12 rounded-full', ICON.red)}>
        <Trash2 size={22} />
      </div>

      <h2
        id="notification-dialog-title"
        className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white"
      >
        {title}
      </h2>

      <p
        id="notification-dialog-description"
        className={cn('mt-2 break-words text-sm leading-6', muted)}
      >
        {description}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
        <button
          type="button"
          ref={cancelRef}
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
          className="inline-flex min-h-10 items-center justify-center gap-2 notifications-control bg-zinc-900 px-4 text-sm font-semibold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Trash2 size={16} />
          )}
          {isPending ? 'Deleting...' : confirmLabel}
        </button>
      </div>
    </dialog>,
    document.body,
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

export default function NotificationsPage() {
  const pageRef = useRef(null);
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

  const queryClient = useQueryClient();

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDeleteAll, setShowDeleteAll] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
  });

  const items = useMemo(
    () => (Array.isArray(data?.notifications) ? data.notifications : []),
    [data],
  );

  const unreadCount = useMemo(
    () => items.filter((item) => !item.is_read).length,
    [items],
  );
  const readCount = items.length - unreadCount;

  const invitationCount = useMemo(
    () =>
      items.filter((item) =>
        ['invitation', 'submission_group'].includes(item.type),
      ).length,
    [items],
  );

  const projectActivityCount = useMemo(
    () =>
      items.filter((item) =>
        [
          'project',
          'project_update',
          'submission_group',
          'invitation',
        ].includes(item.type),
      ).length,
    [items],
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFilter === 'unread' && item.is_read) return false;
      if (
        activeFilter === 'invitations' &&
        !['invitation', 'submission_group'].includes(item.type)
      ) {
        return false;
      }
      if (
        activeFilter === 'projects' &&
        !['project', 'project_update', 'supervision_meeting'].includes(
          item.type,
        )
      ) {
        return false;
      }

      if (!query) return true;
      const title = String(item.title || '').toLowerCase();
      const message = String(item.message || '').toLowerCase();
      return title.includes(query) || message.includes(query);
    });
  }, [items, activeFilter, searchQuery]);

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
  const readPercent = items.length
    ? Math.round((readCount / items.length) * 100)
    : 0;

  const filterTabs = [
    { id: 'all', label: 'All', count: items.length },
    { id: 'unread', label: 'Unread', count: unreadCount },
    { id: 'invitations', label: 'Invitations', count: invitationCount },
    {
      id: 'projects',
      label: 'Projects & Meetings',
      count: items.filter((item) =>
        ['project', 'project_update', 'supervision_meeting'].includes(
          item.type,
        ),
      ).length,
    },
  ];

  return (
    <div ref={pageRef} className="notifications-page w-full min-w-0 space-y-3.5 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Notifications', icon: Bell }]} />
      </div>

      {/* Header Section — Matches My Tasks / Invitations style:
          - Laptop/Desktop (md+): Refresh & Delete all sit right next to Notifications on the right side
          - Mobile (<md): Clean responsive 2-column button bar right below title */}
      <section
        className={cn(
          card,
          'border-zinc-100 bg-white p-4 dark:border-white/10 dark:bg-zinc-900 sm:p-6',
        )}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Left: Icon + Title + Unread Badge + Description */}
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <span
              className={cn(
                iconBox,
                'h-11 w-11 rounded-full ring-1 ring-inset ring-zinc-200/70 dark:ring-zinc-400/20 sm:h-14 sm:w-14',
                ICON.violet,
              )}
            >
              <Bell aria-hidden="true" size={22} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                  Notifications
                </h1>

                {unreadCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100/80 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:border-zinc-500/25 dark:bg-zinc-500/15 dark:text-zinc-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-600 dark:bg-zinc-400" />
                    {unreadCount} new
                  </span>
                ) : (
                  !dash &&
                  items.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:border-zinc-500/25 dark:bg-zinc-500/15 dark:text-zinc-300">
                      <Sparkles size={11} />
                      All caught up
                    </span>
                  )
                )}
              </div>

              <p className={cn('mt-1 max-w-2xl text-xs leading-5 sm:mt-1.5 sm:text-sm sm:leading-6', muted)}>
                Keep track of project updates, invitations, submissions and team
                activity.
              </p>
            </div>
          </div>

          {/* Right: Refresh & Delete All (on right side in laptop, balanced 2-col row on mobile) */}
          <div className="grid w-full grid-cols-2 items-center gap-2 md:flex md:w-auto md:shrink-0 md:flex-nowrap md:justify-end md:gap-2.5">
            <button
              type="button"
              onClick={() => refetch({ cancelRefetch: false })}
              disabled={isFetching || anyDeletePending}
              className={cn(
                secondaryButton,
                'w-full px-3 text-xs sm:px-4 sm:text-sm md:w-auto',
              )}
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={cn(
                  ICON.violet,
                  isFetching && 'motion-safe:animate-spin',
                )}
              />
              <span>{isFetching ? 'Refreshing…' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDeleteAll(true)}
              disabled={items.length === 0 || anyDeletePending}
              className={cn(
                dangerOutlineButton,
                'w-full px-3 text-xs sm:px-4 sm:text-sm md:w-auto',
              )}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Delete all</span>
            </button>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending || anyDeletePending}
                className={cn(
                  primaryButton,
                  'col-span-2 w-full px-3 text-xs sm:px-4 sm:text-sm md:col-span-1 md:w-auto',
                )}
              >
                {markAllRead.isPending ? (
                  <Loader2
                    size={15}
                    aria-hidden="true"
                    className="motion-safe:animate-spin"
                  />
                ) : (
                  <CheckCheck size={15} aria-hidden="true" />
                )}
                <span>Mark all read</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Stats Cards: Hidden on Mobile (< md), Visible on Laptop/Desktop (md+) */}
      <section
        className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-4"
        aria-label="Notification summary"
      >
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
          hint={
            unreadCount > 0
              ? 'Waiting for your attention'
              : 'You are all caught up'
          }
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
          value={dash ? '—' : projectActivityCount}
          hint="Projects, invitations and groups"
          icon={Activity}
          tone="amber"
        />
      </section>

      {/* Reading progress — shown alongside desktop summary */}
      {!dash && items.length > 0 && (
        <section
          aria-label="Reading progress"
          className={cn(
            card,
            'hidden items-center justify-between gap-4 p-4 md:flex sm:p-5',
          )}
        >
          <div className="flex items-center gap-4">
            <ProgressRing percent={readPercent} size={52} stroke={5} />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white sm:text-base">
                Reading progress
              </h2>
              <p className={cn('mt-0.5 text-xs sm:text-sm', muted)}>
                {readCount} of {items.length} notifications read
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-200 dark:ring-zinc-400/20">
            {unreadCount === 0
              ? 'Inbox cleared'
              : `${unreadCount} remaining`}
          </span>
        </section>
      )}

      {/* Mutation error */}
      {mutationError && (
        <div
          role="alert"
          className={cn(
            card,
            'flex items-start gap-3 border-zinc-200 bg-zinc-50/70 p-4 text-sm dark:border-zinc-500/25 dark:bg-zinc-950/30',
          )}
        >
          <span className={cn(iconBox, 'h-9 w-9 rounded-full', ICON.red)}>
            <AlertCircle size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-900 dark:text-white">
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
            className="rounded-full p-1.5 text-zinc-500 transition "
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Load error */}
      {error && !isLoading && (
        <section
          className={cn(
            card,
            'flex flex-col items-center px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-14 w-14 rounded-full', ICON.red)}>
            <AlertCircle size={26} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">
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
          <div className={cn(iconBox, 'h-16 w-16 rounded-full', ICON.violet)}>
            <Inbox size={28} />
          </div>
          <h2 className="mt-5 text-lg font-semibold text-zinc-900 dark:text-white">
            You&apos;re all caught up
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

      {/* Filter Bar + Notification List */}
      {!isLoading && !error && items.length > 0 && (
        <section className="space-y-4">
          <div className={cn(card, 'flex flex-wrap items-center gap-2 p-3 sm:px-4')}>
            <div className="relative min-w-[9rem] max-w-sm flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search notifications"
                aria-label="Search notifications"
                className="min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-base text-zinc-950 outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white sm:text-sm"
              />
            </div>
            <select
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
              aria-label="Filter notifications"
              className="min-h-11 max-w-full rounded-full border border-zinc-200 bg-white px-3 text-base text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white sm:text-sm"
            >
              {filterTabs.map(({ id, label, count }) => (
                <option key={id} value={id}>{label} ({count})</option>
              ))}
            </select>
          </div>

          {/* Section Heading */}
          <div className="flex items-center justify-between gap-3 px-0.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className={cn(iconBox, 'h-8 w-8 rounded-full', ICON.emerald)}>
                <Activity size={15} />
              </span>
              <h2 className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-lg">
                Recent activity
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 dark:border-white/10 dark:bg-[#1c1c1c] dark:text-zinc-300">
              <Bell size={12} className={ICON.sky} />
              {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {/* Empty Filtered Results */}
          {filteredItems.length === 0 ? (
            <div
              className={cn(
                card,
                'flex flex-col items-center justify-center border-dashed px-5 py-10 text-center',
              )}
            >
              <div className={cn(iconBox, 'h-12 w-12 rounded-full', ICON.neutral)}>
                <Search size={20} />
              </div>
              <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
                No matching notifications
              </p>
              <p className={cn('mt-1 max-w-xs text-xs leading-5', muted)}>
                Try switching the filter tab or clearing your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className={cn(secondaryButton, 'mt-4 min-h-9 text-xs')}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredItems.map((item) => {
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
                const invitationDeclined = invitationStatus === 'declined';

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

                const meetingUrl =
                  item.type === 'supervision_meeting' &&
                  item.metadata?.meeting_id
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
                      'relative overflow-hidden p-4 focus-within:ring-2 focus-within:ring-zinc-500/25 motion-reduce:transition-none sm:p-5',
                      unread && style.unreadSurface,
                    )}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div
                        className={cn(
                          iconBox,
                          'h-10 w-10 sm:h-11 sm:w-11',
                          ICON[style.tone],
                        )}
                      >
                        <NotificationIcon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                          <div className="min-w-0">
                            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                              <span
                                className={cn(
                                  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                                  TONES[style.tone],
                                )}
                              >
                                {style.label}
                              </span>

                              {unread && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:border-zinc-500/25 dark:bg-zinc-500/15 dark:text-zinc-300">
                                  <Circle size={6} className="fill-current" />
                                  NEW
                                </span>
                              )}

                              {isInvitationNotification &&
                                invitationAccepted && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:border-zinc-500/25 dark:bg-zinc-500/15 dark:text-zinc-300">
                                    <Check size={11} />
                                    Accepted
                                  </span>
                                )}

                              {isInvitationNotification &&
                                invitationDeclined && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:border-zinc-500/25 dark:bg-zinc-500/15 dark:text-zinc-300">
                                    <X size={11} />
                                    Declined
                                  </span>
                                )}
                            </div>

                            <h3
                              className={cn(
                                'break-words text-sm leading-6 text-zinc-900 dark:text-white sm:text-[15px]',
                                unread ? 'font-semibold' : 'font-medium',
                              )}
                            >
                              {meetingUrl ? (
                                <Link
                                  to={meetingUrl}
                                  onClick={() => {
                                    if (unread) markRead.mutate(item.id);
                                  }}
                                  className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                  {item.title || 'Meeting invitation'}
                                </Link>
                              ) : (
                                item.title || 'Notification'
                              )}
                            </h3>
                          </div>

                          <span
                            title={formatDate(item.created_at)}
                            className={cn(
                              'inline-flex shrink-0 items-center gap-1.5 text-[11px]',
                              muted,
                            )}
                          >
                            <Clock size={12} className={ICON.sky} />
                            {formatRelativeOrDate(item.created_at)}
                          </span>
                        </div>

                        {item.message && (
                          <p
                            className={cn(
                              'mt-1.5 whitespace-pre-wrap break-words text-xs leading-5 sm:mt-2 sm:text-sm sm:leading-6',
                              muted,
                            )}
                          >
                            {item.message}
                          </p>
                        )}

                        {isInvitation && (
                          <div className="mt-3.5 notifications-option border border-zinc-100 bg-zinc-50/75 p-3 dark:border-zinc-400/20 dark:bg-zinc-400/[0.06] sm:p-3.5">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={cn(
                                  iconBox,
                                  'h-8 w-8 rounded-full',
                                  ICON.violet,
                                )}
                              >
                                <UserPlus size={14} />
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-zinc-900 dark:text-white sm:text-sm">
                                  Project team invitation
                                </p>
                                <p className={cn('mt-0.5 text-xs', muted)}>
                                  Accept to join the project team, or decline
                                  this invitation.
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                              <button
                                type="button"
                                disabled={
                                  respondToInvitation.isPending ||
                                  anyDeletePending
                                }
                                onClick={() =>
                                  respondToInvitation.mutate({
                                    invitationId,
                                    accept: true,
                                  })
                                }
                                className="inline-flex min-h-9 items-center justify-center gap-1.5 notifications-control bg-zinc-700 px-4 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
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
                                  respondToInvitation.isPending ||
                                  anyDeletePending
                                }
                                onClick={() =>
                                  respondToInvitation.mutate({
                                    invitationId,
                                    accept: false,
                                  })
                                }
                                className="inline-flex min-h-9 items-center justify-center gap-1.5 notifications-control border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-600 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-500/25 dark:bg-transparent dark:text-zinc-400 "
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

                        <div className="mt-3.5 flex flex-wrap items-center gap-2">
                          {destination &&
                            (!isInvitationNotification ||
                              invitationAccepted) && (
                              <Link
                                to={destination}
                                onClick={() => {
                                  if (unread) markRead.mutate(item.id);
                                }}
                                className={cn(
                                  primaryButton,
                                  'min-h-9 px-3.5 text-xs',
                                )}
                              >
                                {meetingUrl
                                  ? 'Open Meeting Room'
                                  : groupUrl
                                    ? 'Open group'
                                    : 'Open project'}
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
                              className={cn(
                                secondaryButton,
                                'min-h-9 px-3 text-xs',
                              )}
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
                                'inline-flex items-center gap-1 rounded-full bg-zinc-50/80 px-2.5 py-1 text-xs font-medium dark:bg-zinc-500/10',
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
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 notifications-control border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-500/20 dark:bg-transparent dark:text-zinc-400 "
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
          )}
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