import { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { FacultyWorkspaceBoundary } from '../../components/layout/FacultyLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../features/auth/AuthContext';
import { cn } from '../../lib/utils';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');
const scopeKey = (userId, resource, ...rest) => ['faculty-workspace-v2', userId, resource, ...rest];

async function fetchWorkspace(userId, resource, { signal, body } = {}) {
  if (!userId) throw new Error('Sign in to access your workspace.');
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session?.access_token || session.user?.id !== userId) {
    throw new Error('Your faculty session has changed. Sign in again.');
  }
  const response = await fetch(API_BASE + '/faculty-workspace/' + resource, {
    method: body ? 'POST' : 'GET',
    signal,
    cache: 'no-store',
    headers: {
      Authorization: 'Bearer ' + session.access_token,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const err = new Error(payload?.error?.message || 'Unable to load your faculty workspace.');
    err.status = response.status;
    throw err;
  }
  if (payload?.faculty_id !== userId) throw new Error('Faculty workspace identity mismatch.');
  return payload;
}

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({
    size = 16,
    className,
    ...props
  }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn('project-glyph shrink-0', className)} {...props}>
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>;
  };
}
const AlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const ArrowUpRight = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const Clock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const FolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const FolderOpen = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z');
const Users = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const FileEdit = solidIcon('M4 2h10l5 5v3h-3V8h-4V4H6v16h3v2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm13 9 4 4-6 6-5 1 1-5Zm2-2 1-1 4 4-1 1Z');
const Send = solidIcon('M2 3 23 12 2 21l2-7 11-2L4 10z');
const Flag = solidIcon('M3 2h2v2h16l-3 5 3 5H5v8H3Z');
const Layers = solidIcon('M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z');
const Lock = solidIcon('M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z');
const List = solidIcon('M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const Activity = solidIcon('M3 13h3.6l2.4-6.4 4.1 10.8 4.1-10.8L21 12.5V15h-2.4l-1.5-3.2-4.1 10.2L9 12.5 7.6 16H3Z');
const ArrowRight = solidIcon('M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z');
const ChartNoAxesColumn = solidIcon('M3 19.5V12h4v7.5H3Zm7 0V4h4v15.5h-4Zm7 0V8h4v11.5h-4Z');
const Download = solidIcon('M10.5 2h3v10l3.75-3.75 2.1 2.1L12 17.7l-7.35-7.35 2.1-2.1L10.5 12V2ZM3 18h3v2h12v-2h3v5H3Z');
const ShieldCheck = solidIcon('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z');
const Layers3 = Layers;
const styles = `
.faculty-overview-page{container:faculty-overview / inline-size;--overview-track:#e4e4e7;--overview-card:#fff;min-width:0}
.dark .faculty-overview-page{--overview-track:#3f3f46;--overview-card:#18181b}
.faculty-overview-page *{box-sizing:border-box}
.faculty-overview-page svg{flex-shrink:0}
.faculty-overview-page :is(a,button):focus-visible{outline:2px solid #71717a;outline-offset:2px}
.fo-hero{border-radius:32px}.fo-hero-primary{background:#3c566e;color:#fff;border-color:#3c566e}.dark .fo-hero-primary{background:#3c566e;color:#fff;border-color:#3c566e}
@media(max-width:767px){.fo-header-actions>.fo-hero-primary{width:100%;flex:1 1 100%}}
.fo-strip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));overflow:hidden;border-radius:26px}
.fo-strip-cell{display:flex;align-items:center;gap:8px;min-height:58px;min-width:0;padding:12px 14px;border-bottom:1px solid #f0f0f1}
.fo-strip-cell:nth-child(even){border-left:1px solid #f0f0f1}
.fo-strip-cell:last-child:nth-child(odd){grid-column:1/-1}
.fo-strip-cell:last-child,.fo-strip-cell:nth-last-child(2):nth-child(odd){border-bottom:0}
.dark .fo-strip-cell{border-color:#27272a}
.fo-strip-label{min-width:0;overflow-wrap:anywhere;line-height:1.25;flex:1}
.fo-strip-value{font-weight:600;flex-shrink:0;font-variant-numeric:tabular-nums}
.fo-charts{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;align-items:start}
.fo-panel{min-width:0;border-top:1px solid #e4e4e7;padding-top:14px}
.dark .fo-panel{border-color:#3f3f46}
.fo-panel-body{min-width:0;padding:12px 4px 4px}
.fo-donut{position:relative;width:136px;max-width:100%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;flex:none}
.fo-donut-core{width:79%;aspect-ratio:1;border-radius:50%;background:var(--overview-card);display:flex;flex-direction:column;align-items:center;justify-content:center}
.fo-track{background:var(--overview-track)}
.fo-pipeline-ring{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center}
.fo-pipeline-ring .fo-donut{width:116px}
.fo-activity-chart{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(4px,2%,12px)}
@container faculty-overview (min-width:52rem){
 .fo-strip{grid-template-columns:repeat(var(--metric-count),minmax(0,1fr));border-radius:9999px;padding:5px 0}
 .fo-strip-cell{min-height:46px;border-bottom:0!important;border-left:0!important;padding:9px 15px}
 .fo-strip-cell+.fo-strip-cell{border-left:1px solid #ededee!important}
 .dark .fo-strip-cell+.fo-strip-cell{border-color:#3f3f46!important}
 .fo-strip-cell:last-child:nth-child(odd){grid-column:auto}
 .fo-charts{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px}
 .fo-charts>.fo-panel+ .fo-panel{border-left:1px solid #e4e4e7;padding-left:22px}
 .dark .fo-charts>.fo-panel+.fo-panel{border-left-color:#3f3f46}
}
@media(max-width:767px){.fo-strip-cell{padding:11px 12px;min-height:54px;font-size:12px}.fo-donut{width:116px}.fo-header-actions{width:100%}.fo-header-actions>button{flex:1}.fo-panel-body{padding-inline:2px}}
@container faculty-overview (max-width:21rem){.fo-pipeline-ring{grid-template-columns:minmax(0,1fr)}.fo-pipeline-ring .fo-donut{justify-self:center}}
@media(prefers-reduced-motion:reduce){.faculty-overview-page *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;
const polishedStyles = `
.faculty-overview-page{--fo-line:#e4e4e7;--fo-skeleton:#e9e9ec;--fo-shimmer:rgba(255,255,255,.72);--fo-soft:#fafafa}
.dark .faculty-overview-page{--fo-line:#3f3f46;--fo-skeleton:#303036;--fo-shimmer:rgba(255,255,255,.08);--fo-soft:#202024}
.fo-hero,.fo-panel,.fo-detail,.fo-record{box-shadow:0 1px 2px rgba(24,24,27,.035)}
.fo-charts{align-items:stretch;gap:14px}
.fo-panel,.fo-charts>.fo-panel+.fo-panel{border:1px solid var(--fo-line);border-radius:28px;padding:18px;background:var(--overview-card);min-width:0}
.fo-panel-body{padding:16px 0 0;flex:1}
.fo-detail{padding:16px;border:1px solid var(--fo-line);border-radius:28px;background:var(--overview-card)}
.fo-detail>.fo-detail-grid{gap:12px}
.fo-record{border-radius:22px}
.fo-nav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%;padding:2px 1px 3px;overscroll-behavior-x:contain}
.fo-nav::-webkit-scrollbar{display:none}
.fo-nav a{flex:none;white-space:nowrap;background:var(--overview-card);min-height:40px}
.fo-loading-track{height:3px;overflow:hidden;background:var(--fo-skeleton)}
.fo-loading-track::after{content:"";display:block;height:100%;width:40%;background:#3c566e;border-radius:999px;animation:fo-progress 1.35s ease-in-out infinite}
.dark .fo-loading-track::after{background:#89b4d3}
.fo-spinner{animation:fo-spin .8s linear infinite}
.fo-skeleton{display:block;background:var(--fo-skeleton);border-radius:999px;position:relative;overflow:hidden;flex-shrink:0}
.fo-skeleton::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,var(--fo-shimmer),transparent);animation:fo-shimmer 1.5s ease-in-out infinite}
@keyframes fo-spin{to{transform:rotate(360deg)}}
@keyframes fo-progress{0%{transform:translateX(-105%)}100%{transform:translateX(360%)}}
@keyframes fo-shimmer{100%{transform:translateX(100%)}}
@media(max-width:767px){
.fo-detail{border-radius:24px;padding:14px}.fo-panel{border-radius:24px}
.fo-header-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.fo-header-actions>.fo-hero-primary{grid-column:1/-1}
.fo-strip-cell{min-width:0}.fo-strip-label{font-size:12px}
.fo-skeleton-extra{display:none}
}
@media(prefers-reduced-motion:reduce){.fo-loading-track::after,.fo-skeleton::after,.fo-spinner{animation:none!important}.fo-loading-track::after{width:100%;opacity:.65}}
`;
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white break-words';
const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-full';
const muted = 'text-zinc-500 dark:text-zinc-400';
const button = 'inline-flex min-h-11 min-w-0 max-w-full touch-manipulation items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';
const COLORS = {
  emerald: '#10b981',
  sky: '#0ea5e9',
  amber: '#f59e0b',
  rose: '#f43f5e',
  violet: '#8b5cf6',
  orange: '#f97316',
  zinc: '#a1a1aa',
  slate: '#64748b'
};
const TONES = {
  zinc: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  slate: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-300',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  red: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
};
const STATUS = {
  approved: ['Approved', 'emerald', CheckCircle2],
  submitted: ['Approval requested', 'sky', Send],
  under_review: ['Under review', 'sky', Clock3],
  changes_requested: ['Changes requested', 'orange', AlertCircle],
  rejected: ['Rejected', 'rose', AlertCircle],
  awaiting_members: ['Awaiting members', 'orange', Users],
  draft: ['Draft', 'zinc', FileEdit],
  archived: ['Archived', 'zinc', FolderKanban]
};
const ORDER = Object.keys(STATUS);
const count = value => value == null || value === '' || !Number.isFinite(Number(value)) ? null : Math.max(0, Math.floor(Number(value)));
const number = value => value == null ? '—' : value.toLocaleString('en-IN');
const percent = (value, total) => value == null || total == null || total <= 0 ? null : Math.round(value / total * 100);
const percentText = value => value == null ? '—' : value + '%';
function normalizeStatus(status) {
  const key = String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (['accepted', 'approve', 'final_approved'].includes(key)) return 'approved';
  if (['declined', 'denied', 'final_rejected'].includes(key)) return 'rejected';
  if (['pending', 'approval_requested', 'pending_approval', 'awaiting_approval', 'awaiting_review'].includes(key)) return 'submitted';
  if (key === 'in_review') return 'under_review';
  return key || 'unknown';
}
function dayKey(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const get = type => Number(parts.find(part => part.type === type)?.value);
  return Date.UTC(get('year'), get('month') - 1, get('day'));
}
function downloadCsv(rows) {
  const escape = value => {
    const text = String(value ?? '');
    return '"' + (/^[=+\-@\t\r]/.test(text) ? "'" + text : text).replace(/"/g, '""') + '"';
  };
  const blob = new Blob([rows.map(row => row.map(escape).join(',')).join('\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'faculty-overview.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
function IconTile({
  icon: Icon,
  tone = 'zinc',
  small = false
}) {
  return <span className={cn(iconBox, 'fo-metric-icon', small ? 'h-9 w-9' : 'h-11 w-11', TONES[tone] || TONES.neutral)}><Icon size={small ? 17 : 21} aria-hidden="true" /></span>;
}
function readRows(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  if (Array.isArray(data?.data)) return data.data;
  return null;
}
function LoadingSpinner({ size = 16 }) {
  return <span aria-hidden="true" className="fo-spinner inline-block shrink-0 rounded-full border-2 border-current border-r-transparent" style={{ width: size, height: size }} />;
}
function SkeletonLine({ width = '100%', height = 12, circle = false }) {
  return <span aria-hidden="true" className="fo-skeleton max-w-full" style={{ width, height, borderRadius: circle ? '50%' : undefined }} />;
}
function LoadingRecord({ label = 'details', compact = false }) {
  return <div role="status" aria-live="polite" aria-busy="true" className="space-y-3">
    <div className="flex items-center gap-2 px-1 text-xs font-medium text-slate-600 dark:text-slate-300"><LoadingSpinner />Loading {label}…</div>
    <div className={compact ? 'grid gap-3' : 'fo-detail-grid'}>
      {Array.from({ length: compact ? 1 : 2 }, (_, i) => <div key={i} aria-hidden="true" className={cn('fo-record', i > 0 && 'fo-skeleton-extra')}>
        <div className="fo-record-head items-center"><SkeletonLine width={40} height={40} circle /><div className="min-w-0 space-y-2"><SkeletonLine width="66%" height={14}/><SkeletonLine width="38%" height={10}/></div></div>
        <div className="fo-record-body space-y-4">
          {[0,1,2].map(n => <div key={n} className="flex items-center justify-between gap-4"><SkeletonLine width="34%"/><SkeletonLine width="42%"/></div>)}
          <SkeletonLine height={8}/>
        </div>
        <div className="fo-record-foot"><SkeletonLine width="100%" height={34}/></div>
      </div>)}
    </div>
  </div>;
}
function AnalyticsSkeleton() {
  return <div className="fo-desktop-analytics" aria-hidden="true"><div className="fo-charts">
    {['Project pipeline','Assigned project outcomes','Group activity','Meeting activity'].map(title => <section className="fo-panel" key={title}>
      <div className="flex items-center gap-3"><SkeletonLine width={36} height={36} circle/><h2 className={cn(heading,'text-sm')}>{title}</h2></div>
      <div className="mt-5 flex items-center gap-5"><SkeletonLine width={102} height={102} circle/><div className="min-w-0 flex-1 space-y-3"><SkeletonLine width="82%"/><SkeletonLine width="64%"/><SkeletonLine width="100%" height={8}/></div></div>
      <div className="mt-6 space-y-4">{[0,1,2].map(i=><div key={i} className="flex justify-between gap-5"><SkeletonLine width="48%"/><SkeletonLine width="18%"/></div>)}</div>
    </section>)}
  </div></div>;
}
function MetricSection({
  title,
  icon: Icon,
  tone,
  to,
  label,
  items,
  extraAction,
  loading = false
}) {
  return <section className="min-w-0 space-y-2">
    <div className="flex min-w-0 items-center justify-between gap-2 px-1">
      <h2 className={cn(heading, 'flex min-w-0 items-center gap-2 text-sm sm:text-base')}><Icon size={17} className={tone === 'emerald' ? 'text-emerald-600' : tone === 'sky' ? 'text-sky-600' : 'text-violet-600'} />{title}</h2>
      <div className="flex flex-wrap items-center justify-end gap-1">
        {extraAction}
        <Link to={to} className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300">{label}<ArrowRight size={13} /></Link>
      </div>
    </div>
    <dl aria-busy={loading} className="fo-strip border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none" style={{
      '--metric-count': items.length
    }}>
      {items.map(({
        label: metric,
        value,
        icon: Glyph,
        tone: t
      }, index) => <div key={metric} className="fo-strip-cell">
        <Glyph size={18} className={cn(value === 0 || value == null ? 'text-zinc-400' : {
          'sky': 'text-sky-600 dark:text-sky-400',
          'emerald': 'text-emerald-600 dark:text-emerald-400',
          'amber': 'text-amber-600 dark:text-amber-400',
          'rose': 'text-rose-600 dark:text-rose-400',
          'violet': 'text-violet-600 dark:text-violet-400'
        }[t] || 'text-zinc-500')} />
        <dt className={cn('fo-strip-label text-sm', index === 0 ? 'font-semibold' : 'text-zinc-500 dark:text-zinc-400')}>{metric}</dt>
        <dd className={cn('fo-strip-value text-sm', value === 0 || value == null ? muted : 'text-zinc-950 dark:text-white')}>{loading && value == null ? <SkeletonLine width={24} height={13}/> : number(value)}</dd>
      </div>)}
    </dl>
  </section>;
}
function Panel({
  title,
  description,
  icon: Icon,
  tone,
  children
}) {
  return <section className="fo-panel flex min-w-0 flex-col">
    <div className="flex min-w-0 items-center gap-2.5"><IconTile icon={Icon} tone={tone} small /><div className="min-w-0"><h2 className={cn(heading, 'text-base')}>{title}</h2>{description && <p className={cn('mt-0.5 text-xs', muted)}>{description}</p>}</div></div>
    <div className="fo-panel-body">{children}</div>
  </section>;
}
function SummaryRows({
  rows
}) {
  return <dl className="mt-4 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-700/60 dark:border-zinc-700/60">{rows.map(({
      label,
      value,
      icon: Glyph,
      tone
    }) => <div key={label} className="flex min-w-0 items-center justify-between gap-3 py-2.5"><dt className="flex min-w-0 items-center gap-2 text-xs font-medium"><IconTile icon={Glyph} tone={tone} small /><span className="break-words">{label}</span></dt><dd className="shrink-0 text-sm font-semibold tabular-nums">{number(value)}</dd></div>)}</dl>;
}
function EmptyChart({
  text = 'No data available'
}) {
  return <div className="flex min-h-28 flex-1 flex-col items-center justify-center gap-2 px-3 py-5 text-center"><ChartNoAxesColumn size={24} className="text-zinc-400" /><p className={cn('text-xs', muted)}>{text}</p></div>;
}
function Bar({
  value,
  total,
  tone,
  label
}) {
  const width = value != null && total > 0 ? Math.max(0, Math.min(100, value / total * 100)) : 0;
  return <div className="fo-track h-2 overflow-hidden rounded-full" role="img" aria-label={label + ': ' + number(value)}><div className="h-full rounded-full" style={{
      width: width + '%',
      backgroundColor: COLORS[tone]
    }} /></div>;
}
function Donut({
  segments,
  value,
  label,
  ariaLabel
}) {
  const total = segments.reduce((sum, segment) => sum + (segment.value ?? 0), 0);
  let offset = 0;
  const stops = segments.filter(segment => segment.value > 0).map(segment => {
    const start = offset;
    offset += segment.value / total * 100;
    return COLORS[segment.tone] + ' ' + start + '% ' + offset + '%';
  });
  return <div className="fo-donut" role="img" aria-label={ariaLabel || label} style={{
    background: total > 0 ? stops.length === 1 ? COLORS[segments.find(segment => segment.value > 0).tone] : 'conic-gradient(' + stops.join(', ') + ')' : 'var(--overview-track)'
  }}><div className="fo-donut-core"><span className="text-xl font-bold tabular-nums">{value}</span><span className={cn('text-[10px] font-medium', muted)}>{label}</span></div></div>;
}
function Breakdown({
  rows,
  total
}) {
  if (!rows.length) return <EmptyChart text="Project status data is not available." />;
  return <div className="space-y-3">{rows.map(({
      key,
      label,
      value,
      tone,
      icon: Glyph = AlertCircle
    }) => <div key={key} className="min-w-0"><div className="mb-1.5 flex items-center justify-between gap-2 text-xs"><span className="inline-flex min-w-0 items-center gap-2 font-medium"><span className={cn(iconBox, 'h-7 w-7', TONES[tone])}><Glyph size={14} /></span><span className="min-w-0 break-words">{label}</span></span><span className="shrink-0 font-semibold tabular-nums">{number(value)} <span className={cn('ml-1 font-normal', muted)}>{percentText(percent(value, total))}</span></span></div><Bar value={value} total={total} tone={tone} label={label} /></div>)}</div>;
}
function Legend({
  segments
}) {
  return <div className="min-w-0 flex-1 space-y-2.5">{segments.map(({
      label,
      value,
      tone
    }) => <div key={label} className="flex min-w-0 items-center justify-between gap-2 text-xs"><span className="inline-flex min-w-0 items-center gap-2"><span className="h-2 w-2 shrink-0 rounded-full" style={{
          backgroundColor: COLORS[tone]
        }} /><span className="break-words">{label}</span></span><span className="font-semibold tabular-nums">{number(value)}</span></div>)}</div>;
}
function ActivityChart({
  records
}) {
  const today = dayKey(new Date());
  const days = Array.from({
    length: 7
  }, (_, i) => today - (6 - i) * 86400000);
  const dated = records.map(project => ({day:dayKey(project.updated_at), value:count(project.count) ?? 1})).filter(point => point.day !== null);
  const points = days.map(day => ({
    day,
    value: dated.filter(point => point.day === day).reduce((sum, point) => sum + point.value, 0)
  }));
  const max = Math.max(1, ...points.map(point => point.value));
  const labels = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    timeZone: 'UTC'
  });
  const dateLabels = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
  });
  if (!records.length || !dated.length) return <EmptyChart text="No dated recent project records." />;
  return <>
    <div className="mb-3 flex items-end justify-between gap-2"><div><p className="text-2xl font-bold tabular-nums">{points.reduce((sum, p) => sum + p.value, 0)}</p><p className={cn('text-xs', muted)}>Recently updated this week</p></div><span className={cn('text-[11px]', muted)}>Scoped daily totals</span></div>
    <div className="fo-activity-chart" role="img" aria-label={points.map(p => labels.format(new Date(p.day)) + ': ' + p.value).join(', ')}>
      {points.map(({
        day,
        value
      }) => <div key={day} title={dateLabels.format(new Date(day)) + ': ' + value + ' updated projects'} className="flex min-w-0 flex-col items-center gap-1.5"><div className="flex h-28 w-full flex-col items-center justify-end gap-1.5"><span className="text-xs font-semibold tabular-nums">{value}</span><div className="w-full max-w-[38px] rounded-t-lg bg-sky-500/85 dark:bg-sky-400/80" style={{
            height: Math.round(value / max * 82) + 'px'
          }} /></div><div className="h-px w-full bg-zinc-200 dark:bg-zinc-700" /><span className={cn('text-[10px]', muted)}>{labels.format(new Date(day))}</span><span className="text-[9px] text-zinc-400">{new Date(day).getUTCDate()}</span></div>)}
    </div>
    <p className={cn('mt-3 text-xs leading-5', muted)}>Counts the latest update date of your assigned projects, not every historical edit.</p>
  </>;
}
const SearchGlyph = solidIcon('M10 2a8 8 0 1 0 4.9 14.3l5.4 5.4 1.4-1.4-5.4-5.4A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z');
const ChatGlyph = solidIcon('M4 3h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-6 4v-6a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2Zm2 5v2h12V8Zm0 4v2h8v-2Z');
const BellGlyph = solidIcon('M12 2a6 6 0 0 0-6 6v5l-3 4h18l-3-4V8a6 6 0 0 0-6-6Zm-3 17a3 3 0 0 0 6 0Z');
const PersonGlyph = solidIcon('M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM3 21v-2c0-3.5 4-6 9-6s9 2.5 9 6v2Z');
const Chevron = solidIcon('M5 8l7 7 7-7-1.5-1.5-5.5 5.5-5.5-5.5Z');
const detailStyles = `
.fo-detail{scroll-margin-top:100px;min-width:0;border-top:1px solid #e4e4e7;padding-top:20px}
.dark .fo-detail{border-color:#3f3f46}
.fo-detail-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:14px;align-items:stretch}
.fo-record{min-width:0;display:flex;flex-direction:column;overflow:hidden;border-radius:26px;border:1px solid #e4e4e7;background:var(--overview-card)}
.dark .fo-record{border-color:#3f3f46}
.fo-record-title{overflow-wrap:anywhere;word-break:normal}
.fo-record-head{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:start;padding:16px;border-bottom:1px solid #f0f0f1}
.dark .fo-record-head{border-color:#27272a}
.fo-record-body{min-width:0;flex:1;padding:16px}
.fo-record-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:#fafafa;border-top:1px solid #f0f0f1}
.dark .fo-record-foot{background:#202024;border-color:#3f3f46}
.fo-record-foot>a,.fo-record-foot>button{max-width:100%;white-space:normal}
.fo-control{min-height:44px;min-width:0;max-width:100%;border:1px solid #e4e4e7;border-radius:9999px;background:#fafafa;color:inherit;padding:10px 14px;font-size:14px;color-scheme:light}
.dark .fo-control{background:#202024;border-color:#3f3f46;color-scheme:dark}
.fo-control:focus{outline:2px solid #94a3b8;outline-offset:1px}
.fo-control option{background:#fff;color:#27272a}
.dark .fo-control option{background:#27272a;color:#f4f4f5}
.fo-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.fo-search{display:flex;align-items:center;min-width:0;flex:1 1 220px;gap:8px;padding-inline:14px}
.fo-search input{width:100%;min-width:0;outline:none;background:transparent}
.fo-search:focus-within{outline:2px solid #94a3b8;outline-offset:1px}
.fo-tabs{display:flex;flex-wrap:wrap;gap:7px}
.fo-tab{display:inline-flex;align-items:center;gap:7px;border:1px solid #e4e4e7;border-radius:9999px;min-height:39px;padding:8px 12px;font-size:12px;text-align:left}
.dark .fo-tab{border-color:#3f3f46}
.fo-tab[aria-pressed=true]{background:#e4e4e7;color:#18181b;border-color:#d4d4d8}
.dark .fo-tab[aria-pressed=true]{background:#3f3f46;color:#fafafa;border-color:#52525b}
.fo-detail-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:12px;padding:8px 0;align-items:start}
.fo-detail-row dd{text-align:right;overflow-wrap:anywhere}
.fo-compact-row{border-radius:18px;padding:12px}
.fo-compact-row+.fo-compact-row{border-top:1px solid #e4e4e7}
.dark .fo-compact-row+.fo-compact-row{border-color:#3f3f46}
.fo-quick-link{display:flex;align-items:center;gap:10px;border-radius:18px;padding:12px;min-width:0}
@media(hover:hover){.fo-quick-link:hover,.fo-tab:not([aria-pressed=true]):hover{background:#f4f4f5}.dark .fo-quick-link:hover,.dark .fo-tab:not([aria-pressed=true]):hover{background:#27272a}}
.fo-nav{display:flex;flex-wrap:wrap;gap:6px}
.fo-nav a{border:1px solid #e4e4e7;border-radius:9999px;padding:8px 12px;font-size:12px;display:inline-flex;align-items:center;gap:6px}
.dark .fo-nav a{border-color:#3f3f46}
@container faculty-overview (min-width:60rem){.fo-detail-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container faculty-overview (max-width:34rem){.fo-detail-grid{grid-template-columns:minmax(0,1fr)}.fo-toolbar>select{width:100%}.fo-record-head,.fo-record-body{padding:14px}.fo-record-foot{padding:12px 14px}.fo-record-foot .fo-record-actions{width:100%;justify-content:flex-end}.fo-record-title{font-size:16px}}
@media(max-width:767px){.fo-desktop-analytics{display:none}.fo-detail{scroll-margin-top:70px}.fo-nav{gap:5px}.fo-nav a{padding:8px 10px}.fo-record{border-radius:22px}}
`;
const SECTION_NAV = [{
  id: 'overview-projects',
  label: 'Projects',
  icon: FolderKanban
}, {
  id: 'overview-groups',
  label: 'Groups',
  icon: FolderOpen
}, {
  id: 'overview-meetings',
  label: 'Meetings',
  icon: CalendarDays
}, {
  id: 'overview-messages',
  label: 'Messages',
  icon: ChatGlyph
}, {
  id: 'overview-notes',
  label: 'Notes',
  icon: FileEdit
}, {
  id: 'overview-alerts',
  label: 'Notifications',
  icon: BellGlyph
}, {
  id: 'overview-lookup',
  label: 'Student lookup',
  icon: SearchGlyph
}];
function displayValue(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.map(displayValue).filter(Boolean).join(', ') || null;
  return displayValue(value.full_name || value.name || value.title || value.label);
}
function humanize(value) {
  const text = displayValue(value);
  if (!text) return 'Not specified';
  return text.replace(/[_-]+/g, ' ').replace(/^./, first => first.toUpperCase());
}
function formatOverviewDate(value, withTime = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? {
      hour: 'numeric',
      minute: '2-digit'
    } : {})
  }).format(date);
}
function timeLabel(value) {
  if (!value) return null;
  const match = String(value).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return match[1].padStart(2, '0') + ':' + match[2];
}
function searchMatch(term, fields) {
  const query = term.trim().toLocaleLowerCase();
  if (!query) return true;
  const haystack = fields.map(displayValue).filter(Boolean).join(' ').toLocaleLowerCase();
  return query.split(/\s+/).every(token => haystack.includes(token));
}
function timestamp(value) {
  const n = Date.parse(value || '');
  return Number.isFinite(n) ? n : 0;
}
function getName(record) {
  return displayValue(record?.full_name || record?.name || record?.student_name) || 'Name not provided';
}
function sortNewest(a, b) {
  return timestamp(b.updated_at || b.created_at) - timestamp(a.updated_at || a.created_at);
}
function SectionNavigation({ onOpenSection }) {
  return <nav className="fo-nav" aria-label="Overview sections">
      {SECTION_NAV.map(({
      id,
      label,
      icon: Icon
    }) => <a href={'#' + id} key={id} onClick={() => onOpenSection?.(id)} className="text-zinc-600 dark:text-zinc-300">
          <Icon size={14} />
          {label}
        </a>)}
    </nav>;
}
function DetailSection({
  id,
  title,
  description,
  icon: Icon,
  tone = 'zinc',
  to,
  linkLabel = 'View all',
  children
}) {
  return <section className="fo-detail space-y-4" id={id} aria-labelledby={id + '-title'}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={Icon} tone={tone} />
          <div className="min-w-0">
            <h2 id={id + '-title'} className={cn(heading, 'text-lg')}>{title}</h2>
            {description && <p className={cn(muted, 'mt-0.5 text-xs sm:text-sm')}>{description}</p>}
          </div>
        </div>
        {to && <Link to={to} className={button}>{linkLabel}<ArrowRight size={14} /></Link>}
      </header>
      {children}
    </section>;
}
function Badge({
  status,
  mapping = STATUS
}) {
  const key = normalizeStatus(status);
  const [label, tone, Icon] = mapping[key] || [humanize(key), 'zinc', AlertCircle];
  return <span className={cn('inline-flex max-w-full items-start gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', TONES[tone])}>
      <Icon size={13} className="mt-0.5" />
      <span className="min-w-0 break-words">{label}</span>
    </span>;
}
function FieldRows({
  fields
}) {
  const valid = fields.filter(field => displayValue(field.value) !== null);
  if (!valid.length) return null;
  return <dl className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {valid.map(({
      label,
      value,
      icon: Icon = List
    }) => <div className="fo-detail-row" key={label}>
          <dt className={cn('flex min-w-0 items-start gap-2 text-xs', muted)}>
            <Icon size={14} className="mt-0.5" />
            <span className="min-w-0 break-words">{label}</span>
          </dt>
          <dd className="text-xs font-medium sm:text-sm">{displayValue(value)}</dd>
        </div>)}
    </dl>;
}
function RecordCard({
  title,
  subtitle,
  icon,
  tone,
  status,
  statement,
  children,
  footer
}) {
  return <article className="fo-record">
      <header className="fo-record-head">
        <IconTile icon={icon} tone={tone} />
        <div className="min-w-0">
          <h3 className={cn(heading, 'fo-record-title text-base')}>{title}</h3>
          {subtitle && <p className={cn(muted, 'mt-1 break-all text-xs')}>{subtitle}</p>}
          {status && <div className="mt-2 flex flex-wrap gap-1.5">{status}</div>}
        </div>
      </header>
      <div className="fo-record-body space-y-3">
        {displayValue(statement) && <p className={cn(muted, 'line-clamp-3 break-words text-sm leading-relaxed')}>{displayValue(statement)}</p>}
        {children}
      </div>
      {footer && <footer className="fo-record-foot">{footer}</footer>}
    </article>;
}
function RevealText({
  label,
  text
}) {
  if (!displayValue(text)) return null;
  return <details className="rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700">
      <summary className="cursor-pointer list-none text-xs font-semibold">
        <span className="flex items-center justify-between gap-2">{label}<Chevron size={14} /></span>
      </summary>
      <p className={cn(muted, 'mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed')}>{displayValue(text)}</p>
    </details>;
}
function QueryState({
  query,
  rows,
  label,
  children
}) {
  if (query.deferred && rows === null && !query.isFetching && !query.isError) {
    return (
      <div className="flex min-h-24 flex-wrap items-center justify-between gap-3 rounded-[24px] border border-zinc-200 bg-white px-4 py-4 dark:border-zinc-700/60 dark:bg-zinc-900">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={List} tone="zinc" small />
          <p className={cn(muted, 'text-sm')}>Load {label} when needed.</p>
        </div>
        <button type="button" className={button} onClick={query.load}>
          Load details <ArrowRight size={14} />
        </button>
      </div>
    );
  }
  if (rows === null && query.isFetching) return <LoadingRecord label={label}/>;
  if (rows === null) {
    return <div className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-zinc-200 p-5 text-center dark:border-zinc-700" role="status">
        <IconTile icon={query.isLoading ? RefreshCw : AlertCircle} tone="zinc" />
        <p className={cn(muted, 'text-sm')}>{query.error?.status === 404 ? 'Workspace API route unavailable. Check the backend.' : label + ' unavailable.'}</p>
        {!query.isLoading && <button type="button" className={button} onClick={() => query.refetch({ cancelRefetch: false })}>Try again</button>}
      </div>;
  }
  return <>
      {query.isFetching && <div role="status" className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300"><LoadingSpinner size={13}/>Refreshing {label}…</div>}
      {query.isError && <p className="text-xs text-amber-700 dark:text-amber-300" role="status">Could not refresh {label}. Showing the last available records.</p>}
      {children}
    </>;
}
function SearchBox({
  value,
  onChange,
  placeholder
}) {
  return <label className="fo-control fo-search">
      <SearchGlyph size={17} className="text-zinc-400" />
      <input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {value && <button type="button" className="px-1 text-xs font-semibold" onClick={() => onChange('')} aria-label="Clear search">Clear</button>}
    </label>;
}
function StatusFilters({
  options,
  value,
  onChange,
  rows,
  statusOf
}) {
  return <div className="fo-tabs" aria-label="Filter by status">
      {options.map(({
      value: key,
      label,
      tone
    }) => {
      const total = key === 'all' ? rows.length : rows.filter(row => statusOf(row) === key).length;
      return <button type="button" key={key} className="fo-tab" aria-pressed={value === key} onClick={() => onChange(key)}>
            {tone && <span className="h-2 w-2 shrink-0 rounded-full" style={{
          background: COLORS[tone]
        }} />}
            {label}
            <span className="tabular-nums opacity-70">{total}</span>
          </button>;
    })}
    </div>;
}
function useCollection(rows, {
  statusOf,
  searchFields,
  priority,
  initialSort = 'newest'
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const filtered = (rows || []).filter(row => (status === 'all' || statusOf(row) === status) && searchMatch(search, searchFields(row))).sort((a, b) => {
    if (sort === 'priority' && priority) return priority(a, b) || sortNewest(a, b);
    if (sort === 'oldest') return sortNewest(b, a);
    return sortNewest(a, b);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const actualPage = Math.min(page, totalPages);
  return {
    search,
    status,
    sort,
    page: actualPage,
    totalPages,
    filtered,
    rows: filtered.slice((actualPage - 1) * pageSize, actualPage * pageSize),
    setSearch: value => {
      setSearch(value);
      setPage(1);
    },
    setStatus: value => {
      setStatus(value);
      setPage(1);
    },
    setSort: value => {
      setSort(value);
      setPage(1);
    },
    setPage,
    reset: () => {
      setSearch('');
      setStatus('all');
      setSort(initialSort);
      setPage(1);
    }
  };
}
function CollectionToolbar({
  model,
  rows,
  statusOf,
  options,
  placeholder,
  priorityLabel
}) {
  return <div className="space-y-3">
      {options && <StatusFilters options={options} rows={rows} statusOf={statusOf} value={model.status} onChange={model.setStatus} />}
      <div className="fo-toolbar">
        <SearchBox placeholder={placeholder} value={model.search} onChange={model.setSearch} />
        <select aria-label="Sort records" className="fo-control" value={model.sort} onChange={event => model.setSort(event.target.value)}>
          {priorityLabel && <option value="priority">{priorityLabel}</option>}
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      <p className={cn(muted, 'text-xs')} aria-live="polite">Showing {model.filtered.length} of {rows.length} records</p>
    </div>;
}
function CollectionResults({
  model,
  render,
  emptyText,
  grid = true
}) {
  if (!model.filtered.length) return <div className="rounded-3xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-700">
      <IconTile icon={SearchGlyph} />
      <p className={cn(muted, 'mt-3 text-sm')}>{model.search || model.status !== 'all' ? 'No matching records.' : emptyText}</p>
      {(model.search || model.status !== 'all') && <button type="button" className={cn(button, 'mt-3')} onClick={model.reset}>Reset filters</button>}
    </div>;
  return <>
      <div className={grid ? 'fo-detail-grid' : 'min-w-0'}>{model.rows.map(render)}</div>
      {model.totalPages > 1 && <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={button} disabled={model.page === 1} onClick={() => model.setPage(model.page - 1)}>Previous</button>
          <span className={cn(muted, 'text-xs')}>Page {model.page} of {model.totalPages}</span>
          <button type="button" className={button} disabled={model.page === model.totalPages} onClick={() => model.setPage(model.page + 1)}>Next</button>
        </div>}
    </>;
}
const allOption = {
  value: 'all',
  label: 'All'
};
const projectOptions = [allOption, ...Object.entries(STATUS).map(([value, [label, tone]]) => ({
  value,
  label,
  tone
}))];
function projectStatus(project) {
  return normalizeStatus(project.status);
}
function projectTitle(project) {
  return project.title || project.name || 'Untitled project';
}
function projectOwner(project) {
  return project.student_name || project.creator?.full_name || project.created_by_name;
}
function projectKind(project) {
  const kind = String(project.ownership_mode || project.project_mode || project.ownership_type || project.collaboration_type || project.visibility || '').toLowerCase();
  if (['private', 'personal', 'solo', 'individual'].includes(kind)) return 'Personal project';
  if (['team', 'collaborative'].includes(kind)) return 'Team project';
  return null;
}
const reviewOrder = {
  submitted: 0,
  under_review: 1,
  changes_requested: 2,
  rejected: 3,
  approved: 4
};
function ProjectRecord({
  project
}) {
  const kind = projectKind(project);
  const members = Array.isArray(project.members) ? project.members : Array.isArray(project.project_members) ? project.project_members : null;
  const memberCount = count(project.member_count ?? project.active_member_count ?? members?.length);
  const feedback = project.latest_rejection || project.latest_review || project.review;
  const message = feedback?.overall_comment || feedback?.comment || feedback?.feedback || project.review_message || project.faculty_feedback || project.rejection_reason;
  const status = projectStatus(project);
  const children = <>
      <FieldRows fields={[{
      label: 'Category',
      value: project.category?.name || project.category_name || project.project_type,
      icon: Layers
    }, {
      label: 'Submitted by',
      value: projectOwner(project),
      icon: PersonGlyph
    }, {
      label: 'Team members',
      value: memberCount,
      icon: Users
    }, {
      label: 'Stage',
      value: project.stage?.name || project.stage,
      icon: Flag
    }, {
      label: 'Submitted',
      value: formatOverviewDate(project.submitted_at),
      icon: CalendarDays
    }, {
      label: 'Updated',
      value: formatOverviewDate(project.updated_at),
      icon: Clock3
    }, {
      label: 'Deadline',
      value: formatOverviewDate(project.deadline || project.target_end_date),
      icon: CalendarDays
    }, {
      label: 'Revision',
      value: project.current_revision,
      icon: FileEdit
    }]} />
      <RevealText label="Problem statement" text={project.problem_statement} />
      <RevealText label="Objectives" text={project.objectives} />
      <RevealText label="Methodology" text={project.methodology} />
      <RevealText label="Expected outcome" text={project.expected_outcome} />
      <RevealText label="Team details" text={members?.map(member => member.user?.full_name || member.profile?.full_name || member.full_name || member.name)} />
      <RevealText label="Technologies" text={(project.technologies || project.project_technologies || []).map?.(item => item.technology?.name || item.name || item)} />
      {message && <div className={cn('rounded-2xl p-3 text-xs leading-relaxed', TONES[STATUS[status]?.[1] || 'zinc'])}>
        <p className="font-semibold">{STATUS[status]?.[0] || 'Review'} message</p>
        <p className="mt-1 whitespace-pre-wrap break-words">{displayValue(message)}</p>
      </div>}
    </>;
  return <RecordCard title={projectTitle(project)} subtitle={project.project_code} icon={FolderKanban} tone="violet" status={<><Badge status={status} />{kind && <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', TONES[kind === 'Team project' ? 'amber' : 'violet'])}>{kind}</span>}</>} statement={project.short_description || project.description || project.problem_statement} footer={<><span className={cn(muted, 'text-xs break-all')}>{project.project_code || ''}</span>{project.id && <Link className={button} to={'/faculty/reviews/' + encodeURIComponent(project.id)}>View review<ArrowRight size={14} /></Link>}</>}>
    {children}
  </RecordCard>;
}
function ProjectsOverview({
  query
}) {
  const source = readRows(query.data, 'projects');
  const rows = source?.map(item => item.project ? {
    ...item,
    ...item.project
  } : item) || [];
  const model = useCollection(rows, {
    statusOf: projectStatus,
    searchFields: p => [projectTitle(p), p.project_code, projectOwner(p), p.short_description, p.description, p.category?.name, p.project_type],
    priority: (a, b) => (reviewOrder[projectStatus(a)] ?? 9) - (reviewOrder[projectStatus(b)] ?? 9),
    initialSort: 'priority'
  });
  return <DetailSection id="overview-projects" title="Assigned project review queue" description="Projects submitted specifically to your faculty account" icon={FolderKanban} tone="violet" to="/faculty/dashboard" linkLabel="Review workspace">
      <QueryState query={query} rows={source} label="project reviews">
        <CollectionToolbar model={model} rows={rows} statusOf={projectStatus} options={projectOptions.filter(o => o.value === 'all' || ['submitted', 'under_review', 'changes_requested', 'approved', 'rejected'].includes(o.value) || rows.some(r => projectStatus(r) === o.value))} placeholder="Search projects, ID or owner" priorityLabel="Needs review first" />
        <CollectionResults model={model} emptyText="No project submissions available." render={(project, i) => <ProjectRecord key={project.id || i} project={project} />} />
      </QueryState>
    </DetailSection>;
}
const groupStates = {
  active: ['Active', 'sky', Activity],
  draft: ['Draft', 'zinc', FileEdit],
  overdue: ['Overdue', 'rose', AlertCircle],
  scheduled: ['Upcoming', 'amber', Clock3],
  closed: ['Closed', 'zinc', Lock],
  published: ['Published', 'emerald', CheckCircle2]
};
function groupStatus(group) {
  if (group.is_published === false) return 'draft';
  if (['closed', 'archived', 'cancelled', 'canceled', 'inactive'].includes(String(group.status || group.state || '').toLowerCase())) return 'closed';
  const today = dayKey(new Date());
  const end = dayKey(group.submission_deadline);
  const start = dayKey(group.starts_at);
  if (end !== null && end < today) return 'overdue';
  if (start !== null && start > today) return 'scheduled';
  return 'active';
}
const groupOptions = [allOption, ...Object.entries(groupStates).filter(([key]) => key !== 'published').map(([value, [label, tone]]) => ({
  value,
  label,
  tone
}))];
function GroupRecord({
  group,
  onInspect,
  selected
}) {
  const status = groupStatus(group);
  return <RecordCard title={group.title || group.name || 'Untitled group'} subtitle={group.group_code || group.code} icon={FolderOpen} tone="emerald" status={<><Badge status={status} mapping={groupStates} />{status !== 'draft' && <Badge status="published" mapping={groupStates} />}</>} statement={group.description} footer={<div className="fo-record-actions flex flex-wrap items-center gap-2">
          {group.id && <button type="button" className={button} aria-expanded={selected} onClick={() => onInspect(group.id)}>{selected ? 'Hide submissions' : 'Submissions'}<Chevron size={14} /></button>}
          {group.id && <Link className={button} to={'/faculty/groups/' + encodeURIComponent(group.id)}>Open group<ArrowRight size={14} /></Link>}
        </div>}>
      <FieldRows fields={[{
      label: 'Coordinator',
      value: group.coordinator_name || group.creator?.full_name,
      icon: PersonGlyph
    }, {
      label: 'Supervisor',
      value: group.supervisor_name,
      icon: PersonGlyph
    }, {
      label: 'Branch',
      value: group.branch,
      icon: GraduationCap
    }, {
      label: 'Semester',
      value: group.semester,
      icon: Layers
    }, {
      label: 'Session',
      value: group.session_year || group.academic_year,
      icon: CalendarDays
    }, {
      label: 'Deadline',
      value: formatOverviewDate(group.submission_deadline),
      icon: Flag
    }, {
      label: 'Submissions',
      value: count(group.submission_count ?? group.submissions_count),
      icon: FolderKanban
    }]} />
    </RecordCard>;
}
const submissionStates = {
  ...STATUS,
  submitted: ['Submitted', 'sky', Send]
};
function submissionStatus(submission) {
  return normalizeStatus(submission.faculty_review?.decision || (submission.approval_requested_at ? 'under_review' : submission.status) || 'submitted');
}
function GroupSubmissions({
  id,
  group,
  userId,
  onClose
}) {
  const query = useQuery({
    queryKey: scopeKey(userId, 'group', id),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'groups/' + encodeURIComponent(id), { signal }),
    enabled: Boolean(id && userId && group?.created_by === userId),
    ...OVERVIEW_CACHE,
    staleTime: 15 * 60_000
  });
  const source = query.data?.faculty_id === userId && ![401,403,404].includes(query.error?.status) ? readRows(query.data, 'submissions') : null;
  const rows = source || [];
  const model = useCollection(rows, {
    statusOf: submissionStatus,
    searchFields: s => [s.project_title, s.title, s.student?.full_name, s.student_name, s.status]
  });
  return <div className="space-y-3 rounded-3xl border border-zinc-200 p-4 dark:border-zinc-700">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={cn(heading, 'text-sm')}>{group?.title || group?.name || 'Group'} submissions</h3>
        <button type="button" className={button} onClick={onClose}>Close</button>
      </div>
      <QueryState query={query} rows={source} label="submissions">
        <CollectionToolbar model={model} rows={rows} statusOf={submissionStatus} placeholder="Search submissions" />
        <CollectionResults model={model} emptyText="No submissions in this group." grid={false} render={(submission, i) => <div key={submission.id || i} className="fo-compact-row flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className={cn(heading, 'break-words text-sm')}>{submission.project_title || submission.title || submission.project?.title || 'Submission'}</p>
              <p className={cn(muted, 'mt-1 text-xs')}>{submission.student?.full_name || submission.student_name || ''}</p>
              <RevealText label="Review feedback" text={submission.faculty_review?.feedback || submission.faculty_feedback || submission.review_feedback || submission.review_message || submission.feedback || submission.latest_review?.overall_comment} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge status={submissionStatus(submission)} mapping={submissionStates} />
              {submission.id && <Link className={button} to={'/faculty/groups/' + encodeURIComponent(id) + '?submission=' + encodeURIComponent(submission.id)}>View submission<ArrowRight size={14} /></Link>}
            </div>
          </div>} />
      </QueryState>
    </div>;
}
function GroupsOverview({
  query,
  source,
  userId
}) {
  const rows = source || [];
  const [selected, setSelected] = useState(null);
  const current = rows.find(group => group.id === selected);
  const model = useCollection(rows, {
    statusOf: groupStatus,
    searchFields: g => [g.title, g.name, g.branch, g.semester, g.session_year, g.academic_year, g.coordinator_name, g.description],
    priority: (a, b) => (dayKey(a.submission_deadline) ?? Infinity) - (dayKey(b.submission_deadline) ?? Infinity)
  });
  return <DetailSection id="overview-groups" title="My submission groups" description="Groups created by your faculty account" icon={FolderOpen} tone="emerald" to="/faculty/groups">
      <QueryState query={query} rows={source} label="groups">
        <CollectionToolbar model={model} rows={rows} statusOf={groupStatus} options={groupOptions} placeholder="Search groups, branch or coordinator" priorityLabel="Deadline first" />
        <CollectionResults model={model} emptyText="No submission groups available." render={(group, i) => <GroupRecord key={group.id || i} group={group} selected={group.id === selected} onInspect={id => setSelected(old => old === id ? null : id)} />} />
        {current && <GroupSubmissions key={selected} id={selected} group={current} userId={userId} onClose={() => setSelected(null)} />}
      </QueryState>
      <Link to="/faculty/groups/new" className={button}><FolderOpen size={15} />Create group<ArrowRight size={14} /></Link>
    </DetailSection>;
}
const meetingStates = {
  scheduled: ['Scheduled', 'sky', Clock3],
  completed: ['Completed', 'emerald', CheckCircle2],
  cancelled: ['Cancelled', 'rose', AlertCircle]
};
function meetingState(meeting) {
  const status = String(meeting.status || 'unknown').toLowerCase();
  return status === 'canceled' ? 'cancelled' : status;
}
const meetingOptions = [allOption, ...Object.entries(meetingStates).map(([value, [label, tone]]) => ({
  value,
  label,
  tone
}))];
function meetingDeadline(meeting) {
  return timestamp(meeting.meeting_date);
}
function meetingPriority(a, b) {
  const today = dayKey(new Date());
  const upcoming = m => meetingState(m) === 'scheduled' && (dayKey(m.meeting_date) ?? 0) >= today;
  return Number(upcoming(b)) - Number(upcoming(a)) || (upcoming(a) ? meetingDeadline(a) - meetingDeadline(b) : meetingDeadline(b) - meetingDeadline(a));
}
function MeetingRecord({
  meeting
}) {
  const participants = Array.isArray(meeting.participants) ? meeting.participants : Array.isArray(meeting.students) ? meeting.students : null;
  const status = meetingState(meeting);
  const starts = timeLabel(meeting.start_time);
  const ends = timeLabel(meeting.end_time);
  const attendance = participants?.reduce((acc, p) => {
    const key = String(p.response_status || p.invitation_status || p.response || p.status || '').toLowerCase();
    if (key === 'accepted') acc.accepted++;else if (key === 'declined' || key === 'rejected') acc.declined++;else if (['pending', 'invited', 'awaiting', 'awaiting_response'].includes(key)) acc.pending++;
    return acc;
  }, {
    accepted: 0,
    declined: 0,
    pending: 0
  });
  return <RecordCard title={meeting.title || 'Untitled meeting'} subtitle={formatOverviewDate(meeting.meeting_date)} icon={CalendarDays} tone="sky" status={<Badge status={status} mapping={meetingStates} />} statement={meeting.description || meeting.agenda} footer={<Link className={button} to="/faculty/meetings">Meeting room<ArrowRight size={14} /></Link>}>
      <FieldRows fields={[{
      label: 'Date',
      value: formatOverviewDate(meeting.meeting_date),
      icon: CalendarDays
    }, {
      label: 'Time',
      value: [starts, ends].filter(Boolean).join(' – '),
      icon: Clock3
    }, {
      label: 'Mentor',
      value: meeting.mentor_name || meeting.supervisor_name,
      icon: PersonGlyph
    }, {
      label: 'Location',
      value: meeting.location || meeting.venue,
      icon: Flag
    }, {
      label: 'Meeting type',
      value: (meeting.meeting_mode || meeting.meeting_type) ? humanize(meeting.meeting_mode || meeting.meeting_type) : null,
      icon: Layers
    }, {
      label: 'Invitees',
      value: count(meeting.participant_count ?? participants?.length),
      icon: Users
    }]} />
      {attendance && attendance.accepted + attendance.declined + attendance.pending > 0 && <div className="flex flex-wrap gap-1.5 text-xs">
          <span className={cn('rounded-full px-2.5 py-1', TONES.emerald)}>Accepted {attendance.accepted}</span>
          <span className={cn('rounded-full px-2.5 py-1', TONES.rose)}>Declined {attendance.declined}</span>
          <span className={cn('rounded-full px-2.5 py-1', TONES.amber)}>Awaiting {attendance.pending}</span>
        </div>}
      <RevealText label="Meeting instructions" text={meeting.instructions} />
    </RecordCard>;
}
function MeetingsOverview({
  query,
  source
}) {
  const rows = source || [];
  const model = useCollection(rows, {
    statusOf: meetingState,
    searchFields: m => [m.title, m.description, m.agenda, m.mentor_name, m.location, m.meeting_date],
    priority: meetingPriority,
    initialSort: 'priority'
  });
  return <DetailSection id="overview-meetings" title="My meetings & supervision" description="Meetings created by your faculty account and invitation responses" icon={CalendarDays} tone="sky" to="/faculty/meetings" linkLabel="Meeting room">
      <QueryState query={query} rows={source} label="meetings">
        <CollectionToolbar model={model} rows={rows} statusOf={meetingState} options={meetingOptions} placeholder="Search meetings or mentor" priorityLabel="Upcoming first" />
        <CollectionResults model={model} emptyText="No meetings available." render={(meeting, i) => <MeetingRecord key={meeting.id || i} meeting={meeting} />} />
      </QueryState>
    </DetailSection>;
}
const messageStates = {
  unread: ['Unread', 'sky', ChatGlyph],
  read: ['Read', 'zinc', CheckCircle2]
};
function conversationState(conversation) {
  const unread = count(conversation.unread_count);
  return unread === null ? 'unknown' : unread > 0 ? 'unread' : 'read';
}
function conversationPerson(conversation) {
  return conversation.user || conversation.student || conversation;
}
function ConversationRow({
  conversation
}) {
  const person = conversationPerson(conversation);
  const state = conversationState(conversation);
  const last = conversation.last_message;
  return <article className="fo-compact-row">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <IconTile icon={PersonGlyph} tone={state === 'unread' ? 'sky' : 'zinc'} />
          <div className="min-w-0">
            <h3 className={cn(heading, 'break-words text-sm')}>{getName(person)}</h3>
            <p className={cn(muted, 'mt-1 break-words text-xs')}>{formatOverviewDate(last?.created_at || conversation.updated_at, true) || 'No recent timestamp'}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state !== 'unknown' && <Badge status={state} mapping={messageStates} />}
          {count(conversation.unread_count) > 0 && <span className="text-xs font-semibold">{count(conversation.unread_count)} new</span>}
        </div>
      </div>
      {last?.message && <div className="mt-2"><RevealText label="Latest message" text={last.message} /></div>}
    </article>;
}
function MessagesOverview({
  query
}) {
  const source = readRows(query.data, 'conversations');
  const rows = (source || []).map(row => ({
    ...row,
    updated_at: row.last_message?.created_at || row.updated_at
  }));
  const model = useCollection(rows, {
    statusOf: conversationState,
    searchFields: c => [getName(conversationPerson(c)), conversationPerson(c).email],
    priority: (a, b) => (count(b.unread_count) || 0) - (count(a.unread_count) || 0),
    initialSort: 'priority'
  });
  return <DetailSection id="overview-messages" title="Messages" description="Recent conversations and unread messages" icon={ChatGlyph} tone="sky" to="/faculty/meetings?tab=messages" linkLabel="Open messages">
      <QueryState query={query} rows={source} label="conversations">
        <CollectionToolbar model={model} rows={rows} statusOf={conversationState} options={[allOption, {
        value: 'unread',
        label: 'Unread',
        tone: 'sky'
      }, {
        value: 'read',
        label: 'Read',
        tone: 'zinc'
      }]} placeholder="Search conversations" priorityLabel="Unread first" />
        <CollectionResults model={model} emptyText="No conversations yet." grid={false} render={(conversation, i) => <ConversationRow key={conversation.id || conversation.user?.id || i} conversation={conversation} />} />
      </QueryState>
    </DetailSection>;
}
const noteStates = {
  overdue: ['Follow-up overdue', 'rose', Flag],
  due: ['Follow-up today', 'amber', Clock3],
  upcoming: ['Upcoming follow-up', 'sky', CalendarDays],
  none: ['No follow-up date', 'zinc', Clock3]
};
function noteState(note) {
  const day = dayKey(note.follow_up_date);
  const today = dayKey(new Date());
  if (day === null) return 'none';
  if (day < today) return 'overdue';
  if (day === today) return 'due';
  return 'upcoming';
}
function NoteRecord({
  note
}) {
  const person = note.student || note.profile || {};
  return <RecordCard title={note.title || getName({
    ...person,
    student_name: note.student_name
  })} icon={FileEdit} tone="amber" status={<Badge status={noteState(note)} mapping={noteStates} />} footer={<Link to="/faculty/meetings?tab=notes" className={button}>Supervision notes<ArrowRight size={14} /></Link>}>
      <FieldRows fields={[{
      label: 'Student',
      value: person.full_name || note.student_name,
      icon: PersonGlyph
    }, {
      label: 'Meeting date',
      value: formatOverviewDate(note.meeting_date || note.session_date),
      icon: CalendarDays
    }, {
      label: 'Follow-up',
      value: formatOverviewDate(note.follow_up_date),
      icon: Flag
    }, {
      label: 'Recorded',
      value: formatOverviewDate(note.created_at),
      icon: Clock3
    }]} />
      <RevealText label="Session summary" text={note.summary} />
      <RevealText label="Agreed next steps" text={note.next_steps || note.nextSteps} />
    </RecordCard>;
}
function NotesOverview({
  query
}) {
  const source = readRows(query.data, 'notes');
  const rows = source || [];
  const model = useCollection(rows, {
    statusOf: noteState,
    searchFields: n => [n.title, n.student?.full_name, n.profile?.full_name, n.student_name],
    priority: (a, b) => (dayKey(a.follow_up_date) ?? Infinity) - (dayKey(b.follow_up_date) ?? Infinity),
    initialSort: 'priority'
  });
  const options = [allOption, ...Object.entries(noteStates).map(([value, [label, tone]]) => ({
    value,
    label,
    tone
  }))];
  return <DetailSection id="overview-notes" title="My supervision notes" description="Your recorded sessions, next steps and follow-up dates" icon={FileEdit} tone="amber" to="/faculty/meetings?tab=notes" linkLabel="Open notes">
      <QueryState query={query} rows={source} label="notes">
        <CollectionToolbar model={model} rows={rows} statusOf={noteState} options={options} placeholder="Search notes or student" priorityLabel="Follow-up first" />
        <CollectionResults model={model} emptyText="No supervision notes yet." render={(note, i) => <NoteRecord key={note.id || i} note={note} />} />
      </QueryState>
    </DetailSection>;
}
function alertState(alert) {
  return alert.is_read === true ? 'read' : alert.is_read === false ? 'unread' : 'unknown';
}
function AlertsOverview({
  query
}) {
  const source = readRows(query.data, 'notifications');
  const rows = source || [];
  const model = useCollection(rows, {
    statusOf: alertState,
    searchFields: a => [a.title, a.message, a.type],
    priority: (a, b) => Number(alertState(b) === 'unread') - Number(alertState(a) === 'unread'),
    initialSort: 'priority'
  });
  return <DetailSection id="overview-alerts" title="Notifications" description="Workspace updates and unread alerts" icon={BellGlyph} tone="amber">
      <QueryState query={query} rows={source} label="notifications">
        <CollectionToolbar model={model} rows={rows} statusOf={alertState} options={[allOption, {
        value: 'unread',
        label: 'Unread',
        tone: 'sky'
      }, {
        value: 'read',
        label: 'Read',
        tone: 'zinc'
      }]} placeholder="Search notifications" priorityLabel="Unread first" />
        <CollectionResults model={model} emptyText="No notifications available." grid={false} render={(alert, i) => <article key={alert.id || i} className="fo-compact-row">
            <div className="flex items-start gap-3">
              <IconTile icon={BellGlyph} tone={alertState(alert) === 'unread' ? 'amber' : 'zinc'} small />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className={cn(heading, 'break-words text-sm')}>{alert.title || humanize(alert.type || 'Notification')}</h3>
                  {alertState(alert) !== 'unknown' && <Badge status={alertState(alert)} mapping={messageStates} />}
                </div>
                {alert.message && <p className={cn(muted, 'mt-1 whitespace-pre-wrap break-words text-sm')}>{displayValue(alert.message)}</p>}
                <p className={cn(muted, 'mt-1 text-xs')}>{formatOverviewDate(alert.created_at, true)}</p>
              </div>
            </div>
          </article>} />
      </QueryState>
    </DetailSection>;
}
function StudentLookupOverview({ userId }) {
  const [registration, setRegistration] = useState('');
  const [roll, setRoll] = useState('');
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const sequence = useRef(0);
  const normalize = value => String(value ?? '').trim().toLowerCase();
  useEffect(() => () => {
    sequence.current++;
  }, []);
  const clearResult = () => {
    sequence.current++;
    setStudent(null);
    setNotice('');
    setLoading(false);
  };
  const find = async event => {
    event.preventDefault();
    const code = registration.trim(),
      rollCode = roll.trim();
    if (!code || !rollCode) return;
    const request = ++sequence.current;
    setLoading(true);
    setStudent(null);
    setNotice('');
    try {
      const response = await fetchWorkspace(userId, 'student-lookup', { body: { registrationNumber: code, rollNumber: rollCode } });
      if (request !== sequence.current) return;
      const matches = ['students', 'profiles', 'results', 'users', 'items'].map(key => readRows(response, key)).find(Array.isArray) ?? [response?.student, response?.profile, response?.user, response?.data?.student, response?.data?.profile, response?.data?.user, response].filter(item => item && typeof item === 'object');
      const match = matches.find(item => normalize(item.registration_number) === normalize(code) && normalize(item.roll_number) === normalize(rollCode));
      setStudent(match || null);
      if (!match) setNotice('No matching student associated with your workspace.');
    } catch {
      if (request === sequence.current) setNotice('Unable to look up the student. Please try again.');
    } finally {
      if (request === sequence.current) setLoading(false);
    }
  };
  return <DetailSection id="overview-lookup" title="Student lookup" description="Find a student associated with your assigned projects, groups or supervision." icon={SearchGlyph} tone="sky">
      <form onSubmit={find} className="space-y-3">
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
            Registration number
            <input className="fo-control" autoComplete="off" required value={registration} onChange={event => {
            clearResult();
            setRegistration(event.target.value);
          }} placeholder="Enter registration number" />
          </label>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
            Roll number
            <input className="fo-control" autoComplete="off" required value={roll} onChange={event => {
            clearResult();
            setRoll(event.target.value);
          }} placeholder="Enter roll number" />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={cn(button, 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900')} type="submit" disabled={loading || !registration.trim() || !roll.trim()}>
            {loading ? <LoadingSpinner size={15}/> : <SearchGlyph size={15} />}{loading ? 'Searching…' : 'Find student'}
          </button>
          <button type="button" className={button} onClick={() => {
          clearResult();
          setRegistration('');
          setRoll('');
        }}>Reset</button>
        </div>
      </form>
      {loading && <LoadingRecord label="student profile" compact/>}
      {notice && <p className={cn(muted, 'text-sm')} role="status">{notice}</p>}
      {student && <div className="rounded-3xl border border-zinc-200 p-4 dark:border-zinc-700" aria-live="polite">
        <div className="mb-3 flex items-center gap-3">
          <IconTile icon={PersonGlyph} tone="sky" />
          <h3 className={cn(heading, 'text-base')}>{getName(student)}</h3>
        </div>
        <FieldRows fields={[{
        label: 'Registration',
        value: student.registration_number,
        icon: List
      }, {
        label: 'Roll number',
        value: student.roll_number,
        icon: List
      }, {
        label: 'Branch',
        value: student.branch,
        icon: GraduationCap
      }, {
        label: 'Semester',
        value: student.semester,
        icon: Layers
      }, {
        label: 'Session',
        value: student.session_year || student.academic_year,
        icon: CalendarDays
      }]} />
      </div>}
    </DetailSection>;
}
function SupervisionMetrics({
  conversationsQuery,
  notesQuery,
  notificationsQuery
}) {
  const conversations = readRows(conversationsQuery.data, 'conversations');
  const notes = readRows(notesQuery.data, 'notes');
  const alerts = readRows(notificationsQuery.data, 'notifications');
  const unreadMessages = conversations && conversations.every(row => count(row.unread_count) !== null) ? conversations.reduce((sum, row) => sum + count(row.unread_count), 0) : null;
  const unreadAlerts = alerts && alerts.every(row => typeof row.is_read === 'boolean') ? alerts.filter(row => !row.is_read).length : null;
  return <MetricSection title="Supervision activity" icon={ChatGlyph} tone="sky" to="/faculty/meetings?tab=notes" label="Supervision" loading={conversationsQuery.isFetching || notesQuery.isFetching || notificationsQuery.isFetching} extraAction={(conversationsQuery.deferred || notesQuery.deferred || notificationsQuery.deferred) ? (
    <button type="button" className={cn(button, 'min-h-9 px-3 text-xs')} onClick={() => {
      if (conversationsQuery.deferred) conversationsQuery.load();
      if (notesQuery.deferred) notesQuery.load();
      if (notificationsQuery.deferred) notificationsQuery.load();
    }}>
      Load metrics
    </button>
  ) : null} items={[{
    label: 'Unread messages',
    value: unreadMessages,
    icon: ChatGlyph,
    tone: 'sky'
  }, {
    label: 'Supervision notes',
    value: notes?.length,
    icon: FileEdit,
    tone: 'violet'
  }, {
    label: 'Follow-ups today',
    value: notes?.filter(note => noteState(note) === 'due').length,
    icon: Clock3,
    tone: 'amber'
  }, {
    label: 'Past follow-up dates',
    value: notes?.filter(note => noteState(note) === 'overdue').length,
    icon: Flag,
    tone: 'rose'
  }, {
    label: 'Unread alerts',
    value: unreadAlerts,
    icon: BellGlyph,
    tone: 'amber'
  }]} />;
}
function WorkspaceLinks() {
  const links = [{
    title: 'Review projects',
    to: '/faculty/dashboard',
    icon: FolderKanban,
    tone: 'violet'
  }, {
    title: 'Create a submission group',
    to: '/faculty/groups/new',
    icon: FolderOpen,
    tone: 'emerald'
  }, {
    title: 'Manage meetings',
    to: '/faculty/meetings',
    icon: CalendarDays,
    tone: 'sky'
  }, {
    title: 'Open conversations',
    to: '/faculty/meetings?tab=messages',
    icon: ChatGlyph,
    tone: 'sky'
  }, {
    title: 'Record supervision notes',
    to: '/faculty/meetings?tab=notes',
    icon: FileEdit,
    tone: 'amber'
  }, {
    title: 'Faculty profile',
    to: '/faculty/profile',
    icon: PersonGlyph,
    tone: 'zinc'
  }];
  return <DetailSection id="overview-workspace" title="Workspace shortcuts" icon={Layers} tone="zinc">
      <div className="grid min-w-0 gap-1 sm:grid-cols-2 lg:grid-cols-3">
        {links.map(({
        title,
        to,
        icon,
        tone
      }) => <Link key={to} to={to} className="fo-quick-link">
            <IconTile icon={icon} tone={tone} small />
            <span className="min-w-0 flex-1 break-words text-sm font-medium">{title}</span>
            <ArrowUpRight size={15} className="text-zinc-400" />
          </Link>)}
      </div>
    </DetailSection>;
}
// Overview is deliberately snapshot-based. Other workspace screens retain their
// own refresh rules and mutations can still invalidate these shared keys.
const OVERVIEW_CACHE = {
  placeholderData: undefined,
  staleTime: 15 * 60_000,
  gcTime: 30 * 60_000,
  refetchOnMount: true,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchInterval: false,
  refetchIntervalInBackground: false,
  retry: false,
  retryOnMount: false,
};

function useDeferredOverviewQuery({ queryKey, queryFn, userId }) {
  const [requestedFor, setRequestedFor] = useState(null);
  const requested = Boolean(userId && requestedFor === userId);
  const query = useQuery({
    ...OVERVIEW_CACHE,
    queryKey,
    queryFn,
    enabled: requested,
    staleTime: 15 * 60_000,
    placeholderData: undefined,
  });
  return {
    ...query,
    data: query.data?.faculty_id === userId && ![401, 403].includes(query.error?.status) ? query.data : undefined,
    deferred: !requested,
    load: () => {
      if (userId) setRequestedFor(userId);
    },
  };
}

function OverviewHero({ refreshing, initialLoading, refresh, exportOverview, canExport, lastUpdatedAt, facultyName }) {
  return (
    <section className="fo-hero min-w-0 overflow-hidden rounded-[28px] border border-zinc-200 bg-white dark:border-zinc-700/60 dark:bg-zinc-900">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 p-4 sm:px-5 sm:py-5">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <span className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14', TONES.sky)}>
            <ChartNoAxesColumn size={24} />
          </span>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">Faculty overview</h1>
            <p className={cn(muted, 'mt-1 text-xs leading-5 sm:text-sm')}>Your assigned projects, submission groups, meetings and supervision.</p>
          </div>
        </div>
        <div className="fo-header-actions flex min-w-0 flex-wrap items-center gap-2">
          <button type="button" className={button} disabled={!canExport} onClick={exportOverview}>
            <Download size={15} />Export
          </button>
          <button type="button" className={button} disabled={refreshing} onClick={refresh}>
            {refreshing ? <LoadingSpinner size={15}/> : <RefreshCw size={15}/>}
            {initialLoading ? 'Loading…' : refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <Link to="/faculty/dashboard" className={cn(button, 'fo-hero-primary')}>
            <FolderKanban size={15} />Review queue<ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50/60 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800/30 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"><ShieldCheck size={15}/> {facultyName ? facultyName + ' · My workspace' : 'My workspace'}</span>
          <Link to="/faculty/groups" className={cn(muted, 'inline-flex items-center gap-1.5 text-xs font-medium')}>
            <FolderOpen size={14} className="text-emerald-600 dark:text-emerald-400" />Submission groups
          </Link>
          <Link to="/faculty/meetings" className={cn(muted, 'inline-flex items-center gap-1.5 text-xs font-medium')}>
            <CalendarDays size={14} className="text-sky-600 dark:text-sky-400" />Meeting room
          </Link>
        </div>
        {lastUpdatedAt > 0 && (
          <span className={cn(muted, 'flex items-center gap-1.5 text-[11px]')}>
            <Clock3 size={13} />Last updated: {formatOverviewDate(lastUpdatedAt, true)}
          </span>
        )}
      </div>
      {refreshing && <><div className="fo-loading-track" aria-hidden="true"/><span role="status" className="sr-only">{initialLoading ? 'Loading faculty workspace' : 'Refreshing faculty workspace'}</span></>}
    </section>
  );
}

export default function AdminDashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const userId = user?.id;
  if (authLoading && !userId) return <FacultyWorkspaceBoundary><div className="faculty-overview-page"><style>{styles + detailStyles + polishedStyles}</style><div className="rounded-[28px] border border-zinc-200 bg-white p-5 dark:border-zinc-700 dark:bg-zinc-900"><LoadingRecord label="faculty workspace" compact/></div></div></FacultyWorkspaceBoundary>;
  if (!userId) return <FacultyWorkspaceBoundary><div className="rounded-3xl border p-6 text-sm">Sign in to load your faculty workspace.</div></FacultyWorkspaceBoundary>;
  return <FacultyOverview key={userId} userId={userId} profile={profile} />;
}

function FacultyOverview({ userId, profile }) {
  const statsQuery = useQuery({
    ...OVERVIEW_CACHE,
    queryKey: scopeKey(userId, 'summary'),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'summary', { signal }),
    enabled: Boolean(userId),
  });
  const reviewsQuery = useDeferredOverviewQuery({
    queryKey: scopeKey(userId, 'projects'),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'projects', { signal }),
    userId,
  });
  const groupsQuery = useDeferredOverviewQuery({
    queryKey: scopeKey(userId, 'groups'),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'groups', { signal }),
    userId,
  });
  const meetingsQuery = useDeferredOverviewQuery({
    queryKey: scopeKey(userId, 'meetings'),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'meetings', { signal }),
    userId,
  });
  const conversationsQuery = useDeferredOverviewQuery({
    queryKey: scopeKey(userId, 'conversations'),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'conversations', { signal }),
    userId,
  });
  const notesQuery = useDeferredOverviewQuery({
    queryKey: scopeKey(userId, 'notes'),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'notes', { signal }),
    userId,
  });
  const notificationsQuery = useDeferredOverviewQuery({
    queryKey: scopeKey(userId, 'notifications'),
    queryFn: ({ signal }) => fetchWorkspace(userId, 'notifications', { signal }),
    userId,
  });
  const openSection = id => {
    if (id === 'overview-projects') reviewsQuery.load();
    if (id === 'overview-groups') groupsQuery.load();
    if (id === 'overview-meetings') meetingsQuery.load();
    if (id === 'overview-messages') conversationsQuery.load();
    if (id === 'overview-notes') notesQuery.load();
    if (id === 'overview-alerts') notificationsQuery.load();
  };
  const summary = statsQuery.data?.faculty_id === userId && ![401,403].includes(statsQuery.error?.status) ? statsQuery.data : null;
  const stats = summary?.stats;
  const groups = summary?.groups ?? null;
  const meetings = summary?.meetings ?? null;
  const records = Array.isArray(stats?.recent_projects) ? stats.recent_projects : [];
  const statuses = useMemo(() => {
    const result = {};
    Object.entries(stats?.by_status || {}).forEach(([key, value]) => {
      const status = normalizeStatus(key),
        valid = count(value);
      if (valid != null) result[status] = (result[status] || 0) + valid;
    });
    return result;
  }, [stats?.by_status]);
  const total = count(stats?.total_projects);
  const statusAvailable = Boolean(stats?.by_status && (Object.keys(statuses).length || total === 0));
  const sum = Object.values(statuses).reduce((a, b) => a + b, 0);
  const statusTotal = statusAvailable ? Math.max(sum, total ?? 0) : 0;
  const pipeline = statusAvailable ? [...ORDER, ...Object.keys(statuses).filter(key => !ORDER.includes(key))].filter(key => statuses[key] != null).map(key => ({
    key,
    label: STATUS[key]?.[0] || key.replace(/_/g, ' '),
    tone: STATUS[key]?.[1] || 'zinc',
    icon: STATUS[key]?.[2] || AlertCircle,
    value: statuses[key]
  })) : [];
  if (statusAvailable && statusTotal > sum) pipeline.push({
    key: 'unclassified',
    label: 'Other / unclassified',
    tone: 'zinc',
    icon: AlertCircle,
    value: statusTotal - sum
  });
  const approved = statusAvailable ? statuses.approved ?? 0 : null;
  const rejected = statusAvailable ? statuses.rejected ?? 0 : null;
  const pending = count(stats?.awaiting_review),
    active = count(stats?.active);
  const reviewed = approved == null || rejected == null ? null : approved + rejected;
  const approvalRate = percent(approved, total),
    reviewCompletion = percent(reviewed, total);
  const approvalOfDecisions = percent(approved, reviewed);

  // Aggregate counts are scoped and computed server-side; no record lists in summary.
  const published = count(groups?.published);
  const draft = count(groups?.drafts);
  const groupActive = count(groups?.active);
  const dueToday = count(groups?.due_today);
  const overdue = count(groups?.overdue);
  const upcoming = count(groups?.upcoming);
  const noDeadline = count(groups?.no_deadline);
  const scheduled = count(meetings?.scheduled);
  const completed = count(meetings?.completed);
  const cancelled = count(meetings?.cancelled);
  const otherMeetings = count(meetings?.other);
  const nextMeetings = count(meetings?.upcoming);
  const meetingsToday = count(meetings?.today);
  const decisions = [{
    label: 'Approved',
    value: approved,
    tone: 'emerald'
  }, {
    label: 'Rejected',
    value: rejected,
    tone: 'rose'
  }];
  const groupSegments = [{
    label: 'Published',
    value: published,
    tone: 'emerald'
  }, {
    label: 'Drafts',
    value: draft,
    tone: 'amber'
  }];
  const meetingSegments = [{
    label: 'Scheduled',
    value: scheduled,
    tone: 'sky'
  }, {
    label: 'Completed',
    value: completed,
    tone: 'emerald'
  }, {
    label: 'Cancelled',
    value: cancelled,
    tone: 'rose'
  }, ...(otherMeetings > 0 ? [{
    label: 'Other',
    value: otherMeetings,
    tone: 'zinc'
  }] : [])];
  const projectMetrics = [{
    label: 'Assigned projects',
    value: total,
    icon: FolderKanban,
    tone: 'violet'
  }, {
    label: 'Active',
    value: active,
    icon: Activity,
    tone: 'sky'
  }, {
    label: 'Awaiting review',
    value: pending,
    icon: Send,
    tone: 'amber'
  }, {
    label: 'Approved',
    value: approved,
    icon: CheckCircle2,
    tone: 'emerald'
  }, {
    label: 'Rejected',
    value: rejected,
    icon: AlertCircle,
    tone: 'rose'
  }];
  const groupMetrics = [{
    label: 'My groups',
    value: groups?.total,
    icon: FolderOpen,
    tone: 'sky'
  }, {
    label: 'Published',
    value: published,
    icon: CheckCircle2,
    tone: 'emerald'
  }, {
    label: 'Active',
    value: groupActive,
    icon: Activity,
    tone: 'emerald'
  }, {
    label: 'Drafts',
    value: draft,
    icon: Clock3,
    tone: 'zinc'
  }, {
    label: 'Overdue',
    value: overdue,
    icon: AlertCircle,
    tone: 'rose'
  }];
  const meetingMetrics = [{
    label: 'My meetings',
    value: meetings?.total,
    icon: CalendarDays,
    tone: 'sky'
  }, {
    label: 'Scheduled',
    value: scheduled,
    icon: Clock3,
    tone: 'sky'
  }, {
    label: 'Completed',
    value: completed,
    icon: CheckCircle2,
    tone: 'emerald'
  }, {
    label: 'Cancelled',
    value: cancelled,
    icon: AlertCircle,
    tone: 'rose'
  }, ...(otherMeetings > 0 ? [{
    label: 'Other',
    value: otherMeetings,
    icon: List,
    tone: 'zinc'
  }] : [])];
  const overviewQueries = [statsQuery, reviewsQuery, groupsQuery, meetingsQuery, conversationsQuery, notesQuery, notificationsQuery];
  const refreshing = overviewQueries.some(query => query.isFetching);
  const initialLoading = !summary && statsQuery.isFetching;
  const lastUpdatedAt = statsQuery.dataUpdatedAt || 0;
  const refresh = () => {
    if (!userId) return;
    // Only update resources already requested or present in the shared cache.
    // Never trigger unopened heavy sections as a side effect of Refresh.
    overviewQueries.filter(query => (!query.deferred || query.data !== undefined) && !query.isFetching)
      .forEach(query => query.refetch({ cancelRefetch: false }));
  };
  const exportOverview = () => downloadCsv([['Section', 'Metric', 'Value'], ...[['Projects', projectMetrics], ['Groups', groupMetrics], ['Meetings', meetingMetrics]].flatMap(([section, items]) => items.map(item => [section, item.label, item.value])), ['Reviews', 'Approval rate', percentText(approvalRate)], ['Reviews', 'Review completion', percentText(reviewCompletion)], ['Groups', 'Due today', dueToday], ['Groups', 'Upcoming', upcoming], ['Groups', 'No deadline', noDeadline], ['Meetings', 'Today', meetingsToday], ['Meetings', 'Upcoming including today', nextMeetings], ...pipeline.map(row => ['Project status', row.label, row.value])]);
  return <FacultyWorkspaceBoundary>
    <div className="faculty-overview-page w-full min-w-0 space-y-5 pb-4 text-zinc-950 dark:text-white">
      <style>{styles + detailStyles + polishedStyles}</style>
      <div className="hidden lg:contents"><FacultyWorkspaceStrip title="Faculty overview" icon={ChartNoAxesColumn} /></div>
      <OverviewHero
        refreshing={refreshing}
        initialLoading={initialLoading}
        refresh={refresh}
        exportOverview={exportOverview}
        canExport={Boolean(stats || groups || meetings)}
        lastUpdatedAt={lastUpdatedAt}
        facultyName={profile?.id === userId ? profile.full_name : undefined}
      />
      {statsQuery.error && <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-amber-200 bg-amber-50/60 p-4 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"><div className="flex min-w-0 flex-1 items-start gap-3"><IconTile icon={AlertCircle} tone="amber" small/><div className="min-w-0"><p className="text-sm font-semibold">{statsQuery.error.status === 404 ? 'Workspace API not available' : 'Could not load workspace metrics'}</p><p className="mt-1 text-xs leading-relaxed">{statsQuery.error.status === 404 ? 'Register the faculty-workspace route and restart your backend.' : summary ? 'Showing the last available metrics.' : 'Check your connection and try again.'}</p></div></div><button type="button" className={button} disabled={refreshing} onClick={refresh}>{refreshing ? <LoadingSpinner size={14}/> : <RefreshCw size={14}/>}Try again</button></div>}
      <SectionNavigation onOpenSection={openSection} />
      <div className="space-y-4">
        <MetricSection title="Assigned projects" icon={FolderKanban} tone="violet" to="/faculty/dashboard" label="Review queue" items={projectMetrics} loading={initialLoading} />
        <MetricSection title="Submission groups" icon={FolderOpen} tone="emerald" to="/faculty/groups" label="View groups" items={groupMetrics} loading={initialLoading} />
        <MetricSection title="Meetings" icon={CalendarDays} tone="sky" to="/faculty/meetings" label="Meeting room" items={meetingMetrics} loading={initialLoading} />
        <SupervisionMetrics conversationsQuery={conversationsQuery} notesQuery={notesQuery} notificationsQuery={notificationsQuery} />
      </div>
      {initialLoading ? <AnalyticsSkeleton/> : <>
      <div className="fo-charts fo-desktop-analytics">
        <Panel title="Project pipeline" icon={Layers3} tone="violet">
          {statusAvailable && <div className="fo-pipeline-ring mb-4"><Donut segments={pipeline} value={number(statusTotal)} label="projects" ariaLabel={pipeline.map(row => row.label + ': ' + row.value).join(', ') || 'No projects'} /><div className="min-w-0"><p className="text-sm font-semibold">Status distribution</p><p className={cn('mt-1 text-xs', muted)}>Share of projects by status</p><div className="fo-track mt-3 flex h-2 overflow-hidden rounded-full">{pipeline.filter(row => row.value > 0).map(row => <div key={row.key} title={row.label + ': ' + row.value} style={{
                  width: row.value / statusTotal * 100 + '%',
                  backgroundColor: COLORS[row.tone]
                }} />)}</div></div></div>}
          <Breakdown rows={pipeline} total={statusTotal} />
        </Panel>
        <Panel title="Assigned project outcomes" icon={ShieldCheck} tone="emerald">
          {statusAvailable ? <><div className="flex flex-wrap items-center gap-4"><Donut segments={decisions} value={percentText(approvalOfDecisions)} label="of decisions" ariaLabel={number(approved) + ' approved, ' + number(rejected) + ' rejected'} /><Legend segments={decisions} /></div><div className="mt-4 space-y-4 border-t border-zinc-200 pt-4 dark:border-zinc-700/60">
            <div><div className="mb-2 flex justify-between gap-2 text-xs"><span>Approved / all projects</span><strong>{percentText(approvalRate)}</strong></div><Bar value={approved} total={total} tone="emerald" label="Approved projects" /></div>
            <div><div className="mb-2 flex justify-between gap-2 text-xs"><span>Review completion</span><strong>{percentText(reviewCompletion)}</strong></div><Bar value={reviewed} total={total} tone="sky" label="Reviewed projects" /></div>
            <div className="flex items-center justify-between gap-2 text-sm"><span className="flex items-center gap-2"><Clock3 size={15} className="text-amber-500" />Awaiting review</span><strong>{number(pending)}</strong></div>
          </div></> : <EmptyChart text="Assigned project outcomes are not available." />}
        </Panel>
      </div>
      <div className="fo-charts fo-desktop-analytics">
        <Panel title="Group activity" icon={FolderOpen} tone="emerald">
          {groups === null ? <EmptyChart text={statsQuery.isLoading ? 'Loading groups…' : 'Group data unavailable.'} /> : <>
            <div className="flex flex-wrap items-center gap-4"><Donut segments={groupSegments} value={number(groups.total)} label="groups" ariaLabel={number(published) + ' published, ' + number(draft) + ' drafts'} /><Legend segments={groupSegments} /></div>
            <SummaryRows rows={[{
              label: 'Active groups',
              value: groupActive,
              icon: Activity,
              tone: 'emerald'
            }, {
              label: 'Due today',
              value: dueToday,
              icon: CalendarDays,
              tone: 'amber'
            }, {
              label: 'Upcoming deadlines',
              value: upcoming,
              icon: Clock3,
              tone: 'sky'
            }, {
              label: 'Overdue',
              value: overdue,
              icon: AlertCircle,
              tone: 'rose'
            }, {
              label: 'No deadline',
              value: noDeadline,
              icon: Flag,
              tone: 'zinc'
            }]} />
          </>}
        </Panel>
        <Panel title="Meeting activity" icon={CalendarDays} tone="sky">
          {meetings === null ? <EmptyChart text={statsQuery.isLoading ? 'Loading meetings…' : 'Meeting data unavailable.'} /> : <>
            <div className="flex flex-wrap items-center gap-4"><Donut segments={meetingSegments} value={number(meetings.total)} label="meetings" ariaLabel={meetingSegments.map(row => row.label + ': ' + row.value).join(', ')} /><Legend segments={meetingSegments} /></div>
            <SummaryRows rows={[{
              label: 'Meetings today',
              value: meetingsToday,
              icon: CalendarDays,
              tone: 'sky'
            }, {
              label: 'Upcoming (including today)',
              value: nextMeetings,
              icon: Clock3,
              tone: 'amber'
            }, {
              label: 'Completed',
              value: completed,
              icon: CheckCircle2,
              tone: 'emerald'
            }, {
              label: 'Cancelled',
              value: cancelled,
              icon: AlertCircle,
              tone: 'rose'
            }]} />
          </>}
        </Panel>
      </div>
      <div className="fo-desktop-analytics"><Panel title="Recent project activity" description="Last 7 days" icon={ChartNoAxesColumn} tone="sky"><ActivityChart records={records} /></Panel></div>
      </>}
      <ProjectsOverview query={reviewsQuery} />
      <GroupsOverview query={groupsQuery} source={readRows(groupsQuery.data, 'groups')} userId={userId} />
      <MeetingsOverview query={meetingsQuery} source={readRows(meetingsQuery.data, 'meetings')} />
      <MessagesOverview query={conversationsQuery} />
      <NotesOverview query={notesQuery} />
      <AlertsOverview query={notificationsQuery} />
      <StudentLookupOverview userId={userId} />
      <WorkspaceLinks />
    </div>
  </FacultyWorkspaceBoundary>;
}
