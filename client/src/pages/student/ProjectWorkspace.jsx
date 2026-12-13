import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft, Loader2, RefreshCw, FolderKanban, LayoutDashboard, CheckSquare, Users, Code2, FileText, Link2, Activity,
  Plus, Copy, Upload, Download, Trash2, Search, CalendarDays, Flag, AlertTriangle, CheckCircle2, Clock,
  TrendingUp, Target, ExternalLink, ChevronRight, AlertCircle, UserCircle, BookOpen,
  Github, PencilLine, Rocket, Layers, UserPlus, X, File as FileIcon, Image as ImageIcon,
  FileArchive, FileVideo, FileSpreadsheet, ListChecks,
  GraduationCap,
  Home,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { cn, formatDate } from '../../lib/utils';

/* ───────────────────────── CONFIG ───────────────────────── */

const workspaceStyles = `
  :where(main, [role="main"]):has(.project-workspace),
  :where(main, [role="main"]) :where(div, section, article):has(.project-workspace),
  :where(div, section, article):has(> .project-workspace) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.project-workspace),
  :where(div, section, article):has(> .project-workspace) {
    padding-block-start: 0 !important;
  }

  .project-workspace {
    padding-block-start: 0.5rem;
    box-sizing: border-box;
    container: workspace / inline-size;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
    overflow-wrap: anywhere;
  }

  .workspace-layout,
  .workspace-metrics { grid-template-columns: minmax(0, 1fr); }

  @container workspace (min-width: 24rem) {
    .workspace-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace (min-width: 48rem) {
    .workspace-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  .workspace-sidebar { display: none; }
  .workspace-content { container: workspace-content / inline-size; }
  .workspace-task-composer,
  .workspace-task-filters,
  .workspace-tech,
  .workspace-overview,
  .workspace-board,
  .workspace-link-form { grid-template-columns: minmax(0, 1fr); }

  .workspace-task-title,
  .workspace-task-search { grid-column: 1 / -1; }

  @container workspace-content (min-width: 28rem) {
    .workspace-task-composer,
    .workspace-task-filters,
    .workspace-tech { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 48rem) {
    .workspace-overview { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
    .workspace-tech { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .workspace-task-composer { grid-template-columns: minmax(0, 2fr) repeat(2, minmax(0, 1fr)) auto; }
    .workspace-task-composer:not(.has-assignment) { grid-template-columns: minmax(0, 1fr) auto; }
    .workspace-task-filters { grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr)); }
    .workspace-task-title,
    .workspace-task-search { grid-column: auto; }
  }

  @container workspace-content (min-width: 32rem) {
    .workspace-link-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 62rem) {
    .workspace-link-form { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) minmax(7rem, 0.75fr) minmax(0, 1fr) auto; }
  }

  @container workspace (min-width: 60rem) {
    .workspace-layout { grid-template-columns: minmax(12rem, 15rem) minmax(0, 1fr); }
    .workspace-sidebar { display: block; }
    .workspace-mobile-nav { display: none; }
  }

  @container workspace-content (min-width: 34rem) {
    .workspace-board { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 65rem) {
    .workspace-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }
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
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Design tokens — same system as the student dashboard */
const cardRadius = 'rounded-[28px]';
const insetCardRadius = 'rounded-[24px]';
const card = cn(
  cardRadius,
  'min-w-0 border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]',
);

const cardTint = {
  sky: 'border-sky-100 bg-sky-50/75 dark:border-sky-500/25 dark:bg-sky-950/35',
  emerald: 'border-emerald-100 bg-emerald-50/75 dark:border-emerald-500/25 dark:bg-emerald-950/35',
  amber: 'border-amber-100 bg-amber-50/75 dark:border-amber-500/25 dark:bg-amber-950/35',
  orange: 'border-orange-100 bg-orange-50/75 dark:border-orange-500/25 dark:bg-orange-950/35',
  violet: 'border-indigo-100 bg-indigo-50/75 dark:border-indigo-500/25 dark:bg-indigo-950/35',
  red: 'border-rose-100 bg-rose-50/75 dark:border-rose-500/25 dark:bg-rose-950/35',
  neutral: 'border-slate-100 bg-slate-50 dark:border-white/10 dark:bg-slate-900',
};

const workspaceField = 'min-h-11 w-full min-w-0 rounded-[20px] border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 motion-reduce:transition-none dark:border-white/15 dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-500';
const workspaceHover = 'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-slate-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20';
const focus =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-neutral-950';
const muted = 'text-slate-600 dark:text-neutral-400';
const soft = muted;
const heading = 'font-semibold tracking-tight text-neutral-900 dark:text-white';
const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-[14px]';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-indigo-600 dark:text-indigo-300',
  orange: 'text-orange-600 dark:text-orange-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

const buttonBase =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-[16px] border text-sm font-semibold transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50';
const primaryButton = cn(
  buttonBase, focus,
  'min-h-11 border-transparent bg-indigo-600 px-4 text-white shadow-sm enabled:hover:bg-indigo-700 active:bg-indigo-800 dark:bg-indigo-500 dark:enabled:hover:bg-indigo-600',
);
const neutralButton =
  'border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50 active:bg-slate-100 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05]';
const selectedButton =
  'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-400/40 dark:bg-indigo-500/20 dark:text-indigo-100';
const secondaryButton = cn(buttonBase, focus, neutralButton, 'min-h-10 px-3.5');
const iconButton = cn(buttonBase, focus, neutralButton, 'h-9 w-9');

const chip =
  'inline-flex items-center gap-1.5 rounded-[14px] border border-neutral-200 bg-white/70 px-2.5 py-1.5 text-xs font-medium text-neutral-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300';

/* Dashboard-style section: tinted header strip + body */
function SectionCard({ title, description, action, children, className = '', bodyClassName = 'p-4 sm:p-5', icon: Icon, tone = 'violet' }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}>
      <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3.5 sm:px-5', cardTint[tone] || cardTint.neutral)}>
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className={cn('text-base', heading)}>{title}</h2>
            {description && <p className={cn('mt-0.5 text-xs leading-5 sm:text-[13px]', muted)}>{description}</p>}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn('flex-1', bodyClassName)}>{children}</div>
    </section>
  );
}

/* Primary navigation */
const PRIMARY_NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, kind: 'tab', tone: 'sky' },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, kind: 'tab', tone: 'emerald' },
  { id: 'team', label: 'Team', icon: Users, kind: 'tab', tone: 'violet' },
];

/* Secondary navigation */
const VAULT_NAV = [
  { id: 'tech', label: 'Technologies', icon: Code2, kind: 'tab', tone: 'sky' },
  { id: 'files', label: 'Files', icon: FileText, kind: 'tab', tone: 'amber' },
  { id: 'links', label: 'Links', icon: Link2, kind: 'tab', tone: 'violet' },
  { id: 'activity', label: 'Activity', icon: Activity, kind: 'tab', tone: 'orange' },
];

const ALL_NAV_ITEMS = [...PRIMARY_NAV, ...VAULT_NAV];

const PRIORITY = {
  low: { label: 'Low', className: 'bg-neutral-100 text-neutral-600 dark:bg-white/10 dark:text-neutral-300' },
  medium: { label: 'Medium', className: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300' },
  high: { label: 'High', className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
  urgent: { label: 'Urgent', className: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300' },
};

const HEALTH = {
  on_track: { label: 'On Track', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300', dot: 'bg-emerald-500' },
  at_risk: { label: 'At Risk', className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300', dot: 'bg-amber-500' },
  delayed: { label: 'Delayed', className: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300', dot: 'bg-orange-500' },
  blocked: { label: 'Blocked', className: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300', dot: 'bg-red-500' },
  completed: { label: 'Completed', className: 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200', dot: 'bg-neutral-500' },
};

const KANBAN = [
  { id: 'todo', label: 'To Do', accent: 'bg-neutral-400', tone: 'neutral', empty: 'Nothing queued yet' },
  { id: 'in_progress', label: 'In Progress', accent: 'bg-sky-500', tone: 'sky', empty: 'No active work' },
  { id: 'blocked', label: 'Blocked', accent: 'bg-orange-500', tone: 'orange', empty: 'No blockers' },
  { id: 'completed', label: 'Completed', accent: 'bg-emerald-500', tone: 'emerald', empty: 'Nothing completed yet' },
];

const LINK_TYPES = {
  github: { label: 'GitHub', icon: Github, tone: 'violet' },
  demo: { label: 'Demo', icon: Rocket, tone: 'emerald' },
  docs: { label: 'Docs', icon: BookOpen, tone: 'amber' },
  design: { label: 'Design', icon: PencilLine, tone: 'orange' },
  video: { label: 'Video', icon: FileVideo, tone: 'red' },
  other: { label: 'Other', icon: ExternalLink, tone: 'sky' },
};

const FILE_ICONS = [
  { test: (m) => m?.startsWith('image/'), Icon: ImageIcon, tone: 'sky' },
  { test: (m) => m?.startsWith('video/'), Icon: FileVideo, tone: 'red' },
  { test: (m) => m?.includes('pdf'), Icon: FileText, tone: 'orange' },
  { test: (m) => m?.includes('sheet') || m?.includes('csv') || m?.includes('excel'), Icon: FileSpreadsheet, tone: 'emerald' },
  { test: (m) => m?.includes('zip') || m?.includes('rar'), Icon: FileArchive, tone: 'amber' },
  { test: () => true, Icon: FileIcon, tone: 'neutral' },
];

const getFileIcon = (mime) => FILE_ICONS.find((c) => c.test(mime)) || FILE_ICONS.at(-1);

function relativeDue(dueDate) {
  if (!dueDate) return null;
  const days = Math.ceil((new Date(dueDate) - new Date()) / 86400000);
  if (days < 0) return { text: `${Math.abs(days)}d overdue`, tone: 'overdue' };
  if (days === 0) return { text: 'Due today', tone: 'today' };
  if (days === 1) return { text: 'Due tomorrow', tone: 'soon' };
  if (days <= 7) return { text: `In ${days}d`, tone: 'soon' };
  return { text: formatDate(dueDate), tone: 'normal' };
}

const DUE_TONE = {
  overdue: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  today: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  soon: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  normal: 'bg-neutral-100 text-neutral-600 dark:bg-white/10 dark:text-neutral-300',
};

function formatBytes(b = 0) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

function Avatar({ name, src, size = 28 }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-300"
      style={{ width: size, height: size }}
      title={name}
    >
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : (
        <span className="text-xs font-semibold">{(name || '?')[0]?.toUpperCase()}</span>
      )}
    </span>
  );
}

function EmptyState({ icon: Icon, title, hint, tone = 'neutral' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className={cn(iconBox, 'h-12 w-12 rounded-[24px]', TONES[tone])}>
        <Icon size={22} aria-hidden="true" />
      </div>
      <p className={cn('text-sm', heading)}>{title}</p>
      {hint && <p className={cn('max-w-sm text-xs leading-5', muted)}>{hint}</p>}
    </div>
  );
}

const TASK_STATUS_STYLE = {
  todo: { fill: 'bg-amber-400', stroke: 'stroke-amber-400', tone: 'amber', icon: ListChecks },
  in_progress: { fill: 'bg-sky-500', stroke: 'stroke-sky-500', tone: 'sky', icon: Clock },
  blocked: { fill: 'bg-red-500', stroke: 'stroke-red-500', tone: 'red', icon: AlertCircle },
  completed: { fill: 'bg-emerald-500', stroke: 'stroke-emerald-500', tone: 'emerald', icon: CheckCircle2 },
};

function getTaskStatusSegments(tasks) {
  return KANBAN.map(({ id, label }) => ({
    id, label,
    count: tasks.filter((task) => task.status === id).length,
    ...TASK_STATUS_STYLE[id],
  }));
}

function TaskStatusRing({ tasks, percent }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  const segments = getTaskStatusSegments(tasks).filter(({ count }) => count > 0);
  const total = segments.reduce((sum, { count }) => sum + count, 0);
  const active = segments.find(({ id }) => id === (hoveredId ?? focusedId));
  const share = (count) => Math.round((count / total) * 100);
  const circumference = 2 * Math.PI * 41;
  const arcs = segments.reduce((items, segment) => {
    const previous = items.at(-1);
    const offset = previous ? previous.offset + previous.length : 0;
    return [...items, { ...segment, offset, length: (segment.count / total) * circumference }];
  }, []);

  return (
    <figure className="flex min-w-32 shrink-0 items-center gap-3 sm:flex-col sm:gap-1.5">
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90" aria-label="Task status distribution">
          <circle cx="48" cy="48" r="41" fill="none" strokeWidth="7" className="stroke-slate-200 dark:stroke-white/10" />
          {arcs.map(({ id, label, count, offset, length, stroke }) => {
            const gap = arcs.length > 1 ? Math.min(3, length / 3) : 0;
            return (
              <circle
                key={id}
                cx="48"
                cy="48"
                r="41"
                fill="none"
                role="img"
                tabIndex={0}
                aria-label={`${label}: ${count} ${count === 1 ? 'task' : 'tasks'}, ${share(count)} percent`}
                strokeWidth={active?.id === id ? 10 : 7}
                strokeDasharray={`${length - gap} ${circumference}`}
                strokeDashoffset={-offset - gap / 2}
                onPointerEnter={() => setHoveredId(id)}
                onPointerLeave={() => setHoveredId(null)}
                onFocus={() => setFocusedId(id)}
                onBlur={() => setFocusedId(null)}
                className={cn(stroke, 'transition-[stroke-width,opacity] duration-200 motion-reduce:transition-none', active && active.id !== id && 'opacity-[0.45]')}
              />
            );
          })}
        </svg>
        <span className="pointer-events-none absolute inset-0 grid place-items-center text-sm font-semibold tabular-nums text-slate-950 dark:text-white">
          {active ? share(active.count) : percent}%
        </span>
      </div>
      <figcaption className="grid min-w-28 text-xs sm:text-center">
        <span className={cn('col-start-1 row-start-1 self-center font-medium transition-opacity duration-200 motion-reduce:transition-none', muted, active && 'opacity-0')}>
          Tasks complete
        </span>
        <span aria-hidden="true" className={cn('col-start-1 row-start-1 rounded-xl px-2 py-1 font-medium transition-opacity duration-200 motion-reduce:transition-none', active ? TONES[active.tone] : 'opacity-0')}>
          {active ? `${active.label} · ${active.count}` : '\u00a0'}
        </span>
      </figcaption>
    </figure>
  );
}

function TaskStatusBar({ tasks, showLegend = false }) {
  const segments = getTaskStatusSegments(tasks);
  const total = segments.reduce((sum, segment) => sum + segment.count, 0);

  return (
    <div>
      <div
        role="img"
        aria-label={total ? segments.map(({ label, count }) => `${label}: ${count}`).join(', ') : 'No tasks to show'}
        className="flex h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"
      >
        {segments.filter(({ count }) => count > 0).map(({ id, count, fill }) => (
          <span key={id} aria-hidden="true" className={fill} style={{ flex: count }} />
        ))}
      </div>
      {showLegend && (
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
          {segments.map(({ id, label, count, fill }) => (
            <li key={id} className={cn('flex items-center gap-2 text-xs', muted)}>
              <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', fill)} />
              {label}
              <span className="ml-auto font-semibold tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const workspaceTimeZone = 'Asia/Kolkata';

function istCalendarDay(value) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: workspaceTimeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const [year, month, day] = ['year', 'month', 'day'].map((type) =>
    Number(parts.find((part) => part.type === type)?.value)
  );
  return Date.UTC(year, month - 1, day) / 86400000;
}

function WorkspaceClock({ startDate, endDate, openTasks, tasksReady }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: workspaceTimeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const [hours, minutes, seconds] = ['hour', 'minute', 'second'].map((type) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0)
  );
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: workspaceTimeZone, weekday: 'long', day: 'numeric', month: 'long',
  }).format(now);
  const timeLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: workspaceTimeZone, hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(now);

  const today = istCalendarDay(now);
  const deadlineDay = istCalendarDay(endDate);
  const daysUntilDeadline = deadlineDay === null ? null : deadlineDay - today;
  const nextTask = openTasks.reduce((earliest, task) => {
    const day = istCalendarDay(task.due_date);
    return day !== null && day >= today && (!earliest || day < earliest.day)
      ? { task, day }
      : earliest;
  }, null);
  const deadlineLabel = daysUntilDeadline === null ? 'Not scheduled'
    : daysUntilDeadline === 0 ? 'Due today'
      : daysUntilDeadline < 0 ? `${Math.abs(daysUntilDeadline)} days overdue`
        : `${daysUntilDeadline} days left`;

  const miniCard = 'min-w-0 rounded-[20px] border p-3';

  return (
    <SectionCard title="Workspace clock" description="Schedule at a glance (IST)." icon={Clock} tone="violet">
      <div className="flex flex-wrap items-center gap-4 rounded-[24px] border border-slate-100 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
        <svg viewBox="0 0 112 112" className="h-24 w-24 shrink-0 rounded-full bg-white dark:bg-white/[0.04]" aria-hidden="true">
          <circle cx="56" cy="56" r="53" fill="none" strokeWidth="1.5" className="stroke-slate-200 dark:stroke-white/15" />
          {Array.from({ length: 12 }, (_, hour) => (
            <line key={hour} x1="56" x2="56" y1="12" y2={hour % 3 === 0 ? 21 : 17}
              transform={`rotate(${hour * 30} 56 56)`} strokeWidth="2" strokeLinecap="round"
              className={hour % 3 === 0 ? 'stroke-indigo-500 dark:stroke-indigo-400' : 'stroke-slate-400'} />
          ))}
          <line x1="56" x2="56" y1="56" y2="34" transform={`rotate(${hours * 30 + minutes / 2} 56 56)`} strokeWidth="4" strokeLinecap="round" className="stroke-slate-800 dark:stroke-white" />
          <line x1="56" x2="56" y1="56" y2="26" transform={`rotate(${minutes * 6 + seconds / 10} 56 56)`} strokeWidth="3" strokeLinecap="round" className="stroke-indigo-600 dark:stroke-indigo-300" />
          <line x1="56" x2="56" y1="63" y2="20" transform={`rotate(${seconds * 6} 56 56)`} strokeWidth="1.5" className="stroke-rose-500" />
          <circle cx="56" cy="56" r="4" className="fill-indigo-600 dark:fill-indigo-300" />
        </svg>
        <div>
          <p className="text-xl font-semibold tabular-nums text-slate-950 dark:text-white">{timeLabel} <span className="text-xs font-medium">IST</span></p>
          <p className={cn('mt-1 text-sm', muted)}>{dateLabel}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        <div className={cn(miniCard, cardTint.sky)}>
          <dt className={cn('flex items-center gap-1.5 text-xs', muted)}><CalendarDays size={14} aria-hidden="true" className={ICON.sky} /> Start date</dt>
          <dd className="mt-1 text-sm font-semibold text-neutral-900 dark:text-white">{startDate ? formatDate(startDate) : 'Not scheduled'}</dd>
        </div>
        <div className={cn(miniCard, daysUntilDeadline !== null && daysUntilDeadline < 0 ? cardTint.red : cardTint.amber)}>
          <dt className={cn('flex items-center gap-1.5 text-xs', muted)}><Flag size={14} aria-hidden="true" className={ICON.amber} /> Deadline</dt>
          <dd className="mt-1 text-sm font-semibold text-neutral-900 dark:text-white">{endDate ? formatDate(endDate) : deadlineLabel}</dd>
          {endDate && <dd className={cn('mt-0.5 text-xs', daysUntilDeadline < 0 ? 'font-medium text-rose-600 dark:text-rose-300' : muted)}>{deadlineLabel}</dd>}
        </div>
        <div className={cn(miniCard, cardTint.emerald, 'min-[420px]:col-span-2')}>
          <dt className={cn('flex items-center gap-1.5 text-xs', muted)}><Target size={14} aria-hidden="true" className={ICON.emerald} /> Next task due</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-neutral-900 dark:text-white">
            {nextTask ? (nextTask.task.title || 'Untitled task') : tasksReady ? 'No upcoming task deadlines' : 'Task schedule unavailable'}
          </dd>
          {nextTask && <dd className={cn('mt-0.5 text-xs', muted)}>{formatDate(nextTask.task.due_date)}</dd>}
        </div>
      </dl>
    </SectionCard>
  );
}

function WorkspaceBarChart({ title, icon, rows, emptyText, tone = 'sky', description }) {
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const active = rows.find(({ id }) => id === (hovered ?? focused));
  const scale = Math.max(1, ...rows.map(({ value }) => value));

  return (
    <SectionCard title={title} description={description} icon={icon} tone={tone}>
      {rows.length ? (
        <>
          <ul className="space-y-1">
            {rows.map(({ id, label, value, fill, detail }) => (
              <li key={id}>
                <button type="button"
                  aria-label={`${label}: ${detail}`}
                  onPointerEnter={() => setHovered(id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setFocused(id)}
                  onBlur={() => setFocused(null)}
                  onClick={() => setFocused(id)}
                  className={cn(
                    'grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 rounded-[14px] px-2 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 motion-reduce:transition-none',
                    active?.id === id && 'bg-slate-50 dark:bg-white/[0.06]',
                  )}
                >
                  <span className="break-words text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
                  <span className="text-sm font-semibold tabular-nums text-slate-950 dark:text-white">{value}</span>
                  <span aria-hidden="true" className="col-span-2 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <span className={cn('block h-full rounded-full transition-[width,opacity] duration-200 motion-reduce:transition-none', fill, active && active.id !== id && 'opacity-45')}
                      style={{ width: `${value / scale * 100}%` }} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className={cn('mt-3 min-h-10 rounded-[14px] bg-slate-50 px-3 py-2 text-xs dark:bg-white/[0.04]', muted)}>
            {active ? `${active.label} · ${active.detail}` : 'Hover, tap or focus a bar for details.'}
          </p>
        </>
      ) : <p className={cn('text-sm', muted)}>{emptyText}</p>}
    </SectionCard>
  );
}

function deadlineChartRows(tasks, now = new Date()) {
  const today = istCalendarDay(now);
  const buckets = [
    { id: 'overdue', label: 'Overdue', value: 0, fill: 'bg-rose-500' },
    { id: 'today', label: 'Due today', value: 0, fill: 'bg-amber-500' },
    { id: 'week', label: 'Next 7 days', value: 0, fill: 'bg-sky-500' },
    { id: 'later', label: 'Later', value: 0, fill: 'bg-indigo-500' },
    { id: 'undated', label: 'No due date', value: 0, fill: 'bg-slate-400' },
  ];

  for (const task of tasks) {
    const day = istCalendarDay(task.due_date);
    const offset = day === null ? null : day - today;
    const bucket = offset === null ? 4 : offset < 0 ? 0 : offset === 0 ? 1 : offset <= 7 ? 2 : 3;
    buckets[bucket].value += 1;
  }

  return buckets.map((bucket) => ({
    ...bucket,
    detail: `${bucket.value} open ${bucket.value === 1 ? 'task' : 'tasks'}`,
  }));
}

function ProgressBar({ value, label = 'Project progress', barClass = 'bg-indigo-600 dark:bg-indigo-400' }) {
  const v = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
      <div className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', barClass)} style={{ width: `${v}%` }} />
    </div>
  );
}

/* ───────────────────────── SIDEBAR ───────────────────────── */

function SidebarNavItem({ item, active, onClick, count, mobile }) {
  const Icon = item.icon;
  const tone = item.tone || 'neutral';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex shrink-0 items-center gap-2.5 text-left text-sm',
        mobile ? 'min-h-10 rounded-[16px] px-3.5 text-xs' : 'min-h-10 w-full rounded-[16px] px-2.5 py-2',
        'border transition-colors motion-reduce:transition-none',
        active ? cn(selectedButton, 'font-semibold') : mobile ? neutralButton : 'border-transparent text-slate-600 hover:bg-slate-50 dark:text-neutral-400 dark:hover:bg-white/5',
        focus,
      )}
    >
      {mobile ? (
        <Icon size={13} className={cn('shrink-0', ICON[tone])} />
      ) : (
        <span className={cn(iconBox, 'h-7 w-7 rounded-[10px]', TONES[tone])}>
          <Icon size={14} />
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {typeof count === 'number' && count > 0 && (
        <span className={cn('shrink-0 rounded-full bg-white/80 px-1.5 text-[11px] font-semibold tabular-nums ring-1 ring-inset ring-slate-200 dark:bg-white/10 dark:ring-white/10', soft)}>{count}</span>
      )}
    </button>
  );
}

function WorkspaceSidebar({ activeTab, onSelect, counts, mobile = false, projectCode, status, isLeader, memberCount }) {
  if (mobile) {
    return (
      <nav
        aria-label="Workspace navigation"
        className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ALL_NAV_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.id}
            item={item}
            active={activeTab === item.id}
            onClick={() => onSelect(item.id)}
            count={counts[item.id]}
            mobile
          />
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Workspace navigation" className="flex flex-col gap-0.5">
      <p className="flex items-center gap-2 px-2.5 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-neutral-400">
        <span className={cn(iconBox, 'h-5 w-5 rounded-md', TONES.sky)}><LayoutDashboard size={11} /></span>
        Workspace
      </p>
      {PRIMARY_NAV.map((item) => (
        <SidebarNavItem
          key={item.id}
          item={item}
          active={activeTab === item.id}
          onClick={() => onSelect(item.id)}
          count={counts[item.id]}
        />
      ))}
      <div className="my-2 h-px bg-neutral-200 dark:bg-white/10" />
      <p className="flex items-center gap-2 px-2.5 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-neutral-400">
        <span className={cn(iconBox, 'h-5 w-5 rounded-md', TONES.violet)}><Layers size={11} /></span>
        Project resources
      </p>
      {VAULT_NAV.map((item) => (
        <SidebarNavItem
          key={item.id}
          item={item}
          active={activeTab === item.id}
          onClick={() => onSelect(item.id)}
          count={counts[item.id]}
        />
      ))}

      <div className={cn('mt-3 rounded-[20px] border p-3', cardTint.neutral)}>
        {projectCode && (
          <>
            <p className={cn('flex items-center gap-2 font-mono text-xs', soft)}>
              <Layers size={14} className={ICON.violet} /> {projectCode}
            </p>
            <p className={cn('mt-1.5 text-xs capitalize', soft)}>
              {status?.replaceAll('_', ' ')} · {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </p>
          </>
        )}
        <p
          className={cn(
            'mt-3 inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium',
            isLeader ? TONES.emerald : TONES.neutral,
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', isLeader ? 'bg-emerald-500' : 'bg-neutral-400')} />
          {isLeader ? 'Leader' : 'Member'}
        </p>
      </div>
    </nav>
  );
}

/* ───────────────────────── PAGE ───────────────────────── */

function FileActionDialog({ action, onClose, onDelete }) {
  const dialogRef = useRef(null);
  const isOpen = Boolean(action);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [isOpen]);

  if (!action) return null;
  const pending = action.status === 'pending';
  const deleting = action.kind === 'delete';
  const failed = action.status === 'error';
  const title = pending
    ? deleting ? 'Deleting file…' : 'Uploading file…'
    : failed ? deleting ? 'Could not delete file' : 'Could not upload file'
      : 'Delete this file?';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="workspace-file-action-title"
      aria-describedby="workspace-file-action-message"
      onCancel={(event) => { event.preventDefault(); if (!pending) onClose(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-[28px] border border-slate-200 bg-white p-0 text-slate-950 shadow-xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm dark:border-white/10 dark:bg-neutral-900 dark:text-white"
    >
      <div className={cn('flex items-start gap-3 border-b px-5 py-4 sm:px-6', cardTint[deleting || failed ? 'red' : 'violet'])}>
        <span className={cn(iconBox, 'h-11 w-11 shrink-0', TONES[deleting || failed ? 'red' : 'violet'])}>
          {pending ? <Loader2 size={20} className="motion-safe:animate-spin" aria-hidden="true" />
            : deleting ? <Trash2 size={20} aria-hidden="true" /> : <AlertCircle size={20} aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <h2 id="workspace-file-action-title" className={cn('text-lg', heading)}>{title}</h2>
          <p className={cn('mt-0.5 break-words text-sm', muted)}>{action.name}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <p id="workspace-file-action-message" role={failed ? 'alert' : 'status'} className={cn('break-words text-sm leading-6', muted)}>
          {action.message || (pending ? 'Please wait while the workspace finishes this action.' : 'This permanently removes the file from the project.')}
        </p>
        {!pending && (
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryButton} onClick={onClose}>{failed ? 'Close' : 'Cancel'}</button>
            {deleting && (
              <button type="button" onClick={onDelete} className={cn(buttonBase, focus, 'min-h-10 border-transparent bg-red-600 px-4 text-white shadow-sm hover:bg-red-700')}>
                {failed ? 'Retry delete' : 'Delete file'}
              </button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}

function taskMovePayload(task, status, moverId) {
  const currentAssignee = task.assignee?.id ?? task.assigned_to;
  if (!currentAssignee && moverId && ['blocked', 'in_progress', 'completed'].includes(status)) {
    return { status, assigned_to: moverId };
  }
  return { status };
}

const COLUMN_ICON = { todo: ListChecks, in_progress: Clock, blocked: AlertTriangle, completed: CheckCircle2 };
const COLUMN_BORDER = {
  todo: 'border-neutral-200 dark:border-white/10',
  in_progress: 'border-sky-200/80 dark:border-sky-500/25',
  blocked: 'border-orange-200/80 dark:border-orange-500/25',
  completed: 'border-emerald-200/80 dark:border-emerald-500/25',
};
const COLUMN_HEADER = {
  todo: 'border-neutral-200 bg-neutral-50 dark:border-white/10 dark:bg-white/[0.04]',
  in_progress: cardTint.sky,
  blocked: cardTint.orange,
  completed: cardTint.emerald,
};

export default function ProjectWorkspace() {
  const { projectId } = useParams();
  const [tab, setTab] = useState('overview');
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Task state
  const [taskSearch, setTaskSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [assignMenuTaskId, setAssignMenuTaskId] = useState(null);
  const [focusedColumn, setFocusedColumn] = useState('all'); // all | todo | in_progress | blocked | completed
  const [refreshing, setRefreshing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    if (!copiedCode) return;
    const timeout = window.setTimeout(() => setCopiedCode(null), 2200);
    return () => window.clearTimeout(timeout);
  }, [copiedCode]);

  // Files / Links
  const [fileSearch, setFileSearch] = useState('');
  const [techSearch, setTechSearch] = useState('');
  const [techStatus, setTechStatus] = useState('');
  const [linkType, setLinkType] = useState('');
  const [activitySearch, setActivitySearch] = useState('');
  const [fileAction, setFileAction] = useState(null);
  const fileActionBusy = useRef(false);
  const uploading = fileAction?.kind === 'upload' && fileAction.status === 'pending';
  const [newLink, setNewLink] = useState({ label: '', url: '', link_type: 'github', description: '' });

  /* Queries */
  const { data: projectRes, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(projectId),
    enabled: !!projectId,
  });

  const { data: progressRes } = useQuery({
    queryKey: ['progress', projectId],
    queryFn: () => api.getProgress(projectId),
    enabled: !!projectId,
  });

  const { data: tasksRes, isError: tasksFailed, refetch: refetchTasks } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => api.listTasks(projectId),
    enabled: !!projectId && ['tasks', 'overview', 'team'].includes(tab),
  });

  const { data: filesRes, isError: filesFailed, refetch: refetchFiles } = useQuery({
    queryKey: ['files', projectId],
    queryFn: () => api.listFiles(projectId),
    enabled: !!projectId && tab === 'files',
  });

  const { data: linksRes, isError: linksFailed, refetch: refetchLinks } = useQuery({
    queryKey: ['links', projectId],
    queryFn: () => api.listLinks(projectId),
    enabled: !!projectId && tab === 'links',
  });

  const { data: activityRes, isError: activityFailed } = useQuery({
    queryKey: ['activity', projectId],
    queryFn: () => api.listActivity(projectId),
    enabled: !!projectId && tab === 'activity',
  });

  /* Mutations */
  const createTaskMutation = useMutation({
    mutationFn: (data) => api.createTask(projectId, data),
    onSuccess: (_d, vars) => {
      const assignee = members.find((m) => m.student_id === vars.assigned_to);
      toast.success(
        vars.assigned_to && assignee
          ? `Task created & assigned to ${assignee.student?.full_name || 'member'}`
          : 'Task created'
      );
      setNewTaskTitle('');
      setNewTaskAssignee('');
      setNewTaskPriority('medium');
      refetchTasks();
      queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
    },
    onError: (e) => toast.error(e.message || 'Could not create task'),
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, data }) => api.updateTask(projectId, taskId, data),
    onSuccess: (_d, vars) => {
      refetchTasks();
      queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      setAssignMenuTaskId(null);

      if (vars.data?.status) {
        const label = KANBAN.find(({ id }) => id === vars.data.status)?.label || vars.data.status;
        toast.success(vars.data.assigned_to ? `Moved to ${label} and assigned to you` : `Moved to ${label}`);
      } else if (vars.data?.assigned_to !== undefined) {
        const assignee = members.find((member) => member.student_id === vars.data.assigned_to);
        toast.success(vars.data.assigned_to ? `Assigned to ${assignee?.student?.full_name || 'member'}` : 'Task unassigned');
      }
    },
    onError: (e) => toast.error(e.message || 'Could not update task'),
  });

  /* Handlers */
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || fileActionBusy.current) return;
    if (file.size > 20 * 1024 * 1024) {
      setFileAction({ kind: 'upload', status: 'error', name: file.name, message: 'Choose a file no larger than 20 MB.' });
      e.target.value = '';
      return;
    }
    fileActionBusy.current = true;
    setFileAction({ kind: 'upload', status: 'pending', name: file.name });
    try {
      const urlRes = await api.getUploadUrl(projectId, {
        filename: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        file_kind: 'other',
      });
      if (!urlRes.signed_url) throw new Error(urlRes.error || 'Storage not ready');
      const up = await fetch(urlRes.signed_url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });
      if (!up.ok) throw new Error('Upload failed');
      await api.confirmUpload(projectId, {
        storage_path: urlRes.storage_path,
        original_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        file_kind: 'other',
      });
      setFileAction(null);
      toast.success(`Uploaded “${file.name}”`);
      refetchFiles();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      setFileAction({ kind: 'upload', status: 'error', name: file.name, message: err?.message || 'Upload failed' });
    } finally {
      fileActionBusy.current = false;
      e.target.value = '';
    }
  };

  const handleDownload = async (id) => {
    try {
      const res = await api.getDownloadUrl(projectId, id);
      window.open(res.url, '_blank');
    } catch (e) {
      toast.error(e.message || 'Download failed');
    }
  };

  const handleDeleteFile = async () => {
    if (fileActionBusy.current || fileAction?.kind !== 'delete') return;
    const action = fileAction;
    fileActionBusy.current = true;
    setFileAction({ ...action, status: 'pending', message: undefined });
    try {
      await api.deleteFile(projectId, action.id);
      setFileAction(null);
      toast.success('File deleted');
      refetchFiles();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    } catch (error) {
      setFileAction({ ...action, status: 'error', message: error?.message || 'Delete failed' });
    } finally {
      fileActionBusy.current = false;
    }
  };

  const handleAddLink = async () => {
    if (!newLink.label || !newLink.url) return;
    try {
      await api.createLink(projectId, newLink);
      toast.success(`Link “${newLink.label}” added`);
      setNewLink({ label: '', url: '', link_type: 'github', description: '' });
      refetchLinks();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    } catch (e) {
      toast.error(e?.message || 'Could not add link');
    }
  };

  /* Derived */
  const p = projectRes?.project;
  const progress = progressRes?.progress;
  const codeCopied = Boolean(p?.project_code && copiedCode === p.project_code);
  const allTasks = tasksRes?.tasks || [];
  const members = useMemo(
    () => (p?.members || []).filter((m) => m.membership_status === 'active'),
    [p]
  );
  const isLeader = members.some((m) => m.student_id === user?.id && m.team_role === 'leader');

  const filteredTasks = useMemo(() => {
    return allTasks.filter((t) => {
      if (taskSearch) {
        const q = taskSearch.toLowerCase();
        if (!t.title?.toLowerCase().includes(q) && !t.description?.toLowerCase().includes(q)) return false;
      }
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== 'all') {
        const assigneeId = t.assignee?.id ?? t.assigned_to;
        if (assigneeFilter === 'unassigned' ? Boolean(assigneeId) : assigneeId !== assigneeFilter) return false;
      }
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      return true;
    });
  }, [allTasks, taskSearch, priorityFilter, assigneeFilter, statusFilter]);

  const daysLeft = useMemo(() => {
    if (!p?.end_date) return null;
    return Math.ceil((new Date(p.end_date) - new Date()) / 86400000);
  }, [p]);

  const health = HEALTH[progress?.health] || HEALTH.on_track;

  const openTasks = allTasks.filter((t) => t.status !== 'completed');
  const overdueTasks = openTasks.filter(
    (t) => t.due_date && new Date(t.due_date) < new Date(new Date().toDateString())
  );
  const unassignedTasks = openTasks.filter((t) => !t.assignee);

  const memberWorkload = useMemo(() => {
    return members.map((m) => {
      const assigned = allTasks.filter((t) => (t.assignee?.id ?? t.assigned_to) === m.student_id);
      const done = assigned.filter((t) => t.status === 'completed').length;
      return {
        member: m,
        total: assigned.length,
        done,
        inProgress: assigned.filter((t) => t.status === 'in_progress').length,
        blocked: assigned.filter((t) => t.status === 'blocked').length,
        completion: assigned.length ? Math.round((done / assigned.length) * 100) : 0,
      };
    });
  }, [members, allTasks]);

  const totalFileSize = useMemo(
    () => (filesRes?.files || []).reduce((s, f) => s + (f.size_bytes || 0), 0),
    [filesRes]
  );

  const technologies = p?.technologies || [];
  const technologyStatuses = [...new Set(technologies.map((item) => item.usage_status).filter(Boolean))];
  const visibleTechnologies = technologies.filter((item) =>
    (!techStatus || item.usage_status === techStatus)
    && (item.technology?.name || '').toLowerCase().includes(techSearch.trim().toLowerCase())
  );
  const files = filesRes?.files || [];
  const visibleFiles = files.filter((file) =>
    (file.original_name || '').toLowerCase().includes(fileSearch.trim().toLowerCase())
  );
  const links = linksRes?.links || [];
  const visibleLinks = links.filter((link) => !linkType || (link.link_type || 'other') === linkType);
  const activity = activityRes?.activity || [];
  const visibleActivity = activity.filter((event) =>
    [event.actor?.full_name, event.action?.replace(/[._]/g, ' '), event.metadata?.title]
      .filter(Boolean).join(' ').toLowerCase().includes(activitySearch.trim().toLowerCase())
  );

  /* Sidebar counts */
  const counts = useMemo(
    () => ({
      overview: undefined,
      tasks: allTasks.length || 0,
      team: members.length || 0,
      tech: (p?.technologies || []).length || 0,
      files: (filesRes?.files || []).length || 0,
      links: (linksRes?.links || []).length || 0,
      activity: (activityRes?.activity || []).length || 0,
    }),
    [allTasks.length, members.length, p, filesRes, linksRes, activityRes]
  );

  /* Loading / Not found */
  if (isLoading) {
    return (
      <div className="project-workspace w-full min-w-0 space-y-4 pb-8">
        <style>{workspaceStyles}</style>
        <div className={cn(card, 'h-14 animate-pulse bg-neutral-50 dark:bg-white/[0.02]')} />
        <div className={cn(card, 'h-52 animate-pulse bg-neutral-50 dark:bg-white/[0.02]')} />
        <div className="workspace-metrics grid gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={cn(card, 'h-24 animate-pulse bg-neutral-50 dark:bg-white/[0.02]')} />
          ))}
        </div>
      </div>
    );
  }

  if (!p) {
    return (
      <div className={cn(card, 'mx-auto max-w-lg p-10 text-center sm:p-12')}>
        <div className={cn(iconBox, 'mx-auto h-12 w-12 rounded-[24px]', TONES.red)}>
          <AlertCircle size={22} aria-hidden="true" />
        </div>
        <p className={cn('mt-4 text-lg', heading)}>Project not found</p>
        <p className={cn('mt-1 text-sm', muted)}>You may no longer have access.</p>
        <Link to="/app/projects" className={cn(secondaryButton, 'mt-5')}>
          <ArrowLeft size={16} /> Back to projects
        </Link>
      </div>
    );
  }

  /* ───────────────────────── RENDER ───────────────────────── */

  const metricItems = [
    { icon: Users, label: 'Members', value: members.length, hint: `${members.filter((m) => m.team_role === 'leader').length} leader`, tone: 'emerald' },
    { icon: CheckSquare, label: 'Tasks', value: allTasks.length || progress?.total_tasks || 0, hint: `${progress?.completed_tasks || 0} done`, tone: 'sky' },
    { icon: Target, label: 'Progress', value: `${progress?.task_progress ?? 0}%`, hint: `${progress?.completed_milestones || 0}/${progress?.total_milestones || 0} milestones`, tone: 'violet' },
    {
      icon: CalendarDays,
      label: 'Deadline',
      value: daysLeft === null ? '—' : daysLeft < 0 ? `${Math.abs(daysLeft)}d over` : `${daysLeft}d left`,
      hint: p.end_date ? formatDate(p.end_date) : 'No end date',
      tone: daysLeft !== null && daysLeft < 0 ? 'red' : 'amber',
      valueTone: daysLeft !== null && daysLeft < 0 ? 'text-red-600 dark:text-red-300' : daysLeft !== null && daysLeft <= 7 ? 'text-amber-600 dark:text-amber-300' : '',
    },
  ];

  return (
    <div className="project-workspace w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{workspaceStyles}</style>

      {/* Breadcrumb bar */}
      <div className={cn(card, 'flex flex-wrap items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4')}>
        <BrandMark size={32} className="sm:h-9 sm:w-9" />
        <div className="hidden min-w-0 md:block">
          <p className="text-sm font-semibold leading-4 tracking-tight text-slate-950 dark:text-white">{BRAND.name}</p>
          <p className={cn('mt-0.5 text-xs leading-4', muted)}>{BRAND.tagline}</p>
        </div>
        <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-slate-200 dark:bg-white/10 md:block" />
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1 basis-40">
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-xs font-medium text-slate-600 dark:text-neutral-300 sm:text-sm">
            <li className="hidden items-center gap-1.5 px-1.5 sm:inline-flex">
              <Home aria-hidden="true" size={14} className="text-slate-400" /> Workspace
            </li>
            <li className="inline-flex items-center gap-1">
              <ChevronRight aria-hidden="true" size={14} className="hidden shrink-0 text-slate-400 sm:block" />
              <Link to="/app/projects" className={cn('inline-flex min-h-8 items-center gap-1.5 rounded-lg px-1.5 hover:bg-slate-100 hover:text-indigo-700 dark:hover:bg-white/10 dark:hover:text-indigo-300', focus)}>
                <FolderKanban aria-hidden="true" size={14} /> Projects
              </Link>
            </li>
            <li className="flex min-w-0 max-w-full items-center gap-1">
              <ChevronRight aria-hidden="true" size={14} className="shrink-0 text-slate-400" />
              <span aria-current="page" className="inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-lg bg-indigo-50 px-2 font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20">
                <FileText aria-hidden="true" size={14} className="shrink-0" />
                <span className="truncate" title={p.title}>{p.title}</span>
              </span>
            </li>
          </ol>
        </nav>
        <button
          type="button"
          disabled={refreshing}
          onClick={async () => {
            if (refreshing) return;
            setRefreshing(true);
            try {
              await Promise.all([
                queryClient.refetchQueries({ queryKey: ['project', projectId], type: 'active' }),
                queryClient.refetchQueries({ queryKey: ['progress', projectId], type: 'active' }),
                queryClient.refetchQueries({ queryKey: ['tasks', projectId], type: 'all' }),
                queryClient.refetchQueries({ queryKey: ['files', projectId], type: 'all' }),
                queryClient.refetchQueries({ queryKey: ['links', projectId], type: 'all' }),
                queryClient.refetchQueries({ queryKey: ['activity', projectId], type: 'all' }),
              ]);
            } finally {
              setRefreshing(false);
            }
          }}
          aria-busy={refreshing}
          className={cn(buttonBase, focus, neutralButton, 'ml-auto min-h-11 min-w-[7rem] px-4')}
        >
          <RefreshCw size={16} aria-hidden="true" className={refreshing ? 'motion-safe:animate-spin' : ''} />
          <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
        </button>
      </div>

      {/* Project hero */}
      <section className={cn(card, 'overflow-hidden')}>
        <div className={cn('flex flex-col gap-4 border-b p-4 sm:p-6 lg:flex-row lg:items-start lg:justify-between', cardTint.violet)}>
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Link to="/app/projects" aria-label="Back to projects" className={cn(iconButton, 'mt-1')}>
              <ArrowLeft size={16} />
            </Link>
            <div className={cn(iconBox, 'mt-0.5 h-11 w-11 bg-indigo-600 text-white shadow-sm sm:h-14 sm:w-14 sm:rounded-[18px]')}>
              <Layers aria-hidden="true" size={24} strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="min-w-0 break-words text-xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                {p.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', health.className)}>
                  <span className={cn('h-1.5 w-1.5 rounded-full', health.dot)} />
                  {health.label}
                </span>
                {p.stage && (
                  <span className={chip}>
                    <Layers size={12} aria-hidden="true" className={ICON.violet} />
                    <span className="capitalize">{p.stage.replace('_', ' ')}</span>
                  </span>
                )}
                <span className={cn(chip, 'font-mono')}>{p.project_code}</span>
                <span className={cn(chip, 'capitalize')}>{p.status?.replaceAll('_', ' ')}</span>
                {p.start_date && (
                  <span className={chip}>
                    <CalendarDays size={12} aria-hidden="true" className={ICON.sky} />
                    {formatDate(p.start_date)}
                    {p.end_date ? ` → ${formatDate(p.end_date)}` : ''}
                  </span>
                )}
              </div>
              {p.short_description && (
                <p className={cn('mt-3 max-w-3xl text-sm leading-6', muted)}>
                  {p.short_description}
                </p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            {['draft', 'awaiting_members', 'changes_requested'].includes(p.status) && (
              <Link to={`/app/projects/${p.id}/setup`} className={secondaryButton}>
                <PencilLine size={15} /> Edit setup
              </Link>
            )}
          </div>
        </div>

        {/* Metric tiles */}
        <div className="workspace-metrics grid gap-3 p-4 sm:px-6 sm:py-5">
          {metricItems.map((item) => (
            <div key={item.label} className={cn(insetCardRadius, 'min-w-0 border p-3.5 sm:p-4', cardTint[item.tone], workspaceHover)}>
              <div className={cn('flex items-center gap-2 text-sm font-medium', muted)}>
                <span className={cn(iconBox, 'h-8 w-8 rounded-[10px]', TONES[item.tone])}>
                  <item.icon aria-hidden="true" size={16} strokeWidth={1.8} />
                </span>
                {item.label}
              </div>
              <p className={cn('mt-2 text-xl font-semibold tracking-tight tabular-nums text-slate-950 dark:text-white', item.valueTone)}>{item.value}</p>
              <p className={cn('mt-0.5 text-xs', muted)}>{item.hint}</p>
            </div>
          ))}
        </div>

        {/* Detailed progress */}
        <div className="border-t border-neutral-100 px-4 py-4 dark:border-white/[0.07] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className={cn(iconBox, 'h-8 w-8', TONES.violet)}>
                <TrendingUp size={15} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-neutral-900 dark:text-white">Overall progress</p>
                <p className={cn('text-xs', muted)}>
                  {progress?.completed_tasks || 0} of {progress?.total_tasks || allTasks.length || 0} tasks complete
                  {(progress?.total_milestones || 0) > 0 && (
                    <> · {progress?.completed_milestones || 0}/{progress?.total_milestones || 0} milestones</>
                  )}
                </p>
              </div>
            </div>
            <span className="text-lg font-semibold tabular-nums text-neutral-900 dark:text-white">
              {progress?.task_progress ?? 0}%
            </span>
          </div>
          <div className="mt-3">
            <TaskStatusBar tasks={allTasks} showLegend />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Open', value: openTasks.length, tone: 'sky' },
              { label: 'Overdue', value: overdueTasks.length, tone: overdueTasks.length ? 'red' : 'neutral' },
              { label: 'Unassigned', value: unassignedTasks.length, tone: unassignedTasks.length ? 'amber' : 'neutral' },
              { label: 'Done', value: progress?.completed_tasks || 0, tone: 'emerald' },
            ].map((s) => (
              <div key={s.label} className={cn('flex items-center gap-2 rounded-[16px] border px-3 py-2', cardTint[s.tone])}>
                <span className={cn('h-1.5 w-1.5 rounded-full',
                  s.tone === 'sky' ? 'bg-sky-500' :
                  s.tone === 'red' ? 'bg-red-500' :
                  s.tone === 'amber' ? 'bg-amber-500' :
                  s.tone === 'emerald' ? 'bg-emerald-500' : 'bg-neutral-400'
                )} />
                <span className={cn('text-xs', muted)}>{s.label}</span>
                <span className="ml-auto text-sm font-semibold tabular-nums text-neutral-900 dark:text-white">
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two-column layout: sticky sidebar + content */}
      <div className="workspace-layout grid gap-5">
        <aside className="workspace-sidebar min-w-0">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-5 overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className={cn(card, 'p-3')}>
              <WorkspaceSidebar
                activeTab={tab}
                onSelect={setTab}
                counts={counts}
                projectCode={p.project_code}
                status={p.status}
                isLeader={isLeader}
                memberCount={members.length}
              />
            </div>
          </div>
        </aside>

        <div className="workspace-content min-w-0 space-y-5">
          <div className="workspace-mobile-nav">
            <WorkspaceSidebar mobile activeTab={tab} onSelect={setTab} counts={counts} />
          </div>

          {/* ═══════════════ OVERVIEW ═══════════════ */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="workspace-overview grid items-start gap-4 sm:gap-5">
                <SectionCard title="Completion breakdown" description="How tasks and milestones are progressing." icon={TrendingUp} tone="violet">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <TaskStatusRing tasks={allTasks} percent={progress?.task_progress ?? 0} />
                    <div className="min-w-0 flex-1 space-y-4">
                      <div>
                        <div className="mb-1.5 flex justify-between text-sm">
                          <span className={muted}>Tasks</span>
                          <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
                            {progress?.completed_tasks || 0}/{progress?.total_tasks || allTasks.length}
                          </span>
                        </div>
                        <TaskStatusBar tasks={allTasks} showLegend />
                      </div>
                      {progress?.total_milestones > 0 && (
                        <div>
                          <div className="mb-1.5 flex justify-between text-sm">
                            <span className={muted}>Milestones</span>
                            <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
                              {progress.completed_milestones}/{progress.total_milestones}
                            </span>
                          </div>
                          <ProgressBar
                            label="Milestone completion"
                            barClass="bg-emerald-500 dark:bg-emerald-400"
                            value={
                              progress.total_milestones
                                ? (progress.completed_milestones / progress.total_milestones) * 100
                                : 0
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </SectionCard>

                <SectionCard title="Quick insights" description="What needs attention right now." icon={Activity} tone="amber">
                  <dl className="space-y-2.5">
                    {[
                      { label: 'Open tasks', value: openTasks.length, icon: CheckSquare, tone: 'sky' },
                      { label: 'Overdue', value: overdueTasks.length, icon: Clock, tone: overdueTasks.length ? 'red' : 'neutral' },
                      { label: 'Unassigned', value: unassignedTasks.length, icon: UserPlus, tone: unassignedTasks.length ? 'amber' : 'neutral' },
                      { label: 'Team size', value: members.length, icon: Users, tone: 'violet' },
                    ].map(({ label, value, icon: Icon, tone }) => (
                      <div key={label} className={cn('flex items-center justify-between gap-3 rounded-[20px] border px-3 py-2.5', cardTint[tone])}>
                        <dt className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-neutral-200">
                          <span className={cn(iconBox, 'h-8 w-8 rounded-[10px]', TONES[tone])}>
                            <Icon aria-hidden="true" size={15} strokeWidth={1.8} />
                          </span>
                          {label}
                        </dt>
                        <dd className="text-base font-semibold tabular-nums text-slate-950 dark:text-white">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </SectionCard>
              </div>

              <div className="workspace-overview grid items-start gap-4 sm:gap-5">
                <WorkspaceClock startDate={p.start_date} endDate={p.end_date} openTasks={openTasks} tasksReady={Boolean(tasksRes)} />
                <WorkspaceBarChart
                  title="Upcoming deadlines"
                  description="Open tasks grouped by due date."
                  icon={CalendarDays}
                  tone="sky"
                  rows={tasksRes && openTasks.length ? deadlineChartRows(openTasks) : []}
                  emptyText={tasksFailed ? 'Could not load tasks.' : tasksRes ? 'No open tasks to schedule.' : 'Loading tasks…'}
                />
              </div>
              <WorkspaceBarChart
                title="Task status breakdown"
                description="Every project task by status."
                icon={Activity}
                tone="emerald"
                rows={tasksRes && allTasks.length ? getTaskStatusSegments(allTasks).map(({ id, label, count, fill }) => ({
                  id, label, value: count, fill, detail: `${count} of ${allTasks.length} project tasks`,
                })) : []}
                emptyText={tasksFailed ? 'Could not load tasks.' : tasksRes ? 'No project tasks yet.' : 'Loading tasks…'}
              />
            </div>
          )}

          {/* ═══════════════ TASKS ═══════════════ */}
          {tab === 'tasks' && (
            <div className="space-y-5">
              <SectionCard title="New task" description="Add work to the board." icon={Plus} tone="emerald">
                <div className={cn('workspace-task-composer grid items-end gap-3', isLeader && 'has-assignment')}>
                  <div className="workspace-task-title min-w-0">
                    <label htmlFor="workspace-task-title" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Task title</label>
                    <input id="workspace-task-title"
                      className={workspaceField}
                      placeholder="What needs to be done?"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                    />
                  </div>
                  {isLeader && (
                    <>
                      <div className="min-w-0">
                        <label htmlFor="workspace-task-assignee" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Assign to</label>
                        <select id="workspace-task-assignee"
                          className={workspaceField}
                          value={newTaskAssignee}
                          onChange={(e) => setNewTaskAssignee(e.target.value)}
                        >
                          <option value="">Unassigned</option>
                          {members.map((m) => (
                            <option key={m.student_id} value={m.student_id}>
                              {m.student?.full_name || 'Member'}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="workspace-task-priority" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Priority</label>
                        <select id="workspace-task-priority"
                          className={workspaceField}
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(e.target.value)}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    disabled={!newTaskTitle.trim() || createTaskMutation.isPending}
                    onClick={() =>
                      createTaskMutation.mutate({
                        title: newTaskTitle.trim(),
                        priority: newTaskPriority,
                        assigned_to: newTaskAssignee || undefined,
                      })
                    }
                    className={cn(primaryButton, 'whitespace-nowrap')}
                  >
                    {createTaskMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                    {isLeader && newTaskAssignee ? 'Create & assign' : 'Create task'}
                  </button>
                </div>
              </SectionCard>

              <SectionCard
                title="Filter tasks"
                description={`${filteredTasks.length} of ${allTasks.length} tasks`}
                icon={Search}
                tone="sky"
                action={
                  (taskSearch || priorityFilter !== 'all' || assigneeFilter !== 'all' || statusFilter !== 'all' || focusedColumn !== 'all') ? (
                    <button type="button" className={cn(secondaryButton, 'min-h-9 px-3 text-xs')} onClick={() => {
                      setTaskSearch('');
                      setPriorityFilter('all');
                      setAssigneeFilter('all');
                      setStatusFilter('all');
                      setFocusedColumn('all');
                    }}><X size={14} aria-hidden="true" /> Clear filters</button>
                  ) : null
                }
              >
                <div aria-label="Task filters" role="group">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {user?.id && (
                      <button type="button" aria-pressed={assigneeFilter === user.id}
                        onClick={() => setAssigneeFilter(assigneeFilter === user.id ? 'all' : user.id)}
                        className={cn(buttonBase, focus, 'min-h-10 px-3.5', assigneeFilter === user.id ? selectedButton : neutralButton)}>
                        <UserCircle size={16} aria-hidden="true" /> My tasks
                      </button>
                    )}
                    <button type="button" aria-pressed={assigneeFilter === 'unassigned'}
                      onClick={() => setAssigneeFilter(assigneeFilter === 'unassigned' ? 'all' : 'unassigned')}
                      className={cn(buttonBase, focus, 'min-h-10 px-3.5', assigneeFilter === 'unassigned' ? selectedButton : neutralButton)}>
                      <UserPlus size={16} aria-hidden="true" /> Unassigned
                    </button>
                  </div>
                  <div className="workspace-task-filters grid items-center gap-2.5">
                    <div className="workspace-task-search relative min-w-0">
                      <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
                      <input
                        className={cn(workspaceField, 'pl-10')} style={{ paddingInlineStart: 44 }}
                        placeholder="Search tasks…"
                        aria-label="Search tasks"
                        value={taskSearch}
                        onChange={(e) => setTaskSearch(e.target.value)}
                      />
                    </div>
                    <select className={workspaceField} aria-label="Filter by priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                      <option value="all">All priorities</option>
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                    <select className={workspaceField} aria-label="Filter by assignee" value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
                      <option value="all">Anyone</option>
                      <option value="unassigned">Unassigned</option>
                      {user?.id && !members.some((member) => member.student_id === user.id) && <option value={user.id}>Me</option>}
                      {members.map((m) => (
                        <option key={m.student_id} value={m.student_id}>
                          {m.student?.full_name || 'Member'}
                        </option>
                      ))}
                    </select>
                    <select className={workspaceField} aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="all">All statuses</option>
                      {KANBAN.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <p className="sr-only" aria-live="polite">{filteredTasks.length} of {allTasks.length} tasks</p>
                </div>
              </SectionCard>

              {/* Status navigation */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFocusedColumn('all')}
                  aria-pressed={focusedColumn === 'all'}
                  className={cn(buttonBase, focus, 'min-h-9 px-3.5 text-xs', focusedColumn === 'all' ? selectedButton : neutralButton)}
                >
                  All
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums', focusedColumn === 'all' ? 'bg-white/70 dark:bg-white/10' : 'bg-neutral-100 dark:bg-white/10')}>
                    {filteredTasks.length}
                  </span>
                </button>
                {KANBAN.map((col) => {
                  const n = filteredTasks.filter((t) => t.status === col.id).length;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setFocusedColumn(col.id)}
                      aria-pressed={focusedColumn === col.id}
                      className={cn(buttonBase, focus, 'min-h-9 px-3.5 text-xs', focusedColumn === col.id ? selectedButton : neutralButton)}
                    >
                      <span className={cn('h-2 w-2 rounded-full', col.accent)} />
                      {col.label}
                      <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums', focusedColumn === col.id ? 'bg-white/70 dark:bg-white/10' : 'bg-neutral-100 dark:bg-white/10')}>
                        {n}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Kanban board */}
              <div className={cn('grid gap-4', focusedColumn === 'all' ? 'workspace-board' : 'grid-cols-1')}>
                {KANBAN.filter((col) => focusedColumn === 'all' || focusedColumn === col.id).map((col) => {
                  const colTasks = filteredTasks.filter((t) => t.status === col.id);
                  const ColIcon = COLUMN_ICON[col.id];
                  return (
                    <div
                      key={col.id}
                      className={cn(cardRadius, 'flex min-h-[300px] min-w-0 flex-col overflow-hidden border bg-white shadow-sm dark:bg-white/[0.03]', COLUMN_BORDER[col.id])}
                    >
                      <div className={cn('flex items-center justify-between border-b px-3.5 py-3', COLUMN_HEADER[col.id])}>
                        <div className="flex items-center gap-2.5">
                          <span className={cn(iconBox, 'h-8 w-8 shadow-sm', TONES[col.tone])}>
                            <ColIcon size={15} aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wide text-neutral-800 dark:text-neutral-100">{col.label}</h3>
                            <p className={cn('text-[10px] font-medium', muted)}>
                              {colTasks.length} {colTasks.length === 1 ? 'task' : 'tasks'}
                            </p>
                          </div>
                        </div>
                        <span className={cn('inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold tabular-nums shadow-sm', TONES[col.tone])}>
                          {colTasks.length}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
                        {colTasks.map((t) => {
                          const pr = PRIORITY[t.priority] || PRIORITY.medium;
                          const due = relativeDue(t.due_date);
                          const pendingUpdate = updateTaskMutation.isPending && updateTaskMutation.variables?.taskId === t.id
                            ? updateTaskMutation.variables.data
                            : null;
                          const assigning = pendingUpdate && !pendingUpdate.status && 'assigned_to' in pendingUpdate;
                          return (
                            <div
                              key={t.id}
                              className={cn(insetCardRadius, 'group border border-slate-200 bg-white p-3.5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]', workspaceHover)}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium leading-snug text-neutral-900 dark:text-white">{t.title}</p>
                                <span className={cn('shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase', pr.className)}>
                                  {pr.label}
                                </span>
                              </div>
                              {t.description && (
                                <p className={cn('mt-1.5 line-clamp-2 text-xs', muted)}>{t.description}</p>
                              )}
                              {due && (
                                <span className={cn('mt-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium', DUE_TONE[due.tone])}>
                                  <Clock size={11} /> {due.text}
                                </span>
                              )}
                              <div className="mt-2.5 flex items-center justify-between border-t border-neutral-100 pt-2.5 dark:border-white/[0.07]">
                                <div className="flex min-w-0 items-center gap-1.5">
                                  {t.assignee ? (
                                    <>
                                      <Avatar name={t.assignee.full_name} src={t.assignee.avatar_url} size={20} />
                                      <span className={cn('truncate text-xs', muted)}>{t.assignee.full_name?.split(' ')[0]}</span>
                                    </>
                                  ) : (
                                    <span className="text-xs text-neutral-400">Unassigned</span>
                                  )}
                                </div>
                                {isLeader && (
                                  <div className="relative">
                                    <button
                                      type="button"
                                      onClick={() => setAssignMenuTaskId((id) => (id === t.id ? null : t.id))}
                                      disabled={updateTaskMutation.isPending}
                                      aria-expanded={assignMenuTaskId === t.id}
                                      aria-busy={Boolean(assigning)}
                                      className={cn(buttonBase, focus, neutralButton, 'min-h-9 px-2.5 text-xs')}
                                    >
                                      {assigning ? <Loader2 size={14} className="motion-safe:animate-spin" /> : <UserPlus size={14} />}
                                      {assigning ? 'Assigning…' : t.assignee ? 'Reassign' : 'Assign'}
                                    </button>
                                    {assignMenuTaskId === t.id && (
                                      <div className="absolute right-0 z-20 mt-1 w-52 rounded-[20px] border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-neutral-900">
                                        <div className="mb-1 flex items-center justify-between px-2 py-1">
                                          <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Assign to</span>
                                          <button type="button" aria-label="Close assignment options" className={cn(iconButton, 'h-7 w-7')} onClick={() => setAssignMenuTaskId(null)}>
                                            <X size={12} className="text-neutral-400" />
                                          </button>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: { assigned_to: null } })}
                                          disabled={updateTaskMutation.isPending}
                                          className={cn(buttonBase, focus, 'min-h-9 w-full justify-start border-transparent px-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-white/10')}
                                        >
                                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 text-[10px] dark:bg-white/10">—</span>
                                          Unassigned
                                          {assigning && pendingUpdate.assigned_to === null && (
                                            <Loader2 size={14} className="ml-auto motion-safe:animate-spin" aria-hidden="true" />
                                          )}
                                        </button>
                                        {members.map((m) => (
                                          <button
                                            key={m.student_id}
                                            type="button"
                                            onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: { assigned_to: m.student_id } })}
                                            disabled={updateTaskMutation.isPending}
                                            className={cn(buttonBase, focus, 'min-h-9 w-full justify-start border-transparent px-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-white/10')}
                                          >
                                            <Avatar name={m.student?.full_name} src={m.student?.avatar_url} size={20} />
                                            <span className="truncate">{m.student?.full_name || 'Member'}</span>
                                            {assigning && pendingUpdate.assigned_to === m.student_id ? (
                                              <Loader2 size={14} className="ml-auto motion-safe:animate-spin" aria-hidden="true" />
                                            ) : t.assignee?.id === m.student_id && (
                                              <CheckCircle2 size={12} className="ml-auto text-emerald-500" />
                                            )}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                              {col.id !== 'completed' && (
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  {KANBAN.filter((status) => status.id !== col.id).map((status) => {
                                    const { icon: StatusIcon, tone } = TASK_STATUS_STYLE[status.id];
                                    const moving = pendingUpdate?.status === status.id;
                                    return (
                                      <button
                                        key={status.id}
                                        type="button"
                                        aria-label={`Move to ${status.label}`}
                                        aria-busy={moving}
                                        disabled={updateTaskMutation.isPending}
                                        onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: taskMovePayload(t, status.id, user?.id) })}
                                        className={cn(buttonBase, focus, TONES[tone], 'min-h-8 border-transparent px-2.5 text-xs enabled:hover:border-current')}
                                      >
                                        {moving ? <Loader2 size={13} className="motion-safe:animate-spin" /> : <StatusIcon size={13} />}
                                        {status.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {colTasks.length === 0 && (
                          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[24px] border border-dashed border-neutral-200 bg-neutral-50/50 px-3 py-8 dark:border-white/10 dark:bg-white/[0.02]">
                            <span className={cn(iconBox, 'h-9 w-9 rounded-[16px]', TONES[col.tone])}>
                              <ColIcon size={16} aria-hidden="true" />
                            </span>
                            <p className={cn('text-xs font-medium', muted)}>{col.empty}</p>
                            {col.id === 'todo' && isLeader && (
                              <p className={cn('text-center text-[10px]', muted)}>Use the form above to create a task</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ═══════════════ TEAM ═══════════════ */}
          {tab === 'team' && (
            <div className="space-y-5">
              {p.project_code && (
                <section className={cn(card, cardTint.violet, 'flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5')}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={cn(iconBox, 'h-11 w-11', TONES.violet)}>
                      <Link2 size={20} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className={cn('text-xs font-medium uppercase tracking-wide', muted)}>Project join code</p>
                      <p className="mt-0.5 break-all font-mono text-xl font-bold text-neutral-900 dark:text-white">{p.project_code}</p>
                      <p className={cn('mt-0.5 text-xs', muted)}>Share with teammates so they can join.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(p.project_code);
                        setCopiedCode(p.project_code);
                      } catch {
                        toast.error('Could not copy code. Select and copy it manually.');
                      }
                    }}
                    className={cn(secondaryButton, 'min-w-[8rem]', codeCopied && TONES.emerald)}
                  >
                    {codeCopied ? <CheckCircle2 size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                    <span aria-live="polite">{codeCopied ? 'Copied' : 'Copy code'}</span>
                  </button>
                </section>
              )}

              <WorkspaceBarChart
                title="Team workload"
                description="Tasks assigned to each member."
                icon={Users}
                tone="violet"
                rows={tasksRes && memberWorkload.some(({ total }) => total > 0) ? memberWorkload.map(({ member, total, done, inProgress, blocked }) => ({
                  id: member.student_id,
                  label: member.student?.full_name || 'Member',
                  value: total,
                  fill: 'bg-indigo-500',
                  detail: `${total} assigned · ${done} completed · ${inProgress} in progress · ${blocked} blocked`,
                })) : []}
                emptyText={tasksFailed ? 'Could not load team workload.' : tasksRes ? 'No tasks assigned to team members yet.' : 'Loading team workload…'}
              />
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {memberWorkload.map(({ member: m, total, done, inProgress, blocked, completion }) => {
                  const student = m.student;
                  const name = student?.full_name || 'Member';
                  const leader = m.team_role === 'leader';
                  const details = [
                    { label: 'Registration no.', value: student?.registration_number, icon: FileText, tone: 'sky' },
                    { label: 'Roll no.', value: student?.roll_number, icon: ListChecks, tone: 'neutral' },
                    { label: 'Branch', value: student?.branch, icon: GraduationCap, tone: 'violet' },
                    { label: 'Semester', value: student?.semester, icon: Layers, tone: 'amber' },
                    { label: 'Academic year', value: student?.academic_year, icon: BookOpen, tone: 'emerald' },
                    { label: 'Session', value: student?.session_year, icon: CalendarDays, tone: 'sky' },
                  ].filter(({ value }) => value != null && value !== '');

                  return (
                    <article key={m.id || m.student_id} className={cn(card, workspaceHover, 'flex h-full flex-col overflow-hidden')}>
                      <div className={cn('flex min-w-0 items-center gap-3 border-b px-4 py-3.5 sm:px-5', cardTint[leader ? 'violet' : 'neutral'])}>
                        <Avatar name={name} src={student?.avatar_url} size={48} />
                        <div className="min-w-0">
                          <h3 className="break-words text-base font-semibold text-slate-950 dark:text-white">{name}</h3>
                          <span className={cn('mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize', TONES[leader ? 'violet' : 'neutral'])}>
                            {m.team_role || 'member'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
                        {details.length > 0 && (
                          <dl className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                            {details.map(({ label, value, icon: Icon, tone }) => (
                              <div key={label} className="min-w-0 rounded-[16px] border border-slate-100 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                                <dt className={cn('flex items-center gap-1.5 text-xs', muted)}>
                                  <span className={cn(iconBox, 'h-5 w-5 rounded-md', TONES[tone])}><Icon size={12} aria-hidden="true" /></span> {label}
                                </dt>
                                <dd className="mt-1 break-words text-sm font-medium text-slate-950 dark:text-white">{value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}

                        <div className="mt-auto space-y-3 border-t border-slate-100 pt-4 dark:border-white/[0.07]">
                          {tasksRes ? (
                            <>
                              <dl className="grid grid-cols-2 gap-2">
                                {[
                                  ['Assigned', total, 'neutral'], ['In progress', inProgress, 'sky'],
                                  ['Blocked', blocked, 'red'], ['Completed', done, 'emerald'],
                                ].map(([label, count, tone]) => (
                                  <div key={label} className={cn('rounded-[16px] px-2.5 py-2', TONES[tone])}>
                                    <dt className="text-xs font-medium">{label}</dt>
                                    <dd className="mt-0.5 text-base font-semibold tabular-nums">{count}</dd>
                                  </div>
                                ))}
                              </dl>
                              {total > 0 ? (
                                <div>
                                  <div className={cn('mb-1.5 flex justify-between gap-2 text-xs tabular-nums', muted)}>
                                    <span>Completion</span><span className="font-semibold">{completion}%</span>
                                  </div>
                                  <ProgressBar value={completion} label={`${name} task completion`} barClass="bg-emerald-500 dark:bg-emerald-400" />
                                </div>
                              ) : <p className={cn('text-xs', muted)}>No assigned tasks yet.</p>}
                            </>
                          ) : <p className={cn('text-xs', muted)}>{tasksFailed ? 'Could not load task progress.' : 'Loading task progress…'}</p>}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              {!members.length && (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Users} tone="violet" title="No active members" hint="Accepted team members will appear here." />
                </section>
              )}
            </div>
          )}

          {/* ═══════════════ TECH ═══════════════ */}
          {tab === 'tech' && (
            <div className="space-y-4">
              <SectionCard
                title="Technology stack"
                description={`${technologies.length} ${technologies.length === 1 ? 'technology' : 'technologies'} in this project.`}
                icon={Code2}
                tone="violet"
              >
                {technologies.length > 0 ? (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input type="search" aria-label="Search technologies" placeholder="Search technologies…" className={workspaceField} value={techSearch} onChange={(event) => setTechSearch(event.target.value)} />
                    <select aria-label="Technology usage status" className={workspaceField} value={techStatus} onChange={(event) => setTechStatus(event.target.value)}>
                      <option value="">All usage statuses</option>
                      {technologyStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                    </select>
                  </div>
                ) : (
                  <p className={cn('text-sm', muted)}>Add your tech stack from Edit setup.</p>
                )}
              </SectionCard>
              {visibleTechnologies.length ? (
                <ul className="workspace-tech grid gap-3">
                  {visibleTechnologies.map((item) => {
                    const status = item.usage_status;
                    const tone = status === 'planned' ? 'amber' : status === 'in_use' || status === 'used' ? 'emerald' : 'neutral';
                    return (
                      <li key={item.id} className={cn(card, cardTint[tone === 'neutral' ? 'violet' : tone], workspaceHover, 'flex min-w-0 items-start gap-3 p-4 sm:p-5')}>
                        <span className={cn(iconBox, 'h-10 w-10', TONES[tone === 'neutral' ? 'violet' : tone])}><Code2 size={18} aria-hidden="true" /></span>
                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-semibold text-neutral-900 dark:text-white">{item.technology?.name || 'Unknown technology'}</h3>
                          {item.technology?.category && typeof item.technology.category === 'string' && (
                            <p className={cn('mt-0.5 break-words text-xs', muted)}>{item.technology.category}</p>
                          )}
                          {status && <span className={cn('mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize', TONES[tone])}>{status.replaceAll('_', ' ')}</span>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : technologies.length > 0 ? (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Code2} tone="sky" title="No matching technologies" hint="Try a different search or usage status." />
                </section>
              ) : null}
              {technologies.length === 0 && (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Code2} tone="violet" title="No technologies added" hint="Add your tech stack from Edit setup." />
                </section>
              )}
            </div>
          )}

          {/* ═══════════════ FILES ═══════════════ */}
          {tab === 'files' && (
            <div className="space-y-4">
              <SectionCard
                title="Project files"
                description={`${formatBytes(totalFileSize)} · ${visibleFiles.length} of ${files.length} files`}
                icon={FileText}
                tone="amber"
                action={
                  <label className={cn(primaryButton, 'relative cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2', uploading ? 'cursor-not-allowed opacity-50' : '')}>
                    <Upload size={15} />
                    {uploading ? 'Uploading…' : 'Upload file'}
                    <input type="file" className="sr-only" onChange={handleFileUpload} disabled={uploading} />
                  </label>
                }
              >
                <div className="relative min-w-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500" aria-hidden="true" />
                  <input
                    className={cn(workspaceField, 'pl-10')} style={{ paddingInlineStart: 44 }}
                    aria-label="Search project files"
                    placeholder="Search files…"
                    value={fileSearch}
                    onChange={(e) => setFileSearch(e.target.value)}
                  />
                </div>
              </SectionCard>

              <section className={cn(card, 'overflow-hidden')}>
                {visibleFiles.length > 0 ? (
                  <ul className="divide-y divide-neutral-100 dark:divide-white/[0.07]">
                    {visibleFiles.map((f) => {
                      const { Icon, tone } = getFileIcon(f.mime_type);
                      return (
                        <li
                          key={f.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04] sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
                              <Icon size={18} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-neutral-900 dark:text-white">{f.original_name}</p>
                              <p className={cn('text-xs', muted)}>
                                {f.uploader?.full_name || 'Unknown'} · {formatDate(f.created_at)}
                                {f.size_bytes && ` · ${formatBytes(f.size_bytes)}`}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => handleDownload(f.id)} aria-label="Download file" className={iconButton}>
                              <Download size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setFileAction({ kind: 'delete', status: 'confirm', id: f.id, name: f.original_name || 'Project file' })}
                              aria-label="Delete file"
                              className={cn(iconButton, 'border-rose-200 text-rose-700 hover:border-rose-300 hover:bg-rose-50 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-950')}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyState icon={FileText} tone="amber"
                    title={filesFailed ? 'Could not load files' : !filesRes ? 'Loading files…' : files.length ? 'No matching files' : 'No files yet'}
                    hint={filesFailed ? 'Use Refresh to try again.' : files.length ? 'Try a different file name.' : filesRes ? 'Upload PDFs, images, docs or zips (max 20 MB).' : undefined} />
                )}
              </section>
            </div>
          )}

          {/* ═══════════════ LINKS ═══════════════ */}
          {tab === 'links' && (
            <div className="space-y-4">
              <SectionCard title="Add a project link" description="Repos, demos, docs and design files." icon={Link2} tone="violet">
                <div className="workspace-link-form grid gap-3">
                  <input className={workspaceField} aria-label="Link label" placeholder="Label" value={newLink.label} onChange={(e) => setNewLink({ ...newLink, label: e.target.value })} />
                  <input className={workspaceField} aria-label="Link URL" placeholder="https://…" value={newLink.url} onChange={(e) => setNewLink({ ...newLink, url: e.target.value })} />
                  <select className={workspaceField} aria-label="Link type" value={newLink.link_type} onChange={(e) => setNewLink({ ...newLink, link_type: e.target.value })}>
                    {Object.entries(LINK_TYPES).map(([value, { label }]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <input className={workspaceField} aria-label="Link description" placeholder="Description (optional)" value={newLink.description} onChange={(e) => setNewLink({ ...newLink, description: e.target.value })} />
                  <button type="button" onClick={handleAddLink} disabled={!newLink.label || !newLink.url} className={primaryButton}>
                    <Plus size={15} /> Add link
                  </button>
                </div>
              </SectionCard>

              {links.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={cn('text-sm tabular-nums', muted)}>{visibleLinks.length} of {links.length} links</p>
                  <select aria-label="Filter project links by type" value={linkType} onChange={(event) => setLinkType(event.target.value)} className={cn(workspaceField, 'sm:w-48')}>
                    <option value="">All link types</option>
                    {Object.entries(LINK_TYPES).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
                  </select>
                </div>
              )}
              {visibleLinks.length === 0 ? (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Link2} tone="violet"
                    title={linksFailed ? 'Could not load links' : !linksRes ? 'Loading links…' : links.length ? 'No links of this type' : 'No links yet'}
                    hint={linksFailed ? 'Use Refresh to try again.' : links.length ? 'Choose another link type.' : linksRes ? 'Add GitHub repos, demos, docs or design files.' : undefined} />
                </section>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleLinks.map((l) => {
                    const cfg = LINK_TYPES[l.link_type] || LINK_TYPES.other;
                    const Icon = cfg.icon;
                    return (
                      <a
                        key={l.id}
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(card, cardTint[cfg.tone], workspaceHover, focus, 'group flex items-start gap-3 p-4')}
                      >
                        <span className={cn(iconBox, 'h-10 w-10', TONES[cfg.tone])}>
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className={cn('mb-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium', TONES[cfg.tone])}>{cfg.label}</span>
                          <p className="break-words font-semibold text-neutral-900 dark:text-white">{l.label}</p>
                          {l.description && <p className={cn('mt-0.5 text-xs', muted)}>{l.description}</p>}
                          <p className="mt-1 truncate text-xs text-sky-600 dark:text-sky-400">{l.url}</p>
                        </div>
                        <ExternalLink size={14} aria-hidden="true" className="shrink-0 text-neutral-400 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ═══════════════ ACTIVITY ═══════════════ */}
          {tab === 'activity' && (
            <SectionCard
              title="Activity timeline"
              description="Everything that happened in this project."
              icon={Activity}
              tone="orange"
              action={activity.length > 0 ? (
                <input type="search" aria-label="Search project activity" placeholder="Search names or events…" value={activitySearch} onChange={(event) => setActivitySearch(event.target.value)} className={cn(workspaceField, 'min-h-10 sm:w-56')} />
              ) : null}
            >
              {visibleActivity.length === 0 ? (
                <EmptyState
                  icon={Activity}
                  tone="orange"
                  title={activityFailed ? 'Could not load activity' : !activityRes ? 'Loading activity…' : activity.length ? 'No matching events' : 'No activity yet'}
                  hint={activityFailed ? 'Use Refresh to try again.' : activity.length ? 'Try a different name or event.' : activityRes ? 'Updates to tasks, files, members and reviews will appear here.' : undefined}
                />
              ) : (
                <ul>
                  {visibleActivity.map((a, index) => (
                    <li key={a.id} className="relative flex min-w-0 gap-3 pb-5 last:pb-0">
                      {index < visibleActivity.length - 1 && (
                        <span className="absolute left-[17px] top-9 h-[calc(100%-1.5rem)] w-px bg-neutral-200 dark:bg-white/10" aria-hidden="true" />
                      )}
                      <span className={cn(iconBox, 'relative h-9 w-9', TONES.sky)}>
                        <Activity size={16} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-neutral-700 dark:text-neutral-200">
                          <span className="font-semibold text-neutral-900 dark:text-white">{a.actor?.full_name || 'Someone'}</span>{' '}
                          <span className={muted}>{a.action?.replace(/\./g, ' ').replace(/_/g, ' ')}</span>
                          {a.metadata?.title && <span className="font-medium"> — {a.metadata.title}</span>}
                        </p>
                        <p className={cn('mt-0.5 text-xs', muted)}>{formatDate(a.created_at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          )}
        </div>
      </div>
      <FileActionDialog action={fileAction} onClose={() => setFileAction(null)} onDelete={handleDeleteFile} />
    </div>
  );
}