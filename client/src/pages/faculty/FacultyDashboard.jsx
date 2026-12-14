import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../features/auth/AuthContext';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

function Icon({ children, size = 16, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

const Activity = (p) => (
  <Icon {...p}>
    <path d="M3 13h3.6l2.4-6.4 4.1 10.8 2.6-6.4H21v2h-3.9l-4 9.6-4.1-10.8-1 3.2H3v-2Z" />
  </Icon>
);

const AlertCircle = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
    />
  </Icon>
);

const ArrowRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z" />
  </Icon>
);

const ArrowUpRight = (p) => (
  <Icon {...p}>
    <path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" />
  </Icon>
);

const BookOpen = (p) => (
  <Icon {...p}>
    <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3H11v17H4.5A1.5 1.5 0 0 1 3 18.5v-14ZM13 3h6.5A1.5 1.5 0 0 1 21 4.5v14a1.5 1.5 0 0 1-1.5 1.5H13V3Z" />
  </Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z"
    />
  </Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z"
    />
  </Icon>
);

const ChevronDown = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M6.5 9.5 12 15l5.5-5.5-1.4-1.4L12 12.2 7.9 8.1Z" />
  </Icon>
);

const ChevronRight = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M9.5 6.5 15 12l-5.5 5.5-1.4-1.4L12.2 12 8.1 7.9Z" />
  </Icon>
);

const ChevronUp = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M6.5 14.5 12 9l5.5 5.5-1.4 1.4L12 11.8l-4.1 4.1Z" />
  </Icon>
);

const ClipboardCheck = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M9 2h6l1 3h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Zm6.7 9.3a1 1 0 0 0-1.4-1.4L11 13.2l-1.3-1.3a1 1 0 0 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4Z"
    />
  </Icon>
);

const Clock3 = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z"
    />
  </Icon>
);

const Code2 = (p) => (
  <Icon {...p}>
    <path d="M8.7 7.3a1 1 0 0 0-1.4-1.4l-5 5a1 1 0 0 0 0 1.4l5 5a1 1 0 0 0 1.4-1.4L4.4 12l4.3-4.7Zm6.6 0 4.3 4.7-4.3 4.7a1 1 0 0 0 1.4 1.4l5-5a1 1 0 0 0 0-1.4l-5-5a1 1 0 0 0-1.4 1.4Z" />
  </Icon>
);

const FileText = (props) => (
  <Icon {...props}>
    <path
      fillRule="evenodd"
      d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z"
    />
  </Icon>
);

const Filter = (p) => (
  <Icon {...p}>
    <path d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .8 1.6L15 13.3V19a1 1 0 0 1-.55.9l-4 2A1 1 0 0 1 9 21v-7.7L3.2 5.6A1 1 0 0 1 3 5Z" />
  </Icon>
);

const Flag = (p) => (
  <Icon {...p}>
    <path d="M5 3a1 1 0 0 1 1 1v1h12.5a1 1 0 0 1 .8 1.6L17 10l2.3 3.4a1 1 0 0 1-.8 1.6H6v6a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1Z" />
  </Icon>
);

const FolderKanban = (p) => (
  <Icon {...p}>
    <path d="M3 5a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm4 4v7h2V9H7Zm4 0v5h2V9h-2Zm4 0v8h2V9h-2Z" />
  </Icon>
);

const FolderPlus = (p) => (
  <Icon {...p}>
    <path d="M3 5a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm8 5v2H9v2h2v2h2v-2h2v-2h-2v-2h-2Z" />
  </Icon>
);

const GraduationCap = (p) => (
  <Icon {...p}>
    <path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" />
  </Icon>
);

const Hash = (p) => (
  <Icon {...p}>
    <path d="M9.5 3 8.8 8H4v2h4.5l-.6 4H3v2h4.6L7 21h2l.7-5h4l-.7 5h2l.7-5H20v-2h-4l.6-4H21V8h-4.1l.6-5h-2l-.7 5h-4l.7-5h-2Zm1.1 7h4l-.6 4h-4l.6-4Z" />
  </Icon>
);

const Inbox = (p) => (
  <Icon {...p}>
    <path d="M4 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4Zm2 0v9h3.5l1.2 2h2.6l1.2-2H18V4H6Z" />
  </Icon>
);

const Layers3 = (p) => (
  <Icon {...p}>
    <path d="M12 3 2 8l10 5 10-5-10-5Zm0 12.2L4.2 11.3 2 12.4l10 5 10-5-2.2-1.1L12 15.2Zm0 4L4.2 15.3 2 16.4l10 5 10-5-2.2-1.1L12 19.2Z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const MessageSquare = (p) => (
  <Icon {...p}>
    <path d="M4 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-4 4V4Z" />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}>
    <path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" />
  </Icon>
);

const Search = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z"
    />
  </Icon>
);

const ShieldCheck = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z"
    />
  </Icon>
);

const TrendingUp = (p) => (
  <Icon {...p}>
    <path d="M15 5h6v6h-2V8.4l-6.3 6.3-3.7-3.7-5.3 5.3-1.4-1.4L9 8.2l3.7 3.7L17.6 7H15V5Z" />
  </Icon>
);

const UserRound = (p) => (
  <Icon {...p}>
    <path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" />
  </Icon>
);

const Users = (p) => (
  <Icon {...p}>
    <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
  </Icon>
);

/* ------------------------------------------------------------------ */
/* Design tokens (MeetingRoomDetailsPage के समान neutral zinc palette)  */
/* ------------------------------------------------------------------ */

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
    padding-inline: clamp(0.2rem, 1%, 1rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-wizard-page :is(a, button, input:not(.faculty-queue-search), select, textarea):focus-visible,
  [data-faculty-dialog] :is(a, button, input, select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .faculty-wizard-page .faculty-queue-search,
  .faculty-wizard-page .faculty-queue-search:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }

  .faculty-projects { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 32rem) {
    .faculty-projects { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .faculty-metrics { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 22rem) {
    .faculty-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 58rem) {
    .faculty-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  .faculty-insights {
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  }
`;

const BRAND = {
  name: 'ProjectHub',
};

const card =
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 sm:rounded-[22px]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-zinc-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-zinc-600';

const insetSurface =
  'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50/80 dark:border-zinc-700/60 dark:bg-zinc-900/40';

const muted = 'text-zinc-600 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border-zinc-300 bg-zinc-200 text-zinc-950 hover:bg-zinc-300 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white dark:hover:bg-zinc-600',
);

const secondaryButton = cn(
  buttonBase,
  'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/70',
);

/* ------------------------------------------------------------------ */
/* Status                                                             */
/* ------------------------------------------------------------------ */

const STATUS = {
  submitted: {
    label: 'Submitted',
    dot: 'bg-zinc-400 dark:bg-zinc-400',
    bar: 'bg-zinc-400 dark:bg-zinc-400',
    icon: FileText,
  },
  under_review: {
    label: 'Under review',
    dot: 'bg-zinc-600 dark:bg-zinc-300',
    bar: 'bg-zinc-600 dark:bg-zinc-300',
    icon: Clock3,
  },
  changes_requested: {
    label: 'Changes requested',
    dot: 'bg-zinc-500 dark:bg-zinc-400',
    bar: 'bg-zinc-500 dark:bg-zinc-400',
    icon: AlertCircle,
  },
  approved: {
    label: 'Approved',
    dot: 'bg-zinc-900 dark:bg-white',
    bar: 'bg-zinc-900 dark:bg-white',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    dot: 'bg-zinc-500 dark:bg-zinc-500',
    bar: 'bg-zinc-500 dark:bg-zinc-500',
    icon: AlertCircle,
  },
};

function StatusBadge({ status }) {
  const item = STATUS[status];
  const label = item?.label || String(status || 'Pending').replaceAll('_', ' ');

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 rounded-full', item?.dot || 'bg-zinc-500 dark:bg-zinc-400')}
      />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Small UI helpers                                                   */
/* ------------------------------------------------------------------ */

function SegmentedBar({ segments, total }) {
  const visible = segments.filter((s) => s.count > 0);

  return (
    <div>
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
        role="img"
        aria-label={segments.map((s) => `${s.label}: ${s.count}`).join(', ')}
      >
        {total > 0 &&
          visible.map((s) => (
            <div
              key={s.key}
              title={`${s.label}: ${s.count}`}
              className={cn('h-full transition-[width] duration-500 motion-reduce:transition-none', s.bar)}
              style={{ width: `${(s.count / total) * 100}%` }}
            />
          ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        {segments.map((s) => (
          <li key={s.key} className="flex min-w-0 items-center justify-between gap-2">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span className={cn('h-2 w-2 shrink-0 rounded-full', s.bar)} />
              <span className={cn('truncate', muted)}>{s.label}</span>
            </span>
            <span className="font-semibold tabular-nums text-zinc-950 dark:text-white">{s.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProgressRing({ percent, label = 'Approval rate', size = 64, stroke = 6 }) {
  const value = Math.min(100, Math.max(0, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <span
      className="relative inline-flex shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${Math.round(value)}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-zinc-700"
        />
        {value > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - value / 100)}
            className="stroke-zinc-800 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-zinc-200"
          />
        )}
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 grid place-items-center font-semibold tabular-nums text-zinc-800 dark:text-zinc-200',
          size < 48 ? 'text-[10px]' : 'text-sm',
        )}
      >
        {Math.round(value)}%
      </span>
    </span>
  );
}

function SectionCard({ title, description, action, children, className = '', bodyClassName = '', icon: Icon }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}>
      <div
        className={cn(
          'flex flex-wrap items-start justify-between gap-2 border-b px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5',
          insetSurface,
        )}
      >
        <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9')}>
              <Icon aria-hidden="true" size={16} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className={cn('text-sm sm:text-base', heading)}>{title}</h2>
            {description && (
              <p className={cn('mt-0.5 text-[11px] leading-4 sm:text-[13px] sm:leading-5', muted)}>{description}</p>
            )}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn('flex-1 p-3.5 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <article className={cn(card, cardHover, 'flex min-w-0 flex-col p-3.5 sm:p-5')}>
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className={cn('text-xs font-medium sm:text-sm', muted)}>{title}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:mt-2 sm:text-3xl">
            {value}
          </p>
        </div>
        <div className={cn(iconBox, 'h-8 w-8 sm:h-10 sm:w-10')}>
          <Icon size={16} />
        </div>
      </div>
      {description && (
        <p className={cn('mt-2 hidden text-xs leading-5 sm:mt-3 sm:block', muted)}>{description}</p>
      )}
    </article>
  );
}

function InsightCard({ label, value, detail, icon: Icon, to }) {
  const body = (
    <article className={cn(card, cardHover, 'flex h-full min-w-0 flex-col p-3.5 sm:p-4')}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={cn('text-xs font-medium leading-4 sm:text-[13px]', muted)}>{label}</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-white">
            {value}
          </p>
        </div>
        <div className={cn(iconBox, 'h-9 w-9')}>
          <Icon size={16} />
        </div>
      </div>
      {detail && <p className={cn('mt-2 hidden min-h-8 text-xs leading-4 sm:block', muted)}>{detail}</p>}
    </article>
  );

  return to ? (
    <Link
      to={to}
      className="block h-full rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 sm:rounded-[22px]"
    >
      {body}
    </Link>
  ) : (
    body
  );
}

function EmptyState({ icon: Icon = FolderKanban, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
      <div className={cn(iconBox, 'h-12 w-12')}>
        <Icon size={21} />
      </div>
      <h3 className={cn('mt-4 text-sm', heading)}>{title}</h3>
      <p className={cn('mt-1 max-w-sm text-sm leading-6', muted)}>{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Project helpers                                                    */
/* ------------------------------------------------------------------ */

function getProjectTitle(project) {
  return project.title || project.name || 'Untitled project';
}

function getStudentName(project) {
  return (
    project.student_name ||
    project.creator?.full_name ||
    project.creator?.name ||
    project.created_by_name ||
    'Student details unavailable'
  );
}

function getMembers(project) {
  const members = project.members || project.project_members || [];
  return members.filter((member) => !member.membership_status || member.membership_status === 'active');
}

function getMemberName(member) {
  return (
    member.student?.full_name ||
    member.profile?.full_name ||
    member.full_name ||
    member.student_name ||
    member.name ||
    'Unnamed member'
  );
}

function getTechnologies(project) {
  const technologies = project.technologies || project.project_technologies || [];
  return technologies
    .map((item) => {
      if (typeof item === 'string') return item;
      return item.technology?.name || item.technology_name || item.name || null;
    })
    .filter(Boolean);
}

function getStage(project) {
  return project.stage?.name || project.stage || null;
}

function getCategory(project) {
  return project.category?.name || project.category_name || project.project_type || null;
}

function DetailItem({ icon: Icon, label, value }) {
  if (value === null || value === undefined || value === '') return null;

  return (
    <div className={cn('flex min-w-0 items-start gap-2.5 rounded-[16px] border p-3', subtleSurface)}>
      <span className={cn(iconBox, 'h-8 w-8')}>
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <p className={cn('text-[10px] font-semibold uppercase tracking-[0.08em]', muted)}>{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-zinc-800 dark:text-zinc-200">{value}</p>
      </div>
    </div>
  );
}

const REVIEW_STAGES = ['Received', 'Faculty review', 'Decision'];
const REVIEW_STAGE_BY_STATUS = new Map([
  ['submitted', 1],
  ['under_review', 2],
  ['changes_requested', 2],
  ['approved', 3],
  ['rejected', 3],
]);

function ReviewStages({ status }) {
  const stage = REVIEW_STAGE_BY_STATUS.get(status);
  if (!stage) return null;

  return (
    <div className={cn('mt-4 rounded-[16px] border p-3', subtleSurface)}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className={heading}>Review workflow</p>
        <StatusBadge status={status} />
      </div>
      <ol className="grid grid-cols-3 gap-2" aria-label="Review stages">
        {REVIEW_STAGES.map((label, index) => {
          const current = index + 1 === stage;
          const reached = index + 1 <= stage;
          const Icon = current ? STATUS[status].icon : CheckCircle2;
          return (
            <li key={label} aria-current={current ? 'step' : undefined} className="relative min-w-0 space-y-1">
              {index < REVIEW_STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-5 right-0 top-2.5 h-px',
                    index + 1 < stage ? 'bg-zinc-600 dark:bg-zinc-300' : 'bg-zinc-200 dark:bg-zinc-700',
                  )}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'relative inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold',
                  reached
                    ? 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900'
                    : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300',
                )}
              >
                {reached ? <Icon size={12} /> : index + 1}
              </span>
              <span className={cn('block break-words text-xs leading-4', current ? heading : muted)}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function RecentDecisions({ projects }) {
  const getDate = (project) => project.latest_rejection?.created_at || project.updated_at;
  const latest = [...projects]
    .sort((a, b) => (Date.parse(getDate(b)) || 0) - (Date.parse(getDate(a)) || 0))
    .slice(0, 3);

  if (!latest.length) return null;

  return (
    <SectionCard title="Recent decisions" icon={ClipboardCheck}>
      <ol className="ml-2 space-y-3 border-l border-zinc-200 dark:border-zinc-700">
        {latest.map((project) => (
          <li key={project.id} className="relative pl-4">
            <span
              aria-hidden="true"
              className={cn('absolute -left-1 top-2 h-2 w-2 rounded-full', STATUS[project.status].dot)}
            />
            <Link
              to={`/faculty/reviews/${encodeURIComponent(project.id)}`}
              className="group block rounded-[16px] px-2.5 py-2 transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:hover:bg-zinc-700/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className={cn('break-words text-sm', heading)}>{getProjectTitle(project)}</h3>
                  {getDate(project) && (
                    <p className={cn('mt-0.5 text-xs', muted)}>
                      {project.latest_rejection?.created_at ? 'Reviewed' : 'Updated'} {formatDate(getDate(project))}
                    </p>
                  )}
                </div>
                <StatusBadge status={project.status} />
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5"
                />
              </div>
              {project.latest_rejection?.overall_comment && (
                <p className={cn('mt-1 line-clamp-2 break-words text-xs', muted)}>
                  {project.latest_rejection.overall_comment}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}

function RejectedProjectCard({ project }) {
  const title = getProjectTitle(project);
  const feedback = project.latest_rejection;
  const message = feedback?.overall_comment?.trim();

  return (
    <Link
      to={`/faculty/reviews/${project.id}`}
      className={cn(
        card,
        cardHover,
        'group flex min-w-0 flex-col gap-3 p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 sm:p-5',
      )}
    >
      <div className="flex items-start gap-3">
        <span className={cn(iconBox, 'h-9 w-9')}>
          <AlertCircle size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className={cn('break-words text-sm sm:text-base', heading)}>{title}</h3>
          <p className={cn('mt-0.5 text-xs', muted)}>{getStudentName(project)}</p>
        </div>
        <StatusBadge status="rejected" />
      </div>
      <div className={cn('rounded-[16px] border border-l-4 border-l-zinc-500 p-3 dark:border-l-zinc-400', subtleSurface)}>
        <p className={cn('text-xs font-semibold', heading)}>Rejection feedback</p>
        <p className={cn('mt-1 line-clamp-4 whitespace-pre-line break-words text-sm leading-6', muted)}>
          {message || 'No message recorded.'}
        </p>
      </div>
      <ReviewStages status="rejected" />
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs">
        {feedback?.created_at && <span className={muted}>{formatDate(feedback.created_at)}</span>}
        <span className="ml-auto inline-flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200">
          View review <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

function ProjectCard({ project }) {
  const [expanded, setExpanded] = useState(false);
  const [teamExpanded, setTeamExpanded] = useState(false);

  const members = getMembers(project);
  const technologies = getTechnologies(project);
  const title = getProjectTitle(project);
  const studentName = getStudentName(project);
  const category = getCategory(project);
  const stage = getStage(project);
  const description = project.short_description || project.description || project.problem_statement || '';
  const submittedDate = project.submitted_at || project.created_at || null;
  const leader = members.find((member) => member.team_role === 'leader' || member.role === 'leader');
  const memberCount = project.member_count ?? project.active_member_count ?? (members.length || null);

  return (
    <article className={cn(card, cardHover, 'group flex min-w-0 flex-col overflow-hidden')}>
      <Link
        to={`/faculty/reviews/${project.id}`}
        className="flex min-w-0 flex-1 flex-col outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-500"
        aria-label={`Open project review for ${title}`}
      >
        <div className={cn('flex items-center justify-between gap-2 border-b px-3.5 py-3 sm:gap-3 sm:px-5 sm:py-3.5', insetSurface)}>
          <span className={cn(iconBox, 'h-9 w-9')}>
            <FolderKanban size={16} />
          </span>
          <ArrowUpRight
            size={15}
            className="shrink-0 text-zinc-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:group-hover:text-white"
          />
        </div>

        <div className="flex flex-1 flex-col p-3.5 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5 sm:mb-2 sm:gap-2">
                {project.project_code && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                    <Hash size={11} />
                    {project.project_code}
                  </span>
                )}
                {category && (
                  <span className="hidden items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-700/70 dark:text-zinc-300 sm:inline-flex">
                    {category}
                  </span>
                )}
              </div>
              <h3 className={cn('break-words text-sm sm:text-base', heading)}>{title}</h3>
              <p className={cn('mt-1 text-xs sm:text-sm', muted)}>
                Submitted by <span className="font-medium text-zinc-800 dark:text-zinc-200">{studentName}</span>
              </p>
            </div>
            <StatusBadge status={project.status} />
          </div>

          {description ? (
            <div className="hidden sm:block">
              <p className={cn('mt-3 line-clamp-2 text-sm leading-6', muted)}>{description}</p>
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-1.5 text-xs sm:mt-4 sm:gap-2">
            {submittedDate && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 font-medium text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200">
                <CalendarDays size={12} />
                {formatDate(submittedDate)}
              </span>
            )}
            {memberCount != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 font-medium text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200">
                <Users size={12} />
                {memberCount} {Number(memberCount) === 1 ? 'member' : 'members'}
              </span>
            )}
            {stage && (
              <span className="hidden items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 font-medium text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200 sm:inline-flex">
                <Layers3 size={12} />
                {stage}
              </span>
            )}
          </div>

          <div className="hidden sm:block">
            <ReviewStages status={project.status} />
          </div>

          <div className="mt-4 hidden space-y-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-700/60 sm:block">
            <DetailItem
              icon={GraduationCap}
              label="Team leader"
              value={leader ? getMemberName(leader) : project.team_leader_name}
            />
            <DetailItem icon={Layers3} label="Category" value={category} />
            <DetailItem
              icon={Users}
              label="Team size"
              value={
                memberCount != null
                  ? `${memberCount} active ${Number(memberCount) === 1 ? 'member' : 'members'}`
                  : null
              }
            />
            <DetailItem
              icon={Clock3}
              label="Revision"
              value={project.current_revision ? `Revision ${project.current_revision}` : null}
            />
          </div>

          {technologies.length > 0 && (
            <div className="mt-4 hidden sm:block">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <Code2 size={14} className="text-zinc-500" />
                Technology stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {technologies.slice(0, expanded ? technologies.length : 6).map((technology, index) => (
                  <span
                    key={`${technology}-${index}`}
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    {technology}
                  </span>
                ))}
                {!expanded && technologies.length > 6 && (
                  <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-700 dark:text-zinc-300">
                    +{technologies.length - 6} more
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="mt-5 hidden items-center justify-between border-t border-zinc-100 pt-4 text-sm dark:border-zinc-700/60 sm:flex">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">Open project review</span>
            <ArrowRight
              size={15}
              className="text-zinc-400 transition group-hover:translate-x-1 group-hover:text-zinc-900 dark:group-hover:text-white"
            />
          </div>
        </div>
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50/80 px-3.5 py-2.5 dark:border-zinc-700/60 dark:bg-zinc-900/30 sm:gap-3 sm:px-5 sm:py-3">
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {expanded ? 'Less' : 'Details'}
          </button>
          {members.length > 0 && (
            <button
              type="button"
              onClick={() => setTeamExpanded((value) => !value)}
              aria-expanded={teamExpanded}
              className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}
            >
              <Users size={13} />
              Team ({members.length})
            </button>
          )}
        </div>
        <Link
          to={`/faculty/reviews/${project.id}`}
          className={cn(primaryButton, 'min-h-9 w-full px-3.5 text-xs sm:w-auto')}
        >
          Review
          <ArrowUpRight size={13} />
        </Link>
      </div>

      {teamExpanded && members.length > 0 && (
        <div className="border-t border-zinc-100 px-3.5 py-3 dark:border-zinc-700/60 sm:px-5 sm:py-4">
          <div className="grid gap-2 sm:grid-cols-2">
            {members.map((member, index) => (
              <div
                key={member.id || member.student_id || index}
                className={cn('flex min-w-0 items-center gap-3 rounded-[16px] border p-3', subtleSurface)}
              >
                <span className={cn(iconBox, 'h-9 w-9')}>
                  <UserRound size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {getMemberName(member)}
                  </p>
                  <p className={cn('mt-0.5 text-[10px] capitalize', muted)}>
                    {(member.team_role || member.role || 'member').replaceAll('_', ' ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {expanded && (
        <div className="border-t border-zinc-100 px-3.5 py-3 dark:border-zinc-700/60 sm:px-5 sm:py-4">
          <div className={cn('rounded-[18px] border p-3.5 sm:p-4', subtleSurface)}>
            <div className="mb-3 flex items-center gap-2">
              <BookOpen size={14} className="text-zinc-500" />
              <h4 className={cn('text-xs', heading)}>Additional project information</h4>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <DetailItem icon={FileText} label="Project type" value={project.project_type} />
              <DetailItem
                icon={CalendarDays}
                label="Submission date"
                value={submittedDate ? formatDate(submittedDate) : null}
              />
              <DetailItem icon={UserRound} label="Created by" value={studentName} />
              <DetailItem
                icon={ClipboardCheck}
                label="Revision"
                value={project.current_revision ?? null}
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Main                                                               */
/* ------------------------------------------------------------------ */

export default function FacultyDashboard() {
  const { user, role } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['review-queue', 'all'],
    queryFn: () => api.getReviewQueue('all'),
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  const {
    data: groupsRes,
    isLoading: groupsLoading,
    error: groupsError,
    refetch: refetchGroups,
  } = useQuery({
    queryKey: ['groups'],
    queryFn: api.listGroups,
  });

  const publishGroup = useMutation({
    mutationFn: (id) => api.updateGroup(id, { is_published: true }),
    onSuccess: async ({ group }) => {
      queryClient.setQueryData(['groups'], (previous) =>
        previous
          ? {
              ...previous,
              groups: previous.groups.map((item) => (item.id === group.id ? { ...item, ...group } : item)),
            }
          : previous,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['groups'] }),
        queryClient.invalidateQueries({ queryKey: ['group', group.id] }),
      ]);
      toast.success('Group published');
    },
    onError: (err) => toast.error(err.message || 'Unable to publish group'),
  });

  const projects = useMemo(() => data?.projects || [], [data]);
  const groups = groupsRes?.groups || [];

  const submitted = projects.filter((project) => project.status === 'submitted');
  const underReview = projects.filter((project) => project.status === 'under_review');
  const changesRequested = projects.filter((project) => project.status === 'changes_requested');
  const approved = projects.filter((project) => project.status === 'approved');
  const rejected = projects.filter((project) => project.status === 'rejected');

  const approvalRate = projects.length ? Math.round((approved.length / projects.length) * 100) : 0;
  const pendingAction = submitted.length + underReview.length + changesRequested.length;
  const publishedGroups = groups.filter((g) => g.is_published === true).length;

  const statusBreakdown = useMemo(
    () => [
      { key: 'submitted', label: 'Submitted', count: submitted.length },
      { key: 'under_review', label: 'Under review', count: underReview.length },
      { key: 'changes_requested', label: 'Changes requested', count: changesRequested.length },
      { key: 'approved', label: 'Approved', count: approved.length },
      { key: 'rejected', label: 'Rejected', count: rejected.length },
    ],
    [submitted.length, underReview.length, changesRequested.length, approved.length, rejected.length],
  );

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;

      const searchable = [
        project.title,
        project.name,
        project.project_code,
        project.student_name,
        project.creator?.full_name,
        project.group_name,
        project.short_description,
        project.description,
        project.category?.name,
        project.category_name,
        project.project_type,
        getStage(project),
        ...getTechnologies(project),
        ...getMembers(project).map(getMemberName),
      ];

      const matchesSearch = !term || searchable.some((value) => String(value || '').toLowerCase().includes(term));

      return matchesStatus && matchesSearch;
    });
  }, [projects, search, statusFilter]);

  const insightItems = [
    {
      label: 'Needs attention',
      value: pendingAction,
      detail: 'Submitted, reviewing or changes',
      icon: Flag,
    },
    {
      label: 'Approval rate',
      value: `${approvalRate}%`,
      detail: `${approved.length} of ${projects.length} approved`,
      icon: TrendingUp,
    },
    {
      label: 'Submission groups',
      value: groups.length,
      detail: `${publishedGroups} published`,
      icon: Users,
      to: '/faculty/groups',
    },
    {
      label: 'In review now',
      value: underReview.length,
      detail: 'Currently being assessed',
      icon: Clock3,
    },
    {
      label: 'Rejected',
      value: rejected.length,
      detail: 'Not approved by faculty',
      icon: AlertCircle,
    },
  ];

  const applyStatusFilter = (key) => {
    setStatusFilter(key);
    setSearch('');
    requestAnimationFrame(() => {
      document.getElementById('review-queue')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const quickLinks = [
    { to: '/faculty/groups/new', icon: FolderPlus, title: 'New group', description: 'Create a submission group' },
    { to: '/faculty/groups', icon: Users, title: 'All groups', description: 'Browse cohort groups' },
    { to: '/faculty/meetings', icon: CalendarDays, title: 'Meetings', description: 'Schedule supervision' },
    { to: '/faculty/meetings?tab=messages', icon: MessageSquare, title: 'Messages', description: 'Student conversations' },
  ];

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-20 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title="Dashboard" icon={Activity} />
      </div>

      {/* Hero (MeetingRoomDetailsPage के header card जैसा layout) */}
      <section className={cn(card, 'overflow-hidden')}>
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
              <span className={cn(iconBox, 'h-11 w-11 sm:h-14 sm:w-14')}>
                <GraduationCap size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <h1
                  className={cn(
                    'min-w-0 break-words text-lg leading-snug sm:text-3xl sm:leading-tight',
                    heading,
                  )}
                >
                  Faculty review dashboard
                </h1>
                <p className={cn('mt-1 text-sm leading-6', muted)}>
                  {isLoading
                    ? 'Loading the review queue…'
                    : error
                    ? 'Unable to load the review queue.'
                    : pendingAction > 0
                    ? `${pendingAction} submission${pendingAction === 1 ? '' : 's'} need faculty attention.`
                    : 'Queue is clear — no pending reviews right now.'}
                </p>
              </div>
            </div>

            {data && !error && (
              <div className="flex flex-wrap items-center gap-2 pl-14 sm:pl-0">
                <StatusBadge status={pendingAction > 0 ? 'under_review' : 'approved'} />
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-zinc-500 dark:bg-zinc-400" />
                  {projects.length} total
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60 sm:px-6">
          <div className="flex flex-wrap gap-2">
            <Link to="/faculty/groups" className={secondaryButton}>
              <Users size={15} aria-hidden="true" />
              All groups
            </Link>
            <Link to="/faculty/meetings" className={secondaryButton}>
              <CalendarDays size={15} aria-hidden="true" />
              Meetings
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                refetch();
                refetchGroups();
              }}
              disabled={isFetching}
              className={secondaryButton}
            >
              <RefreshCw size={15} aria-hidden="true" className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>
            <Link to="/faculty/groups/new" className={primaryButton}>
              <FolderPlus size={15} aria-hidden="true" />
              New group
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <RecentDecisions projects={[...approved, ...rejected]} />

      {/* Metrics */}
      <section id="statistics" className="faculty-metrics hidden gap-3 scroll-mt-24 sm:grid sm:gap-4">
        <StatCard
          title="Total submissions"
          value={data ? projects.length : '—'}
          description={data ? `${approved.length} approved · ${pendingAction} need action` : 'Review queue summary'}
          icon={FileText}
        />
        <StatCard
          title="Awaiting review"
          value={data ? submitted.length : '—'}
          description="New submissions to evaluate"
          icon={Inbox}
        />
        <StatCard
          title="Under review"
          value={data ? underReview.length : '—'}
          description="Currently being assessed"
          icon={Activity}
        />
        <StatCard
          title="Changes requested"
          value={data ? changesRequested.length : '—'}
          description="Waiting for student updates"
          icon={AlertCircle}
        />
      </section>

      <section className="hidden min-w-0 gap-4 sm:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        <SectionCard title="Approval rate" icon={ShieldCheck}>
          <div className="flex flex-wrap items-center gap-3">
            {data && <ProgressRing percent={approvalRate} size={64} stroke={5} />}
            <div>
              <p className={cn('text-sm', heading)}>
                {data ? `${approved.length} of ${projects.length} approved` : 'Review queue unavailable'}
              </p>
              {data && (
                <p className={cn('mt-1 text-xs', muted)}>
                  {pendingAction} need action · {rejected.length} rejected
                </p>
              )}
            </div>
          </div>
          {data && (
            <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
              <p className={cn('mb-2 text-xs', heading)}>Pipeline distribution</p>
              <SegmentedBar
                total={projects.length}
                segments={statusBreakdown.map((item) => ({ ...item, bar: STATUS[item.key].bar }))}
              />
            </div>
          )}
        </SectionCard>

        <SectionCard title="Workspace insights" icon={Activity}>
          <div className="faculty-insights grid items-stretch gap-3">
            {insightItems.map((item) => (
              <InsightCard key={item.label} {...item} />
            ))}
          </div>
        </SectionCard>
      </section>

      {/* Status breakdown + quick actions */}
      <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <SectionCard
          title="Status breakdown"
          icon={Layers3}
          description="How submissions are distributed across the review pipeline."
        >
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60 sm:space-y-3 sm:divide-y-0">
            {statusBreakdown.map((item) => {
              const share = projects.length ? (item.count / projects.length) * 100 : 0;
              const isDecision = item.key === 'approved' || item.key === 'rejected';
              const selected = statusFilter === item.key;
              const Icon = STATUS[item.key].icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => applyStatusFilter(item.key)}
                  aria-controls="review-queue"
                  aria-pressed={selected}
                  className={cn(
                    'group flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-full px-2.5 py-2 text-left transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:hover:bg-zinc-700/40 sm:border sm:border-zinc-200 sm:px-3.5 sm:dark:border-zinc-700/60',
                    cardHover,
                    selected && 'border-zinc-400 bg-zinc-100/80 dark:border-zinc-500 dark:bg-zinc-700/60',
                  )}
                >
                  {isDecision && data ? (
                    <ProgressRing percent={share} label={`${item.label} share`} size={38} stroke={3} />
                  ) : (
                    <span className={cn(iconBox, 'h-9 w-9')}>
                      <Icon size={15} aria-hidden="true" />
                    </span>
                  )}
                  <span className={cn('min-w-0 flex-1 break-words text-xs sm:text-sm', heading)}>{item.label}</span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">
                    {data ? item.count : '—'}
                    {!isDecision && data && (
                      <span className={cn('ml-1.5 text-xs font-normal', muted)}>{Math.round(share)}%</span>
                    )}
                  </span>
                  <ArrowRight
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 text-zinc-400 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                  />
                </button>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Quick actions"
          icon={FolderPlus}
          className="hidden sm:flex"
          description="Jump to common faculty tools."
        >
          <div className="grid gap-3">
            {quickLinks.map(({ to, icon: Icon, title, description }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  card,
                  cardHover,
                  'group flex min-w-0 items-center gap-3 rounded-[20px] p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500',
                )}
              >
                <div className={cn(iconBox, 'h-9 w-9')}>
                  <Icon size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn('text-sm', heading)}>{title}</p>
                  <p className={cn('mt-0.5 hidden text-xs leading-5 sm:block', muted)}>{description}</p>
                </div>
                <ChevronRight
                  size={16}
                  className="shrink-0 text-zinc-400 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                />
              </Link>
            ))}
          </div>
        </SectionCard>
      </section>

      {/* Review queue */}
      <section id="review-queue" className="scroll-mt-24 space-y-4">
        <SectionCard
          title="Review queue"
          icon={ClipboardCheck}
          description="Search submissions, filter by status, and open projects for review."
          action={
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className={cn(secondaryButton, 'min-h-10 px-3 text-sm')}
            >
              <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
              Refresh list
            </button>
          }
          bodyClassName="p-0"
        >
          <div>
            <div className="border-b border-zinc-100 p-4 dark:border-zinc-700/60 sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <label className="flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-full border border-zinc-300 bg-white px-4 text-zinc-700 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 lg:max-w-md">
                  <Search size={16} aria-hidden="true" className="pointer-events-none shrink-0 text-zinc-500" />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search projects, students, technologies..."
                    aria-label="Search projects"
                    className="faculty-queue-search min-h-10 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-inherit placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm"
                  />
                </label>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', muted)}>
                    <Filter size={14} />
                    Filter status
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="Filter projects by status"
                    className="min-h-11 min-w-44 rounded-full border border-zinc-300 bg-white px-4 text-sm text-zinc-800 outline-none focus:border-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    <option value="all">All statuses</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under review</option>
                    <option value="changes_requested">Changes requested</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  {(search || statusFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setStatusFilter('all');
                      }}
                      className={cn(secondaryButton, 'min-h-10 px-3 text-xs')}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p role="status" className={cn('text-xs tabular-nums', muted)}>
                  Showing{' '}
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">{filteredProjects.length}</span> of{' '}
                  {projects.length} submissions
                </p>
                <div className={cn('hidden flex-wrap items-center gap-3 text-xs sm:flex', muted)}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                    {submitted.length} submitted
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-600 dark:bg-zinc-300" />
                    {underReview.length} under review
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-white" />
                    {approved.length} approved
                  </span>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className={cn('flex min-h-48 items-center justify-center gap-3 text-sm', muted)}>
                <Loader2 size={19} className="animate-spin text-zinc-500" />
                Loading submissions...
              </div>
            ) : error ? (
              <EmptyState
                icon={AlertCircle}
                title="Unable to load submissions"
                description={error.message || 'Check your connection and try again.'}
                action={
                  <button type="button" onClick={() => refetch()} className={primaryButton}>
                    Try again
                  </button>
                }
              />
            ) : filteredProjects.length === 0 ? (
              <EmptyState
                icon={FileText}
                title={projects.length === 0 ? 'No submissions yet' : 'No matching projects'}
                description={
                  projects.length === 0
                    ? 'Student submissions will appear here when they are ready for review.'
                    : 'Try another search term or choose a different status.'
                }
                action={
                  projects.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setStatusFilter('all');
                      }}
                      className={secondaryButton}
                    >
                      Reset filters
                    </button>
                  ) : null
                }
              />
            ) : (
              <>
                <ul
                  className="divide-y divide-zinc-100 dark:divide-zinc-700/60 sm:hidden"
                  aria-label="Projects in review queue"
                >
                  {filteredProjects.map((project) => (
                    <li key={project.id}>
                      <Link
                        to={`/faculty/reviews/${encodeURIComponent(project.id)}`}
                        className="flex flex-wrap items-center gap-2.5 px-3.5 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-700/40"
                      >
                        <div className="min-w-0 flex-1">
                          <p className={cn('break-words text-sm', heading)}>{getProjectTitle(project)}</p>
                          <p className={cn('mt-0.5 break-words text-xs', muted)}>{getStudentName(project)}</p>
                        </div>
                        <StatusBadge status={project.status} />
                        <ArrowRight size={14} aria-hidden="true" className="shrink-0 text-zinc-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="faculty-projects hidden items-stretch gap-4 bg-zinc-50/70 p-4 dark:bg-zinc-900/30 sm:grid sm:p-5">
                  {filteredProjects.map((project) =>
                    project.status === 'rejected' ? (
                      <RejectedProjectCard key={project.id} project={project} />
                    ) : (
                      <ProjectCard key={project.id} project={project} />
                    ),
                  )}
                </div>
              </>
            )}
          </div>
        </SectionCard>
      </section>

      {/* Submission progress */}
      <section id="submission-overview" className="hidden scroll-mt-24 sm:block">
        <SectionCard
          title="Submission progress"
          icon={TrendingUp}
          description="A quick summary of approved projects and current workflow."
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className={cn(iconBox, 'h-10 w-10')}>
                <CheckCircle2 size={18} />
              </span>
              <div>
                <h3 className={cn('text-sm', heading)}>Approved projects</h3>
                <p className={cn('mt-1 text-xs leading-5', muted)}>
                  Projects currently marked as approved in your review queue.
                </p>
              </div>
            </div>

            <p className="text-2xl font-semibold tabular-nums text-zinc-950 dark:text-white">
              {approved.length}
              <span className={cn('ml-1 text-sm font-normal', muted)}>/ {projects.length}</span>
            </p>
          </div>

          <p className={cn('mt-3 text-xs', muted)}>{data ? `${approvalRate}% approved` : '—'}</p>

          <div className="mt-5 hidden gap-3 sm:grid sm:grid-cols-3">
            {[
              { label: 'Submitted', value: submitted.length },
              { label: 'Under review', value: underReview.length },
              { label: 'Changes requested', value: changesRequested.length },
            ].map((item) => {
              const share = projects.length ? Math.round((item.value / projects.length) * 100) : 0;
              return (
                <div key={item.label} className={cn('rounded-[18px] border p-4', subtleSurface)}>
                  <p className={cn('text-xs font-medium', muted)}>{item.label}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-950 dark:text-white">{item.value}</p>
                  <p className={cn('mt-1 text-xs', muted)}>{share}% of submissions</p>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </section>

      <Link to="/faculty/groups" className={cn(secondaryButton, 'w-full sm:hidden')}>
        <Users size={15} aria-hidden="true" /> View groups
      </Link>

      {/* Groups */}
      <section id="submission-groups" className="hidden scroll-mt-24 space-y-4 sm:block">
        <SectionCard
          title="Submission groups"
          icon={Users}
          description="Groups available to your faculty account."
          action={
            <Link to="/faculty/groups" className={cn(primaryButton, 'min-h-10 px-4')}>
              View groups
              <ArrowRight size={15} />
            </Link>
          }
        >
          {groupsLoading ? (
            <div className={cn('flex min-h-32 items-center justify-center gap-3 text-sm', muted)}>
              <Loader2 size={18} className="animate-spin text-zinc-500" />
              Loading groups...
            </div>
          ) : groupsError ? (
            <EmptyState
              icon={AlertCircle}
              title="Unable to load groups"
              description={groupsError.message || 'Please try again.'}
              action={
                <button type="button" onClick={() => refetchGroups()} className={secondaryButton}>
                  Try again
                </button>
              }
            />
          ) : groups.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No submission groups"
              description="Create a group to organise student submissions."
              action={
                <Link to="/faculty/groups/new" className={primaryButton}>
                  <FolderPlus size={15} />
                  Create group
                </Link>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {groups.slice(0, 6).map((group, index) => {
                  const isDraft = group.is_published !== true;
                  const coordinator = group.coordinator_name || group.creator?.full_name;
                  const deadline = group.submission_deadline ? formatDate(group.submission_deadline) : null;
                  const meta = [
                    { icon: Layers3, label: 'Branch', value: group.branch },
                    { icon: GraduationCap, label: 'Semester', value: group.semester ? `Semester ${group.semester}` : null },
                    { icon: UserRound, label: 'Coordinator', value: coordinator },
                    { icon: CalendarDays, label: 'Deadline', value: deadline },
                  ].filter((item) => item.value);

                  const canPublish =
                    isDraft &&
                    user &&
                    (group.created_by === user.id || ['admin', 'coordinator'].includes(role));
                  const publishing = publishGroup.isPending && publishGroup.variables === group.id;

                  return (
                    <article
                      key={group.id}
                      className={cn(
                        card,
                        cardHover,
                        'min-w-0 flex-col p-4 sm:p-5',
                        index >= 3 ? 'hidden sm:flex' : 'flex',
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <span className={cn(iconBox, 'h-10 w-10')}>
                          <Users size={18} aria-hidden="true" />
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              isDraft ? 'bg-zinc-400' : 'bg-zinc-900 dark:bg-white',
                            )}
                          />
                          {isDraft ? 'Draft' : 'Published'}
                        </span>
                      </div>
                      <h3 className={cn('mt-3 break-words text-base', heading)}>
                        {group.title || group.name || 'Untitled group'}
                      </h3>
                      <p className={cn('mt-1 text-xs', muted)}>
                        {isDraft ? 'Hidden from students' : 'Visible to matching students'}
                      </p>
                      {group.description && (
                        <p className={cn('mt-2 hidden text-sm leading-5 sm:line-clamp-2', muted)}>{group.description}</p>
                      )}
                      {meta.length > 0 && (
                        <dl className={cn('mt-4 hidden grid-cols-2 gap-3 rounded-[16px] border p-3 sm:grid', subtleSurface)}>
                          {meta.map(({ icon: MetaIcon, label, value }) => (
                            <div key={label} className="min-w-0">
                              <dt className={cn('flex items-center gap-1.5 text-xs', muted)}>
                                <MetaIcon size={13} aria-hidden="true" /> {label}
                              </dt>
                              <dd className={cn('mt-1 break-words text-sm', heading)}>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      <div className="mt-auto flex flex-wrap gap-2 pt-4">
                        <Link
                          to={`/faculty/groups/${group.id}`}
                          className={cn(secondaryButton, 'flex-1 whitespace-nowrap')}
                        >
                          Open group <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                        {canPublish && (
                          <button
                            type="button"
                            disabled={publishGroup.isPending}
                            onClick={() => publishGroup.mutate(group.id)}
                            className={cn(primaryButton, 'flex-1')}
                          >
                            {publishing && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
                            {publishing ? 'Publishing…' : 'Publish'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {groups.length > 6 && (
                <div className="mt-5 flex justify-center">
                  <Link to="/faculty/groups" className={secondaryButton}>
                    View all {groups.length} groups
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </>
          )}
        </SectionCard>
      </section>

      <footer className={cn(card, 'flex flex-col gap-2 p-4 text-xs sm:flex-row sm:items-center sm:justify-between', muted)}>
        <span className="inline-flex items-center gap-2">
          <GraduationCap size={15} className="text-zinc-500" />
          {BRAND.name} · Faculty workspace
        </span>
        <span>Project review and submission management</span>
      </footer>
    </div>
  );
}
