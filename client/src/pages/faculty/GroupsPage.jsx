import { useAuth } from '../../features/auth/AuthContext';
import { createPortal } from 'react-dom';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';

import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { supabase } from '../../lib/supabase';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({
    size = 16,
    className,
    strokeWidth: _strokeWidth, ...props
  }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn('project-glyph shrink-0', className)} {...props}>
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>;
  };
}
const AlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const ArrowRight = solidIcon('M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z');
const ArrowUpRight = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const Clock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const FolderOpen = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const Flag = solidIcon('M3 2h2v2h16l-3 5 3 5H5v8H3Z');
const Layers = solidIcon('M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z');
const FolderPlus = solidIcon('M5 3.5h4.5L12 6h7a2.5 2.5 0 0 1 2.5 2.5V18a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 18V6A2.5 2.5 0 0 1 5 3.5ZM11 9.5h2v3.5h3.5v2H13v3.5h-2V15H7.5v-2H11V9.5Z');
const CalendarClock = solidIcon('M5 3h2V1.5h2V3h6V1.5h2V3h2a2 2 0 0 1 2 2v6.3a7 7 0 0 0-2-1.2V7H5v12h5.1c.3.8.7 1.4 1.2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm12.5 8.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm-.8 1.6h1.6v3.6l2 1.3-.8 1.3-2.8-1.8v-4.4Z');
const FileText = solidIcon('M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 2v5h5l-5-5ZM8 12v2h8v-2H8Zm0 4v2h8v-2H8Z');
const BookOpen = solidIcon('M3 3.5c3.3-.7 6.1.2 8 2.1V21c-2-1.7-4.9-2.4-8-1.6V3.5Zm10 2.1c1.9-1.9 4.7-2.8 8-2.1v15.9c-3.1-.8-6-.1-8 1.6V5.6Z');
const UserRound = solidIcon('M12 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 11c-4.4 0-8 2.5-8 6V21h16v-1.5c0-3.5-3.6-6-8-6Z');
const Pencil = solidIcon('M16.7 2.6a1.8 1.8 0 0 1 2.5 0l2.2 2.2a1.8 1.8 0 0 1 0 2.5l-2 2-4.7-4.7 2-2Zm-3.4 3.4 4.7 4.7-9.9 9.9L2 22l1.4-6.1L13.3 6Z');
const Plus = solidIcon('M10.7 3h2.6v7.7H21v2.6h-7.7V21h-2.6v-7.7H3v-2.6h7.7V3Z');
const Trash2 = solidIcon('M8 2h8l1 2h4v2H3V4h4l1-2ZM5 8h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 8Zm4 2v8h2v-8H9Zm4 0v8h2v-8h-2Z');
const Search = solidIcon('M10.5 2.5a8 8 0 1 0 4.8 14.4l4.5 4.5 1.8-1.8-4.5-4.5a8 8 0 0 0-6.6-12.6Zm0 2.6a5.4 5.4 0 1 1 0 10.8 5.4 5.4 0 0 1 0-10.8Z');
const SlidersHorizontal = solidIcon('M3 5h4V3h2v6H7V7H3V5Zm8 0h10v2H11V5ZM3 11h10V9h2v6h-2v-2H3v-2Zm14 0h4v2h-4v-2ZM3 17h3v-2h2v6H6v-2H3v-2Zm10 0h8v2H10v-2h3Z');
const X = solidIcon('M5 3.5 12 10.5 19 3.5 20.5 5 13.5 12 20.5 19 19 20.5 12 13.5 5 20.5 3.5 19 10.5 12 3.5 5 5 3.5Z');
const ChevronDown = solidIcon('M4.5 8.5 12 16l7.5-7.5 1.8 1.8L12 19.6l-9.3-9.3 1.8-1.8Z');
const CircleAlert = AlertCircle;
const CircleCheck = CheckCircle2;
const Layers3 = Layers;

/* ---------- Workspace Styles (Exact Match with MeetingsPage) ---------- */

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

  .faculty-group-grid { grid-template-columns: minmax(0, 1fr); }
  .faculty-group-stats { display: flex; flex-direction: row; overflow-x: auto; scrollbar-width: none; }
  .faculty-group-stats::-webkit-scrollbar { display: none; }
  .faculty-group-stats > button { flex: 1 0 130px; min-width: 0; }
  @container faculty-page (min-width: 38rem) {
    .faculty-group-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 60rem) {
    .faculty-group-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }

  }
  .faculty-wizard-page { --group-line:#e4e4e7; --group-surface:#fff; --group-skeleton:#e8e8eb; --group-glow:rgba(255,255,255,.72); }
  .dark .faculty-wizard-page { --group-line:#3f3f46; --group-surface:#18181b; --group-skeleton:#303036; --group-glow:rgba(255,255,255,.08); }
  .faculty-wizard-page svg { flex-shrink:0; }
  .faculty-wizard-page .group-rounded-surface { border-radius:36px; }
  @media(min-width:640px) { .faculty-wizard-page .group-rounded-surface { border-radius:40px; } }
  .faculty-wizard-page .faculty-group-stats { border-radius:999px; }
  .faculty-group-stats > button { min-height:44px; flex:1 0 155px; }
  .faculty-group-stats > button + button { border-left:1px solid var(--group-line); }
  .group-hero-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
  .group-card-actions { display:grid; grid-template-columns:1.15fr 1fr 1fr; gap:6px; }
  .group-card-actions > :is(a,button) { min-width:0; min-height:40px; padding-inline:5px; white-space:nowrap; }
  .group-detail-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.25fr); align-items:start; gap:10px; }
  .group-detail-row > span { min-width:0; overflow-wrap:anywhere; }
  .group-ghost { position:relative; overflow:hidden; background:var(--group-skeleton); }
  .group-ghost::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg,transparent,var(--group-glow),transparent); transform:translateX(-100%); animation:group-shimmer 1.55s ease-in-out infinite; }
  .group-loading-track { height:3px; overflow:hidden; background:var(--group-skeleton); }
  .group-loading-track::after { content:""; display:block; width:40%; height:100%; background:#3d5875; border-radius:99px; animation:group-progress 1.35s ease-in-out infinite; }
  .dark .group-loading-track::after { background:#8eb8d7; }
  @keyframes group-shimmer { to { transform:translateX(100%); } }
  @keyframes group-progress { from { transform:translateX(-100%); } to { transform:translateX(360%); } }
  @container faculty-page (min-width:56rem) { .faculty-group-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  @container faculty-page (max-width:40rem) { .faculty-group-stats { display:none; } }
  @media(max-width:639px) { .group-hero-actions { width:100%; } .group-card-actions > :is(a,button) { font-size:12px; } .group-ghost-card:nth-child(n+3) { display:none; } }
  @media(prefers-reduced-motion:reduce) { .group-ghost::after,.group-loading-track::after,.faculty-wizard-page .animate-spin { animation:none!important; } .group-loading-track::after { width:100%; } }
  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'group-rounded-surface min-w-0 rounded-[36px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[40px]';

const insetSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/50';

const pillSurface =
  'border-zinc-200/90 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/60';

const control =
  'min-h-11 w-full rounded-[16px] border border-zinc-200/90 bg-zinc-50 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-0 dark:[color-scheme:dark]';

const input = cn(control, 'mt-1.5 px-4 py-2.5');
const textareaInput =
  'mt-1.5 min-h-24 w-full rounded-[18px] border border-zinc-200/90 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-0 dark:[color-scheme:dark]';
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

const heroBtn = 'min-h-10 flex-1 basis-0 px-4 text-sm sm:w-44 sm:flex-none';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'draft', label: 'Draft' },
  { id: 'overdue', label: 'Overdue' },
];

const NEUTRAL_PILL =
  'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/90 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700';

const ACADEMIC_YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Final Year',
  'Other',
];
const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

const initialForm = {
  title: '',
  description: '',
  academic_year: '',
  session_year: '',
  branch: '',
  semester: '',
  coordinator_name: '',
  starts_at: '',
  submission_deadline: '',
  is_published: true,
};

/* ---------- Helpers ---------- */

function getErrorMessage(error) {
  return (
    error?.response?.data?.error?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}

function getDeadlineState(deadline) {
  if (!deadline) return null;
  const d = new Date(deadline);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfDeadline = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
  );
  const diffDays = Math.round((startOfDeadline - startOfToday) / 86400000);
  if (diffDays < 0) {
    return {
      id: 'overdue',
      label: 'Deadline passed',
      pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
      icon: CircleAlert,
      iconColor: 'text-rose-600 dark:text-rose-400',
    };
  }
  if (diffDays === 0) {
    return {
      id: 'due_today',
      label: 'Due today',
      pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
      icon: Clock3,
      iconColor: 'text-amber-600 dark:text-amber-400',
    };
  }
  if (diffDays <= 7) {
    return {
      id: 'due_soon',
      label: `Due in ${diffDays}d`,
      pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
      icon: Clock3,
      iconColor: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    id: 'on_track',
    label: 'On track',
    pill: NEUTRAL_PILL,
    icon: CircleCheck,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  };
}

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc(
    'researchflow_active_department_options',
  );
  if (error) throw error;
  return data || [];
}

/* ---------- Ghost Skeleton Loaders ---------- */

function GhostBlock({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'group-ghost rounded-full',
        className,
      )}
    />
  );
}

function GroupsGhostGrid() {
  return (
    <div
      aria-busy="true"
      role="status"
      aria-label="Loading submission groups"
      className="faculty-group-grid grid gap-4"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className={cn(card, 'group-ghost-card flex flex-col overflow-hidden p-4 sm:p-5')}
        >
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <GhostBlock className="h-9 w-9" />
              <GhostBlock className="h-4 w-24 max-w-full rounded-lg" />
            </div>
            <GhostBlock className="h-6 w-20" />
          </div>
          <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <GhostBlock className="h-3.5 w-full rounded-lg" />
            <GhostBlock className="h-3.5 w-full rounded-lg" />
            <GhostBlock className="h-3.5 w-full rounded-lg" />
            <GhostBlock className="h-3.5 w-4/5 rounded-lg" />
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <GhostBlock className="h-7 w-24" />
            <div className="flex gap-2">
              <GhostBlock className="h-8 w-16" />
              <GhostBlock className="h-8 w-16" />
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
    blue:'text-sky-600 dark:text-sky-400',
    violet:'text-violet-600 dark:text-violet-400',
    green:'text-emerald-600 dark:text-emerald-400',
    orange:'text-amber-600 dark:text-amber-400',
    red:'text-rose-600 dark:text-rose-400',
    neutral:'text-zinc-500 dark:text-zinc-400',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800',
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

function GroupStatusBadge({ isPublished }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none sm:text-xs',
        isPublished
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300'
          : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
      )}
    >
      {isPublished ? (
        <CheckCircle2
          size={12}
          aria-hidden="true"
          className="shrink-0 text-emerald-600 dark:text-emerald-400"
        />
      ) : (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-amber-500"
        />
      )}
      {isPublished ? 'Published' : 'Draft'}
    </span>
  );
}

function DeadlinePill({ deadline }) {
  const state = getDeadlineState(deadline);
  if (!state) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold sm:text-xs',
          NEUTRAL_PILL,
        )}
      >
        <CalendarDays size={12} className="text-zinc-400" />
        <span>No deadline</span>
      </span>
    );
  }
  const Icon = state.icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold sm:text-xs',
        state.pill,
      )}
    >
      <Icon size={12} className={cn('shrink-0', state.iconColor)} />
      <span>{state.label}</span>
    </span>
  );
}

function InlineAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-[30px] border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300 sm:text-sm"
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

function Field({ label, htmlFor, children, className }) {
  const icons = { 'group-title': FolderOpen, 'group-description': FileText, 'academic-year': GraduationCap, 'session-year': CalendarDays, 'group-branch': Layers3, 'group-semester': BookOpen, 'coordinator-name': UserRound, 'starts-at': CalendarClock, 'submission-deadline': Flag };
  const Icon = icons[htmlFor] || FileText;
  const field = Array.isArray(children) ? children[0] : children;
  const filled = hasDetail(field?.props?.value);

  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={cn(labelClass, 'flex items-center gap-2')}>
        <Icon size={16} className={filled ? (['academic-year','group-semester','group-title','group-description'].includes(htmlFor) ? detailColors.violet : htmlFor === 'coordinator-name' ? detailColors.green : htmlFor === 'submission-deadline' ? detailColors.orange : detailColors.blue) : 'text-zinc-400 dark:text-zinc-500'} />
        {label}
      </label>
      {children}
    </div>
  );
}

function RoundedSelect({
  id,
  value,
  onChange,
  children,
  className,
  ariaLabel,
  withMargin = true,
}) {
  return (
    <div className={cn('relative min-w-0', withMargin && 'mt-1.5', className)}>
      <select
        id={id}
        value={value}
        onChange={onChange}
        aria-label={ariaLabel}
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

/* ---------- Anchored Delete Confirmation Popover ---------- */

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

  function handlePanelKeys(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
  }

  return { panelRef, cancelRef, handlePanelKeys };
}

const popoverClass =
  'fixed z-[100] max-h-[calc(100dvh_-_1rem)] overflow-y-auto rounded-[34px] border border-zinc-200 bg-white p-3.5 text-zinc-950 shadow-xl dark:border-zinc-700 dark:bg-zinc-800 dark:text-white';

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
      aria-label="Delete group confirmation"
      aria-busy={pending}
      onKeyDown={handlePanelKeys}
      className={popoverClass}
    >
      <div className="flex items-center gap-2"><IconTile icon={Trash2} tone="red" size="small"/><p className="text-sm font-semibold">Delete group?</p></div>
      <p className={cn('mt-1 break-words text-xs', muted)}>
        {title || 'This group'}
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
          className={cn(dangerBtn, 'min-h-9 px-3.5 text-xs')}
        >
          {pending ? <Loader2 size={14} className="animate-spin"/> : <Trash2 size={14}/>} {pending ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Modal (Exact Match with MeetingsPage) ---------- */

function Modal({
  title,
  subtitle,
  icon,
  tone = 'neutral',
  onClose,
  children,
  id,
  wide = false,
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
      className="fixed inset-0 z-[100] flex items-end justify-center bg-zinc-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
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
          'max-h-[92dvh] w-full overscroll-contain overflow-y-auto rounded-t-[36px] border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900 sm:rounded-[40px]',
          wide ? 'max-w-3xl' : 'max-w-2xl',
        )}
      >
        <div
          className={cn(
            'sticky top-0 z-10 flex items-start justify-between gap-2.5 border-b p-4 sm:p-5',
            insetSurface,
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <IconTile icon={icon} tone={tone} size="small" />
            <div className="min-w-0">
              <h2
                id={id}
                className={cn('break-words text-base sm:text-lg', heading)}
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

        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Group Card (Detailed Row-by-Row Structure Matching MeetingCard) ---------- */

const detailColors = {
  violet: 'text-violet-600 dark:text-violet-400',
  blue: 'text-sky-600 dark:text-sky-400',
  green: 'text-emerald-600 dark:text-emerald-400',
  orange: 'text-amber-600 dark:text-amber-400',
  red: 'text-rose-600 dark:text-rose-400',
};
function hasDetail(value) {
  return value != null && String(value).trim() !== '';
}
function DetailRow({ icon: Icon, label, value, fallback = 'Not specified', tone = 'blue', note = false }) {
  const filled = hasDetail(value);
  return <div className="group-detail-row py-2.5 text-xs sm:text-[13px]">
    <span className={cn('flex items-start gap-2 font-medium', muted)}><Icon size={15} className={cn('mt-0.5 shrink-0', filled ? detailColors[tone] : 'text-zinc-400 dark:text-zinc-500')} /><span>{label}</span></span>
    <span title={note && filled ? String(value) : undefined} className={cn('min-w-0 text-right leading-5', note && 'line-clamp-2', filled ? 'font-medium text-zinc-900 dark:text-zinc-100' : muted)}>{filled ? value : fallback}</span>
  </div>;
}

function GroupCard({ group, onEdit, onDelete, isDeleting }) {
  const title = group.title || group.name || 'Untitled group';
  const isPublished = group.is_published !== false;
  const deadlineState = getDeadlineState(group.submission_deadline);
  const href = `/faculty/groups/${group.id}`;
  return (
    <article className={cn(card, 'flex min-w-0 flex-col overflow-hidden')}>
      <div className="flex min-w-0 items-start gap-3 border-b border-zinc-100 px-4 py-4 dark:border-zinc-800">
        <IconTile icon={FolderOpen} tone="violet" />
        <Link to={href} className="min-w-0 flex-1 text-left">
          <h3 className={cn('break-words text-base leading-snug', heading)}>{title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5"><GroupStatusBadge isPublished={isPublished}/></div>
        </Link>
        <Link to={href} aria-label={`Open ${title}`} className={cn(secondaryBtn,'h-9 w-9 shrink-0 min-h-9 px-0 sm:px-0')}><ArrowUpRight size={14}/></Link>
      </div>
      <Link to={href} className="block min-w-0 flex-1 divide-y divide-zinc-100 px-4 dark:divide-zinc-800">
        <DetailRow icon={GraduationCap} label="Academic year" value={group.academic_year} tone="violet"/>
        <DetailRow icon={CalendarDays} label="Session" value={group.session_year} tone="blue"/>
        <DetailRow icon={Layers3} label="Branch" value={group.branch} fallback="All branches" tone="blue"/>
        <DetailRow icon={BookOpen} label="Semester" value={group.semester ? `Semester ${group.semester}` : ''} fallback="All semesters" tone="violet"/>
        <DetailRow icon={UserRound} label="Coordinator" value={group.coordinator_name || group.creator?.full_name} fallback="Not assigned" tone="green"/>
        <DetailRow icon={CalendarClock} label="Starts on" value={group.starts_at ? formatDate(group.starts_at) : ''} tone="blue"/>
        <DetailRow icon={Flag} label="Deadline" value={group.submission_deadline ? formatDate(group.submission_deadline) : ''} fallback="No deadline" tone={deadlineState?.id === 'overdue' ? 'red' : 'orange'}/>
        <DetailRow icon={FileText} label="Notes" value={group.description} tone="violet" note/>
      </Link>
      <footer className="space-y-3 border-t border-zinc-100 px-4 pb-4 pt-3 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2"><span className={cn('text-[11px] font-medium',muted)}>Deadline status</span><DeadlinePill deadline={group.submission_deadline}/></div>
        <div className="group-card-actions">
          <Link to={href} className={primaryBtn}><span>Open</span><ArrowRight size={13}/></Link>
          <button type="button" onClick={()=>onEdit(group)} aria-label={`Edit ${title}`} className={secondaryBtn}><Pencil size={13} className="text-violet-600 dark:text-violet-400"/><span>Edit</span></button>
          <button type="button" disabled={isDeleting} aria-haspopup="dialog" onClick={e=>onDelete(group,e.currentTarget)} aria-label={`Delete ${title}`} className={secondaryBtn}>{isDeleting ? <Loader2 size={13} className="animate-spin"/> : <Trash2 size={13} className="text-rose-500"/>}<span>{isDeleting ? 'Deleting…':'Delete'}</span></button>
        </div>
      </footer>
    </article>
  );
}

/* ---------- Main Page ---------- */

export default function GroupsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [yearFilter, setYearFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [editingGroup, setEditingGroup] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [editError, setEditError] = useState('');
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [mutationError, setMutationError] = useState('');

  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    enabled: Boolean(editingGroup),
    staleTime: 60_000,
  });

  const { data, isLoading, isPending, error, refetch, isFetching } = useQuery({
    queryKey: ['groups', user?.id],
    queryFn: api.listGroups,
    enabled: Boolean(user?.id),
    staleTime: 15_000,
    refetchOnWindowFocus: false,
  });

  const groups = data?.groups || [];
  const showGhost = (isLoading || isPending) && !data;

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => api.updateGroup(id, payload),
    onSuccess: async (_data, { id }) => {
      setEditingGroup(null);
      setEditError('');
      setMutationError('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['groups'] }),
        queryClient.invalidateQueries({ queryKey: ['faculty-group', id] }),
      ]);
    },
    onError: (err) => setEditError(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteGroup(id),
    onSuccess: async (_data, id) => {
      await queryClient.cancelQueries({ queryKey: ['groups'] });
      queryClient.setQueryData(['groups', user?.id], (previous) => {
        if (!previous?.groups) return previous;
        return {
          ...previous,
          groups: previous.groups.filter((g) => g.id !== id),
        };
      });
      setDeleteDialog(null);
      setDeleteError('');
      setMutationError('');
      await queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
    onError: (err) => setDeleteError(getErrorMessage(err)),
  });

  const academicYears = useMemo(
    () =>
      [...new Set(groups.map((g) => g.academic_year).filter(Boolean))].sort(
        (a, b) => String(b).localeCompare(String(a)),
      ),
    [groups],
  );

  const branches = useMemo(
    () => [...new Set(groups.map((g) => g.branch).filter(Boolean))].sort(),
    [groups],
  );

  const stats = useMemo(() => {
    let published = 0;
    let draft = 0;
    let overdue = 0;
    let dueToday = 0;

    for (const g of groups) {
      if (g.is_published === false) draft += 1;
      else published += 1;

      const state = getDeadlineState(g.submission_deadline);
      if (state?.id === 'overdue') overdue += 1;
      if (state?.id === 'due_today') dueToday += 1;
    }

    return {
      all: groups.length,
      published,
      draft,
      overdue,
      dueToday,
    };
  }, [groups]);

  const filteredGroups = useMemo(() => {
    const term = search.trim().toLowerCase();
    return groups.filter((group) => {
      const isPublished = group.is_published !== false;
      const deadlineState = getDeadlineState(group.submission_deadline);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && isPublished) ||
        (statusFilter === 'draft' && !isPublished) ||
        (statusFilter === 'overdue' && deadlineState?.id === 'overdue');

      const matchesSearch =
        !term ||
        [
          group.title,
          group.name,
          group.academic_year,
          group.session_year,
          group.branch,
          group.coordinator_name,
          group.creator?.full_name,
          group.description,
          group.semester,
        ].some((value) => String(value || '').toLowerCase().includes(term));

      const matchesYear =
        yearFilter === 'all' || String(group.academic_year) === yearFilter;
      const matchesBranch =
        branchFilter === 'all' || group.branch === branchFilter;

      return matchesStatus && matchesSearch && matchesYear && matchesBranch;
    });
  }, [groups, statusFilter, search, yearFilter, branchFilter]);

  const advancedFilterCount =
    (yearFilter !== 'all' ? 1 : 0) + (branchFilter !== 'all' ? 1 : 0);
  const hasFilters = Boolean(
    search.trim() || statusFilter !== 'all' || advancedFilterCount > 0,
  );

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setYearFilter('all');
    setBranchFilter('all');
  };

  const openEdit = (group) => {
    updateMutation.reset();
    setEditingGroup(group);
    setEditForm({
      title: group.title || group.name || '',
      description: group.description || '',
      academic_year: group.academic_year || '',
      session_year: group.session_year || '',
      branch: group.branch || '',
      semester: group.semester ? String(group.semester) : '',
      coordinator_name: group.coordinator_name || '',
      starts_at: group.starts_at ? group.starts_at.slice(0, 10) : '',
      submission_deadline: group.submission_deadline
        ? group.submission_deadline.slice(0, 10)
        : '',
      is_published: group.is_published !== false,
    });
    setEditError('');
  };

  const closeEdit = () => {
    if (updateMutation.isPending) return;
    setEditingGroup(null);
    setEditError('');
  };

  const updateField = (key, value) =>
    setEditForm((prev) => ({ ...prev, [key]: value }));

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingGroup) return;
    const payload = {
      title: editForm.title.trim(),
      description: editForm.description.trim() || null,
      academic_year: editForm.academic_year,
      session_year: editForm.session_year.trim() || null,
      branch: editForm.branch,
      semester: editForm.semester || null,
      coordinator_name: editForm.coordinator_name.trim() || null,
      starts_at: editForm.starts_at || null,
      submission_deadline: editForm.submission_deadline || null,
      is_published: editForm.is_published,
    };
    updateMutation.mutate({ id: editingGroup.id, payload });
  };

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
      <style>{fullWidthStyles}</style>

      {/* Top Breadcrumb (Identical to MeetingsPage) */}
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title="Submission groups" icon={FolderPlus} />
      </div>

      {/* Top Hero Card (Matching MeetingsPage Header) */}
      <header className={cn(card, 'overflow-hidden')}>
        <div className="space-y-3.5 p-4 sm:p-5">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <IconTile icon={FolderPlus} tone="violet" size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1
                    className={cn(
                      'break-words text-xl leading-snug sm:text-2xl',
                      heading,
                    )}
                  >
                    Submission groups
                  </h1>
                  <span className="hidden items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:inline-flex">
                    {showGhost ? <GhostBlock className="h-3 w-12"/> : error && !data ? "Unavailable" : groups.length + " total"}
                  </span>
                </div>
                <p
                  className={cn('mt-0.5 hidden text-sm leading-5 sm:block', muted)}
                >
                  Organise cohorts by academic year, branch &amp; semester —
                  manage deadlines and publication.
                </p>
              </div>
            </div>

            <div className="group-hero-actions sm:shrink-0">
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className={cn(secondaryBtn, heroBtn)}
              >
                <RefreshCw
                  size={15}
                  className={isFetching ? 'animate-spin' : ''}
                />
                <span>{showGhost ? 'Loading…' : isFetching ? 'Refreshing…' : 'Refresh'}</span>
              </button>

              <Link to="/faculty/groups/new" className={cn(primaryBtn, heroBtn)}>
                <Plus size={15} />
                <span>New group</span>
              </Link>
            </div>
          </div>

          {(stats.overdue > 0 || stats.dueToday > 0) && (
            <div
              className={cn(
                'flex flex-col gap-2.5 rounded-[34px] border p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4',
                subtleSurface,
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <IconTile icon={Flag} tone="orange" size="small" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white sm:text-sm">
                    {stats.overdue > 0
                      ? `${stats.overdue} group${stats.overdue === 1 ? '' : 's'} past deadline`
                      : `${stats.dueToday} deadline${stats.dueToday === 1 ? '' : 's'} due today`}
                  </p>
                  <p className={cn('text-[11px] sm:text-xs', muted)}>
                    Review these groups so students are not blocked on
                    submission.
                  </p>
                </div>
              </div>
              <a
                href="#group-list"
                className={cn(smallBtn, 'shrink-0 self-start sm:self-auto')}
              >
                <span>Browse groups</span>
                <ArrowRight size={13} />
              </a>
            </div>
          )}
        </div>
      </header>

      <InlineAlert
        message={mutationError}
        onDismiss={() => setMutationError('')}
      />

      {/* Compact overview: one horizontal surface with divided sections */}
      <div aria-busy={showGhost} className={cn(card, "faculty-group-stats py-1.5")}>
        {[
          {
            id: 'all',
            label: 'All groups',
            value: stats.all,
            icon: FolderOpen,
            tone: 'neutral',
          },
          {
            id: 'published',
            label: 'Published',
            value: stats.published,
            icon: CheckCircle2,
            tone: 'green',
          },
          {
            id: 'draft',
            label: 'Drafts',
            value: stats.draft,
            icon: Clock3,
            tone: 'orange',
          },
          {
            id: 'overdue',
            label: 'Overdue',
            value: stats.overdue,
            icon: CircleAlert,
            tone: 'red',
          },
        ].map((stat) => {
          const active = statusFilter === stat.id;
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setStatusFilter(stat.id)}
              aria-pressed={active}
              className={cn(
                'flex items-center justify-between gap-2 px-3 py-2 text-left sm:px-5',
                active ? 'font-semibold' : '',
              )}
            >
              <span className={cn('flex min-w-0 items-center gap-2.5 text-sm', active ? heading : muted)}>
                <stat.icon size={17} className={cn('shrink-0', stat.value > 0 ? ({neutral: detailColors.blue, green: detailColors.green, orange: detailColors.orange, red: detailColors.red}[stat.tone]) : 'text-zinc-400 dark:text-zinc-500')} />
                {stat.label}
              </span>
              <span className="flex items-center gap-3">
                {active && <span className="hidden text-[10px] font-medium text-zinc-500 dark:text-zinc-400 xl:inline">Selected</span>}
                <span className={cn('text-sm font-semibold tabular-nums', stat.value ? heading : muted)}>{showGhost ? <GhostBlock className="h-3.5 w-6"/> : error && !data ? '—' : stat.value}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Responsive Search, Status Pills & Collapsible Filter Bar */}
      <section id="group-filters" className={cn(card, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-lg">
            <div className="relative min-w-0 flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 sm:h-4 sm:w-4"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search groups..."
                aria-label="Search submission groups"
                className={searchInput}
              />
            </div>

            {hasFilters && <button type="button" onClick={clearFilters} aria-label="Clear filters" title="Clear filters" className={cn(secondaryBtn,'min-h-9 shrink-0 px-2.5 sm:min-h-11')}><X size={14}/><span className="hidden sm:inline">Clear</span></button>}
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              className={cn(
                secondaryBtn,
                'min-h-9 shrink-0 px-3 text-xs sm:min-h-11 sm:px-4',
              )}
            >
              <SlidersHorizontal size={14} />
              <span>Filters</span>
              {advancedFilterCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white/20 px-1 text-[10px] font-bold">
                  {advancedFilterCount}
                </span>
              )}
            </button>
          </div>

          <div className="hidden flex-wrap items-center gap-1.5 lg:flex">
            {STATUS_FILTERS.map((item) => {
              const active = statusFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  aria-pressed={active}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs',
                    active
                      ? 'border border-zinc-400 bg-white text-zinc-950 dark:border-zinc-500 dark:bg-zinc-900 dark:text-white'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100/80 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700',
                  )}
                >
                  {item.label}
                </button>
              );
            })}

          </div>
        </div>

        {showFilters && (
          <div className="mt-3 grid gap-2.5 border-t border-zinc-100 pt-3 dark:border-zinc-800 sm:grid-cols-2">
            <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:hidden">
              {STATUS_FILTERS.map(item=><button key={item.id} type="button" aria-pressed={statusFilter===item.id} onClick={()=>setStatusFilter(item.id)} className={cn(smallBtn,statusFilter===item.id && 'border-zinc-400 text-zinc-950 dark:border-zinc-500 dark:text-white')}>{item.label}</button>)}
            </div>
            <RoundedSelect
              withMargin={false}
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              ariaLabel="Filter by academic year"
            >
              <option value="all">All academic years</option>
              {academicYears.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
            </RoundedSelect>

            <RoundedSelect
              withMargin={false}
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              ariaLabel="Filter by branch"
            >
              <option value="all">All branches</option>
              {branches.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </RoundedSelect>
          </div>
        )}
      </section>

      {/* Groups Grid */}
      <section id="group-list" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1"><h2 className={cn(heading,'flex items-center gap-2 text-sm sm:text-base')}><FolderOpen size={17} className="text-violet-600 dark:text-violet-400"/>All groups</h2><span aria-live="polite" className={cn('text-xs tabular-nums',muted)}>{showGhost ? 'Loading…' : error && !data ? 'Unavailable' : `Showing ${filteredGroups.length} of ${groups.length}`}</span></div>
        {error && data && <InlineAlert message="Could not refresh groups. Showing the last available records."/>}
        {showGhost ? (
          <GroupsGhostGrid />
        ) : error && groups.length === 0 ? (
          <div className={card}>
            <EmptyState
              icon={AlertCircle}
              tone="red"
              title="Could not load submission groups"
              description={getErrorMessage(error)}
              action={
                <button
                  type="button"
                  onClick={() => refetch()}
                  className={primaryBtn}
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              }
            />
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className={card}>
            <EmptyState
              icon={hasFilters ? Search : FolderOpen}
              tone={hasFilters ? 'neutral' : 'violet'}
              title={
                hasFilters
                  ? 'No matching groups'
                  : 'No submission groups yet'
              }
              description={
                hasFilters
                  ? 'Try another search term or clear your filters to see all groups.'
                  : 'Create a submission group to organise student projects by academic year, branch and semester.'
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
                  <Link to="/faculty/groups/new" className={primaryBtn}>
                    <Plus size={14} />
                    Create first group
                  </Link>
                )
              }
            />
          </div>
        ) : (
          <div className="faculty-group-grid grid gap-4">
            {filteredGroups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                onEdit={openEdit}
                onDelete={(item, anchor) => {
                  if (deleteMutation.isPending) return;
                  setDeleteError('');
                  setDeleteDialog({
                    id: item.id,
                    title: item.title || item.name,
                    anchor,
                  });
                }}
                isDeleting={
                  deleteMutation.isPending && deleteDialog?.id === group.id
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Full Edit Modal (100% Opaque Dark & Light Surface Matching MeetingsPage) */}
      {editingGroup && (
        <Modal
          id="edit-group-title"
          wide
          icon={Pencil}
          tone="violet"
          title="Edit submission group"
          subtitle="Update academic cohort details, branch settings and submission schedule."
          onClose={closeEdit}
        >
          <form
            onSubmit={handleEditSubmit}
            className="space-y-5"
            aria-busy={updateMutation.isPending}
          >
            <Field label="Group title *" htmlFor="group-title">
              <input
                id="group-title"
                required
                minLength={3}
                maxLength={200}
                value={editForm.title}
                onChange={(e) => updateField('title', e.target.value)}
                className={input}
                placeholder="e.g. Final Year Projects 2026"
              />
            </Field>

            <Field label="Description" htmlFor="group-description">
              <textarea
                id="group-description"
                rows={3}
                maxLength={2000}
                value={editForm.description}
                onChange={(e) => updateField('description', e.target.value)}
                className={cn(textareaInput, 'resize-y')}
                placeholder="Describe the purpose of this submission group..."
              />
            </Field>

            <fieldset
              className={cn(
                'space-y-3 rounded-[34px] border p-3.5 sm:p-4',
                subtleSurface,
              )}
            >
              <legend className={cn('px-1.5 text-sm', heading)}>
                Academic cohort &amp; schedule
              </legend>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Academic year *" htmlFor="academic-year">
                  <RoundedSelect
                    id="academic-year"
                    value={editForm.academic_year}
                    onChange={(e) =>
                      updateField('academic_year', e.target.value)
                    }
                  >
                    <option value="">Select academic year</option>
                    {editForm.academic_year &&
                      !ACADEMIC_YEARS.includes(editForm.academic_year) && (
                        <option value={editForm.academic_year}>
                          {editForm.academic_year} (saved)
                        </option>
                      )}
                    {ACADEMIC_YEARS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </RoundedSelect>
                </Field>

                <Field label="Session year *" htmlFor="session-year">
                  <input
                    id="session-year"
                    required
                    maxLength={100}
                    value={editForm.session_year}
                    onChange={(e) =>
                      updateField('session_year', e.target.value)
                    }
                    className={input}
                    placeholder="2026-27"
                  />
                </Field>

                <Field label="Branch *" htmlFor="group-branch">
                  <RoundedSelect
                    id="group-branch"
                    value={editForm.branch}
                    onChange={(e) => updateField('branch', e.target.value)}
                  >
                    <option value="">
                      {departmentsLoading && !departments.length
                        ? 'Loading departments…'
                        : 'Select branch'}
                    </option>
                    {editForm.branch &&
                      !departments.some(
                        ({ code }) => code === editForm.branch,
                      ) && (
                        <option value={editForm.branch}>
                          {editForm.branch} (saved)
                        </option>
                      )}
                    {departments.map(({ code, name }) => (
                      <option key={code} value={code}>
                        {name} ({code})
                      </option>
                    ))}
                  </RoundedSelect>
                  {departmentsFailed && (
                    <button
                      type="button"
                      onClick={() => reloadDepartments()}
                      className={cn(smallBtn, 'mt-2')}
                    >
                      <RefreshCw size={12} /> Retry departments
                    </button>
                  )}
                </Field>

                <Field label="Semester" htmlFor="group-semester">
                  <RoundedSelect
                    id="group-semester"
                    value={editForm.semester}
                    onChange={(e) => updateField('semester', e.target.value)}
                  >
                    <option value="">All semesters</option>
                    {SEMESTERS.map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </RoundedSelect>
                </Field>

                <Field label="Coordinator" htmlFor="coordinator-name">
                  <input
                    id="coordinator-name"
                    maxLength={120}
                    value={editForm.coordinator_name}
                    onChange={(e) =>
                      updateField('coordinator_name', e.target.value)
                    }
                    className={input}
                    placeholder="Faculty name"
                  />
                </Field>

                <Field label="Starts on" htmlFor="starts-at">
                  <input
                    id="starts-at"
                    type="date"
                    value={editForm.starts_at}
                    onChange={(e) => updateField('starts_at', e.target.value)}
                    className={cn(input, 'tabular-nums')}
                  />
                </Field>

                <Field
                  label="Submission deadline"
                  htmlFor="submission-deadline"
                  className="sm:col-span-2"
                >
                  <input
                    id="submission-deadline"
                    type="date"
                    value={editForm.submission_deadline}
                    onChange={(e) =>
                      updateField('submission_deadline', e.target.value)
                    }
                    className={cn(input, 'tabular-nums')}
                  />
                </Field>
              </div>
            </fieldset>

            <label
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-[34px] border p-3.5 transition hover:border-zinc-300 dark:hover:border-zinc-600',
                subtleSurface,
              )}
            >
              <input
                type="checkbox"
                checked={editForm.is_published}
                onChange={(e) =>
                  updateField('is_published', e.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div>
                <p className="text-xs font-semibold text-zinc-900 dark:text-white sm:text-sm">
                  Publish this group
                </p>
                <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                  Published groups are visible to matching students for
                  submissions.
                </p>
              </div>
            </label>

            <InlineAlert message={editError} />

            <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeEdit}
                disabled={updateMutation.isPending}
                className={secondaryBtn}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className={cn(primaryBtn, 'px-5')}
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} /> Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Anchored Delete Confirmation Popover (Exact Match with MeetingsPage) */}
      {deleteDialog && (
        <DeleteConfirmation
          anchor={deleteDialog.anchor}
          title={deleteDialog.title}
          pending={
            deleteMutation.isPending &&
            deleteMutation.variables === deleteDialog.id
          }
          error={deleteError}
          onCancel={() => {
            if (!deleteMutation.isPending) {
              setDeleteDialog(null);
              setDeleteError('');
            }
          }}
          onConfirm={() => {
            if (!deleteMutation.isPending)
              deleteMutation.mutate(deleteDialog.id);
          }}
        />
      )}
    </div>
  );
}
