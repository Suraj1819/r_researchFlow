import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import { useAuth } from '../../features/auth/AuthContext';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const AlertCircle = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);

const AlertTriangle = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.3 3.5a2 2 0 0 1 3.4 0l8.2 14A2.3 2.3 0 0 1 20 21H4a2.3 2.3 0 0 1-1.9-3.5ZM11 8v6h2V8Zm1 8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
  </Icon>
);

const ArrowDownUp = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M7 2l5 5-1.5 1.5L8 6v13H6V6L3.5 8.5 2 7Zm9 3h2v13l2.5-2.5L22 17l-5 5-5-5 1.5-1.5L16 18Z" />
  </Icon>
);

const ArrowUpRight = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const CheckSquare = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm12 5-6.5 6.5L7 10l-1.5 1.5 5 5L18.5 8.5Z" />
  </Icon>
);

const CircleDot = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm0 5.75a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z" /></Icon>
);

const Clock3 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const Filter = (p) => (
  <Icon {...p}><path d="M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z" /></Icon>
);

const Flag = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 2h2v2h16l-3 5 3 5H5v8H3Z" />
  </Icon>
);

const Inbox = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 3h14l3 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6Zm1.5 2-2 7h4l1.5 3h4l1.5-3h4l-2-7Z" />
  </Icon>
);

const Layers = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z" />
  </Icon>
);

const ListChecks = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 5l2 2 3-4 1.5 1.5L5 10 1.5 6.5Zm8 1h11v2H11ZM3 15l2 2 3-4 1.5 1.5L5 20l-3.5-3.5Zm8 1h11v2H11Z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const RotateCcw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z" /></Icon>
);

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

const Target = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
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

const breadcrumbItems = [{ label: 'My Tasks', icon: CheckSquare }];
const pageClass = 'my-tasks-page w-full min-w-0 space-y-3 break-words pb-6 sm:space-y-5 sm:pb-8';

const layoutStyles = `
  .my-tasks-page {
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: my-tasks / inline-size;
    padding-block-start: 0.35rem;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }
  .task-card { border-radius: 18px; }
  @media (min-width: 640px) {
    .task-card { border-radius: 22px; }
  }
  .task-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @container my-tasks (min-width: 47rem) {
    .task-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
`;

const card =
  'task-card min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-full';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  orange: 'text-orange-600 dark:text-orange-300',
  violet: 'text-violet-600 dark:text-violet-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const buttonBase =
  'inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-zinc-300 bg-zinc-200 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
);

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm px-4 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15';

/* -------------------------------------------------------
   Status / Priority config
------------------------------------------------------- */

const STATUS = {
  todo: {
    label: 'To do',
    icon: CircleDot,
    tone: 'neutral',
    bar: 'bg-zinc-400 dark:bg-zinc-500',
  },
  in_progress: {
    label: 'In progress',
    icon: Clock3,
    tone: 'sky',
    bar: 'bg-zinc-500',
  },
  blocked: {
    label: 'Blocked',
    icon: AlertTriangle,
    tone: 'red',
    bar: 'bg-zinc-500',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    tone: 'emerald',
    bar: 'bg-zinc-500',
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
    'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300',
  today:
    'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300',
  soon:
    'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300',
  normal:
    'border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-white/10 dark:bg-white/10 dark:text-zinc-300',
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

function SelectFilter({ label, value, onChange, options, icon: Icon }) {
  return (
    <label className="relative block min-w-0">
      <span className={cn('mb-1.5 block text-xs font-medium', muted)}>{label}</span>
      <div className="relative">
        <Icon
          aria-hidden="true"
          size={16}
          className={cn('pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2', ICON.sky)}
        />
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(fieldClass, 'appearance-none pl-11 pr-10')}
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
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
        />
      </div>
    </label>
  );
}

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div className={cn(card, 'flex min-w-0 items-start justify-between gap-3 p-4')}>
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

function StatusBadge({ statusKey }) {
  const meta = STATUS[statusKey] || STATUS.todo;
  const Icon = meta.icon;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-white/10 dark:text-zinc-200">
      <Icon size={12} className={ICON[meta.tone]} />
      {meta.label}
    </span>
  );
}

function PriorityBadge({ priorityKey }) {
  const meta = PRIORITY[priorityKey] || PRIORITY.medium;

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium dark:border-white/10"
    >
      <Flag size={11} className={ICON[meta.tone]} />
      {meta.label}
    </span>
  );
}

function TaskCard({ task }) {
  const statusKey = normalizeStatus(task.status);
  const status = STATUS[statusKey] || STATUS.todo;
  const priorityKey = String(task.priority || 'medium').toLowerCase();
  const due = getDueInfo(task.due_date, statusKey);
  const projectName = task.project?.title || 'Project';
  const projectCode = task.project?.project_code;

  return (
    <Link
      to={`/app/projects/${task.project_id}?tab=tasks`}
      className={cn(
        card,
        'block min-w-0 p-3.5 sm:p-5 focus-within:ring-2 focus-within:ring-zinc-500/25 motion-reduce:transition-none',
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div className={cn(iconBox, 'mt-0.5 h-10 w-10', ICON[status.tone])}>
          <status.icon size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="break-words text-base font-semibold leading-6 text-zinc-900 dark:text-white">
              {task.title || 'Untitled task'}
            </h3>
            <PriorityBadge priorityKey={priorityKey} />
          </div>

          {task.description && (
            <p className={cn('mt-1.5 line-clamp-2 break-words text-sm leading-6', muted)}>
              {task.description}
            </p>
          )}

          <div className={cn('mt-3 flex min-w-0 items-center gap-2 text-sm', muted)}>
            <Target size={15} className={cn('shrink-0', ICON.violet)} />
            <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">
              {projectName}
            </span>
            {projectCode && (
              <span className="shrink-0 font-mono text-xs text-zinc-400">
                {projectCode}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-white/[0.06]">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge statusKey={statusKey} />

              {due && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium',
                    DUE_STYLE[due.tone],
                  )}
                >
                  <Clock3 size={12} />
                  {due.label}
                </span>
              )}
            </div>

            <ArrowUpRight
              size={16}
              className="shrink-0 text-zinc-400 "
            />
          </div>
        </div>
      </div>
    </Link>
  );
}

function EmptyState({ filtered = false, onClear }) {
  return (
    <div className={cn(card, 'border-dashed px-5 py-14 text-center sm:py-16')}>
      <div
        className={cn(
          iconBox,
          'mx-auto h-14 w-14 rounded-2xl',
          filtered ? ICON.sky : ICON.violet,
        )}
      >
        {filtered ? <Search size={25} /> : <CheckSquare size={25} />}
      </div>

      <h3 className="mt-4 font-semibold text-zinc-900 dark:text-white">
        {filtered ? 'No tasks match your filters' : 'No tasks assigned yet'}
      </h3>

      <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
        {filtered
          ? 'Try another search term or clear the filters to see your tasks.'
          : 'Tasks assigned to your account by your project team will appear here.'}
      </p>

      {filtered ? (
        <button type="button" onClick={onClear} className={cn(secondaryButton, 'mt-5')}>
          <RotateCcw size={15} />
          Clear filters
        </button>
      ) : (
        <Link to="/app/projects" className={cn(primaryButton, 'mt-5')}>
          Browse projects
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-white/10" />
          <div className="h-9 w-48 animate-pulse rounded bg-zinc-200 dark:bg-white/10" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
        </div>
        <div className="h-11 w-28 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
      </div>

      <div className="task-metrics hidden gap-3 md:grid md:gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className={cn(card, 'h-28 animate-pulse bg-zinc-50 dark:bg-zinc-800')}
          />
        ))}
      </div>

      <div className={cn(card, 'hidden h-56 animate-pulse md:block bg-zinc-50 dark:bg-zinc-800')} />

      <div className="grid gap-4 lg:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className={cn(card, 'h-40 animate-pulse bg-zinc-50 dark:bg-zinc-800')}
          />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

function TaskCompletion({ stats }) {
  const total = stats.total;
  const completion = total ? Math.round((stats.completed / total) * 100) : 0;
  const segments = [
    { key: 'completed', label: 'Completed', color: '#10b981' },
    { key: 'in_progress', label: 'In progress', color: '#0ea5e9' },
    { key: 'blocked', label: 'Blocked', color: '#ef4444' },
    { key: 'todo', label: 'To do / other', color: 'var(--pending-track)' },
  ];
  const remaining = total - stats.completed - stats.in_progress - stats.blocked;
  let offset = 0;
  const chart = segments.map((segment) => {
    const count = segment.key === 'todo' ? remaining : stats[segment.key];
    const width = total ? (count / total) * 100 : 0;
    const start = offset;
    offset += width;
    return { ...segment, count, width, start, end: offset };
  });
  const gradient = chart.filter(({ width }) => width > 0)
    .map(({ color, start, end }) => `${color} ${start}% ${end}%`).join(',');

  return (
    <section className={cn(card, 'hidden p-3.5 sm:p-5 md:block [--pending-track:#e4e4e7] dark:[--pending-track:#52525b]')} aria-labelledby="task-completion-title">
      <div className="mb-4">
        <h2 id="task-completion-title" className="font-semibold text-zinc-950 dark:text-white">Task completion</h2>
        <p className={cn('mt-1 text-xs sm:text-sm', muted)}>{stats.completed} of {total} completed</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-5">
        <div
          className="grid h-24 w-24 shrink-0 place-items-center rounded-full sm:h-28 sm:w-28"
          style={{ background: gradient ? `conic-gradient(${gradient})` : 'var(--pending-track)' }}
          role="img"
          aria-label={`${completion}% completed`}
        >
          <div className="grid h-[76%] w-[76%] place-items-center rounded-full bg-white text-xl font-semibold tabular-nums text-zinc-950 dark:bg-zinc-800 dark:text-white">
            {completion}%
          </div>
        </div>

        <div className="min-w-[9rem] flex-1">
          <div className="flex h-2.5 overflow-hidden rounded-full bg-[var(--pending-track)]" aria-hidden="true">
            {chart.map(({ key, width, color }) => (
              <span key={key} style={{ width: `${width}%`, backgroundColor: color }} />
            ))}
          </div>
          <ul className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
            {chart.map(({ key, label, count, color }) => (
              <li key={key} className={cn('flex items-center gap-2', muted)}>
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <span>{label}</span>
                <span className="font-semibold tabular-nums text-zinc-950 dark:text-white">{count}</span>
              </li>
            ))}
          </ul>
        </div>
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
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-[22px] border border-zinc-200 bg-white p-0 text-zinc-950 shadow-xl backdrop:bg-zinc-700/35 dark:backdrop:bg-zinc-900/50 dark:border-white/10 dark:bg-zinc-800 dark:text-white sm:rounded-[28px]"
    >
      <div className="flex items-start gap-3 border-b border-zinc-100 bg-zinc-50/75 p-4 dark:border-zinc-500/25 dark:bg-zinc-800 sm:p-5">
        <span className={cn(iconBox, 'h-11 w-11 rounded-full', ICON.red)}>
          <Trash2 size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="delete-tasks-title" className="text-lg font-semibold">
            Delete {count} {count === 1 ? 'task' : 'tasks'}?
          </h2>
          <p id="delete-tasks-description" className={cn('mt-1 text-sm leading-5', muted)}>
            This permanently deletes the selected tasks you created and assigned to yourself.
          </p>
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {error && (
          <p role="alert" className="break-words rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-800 dark:border-zinc-500/30 dark:bg-zinc-700/50 dark:text-zinc-200">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
          <button ref={cancelRef} type="button" onClick={onClose} disabled={pending} className={secondaryButton}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={cn(primaryButton, 'min-w-0 px-3')}
          >
            {pending && <Loader2 size={15} aria-hidden="true" className="shrink-0 motion-safe:animate-spin" />}
            {pending ? 'Deleting…' : error ? 'Retry delete' : 'Delete tasks'}
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

export default function MyTasksPage() {
  const pageRef = useRef(null);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [pendingDeleteIds, setPendingDeleteIds] = useState([]);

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
      .filter(Boolean).join(' ·')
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
          .join('')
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

  useEffect(() => {
    const desktopControls = window.matchMedia('(min-width: 768px)');

    function resetHiddenFilters(event) {
      if (event.matches) return;
      setSearch('');
      setStatusFilter('all');
      setPriorityFilter('all');
      setProjectFilter('all');
      setShowCompleted(true);
      setSort('due_asc');
    }

    desktopControls.addEventListener('change', resetHiddenFilters);
    return () => desktopControls.removeEventListener('change', resetHiddenFilters);
  }, []);

  if (isLoading) return <TaskSkeleton pageRef={pageRef} />;

  const dash = Boolean(isError);

  return (
    <div ref={pageRef} className={pageClass}>
      <style>{layoutStyles}</style>
      {/* Header */}
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={breadcrumbItems} />
      </div>
      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className={cn(iconBox, 'h-11 w-11 rounded-full sm:h-14 sm:w-14', ICON.violet)}>
              <ListChecks size={23} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">My Tasks</h1>
              <p className={cn('mt-1 text-sm leading-5 sm:leading-6', muted)}>
                Track assigned tasks and deadlines.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={refreshTasks} disabled={isFetching || bulkDelete.isPending} className={secondaryButton}>
              <RefreshCw size={15} aria-hidden="true" className={isFetching ? 'motion-safe:animate-spin' : ''} />
              {isFetching ? 'Refreshing…' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={openDeleteDialog}
              disabled={!deletableTaskIds.length || isFetching || bulkDelete.isPending}
              className={cn(secondaryButton, 'border-zinc-200 text-zinc-700 dark:border-zinc-500/30 dark:text-zinc-300')}
            >
              <Trash2 size={15} aria-hidden="true" />
              {bulkDelete.isPending ? 'Deleting…' : 'Delete all tasks'}
            </button>
          </div>
        </div>
      </section>

      {/* Error */}
      {isError && (
        <div className={cn(card, 'flex items-start gap-3 p-4 text-sm')}>
          <span className={cn(iconBox, 'h-9 w-9', ICON.red)}>
            <AlertCircle size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-900 dark:text-white">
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
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <section className="task-metrics hidden gap-3 md:grid md:gap-4">
        <StatCard
          label="Assigned to me"
          value={dash ? '—' : stats.total}
          hint="Across all projects"
          icon={Inbox}
          tone="sky"
        />
        <StatCard
          label="Active tasks"
          value={dash ? '—' : stats.active}
          hint={`${stats.todo} waiting to start`}
          icon={ListChecks}
          tone="violet"
        />
        <StatCard
          label="In progress"
          value={dash ? '—' : stats.in_progress}
          hint={`${stats.blocked} blocked`}
          icon={Clock3}
          tone="sky"
        />
        <StatCard
          label="Overdue"
          value={dash ? '—' : stats.overdue}
          hint={stats.overdue ? 'Needs your attention' : 'No overdue tasks'}
          icon={AlertTriangle}
          tone={stats.overdue ? 'red' : 'emerald'}
        />
      </section>

      {!dash && <TaskCompletion stats={stats} />}

      <nav aria-label="My Tasks navigation" className="hidden flex-wrap gap-2 md:flex">
        <a href="#task-filters" className={secondaryButton}><Filter size={15} aria-hidden="true" /> Filters</a>
        <a href="#your-tasks" className={secondaryButton}><ListChecks size={15} aria-hidden="true" /> Your tasks</a>
      </nav>

      {/* Filters */}
      <section id="task-filters" className={cn(card, 'hidden scroll-mt-20 space-y-4 p-4 sm:p-5 md:block')}>
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'h-9 w-9', ICON.sky)}>
            <Filter size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              Find a task
            </h2>
            <p className={cn('text-sm', muted)}>
              Search and filter tasks assigned to your account.
            </p>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-300 "
            >
              Clear all
            </button>
          )}
        </div>

        <div>
          <label htmlFor="task-search" className={cn('mb-1.5 block text-xs font-medium', muted)}>Search</label>
          <div className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-zinc-700 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200">
            <Search size={16} className="pointer-events-none shrink-0" />
            <input
              id="task-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks by title or project…"
              className="min-h-10 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-inherit outline-none placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm"
            />
          </div>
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

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-white/[0.06]">
          <label className={cn('inline-flex cursor-pointer items-center gap-2 text-sm', muted)}>
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(event) => setShowCompleted(event.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-400 dark:border-white/20 dark:bg-zinc-800"
            />
            <span className="text-zinc-600 dark:text-zinc-300">Show completed tasks</span>
          </label>

          <span className={cn('text-sm', muted)}>
            {filteredTasks.length} of {tasks.length} tasks
          </span>
        </div>
      </section>

      {/* Tasks list */}
      <section id="your-tasks" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'h-9 w-9', ICON.emerald)}>
            <ListChecks size={17} />
          </span>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
              Your tasks
            </h2>
            <p className={cn('text-sm', muted)}>
              {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>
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
                  <div className="flex items-center gap-2">
                    <span className={cn(iconBox, 'h-7 w-7', ICON[config.tone])}>
                      <StatusIcon size={14} />
                    </span>
                    <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                      {config.label}
                    </h2>
                    <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                      {groupTasks.length}
                    </span>
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
                  </div>

                  <div className="grid min-w-0 gap-4 lg:grid-cols-2">
                    {groupTasks.map((task) => (
                      <TaskCard key={task.id} task={task} />
                    ))}
                  </div>
                </div>
              );
            })}

            {filteredTasks.some((task) => !STATUS[normalizeStatus(task.status)]) && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className={cn(iconBox, 'h-7 w-7', ICON.neutral)}>
                    <Layers size={14} />
                  </span>
                  <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    Other statuses
                  </h2>
                  <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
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