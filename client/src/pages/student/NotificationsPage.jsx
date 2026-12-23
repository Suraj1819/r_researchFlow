import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

/* -------------------------------------------------------
   Styles (Matched to ProfilePage Matte-Gray Rounded System)
------------------------------------------------------- */

const layoutStyles = `
  html {
    scroll-behavior: smooth;
    overscroll-behavior-y: none;
  }

  .notifications-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overscroll-behavior-y: contain;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .notifications-page .profile-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .notifications-page .profile-card { border-radius: 34px; }
  }
  .notifications-page .profile-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .notifications-page .profile-panel { border-radius: 30px; }
  }
  .notifications-page .profile-icon { border-radius: 9999px; }

  .notifications-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .profile-control) {
    border-radius: 9999px;
  }

  .notifications-page :is(button, a, select, input):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .notifications-page .inbox-metrics { display: none; }
  @media (min-width: 1024px) {
    .notifications-page .inbox-metrics { display: block; }
  }
  .notifications-page .inbox-metric-scroll {
    overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
  }
  .notifications-page .inbox-metric-scroll::-webkit-scrollbar { display: none; }
  .notifications-page .inbox-metric-track {
    display: grid; grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%; inline-size: max-content;
  }
  .notifications-page .inbox-metric-cell + .inbox-metric-cell { border-inline-start: 1px solid #e4e4e7; }
  .dark .notifications-page .inbox-metric-cell + .inbox-metric-cell { border-color: #3f3f46; }
  .notifications-page .inbox-item-actions {
    display: flex; flex-wrap: wrap; align-items: center; gap: .5rem;
  }
  @media (max-width: 639px) {
    .notifications-page .inbox-item-actions > * { flex: 1 1 8rem; }
  }
  .notifications-page .profile-field-with-icon {
    padding-inline-start: 2.75rem;
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons (ProfilePage Style)
------------------------------------------------------- */

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={cn('shrink-0', className)}
        {...props}
      >
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const Activity = solidIcon('M3 12.5h4.2l2.3-7.2 4.1 13.4 2.7-6.2H21v-2h-5.9l-1.5 3.4L9.5 2.4 5.8 10.5H3v2Z');
const AlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.05a1.1 1.1 0 0 0-2.2 0v4.4a1.1 1.1 0 0 0 2.2 0V7.3Zm-.1 9.55a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const Bell = solidIcon('M12 2a2.25 2.25 0 0 1 2.25 2.25v.28a6.75 6.75 0 0 1 4.5 6.37v3.35l1.95 2.45a1.1 1.1 0 0 1-.86 1.8H4.16a1.1 1.1 0 0 1-.86-1.8l1.95-2.45V10.9a6.75 6.75 0 0 1 4.5-6.37v-.28A2.25 2.25 0 0 1 12 2Zm-3 17.5h6a3 3 0 0 1-6 0Z');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const CheckCheck = solidIcon('M17.7 6.3a1.25 1.25 0 0 1 1.77 1.77l-8.4 8.4a1.25 1.25 0 0 1-1.77 0l-3.8-3.8a1.25 1.25 0 0 1 1.77-1.77l2.92 2.92 7.51-7.52Zm3.5 2.5a1.25 1.25 0 0 1 0 1.77l-8.4 8.4a1.25 1.25 0 0 1-1.77 0l-1.5-1.5a1.25 1.25 0 0 1 1.77-1.77l.61.61 7.52-7.51a1.25 1.25 0 0 1 1.77 0Z');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const Circle = solidIcon('M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Z');
const CircleCheck = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const Clock = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const ExternalLink = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const FilterIcon = solidIcon('M3.75 5.25A1.25 1.25 0 0 1 5 4h14a1.25 1.25 0 0 1 .98 2.02L14.5 13v5.75a1.25 1.25 0 0 1-1.95 1.03l-2.5-1.67A1.25 1.25 0 0 1 9.5 17.07V13L4.02 6.02A1.25 1.25 0 0 1 3.75 5.25Z');
const FolderOpen = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const Inbox = solidIcon('M4.75 3.5h14.5A2.25 2.25 0 0 1 21.5 5.75v12.5A2.25 2.25 0 0 1 19.25 20.5H4.75A2.25 2.25 0 0 1 2.5 18.25V5.75A2.25 2.25 0 0 1 4.75 3.5Zm.25 9.5v5.25h14V13h-3.6l-1.2 2.4a1 1 0 0 1-.9.55h-4.2a1 1 0 0 1-.9-.55L8.6 13H5Z');
const Loader2 = solidIcon('M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const Search = solidIcon('M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3Zm0 2.5a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Z');
const Sparkles = solidIcon('M12 2.5l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.8L12 2.5Zm7 10.5l1.1 2.9 2.9 1.1-2.9 1.1-1.1 2.9-1.1-2.9-2.9-1.1 2.9-1.1 1.1-2.9ZM5.5 14l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z');
const Trash2 = solidIcon('M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const UserPlus = solidIcon('M9.25 3a4.25 4.25 0 1 0 0 8.5 4.25 4.25 0 0 0 0-8.5ZM2.5 18.75c0-3.25 3.1-5.75 6.75-5.75 2.15 0 4.05.87 5.25 2.22v4.03c0 .91-.74 1.65-1.65 1.65H4.15c-.91 0-1.65-.74-1.65-1.65v-.5Zm15.25-8.5a1 1 0 0 1 1 1v2h2a1 1 0 1 1 0 2h-2v2a1 1 0 1 1-2 0v-2h-2a1 1 0 1 1 0-2h2v-2a1 1 0 0 1 1-1Z');
const Users = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const X = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');

/* -------------------------------------------------------
   Minimal Matte-Gray Tokens & Icon Tones
------------------------------------------------------- */

const card =
  'profile-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'profile-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const ICON_TONE = {
  sky: 'text-sky-600 dark:text-sky-400',
  violet: 'text-violet-600 dark:text-violet-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  orange: 'text-orange-600 dark:text-orange-400',
  red: 'text-rose-600 dark:text-rose-400',
  rose: 'text-rose-600 dark:text-rose-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
};

const READ_ICON_TONE = 'text-zinc-400 dark:text-zinc-500';

function getNotificationIconClass(unread, tone) {
  return unread ? ICON_TONE[tone] || ICON_TONE.slate : READ_ICON_TONE;
}

const BADGE_TONE = {
  sky: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  emerald: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  amber: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  orange: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  violet: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  red: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  slate: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
};

const buttonBase =
  'text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full profile-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:px-4',
);

const dangerButton = cn(
  buttonBase,
  'border border-rose-200 bg-white text-rose-700 dark:border-rose-500/30 dark:bg-zinc-900 dark:text-rose-400 sm:px-4',
);

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

function getNotificationStyle(type) {
  if (type === 'supervision_meeting') {
    return {
      icon: CalendarDays,
      label: 'Meeting invitation',
      tone: 'sky',
    };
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
      tone: 'emerald',
    };
  }

  return {
    icon: Bell,
    label: 'General notification',
    tone: 'orange',
  };
}

function formatRelativeOrDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return formatDate(dateValue);

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 0) return formatDate(dateValue);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 172800) return 'Yesterday';
  return formatDate(dateValue);
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function InboxMetricStrip({ items, selected, onSelect, ready, label }) {
  return (
    <section className="inbox-metrics min-w-0" aria-label={label}>
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div className="inbox-metric-scroll rounded-[inherit] py-2" role="region" aria-label={label} tabIndex={0}>
          <div className="inbox-metric-track" role="group" style={{ '--metric-count': items.length }}>
            {items.map(({ id, label: metricLabel, value, icon: MetricIcon, tone }) => {
              const filled = ready && value > 0;
              return <div key={id} className="inbox-metric-cell px-1.5">
                <button type="button" disabled={!ready} aria-pressed={selected === id} onClick={() => onSelect(id)}
                  className="flex min-h-10 w-full items-center gap-3 whitespace-nowrap rounded-full bg-transparent px-3 py-2 text-left hover:bg-transparent active:bg-transparent dark:bg-transparent dark:hover:bg-transparent dark:active:bg-transparent xl:px-4">
                  <MetricIcon size={18} className={filled ? ICON_TONE[tone] : READ_ICON_TONE}/>
                  <span className={cn('text-sm font-medium', filled ? 'text-zinc-900 dark:text-zinc-100' : muted)}>{metricLabel}</span>
                  <span className={cn('ml-auto text-right text-sm font-semibold tabular-nums xl:text-base', filled ? 'text-zinc-950 dark:text-white' : muted)}>{ready ? value : '—'}</span>
                </button>
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function NotificationSkeleton() {
  return (
    <div className={cn(card, 'animate-pulse motion-reduce:animate-none p-4 sm:p-5')}>
      <div className="flex gap-3.5 sm:gap-4">
        <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-28 max-w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-4 w-3/4 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-3 w-full max-w-lg rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-3 w-2/3 rounded-full bg-zinc-100 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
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

      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const queryClient = useQueryClient();

  const [deletingItemId, setDeletingItemId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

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
          'supervision_meeting',
        ].includes(item.type),
      ).length,
    [items],
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFilter === 'unread' && item.is_read) return false;
      if (activeFilter === 'read' && !item.is_read) return false;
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
        queryClient.invalidateQueries({ queryKey: ['invitations'] }),
      ]);
    },
  });

  const deleteNotification = useMutation({
    mutationFn: (id) => api.deleteNotification(id),
    onMutate: (id) => {
      setDeletingItemId(id);
    },
    onSettled: () => {
      setDeletingItemId(null);
    },
    onSuccess: refresh,
  });

  const deleteAllNotifications = useMutation({
    mutationFn: () => api.deleteAllNotifications(),
    onSuccess: refresh,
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

  const dash = isLoading || Boolean(error);

  const filterOptions = [
    { id: 'all', label: 'All', count: items.length },
    { id: 'unread', label: 'Unread', count: unreadCount },
    { id: 'read', label: 'Read', count: readCount },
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

  const activeFilterOption =
    filterOptions.find((opt) => opt.id === activeFilter) || filterOptions[0];

  return (
    <div
      ref={pageRef}
      className="notifications-page w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10"
    >
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Notifications', icon: Bell }]} />
      </div>

      {/* Header Section */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-11 w-11 sm:h-14 sm:w-14')}>
              <Bell
                aria-hidden="true"
                size={22}
                className={unreadCount > 0 ? ICON_TONE.violet : READ_ICON_TONE}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">

                {unreadCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
                    <Circle size={6} className={cn('fill-current', ICON_TONE.violet)} />
                    <span>{unreadCount} unread</span>
                  </span>
                ) : (
                  !dash &&
                  items.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      <Sparkles size={12} className={READ_ICON_TONE} />
                      <span>All caught up</span>
                    </span>
                  )
                )}
              </div>

              <h1 className="break-words text-xl font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl">
                Notifications
              </h1>

              <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
                Keep track of project updates, invitations, submissions and team activity.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => refetch({ cancelRefetch: false })}
              disabled={isFetching || anyDeletePending}
              aria-busy={isFetching}
              className={cn(secondaryButton, 'w-full sm:w-auto')}
            >
              {isFetching ? (
                <Loader2 size={15} className={cn('animate-spin', ICON_TONE.slate)} />
              ) : (
                <RefreshCw size={15} className={ICON_TONE.slate} />
              )}
              <span>{isFetching ? 'Refreshing' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => deleteAllNotifications.mutate()}
              disabled={items.length === 0 || anyDeletePending || respondToInvitation.isPending || markAllRead.isPending || markRead.isPending}
              aria-busy={deleteAllNotifications.isPending}
              className={cn(dangerButton, 'w-full sm:w-auto')}
            >
              {deleteAllNotifications.isPending ? (
                <Loader2 size={15} className={cn('animate-spin', ICON_TONE.slate)} />
              ) : (
                <Trash2 size={15} className={ICON_TONE.red} />
              )}
              <span>{deleteAllNotifications.isPending ? 'Deleting...' : 'Delete all'}</span>
            </button>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending || anyDeletePending}
                className={cn(primaryButton, 'col-span-2 w-full sm:col-span-1 sm:w-auto')}
              >
                {markAllRead.isPending ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <CheckCheck size={15} />
                )}
                <span>Mark all read</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <InboxMetricStrip label="Notification summary" selected={activeFilter} onSelect={(id) => {
        setActiveFilter(id);
        requestAnimationFrame(() => {
          const target = pageRef.current?.querySelector('#notifications-results');
          target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        });
      }} ready={!dash} items={[
        { id: 'all', label: 'All notifications', value: items.length, icon: Bell, tone: 'sky' },
        { id: 'unread', label: 'Unread', value: unreadCount, icon: Circle, tone: 'violet' },
        { id: 'read', label: 'Read', value: readCount, icon: CircleCheck, tone: 'emerald' },
        { id: 'invitations', label: 'Invitations', value: invitationCount, icon: UserPlus, tone: 'amber' },
        { id: 'projects', label: 'Projects & meetings', value: projectActivityCount, icon: Activity, tone: 'sky' },
      ]}/>

      {/* Mutation error */}
      {mutationError && (
        <div
          role="alert"
          className={cn(
            card,
            'flex items-start gap-3 p-4 text-sm',
          )}
        >
          <span className={cn(iconBox, 'h-9 w-9')}>
            <AlertCircle size={16} className={ICON_TONE.red} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-950 dark:text-white">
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-500"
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
          <div className={cn(iconBox, 'h-14 w-14')}>
            <AlertCircle size={24} className={ICON_TONE.red} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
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
            <span>Try again</span>
          </button>
        </section>
      )}

      {/* Loading */}
      {isLoading && (
        <section className="space-y-3" role="status" aria-busy="true" aria-label="Loading notifications">
          <div className="flex items-center gap-2 pb-1">
            <Loader2 size={16} className={cn('animate-spin', ICON_TONE.violet)} />
            <p className={cn('text-sm', muted)}>Loading notifications...</p>
          </div>
          <NotificationSkeleton />
          <NotificationSkeleton />
          <NotificationSkeleton />
        </section>
      )}

      {/* Empty */}
      {!isLoading && !error && items.length === 0 && (
        <section id="notifications-results" style={{ scrollMarginTop: "6rem" }}
          className={cn(
            card,
            'flex min-h-72 flex-col items-center justify-center border-dashed px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-16 w-16')}>
            <Inbox size={26} className={READ_ICON_TONE} />
          </div>
          <h2 className="mt-5 text-lg font-bold text-zinc-950 dark:text-white">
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
            {isFetching ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <RefreshCw size={15} />
            )}
            <span>Check again</span>
          </button>
        </section>
      )}

      {/* Search + Desktop Filter + Recent Activity */}
      {!isLoading && !error && items.length > 0 && (
        <section className="space-y-4 sm:space-y-5">
          {/* Search Card: Mobile shows ONLY simple search input; Tablet/Desktop shows search + Filter button & clean drawer */}
          <div className={cn(card, 'p-3.5 sm:p-5')}>
            <div className="flex items-center gap-2.5">
              <div className="relative min-w-0 flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-500 dark:text-zinc-400">
                  <Search size={16} className={searchQuery.trim() ? ICON_TONE.sky : READ_ICON_TONE} />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search notifications..."
                  aria-label="Search notifications"
                  className="profile-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-9 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm"
                />
                {searchQuery && <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')} className="absolute inset-y-0 right-2 my-auto flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400"><X size={14}/></button>}
              </div>

              <button
                type="button"
                onClick={() => setFilterDrawerOpen((prev) => !prev)}
                aria-expanded={filterDrawerOpen}
                aria-controls="notifications-filter-panel"
                className={cn(
                  secondaryButton,
                  'shrink-0 gap-1.5 px-2.5 sm:px-4',
                  (filterDrawerOpen || activeFilter !== 'all') &&
                    'border-zinc-400 bg-zinc-100 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white',
                )}
              >
                <FilterIcon size={15} className={ICON_TONE.slate} />
                <span>Filter</span>
                <ChevronDown
                  size={14}
                  className={cn(
                    'transition-transform duration-200',
                    filterDrawerOpen && 'rotate-180',
                  )}
                />
              </button>
            </div>

            {activeFilter !== 'all' && (
              <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs">
                <span className={muted}>
                  Active filter:{' '}
                  <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {activeFilterOption.label}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="font-semibold text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
                >
                  Clear filter
                </button>
              </div>
            )}

            {filterDrawerOpen && (
              <div
                id="notifications-filter-panel"
                className="mt-3 rounded-[22px] border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/40"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Filter notifications
                  </span>
                  <button
                    type="button"
                    onClick={() => setFilterDrawerOpen(false)}
                    aria-label="Close filter options"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {filterOptions.map((option) => {
                    const selected = activeFilter === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setActiveFilter(option.id);
                          setFilterDrawerOpen(false);
                        }}
                        className={cn(
                          'inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
                          selected
                            ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]'
                            : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200',
                        )}
                      >
                        <span>{option.label}</span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[11px] tabular-nums',
                            selected
                              ? 'bg-white/20 text-white'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
                          )}
                        >
                          {option.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section Heading */}
          <div id="notifications-results" style={{ scrollMarginTop: "6rem" }} className="flex items-center justify-between gap-3 px-0.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className={cn(iconBox, 'h-9 w-9')}>
                <Activity
                  size={16}
                  className={unreadCount > 0 ? ICON_TONE.emerald : READ_ICON_TONE}
                />
              </span>
              <h2 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                Recent activity
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-zinc-200">
              <Bell
                size={13}
                className={unreadCount > 0 ? ICON_TONE.violet : READ_ICON_TONE}
              />
              <span>
                {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
              </span>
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
              <div className={cn(iconBox, 'h-12 w-12')}>
                <Search size={20} className={READ_ICON_TONE} />
              </div>
              <p className="mt-3 text-sm font-bold text-zinc-950 dark:text-white">
                No matching notifications
              </p>
              <p className={cn('mt-1 max-w-xs text-xs leading-5', muted)}>
                Try changing the filter or clearing your search text.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className={cn(secondaryButton, 'mt-4 min-h-9 text-xs')}
              >
                <RefreshCw size={14} />
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <ul className="space-y-3.5 sm:space-y-4">
              {filteredItems.map((item) => {
                const unread = !item.is_read;
                const style = getNotificationStyle(item.type);
                const NotificationIcon = style.icon;
                const mainIconClass = getNotificationIconClass(unread, style.tone);

                const invitationId = item.metadata?.invitation_id;
                const invitationStatus = String(
                  item.metadata?.invitation_status || 'pending',
                ).toLowerCase();

                const isInvitationNotification = item.type === 'invitation';
                const responding = isInvitationNotification &&
                  respondToInvitation.isPending &&
                  String(respondToInvitation.variables?.invitationId) === String(invitationId);
                const isInvitation = isInvitationNotification && Boolean(invitationId) &&
                  (invitationStatus === 'pending' || responding);
                const invitationAccepted = !responding && invitationStatus === 'accepted';
                const invitationDeclined = !responding && invitationStatus === 'declined';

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
                  deleteNotification.isPending && deletingItemId === item.id;

                const markingRead =
                  markRead.isPending && markRead.variables === item.id;

                return (
                  <li
                    key={item.id}
                    className={cn(
                      card,
                      'relative min-w-0 p-3.5 sm:p-5',
                    )}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
                        <NotificationIcon size={18} className={mainIconClass} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                          <div className="min-w-0">
                            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                              <span
                                className={cn(
                                  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                                  BADGE_TONE[style.tone],
                                )}
                              >
                                {style.label}
                              </span>

                              {unread ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
                                  <Circle size={6} className={cn('fill-current', mainIconClass)} />
                                  <span>Unread</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                                  <CheckCheck size={12} className={READ_ICON_TONE} />
                                  <span>Read</span>
                                </span>
                              )}

                              {isInvitationNotification && invitationAccepted && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                                  <Check
                                    size={11}
                                    className={ICON_TONE.emerald}
                                  />
                                  <span>Accepted</span>
                                </span>
                              )}

                              {isInvitationNotification && invitationDeclined && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                                  <X
                                    size={11}
                                    className={ICON_TONE.red}
                                  />
                                  <span>Declined</span>
                                </span>
                              )}
                            </div>

                            <h3
                              className={cn(
                                'break-words text-sm leading-6 text-zinc-950 dark:text-white sm:text-base',
                                unread ? 'font-bold' : 'font-semibold',
                              )}
                            >
                              {meetingUrl ? (
                                <Link
                                  to={meetingUrl}
                                  onClick={() => {
                                    if (unread) markRead.mutate(item.id);
                                  }}
                                  className="hover:underline"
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
                              'inline-flex shrink-0 items-center gap-1.5 text-xs font-medium',
                              muted,
                            )}
                          >
                            <Clock size={13} className={mainIconClass} />
                            <span>{formatRelativeOrDate(item.created_at)}</span>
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
                          <div className="mt-3.5 rounded-[22px] border border-zinc-200/80 bg-zinc-50/90 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/50">
                            <div className="flex items-start gap-2.5">
                              <span className={cn(iconBox, 'h-8 w-8')}>
                                <UserPlus size={14} className={mainIconClass} />
                              </span>
                              <div>
                                <p className="text-xs font-bold text-zinc-950 dark:text-white sm:text-sm">
                                  Project team invitation
                                </p>
                                <p className={cn('mt-0.5 text-xs', muted)}>
                                  Accept to join the project team, or decline this invitation.
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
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
                                className={cn(buttonBase, 'min-h-10 border border-emerald-200 bg-emerald-50 py-1.5 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300')}
                              >
                                {responding &&
                                respondToInvitation.variables?.accept ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Check size={14} />
                                )}
                                <span>{responding && respondToInvitation.variables?.accept ? 'Accepting…' : 'Accept'}</span>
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
                                className={cn(dangerButton, 'min-h-10 py-1.5 text-xs')}
                              >
                                {responding &&
                                !respondToInvitation.variables?.accept ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <X size={14} />
                                )}
                                <span>{responding && !respondToInvitation.variables?.accept ? 'Declining…' : 'Decline'}</span>
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="inbox-item-actions mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                          {destination &&
                            (!isInvitationNotification || invitationAccepted) && (
                              <Link
                                to={destination}
                                onClick={() => {
                                  if (unread) markRead.mutate(item.id);
                                }}
                                className={cn(primaryButton, 'min-h-9 px-4 py-1.5 text-xs')}
                              >
                                <span>
                                  {meetingUrl
                                    ? 'Open Meeting Room'
                                    : groupUrl
                                      ? 'Open group'
                                      : 'Open project'}
                                </span>
                                <ExternalLink size={13} />
                              </Link>
                            )}

                          {unread && (
                            <button
                              type="button"
                              onClick={() => markRead.mutate(item.id)}
                              disabled={
                                markRead.isPending ||
                                anyDeletePending ||
                                respondToInvitation.isPending
                              }
                              className={cn(secondaryButton, 'min-h-10 px-3.5 py-1.5 text-xs')}
                            >
                              {markingRead ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Check size={13} className={ICON_TONE.emerald} />
                              )}
                              <span>Mark as read</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteNotification.mutate(item.id)}
                            disabled={
                              anyDeletePending ||
                              markRead.isPending ||
                              markAllRead.isPending ||
                              respondToInvitation.isPending
                            }
                            aria-busy={deleting}
                            aria-label={`Delete ${item.title || 'notification'}`}
                            title="Delete notification"
                            className={cn(dangerButton, 'min-h-10 px-3.5 py-1.5 text-xs')}
                          >
                            {deleting ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Trash2 size={13} className={ICON_TONE.red} />
                            )}
                            <span>{deleting ? 'Deleting...' : 'Delete'}</span>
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
    </div>
  );
}
