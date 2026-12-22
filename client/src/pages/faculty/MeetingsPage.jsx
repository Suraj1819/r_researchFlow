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
  Filter,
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
  .faculty-icon-field input, .faculty-icon-field textarea, .faculty-icon-field select {padding-inline-start: 3rem !important; margin-top:0 !important; min-width:0; box-sizing:border-box;}
  .faculty-icon-field > div.relative {margin-top:0 !important;}
  .faculty-icon-field input:focus, .faculty-icon-field textarea:focus, .faculty-icon-field select:focus {box-shadow:none !important; outline: none;}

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
    padding-inline: clamp(0.5rem, 1.4%, 1.25rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-hero-layout {display:flex;flex-direction:column;gap:14px;}
  .faculty-hero-actions {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:8px;width:100%;}
  @container faculty-page (min-width: 760px) {.faculty-hero-layout {flex-direction:row;align-items:center;justify-content:space-between;} .faculty-hero-actions {width:auto;flex-shrink:0;grid-template-columns:130px 180px;}}
  .faculty-overview {display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
  @container faculty-page (min-width: 700px) {.faculty-overview {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}}
  .faculty-meeting-footer {display:flex;flex-wrap:wrap;gap:7px;align-items:center;justify-content:space-between;}
  .faculty-meeting-actions {display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;margin-left:auto;max-width:100%;}
  .faculty-meeting-footer button, .faculty-meeting-footer > span, .faculty-meeting-actions > .meeting-complete > span {display:inline-flex !important;flex-direction:row !important;align-items:center !important;justify-content:center !important;gap:5px;min-height:34px;height:34px;width:auto;white-space:nowrap;padding-block:0 !important;}
  .faculty-meeting-footer svg {flex-shrink:0;position:static !important;margin:0 !important;}
  .faculty-meeting-footer button > span, .faculty-meeting-footer .meeting-complete > span > span {position:static !important;flex:0 1 auto;margin:0 !important;line-height:1.2;}
  .faculty-meeting-footer .meeting-complete {display:inline-flex;align-items:center;}
  .faculty-meeting-footer > button:first-child {align-self:center;}
  .faculty-search-toolbar {display:flex; flex-wrap:wrap; align-items:center; gap:8px;}
  .faculty-search-field {flex:1 1 150px;min-width:0;}
  .faculty-search-controls {display:flex;align-items:center;justify-content:flex-end;gap:8px; margin-left:auto;}
  @container faculty-page (max-width: 480px) {.faculty-search-field {flex-basis:100%;} .faculty-search-controls {width:100%;} }

  .faculty-meeting-footer button {padding-inline:9px;}

  .faculty-meeting-tabs {display:flex;overflow-x:auto;scrollbar-width:thin;gap:6px;}
  .faculty-meeting-tabs > button {flex:1 0 auto;min-width:110px;}
  .faculty-meeting-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; }
  @container faculty-page (min-width: 620px) { .faculty-meeting-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @container faculty-page (min-width: 900px) { .faculty-meeting-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  .faculty-wizard-page *, .faculty-meeting-scroll { scrollbar-width:thin; scrollbar-color:#a1a1aa transparent; }
  .faculty-meeting-scroll { overscroll-behavior:contain; }
  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[34px]';

// Opaque surfaces (no transparency) so sticky headers never show content underneath.
const insetSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/50';

// One shared surface for every pill / info tile.
const pillSurface =
  'border-zinc-200/90 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/60';

const control =
  'min-h-11 w-full rounded-full border border-zinc-200/90 bg-zinc-50 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:ring-0 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-0 dark:[color-scheme:dark]';

const input = cn(control, 'mt-1.5 px-4 py-2.5');
const textareaInput =
  'mt-1.5 min-h-24 w-full rounded-3xl border border-zinc-200/90 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:ring-0 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-0 dark:[color-scheme:dark]';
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
  'border-[#3D5875] bg-[#3D5875] text-white  dark:border-[#6885A5] dark:bg-[#4B6582] ',
);
const secondaryBtn = cn(
  buttonBase,
  'border-zinc-200/90 bg-white text-zinc-700   dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 ',
);
const smallBtn = cn(secondaryBtn, 'min-h-8 px-3 text-xs');
const dangerBtn = cn(
  buttonBase,
  'border-rose-200/90 bg-rose-50/80 text-rose-700  dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 ',
);
const successBtn = cn(
  buttonBase,
  'border-emerald-600 bg-emerald-600 text-white  dark:border-emerald-500 dark:bg-emerald-600 ',
);

// Refresh + Schedule share one size.
const heroBtn = 'min-h-11 w-full min-w-0 px-2 text-xs sm:text-sm whitespace-nowrap';

const meetingRefreshInterval = 60_000;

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
      className="faculty-meeting-grid"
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
          loading="lazy" decoding="async" referrerPolicy="no-referrer"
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
          className="rounded-full p-1 transition  "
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
    <div className="flex min-h-44 flex-col items-center justify-center rounded-[28px] border border-dashed border-zinc-200 px-4 py-8 text-center dark:border-zinc-700">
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
  'fixed z-[100] max-h-[calc(100dvh_-_1rem)] overflow-y-auto faculty-meeting-scroll rounded-[20px] border border-zinc-200 bg-white p-3.5 text-zinc-950 shadow-xl dark:border-zinc-700 dark:bg-zinc-800 dark:text-white';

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
          'w-full overscroll-contain overflow-y-auto faculty-meeting-scroll border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900',
          compactTop
            ? 'max-h-[82dvh] max-w-md rounded-[28px]'
            : cn(
                'max-h-[92dvh] rounded-t-[30px] sm:rounded-[28px]',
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition  dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 "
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

function IconFieldControl({ icon: Icon, tone, value, children, multiline = false }) {
  const filled = String(value ?? '').trim().length > 0;
  return (
    <div className={cn('faculty-icon-field relative mt-1.5 min-w-0 w-full', multiline && 'faculty-icon-field-multiline')}>
      <span aria-hidden="true" className={cn('pointer-events-none absolute left-3 z-[1] flex h-7 w-7 items-center justify-center rounded-full', multiline ? 'top-2.5' : 'top-1/2 -translate-y-1/2', filled ? tone : 'text-zinc-400 dark:text-zinc-500')}>
        <Icon size={16} className="shrink-0" />
      </span>
      {children}
    </div>
  );
}

function Field({ label, htmlFor, children, className }) {
  const [FieldIcon, tone] = /search/i.test(label) ? [Search, 'text-sky-600 dark:text-sky-400'] : /date/i.test(label) ? [CalendarDays, 'text-sky-600 dark:text-sky-400'] : /time/i.test(label) ? [Clock3, 'text-amber-600 dark:text-amber-400'] : /branch|semester|student/i.test(label) ? [Users, 'text-emerald-600 dark:text-emerald-400'] : /link/i.test(label) ? [Link2, 'text-sky-600 dark:text-sky-400'] : /location/i.test(label) ? [MapPin, 'text-rose-600 dark:text-rose-400'] : /format/i.test(label) ? [Video, 'text-emerald-600 dark:text-emerald-400'] : /agenda|summary|steps/i.test(label) ? [ClipboardList, 'text-amber-600 dark:text-amber-400'] : /status/i.test(label) ? [CircleCheck, 'text-emerald-600 dark:text-emerald-400'] : /id/i.test(label) ? [Hash, 'text-violet-600 dark:text-violet-400'] : [FileText, 'text-violet-600 dark:text-violet-400'];
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={htmlFor} className={labelClass}>{label}</label>
      <IconFieldControl icon={FieldIcon} tone={tone} value={children?.props?.value} multiline={children?.type === 'textarea'}>
        {children}
      </IconFieldControl>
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
    <div className="mt-2 max-h-44 overflow-y-auto faculty-meeting-scroll rounded-3xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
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
              className="flex w-full items-center gap-3 border-b border-zinc-100 px-3.5 py-2.5 text-left last:border-0  disabled:opacity-40 dark:border-zinc-800 "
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
                className="rounded-full p-1 text-zinc-500 transition   dark:text-zinc-400  "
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
                className={cn(card, 'min-w-0 space-y-2 rounded-[28px] p-3.5')}
              >
                <legend className={labelClass}>{label}</legend>
                {teamNames[inputKey].map((name, index) => (
                  <div
                    key={index}
                    className="flex min-w-0 items-center gap-2"
                  >
                    <IconFieldControl icon={UserRound} tone="text-violet-600 dark:text-violet-400" value={name}>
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
                    </IconFieldControl>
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
              <ul className="mt-2 max-h-40 divide-y divide-zinc-100 overflow-y-auto faculty-meeting-scroll dark:divide-zinc-800">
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
                      className="shrink-0 rounded-full p-1.5  "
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
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3D5875] text-white transition  disabled:opacity-40 dark:bg-[#4B6582] "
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
              className="rounded-full p-1.5 text-zinc-500  dark:text-zinc-400 "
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

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={cn('project-glyph shrink-0', className)}
        {...props}
      >
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const ProjectPlus = solidIcon('M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z');
const ProjectHash = solidIcon('M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z');
const ProjectFolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const ProjectLoader2 = solidIcon('M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z');
const ProjectArrowUpRight = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const ProjectCopy = solidIcon('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const ProjectCheck = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const ProjectClock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const ProjectCheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ProjectAlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const ProjectAlertTriangle = solidIcon('M10.27 3.75a2 2 0 0 1 3.46 0l8 14a2 2 0 0 1-1.73 3H4a2 2 0 0 1-1.73-3l8-14ZM12 8.25a1.1 1.1 0 0 0-1.1 1.1v3.9a1.1 1.1 0 0 0 2.2 0v-3.9a1.1 1.1 0 0 0-1.1-1.1Zm0 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z');
const ProjectFileEdit = solidIcon('M4 2h10l5 5v3h-3V8h-4V4H6v16h3v2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm13 9 4 4-6 6-5 1 1-5Zm2-2 1-1 4 4-1 1Z');
const ProjectSend = solidIcon('M2 3 23 12 2 21l2-7 11-2L4 10z');
const ProjectUsers = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const ProjectLayers = solidIcon('M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z');
const ProjectSearch = solidIcon('M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z');
const ProjectFilter = solidIcon('M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z');
const ProjectCalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const ProjectGraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z');
const ProjectFolderOpen = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const ProjectX = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');
const ProjectChevronRight = solidIcon('M8 3l9 9-9 9-2-2 7-7-7-7Z');
const ProjectChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const ProjectBriefcaseBusiness = solidIcon('M9 2h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V4a2 2 0 0 1 2-2Zm0 2v2h6V4ZM4 12v2h7v2h2v-2h7v-2Z');
const ProjectEdit3 = solidIcon('M16.8 2 22 7.2l-2.7 2.7-5.2-5.2zM12.8 6l5.2 5.2-9.8 9.9L2 22l.9-6.2z');
const ProjectTrash2 = solidIcon('M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z');
const ProjectRefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const ProjectLayoutGrid = solidIcon('M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');
const ProjectList = solidIcon('M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const ProjectLock = solidIcon('M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z');
const ProjectFlag = solidIcon('M3 2h2v2h16l-3 5 3 5H5v8H3Z');


function MeetingInfoRow({ icon: Icon, label, value, tone = "text-sky-600 dark:text-sky-400", action }) {
  const present = value != null && String(value).trim() && !/^(not specified|not added|unassigned|name unavailable|location unavailable|—|-)$/i.test(String(value).trim());
  return <div className="flex min-w-0 items-start justify-between gap-3 border-b border-zinc-100 py-2.5 last:border-0 dark:border-zinc-800"><span className="flex shrink-0 items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400"><Icon size={15} className={cn("shrink-0", present ? tone : "text-zinc-400")} />{label}</span><span className={cn("min-w-0 break-words text-right text-xs font-semibold sm:text-sm", present ? "text-zinc-900 dark:text-zinc-100" : muted)}>{present ? value : "Not specified"}{action}</span></div>;
}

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
    'Not specified';

  const tone = isCompleted
    ? 'green'
    : status === 'cancelled'
      ? 'red'
      : 'blue';

  const meetingLink = /^https?:\/\//i.test(meeting.meeting_link || '')
    ? meeting.meeting_link
    : null;

  const completedPill = (
    <span className="inline-flex min-h-9 justify-center items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50/80 px-2.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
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
      <div className="flex items-start justify-between gap-2 border-b border-zinc-100 px-3.5 py-3 dark:border-zinc-800 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={CalendarDays} tone={tone} size="small" />
          <h3
            onClick={() => onOpen(meeting)}
            className={cn(
              'cursor-pointer break-words text-sm sm:text-[15px]',
              heading,
            )}
          >
            {meeting.title}
          </h3>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <StatusBadge status={status} />
          <button
            type="button"
            onClick={() => onOpen(meeting)}
            aria-label="Open meeting details"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition    "
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Details Rows */}
      <div
        onClick={() => onOpen(meeting)}
        className="cursor-pointer divide-y divide-zinc-100 px-4 dark:divide-zinc-800 sm:px-4"
      >
        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <UserRound size={15} strokeWidth={2.5} className={cn("shrink-0", mentorDisplay !== 'Not specified' ? "text-violet-600 dark:text-violet-400" : "text-zinc-400")} />
            Mentor
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {mentorDisplay}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <CalendarDays size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.meeting_date ? "text-sky-600 dark:text-sky-400" : "text-zinc-400")} />
            Date
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {formatDate(meeting.meeting_date)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <Clock3 size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.start_time ? "text-amber-600 dark:text-amber-400" : "text-zinc-400")} />
            Time
          </span>
          <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatTime(meeting.start_time) || "Not specified"}
            {meeting.end_time ? ` – ${formatTime(meeting.end_time)}` : ''}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            {isInPerson ? (
              <MapPin size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.location ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400")} />
            ) : (
              <Video size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.meeting_mode ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-400")} />
            )}
            Format
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {meeting.meeting_mode ? (isInPerson ? 'In person' : 'Online') : 'Not specified'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex shrink-0 items-center gap-2 font-medium', muted)}
          >
            {isInPerson ? (
              <MapPin size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.location ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400")} />
            ) : (
              <Link2 size={15} strokeWidth={2.5} className={cn("shrink-0", meetingLink ? "text-sky-600 dark:text-sky-400" : "text-zinc-400")} />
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
              className="min-w-0 truncate font-semibold text-sky-600  dark:text-sky-400"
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
          <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
            <span
              className={cn(
                'inline-flex items-center gap-2 font-medium',
                muted,
              )}
            >
              <Users size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.target_branch ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400")} />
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
      <div className="faculty-meeting-footer border-t border-zinc-100 bg-white px-3 py-3 dark:border-zinc-800 dark:bg-zinc-800/40 sm:px-4">
        <button
          type="button"
          onClick={handleCopyMeetingId}
          title="Copy Meeting ID"
          className="inline-flex self-start max-w-full justify-center items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-700 transition  dark:bg-zinc-800 dark:text-zinc-200  sm:text-xs"
        >
          <Hash size={12} className="text-indigo-600 dark:text-indigo-400" />
          <span className="truncate">{meetingCode}</span>
          {copiedId ? (
            <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy size={12} className="text-sky-600 dark:text-sky-400" />
          )}
        </button>

        {canManage && (
          <div
            className="faculty-meeting-actions"
            onClick={(event) => event.stopPropagation()}
          >
            

            {isCompleted && <div className="meeting-complete">{completedPill}</div>}
            {status === 'scheduled' && (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onComplete(meeting, event.currentTarget);
                }}
                className="meeting-complete inline-flex min-h-9 justify-center items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50/80 px-2.5 text-xs font-semibold text-emerald-700 transition  dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 "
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
              className="meeting-edit inline-flex min-h-9 justify-center items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-zinc-700 transition  dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 "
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
              className="meeting-delete inline-flex min-h-9 justify-center items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-zinc-700 transition  disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 "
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
  const [studentsExpanded, setStudentsExpanded] = useState(false);

  const detailQuery = useQuery({
    queryKey: ['supervision-meeting', meeting.id],
    queryFn: () => api.getSupervisionMeeting(meeting.id),
    enabled: Boolean(meeting.id),
    placeholderData: keepPreviousData,
    retry: 1,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: false,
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
  const roster = participants.filter((participant) => { const student = participant.student || participant.profile || participant; return [student?.full_name, student?.name, student?.registration_number].some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(searchTerm),
    );
  });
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

        <div className="grid min-w-0 gap-3 lg:grid-cols-2">
          <section className={cn(card, 'p-4')}>
            <h3 className={cn('mb-2 flex items-center gap-2 text-sm', heading)}><ProjectCalendarDays size={17} className="text-sky-600"/> Meeting information</h3>
            <MeetingInfoRow icon={ProjectHash} label="Meeting ID" value={meetingCode} tone="text-violet-600 dark:text-violet-400" action={<button type="button" aria-label="Copy meeting ID" onClick={() => copyText(meetingCode, 'Meeting ID copied.')} className="ml-2 inline-flex text-sky-600"><ProjectCopy size={13}/></button>}/>
            <MeetingInfoRow icon={ProjectCalendarDays} label="Date" value={detail.meeting_date ? formatDate(detail.meeting_date) : null}/>
            <MeetingInfoRow icon={ProjectClock3} label="Time" value={detail.start_time ? [formatTime(detail.start_time), detail.end_time && formatTime(detail.end_time)].filter(Boolean).join(' – ') : null} tone="text-amber-600 dark:text-amber-400"/>
            <MeetingInfoRow icon={isInPerson ? MapPin : Video} label="Format" value={detail.meeting_mode ? (isInPerson ? 'In person' : 'Online') : null} tone="text-emerald-600 dark:text-emerald-400"/>
            <MeetingInfoRow icon={ProjectUsers} label="Branch" value={detail.target_branch} tone="text-emerald-600 dark:text-emerald-400"/>
            <MeetingInfoRow icon={ProjectGraduationCap} label="Semester" value={detail.target_semester}/>
          </section>
          <section className={cn(card, 'p-4')}>
            <h3 className={cn('mb-2 flex items-center gap-2 text-sm', heading)}><ProjectUsers size={17} className="text-violet-600"/> Meeting faculty</h3>
            <MeetingInfoRow icon={UserRound} label="Organizer" value={detail.host_name} tone="text-violet-600 dark:text-violet-400"/>
            {meetingTeamFields.map(field => <MeetingInfoRow key={field.key} icon={ProjectUsers} label={field.label} value={roleNames(detail, field).join(', ') || (field.key === 'supervisor_id' && !detail[field.key] ? detail.host_name : null)} tone="text-emerald-600 dark:text-emerald-400"/>)}
          </section>
        </div>
        <div className="grid min-w-0 gap-3 lg:grid-cols-2">
          <section className={cn(card, 'overflow-hidden rounded-[28px]')}>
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
                className={detail.agenda ? "text-amber-600 dark:text-amber-400" : "text-zinc-400"}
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
          <section className={cn(card, 'overflow-hidden rounded-[28px]')}>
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
        <section className={cn(card, 'space-y-3.5 rounded-[28px] p-4')}>
          <h3 className={cn('text-sm', heading)}>
            Student responses ({participants.length})
          </h3>
          <p className={cn("text-xs", muted)}>{participants.filter(p => p.join_source === "code").length} joined by ID · {participants.filter(p => p.join_source === "invited").length} invited by faculty · {participants.filter(p => !["code", "invited"].includes(p.join_source)).length} source unknown</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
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
              aria-label="Search meeting participants"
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
              {(studentsExpanded || studentFilter.trim() ? roster : roster.slice(0, 4)).map((participant) => {
                const student =
                  participant.student ||
                  participant.profile ||
                  participant;

                return (
                  <div
                    key={participant.student_id || student.id}
                    className={cn(
                      'min-w-0 rounded-[26px] border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={student.full_name || student.name} src={getAvatarUrl(student) || getAvatarUrl(participant)} />
                      <div className="min-w-0 flex-1">
                        <p className={cn('break-words text-sm', heading)}>{student.full_name || student.name || 'Student'}</p>
                        <p className="mt-1 flex items-center gap-1.5 break-all text-xs text-zinc-500 dark:text-zinc-400">
                          <ProjectHash size={12} className={cn('shrink-0', student.registration_number ? 'text-violet-600 dark:text-violet-400' : 'text-zinc-400')} />
                          {student.registration_number || 'Not specified'}
                        </p>
                        <span className={cn('mt-2 inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold', participant.join_source === 'code' ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300' : 'border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400')}>
                          {participant.join_source === 'code' ? <ProjectHash size={11} className="shrink-0" /> : null}
                          {participant.join_source === 'code' ? 'Joined by ID' : participant.join_source === 'invited' ? 'Invited by faculty' : 'Source not recorded'}
                        </span>
                      </div>
                      <div className="shrink-0"><StatusBadge status={participant.response || 'pending'} /></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {!studentFilter.trim() && roster.length > 4 && (
            <button type="button" aria-expanded={studentsExpanded} onClick={() => setStudentsExpanded(value => !value)} className={cn(secondaryBtn, 'w-full justify-center')}>
              {studentsExpanded ? 'Show less' : `Show all ${roster.length} students`}
              <ChevronDown size={15} className={studentsExpanded ? 'rotate-180' : ''} />
            </button>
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
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState('');
  const meetingSearchRef = useRef(null);

  const [mutationError, setMutationError] = useState('');

  const meetingsQuery = useQuery({
    queryKey: ['supervision-meetings'],
    queryFn: () => api.listSupervisionMeetings(),
    placeholderData: keepPreviousData,
    staleTime: 15000,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: false,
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

      <h2 className={cn("hidden md:block text-sm px-1", heading)}>Meeting overview</h2>
      <div className="faculty-overview">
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
                'flex min-w-0 items-center justify-between gap-2 p-3 sm:p-4 text-left',
                active
                  ? 'border-zinc-400 dark:border-zinc-500'
                  : '',
              )}
            >
              <div>
                <p className={cn('text-xs font-medium', muted)}>{stat.label}</p>
                <p className={cn('mt-1 text-xl sm:text-2xl tabular-nums', heading)}>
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
        <div className="faculty-search-toolbar">
          <div ref={meetingSearchRef} className="faculty-search-field relative">
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search meetings..." aria-label="Search meetings" className={cn(control,'w-full min-h-10 pl-10 pr-10')} />
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"><X size={15}/></button>}
          </div>
          <div className="faculty-search-controls">
            {filter !== 'all' && <button type="button" onClick={() => {setFilter('all');setFilterOpen(false);}} className={cn(secondaryBtn,'h-10 whitespace-nowrap px-3')}><X size={14} className="shrink-0"/> Clear filters</button>}
            <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen(v => !v)} className={cn(secondaryBtn, 'h-10 shrink-0 whitespace-nowrap px-3')}><Filter size={15}/> Filter <ChevronDown size={14} className={filterOpen ? 'rotate-180' : ''}/></button>
          </div>
        </div>
        {filterOpen && <div className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800 sm:flex sm:flex-wrap">
            {STATUS_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {setFilter(item.id); setFilterOpen(false);}}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold',
                    active
                      ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                      : 'border border-zinc-200 bg-white text-zinc-600  dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ',
                  )}
                >
                  {item.id === 'all' ? <CalendarDays size={14}/> : item.id === 'scheduled' ? <CalendarClock size={14}/> : item.id === 'completed' ? <CheckCircle2 size={14}/> : <XCircle size={14}/>} {item.label}
                </button>
              );
            })}

          </div>}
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
        <div className="faculty-meeting-grid">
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
    refetchInterval: 60_000,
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
    refetchInterval: 30_000,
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

          <div className="max-h-[min(55dvh,480px)] space-y-1 overflow-y-auto faculty-meeting-scroll px-2.5 pb-3">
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
                        : ' ',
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
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600  dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200  md:hidden"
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

              <div className="flex-1 space-y-3 overflow-y-auto faculty-meeting-scroll bg-zinc-50/60 p-4 dark:bg-zinc-950/40">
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
    refetchOnWindowFocus: false,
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
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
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
  }, []);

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
    setActiveTab(next, false);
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
          <div className="faculty-hero-layout">
            <div className="flex min-w-0 items-center gap-3">
              <IconTile icon={CalendarDays} tone="blue" size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1
                    className={cn(
                      'break-words text-lg leading-snug sm:text-2xl',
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

            <div className="faculty-hero-actions">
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
          'faculty-meeting-tabs p-1.5',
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
              onClick={() => setActiveTab(id, false)}
              className={cn(
                'inline-flex min-h-9 min-w-0 items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-semibold leading-none transition sm:min-h-10 sm:gap-2 sm:px-4 sm:text-sm',
                isSelected
                  ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                  : 'text-zinc-600  dark:text-zinc-300 ',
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