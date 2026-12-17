import { createPortal } from 'react-dom';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleCheck,
  Clipboard,
  ClipboardList,
  Clock3,
  Copy,
  FileText,
  Hash,
  Link2,
  Loader2,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserRound,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

/* ---------- Workspace Styles ---------- */

const fullWidthStyles = `
  :where(main, [role="main"]):has(.faculty-wizard-page),
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-wizard-page),
  :where(div, section, article):has(> .faculty-wizard-page) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.faculty-wizard-page),
  :where(div, section, article):has(> .faculty-wizard-page) {
    padding-block-start: 0 !important;
  }

  .faculty-wizard-page {
    padding-block-start: 0.25rem;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.15rem, 0.8%, 0.75rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'min-w-0 rounded-[22px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[24px]';

// Opaque surfaces (no transparency) so sticky headers never show content underneath.
const insetSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/50';

// One shared surface for every pill / info tile.
const pillSurface =
  'border-zinc-200/90 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/60';

const control =
  'min-h-11 w-full rounded-full border border-zinc-200/90 bg-zinc-50 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-white/10 dark:[color-scheme:dark]';

const input = cn(control, 'mt-1.5 px-4 py-2.5');
const textareaInput =
  'mt-1.5 min-h-24 w-full rounded-3xl border border-zinc-200/90 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-white/10 dark:[color-scheme:dark]';
const searchInput = cn(
  control,
  'min-h-9 rounded-full pl-9 pr-4 text-xs sm:min-h-11 sm:pl-10 sm:text-sm',
);
const labelClass =
  'text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'inline-flex min-h-9 max-w-full min-w-0 touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:px-4 sm:text-sm';

const primaryBtn = cn(
  buttonBase,
  'border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#324962] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577393]',
);
const secondaryBtn = cn(
  buttonBase,
  'border-zinc-200/90 bg-white text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);
const smallBtn = cn(secondaryBtn, 'min-h-8 px-3 text-xs');
const dangerBtn = cn(
  buttonBase,
  'border-rose-200/90 bg-rose-50/80 text-rose-700 hover:bg-rose-100/90 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25',
);
const successBtn = cn(
  buttonBase,
  'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500',
);

// Refresh + Schedule share one size.
const heroBtn = 'min-h-10 flex-1 basis-0 px-4 text-sm sm:w-44 sm:flex-none';

const meetingRefreshInterval = 30_000;

const TABS = [
  {
    id: 'meetings',
    label: 'Meetings',
    mobileLabel: 'Meetings',
    icon: CalendarDays,
    accent: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'messages',
    label: 'Messages',
    mobileLabel: 'Messages',
    icon: MessageSquare,
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'notes',
    label: 'Supervision notes',
    mobileLabel: 'Supervision',
    icon: ClipboardList,
    accent: 'text-amber-600 dark:text-amber-400',
  },
];

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const ALL_SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

// Neutral pill: only the left symbol is coloured for completed / accepted.
const NEUTRAL_PILL =
  'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/90 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700';

const STATUS_STYLES = {
  scheduled: {
    pill: NEUTRAL_PILL,
    dot: 'bg-zinc-500 dark:bg-zinc-400',
  },
  completed: {
    pill: NEUTRAL_PILL,
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  accepted: {
    pill: NEUTRAL_PILL,
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  cancelled: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    dot: 'bg-rose-500',
  },
  declined: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    dot: 'bg-rose-500',
  },
  pending: {
    pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
    dot: 'bg-amber-500',
  },
};

/* ---------- Helpers ---------- */

function getErrorMessage(error) {
  return (
    error?.response?.data?.error?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}

function toArray(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function formatDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatFullDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return '';
  const match = String(value).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return value;
  return `${String(match[1]).padStart(2, '0')}:${match[2]}`;
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase() || '?'
  );
}

function generateMeetingCode() {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RF-${year}-${suffix}`;
}

function getMeetingDisplayCode(meeting) {
  if (meeting?.meeting_code) return meeting.meeting_code;
  if (meeting?.code) return meeting.code;
  const raw = String(meeting?.id || '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();
  const year = String(
    meeting?.meeting_date || new Date().getFullYear(),
  ).slice(0, 4);
  const tail = (raw.slice(-4) || 'MTG1').padEnd(4, '0');
  return `RF-${year}-${tail}`;
}

function extractStudentBranches(student) {
  const rawValues = [
    student?.branch,
    student?.branch_name,
    student?.department,
    student?.department_name,
    student?.program,
    student?.course,
    student?.profile?.branch,
    student?.profile?.department,
  ];
  return rawValues
    .map((val) => String(val ?? '').trim())
    .filter(Boolean);
}

function isAdminUser(person) {
  const roles = [
    person?.role,
    person?.user_role,
    person?.type,
    person?.profile?.role,
    person?.user?.role,
    person?.student?.role,
  ];
  return (
    person?.is_admin === true ||
    roles.some((r) => String(r ?? '').toLowerCase().includes('admin'))
  );
}

function getAvatarUrl(person) {
  const keys = [
    'avatar_url',
    'profile_picture',
    'profile_picture_url',
    'profile_image',
    'profile_image_url',
    'photo_url',
    'image_url',
    'avatar',
  ];
  for (const source of [
    person,
    person?.profile,
    person?.user,
    person?.student,
  ]) {
    for (const key of keys) {
      const value = source?.[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
  }
  return '';
}

function buildCompletePayload(note) {
  const text = String(note ?? '').trim();
  return { status: 'completed', ...(text ? { completion_note: text } : {}) };
}

/* ---------- Ghost Skeleton Loaders ---------- */

function GhostBlock({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-full bg-zinc-200/80 dark:bg-zinc-800',
        className,
      )}
    />
  );
}

function MeetingsGhostGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading meetings"
      className="grid gap-3.5 sm:gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className={cn(card, 'flex flex-col overflow-hidden p-4 sm:p-5')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <GhostBlock className="h-9 w-9" />
              <GhostBlock className="h-4 w-32 rounded-lg" />
            </div>
            <GhostBlock className="h-6 w-20" />
          </div>
          <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <GhostBlock className="h-3.5 w-full rounded-lg" />
            <GhostBlock className="h-3.5 w-full rounded-lg" />
            <GhostBlock className="h-3.5 w-full rounded-lg" />
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <GhostBlock className="h-7 w-28" />
            <div className="flex gap-2">
              <GhostBlock className="h-8 w-20" />
              <GhostBlock className="h-8 w-16" />
              <GhostBlock className="h-8 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ConversationsGhostList() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading conversations"
      className="space-y-2 p-2.5"
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-3 rounded-full border border-zinc-100 p-2.5 dark:border-zinc-800/80"
        >
          <GhostBlock className="h-9 w-9 shrink-0" />
          <div className="min-w-0 flex-1 space-y-2">
            <GhostBlock className="h-3.5 w-32 rounded-lg" />
            <GhostBlock className="h-3 w-44 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

function MessagesGhostThread() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading messages"
      className="flex-1 space-y-4 p-4"
    >
      <div className="flex justify-start">
        <div className="w-3/5 space-y-2 rounded-3xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-700 dark:bg-zinc-800">
          <GhostBlock className="h-3.5 w-full rounded-lg" />
          <GhostBlock className="h-3.5 w-2/3 rounded-lg" />
        </div>
      </div>
      <div className="flex justify-end">
        <div className="w-1/2 space-y-2 rounded-3xl bg-zinc-200/60 p-3.5 dark:bg-zinc-800/80">
          <GhostBlock className="h-3.5 w-full rounded-lg" />
          <GhostBlock className="h-3.5 w-1/2 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function NotesGhostGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading supervision notes"
      className="grid gap-3.5 sm:gap-4 md:grid-cols-2"
    >
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className={cn(card, 'overflow-hidden')}>
          <div
            className={cn(
              insetSurface,
              'flex items-center justify-between border-b px-4 py-3 sm:px-5',
            )}
          >
            <div className="flex items-center gap-3">
              <GhostBlock className="h-9 w-9 shrink-0" />
              <div className="space-y-1.5">
                <GhostBlock className="h-3.5 w-32 rounded-lg" />
                <GhostBlock className="h-3 w-24 rounded-lg" />
              </div>
            </div>
            <GhostBlock className="h-5 w-20" />
          </div>
          <div className="space-y-2.5 p-4 sm:p-5">
            <div className={cn('space-y-2 rounded-3xl border p-3', subtleSurface)}>
              <GhostBlock className="h-3 w-28" />
              <GhostBlock className="h-3.5 w-full rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Small UI Pieces ---------- */

function IconTile({ icon: Icon, tone = 'neutral', size = 'normal' }) {
  const tones = {
    blue: 'bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
    violet:
      'bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20',
    green:
      'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
    orange:
      'bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
    red: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
    neutral:
      'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700/80',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full',
        size === 'small'
          ? 'h-9 w-9'
          : size === 'lg'
            ? 'h-11 w-11 sm:h-12 sm:w-12'
            : 'h-10 w-10',
        tones[tone] || tones.neutral,
      )}
    >
      <Icon
        size={size === 'small' ? 16 : size === 'lg' ? 20 : 18}
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  );
}

function Avatar({ name, src, size = 'md' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const sizes = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-11 w-11 text-sm',
  };

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-900 font-semibold text-white ring-1 ring-inset ring-zinc-900/10 dark:bg-zinc-700 dark:text-white dark:ring-white/10',
        sizes[size],
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name || 'User'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || 'scheduled').toLowerCase();
  const style = STATUS_STYLES[normalized] || STATUS_STYLES.scheduled;
  const isDone = normalized === 'completed' || normalized === 'accepted';
  const label = normalized.replaceAll('_', ' ');

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize leading-none sm:text-xs',
        style.pill,
      )}
    >
      {isDone ? (
        <CheckCircle2
          size={12}
          aria-hidden="true"
          className="shrink-0 text-emerald-600 dark:text-emerald-400"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn('h-1.5 w-1.5 rounded-full', style.dot)}
        />
      )}
      {label}
    </span>
  );
}

function InlineAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-full border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300 sm:text-sm"
    >
      <AlertCircle
        size={16}
        className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
      />
      <p className="min-w-0 flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="rounded-full p-1 transition hover:bg-rose-100 dark:hover:bg-rose-500/15"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  tone = 'neutral',
  title,
  description,
  action,
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
      <IconTile icon={Icon} tone={tone} size="lg" />
      <h3 className={cn('mt-3.5 text-sm sm:text-base', heading)}>{title}</h3>
      <p
        className={cn(
          'mx-auto mt-1 max-w-md text-xs leading-5 sm:text-sm sm:leading-6',
          muted,
        )}
      >
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Anchored Popovers (Delete + Complete share one positioning hook) ---------- */

function useAnchoredPanel(anchor, onCancel) {
  const panelRef = useRef(null);
  const cancelRef = useRef(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || !anchor) return;

    function positionPanel() {
      const rect = anchor.getBoundingClientRect();
      const width = Math.min(272, document.documentElement.clientWidth - 16);
      panel.style.width = `${width}px`;
      const left = Math.max(
        8,
        Math.min(
          rect.right - width,
          document.documentElement.clientWidth - width - 8,
        ),
      );
      const above = rect.top - panel.offsetHeight - 8;
      const preferredTop = above >= 8 ? above : rect.bottom + 8;
      const top = Math.max(
        8,
        Math.min(preferredTop, window.innerHeight - panel.offsetHeight - 8),
      );
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
    }

    positionPanel();
    const observer = new ResizeObserver(positionPanel);
    observer.observe(panel);
    window.addEventListener('resize', positionPanel);
    window.addEventListener('scroll', positionPanel, true);
    cancelRef.current?.focus({ preventScroll: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', positionPanel);
      window.removeEventListener('scroll', positionPanel, true);
      if (anchor.isConnected && !anchor.disabled)
        anchor.focus({ preventScroll: true });
    };
  }, [anchor]);

  useEffect(() => {
    function handleOutside(event) {
      if (
        !panelRef.current?.contains(event.target) &&
        !anchor?.contains(event.target)
      )
        onCancel();
    }

    function handleEscape(event) {
      if (event.key === 'Escape') onCancel();
    }

    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [anchor, onCancel]);

  // Escape inside the popover must not also close the modal behind it.
  function handlePanelKeys(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
  }

  return { panelRef, cancelRef, handlePanelKeys };
}

const popoverClass =
  'fixed z-[100] max-h-[calc(100dvh_-_1rem)] overflow-y-auto rounded-[20px] border border-zinc-200 bg-white p-3.5 text-zinc-950 shadow-xl dark:border-zinc-700 dark:bg-zinc-800 dark:text-white';

function DeleteConfirmation({
  anchor,
  title,
  pending,
  error,
  onCancel,
  onConfirm,
}) {
  const { panelRef, cancelRef, handlePanelKeys } = useAnchoredPanel(
    anchor,
    onCancel,
  );

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Delete meeting confirmation"
      aria-busy={pending}
      onKeyDown={handlePanelKeys}
      className={popoverClass}
    >
      <p className="text-sm font-semibold">Delete meeting?</p>
      <p className={cn('mt-1 break-words text-xs', muted)}>
        {title || 'This meeting'}
      </p>
      {error && (
        <p
          role="alert"
          className="mt-2 break-words text-xs text-rose-700 dark:text-rose-300"
        >
          {error}
        </p>
      )}
      <div className="mt-3 flex justify-end gap-2">
        <button
          ref={cancelRef}
          type="button"
          onClick={onCancel}
          disabled={pending}
          className={cn(secondaryBtn, 'min-h-9 px-3.5 text-xs')}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className={cn(primaryBtn, 'min-h-9 px-3.5 text-xs')}
        >
          {pending ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </div>,
    document.body,
  );
}

function CompleteConfirmation({
  anchor,
  title,
  pending,
  error,
  onCancel,
  onConfirm,
}) {
  const { panelRef, cancelRef, handlePanelKeys } = useAnchoredPanel(
    anchor,
    onCancel,
  );
  const [note, setNote] = useState('');

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Complete meeting confirmation"
      aria-busy={pending}
      onKeyDown={handlePanelKeys}
      className={popoverClass}
    >
      <p className="text-sm font-semibold">Complete meeting?</p>
      <p className={cn('mt-1 break-words text-xs', muted)}>
        {title || 'This meeting'}
      </p>
      <textarea
        rows={2}
        maxLength={1000}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Add a note (optional)"
        aria-label="Completion note (optional)"
        disabled={pending}
        className={cn(
          textareaInput,
          'mt-2.5 min-h-16 resize-none rounded-2xl px-3 py-2 text-xs',
        )}
      />
      {error && (
        <p
          role="alert"
          className="mt-2 break-words text-xs text-rose-700 dark:text-rose-300"
        >
          {error}
        </p>
      )}
      <div className="mt-3 flex justify-end gap-2">
        <button
          ref={cancelRef}
          type="button"
          onClick={onCancel}
          disabled={pending}
          className={cn(secondaryBtn, 'min-h-9 px-3.5 text-xs')}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onConfirm(note)}
          disabled={pending}
          className={cn(successBtn, 'min-h-9 px-3.5 text-xs')}
        >
          {pending ? 'Completing…' : 'Complete'}
        </button>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Modal ---------- */

function Modal({
  title,
  subtitle,
  icon,
  tone = 'neutral',
  onClose,
  children,
  id,
  wide = false,
  compactTop = false,
}) {
  const dialog = useRef(null);
  const closeButton = useRef(null);

  useLayoutEffect(() => {
    const body = document.body;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    const originalBody = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const originalOverflow = root.style.overflow;
    const originalScrollBehavior = root.style.scrollBehavior;
    const focused = document.activeElement;
    Object.assign(body.style, {
      position: 'fixed',
      top: `-${scrollY}px`,
      width: '100%',
      overflow: 'hidden',
    });
    root.style.overflow = 'hidden';
    root.style.scrollBehavior = 'auto';

    return () => {
      Object.assign(body.style, originalBody);
      root.style.overflow = originalOverflow;
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = originalScrollBehavior;
      if (focused instanceof HTMLElement && focused.isConnected)
        focused.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0;
    closeButton.current?.focus({ preventScroll: true });
  }, [id]);

  function handleDialogKeys(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    } else if (event.key === 'Tab') {
      const items = [
        ...(dialog.current?.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary',
        ) || []),
      ].filter(
        (item) => item.getClientRects().length > 0 && item.tabIndex >= 0,
      );
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-[100] flex justify-center bg-zinc-950/60 backdrop-blur-[2px]',
        compactTop
          ? 'items-start p-3 pt-14 sm:p-4 sm:pt-16'
          : 'items-end p-0 sm:items-center sm:p-4',
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialog}
        onKeyDown={handleDialogKeys}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn(
          'w-full overscroll-contain overflow-y-auto border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900',
          compactTop
            ? 'max-h-[82dvh] max-w-md rounded-[26px]'
            : cn(
                'max-h-[92dvh] rounded-t-[26px] sm:rounded-[26px]',
                wide ? 'max-w-5xl' : 'max-w-2xl',
              ),
        )}
      >
        <div
          className={cn(
            'sticky top-0 z-10 flex items-start justify-between gap-2.5 border-b',
            compactTop ? 'px-4 py-3' : 'p-4 sm:p-5',
            insetSurface,
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <IconTile icon={icon} tone={tone} size="small" />
            <div className="min-w-0">
              <h2
                id={id}
                className={cn(
                  'break-words',
                  compactTop ? 'text-sm sm:text-base' : 'text-base sm:text-lg',
                  heading,
                )}
              >
                {title}
              </h2>
              {subtitle && (
                <p className={cn('mt-0.5 text-xs', muted)}>{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            ref={closeButton}
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600"
          >
            <X size={15} />
          </button>
        </div>

        <div className={compactTop ? 'p-4' : 'p-4 sm:p-6'}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

function Field({ label, htmlFor, children, className }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

function RoundedSelect({ id, value, onChange, children, className }) {
  return (
    <div className={cn('relative mt-1.5 min-w-0', className)}>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className={cn(control, 'appearance-none px-4 py-2.5 pr-10')}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
      />
    </div>
  );
}

function StudentResults({ query, students, onPick, isPicked }) {
  return (
    <div className="mt-2 max-h-44 overflow-y-auto rounded-3xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
      {query.isFetching ? (
        <div className="space-y-2 p-3">
          <GhostBlock className="h-9 w-full rounded-full" />
          <GhostBlock className="h-9 w-full rounded-full" />
        </div>
      ) : query.isError ? (
        <p className="p-3 text-xs text-rose-500">
          {getErrorMessage(query.error)}
        </p>
      ) : students.length === 0 ? (
        <p className={cn('p-3 text-xs', muted)}>
          No matching students found.
        </p>
      ) : (
        students.map((student) => {
          const studentId = student.id || student.student_id;

          return (
            <button
              type="button"
              key={studentId}
              disabled={!studentId || isPicked?.(studentId)}
              onClick={() => onPick({ ...student, id: studentId })}
              className="flex w-full items-center gap-3 border-b border-zinc-100 px-3.5 py-2.5 text-left last:border-0 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:hover:bg-zinc-800/70"
            >
              <Avatar
                name={student.full_name || student.name}
                src={getAvatarUrl(student)}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                  {student.full_name || student.name || 'Student'}
                </p>
                <p className={cn('truncate text-xs', muted)}>
                  {student.registration_number ||
                    student.roll_number ||
                    student.email ||
                    ''}
                  {(student.branch || student.department) &&
                    ` · ${student.branch || student.department}`}
                  {student.semester && ` · Sem ${student.semester}`}
                </p>
              </div>
              <Plus size={15} className="text-zinc-900 dark:text-zinc-100" />
            </button>
          );
        })
      )}
    </div>
  );
}

/* ---------- Full Schedule & Edit Meeting Form (All DB Branches + Sem 1-8 + Rounded Controls) ---------- */

function branchMatches(student, selectedBranch) {
  if (!selectedBranch) return true;
  const target = String(selectedBranch).trim().toLowerCase();
  return extractStudentBranches(student).some(
    (b) => b.toLowerCase() === target,
  );
}

function filterInviteRoster(roster, { branch, semester, search }) {
  const terms = search
    .toLowerCase()
    .split(/[,\n]+/)
    .map((value) => value.trim())
    .filter(Boolean);

  return roster
    .filter((student) => {
      if (branch && !branchMatches(student, branch)) return false;
      if (semester && String(student.semester ?? '').trim() !== semester)
        return false;

      const fields = [
        student.full_name,
        student.name,
        student.registration_number,
        student.roll_number,
        ...extractStudentBranches(student),
        student.semester ? `sem ${student.semester}` : '',
        student.semester ? `semester ${student.semester}` : '',
      ];

      return (
        terms.length === 0 ||
        terms.some((term) =>
          fields.some((field) =>
            String(field ?? '')
              .toLowerCase()
              .includes(term),
          ),
        )
      );
    })
    .sort((a, b) =>
      String(a.full_name || a.name || '').localeCompare(
        String(b.full_name || b.name || ''),
      ),
    );
}

const meetingTeamFields = [
  {
    key: 'supervisor_id',
    nameKey: 'supervisor_name',
    inputKey: 'supervisor_display_name',
    placeholder: 'e.g. Dr. Anjali Singh',
    label: 'Meeting supervisor',
    fallback: 'Use meeting organizer',
  },
  {
    key: 'coordinator_id',
    nameKey: 'coordinator_name',
    inputKey: 'coordinator_display_name',
    placeholder: 'e.g. Prof. Rahul Kumar',
    label: 'Coordinator',
    fallback: 'No coordinator assigned',
  },
  {
    key: 'faculty_supervision_id',
    nameKey: 'faculty_supervision_name',
    inputKey: 'faculty_supervision_display_name',
    placeholder: 'e.g. Dr. Priya Verma',
    label: 'Faculty supervision',
    fallback: 'No faculty assigned',
  },
];

function roleNames(meeting, { inputKey, nameKey }) {
  const names = meeting?.[`${inputKey}s`] ?? meeting?.[`${nameKey}s`];
  if (Array.isArray(names)) return names;
  const name = meeting?.[inputKey] || meeting?.[nameKey];
  return name ? [name] : [];
}

function cleanTeamNames(values) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function MeetingForm({
  onClose,
  onSubmit,
  loading,
  requestError,
  meeting,
}) {
  const today = new Date().toLocaleDateString('en-CA');
  const initialMeetingCode = useMemo(
    () => (meeting ? getMeetingDisplayCode(meeting) : generateMeetingCode()),
    [meeting],
  );

  const [form, setForm] = useState({
    title: meeting?.title || '',
    agenda: meeting?.agenda || '',
    meetingCode: initialMeetingCode,
    meetingDate: meeting?.meeting_date || today,
    startTime: meeting?.start_time?.slice(0, 5) || '10:00',
    endTime: meeting?.end_time?.slice(0, 5) || '10:30',
    meetingMode: meeting?.meeting_mode || 'online',
    meetingLink: meeting?.meeting_link || '',
    location: meeting?.location || '',
    status: meeting?.status || 'scheduled',
  });

  const [teamNames, setTeamNames] = useState(() =>
    Object.fromEntries(
      meetingTeamFields.map((field) => {
        const names = roleNames(meeting, field);
        return [field.inputKey, names.length ? names : ['']];
      }),
    ),
  );
  const [studentSearch, setStudentSearch] = useState('');
  const [branch, setBranch] = useState(meeting?.target_branch || '');
  const [semester, setSemester] = useState(
    meeting?.target_semester ? String(meeting.target_semester) : '',
  );
  const [selectedStudents, setSelectedStudents] = useState(() => {
    if (!meeting) return [];
    const existing = meeting.participants || meeting.students || [];
    return existing
      .map((p) => {
        const st = p.student || p.profile || p;
        const id = p.student_id || st.id;
        if (!id) return null;
        return {
          ...st,
          id,
          full_name: st.full_name || st.name || 'Student',
        };
      })
      .filter((student) => Boolean(student) && !isAdminUser(student));
  });
  const [codeCopied, setCodeCopied] = useState(false);
  const [formError, setFormError] = useState('');

  // Fetch full student roster from database
  const studentsQuery = useQuery({
    queryKey: ['supervision-invite-roster'],
    queryFn: api.listSupervisionInviteStudents,
    staleTime: 15000,
    retry: 1,
  });

  // Fetch all branches & departments directly from database endpoints if available
  const dbBranchesQuery = useQuery({
    queryKey: ['supervision-all-db-branches'],
    queryFn: async () => {
      const results = [];
      const loaders = [
        api.listBranches,
        api.getBranches,
        api.listDepartments,
        api.getDepartments,
        api.listAcademicBranches,
        api.listAllBranches,
        api.fetchBranches,
        api.listStudentBranches,
        api.listAcademicDepartments,
      ].filter((fn) => typeof fn === 'function');

      if (typeof api.get === 'function') {
        for (const path of ['/branches', '/departments', '/academic/branches']) {
          loaders.push(() => api.get(path));
        }
      }

      await Promise.all(
        loaders.map(async (fn) => {
          try {
            const res = await fn();
            results.push(res?.data ?? res);
          } catch {
            // ignore optional endpoints
          }
        }),
      );
      return results;
    },
    staleTime: 60000,
    retry: false,
  });

  // Teacher can invite ANY branch, so also ask the backend for the chosen branch / semester.
  const branchStudentsQuery = useQuery({
    queryKey: ['supervision-invite-roster', branch, semester],
    queryFn: () => api.listSupervisionInviteStudents({ branch, semester }),
    enabled: Boolean(branch || semester),
    staleTime: 15000,
    retry: 1,
  });

  const roster = useMemo(() => {
    const raw = [
      ...toArray(studentsQuery.data, 'students'),
      ...toArray(branchStudentsQuery.data, 'students'),
    ];
    const byId = new Map();
    for (const student of raw) {
      const id = student.id || student.student_id;
      if (!id || isAdminUser(student) || byId.has(id)) continue;
      byId.set(id, { ...student, id });
    }
    return [...byId.values()];
  }, [studentsQuery.data, branchStudentsQuery.data]);

  // Combine every branch / department from database endpoints, metadata, and full student roster
  const branches = useMemo(() => {
    const collected = new Set();

    // 1. From dedicated branch/department database API responses
    if (Array.isArray(dbBranchesQuery.data)) {
      for (const payload of dbBranchesQuery.data) {
        const list = [
          ...toArray(payload, 'branches'),
          ...toArray(payload, 'departments'),
        ];
        for (const item of list) {
          const val =
            typeof item === 'string'
              ? item
              : item?.name ||
                item?.branch ||
                item?.branch_name ||
                item?.department ||
                item?.department_name ||
                item?.code ||
                '';
          if (String(val).trim()) collected.add(String(val).trim());
        }
      }
    }

    // 2. If invite roster response includes a top-level branches/departments array
    const metaBranches = [
      ...toArray(studentsQuery.data?.branches, 'branches'),
      ...toArray(studentsQuery.data?.departments, 'departments'),
    ];
    for (const item of metaBranches) {
      const val =
        typeof item === 'string'
          ? item
          : item?.name || item?.branch || item?.department || '';
      if (String(val).trim()) collected.add(String(val).trim());
    }

    // 3. From all students in the database roster
    for (const student of roster) {
      for (const b of extractStudentBranches(student)) {
        collected.add(b);
      }
    }

    // 4. Preserve existing meeting branch if editing
    if (meeting?.target_branch && String(meeting.target_branch).trim()) {
      collected.add(String(meeting.target_branch).trim());
    }

    return [...collected].sort((a, b) => a.localeCompare(b));
  }, [
    dbBranchesQuery.data,
    studentsQuery.data,
    roster,
    meeting?.target_branch,
  ]);

  const students = useMemo(
    () =>
      filterInviteRoster(roster, {
        branch,
        semester,
        search: studentSearch,
      }),
    [roster, branch, semester, studentSearch],
  );

  const picked = useMemo(
    () => new Set(selectedStudents.map((student) => student.id)),
    [selectedStudents],
  );
  const allSelected =
    students.length > 0 &&
    students.every((student) => picked.has(student.id));

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleBranchChange(nextBranch) {
    setBranch(nextBranch);
  }

  function handleSemesterChange(nextSemester) {
    setSemester(nextSemester);
  }

  // New meeting: auto-select everyone matching the chosen branch / semester
  // (runs again when that branch's students finish loading).
  useEffect(() => {
    if (meeting || !branch) return;
    const matching = roster.filter(
      (student) =>
        branchMatches(student, branch) &&
        (!semester || String(student.semester ?? '').trim() === semester),
    );
    if (matching.length > 0) setSelectedStudents(matching);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch, semester, roster.length, meeting]);

  function selectStudents(candidates) {
    setSelectedStudents((current) => [
      ...new Map(
        [...current, ...candidates].map((student) => [student.id, student]),
      ).values(),
    ]);
    setFormError('');
  }

  function removeStudent(studentId) {
    setSelectedStudents((current) =>
      current.filter((student) => student.id !== studentId),
    );
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(form.meetingCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  function submit(event) {
    event.preventDefault();
    setFormError('');

    if (form.title.trim().length < 3) {
      setFormError('Title must contain at least 3 characters.');
      return;
    }

    if (!meeting && !selectedStudents.length) {
      setFormError('Select a branch or add at least one student to invite.');
      return;
    }

    if (!form.meetingDate || !form.startTime || !form.endTime) {
      setFormError('Choose a date, start time and end time.');
      return;
    }

    if (form.meetingMode === 'in_person' && !form.location.trim()) {
      setFormError('Enter a location for the in-person meeting.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setFormError('End time must be later than start time.');
      return;
    }

    if (
      form.meetingMode === 'online' &&
      form.meetingLink.trim() &&
      !/^https?:\/\/.+/i.test(form.meetingLink.trim())
    ) {
      setFormError('Meeting link must start with http:// or https://.');
      return;
    }

    onSubmit({
      title: form.title.trim(),
      agenda: form.agenda.trim(),
      meeting_code: form.meetingCode.trim(),
      ...(branch ? { target_branch: branch } : {}),
      ...(semester ? { target_semester: semester } : {}),
      ...Object.fromEntries(
        meetingTeamFields.flatMap((field) => {
          const names = cleanTeamNames(teamNames[field.inputKey]);
          if (
            meeting &&
            JSON.stringify(names) ===
              JSON.stringify(roleNames(meeting, field))
          )
            return [];
          return [[`${field.inputKey}s`, names]];
        }),
      ),
      ...(selectedStudents.length > 0 && {
        student_ids: selectedStudents.map((student) => student.id),
      }),
      meeting_date: form.meetingDate,
      start_time: form.startTime,
      end_time: form.endTime,
      meeting_mode: form.meetingMode,
      meeting_link:
        form.meetingMode === 'online'
          ? form.meetingLink.trim() || null
          : null,
      location:
        form.meetingMode === 'in_person' ? form.location.trim() : null,
      ...(meeting ? { status: form.status } : {}),
    });
  }

  return (
    <Modal
      id="schedule-meeting-title"
      wide
      icon={CalendarDays}
      tone="blue"
      title={meeting ? 'Edit meeting' : 'Schedule a meeting'}
      subtitle={
        meeting
          ? 'Update schedule, branch invitations, or meeting details.'
          : 'Set the agenda, share the Meeting ID, and notify branch students.'
      }
      onClose={loading ? () => {} : onClose}
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <Field label="Meeting title" htmlFor="meeting-title">
            <input
              id="meeting-title"
              className={input}
              value={form.title}
              onChange={(event) => update('title', event.target.value)}
              placeholder="e.g. Final Year Project Review"
              maxLength={180}
              required
            />
          </Field>

          <div className="min-w-0 sm:w-56">
            <span className={labelClass}>Meeting ID</span>
            <div
              className={cn(
                'mt-1.5 flex min-h-11 items-center justify-between gap-2 rounded-full border px-4 py-2.5',
                pillSurface,
              )}
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Hash size={13} />
                {form.meetingCode}
              </span>
              <button
                type="button"
                onClick={copyCode}
                title="Copy Meeting ID"
                className="rounded-full p-1 text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-white"
              >
                {codeCopied ? (
                  <Check
                    size={14}
                    className="text-emerald-600 dark:text-emerald-400"
                  />
                ) : (
                  <Copy size={14} />
                )}
              </button>
            </div>
          </div>
        </div>

        <fieldset
          className={cn(
            'space-y-3 rounded-[24px] border p-3.5 sm:p-4',
            subtleSurface,
          )}
        >
          <legend className={cn('px-1.5 text-sm', heading)}>
            Supervision team
          </legend>
          <p className={cn('text-xs leading-5', muted)}>
            Type the names you want students to see in Meeting Details.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {meetingTeamFields.map(({ inputKey, label, placeholder }) => (
              <fieldset
                key={inputKey}
                className={cn(card, 'min-w-0 space-y-2 rounded-[22px] p-3.5')}
              >
                <legend className={labelClass}>{label}</legend>
                {teamNames[inputKey].map((name, index) => (
                  <div
                    key={index}
                    className="flex min-w-0 items-center gap-2"
                  >
                    <input
                      type="text"
                      className={cn(input, 'mt-0')}
                      value={name}
                      placeholder={placeholder}
                      maxLength={120}
                      aria-label={`${label} ${index + 1}`}
                      onChange={(event) => {
                        const next = event.target.value;
                        setTeamNames((current) => ({
                          ...current,
                          [inputKey]: current[inputKey].map(
                            (item, position) =>
                              position === index ? next : item,
                          ),
                        }));
                      }}
                    />
                    {teamNames[inputKey].length > 1 && (
                      <button
                        type="button"
                        className={cn(secondaryBtn, 'w-10 shrink-0 px-0')}
                        aria-label={`Remove ${label} ${index + 1}`}
                        onClick={() =>
                          setTeamNames((current) => ({
                            ...current,
                            [inputKey]: current[inputKey].filter(
                              (_, position) => position !== index,
                            ),
                          }))
                        }
                      >
                        <X size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className={cn(secondaryBtn, 'min-h-8 w-full text-xs')}
                  onClick={() =>
                    setTeamNames((current) => ({
                      ...current,
                      [inputKey]: [...current[inputKey], ''],
                    }))
                  }
                >
                  <Plus size={14} aria-hidden="true" /> Add name
                </button>
              </fieldset>
            ))}
          </div>
        </fieldset>

        <Field label="Agenda" htmlFor="meeting-agenda">
          <textarea
            id="meeting-agenda"
            rows={3}
            className={cn(textareaInput, 'resize-y')}
            value={form.agenda}
            onChange={(event) => update('agenda', event.target.value)}
            placeholder="What should students prepare or discuss?"
            maxLength={5000}
          />
        </Field>

        {/* Branch & Semester Student Selection */}
        <fieldset
          className={cn(
            'space-y-3 rounded-[24px] border p-3.5 sm:p-4',
            subtleSurface,
          )}
        >
          <legend className={cn('px-1.5 text-sm', heading)}>
            Branch, semester &amp; student notifications
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Select branch" htmlFor="meeting-branch">
              <RoundedSelect
                id="meeting-branch"
                value={branch}
                onChange={(event) => handleBranchChange(event.target.value)}
              >
                <option value="">All branches</option>
                {branches.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </RoundedSelect>
            </Field>

            <Field label="Select semester" htmlFor="meeting-semester">
              <RoundedSelect
                id="meeting-semester"
                value={semester}
                onChange={(event) => handleSemesterChange(event.target.value)}
              >
                <option value="">All semesters</option>
                {ALL_SEMESTERS.map((value) => (
                  <option key={value} value={value}>
                    Semester {value}
                  </option>
                ))}
              </RoundedSelect>
            </Field>
          </div>

          {branch && (
            <div className="flex items-center gap-2 rounded-full border border-sky-200/80 bg-sky-50/70 px-4 py-2 text-xs text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-300">
              <Bell size={14} className="shrink-0" />
              <span>
                Meeting notification will be sent to selected{' '}
                <strong>{branch}</strong>
                {semester ? ` (Semester ${semester})` : ''} students.
              </span>
            </div>
          )}

          <Field
            label="Search by name, branch or registration number"
            htmlFor="meeting-students"
          >
            <input
              id="meeting-students"
              type="search"
              className={input}
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
              placeholder="Search student name or registration number"
            />
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className="text-xs font-semibold text-zinc-700 dark:text-zinc-200"
              role="status"
            >
              {studentsQuery.isPending
                ? 'Loading students…'
                : `${students.length} matches · ${selectedStudents.length} selected`}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={smallBtn}
                disabled={loading || !selectedStudents.length}
                onClick={() => setSelectedStudents([])}
              >
                Clear selected
              </button>
              <button
                type="button"
                className={smallBtn}
                disabled={
                  loading ||
                  !students.length ||
                  allSelected ||
                  studentsQuery.isError
                }
                onClick={() => selectStudents(students)}
              >
                {allSelected
                  ? 'All matches selected'
                  : `Select all ${students.length} matches`}
              </button>
            </div>
          </div>

          <StudentResults
            query={studentsQuery}
            students={students.slice(0, 50)}
            onPick={(student) => selectStudents([student])}
            isPicked={(id) => picked.has(id)}
          />

          {students.length > 50 && (
            <p className={cn('text-xs', muted)}>
              Showing 50 results. Click &ldquo;Select all&rdquo; to include all{' '}
              {students.length} matching students.
            </p>
          )}

          {selectedStudents.length > 0 && (
            <details className="rounded-3xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-700 dark:bg-zinc-900">
              <summary className="cursor-pointer text-xs font-semibold sm:text-sm">
                Selected students to notify ({selectedStudents.length})
              </summary>
              <ul className="mt-2 max-h-40 divide-y divide-zinc-100 overflow-y-auto dark:divide-zinc-800">
                {selectedStudents.map((student) => (
                  <li
                    key={student.id}
                    className="flex items-center justify-between gap-2 py-1.5 text-xs"
                  >
                    <span className="min-w-0 break-words">
                      {student.full_name ||
                        student.registration_number ||
                        'Student'}
                      {student.branch || student.department
                        ? ` (${student.branch || student.department})`
                        : ''}
                    </span>
                    <button
                      type="button"
                      className="shrink-0 rounded-full p-1.5 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                      onClick={() => removeStudent(student.id)}
                      aria-label={`Remove ${student.full_name || 'student'}`}
                    >
                      <X
                        size={14}
                        aria-hidden="true"
                        className="text-rose-500"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </fieldset>

        <fieldset
          className={cn(
            'min-w-0 space-y-3 rounded-[24px] border p-3.5 sm:p-4',
            subtleSurface,
          )}
        >
          <legend className={cn('px-1.5 text-sm', heading)}>
            Meeting schedule
          </legend>
          <div className="grid min-w-0 gap-3 min-[460px]:grid-cols-2 md:grid-cols-3">
            <Field label="Date" htmlFor="meeting-date" className="min-w-0">
              <input
                id="meeting-date"
                type="date"
                className={cn(input, 'min-w-0 tabular-nums')}
                min={meeting ? undefined : today}
                value={form.meetingDate}
                onChange={(event) =>
                  update('meetingDate', event.target.value)
                }
                required
              />
            </Field>

            <Field
              label="Start time"
              htmlFor="meeting-start"
              className="min-w-0"
            >
              <input
                id="meeting-start"
                type="time"
                className={cn(input, 'min-w-0 tabular-nums')}
                value={form.startTime}
                onChange={(event) =>
                  update('startTime', event.target.value)
                }
                required
              />
            </Field>

            <Field
              label="End time"
              htmlFor="meeting-end"
              className="min-w-0"
            >
              <input
                id="meeting-end"
                type="time"
                className={cn(input, 'min-w-0 tabular-nums')}
                value={form.endTime}
                onChange={(event) => update('endTime', event.target.value)}
                required
              />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Meeting format"
              htmlFor="meeting-format"
              className="min-w-0"
            >
              <RoundedSelect
                id="meeting-format"
                value={form.meetingMode}
                onChange={(event) =>
                  update('meetingMode', event.target.value)
                }
              >
                <option value="online">Online meeting</option>
                <option value="in_person">In person</option>
              </RoundedSelect>
            </Field>

            {meeting && (
              <Field
                label="Status"
                htmlFor="meeting-status"
                className="min-w-0"
              >
                <RoundedSelect
                  id="meeting-status"
                  value={form.status}
                  onChange={(event) => update('status', event.target.value)}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </RoundedSelect>
              </Field>
            )}
          </div>

          {form.meetingMode === 'online' ? (
            <Field label="Meeting link (optional)" htmlFor="meeting-link">
              <input
                id="meeting-link"
                type="url"
                className={input}
                value={form.meetingLink}
                onChange={(event) =>
                  update('meetingLink', event.target.value)
                }
                placeholder="https://meet.google.com/..."
              />
            </Field>
          ) : (
            <Field label="Location" htmlFor="meeting-location">
              <input
                id="meeting-location"
                className={input}
                value={form.location}
                onChange={(event) =>
                  update('location', event.target.value)
                }
                placeholder="e.g. Department seminar room"
                required
              />
            </Field>
          )}
        </fieldset>

        <InlineAlert message={formError || requestError} />

        <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={secondaryBtn}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={cn(primaryBtn, 'px-5')}
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <CalendarDays size={15} />
            )}
            {loading
              ? meeting
                ? 'Saving...'
                : 'Scheduling...'
              : meeting
                ? 'Save changes'
                : 'Schedule meeting'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Message Composer ---------- */

function MessageComposer({ onSend, loading, disabled = false }) {
  const [message, setMessage] = useState('');

  function submit(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || loading || disabled) return;
    onSend(text, () => setMessage(''));
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-end gap-2 border-t border-zinc-200/80 p-3 dark:border-zinc-800 sm:p-4"
    >
      <textarea
        className={cn(textareaInput, 'mt-0 min-h-11 max-h-32 resize-y rounded-full py-2.5')}
        rows={1}
        maxLength={5000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Write a message..."
        aria-label="Message"
        disabled={disabled || loading}
      />
      <button
        type="submit"
        disabled={!message.trim() || loading || disabled}
        aria-label="Send message"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3D5875] text-white transition hover:bg-[#324962] disabled:opacity-40 dark:bg-[#4B6582] dark:hover:bg-[#577393]"
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Send size={16} />
        )}
      </button>
    </form>
  );
}

/* ---------- Note Form ---------- */

function NoteForm({
  onClose,
  onSubmit,
  loading,
  note,
  meeting,
  requestError,
}) {
  const [form, setForm] = useState({
    studentId: note?.student_id || '',
    meetingId: meeting?.id || note?.meeting_id || '',
    projectId: note?.project_id || '',
    summary: note?.summary || '',
    nextSteps: note?.next_steps || '',
    followUpDate: note?.follow_up_date || '',
  });

  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const studentsQuery = useQuery({
    queryKey: ['note-student-search', studentSearch],
    queryFn: () => api.searchStudents(studentSearch),
    enabled: studentSearch.trim().length >= 2,
    staleTime: 10000,
    retry: 1,
  });

  const students = toArray(studentsQuery.data, 'students').filter(
    (student) => !isAdminUser(student),
  );

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (loading || (!note && !form.studentId) || !form.summary.trim())
      return;

    onSubmit({
      ...(!note && { student_id: form.studentId }),
      meeting_id: form.meetingId.trim() || null,
      project_id: form.projectId.trim() || null,
      summary: form.summary.trim(),
      next_steps: form.nextSteps.trim() || null,
      follow_up_date: form.followUpDate || null,
    });
  }

  return (
    <Modal
      id="add-note-title"
      icon={FileText}
      tone="orange"
      title={note ? 'Edit supervision note' : 'Add supervision note'}
      subtitle="Record discussion outcomes and the next steps."
      onClose={loading ? () => {} : onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        {note ? (
          <p className={cn('text-sm font-medium', muted)}>
            {note.student?.full_name || note.student_name || 'Student note'}
          </p>
        ) : selectedStudent ? (
          <div
            className={cn(
              'flex items-center gap-3 rounded-full border px-4 py-2.5',
              subtleSurface,
            )}
          >
            <Avatar
              name={selectedStudent.full_name || selectedStudent.name}
              src={getAvatarUrl(selectedStudent)}
            />
            <div className="min-w-0 flex-1">
              <p className={cn('truncate text-sm', heading)}>
                {selectedStudent.full_name || selectedStudent.name}
              </p>
              <p className={cn('text-xs', muted)}>Selected student</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedStudent(null);
                update('studentId', '');
              }}
              aria-label="Remove selected student"
              className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-700"
            >
              <X size={15} />
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="note-student" className={labelClass}>
              Find student <span className="text-rose-500">*</span>
            </label>
            <div className="relative mt-1.5">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                id="note-student"
                className={searchInput}
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Search student name or registration number"
              />
            </div>

            {studentSearch.trim().length >= 2 && (
              <StudentResults
                query={studentsQuery}
                students={students}
                onPick={(student) => {
                  setSelectedStudent(student);
                  update('studentId', student.id || student.student_id);
                  setStudentSearch('');
                }}
              />
            )}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Meeting ID (optional)" htmlFor="note-meeting">
            <input
              id="note-meeting"
              className={input}
              readOnly={Boolean(meeting)}
              value={form.meetingId}
              onChange={(event) => update('meetingId', event.target.value)}
              placeholder="Meeting UUID"
            />
          </Field>

          <Field label="Project ID (optional)" htmlFor="note-project">
            <input
              id="note-project"
              className={input}
              value={form.projectId}
              onChange={(event) => update('projectId', event.target.value)}
              placeholder="Project UUID"
            />
          </Field>
        </div>

        <Field label="Discussion summary" htmlFor="note-summary">
          <textarea
            id="note-summary"
            rows={3}
            className={cn(textareaInput, 'resize-y')}
            value={form.summary}
            onChange={(event) => update('summary', event.target.value)}
            placeholder="What was discussed? What feedback was given?"
            maxLength={10000}
            required
          />
        </Field>

        <Field label="Next steps" htmlFor="note-next">
          <textarea
            id="note-next"
            rows={2}
            className={cn(textareaInput, 'resize-y')}
            value={form.nextSteps}
            onChange={(event) => update('nextSteps', event.target.value)}
            placeholder="Tasks, deliverables and action items"
            maxLength={10000}
          />
        </Field>

        <Field label="Follow-up date (optional)" htmlFor="note-followup">
          <input
            id="note-followup"
            type="date"
            className={input}
            value={form.followUpDate}
            onChange={(event) =>
              update('followUpDate', event.target.value)
            }
          />
        </Field>

        <InlineAlert message={requestError} />

        <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={secondaryBtn}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={
              loading || (!note && !form.studentId) || !form.summary.trim()
            }
            className={cn(primaryBtn, 'px-5')}
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <CheckCircle2 size={15} />
            )}
            {loading ? 'Saving note...' : 'Save supervision note'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Meeting Card ---------- */

function MeetingCard({
  meeting,
  onOpen,
  onComplete,
  onEdit,
  onDelete,
  isDeleting,
  canManage,
}) {
  const [copiedId, setCopiedId] = useState(false);

  const status = String(meeting.status || 'scheduled').toLowerCase();
  const isCompleted = status === 'completed';
  const isInPerson = meeting.meeting_mode === 'in_person';
  const meetingCode = getMeetingDisplayCode(meeting);
  const mentorDisplay =
    meeting.mentor_name ||
    meeting.supervisor_name ||
    meeting.host_name ||
    'Faculty Mentor';

  const tone = isCompleted
    ? 'green'
    : status === 'cancelled'
      ? 'red'
      : 'blue';

  const meetingLink = /^https?:\/\//i.test(meeting.meeting_link || '')
    ? meeting.meeting_link
    : null;

  const completedPill = (
    <span className="inline-flex min-h-8 items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50/80 px-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
      <CheckCircle2 size={12} aria-hidden="true" />
      <span>Completed</span>
    </span>
  );

  async function handleCopyMeetingId(event) {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(meetingCode);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <article
      className={cn(
        card,
        'flex min-w-0 flex-col justify-between overflow-hidden',
      )}
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={CalendarDays} tone={tone} size="small" />
          <h3
            onClick={() => onOpen(meeting)}
            className={cn(
              'cursor-pointer truncate text-sm sm:text-[15.5px]',
              heading,
            )}
          >
            {meeting.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <StatusBadge status={status} />
          <button
            type="button"
            onClick={() => onOpen(meeting)}
            aria-label="Open meeting details"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Details Rows */}
      <div
        onClick={() => onOpen(meeting)}
        className="cursor-pointer divide-y divide-zinc-100 px-4 dark:divide-zinc-800 sm:px-5"
      >
        <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <UserRound size={14} className="shrink-0 text-zinc-400" />
            Mentor
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {mentorDisplay}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <CalendarDays size={14} className="shrink-0 text-zinc-400" />
            Date
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {formatFullDate(meeting.meeting_date)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <Clock3 size={14} className="shrink-0 text-zinc-400" />
            Time
          </span>
          <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatTime(meeting.start_time)}
            {meeting.end_time ? ` – ${formatTime(meeting.end_time)}` : ''}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            {isInPerson ? (
              <MapPin size={14} className="shrink-0 text-zinc-400" />
            ) : (
              <Video size={14} className="shrink-0 text-zinc-400" />
            )}
            Format
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {isInPerson ? 'In person' : 'Online'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex shrink-0 items-center gap-2 font-medium', muted)}
          >
            {isInPerson ? (
              <MapPin size={14} className="shrink-0 text-zinc-400" />
            ) : (
              <Link2 size={14} className="shrink-0 text-zinc-400" />
            )}
            {isInPerson ? 'Location' : 'Meeting link'}
          </span>
          {isInPerson ? (
            <span className="min-w-0 truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {meeting.location || 'Not added'}
            </span>
          ) : meetingLink ? (
            <a
              href={meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="min-w-0 truncate font-semibold text-sky-600 hover:underline dark:text-sky-400"
            >
              {meetingLink.replace(/^https?:\/\//i, '')}
            </a>
          ) : (
            <span className={cn('min-w-0 truncate font-medium', muted)}>
              No link added
            </span>
          )}
        </div>

        {meeting.target_branch && (
          <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
            <span
              className={cn(
                'inline-flex items-center gap-2 font-medium',
                muted,
              )}
            >
              <Users size={14} className="shrink-0 text-zinc-400" />
              Branch
            </span>
            <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {meeting.target_branch}
              {meeting.target_semester
                ? ` · Sem ${meeting.target_semester}`
                : ''}
            </span>
          </div>
        )}
      </div>

      {/* Footer: Meeting ID + Complete, Edit & anchored Delete */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800/40 sm:px-5">
        <button
          type="button"
          onClick={handleCopyMeetingId}
          title="Copy Meeting ID"
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 font-mono text-[11px] font-semibold text-zinc-700 transition hover:bg-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 sm:text-xs"
        >
          <Hash size={12} className="text-indigo-600 dark:text-indigo-400" />
          <span>{meetingCode}</span>
          {copiedId ? (
            <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy size={12} className="text-sky-600 dark:text-sky-400" />
          )}
        </button>

        {canManage && (
          <div
            className="flex flex-wrap items-center gap-1.5"
            onClick={(event) => event.stopPropagation()}
          >
            {isCompleted && completedPill}

            {status === 'scheduled' && (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onComplete(meeting, event.currentTarget);
                }}
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50/80 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100/90 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
              >
                <CheckCircle2 size={12} />
                <span>Complete</span>
              </button>
            )}

            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onEdit(meeting);
              }}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <Pencil
                size={12}
                className="text-indigo-600 dark:text-indigo-400"
              />
              <span>Edit</span>
            </button>

            <button
              type="button"
              disabled={isDeleting}
              aria-haspopup="dialog"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onDelete(meeting, event.currentTarget);
              }}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <Trash2 size={12} className="text-rose-500" />
              <span>Delete</span>
            </button>
          </div>
        )}
        {!canManage && isCompleted && completedPill}
      </div>
    </article>
  );
}

/* ---------- Meeting Details Modal ---------- */

function MeetingDetails({ meeting, onClose, onRequestEdit }) {
  const { user, role } = useAuth();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [completeTarget, setCompleteTarget] = useState(null);
  const queryClient = useQueryClient();
  const [noteOpen, setNoteOpen] = useState(false);
  const [linkMessage, setLinkMessage] = useState('');
  const [studentFilter, setStudentFilter] = useState('');

  const detailQuery = useQuery({
    queryKey: ['supervision-meeting', meeting.id],
    queryFn: () => api.getSupervisionMeeting(meeting.id),
    enabled: Boolean(meeting.id),
    placeholderData: keepPreviousData,
    retry: 1,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: 'always',
  });

  const detail = detailQuery.data?.meeting || detailQuery.data || meeting;
  const participants = (detail.participants || detail.students || []).filter(
    (participant) =>
      !isAdminUser(participant.student || participant.profile || participant),
  );
  const isInPerson = detail.meeting_mode === 'in_person';
  const meetingCode = getMeetingDisplayCode(detail);

  const noteMutation = useMutation({
    mutationFn: (payload) => api.createSupervisionNote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervision-notes'] });
      setNoteOpen(false);
    },
  });

  const statusMutation = useMutation({
    mutationFn: (payload) =>
      api.updateSupervisionMeeting(meeting.id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['supervision-meetings'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-meeting', meeting.id],
        }),
      ]);
      setCompleteTarget(null);
    },
  });

  const deleteMeeting = useMutation({
    mutationFn: () => api.deleteSupervisionMeeting(meeting.id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
      setDeleteTarget(null);
      onClose();
    },
  });

  const canManage =
    role === 'admin' || (user && detail.faculty_id === user.id);

  const canAddNote =
    canManage || (Boolean(user) && detail.supervisor_id === user.id);
  const searchTerm = studentFilter.trim().toLowerCase();
  const roster = participants.filter(({ student }) =>
    [student?.full_name, student?.registration_number].some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(searchTerm),
    ),
  );
  const acceptedCount = participants.filter(
    ({ response }) => response === 'accepted',
  ).length;
  const declinedCount = participants.filter(
    ({ response }) => response === 'declined',
  ).length;
  const pendingCount = participants.length - acceptedCount - declinedCount;
  const meetingLink = /^https?:\/\//i.test(detail.meeting_link || '')
    ? detail.meeting_link
    : null;

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      setLinkMessage(msg);
    } catch {
      setLinkMessage('Copy failed. Select manually.');
    }
  }

  const infoTiles = [
    {
      icon: Hash,
      tone: 'violet',
      label: 'Meeting ID',
      value: meetingCode,
    },
    {
      icon: CalendarDays,
      tone: 'blue',
      label: 'Date',
      value: formatDate(detail.meeting_date),
    },
    {
      icon: Clock3,
      tone: 'orange',
      label: 'Time',
      value: `${formatTime(detail.start_time)} – ${formatTime(detail.end_time)}`,
    },
    {
      icon: isInPerson ? MapPin : Video,
      tone: 'green',
      label: 'Format',
      value: isInPerson ? 'In person' : 'Online',
    },
  ];

  if (noteOpen) {
    return (
      <NoteForm
        meeting={detail}
        onClose={() => {
          noteMutation.reset();
          setNoteOpen(false);
        }}
        loading={noteMutation.isPending}
        requestError={
          noteMutation.isError ? getErrorMessage(noteMutation.error) : null
        }
        onSubmit={noteMutation.mutate}
      />
    );
  }

  return (
    <Modal
      id="meeting-details-title"
      icon={CalendarDays}
      tone="blue"
      title={detail.title || 'Meeting details'}
      wide
      subtitle="Meeting information, ID and student responses."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={detail.status || 'scheduled'} />
            <button
              type="button"
              onClick={() => copyText(meetingCode, 'Meeting ID copied.')}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <Hash size={12} className="text-indigo-600 dark:text-indigo-400" />
              {meetingCode}
              <Copy size={12} className="text-sky-600 dark:text-sky-400" />
            </button>
          </div>

          <button
            type="button"
            className={smallBtn}
            disabled={detailQuery.isFetching}
            onClick={() => detailQuery.refetch()}
          >
            <RefreshCw
              size={13}
              className={detailQuery.isFetching ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>
              {detailQuery.isFetching ? 'Refreshing…' : 'Refresh'}
            </span>
          </button>
        </div>

        {/* Info pills */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {infoTiles.map(({ icon, tone, label, value }) => (
            <div
              key={label}
              className={cn(
                'flex min-w-0 items-center gap-3 rounded-full border px-3.5 py-2.5',
                pillSurface,
              )}
            >
              <IconTile icon={icon} tone={tone} size="small" />
              <div className="min-w-0">
                <p
                  className={cn(
                    'text-[10px] font-semibold uppercase tracking-wide',
                    muted,
                  )}
                >
                  {label}
                </p>
                <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100 sm:text-sm">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <section className={cn(card, 'overflow-hidden rounded-[26px]')}>
          <h3
            className={cn(
              insetSurface,
              'flex items-center gap-2 border-b px-4 py-2.5 text-sm',
              heading,
            )}
          >
            <UserRound
              size={15}
              aria-hidden="true"
              className="text-zinc-700 dark:text-zinc-300"
            />{' '}
            Meeting faculty
          </h3>
          <dl className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div
              className={cn(
                'rounded-full border px-4 py-2.5',
                pillSurface,
              )}
            >
              <dt className={cn('text-[11px]', muted)}>Organizer</dt>
              <dd className="truncate text-xs font-semibold sm:text-sm">
                {detail.host_name || 'Name unavailable'}
              </dd>
            </div>
            {meetingTeamFields.map((field) => {
              const names = roleNames(detail, field);
              const val = names.length
                ? names.join(', ')
                : field.key === 'supervisor_id' && !detail[field.key]
                  ? detail.host_name || 'Meeting organizer'
                  : detail[field.key]
                    ? 'Name unavailable'
                    : 'Unassigned';

              return (
                <div
                  key={field.key}
                  className={cn(
                    'min-w-0 rounded-full border px-4 py-2.5',
                    pillSurface,
                  )}
                >
                  <dt className={cn('text-[11px]', muted)}>{field.label}</dt>
                  <dd className="truncate text-xs font-semibold sm:text-sm">
                    {val}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <div className="grid min-w-0 gap-3 lg:grid-cols-2">
          <section className={cn(card, 'overflow-hidden rounded-[26px]')}>
            <h3
              className={cn(
                insetSurface,
                'flex items-center gap-2 border-b px-4 py-2.5 text-sm',
                heading,
              )}
            >
              <FileText
                size={15}
                aria-hidden="true"
                className="text-amber-600 dark:text-amber-400"
              />{' '}
              Agenda
            </h3>
            <p
              className={cn(
                'whitespace-pre-wrap break-words p-4 text-sm leading-6',
                muted,
              )}
            >
              {detail.agenda || 'No agenda added.'}
            </p>
          </section>
          <section className={cn(card, 'overflow-hidden rounded-[26px]')}>
            <h3
              className={cn(
                insetSurface,
                'flex items-center gap-2 border-b px-4 py-2.5 text-sm',
                heading,
              )}
            >
              {isInPerson ? (
                <MapPin
                  size={15}
                  aria-hidden="true"
                  className="text-sky-600 dark:text-sky-400"
                />
              ) : (
                <Video
                  size={15}
                  aria-hidden="true"
                  className="text-emerald-600 dark:text-emerald-400"
                />
              )}
              {isInPerson ? 'Location' : 'Meeting link'}
            </h3>
            <div className="space-y-3 p-4">
              <p className={cn('break-all text-sm', muted)}>
                {isInPerson
                  ? detail.location || 'Location unavailable'
                  : meetingLink || 'Students can join using Meeting ID'}
              </p>
              {!isInPerson && meetingLink && (
                <div className="flex flex-wrap gap-2">
                  {detail.status === 'scheduled' && (
                    <a
                      href={meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={primaryBtn}
                    >
                      Join online{' '}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      copyText(meetingLink, 'Meeting link copied.')
                    }
                    className={secondaryBtn}
                  >
                    <Clipboard size={14} aria-hidden="true" /> Copy link
                  </button>
                </div>
              )}
              {linkMessage && (
                <p role="status" className={cn('text-xs', muted)}>
                  {linkMessage}
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Student responses */}
        <section className={cn(card, 'space-y-3.5 rounded-[26px] p-4')}>
          <h3 className={cn('text-sm', heading)}>
            Student responses ({participants.length})
          </h3>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              {
                label: 'Accepted',
                count: acceptedCount,
                colorClass: 'text-emerald-600 dark:text-emerald-400',
                dotClass: 'bg-emerald-500',
              },
              {
                label: 'Awaiting',
                count: pendingCount,
                colorClass: 'text-amber-600 dark:text-amber-400',
                dotClass: 'bg-amber-500',
              },
              {
                label: 'Declined',
                count: declinedCount,
                colorClass: 'text-rose-600 dark:text-rose-400',
                dotClass: 'bg-rose-500',
              },
            ].map(({ label, count, colorClass, dotClass }) => (
              <div
                key={label}
                className={cn(
                  'flex min-w-0 items-center justify-between gap-2 rounded-full border px-3.5 py-2.5 text-xs',
                  pillSurface,
                )}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    className={cn('h-2 w-2 shrink-0 rounded-full', dotClass)}
                  />
                  <span className={cn('truncate font-medium', muted)}>
                    {label}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 text-sm font-bold tabular-nums sm:text-base',
                    colorClass,
                  )}
                >
                  {count}
                </span>
              </div>
            ))}
          </div>
          {participants.length > 0 && (
            <input
              type="search"
              aria-label="Search invited students"
              value={studentFilter}
              onChange={(event) => setStudentFilter(event.target.value)}
              placeholder="Search by name or registration number"
              className={input}
            />
          )}
          {roster.length === 0 ? (
            <p className={cn('text-xs', muted)}>
              {participants.length
                ? 'No matching students.'
                : 'No participant details are available.'}
            </p>
          ) : (
            <div className="grid gap-2.5 md:grid-cols-2">
              {roster.map((participant) => {
                const student =
                  participant.student ||
                  participant.profile ||
                  participant;

                return (
                  <div
                    key={participant.student_id || student.id}
                    className={cn(
                      'flex items-center gap-2.5 rounded-full border px-3.5 py-2',
                      pillSurface,
                    )}
                  >
                    <Avatar
                      name={student.full_name || student.name}
                      src={getAvatarUrl(student) || getAvatarUrl(participant)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                        {student.full_name || student.name || 'Student'}
                      </p>
                      <p className={cn('truncate text-xs', muted)}>
                        {student.registration_number ||
                          student.roll_number ||
                          student.email ||
                          ''}
                      </p>
                    </div>
                    <StatusBadge
                      status={participant.response || 'pending'}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <button type="button" onClick={onClose} className={secondaryBtn}>
            Close
          </button>
          {canManage && detail.status === 'scheduled' && (
            <button
              type="button"
              aria-haspopup="dialog"
              disabled={statusMutation.isPending}
              onClick={(event) => {
                statusMutation.reset();
                setCompleteTarget(event.currentTarget);
              }}
              className={successBtn}
            >
              <CheckCircle2 size={14} aria-hidden="true" /> Complete
            </button>
          )}
          {canManage && (
            <button
              type="button"
              aria-haspopup="dialog"
              disabled={deleteMeeting.isPending}
              onClick={(event) => {
                deleteMeeting.reset();
                setDeleteTarget({
                  anchor: event.currentTarget,
                  title: detail.title,
                });
              }}
              className={dangerBtn}
            >
              <Trash2 size={14} aria-hidden="true" /> Delete
            </button>
          )}
          {canManage && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestEdit(detail);
              }}
              className={secondaryBtn}
            >
              <Pencil size={14} aria-hidden="true" /> Edit
            </button>
          )}
          {canAddNote && (
            <button
              type="button"
              onClick={() => setNoteOpen(true)}
              className={primaryBtn}
            >
              <FileText size={14} aria-hidden="true" /> Add note
            </button>
          )}
        </div>
      </div>

      {completeTarget && canManage && (
        <CompleteConfirmation
          anchor={completeTarget}
          title={detail.title}
          pending={statusMutation.isPending}
          error={
            statusMutation.isError
              ? getErrorMessage(statusMutation.error)
              : ''
          }
          onCancel={() => {
            if (statusMutation.isPending) return;
            statusMutation.reset();
            setCompleteTarget(null);
          }}
          onConfirm={(note) =>
            statusMutation.mutate(buildCompletePayload(note))
          }
        />
      )}

      {deleteTarget && (
        <DeleteConfirmation
          anchor={deleteTarget.anchor}
          title={deleteTarget.title}
          pending={deleteMeeting.isPending}
          error={
            deleteMeeting.isError
              ? getErrorMessage(deleteMeeting.error)
              : null
          }
          onCancel={() => {
            if (!deleteMeeting.isPending) setDeleteTarget(null);
          }}
          onConfirm={() => {
            if (!deleteMeeting.isPending) deleteMeeting.mutate();
          }}
        />
      )}
    </Modal>
  );
}

/* ---------- Meetings Tab ---------- */

function MeetingsTab({ createOpen, setCreateOpen }) {
  const queryClient = useQueryClient();
  const { user, role } = useAuth();
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [completingMeeting, setCompletingMeeting] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [mutationError, setMutationError] = useState('');

  const meetingsQuery = useQuery({
    queryKey: ['supervision-meetings'],
    queryFn: () => api.listSupervisionMeetings(),
    placeholderData: keepPreviousData,
    staleTime: 15000,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: 'always',
    retry: 1,
  });

  const meetings = toArray(meetingsQuery.data, 'meetings');
  const showGhost = meetingsQuery.isPending && !meetingsQuery.data;

  const stats = useMemo(() => {
    const counts = {
      all: meetings.length,
      scheduled: 0,
      completed: 0,
      cancelled: 0,
    };

    for (const meeting of meetings) {
      const status = String(meeting.status || 'scheduled').toLowerCase();
      if (Object.hasOwn(counts, status)) counts[status] += 1;
    }

    return counts;
  }, [meetings]);

  const createMutation = useMutation({
    mutationFn: (payload) => api.createSupervisionMeeting(payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-faculty-options'],
      });
      queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setCreateOpen(false);
      setFilter('all');
      setSearch('');
      setMutationError(
        result?.notification_warning
          ? 'Meeting saved, but invitation notifications could not be sent.'
          : '',
      );
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      api.updateSupervisionMeeting(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['supervision-faculty-options'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-meetings'],
        }),
      ]);
      setEditingMeeting(null);
      setCompletingMeeting(null);
      setMutationError('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteSupervisionMeeting(id),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: ['supervision-meetings'] });
      queryClient.setQueryData(['supervision-meetings'], (previous) => {
        const list = toArray(previous, 'meetings');
        if (!list.length) return previous;
        const nextList = list.filter((m) => m.id !== id);
        return Array.isArray(previous)
          ? nextList
          : { ...previous, meetings: nextList };
      });
      setDeleteTarget(null);
      setDeleteError('');
      setMutationError('');
      await queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
    },
    onError: (error) => setDeleteError(getErrorMessage(error)),
  });

  const filteredMeetings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return meetings
      .filter((meeting) => {
        const matchesStatus =
          filter === 'all' ||
          String(meeting.status || 'scheduled').toLowerCase() === filter;

        const matchesSearch =
          !query ||
          [
            meeting.title,
            meeting.agenda,
            meeting.location,
            meeting.host_name,
            meeting.supervisor_name,
            meeting.target_branch,
            getMeetingDisplayCode(meeting),
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query));

        return matchesStatus && matchesSearch;
      })
      .sort(
        (a, b) =>
          (Date.parse(b.created_at) || 0) -
            (Date.parse(a.created_at) || 0) ||
          String(b.id).localeCompare(String(a.id)),
      );
  }, [meetings, filter, search]);

  const hasFilters = Boolean(search.trim()) || filter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
  };

  function closeDelete() {
    if (deleteMutation.isPending) return;
    setDeleteTarget(null);
    setDeleteError('');
  }

  function closeComplete() {
    if (editMutation.isPending) return;
    editMutation.reset();
    setCompletingMeeting(null);
  }

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <InlineAlert
        message={mutationError}
        onDismiss={() => setMutationError('')}
      />

      {/* Desktop-Only Stats Cards */}
      <div className="hidden gap-3 sm:grid-cols-2 lg:grid lg:grid-cols-4">
        {[
          {
            id: 'all',
            label: 'All meetings',
            value: stats.all,
            icon: CalendarDays,
            tone: 'neutral',
          },
          {
            id: 'scheduled',
            label: 'Scheduled',
            value: stats.scheduled,
            icon: CircleCheck,
            tone: 'blue',
          },
          {
            id: 'completed',
            label: 'Completed',
            value: stats.completed,
            icon: CheckCircle2,
            tone: 'green',
          },
          {
            id: 'cancelled',
            label: 'Cancelled',
            value: stats.cancelled,
            icon: XCircle,
            tone: 'red',
          },
        ].map((stat) => {
          const active = filter === stat.id;
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setFilter(stat.id)}
              className={cn(
                card,
                'flex items-center justify-between p-4 text-left transition-colors',
                active
                  ? 'border-zinc-900 ring-1 ring-zinc-900/10 dark:border-zinc-300 dark:ring-white/10'
                  : '',
              )}
            >
              <div>
                <p className={cn('text-xs font-medium', muted)}>{stat.label}</p>
                <p className={cn('mt-1 text-2xl tabular-nums', heading)}>
                  {stat.value}
                </p>
              </div>
              <IconTile icon={stat.icon} tone={stat.tone} />
            </button>
          );
        })}
      </div>

      {/* Responsive Search & Filter Bar */}
      <section className={cn(card, 'p-3 sm:p-4')}>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1 sm:max-w-lg">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 sm:h-4 sm:w-4"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, Meeting ID, branch..."
              aria-label="Search meetings"
              className={searchInput}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs',
                    active
                      ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100/80 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700',
                  )}
                >
                  {item.label}
                </button>
              );
            })}

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label="Clear filters"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Meetings Grid */}
      {showGhost ? (
        <MeetingsGhostGrid />
      ) : meetingsQuery.isError && meetings.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={AlertCircle}
            tone="red"
            title="Could not load meetings"
            description={getErrorMessage(meetingsQuery.error)}
            action={
              <button
                type="button"
                onClick={() => meetingsQuery.refetch()}
                className={primaryBtn}
              >
                <RefreshCw size={14} />
                Try again
              </button>
            }
          />
        </div>
      ) : filteredMeetings.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={hasFilters ? Search : CalendarDays}
            tone={hasFilters ? 'neutral' : 'blue'}
            title={
              hasFilters
                ? 'No matching meetings'
                : 'No meetings scheduled'
            }
            description={
              hasFilters
                ? 'Try another search term or clear your filters to see all meetings.'
                : 'Schedule a supervision meeting and notify branch students.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={secondaryBtn}
                >
                  <X size={14} />
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className={primaryBtn}
                >
                  <Plus size={14} />
                  Schedule first meeting
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid gap-3.5 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredMeetings.map((meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              onOpen={(item) => setSelectedMeeting(item)}
              onComplete={(item, anchor) => {
                editMutation.reset();
                setCompletingMeeting({ ...item, anchor });
              }}
              onEdit={(item) => {
                editMutation.reset();
                setEditingMeeting(item);
              }}
              onDelete={(item, anchor) => {
                if (deleteMutation.isPending) return;
                setDeleteError('');
                setDeleteTarget({ ...item, anchor });
              }}
              isDeleting={
                deleteMutation.isPending && deleteTarget?.id === meeting.id
              }
              canManage={
                role === 'admin' ||
                (Boolean(user) && meeting.faculty_id === user.id)
              }
            />
          ))}
        </div>
      )}

      {/* Full Schedule Modal */}
      {createOpen && (
        <MeetingForm
          onClose={() => {
            createMutation.reset();
            setCreateOpen(false);
          }}
          loading={createMutation.isPending}
          requestError={
            createMutation.isError
              ? getErrorMessage(createMutation.error)
              : null
          }
          onSubmit={createMutation.mutate}
        />
      )}

      {/* Full Edit Modal */}
      {editingMeeting && (
        <MeetingForm
          meeting={editingMeeting}
          onClose={() => {
            editMutation.reset();
            setEditingMeeting(null);
          }}
          loading={editMutation.isPending}
          requestError={
            editMutation.isError ? getErrorMessage(editMutation.error) : null
          }
          onSubmit={(payload) =>
            editMutation.mutate({
              id: editingMeeting.id,
              payload,
            })
          }
        />
      )}

      {/* Complete popover (same style as Delete, with optional note) */}
      {completingMeeting && (
        <CompleteConfirmation
          anchor={completingMeeting.anchor}
          title={completingMeeting.title}
          pending={editMutation.isPending}
          error={
            editMutation.isError ? getErrorMessage(editMutation.error) : ''
          }
          onCancel={closeComplete}
          onConfirm={(note) => {
            if (editMutation.isPending) return;
            editMutation.mutate({
              id: completingMeeting.id,
              payload: buildCompletePayload(note),
            });
          }}
        />
      )}

      {/* Anchored Delete Confirmation Popover */}
      {deleteTarget && (
        <DeleteConfirmation
          anchor={deleteTarget.anchor}
          title={deleteTarget.title}
          pending={deleteMutation.isPending}
          error={deleteError}
          onCancel={closeDelete}
          onConfirm={() => {
            if (!deleteMutation.isPending)
              deleteMutation.mutate(deleteTarget.id);
          }}
        />
      )}

      {selectedMeeting && (
        <MeetingDetails
          key={selectedMeeting.id}
          meeting={selectedMeeting}
          onClose={() => setSelectedMeeting(null)}
          onRequestEdit={(item) => {
            editMutation.reset();
            setEditingMeeting(item);
          }}
        />
      )}
    </div>
  );
}

/* ---------- Messages Tab ---------- */

function MessagesTab() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [search, setSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [sendError, setSendError] = useState('');

  const conversationsQuery = useQuery({
    queryKey: ['supervision-conversations'],
    queryFn: () => api.listSupervisionConversations(),
    placeholderData: keepPreviousData,
    staleTime: 10000,
    refetchInterval: 20000,
    retry: 1,
  });

  const conversations = toArray(
    conversationsQuery.data,
    'conversations',
  ).filter(
    (conversation) =>
      !isAdminUser(conversation.user || conversation.student || conversation),
  );
  const showConversationsGhost =
    conversationsQuery.isPending && !conversationsQuery.data;

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return conversations.filter((conversation) => {
      const student =
        conversation.user || conversation.student || conversation;
      const name = student.full_name || student.name || '';
      const email = student.email || '';

      return (
        !query ||
        name.toLowerCase().includes(query) ||
        email.toLowerCase().includes(query)
      );
    });
  }, [conversations, search]);

  const studentsQuery = useQuery({
    queryKey: ['message-student-search', studentSearch],
    queryFn: () => api.searchStudents(studentSearch),
    enabled: studentSearch.trim().length >= 2,
    staleTime: 10000,
    retry: 1,
  });

  const students = toArray(studentsQuery.data, 'students').filter(
    (student) => !isAdminUser(student),
  );

  const messagesQuery = useQuery({
    queryKey: ['supervision-messages', selectedStudent?.id],
    queryFn: () => api.listSupervisionMessages(selectedStudent.id),
    enabled: Boolean(selectedStudent?.id),
    placeholderData: keepPreviousData,
    refetchInterval: 10000,
    retry: 1,
  });

  const messages = toArray(messagesQuery.data, 'messages');
  const showMessagesGhost = messagesQuery.isPending && !messagesQuery.data;

  const sendMutation = useMutation({
    mutationFn: (payload) => api.sendSupervisionMessage(payload),
    onSuccess: (_, { recipient_id }) => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-messages', recipient_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['supervision-conversations'],
      });
      setSendError('');
    },
    onError: (error) => setSendError(getErrorMessage(error)),
  });

  const selectedId = selectedStudent?.id;
  const hasUnread = messages.some(
    (message) => message.sender_id === selectedId && !message.read_at,
  );
  useEffect(() => {
    if (!selectedId || !hasUnread) return;
    let active = true;
    api
      .markSupervisionMessagesRead(selectedId)
      .then(() => {
        if (active) {
          queryClient.invalidateQueries({
            queryKey: ['supervision-conversations'],
          });
          queryClient.invalidateQueries({
            queryKey: ['supervision-messages', selectedId],
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedId, hasUnread, queryClient]);

  function chooseStudent(student) {
    const id = student.id || student.student_id;
    if (!id) return;

    setSelectedStudent({
      ...student,
      id,
      full_name: student.full_name || student.name || 'Student',
    });
    setStudentSearch('');
    setSendError('');
  }

  return (
    <div className={cn(card, 'min-h-[480px] overflow-hidden')}>
      <div className="grid min-h-[480px] grid-cols-1 md:grid-cols-[300px_minmax(0,1fr)]">
        <aside
          className={cn(
            'border-b border-zinc-200/80 dark:border-zinc-800 md:border-b-0 md:border-r',
            selectedStudent && 'hidden md:block',
          )}
        >
          <div className={cn(insetSurface, 'border-b p-3.5')}>
            <div className="flex items-center gap-2.5">
              <IconTile icon={MessageSquare} tone="violet" size="small" />
              <div>
                <h2 className={cn('text-sm', heading)}>Student messages</h2>
                <p className={cn('text-xs', muted)}>
                  Private student conversations
                </p>
              </div>
            </div>

            <div className="relative mt-3">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                className={searchInput}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations"
                aria-label="Search conversations"
              />
            </div>
          </div>

          <div className="p-2.5">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                className={searchInput}
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Find a student to message"
                aria-label="Find a student to message"
              />
            </div>

            {studentSearch.trim().length >= 2 && (
              <StudentResults
                query={studentsQuery}
                students={students}
                onPick={chooseStudent}
              />
            )}
          </div>

          <div className="max-h-[340px] space-y-1 overflow-y-auto px-2.5 pb-3">
            {showConversationsGhost ? (
              <ConversationsGhostList />
            ) : conversationsQuery.isError && conversations.length === 0 ? (
              <p className="p-3 text-xs text-rose-500">
                {getErrorMessage(conversationsQuery.error)}
              </p>
            ) : filteredConversations.length === 0 ? (
              <p className={cn('p-3 text-xs leading-5', muted)}>
                No conversations yet. Search for a student above to start one.
              </p>
            ) : (
              filteredConversations.map((conversation) => {
                const student =
                  conversation.user ||
                  conversation.student ||
                  conversation;
                const id = student.id || conversation.student_id;

                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => chooseStudent({ ...student, id })}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-full p-2.5 text-left transition',
                      selectedStudent?.id === id
                        ? 'bg-zinc-200/80 dark:bg-zinc-800'
                        : 'hover:bg-zinc-100/80 dark:hover:bg-zinc-800/70',
                    )}
                  >
                    <Avatar
                      name={student.full_name || student.name}
                      src={getAvatarUrl(student)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                        {student.full_name || student.name || 'Student'}
                      </p>
                      <p className={cn('mt-0.5 truncate text-xs', muted)}>
                        {conversation.last_message?.message ||
                          'Open conversation'}
                      </p>
                    </div>
                    {conversation.unread_count > 0 && (
                      <span
                        aria-label={`${conversation.unread_count} unread messages`}
                        className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white"
                      >
                        {conversation.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section
          className={cn(
            'flex min-h-[480px] min-w-0 flex-col',
            !selectedStudent && 'hidden md:flex',
          )}
        >
          {selectedStudent ? (
            <>
              <div
                className={cn(
                  'flex items-center gap-3 border-b p-3.5',
                  insetSurface,
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600 md:hidden"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft size={15} />
                </button>
                <Avatar
                  name={selectedStudent.full_name}
                  src={getAvatarUrl(selectedStudent)}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate text-sm', heading)}>
                    {selectedStudent.full_name}
                  </p>
                  <p className={cn('truncate text-xs', muted)}>
                    {selectedStudent.registration_number ||
                      selectedStudent.roll_number ||
                      selectedStudent.email ||
                      'Student'}
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-zinc-50/60 p-4 dark:bg-zinc-950/40">
                {showMessagesGhost ? (
                  <MessagesGhostThread />
                ) : messagesQuery.isError && messages.length === 0 ? (
                  <InlineAlert
                    message={getErrorMessage(messagesQuery.error)}
                  />
                ) : messages.length === 0 ? (
                  <EmptyState
                    icon={MessageSquare}
                    tone="violet"
                    title="Start the conversation"
                    description="Send a message to discuss project progress, feedback or supervision."
                  />
                ) : (
                  messages.map((message) => {
                    const isMine = message.sender_id === user?.id;

                    return (
                      <div
                        key={message.id}
                        className={cn(
                          'flex',
                          isMine ? 'justify-end' : 'justify-start',
                        )}
                      >
                        <div
                          className={cn(
                            'max-w-[85%] rounded-3xl px-4 py-2.5 sm:max-w-[75%]',
                            isMine
                              ? 'rounded-br-sm bg-[#3D5875] text-white dark:bg-[#4B6582]'
                              : 'rounded-bl-sm border border-zinc-200/90 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100',
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-5">
                            {message.message}
                          </p>
                          <p
                            className={cn(
                              'mt-1 text-[10px]',
                              isMine ? 'text-white/70' : 'text-zinc-400',
                            )}
                          >
                            {message.created_at
                              ? new Date(
                                  message.created_at,
                                ).toLocaleString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })
                              : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {sendError && (
                <p className="border-t border-rose-200 px-4 py-2 text-xs text-rose-600 dark:border-rose-400/20 dark:text-rose-300">
                  {sendError}
                </p>
              )}

              <MessageComposer
                key={selectedStudent.id}
                loading={sendMutation.isPending}
                onSend={(message, clear) => {
                  setSendError('');
                  sendMutation.mutate(
                    { recipient_id: selectedStudent.id, message },
                    { onSuccess: clear },
                  );
                }}
              />
            </>
          ) : (
            <EmptyState
              icon={MessageSquare}
              tone="violet"
              title="Your messages"
              description="Select a student conversation or search for a student to start messaging."
            />
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------- Notes Tab ---------- */

function NotesTab() {
  const { user, role } = useAuth();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [editingNote, setEditingNote] = useState(null);

  const notesQuery = useQuery({
    queryKey: ['supervision-notes'],
    queryFn: () => api.listSupervisionNotes(),
    placeholderData: keepPreviousData,
    staleTime: 15000,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: 'always',
    retry: 1,
  });

  const notes = toArray(notesQuery.data, 'notes');
  const showGhost = notesQuery.isPending && !notesQuery.data;

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notes.filter((note) => {
      const student = note.student || note.profile || {};
      const studentName = student.full_name || note.student_name || '';

      return (
        !query ||
        studentName.toLowerCase().includes(query) ||
        String(note.summary || '')
          .toLowerCase()
          .includes(query) ||
        String(note.next_steps || note.nextSteps || '')
          .toLowerCase()
          .includes(query)
      );
    });
  }, [notes, search]);

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingNote
        ? api.updateSupervisionNote(editingNote.id, payload)
        : api.createSupervisionNote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervision-notes'] });
      setCreateOpen(false);
      setEditingNote(null);
    },
  });

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <section className={cn(card, 'p-3.5 sm:p-4')}>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1 sm:max-w-lg">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              className={searchInput}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student or note content..."
              aria-label="Search supervision notes"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              saveMutation.reset();
              setCreateOpen(true);
            }}
            className={primaryBtn}
          >
            <Plus size={14} />
            Add note
          </button>
        </div>
      </section>

      {showGhost ? (
        <NotesGhostGrid />
      ) : notesQuery.isError && notes.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={AlertCircle}
            tone="red"
            title="Could not load supervision notes"
            description={getErrorMessage(notesQuery.error)}
            action={
              <button
                type="button"
                onClick={() => notesQuery.refetch()}
                className={primaryBtn}
              >
                <RefreshCw size={14} />
                Try again
              </button>
            }
          />
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={search ? Search : ClipboardList}
            tone="orange"
            title={
              search ? 'No matching notes' : 'No supervision notes yet'
            }
            description={
              search
                ? 'Try another search term to see more notes.'
                : 'Record a supervision session and keep the agreed next steps in one place.'
            }
            action={
              search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className={secondaryBtn}
                >
                  <X size={14} />
                  Clear search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    saveMutation.reset();
                    setCreateOpen(true);
                  }}
                  className={primaryBtn}
                >
                  <Plus size={14} />
                  Add first note
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid gap-3.5 sm:gap-4 md:grid-cols-2">
          {filteredNotes.map((note) => {
            const student = note.student || note.profile || {};
            const name =
              student.full_name || note.student_name || 'Student';
            const nextSteps = note.next_steps || note.nextSteps;

            return (
              <article
                key={note.id}
                className={cn(
                  card,
                  'flex min-w-0 flex-col overflow-hidden',
                )}
              >
                <div
                  className={cn(
                    'flex items-center justify-between gap-2 border-b px-4 py-3 sm:px-5',
                    insetSurface,
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar
                      name={name}
                      src={getAvatarUrl(student)}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h3 className={cn('truncate text-sm', heading)}>
                        {name}
                      </h3>
                      <p className={cn('text-[11px]', muted)}>
                        {formatDate(note.created_at)}
                      </p>
                    </div>
                  </div>
                  {note.follow_up_date && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25">
                      <CalendarClock size={11} />
                      {formatDate(note.follow_up_date)}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col space-y-2.5 p-4 sm:p-5">
                  <div
                    className={cn(
                      'flex min-w-0 items-start gap-2.5 rounded-3xl border p-3.5 text-sm',
                      subtleSurface,
                    )}
                  >
                    <FileText
                      size={14}
                      className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
                    />
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'text-[10px] font-semibold uppercase tracking-wide',
                          muted,
                        )}
                      >
                        Discussion summary
                      </p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-800 dark:text-zinc-200 sm:text-sm">
                        {note.summary}
                      </p>
                    </div>
                  </div>

                  {nextSteps && (
                    <div
                      className={cn(
                        'flex min-w-0 items-start gap-2.5 rounded-3xl border p-3.5 text-sm',
                        subtleSurface,
                      )}
                    >
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'text-[10px] font-semibold uppercase tracking-wide',
                            muted,
                          )}
                        >
                          Next steps
                        </p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-800 dark:text-zinc-200 sm:text-sm">
                          {nextSteps}
                        </p>
                      </div>
                    </div>
                  )}

                  {(role === 'admin' ||
                    (user && note.faculty_id === user.id)) && (
                    <div className="mt-auto pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          saveMutation.reset();
                          setEditingNote(note);
                        }}
                        className={smallBtn}
                      >
                        <Pencil size={12} aria-hidden="true" /> Edit note
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {(createOpen || editingNote) && (
        <NoteForm
          note={editingNote}
          onClose={() => {
            saveMutation.reset();
            setCreateOpen(false);
            setEditingNote(null);
          }}
          loading={saveMutation.isPending}
          requestError={
            saveMutation.isError
              ? getErrorMessage(saveMutation.error)
              : null
          }
          onSubmit={saveMutation.mutate}
        />
      )}
    </div>
  );
}

/* ---------- Main Page ---------- */

export default function MeetingsPage() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [createMeetingOpen, setCreateMeetingOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const panelRef = useRef(null);

  const active =
    TABS.find((tab) => tab.id === params.get('tab')) || TABS[0];
  const activeTab = active.id;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab]);

  const setActiveTab = (id, scrollToPanel = false) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set('tab', id);
        return next;
      },
      { replace: true },
    );

    if (scrollToPanel && panelRef.current) {
      requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    }
  };

  async function handleTopRefresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['supervision-meetings'] }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-conversations'],
        }),
        queryClient.invalidateQueries({ queryKey: ['supervision-notes'] }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-invite-roster'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-all-db-branches'],
        }),
      ]);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  }

  function handleScheduleClick() {
    if (activeTab !== 'meetings') {
      setActiveTab('meetings');
    }
    setCreateMeetingOpen(true);
  }

  const handleTabKeys = (event, index) => {
    const last = TABS.length - 1;
    const nextIndex = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index + last) % TABS.length,
      Home: 0,
      End: last,
    }[event.key];
    if (!Number.isInteger(nextIndex)) return;
    event.preventDefault();
    const next = TABS[nextIndex].id;
    setActiveTab(next, true);
    document.getElementById(`faculty-meetings-tab-${next}`)?.focus();
  };

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip
          title="Meetings & supervision"
          icon={CalendarDays}
        />
      </div>

      {/* Top Hero Card */}
      <header className={cn(card, 'overflow-hidden')}>
        <div className="p-4 sm:p-5">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <IconTile icon={CalendarDays} tone="blue" size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1
                    className={cn(
                      'truncate text-xl leading-snug sm:text-2xl',
                      heading,
                    )}
                  >
                    Meetings &amp; supervision
                  </h1>
                  <span className="hidden items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:inline-flex">
                    {active.label}
                  </span>
                </div>
                <p className={cn('mt-0.5 hidden text-sm leading-5 sm:block', muted)}>
                  Manage meetings, student messages and follow-ups.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:shrink-0">
              <button
                type="button"
                onClick={handleTopRefresh}
                disabled={isRefreshing}
                className={cn(secondaryBtn, heroBtn)}
              >
                <RefreshCw
                  size={15}
                  className={isRefreshing ? 'animate-spin' : ''}
                />
                <span>{isRefreshing ? 'Refreshing…' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={handleScheduleClick}
                className={cn(primaryBtn, heroBtn)}
              >
                <Plus size={15} />
                <span className="sm:hidden">Schedule</span>
                <span className="hidden sm:inline">Schedule meeting</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Section Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Meetings sections"
        className={cn(
          card,
          'grid grid-cols-3 gap-1 p-1 sm:gap-1.5 sm:p-1.5',
        )}
      >
        {TABS.map(({ id, label, mobileLabel, icon: Icon, accent }, index) => {
          const isSelected = activeTab === id;
          return (
            <button
              type="button"
              role="tab"
              id={`faculty-meetings-tab-${id}`}
              aria-controls="faculty-meetings-panel"
              tabIndex={isSelected ? 0 : -1}
              onKeyDown={(event) => handleTabKeys(event, index)}
              aria-selected={isSelected}
              key={id}
              onClick={() => setActiveTab(id, true)}
              className={cn(
                'inline-flex min-h-9 min-w-0 items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-semibold leading-none transition sm:min-h-10 sm:gap-2 sm:px-4 sm:text-sm',
                isSelected
                  ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                  : 'text-zinc-600 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/70',
              )}
            >
              <Icon
                size={13}
                className={cn(
                  'shrink-0 sm:h-4 sm:w-4',
                  isSelected ? 'text-zinc-900 dark:text-white' : accent,
                )}
              />
              <span className="truncate sm:hidden">{mobileLabel}</span>
              <span className="hidden truncate sm:inline">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Section Panel */}
      <div
        ref={panelRef}
        key={activeTab}
        id="faculty-meetings-panel"
        role="tabpanel"
        aria-labelledby={`faculty-meetings-tab-${active?.id}`}
        className="scroll-mt-20"
      >
        {activeTab === 'meetings' && (
          <MeetingsTab
            createOpen={createMeetingOpen}
            setCreateOpen={setCreateMeetingOpen}
          />
        )}
        {activeTab === 'messages' && <MessagesTab />}
        {activeTab === 'notes' && <NotesTab />}
      </div>
    </div>
  );
}