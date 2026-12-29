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

const TASK_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = TASK_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-task-glyph shrink-0',className)}
        style={{display:'inline-grid',width:size,height:size,gridTemplate:'100% / 100%',verticalAlign:'middle',...style}}>
        {status !== 'error' && <img src={url} alt="" draggable={false} width={size} height={size}
          onLoad={() => setStatus('loaded')} onError={() => setStatus('error')}
          style={{gridArea:'1 / 1',width:'100%',height:'100%',opacity:0,pointerEvents:'none'}} />}
        {status === 'loaded' ? <span style={{gridArea:'1 / 1',width:'100%',height:'100%',backgroundColor:'currentColor',
          mask: 'url("' + url + '") center / contain no-repeat', WebkitMask: 'url("' + url + '") center / contain no-repeat',transform:'scale(1.10)'}}/>
          : <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{gridArea:'1 / 1'}}><path d={path} fillRule={rule} clipRule={rule}/>{accent && <path d={accent} fillRule="evenodd" clipRule="evenodd" opacity=".48"/>}</svg>}
      </span>
    );
  };
}

const AlertCircle = solidIcon('rf-alert.png', 'M12 2.1a9.9 9.9 0 1 0 0 19.8 9.9 9.9 0 0 0 0-19.8Zm-1.4 5.8a1.4 1.4 0 1 1 2.8 0v4.7a1.4 1.4 0 0 1-2.8 0Zm1.4 7.1a1.45 1.45 0 1 1 0 2.9 1.45 1.45 0 0 1 0-2.9Z', 'evenodd', '');
const AlertTriangle = solidIcon('rf-warning.png', 'M10.2 3.45a2.08 2.08 0 0 1 3.6 0l9.05 15.7A1.95 1.95 0 0 1 21.16 22H2.84a1.95 1.95 0 0 1-1.69-2.85Zm.45 5.9v4.4a1.35 1.35 0 1 0 2.7 0v-4.4a1.35 1.35 0 1 0-2.7 0Zm1.35 6.8a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Z', 'evenodd', '');
const ArrowDownUp = solidIcon('rf-sort.png', 'M6.7 2.2a1.35 1.35 0 0 1 1.35 1.35v13.7l2.25-2.25a1.35 1.35 0 1 1 1.91 1.91l-4.54 4.54a1.35 1.35 0 0 1-1.91 0l-4.54-4.54a1.35 1.35 0 0 1 1.91-1.91l2.22 2.25V3.55A1.35 1.35 0 0 1 6.7 2.2Z', 'evenodd', 'M17.3 21.8a1.35 1.35 0 0 1-1.35-1.35V6.75L13.7 9a1.35 1.35 0 1 1-1.91-1.91l4.54-4.54a1.35 1.35 0 0 1 1.91 0l4.54 4.54A1.35 1.35 0 0 1 20.87 9l-2.22-2.25v13.7a1.35 1.35 0 0 1-1.35 1.35Z');
const ArrowUpRight = solidIcon('rf-arrow-up-right.png', 'M6 3h13a2 2 0 0 1 2 2v13a1.5 1.5 0 1 1-3 0V8.12L5.6 20.5 3.5 18.4 15.88 6H6a1.5 1.5 0 0 1 0-3Z', 'evenodd', '');
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const CheckSquare = solidIcon('rf-tasks.png', 'M4.2 5.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 6a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Zm-8.3 8.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 15a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Z', 'evenodd', '');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M4.1 7.3a1.5 1.5 0 0 1 2.12 0L12 13.08l5.78-5.78a1.5 1.5 0 1 1 2.12 2.12l-6.84 6.84a1.5 1.5 0 0 1-2.12 0L4.1 9.42a1.5 1.5 0 0 1 0-2.12Z', 'evenodd', '');
const CircleDot = solidIcon('rf-status-todo.png', 'M6 2.8h12A3.2 3.2 0 0 1 21.2 6v12a3.2 3.2 0 0 1-3.2 3.2H6A3.2 3.2 0 0 1 2.8 18V6A3.2 3.2 0 0 1 6 2.8Zm.3 3.05a.45.45 0 0 0-.45.45v11.4c0 .25.2.45.45.45h11.4a.45.45 0 0 0 .45-.45V6.3a.45.45 0 0 0-.45-.45Z', 'evenodd', '');
const FilterIcon = solidIcon('rf-sliders.png', 'M3 5.6h4.8v2.2H3a1.1 1.1 0 0 1 0-2.2Zm10.4 0H21a1.1 1.1 0 0 1 0 2.2h-7.6ZM3 11h10.8v2.2H3A1.1 1.1 0 0 1 3 11Zm16.4 0H21a1.1 1.1 0 0 1 0 2.2h-1.6ZM3 16.4h3.3v2.2H3a1.1 1.1 0 0 1 0-2.2Zm8.9 0H21a1.1 1.1 0 0 1 0 2.2h-9.1Z', 'evenodd', 'M10.6 3.7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm6 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-7.5 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
const Flag = solidIcon('rf-priority.png', 'M12 2.2a1.6 1.6 0 0 1 1.13.47l6.6 6.6a1.6 1.6 0 0 1-2.26 2.26L12 6.06l-5.47 5.47a1.6 1.6 0 0 1-2.26-2.26l6.6-6.6A1.6 1.6 0 0 1 12 2.2Z', 'evenodd', 'M12 12a1.6 1.6 0 0 1 1.13.47l6.6 6.6a1.6 1.6 0 0 1-2.26 2.26L12 15.86l-5.47 5.47a1.6 1.6 0 0 1-2.26-2.26l6.6-6.6A1.6 1.6 0 0 1 12 12Z');
const Layers = solidIcon('rf-layers.png', 'M12 2.3 22 7.1 12 12 2 7.1ZM2 15.1l10 5 10-5v2.6l-10 5-10-5Z', 'evenodd', 'M2 9.8l10 5 10-5v2.6l-10 5-10-5Z');
const ListChecks = solidIcon('rf-tasks.png', 'M4.2 5.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 6a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Zm-8.3 8.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 15a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Z', 'evenodd', '');
const Loader2 = solidIcon('rf-loader.png', 'M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z', 'evenodd', '');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 2.8a9.2 9.2 0 0 1 7.1 3.3V3.8h2.7v7h-7V8.1h2.8A6.5 6.5 0 0 0 5.6 10.5H2.85A9.2 9.2 0 0 1 12 2.8ZM21.15 13.5A9.2 9.2 0 0 1 4.9 17.9v2.3H2.2v-7h7v2.7H6.4a6.5 6.5 0 0 0 12-2.4Z', 'evenodd', '');
const RotateCcw = solidIcon('rf-reset.png', 'M12 3a9 9 0 1 1-8.8 10.9h2.8a6.2 6.2 0 1 0 .8-5.4h3v2.7H2.8v-7h2.7v2.1A9 9 0 0 1 12 3Zm-1.2 4.7h2.4v4l2.6 1.8-1.4 2-3.6-2.5Z', 'evenodd', '');
const Search = solidIcon('rf-search.png', 'M10.3 2.2a8.1 8.1 0 1 0 4.9 14.56l4.7 4.7a1.4 1.4 0 0 0 1.98-1.98l-4.7-4.7A8.1 8.1 0 0 0 10.3 2.2Zm0 3a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Z', 'evenodd', '');
const Target = solidIcon('rf-status-overview.png', 'M11 2.25A9.75 9.75 0 1 0 21.75 13H15.9A4.15 4.15 0 1 1 11 8.1V2.25Zm2 0V11h8.75A9.75 9.75 0 0 0 13 2.25ZM13 4.9a7.2 7.2 0 0 1 5.9 5.9H13V4.9Z', 'evenodd', '');
const Trash2 = solidIcon('rf-trash.png', 'M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z', 'evenodd', '');
const X = solidIcon('rf-close.png', 'M5.2 3.5 12 10.3l6.8-6.8 1.7 1.7L13.7 12l6.8 6.8-1.7 1.7-6.8-6.8-6.8 6.8-1.7-1.7 6.8-6.8-6.8-6.8Z', 'evenodd', '');
const ProjectIcon = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z', 'evenodd', '');
const DueIcon = solidIcon('rf-deadline.png', 'M4.3 2h2.4v20H4.3Zm3.8 2.3c2.5-1.4 4.7-.3 6.5.2 1.6.45 3.2.4 5.1-.65v10.4c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z', 'evenodd', 'M8.1 14.75c1.9-1.4 4.2-.35 6 .15 1.9.55 3.7.35 5.6-.65v2.1c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z');
const InProgressIcon = solidIcon('rf-activity.png', 'M3 12.5h4.2l2.3-7.2 4.1 13.4 2.7-6.2H21v-2h-5.9l-1.5 3.4L9.5 2.4 5.8 10.5H3v2Z', 'evenodd', '');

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

  .my-tasks-page .tasks-metrics { display: none; }
  .my-tasks-page .tasks-metric-scroll {
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
  }
  .my-tasks-page .tasks-metric-scroll::-webkit-scrollbar { display: none; }
  .my-tasks-page .tasks-metric-track {
    display: grid;
    grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%;
    inline-size: max-content;
  }
  .my-tasks-page .tasks-metric-cell + .tasks-metric-cell {
    border-inline-start: 1px solid #e4e4e7;
  }
  .dark .my-tasks-page .tasks-metric-cell + .tasks-metric-cell {
    border-inline-start-color: #3f3f46;
  }
  @media (min-width: 1024px) {
    .my-tasks-page .tasks-metrics { display: block; }
  }
  .my-tasks-page .tasks-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  @container my-tasks (min-width: 42rem) {
    .my-tasks-page .tasks-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .my-tasks-page :is(a,button) { -webkit-tap-highlight-color:transparent; }
  .my-tasks-page :is(a,button):focus:not(:focus-visible) {outline:none;box-shadow:none;}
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
  violet: 'text-violet-600 dark:text-violet-400',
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
  'border border-rose-200 bg-white text-rose-700 dark:border-rose-500/30 dark:bg-zinc-900 dark:text-rose-400 sm:px-4',
);

const fieldClass =
  'task-control min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm px-4 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15';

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
    icon: InProgressIcon,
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
  overdue: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300',
  today: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  soon: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  normal: 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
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
        <ChevronDown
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
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
          <CheckSquare size={18} className={ICON[status.tone]} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="break-words text-sm font-bold leading-6 text-zinc-950 dark:text-white sm:text-base">
              {task.title || 'Untitled task'}
            </h3>
            <PriorityBadge priorityKey={priorityKey} />
          </div>

          {task.description && (
            <p className={cn('mt-1.5 line-clamp-1 break-words text-xs leading-5 sm:line-clamp-2 sm:text-sm sm:leading-6', muted)}>
              {task.description}
            </p>
          )}

          <div className={cn('mt-3 flex min-w-0 items-center gap-2 text-xs sm:text-sm', muted)}>
            <span className={cn(iconBox, 'h-7 w-7')}>
              <ProjectIcon size={14} className={task.project?.title ? ICON.sky : 'text-zinc-400 dark:text-zinc-500'} />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block break-words font-semibold text-zinc-800 dark:text-zinc-200">
                {projectName}
              </span>
              {projectCode && (
                <span className="hidden break-all font-mono text-[11px] leading-4 text-zinc-500 dark:text-zinc-400 sm:block">
                  {projectCode}
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge statusKey={statusKey} />

              {due ? (
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium',
                    DUE_STYLE[due.tone],
                  )}
                >
                  <DueIcon size={12} className={due.tone === 'overdue' ? ICON.red : ['today', 'soon'].includes(due.tone) ? ICON.amber : statusKey === 'completed' ? ICON.neutral : ICON.sky} />
                  <span>{due.label}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <DueIcon size={12} className="text-zinc-400 dark:text-zinc-500" />
                  No deadline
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
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-5 w-36 max-w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
              <div className="h-3.5 w-56 max-w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:flex">
            <div className="h-11 w-full rounded-full sm:w-28 bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-11 w-full rounded-full sm:w-32 bg-zinc-100 dark:bg-zinc-800" />
          </div>
        </div>
      </div>

      <div className="tasks-metrics h-[58px] animate-pulse rounded-full border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900" />
      <div className="tasks-grid gap-4">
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

function TaskMetricStrip({ stats }) {
  const completion = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const items = [
    { label: 'All tasks', value: stats.total, icon: ListChecks, tone: 'sky' },
    { label: 'To do', value: stats.todo, icon: CircleDot, tone: 'amber' },
    { label: 'In progress', value: stats.in_progress, icon: InProgressIcon, tone: 'sky' },
    { label: 'Blocked', value: stats.blocked, icon: AlertTriangle, tone: 'red' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2, tone: 'emerald' },
    { label: 'Progress', value: completion, suffix: '%', icon: Target, tone: completion === 100 ? 'emerald' : 'violet' },
  ];

  return (
    <section className="tasks-metrics min-w-0" aria-label="Task statistics">
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div className="tasks-metric-scroll rounded-[inherit] py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
          role="region" aria-label="Task statistics" tabIndex={0}>
          <dl className="tasks-metric-track" style={{ '--metric-count': items.length }}>
            {items.map(({ label, value, icon: MetricIcon, tone, suffix = '' }) => {
              const filled = value > 0;
              return (
                <div key={label} className="tasks-metric-cell flex min-h-[40px] items-center gap-2 whitespace-nowrap px-3 py-2 xl:gap-3 xl:px-4">
                  <dt className="flex min-w-0 flex-1 items-center gap-2">
                    <MetricIcon size={18} className={filled ? ICON[tone] : 'text-zinc-400 dark:text-zinc-500'} />
                    <span className={cn('text-sm font-medium leading-5', filled ? 'text-zinc-800 dark:text-zinc-200' : muted)}>{label}</span>
                  </dt>
                  <dd className={cn('ml-auto shrink-0 text-right text-sm font-semibold tabular-nums xl:text-base', filled ? 'text-zinc-950 dark:text-white' : muted)}>{value}{suffix}</dd>
                </div>
              );
            })}
          </dl>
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
      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <ListChecks size={19} className={ICON.sky} />
            </span>

            <div className="min-w-0 flex-1">
              <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                My Tasks
              </h1>

              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                Track assigned tasks and deadlines.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refreshTasks}
              disabled={isFetching || bulkDelete.isPending}
              aria-busy={isFetching}
              className={cn(secondaryButton, 'min-h-10 w-full px-3.5 text-sm sm:w-auto')}
            >
              {isFetching ? (
                <Loader2 size={15} className={cn('animate-spin', ICON.neutral)} />
              ) : (
                <RefreshCw size={15} className={ICON.emerald} />
              )}
              <span>{isFetching ? 'Refreshing' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={openDeleteDialog}
              disabled={!deletableTaskIds.length || isFetching || bulkDelete.isPending}
              className={cn(dangerButton, 'min-h-10 w-full px-3.5 text-sm sm:w-auto')}
            >
              {bulkDelete.isPending ? (
                <Loader2 size={15} className={cn('animate-spin', ICON.neutral)} />
              ) : (
                <Trash2 size={15} className={ICON.red} />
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

      {/* Desktop statistics strip */}
      {!dash && <TaskMetricStrip stats={stats} />}

      {/* Search + Right-side Filter Button & Expandable Filter Drawer */}
      <section className={cn(card, 'p-3.5 sm:p-5')} aria-label="Search and filter tasks">
        <div className="flex items-center gap-2.5">
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-500 dark:text-zinc-400">
              <Search size={16} className={ICON.sky} />
            </span>
            <input
              id="task-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="task-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-4 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm"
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
            <FilterIcon size={15} className={ICON.sky} />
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
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-semibold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw size={13} /> Clear all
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
                icon={Target}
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
                icon={ProjectIcon}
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
        <div className="flex min-w-0 items-center justify-between gap-3 text-left">
          <div className="flex min-w-0 items-center gap-3">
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
                    <span className={cn(iconBox, 'h-8 w-8')}>
                      <StatusIcon size={14} className={ICON[config.tone]} />
                    </span>
                    <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                      {config.label}
                    </h3>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {groupTasks.length}
                    </span>
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                  </div>

                  <div className="tasks-grid min-w-0 gap-3.5 sm:gap-4">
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
                  <span className={cn(iconBox, 'h-8 w-8')}>
                    <Layers size={14} className={ICON.neutral} />
                  </span>
                  <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    Other statuses
                  </h3>
                  <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                </div>

                <div className="tasks-grid gap-3.5 sm:gap-4">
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
