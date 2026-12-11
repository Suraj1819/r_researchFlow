import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  FolderOpen,
  FilePlus2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  X,
  Search,
  User,
  Users,
  Code2,
  FileText,
  ClipboardList,
  Send,
  Loader2,
  GraduationCap,
  Hash,
  CalendarDays,
  Target,
  Link2,
  BookOpen,
  UserPlus,
  GitBranch,
  Rocket,
  Video,
  PenTool,
  Layers,
  ClipboardCheck,
  Flag,
  Globe,
  Lock,
  Info,
  Circle,
  CheckCircle2,
  Trash2,
  Eye,
  Clock3,
  Pencil,
  Save,
  RefreshCw,
  AlertTriangle,
  Database,
  Server,
  Smartphone,
  Cloud,
  Brain,
  Palette,
  Cpu,
  LayoutTemplate,
  Braces,
  ExternalLink,
  Home,
  Inbox,
} from 'lucide-react';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import {
  step1Schema,
  PROJECT_TYPES,
  STAGES,
  DURATION_PRESETS,
} from '../../schemas/project';

/* -------------------------------------------------------
   Brand (edit name / tagline here)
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
      {/* stacked layers = modules of a project */}
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* -------------------------------------------------------
   Styles
   Layout switches use CONTAINER queries (not viewport), so
   the wizard adapts correctly next to a sidebar as well.
------------------------------------------------------- */

const layoutStyles = `
  /* Release the dashboard's centered content wrapper on the wizard route. */
  :where(main, [role="main"]):has(.project-wizard),
  :where(main, [role="main"]) :where(div, section, article):has(.project-wizard),
  :where(div, section, article):has(> .project-wizard) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  /* Keep the app shell's header offset and remove extra route-level top padding. */
  :where(main, [role="main"]) :where(div, section, article):has(.project-wizard),
  :where(div, section, article):has(> .project-wizard) {
    padding-block-start: 0 !important;
  }

  .project-wizard {
    padding-block-start: 0.5rem;
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: project-wizard / inline-size;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
    overflow-wrap: anywhere;
    --wizard-card-radius: 28px;
    --wizard-panel-radius: 24px;
    --wizard-option-radius: 20px;
  }

  .project-wizard .wizard-card { border-radius: var(--wizard-card-radius); }
  .project-wizard .wizard-panel { border-radius: var(--wizard-panel-radius); }
  .project-wizard .wizard-option { border-radius: var(--wizard-option-radius); }
  .project-wizard .wizard-control { border-radius: 9999px; }
  .project-wizard .wizard-icon:where(:not([class*="rounded-"])) { border-radius: 14px; }
  .project-wizard .wizard-footer {
    border-bottom-left-radius: var(--wizard-card-radius);
    border-bottom-right-radius: var(--wizard-card-radius);
  }

  .project-wizard-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .project-wizard-form { container: project-form / inline-size; }

  .project-overview {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .project-basics-grid,
  .project-fields-two,
  .project-fields-three {
    grid-template-columns: minmax(0, 1fr);
  }

  .project-wizard input[type="date"] { color-scheme: light; }
  .dark .project-wizard input[type="date"] { color-scheme: dark; }
  .project-wizard input[type="date"]::-webkit-calendar-picker-indicator { cursor: pointer; }

  .project-wizard input,
  .project-wizard textarea,
  .project-wizard select {
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
  }

  /* Stepper: compact segmented bar on small containers, connected stepper on wider ones. */
  .pw-stepper-full { display: none; }
  .pw-stepper-compact { display: block; }
  .pw-step-hint { display: none; }

  /* Summary: collapsible panel on small containers, sticky sidebar on large ones. */
  .pw-summary-desktop { display: none; }
  .pw-summary-mobile { display: block; }

  summary.pw-summary-toggle::-webkit-details-marker { display: none; }

  @container project-wizard (min-width: 40rem) {
    .pw-stepper-full { display: block; }
    .pw-stepper-compact { display: none; }
  }

  @container project-wizard (min-width: 64rem) {
    .project-overview { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .project-wizard-body { grid-template-columns: minmax(0, 1fr) clamp(17rem, 23%, 22rem); }
    .pw-summary-desktop { display: block; }
    .pw-summary-mobile { display: none; }
    .project-wizard-summary { position: sticky; top: 1.5rem; }
  }

  @container project-wizard (min-width: 75rem) {
    .pw-step-hint { display: block; }
  }

  @container project-form (min-width: 34rem) {
    .project-fields-two,
    .project-fields-three { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container project-form (min-width: 43rem) {
    .project-fields-three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @container project-form (min-width: 50rem) {
    .project-basics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .project-basics-title { grid-column: 1 / -1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .project-wizard * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
  }
`;

// Rounded panels and compact controls keep the wizard consistent with the project workspace.
const card =
  'wizard-card min-w-0 border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-[#161616]';

const innerCard =
  'wizard-panel min-w-0 border border-slate-200 bg-white dark:border-white/10 dark:bg-[#1c1c1c]';

const mutedPanel =
  'wizard-panel min-w-0 border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#161616]';

const muted = 'text-slate-600 dark:text-neutral-400';

const labelClass =
  'mb-1.5 block text-[13px] font-medium text-slate-800 dark:text-neutral-200 sm:text-sm';

const inputClass =
  'wizard-option min-h-11 w-full min-w-0 border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 enabled:hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15 dark:border-white/15 dark:bg-[#101010] dark:text-white dark:placeholder:text-neutral-500 dark:enabled:hover:border-white/30 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20 sm:px-3.5 sm:text-sm';

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-transparent bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05] sm:px-4';

const ghostButton =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white';

const overviewTint = {
  indigo: 'border-indigo-100 bg-indigo-50/75 dark:border-indigo-400/20 dark:bg-[#161616]',
  violet: 'border-violet-100 bg-violet-50/75 dark:border-violet-400/20 dark:bg-[#161616]',
  emerald: 'border-emerald-100 bg-emerald-50/75 dark:border-emerald-400/20 dark:bg-[#161616]',
  sky: 'border-sky-100 bg-sky-50/75 dark:border-sky-400/20 dark:bg-[#161616]',
};

const dangerGhost =
  'text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10';

const iconBox = 'wizard-icon inline-flex shrink-0 items-center justify-center';

// Monochrome-leaning palette: violet maps to indigo, pink maps to slate.
const TONES = {
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/15',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/15',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/15',
  violet: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20',
  pink: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-500/20 dark:text-slate-200 dark:ring-white/10',
  indigo: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/15',
  red: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-100 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/15',
  neutral: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200 dark:bg-white/[0.07] dark:text-neutral-300 dark:ring-white/10',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-indigo-600 dark:text-indigo-300',
  pink: 'text-slate-600 dark:text-slate-300',
  indigo: 'text-indigo-600 dark:text-indigo-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-slate-500 dark:text-neutral-400',
};

/* -------------------------------------------------------
   Constants
------------------------------------------------------- */

const STEPS = [
  { id: 1, label: 'Basics', icon: FileText, tone: 'sky', hint: 'Title, problem and objectives' },
  { id: 2, label: 'Technologies', icon: Code2, tone: 'violet', hint: 'Stack and tools you will use' },
  { id: 3, label: 'Team', icon: Users, tone: 'emerald', hint: 'Invite teammates by reg. no.' },
  { id: 4, label: 'Planning', icon: ClipboardList, tone: 'amber', hint: 'Modules and work structure' },
  { id: 5, label: 'Links', icon: Link2, tone: 'pink', hint: 'Repos, demo and design URLs' },
  { id: 6, label: 'Review', icon: Send, tone: 'indigo', hint: 'Check everything and submit' },
];

const VISIBILITY_OPTIONS = [
  { value: 'private', label: 'Private', desc: 'Only you can see this project. No teammate notifications.', icon: Lock, tone: 'neutral' },
  { value: 'team', label: 'Team only', desc: 'Access is limited to the creator and accepted team members.', icon: Users, tone: 'emerald' },
  { value: 'faculty', label: 'Faculty', desc: 'For projects that require a faculty supervisor.', icon: GraduationCap, tone: 'violet' },
];

const LINK_TYPE_META = {
  github: { label: 'GitHub', icon: GitBranch, tone: 'neutral' },
  demo: { label: 'Live demo', icon: Rocket, tone: 'sky' },
  docs: { label: 'Documentation', icon: BookOpen, tone: 'indigo' },
  design: { label: 'Design', icon: PenTool, tone: 'pink' },
  video: { label: 'Video', icon: Video, tone: 'amber' },
  other: { label: 'Other', icon: Globe, tone: 'neutral' },
};

const MEMBER_ROLES = ['Team Lead', 'Developer', 'Designer', 'Researcher', 'Tester', 'Documentation', 'Other'];


const MAX_TEAM_MEMBERS = 4;

const emptyMember = () => ({
  registration_number: '',
  roll_number: '',
  branch: '',
  role: '',
  status: 'idle',
});

const defaultForm = {
  title: 'Untitled project',
  short_description: '',
  problem_statement: '',
  objectives: [''],
  project_type: 'major',
  ownership_mode: 'team',
  category_id: null,
  stage: 'planning',
  duration_preset: '3-6',
  duration_min_months: 3,
  duration_max_months: 6,
  start_date: '',
  target_end_date: '',
  visibility: 'team',
};

const normalizeReg = (value) => String(value || '').trim().toLowerCase();

const detectLinkType = (url) => {
  const value = String(url || '').toLowerCase();
  if (/github\.com|gitlab\.com|bitbucket\.org/.test(value)) return 'github';
  if (/figma\.com|dribbble\.com|behance\.net/.test(value)) return 'design';
  if (/youtube\.com|youtu\.be|vimeo\.com|loom\.com/.test(value)) return 'video';
  if (/notion\.|docs\.google|drive\.google|readthedocs|gitbook/.test(value)) return 'docs';
  if (/vercel\.app|netlify\.app|herokuapp\.com|onrender\.com|pages\.dev/.test(value)) return 'demo';
  return null;
};

const techIcon = (category) => {
  const c = String(category || '').toLowerCase();
  if (/front|ui|web|css|html/.test(c)) return LayoutTemplate;
  if (/back|server|api|runtime/.test(c)) return Server;
  if (/data|sql|storage/.test(c)) return Database;
  if (/mobile|android|ios/.test(c)) return Smartphone;
  if (/cloud|devops|deploy|host/.test(c)) return Cloud;
  if (/\bai\b|ml|machine|learning/.test(c)) return Brain;
  if (/design|ux/.test(c)) return Palette;
  if (/embedded|iot|hardware/.test(c)) return Cpu;
  if (/lang/.test(c)) return Braces;
  return Code2;
};

const formatDate = (value) => {
  if (!value) return 'Not set';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

/* -------------------------------------------------------
   Small components
------------------------------------------------------- */

function SectionHeading({ icon: Icon, title, description, tone = 'neutral' }) {
  return (
    <div className="mb-4 flex items-start gap-2.5 sm:mb-5 sm:gap-3">
      <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES[tone])}>
        <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold tracking-tight text-slate-950 dark:text-white sm:text-base">{title}</h3>
        <p className={cn('mt-0.5 hidden max-w-prose text-sm leading-6 sm:block', muted)}>{description}</p>
      </div>
    </div>
  );
}

function Field({ label, required, error, hint, counter, children, className, icon: Icon }) {
  const generatedId = useId();
  const isControl =
    isValidElement(children) && ['input', 'select', 'textarea'].includes(children.type);
  const controlId = isControl ? children.props.id || generatedId : undefined;
  const messageId = `${generatedId}-message`;
  const isSelect = isControl && children.type === 'select';
  const control = isControl
    ? cloneElement(children, {
        id: controlId,
        'aria-required': required || children.props['aria-required'],
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-describedby':
          [children.props['aria-describedby'], (error || hint) && messageId].filter(Boolean).join(' ') || undefined,
        className: cn(children.props.className, isSelect && 'appearance-none pr-10'),
      })
    : children;

  return (
    <div className={cn('min-w-0', className)}>
      {label && (
        <label htmlFor={controlId} className={cn(labelClass, 'flex items-center gap-1.5')}>
          {Icon && <Icon aria-hidden="true" size={14} className="shrink-0 text-indigo-600 dark:text-indigo-300" />}
          <span>
            {label}
            {required && <span aria-hidden="true" className="ml-1 text-rose-600 dark:text-rose-400">*</span>}
          </span>
        </label>
      )}
      {isSelect ? (
        <div className="relative">
          {control}
          <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-neutral-400" />
        </div>
      ) : (
        control
      )}
      {(error || hint || counter) && (
        <div className="mt-1.5 flex items-start justify-between gap-3 text-xs leading-5">
          <p
            id={messageId}
            className={cn('flex min-w-0 items-start gap-1.5', error ? 'text-rose-700 dark:text-rose-400' : muted)}
          >
            {error && <AlertTriangle aria-hidden="true" size={13} className="mt-1 shrink-0" />}
            <span>{error || hint}</span>
          </p>
          {counter && <span className={cn('shrink-0 tabular-nums', muted)}>{counter}</span>}
        </div>
      )}
    </div>
  );
}

function InfoNote({ icon: Icon = Info, tone = 'sky', title, children }) {
  return (
    <div className={cn(mutedPanel, 'flex items-start gap-2.5 p-3 sm:gap-3 sm:p-4')}>
      <div className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES[tone])}>
        <Icon size={15} />
      </div>
      <div className={cn('min-w-0 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
        {title && <p className="mb-0.5 font-medium text-slate-900 dark:text-white">{title}</p>}
        {children}
      </div>
    </div>
  );
}

const STATUS_LABELS = {
  sent: 'Invited',
  pending: 'Pending',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
};

function StatusBadge({ status }) {
  const tone =
    status === 'accepted' || status === 'sent'
      ? TONES.emerald
      : status === 'pending'
        ? TONES.amber
        : status === 'declined' || status === 'expired'
          ? TONES.red
          : TONES.neutral;
  const Icon =
    status === 'accepted' || status === 'sent'
      ? CheckCircle2
      : status === 'pending'
        ? Clock3
        : status === 'declined' || status === 'expired'
          ? X
          : Circle;

  return (
    <span className={cn('inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', tone)}>
      <Icon aria-hidden="true" size={12} />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function SummaryItem({ done, label, value, icon: Icon, tone, onClick }) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={cn(iconBox, 'h-8 w-8 rounded-[10px]', TONES[tone] || TONES.neutral)}>
          <Icon aria-hidden="true" size={15} strokeWidth={1.8} />
        </span>
        <span className="truncate font-medium text-slate-800 dark:text-neutral-200">{label}</span>
      </span>
      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-medium tabular-nums',
          done ? TONES.emerald : TONES.neutral,
        )}
      >
        {done && <Check aria-hidden="true" size={12} className="shrink-0" />}
        {value}
      </span>
    </>
  );

  return (
    <li>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-center justify-between gap-2 rounded-lg px-1.5 py-2.5 text-left text-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-white/[0.04]"
        >
          {body}
        </button>
      ) : (
        <div className="flex items-center justify-between gap-2 py-2.5 text-sm">{body}</div>
      )}
    </li>
  );
}

function MiniStat({ label, value, tone = 'neutral', icon: Icon = Circle }) {
  return (
    <div className={cn(innerCard, 'flex items-center justify-between gap-3 p-3 sm:p-4')}>
      <div className="min-w-0">
        <p className={cn('text-xs font-medium', muted)}>{label}</p>
        <p className="mt-0.5 text-xl font-semibold tracking-tight tabular-nums text-slate-950 dark:text-white sm:mt-1 sm:text-2xl">{value}</p>
      </div>
      <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES[tone] || TONES.neutral)}>
        <Icon aria-hidden="true" size={16} />
      </span>
    </div>
  );
}

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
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
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-slate-950 dark:text-white',
          size < 48 ? 'text-[10px]' : 'text-sm',
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

function ReviewSection({ icon: Icon, tone, title, onEdit, children }) {
  return (
    <section className={cn(innerCard, 'p-3 sm:p-5')}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-slate-950 dark:text-white">
          <span className={cn(iconBox, 'h-8 w-8 rounded-lg', TONES[tone])}>
            <Icon aria-hidden="true" size={15} />
          </span>
          <span className="min-w-0 truncate">{title}</span>
        </h3>
        {onEdit && (
          <button type="button" onClick={onEdit} className={ghostButton} aria-label={`Edit ${title}`}>
            <Pencil aria-hidden="true" size={13} /> <span className="hidden sm:inline">Edit</span>
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function EmptyLine({ children }) {
  return <p className={cn('text-sm italic', muted)}>{children}</p>;
}

/* Shared body for the desktop sidebar and the mobile collapsible summary. */
function SummaryContent({ form, typeLabel, visibilityMeta, checklist, step, onGo, acceptedInvites, pendingInvites }) {
  return (
    <>
      <div className="wizard-panel border border-indigo-100 bg-indigo-50/60 p-3 dark:border-indigo-400/20 dark:bg-indigo-400/10">
        <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">{form.title || 'Untitled project'}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize', TONES.indigo)}>
            <Flag aria-hidden="true" size={11} /> {typeLabel}
          </span>
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize', TONES.emerald)}>
            {form.ownership_mode === 'solo' ? <User aria-hidden="true" size={11} /> : <Users aria-hidden="true" size={11} />}
            {form.ownership_mode}
          </span>
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', TONES[visibilityMeta.tone])}>
            <visibilityMeta.icon aria-hidden="true" size={11} /> {visibilityMeta.label}
          </span>
        </div>
      </div>

      <ul className="mt-2 divide-y divide-slate-100 dark:divide-white/[0.06]">
        {checklist.map((item) => (
          <SummaryItem
            key={item.key}
            done={item.done}
            label={item.label}
            value={item.value}
            icon={item.icon}
            tone={item.tone}
            onClick={item.go <= step && item.go !== step ? () => onGo(item.go) : undefined}
          />
        ))}
      </ul>

      {form.ownership_mode === 'team' && (
        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs dark:border-white/[0.06]">
          <Clock3 aria-hidden="true" size={13} className={ICON.amber} />
          <span className={muted}>
            {acceptedInvites.length} accepted · {pendingInvites.length} pending
          </span>
        </div>
      )}
    </>
  );
}

/* -------------------------------------------------------
   Main wizard
------------------------------------------------------- */

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function ProjectWizard() {
  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    staleTime: 60_000,
    retry: false,
  });
  const ownershipGroupId = useId();
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const stepStatusRef = useRef(null);
  const previousStep = useRef(step);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    stepStatusRef.current?.focus();
  }, [step]);
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [currentId, setCurrentId] = useState(projectId || null);

  const [techSearch, setTechSearch] = useState('');
  const [selectedTechs, setSelectedTechs] = useState([]);

  const [invitations, setInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);
  const [members, setMembers] = useState(() => Array.from({ length: MAX_TEAM_MEMBERS }, emptyMember));
  const [inviting, setInviting] = useState(false);

  const [links, setLinks] = useState([{ label: '', url: '', link_type: 'github' }]);
  const [modules, setModules] = useState([{ title: '', description: '' }]);

  const { data: projectData, isLoading: loadingProject } = useQuery({
    queryKey: ['project', currentId],
    queryFn: () => api.getProject(currentId),
    enabled: !!currentId,
  });

  const { data: techCatalog, isLoading: loadingTechnologies } = useQuery({
    queryKey: ['technologies', techSearch],
    queryFn: () => api.listTechnologies(techSearch ? { search: techSearch } : {}),
  });

  useEffect(() => {
    if (!projectData?.project) return;

    const p = projectData.project;

    setForm({
      title: p.title || 'Untitled project',
      short_description: p.short_description || '',
      problem_statement: p.problem_statement || '',
      objectives: p.objectives?.length ? p.objectives : [''],
      project_type: p.project_type || 'major',
      ownership_mode: p.ownership_mode || 'team',
      category_id: p.category_id || null,
      stage: p.stage || 'planning',
      duration_preset: 'custom',
      duration_min_months: p.duration_min_months ?? 3,
      duration_max_months: p.duration_max_months ?? 6,
      start_date: p.start_date || '',
      target_end_date: p.target_end_date || '',
      visibility: p.visibility || 'team',
    });

    if (p.technologies?.length) {
      setSelectedTechs(
        p.technologies.map((t) => ({
          id: t.technology?.id || t.technology_id,
          name: t.technology?.name || 'Technology',
          category: t.technology?.category || '',
          usage_status: t.usage_status,
          purpose: t.purpose,
        })),
      );
    } else {
      setSelectedTechs([]);
    }
  }, [projectData]);

  const loadInvitations = async () => {
    if (!currentId || form.ownership_mode !== 'team') {
      setInvitations([]);
      return [];
    }

    setLoadingInvitations(true);

    try {
      const response = await api.listProjectInvitations(currentId);
      const list = response.invitations || [];
      setInvitations(list);
      return list;
    } catch (err) {
      console.error('Failed to load project invitations:', err);
      return [];
    } finally {
      setLoadingInvitations(false);
    }
  };

  useEffect(() => {
    loadInvitations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, form.ownership_mode]);

  useEffect(() => {
    if (!invitations.length) return;

    const invited = new Set(
      invitations
        .filter((item) => ['pending', 'accepted'].includes(item.status))
        .map((item) => normalizeReg(item.invitee?.registration_number)),
    );

    setMembers((previous) =>
      previous.map((member) =>
        member.status === 'idle' && invited.has(normalizeReg(member.registration_number))
          ? { ...member, status: 'sent' }
          : member,
      ),
    );
  }, [invitations]);

  const updateField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const updateMember = (index, key, value) => {
    setMembers((previous) =>
      previous.map((member, i) =>
        i === index
          ? { ...member, [key]: value, status: key === 'registration_number' ? 'idle' : member.status }
          : member,
      ),
    );
  };

  const clearMember = (index) => {
    setMembers((previous) => previous.map((member, i) => (i === index ? emptyMember() : member)));
  };

  const handleDurationPreset = (preset) => {
    const found = DURATION_PRESETS.find((d) => d.value === preset);
    updateField('duration_preset', preset);

    if (found && found.min !== null) {
      updateField('duration_min_months', found.min);
      updateField('duration_max_months', found.max);
    }
  };

  const saveDraft = async (showToast = true, redirectToProjects = false) => {
    if (redirectToProjects) setSavingDraft(true);
    else setSaving(true);

    try {
      const payload = {
        title: form.title,
        short_description: form.short_description || null,
        problem_statement: form.problem_statement || null,
        objectives: form.objectives.filter((objective) => objective.trim()),
        project_type: form.project_type,
        ownership_mode: form.ownership_mode,
        category_id: form.category_id || null,
        stage: form.stage,
        duration_min_months: form.duration_min_months,
        duration_max_months: form.duration_max_months,
        start_date: form.start_date || null,
        target_end_date: form.target_end_date || null,
        visibility: form.ownership_mode === 'solo' ? 'private' : form.visibility,
      };

      if (currentId) {
        await api.updateProject(currentId, payload);
        if (showToast) toast.success('Draft saved');
      } else {
        const response = await api.createDraft(payload);
        const newId = response?.project?.id;

        if (!newId) {
          throw new Error('The draft was created, but no project ID was returned.');
        }

        setCurrentId(newId);
        navigate(`/app/projects/${newId}/setup`, { replace: true });

        if (showToast) toast.success('Draft created');
      }

      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      if (redirectToProjects) navigate('/app/projects');
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to save draft');
      if (err.fieldErrors) setErrors(err.fieldErrors);
      return false;
    } finally {
      if (redirectToProjects) setSavingDraft(false);
      else setSaving(false);
    }
  };

  const validateStep1 = () => {
    const result = step1Schema.safeParse({
      ...form,
      objectives: form.objectives.filter((objective) => objective.trim()),
    });

    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const goNext = async () => {
    if (step === 1) {
      if (!validateStep1()) return;
      const saved = await saveDraft(false);
      if (!saved) return;
    }

    if ((step === 2 || step === 3) && currentId) {
      const saved = await saveDraft(false);
      if (!saved) return;
    }

    setStep((previous) => Math.min(6, previous + 1));
  };

  const goBack = () => setStep((previous) => Math.max(1, previous - 1));

  const addTech = async (technology) => {
    if (selectedTechs.some((item) => item.id === technology.id)) return;

    if (!currentId) {
      toast.error('Save the draft first.');
      return;
    }

    try {
      const response = await api.addProjectTechnology(currentId, {
        technology_id: technology.id,
        usage_status: 'planned',
      });

      const saved = response.technology;

      setSelectedTechs((previous) => [
        ...previous,
        {
          id: saved.technology.id,
          name: saved.technology.name,
          category: saved.technology.category,
          usage_status: saved.usage_status,
        },
      ]);

      await queryClient.invalidateQueries({ queryKey: ['project', currentId] });
    } catch (err) {
      toast.error(err.message || 'Failed to add technology');
    }
  };

  const removeTech = async (technologyId) => {
    if (!currentId) return;

    try {
      await api.removeProjectTechnology(currentId, technologyId);
      setSelectedTechs((previous) => previous.filter((item) => item.id !== technologyId));
      await queryClient.invalidateQueries({ queryKey: ['project', currentId] });
    } catch (err) {
      toast.error(err.message || 'Failed to remove technology');
    }
  };

  const sendMemberInvites = async () => {
    if (!currentId || form.ownership_mode !== 'team') return { sent: 0, skipped: 0 };

    const alreadyInvited = new Set(
      invitations
        .filter((item) => ['pending', 'accepted'].includes(item.status))
        .map((item) => normalizeReg(item.invitee?.registration_number)),
    );

    const seen = new Set();
    const next = [...members];
    let sent = 0;
    let skipped = 0;

    for (let index = 0; index < next.length; index += 1) {
      const member = next[index];
      const registrationNumber = member.registration_number.trim();
      const key = normalizeReg(registrationNumber);

      if (!registrationNumber || member.status === 'sent') continue;

      if (seen.has(key)) {
        next[index] = { ...member, status: 'skipped' };
        skipped += 1;
        continue;
      }

      seen.add(key);

      if (alreadyInvited.has(key)) {
        next[index] = { ...member, status: 'sent' };
        continue;
      }

      try {
        await api.inviteMember(currentId, {
          registration_number: registrationNumber,
          roll_number: member.roll_number.trim() || undefined,
          branch: member.branch.trim() || undefined,
          role: member.role || undefined,
        });

        next[index] = { ...member, status: 'sent' };
        sent += 1;
      } catch (err) {
        console.warn('[ProjectWizard] Invitation skipped:', registrationNumber, err?.code || err?.message || err);
        next[index] = { ...member, status: 'skipped' };
        skipped += 1;
      }
    }

    setMembers(next);
    await loadInvitations();

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['project', currentId] }),
      queryClient.invalidateQueries({ queryKey: ['projects'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ]);

    return { sent, skipped };
  };

  const handleSendInvites = async () => {
    if (!currentId) {
      toast.error('Save the project draft before inviting teammates.');
      return;
    }

    const filled = members.filter((member) => member.registration_number.trim());

    if (!filled.length) {
      toast.error('Enter at least one registration number.');
      return;
    }

    setInviting(true);

    try {
      const { sent } = await sendMemberInvites();

      if (sent > 0) {
        toast.success(`${sent} invitation${sent === 1 ? '' : 's'} sent.`);
      } else {
        toast.message('No new invitations to send.');
      }
    } finally {
      setInviting(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentId) {
      toast.error('Create the project draft before submitting.');
      return;
    }

    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setSaving(true);

    try {
      const saved = await saveDraft(false);
      if (!saved) return;

      try {
        await sendMemberInvites();
      } catch (err) {
        console.warn('[ProjectWizard] Invitations could not be processed:', err);
      }

      const response = await api.submitProject(currentId);
      const submittedProjectId = response?.project?.id || currentId;

      toast.success('Project submitted successfully.');

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project', currentId] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);

      navigate(`/app/projects/${submittedProjectId}`);
    } catch (err) {
      toast.error(err.message || 'Project submission failed.');

      if (err.fieldErrors) {
        Object.values(err.fieldErrors).forEach((message) => toast.error(message));
      }
    } finally {
      setSaving(false);
    }
  };

  if (loadingProject && currentId) {
    return (
      <div className="mx-auto flex min-h-[40vh] max-w-[1600px] flex-col items-center justify-center gap-3">
        <BrandMark size={44} />
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" aria-hidden="true" />
        <p className={cn('text-sm', muted)}>Loading your project…</p>
      </div>
    );
  }

  const CurrentStepIcon = STEPS[step - 1].icon;
  const pendingInvites = invitations.filter((item) => item.status === 'pending');
  const acceptedInvites = invitations.filter((item) => item.status === 'accepted');
  const filledMembers = members.filter((member) => member.registration_number.trim());
  const filledLinks = links.filter((link) => link.url.trim());
  const filledModules = modules.filter((m) => m.title.trim());
  const cleanObjectives = form.objectives.filter((objective) => objective.trim());

  const basicsDone =
    form.title.trim().length > 0 &&
    form.short_description.trim().length >= 30 &&
    form.problem_statement.trim().length >= 50 &&
    cleanObjectives.length > 0;

  const checklist = [
    { key: 'basics', label: 'Basics', icon: FileText, tone: 'sky', done: basicsDone, value: basicsDone ? 'Complete' : 'Incomplete', go: 1 },
    { key: 'tech', label: 'Technologies', icon: Code2, tone: 'violet', done: selectedTechs.length > 0, value: `${selectedTechs.length}`, go: 2 },
    {
      key: 'team',
      label: 'Team',
      icon: Users,
      tone: 'emerald',
      done: form.ownership_mode === 'solo' || filledMembers.length > 0,
      value: form.ownership_mode === 'solo' ? 'Solo' : `${filledMembers.length}/${MAX_TEAM_MEMBERS}`,
      go: 3,
    },
    { key: 'modules', label: 'Modules', icon: ClipboardList, tone: 'amber', done: filledModules.length > 0, value: `${filledModules.length}`, go: 4 },
    { key: 'links', label: 'Links', icon: Link2, tone: 'pink', done: filledLinks.length > 0, value: `${filledLinks.length}`, go: 5 },
  ];
  const readyCount = checklist.filter((item) => item.done).length;
  const completionPercent = Math.round((readyCount / checklist.length) * 100);
  const progressPercent = Math.round(((step - 1) / (STEPS.length - 1)) * 100);

  const durationLabel =
    DURATION_PRESETS.find((d) => d.value === form.duration_preset)?.label ||
    `${form.duration_min_months}–${form.duration_max_months} months`;
  const typeLabel = PROJECT_TYPES.find((t) => t.value === form.project_type)?.label || form.project_type;
  const stageLabel = STAGES.find((s) => s.value === form.stage)?.label || form.stage;
  const visibilityMeta = VISIBILITY_OPTIONS.find((o) => o.value === form.visibility) || VISIBILITY_OPTIONS[1];

  const busy = saving || savingDraft;

  const filteredCatalog = (techCatalog?.technologies || []).filter(
    (technology) => !selectedTechs.some((selected) => selected.id === technology.id),
  );

  const summaryProps = {
    form,
    typeLabel,
    visibilityMeta,
    checklist,
    step,
    onGo: setStep,
    acceptedInvites,
    pendingInvites,
  };

  return (
    <div className="project-wizard min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>

      {/* Top bar: logo + breadcrumb */}
      <header className={cn(innerCard, 'flex items-center gap-2.5 px-2.5 py-2 shadow-sm sm:gap-3 sm:px-4 sm:py-2.5')}>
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
            <li className="inline-flex items-center gap-1">
              <ChevronRight aria-hidden="true" size={14} className="hidden shrink-0 text-slate-400 sm:block" />
              <Link
                to="/app/projects"
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-1.5 transition-colors hover:bg-slate-100 hover:text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-white/10 dark:hover:text-indigo-300"
              >
                <FolderOpen aria-hidden="true" size={14} />
                <span>Projects</span>
              </Link>
            </li>
            <li className="inline-flex min-w-0 items-center gap-1">
              <ChevronRight aria-hidden="true" size={14} className="shrink-0 text-slate-400" />
              <span
                aria-current="page"
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-indigo-50 px-2 font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20"
              >
                {currentId ? (
                  <FileText aria-hidden="true" size={14} className="shrink-0" />
                ) : (
                  <FilePlus2 aria-hidden="true" size={14} className="shrink-0" />
                )}
                <span className="truncate">{currentId ? 'Continue setup' : 'New project'}</span>
              </span>
            </li>
          </ol>
        </nav>
      </header>

      {/* Title card */}
      <section className={cn(card, 'flex flex-wrap items-center justify-between gap-2.5 p-3 sm:gap-4 sm:p-5 lg:px-6')}>
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
          <span
            className={cn(
              iconBox,
              'h-10 w-10 bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-400/15 dark:text-indigo-200 dark:ring-indigo-400/20 sm:h-14 sm:w-14 sm:rounded-2xl',
            )}
          >
            {currentId ? (
              <FileText aria-hidden="true" size={22} strokeWidth={1.8} />
            ) : (
              <FilePlus2 aria-hidden="true" size={22} strokeWidth={1.8} />
            )}
          </span>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold tracking-tight text-slate-950 dark:text-white sm:text-2xl lg:text-3xl">
              {currentId ? 'Continue project setup' : 'Create a new project'}
            </h1>
            <p className={cn('mt-1 max-w-2xl text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
              Define your project, add your team and review the details before submitting.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', TONES.amber)}>
            <Pencil aria-hidden="true" size={12} /> Draft
          </span>
          {currentId && (
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-neutral-300 sm:inline-flex">
              <Hash aria-hidden="true" size={12} />
              <span className="font-mono font-medium">{String(currentId).slice(0, 8)}</span>
            </span>
          )}
        </div>
      </section>

      {/* Overview stats */}
      <dl aria-label="Project overview" className="project-overview gap-2 sm:gap-4">
        {[
          { label: 'Current step', value: STEPS[step - 1].label, detail: `Step ${step} of ${STEPS.length}`, icon: CurrentStepIcon, tone: 'indigo' },
          { label: 'Technologies', value: selectedTechs.length, detail: 'in your stack', icon: Code2, tone: 'violet' },
          {
            label: 'Team members',
            value: form.ownership_mode === 'solo' ? 'Solo' : filledMembers.length,
            detail: form.ownership_mode === 'team' ? `of ${MAX_TEAM_MEMBERS} slots` : 'no invitations',
            icon: Users,
            tone: 'emerald',
          },
          { label: 'Project links', value: filledLinks.length, detail: 'added', icon: Link2, tone: 'sky' },
        ].map(({ label, value, detail, icon: Icon, tone }) => (
          <div key={label} className={cn(innerCard, overviewTint[tone], 'flex min-w-0 items-center gap-2.5 p-2.5 shadow-sm transition-[border-color,box-shadow,transform] hover:border-indigo-200 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/25 sm:gap-3 sm:p-4')}>
            <span className={cn(iconBox, 'h-9 w-9 sm:h-11 sm:w-11', TONES[tone])}>
              <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <dt className={cn('truncate text-[11px] font-medium sm:text-xs', muted)}>{label}</dt>
              <dd className="flex flex-wrap items-baseline gap-x-2">
                <span className="truncate text-base font-semibold tracking-tight tabular-nums text-slate-950 dark:text-white sm:text-xl">{value}</span>
                <span className={cn('hidden text-xs sm:inline', muted)}>{detail}</span>
              </dd>
            </div>
          </div>
        ))}
      </dl>

      {/* Stepper */}
      <section className={cn(card, 'p-3 sm:p-5')} aria-label="Setup progress">
        <div className="mb-2 flex items-center justify-between gap-3 sm:mb-4">
          <h2
            ref={stepStatusRef}
            tabIndex={-1}
            className="flex min-w-0 scroll-mt-6 items-center gap-2 rounded-lg text-sm font-semibold text-slate-900 focus:outline focus:outline-2 focus:outline-indigo-500 dark:text-neutral-100"
            aria-label={`Setup steps, step ${step} of ${STEPS.length}: ${STEPS[step - 1].label}`}
          >
            <span className={cn(iconBox, 'h-8 w-8 rounded-lg', TONES[STEPS[step - 1].tone])}>
              <CurrentStepIcon aria-hidden="true" size={15} />
            </span>
            <span className="min-w-0 truncate">
              {STEPS[step - 1].label}
              <span className={cn('ml-2 hidden text-xs font-normal md:inline', muted)}>{STEPS[step - 1].hint}</span>
            </span>
          </h2>

          <span className="shrink-0 text-xs font-medium tabular-nums text-indigo-700 dark:text-indigo-300 sm:hidden">
            Step {step}/{STEPS.length}
          </span>
          <span className="hidden shrink-0 items-center gap-2 text-xs font-medium tabular-nums text-indigo-700 dark:text-indigo-300 sm:inline-flex">
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <span
                role="progressbar"
                aria-label="Project setup progress"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="block h-full rounded-full bg-indigo-600 transition-[width] duration-300 motion-reduce:transition-none dark:bg-indigo-400"
                style={{ width: `${progressPercent}%` }}
              />
            </span>
            {progressPercent}% complete
          </span>
        </div>

        {/* Labeled steps for compact layouts */}
        <div className="pw-stepper-compact">
          <ol className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
            {STEPS.map((item) => {
              const done = step > item.id;
              const active = step === item.id;
              return (
                <li key={item.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setStep(item.id)}
                    disabled={!done && !active}
                    aria-current={active ? 'step' : undefined}
                    aria-label={`Step ${item.id}: ${item.label}`}
                    className={cn(
                      'flex min-h-11 w-full min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-left text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed',
                      active ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200'
                        : done ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-200'
                          : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-[#1c1c1c] dark:text-slate-400',
                    )}
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/80 text-[10px] tabular-nums dark:bg-black/20">
                      {done ? <Check size={13} aria-hidden="true" /> : item.id}
                    </span>
                    <span className="min-w-0 break-words">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Full stepper: wider containers */}
        <div className="pw-stepper-full">
          <ol className="flex items-start">
            {STEPS.map((item, index) => {
              const Icon = item.icon;
              const done = step > item.id;
              const active = step === item.id;
              const connectorFilled = step > STEPS[Math.max(index - 1, 0)].id;

              return (
                <li key={item.id} className="relative flex min-w-0 flex-1 flex-col items-center text-center">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-[-50%] top-5 h-0.5 w-full -translate-y-1/2 rounded-full transition-colors',
                        connectorFilled ? 'bg-indigo-500 dark:bg-indigo-400' : 'bg-slate-200 dark:bg-white/10',
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (done || active) setStep(item.id);
                    }}
                    disabled={!done && !active}
                    aria-current={active ? 'step' : undefined}
                    className="group relative z-10 flex w-full min-w-0 flex-col items-center gap-2 wizard-option px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed"
                  >
                    <span
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white transition dark:bg-neutral-950',
                        active
                          ? 'border-indigo-600 text-indigo-600 shadow-[0_0_0_4px_rgba(79,70,229,0.12)] dark:border-indigo-400 dark:text-indigo-300'
                          : done
                            ? 'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-500'
                            : 'border-slate-200 text-slate-400 dark:border-white/10 dark:text-neutral-500',
                        (done || active) && 'group-hover:scale-105',
                      )}
                    >
                      {done ? <Check aria-hidden="true" size={18} strokeWidth={2.6} /> : <Icon aria-hidden="true" size={17} />}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          'block text-sm font-semibold leading-5',
                          active ? 'text-slate-950 dark:text-white' : done ? 'text-slate-800 dark:text-neutral-200' : 'text-slate-500 dark:text-neutral-500',
                        )}
                      >
                        {item.label}
                      </span>
                      <span className={cn('pw-step-hint mx-auto mt-0.5 max-w-[10rem] text-xs leading-4', muted)}>{item.hint}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <div className="project-wizard-body items-start gap-3 sm:gap-6">
        {/* Mobile / tablet: collapsible summary */}
        <details className={cn(card, 'pw-summary-mobile group')}>
          <summary className="pw-summary-toggle wizard-card flex cursor-pointer list-none items-center gap-3 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:p-4">
            <ProgressRing percent={completionPercent} size={40} stroke={4} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">Project summary</p>
              <p className={cn('text-xs', muted)}>
                {readyCount} of {checklist.length} sections ready
              </p>
            </div>
            <ChevronDown aria-hidden="true" size={18} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-slate-100 p-3 dark:border-white/[0.06] sm:p-4">
            <SummaryContent {...summaryProps} />
          </div>
        </details>

        {/* Step content */}
        <div className={cn(card, 'project-wizard-form')}>
          {/* ───────── STEP 1: Basics ───────── */}
          {step === 1 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={FileText}
                  tone="sky"
                  title="Project basics"
                  description="Define the title, scope and key details of your project."
                />

                <div className="project-basics-grid grid gap-3 sm:gap-4">
                  <Field className="project-basics-title" label="Project title" required error={errors.title}>
                    <input
                      value={form.title}
                      onChange={(event) => updateField('title', event.target.value)}
                      className={inputClass}
                      placeholder="e.g. Smart Campus Navigation System"
                    />
                  </Field>

                  <Field
                    label="Short description"
                    required
                    error={errors.short_description}
                    hint="30 to 500 characters"
                    counter={`${form.short_description.length}/500`}
                  >
                    <textarea
                      rows={4}
                      value={form.short_description}
                      onChange={(event) => updateField('short_description', event.target.value)}
                      className={cn(inputClass, 'resize-y')}
                      placeholder="Summarise the project in a few lines"
                    />
                  </Field>

                  <Field
                    label="Problem statement"
                    required
                    error={errors.problem_statement}
                    hint="Minimum 50 characters"
                    counter={`${form.problem_statement.length} characters`}
                  >
                    <textarea
                      rows={4}
                      value={form.problem_statement}
                      onChange={(event) => updateField('problem_statement', event.target.value)}
                      className={cn(inputClass, 'resize-y')}
                      placeholder="Describe the problem this project addresses"
                    />
                  </Field>
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Target}
                  tone="emerald"
                  title="Objectives"
                  description="List the concrete goals this project aims to achieve."
                />

                <Field required error={errors.objectives}>
                  <ol className="space-y-2">
                    {form.objectives.map((objective, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={cn(iconBox, 'h-11 w-8 shrink-0 text-xs font-semibold tabular-nums sm:w-11 sm:text-sm', TONES.emerald)}
                        >
                          {index + 1}
                        </span>
                        <input
                          value={objective}
                          onChange={(event) => {
                            const next = [...form.objectives];
                            next[index] = event.target.value;
                            updateField('objectives', next);
                          }}
                          className={inputClass}
                          placeholder={`Objective ${index + 1}`}
                          aria-label={`Objective ${index + 1}`}
                        />
                        {form.objectives.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateField('objectives', form.objectives.filter((_, i) => i !== index))
                            }
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20 dark:border-white/15 dark:text-neutral-400 dark:hover:bg-rose-500/10"
                            aria-label={`Remove objective ${index + 1}`}
                          >
                            <X size={15} />
                          </button>
                        )}
                      </li>
                    ))}
                  </ol>

                  <button
                    type="button"
                    onClick={() => updateField('objectives', [...form.objectives, ''])}
                    className={cn(ghostButton, 'mt-3 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-500/10')}
                  >
                    <Plus size={14} /> Add objective
                  </button>
                </Field>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Layers}
                  tone="violet"
                  title="Classification"
                  description="Help reviewers understand your project type and ownership."
                />

                <div className="project-fields-two grid gap-3 sm:gap-4">
                  <Field label="Project type">
                    <select
                      className={inputClass}
                      value={form.project_type}
                      onChange={(event) => updateField('project_type', event.target.value)}
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Lifecycle stage">
                    <select
                      className={inputClass}
                      value={form.stage}
                      onChange={(event) => updateField('stage', event.target.value)}
                    >
                      {STAGES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <fieldset className="mt-4 min-w-0 sm:mt-5">
                  <legend className={labelClass}>Ownership</legend>
                  <div className="project-fields-two grid gap-2.5 sm:gap-3">
                    {[
                      { value: 'solo', label: 'Solo', description: 'Work on your own', icon: User, tone: 'violet' },
                      { value: 'team', label: 'Team', description: `You and up to ${MAX_TEAM_MEMBERS} teammates`, icon: Users, tone: 'emerald' },
                    ].map(({ value, label, description, icon: Icon, tone }) => {
                      const selected = form.ownership_mode === value;

                      return (
                        <label key={value} className="relative min-w-0 cursor-pointer">
                          <input
                            type="radio"
                            name={ownershipGroupId}
                            value={value}
                            checked={selected}
                            className="peer sr-only"
                            onChange={() =>
                              setForm((previous) => ({
                                ...previous,
                                ownership_mode: value,
                                visibility:
                                  value === 'solo'
                                    ? 'private'
                                    : previous.visibility === 'private'
                                      ? 'team'
                                      : previous.visibility,
                              }))
                            }
                          />
                          <span
                            className={cn(
                              'wizard-option flex h-full items-center gap-3 border p-3 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-indigo-500/25 sm:p-4',
                              selected
                                ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-inset ring-indigo-500/20 dark:border-indigo-400/60 dark:bg-indigo-500/10'
                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/25',
                            )}
                          >
                            <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES[tone])}>
                              <Icon aria-hidden="true" size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-slate-950 dark:text-white">{label}</span>
                              <span className={cn('mt-0.5 block text-xs leading-5', muted)}>{description}</span>
                            </span>
                            {selected ? (
                              <CheckCircle2 aria-hidden="true" size={20} className="shrink-0 text-indigo-600 dark:text-indigo-300" />
                            ) : (
                              <Circle aria-hidden="true" size={20} className="shrink-0 text-slate-300 dark:text-neutral-600" />
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-4 sm:mt-5">
                  <span className={labelClass}>
                    Visibility<span aria-hidden="true" className="ml-1 text-rose-600 dark:text-rose-400">*</span>
                  </span>
                  <p className={cn('mb-2.5 text-xs sm:mb-3', muted)}>
                    Visibility does not automatically assign a faculty supervisor.
                  </p>

                  <div className="project-fields-three grid gap-2.5 sm:gap-3">
                    {VISIBILITY_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const selected = form.visibility === option.value;
                      const disabled = form.ownership_mode === 'solo' && option.value !== 'private';

                      return (
                        <button
                          key={option.value}
                          type="button"
                          disabled={disabled}
                          onClick={() => updateField('visibility', option.value)}
                          aria-pressed={selected}
                          className={cn(
                            'wizard-option h-full min-w-0 border p-3 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50 sm:p-4',
                            selected
                              ? 'border-indigo-500 bg-indigo-50/70 text-indigo-950 ring-1 ring-inset ring-indigo-500/20 dark:border-indigo-400/60 dark:bg-indigo-500/10 dark:text-indigo-100'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-transparent dark:text-neutral-300 dark:hover:bg-white/[0.05]',
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                iconBox,
                                'h-8 w-8 rounded-lg',
                                selected ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200' : TONES[option.tone],
                              )}
                            >
                              <Icon aria-hidden="true" size={15} />
                            </span>
                            <span className="text-sm font-semibold">{option.label}</span>
                            {selected && (
                              <CheckCircle2 aria-hidden="true" size={17} className="ml-auto shrink-0 text-indigo-600 dark:text-indigo-300" />
                            )}
                          </div>
                          <p className={cn('mt-1.5 text-xs leading-5 sm:mt-2', selected ? 'text-indigo-900 dark:text-indigo-200' : muted)}>
                            {option.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={CalendarDays}
                  tone="amber"
                  title="Timeline"
                  description="Set an expected duration and target dates."
                />

                <div className="mb-3 sm:mb-4">
                  <span className={labelClass}>Expected duration</span>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_PRESETS.map((duration) => {
                      const active = form.duration_preset === duration.value;
                      return (
                        <button
                          key={duration.value}
                          type="button"
                          onClick={() => handleDurationPreset(duration.value)}
                          aria-pressed={active}
                          className={cn(
                            'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25 sm:px-3.5',
                            active
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-400/60 dark:bg-indigo-500/15 dark:text-indigo-200'
                              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-300 dark:hover:bg-white/[0.05]',
                          )}
                        >
                          {active ? <Check aria-hidden="true" size={14} /> : <Clock3 aria-hidden="true" size={13} className="opacity-60" />}
                          {duration.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="project-fields-two grid gap-3 sm:gap-4">
                  <Field label="Start date" icon={CalendarDays}>
                    <input
                      type="date"
                      value={form.start_date || ''}
                      onChange={(event) => updateField('start_date', event.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Expected completion" icon={Flag} error={errors.target_end_date}>
                    <input
                      type="date"
                      value={form.target_end_date || ''}
                      onChange={(event) => updateField('target_end_date', event.target.value)}
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* ───────── STEP 2: Technologies ───────── */}
          {step === 2 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Code2}
                  tone="violet"
                  title="Technologies"
                  description="Select the tools, frameworks and platforms you plan to use."
                />

                <div className="relative">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    className={cn(inputClass, 'pl-10 pr-10')} style={{ paddingInlineStart: 44, paddingInlineEnd: 44 }}
                    placeholder="Search, e.g. React, PostgreSQL"
                    aria-label="Search technologies"
                    value={techSearch}
                    onChange={(event) => setTechSearch(event.target.value)}
                  />
                  {techSearch && (
                    <button
                      type="button"
                      onClick={() => setTechSearch('')}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10"
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES.emerald)}>
                    <CheckCircle2 aria-hidden="true" size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">Selected technologies</p>
                    <p className={cn('text-xs', muted)}>{selectedTechs.length} selected</p>
                  </div>
                </div>

                {selectedTechs.length === 0 ? (
                  <div className={cn(mutedPanel, 'flex items-center gap-3 border-dashed p-3 text-xs sm:p-4 sm:text-sm', muted)}>
                    <Inbox aria-hidden="true" size={18} className="shrink-0" />
                    Nothing selected yet. Pick from the catalog below.
                  </div>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {selectedTechs.map((technology) => {
                      const Icon = techIcon(technology.category);
                      return (
                        <li
                          key={technology.id}
                          className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 py-1 pl-2.5 pr-1.5 text-xs font-medium text-indigo-900 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-100"
                        >
                          <Icon aria-hidden="true" size={12} className={ICON.violet} />
                          <span className="min-w-0 truncate">{technology.name}</span>
                          <button
                            type="button"
                            onClick={() => removeTech(technology.id)}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-indigo-500 hover:bg-indigo-200/70 hover:text-indigo-900 dark:hover:bg-white/10 dark:hover:text-white"
                            aria-label={`Remove ${technology.name}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className={cn(innerCard, 'overflow-hidden')}>
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03] sm:px-5 sm:py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">Technology catalog</p>
                    <p className={cn('hidden text-xs sm:block', muted)}>Click a technology to add it to your project</p>
                  </div>
                  <span className={cn('shrink-0 text-xs tabular-nums', muted)}>{filteredCatalog.length} available</span>
                </div>

                <div className="max-h-80 overflow-y-auto overscroll-contain sm:max-h-96">
                  {loadingTechnologies ? (
                    <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin" /> Loading technologies…
                    </div>
                  ) : filteredCatalog.length === 0 ? (
                    <div className={cn('flex flex-col items-center gap-2 p-8 text-center text-sm', muted)}>
                      <Search aria-hidden="true" size={20} />
                      {techSearch ? `No technologies match “${techSearch}”.` : 'No more technologies to add.'}
                    </div>
                  ) : (
                    filteredCatalog.slice(0, 40).map((technology) => {
                      const Icon = techIcon(technology.category);
                      return (
                        <button
                          key={technology.id}
                          type="button"
                          onClick={() => addTech(technology)}
                          className="group flex min-h-14 w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2.5 text-left text-sm transition-colors last:border-b-0 hover:bg-indigo-50/50 focus-visible:bg-indigo-50/60 focus-visible:outline-none dark:border-white/[0.06] dark:hover:bg-white/[0.04] sm:px-5 sm:py-3"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className={cn(iconBox, 'h-9 w-9', TONES.violet)}>
                              <Icon aria-hidden="true" size={15} />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-slate-900 dark:text-neutral-100">{technology.name}</span>
                              {technology.category && (
                                <span className={cn('block truncate text-xs', muted)}>{technology.category}</span>
                              )}
                            </span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors group-hover:border-indigo-300 group-hover:bg-indigo-600 group-hover:text-white dark:border-white/15 dark:text-neutral-300">
                            <Plus aria-hidden="true" size={12} /> Add
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ───────── STEP 3: Team ───────── */}
          {step === 3 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Users}
                  tone="emerald"
                  title="Team members"
                  description="Add up to 4 teammates. Registered students get an invitation notification."
                />

                {form.ownership_mode === 'solo' ? (
                  <InfoNote icon={Check} tone="emerald" title="Solo project">
                    Only the creator will have access, and teammates cannot be invited. Change the ownership to Team in
                    step 1 to add members.
                  </InfoNote>
                ) : (
                  <InfoNote title="How invitations work">
                    When you send invitations, every registration number that matches a registered student receives a
                    notification. Numbers that are not found are skipped, and you can still submit the project.
                  </InfoNote>
                )}
              </div>

              {form.ownership_mode === 'team' && (
                <>
                  <div className="space-y-3 sm:space-y-4">
                    {members.map((member, index) => {
                      const initials = (member.registration_number || '').trim().slice(0, 2).toUpperCase();
                      const hasData =
                        member.registration_number || member.roll_number || member.branch || member.role;

                      return (
                        <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
                            <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-slate-950 dark:text-white">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold sm:h-10 sm:w-10',
                                  initials ? 'bg-emerald-600 text-white dark:bg-emerald-500' : TONES.neutral,
                                )}
                              >
                                {initials || <UserPlus size={16} />}
                              </span>
                              <span className="min-w-0 truncate">
                                Member {index + 1}
                                {member.role && <span className={cn('ml-2 text-xs font-normal', muted)}>{member.role}</span>}
                              </span>
                            </h3>

                            <div className="flex items-center gap-2">
                              {member.status === 'sent' && <StatusBadge status="sent" />}
                              {member.status === 'skipped' && (
                                <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', TONES.neutral)}>
                                  <AlertTriangle aria-hidden="true" size={12} /> Not found
                                </span>
                              )}

                              {hasData && (
                                <button
                                  type="button"
                                  onClick={() => clearMember(index)}
                                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:text-neutral-400 dark:hover:bg-rose-500/10"
                                  aria-label={`Clear member ${index + 1}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="project-fields-two grid gap-3 sm:gap-4">
                            <Field label="Registration number">
                              <input
                                value={member.registration_number}
                                onChange={(event) => updateMember(index, 'registration_number', event.target.value)}
                                className={inputClass}
                                placeholder="Exact registration number"
                                disabled={inviting}
                              />
                            </Field>

                            <Field label="Roll number">
                              <input
                                value={member.roll_number}
                                onChange={(event) => updateMember(index, 'roll_number', event.target.value)}
                                className={inputClass}
                                placeholder="e.g. 21"
                                disabled={inviting}
                              />
                            </Field>

                            <Field label="Branch">
                              <select
                                aria-label={`Branch for member ${index + 1}`}
                                value={member.branch}
                                onChange={(event) => updateMember(index, 'branch', event.target.value)}
                                className={cn(inputClass, 'rounded-full')}
                                disabled={inviting}
                              >
                                <option value="">{departmentsLoading && !departments.length ? 'Loading branches…' : 'Select branch'}</option>
                                {member.branch && !departments.some(({ code }) => code === member.branch) && (
                                  <option value={member.branch}>{member.branch} (saved)</option>
                                )}
                                {departments.map(({ code, name }) => (
                                  <option key={code} value={code}>{name} ({code})</option>
                                ))}
                              </select>
                            </Field>

                            <Field label="Role in project">
                              <select
                                value={member.role}
                                onChange={(event) => updateMember(index, 'role', event.target.value)}
                                className={inputClass}
                                disabled={inviting}
                              >
                                <option value="">Select a role</option>
                                {MEMBER_ROLES.map((role) => (
                                  <option key={role} value={role}>
                                    {role}
                                  </option>
                                ))}
                              </select>
                            </Field>
                          </div>
                        </div>
                      );
                    })}

                    {!departmentsLoading && !departments.length && members.length > 0 && (
                      <p role="status" className={cn('text-sm', muted)}>
                        {departmentsFailed ? 'Could not load branches.' : 'No active branches are available.'}{' '}
                        <button type="button" onClick={() => reloadDepartments()} className="rounded-full px-2 py-1 font-semibold text-indigo-700 underline dark:text-indigo-300">
                          Retry
                        </button>
                      </p>
                    )}
                  </div>

                  <div className={cn(mutedPanel, 'flex flex-wrap items-center justify-between gap-3 p-3 sm:p-5')}>
                    <p className={cn('min-w-0 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
                      {filledMembers.length
                        ? `${filledMembers.length} member${filledMembers.length === 1 ? '' : 's'} added. Invitations also go out when you submit.`
                        : 'Fill in at least one registration number to send invitations.'}
                    </p>

                    <button
                      type="button"
                      onClick={handleSendInvites}
                      disabled={inviting || !filledMembers.length}
                      className={cn(primaryButton, 'w-full max-w-full sm:w-auto')}
                    >
                      {inviting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                      {inviting ? 'Sending…' : 'Send invitations'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <MiniStat label="Pending" value={pendingInvites.length} tone="amber" icon={Clock3} />
                    <MiniStat label="Accepted" value={acceptedInvites.length} tone="emerald" icon={CheckCircle2} />
                    <MiniStat label="Total" value={invitations.length} tone="sky" icon={Send} />
                  </div>

                  <div className={cn(innerCard, 'p-3 sm:p-5')}>
                    <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES.violet)}>
                          <Users aria-hidden="true" size={16} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Invitation history</h3>
                          <p className={cn('hidden text-xs sm:block', muted)}>Track who has been invited</p>
                        </div>
                      </div>
                      <button type="button" onClick={loadInvitations} disabled={loadingInvitations} className={ghostButton} aria-label="Refresh invitations">
                        <RefreshCw aria-hidden="true" size={13} className={loadingInvitations ? 'animate-spin' : ''} />
                        <span className="hidden sm:inline">{loadingInvitations ? 'Refreshing…' : 'Refresh'}</span>
                      </button>
                    </div>

                    {loadingInvitations && invitations.length === 0 ? (
                      <div className="flex items-center justify-center gap-2 wizard-option border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-white/10 dark:bg-transparent">
                        <Loader2 size={15} className="animate-spin" /> Loading invitations…
                      </div>
                    ) : invitations.length === 0 ? (
                      <div
                        className={cn(
                          'flex flex-col items-center gap-2 wizard-option border border-dashed border-slate-300 bg-slate-50/50 p-5 text-center text-sm dark:border-white/10 dark:bg-transparent',
                          muted,
                        )}
                      >
                        <Inbox aria-hidden="true" size={20} />
                        No invitations have been sent yet.
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {invitations.map((invitation) => {
                          const name = invitation.invitee?.full_name || 'Registered student';
                          return (
                            <li
                              key={invitation.id}
                              className="flex items-center justify-between gap-3 wizard-option border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-transparent"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white dark:bg-indigo-500 sm:h-10 sm:w-10"
                                >
                                  {name.trim().slice(0, 1).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-slate-950 dark:text-white">{name}</p>
                                  <p className={cn('mt-0.5 truncate text-xs', muted)}>
                                    {invitation.invitee?.registration_number || 'Not available'}
                                    {invitation.created_at && (
                                      <span className="hidden sm:inline">
                                        {` · Sent ${new Date(invitation.created_at).toLocaleDateString()}`}
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>

                              <StatusBadge status={invitation.status} />
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ───────── STEP 4: Planning ───────── */}
          {step === 4 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={ClipboardList}
                  tone="amber"
                  title="Project planning"
                  description="Define high-level modules. You can add detailed tasks later."
                />

                <InfoNote tone="amber">
                  Modules help structure your work. Permanent storage requires a backend save endpoint — for now they
                  are kept in this form.
                </InfoNote>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {modules.map((module, index) => (
                  <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                    <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                      <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-slate-950 dark:text-white">
                        <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES.amber)}>
                          <ClipboardList aria-hidden="true" size={15} />
                        </span>
                        Module {index + 1}
                      </h3>

                      {modules.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setModules((previous) => previous.filter((_, i) => i !== index))}
                          className={cn(ghostButton, dangerGhost)}
                          aria-label={`Remove module ${index + 1}`}
                        >
                          <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Field label="Title">
                        <input
                          value={module.title}
                          onChange={(event) =>
                            setModules((previous) =>
                              previous.map((item, i) => (i === index ? { ...item, title: event.target.value } : item)),
                            )
                          }
                          className={inputClass}
                          placeholder="e.g. Authentication module"
                        />
                      </Field>

                      <Field label="Description">
                        <textarea
                          rows={2}
                          value={module.description}
                          onChange={(event) =>
                            setModules((previous) =>
                              previous.map((item, i) => (i === index ? { ...item, description: event.target.value } : item)),
                            )
                          }
                          className={cn(inputClass, 'resize-y')}
                          placeholder="What will this module do?"
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setModules((previous) => [...previous, { title: '', description: '' }])}
                className={cn(secondaryButton, 'w-full sm:w-auto')}
              >
                <Plus size={15} /> Add module
              </button>
            </div>
          )}

          {/* ───────── STEP 5: Links ───────── */}
          {step === 5 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Link2}
                  tone="pink"
                  title="Project links"
                  description="Add GitHub, demo, documentation or design links."
                />

                <InfoNote tone="pink">
                  Links are currently held in this form's state. Permanent storage requires a backend save endpoint.
                  The link type is picked automatically from the URL, and you can change it.
                </InfoNote>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {links.map((link, index) => {
                  const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                  const TypeIcon = meta.icon;
                  const patch = (key, value) =>
                    setLinks((previous) =>
                      previous.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
                    );

                  return (
                    <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                        <h3 className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white sm:gap-2.5">
                          <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES[meta.tone])}>
                            <TypeIcon aria-hidden="true" size={15} />
                          </span>
                          Link {index + 1}
                          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', TONES[meta.tone])}>{meta.label}</span>
                        </h3>

                        {links.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setLinks((previous) => previous.filter((_, i) => i !== index))}
                            className={cn(ghostButton, dangerGhost)}
                            aria-label={`Remove link ${index + 1}`}
                          >
                            <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="project-fields-three grid gap-3">
                        <Field label="Label">
                          <input
                            value={link.label}
                            onChange={(event) => patch('label', event.target.value)}
                            className={inputClass}
                            placeholder="GitHub repo"
                          />
                        </Field>

                        <Field label="URL">
                          <input
                            type="url"
                            inputMode="url"
                            autoCapitalize="none"
                            value={link.url}
                            onChange={(event) => {
                              const url = event.target.value;
                              const detected = detectLinkType(url);
                              setLinks((previous) =>
                                previous.map((item, i) =>
                                  i === index ? { ...item, url, link_type: detected || item.link_type } : item,
                                ),
                              );
                            }}
                            className={inputClass}
                            placeholder="https://…"
                          />
                        </Field>

                        <Field label="Type">
                          <select
                            className={inputClass}
                            value={link.link_type}
                            onChange={(event) => patch('link_type', event.target.value)}
                          >
                            {Object.entries(LINK_TYPE_META).map(([value, item]) => (
                              <option key={value} value={value}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </Field>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setLinks((previous) => [...previous, { label: '', url: '', link_type: 'github' }])}
                className={cn(secondaryButton, 'w-full sm:w-auto')}
              >
                <Plus size={15} /> Add link
              </button>
            </div>
          )}

          {/* ───────── STEP 6: Review ───────── */}
          {step === 6 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'space-y-3 p-3 sm:p-5')}>
                <SectionHeading
                  icon={Send}
                  tone="indigo"
                  title="Review and submit"
                  description="Check your project details before submitting. Use Edit to jump back to any section."
                />

                {!basicsDone && (
                  <InfoNote icon={AlertTriangle} tone="amber" title="Basics are incomplete">
                    Add a description of at least 30 characters, a problem statement of at least 50 characters and one
                    objective before submitting.
                  </InfoNote>
                )}
              </div>

              <ReviewSection icon={FileText} tone="sky" title="Project details" onEdit={() => setStep(1)}>
                <p className="text-base font-semibold tracking-tight text-slate-950 dark:text-white">{form.title || 'Untitled project'}</p>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">Description</p>
                    {form.short_description ? (
                      <p className={cn('mt-1 whitespace-pre-wrap text-sm leading-6', muted)}>{form.short_description}</p>
                    ) : (
                      <EmptyLine>No description added.</EmptyLine>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">Problem statement</p>
                    {form.problem_statement ? (
                      <p className={cn('mt-1 whitespace-pre-wrap text-sm leading-6', muted)}>{form.problem_statement}</p>
                    ) : (
                      <EmptyLine>No problem statement added.</EmptyLine>
                    )}
                  </div>
                </div>
              </ReviewSection>

              <ReviewSection icon={Target} tone="emerald" title="Objectives" onEdit={() => setStep(1)}>
                {cleanObjectives.length ? (
                  <ol className="space-y-2">
                    {cleanObjectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm leading-6">
                        <span className={cn(iconBox, 'mt-0.5 h-6 w-6 rounded-md text-xs font-semibold tabular-nums', TONES.emerald)}>
                          {index + 1}
                        </span>
                        <span className="min-w-0 text-slate-800 dark:text-neutral-200">{objective}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyLine>No objectives added.</EmptyLine>
                )}
              </ReviewSection>

              <div className="project-fields-two grid gap-2.5 sm:gap-3">
                {[
                  { label: 'Type', value: typeLabel, icon: Flag, tone: 'violet' },
                  { label: 'Stage', value: stageLabel, icon: Layers, tone: 'sky' },
                  { label: 'Ownership', value: form.ownership_mode === 'solo' ? 'Solo project' : 'Team project', icon: form.ownership_mode === 'solo' ? User : Users, tone: 'emerald' },
                  { label: 'Visibility', value: visibilityMeta.label, icon: Eye, tone: visibilityMeta.tone },
                  { label: 'Duration', value: durationLabel, icon: Clock3, tone: 'amber' },
                  { label: 'Dates', value: `${formatDate(form.start_date)} → ${formatDate(form.target_end_date)}`, icon: CalendarDays, tone: 'amber' },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div key={row.label} className={cn(innerCard, 'flex items-center gap-3 p-3 sm:p-4')}>
                      <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES[row.tone])}>
                        <Icon aria-hidden="true" size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className={cn('text-xs', muted)}>{row.label}</p>
                        <p className="mt-0.5 text-sm font-medium capitalize text-slate-950 dark:text-white">{row.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <ReviewSection icon={Code2} tone="violet" title={`Technology stack (${selectedTechs.length})`} onEdit={() => setStep(2)}>
                {selectedTechs.length ? (
                  <ul className="flex flex-wrap gap-2">
                    {selectedTechs.map((technology) => {
                      const Icon = techIcon(technology.category);
                      return (
                        <li
                          key={technology.id}
                          className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', TONES.violet)}
                        >
                          <Icon aria-hidden="true" size={12} />
                          {technology.name}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyLine>No technologies selected.</EmptyLine>
                )}
              </ReviewSection>

              {form.ownership_mode === 'team' && (
                <ReviewSection icon={Users} tone="emerald" title={`Team (${filledMembers.length} of ${MAX_TEAM_MEMBERS})`} onEdit={() => setStep(3)}>
                  {filledMembers.length ? (
                    <ul className="wizard-panel divide-y divide-slate-100 border border-slate-200 dark:divide-white/[0.06] dark:border-white/10">
                      {filledMembers.map((member, index) => (
                        <li key={index} className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4 sm:py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white dark:bg-emerald-500"
                            >
                              {member.registration_number.trim().slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-950 dark:text-white">{member.registration_number}</p>
                              <p className={cn('truncate text-xs', muted)}>
                                {[member.branch, member.roll_number && `Roll ${member.roll_number}`, member.role]
                                  .filter(Boolean)
                                  .join(' · ') || 'No extra details'}
                              </p>
                            </div>
                          </div>
                          {member.status === 'sent' && <StatusBadge status="sent" />}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <EmptyLine>No teammates added.</EmptyLine>
                  )}
                  <p className={cn('mt-3 text-xs', muted)}>
                    {acceptedInvites.length} accepted · {pendingInvites.length} pending
                  </p>
                </ReviewSection>
              )}

              <ReviewSection icon={ClipboardList} tone="amber" title={`Planning modules (${filledModules.length})`} onEdit={() => setStep(4)}>
                {filledModules.length ? (
                  <ul className="space-y-2">
                    {filledModules.map((module, index) => (
                      <li key={index} className={cn(mutedPanel, 'p-3')}>
                        <p className="text-sm font-medium text-slate-950 dark:text-white">{module.title}</p>
                        {module.description && <p className={cn('mt-0.5 text-xs leading-5', muted)}>{module.description}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyLine>No modules added.</EmptyLine>
                )}
              </ReviewSection>

              <ReviewSection icon={Link2} tone="pink" title={`Links (${filledLinks.length})`} onEdit={() => setStep(5)}>
                {filledLinks.length ? (
                  <ul className="space-y-2">
                    {filledLinks.map((link, index) => {
                      const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                      const Icon = meta.icon;
                      return (
                        <li key={index} className={cn(mutedPanel, 'flex items-center gap-3 p-3')}>
                          <span className={cn(iconBox, 'h-8 w-8 rounded-lg', TONES[meta.tone])}>
                            <Icon aria-hidden="true" size={14} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-950 dark:text-white">{link.label || meta.label}</p>
                            <p className={cn('truncate text-xs', muted)}>{link.url}</p>
                          </div>
                          <ExternalLink aria-hidden="true" size={14} className="shrink-0 text-slate-400" />
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyLine>No links added.</EmptyLine>
                )}
              </ReviewSection>

              {form.ownership_mode === 'team' && (
                <InfoNote icon={Info} tone="sky" title="Team invitations">
                  Invitations are sent to registered students when you submit. Registration numbers that are not found
                  are skipped, and your project is submitted either way. Members join the team after they accept.
                </InfoNote>
              )}

              <InfoNote icon={ClipboardCheck} tone="emerald">
                By submitting, you confirm that the project information is accurate. A faculty supervisor must be
                assigned through the supported supervisor workflow.
              </InfoNote>
            </div>
          )}

          {/* Sticky wizard actions */}
          <div className="wizard-footer sticky bottom-0 z-10 border-t border-slate-200 bg-white p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] dark:border-white/10 dark:bg-[#161616] sm:p-4">
            <div className={cn('ml-auto grid w-full gap-1.5 sm:max-w-md sm:gap-2', step > 1 ? 'grid-cols-3' : 'grid-cols-2')}>
              {step > 1 && (
                <button type="button" onClick={goBack} disabled={busy} className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')} aria-label="Back">
                  <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Back</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => saveDraft(true, true)}
                disabled={busy}
                className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}
                aria-label="Save draft and exit"
              >
                {savingDraft ? <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>Save draft</span>
              </button>

              {step < 6 ? (
                <button type="button" onClick={goNext} disabled={busy} className={cn(primaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}>
                  {saving && <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" />}
                  <span>Continue</span>
                  {!saving && <ChevronRight className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />}
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} disabled={busy} className={cn(primaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}>
                  {saving ? <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" /> : <Send className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />}
                  <span>Submit <span className="hidden sm:inline">project</span></span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Large containers: sticky summary sidebar */}
        <aside className={cn(card, 'project-wizard-summary pw-summary-desktop p-4 sm:p-5')} aria-label="Project summary">
          <div className="mb-4 flex items-center gap-3">
            <ProgressRing percent={completionPercent} />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Project summary</h2>
              <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                {readyCount} of {checklist.length} sections ready
              </p>
            </div>
          </div>
          <SummaryContent {...summaryProps} />
        </aside>
      </div>
    </div>
  );
}