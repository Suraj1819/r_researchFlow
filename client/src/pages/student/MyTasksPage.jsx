import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import { useAuth } from '../../features/auth/AuthContext';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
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

const AlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.05a1.1 1.1 0 0 0-2.2 0v4.4a1.1 1.1 0 0 0 2.2 0V7.3Zm-.1 9.55a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const AlertTriangle = solidIcon('M10.35 3.45a1.9 1.9 0 0 1 3.3 0l8.05 13.95A2.15 2.15 0 0 1 19.84 20.6H4.16a2.15 2.15 0 0 1-1.86-3.2l8.05-13.95Zm1.65 4.8a1 1 0 0 0-1 1v4.2a1 1 0 1 0 2 0V9.25a1 1 0 0 0-1-1Zm0 8.65a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3Z');
const ArrowDownUp = solidIcon('M7.5 2.5a1 1 0 0 1 1 1v13.09l2.2-2.2a1 1 0 1 1 1.4 1.42l-3.9 3.9a1 1 0 0 1-1.4 0l-3.9-3.9a1 1 0 1 1 1.4-1.42l2.2 2.2V3.5a1 1 0 0 1 1-1Zm9 19a1 1 0 0 1-1-1V7.41l-2.2 2.2a1 1 0 0 1-1.4-1.42l3.9-3.9a1 1 0 0 1 1.4 0l3.9 3.9a1 1 0 1 1-1.4 1.42l-2.2-2.2V20.5a1 1 0 0 1-1 1Z');
const ArrowUpRight = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const CheckSquare = solidIcon('M5.75 3h12.5A2.75 2.75 0 0 1 21 5.75v12.5A2.75 2.75 0 0 1 18.25 21H5.75A2.75 2.75 0 0 1 3 18.25V5.75A2.75 2.75 0 0 1 5.75 3Zm11.46 5.79a1 1 0 0 0-1.42-1.42L10.5 12.66l-2.29-2.3a1 1 0 0 0-1.42 1.42l3 3a1 1 0 0 0 1.42 0l6-6Z');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const CircleDot = solidIcon('M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm0 5.75a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const Clock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const FilterIcon = solidIcon('M3.75 5.25A1.25 1.25 0 0 1 5 4h14a1.25 1.25 0 0 1 .98 2.02L14.5 13v5.75a1.25 1.25 0 0 1-1.95 1.03l-2.5-1.67A1.25 1.25 0 0 1 9.5 17.07V13L4.02 6.02A1.25 1.25 0 0 1 3.75 5.25Z');
const Flag = solidIcon('M4.25 2.75a1 1 0 0 1 1 1V4.5h14.5a1 1 0 0 1 .8 1.6l-2.7 3.6 2.7 3.6a1 1 0 0 1-.8 1.6H5.25v5.35a1 1 0 1 1-2 0V3.75a1 1 0 0 1 1-1Z');
const Layers = solidIcon('M12 2.75a1 1 0 0 1 .45.11l9 4.5a1 1 0 0 1 0 1.78l-9 4.5a1 1 0 0 1-.9 0l-9-4.5a1 1 0 0 1 0-1.78l9-4.5a1 1 0 0 1 .45-.11Zm-8.26 9.85 7.81 3.9a1 1 0 0 0 .9 0l7.81-3.9 1.79.9-9 4.5a1 1 0 0 1-.9 0l-9-4.5 1.79-.9Zm0 4 7.81 3.9a1 1 0 0 0 .9 0l7.81-3.9 1.79.9-9 4.5a1 1 0 0 1-.9 0l-9-4.5 1.79-.9Z');
const ListChecks = solidIcon('M4.2 5.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 6a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Zm-8.3 8.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34Zm8.3 3.8a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Z');
const Loader2 = solidIcon('M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const RotateCcw = solidIcon('M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z');
const Search = solidIcon('M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3Zm0 2.5a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Z');
const Target = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm0 3.5a6.25 6.25 0 1 1 0 12.5 6.25 6.25 0 0 1 0-12.5Zm0 3.25a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
const Trash2 = solidIcon('M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const X = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');

/* -------------------------------------------------------
   Styles (Matched to Minimal Matte-Gray Rounded System)
------------------------------------------------------- */

const breadcrumbItems = [{ label: 'My Tasks', icon: CheckSquare }];
const pageClass =
  'my-tasks-page w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10';

const layoutStyles = `
  html {
    scroll-behavior: smooth;
    overscroll-behavior-y: none;
  }

  .my-tasks-page {
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: my-tasks / inline-size;
    padding-block-start: 0.35rem;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overscroll-behavior-y: contain;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .my-tasks-page .task-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .my-tasks-page .task-card { border-radius: 34px; }
  }

  .my-tasks-page .task-dialog { border-radius: 36px; }
  @media (min-width: 640px) {
    .my-tasks-page .task-dialog { border-radius: 40px; }
  }

  .my-tasks-page .task-icon { border-radius: 9999px; }

  .my-tasks-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .task-control) {
    border-radius: 9999px;
  }

  .my-tasks-page :is(button, a, select, input):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .my-tasks-page .task-field-with-icon {
    padding-inline-start: 2.75rem;
  }
`;

const card =
  'task-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'task-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  orange: 'text-orange-600 dark:text-orange-400',
  violet: 'text-indigo-600 dark:text-indigo-400',
  red: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-zinc-600 dark:text-zinc-300',
};

const buttonBase =
  'text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full task-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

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
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 sm:px-4',
);

const fieldClass =
  'task-control min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm px-4 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15';

/* -------------------------------------------------------
   Status / Priority config
------------------------------------------------------- */

const STATUS = {
  todo: {
    label: 'To do',
    icon: CircleDot,
    tone: 'amber',
  },
  in_progress: {
    label: 'In progress',
    icon: Clock3,
    tone: 'sky',
  },
  blocked: {
    label: 'Blocked',
    icon: AlertTriangle,
    tone: 'red',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    tone: 'emerald',
  },
};

const PRIORITY = {
  low: {
    label: 'Low',
    tone: 'neutral',
    rank: 4,
  },
  medium: {
    label: 'Medium',
    tone: 'sky',
    rank: 3,
  },
  high: {
    label: 'High',
    tone: 'amber',
    rank: 2,
  },
  urgent: {
    label: 'Urgent',
    tone: 'red',
    rank: 1,
  },
};

const DUE_STYLE = {
  overdue:
    'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300',
  today:
    'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300',
  soon:
    'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300',
  normal:
    'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
};

function normalizeStatus(status) {
  return String(status || 'todo').toLowerCase().trim().replace(/[\s-]+/g, '_');
}

function getDueInfo(date, status) {
  if (!date) return null;
  const due = new Date(date);
  if (Number.isNaN(due.getTime())) return null;

  if (normalizeStatus(status) === 'completed') {
    return { label: formatDate(date), tone: 'normal' };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const days = Math.round((dueDay - today) / 86400000);

  if (days < 0) {
    return {
      label: `${Math.abs(days)} day${days === -1 ? '' : 's'} overdue`,
      tone: 'overdue',
    };
  }

  if (days === 0) return { label: 'Due today', tone: 'today' };
  if (days === 1) return { label: 'Due tomorrow', tone: 'soon' };

  return {
    label: days <= 7 ? `Due in ${days} days` : formatDate(date),
    tone: days <= 7 ? 'soon' : 'normal',
  };
}

function isOverdue(task) {
  return getDueInfo(task.due_date, task.status)?.tone === 'overdue';
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function SelectFilter({ label, value, onChange, options, icon: IconComponent }) {
  return (
    <label className="relative block min-w-0">
      <span className={cn('mb-1.5 block text-xs font-semibold', muted)}>{label}</span>
      <div className="relative">
        <IconComponent
          aria-hidden="true"
          size={16}
          className={cn('pointer-events-none absolute left-4 top-1/2 -translate-y-1/2', ICON.sky)}
        />
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(fieldClass, 'task-field-with-icon appearance-none pr-10')}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ArrowDownUp
          aria-hidden="true"
          size={14}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
        />
      </div>
    </label>
  );
}

function StatusBadge({ statusKey }) {
  const meta = STATUS[statusKey] || STATUS.todo;
  const IconComponent = meta.icon;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
      <IconComponent size={12} className={ICON[meta.tone]} />
      <span>{meta.label}</span>
    </span>
  );
}

function PriorityBadge({ priorityKey }) {
  const meta = PRIORITY[priorityKey] || PRIORITY.medium;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
      <Flag size={11} className={ICON[meta.tone]} />
      <span>{meta.label}</span>
    </span>
  );
}

function TaskCard({ task }) {
  const statusKey = normalizeStatus(task.status);
  const status = STATUS[statusKey] || STATUS.todo;
  const StatusIcon = status.icon;
  const priorityKey = String(task.priority || 'medium').toLowerCase();
  const due = getDueInfo(task.due_date, statusKey);
  const projectName = task.project?.title || 'Project';
  const projectCode = task.project?.project_code;

  return (
    <Link
      to={`/app/projects/${task.project_id}?tab=tasks`}
      className={cn(
        card,
        'block min-w-0 p-4 sm:p-6 focus-within:ring-2 focus-within:ring-zinc-500/25 motion-reduce:transition-none',
      )}
    >
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
          <StatusIcon size={18} className={ICON[status.tone]} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="break-words text-sm font-bold leading-6 text-zinc-950 dark:text-white sm:text-base">
              {task.title || 'Untitled task'}
            </h3>
            <PriorityBadge priorityKey={priorityKey} />
          </div>

          {task.description && (
            <p className={cn('mt-1.5 line-clamp-2 break-words text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
              {task.description}
            </p>
          )}

          <div className={cn('mt-3 flex min-w-0 items-center gap-2 text-xs sm:text-sm', muted)}>
            <span className={cn(iconBox, 'h-7 w-7')}>
              <Target size={14} className={ICON.violet} />
            </span>
            <span className="truncate font-semibold text-zinc-800 dark:text-zinc-200">
              {projectName}
            </span>
            {projectCode && (
              <span className="shrink-0 font-mono text-xs text-zinc-400">
                {projectCode}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge statusKey={statusKey} />

              {due && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium',
                    DUE_STYLE[due.tone],
                  )}
                >
                  <Clock3 size={12} className={ICON.sky} />
                  <span>{due.label}</span>
                </span>
              )}
            </div>

            <span className={cn(iconBox, 'h-8 w-8')}>
              <ArrowUpRight size={15} className={ICON.neutral} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function EmptyState({ filtered = false, onClear }) {
  return (
    <div className={cn(card, 'border-dashed px-5 py-12 text-center sm:py-16')}>
      <div className={cn(iconBox, 'mx-auto h-14 w-14')}>
        {filtered ? (
          <Search size={22} className={ICON.sky} />
        ) : (
          <CheckSquare size={22} className={ICON.violet} />
        )}
      </div>

      <h3 className="mt-4 text-base font-bold text-zinc-950 dark:text-white sm:text-lg">
        {filtered ? 'No tasks match your filters' : 'No tasks assigned yet'}
      </h3>

      <p className={cn('mx-auto mt-2 max-w-md text-xs leading-6 sm:text-sm', muted)}>
        {filtered
          ? 'Try another search term or clear the filters to see your tasks.'
          : 'Tasks assigned to your account by your project team will appear here.'}
      </p>

      {filtered ? (
        <button type="button" onClick={onClear} className={cn(secondaryButton, 'mt-5')}>
          <RotateCcw size={15} className={ICON.neutral} />
          <span>Clear filters</span>
        </button>
      ) : (
        <Link to="/app/projects" className={cn(primaryButton, 'mt-5')}>
          <span>Browse projects</span>
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}

function TaskSkeleton({ pageRef }) {
  return (
    <div ref={pageRef} className={pageClass}>
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={breadcrumbItems} />
      </div>

      <div className={cn(card, 'animate-pulse p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-5 w-36 rounded-full bg-zinc-100 dark:bg-zinc-800" />
              <div className="h-3.5 w-56 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:flex">
            <div className="h-11 w-28 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-11 w-32 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={cn(card, 'h-44 animate-pulse p-5')} />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Progress & Delete Dialog
------------------------------------------------------- */

function TaskCompletion({ stats }) {
  const total = stats.total;
  const completion = total ? Math.round((stats.completed / total) * 100) : 0;
  const todoCount = Math.max(0, total - stats.completed - stats.in_progress);

  const items = [
    { key: 'completed', label: 'Completed', count: stats.completed, color: '#10b981' },
    { key: 'in_progress', label: 'In progress', count: stats.in_progress, color: '#0ea5e9' },
    { key: 'todo', label: 'To do', count: todoCount, color: '#f59e0b' },
  ];

  return (
    <section
      className={cn(
        card,
        'p-4 sm:p-6 [--pending-track:#e4e4e7] dark:[--pending-track:#3f3f46]',
      )}
      aria-labelledby="task-completion-title"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'h-10 w-10')}>
            <CheckCircle2 size={18} className={ICON.emerald} />
          </span>
          <div>
            <h2 id="task-completion-title" className="text-base font-bold text-zinc-950 dark:text-white">
              Task progress
            </h2>
            <p className={cn('text-xs sm:text-sm', muted)}>
              {stats.completed} of {total} completed
            </p>
          </div>
        </div>

        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold tabular-nums text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
          {completion}%
        </span>
      </div>

      <div className="space-y-3">
        <div
          className="flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--pending-track)]"
          aria-hidden="true"
        >
          {total > 0 &&
            items.map(({ key, count, color }) => {
              const width = (count / total) * 100;
              if (width <= 0) return null;
              return (
                <span
                  key={key}
                  style={{ width: `${width}%`, backgroundColor: color }}
                  className="h-full transition-all duration-300"
                />
              );
            })}
        </div>

        <ul className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3 sm:gap-2.5">
          {items.map(({ key, label, count, color }) => (
            <li
              key={key}
              className="flex items-center justify-between gap-2 rounded-full bg-zinc-50 px-3.5 py-2 dark:bg-zinc-800/70"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className={cn('truncate font-medium', muted)}>{label}</span>
              </span>
              <span className="font-bold tabular-nums text-zinc-950 dark:text-white">
                {count}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function DeleteTasksDialog({ count, pending, error, onClose, onConfirm }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const isOpen = count > 0;

  useEffect(() => {
    if (!isOpen) return undefined;

    const dialog = dialogRef.current;
    dialog.showModal();
    cancelRef.current?.focus();
    return () => dialog.close();
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-tasks-title"
      aria-describedby="delete-tasks-description"
      aria-busy={pending}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      style={{ borderRadius: '38px' }}
      className="task-dialog fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto border border-zinc-200/90 bg-white p-6 text-zinc-950 shadow-2xl backdrop:bg-zinc-950/45 backdrop:backdrop-blur-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-white sm:p-7"
    >
      <div className="flex flex-col items-center gap-3.5 text-center sm:flex-row sm:items-start sm:text-left">
        <span className={cn(iconBox, 'h-12 w-12')}>
          <Trash2 size={19} className={ICON.red} />
        </span>
        <div className="min-w-0">
          <h2 id="delete-tasks-title" className="text-lg font-bold">
            Delete {count} {count === 1 ? 'task' : 'tasks'}?
          </h2>
          <p id="delete-tasks-description" className={cn('mt-1 text-sm leading-5', muted)}>
            This permanently deletes the selected tasks you created and assigned to yourself.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {error && (
          <p
            role="alert"
            className="break-words rounded-[24px] border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={pending}
            className={secondaryButton}
          >
            <span>Cancel</span>
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={primaryButton}
          >
            {pending && <Loader2 size={15} className="animate-spin" />}
            <span>
              {pending ? 'Deleting...' : error ? 'Retry delete' : 'Delete tasks'}
            </span>
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

/* -------------------------------------------------------
   Main Page
------------------------------------------------------- */

export default function MyTasksPage() {
  const pageRef = useRef(null);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [pendingDeleteIds, setPendingDeleteIds] = useState([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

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

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: api.listMyTasks,
  });

  const tasks = Array.isArray(data?.tasks)
    ? data.tasks
    : Array.isArray(data)
      ? data
      : [];

  const deletableTaskIds = tasks
    .filter((task) => user?.id && task.assigned_to === user.id && task.created_by === user.id)
    .map((task) => task.id)
    .filter(Boolean);

  const bulkDelete = useMutation({
    mutationFn: async (taskIds) => {
      if (typeof api.deleteMyTasks !== 'function') {
        throw new Error('Task deletion is unavailable in this version. Update client/src/lib/api.js.');
      }

      const result = await api.deleteMyTasks(taskIds);
      if (!Number.isInteger(result?.deleted_count)) {
        throw new Error('The delete endpoint returned an unexpected response. Expected a JSON deleted_count.');
      }
      return result;
    },
    onSuccess: async ({ deleted_count: deletedCount }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['my-tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['student-dashboard-tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['progress'] }),
      ]);
      if (deletedCount) {
        toast.success(`${deletedCount} ${deletedCount === 1 ? 'task' : 'tasks'} deleted.`);
      } else {
        toast.info('No matching tasks were available to delete.');
      }
      setPendingDeleteIds([]);
    },
  });

  const deleteError = bulkDelete.error;
  const deleteErrorDetails = deleteError
    ? [deleteError.status ? `HTTP ${deleteError.status}` : null, deleteError.code, deleteError.message]
        .filter(Boolean)
        .join(' · ')
    : '';

  function openDeleteDialog() {
    if (!deletableTaskIds.length || bulkDelete.isPending) return;
    bulkDelete.reset();
    setPendingDeleteIds(deletableTaskIds);
  }

  async function refreshTasks() {
    const result = await refetch({ cancelRefetch: false });
    if (result.isError) toast.error('Could not refresh your tasks.');
  }

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [sort, setSort] = useState('due_asc');
  const [showCompleted, setShowCompleted] = useState(true);

  const stats = useMemo(() => {
    const result = {
      total: tasks.length,
      todo: 0,
      in_progress: 0,
      blocked: 0,
      completed: 0,
      overdue: 0,
    };

    tasks.forEach((task) => {
      const status = normalizeStatus(task.status);
      if (Object.hasOwn(result, status)) {
        result[status] += 1;
      }
      if (isOverdue(task)) result.overdue += 1;
    });

    result.active = result.total - result.completed;
    return result;
  }, [tasks]);

  const projects = useMemo(() => {
    const projectMap = new Map();

    tasks.forEach((task) => {
      if (!task.project_id) return;
      if (!projectMap.has(task.project_id)) {
        projectMap.set(task.project_id, {
          id: task.project_id,
          title: task.project?.title || 'Project',
          code: task.project?.project_code || '',
        });
      }
    });

    return [...projectMap.values()];
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = tasks.filter((task) => {
      const status = normalizeStatus(task.status);
      const priority = String(task.priority || 'medium').toLowerCase();

      if (!showCompleted && status === 'completed') return false;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (priorityFilter !== 'all' && priority !== priorityFilter) return false;
      if (projectFilter !== 'all' && String(task.project_id) !== projectFilter) {
        return false;
      }

      if (query) {
        const searchable = [
          task.title,
          task.description,
          task.project?.title,
          task.project?.project_code,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!searchable.includes(query)) return false;
      }

      return true;
    });

    const dueTime = (task) => {
      if (!task.due_date) return null;
      const time = new Date(task.due_date).getTime();
      return Number.isNaN(time) ? null : time;
    };

    const createdTime = (task) => {
      if (!task.created_at) return 0;
      const time = new Date(task.created_at).getTime();
      return Number.isNaN(time) ? 0 : time;
    };

    return result.sort((a, b) => {
      if (sort === 'priority_desc') {
        return (
          (PRIORITY[String(a.priority || 'medium').toLowerCase()]?.rank || 3) -
          (PRIORITY[String(b.priority || 'medium').toLowerCase()]?.rank || 3)
        );
      }

      if (sort === 'created_desc') return createdTime(b) - createdTime(a);
      if (sort === 'created_asc') return createdTime(a) - createdTime(b);

      const aDue = dueTime(a);
      const bDue = dueTime(b);

      if (aDue === null && bDue === null) return 0;
      if (aDue === null) return 1;
      if (bDue === null) return -1;

      return sort === 'due_desc' ? bDue - aDue : aDue - bDue;
    });
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    projectFilter,
    sort,
    showCompleted,
  ]);

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    projectFilter !== 'all' ||
    !showCompleted ||
    sort !== 'due_asc';

  function clearFilters() {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setProjectFilter('all');
    setShowCompleted(true);
    setSort('due_asc');
  }

  if (isLoading) return <TaskSkeleton pageRef={pageRef} />;

  const dash = Boolean(isError);

  return (
    <div ref={pageRef} className={pageClass}>
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={breadcrumbItems} />
      </div>

      {/* Header */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-11 w-11 sm:h-14 sm:w-14')}>
              <ListChecks size={22} className={ICON.violet} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('text-xs font-semibold', muted)}>Workspace</span>
                {!dash && stats.active > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
                    <CircleDot size={8} className={ICON.sky} />
                    <span>{stats.active} active</span>
                  </span>
                )}
              </div>

              <h1 className="mt-1 break-words text-xl font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl">
                My Tasks
              </h1>

              <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
                Track assigned tasks and deadlines.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refreshTasks}
              disabled={isFetching || bulkDelete.isPending}
              aria-busy={isFetching}
              className={cn(secondaryButton, 'w-full sm:w-auto')}
            >
              {isFetching ? (
                <Loader2 size={15} className={cn('animate-spin', ICON.neutral)} />
              ) : (
                <RefreshCw size={15} className={ICON.neutral} />
              )}
              <span>{isFetching ? 'Refreshing' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={openDeleteDialog}
              disabled={!deletableTaskIds.length || isFetching || bulkDelete.isPending}
              className={cn(dangerButton, 'w-full sm:w-auto')}
            >
              {bulkDelete.isPending ? (
                <Loader2 size={15} className={cn('animate-spin', ICON.neutral)} />
              ) : (
                <Trash2 size={15} className={ICON.neutral} />
              )}
              <span>{bulkDelete.isPending ? 'Deleting...' : 'Delete all tasks'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Error */}
      {isError && (
        <div className={cn(card, 'flex items-start gap-3 p-4 text-sm sm:p-5')}>
          <span className={cn(iconBox, 'h-10 w-10')}>
            <AlertCircle size={18} className={ICON.red} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-zinc-950 dark:text-white">
              Unable to load your tasks
            </p>
            <p className={cn('mt-1 break-words', muted)}>
              {error?.message || 'Something went wrong while loading tasks.'}
            </p>
            <button
              type="button"
              onClick={refreshTasks}
              disabled={isFetching}
              className={cn(secondaryButton, 'mt-3 min-h-9 text-xs')}
            >
              <RotateCcw size={13} className={isFetching ? 'animate-spin' : ''} />
              <span>Try again</span>
            </button>
          </div>
        </div>
      )}

      {/* Progress Bar Card */}
      {!dash && <TaskCompletion stats={stats} />}

      {/* Search + Right-side Filter Button & Expandable Filter Drawer */}
      <section className={cn(card, 'p-3.5 sm:p-5')} aria-label="Search and filter tasks">
        <div className="flex items-center gap-2.5">
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-500 dark:text-zinc-400">
              <Search size={16} className={ICON.neutral} />
            </span>
            <input
              id="task-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="task-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-4 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => setFilterDrawerOpen((prev) => !prev)}
            aria-expanded={filterDrawerOpen}
            aria-controls="my-tasks-filter-panel"
            className={cn(
              secondaryButton,
              'shrink-0 px-3.5 sm:px-4',
              (filterDrawerOpen || hasFilters) &&
                'border-zinc-400 bg-zinc-100 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white',
            )}
          >
            <FilterIcon size={15} className={ICON.neutral} />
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

        {hasFilters && (
          <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs">
            <span className={muted}>
              Showing{' '}
              <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                {filteredTasks.length}
              </strong>{' '}
              of {tasks.length} tasks
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
            >
              Clear all
            </button>
          </div>
        )}

        {filterDrawerOpen && (
          <div
            id="my-tasks-filter-panel"
            className="mt-3.5 space-y-4 rounded-[24px] border border-zinc-200/80 bg-zinc-50/80 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/40 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                Filter &amp; sort tasks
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

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <SelectFilter
                label="Status"
                icon={CircleDot}
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: 'all', label: 'All statuses' },
                  ...Object.entries(STATUS).map(([value, item]) => ({
                    value,
                    label: item.label,
                  })),
                ]}
              />

              <SelectFilter
                label="Priority"
                icon={Flag}
                value={priorityFilter}
                onChange={setPriorityFilter}
                options={[
                  { value: 'all', label: 'All priorities' },
                  ...Object.entries(PRIORITY).map(([value, item]) => ({
                    value,
                    label: item.label,
                  })),
                ]}
              />

              <SelectFilter
                label="Project"
                icon={Target}
                value={projectFilter}
                onChange={setProjectFilter}
                options={[
                  { value: 'all', label: 'All projects' },
                  ...projects.map((project) => ({
                    value: String(project.id),
                    label: project.code || project.title,
                  })),
                ]}
              />

              <SelectFilter
                label="Sort tasks"
                icon={ArrowDownUp}
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'due_asc', label: 'Nearest due date' },
                  { value: 'due_desc', label: 'Furthest due date' },
                  { value: 'priority_desc', label: 'Highest priority' },
                  { value: 'created_desc', label: 'Recently created' },
                  { value: 'created_asc', label: 'Oldest first' },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 pt-3.5 dark:border-zinc-700/60">
              <label className={cn('inline-flex cursor-pointer items-center gap-2 text-xs font-medium sm:text-sm', muted)}>
                <input
                  type="checkbox"
                  checked={showCompleted}
                  onChange={(event) => setShowCompleted(event.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-400 dark:border-zinc-600 dark:bg-zinc-800"
                />
                <span className="text-zinc-700 dark:text-zinc-300">Show completed tasks</span>
              </label>

              <span className={cn('text-xs font-medium', muted)}>
                {filteredTasks.length} of {tasks.length} tasks
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Tasks list */}
      <section id="your-tasks" className="scroll-mt-20 space-y-4">
        <div className="flex flex-col items-center justify-center gap-1 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
            <span className={cn(iconBox, 'h-9 w-9')}>
              <ListChecks size={17} className={ICON.emerald} />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                Your tasks
              </h2>
              <p className={cn('text-xs sm:text-sm', muted)}>
                {filteredTasks.length} of {tasks.length} tasks
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-zinc-200">
            <CheckSquare size={13} className={ICON.violet} />
            <span>
              {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
            </span>
          </span>
        </div>

        {!isError && tasks.length === 0 ? (
          <EmptyState />
        ) : !isError && filteredTasks.length === 0 ? (
          <EmptyState filtered onClear={clearFilters} />
        ) : !isError ? (
          <div className="space-y-6">
            {Object.entries(STATUS).map(([statusKey, config]) => {
              const groupTasks = filteredTasks.filter(
                (task) => normalizeStatus(task.status) === statusKey,
              );

              if (!groupTasks.length) return null;
              const StatusIcon = config.icon;

              return (
                <div key={statusKey} className="space-y-3">
                  <div className="flex items-center justify-center gap-2 sm:justify-start">
                    <span className={cn(iconBox, 'h-8 w-8')}>
                      <StatusIcon size={14} className={ICON[config.tone]} />
                    </span>
                    <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                      {config.label}
                    </h3>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {groupTasks.length}
                    </span>
                    <div className="hidden h-px flex-1 bg-zinc-200 dark:bg-zinc-800 sm:block" />
                  </div>

                  <div className="grid min-w-0 gap-3.5 sm:gap-4 lg:grid-cols-2">
                    {groupTasks.map((task) => (
                      <TaskCard key={task.id} task={task} />
                    ))}
                  </div>
                </div>
              );
            })}

            {filteredTasks.some((task) => !STATUS[normalizeStatus(task.status)]) && (
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2 sm:justify-start">
                  <span className={cn(iconBox, 'h-8 w-8')}>
                    <Layers size={14} className={ICON.neutral} />
                  </span>
                  <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    Other statuses
                  </h3>
                  <div className="hidden h-px flex-1 bg-zinc-200 dark:bg-zinc-800 sm:block" />
                </div>

                <div className="grid gap-3.5 sm:gap-4 lg:grid-cols-2">
                  {filteredTasks
                    .filter((task) => !STATUS[normalizeStatus(task.status)])
                    .map((task) => (
                      <TaskCard key={task.id} task={task} />
                    ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </section>

      <DeleteTasksDialog
        count={pendingDeleteIds.length}
        pending={bulkDelete.isPending}
        error={deleteErrorDetails}
        onClose={() => setPendingDeleteIds([])}
        onConfirm={() => {
          if (pendingDeleteIds.length && !bulkDelete.isPending) bulkDelete.mutate(pendingDeleteIds);
        }}
      />
    </div>
  );
}