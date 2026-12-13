import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FileText,
  FolderKanban,
  FolderPlus,
  Loader2,
  RefreshCw,
  Search,
  Users,
  Activity,
  GraduationCap,
  CalendarDays,
  Layers3,
  Code2,
  UserRound,
  Hash,
  ChevronDown,
  ChevronUp,
  Filter,
  ClipboardCheck,
  BookOpen,
  Home,
  ChevronRight,
  LayoutDashboard,
  Flag,
  Inbox,
  TrendingUp,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Design tokens (aligned with student dashboard)                     */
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
    padding-block-start: 0.5rem;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
    overflow-wrap: anywhere;
  }


  .faculty-wizard-page :is(a, button, input, select, textarea):focus-visible,
  [data-faculty-dialog] :is(a, button, input, select, textarea):focus-visible {
    outline: 2px solid #6366f1;
    outline-offset: 2px;
  }

  .faculty-projects { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 68rem) {
    .faculty-projects { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .faculty-metrics { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 27rem) {
    .faculty-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 62rem) {
    .faculty-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  .faculty-insights { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 20rem) {
    .faculty-insights { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 46rem) {
    .faculty-insights { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 68rem) {
    .faculty-insights { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  }
`;

const BRAND = {
  name: 'ProjectHub',
  tagline: 'Faculty workspace',
};

const card =
  'min-w-0 rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-slate-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20';

const cardTint = {
  sky: 'border-sky-100 bg-sky-50/75 dark:border-sky-500/25 dark:bg-sky-950/35',
  emerald: 'border-emerald-100 bg-emerald-50/75 dark:border-emerald-500/25 dark:bg-emerald-950/35',
  amber: 'border-amber-100 bg-amber-50/75 dark:border-amber-500/25 dark:bg-amber-950/35',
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
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05] sm:px-4';

const linkAction =
  'inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white';

/* ------------------------------------------------------------------ */
/* Brand + status                                                     */
/* ------------------------------------------------------------------ */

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

const STATUS = {
  submitted: {
    label: 'Submitted',
    style: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300',
    bar: 'bg-sky-500 dark:bg-sky-400',
    icon: FileText,
    tone: 'sky',
  },
  under_review: {
    label: 'Under review',
    style: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300',
    bar: 'bg-violet-500 dark:bg-violet-400',
    icon: Clock3,
    tone: 'violet',
  },
  changes_requested: {
    label: 'Changes requested',
    style: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300',
    bar: 'bg-amber-500 dark:bg-amber-400',
    icon: AlertCircle,
    tone: 'amber',
  },
  approved: {
    label: 'Approved',
    style: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
    icon: CheckCircle2,
    tone: 'emerald',
  },
  rejected: {
    label: 'Rejected',
    style: 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300',
    bar: 'bg-red-500 dark:bg-red-400',
    icon: AlertCircle,
    tone: 'red',
  },
};

function StatusBadge({ status }) {
  const item = STATUS[status];
  const Icon = item?.icon || AlertCircle;

  return (
    <span
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold',
        item?.style || 'border-neutral-200 bg-neutral-100 text-neutral-600 dark:border-white/10 dark:bg-white/10 dark:text-neutral-300',
      )}
    >
      <Icon size={13} />
      {item?.label || String(status || 'Unknown').replaceAll('_', ' ')}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Small UI helpers                                                   */
/* ------------------------------------------------------------------ */

function ProgressBar({
  value,
  label,
  barClass = 'bg-indigo-600 dark:bg-indigo-400',
  showValue = false,
  size = 'md',
}) {
  const progress = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  const height = size === 'lg' ? 'h-2.5' : size === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div className="min-w-0">
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          {label ? (
            <span className="min-w-0 truncate font-medium text-neutral-600 dark:text-neutral-300">{label}</span>
          ) : (
            <span />
          )}
          {showValue ? (
            <span className="shrink-0 tabular-nums font-semibold text-neutral-900 dark:text-white">{progress}%</span>
          ) : null}
        </div>
      )}
      <div
        className={cn(height, 'overflow-hidden rounded-full bg-slate-200/90 dark:bg-white/10')}
        role="progressbar"
        aria-label={typeof label === 'string' ? label : 'Progress'}
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            'h-full rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-[width] duration-500 ease-out motion-reduce:transition-none',
            barClass,
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="progressbar" aria-label="Approval rate" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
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
          className="stroke-indigo-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-indigo-400"
        />
      </svg>
      <span className={cn('absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-slate-950 dark:text-white', size < 48 ? 'text-[10px]' : 'text-sm')}>
        {percent}%
      </span>
    </div>
  );
}

function SectionCard({ title, description, action, children, className = '', bodyClassName = '', icon: Icon, tone = 'violet' }) {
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
      <div className={cn('flex-1 p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

function StatCard({ title, value, icon: Icon, tone = 'sky', description, progress, progressLabel = 'Share of all submissions' }) {
  return (
    <article className={cn(card, cardTint[tone] || cardTint.neutral, cardHover, 'flex min-w-0 flex-col p-4 sm:p-5')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn('text-sm font-medium', muted)}>{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-neutral-900 dark:text-white sm:text-3xl">
            {value}
          </p>
        </div>
        <div className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
          <Icon size={18} />
        </div>
      </div>
      {description && <p className={cn('mt-3 text-xs leading-5', muted)}>{description}</p>}
      {progress !== undefined && progress !== null && (
        <div className="mt-4">
          <ProgressBar value={progress} label={progressLabel} showValue size="sm" barClass={
            tone === 'emerald' ? 'bg-emerald-500 dark:bg-emerald-400'
              : tone === 'amber' ? 'bg-amber-500 dark:bg-amber-400'
              : tone === 'violet' ? 'bg-indigo-500 dark:bg-indigo-400'
              : tone === 'red' ? 'bg-rose-500 dark:bg-rose-400'
              : 'bg-sky-500 dark:bg-sky-400'
          } />
        </div>
      )}
    </article>
  );
}

function EmptyState({ icon: Icon = FolderKanban, title, description, action, tone = 'neutral' }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
      <div className={cn(iconBox, 'h-12 w-12 rounded-[24px]', TONES[tone])}>
        <Icon size={21} />
      </div>
      <h3 className={cn('mt-4 text-sm', heading)}>{title}</h3>
      <p className={cn('mt-1 max-w-sm text-sm leading-6', muted)}>{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function FacultyBreadcrumb() {
  return (
    <header className={cn(card, 'flex items-center gap-2.5 px-2.5 py-2 shadow-sm sm:gap-3 sm:px-4 sm:py-2.5')}>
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
              <LayoutDashboard aria-hidden="true" size={14} className="shrink-0" />
              <span>Dashboard</span>
            </span>
          </li>
        </ol>
      </nav>
    </header>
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

function DetailItem({ icon: Icon, label, value, tone = 'neutral' }) {
  if (value === null || value === undefined || value === '') return null;

  return (
    <div className={cn('flex min-w-0 items-start gap-2.5 rounded-[16px] border p-3', cardTint[tone] || cardTint.neutral)}>
      <span className={cn(iconBox, 'h-8 w-8', TONES[tone])}>
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <p className={cn('text-[10px] font-semibold uppercase tracking-[0.08em]', muted)}>{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-neutral-800 dark:text-neutral-200">{value}</p>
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
    <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-semibold text-slate-800 dark:text-slate-200">Review workflow</p>
        <span className={muted}>Stage {stage} of {REVIEW_STAGES.length}</span>
      </div>
      <ol className="grid grid-cols-3 gap-2" aria-label="Review stages">
        {REVIEW_STAGES.map((label, index) => {
          const current = index + 1 === stage;
          const reached = index + 1 <= stage;
          return (
            <li key={label} aria-current={current ? 'step' : undefined} className="min-w-0">
              <span aria-hidden="true" className={cn(
                'mb-1.5 block h-1.5 rounded-full',
                reached ? STATUS[status].bar : 'bg-slate-200 dark:bg-white/10',
              )} />
              <span className={cn('block text-xs leading-4', current ? 'font-semibold text-slate-900 dark:text-white' : muted)}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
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
  const description =
    project.short_description || project.description || project.problem_statement || '';
  const submittedDate = project.submitted_at || project.created_at || null;
  const leader = members.find((member) => member.team_role === 'leader' || member.role === 'leader');
  const memberCount =
    project.member_count ?? project.active_member_count ?? (members.length || null);

  return (
    <article className={cn(card, 'flex min-w-0 flex-col p-4 transition-colors hover:border-indigo-300 dark:hover:border-indigo-400/40 sm:p-5')}>
      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        <span className={cn(iconBox, 'h-11 w-11', TONES.violet)}>
          <FolderKanban size={20} />
        </span>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {project.project_code && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-1 text-[10px] font-semibold text-neutral-600 dark:bg-white/[0.06] dark:text-neutral-300">
                    <Hash size={11} />
                    {project.project_code}
                  </span>
                )}
                {category && <span className={cn('text-xs', muted)}>{category}</span>}
              </div>

              <h3 className="mt-2 break-words text-base font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-lg">
                {title}
              </h3>

              <p className={cn('mt-1 text-sm', muted)}>
                Submitted by{' '}
                <span className="font-medium text-neutral-700 dark:text-neutral-300">{studentName}</span>
              </p>
            </div>

            <StatusBadge status={project.status} />
          </div>

          {description && (
            <p
              className={cn(
                'mt-4 max-w-4xl break-words text-sm leading-6 text-neutral-600 dark:text-neutral-300',
                !expanded && 'line-clamp-2',
              )}
            >
              {description}
            </p>
          )}

          <div className={cn('mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 text-xs', muted)}>
            {submittedDate && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} className="text-sky-600 dark:text-sky-300" />
                {formatDate(submittedDate)}
              </span>
            )}
            {memberCount !== null && memberCount !== undefined && (
              <span className="inline-flex items-center gap-1.5">
                <Users size={13} className="text-indigo-600 dark:text-indigo-300" />
                {memberCount} {Number(memberCount) === 1 ? 'member' : 'members'}
              </span>
            )}
            {stage && (
              <span className="inline-flex items-center gap-1.5">
                <Layers3 size={13} className="text-amber-600 dark:text-amber-300" />
                {stage}
              </span>
            )}
          </div>

          <ReviewStages status={project.status} />

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <DetailItem
              icon={GraduationCap}
              label="Team leader"
              value={leader ? getMemberName(leader) : project.team_leader_name}
              tone="violet"
            />
            <DetailItem icon={Layers3} label="Category" value={category} tone="amber" />
            <DetailItem icon={Activity} label="Project stage" value={stage} tone="emerald" />
            <DetailItem
              icon={Users}
              label="Team size"
              value={
                memberCount !== null && memberCount !== undefined
                  ? `${memberCount} active ${Number(memberCount) === 1 ? 'member' : 'members'}`
                  : null
              }
              tone="sky"
            />
            <DetailItem
              icon={Clock3}
              label="Revision"
              value={project.current_revision ? `Revision ${project.current_revision}` : null}
              tone="violet"
            />
          </div>

          {technologies.length > 0 && (
            <div className="mt-5">
              <div className={cn('mb-2.5 flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300')}>
                <Code2 size={14} className="text-indigo-500" />
                Technology stack
              </div>
              <div className="flex flex-wrap gap-2">
                {technologies.map((technology, index) => (
                  <span
                    key={`${technology}-${index}`}
                    className="rounded-[12px] border border-indigo-100 bg-indigo-50/80 px-2.5 py-1.5 text-xs font-medium text-indigo-800 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-200"
                  >
                    {technology}
                  </span>
                ))}
              </div>
            </div>
          )}

          {members.length > 0 && (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setTeamExpanded((value) => !value)}
                aria-expanded={teamExpanded}
                className="inline-flex min-h-8 items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
              >
                <Users size={14} />
                {teamExpanded ? 'Hide team members' : `View team members (${members.length})`}
                {teamExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {teamExpanded && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {members.map((member, index) => (
                    <div
                      key={member.id || member.student_id || index}
                      className={cn('flex min-w-0 items-center gap-3 rounded-[16px] border p-3', cardTint.violet)}
                    >
                      <span className={cn(iconBox, 'h-9 w-9', TONES.violet)}>
                        <UserRound size={15} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          {getMemberName(member)}
                        </p>
                        <p className={cn('mt-1 text-[10px] capitalize', muted)}>
                          {(member.team_role || member.role || 'member').replaceAll('_', ' ')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {expanded && (
            <div className={cn('mt-5 rounded-[20px] border p-4', cardTint.sky)}>
              <div className="mb-4 flex items-center gap-2">
                <BookOpen size={15} className="text-sky-600 dark:text-sky-300" />
                <h4 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  Additional project information
                </h4>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem icon={FileText} label="Project type" value={project.project_type} tone="sky" />
                <DetailItem
                  icon={CalendarDays}
                  label="Submission date"
                  value={submittedDate ? formatDate(submittedDate) : null}
                  tone="amber"
                />
                <DetailItem icon={UserRound} label="Created by" value={studentName} tone="violet" />
                <DetailItem icon={Hash} label="Project ID" value={project.id} tone="neutral" />
                <DetailItem
                  icon={ClipboardCheck}
                  label="Revision"
                  value={project.current_revision ?? null}
                  tone="emerald"
                />
              </div>
            </div>
          )}

          <div className="flex-1" />
          <div className="mt-5 flex flex-col gap-3 border-t border-neutral-200 pt-4 dark:border-white/[0.07] sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              className="inline-flex min-h-9 items-center gap-2 self-start text-xs font-semibold text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
            >
              {expanded ? 'Show less details' : 'View all project details'}
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            <Link
              to={`/faculty/reviews/${project.id}`}
              aria-label={`Open project review for ${title}`}
              className={cn(primaryButton, 'min-h-10 px-4 text-sm')}
            >
              Open project review
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Main                                                               */
/* ------------------------------------------------------------------ */

export default function FacultyDashboard() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['review-queue'],
    queryFn: () => api.getReviewQueue(),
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

  const projects = data?.projects || [];
  const groups = groupsRes?.groups || [];

  const submitted = projects.filter((project) => project.status === 'submitted');
  const underReview = projects.filter((project) => project.status === 'under_review');
  const changesRequested = projects.filter((project) => project.status === 'changes_requested');
  const approved = projects.filter((project) => project.status === 'approved');
  const rejected = projects.filter((project) => project.status === 'rejected');

  const approvalRate = projects.length
    ? Math.round((approved.length / projects.length) * 100)
    : 0;

  const pendingAction = submitted.length + underReview.length + changesRequested.length;

  const statusBreakdown = useMemo(
    () => [
      { key: 'submitted', label: 'Submitted', count: submitted.length, tone: 'sky' },
      { key: 'under_review', label: 'Under review', count: underReview.length, tone: 'violet' },
      { key: 'changes_requested', label: 'Changes requested', count: changesRequested.length, tone: 'amber' },
      { key: 'approved', label: 'Approved', count: approved.length, tone: 'emerald' },
      { key: 'rejected', label: 'Rejected', count: rejected.length, tone: 'red' },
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

      const matchesSearch =
        !term || searchable.some((value) => String(value || '').toLowerCase().includes(term));

      return matchesStatus && matchesSearch;
    });
  }, [projects, search, statusFilter]);

  const insightItems = [
    {
      label: 'Needs attention',
      value: pendingAction,
      detail: 'Submitted, reviewing or changes',
      icon: Flag,
      tone: 'amber',
    },
    {
      label: 'Approval rate',
      value: `${approvalRate}%`,
      progress: approvalRate,
      icon: TrendingUp,
      tone: 'emerald',
    },
    {
      label: 'Submission groups',
      value: groups.length,
      icon: Users,
      tone: 'violet',
      to: '/faculty/groups',
    },
    {
      label: 'In review now',
      value: underReview.length,
      icon: Clock3,
      tone: 'sky',
    },
    {
      label: 'Rejected',
      value: rejected.length,
      icon: AlertCircle,
      tone: 'red',
    },
  ];

  const quickLinks = [
    { to: '/faculty/groups/new', icon: FolderPlus, title: 'New group', description: 'Create a submission group', tone: 'violet' },
    { to: '/faculty/groups', icon: Users, title: 'All groups', description: 'Browse cohort groups', tone: 'sky' },
    { to: '/faculty/meetings', icon: CalendarDays, title: 'Meetings', description: 'Schedule supervision', tone: 'amber' },
    { to: '/faculty/messages', icon: MessageSquare, title: 'Messages', description: 'Student conversations', tone: 'emerald' },
  ];

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <FacultyBreadcrumb />

      {/* Hero */}
      <section className={cn(card, cardTint.violet, 'space-y-4 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-4 dark:from-indigo-950/60 dark:via-neutral-900 dark:to-slate-900 sm:p-6')}>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span className={cn(iconBox, 'h-12 w-12', TONES.violet)}>
                <GraduationCap size={22} />
              </span>
              <div className="min-w-0">
                <h1 className="break-words text-xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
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
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                refetch();
                refetchGroups();
              }}
              disabled={isFetching}
              className={secondaryButton}
            >
              <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>
            <Link to="/faculty/groups/new" className={primaryButton}>
              <FolderPlus size={16} />
              New group
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        {pendingAction > 0 && (
          <div className={cn(card, 'flex flex-col gap-3 border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-500/20 dark:bg-amber-500/[0.06] sm:flex-row sm:items-center sm:justify-between')}>
            <div className="flex min-w-0 items-start gap-3">
              <div className={cn(iconBox, 'h-10 w-10', TONES.amber)}>
                <Inbox size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {pendingAction} item{pendingAction === 1 ? '' : 's'} in your review pipeline
                </p>
                <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                  Prioritise new submissions and change requests first.
                </p>
              </div>
            </div>
            <a href="#review-queue" className={cn(secondaryButton, 'shrink-0 border-amber-200 dark:border-amber-500/30')}>
              Open queue
              <ArrowRight size={14} />
            </a>
          </div>
        )}
      </section>

      {/* Section nav */}
      <nav aria-label="Page sections" className={cn(card, 'flex flex-wrap gap-2 p-3')}>
        {[
          ['statistics', 'Statistics', FileText],
          ['review-queue', 'Review queue', ClipboardCheck],
          ['submission-overview', 'Progress', TrendingUp],
          ['submission-groups', 'Groups', Users],
        ].map(([id, label, Icon]) => (
          <a
            key={id}
            href={`#${id}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-[14px] border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:text-slate-200 dark:hover:bg-indigo-500/15"
          >
            <Icon size={15} aria-hidden="true" className="text-indigo-500" />
            {label}
          </a>
        ))}
      </nav>

      {/* Metrics */}
      <section id="statistics" className="faculty-metrics grid gap-3 scroll-mt-24 sm:gap-4">
        <StatCard
          title="Total submissions"
          value={data ? projects.length : '—'}
          description={data ? `${approved.length} approved · ${pendingAction} need action` : 'Review queue summary'}
          icon={FileText}
          tone="sky"
          progressLabel="Share needing action"
          progress={projects.length ? (pendingAction / projects.length) * 100 : null}
        />
        <StatCard
          title="Awaiting review"
          value={data ? submitted.length : '—'}
          description="New submissions to evaluate"
          icon={Inbox}
          tone="amber"
          progress={projects.length ? (submitted.length / projects.length) * 100 : null}
        />
        <StatCard
          title="Under review"
          value={data ? underReview.length : '—'}
          description="Currently being assessed"
          icon={Activity}
          tone="violet"
          progress={projects.length ? (underReview.length / projects.length) * 100 : null}
        />
        <StatCard
          title="Changes requested"
          value={data ? changesRequested.length : '—'}
          description="Waiting for student updates"
          icon={AlertCircle}
          tone="amber"
          progress={projects.length ? (changesRequested.length / projects.length) * 100 : null}
        />
      </section>

      {/* Insights + approval ring */}
      <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        <article className={cn(card, 'flex min-w-0 flex-col justify-between p-4 sm:p-5')}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className={cn(iconBox, 'mb-2 h-9 w-9', TONES.violet)}>
                <ShieldCheck size={17} />
              </span>
              <h2 className={cn('text-base', heading)}>Approval rate</h2>
              <p className={cn('mt-1 text-xs leading-5', muted)}>
                Share of queue projects currently approved.
              </p>
            </div>
            <ProgressRing percent={approvalRate} size={64} stroke={5} />
          </div>
          <div className="mt-4 space-y-3">
            <div>
              <div className="mb-1.5 flex justify-between gap-2 text-xs">
                <span className={muted}>Approved</span>
                <span className={cn('tabular-nums', heading)}>
                  {approved.length}/{projects.length || 0}
                </span>
              </div>
              <ProgressBar value={approvalRate} showValue size="md" barClass="bg-emerald-500 dark:bg-emerald-400" />
            </div>
            <div>
              <div className="mb-1.5 flex justify-between gap-2 text-xs">
                <span className={muted}>Pending action</span>
                <span className={cn('tabular-nums', heading)}>{pendingAction}</span>
              </div>
              <ProgressBar
                value={projects.length ? (pendingAction / projects.length) * 100 : 0}
                showValue
                size="md"
                barClass="bg-amber-500 dark:bg-amber-400"
              />
            </div>
          </div>
        </article>

        <article className={cn(card, 'min-w-0 p-4 sm:p-5')}>
          <div className="mb-3 flex items-center gap-2.5">
            <span className={cn(iconBox, 'h-9 w-9', TONES.sky)}>
              <Activity size={17} />
            </span>
            <h2 className={cn('text-base', heading)}>Workspace insights</h2>
          </div>
          <div className="faculty-insights grid gap-2 sm:gap-3">
            {insightItems.map(({ label, value, detail, progress, icon: Icon, tone, to }) => {
              const body = (
                <>
                  <dt className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-neutral-300 sm:gap-2 sm:text-sm">
                    <span className={cn(iconBox, 'h-7 w-7 rounded-[10px] sm:h-8 sm:w-8', TONES[tone])}>
                      <Icon aria-hidden="true" size={14} />
                    </span>
                    <span className="min-w-0 flex-1 leading-4">{label}</span>
                    {to && <ArrowRight aria-hidden="true" size={12} className="shrink-0 text-slate-400" />}
                  </dt>
                  <dd className={cn('mt-1.5 break-words text-sm tabular-nums leading-snug sm:mt-2 sm:text-base', heading)}>
                    {value}
                  </dd>
                  {detail && <dd className={cn('mt-1 text-xs leading-4', muted)}>{detail}</dd>}
                  {progress !== undefined && (
                    <dd className="mt-2">
                      <ProgressBar value={progress} showValue size="sm" />
                    </dd>
                  )}
                </>
              );

              return (
                <div key={label} className="min-w-0 rounded-[20px] border border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.04]">
                  {to ? (
                    <Link
                      to={to}
                      className="block h-full rounded-[20px] p-2.5 transition-colors hover:bg-indigo-50/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-indigo-500/10 sm:p-3.5"
                    >
                      <dl>{body}</dl>
                    </Link>
                  ) : (
                    <dl className="p-2.5 sm:p-3.5">{body}</dl>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Status breakdown + quick actions */}
      <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <SectionCard title="Status breakdown" icon={Layers3} tone="sky" description="How submissions are distributed across the review pipeline.">
          <div className="space-y-3">
            {statusBreakdown.map((item) => {
              const pct = projects.length ? Math.round((item.count / projects.length) * 100) : 0;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className="w-full rounded-[16px] border border-slate-200 p-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40 dark:border-white/10 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/10"
                >
                  <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
                      <span className={cn('h-2.5 w-2.5 rounded-full', STATUS[item.key]?.bar || 'bg-neutral-400')} />
                      {item.label}
                    </span>
                    <span className="tabular-nums font-semibold text-neutral-900 dark:text-white">
                      {item.count}
                      <span className={cn('ml-1.5 text-xs font-normal', muted)}>{pct}%</span>
                    </span>
                  </div>
                  <ProgressBar value={pct} showValue size="md" barClass={STATUS[item.key]?.bar} />
                </button>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Quick actions" icon={FolderPlus} tone="violet" description="Jump to common faculty tools.">
          <div className="grid gap-3">
            {quickLinks.map(({ to, icon: Icon, title, description, tone }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  cardTint[tone] || cardTint.neutral,
                  cardHover,
                  'group flex min-w-0 items-center gap-3 rounded-[20px] border p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                )}
              >
                <div className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">{title}</p>
                  <p className={cn('mt-0.5 text-xs leading-5', muted)}>{description}</p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-neutral-400 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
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
          tone="violet"
          description="Search submissions, filter by status, and open projects for review."
          action={
            <button type="button" onClick={() => refetch()} disabled={isFetching} className={cn(secondaryButton, 'min-h-10 px-3 text-sm')}>
              <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
              Refresh list
            </button>
          }
          bodyClassName="p-0"
        >
          <div>
            <div className="border-b border-neutral-200 p-4 dark:border-white/10 sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-md">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search projects, students, technologies..."
                    aria-label="Search projects"
                    className="min-h-11 w-full rounded-[16px] border border-neutral-200 bg-white pl-10 pr-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-neutral-950 dark:text-white dark:focus:border-indigo-400/40"
                  />
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', muted)}>
                    <Filter size={14} />
                    Filter status
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="Filter projects by status"
                    className="min-h-11 min-w-44 rounded-[16px] border border-neutral-200 bg-white px-3 text-sm text-neutral-700 outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300"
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
                      className="min-h-10 rounded-[12px] px-3 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p role="status" className={cn('text-xs', muted)}>
                  Showing{' '}
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                    {filteredProjects.length}
                  </span>{' '}
                  of {projects.length} submissions
                </p>
                <div className={cn('flex flex-wrap items-center gap-3 text-xs', muted)}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                    {submitted.length} submitted
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                    {underReview.length} under review
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {approved.length} approved
                  </span>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className={cn('flex min-h-48 items-center justify-center gap-3 text-sm', muted)}>
                <Loader2 size={19} className="animate-spin text-indigo-500" />
                Loading submissions...
              </div>
            ) : error ? (
              <EmptyState
                icon={AlertCircle}
                tone="red"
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
                tone="violet"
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
              <div className="faculty-projects grid items-stretch gap-4 bg-slate-50/80 p-4 dark:bg-black/15 sm:p-5">
                {filteredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        </SectionCard>
      </section>

      {/* Submission progress */}
      <section id="submission-overview" className="scroll-mt-24">
        <SectionCard
          title="Submission progress"
          icon={TrendingUp}
          tone="emerald"
          description="A quick summary of approved projects and current workflow."
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className={cn(iconBox, 'h-10 w-10', TONES.emerald)}>
                <CheckCircle2 size={18} />
              </span>
              <div>
                <h3 className={cn('text-sm', heading)}>Approved projects</h3>
                <p className={cn('mt-1 text-xs leading-5', muted)}>
                  Projects currently marked as approved in your review queue.
                </p>
              </div>
            </div>

            <p className="text-2xl font-semibold tabular-nums text-neutral-900 dark:text-white">
              {approved.length}
              <span className={cn('ml-1 text-sm font-normal', muted)}>/ {projects.length}</span>
            </p>
          </div>

          <div className="mt-4">
            <ProgressBar
              value={projects.length ? (approved.length / projects.length) * 100 : 0}
              label="Approved share of queue"
              showValue
              size="lg"
              barClass="bg-emerald-500 dark:bg-emerald-400"
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Submitted', value: submitted.length, tone: 'sky', bar: 'bg-sky-500 dark:bg-sky-400' },
              { label: 'Under review', value: underReview.length, tone: 'violet', bar: 'bg-indigo-500 dark:bg-indigo-400' },
              { label: 'Changes requested', value: changesRequested.length, tone: 'amber', bar: 'bg-amber-500 dark:bg-amber-400' },
            ].map((item) => {
              const pct = projects.length ? Math.round((item.value / projects.length) * 100) : 0;
              return (
                <div key={item.label} className={cn(card, cardTint[item.tone], 'p-4')}>
                  <p className={cn('text-[11px] font-medium', muted)}>{item.label}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-neutral-900 dark:text-white">
                    {item.value}
                  </p>
                  <div className="mt-3">
                    <ProgressBar value={pct} showValue size="sm" barClass={item.bar} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </section>

      {/* Groups */}
      <section id="submission-groups" className="scroll-mt-24 space-y-4">
        <SectionCard
          title="Submission groups"
          icon={Users}
          tone="sky"
          description="Groups available to your faculty account."
          action={
            <Link to="/faculty/groups" className={linkAction}>
              View all groups
              <ArrowRight size={15} />
            </Link>
          }
        >
          {groupsLoading ? (
            <div className={cn('flex min-h-32 items-center justify-center gap-3 text-sm', muted)}>
              <Loader2 size={18} className="animate-spin text-indigo-500" />
              Loading groups...
            </div>
          ) : groupsError ? (
            <EmptyState
              icon={AlertCircle}
              tone="red"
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
              tone="violet"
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
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {groups.slice(0, 6).map((group) => (
                <Link
                  key={group.id}
                  to={`/faculty/groups/${group.id}`}
                  className={cn(card, cardHover, 'group flex min-w-0 flex-col overflow-hidden')}
                >
                  <div className={cn('flex items-start justify-between gap-3 border-b px-5 py-4', cardTint.violet)}>
                    <span className={cn(iconBox, 'h-10 w-10', TONES.violet)}>
                      <Users size={18} />
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-neutral-400 transition group-hover:text-neutral-800 dark:group-hover:text-white"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="break-words text-sm font-semibold text-neutral-900 dark:text-white">
                      {group.name || group.title || 'Untitled group'}
                    </h3>
                    <p className={cn('mt-2 line-clamp-2 flex-1 text-sm leading-6', muted)}>
                      {group.description || 'Open this group to view its details and related submissions.'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className={cn(
                        'rounded-md px-2 py-1 font-medium',
                        group.is_published === false ? TONES.neutral : TONES.emerald,
                      )}>
                        {group.is_published === false ? 'Draft' : 'Published'}
                      </span>
                      {group.branch && <span className={cn('rounded-md px-2 py-1', TONES.sky)}>{group.branch}</span>}
                      {group.semester && <span className={cn('rounded-md px-2 py-1', TONES.violet)}>Semester {group.semester}</span>}
                    </div>
                    <div className="mt-4 space-y-2">
                      <DetailItem icon={UserRound} label="Coordinator" value={group.coordinator_name || group.creator?.full_name} tone="violet" />
                      <DetailItem icon={CalendarDays} label="Submission deadline" value={group.submission_deadline ? formatDate(group.submission_deadline) : null} tone="amber" />
                    </div>
                    <div className={cn('mt-5 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-xs dark:border-white/[0.07]', muted)}>
                      <span>Open group details</span>
                      <ArrowRight size={14} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </section>

      <footer className={cn(card, 'flex flex-col gap-2 p-4 text-xs sm:flex-row sm:items-center sm:justify-between', muted)}>
        <span className="inline-flex items-center gap-2">
          <GraduationCap size={15} className="text-indigo-500" />
          {BRAND.name} · Faculty workspace
        </span>
        <span>Project review and submission management</span>
      </footer>
    </div>
  );
}
