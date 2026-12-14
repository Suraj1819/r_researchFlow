/* Dashboard restyled to match StudentGroupsPage's matte black design language. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity, AlertCircle, ArrowRight, Bell, CalendarDays, Check, CheckCircle2,
  ChevronLeft, ChevronRight, Clock, ClipboardList, Code2, FileText, FolderKanban,
  FolderOpen, Flag, GraduationCap, Loader2, LayoutDashboard, Pause, Play, Plus,
  RefreshCw, RotateCcw, Search, Timer as TimerIcon, Trash2, Users, ExternalLink,
  Globe, Linkedin, Github, UserRound, Mail, Target, Settings, TrendingUp, BookOpen,
  Hash,
} from './DashboardSolidIcons';

import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

const dashboardBreadcrumb = [{ label: 'Dashboard', icon: LayoutDashboard }];

const dashboardStyles = `
  .student-dashboard {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: student-dashboard / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }

  .student-dashboard .dash-card { border-radius: 18px; }
  @media (min-width: 640px) {
    .student-dashboard .dash-card { border-radius: 22px; }
  }
  .student-dashboard .dash-icon { border-radius: 9999px; }
  .dash-panel { border-radius: clamp(1rem, 3cqi, 1.5rem); }
  .dash-option { border-radius: clamp(0.875rem, 2.5cqi, 1.25rem); }

  .student-dashboard button { border-radius: 9999px; }

  .student-dashboard :is(button, a, input:not(.dashboard-search-input)):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  /* The rounded search wrapper owns the focus indicator. */
  .student-dashboard .dashboard-search-input,
  .student-dashboard .dashboard-search-input:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }

  /* KPI cards: 1 -> 2 -> 4 cols */
  .dashboard-metrics {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
  }
  @media (min-width: 640px) {
    .dashboard-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
  }
  @media (min-width: 1024px) {
    .dashboard-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  /* Stats cards: DESKTOP ONLY */
  .dashboard-stats {
    display: none;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (min-width: 1024px) {
    .dashboard-stats { display: grid; }
  }

  .dashboard-insights { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @container student-dashboard (max-width: 21.99rem) {
    .dashboard-insights { grid-template-columns: minmax(0, 1fr); }
  }
  @container student-dashboard (min-width: 22rem) {
    .dashboard-insights { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container student-dashboard (min-width: 46rem) {
    .dashboard-insights { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @container student-dashboard (min-width: 68rem) {
    .dashboard-insights { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  }

  /* Sticky breadcrumb on desktop only */

  /* Mobile-only: hide insights, reorder blocks */
  @media (max-width: 1023.98px) {
    .dashboard-insights-section { display: none !important; }
    .dashboard-mobile-reorder { display: block; }
  }
  @media (min-width: 1024px) {
    .dashboard-mobile-reorder { display: none !important; }
  }
`;

const card =
  'dash-card min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'dash-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const neutralIcon = 'text-zinc-600 dark:text-zinc-300';
const neutralTone = cn('bg-zinc-100 dark:bg-zinc-800', neutralIcon);

const TONES = {
  sky: neutralTone,
  emerald: neutralTone,
  amber: neutralTone,
  violet: neutralTone,
  red: neutralTone,
  neutral: neutralTone,
};

const ICON = {
  sky: neutralIcon,
  violet: neutralIcon,
  amber: neutralIcon,
  emerald: neutralIcon,
  red: neutralIcon,
};

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 ',
);

const linkAction =
  'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold text-zinc-700 transition-colors dark:text-zinc-300 sm:text-sm';

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/15 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm';

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

function getInitials(name) {
  return String(name || 'Student').trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '').join('');
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getArray(data, keys = []) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of keys) if (Array.isArray(data[key])) return data[key];
  if (data.data && typeof data.data === 'object') {
    for (const key of keys) if (Array.isArray(data.data[key])) return data.data[key];
  }
  return [];
}

function normalizeStatus(status, fallback = 'pending') {
  return String(status || fallback).trim().toLowerCase().replaceAll('_', ' ').replaceAll('-', ' ');
}

function getProjectTitle(project) {
  return project?.title || project?.name || project?.project_title || 'Untitled project';
}
function getProjectStatus(project) {
  return normalizeStatus(project?.status || project?.project_status, 'in progress');
}
function getTaskStatus(task) {
  return normalizeStatus(task?.status || task?.state, 'pending');
}
function getTaskTitle(task) {
  return task?.title || task?.name || task?.description || 'Project task';
}
function getTaskDeadline(task) {
  return task?.due_date || task?.deadline || task?.submission_deadline || task?.next_deadline || null;
}
function getProjectDeadline(project) {
  return project?.submission_deadline || project?.deadline || project?.due_date || project?.next_deadline || null;
}
function getProgress(project) {
  const raw = project?.progress ?? project?.progress_percentage ?? project?.completion_percentage ?? 0;
  const value = Number(raw);
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.min(100, Math.max(0, value)));
}
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function toDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
function daysFromToday(deadline) {
  const date = toDate(deadline);
  if (!date) return null;
  return Math.round((startOfDay(date).getTime() - startOfDay(new Date()).getTime()) / 86400000);
}
function getDeadlineLabel(deadline) {
  const diff = daysFromToday(deadline);
  if (diff === null) return null;
  if (diff < 0) return `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} overdue`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `${diff} days left`;
}
function isCompletedStatus(status) {
  return ['completed', 'complete', 'approved', 'accepted', 'done'].includes(normalizeStatus(status));
}
function isInactiveProject(status) {
  return ['completed', 'complete', 'archived', 'rejected', 'cancelled'].includes(normalizeStatus(status));
}
function isUnreadNotification(notification) {
  if (typeof notification?.is_read === 'boolean') return !notification.is_read;
  if (typeof notification?.read === 'boolean') return !notification.read;
  if (typeof notification?.read_at !== 'undefined') return !notification.read_at;
  return true;
}
function sortByDateAscending(items, getDate) {
  return [...items].sort((a, b) => {
    const dateA = getDate(a);
    const dateB = getDate(b);
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;
    const tA = new Date(dateA).getTime();
    const tB = new Date(dateB).getTime();
    if (!Number.isFinite(tA)) return 1;
    if (!Number.isFinite(tB)) return -1;
    return tA - tB;
  });
}
function sortByRecent(items) {
  return [...items].sort((a, b) => {
    const dA = new Date(a?.updated_at || a?.created_at || 0).getTime();
    const dB = new Date(b?.updated_at || b?.created_at || 0).getTime();
    return (Number.isFinite(dB) ? dB : 0) - (Number.isFinite(dA) ? dA : 0);
  });
}
function formatTimer(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
function playBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
    setTimeout(() => ctx.close?.(), 1500);
  } catch { /* sound is optional */ }
}

const DEFAULT_CHECKLIST = [
  { id: 'chk-1', text: 'Push latest project code to repository', done: false },
  { id: 'chk-2', text: 'Review assigned milestone deadlines', done: false },
  { id: 'chk-3', text: 'Update weekly progress report', done: false },
];
function readChecklist() {
  if (typeof window === 'undefined') return DEFAULT_CHECKLIST;
  try {
    const raw = localStorage.getItem('rf-dashboard-checklist');
    if (!raw) return DEFAULT_CHECKLIST;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_CHECKLIST;
  } catch { return DEFAULT_CHECKLIST; }
}
function readTodayFocusCount() {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem('rf-focus-sessions');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return parsed?.date === dayKey(new Date()) ? Number(parsed.count) || 0 : 0;
  } catch { return 0; }
}

/* -------------------------------------------------------
   Reusable components
------------------------------------------------------- */

function SectionCard({ title, description, action, children, className = '', icon: Icon, tone = 'violet' }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col p-3.5 sm:p-5', className)}>
      <div className="mb-3 flex min-w-0 flex-wrap items-start justify-between gap-2 sm:mb-4 sm:gap-3">
        <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES[tone])}>
              <Icon aria-hidden="true" size={18} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className={cn('text-sm sm:text-base', heading)}>{title}</h2>
            {description && (
              <p className={cn('mt-0.5 line-clamp-2 text-xs leading-5 sm:mt-1 sm:text-sm sm:leading-6', muted)}>
                {description}
              </p>
            )}
          </div>
        </div>
        {action ? <div className="max-w-full shrink-0">{action}</div> : null}
      </div>
      <div className="flex-1">{children}</div>
    </section>
  );
}

function StatCard({ label, value, description, icon: Icon, tone = 'neutral' }) {
  return (
    <article className={cn(card, 'min-w-0 p-3.5 sm:p-5')}>
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className={cn('text-sm font-medium', muted)}>{label}</p>
          <p className="mt-1.5 break-words text-2xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:mt-2 sm:text-3xl">
            {value}
          </p>
        </div>
        <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11', TONES[tone])}>
          <Icon aria-hidden="true" size={20} />
        </div>
      </div>
      {description && (
        <p className={cn('mt-1 text-xs leading-5 sm:mt-2 sm:text-sm', muted)}>{description}</p>
      )}
    </article>
  );
}

function ProgressRing({ percent, size = 56, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="progressbar"
      aria-label="Focus score out of 100" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-zinc-700" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          className="stroke-indigo-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-indigo-400" />
      </svg>
      <span className={cn('absolute inset-0 flex items-center justify-center font-bold tabular-nums text-zinc-950 dark:text-white',
        size < 48 ? 'text-[10px]' : 'text-sm')}>
        {percent}%
      </span>
    </div>
  );
}

function ProgressBar({ value, label, barClass = 'bg-indigo-600 dark:bg-indigo-400' }) {
  const progress = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      role="progressbar" aria-label={label || 'Progress'} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', barClass)}
        style={{ width: `${progress}%` }} />
    </div>
  );
}

function StatusPill({ status }) {
  return (
    <span className="inline-flex max-w-full items-center rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
      <span className="truncate">{normalizeStatus(status)}</span>
    </span>
  );
}

function EmptyState({ icon: Icon = FolderOpen, title, description, action, tone = 'neutral' }) {
  return (
    <div className="flex flex-col items-center justify-center py-6 text-center sm:py-8">
      <div className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14', TONES[tone])}>
        <Icon size={22} />
      </div>
      <h3 className={cn('mt-3 text-sm sm:text-base', heading)}>{title}</h3>
      <p className={cn('mt-1 max-w-sm text-xs leading-5 sm:text-sm sm:leading-6', muted)}>{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3 sm:space-y-5" aria-busy="true" aria-label="Loading dashboard">
      <div className="dashboard-metrics">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={cn(card, 'h-24 animate-pulse bg-zinc-100 dark:bg-zinc-800 sm:h-28')} />
        ))}
      </div>
      <div className="grid gap-3 sm:gap-4 xl:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className={cn(card, 'h-56 animate-pulse bg-zinc-100 dark:bg-zinc-800 sm:h-64')} />
        ))}
      </div>
      <div className={cn(card, 'flex min-h-20 items-center justify-center gap-3 p-5')}>
        <Loader2 size={18} className="animate-spin text-zinc-400" />
        <span className={cn('text-sm', muted)}>Loading your workspace...</span>
      </div>
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <div className={cn(card, 'mx-auto max-w-xl p-5 text-center sm:p-8')}>
      <div className={cn(iconBox, 'mx-auto h-12 w-12', TONES.red)}>
        <AlertCircle size={22} />
      </div>
      <h2 className={cn('mt-4 text-base sm:text-lg', heading)}>Could not load dashboard</h2>
      <p className={cn('mx-auto mt-2 max-w-md text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
        {error?.message || 'Something went wrong while loading your data.'}
      </p>
      <button type="button" onClick={onRetry} className={cn(primaryButton, 'mt-5')}>
        <RefreshCw size={15} />
        Try again
      </button>
    </div>
  );
}

function WorkspaceInsights({ items }) {
  return (
    <section className={cn(card, 'p-3.5 sm:p-5')} aria-label="Workspace insights">
      <div className="mb-3 flex items-center gap-2.5 sm:mb-4">
        <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES.violet)}>
          <Activity aria-hidden="true" size={18} />
        </span>
        <h2 className={cn('text-sm sm:text-base', heading)}>Workspace insights</h2>
      </div>
      <div className="dashboard-insights grid gap-2 sm:gap-3">
        {items.map(({ label, value, detail, progress, icon: Icon, tone, to }) => {
          const content = (
            <>
              <dt className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:gap-2 sm:text-sm">
                <span className={cn(iconBox, 'h-7 w-7 sm:h-8 sm:w-8', TONES[tone])}>
                  <Icon aria-hidden="true" size={14} />
                </span>
                <span className="min-w-0 flex-1 leading-4">{label}</span>
                {to && <ArrowRight aria-hidden="true" size={11} className="shrink-0 text-zinc-400" />}
              </dt>
              <dd className={cn('mt-1.5 line-clamp-2 break-words text-xs tabular-nums leading-snug sm:mt-2 sm:text-base', heading)}>
                {value}
              </dd>
              {detail && <dd className={cn('mt-0.5 line-clamp-1 text-[10px] leading-4 sm:mt-1 sm:text-xs', muted)}>{detail}</dd>}
              {progress !== undefined && <dd className="mt-1.5 sm:mt-2"><ProgressBar value={progress} label={label} /></dd>}
            </>
          );
          return (
            <div key={label}
              className="dash-option min-w-0 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-700/60 dark:bg-zinc-900">
              {to ? (
                <Link to={to}
                  className="block h-full rounded-2xl p-2 transition-colors sm:p-3.5">
                  <dl>{content}</dl>
                </Link>
              ) : (
                <dl className="p-2 sm:p-3.5">{content}</dl>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).format(now);
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(now);
  const second = now.getSeconds();
  const minute = now.getMinutes() + second / 60;
  const hour = (now.getHours() % 12) + minute / 60;
  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
      <svg aria-hidden="true" viewBox="0 0 100 100" className="hidden h-20 w-20 shrink-0 sm:block">
        <circle cx="50" cy="50" r="47" className="fill-white stroke-zinc-200 dark:fill-zinc-900 dark:stroke-zinc-700" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, index) => (
          <line key={index} x1="50" y1="10" x2="50" y2={index % 3 === 0 ? 16 : 13} transform={`rotate(${index * 30} 50 50)`}
            className={index % 3 === 0 ? 'stroke-indigo-500 dark:stroke-indigo-400' : 'stroke-zinc-400 dark:stroke-zinc-500'}
            strokeWidth={index % 3 === 0 ? 2 : 1.5} strokeLinecap="round" />
        ))}
        <line x1="50" y1="54" x2="50" y2="29" transform={`rotate(${hour * 30} 50 50)`} className="stroke-zinc-900 dark:stroke-white" strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="55" x2="50" y2="19" transform={`rotate(${minute * 6} 50 50)`} className="stroke-zinc-700 dark:stroke-zinc-200" strokeWidth="2.75" strokeLinecap="round" />
        <line x1="50" y1="60" x2="50" y2="16" transform={`rotate(${second * 6} 50 50)`} className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="50" cy="50" r="3" className="fill-indigo-600 dark:fill-indigo-400" />
      </svg>
      <div className="min-w-0">
        <p className={cn('text-[11px] font-medium sm:text-xs', muted)}>Local time</p>
        <time dateTime={now.toISOString()} className="mt-0.5 block text-base font-bold tabular-nums tracking-tight text-zinc-950 dark:text-white sm:mt-1 sm:text-2xl">
          {time}
        </time>
        <p className={cn('mt-0.5 text-[11px] leading-4 sm:mt-1 sm:text-sm', muted)}>{date}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Timer Card
------------------------------------------------------- */

const TIMER_MODES = [
  { id: 'focus', label: 'Focus', minutes: 25 },
  { id: 'short', label: 'Short break', minutes: 5 },
  { id: 'long', label: 'Long break', minutes: 15 },
];
const TIMER_PRESETS = [5, 15, 25, 45, 60];

function TimerCard() {
  const [mode, setMode] = useState('focus');
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sessionsToday, setSessionsToday] = useState(readTodayFocusCount);
  const endAtRef = useRef(0);

  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        setFinished(true);
        playBeep();
        if (mode === 'focus') {
          setSessionsToday((prev) => {
            const next = prev + 1;
            try {
              localStorage.setItem('rf-focus-sessions', JSON.stringify({ date: dayKey(new Date()), count: next }));
            } catch { /* ignore */ }
            return next;
          });
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, mode]);

  useEffect(() => {
    const original = document.title;
    if (running) document.title = `${formatTimer(remaining)} · Timer`;
    return () => { document.title = original; };
  }, [running, remaining]);

  const applyDuration = useCallback((totalSeconds) => {
    const safe = Math.min(999 * 60 + 59, Math.max(0, Math.floor(totalSeconds) || 0));
    setDuration(safe);
    setRemaining(safe);
    setRunning(false);
    setFinished(false);
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode.id);
    applyDuration(nextMode.minutes * 60);
  };

  const toggle = () => {
    if (running) { setRunning(false); return; }
    const start = remaining > 0 ? remaining : duration;
    if (start <= 0) return;
    setRemaining(start);
    setFinished(false);
    endAtRef.current = Date.now() + start * 1000;
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setFinished(false);
    setRemaining(duration);
  };

  const elapsedPercent = duration > 0 ? ((duration - remaining) / duration) * 100 : 0;
  const inputClass =
    'rounded-full h-10 w-full border border-zinc-200 bg-zinc-50 px-3 text-center text-sm font-medium tabular-nums text-zinc-950 outline-none transition-colors focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/15 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white sm:h-11';

  return (
    <SectionCard
      title="Timer"
      icon={TimerIcon}
      tone="violet"
      description="Track study and coding sprints."
      action={
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:bg-zinc-800 dark:text-indigo-400">
          {sessionsToday} session{sessionsToday === 1 ? '' : 's'} today
        </span>
      }
    >
      <div className="flex flex-col items-center">
        <div className="mb-3 flex flex-wrap justify-center gap-1.5">
          {TIMER_MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => switchMode(m)}
              className={cn(
                'px-3 py-1 text-xs font-semibold transition-colors',
                mode === m.id
                  ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ',
              )}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <TimerIcon size={15} className={ICON.sky} />
          <span className={cn('text-xs', muted)}>
            {finished ? 'Time is up' : running ? 'Running' : remaining === duration ? 'Ready' : 'Paused'}
          </span>
        </div>

        <p className={cn('mt-2 text-4xl font-bold tabular-nums tracking-tight text-zinc-950 dark:text-white sm:text-5xl', finished && 'animate-pulse')}
          role="timer">
          {formatTimer(remaining)}
        </p>

        <div className="mt-3 w-full sm:mt-4"><ProgressBar value={elapsedPercent} label="Timer progress" /></div>

        <div className="mt-4 flex w-full items-center gap-2 sm:mt-5">
          <button type="button" onClick={toggle} className={cn(primaryButton, 'flex-1')}>
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? 'Pause' : remaining < duration && remaining > 0 ? 'Resume' : 'Start'}
          </button>
          <button type="button" onClick={reset} className={secondaryButton} aria-label="Reset timer">
            <RotateCcw size={15} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        <div className="mt-4 w-full border-t border-zinc-100 pt-3 dark:border-zinc-700/60 sm:mt-5 sm:pt-4">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {TIMER_PRESETS.map((preset) => (
              <button key={preset} type="button" onClick={() => applyDuration(preset * 60)}
                className={cn(
                  'min-h-8 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors sm:min-h-9 sm:px-3.5 sm:py-1.5',
                  duration === preset * 60
                    ? 'border-[#BFC1C4] bg-[#DADBDD] text-zinc-900 dark:border-[#64676C] dark:bg-[#505359] dark:text-white'
                    : 'border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300 ',
                )}>
                {preset}m
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
            <label className="block">
              <span className={cn('mb-1 block text-xs', muted)}>Minutes</span>
              <input type="number" min={0} max={999} value={minutes} disabled={running}
                onChange={(e) => applyDuration(Number(e.target.value) * 60 + seconds)} className={inputClass} />
            </label>
            <label className="block">
              <span className={cn('mb-1 block text-xs', muted)}>Seconds</span>
              <input type="number" min={0} max={59} value={seconds} disabled={running}
                onChange={(e) => applyDuration(minutes * 60 + Math.min(59, Math.max(0, Number(e.target.value))))}
                className={inputClass} />
            </label>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

/* -------------------------------------------------------
   Calendar
------------------------------------------------------- */

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const WEEKDAYS_FULL = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function CalendarCard({ events }) {
  const today = startOfDay(new Date());
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(() => dayKey(today));

  const eventsByDay = useMemo(() => {
    const map = new Map();
    events.forEach((event) => {
      const date = toDate(event.deadline);
      if (!date) return;
      const key = dayKey(date);
      map.set(key, [...(map.get(key) || []), event]);
    });
    return map;
  }, [events]);

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return { date, key: dayKey(date), inMonth: date.getMonth() === cursor.getMonth() };
    });
  }, [cursor]);

  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(cursor);
  const todayKey = dayKey(today);
  const selectedEvents = eventsByDay.get(selected) || [];
  const shiftMonth = (delta) => setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  const goToday = () => { setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(todayKey); };

  const navButton =
    'flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:h-9 sm:w-9';

  return (
    <SectionCard
      title="Calendar"
      icon={CalendarDays}
      tone="sky"
      description="Deadlines are marked with a dot."
      action={
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" onClick={goToday} className={cn(secondaryButton, 'min-h-8 px-2.5 text-xs sm:min-h-9 sm:px-3')}>
            Today
          </button>
          <button type="button" onClick={() => shiftMonth(-1)} className={navButton} aria-label="Previous month">
            <ChevronLeft size={15} />
          </button>
          <button type="button" onClick={() => shiftMonth(1)} className={navButton} aria-label="Next month">
            <ChevronRight size={15} />
          </button>
        </div>
      }
    >
      <p className={cn('mb-2 text-xs sm:mb-3 sm:text-sm', heading)}>{monthLabel}</p>

      <div className="grid grid-cols-7 gap-0.5 text-center sm:gap-1">
        {WEEKDAYS.map((day, i) => (
          <span key={`${day}-${i}`} className={cn('pb-1.5 text-[10px] font-medium sm:pb-2 sm:text-xs', muted)}>
            <span className="sm:hidden">{day}</span>
            <span className="hidden sm:inline">{WEEKDAYS_FULL[i]}</span>
          </span>
        ))}
        {cells.map(({ date, key, inMonth }) => {
          const count = eventsByDay.get(key)?.length || 0;
          const isToday = key === todayKey;
          const isSelected = key === selected;
          return (
            <button key={key} type="button" onClick={() => setSelected(key)}
              aria-label={`${date.toDateString()}${count ? `, ${count} deadline${count === 1 ? '' : 's'}` : ''}`}
              aria-pressed={isSelected}
              className={cn(
                'relative flex aspect-square min-h-8 flex-col items-center justify-center rounded-full text-xs tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 sm:min-h-9 sm:text-sm',
                isToday
                  ? 'bg-[#DADBDD] font-semibold text-zinc-900 dark:bg-[#505359] dark:text-white'
                  : isSelected
                    ? 'bg-zinc-100 font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-white'
                    : inMonth
                      ? 'text-zinc-800 dark:text-zinc-200 '
                      : 'text-zinc-300 dark:text-zinc-600 ',
              )}>
              {date.getDate()}
              {count > 0 && (
                <span className={cn('absolute bottom-1 h-1 w-1 rounded-full sm:bottom-1.5',
                  isToday ? 'bg-zinc-600 dark:bg-zinc-200' : 'bg-zinc-600 dark:bg-zinc-400')} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-700/60 sm:mt-4 sm:pt-4">
        <p className={cn('text-xs', muted)}>
          {formatDate(selected)} · {selectedEvents.length} deadline{selectedEvents.length === 1 ? '' : 's'}
        </p>
        {selectedEvents.length ? (
          <ul className="mt-2 space-y-1.5 sm:mt-3 sm:space-y-2">
            {selectedEvents.map((event, index) => (
              <li key={`${event.kind}-${event.title}-${index}`}
                className="dash-option flex items-center gap-2 rounded-2xl border border-zinc-200 px-2.5 py-1.5 dark:border-zinc-700/60 sm:gap-3 sm:px-3 sm:py-2">
                <div className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', event.kind === 'project' ? TONES.violet : TONES.amber)}>
                  {event.kind === 'project' ? <FolderKanban size={15} /> : <ClipboardList size={15} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-zinc-950 dark:text-white sm:text-sm">{event.title}</p>
                  <p className={cn('text-[10px] capitalize sm:text-xs', muted)}>{event.kind}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={cn('mt-2 text-xs sm:mt-3 sm:text-sm', muted)}>No deadlines on this day.</p>
        )}
      </div>
    </SectionCard>
  );
}

/* -------------------------------------------------------
   Next Deadline / Breakdown / ProjectCard / TaskRow
------------------------------------------------------- */

function NextDeadlineCard({ item, timeline = [] }) {
  return (
    <SectionCard title="Upcoming deadlines" icon={Flag} tone="amber" description="Closest project & task due dates.">
      {item ? (
        <div className="space-y-3">
          <div className="flex items-start gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700/60 dark:bg-zinc-800/60 sm:gap-3">
            <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES.amber)}>
              <Flag size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words text-sm font-semibold text-zinc-950 dark:text-white">
                {item.title}
              </p>
              <p className={cn('mt-0.5 text-xs capitalize', muted)}>Next up · {item.kind}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className={cn('inline-flex items-center gap-1.5', muted)}>
                  <CalendarDays size={13} className={ICON.sky} />
                  {formatDate(item.deadline)}
                </span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-semibold text-amber-600 dark:bg-zinc-800 dark:text-amber-400">
                  {getDeadlineLabel(item.deadline)}
                </span>
              </div>
            </div>
          </div>

          {timeline.length > 1 && (
            <ul className="space-y-1.5">
              {timeline.slice(1, 4).map((ev, idx) => {
                const diff = daysFromToday(ev.deadline);
                const overdue = diff !== null && diff < 0;
                return (
                  <li key={`${ev.kind}-${ev.title}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-xs dark:border-zinc-700/60">
                    <span className="min-w-0 truncate font-medium text-zinc-800 dark:text-zinc-200">{ev.title}</span>
                    <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      overdue ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' : TONES.neutral)}>
                      {getDeadlineLabel(ev.deadline)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <EmptyState icon={CheckCircle2} tone="emerald" title="Nothing due"
          description="No upcoming deadlines in your tasks or projects." />
      )}
    </SectionCard>
  );
}

function Breakdown({ items, total, emptyLabel }) {
  if (!total) return <p className={cn('text-sm', muted)}>{emptyLabel}</p>;
  return (
    <div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        {items.filter((item) => item.count > 0).map((item) => (
          <div key={item.label} className={item.shade} style={{ width: `${(item.count / total) * 100}%` }}
            title={`${item.label}: ${item.count}`} />
        ))}
      </div>
      <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-center justify-between gap-2 text-sm sm:gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className={cn('h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5', item.dot || item.shade)} />
              <span className={cn('truncate', muted)}>{item.label}</span>
            </span>
            <span className="font-semibold text-zinc-950 dark:text-white">
              {item.count}
              <span className={cn('ml-1.5 text-xs font-normal', muted)}>{Math.round((item.count / total) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectCard({ project }) {
  const title = getProjectTitle(project);
  const description = project?.description || project?.summary || 'Manage your milestones, documentation and project progress.';
  const progress = getProgress(project);
  const deadline = getProjectDeadline(project);
  const deadlineLabel = getDeadlineLabel(deadline);
  const projectId = project?.id || project?.project_id;

  return (
    <article className={cn(card, 'flex min-w-0 flex-col p-3.5 sm:p-4')}>
      <div className="flex items-start gap-2.5 sm:gap-3">
        <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11', TONES.violet)}>
          <FolderKanban size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 break-words text-sm font-bold text-zinc-950 dark:text-white">
            {title}
          </h3>
          <p className={cn('mt-0.5 line-clamp-2 text-xs leading-5', muted)}>{description}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:mt-4">
        <StatusPill status={getProjectStatus(project)} />
        <span className="text-xs font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">{progress}%</span>
      </div>

      <div className="mt-2"><ProgressBar value={progress} label={`${title} completion`} /></div>

      {deadline && (
        <div className={cn('mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs', muted)}>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={13} className={ICON.sky} />
            {formatDate(deadline)}
          </span>
          {deadlineLabel && <span className="font-medium text-zinc-800 dark:text-zinc-200">{deadlineLabel}</span>}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-zinc-700/60 sm:mt-4 sm:pt-3">
        {projectId ? (
          <Link to={`/app/projects/${projectId}`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-zinc-100 px-3 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 ">
            Open workspace <ArrowRight size={13} aria-hidden="true" />
          </Link>
        ) : (
          <span className={cn('text-xs', muted)}>Project details</span>
        )}
      </div>
    </article>
  );
}

function TaskRow({ task }) {
  const deadline = getTaskDeadline(task);
  const deadlineLabel = getDeadlineLabel(deadline);
  const diff = daysFromToday(deadline);
  const isOverdue = !isCompletedStatus(getTaskStatus(task)) && diff !== null && diff < 0;

  return (
    <div className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0 sm:gap-3 sm:py-3">
      <div className={cn(iconBox, 'mt-0.5 h-9 w-9 sm:h-10 sm:w-10', isOverdue ? TONES.red : TONES.amber)}>
        <ClipboardList size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 break-words text-sm font-medium text-zinc-800 dark:text-zinc-200">
          {getTaskTitle(task)}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 sm:mt-2">
          <StatusPill status={getTaskStatus(task)} />
          {deadline && <span className={cn('text-xs', muted)}>{formatDate(deadline)}</span>}
        </div>
        {deadlineLabel && (
          <p className={cn('mt-1 text-xs font-medium sm:mt-1.5',
            isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-700 dark:text-zinc-300')}>
            {deadlineLabel}
          </p>
        )}
      </div>
    </div>
  );
}

function SpotlightMetric({ label, value, sub, icon: Icon, tone = 'neutral', className }) {
  return (
    <div className={cn(card, 'flex min-w-0 items-center gap-2 p-2.5 sm:gap-3 sm:p-3.5', className)}>
      <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES[tone])}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className={cn('text-xs font-medium', muted)}>{label}</p>
        <p className="line-clamp-1 text-sm font-bold tabular-nums text-zinc-950 dark:text-white">
          {value}
          {sub ? <span className={cn('ml-1.5 text-xs font-normal', muted)}>{sub}</span> : null}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Auto-refresh dropdown
------------------------------------------------------- */

const AUTO_REFRESH_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 15_000, label: '15s' },
  { value: 30_000, label: '30s' },
  { value: 60_000, label: '1 min' },
  { value: 5 * 60_000, label: '5 min' },
];

function AutoRefreshSelect({ value, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function close(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const current = AUTO_REFRESH_OPTIONS.find((option) => option.value === value) || AUTO_REFRESH_OPTIONS[0];

  return (
    <div ref={rootRef} className="relative">
      <button type="button" onClick={() => setOpen((prev) => !prev)} disabled={disabled}
        aria-haspopup="listbox" aria-expanded={open}
        className={cn(secondaryButton, 'min-h-11',
          value > 0 && 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200')}
        title="Auto-refresh interval">
        <Clock size={15} />
        <span className="hidden sm:inline">Auto:</span> {current.label}
      </button>
      {open && (
        <ul role="listbox"
          className={cn(card, 'dash-option absolute right-0 top-full z-40 mt-2 w-40 overflow-hidden shadow-lg')}>
          {AUTO_REFRESH_OPTIONS.map((option) => (
            <li key={option.value}>
              <button type="button" role="option" aria-selected={option.value === value}
                onClick={() => { onChange(option.value); setOpen(false); }}
                className={cn('flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                  option.value === value
                    ? 'bg-[#DADBDD] font-semibold text-zinc-900 dark:bg-[#505359] dark:text-white'
                    : '')}>
                {option.label}
                {option.value === value && <CheckCircle2 size={14} className="text-zinc-700 dark:text-zinc-300" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Main dashboard
------------------------------------------------------- */

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function Dashboard() {
  const pageRef = useRef(null);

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

  const [autoRefreshMs, setAutoRefreshMs] = useState(0);
  const [projectFilter, setProjectFilter] = useState('all');
  const [projectSearch, setProjectSearch] = useState('');
  const [taskTab, setTaskTab] = useState('open');

  const { data: departments = [] } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    staleTime: 60_000,
  });

  const queryOptions = {
    retry: 1,
    refetchOnWindowFocus: true,
    refetchInterval: autoRefreshMs > 0 ? autoRefreshMs : false,
  };

  const profileQuery = useQuery({ queryKey: ['student-dashboard-profile'], queryFn: () => api.getMe(), ...queryOptions });
  const projectsQuery = useQuery({ queryKey: ['student-dashboard-projects'], queryFn: () => api.listProjects(), ...queryOptions });
  const tasksQuery = useQuery({ queryKey: ['student-dashboard-tasks'], queryFn: () => api.listMyTasks(), ...queryOptions });
  const notificationsQuery = useQuery({ queryKey: ['student-dashboard-notifications'], queryFn: () => api.listNotifications(), ...queryOptions });
  const invitationsQuery = useQuery({ queryKey: ['student-dashboard-invitations'], queryFn: () => api.listMyInvitations(), ...queryOptions });

  const profile = useMemo(() => {
    const data = profileQuery.data;
    if (!data || typeof data !== 'object') return {};
    return data.profile || data.user || data.data?.profile || data.data?.user || data.data || data;
  }, [profileQuery.data]);

  const projects = useMemo(() => getArray(projectsQuery.data, ['projects']), [projectsQuery.data]);
  const tasks = useMemo(() => getArray(tasksQuery.data, ['tasks', 'myTasks', 'submissions']), [tasksQuery.data]);
  const notifications = useMemo(() => getArray(notificationsQuery.data, ['notifications']), [notificationsQuery.data]);
  const invitations = useMemo(() => getArray(invitationsQuery.data, ['invitations']), [invitationsQuery.data]);

  const activeProjects = useMemo(() => projects.filter((p) => !isInactiveProject(getProjectStatus(p))), [projects]);
  const completedProjects = useMemo(() => projects.filter((p) => isCompletedStatus(getProjectStatus(p))), [projects]);
  const pendingTasks = useMemo(() => tasks.filter((t) => !isCompletedStatus(getTaskStatus(t))), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => isCompletedStatus(getTaskStatus(t))), [tasks]);
  const unreadNotifications = useMemo(() => notifications.filter(isUnreadNotification), [notifications]);

  const pendingInvitations = useMemo(
    () => invitations.filter((inv) => {
      const status = normalizeStatus(inv?.status, 'pending');
      return !['accepted', 'rejected', 'declined', 'cancelled', 'expired'].includes(status);
    }),
    [invitations],
  );

  const overallProgress = useMemo(() => {
    if (!projects.length) return 0;
    return Math.round(projects.reduce((sum, p) => sum + getProgress(p), 0) / projects.length);
  }, [projects]);

  const taskCompletionRate = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const allDeadlines = useMemo(() => {
    const fromTasks = tasks.map((t) => ({
      kind: 'task', title: getTaskTitle(t), deadline: getTaskDeadline(t), done: isCompletedStatus(getTaskStatus(t)),
    }));
    const fromProjects = projects.map((p) => ({
      kind: 'project', title: getProjectTitle(p), deadline: getProjectDeadline(p), done: isInactiveProject(getProjectStatus(p)),
    }));
    return [...fromTasks, ...fromProjects].filter((i) => toDate(i.deadline));
  }, [tasks, projects]);

  const openDeadlines = useMemo(() => allDeadlines.filter((i) => !i.done), [allDeadlines]);
  const overdueCount = useMemo(() => openDeadlines.filter((i) => daysFromToday(i.deadline) < 0).length, [openDeadlines]);
  const dueThisWeek = useMemo(
    () => openDeadlines.filter((i) => { const d = daysFromToday(i.deadline); return d >= 0 && d <= 6; }).length,
    [openDeadlines],
  );

  const sortedOpenDeadlines = useMemo(() => sortByDateAscending(openDeadlines, (i) => i.deadline), [openDeadlines]);

  const nextDeadline = useMemo(
    () => sortByDateAscending(openDeadlines.filter((i) => daysFromToday(i.deadline) >= 0), (i) => i.deadline)[0] || null,
    [openDeadlines],
  );

  const focusScore = useMemo(() => {
    const parts = [overallProgress, taskCompletionRate];
    if (overdueCount === 0) parts.push(100);
    else parts.push(Math.max(0, 100 - overdueCount * 15));
    return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
  }, [overallProgress, taskCompletionRate, overdueCount]);

  const weekStrip = useMemo(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const key = dayKey(d);
      const count = openDeadlines.filter((ev) => {
        const ed = toDate(ev.deadline);
        return ed && dayKey(startOfDay(ed)) === key;
      }).length;
      const label = new Intl.DateTimeFormat('en-IN', { weekday: 'narrow' }).format(d);
      return { key, label, dayNum: d.getDate(), count, isToday: i === 0 };
    });
  }, [openDeadlines]);

  const projectBreakdown = useMemo(() => {
    const count = (list) => projects.filter((p) => list.includes(getProjectStatus(p))).length;
    const inProgress = count(['in progress', 'active', 'ongoing', 'draft']);
    const review = count(['pending', 'under review', 'submitted', 'awaiting approval']);
    const done = completedProjects.length;
    return [
      { label: 'In progress', count: inProgress, shade: 'bg-sky-500 dark:bg-sky-400', dot: 'bg-sky-500' },
      { label: 'Under review', count: review, shade: 'bg-violet-500 dark:bg-violet-400', dot: 'bg-violet-500' },
      { label: 'Completed', count: done, shade: 'bg-emerald-500 dark:bg-emerald-400', dot: 'bg-emerald-500' },
      { label: 'Other', count: Math.max(0, projects.length - inProgress - review - done), shade: 'bg-zinc-300 dark:bg-zinc-600', dot: 'bg-zinc-400' },
    ];
  }, [projects, completedProjects]);

  const taskBreakdown = useMemo(() => {
    const overdue = pendingTasks.filter((t) => { const d = daysFromToday(getTaskDeadline(t)); return d !== null && d < 0; }).length;
    const review = pendingTasks.filter((t) => ['under review', 'submitted', 'awaiting approval'].includes(getTaskStatus(t))).length;
    return [
      { label: 'Completed', count: completedTasks.length, shade: 'bg-emerald-500 dark:bg-emerald-400', dot: 'bg-emerald-500' },
      { label: 'Under review', count: review, shade: 'bg-violet-500 dark:bg-violet-400', dot: 'bg-violet-500' },
      { label: 'Overdue', count: overdue, shade: 'bg-rose-500 dark:bg-rose-400', dot: 'bg-rose-500' },
      { label: 'Open', count: Math.max(0, pendingTasks.length - overdue - review), shade: 'bg-amber-400 dark:bg-amber-300', dot: 'bg-amber-400' },
    ];
  }, [pendingTasks, completedTasks]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    return sortByRecent(projects)
      .filter((project) => {
        const status = getProjectStatus(project);
        if (projectFilter === 'active' && isInactiveProject(status)) return false;
        if (projectFilter === 'review' && !['pending', 'under review', 'in review', 'submitted', 'awaiting approval'].includes(status)) return false;
        if (projectFilter === 'completed' && !isCompletedStatus(status)) return false;
        if (!q) return true;
        return getProjectTitle(project).toLowerCase().includes(q);
      })
      .slice(0, 4);
  }, [projects, projectFilter, projectSearch]);

  const displayedTasks = useMemo(() => {
    if (taskTab === 'completed') return sortByRecent(completedTasks).slice(0, 5);
    if (taskTab === 'overdue') {
      return sortByDateAscending(
        pendingTasks.filter((t) => { const d = daysFromToday(getTaskDeadline(t)); return d !== null && d < 0; }),
        getTaskDeadline,
      ).slice(0, 5);
    }
    return sortByDateAscending(pendingTasks, getTaskDeadline).slice(0, 5);
  }, [pendingTasks, completedTasks, taskTab]);

  const isLoading = profileQuery.isLoading || projectsQuery.isLoading || tasksQuery.isLoading;
  const dashboardError = projectsQuery.error || tasksQuery.error;
  const isRefreshing =
    profileQuery.isFetching || projectsQuery.isFetching || tasksQuery.isFetching ||
    notificationsQuery.isFetching || invitationsQuery.isFetching;

  const refetchAll = () => {
    profileQuery.refetch();
    projectsQuery.refetch();
    tasksQuery.refetch();
    notificationsQuery.refetch();
    invitationsQuery.refetch();
  };

  const displayName = String(profile?.full_name || profile?.name || profile?.username || 'Student');
  const firstName = displayName.trim().split(/\s+/)[0] || 'Student';
  const email = profile?.email || profile?.user?.email || '';
  const branchCode = profile?.branch || '';
  const department = departments.find(({ code }) => code?.trim().toUpperCase() === branchCode.trim().toUpperCase());
  const branch = department?.name ? `${department.name} (${department.code})` : branchCode || profile?.department || profile?.course || '';
  const academicYear = profile?.academic_year || '';
  const sessionYear = profile?.session_year || profile?.academic_session || '';

  if (isLoading) {
    return (
      <div ref={pageRef} className="student-dashboard w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8"
        aria-busy="true" aria-label="Loading dashboard">
        <style>{dashboardStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
        </div>
        <div className="space-y-2 sm:space-y-3">
          <div className="h-8 w-52 max-w-full animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800 sm:h-9 sm:w-64" />
          <div className="h-3 w-64 max-w-full animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800 sm:h-4 sm:w-80" />
        </div>
        <LoadingState />
      </div>
    );
  }

  if (dashboardError && projects.length === 0 && tasks.length === 0) {
    return (
      <div ref={pageRef} className="student-dashboard w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{dashboardStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
        </div>
        <ErrorState error={dashboardError} onRetry={refetchAll} />
      </div>
    );
  }

  const projectDataReady = projectsQuery.isSuccess;
  const taskDataReady = tasksQuery.isSuccess;
  const deadlineDataReady = projectDataReady && taskDataReady;
  const busiestDay = weekStrip.reduce((busiest, day) => (day.count > busiest.count ? day : busiest), weekStrip[0]);
  const oldestOverdue = sortByDateAscending(
    openDeadlines.filter((item) => daysFromToday(item.deadline) < 0),
    (item) => item.deadline,
  )[0];
  const leadProject = activeProjects.reduce(
    (best, project) => (!best || getProgress(project) > getProgress(best) ? project : best),
    null,
  );
  const leadId = leadProject?.id || leadProject?.project_id;
  const readRate = notifications.length
    ? Math.round(((notifications.length - unreadNotifications.length) / notifications.length) * 100)
    : null;

  const insightItems = [
    { label: 'Projects without deadlines', value: projectDataReady ? activeProjects.filter((project) => !toDate(getProjectDeadline(project))).length : 'Unavailable', icon: Flag, tone: 'amber', to: '/app/projects' },
    { label: 'Due tomorrow', value: deadlineDataReady ? openDeadlines.filter((item) => daysFromToday(item.deadline) === 1).length : 'Unavailable', icon: CalendarDays, tone: 'sky' },
    { label: 'Tasks completed', value: taskDataReady ? `${completedTasks.length} of ${tasks.length}` : 'Unavailable', progress: taskDataReady && tasks.length ? taskCompletionRate : undefined, icon: CheckCircle2, tone: 'emerald', to: '/app/tasks' },
    { label: 'Pending invitations', value: invitationsQuery.isSuccess ? pendingInvitations.length : 'Unavailable', icon: Users, tone: 'violet', to: '/app/invitations' },
    { label: 'Due today', value: deadlineDataReady ? weekStrip[0].count : 'Unavailable', icon: CalendarDays, tone: 'sky' },
    { label: 'Overdue tasks', value: taskDataReady ? openDeadlines.filter((item) => item.kind === 'task' && daysFromToday(item.deadline) < 0).length : 'Unavailable', icon: AlertCircle, tone: 'red', to: '/app/tasks' },
    { label: 'Tasks without dates', value: taskDataReady ? pendingTasks.filter((task) => !toDate(getTaskDeadline(task))).length : 'Unavailable', icon: ClipboardList, tone: 'amber', to: '/app/tasks' },
    { label: 'Project drafts', value: projectDataReady ? projects.filter((project) => getProjectStatus(project) === 'draft').length : 'Unavailable', icon: FileText, tone: 'sky', to: '/app/projects' },
    { label: 'Under review', value: projectDataReady ? projects.filter((project) => ['under review', 'in review'].includes(getProjectStatus(project))).length : 'Unavailable', icon: Clock, tone: 'violet', to: '/app/projects' },
    { label: 'Awaiting members', value: projectDataReady ? projects.filter((project) => getProjectStatus(project) === 'awaiting members').length : 'Unavailable', icon: Users, tone: 'amber', to: '/app/projects' },
    { label: 'Notifications read', value: !notificationsQuery.isSuccess ? 'Unavailable' : readRate === null ? 'No notifications' : `${readRate}%`, progress: notificationsQuery.isSuccess ? (readRate ?? undefined) : undefined, icon: Bell, tone: 'violet', to: '/app/notifications' },
    { label: 'Busiest day', value: !deadlineDataReady ? 'Unavailable' : busiestDay.count ? `${busiestDay.label} ${busiestDay.dayNum}` : 'No deadlines', detail: deadlineDataReady && busiestDay.count ? `${busiestDay.count} due` : null, icon: Activity, tone: 'sky' },
    { label: 'Oldest overdue', value: !deadlineDataReady ? 'Unavailable' : oldestOverdue?.title || 'None', detail: deadlineDataReady && oldestOverdue ? formatDate(oldestOverdue.deadline) : null, icon: Flag, tone: 'red' },
    { label: 'Furthest along', value: !projectDataReady ? 'Unavailable' : leadProject ? getProjectTitle(leadProject) : 'No active projects', progress: projectDataReady && leadProject ? getProgress(leadProject) : undefined, detail: projectDataReady && leadProject ? `${getProgress(leadProject)}% complete` : null, icon: TrendingUp, tone: 'emerald', to: leadId ? `/app/projects/${leadId}` : undefined },
  ];

  const chip =
    'inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:px-3 sm:py-1.5';

  const renderProjectsPanel = () => (
    <SectionCard
      title="Recent projects"
      icon={FolderOpen}
      tone="sky"
      description="Filter and open your active project workspaces."
      action={
        <Link to="/app/projects" className={linkAction}>
          View all <ArrowRight size={13} />
        </Link>
      }
    >
      {projects.length > 0 && (
        <div className="mb-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'review', label: 'In Review' },
              { id: 'completed', label: 'Completed' },
            ].map((tab) => (
              <button key={tab.id} type="button" aria-pressed={projectFilter === tab.id} onClick={() => setProjectFilter(tab.id)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  projectFilter === tab.id
                    ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                    : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ',
                )}>
                {tab.label}
              </button>
            ))}
          </div>
          <label className="flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-full border border-zinc-300 bg-white px-3.5 text-zinc-950 focus-within:border-zinc-950 focus-within:ring-2 focus-within:ring-zinc-950/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:focus-within:border-white dark:focus-within:ring-white/20 sm:w-48">
            <Search size={16} className="pointer-events-none shrink-0" />
            <input
              type="search"
              value={projectSearch}
              onChange={(event) => setProjectSearch(event.target.value)}
              placeholder="Find project…"
              aria-label="Search projects"
              className="dashboard-search-input min-h-10 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm"
            />
          </label>
        </div>
      )}

      {filteredProjects.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredProjects.map((project) => <ProjectCard key={project.id || project.project_id} project={project} />)}
        </div>
      ) : (
        <EmptyState icon={FolderOpen} title={projects.length ? 'No matching projects' : 'No projects yet'}
          description={projects.length ? 'Try changing the filter or search term.' : 'Create your first project to get started.'} />
      )}
    </SectionCard>
  );

  const renderTasksPanel = () => (
    <SectionCard
      title="Your tasks"
      icon={ClipboardList}
      tone="amber"
      description="Recent work and upcoming due dates."
      action={
        <Link to="/app/tasks" className={linkAction}>
          View all <ArrowRight size={13} />
        </Link>
      }
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {[
          { id: 'open', label: 'Open' },
          { id: 'overdue', label: 'Overdue' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button key={tab.id} type="button" onClick={() => setTaskTab(tab.id)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
              taskTab === tab.id
                ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ',
            )}>
            {tab.label}
          </button>
        ))}
      </div>
      {displayedTasks.length > 0 ? (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
          {displayedTasks.map((task, i) => <TaskRow key={task.id || i} task={task} />)}
        </div>
      ) : (
        <EmptyState icon={ClipboardList} title="No tasks here"
          description="Tasks assigned to you will show up in this list." />
      )}
    </SectionCard>
  );

  return (
    <div ref={pageRef} className="student-dashboard w-full min-w-0 space-y-3.5 pb-6 sm:space-y-5 sm:pb-8">
      <style>{dashboardStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
      </div>

      {/* Header card */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 ring-2 ring-white dark:ring-zinc-800 sm:h-14 sm:w-14', TONES.violet)}>
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={displayName} className="h-full w-full rounded-full object-cover" />
              ) : (
                <span className="text-sm font-bold sm:text-base">{getInitials(displayName)}</span>
              )}
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                {getGreeting()}, {firstName}
              </h1>
              <p className={cn('mt-0.5 max-w-2xl text-xs leading-5 sm:mt-1 sm:text-sm sm:leading-6', muted)}>
                {overdueCount
                  ? `${overdueCount} item${overdueCount === 1 ? ' is' : 's are'} overdue.`
                  : dueThisWeek
                    ? `${dueThisWeek} deadline${dueThisWeek === 1 ? '' : 's'} in the next 7 days.`
                    : 'No deadlines in the next 7 days.'}
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:flex-wrap">
            <div className="hidden lg:block">
              <AutoRefreshSelect value={autoRefreshMs} onChange={setAutoRefreshMs} disabled={isRefreshing && autoRefreshMs === 0} />
            </div>
            <Link to="/app/projects/join" className={cn(secondaryButton, 'w-full sm:w-auto')}>
              <Hash size={15} className={ICON.sky} />
              Join ID
            </Link>
            <button type="button" onClick={refetchAll} disabled={isRefreshing} className={cn(secondaryButton, 'w-full sm:w-auto')}>
              <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/app/projects/new" className={cn(primaryButton, 'w-full sm:w-auto')}>
              <Plus size={15} />
              New project
            </Link>
          </div>
        </div>

        {(branch || academicYear || sessionYear) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-4 sm:gap-2">
            {branch && (
              <span className={cn(chip, 'max-w-full whitespace-normal')}>
                <GraduationCap size={13} className={cn(ICON.violet, 'shrink-0')} />
                <span className="min-w-0 break-words">{branch}</span>
              </span>
            )}
            {academicYear && (
              <span className={chip}>
                <CalendarDays size={13} className={ICON.sky} />
                {academicYear}
              </span>
            )}
            {sessionYear && (
              <span className={chip}>
                <CalendarDays size={13} aria-hidden="true" className={ICON.sky} />
                Session {sessionYear}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Clock + Quick Profile/Settings Strip */}
      <section className={cn(card, 'flex flex-wrap items-center justify-between gap-3 p-3.5 sm:gap-4 sm:p-5')}>
        <LiveClock />
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/app/profile" className={cn(secondaryButton, 'min-h-10 px-3 text-xs sm:px-4 sm:text-sm')}>
            <UserRound size={15} className={ICON.sky} />
            Profile
          </Link>
          <Link to="/app/settings" className={cn(secondaryButton, 'min-h-10 px-3 text-xs sm:px-4 sm:text-sm')}>
            <Settings size={15} className={ICON.violet} />
            Settings
          </Link>
        </div>
      </section>

      {dashboardError && (
        <div className={cn(card, 'flex items-start gap-2 border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10')}>
          <AlertCircle size={16} className={cn('mt-0.5 shrink-0', ICON.amber)} />
          <p className={cn('min-w-0 flex-1', muted)}>
            Some project or task data could not be loaded. Displayed information may be incomplete.
          </p>
          <button type="button" onClick={refetchAll} className="shrink-0 px-1 text-xs font-semibold text-zinc-700 underline underline-offset-2 dark:text-zinc-300">
            Retry
          </button>
        </div>
      )}

      {overdueCount > 0 && (
        <div className={cn(card, 'flex flex-col gap-2.5 border-amber-200 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4')}>
          <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
            <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES.amber)}>
              <Flag size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                {overdueCount} overdue item{overdueCount === 1 ? '' : 's'} need attention
              </p>
              <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                Clear these before starting new work so deadlines stay under control.
              </p>
            </div>
          </div>
          <Link to="/app/tasks" className={cn(secondaryButton, 'shrink-0')}>
            Review tasks <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Snapshot metrics */}
      <section className="dashboard-metrics">
        <SpotlightMetric label="Focus" value={focusScore} sub="/ 100" icon={TrendingUp} tone="violet" />
        <SpotlightMetric label="Active" value={activeProjects.length} sub="projects" icon={FolderKanban} tone="sky" />
        <SpotlightMetric label="Open tasks" value={pendingTasks.length} icon={ClipboardList} tone="amber" />
        <SpotlightMetric label="Next due" value={nextDeadline ? getDeadlineLabel(nextDeadline.deadline) || '—' : 'None'} icon={CalendarDays} tone="emerald" />
      </section>

      {/* Primary KPI Stats — HIDDEN on mobile/tablet, visible on desktop */}
      <section className="dashboard-stats">
        <StatCard label="Total projects" value={projects.length} description={`${activeProjects.length} currently active`} icon={FolderKanban} tone="sky" />
        <StatCard label="Completed projects" value={completedProjects.length} description={projects.length ? `${Math.round((completedProjects.length / projects.length) * 100)}% of all projects` : 'Projects marked complete'} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Pending tasks" value={pendingTasks.length} description={overdueCount ? `${overdueCount} overdue` : `${dueThisWeek} due this week`} icon={ClipboardList} tone="amber" />
        <StatCard label="Unread notifications" value={unreadNotifications.length} description={pendingInvitations.length ? `${pendingInvitations.length} pending invitation${pendingInvitations.length === 1 ? '' : 's'}` : 'You are up to date'} icon={Bell} tone="violet" />
      </section>

      {/* Workspace insights — hidden on mobile, visible on desktop */}
      <div className="dashboard-insights-section">
        <WorkspaceInsights items={insightItems} />
      </div>

      {/* Mobile-only reordered block: Timer, Calendar, Projects, Tasks */}
      <div className="dashboard-mobile-reorder space-y-3">
        <TimerCard />
        <CalendarCard events={openDeadlines} />
        {renderProjectsPanel()}
        {renderTasksPanel()}
      </div>

      {/* Desktop: Focus + Week Strip */}
      <section className="hidden min-w-0 gap-3 sm:grid sm:gap-4 lg:grid-cols-2">
        <article className={cn(card, 'flex min-w-0 flex-col justify-between p-3.5 sm:p-5')}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className={cn(iconBox, 'mb-1.5 h-10 w-10 sm:mb-2 sm:h-11 sm:w-11', TONES.violet)}>
                <TrendingUp aria-hidden="true" size={20} />
              </span>
              <h2 className={cn('text-sm sm:text-base', heading)}>Focus score</h2>
            </div>
            <ProgressRing percent={focusScore} size={56} stroke={5} />
          </div>
          <p className={cn('mt-3 line-clamp-2 text-xs leading-5 sm:mt-4', muted)}>
            Based on project progress, task completion and overdue items.
          </p>
          <div className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
            <div>
              <div className="mb-1 flex justify-between gap-2 text-xs sm:mb-1.5">
                <span className={muted}>Average project progress</span>
                <span className={cn('tabular-nums', heading)}>{overallProgress}%</span>
              </div>
              <ProgressBar value={overallProgress} label="Average project progress" />
            </div>
            <div>
              <div className="mb-1 flex justify-between gap-2 text-xs sm:mb-1.5">
                <span className={muted}>Task completion</span>
                <span className={cn('tabular-nums', heading)}>{taskCompletionRate}%</span>
              </div>
              <ProgressBar value={taskCompletionRate} label="Task completion" />
            </div>
          </div>
        </article>

        <article className={cn(card, 'min-w-0 p-3.5 sm:p-5')}>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div>
              <h2 className={cn('text-sm sm:text-base', heading)}>This week</h2>
              <p className={cn('mt-0.5 text-xs', muted)}>Open deadlines by day</p>
            </div>
            <Link to="/app/tasks" className={linkAction}>
              Open tasks <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1 sm:mt-4 sm:gap-2">
            {weekStrip.map((day) => (
              <div key={day.key}
                className={cn(
                  'dash-option flex min-w-0 flex-col items-center border px-0.5 py-2 text-center sm:py-2.5',
                  day.isToday
                    ? 'border-[#BFC1C4] bg-[#DADBDD] text-zinc-900 dark:border-[#64676C] dark:bg-[#505359] dark:text-white'
                    : 'border-zinc-200 dark:border-zinc-700/60',
                )}>
                <span className={cn('text-[9px] font-medium sm:text-[10px]', day.isToday ? 'opacity-90' : muted)}>{day.label}</span>
                <span className="mt-0.5 text-xs font-semibold tabular-nums sm:mt-1 sm:text-sm">{day.dayNum}</span>
                <span className={cn(
                  'mt-1 h-1 w-1 rounded-full sm:mt-1.5 sm:h-1.5 sm:w-1.5',
                  day.count > 0
                    ? day.isToday ? 'bg-zinc-600 dark:bg-zinc-200' : 'bg-amber-500'
                    : day.isToday ? 'bg-white/40 dark:bg-zinc-950/40' : 'bg-zinc-200 dark:bg-zinc-700',
                )} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium sm:text-xs', TONES.violet)}>
              <CalendarDays aria-hidden="true" size={12} /> {dueThisWeek} due in 7 days
            </span>
            {overdueCount > 0 && (
              <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium sm:text-xs', TONES.red)}>
                <AlertCircle aria-hidden="true" size={12} /> {overdueCount} overdue
              </span>
            )}
          </div>
        </article>
      </section>

      {/* Desktop: Calendar + Timer + Deadlines */}
      <section className="hidden min-w-0 items-start gap-3 sm:grid sm:gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <CalendarCard events={openDeadlines} />
        <TimerCard />
        <div className="space-y-3 sm:space-y-5 lg:col-span-2 xl:col-span-1">
          <NextDeadlineCard item={nextDeadline || sortedOpenDeadlines[0]} timeline={sortedOpenDeadlines} />
          <SectionCard title="Research overview" icon={BookOpen} tone="violet" description="Progress across your work.">
            <div className="space-y-3 sm:space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className={muted}>Average project completion</span>
                  <span className={cn('font-semibold', heading)}>{overallProgress}%</span>
                </div>
                <ProgressBar value={overallProgress} label="Average project completion" barClass="bg-sky-500 dark:bg-sky-400" />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className={muted}>Tasks completed</span>
                  <span className={cn('font-semibold', heading)}>{completedTasks.length}/{tasks.length}</span>
                </div>
                <ProgressBar value={taskCompletionRate} label="Task completion" barClass="bg-emerald-500 dark:bg-emerald-400" />
              </div>
            </div>
          </SectionCard>
        </div>
      </section>

      {/* Status breakdowns (desktop) */}
      <section className="hidden min-w-0 gap-3 sm:grid sm:gap-5 lg:grid-cols-3">
        <SectionCard title="Project status" icon={FolderKanban} tone="sky" description="Where your projects stand.">
          <Breakdown items={projectBreakdown} total={projects.length} emptyLabel="Create a project to see its status here." />
        </SectionCard>
        <SectionCard title="Task status" icon={ClipboardList} tone="amber" description="How your tasks are distributed.">
          <Breakdown items={taskBreakdown} total={tasks.length} emptyLabel="Tasks assigned to you will show up here." />
        </SectionCard>
        <SectionCard title="Completion snapshot" icon={CheckCircle2} tone="emerald" description="Overall delivery health." className="hidden lg:block">
          <div className="space-y-4 sm:space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className={muted}>Projects done</span>
                <span className={cn('font-semibold tabular-nums', heading)}>{completedProjects.length}/{projects.length || 0}</span>
              </div>
              <ProgressBar value={projects.length ? Math.round((completedProjects.length / projects.length) * 100) : 0} label="Projects completed" barClass="bg-indigo-500 dark:bg-indigo-400" />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className={muted}>Tasks done</span>
                <span className={cn('font-semibold tabular-nums', heading)}>{completedTasks.length}/{tasks.length || 0}</span>
              </div>
              <ProgressBar value={taskCompletionRate} label="Tasks completed" barClass="bg-emerald-500 dark:bg-emerald-400" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="dash-option rounded-2xl bg-zinc-50 p-2.5 dark:bg-zinc-800/60 sm:p-3">
                <p className={cn('text-xs', muted)}>Overdue</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-zinc-950 dark:text-white">{overdueCount}</p>
              </div>
              <div className="dash-option rounded-2xl bg-zinc-50 p-2.5 dark:bg-zinc-800/60 sm:p-3">
                <p className={cn('text-xs', muted)}>Due in 7 days</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-zinc-950 dark:text-white">{dueThisWeek}</p>
              </div>
            </div>
          </div>
        </SectionCard>
      </section>

      {/* Desktop: Projects + Tasks */}
      <section className="hidden min-w-0 gap-3 sm:grid sm:gap-5 xl:grid-cols-2">
        {renderProjectsPanel()}
        {renderTasksPanel()}
      </section>
    </div>
  );
}