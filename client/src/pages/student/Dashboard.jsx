import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity, AlertCircle, ArrowRight, Bell, CalendarDays, CheckCircle2,
  ChevronLeft, ChevronRight, Clock, ClipboardList, FileText, FolderKanban,
  FolderOpen, Flag, GraduationCap, Loader2, LayoutDashboard, Pause, Play, Plus,
  RefreshCw, RotateCcw, Search, Timer as TimerIcon, Users, UserRound,
  Settings, TrendingUp, BookOpen, Hash,
} from './DashboardSolidIcons';

import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

const dashboardBreadcrumb = [{ label: 'Dashboard', icon: LayoutDashboard }];

/* -------------------------------------------------------
   Styles (Exact StudentGroupsPage Container & Responsive Rules)
------------------------------------------------------- */

const dashboardStyles = `
  :where(main, [role="main"]):has(.student-dashboard),
  :where(main, [role="main"]) :where(div, section, article):has(.student-dashboard),
  :where(div, section, article):has(> .student-dashboard) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.student-dashboard),
  :where(div, section, article):has(> .student-dashboard) {
    padding-block-start: 0 !important;
  }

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

  .student-dashboard button { border-radius: 9999px; }

  .student-dashboard :is(button, a, input:not(.dashboard-search-input)):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .student-dashboard .dashboard-search-input,
  .student-dashboard .dashboard-search-input:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }

  /* 2-col card grid inside container (Ditto .groups-grid) */
  .dash-grid-2 {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.875rem;
  }
  @container student-dashboard (min-width: 44rem) {
    .dash-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
  }

  /* Desktop-only KPI Stats (Ditto .groups-stats) */
  .dashboard-stats {
    display: none;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (min-width: 1024px) {
    .dashboard-stats { display: grid; }
  }

  /* Workspace insights grid (Desktop) */
  .dashboard-insights {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  @media (min-width: 1024px) {
    .dashboard-insights { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.875rem; }
  }
`;

/* -------------------------------------------------------
   Matte-Gray Surface Tokens (Ditto StudentGroupsPage)
------------------------------------------------------- */

const card =
  'dash-card min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-bold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'dash-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700/70 dark:text-zinc-200';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#334b64] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577394]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/70',
);

const pillButton = (selected) =>
  cn(
    buttonBase,
    'min-h-9 min-w-0 whitespace-nowrap border px-3.5 text-xs sm:min-h-10 sm:px-4 sm:text-sm',
    selected
      ? 'border-[#BFC1C4] bg-[#DADBDD] text-zinc-900 dark:border-[#64676C] dark:bg-[#505359] dark:text-white'
      : 'border-[#E0E1E3] bg-[#F1F1F2] text-zinc-700 hover:bg-zinc-200/70 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80',
  );

const linkAction =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-700/50 dark:text-zinc-200 dark:hover:bg-zinc-700';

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
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `${diff}d left`;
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
   Reusable Sub-components (Ditto StudentGroupsPage)
------------------------------------------------------- */

function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 py-2.5 text-sm">
      <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Icon size={15} className="shrink-0 text-zinc-400 dark:text-zinc-500" />
        {label}
      </span>
      <span className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-100">{children}</span>
    </div>
  );
}

function SectionCard({ title, description, action, children, className = '', icon: Icon }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col p-4 sm:p-5', className)}>
      <div className="mb-3.5 flex min-w-0 flex-wrap items-center justify-between gap-2.5 sm:mb-4">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-10 w-10')}>
              <Icon aria-hidden="true" size={18} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className={cn('text-sm sm:text-base', heading)}>{title}</h2>
            {description && (
              <p className={cn('mt-0.5 hidden text-xs leading-5 sm:block', muted)}>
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

function StatCard({ label, value, description, icon: Icon }) {
  return (
    <article className={cn(card, 'min-w-0 p-4 sm:p-5')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn('text-sm font-medium', muted)}>{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white">
            {value}
          </p>
        </div>
        <div className={cn(iconBox, 'h-11 w-11')}>
          <Icon aria-hidden="true" size={20} />
        </div>
      </div>
      {description && (
        <p className={cn('mt-2 text-xs leading-5 sm:text-sm', muted)}>{description}</p>
      )}
    </article>
  );
}

function ProgressRing({ percent, size = 56, stroke = 5 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Focus score out of 100"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-zinc-700" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          className="stroke-[#3D5875] transition-[stroke-dashoffset] duration-500 dark:stroke-[#6885A5]" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-zinc-950 dark:text-white">
        {percent}%
      </span>
    </div>
  );
}

function ProgressBar({ value, label, barClass = 'bg-[#3D5875] dark:bg-[#6885A5]' }) {
  const progress = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
      role="progressbar"
      aria-label={label || 'Progress'}
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300', barClass)}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function StatusPill({ status }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D5875] dark:bg-[#8FB0D3]" />
      <span className="truncate">{normalizeStatus(status)}</span>
    </span>
  );
}

function EmptyState({ icon: Icon = FolderOpen, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 px-4 py-8 text-center dark:border-zinc-700/60 sm:py-10">
      <div className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}>
        <Icon size={22} />
      </div>
      <h3 className={cn('mt-3 text-sm sm:text-base', heading)}>{title}</h3>
      <p className={cn('mt-1 max-w-sm text-xs leading-5 sm:text-sm', muted)}>{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3 sm:space-y-5" aria-busy="true" aria-label="Loading dashboard">
      <div className="dashboard-stats">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={cn(card, 'h-28 animate-pulse bg-zinc-100 dark:bg-zinc-800')} />
        ))}
      </div>
      <div className="dash-grid-2">
        {[1, 2].map((i) => (
          <div key={i} className={cn(card, 'h-56 animate-pulse bg-zinc-100 dark:bg-zinc-800 sm:h-64')} />
        ))}
      </div>
      <div className={cn(card, 'flex min-h-16 items-center justify-center gap-3 p-4')}>
        <Loader2 size={18} className="animate-spin text-zinc-400" />
        <span className={cn('text-sm', muted)}>Loading your workspace...</span>
      </div>
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <div className={cn(card, 'mx-auto max-w-xl p-6 text-center sm:p-8')}>
      <div className={cn(iconBox, 'mx-auto h-12 w-12 text-rose-600 dark:text-rose-400')}>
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
    <section className={cn(card, 'hidden p-5 lg:block')} aria-label="Workspace insights">
      <div className="mb-4 flex items-center gap-3">
        <span className={cn(iconBox, 'h-10 w-10')}>
          <Activity aria-hidden="true" size={18} />
        </span>
        <div>
          <h2 className={cn('text-base', heading)}>Workspace insights</h2>
          <p className={cn('text-xs', muted)}>Live metrics across your projects, tasks, and notifications.</p>
        </div>
      </div>
      <div className="dashboard-insights">
        {items.map(({ label, value, detail, progress, icon: Icon, to }) => {
          const content = (
            <>
              <dt className="flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span className={cn(iconBox, 'h-7 w-7')}>
                  <Icon aria-hidden="true" size={14} />
                </span>
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {to && <ArrowRight aria-hidden="true" size={12} className="shrink-0 text-zinc-400" />}
              </dt>
              <dd className={cn('mt-2 line-clamp-1 break-words text-base tabular-nums', heading)}>
                {value}
              </dd>
              {detail && <dd className={cn('mt-0.5 line-clamp-1 text-xs', muted)}>{detail}</dd>}
              {progress !== undefined && <dd className="mt-2"><ProgressBar value={progress} label={label} /></dd>}
            </>
          );
          return (
            <div
              key={label}
              className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50/70 transition-colors hover:bg-zinc-100/70 dark:border-zinc-700/60 dark:bg-zinc-900/50 dark:hover:bg-zinc-900"
            >
              {to ? (
                <Link to={to} className="block h-full rounded-2xl p-3.5">
                  <dl>{content}</dl>
                </Link>
              ) : (
                <dl className="p-3.5">{content}</dl>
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
    <div className="flex items-center gap-4">
      <svg aria-hidden="true" viewBox="0 0 100 100" className="h-16 w-16 shrink-0">
        <circle cx="50" cy="50" r="47" className="fill-white stroke-zinc-200 dark:fill-zinc-900 dark:stroke-zinc-700" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, index) => (
          <line key={index} x1="50" y1="10" x2="50" y2={index % 3 === 0 ? 16 : 13} transform={`rotate(${index * 30} 50 50)`}
            className={index % 3 === 0 ? 'stroke-[#3D5875] dark:stroke-[#6885A5]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
            strokeWidth={index % 3 === 0 ? 2 : 1.5} strokeLinecap="round" />
        ))}
        <line x1="50" y1="54" x2="50" y2="29" transform={`rotate(${hour * 30} 50 50)`} className="stroke-zinc-900 dark:stroke-white" strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="55" x2="50" y2="19" transform={`rotate(${minute * 6} 50 50)`} className="stroke-zinc-700 dark:stroke-zinc-200" strokeWidth="2.75" strokeLinecap="round" />
        <line x1="50" y1="60" x2="50" y2="16" transform={`rotate(${second * 6} 50 50)`} className="stroke-[#3D5875] dark:stroke-[#6885A5]" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="50" cy="50" r="3" className="fill-[#3D5875] dark:fill-[#6885A5]" />
      </svg>
      <div className="min-w-0">
        <p className={cn('text-xs font-medium', muted)}>Local time</p>
        <time dateTime={now.toISOString()} className="mt-0.5 block text-xl font-bold tabular-nums tracking-tight text-zinc-950 dark:text-white">
          {time}
        </time>
        <p className={cn('mt-0.5 text-xs', muted)}>{date}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Timer Card (Desktop)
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
    'rounded-full h-10 w-full border border-zinc-200 bg-zinc-50 px-3 text-center text-sm font-medium tabular-nums text-zinc-950 outline-none transition-colors focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/15 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-white';

  return (
    <SectionCard
      title="Sprint timer"
      icon={TimerIcon}
      description="Track study and coding sprints."
      action={
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
          {sessionsToday} today
        </span>
      }
    >
      <div className="flex flex-col items-center">
        <div className="mb-3 flex flex-wrap justify-center gap-1.5">
          {TIMER_MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => switchMode(m)} className={pillButton(mode === m.id)}>
              {m.label}
            </button>
          ))}
        </div>

        <span className={cn('text-xs font-medium', muted)}>
          {finished ? 'Time is up' : running ? 'Running' : remaining === duration ? 'Ready' : 'Paused'}
        </span>

        <p
          className={cn(
            'mt-1.5 text-4xl font-bold tabular-nums tracking-tight text-zinc-950 dark:text-white sm:text-5xl',
            finished && 'animate-pulse',
          )}
          role="timer"
        >
          {formatTimer(remaining)}
        </p>

        <div className="mt-4 w-full"><ProgressBar value={elapsedPercent} label="Timer progress" /></div>

        <div className="mt-4 flex w-full items-center gap-2">
          <button type="button" onClick={toggle} className={cn(primaryButton, 'flex-1')}>
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? 'Pause' : remaining < duration && remaining > 0 ? 'Resume' : 'Start'}
          </button>
          <button type="button" onClick={reset} className={secondaryButton} aria-label="Reset timer">
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 w-full border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
          <div className="flex flex-wrap gap-1.5">
            {TIMER_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyDuration(preset * 60)}
                className={pillButton(duration === preset * 60)}
              >
                {preset}m
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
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
   Calendar Card (Desktop)
------------------------------------------------------- */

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
    'flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';

  return (
    <SectionCard
      title="Calendar"
      icon={CalendarDays}
      description="Deadlines are marked with a dot."
      action={
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={goToday} className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}>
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
      <p className={cn('mb-3 text-sm', heading)}>{monthLabel}</p>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS_FULL.map((day) => (
          <span key={day} className={cn('pb-1.5 text-xs font-medium', muted)}>
            {day}
          </span>
        ))}
        {cells.map(({ date, key, inMonth }) => {
          const count = eventsByDay.get(key)?.length || 0;
          const isToday = key === todayKey;
          const isSelected = key === selected;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              aria-label={`${date.toDateString()}${count ? `, ${count} deadline${count === 1 ? '' : 's'}` : ''}`}
              aria-pressed={isSelected}
              className={cn(
                'relative flex aspect-square min-h-9 flex-col items-center justify-center rounded-full text-sm tabular-nums transition-colors',
                isToday
                  ? 'bg-[#3D5875] font-semibold text-white dark:bg-[#4B6582]'
                  : isSelected
                    ? 'bg-[#DADBDD] font-semibold text-zinc-900 dark:bg-[#505359] dark:text-white'
                    : inMonth
                      ? 'text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-700/50'
                      : 'text-zinc-300 dark:text-zinc-600',
              )}
            >
              {date.getDate()}
              {count > 0 && (
                <span className={cn('absolute bottom-1.5 h-1 w-1 rounded-full', isToday ? 'bg-white' : 'bg-[#3D5875] dark:bg-[#8FB0D3]')} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
        <p className={cn('text-xs', muted)}>
          {formatDate(selected)} · {selectedEvents.length} deadline{selectedEvents.length === 1 ? '' : 's'}
        </p>
        {selectedEvents.length ? (
          <ul className="mt-2.5 space-y-2">
            {selectedEvents.map((event, index) => (
              <li
                key={`${event.kind}-${event.title}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700/60"
              >
                <div className={cn(iconBox, 'h-8 w-8')}>
                  {event.kind === 'project' ? <FolderKanban size={15} /> : <ClipboardList size={15} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">{event.title}</p>
                  <p className={cn('text-xs capitalize', muted)}>{event.kind}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={cn('mt-2 text-xs', muted)}>No deadlines on this day.</p>
        )}
      </div>
    </SectionCard>
  );
}

/* -------------------------------------------------------
   ProjectCard & TaskRow (Ditto GroupCard aesthetic)
------------------------------------------------------- */

function ProjectCard({ project }) {
  const title = getProjectTitle(project);
  const description = project?.description || project?.summary || 'Manage your milestones, documentation and project progress.';
  const progress = getProgress(project);
  const deadline = getProjectDeadline(project);
  const deadlineLabel = getDeadlineLabel(deadline);
  const projectId = project?.id || project?.project_id;
  const membersCount = project?.members_count || project?.team_size || project?.members?.length;

  return (
    <article className={cn(card, 'flex min-w-0 flex-col justify-between p-4 sm:p-5')}>
      <div>
        {/* Card Header: Icon + Title + Status Pill */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
              <FolderKanban size={19} />
            </div>
            <div className="min-w-0">
              <h3 className="line-clamp-1 break-words text-sm font-bold text-zinc-950 dark:text-white sm:text-base">
                {title}
              </h3>
              <div className="mt-1">
                <StatusPill status={getProjectStatus(project)} />
              </div>
            </div>
          </div>

          <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-bold tabular-nums text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100">
            {progress}%
          </span>
        </div>

        {/* Description — hidden on mobile for clean view, shown on desktop */}
        <p className={cn('mt-3 hidden line-clamp-2 text-xs leading-5 lg:block', muted)}>
          {description}
        </p>

        {/* Progress Bar */}
        <div className="mt-3.5">
          <ProgressBar value={progress} label={`${title} completion`} />
        </div>

        {/* Metadata InfoRows — compact on mobile, full on desktop */}
        <div className="mt-3 divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60">
          {deadline && (
            <InfoRow icon={CalendarDays} label="Deadline">
              <span>{formatDate(deadline)}</span>
              {deadlineLabel && (
                <span className={cn('ml-1.5 text-xs font-medium', muted)}>({deadlineLabel})</span>
              )}
            </InfoRow>
          )}
          {membersCount ? (
            <div className="hidden lg:block">
              <InfoRow icon={Users} label="Members">
                {membersCount} member{membersCount === 1 ? '' : 's'}
              </InfoRow>
            </div>
          ) : null}
        </div>
      </div>

      {/* Footer Action Button (Ditto GroupCard CTA) */}
      <div className="mt-3 pt-1">
        {projectId ? (
          <Link to={`/app/projects/${projectId}`} className={cn(primaryButton, 'w-full')}>
            <span>Open Workspace</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        ) : (
          <span className={cn('text-xs', muted)}>Project workspace</span>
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
    <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={cn(
            iconBox,
            'h-9 w-9 sm:h-10 sm:w-10',
            isOverdue && 'text-rose-600 dark:text-rose-400',
          )}
        >
          <ClipboardList size={16} />
        </div>
        <div className="min-w-0">
          <p className="line-clamp-1 break-words text-sm font-semibold text-zinc-900 dark:text-white">
            {getTaskTitle(task)}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <StatusPill status={getTaskStatus(task)} />
            {deadline && <span className={cn('hidden text-xs sm:inline', muted)}>{formatDate(deadline)}</span>}
          </div>
        </div>
      </div>

      {deadlineLabel && (
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold',
            isOverdue
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
              : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200',
          )}
        >
          {deadlineLabel}
        </span>
      )}
    </div>
  );
}

function NextDeadlineCard({ item, timeline = [] }) {
  return (
    <SectionCard title="Upcoming deadlines" icon={Flag} description="Closest project & task due dates.">
      {item ? (
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-900/50">
            <div className={cn(iconBox, 'h-10 w-10')}>
              <Flag size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words text-sm font-bold text-zinc-950 dark:text-white">
                {item.title}
              </p>
              <p className={cn('mt-0.5 text-xs capitalize', muted)}>Next up · {item.kind}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className={cn('inline-flex items-center gap-1.5', muted)}>
                  <CalendarDays size={13} />
                  {formatDate(item.deadline)}
                </span>
                <span className="rounded-full bg-zinc-200/80 px-2.5 py-0.5 font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-200">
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
                  <li
                    key={`${ev.kind}-${ev.title}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-full border border-zinc-200 px-3.5 py-2 text-xs dark:border-zinc-700/60"
                  >
                    <span className="min-w-0 truncate font-medium text-zinc-800 dark:text-zinc-200">{ev.title}</span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        overdue
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200',
                      )}
                    >
                      {getDeadlineLabel(ev.deadline)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <EmptyState
          icon={CheckCircle2}
          title="Nothing due"
          description="No upcoming deadlines in your tasks or projects."
        />
      )}
    </SectionCard>
  );
}

function Breakdown({ items, total, emptyLabel }) {
  if (!total) return <p className={cn('text-sm', muted)}>{emptyLabel}</p>;
  return (
    <div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-700">
        {items.filter((item) => item.count > 0).map((item) => (
          <div key={item.label} className={item.shade} style={{ width: `${(item.count / total) * 100}%` }}
            title={`${item.label}: ${item.count}`} />
        ))}
      </div>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', item.dot || item.shade)} />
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

/* -------------------------------------------------------
   Auto-refresh dropdown (Desktop)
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
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          secondaryButton,
          value > 0 && 'border-[#3D5875] bg-zinc-100 text-zinc-950 dark:border-[#6885A5] dark:bg-zinc-700 dark:text-white',
        )}
        title="Auto-refresh interval"
      >
        <Clock size={15} />
        <span>Auto: {current.label}</span>
      </button>
      {open && (
        <ul
          role="listbox"
          className={cn(card, 'absolute right-0 top-full z-40 mt-2 w-40 overflow-hidden shadow-lg')}
        >
          {AUTO_REFRESH_OPTIONS.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => { onChange(option.value); setOpen(false); }}
                className={cn(
                  'flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors',
                  option.value === value
                    ? 'bg-[#DADBDD] font-semibold text-zinc-900 dark:bg-[#505359] dark:text-white'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-700/50',
                )}
              >
                {option.label}
                {option.value === value && <CheckCircle2 size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Main Dashboard Component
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
    retry: (count, error) => count < 1 && ![400, 401, 403, 404, 429].includes(error?.status),
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    refetchInterval: autoRefreshMs > 0 ? Math.max(autoRefreshMs, 60_000) : false,
  };

  const profileQuery = useQuery({ queryKey: ['student-dashboard-profile'], queryFn: () => api.getMe(), ...queryOptions });
  const projectsQuery = useQuery({ queryKey: ['student-dashboard-projects'], queryFn: () => api.listProjects(), ...queryOptions });
  const tasksQuery = useQuery({ queryKey: ['student-dashboard-tasks'], queryFn: () => api.listMyTasks(), ...queryOptions });
  const notificationsQuery = useQuery({ queryKey: ['notifications'], queryFn: () => api.listNotifications(), ...queryOptions });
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
  const branchCode = profile?.branch || '';
  const department = departments.find(({ code }) => code?.trim().toUpperCase() === branchCode.trim().toUpperCase());
  const branch = department?.name ? `${department.name} (${department.code})` : branchCode || profile?.department || profile?.course || '';
  const academicYear = profile?.academic_year || '';
  const sessionYear = profile?.session_year || profile?.academic_session || '';

  if (isLoading) {
    return (
      <div
        ref={pageRef}
        className="student-dashboard w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8"
        aria-busy="true"
        aria-label="Loading dashboard"
      >
        <style>{dashboardStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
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
    { label: 'No project deadline', value: projectDataReady ? activeProjects.filter((project) => !toDate(getProjectDeadline(project))).length : '—', icon: Flag, to: '/app/projects' },
    { label: 'Due tomorrow', value: deadlineDataReady ? openDeadlines.filter((item) => daysFromToday(item.deadline) === 1).length : '—', icon: CalendarDays },
    { label: 'Tasks completed', value: taskDataReady ? `${completedTasks.length} / ${tasks.length}` : '—', progress: taskDataReady && tasks.length ? taskCompletionRate : undefined, icon: CheckCircle2, to: '/app/tasks' },
    { label: 'Pending invites', value: invitationsQuery.isSuccess ? pendingInvitations.length : '—', icon: Users, to: '/app/invitations' },
    { label: 'Due today', value: deadlineDataReady ? weekStrip[0].count : '—', icon: CalendarDays },
    { label: 'Overdue tasks', value: taskDataReady ? openDeadlines.filter((item) => item.kind === 'task' && daysFromToday(item.deadline) < 0).length : '—', icon: AlertCircle, to: '/app/tasks' },
    { label: 'Tasks without dates', value: taskDataReady ? pendingTasks.filter((task) => !toDate(getTaskDeadline(task))).length : '—', icon: ClipboardList, to: '/app/tasks' },
    { label: 'Project drafts', value: projectDataReady ? projects.filter((project) => getProjectStatus(project) === 'draft').length : '—', icon: FileText, to: '/app/projects' },
    { label: 'Under review', value: projectDataReady ? projects.filter((project) => ['under review', 'in review'].includes(getProjectStatus(project))).length : '—', icon: Clock, to: '/app/projects' },
    { label: 'Awaiting members', value: projectDataReady ? projects.filter((project) => getProjectStatus(project) === 'awaiting members').length : '—', icon: Users, to: '/app/projects' },
    { label: 'Notifications read', value: !notificationsQuery.isSuccess ? '—' : readRate === null ? '0%' : `${readRate}%`, progress: notificationsQuery.isSuccess ? (readRate ?? undefined) : undefined, icon: Bell, to: '/app/notifications' },
    { label: 'Busiest day', value: !deadlineDataReady ? '—' : busiestDay.count ? `${busiestDay.label} ${busiestDay.dayNum}` : 'Clear', detail: deadlineDataReady && busiestDay.count ? `${busiestDay.count} due` : null, icon: Activity },
    { label: 'Oldest overdue', value: !deadlineDataReady ? '—' : oldestOverdue?.title || 'None', detail: deadlineDataReady && oldestOverdue ? formatDate(oldestOverdue.deadline) : null, icon: Flag },
    { label: 'Furthest along', value: !projectDataReady ? '—' : leadProject ? getProjectTitle(leadProject) : 'None', progress: projectDataReady && leadProject ? getProgress(leadProject) : undefined, detail: projectDataReady && leadProject ? `${getProgress(leadProject)}% complete` : null, icon: TrendingUp, to: leadId ? `/app/projects/${leadId}` : undefined },
  ];

  const chip =
    'inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200';

  return (
    <div ref={pageRef} className="student-dashboard w-full min-w-0 space-y-3.5 pb-8 sm:space-y-5 sm:pb-10">
      <style>{dashboardStyles}</style>

      {/* Desktop Breadcrumb (Ditto StudentGroupsPage) */}
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
      </div>

      {/* Header Card (Ditto StudentGroupsPage) */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}>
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
                    ? `${dueThisWeek} deadline${dueThisWeek === 1 ? '' : 's'} due this week.`
                    : 'Everything is on track.'}
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="hidden lg:block">
              <AutoRefreshSelect value={autoRefreshMs} onChange={setAutoRefreshMs} disabled={isRefreshing && autoRefreshMs === 0} />
            </div>
            <Link to="/app/projects/join" className={cn(secondaryButton, 'flex-1 sm:flex-initial')}>
              <Hash size={15} />
              <span>Join ID</span>
            </Link>
            <button
              type="button"
              onClick={refetchAll}
              disabled={isRefreshing}
              className={cn(secondaryButton, 'flex-1 sm:flex-initial')}
            >
              <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            <Link to="/app/projects/new" className={cn(primaryButton, 'w-full sm:w-auto')}>
              <Plus size={15} />
              <span>New Project</span>
            </Link>
          </div>
        </div>

        {/* Academic Chips — Desktop Only (Keeps mobile clean) */}
        {(branch || academicYear || sessionYear) && (
          <div className="mt-4 hidden flex-wrap items-center gap-2 lg:flex">
            {branch && (
              <span className={chip}>
                <GraduationCap size={14} />
                <span>{branch}</span>
              </span>
            )}
            {academicYear && (
              <span className={chip}>
                <CalendarDays size={14} />
                <span>{academicYear}</span>
              </span>
            )}
            {sessionYear && (
              <span className={chip}>
                <CalendarDays size={14} />
                <span>Session {sessionYear}</span>
              </span>
            )}
          </div>
        )}
      </section>

      {/* Mobile Compact Summary Strip (4 clean numbers, zero clutter) */}
      <section aria-label="Quick summary" className="grid grid-cols-2 gap-2.5 lg:hidden">
        <div className={cn(card, 'flex items-center gap-3 p-3.5')}>
          <span className={cn(iconBox, 'h-9 w-9')}>
            <FolderKanban size={17} />
          </span>
          <div className="min-w-0">
            <p className={cn('text-xs font-medium', muted)}>Active projects</p>
            <p className="text-base font-bold tabular-nums text-zinc-950 dark:text-white">{activeProjects.length}</p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-3 p-3.5')}>
          <span className={cn(iconBox, 'h-9 w-9')}>
            <ClipboardList size={17} />
          </span>
          <div className="min-w-0">
            <p className={cn('text-xs font-medium', muted)}>Open tasks</p>
            <p className="text-base font-bold tabular-nums text-zinc-950 dark:text-white">{pendingTasks.length}</p>
          </div>
        </div>
      </section>

      {/* Desktop Clock & Quick Navigation Bar */}
      <section className={cn(card, 'hidden items-center justify-between gap-4 p-5 lg:flex')}>
        <LiveClock />
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/app/groups" className={secondaryButton}>
            <Users size={15} />
            <span>My Groups</span>
          </Link>
          <Link to="/app/profile" className={secondaryButton}>
            <UserRound size={15} />
            <span>Profile</span>
          </Link>
          <Link to="/app/settings" className={secondaryButton}>
            <Settings size={15} />
            <span>Settings</span>
          </Link>
        </div>
      </section>

      {/* Overdue Alert Banner (Shown only if overdue exists) */}
      {overdueCount > 0 && (
        <div className={cn(card, 'flex flex-col gap-3 border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-500/10 sm:flex-row sm:items-center sm:justify-between')}>
          <div className="flex min-w-0 items-center gap-3">
            <div className={cn(iconBox, 'h-10 w-10 text-amber-600 dark:text-amber-400')}>
              <Flag size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-zinc-950 dark:text-white">
                {overdueCount} overdue item{overdueCount === 1 ? '' : 's'} need attention
              </p>
              <p className={cn('hidden text-xs sm:block', muted)}>
                Complete overdue tasks first to keep your project milestones on schedule.
              </p>
            </div>
          </div>
          <Link to="/app/tasks" className={cn(secondaryButton, 'w-full sm:w-auto')}>
            <span>Review Tasks</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Desktop Primary KPI Stats (Ditto StudentGroupsPage .groups-stats) */}
      <section className="dashboard-stats" aria-label="Workspace statistics">
        <StatCard
          label="Total projects"
          value={projects.length}
          description={`${activeProjects.length} currently active`}
          icon={FolderKanban}
        />
        <StatCard
          label="Completed projects"
          value={completedProjects.length}
          description={projects.length ? `${Math.round((completedProjects.length / projects.length) * 100)}% completion rate` : 'Projects marked complete'}
          icon={CheckCircle2}
        />
        <StatCard
          label="Pending tasks"
          value={pendingTasks.length}
          description={overdueCount ? `${overdueCount} overdue` : `${dueThisWeek} due this week`}
          icon={ClipboardList}
        />
        <StatCard
          label="Unread alerts"
          value={unreadNotifications.length}
          description={pendingInvitations.length ? `${pendingInvitations.length} pending invitation${pendingInvitations.length === 1 ? '' : 's'}` : 'All caught up'}
          icon={Bell}
        />
      </section>

      {/* Projects & Tasks (Primary Workspace — Clean on Mobile, Rich 2-Col on Laptop) */}
      <div className="space-y-3.5 lg:grid lg:grid-cols-2 lg:gap-5 lg:space-y-0">
        {/* Recent Projects Panel */}
        <SectionCard
          title="Recent projects"
          icon={FolderOpen}
          description="Filter and open your active project workspaces."
          action={
            <Link to="/app/projects" className={linkAction}>
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          }
        >
          {projects.length > 0 && (
            <div className="mb-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'active', label: 'Active' },
                  { id: 'review', label: 'Review' },
                  { id: 'completed', label: 'Done' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={projectFilter === tab.id}
                    onClick={() => setProjectFilter(tab.id)}
                    className={pillButton(projectFilter === tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search bar hidden on mobile for clean layout, visible on tablet/laptop */}
              <label className="hidden min-h-10 w-44 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-zinc-900 focus-within:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-white sm:flex">
                <Search size={15} className="shrink-0 text-zinc-400" />
                <input
                  type="search"
                  value={projectSearch}
                  onChange={(event) => setProjectSearch(event.target.value)}
                  placeholder="Search..."
                  aria-label="Search projects"
                  className="dashboard-search-input min-h-9 min-w-0 flex-1 bg-transparent p-0 text-xs placeholder:text-zinc-500"
                />
              </label>
            </div>
          )}

          {filteredProjects.length > 0 ? (
            <div className="dash-grid-2">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id || project.project_id} project={project} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={FolderOpen}
              title={projects.length ? 'No matching projects' : 'No projects yet'}
              description={projects.length ? 'Try another filter tab.' : 'Create your first project to get started.'}
            />
          )}
        </SectionCard>

        {/* Your Tasks Panel */}
        <SectionCard
          title="Your tasks"
          icon={ClipboardList}
          description="Recent work and upcoming due dates."
          action={
            <Link to="/app/tasks" className={linkAction}>
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          }
        >
          <div className="mb-3.5 flex flex-wrap gap-1.5">
            {[
              { id: 'open', label: `Open (${pendingTasks.length})` },
              { id: 'overdue', label: `Overdue (${overdueCount})` },
              { id: 'completed', label: `Done (${completedTasks.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTaskTab(tab.id)}
                className={pillButton(taskTab === tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {displayedTasks.length > 0 ? (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
              {displayedTasks.map((task, i) => (
                <TaskRow key={task.id || i} task={task} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No tasks here"
              description="Tasks assigned to you will show up in this list."
            />
          )}
        </SectionCard>
      </div>

      {/* =======================================================
          DESKTOP / LAPTOP FULL DETAILS BELOW (lg:block)
      ======================================================= */}

      {/* Workspace Insights (Desktop Only) */}
      <WorkspaceInsights items={insightItems} />

      {/* Desktop: Focus Score + This Week */}
      <section className="hidden min-w-0 gap-5 lg:grid lg:grid-cols-2">
        <article className={cn(card, 'flex min-w-0 flex-col justify-between p-5')}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={cn(iconBox, 'h-11 w-11')}>
                <TrendingUp aria-hidden="true" size={20} />
              </span>
              <div>
                <h2 className={cn('text-base', heading)}>Focus score</h2>
                <p className={cn('mt-0.5 text-xs', muted)}>
                  Based on project progress, task completion, and overdue items.
                </p>
              </div>
            </div>
            <ProgressRing percent={focusScore} size={56} stroke={5} />
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="mb-1.5 flex justify-between gap-2 text-xs">
                <span className={muted}>Average project progress</span>
                <span className={cn('tabular-nums', heading)}>{overallProgress}%</span>
              </div>
              <ProgressBar value={overallProgress} label="Average project progress" />
            </div>
            <div>
              <div className="mb-1.5 flex justify-between gap-2 text-xs">
                <span className={muted}>Task completion</span>
                <span className={cn('tabular-nums', heading)}>{taskCompletionRate}%</span>
              </div>
              <ProgressBar value={taskCompletionRate} label="Task completion" />
            </div>
          </div>
        </article>

        <article className={cn(card, 'min-w-0 p-5')}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={cn(iconBox, 'h-11 w-11')}>
                <CalendarDays aria-hidden="true" size={20} />
              </span>
              <div>
                <h2 className={cn('text-base', heading)}>This week</h2>
                <p className={cn('mt-0.5 text-xs', muted)}>Open deadlines by day</p>
              </div>
            </div>
            <Link to="/app/tasks" className={linkAction}>
              <span>Open tasks</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-2">
            {weekStrip.map((day) => (
              <div
                key={day.key}
                className={cn(
                  'flex min-w-0 flex-col items-center rounded-2xl border py-2.5 text-center',
                  day.isToday
                    ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]'
                    : 'border-zinc-200 dark:border-zinc-700/60',
                )}
              >
                <span className={cn('text-[10px] font-medium', day.isToday ? 'opacity-90' : muted)}>{day.label}</span>
                <span className="mt-1 text-sm font-bold tabular-nums">{day.dayNum}</span>
                <span
                  className={cn(
                    'mt-1.5 h-1.5 w-1.5 rounded-full',
                    day.count > 0
                      ? day.isToday ? 'bg-white' : 'bg-amber-500'
                      : day.isToday ? 'bg-white/30' : 'bg-zinc-200 dark:bg-zinc-700',
                  )}
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className={chip}>
              <CalendarDays aria-hidden="true" size={13} />
              <span>{dueThisWeek} due in 7 days</span>
            </span>
            {overdueCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                <AlertCircle aria-hidden="true" size={13} />
                <span>{overdueCount} overdue</span>
              </span>
            )}
          </div>
        </article>
      </section>

      {/* Desktop: Calendar + Timer + Upcoming Deadlines */}
      <section className="hidden min-w-0 items-start gap-5 lg:grid lg:grid-cols-3">
        <CalendarCard events={openDeadlines} />
        <TimerCard />
        <div className="space-y-5">
          <NextDeadlineCard item={nextDeadline || sortedOpenDeadlines[0]} timeline={sortedOpenDeadlines} />
          <SectionCard title="Research overview" icon={BookOpen} description="Progress across your work.">
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className={muted}>Average project completion</span>
                  <span className={cn('font-bold', heading)}>{overallProgress}%</span>
                </div>
                <ProgressBar value={overallProgress} label="Average project completion" />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className={muted}>Tasks completed</span>
                  <span className={cn('font-bold', heading)}>{completedTasks.length}/{tasks.length}</span>
                </div>
                <ProgressBar value={taskCompletionRate} label="Task completion" />
              </div>
            </div>
          </SectionCard>
        </div>
      </section>

      {/* Desktop: Status Breakdowns */}
      <section className="hidden min-w-0 gap-5 lg:grid lg:grid-cols-3">
        <SectionCard title="Project status" icon={FolderKanban} description="Where your projects stand.">
          <Breakdown items={projectBreakdown} total={projects.length} emptyLabel="Create a project to see its status here." />
        </SectionCard>
        <SectionCard title="Task status" icon={ClipboardList} description="How your tasks are distributed.">
          <Breakdown items={taskBreakdown} total={tasks.length} emptyLabel="Tasks assigned to you will show up here." />
        </SectionCard>
        <SectionCard title="Completion snapshot" icon={CheckCircle2} description="Overall delivery health.">
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className={muted}>Projects done</span>
                <span className={cn('font-bold tabular-nums', heading)}>{completedProjects.length}/{projects.length || 0}</span>
              </div>
              <ProgressBar value={projects.length ? Math.round((completedProjects.length / projects.length) * 100) : 0} label="Projects completed" />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className={muted}>Tasks done</span>
                <span className={cn('font-bold tabular-nums', heading)}>{completedTasks.length}/{tasks.length || 0}</span>
              </div>
              <ProgressBar value={taskCompletionRate} label="Tasks completed" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-900/60">
                <p className={cn('text-xs', muted)}>Overdue</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-zinc-950 dark:text-white">{overdueCount}</p>
              </div>
              <div className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-900/60">
                <p className={cn('text-xs', muted)}>Due in 7 days</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-zinc-950 dark:text-white">{dueThisWeek}</p>
              </div>
            </div>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}