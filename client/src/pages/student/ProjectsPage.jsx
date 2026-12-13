import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Plus,
  Hash,
  FolderKanban,
  Loader2,
  ArrowUpRight,
  Copy,
  Check,
  Clock3,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileEdit,
  Send,
  Users,
  Layers,
  Search,
  Filter,
  CalendarDays,
  GraduationCap,
  Home,
  FolderOpen,
  X,
  ChevronRight,
  ChevronDown,
  BriefcaseBusiness,
  Edit3,
  Trash2,
  RefreshCw,
  LayoutGrid,
  List,
  Flag,
} from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

/* -------------------------------------------------------
   Layout styles
------------------------------------------------------- */

const layoutStyles = `
  :where(main, [role="main"]):has(.projects-page),
  :where(main, [role="main"]) :where(div, section, article):has(.projects-page),
  :where(div, section, article):has(> .projects-page) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.projects-page),
  :where(div, section, article):has(> .projects-page) {
    padding-block-start: 0 !important;
  }

  .projects-page {
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: projects / inline-size;
    padding-block-start: 0.5rem;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
    overflow-wrap: anywhere;
  }

  .projects-card { border-radius: 28px; }
  .projects-panel { border-radius: 24px; }
  .projects-option { border-radius: 20px; }
  .projects-control { border-radius: 16px; }

  .projects-stats, .projects-overview, .projects-grid, .projects-filters {
    grid-template-columns: minmax(0, 1fr);
  }

  @container projects (min-width: 25rem) {
    .projects-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container projects (min-width: 42rem) {
    .projects-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .projects-filters { grid-template-columns: minmax(0, 1fr) minmax(10rem, 12rem) auto; }
  }

  @container projects (min-width: 61rem) {
    .projects-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .projects-overview { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container projects (min-width: 70rem) {
    .projects-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`;

/* -------------------------------------------------------
   Design tokens (same system as the student dashboard)
------------------------------------------------------- */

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

const card =
  'projects-card min-w-0 border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-slate-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20';

const interactiveCard = cn(
  'group focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/25',
  cardHover,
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

const muted = 'text-slate-600 dark:text-neutral-400';
const heading = 'font-semibold tracking-tight text-neutral-900 dark:text-white';
const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-[14px]';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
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
  'inline-flex min-h-11 items-center justify-center gap-2 projects-control bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 projects-control border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05] sm:px-4';

const fieldClass =
  'projects-option min-h-11 w-full min-w-0 border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 enabled:hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15 dark:border-white/15 dark:bg-neutral-950/60 dark:text-white dark:placeholder:text-neutral-500 dark:enabled:hover:border-white/30 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20 sm:px-3.5 sm:text-sm';

const chip =
  'inline-flex items-center gap-1.5 rounded-[14px] border border-neutral-200 bg-white/70 px-2.5 py-1.5 text-xs font-medium text-neutral-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300';

/* -------------------------------------------------------
   Status config
------------------------------------------------------- */

const STATUS_META = {
  draft: { label: 'Draft', icon: FileEdit, tone: 'neutral', bar: 'bg-neutral-400 dark:bg-neutral-500' },
  awaiting_members: { label: 'Awaiting members', icon: Users, tone: 'amber', bar: 'bg-amber-500' },
  submitted: { label: 'Submitted', icon: Send, tone: 'sky', bar: 'bg-sky-500' },
  under_review: { label: 'Under review', icon: Clock3, tone: 'violet', bar: 'bg-indigo-500' },
  changes_requested: { label: 'Changes requested', icon: AlertCircle, tone: 'orange', bar: 'bg-orange-500' },
  approved: { label: 'Approved', icon: CheckCircle2, tone: 'emerald', bar: 'bg-emerald-500' },
  rejected: { label: 'Rejected', icon: AlertCircle, tone: 'red', bar: 'bg-red-500' },
  archived: { label: 'Archived', icon: FolderKanban, tone: 'neutral', bar: 'bg-neutral-300 dark:bg-neutral-600' },
};

const STATUS_ORDER = Object.keys(STATUS_META);

const FILTERS = [
  { id: 'all', label: 'All projects' },
  { id: 'draft', label: 'Drafts' },
  { id: 'active', label: 'In progress' },
  { id: 'review', label: 'In review' },
  { id: 'done', label: 'Completed' },
];

const SORTS = [
  { id: 'recent', label: 'Recently updated' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'title', label: 'Title A to Z' },
  { id: 'status', label: 'By status' },
];

const PAGE_SIZE = 9;

const initialForm = { title: '', short_description: '', project_type: '' };

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

function normalizeStatus(status) {
  return String(status || 'draft').toLowerCase().trim().replace(/[\s-]+/g, '_');
}

function getStatusMeta(status) {
  return STATUS_META[normalizeStatus(status)] || STATUS_META.draft;
}

function matchesFilter(status, filter) {
  const value = normalizeStatus(status);

  if (filter === 'all') return true;
  if (filter === 'draft') return ['draft', 'awaiting_members'].includes(value);
  if (filter === 'active') return ['draft', 'awaiting_members', 'changes_requested'].includes(value);
  if (filter === 'review') return ['submitted', 'under_review'].includes(value);
  if (filter === 'done') return ['approved', 'rejected', 'archived'].includes(value);

  return true;
}

function getProgress(project) {
  const raw = project?.progress ?? project?.progress_percentage ?? project?.completion_percentage;
  if (raw === undefined || raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? Math.round(Math.min(100, Math.max(0, value))) : null;
}

function getMemberCount(project) {
  if (Number.isFinite(Number(project?.members_count))) return Number(project.members_count);
  if (Array.isArray(project?.members)) return project.members.length;
  return null;
}

function getDeadline(project) {
  return project?.submission_deadline || project?.deadline || project?.target_end_date || null;
}

function getDeadlineLabel(deadline) {
  if (!deadline) return null;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();
  const a = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const b = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const diff = Math.round((a - b) / 86400000);

  if (diff < 0) return `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} overdue`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `${diff} days left`;
}

function timeOf(project) {
  const value = new Date(project?.updated_at || project?.created_at || 0).getTime();
  return Number.isFinite(value) ? value : 0;
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

/* Dashboard-style section: tinted header strip + body */
function SectionCard({ title, description, action, children, className = '', icon: Icon, tone = 'violet' }) {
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
      <div className="flex-1 p-4 sm:p-5">{children}</div>
    </section>
  );
}

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <article className={cn(card, cardTint[tone] || cardTint.neutral, cardHover, 'min-w-0 p-4 sm:p-5')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn('text-sm', muted)}>{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">{value}</p>
        </div>
        <div className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
          <Icon size={18} aria-hidden="true" />
        </div>
      </div>
      {hint && <p className={cn('mt-3 text-xs leading-5', muted)}>{hint}</p>}
    </article>
  );
}

function StatusBadge({ status }) {
  const meta = getStatusMeta(status);
  const Icon = meta.icon;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/70 bg-white/80 px-2.5 py-1 text-xs font-semibold text-neutral-700 shadow-sm dark:border-white/10 dark:bg-white/[0.08] dark:text-neutral-100">
      <Icon size={12} aria-hidden="true" className={ICON[meta.tone]} />
      {meta.label}
    </span>
  );
}

function CopyId({ code }) {
  const [done, setDone] = useState(false);

  if (!code) return null;

  async function handleCopy(event) {
    event.preventDefault();
    event.stopPropagation();

    try {
      await navigator.clipboard.writeText(String(code));
      setDone(true);
      toast.success('Project ID copied');
      setTimeout(() => setDone(false), 1500);
    } catch {
      toast.error('Could not copy Project ID');
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy Project ID"
      className={cn(chip, 'max-w-full font-mono transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 dark:hover:bg-white/[0.08]')}
    >
      <Hash size={12} className={cn('shrink-0', ICON.sky)} />
      <span className="truncate">{code}</span>
      {done ? (
        <Check size={12} className="shrink-0 text-emerald-500" />
      ) : (
        <Copy size={12} className="shrink-0 text-neutral-400" />
      )}
    </button>
  );
}

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="progressbar" aria-label="Share of projects approved" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-slate-200 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-500 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-emerald-400"
        />
      </svg>
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-slate-950 dark:text-white',
          size < 56 ? 'text-[11px]' : 'text-sm',
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

function StatusOverview({ projects }) {
  const counts = useMemo(() => {
    const map = {};
    projects.forEach((project) => {
      const key = normalizeStatus(project.status);
      const safe = STATUS_META[key] ? key : 'draft';
      map[safe] = (map[safe] || 0) + 1;
    });
    return STATUS_ORDER.map((key) => ({ key, count: map[key] || 0 })).filter((item) => item.count > 0);
  }, [projects]);

  if (!projects.length) return null;

  const approvedCount = counts.find(({ key }) => key === 'approved')?.count ?? 0;
  const approvalPercent = Math.round((approvedCount / projects.length) * 100);

  return (
    <SectionCard
      title="Status overview"
      description={`${approvedCount} of ${projects.length} projects approved`}
      icon={Layers}
      tone="violet"
      action={<ProgressRing percent={approvalPercent} size={48} stroke={4} />}
    >
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        {counts.map(({ key, count }) => (
          <div
            key={key}
            className={STATUS_META[key].bar}
            style={{ width: `${(count / projects.length) * 100}%` }}
            title={`${STATUS_META[key].label}: ${count}`}
          />
        ))}
      </div>

      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {counts.map(({ key, count }) => (
          <li key={key} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', STATUS_META[key].bar)} />
              <span className={cn('truncate', muted)}>{STATUS_META[key].label}</span>
            </span>
            <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
              {count}
              <span className={cn('ml-1.5 text-xs font-normal', muted)}>
                {Math.round((count / projects.length) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function AttentionList({ projects, onOpenFilter }) {
  const items = projects.filter((project) =>
    ['changes_requested', 'awaiting_members'].includes(normalizeStatus(project.status)),
  );

  if (!items.length) return null;

  return (
    <SectionCard
      title="Needs your attention"
      description={`${items.length} project${items.length === 1 ? '' : 's'} waiting on action.`}
      icon={AlertTriangle}
      tone="amber"
      action={
        <button
          type="button"
          onClick={onOpenFilter}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
        >
          Show in progress
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      }
    >
      <ul className="space-y-2.5">
        {items.slice(0, 3).map((project) => {
          const meta = getStatusMeta(project.status);
          const Icon = meta.icon;

          return (
            <li key={project.id}>
              <Link
                to={`/app/projects/${project.id}`}
                className={cn(
                  'group flex items-center gap-3 rounded-[20px] border p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  cardTint[meta.tone],
                  cardHover,
                )}
              >
                <span className={cn(iconBox, 'h-10 w-10', TONES[meta.tone])}>
                  <Icon size={18} aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                    {project.title || 'Untitled project'}
                  </p>
                  <p className={cn('mt-0.5 text-xs', muted)}>{meta.label}</p>
                </div>

                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-neutral-400 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className={cn(card, 'border-dashed px-5 py-14 text-center sm:py-16')}>
      <div className={cn(iconBox, 'mx-auto h-14 w-14 rounded-[28px]', hasFilters ? TONES.sky : TONES.violet)}>
        {hasFilters ? <Search size={25} /> : <FolderOpen size={25} />}
      </div>

      <h3 className={cn('mt-4 text-base', heading)}>
        {hasFilters ? 'No matching projects' : 'No projects yet'}
      </h3>

      <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
        {hasFilters
          ? 'Try another search term or clear the filters to see all projects.'
          : 'Create a project workspace or join an existing team using its Project ID.'}
      </p>

      {hasFilters ? (
        <button type="button" onClick={onClear} className={cn(secondaryButton, 'mt-5')}>
          <X size={15} />
          Clear filters
        </button>
      ) : (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link to="/app/projects/new" className={primaryButton}>
            <Plus size={16} />
            Create project
          </Link>
          <Link to="/app/projects/join" className={secondaryButton}>
            <Hash size={16} />
            Join by ID
          </Link>
        </div>
      )}
    </div>
  );
}

function ProjectMeta({ project }) {
  const members = getMemberCount(project);
  const deadline = getDeadline(project);
  const deadlineLabel = getDeadlineLabel(deadline);
  const updatedAt = project.updated_at || project.created_at;

  return (
    <div className="space-y-2.5 text-sm">
      {project.project_type && (
        <div className="flex items-center gap-2.5">
          <BriefcaseBusiness size={15} className={cn('shrink-0', ICON.violet)} />
          <span className="capitalize text-neutral-700 dark:text-neutral-300">
            {String(project.project_type).replace(/_/g, ' ')}
          </span>
        </div>
      )}

      {members !== null && (
        <div className="flex items-center gap-2.5">
          <Users size={15} className={cn('shrink-0', ICON.emerald)} />
          <span className="text-neutral-700 dark:text-neutral-300">
            {members} member{members === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {deadline && (
        <div className="flex items-center gap-2.5">
          <Flag size={15} className={cn('shrink-0', ICON.orange)} />
          <span className="text-neutral-700 dark:text-neutral-300">
            {formatDate(deadline)}
            {deadlineLabel && <span className={cn('ml-2 text-xs font-medium', muted)}>{deadlineLabel}</span>}
          </span>
        </div>
      )}

      <div className="flex items-center gap-2.5">
        <CalendarDays size={15} className={cn('shrink-0', ICON.sky)} />
        <span className="text-neutral-700 dark:text-neutral-300">
          Updated {updatedAt ? formatDate(updatedAt) : 'not available'}
        </span>
      </div>
    </div>
  );
}

function ProgressBar({ value, barClass = 'bg-indigo-600 dark:bg-indigo-400' }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className={muted}>Progress</span>
        <span className="font-semibold tabular-nums text-neutral-800 dark:text-neutral-200">{value}%</span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"
        role="progressbar"
        aria-label="Project progress"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', barClass)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function ActionButtons({ project, onEdit, onDelete, isDeleting }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => onEdit(project)} className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}>
        <Edit3 size={14} className={ICON.sky} />
        Edit
      </button>

      <button
        type="button"
        onClick={() => onDelete(project)}
        disabled={isDeleting}
        className="inline-flex min-h-9 items-center gap-2 projects-control border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-300/40 disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-red-500/10 dark:hover:text-red-300"
      >
        <Trash2 size={14} className={ICON.red} />
        Delete
      </button>
    </div>
  );
}

function ProjectCard({ project, onEdit, onDelete, isDeleting }) {
  const meta = getStatusMeta(project.status);
  const title = project.title || 'Untitled project';
  const progress = getProgress(project);

  return (
    <article className={cn(card, interactiveCard, 'flex min-w-0 flex-col overflow-hidden')}>
      <Link to={`/app/projects/${project.id}`} className="flex min-w-0 flex-1 flex-col focus-visible:outline-none">
        {/* Tinted header strip, colour follows status */}
        <div className={cn('flex items-start justify-between gap-3 border-b px-4 py-3.5 sm:px-5', cardTint[meta.tone])}>
          <div className={cn(iconBox, 'h-11 w-11', TONES[meta.tone])}>
            <FolderOpen size={21} aria-hidden="true" />
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge status={project.status} />
            <ArrowUpRight
              size={17}
              aria-hidden="true"
              className="text-neutral-400 transition-colors motion-safe:transition-[color,transform] motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 group-hover:text-neutral-900 dark:group-hover:text-white"
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <h3 className="break-words text-base font-semibold text-neutral-900 dark:text-white">{title}</h3>

          {project.short_description && (
            <p className={cn('mt-2 line-clamp-2 break-words text-sm leading-6', muted)}>
              {project.short_description}
            </p>
          )}

          {project.category?.name && (
            <span className={cn(chip, 'mt-3 w-fit max-w-full')}>
              <GraduationCap size={12} className={cn('shrink-0', ICON.amber)} />
              <span className="truncate">{project.category.name}</span>
            </span>
          )}

          {progress !== null && (
            <div className="mt-4">
              <ProgressBar value={progress} />
            </div>
          )}

          <div className="mt-4 border-t border-neutral-100 pt-4 dark:border-white/[0.07]">
            <ProjectMeta project={project} />
          </div>
        </div>
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 bg-slate-50/60 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.02] sm:px-5">
        <CopyId code={project.project_code} />
        <ActionButtons project={project} onEdit={onEdit} onDelete={onDelete} isDeleting={isDeleting} />
      </div>
    </article>
  );
}

function ProjectRow({ project, onEdit, onDelete, isDeleting }) {
  const meta = getStatusMeta(project.status);
  const progress = getProgress(project);
  const updatedAt = project.updated_at || project.created_at;

  return (
    <article className={cn(card, cardTint[meta.tone], interactiveCard, 'flex flex-col gap-4 p-4 lg:flex-row lg:items-center')}>
      <Link to={`/app/projects/${project.id}`} className="flex min-w-0 flex-1 items-center gap-4 focus-visible:outline-none">
        <div className={cn(iconBox, 'h-11 w-11', TONES[meta.tone])}>
          <FolderOpen size={20} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-semibold text-neutral-900 dark:text-white">
            {project.title || 'Untitled project'}
          </h3>
          <p className={cn('mt-0.5 truncate text-xs', muted)}>
            {project.short_description || project.category?.name || 'No description'}
          </p>
        </div>
      </Link>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 lg:justify-end">
        <StatusBadge status={project.status} />

        {progress !== null && (
          <div className="w-28">
            <ProgressBar value={progress} />
          </div>
        )}

        <span className={cn('inline-flex items-center gap-1.5 text-xs', muted)}>
          <CalendarDays size={13} className={ICON.sky} />
          {updatedAt ? formatDate(updatedAt) : 'N/A'}
        </span>

        <CopyId code={project.project_code} />
        <ActionButtons project={project} onEdit={onEdit} onDelete={onDelete} isDeleting={isDeleting} />
      </div>
    </article>
  );
}

function Modal({ children, onClose, labelledBy, align = 'center' }) {
  useEffect(() => {
    const handler = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex justify-center bg-slate-950/50 p-0 backdrop-blur-[2px] sm:p-4',
        align === 'center' ? 'items-center p-4' : 'items-end sm:items-center',
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

export default function ProjectsPage() {
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [view, setView] = useState('grid');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [editError, setEditError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.listProjects(),
  });

  const projects = Array.isArray(data?.projects) ? data.projects : [];

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => api.updateProject(id, payload),
    onSuccess: async () => {
      setEditingProject(null);
      setEditError('');
      toast.success('Project updated successfully');
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => setEditError(err.message || 'Failed to update project.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteProject(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      setDeleteError('');
      toast.success('Project deleted successfully');
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => setDeleteError(err.message || 'Failed to delete project.'),
  });

  const stats = useMemo(
    () => ({
      total: projects.length,
      draft: projects.filter((p) => ['draft', 'awaiting_members'].includes(normalizeStatus(p.status))).length,
      review: projects.filter((p) => ['submitted', 'under_review'].includes(normalizeStatus(p.status))).length,
      approved: projects.filter((p) => normalizeStatus(p.status) === 'approved').length,
    }),
    [projects],
  );

  const filterCounts = useMemo(
    () => Object.fromEntries(FILTERS.map((item) => [item.id, projects.filter((p) => matchesFilter(p.status, item.id)).length])),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();

    const list = projects.filter((project) => {
      if (!matchesFilter(project.status, filter)) return false;
      if (!term) return true;

      return [
        project.title,
        project.project_code,
        project.short_description,
        project.category?.name,
        project.project_type,
      ].some((value) => String(value || '').toLowerCase().includes(term));
    });

    const sorted = [...list];

    if (sort === 'recent') sorted.sort((a, b) => timeOf(b) - timeOf(a));
    if (sort === 'oldest') sorted.sort((a, b) => timeOf(a) - timeOf(b));
    if (sort === 'title') sorted.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    if (sort === 'status') {
      sorted.sort(
        (a, b) => STATUS_ORDER.indexOf(normalizeStatus(a.status)) - STATUS_ORDER.indexOf(normalizeStatus(b.status)),
      );
    }

    return sorted;
  }, [projects, filter, search, sort]);

  const shownProjects = filteredProjects.slice(0, visible);
  const hasFilters = Boolean(search.trim()) || filter !== 'all';

  function clearFilters() {
    setSearch('');
    setFilter('all');
    setVisible(PAGE_SIZE);
  }

  function openEdit(project) {
    setEditingProject(project);
    setEditError('');
    setEditForm({
      title: project.title || '',
      short_description: project.short_description || '',
      project_type: project.project_type || '',
    });
  }

  function closeEdit() {
    if (updateMutation.isPending) return;
    setEditingProject(null);
    setEditError('');
  }

  function closeDelete() {
    if (deleteMutation.isPending) return;
    setDeleteTarget(null);
    setDeleteError('');
  }

  function updateField(name, value) {
    setEditForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    setEditError('');

    if (editForm.title.trim().length < 3) {
      setEditError('Project title must contain at least 3 characters.');
      return;
    }

    updateMutation.mutate({
      id: editingProject.id,
      payload: {
        title: editForm.title.trim(),
        short_description: editForm.short_description.trim() || null,
        project_type: editForm.project_type.trim() || null,
      },
    });
  }

  const dash = isLoading || Boolean(error);

  return (
    <div className="projects-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>

      {/* Breadcrumb header */}
      <header className={cn(card, 'projects-panel flex items-center gap-2.5 px-2.5 py-2 sm:gap-3 sm:px-4 sm:py-2.5')}>
        <BrandMark size={32} className="sm:h-9 sm:w-9" />
        <div className="hidden min-w-0 md:block">
          <p className="text-sm font-semibold leading-4 tracking-tight text-slate-950 dark:text-white">{BRAND.name}</p>
          <p className={cn('mt-0.5 text-xs leading-4', muted)}>{BRAND.tagline}</p>
        </div>

        <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-slate-200 dark:bg-white/10 md:block" />

        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-xs font-medium text-slate-600 dark:text-neutral-300 sm:text-sm">
            <li className="hidden items-center gap-1.5 px-1.5 sm:inline-flex">
              <Home aria-hidden="true" size={14} className="text-slate-400" />
              <span>Workspace</span>
            </li>
            <li className="inline-flex min-w-0 items-center gap-1">
              <ChevronRight aria-hidden="true" size={14} className="hidden shrink-0 text-slate-400 sm:block" />
              <span
                aria-current="page"
                className="inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-lg bg-indigo-50 px-1.5 font-medium text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20"
              >
                <FolderOpen aria-hidden="true" size={14} className="shrink-0" />
                <span>Projects</span>
              </span>
            </li>
          </ol>
        </nav>
      </header>

      {/* Hero */}
      <section className={cn(card, cardTint.violet, 'p-4 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 ring-1 ring-inset ring-indigo-200/70 dark:ring-indigo-400/20 sm:h-14 sm:w-14 sm:rounded-[20px]', TONES.violet)}>
              <FolderKanban aria-hidden="true" size={24} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                My projects
              </h1>
              <p className={cn('mt-1 max-w-2xl text-sm leading-6', muted)}>
                Manage projects, track submissions and review feedback.
              </p>
              {!dash && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className={chip}><FolderOpen size={13} aria-hidden="true" className={ICON.sky} />{stats.total} total</span>
                  <span className={chip}><Clock3 size={13} aria-hidden="true" className={ICON.violet} />{stats.review} in review</span>
                  <span className={chip}><CheckCircle2 size={13} aria-hidden="true" className={ICON.emerald} />{stats.approved} approved</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => refetch()} disabled={isFetching} className={secondaryButton}>
              <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>

            <Link to="/app/projects/join" className={secondaryButton}>
              <Hash size={16} />
              Join by ID
            </Link>

            <Link to="/app/projects/new" className={primaryButton}>
              <Plus size={16} />
              New project
            </Link>
          </div>
        </div>
      </section>

      {deleteError && !deleteTarget && (
        <div className={cn(card, cardTint.red, 'flex items-start gap-3 p-3 text-sm')}>
          <span className={cn(iconBox, 'h-8 w-8', TONES.red)}>
            <AlertCircle size={16} />
          </span>
          <p className="min-w-0 flex-1 self-center text-neutral-700 dark:text-neutral-200">{deleteError}</p>
          <button type="button" onClick={() => setDeleteError('')} aria-label="Dismiss error" className="self-center">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Stats */}
      <section className="projects-stats grid gap-3 sm:gap-4">
        <StatCard label="Total projects" value={dash ? '—' : stats.total} hint="All workspaces" icon={FolderOpen} tone="sky" />
        <StatCard label="Drafts" value={dash ? '—' : stats.draft} hint="Not yet submitted" icon={FileEdit} tone="amber" />
        <StatCard label="In review" value={dash ? '—' : stats.review} hint="Awaiting feedback" icon={Clock3} tone="violet" />
        <StatCard label="Approved" value={dash ? '—' : stats.approved} hint="Completed successfully" icon={CheckCircle2} tone="emerald" />
      </section>

      {/* Overview + attention */}
      {!dash && projects.length > 0 && (
        <section className="projects-overview grid min-w-0 items-start gap-5">
          <StatusOverview projects={projects} />
          <AttentionList projects={projects} onOpenFilter={() => setFilter('active')} />
        </section>
      )}

      {/* Filters */}
      <SectionCard
        title="Find a project"
        description="Search, filter and sort your workspaces."
        icon={Filter}
        tone="sky"
        action={
          hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
            >
              <X size={14} aria-hidden="true" />
              Clear all
            </button>
          ) : null
        }
      >
        <div className="projects-filters grid gap-3">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sky-500" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search projects"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="Search title, project ID, category or type..."
              className={cn(fieldClass, 'pl-9')}
              style={{ paddingInlineStart: 44 }}
            />
          </div>

          <div className="relative min-w-0">
            <select value={sort} onChange={(event) => setSort(event.target.value)} className={cn(fieldClass, 'appearance-none pr-9')} aria-label="Sort projects">
              {SORTS.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-neutral-400" />
          </div>

          <div className="flex w-fit rounded-[16px] border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-white/[0.04]" role="group" aria-label="Change layout">
            {[
              { id: 'grid', icon: LayoutGrid, label: 'Grid view' },
              { id: 'list', icon: List, label: 'List view' },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-pressed={view === id}
                aria-label={label}
                className={cn(
                  'flex h-9 w-10 items-center justify-center rounded-[14px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                  view === id
                    ? 'bg-indigo-50 text-indigo-800 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-100 dark:ring-indigo-400/30'
                    : 'text-neutral-500 hover:bg-white dark:text-neutral-400 dark:hover:bg-white/[0.05]',
                )}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setFilter(item.id);
                setVisible(PAGE_SIZE);
              }}
              aria-pressed={filter === item.id}
              className={cn(
                'inline-flex min-h-9 items-center gap-2 projects-control px-3.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                filter === item.id
                  ? 'bg-indigo-50 text-indigo-800 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-100 dark:ring-indigo-400/30'
                  : 'border border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.05]',
              )}
            >
              {item.label}
              {!dash && <span className="tabular-nums opacity-60">{filterCounts[item.id]}</span>}
            </button>
          ))}
        </div>
      </SectionCard>

      {/* Projects */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'h-9 w-9', TONES.emerald)}>
            <FolderKanban size={17} aria-hidden="true" />
          </span>
          <div>
            <h2 className={cn('text-lg', heading)}>Your workspaces</h2>
            <p className={cn('text-sm', muted)}>
              {isLoading ? 'Loading projects...' : `${filteredProjects.length} of ${projects.length} projects`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="projects-grid grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className={cn(card, 'h-72 animate-pulse bg-neutral-50 dark:bg-white/[0.02]')} />
            ))}
          </div>
        ) : error ? (
          <div className={cn(card, 'px-5 py-12 text-center')}>
            <div className={cn(iconBox, 'mx-auto h-12 w-12', TONES.red)}>
              <AlertCircle size={22} />
            </div>
            <h3 className={cn('mt-4 text-base', heading)}>Could not load projects</h3>
            <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
              {error.message || 'Something went wrong while fetching projects.'}
            </p>
            <button type="button" onClick={() => refetch()} className={cn(primaryButton, 'mt-5')}>
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
        ) : (
          <>
            <div className={cn(view === 'grid' ? 'projects-grid grid gap-4' : 'flex flex-col gap-3')}>
              {shownProjects.map((project) => {
                const Item = view === 'grid' ? ProjectCard : ProjectRow;

                return (
                  <Item
                    key={project.id}
                    project={project}
                    onEdit={openEdit}
                    onDelete={(item) => {
                      setDeleteError('');
                      setDeleteTarget(item);
                    }}
                    isDeleting={deleteMutation.isPending && deleteTarget?.id === project.id}
                  />
                );
              })}
            </div>

            {filteredProjects.length > visible && (
              <div className="flex justify-center">
                <button type="button" onClick={() => setVisible((previous) => previous + PAGE_SIZE)} className={secondaryButton}>
                  Show more ({filteredProjects.length - visible} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Edit modal */}
      {editingProject && (
        <Modal onClose={closeEdit} labelledBy="edit-project-title" align="sheet">
          <div className="projects-card max-h-[92dvh] w-full max-w-xl overflow-y-auto border border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-neutral-950">
            <div className={cn('flex items-start justify-between gap-3 border-b px-5 py-4 sm:px-6', cardTint.sky)}>
              <div className="flex items-center gap-3">
                <span className={cn(iconBox, 'h-10 w-10', TONES.sky)}>
                  <Edit3 size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="edit-project-title" className={cn('text-lg', heading)}>
                    Edit project
                  </h2>
                  <p className={cn('text-sm', muted)}>Update the basic details of your project.</p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeEdit}
                disabled={updateMutation.isPending}
                aria-label="Close edit form"
                className="flex h-9 w-9 shrink-0 items-center justify-center projects-control border border-slate-300 bg-white transition hover:bg-slate-50 dark:border-white/15 dark:bg-transparent dark:hover:bg-white/[0.05]"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 p-5 sm:p-6">
              <div>
                <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Project title *</label>
                <input
                  required
                  minLength={3}
                  maxLength={200}
                  value={editForm.title}
                  onChange={(event) => updateField('title', event.target.value)}
                  className={cn(fieldClass, 'mt-1.5')}
                  placeholder="Enter project title"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Short description</label>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={editForm.short_description}
                  onChange={(event) => updateField('short_description', event.target.value)}
                  className={cn(fieldClass, 'mt-1.5 resize-y')}
                  placeholder="Describe your project..."
                />
                <p className={cn('mt-1 text-xs', muted)}>{editForm.short_description.length}/2000 characters</p>
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Project type</label>
                <input
                  maxLength={100}
                  value={editForm.project_type}
                  onChange={(event) => updateField('project_type', event.target.value)}
                  className={cn(fieldClass, 'mt-1.5')}
                  placeholder="e.g. Research, Web Application"
                />
              </div>

              {editError && (
                <div className={cn('flex items-start gap-2 rounded-[20px] border p-3 text-sm text-neutral-700 dark:text-neutral-200', cardTint.red)}>
                  <AlertCircle size={16} className={cn('mt-0.5 shrink-0', ICON.red)} />
                  <span>{editError}</span>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeEdit} disabled={updateMutation.isPending} className={secondaryButton}>
                  Cancel
                </button>

                <button type="submit" disabled={updateMutation.isPending} className={primaryButton}>
                  {updateMutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <Modal onClose={closeDelete} labelledBy="delete-project-title">
          <div className="projects-card w-full max-w-md overflow-hidden border border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-neutral-950">
            <div className={cn('flex items-center gap-3 border-b px-5 py-4 sm:px-6', cardTint.red)}>
              <div className={cn(iconBox, 'h-11 w-11', TONES.red)}>
                <Trash2 size={20} aria-hidden="true" />
              </div>
              <h2 id="delete-project-title" className={cn('text-lg', heading)}>
                Delete this project?
              </h2>
            </div>

            <div className="p-5 sm:p-6">
              <p className={cn('break-words text-sm leading-6', muted)}>
                Are you sure you want to delete{' '}
                <strong className="text-neutral-900 dark:text-white">{deleteTarget.title || 'this project'}</strong>?
                This action may permanently remove the project and associated records, depending on your backend rules.
              </p>

              {deleteError && (
                <div className={cn('mt-3 flex items-start gap-2 rounded-[20px] border p-3 text-sm text-neutral-700 dark:text-neutral-200', cardTint.red)}>
                  <AlertCircle size={16} className={cn('mt-0.5 shrink-0', ICON.red)} />
                  <span>{deleteError}</span>
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeDelete} disabled={deleteMutation.isPending} className={secondaryButton}>
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(deleteTarget.id)}
                  disabled={deleteMutation.isPending}
                  className="inline-flex min-h-11 items-center justify-center gap-2 projects-control bg-red-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/30 disabled:opacity-60 sm:px-5"
                >
                  {deleteMutation.isPending && <Loader2 size={15} className="animate-spin" />}
                  Delete project
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}