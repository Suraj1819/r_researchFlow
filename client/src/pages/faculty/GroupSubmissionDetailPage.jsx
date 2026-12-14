import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock3,
  Download,
  Eye,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  FolderOpen,
  Github,
  Globe,
  GraduationCap,
  Hourglass,
  Home,
  Linkedin,
  Loader2,
  MessageSquare,
  Phone,
  Radio,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

/* -------------------------------------------------------
   Design tokens (same system as the student dashboard)
------------------------------------------------------- */

const BRAND = { name: 'ProjectHub', tagline: 'Faculty workspace' };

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
    padding-block-start: 0.35rem;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }

  .submission-member-card:has([data-member-field]:hover) {
    transform: none;
    translate: none;
    box-shadow: none;
  }

  .group-metrics { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 22rem) {
    .group-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 58rem) {
    .group-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  .submission-cards-grid { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 32rem) {
    .submission-cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 64rem) {
    .submission-cards-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`;

const card =
  'min-w-0 rounded-[22px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:rounded-[26px]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-slate-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20';

const memberCardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none';

const cardTint = {
  sky: 'border-sky-100 bg-sky-50/75 dark:border-sky-500/25 dark:bg-sky-950/35',
  emerald: 'border-emerald-100 bg-emerald-50/75 dark:border-emerald-500/25 dark:bg-emerald-950/35',
  amber: 'border-amber-100 bg-amber-50/75 dark:border-amber-500/25 dark:bg-amber-950/35',
  violet: 'border-indigo-100 bg-indigo-50/75 dark:border-indigo-500/25 dark:bg-indigo-950/35',
  orange: 'border-orange-100 bg-orange-50/75 dark:border-orange-500/25 dark:bg-orange-950/35',
  red: 'border-rose-100 bg-rose-50/75 dark:border-rose-500/25 dark:bg-rose-950/35',
  rose: 'border-rose-100 bg-rose-50/75 dark:border-rose-500/25 dark:bg-rose-950/35',
  neutral: 'border-slate-100 bg-slate-50 dark:border-white/10 dark:bg-slate-900',
};
cardTint.slate = cardTint.neutral;

const muted = 'text-slate-600 dark:text-neutral-400';
const heading = 'font-semibold tracking-tight text-neutral-900 dark:text-white';
const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-[12px] sm:rounded-[14px]';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  slate: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};
const MEMBER_TONES = ['sky', 'violet', 'emerald', 'amber', 'orange', 'rose'];

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  violet: 'text-indigo-600 dark:text-indigo-300',
  amber: 'text-amber-600 dark:text-amber-300',
};

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-[14px] border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400 dark:hover:border-white/25 dark:focus:border-indigo-400 dark:focus:bg-slate-950 sm:min-h-12 sm:rounded-[16px] sm:px-4 sm:py-2.5 sm:text-sm';

/* All buttons are fully rounded (pill) */
const primaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 text-xs font-semibold text-white shadow-sm transition active:scale-[0.97] hover:bg-indigo-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:min-h-11 sm:px-5 sm:text-sm';

const secondaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 shadow-sm transition active:scale-[0.97] hover:border-slate-400 hover:bg-slate-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.06] sm:min-h-11 sm:px-5 sm:text-sm';

const chip =
  'inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-neutral-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 sm:px-3 sm:py-1.5 sm:text-xs';

const statusStyles = {
  submitted: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  resubmitted: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300',
  under_review: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300',
  under_revision: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300',
  changes_requested: 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-300',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  accepted: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  pending: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300',
  rejected: 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300',
  draft: 'border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-white/10 dark:bg-white/[0.08] dark:text-neutral-300',
};

/* Tint used by a submission card, based on its status */
function statusTone(status) {
  const s = normalizeStatus(status);
  if (['approved', 'accepted'].includes(s)) return 'emerald';
  if (s === 'rejected') return 'red';
  if (s === 'changes_requested') return 'orange';
  if (['under_review', 'under_revision'].includes(s)) return 'violet';
  if (['pending', 'draft'].includes(s)) return 'amber';
  return 'sky';
}

/* ────────────────────────── STATUS HELPERS ────────────────────────── */

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function formatStatus(value) {
  const n = normalizeStatus(value) || 'submitted';
  return n
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/* Resubmission state → one of: none | pending | approved | rejected */
function getResubState(submission) {
  const s = normalizeStatus(submission?.resubmission_status);
  if (['pending', 'requested', 'resubmission_requested'].includes(s)) return 'pending';
  if (['approved', 'accepted'].includes(s)) return 'approved';
  if (s === 'rejected') return 'rejected';
  return 'none';
}

function StatusBadge({ status }) {
  const normalized = normalizeStatus(status) || 'submitted';
  const Icon =
    normalized === 'approved' || normalized === 'accepted'
      ? CheckCircle2
      : normalized === 'rejected'
        ? XCircle
        : normalized === 'pending'
          ? Clock3
          : normalized === 'submitted'
            ? CircleCheck
            : normalized === 'changes_requested'
              ? AlertCircle
              : ShieldCheck;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs',
        statusStyles[normalized] || statusStyles.draft,
      )}
    >
      <Icon size={11} aria-hidden="true" className="sm:h-[13px] sm:w-[13px]" />
      {formatStatus(normalized)}
    </span>
  );
}

function ResubPill({ state, size = 'md' }) {
  const base =
    size === 'sm'
      ? 'min-h-8 gap-1.5 rounded-full px-3 py-1 text-[11px] sm:text-xs'
      : 'min-h-11 gap-2 rounded-full px-5 py-2.5 text-sm';
  const iconSize = size === 'sm' ? 13 : 16;

  if (state === 'pending') {
    return (
      <span
        className={cn('inline-flex select-none items-center justify-center border border-amber-300 bg-amber-100 font-semibold text-amber-800 shadow-sm dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300', base)}
        title="Student has requested permission to resubmit"
      >
        <Hourglass size={iconSize} className="animate-pulse motion-reduce:animate-none" />
        Student request pending
      </span>
    );
  }
  if (state === 'approved') {
    return (
      <span
        className={cn('inline-flex select-none items-center justify-center border border-emerald-300 bg-emerald-50 font-semibold text-emerald-700 shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300', base)}
        title="You approved the request — student can now resubmit"
      >
        <Hourglass size={iconSize} className="animate-pulse motion-reduce:animate-none" />
        Waiting for resubmission
      </span>
    );
  }
  if (state === 'rejected') {
    return (
      <span
        className={cn('inline-flex select-none items-center justify-center border border-red-300 bg-red-50 font-semibold text-red-700 shadow-sm dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300', base)}
        title="You rejected the resubmission request"
      >
        <AlertCircle size={iconSize} />
        Request rejected
      </span>
    );
  }
  return null;
}

/* ────────────────────────── REUSABLE COMPONENTS ────────────────────────── */

/* Dashboard-style section: tinted header strip + body */
function SectionCard({ title, description, number, action, children, className = '', icon: Icon, tone = 'violet', compact = false }) {
  const [expanded, setExpanded] = useState(false);
  const bodyId = useId();

  return (
    <section className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}>
      <div className={cn('flex flex-wrap items-start justify-between gap-2 border-b px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5', cardTint[tone] || cardTint.neutral)}>
        <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
          {Icon ? (
            <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES[tone] || TONES.slate)}>
              <Icon aria-hidden="true" size={15} strokeWidth={1.8} className="sm:hidden" />
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} className="hidden sm:block" />
            </span>
          ) : null}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className={cn('text-sm sm:text-base', heading)}>{title}</h2>
              {number ? (
                <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600 ring-1 ring-inset ring-slate-200 dark:bg-white/10 dark:text-neutral-300 dark:ring-white/10 sm:px-2 sm:text-[11px]">
                  {number}
                </span>
              ) : null}
            </div>
            {description ? <p className={cn('mt-0.5 text-[11px] leading-4 sm:text-[13px] sm:leading-5', compact && !expanded && 'hidden sm:block', muted)}>{description}</p> : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
        {compact && (
          <button
            type="button"
            aria-controls={bodyId}
            aria-expanded={expanded}
            aria-label={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
            onClick={() => setExpanded((open) => !open)}
            className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-700 transition hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-indigo-500 sm:hidden dark:text-slate-200 dark:hover:bg-white/10"
          >
            <ChevronDown size={18} className={cn('transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
          </button>
        )}
      </div>
      <div id={bodyId} className={cn('flex-1 p-3 sm:p-5', compact && !expanded && 'hidden sm:block')}>
        {children}
      </div>
    </section>
  );
}

function StatCard({ icon: Icon, label, value, hint, tone = 'neutral' }) {
  return (
    <article className={cn(card, cardTint[tone] || cardTint.neutral, cardHover, 'min-w-0 p-3 sm:p-5')}>
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className={cn('text-[11px] sm:text-sm', muted)}>{label}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:mt-2 sm:text-3xl">{value}</p>
        </div>
        <div className={cn(iconBox, 'h-8 w-8 sm:h-10 sm:w-10', TONES[tone] || TONES.slate)}>
          <Icon size={15} aria-hidden="true" className="sm:hidden" />
          <Icon size={18} aria-hidden="true" className="hidden sm:block" />
        </div>
      </div>
      {hint ? <p className={cn('mt-2 text-[11px] leading-4 sm:mt-3 sm:text-xs sm:leading-5', muted)}>{hint}</p> : null}
    </article>
  );
}

function InfoItem({ icon: Icon, label, value, tone = 'slate', hoverBorder = true }) {
  return (
    <div
      className={cn(
        'group flex min-w-0 cursor-default items-center gap-3 rounded-[18px] border p-3 sm:rounded-[20px] sm:p-3.5',
        'transition-all duration-200 ease-out hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none',
        hoverBorder && 'hover:ring-2 hover:ring-indigo-500/15',
        cardTint[tone] || cardTint.neutral,
      )}
    >
      <div
        className={cn(
          iconBox,
          'h-10 w-10 transition-transform duration-200 motion-safe:group-hover:scale-110 motion-reduce:transition-none',
          TONES[tone] || TONES.slate,
        )}
      >
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className={cn('text-[10px] font-semibold uppercase tracking-wide sm:text-[11px]', muted)}>{label}</p>
        <p className="mt-0.5 break-words text-sm font-semibold leading-5 text-neutral-900 dark:text-white">{value || 'Not specified'}</p>
      </div>
    </div>
  );
}

/* Professional detail card: icon + label header, divider, body */
function DetailBlock({ icon: Icon, label, value, tone = 'slate' }) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-[20px] border border-slate-200 bg-white p-4 shadow-sm',
        cardHover,
        'dark:border-white/10 dark:bg-white/[0.04]',
      )}
    >
      <div className="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-white/10">
        {Icon ? (
          <span className={cn(iconBox, 'h-8 w-8 rounded-full sm:rounded-full', TONES[tone] || TONES.slate)}>
            <Icon size={15} aria-hidden="true" />
          </span>
        ) : null}
        <p className={cn('text-[11px] font-semibold uppercase tracking-wider', muted)}>{label}</p>
      </div>
      {value ? (
        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-neutral-800 dark:text-neutral-200">{value}</p>
      ) : (
        <p className={cn('text-sm italic', muted)}>Not provided</p>
      )}
    </div>
  );
}

function ProgressCard({ icon: Icon, title, description, complete, tone = 'sky' }) {
  const t = complete ? 'emerald' : tone;
  return (
    <div className={cn('flex min-w-0 items-start gap-3 rounded-[20px] border p-3.5', cardTint[t] || cardTint.neutral, cardHover)}>
      <div className={cn(iconBox, 'h-10 w-10', TONES[t] || TONES.slate)}>
        {complete ? <CheckCircle2 size={18} aria-hidden="true" /> : <Icon size={18} aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-neutral-900 dark:text-white">{title}</p>
        <p className={cn('mt-1 text-xs leading-5', muted)}>{description}</p>
      </div>
    </div>
  );
}

function ProgressBar({ value, label, barClass = 'bg-indigo-600 dark:bg-indigo-400' }) {
  const progress = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"
      role="progressbar"
      aria-label={label || 'Progress'}
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none', barClass)}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function ProgressRing({ percent, size = 64, stroke = 6, label = 'Progress' }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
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
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-slate-950 dark:text-white">
        {percent}%
      </span>
    </div>
  );
}

function CompletenessBar({ percent, done, total }) {
  const barClass =
    percent === 100 ? 'bg-emerald-500' : percent >= 60 ? 'bg-sky-500' : percent >= 30 ? 'bg-amber-500' : 'bg-neutral-400';
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className={cn('font-medium', muted)}>Submission completeness</span>
        <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
          {done}/{total} · {percent}%
        </span>
      </div>
      <ProgressBar value={percent} label="Submission completeness" barClass={barClass} />
    </div>
  );
}

function ResourceLink({ href, label, icon: Icon = Globe, tone = 'sky' }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn('group inline-flex max-w-full items-center gap-2.5 rounded-full border py-2 pl-2.5 pr-4 text-sm font-medium text-neutral-800 dark:text-neutral-100', cardTint[tone] || cardTint.neutral, cardHover)}
    >
      <span className={cn(iconBox, 'h-8 w-8 rounded-full sm:rounded-full', TONES[tone] || TONES.slate)}>
        <Icon size={15} aria-hidden="true" />
      </span>
      <span className="truncate">{label}</span>
      <ArrowUpRight size={13} aria-hidden="true" className="shrink-0 text-neutral-400 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
    </a>
  );
}

function EmptyState({ title, description, icon: Icon = FileText, tone = 'violet' }) {
  return (
    <div className={cn(card, 'flex flex-col items-center justify-center px-5 py-14 text-center')}>
      <div className={cn(iconBox, 'h-12 w-12 rounded-[24px]', TONES[tone] || TONES.slate)}>
        <Icon size={21} aria-hidden="true" />
      </div>
      <h3 className={cn('mt-3 text-sm', heading)}>{title}</h3>
      <p className={cn('mt-1 max-w-md text-sm leading-6', muted)}>{description}</p>
    </div>
  );
}

/* Compact, sticky header — much smaller on mobile */
function PageHeader({ crumbs }) {
  return (
    <header
      className={cn(
        card,
        'sticky top-1 z-20 flex items-center gap-2 bg-white/90 px-2 py-1 backdrop-blur supports-[backdrop-filter]:bg-white/75 dark:bg-slate-950/80 sm:top-2 sm:gap-3 sm:px-4 sm:py-2.5',
      )}
    >
      <BrandMark size={24} className="sm:h-9 sm:w-9" />
      <div className="hidden min-w-0 md:block">
        <p className="text-sm font-semibold leading-4 tracking-tight text-slate-950 dark:text-white">{BRAND.name}</p>
        <p className={cn('mt-0.5 text-xs leading-4', muted)}>{BRAND.tagline}</p>
      </div>
      <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-slate-200 dark:bg-white/10 md:block" />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex flex-nowrap items-center gap-x-1 overflow-hidden text-[11px] font-medium text-slate-600 dark:text-neutral-300 sm:text-sm">
          <li className="hidden shrink-0 items-center gap-1.5 px-1.5 sm:inline-flex">
            <Home aria-hidden="true" size={14} className="text-slate-400" />
            <span>Workspace</span>
          </li>
          {crumbs.map((crumb, i) => (
            <li key={crumb.label} className="inline-flex min-w-0 items-center gap-1">
              <ChevronRight aria-hidden="true" size={12} className="shrink-0 text-slate-400" />
              {crumb.onClick ? (
                <button
                  type="button"
                  onClick={crumb.onClick}
                  className="min-h-7 max-w-[7rem] truncate rounded-full px-2 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700 dark:text-neutral-300 dark:hover:bg-white/[0.06] sm:min-h-8 sm:max-w-[12rem]"
                >
                  {crumb.label}
                </button>
              ) : (
                <span
                  aria-current={i === crumbs.length - 1 ? 'page' : undefined}
                  className="inline-flex min-h-7 min-w-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20 sm:min-h-8 sm:gap-1.5"
                >
                  {crumb.icon ? <crumb.icon aria-hidden="true" size={12} className="shrink-0 sm:h-3.5 sm:w-3.5" /> : null}
                  <span className="truncate">{crumb.label}</span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </header>
  );
}

/* ──────────────────────── AUTO REFRESH ──────────────────────── */

const AUTO_REFRESH_INTERVAL = 10; // seconds

function useAutoRefresh(enabled, onTick) {
  const [remaining, setRemaining] = useState(AUTO_REFRESH_INTERVAL);

  useEffect(() => {
    if (!enabled) {
      setRemaining(AUTO_REFRESH_INTERVAL);
      return undefined;
    }
    setRemaining(AUTO_REFRESH_INTERVAL);
    const startedAt = Date.now();
    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const left = Math.max(0, AUTO_REFRESH_INTERVAL - elapsed);
      setRemaining(left);
      if (left === 0) onTick?.();
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [enabled, onTick]);

  return { remaining };
}

function AutoRefreshToggle({ enabled, onToggle, remaining }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={enabled ? `Auto-refresh every ${AUTO_REFRESH_INTERVAL}s — click to turn off` : `Turn on auto-refresh every ${AUTO_REFRESH_INTERVAL}s`}
      className={cn(
        'inline-flex min-h-10 select-none items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold shadow-sm transition active:scale-[0.97] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-11 sm:px-5 sm:text-sm',
        enabled
          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20'
          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.06]',
      )}
      aria-pressed={enabled}
    >
      {enabled ? (
        <span className="relative flex h-2.5 w-2.5 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
      ) : (
        <Radio size={15} aria-hidden="true" />
      )}
      <span>Auto</span>
      {enabled ? (
        <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
          {remaining}s
        </span>
      ) : null}
    </button>
  );
}

function LastRefreshedBadge({ lastRefreshedAt }) {
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (!lastRefreshedAt) return null;
  const diff = Math.max(0, Math.floor((Date.now() - lastRefreshedAt) / 1000));
  const label = diff < 5 ? 'just now' : diff < 60 ? `${diff}s ago` : `${Math.floor(diff / 60)}m ${diff % 60}s ago`;

  return (
    <span className={chip}>
      <Radio size={12} aria-hidden="true" className={ICON.sky} />
      Updated <span className="tabular-nums">{label}</span>
    </span>
  );
}

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 sm:text-xs">
      <span className="relative flex h-2 w-2 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      Live
    </span>
  );
}

/* ────────────────────────── DATA EXTRACTION ────────────────────────── */

const SUMMARY_LABELS = [
  'Problem statement',
  'Objectives',
  'Methodology',
  'Expected outcome',
  'Domain',
  'Project type',
  'Technology stack',
  'Faculty supervisor',
  'Department',
  'Project start date',
  'Team member',
];
const LABEL_ALT = SUMMARY_LABELS.join('|');

const SECTION_MAP = [
  ['problem_statement', 'Problem statement'],
  ['objectives', 'Objectives'],
  ['methodology', 'Methodology'],
  ['expected_outcome', 'Expected outcome'],
  ['project_domain', 'Domain'],
  ['project_type', 'Project type'],
  ['technologies', 'Technology stack'],
  ['faculty_name', 'Faculty supervisor'],
  ['department', 'Department'],
  ['start_date', 'Project start date'],
];

/* The student form saves everything as ONE text blob in project_summary.
   This splits it back into clean separate fields. */
function parseSummarySections(raw) {
  const result = { project_summary: '' };
  if (!raw || typeof raw !== 'string') return result;

  for (const [key, label] of SECTION_MAP) {
    const re = new RegExp(
      `(?:^|\\n\\n)${label}:[ \\t]*([\\s\\S]*?)(?=\\n\\n(?:${LABEL_ALT})\\b|$)`,
      'i',
    );
    const m = raw.match(re);
    if (m?.[1]?.trim()) result[key] = m[1].trim();
  }

  const idx = raw.search(new RegExp(`(?:^|\\n\\n)(?:${LABEL_ALT})\\b`, 'i'));
  result.project_summary = idx === -1 ? raw.trim() : raw.slice(0, idx).trim();

  return result;
}

const MEMBER_KEYS = {
  name: 'name',
  'registration no': 'registration_no',
  'registration number': 'registration_no',
  'roll no': 'roll_no',
  'roll number': 'roll_no',
  email: 'email',
  phone: 'phone',
  branch: 'branch',
  semester: 'semester',
  role: 'role',
};

function parseMembersFromSummary(raw) {
  if (!raw || typeof raw !== 'string') return [];
  const out = [];
  const re = /Team member\s*\d+:\s*\n([\s\S]*?)(?=\n\s*\nTeam member\s*\d+:|$)/gi;
  let m;
  while ((m = re.exec(raw))) {
    const obj = {};
    m[1].split('\n').forEach((line) => {
      const i = line.indexOf(':');
      if (i < 0) return;
      const k = line.slice(0, i).trim().toLowerCase();
      const v = line.slice(i + 1).trim();
      if (MEMBER_KEYS[k] && v) obj[MEMBER_KEYS[k]] = v;
    });
    if (Object.keys(obj).length) out.push(obj);
  }
  return out;
}

function getStudent(s) {
  return s.student || s.profiles || {};
}

function getSubmissionId(submission) {
  if (!submission) return null;
  const candidates = [submission.id, submission.submission_id, submission.submissionId, submission._id, submission.uuid];
  for (const v of candidates) {
    if (v !== null && v !== undefined && String(v).trim() !== '') return String(v);
  }
  return null;
}

function getPresentation(submission) {
  const nameCandidates = [
    submission.ppt_name,
    submission.pptName,
    submission.presentation_name,
    submission.presentationName,
    submission.file_name,
    submission.fileName,
    submission.presentation?.name,
    submission.ppt?.name,
    submission.attachment?.name,
  ];
  const urlCandidates = [
    submission.ppt_url,
    submission.pptUrl,
    submission.presentation_url,
    submission.presentationUrl,
    submission.file_url,
    submission.fileUrl,
    submission.download_url,
    submission.downloadUrl,
    submission.attachment_url,
    submission.attachmentUrl,
    submission.presentation?.url,
    submission.ppt?.url,
    submission.attachment?.url,
    submission.files?.ppt,
    submission.files?.presentation,
  ];
  let name = nameCandidates.find((v) => typeof v === 'string' && v.trim()) || '';
  let url = urlCandidates.find((v) => typeof v === 'string' && v.trim()) || '';

  if (url && !/^https?:\/\//i.test(url) && !url.startsWith('/')) {
    name = name || url;
    url = '';
  }
  if (!name && url) {
    try {
      name = decodeURIComponent(url.split('?')[0].split('/').pop() || 'Presentation');
    } catch {
      name = 'Presentation';
    }
  }
  const sizeRaw = [submission.ppt_size, submission.file_size, submission.presentation?.size].find(
    (v) => v !== undefined && v !== null,
  );
  const size = Number(sizeRaw);
  return {
    name,
    url,
    size: Number.isFinite(size) && size > 0 ? size : null,
    uploadedAt: submission.ppt_uploaded_at || submission.uploaded_at || null,
  };
}

function formatFileSize(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(filename) {
  const m = String(filename || '').match(/\.([a-zA-Z0-9]+)$/);
  return m ? m[1].toLowerCase() : '';
}

function safeFormatDate(value) {
  if (!value) return '';
  try {
    return formatDate(value) || String(value);
  } catch {
    return String(value);
  }
}

function getFacultyFeedback(s) {
  const candidates = [
    s.resubmission_feedback,
    s.faculty_feedback,
    s.review_feedback,
    s.review_comment,
    s.faculty_comment,
    s.rejection_reason,
    s.feedback,
    s.review?.feedback,
    s.review?.comment,
  ];
  return candidates.find((v) => typeof v === 'string' && v.trim())?.trim() || '';
}

function extractSubmission(sub) {
  const rawSummary = sub.project_summary || sub.summary || sub.description || sub.project?.description || '';
  const parsed = parseSummarySections(rawSummary);
  const pick = (k) => parsed[k] || sub[k] || sub.project?.[k] || '';

  let members = parseMembersFromSummary(rawSummary);
  if (!members.length) {
    if (Array.isArray(sub.members) && sub.members.length) members = sub.members;
    else if (Array.isArray(sub.team_members) && sub.team_members.length) members = sub.team_members;
    else if (Array.isArray(sub.member_names))
      members = sub.member_names.map((n) => (typeof n === 'string' ? { name: n } : n));
    else if (typeof sub.member_names === 'string' && sub.member_names.trim())
      members = sub.member_names
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean)
        .map((name) => ({ name }));
  }
  members = members.map((m) => (typeof m === 'string' ? { name: m } : m));

  const student = getStudent(sub);

  return {
    id: getSubmissionId(sub),
    projectId: sub.project_id || sub.project?.id,
    title: sub.project_title || sub.title || sub.project?.title || 'Untitled project',
    teamName: sub.team_name || '',
    studentName: student.full_name || sub.student_name || 'Unknown student',
    registration: student.registration_number || student.registration_no || '',
    roll: student.roll_number || student.roll_no || '',
    email: student.email || '',
    phone: sub.phone || '',
    status: sub.faculty_review?.decision || (sub.approval_requested_at ? 'under_review' : sub.status) || 'submitted',
    submittedAt: sub.submitted_at,
    updatedAt: sub.updated_at,
    members,
    summary: parsed.project_summary,
    domain: pick('project_domain'),
    projectType: pick('project_type'),
    startDate: pick('start_date'),
    technologies: pick('technologies'),
    problem: pick('problem_statement'),
    objectives: pick('objectives'),
    methodology: pick('methodology'),
    expected: pick('expected_outcome'),
    faculty: pick('faculty_name'),
    department: pick('department'),
    github: sub.github_url || sub.github_link || '',
    demo: sub.demo_url || sub.live_url || '',
    linkedin: sub.linkedin_url || '',
    docs: sub.documentation_url || sub.docs_url || '',
    presentation: getPresentation(sub),
    feedback: sub.faculty_review?.feedback || getFacultyFeedback(sub),
    resubState: getResubState(sub),
    resubReason: sub.resubmission_reason || '',
    resubFeedback: sub.resubmission_feedback || '',
    resubRequestedAt: sub.resubmission_requested_at,
    reviewedAt: sub.faculty_review?.reviewed_at || sub.reviewed_at,
  };
}

function getCompleteness(d) {
  const checks = [
    Boolean(d.teamName),
    Boolean(d.title && d.title !== 'Untitled project'),
    d.members.length > 0,
    Boolean(d.summary),
    Boolean(d.problem),
    Boolean(d.objectives),
    Boolean(d.methodology),
    Boolean(d.expected),
    Boolean(d.technologies),
    Boolean(d.github || d.demo),
    Boolean(d.faculty),
    Boolean(d.department),
    Boolean(d.presentation.name),
  ];
  const done = checks.filter(Boolean).length;
  return { done, total: checks.length, percent: Math.round((done / checks.length) * 100) };
}

/* ──────────────────────────── CSV EXPORT ──────────────────────────── */

function escapeCsv(value) {
  const str = value == null ? '' : String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

function memberLine(m, i) {
  const parts = [
    m.name || m.full_name,
    m.registration_no || m.registration_number,
    m.roll_no || m.roll_number,
    m.email,
    m.phone,
    m.branch,
    m.semester ? `Sem ${m.semester}` : '',
    m.role,
  ].filter(Boolean);
  return `${i + 1}. ${parts.join(' · ')}`;
}

function buildCsv(submissions) {
  const headers = [
    'Index', 'Project Title', 'Team Name', 'Student Name', 'Registration', 'Roll',
    'Student Email', 'Contact Phone', 'Status', 'Submitted At', 'Last Updated',
    'Team Members Count', 'Team Members', 'Project Domain', 'Project Type',
    'Start Date', 'Technology Stack', 'Project Summary', 'Problem Statement',
    'Objectives', 'Methodology', 'Expected Outcome', 'GitHub', 'Live Demo',
    'LinkedIn', 'Documentation', 'Faculty Supervisor', 'Department',
    'Presentation Name', 'Presentation URL', 'Resubmission Status',
    'Resubmission Reason', 'Resubmission Feedback', 'Faculty Feedback',
  ];

  const rows = submissions.map((sub, i) => {
    const d = extractSubmission(sub);
    return [
      i + 1, d.title, d.teamName, d.studentName, d.registration, d.roll, d.email,
      d.phone, formatStatus(d.status), safeFormatDate(d.submittedAt),
      safeFormatDate(d.updatedAt), d.members.length,
      d.members.map(memberLine).join('\n'), d.domain, d.projectType, d.startDate,
      d.technologies, d.summary, d.problem, d.objectives, d.methodology, d.expected,
      d.github, d.demo, d.linkedin, d.docs, d.faculty, d.department,
      d.presentation.name, d.presentation.url,
      d.resubState === 'none' ? '' : d.resubState, d.resubReason, d.resubFeedback,
      d.feedback,
    ].map(escapeCsv);
  });

  return [headers.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\n');
}

function downloadBlob(content, filename, mime) {
  try {
    const blob = new Blob([content], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1500);
    return true;
  } catch (err) {
    console.error('Download failed', err);
    return false;
  }
}

const safeName = (n) => String(n || 'group').replace(/[^\w-]+/g, '_').slice(0, 40);

function exportCsv(submissions, name) {
  if (!submissions?.length) {
    toast.error('No submissions to export');
    return;
  }
  const ok = downloadBlob(
    '\uFEFF' + buildCsv(submissions),
    `${safeName(name)}-submissions.csv`,
    'text/csv;charset=utf-8;',
  );
  if (ok) toast.success(`Exported ${submissions.length} submission(s) to CSV`);
  else toast.error('Could not start CSV download');
}

/* ──────────────────────────── PDF EXPORT ──────────────────────────── */

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPdfHtml(submissions, groupName) {
  const block = (label, value) =>
    value
      ? `<div class="block"><div class="lbl">${esc(label)}</div><div class="val">${esc(value)}</div></div>`
      : '';
  const meta = (label, value) =>
    value
      ? `<div class="meta-item"><span class="ml">${esc(label)}:</span> <span>${esc(value)}</span></div>`
      : '';

  const cards = submissions
    .map((sub, i) => {
      const d = extractSubmission(sub);
      const memberCards = d.members
        .map(
          (m, idx) => `
        <div class="member">
          <div class="mname">${idx + 1}. ${esc(m.name || m.full_name || 'Member')}${
            m.role ? ` <span class="role">${esc(m.role)}</span>` : ''
          }</div>
          <div class="mgrid">
            ${meta('Reg', m.registration_no || m.registration_number)}
            ${meta('Roll', m.roll_no || m.roll_number)}
            ${meta('Branch', m.branch)}
            ${meta('Semester', m.semester)}
            ${meta('Email', m.email)}
            ${meta('Phone', m.phone)}
          </div>
        </div>`,
        )
        .join('');

      return `
      <article class="card">
        <div class="head">
          <h2>${i + 1}. ${esc(d.title)}</h2>
          <p class="sub">${esc(d.studentName)}${d.registration ? ` · ${esc(d.registration)}` : ''} · ${esc(formatStatus(d.status))}</p>
        </div>

        <div class="st">Project Information</div>
        <div class="grid">
          ${meta('Team', d.teamName)}${meta('Type', d.projectType)}${meta('Domain', d.domain)}
          ${meta('Start Date', d.startDate)}${meta('Tech Stack', d.technologies)}
          ${meta('Faculty', d.faculty)}${meta('Department', d.department)}
          ${meta('Contact', d.phone)}${meta('Submitted', safeFormatDate(d.submittedAt))}
        </div>

        ${d.summary ? `<div class="st">Project Summary</div>${block('Overview', d.summary)}` : ''}
        ${block('Problem Statement', d.problem)}
        ${block('Objectives', d.objectives)}
        ${block('Methodology', d.methodology)}
        ${block('Expected Outcome', d.expected)}

        ${memberCards ? `<div class="st">Team Members (${d.members.length})</div>${memberCards}` : ''}

        <div class="st">Links &amp; Files</div>
        <div class="grid">
          ${meta('GitHub', d.github)}${meta('Live Demo', d.demo)}
          ${meta('LinkedIn', d.linkedin)}${meta('Docs', d.docs)}
          ${meta('Presentation', d.presentation.name)}
        </div>

        ${d.feedback || d.resubState !== 'none' ? `<div class="st">Review &amp; Resubmission</div>
          ${meta('Resubmission', d.resubState === 'none' ? '' : formatStatus(d.resubState))}
          ${block('Student reason', d.resubReason)}
          ${block('Faculty feedback', d.feedback)}` : ''}
      </article>`;
    })
    .join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/>
<title>${esc(groupName || 'Submissions')} — Submissions</title>
<style>
*{box-sizing:border-box}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#171717;padding:24px;max-width:900px;margin:0 auto;line-height:1.5}
h1{font-size:24px;margin:0 0 6px}h2{font-size:18px;margin:0 0 4px}
.sub,.top{color:#666;font-size:13px;margin:0 0 16px}
.card{margin-bottom:28px;padding:24px;border:1px solid #e5e5e5;border-radius:12px}
.head{border-bottom:1px solid #eee;padding-bottom:12px;margin-bottom:12px}
.st{font-size:13px;font-weight:700;text-transform:uppercase;color:#444;margin:18px 0 8px;border-bottom:1px solid #f0f0f0;padding-bottom:4px}
.grid,.mgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:13px}
.meta-item{padding:6px 8px;background:#fafafa;border-radius:6px;word-break:break-word}
.ml{font-weight:600;color:#555}
.block{background:#fafafa;border:1px solid #eee;border-radius:8px;padding:10px 12px;margin-top:8px}
.lbl{font-size:11px;font-weight:700;color:#666;text-transform:uppercase;margin-bottom:3px}
.val{font-size:13px;white-space:pre-wrap}
.member{border:1px solid #eee;border-radius:8px;padding:10px 12px;margin-top:8px;break-inside:avoid}
.mname{font-weight:600;font-size:14px;margin-bottom:6px}.role{font-size:11px;font-weight:600;background:#eef;color:#446;border-radius:4px;padding:1px 6px;margin-left:6px}
.toolbar{margin-bottom:20px;padding:14px;background:#f5f5f5;border-radius:8px;text-align:center;font-size:14px}
.toolbar button{margin-left:12px;padding:8px 16px;border-radius:999px;border:1px solid #ccc;cursor:pointer;background:#fff;font-weight:600}
@media (max-width:600px){.grid,.mgrid{grid-template-columns:1fr}body{padding:14px}}
@media print{body{padding:0}.toolbar{display:none!important}.card{margin-bottom:20px}}
</style></head><body>
<div class="toolbar"><strong>Print / Save PDF</strong><button onclick="window.print()">Click to Print / Save as PDF</button></div>
<h1>${esc(groupName || 'Group')} — Submissions</h1>
<p class="top">${submissions.length} submission(s) · Exported ${esc(new Date().toLocaleString())}</p>
${cards}
</body></html>`;
}

function exportPdf(submissions, name) {
  if (!submissions?.length) {
    toast.error('No submissions to export');
    return;
  }
  const html = buildPdfHtml(submissions, name);
  let win = null;
  try {
    win = window.open('', '_blank');
  } catch {
    win = null;
  }
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch {
        /* user can click the button */
      }
    }, 500);
    toast.success('PDF preview opened — use Print → Save as PDF');
    return;
  }
  const ok = downloadBlob(html, `${safeName(name)}-submissions.html`, 'text/html;charset=utf-8');
  if (ok) toast.success('Popup blocked — HTML downloaded. Open it and Print → Save as PDF.');
  else toast.error('Could not export PDF. Allow pop-ups and try again.');
}

/* ──────────────────────── RESUBMISSION PANEL ──────────────────────── */

function ResubmissionPanel({ submission, groupId, data }) {
  const [feedback, setFeedback] = useState('');
  const [decision, setDecision] = useState('');
  const queryClient = useQueryClient();
  const state = data.resubState;
  const submissionId = getSubmissionId(submission);

  const reviewMutation = useMutation({
    mutationFn: (payload) => api.reviewGroupResubmission(groupId, submissionId, payload),
    onSuccess: async (_, variables) => {
      toast.success(
        variables.decision === 'approved' ? 'Resubmission request approved.' : 'Resubmission request rejected.',
      );
      setDecision('');
      setFeedback('');
      await queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] });
      await queryClient.invalidateQueries({ queryKey: ['group', groupId] });
    },
    onError: (error) => toast.error(error.message || 'Unable to review request.'),
  });

  if (state === 'none') return null;

  const isPending = state === 'pending';
  const isApproved = state === 'approved';
  const tone = isPending ? 'amber' : isApproved ? 'emerald' : 'red';

  const handleReview = (e) => {
    e.preventDefault();
    if (!decision) return;
    if (decision === 'rejected' && !feedback.trim()) {
      toast.error('Please provide feedback before rejecting.');
      return;
    }
    reviewMutation.mutate({ decision, feedback: feedback.trim() });
  };

  const cancel = () => {
    setDecision('');
    setFeedback('');
  };

  return (
    <section className={cn(card, 'overflow-hidden', cardTint[tone])}>
      <div className="p-3.5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
              {isPending ? <MessageSquare size={18} /> : isApproved ? <Hourglass size={18} /> : <XCircle size={18} />}
            </div>
            <div className="min-w-0">
              <h2 className={cn('text-base', heading)}>
                {isPending
                  ? 'Student requested resubmission'
                  : isApproved
                    ? 'Waiting for resubmission'
                    : 'Resubmission request rejected'}
              </h2>
              <p className={cn('mt-1 text-sm leading-6', muted)}>
                {isPending
                  ? 'The student wants to edit and submit again. Approve or reject below.'
                  : isApproved
                    ? 'You approved this request. The student can now edit and resubmit the project.'
                    : 'You rejected this request. The submission stays locked for the student.'}
              </p>
            </div>
          </div>
          <ResubPill state={state} size="sm" />
        </div>

        {data.resubRequestedAt ? (
          <p className={cn('mt-4 text-xs', muted)}>Requested {safeFormatDate(data.resubRequestedAt)}</p>
        ) : null}

        <div className="mt-3 rounded-[20px] border border-white/70 bg-white/80 p-4 dark:border-white/10 dark:bg-black/20">
          <p className={cn('text-[11px] font-semibold uppercase tracking-wide', muted)}>Student&apos;s reason</p>
          <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-neutral-800 dark:text-neutral-200">
            {data.resubReason || 'No reason was provided.'}
          </p>
        </div>

        {data.resubFeedback ? (
          <div className="mt-3 rounded-[20px] border border-white/70 bg-white/80 p-4 dark:border-white/10 dark:bg-black/20">
            <p className={cn('text-[11px] font-semibold uppercase tracking-wide', muted)}>Your feedback</p>
            <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-neutral-800 dark:text-neutral-200">
              {data.resubFeedback}
            </p>
          </div>
        ) : null}

        {isPending ? (
          <div className="mt-4 border-t border-amber-200/80 pt-4 dark:border-amber-500/20">
            {!decision ? (
              <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDecision('rejected')}
                  className={cn(
                    decisionButton,
                    'border border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-500/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-500/10',
                  )}
                >
                  <XCircle size={16} />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => setDecision('approved')}
                  className={cn(decisionButton, 'bg-emerald-600 text-white hover:bg-emerald-700')}
                >
                  <CheckCircle2 size={16} />
                  Approve
                </button>
              </div>
            ) : (
              <form onSubmit={handleReview} className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {decision === 'approved' ? 'Approve this request?' : 'Reject this request'}
                  </p>
                  <button
                    type="button"
                    onClick={cancel}
                    className="rounded-full p-1.5 text-neutral-500 transition hover:bg-black/5 dark:hover:bg-white/10"
                    aria-label="Cancel decision"
                  >
                    <X size={16} />
                  </button>
                </div>

                {decision === 'rejected' ? (
                  <div>
                    <label
                      htmlFor={`feedback-${submissionId}`}
                      className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Feedback for student <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id={`feedback-${submissionId}`}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      maxLength={2000}
                      rows={3}
                      required
                      placeholder="Explain why the request is rejected..."
                      className={cn(fieldClass, 'min-h-28 resize-y rounded-[20px] leading-6')}
                    />
                    <p className={cn('mt-1 text-right text-xs', muted)}>{feedback.length}/2000</p>
                  </div>
                ) : (
                  <p className={cn('text-sm', muted)}>The student will be allowed to edit and resubmit after approval.</p>
                )}

                <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                  <button type="button" onClick={cancel} disabled={reviewMutation.isPending} className={secondaryButton}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reviewMutation.isPending || (decision === 'rejected' && !feedback.trim())}
                    className={cn(
                      decisionButton,
                      'text-white',
                      decision === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700',
                    )}
                  >
                    {reviewMutation.isPending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : decision === 'approved' ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <XCircle size={16} />
                    )}
                    Confirm
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ──────────────────────── SUBMISSION DETAIL VIEW ──────────────────────── */

const MAX_FEEDBACK_LENGTH = 2000;

/* Rounded pill action button used for Approve / Reject */
const decisionButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold shadow-sm transition active:scale-[0.97] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50';

/* Footer row: Export on the LEFT, Approve/Reject on the RIGHT */
function ReviewActionBar({ left, right }) {
  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
      <div className="grid grid-cols-2 gap-2 sm:flex">{left}</div>
      {right ? <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">{right}</div> : null}
    </div>
  );
}

function GroupSubmissionReviewForm({ groupId, submission, exportActions }) {
  const [feedback, setFeedback] = useState('');
  const queryClient = useQueryClient();
  const refreshGroup = () =>
    queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] });

  const review = useMutation({
    mutationFn: (decision) =>
      api.reviewGroupSubmission(groupId, submission.id ?? submission.submission_id, {
        decision,
        feedback: feedback.trim(),
        submitted_at: submission.submitted_at,
      }),
    onSuccess: async (_, decision) => {
      await Promise.all([
        refreshGroup(),
        queryClient.invalidateQueries({ queryKey: ['group', groupId] }),
      ]);
      toast.success(decision === 'approved' ? 'Submission approved' : 'Submission rejected');
    },
    onError: refreshGroup,
    retry: false,
  });

  /* Already reviewed / not submitted → only the export buttons */
  if (submission.faculty_review || submission.status !== 'submitted' || !submission.submitted_at) {
    return <ReviewActionBar left={exportActions} />;
  }

  if (['pending', 'approved'].includes(submission.resubmission_status)) {
    return (
      <>
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
          {submission.resubmission_status === 'pending'
            ? 'Resolve the resubmission request before reviewing this submission.'
            : 'The student can still edit this submission. Review it after they resubmit.'}
        </p>
        <ReviewActionBar left={exportActions} />
      </>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const decision = event.nativeEvent.submitter?.value;
    if (!feedback.trim() || review.isPending || review.isSuccess) return;
    if (decision === 'approved' || decision === 'rejected') review.mutate(decision);
  };

  const busy = review.isPending || review.isSuccess;

  return (
    <form onSubmit={handleSubmit} className="mt-4 border-t border-slate-200 pt-4 dark:border-white/10 sm:mt-5 sm:pt-5">
      <label className="block text-sm font-semibold text-slate-900 dark:text-white">
        Message to student
        <textarea
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          disabled={busy}
          placeholder="Explain your decision or what needs improvement."
          rows={3}
          required
          maxLength={MAX_FEEDBACK_LENGTH}
          className={cn(fieldClass, 'mt-2 block min-h-28 resize-y rounded-[20px] py-3 font-normal leading-6')}
        />
      </label>
      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span>The student will receive this message in Notifications.</span>
        <span className="shrink-0 tabular-nums">
          {feedback.length}/{MAX_FEEDBACK_LENGTH}
        </span>
      </div>

      {review.isError && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
          {review.error?.message || 'Unable to save the decision. Try again.'}
        </p>
      )}
      {review.isSuccess && (
        <p role="status" className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Decision saved. Refresh the page if the status has not updated.
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* LEFT: Export */}
        <div className="grid grid-cols-2 gap-2 sm:flex">{exportActions}</div>

        {/* RIGHT: Reject + Approve */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
          <button
            type="submit"
            value="rejected"
            disabled={busy || !feedback.trim()}
            className={cn(
              decisionButton,
              'border border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-500/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-500/10',
            )}
          >
            {review.isPending && review.variables === 'rejected' ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <XCircle size={16} aria-hidden="true" />
            )}
            Reject
          </button>
          <button
            type="submit"
            value="approved"
            disabled={busy || !feedback.trim()}
            className={cn(decisionButton, 'bg-emerald-600 text-white hover:bg-emerald-700')}
          >
            {review.isPending && review.variables === 'approved' ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} aria-hidden="true" />
            )}
            Approve
          </button>
        </div>
      </div>
    </form>
  );
}

function getProjectFileUrl(file) {
  return file?.download_url || file?.downloadUrl || file?.signed_url || file?.signedUrl || file?.url || file?.public_url;
}

async function saveRemoteFile(url, filename) {
  const target = new URL(url, window.location.href);
  if (!['https:', 'http:', 'blob:'].includes(target.protocol)) {
    throw new Error('Invalid file download URL.');
  }
  const response = await fetch(target);
  if (!response.ok) throw new Error('Unable to download the file.');
  const blob = await response.blob();
  if (!downloadBlob(blob, filename, blob.type)) throw new Error('Unable to save the file.');
}

function ProjectFiles({ groupId, submission }) {
  const submissionId = getSubmissionId(submission);
  const studentId = submission.student_id || getStudent(submission).id;
  const embeddedFiles = [submission.project_files, submission.files].find(Array.isArray);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['faculty-group-files', groupId, submissionId],
    queryFn: () => api.listGroupFiles(groupId),
    enabled: Boolean(groupId) && !embeddedFiles,
  });
  const [downloadingFile, setDownloadingFile] = useState(null);
  const payload = data?.data ?? data;
  const candidates = embeddedFiles ?? (Array.isArray(payload) ? payload : payload?.files ?? payload?.items);
  const files = (Array.isArray(candidates) ? candidates : [])
    .filter((file) => {
      if (!file || typeof file !== 'object') return false;
      if (embeddedFiles) return true;
      const linkedSubmission = file.submission_id ?? file.group_submission_id;
      if (linkedSubmission != null) return String(linkedSubmission) === submissionId;
      const uploader = file.student_id ?? file.uploaded_by ?? file.owner_id;
      return uploader == null || (studentId != null && String(uploader) === String(studentId));
    });

  const downloadFile = async (file, key, filename) => {
    setDownloadingFile(key);
    try {
      const fileId = file.id ?? file.file_id ?? file.uuid ?? file.storage_path;
      let url = getProjectFileUrl(file);
      if (fileId && !url) {
        const result = await api.getGroupFileUrl(groupId, fileId);
        url = getProjectFileUrl(result?.data ?? result);
      }
      if (!url) throw new Error('No download is available for this file.');
      await saveRemoteFile(url, filename);
    } catch (error) {
      toast.error(error?.message || 'Unable to download this project file.');
    } finally {
      setDownloadingFile(null);
    }
  };

  return (
    <SectionCard title="Project files" icon={FolderOpen} tone="slate">
      {isError && !embeddedFiles ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
          <p className={cn('text-sm', muted)}>Could not load project files.</p>
          <button type="button" className={secondaryButton} onClick={() => refetch()}>
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : !embeddedFiles && groupId && isPending ? (
        <p role="status" className={cn('flex items-center gap-2 text-sm', muted)}>
          <Loader2 size={15} className="animate-spin" aria-hidden="true" />
          Loading project files…
        </p>
      ) : files.length === 0 ? (
        <p className={cn('rounded-2xl border border-dashed p-4 text-sm', cardTint.neutral, muted)}>
          No files available.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {files.map((file, index) => {
            const filename = file.original_name || file.file_name || file.filename || file.name || 'Project file';
            const key = String(file.id ?? file.file_id ?? file.uuid ?? file.storage_path ?? `${filename}-${index}`);
            const ext = getFileExtension(filename);
            const size = formatFileSize(Number(file.size_bytes ?? file.size ?? file.file_size));
            const groupUpload = !embeddedFiles && !(file.submission_id ?? file.group_submission_id ?? file.student_id ?? file.uploaded_by ?? file.owner_id);
            return (
              <li key={key} className={cn('submission-hover-target flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3 sm:p-4', cardTint.neutral, cardHover)}>
                <div className="flex min-w-0 flex-[1_1_12rem] items-center gap-3">
                  <span className={cn(iconBox, 'h-9 w-9', TONES.slate)}>
                    <FileText size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-slate-900 dark:text-white">{filename}</p>
                    <p className={cn('mt-0.5 text-xs', muted)}>
                      {[ext?.toUpperCase(), size, groupUpload && 'Group upload'].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={() => downloadFile(file, key, filename)} disabled={downloadingFile !== null} aria-label={`Download ${filename}`} className={cn(secondaryButton, 'ml-auto min-h-11 rounded-full')}>
                  {downloadingFile === key ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Download size={15} aria-hidden="true" />}
                  Download
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

export default function GroupSubmissionDetailPage({ submission, groupId, groupName, onBack }) {
  const d = useMemo(() => extractSubmission(submission), [submission]);
  const progress = getCompleteness(d);
  const [exporting, setExporting] = useState(null);
  const status = normalizeStatus(d.status);
  const isAccepted = ['approved', 'accepted'].includes(status);
  const isRejected = status === 'rejected';
  const reviewTone = isAccepted ? 'emerald' : isRejected ? 'red' : 'violet';

  const queryClient = useQueryClient();
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(() => Date.now());
  const [refreshing, setRefreshing] = useState(false);

  const doManualRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] }),
        queryClient.invalidateQueries({ queryKey: ['faculty-group-files', groupId] }),
      ]);
      setLastRefreshedAt(Date.now());
    } finally {
      setRefreshing(false);
    }
  }, [queryClient, groupId]);

  const onAutoTick = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] });
    setLastRefreshedAt(Date.now());
  }, [queryClient, groupId]);

  const { remaining: autoRemaining } = useAutoRefresh(autoRefresh, onAutoTick);

  const [downloading, setDownloading] = useState(false);

  const runExport = (type) => {
    setExporting(type);
    try {
      if (type === 'csv') exportCsv([submission], d.title);
      else exportPdf([submission], d.title);
    } finally {
      setExporting(null);
    }
  };

  const downloadPresentation = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      let url = d.presentation.url;
      let filename = d.presentation.name;
      if (d.id && (submission.ppt_path || !url)) {
        const response = await api.getGroupPptUrl(groupId, d.id);
        const file = response?.data ?? response;
        url = file?.url || url;
        filename = file?.filename || filename;
      }
      if (!url) throw new Error('No presentation download is available.');
      await saveRemoteFile(url, filename || 'presentation');
    } catch (error) {
      toast.error(error?.message || 'Unable to download the presentation.');
    } finally {
      setDownloading(false);
    }
  };

  const progressItems = [
    {
      title: 'Team information',
      description: d.teamName ? `${d.members.length} member(s) · ${d.teamName}` : 'Team details missing',
      complete: Boolean(d.teamName && d.members.length),
      icon: Users,
      tone: 'sky',
    },
    {
      title: 'Project details',
      description: d.summary || d.problem ? 'Project details provided' : 'Project details missing',
      complete: Boolean(d.summary || d.problem),
      icon: FolderKanban,
      tone: 'violet',
    },
    {
      title: 'Presentation',
      description: d.presentation.name ? 'Presentation uploaded' : 'No presentation uploaded',
      complete: Boolean(d.presentation.name),
      icon: FileText,
      tone: 'amber',
    },
    {
      title: 'Faculty review',
      description: isAccepted ? 'Accepted (Final)' : isRejected ? 'Rejected' : 'Awaiting your review',
      complete: isAccepted,
      icon: ShieldCheck,
      tone: 'emerald',
    },
  ];

  const ext = getFileExtension(d.presentation.name);
  const canDownloadPresentation = Boolean(d.presentation.url || (d.id && (submission.ppt_path || d.presentation.name)));

  const exportActions = (
    <>
      <button type="button" onClick={() => runExport('csv')} disabled={exporting !== null} className={secondaryButton}>
        {exporting === 'csv' ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
        Export CSV
      </button>
      <button type="button" onClick={() => runExport('pdf')} disabled={exporting !== null} className={secondaryButton}>
        {exporting === 'pdf' ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
        Export PDF
      </button>
    </>
  );

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{fullWidthStyles}</style>

      <PageHeader
        crumbs={[
          { label: groupName, onClick: onBack },
          { label: 'Submission', icon: FileText },
        ]}
      />

      {/* Hero */}
      <section className={cn(card, cardTint.violet, 'space-y-4 p-3.5 sm:space-y-5 sm:p-6')}>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-white/[0.06] dark:text-neutral-200 sm:text-sm"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to group
        </button>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <div className={cn(iconBox, 'h-11 w-11 rounded-2xl sm:h-14 sm:w-14', TONES.violet)}>
              <FolderKanban size={22} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className={cn('text-[11px] font-semibold uppercase tracking-wider', muted)}>Project submission</p>
              <h1 className="mt-1 break-words text-lg font-semibold leading-snug tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                {d.title}
              </h1>
              <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                {d.studentName}
                {d.teamName ? ` · ${d.teamName}` : ''}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={d.status} />
                <ResubPill state={d.resubState} size="sm" />
                <LastRefreshedBadge lastRefreshedAt={lastRefreshedAt} />
                {autoRefresh ? <LiveBadge /> : null}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={doManualRefresh}
              disabled={refreshing}
              className={secondaryButton}
              title="Refresh this submission's state"
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
              {refreshing ? 'Refreshing' : 'Refresh'}
            </button>
            <AutoRefreshToggle enabled={autoRefresh} onToggle={() => setAutoRefresh((v) => !v)} remaining={autoRemaining} />
            <a href="#submission-review" className={cn(primaryButton, 'col-span-2 sm:hidden')}>
              <ShieldCheck size={15} aria-hidden="true" />
              Go to review
            </a>
          </div>
        </div>

        {/* Progress bar — visible on mobile too */}
        <div className="rounded-[20px] border border-white/70 bg-white/80 p-3.5 shadow-sm dark:border-white/10 dark:bg-black/20 sm:p-4">
          <CompletenessBar {...progress} />
        </div>

        {/* Submitted by / Contact / Submitted at — visible on mobile, with hover */}
        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
          <InfoItem
            icon={UserRound}
            label="Submitted by"
            tone="violet"
            value={[d.studentName, d.registration, d.roll].filter(Boolean).join(' · ')}
          />
          <InfoItem icon={Phone} label="Contact phone" tone="emerald" value={d.phone} hoverBorder={false} />
          <InfoItem
            icon={CalendarDays}
            label="Submitted at"
            tone="amber"
            value={d.submittedAt ? safeFormatDate(d.submittedAt) : null}
          />
        </div>
      </section>

      {/* Overview */}
      <SectionCard
        title="Submission overview"
        compact
        description="Quick check of what the student has provided."
        icon={ClipboardList}
        tone="sky"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {progressItems.map((item) => (
            <ProgressCard key={item.title} {...item} />
          ))}
        </div>
      </SectionCard>

      <ResubmissionPanel submission={submission} groupId={groupId} data={d} />

      {/* 01 TEAM */}
      <SectionCard
        title="Team information"
        compact
        description="Team name and the details of each project member."
        number="01"
        icon={Users}
        tone="sky"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <DetailBlock icon={Users} tone="sky" label="Team name" value={d.teamName} />
          <DetailBlock icon={Phone} tone="emerald" label="Primary contact phone" value={d.phone} />
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-b border-neutral-100 pb-3 dark:border-white/[0.06]">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Team members</h3>
          <span className={chip}>{d.members.length} member(s)</span>
        </div>

        {d.members.length === 0 ? (
          <p className={cn('mt-4 text-sm', muted)}>No team members were added.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {d.members.map((m, index) => {
              const memberTone = MEMBER_TONES[index % MEMBER_TONES.length];
              const fields = [
                ['Registration number', m.registration_no || m.registration_number],
                ['Roll number', m.roll_no || m.roll_number],
                ['Email address', m.email],
                ['Phone number', m.phone],
                ['Branch', m.branch],
                ['Semester', m.semester ? `Semester ${m.semester}` : ''],
              ].filter(([, v]) => v);

              return (
                <div
                  key={m.id || m.student_id || `${m.name}-${index}`}
                  className={cn('submission-member-card rounded-[22px] border p-3.5 sm:rounded-[24px] sm:p-5', cardTint[memberTone], memberCardHover)}
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className={cn(iconBox, 'h-10 w-10 rounded-full sm:rounded-full', TONES[memberTone])}>
                      <UserRound size={18} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                        {m.name || m.full_name || `Member ${index + 1}`}
                      </h3>
                      <p className={cn('mt-0.5 text-xs', muted)}>Member {index + 1}</p>
                    </div>
                    {m.role ? (
                      <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-neutral-700 ring-1 ring-inset ring-slate-200 dark:bg-white/10 dark:text-neutral-200 dark:ring-white/10">
                        {m.role}
                      </span>
                    ) : null}
                  </div>

                  {fields.length ? (
                    <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                      {fields.map(([label, value]) => (
                        <div
                          key={label}
                          data-member-field
                          className="min-w-0 rounded-[18px] border border-white/70 bg-white/80 px-3 py-2.5 dark:border-white/10 dark:bg-black/20"
                        >
                          <p className={cn('text-[11px] font-medium uppercase tracking-wide', muted)}>{label}</p>
                          <p className="mt-1 break-words text-sm font-medium text-neutral-800 dark:text-neutral-200">{value}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* 02 PROJECT */}
      <SectionCard
        title="Project overview"
        compact
        description="Title, domain, problem, objectives and technical approach."
        number="02"
        icon={FolderKanban}
        tone="violet"
      >
        <div className="space-y-4">
          <DetailBlock icon={FolderKanban} tone="violet" label="Project title" value={d.title} />

          <div className="grid gap-4 sm:grid-cols-2">
            <DetailBlock icon={Globe} tone="sky" label="Project domain" value={d.domain} />
            <DetailBlock icon={ClipboardList} tone="violet" label="Project type" value={d.projectType} />
            <DetailBlock icon={CalendarDays} tone="amber" label="Project start date" value={d.startDate} />
            <DetailBlock icon={ShieldCheck} tone="emerald" label="Technology stack" value={d.technologies} />
          </div>

          <DetailBlock icon={FileText} tone="slate" label="Project summary" value={d.summary} />
          <DetailBlock icon={AlertCircle} tone="orange" label="Problem statement" value={d.problem} />
          <DetailBlock icon={CheckCircle2} tone="emerald" label="Objectives" value={d.objectives} />
          <DetailBlock icon={ClipboardList} tone="sky" label="Methodology" value={d.methodology} />
          <DetailBlock icon={BadgeCheck} tone="rose" label="Expected outcome" value={d.expected} />
        </div>
      </SectionCard>

      {/* 03 FACULTY */}
      <SectionCard
        title="Faculty and department"
        description="Academic department and project supervisor."
        number="03"
        icon={GraduationCap}
        tone="emerald"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <DetailBlock icon={GraduationCap} tone="emerald" label="Faculty supervisor" value={d.faculty} />
          <DetailBlock icon={Users} tone="violet" label="Department" value={d.department} />
        </div>
      </SectionCard>

      {/* 04 LINKS */}
      <SectionCard
        title="Project links"
        compact
        description="Source code, live demo and professional profile links."
        number="04"
        icon={Globe}
        tone="sky"
      >
        {d.github || d.demo || d.linkedin || d.docs ? (
          <div className="flex flex-wrap gap-3">
            <ResourceLink href={d.github} label="GitHub repository" icon={Github} tone="violet" />
            <ResourceLink href={d.demo} label="Live demo" icon={Globe} tone="emerald" />
            <ResourceLink href={d.linkedin} label="LinkedIn" icon={Linkedin} tone="sky" />
            <ResourceLink href={d.docs} label="Documentation" icon={FileText} tone="amber" />
          </div>
        ) : (
          <p className={cn('text-sm', muted)}>No project links were provided.</p>
        )}
      </SectionCard>

      {/* 05 PRESENTATION */}
      <SectionCard
        title="Project presentation"
        compact
        description="Presentation uploaded by the student for review."
        number="05"
        icon={FileText}
        tone="amber"
      >
        <div
          className={cn(
            'rounded-[22px] border border-dashed p-3.5 sm:rounded-[24px] sm:p-5',
            d.presentation.name ? cardTint.emerald : cardTint.amber,
          )}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div className={cn(iconBox, 'h-11 w-11', d.presentation.name ? TONES.emerald : TONES.amber)}>
                {d.presentation.name ? <FileCheck2 size={20} aria-hidden="true" /> : <FileText size={20} aria-hidden="true" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold text-neutral-900 dark:text-white">
                  {d.presentation.name || 'No presentation uploaded'}
                </p>
                {d.presentation.name ? (
                  <p className={cn('mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5', muted)}>
                    {ext ? (
                      <span className="rounded-full bg-white/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                        {ext}
                      </span>
                    ) : null}
                    {d.presentation.size ? <span>{formatFileSize(d.presentation.size)}</span> : null}
                    {d.presentation.uploadedAt ? <span>Uploaded {safeFormatDate(d.presentation.uploadedAt)}</span> : null}
                  </p>
                ) : null}
                <p className={cn('mt-1 text-xs leading-5', muted)}>PDF, PPT or PPTX</p>
                {d.presentation.name ? (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    Presentation uploaded
                  </p>
                ) : null}
              </div>
            </div>

            {canDownloadPresentation && (
              <div className="flex flex-wrap gap-2">
                {d.presentation.url && (
                  <a href={d.presentation.url} target="_blank" rel="noreferrer" className={cn(secondaryButton, 'rounded-full')}>
                    <Eye size={15} aria-hidden="true" />
                    View
                  </a>
                )}
                <button type="button" onClick={downloadPresentation} disabled={downloading} className={primaryButton}>
                  {downloading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
                  {downloading ? 'Downloading…' : 'Download presentation'}
                </button>
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      <ProjectFiles key={d.id} groupId={groupId} submission={submission} />

      {/* REVIEW + EXPORT: Export left, Approve/Reject right */}
      <div id="submission-review" className="scroll-mt-24">
        <SectionCard
          title="Review and export"
          description="Download this submission or record your decision."
          action={<StatusBadge status={d.status} />}
          icon={ShieldCheck}
          tone="emerald"
        >
          {d.feedback && (
            <div className={cn('mb-4 rounded-[20px] border p-3.5 sm:p-4', cardTint[reviewTone])}>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Faculty feedback</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 dark:text-slate-300">
                {d.feedback}
              </p>
              {d.reviewedAt && <p className={cn('mt-2 text-xs', muted)}>Reviewed {safeFormatDate(d.reviewedAt)}</p>}
            </div>
          )}
          <GroupSubmissionReviewForm
            key={`${d.id}:${submission.submitted_at}`}
            groupId={groupId}
            submission={submission}
            exportActions={exportActions}
          />
        </SectionCard>
      </div>
    </div>
  );
}

/* ──────────────────────── EXPORTS ──────────────────────── */

export {
  AutoRefreshToggle,
  EmptyState,
  ICON,
  InfoItem,
  LastRefreshedBadge,
  LiveBadge,
  PageHeader,
  ProgressBar,
  ProgressRing,
  SectionCard,
  StatCard,
  StatusBadge,
  TONES,
  card,
  cardHover,
  cardTint,
  chip,
  exportCsv,
  exportPdf,
  extractSubmission,
  fieldClass,
  fullWidthStyles,
  getResubState,
  heading,
  iconBox,
  muted,
  normalizeStatus,
  primaryButton,
  safeFormatDate,
  secondaryButton,
  statusTone,
  useAutoRefresh,
};
