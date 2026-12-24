import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

import GroupSubmissionDetailPage, {
  exportCsv,
  exportPdf,
  extractSubmission,
  getResubState,
  normalizeStatus,
  safeFormatDate,
} from './GroupSubmissionDetailPage';

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({
    size = 16,
    className,
    strokeWidth: _strokeWidth, ...props
  }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn('project-glyph shrink-0', className)} {...props}>
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>;
  };
}
const ArrowUpRight = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ChevronDown = solidIcon('M4.5 8.5 12 16l7.5-7.5 1.8 1.8L12 19.6l-9.3-9.3 1.8-1.8Z');
const Clock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const FileText = solidIcon('M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 2v5h5l-5-5ZM8 12v2h8v-2H8Zm0 4v2h8v-2H8Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const Search = solidIcon('M10.5 2.5a8 8 0 1 0 4.8 14.4l4.5 4.5 1.8-1.8-4.5-4.5a8 8 0 0 0-6.6-12.6Zm0 2.6a5.4 5.4 0 1 1 0 10.8 5.4 5.4 0 0 1 0-10.8Z');
const SlidersHorizontal = solidIcon('M3 5h4V3h2v6H7V7H3V5Zm8 0h10v2H11V5ZM3 11h10V9h2v6h-2v-2H3v-2Zm14 0h4v2h-4v-2ZM3 17h3v-2h2v6H6v-2H3v-2Zm10 0h8v2H10v-2h3Z');
const UserRound = solidIcon('M12 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 11c-4.4 0-8 2.5-8 6V21h16v-1.5c0-3.5-3.6-6-8-6Z');
const X = solidIcon('M5 3.5 12 10.5 19 3.5 20.5 5 13.5 12 20.5 19 19 20.5 12 13.5 5 20.5 3.5 19 10.5 12 3.5 5 5 3.5Z');
const Layers = solidIcon('M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z');
const FolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const Users = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const ShieldCheck = solidIcon('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z');
const Download = solidIcon('M10.5 2h3v10l3.75-3.75 2.1 2.1L12 17.7l-7.35-7.35 2.1-2.1L10.5 12V2ZM3 18h3v2h12v-2h3v5H3Z');
const ArrowRight = solidIcon('M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z');
const ArrowDown = solidIcon('M10.6 3h2.8v12.2l4.4-4.4 2 2L12 21l-7.8-8.2 2-2 4.4 4.4V3Z');
const ArrowLeft = solidIcon('M21 10.6H8.8l4.4-4.4-2-2L3 12l8.2 7.8 2-2-4.4-4.4H21v-2.8Z');
const ChevronLeft = solidIcon('M15.5 3.8 7.3 12l8.2 8.2 1.8-1.8L11 12l6.3-6.4-1.8-1.8Z');
const ChevronRight = solidIcon('M8.5 3.8 16.7 12l-8.2 8.2-1.8-1.8L13 12 6.7 5.6l1.8-1.8Z');
const FileDown = solidIcon('M5 2h9l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 1-2Zm8 2v5h5l-5-5Zm-2 7v5l-2-2-1.5 1.5L12 20l4.5-4.5L15 14l-2 2v-5h-2Z');
const FileSpreadsheet = solidIcon('M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 2v5h5l-5-5ZM7.5 11h9v8h-9v-8Zm1.5 1.5v1.7h2.2v-1.7H9Zm3.8 0v1.7H15v-1.7h-2.2ZM9 15.8v1.7h2.2v-1.7H9Zm3.8 0v1.7H15v-1.7h-2.2Z');
const Hash = solidIcon('M8 3h2.4l-.8 5h5l.8-5h2.4l-.8 5H21v2.4h-4.4l-.6 3.2h4V16h-4.4l-.8 5h-2.4l.8-5h-5l-.8 5H5l.8-5H2v-2.4h4.2l.6-3.2H3V8h4.2L8 3Zm1.2 7.4-.6 3.2h5l.6-3.2h-5Z');
const Hourglass = solidIcon('M5 2h14v2h-2v3a4 4 0 0 1-1.2 2.8L13.5 12l2.3 2.2A4 4 0 0 1 17 17v3h2v2H5v-2h2v-3a4 4 0 0 1 1.2-2.8l2.3-2.2-2.3-2.2A4 4 0 0 1 7 7V4H5V2Zm4 2v3l3 3 3-3V4H9Zm3 10-3 3v3h6v-3l-3-3Z');
const MessageSquare = solidIcon('M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 5h10v2H7V8Zm0 4h7v2H7v-2Z');
const XCircle = solidIcon('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-4.2 4.8 4.2 4.2 4.2-4.2 1.5 1.5-4.2 4.2 4.2 4.2-1.5 1.5-4.2-4.2-4.2 4.2-1.5-1.5 4.2-4.2-4.2-4.2 1.5-1.5Z');
const UsersRound = Users;
const Layers3 = Layers;

/* ---------- Workspace Styles (Consistent Matte Slate/Zinc Design System) ---------- */

const fullWidthStyles = `
  .group-overview-swipe {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none !important;
    -ms-overflow-style: none;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-x: contain;
  }
  .group-overview-swipe::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }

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
    padding-block-start: 0.25rem;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.15rem, 0.8%, 0.75rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .group-detail-grid { display:grid; grid-template-columns:minmax(0,1fr); gap: 12px; }
  @container faculty-page (min-width: 640px) { .group-detail-grid {grid-template-columns:repeat(2,minmax(0,1fr));} }
  @container faculty-page (min-width: 1000px) { .group-detail-grid {grid-template-columns:repeat(3,minmax(0,1fr));} }
  .faculty-wizard-page { --detail-border:#e4e4e7; --detail-surface:#fff; --detail-ghost:#e8e8eb; --detail-shimmer:rgba(255,255,255,.72); }
  .dark .faculty-wizard-page { --detail-border:#3f3f46; --detail-surface:#18181b; --detail-ghost:#303036; --detail-shimmer:rgba(255,255,255,.08); }
  .faculty-wizard-page svg { flex-shrink:0; }
  .faculty-wizard-page .gd-surface { border-radius:36px; }
  @media(min-width:640px) { .faculty-wizard-page .gd-surface { border-radius:40px; } }
  .faculty-wizard-page .group-overview-swipe { border-radius:999px; }
  .group-overview-swipe > button { flex:1 0 auto; min-width:180px; min-height:44px; }
  .gd-card-title { overflow-wrap:anywhere; }
  .gd-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.3fr); align-items:start; gap:10px; }
  .gd-row > span { min-width:0; overflow-wrap:anywhere; }
  .gd-hero-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
  .gd-hero-actions > button { width:100%; min-width:0; min-height:44px; }
  .gd-ghost { position:relative; overflow:hidden; background:var(--detail-ghost); max-width:100%; }
  .gd-ghost::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg,transparent,var(--detail-shimmer),transparent); transform:translateX(-100%); animation:gd-shimmer 1.5s ease-in-out infinite; }
  @keyframes gd-shimmer { to { transform:translateX(100%); } }
  @container faculty-page (min-width:56rem) { .group-detail-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  @container faculty-page (max-width:34rem) { .gd-hero-actions { width:100%; } .gd-export { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); } .gd-ghost-card:nth-child(n+3) { display:none; } }
  @media(prefers-reduced-motion:reduce) { .gd-ghost::after,.faculty-wizard-page .animate-spin { animation:none!important; } .faculty-wizard-page * { transition-duration:.01ms!important; } }
  .gd-review-heading { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .gd-review-heading > div { padding:10px 12px; min-width:0; }
  .gd-review-heading > div + div { border-left:1px solid var(--detail-border); }
  .gd-review-grid { grid-template-columns:minmax(0,1fr); }
  @container faculty-page (min-width:48rem) { .gd-review-grid { grid-template-columns:repeat(2,minmax(0,1fr)); align-items:start; } }
  @container faculty-page (max-width:32rem) { .gd-review-heading { grid-template-columns:minmax(0,1fr); gap:0; } .gd-review-heading > div + div { border-left:0; border-top:1px solid var(--detail-border); } .gd-overview-panel { padding:14px; border-radius:24px; } }
  .gd-submission-header { display:grid; grid-template-columns:auto minmax(0,1fr); gap:12px; padding:16px; align-items:start; }
  .gd-submission-body { min-width:0; padding-inline:16px; }
  .gd-submission-footer { padding:12px 16px 16px; }
  .gd-submission-card .gd-row { padding-block:8px; }
  .gd-submission-card .gd-row > span { line-height:1.5; }
  .gd-feedback-toggle { cursor:pointer; list-style:none; }
  .gd-feedback-toggle::-webkit-details-marker { display:none; }
  @media(max-width:767px) {
    .gd-desktop-only,.gd-review-overview,.faculty-wizard-page .group-overview-swipe { display:none!important; }
    .gd-submission-header { padding:14px; gap:10px; }
    .gd-submission-body { padding-inline:14px; }
    .gd-submission-footer { padding:10px 14px 14px; }
    .gd-submission-card .gd-row { padding-block:8px; }
    .faculty-wizard-page .gd-submission-card { border-radius:36px; }
  }
  .faculty-wizard-page :is(button, a, input, select):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const PAGE_SIZE = 10;

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'gd-surface min-w-0 rounded-[36px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[40px]';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/50';

const control =
  'min-h-11 w-full rounded-[16px] border border-zinc-200/90 bg-zinc-50 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-0 sm:min-h-11';

const searchInput = cn(
  control,
  'rounded-full pl-9 pr-9 text-xs sm:pl-10 sm:pr-10 sm:text-sm [&::-webkit-search-cancel-button]:hidden',
);

const buttonBase =
  'inline-flex min-h-9 max-w-full min-w-0 shrink-0 touch-manipulation items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:px-4 sm:text-sm';

const primaryBtn = cn(
  buttonBase,
  'border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#324962] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577393]',
);
const secondaryBtn = cn(
  buttonBase,
  'border-zinc-200/90 bg-white text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);
const smallBtn = cn(secondaryBtn, 'min-h-8 px-3 text-xs');

const heroBtn = 'min-h-10 flex-1 px-4 text-xs sm:w-auto sm:min-w-[10.5rem] sm:flex-none sm:px-5 sm:text-sm';

const NEUTRAL_PILL =
  'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/90 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700';

const STATUS_COLORS = {
  green: { pill:'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300', iconColor:'text-emerald-600 dark:text-emerald-400', bar:'#10b981' },
  red: { pill:'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300', iconColor:'text-rose-600 dark:text-rose-400', bar:'#ef4444' },
  orange: { pill:'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300', iconColor:'text-amber-600 dark:text-amber-400', bar:'#f59e0b' },
  violet: { pill:'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300', iconColor:'text-violet-600 dark:text-violet-400', bar:'#8b5cf6' },
  blue: { pill:'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300', iconColor:'text-sky-600 dark:text-sky-400', bar:'#0ea5e9' },
  neutral: { pill:'border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300', iconColor:'text-zinc-400 dark:text-zinc-500', bar:'#a1a1aa' },
};
const REVIEW_STATES = {
  approved: { label:'Approved', tone:'green', icon:CheckCircle2 },
  rejected: { label:'Rejected', tone:'red', icon:XCircle },
  changes_requested: { label:'Changes requested', tone:'orange', icon:MessageSquare },
  approval_requested: { label:'Approval requested', tone:'orange', icon:ShieldCheck },
  under_review: { label:'Under review', tone:'violet', icon:Hourglass },
  under_revision: { label:'Under revision', tone:'violet', icon:FileText },
  resubmitted: { label:'Resubmitted', tone:'blue', icon:RefreshCw },
  submitted: { label:'Submitted', tone:'blue', icon:Clock3 },
  pending: { label:'Pending', tone:'orange', icon:Clock3 },
  draft: { label:'Draft', tone:'neutral', icon:FileText },
  other: { label:'Other / unrecorded', tone:'neutral', icon:FileText },
};
const RESUB_STATES = {
  pending: { label:'Resubmission requested', tone:'orange', icon:MessageSquare, detail:'Awaiting your decision' },
  approved: { label:'Resubmission approved', tone:'green', icon:CheckCircle2, detail:'Waiting for student to resubmit' },
  rejected: { label:'Resubmission rejected', tone:'red', icon:XCircle, detail:'Resubmission request declined' },
  resubmitted: { label:'Resubmitted', tone:'blue', icon:RefreshCw, detail:'Updated submission received' },
  other: { label:'Other request status', tone:'neutral', icon:FileText, detail:null },
  none: { label:'No active resubmission request', tone:'neutral', icon:MessageSquare, detail:null },
};
const STATUS_OPTIONS = [
  {id:'all',label:'All statuses'},
  ...Object.entries(REVIEW_STATES).map(([id,meta])=>({id,label:meta.label})),
  {id:'resub_pending',label:'Resubmission requested'},
  {id:'resub_approved',label:'Resubmission approved'},
  {id:'resub_rejected',label:'Resubmission rejected'},
  {id:'resub_resubmitted',label:'Resubmission received'},
  {id:'resub_other',label:'Other resubmission status'},
];
const statusText = value => String(value || '').replace(/_/g,' ').replace(/(^|\s)\S/g, x => x.toUpperCase());
function reviewState(submission) {
  const raw = normalizeStatus(submission.status);
  const decision = normalizeStatus(submission.faculty_review?.decision);
  // A final review decision is authoritative. An approval request is not an approval.
  let status = decision || raw;
  if (!decision && !['approved','accepted','rejected','changes_requested'].includes(status)) {
    if (submission.approval_requested_at && ['', 'submitted', 'resubmitted', 'pending', 'approval_requested', 'requested'].includes(status)) status = 'approval_requested';
  }
  if (status === 'accepted') return {key:'approved', label:'Accepted'};
  if (status === 'requested') status = 'approval_requested';
  return {key: REVIEW_STATES[status] ? status : 'other', label: REVIEW_STATES[status]?.label || (status ? statusText(status) : 'Not recorded')};
}
function resubState(submission) {
  const raw = normalizeStatus(submission.resubmission_status);
  const helper = getResubState(submission);
  if (raw === 'resubmitted' || ((!raw || raw === 'none') && normalizeStatus(submission.status) === 'resubmitted')) return {key:'resubmitted', label:'Resubmitted'};
  if (raw && raw !== 'none' && helper === 'none') return {key:'other',label:statusText(raw)};
  const key = RESUB_STATES[helper] ? helper : 'none';
  return {key, label:RESUB_STATES[key].label};
}
function countStatuses(submissions) {
  const review = Object.fromEntries(Object.keys(REVIEW_STATES).map(key=>[key,0]));
  const resub = Object.fromEntries(Object.keys(RESUB_STATES).map(key=>[key,0]));
  for (const submission of submissions) {
    const r = reviewState(submission);
    const q = resubState(submission);
    review[r.key]++;
    resub[q.key]++;
  }
  return {review,resub};
}

/* ---------- Small UI Pieces ---------- */

function GhostBlock({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'gd-ghost rounded-full',
        className,
      )}
    />
  );
}

function DetailGhostLoader() {
  return (
    <div
      aria-busy="true"
      role="status"
      aria-label="Loading group details"
      className="space-y-3 sm:space-y-4"
    >
      <div className={cn(card, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <GhostBlock className="h-11 w-11 shrink-0" />
            <div className="min-w-0 space-y-2">
              <GhostBlock className="h-5 w-36 rounded-lg" />
              <GhostBlock className="h-3.5 w-48 rounded-lg" />
            </div>
          </div>
          <div className="flex gap-2">
            <GhostBlock className="h-10 w-28" />
            <GhostBlock className="h-10 w-36" />
          </div>
        </div>
      </div>

      <div className="group-detail-grid">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className={cn(card, 'gd-ghost-card flex flex-col overflow-hidden p-4 sm:p-5')}
          >
            <div className="flex min-w-0 items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <GhostBlock className="h-9 w-9" />
                <GhostBlock className="h-4 w-24 rounded-lg" />
              </div>
              <GhostBlock className="h-6 w-20" />
            </div>
            <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <GhostBlock className="h-3.5 w-full rounded-lg" />
              <GhostBlock className="h-3.5 w-full rounded-lg" />
              <GhostBlock className="h-3.5 w-4/5 rounded-lg" />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <GhostBlock className="h-6 w-20" />
              <GhostBlock className="h-8 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IconTile({ icon: Icon, tone = 'neutral', size = 'normal' }) {
  const tones = {
    blue:'text-sky-600 dark:text-sky-400',
    violet:'text-violet-600 dark:text-violet-400',
    green:'text-emerald-600 dark:text-emerald-400',
    orange:'text-amber-600 dark:text-amber-400',
    red:'text-rose-600 dark:text-rose-400',
    neutral:'text-zinc-500 dark:text-zinc-400',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800',
        size === 'small'
          ? 'h-9 w-9'
          : size === 'lg'
            ? 'h-11 w-11 sm:h-12 sm:w-12'
            : 'h-10 w-10',
        tones[tone] || tones.neutral,
      )}
    >
      <Icon
        size={size === 'small' ? 16 : size === 'lg' ? 20 : 18}
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  );
}

function StatusPill({ meta, label }) {
  const Icon = meta.icon;
  return <span className={cn('inline-flex max-w-full min-w-0 items-start gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold leading-tight sm:text-xs',meta.pill)}>
    <Icon size={13} className={cn('mt-px shrink-0',meta.iconColor)}/><span className="min-w-0 break-words">{label || meta.label}</span>
  </span>;
}
function SubmissionStatusBadge({ state }) {
  const config = REVIEW_STATES[state.key];
  return <StatusPill meta={{...config,...STATUS_COLORS[config.tone]}} label={state.label}/>;
}
function ResubmissionStatusBadge({ state }) {
  const config = RESUB_STATES[state.key];
  return <StatusPill meta={{...config,...STATUS_COLORS[config.tone]}} label={state.label}/>;
}

function EmptyState({
  icon: Icon,
  tone = 'neutral',
  title,
  description,
  action,
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
      <IconTile icon={Icon} tone={tone} size="lg" />
      <h3 className={cn('mt-3.5 text-sm sm:text-base', heading)}>{title}</h3>
      <p
        className={cn(
          'mx-auto mt-1 max-w-md text-xs leading-5 sm:text-sm sm:leading-6',
          muted,
        )}
      >
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Submission Card (MeetingsPage & GroupsPage Style) ---------- */

function DetailRow({ icon: Icon, label, value, tone = 'blue', fallback = 'Not specified', summary = false, desktopOnly = false }) {
  const filled = value != null && String(value).trim() !== '' && !['not specified','not recorded','unknown','—','-'].includes(String(value).trim().toLowerCase());
  const colors = {blue:'text-sky-600 dark:text-sky-400', violet:'text-violet-600 dark:text-violet-400', green:'text-emerald-600 dark:text-emerald-400', orange:'text-amber-600 dark:text-amber-400'};
  return <div className={cn("gd-row py-2.5 text-xs sm:text-[13px]",desktopOnly && "gd-desktop-only")}>
    <span className={cn('flex items-start gap-2 font-medium',muted)}><Icon size={15} className={cn('mt-0.5',filled ? colors[tone] : 'text-zinc-400 dark:text-zinc-500')}/><span>{label}</span></span>
    <span title={summary && filled ? String(value) : undefined} className={cn('text-right leading-5',summary && 'line-clamp-3',filled ? 'font-medium text-zinc-900 dark:text-zinc-100' : muted)}>{filled ? value : fallback}</span>
  </div>;
}

function SubmissionCard({ submission, groupId }) {
  const navigate = useNavigate();
  const d = useMemo(() => extractSubmission(submission), [submission]);
  const review = reviewState(submission);
  const resub = resubState(submission);
  const resubMeta = RESUB_STATES[resub.key];
  const reviewFeedback = d.feedback;
  const requestDate = submission.resubmission_requested_at || d.resubRequestedAt;
  const decisionDate = submission.resubmission_reviewed_at;
  const requestedApprovalAt = submission.approval_requested_at;
  const reviewedAt = d.reviewedAt || submission.faculty_review?.reviewed_at;
  const members = Array.isArray(d.members) ? d.members : [];
  const hasPresentation = Boolean(d.presentation?.name || d.presentation?.url);
  const openDetail = () => {
    if (!d.id) { toast.error('Submission id missing from API response.'); return; }
    navigate(`/faculty/groups/${groupId}?submission=${encodeURIComponent(d.id)}`);
  };
  const team = d.teamName ? `${d.teamName}${members.length ? ` · ${members.length} ${members.length===1?'member':'members'}` : ''}` : members.length ? `${members.length} ${members.length===1?'member':'members'}` : '';
  const hasReviewDetail = Boolean(reviewFeedback || (resub.key !== 'none' && (requestDate || decisionDate || d.resubReason || d.resubFeedback)));
  return <article className={cn(card,'gd-submission-card flex min-w-0 flex-col overflow-hidden')}>
    <header className="gd-submission-header border-b border-zinc-100 dark:border-zinc-800">
      <IconTile icon={FileText} tone={REVIEW_STATES[review.key].tone}/>
      <div className="min-w-0">
        <button type="button" onClick={openDetail} className="block w-full min-w-0 text-left"><h3 className={cn(heading,'gd-card-title text-base leading-snug')}>{d.title}</h3></button>
        <div className="mt-2 flex flex-wrap items-center gap-1.5"><SubmissionStatusBadge state={review}/>{resub.key !== 'none' && <ResubmissionStatusBadge state={resub}/>}</div>
        {resub.key !== 'none' && resubMeta.detail && <p className={cn('gd-desktop-only mt-1.5 text-[11px] leading-5',muted)}>{resubMeta.detail}</p>}
      </div>
    </header>
    <div className="gd-submission-body min-w-0 flex-1 divide-y divide-zinc-100 dark:divide-zinc-800">
      <DetailRow icon={UserRound} label="Student" value={d.studentName} tone="green"/>
      {d.registration && <DetailRow icon={Hash} label="Registration" value={d.registration} tone="violet"/>}
      {d.roll && <DetailRow icon={Hash} label="Roll number" value={d.roll} tone="green"/>}
      {team && <DetailRow icon={Users} label="Team" value={team} tone="violet" desktopOnly/>}
      {d.projectType && <DetailRow icon={Layers3} label="Category" value={d.projectType} tone="blue" desktopOnly/>}
      <DetailRow icon={CalendarDays} label="Submitted" value={d.submittedAt ? safeFormatDate(d.submittedAt) : ''} tone="orange" fallback="Not recorded"/>
      {requestedApprovalAt && review.key === 'approval_requested' && <DetailRow icon={ShieldCheck} label="Requested on" value={safeFormatDate(requestedApprovalAt)} tone="orange" desktopOnly/>}
      {reviewedAt && <DetailRow icon={CalendarDays} label="Reviewed on" value={safeFormatDate(reviewedAt)} tone="green" desktopOnly/>}
    </div>
    <footer className="gd-submission-footer space-y-3 border-t border-zinc-100 dark:border-zinc-800">
      {hasReviewDetail && <details className="gd-desktop-only rounded-[20px] border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-800/50">
        <summary className="gd-feedback-toggle flex items-center justify-between gap-2 text-xs font-semibold"><span className="flex min-w-0 items-center gap-2"><MessageSquare size={14} className={STATUS_COLORS[REVIEW_STATES[review.key].tone].iconColor}/>{reviewFeedback ? 'Faculty feedback' : 'Request details'}</span><ChevronDown size={14}/></summary>
        <div className="mt-2 space-y-2 text-xs">
          {reviewFeedback && <p className={cn('whitespace-pre-wrap break-words leading-5',muted)}>{String(reviewFeedback)}</p>}
          {resub.key !== 'none' && requestDate && <p className={cn('break-words',muted)}>Requested: {safeFormatDate(requestDate)}</p>}
          {resub.key !== 'none' && decisionDate && <p className={cn('break-words',muted)}>Decision: {safeFormatDate(decisionDate)}</p>}
          {resub.key !== 'none' && d.resubReason && <div><p className="font-semibold">Student reason</p><p className={cn('whitespace-pre-wrap break-words leading-5',muted)}>{String(d.resubReason)}</p></div>}
          {resub.key !== 'none' && d.resubFeedback && <div><p className="font-semibold">Request feedback</p><p className={cn('whitespace-pre-wrap break-words leading-5',muted)}>{String(d.resubFeedback)}</p></div>}
        </div>
      </details>}
      {hasPresentation && <div className="gd-desktop-only flex items-center gap-1.5"><span className={cn(NEUTRAL_PILL,'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium')}><FileText size={12} className="text-sky-600 dark:text-sky-400"/>Presentation attached</span></div>}
      <button type="button" onClick={openDetail} className={cn(primaryBtn,'w-full min-h-11')}><span>{resub.key === 'pending' ? 'Review request' : review.key === 'approval_requested' ? 'Review submission' : 'View submission'}</span><ArrowRight size={15}/></button>
    </footer>
  </article>;
}

function ReviewOverview({ counts, total, onFilter, statusFilter }) {
  const pct = n => total ? Math.round(n/total*100) : 0;
  const approved = counts.review.approved;
  const resolved = approved + counts.review.rejected;
  const reviewRows = Object.entries(REVIEW_STATES).map(([key,meta])=>({key, ...meta,label:key === 'approved' ? 'Approved / accepted' : meta.label,count:counts.review[key]}));
  const resubRows = Object.entries(RESUB_STATES).map(([key,meta])=>({key:'resub_'+key,...meta,count:counts.resub[key]}));
  function Breakdown({ rows }) {
    return <div className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
      {rows.map(row=>{
        const iconColor = row.count ? STATUS_COLORS[row.tone].iconColor : 'text-zinc-400 dark:text-zinc-500';
        const contents = <><span className="flex min-w-0 items-center gap-2.5"><row.icon size={16} className={iconColor}/><span className="min-w-0 break-words text-left text-xs sm:text-sm">{row.label}</span></span><span className="flex shrink-0 items-center gap-2 tabular-nums"><strong className="text-sm font-semibold">{row.count}</strong><span className={cn('w-10 text-right text-xs',muted)}>{pct(row.count)}%</span></span></>;
        return row.key === 'resub_none' ? <div key={row.key} className="flex items-center justify-between gap-2 py-2.5">{contents}</div> : <button type="button" key={row.key} onClick={()=>onFilter(row.key)} aria-pressed={row.key === statusFilter} className={cn('flex w-full items-center justify-between gap-2 py-2.5 focus-visible:rounded-xl',row.key === statusFilter && 'font-semibold')}>{contents}</button>;
      })}
    </div>;
  }
  function SegmentedBar({ rows, label }) {
    return <div role="img" aria-label={label+': '+rows.map(r=>r.label+' '+r.count).join(', ')} className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
      {total>0 && rows.filter(r=>r.count>0).map(r=><div key={r.key} title={r.label+': '+r.count} style={{width:r.count/total*100+'%',backgroundColor:STATUS_COLORS[r.tone].bar}}/>)}
    </div>;
  }
  return <section className={cn(card,'gd-review-overview overflow-hidden')} aria-label="Approval progress and review overview">
    <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-4 dark:border-zinc-800 sm:px-5">
      <div className="flex min-w-0 items-center gap-3"><IconTile icon={ShieldCheck} tone="green"/><div className="min-w-0"><h2 className={cn(heading,'text-base sm:text-lg')}>Approval progress</h2><p className={cn('mt-0.5 text-xs',muted)}>All {total} submissions in this group</p></div></div>
      <span className={cn('shrink-0 rounded-full px-3 py-1 text-sm font-semibold tabular-nums',approved>0 ? STATUS_COLORS.green.pill : NEUTRAL_PILL)}>{pct(approved)}%</span>
    </header>
    <div className="p-4 sm:p-5">
      <div className="gd-review-heading grid gap-3">
        <div className="flex items-center justify-between gap-3"><div><p className={cn('text-xs',muted)}>Approved / accepted</p><p className="mt-1 text-xl font-semibold tabular-nums">{approved} <span className={cn('text-sm font-medium',muted)}>/ {total}</span></p></div><CheckCircle2 size={22} className={approved ? 'text-emerald-600 dark:text-emerald-400':'text-zinc-400'}/></div>
        <div className="flex items-center justify-between gap-3"><div><p className={cn('text-xs',muted)}>Final decisions</p><p className="mt-1 text-xl font-semibold tabular-nums">{resolved} <span className={cn('text-sm font-medium',muted)}>/ {total}</span></p></div><ShieldCheck size={22} className={resolved ? 'text-sky-600 dark:text-sky-400':'text-zinc-400'}/></div>
        <div className="flex items-center justify-between gap-3"><div><p className={cn('text-xs',muted)}>Pending resub requests</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.resub.pending}</p></div><MessageSquare size={22} className={counts.resub.pending ? 'text-amber-600 dark:text-amber-400':'text-zinc-400'}/></div>
      </div>
      <div role="progressbar" aria-label="Approved share" aria-valuenow={pct(approved)} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400" style={{width:pct(approved)+'%'}}/></div>
      <div className="gd-review-grid mt-5 grid gap-3">
        <div className="gd-overview-panel rounded-[28px] border border-zinc-200 p-4 dark:border-zinc-700">
          <h3 className={cn(heading,'flex items-center gap-2 text-sm sm:text-base')}><FileText size={17} className="text-violet-600 dark:text-violet-400"/>Submission review status</h3>
          <p className={cn('mb-3 mt-1 text-xs',muted)}>One current review status per submission.</p>
          <SegmentedBar rows={reviewRows} label="Review status distribution"/><Breakdown rows={reviewRows}/>
        </div>
        <div className="gd-overview-panel rounded-[28px] border border-zinc-200 p-4 dark:border-zinc-700">
          <h3 className={cn(heading,'flex items-center gap-2 text-sm sm:text-base')}><RefreshCw size={17} className="text-sky-600 dark:text-sky-400"/>Resubmission requests</h3>
          <p className={cn('mb-3 mt-1 text-xs',muted)}>Request decisions are separate from final approval.</p>
          <SegmentedBar rows={resubRows} label="Resubmission request distribution"/><Breakdown rows={resubRows}/>
        </div>
      </div>
    </div>
  </section>;
}

/* ──────────────────────── PAGE ──────────────────────── */

export default function GroupDetailPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const submissionsRef = useRef(null);

  const selectedSubmissionId = searchParams.get('submission');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(null);

  const { data, isLoading, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['faculty-group', groupId],
    queryFn: () => api.getGroup(groupId),
    enabled: Boolean(groupId),

    refetchOnWindowFocus: false,
    staleTime: 60_000,
    refetchOnReconnect: false,
  });

  const handleManualRefresh = useCallback(async () => {
    try {
      const result = await refetch();
      if (result.isError) {
        toast.error('Could not refresh submissions');
      } else {
        toast.success('Submissions refreshed');
      }
    } catch {
      toast.error('Could not refresh submissions');
    }
  }, [refetch]);

  const scrollToSubmissions = useCallback(() => {
    submissionsRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const payload = data?.data || data || {};
  const group = payload.group || payload;
  const submissions = Array.isArray(payload.submissions)
    ? payload.submissions
    : Array.isArray(group.submissions)
      ? group.submissions
      : [];

  const showGhost = (isLoading || isPending) && !data;

  const selectedSubmission = useMemo(() => {
    if (!selectedSubmissionId) return null;
    const target = String(selectedSubmissionId);
    return (
      submissions.find((s) =>
        [s.id, s.submission_id, s.submissionId, s._id, s.uuid].some(
          (v) => v != null && String(v) === target,
        ),
      ) || null
    );
  }, [submissions, selectedSubmissionId]);

  const filteredSubmissions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return submissions.filter((submission) => {
      const d = extractSubmission(submission);
      const matchesSearch =
        !query ||
        [d.title, d.studentName, d.registration, d.roll, d.teamName, d.summary]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(query));

      const review = reviewState(submission);
      const resub = resubState(submission);
      const matchesStatus = statusFilter === 'all' ||
        (statusFilter.startsWith('resub_') ? resub.key === statusFilter.slice(6) : review.key === statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [submissions, search, statusFilter]);

  const counts = useMemo(() => countStatuses(submissions), [submissions]);
  const pendingRequests = counts.resub.pending;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubmissions.length / PAGE_SIZE),
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, groupId]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedSubmissions = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredSubmissions.slice(start, start + PAGE_SIZE);
  }, [filteredSubmissions, page]);

  const groupName =
    group.name || group.group_name || group.title || 'Submission Group';
  const groupCode = group.group_code || group.code || group.join_code;

  const activeFilterCount = statusFilter !== 'all' ? 1 : 0;
  const hasFilters = Boolean(search.trim() || activeFilterCount > 0);

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const handleStatCardFilter = (filterId) => {
    setStatusFilter(filterId);
    scrollToSubmissions();
  };

  const runExport = (type) => {
    setExporting(type);
    try {
      if (type === 'csv') exportCsv(filteredSubmissions, groupName);
      else exportPdf(filteredSubmissions, groupName);
    } finally {
      setExporting(null);
    }
  };

  /* ---------- Loading State ---------- */
  if (showGhost) {
    return (
      <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
        <style>{fullWidthStyles}</style>
        <div className="hidden lg:contents">
          <FacultyWorkspaceStrip title="Group details" icon={FolderKanban} />
        </div>
        <DetailGhostLoader />
      </div>
    );
  }

  /* ---------- Error State ---------- */
  if (isError && !data) {
    return (
      <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
        <style>{fullWidthStyles}</style>
        <div className="hidden lg:contents">
          <FacultyWorkspaceStrip title="Group details" icon={FolderKanban} />
        </div>
        <div className={card}>
          <EmptyState
            icon={XCircle}
            tone="red"
            title="Unable to load group"
            description={
              error?.message || 'Something went wrong while loading this group.'
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/faculty/groups" className={secondaryBtn}>
                  <ArrowLeft size={14} />
                  Back to groups
                </Link>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className={primaryBtn}
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  /* ---------- Selected Submission Detail View ---------- */
  if (selectedSubmissionId) {
    if (!selectedSubmission) {
      return (
        <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
          <style>{fullWidthStyles}</style>
          <div className="hidden lg:contents">
            <FacultyWorkspaceStrip title={groupName} icon={FolderKanban} />
          </div>
          <div className={card}>
            <EmptyState
              icon={FileText}
              tone="orange"
              title="Submission not found"
              description="This submission is not in the current group data."
              action={
                <button
                  type="button"
                  onClick={() => navigate(`/faculty/groups/${groupId}`)}
                  className={primaryBtn}
                >
                  <ArrowLeft size={14} />
                  Back to group
                </button>
              }
            />
          </div>
        </div>
      );
    }

    return (
      <GroupSubmissionDetailPage
        submission={selectedSubmission}
        groupId={groupId}
        groupName={groupName}
        onBack={() => navigate(`/faculty/groups/${groupId}`)}
      />
    );
  }

  /* ---------- Main Group Detail View ---------- */
  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
      <style>{fullWidthStyles}</style>

      {/* Top Breadcrumb */}
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title={groupName} icon={FolderKanban} />
      </div>

      {/* Hero Card with Single-Line Refresh & View / View Submissions Buttons */}
      <header className={cn(card, 'overflow-hidden')}>
        <div className="space-y-3.5 p-4 sm:p-5">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <IconTile icon={UsersRound} tone="violet" size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/faculty/groups"
                    aria-label="Back to all groups"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 lg:hidden"
                  >
                    <ArrowLeft size={14} />
                  </Link>
                  <h1
                    className={cn(
                      'break-words text-lg leading-snug sm:text-2xl',
                      heading,
                    )}
                  >
                    {groupName}
                  </h1>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {submissions.length} submissions
                  </span>
                </div>

                <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                  {group.description ||
                    'Review student submissions, approve resubmission requests and export reports.'}
                </p>

              </div>
            </div>

            {/* Right Action Buttons: Never wrap text; "View" on mobile, "View submissions" on laptop/desktop */}
            <div className="gd-hero-actions lg:shrink-0">
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isFetching}
                className={cn(secondaryBtn, heroBtn)}
              >
                <RefreshCw
                  size={15}
                  className={cn('shrink-0', isFetching && 'animate-spin')}
                />
                <span>{isFetching ? 'Refreshing…' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={scrollToSubmissions}
                className={cn(primaryBtn, heroBtn)}
              >
                <span className="sm:hidden">Submissions</span>
                <span className="hidden sm:inline">View submissions</span>
                <ArrowDown size={15} className="shrink-0" />
              </button>
            </div>
          </div>

          {/* Pending Resubmission Requests Alert Banner */}
          {pendingRequests > 0 && (
            <div
              className={cn(
                'flex flex-col gap-2.5 rounded-[32px] border p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4',
                subtleSurface,
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <IconTile icon={MessageSquare} tone="orange" size="small" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white sm:text-sm">
                    {pendingRequests} resubmission request
                    {pendingRequests === 1 ? '' : 's'} awaiting your decision
                  </p>
                  <p className={cn('text-[11px] sm:text-xs', muted)}>
                    Open a submission below to approve or reject the
                    student&apos;s request.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleStatCardFilter('resub_pending')}
                className={cn(smallBtn, 'shrink-0 self-start sm:self-auto')}
              >
                <span>Review now</span>
                <ArrowDown size={13} />
              </button>
            </div>
          )}
        </div>
      </header>

      {isError && data && <div role="status" className={cn(card,'flex items-center gap-3 p-4 text-sm text-amber-700 dark:text-amber-300')}><IconTile icon={XCircle} tone="orange" size="small"/>Could not refresh. Showing the last available group data.</div>}
      {/* Scrollable quick-filter summary strip */}
      <section className={cn(card, "group-overview-swipe flex items-center py-1.5")}>
        {[
          {id:'all',label:'All submissions',value:submissions.length,icon:FileText,tone:'blue'},
          {id:'approved',label:'Approved / accepted',value:counts.review.approved,icon:CheckCircle2,tone:'green'},
          {id:'approval_requested',label:'Approval requested',value:counts.review.approval_requested,icon:ShieldCheck,tone:'orange'},
          {id:'under_review',label:'Under review',value:counts.review.under_review,icon:Hourglass,tone:'violet'},
          {id:'rejected',label:'Rejected',value:counts.review.rejected,icon:XCircle,tone:'red'},
          {id:'changes_requested',label:'Changes requested',value:counts.review.changes_requested,icon:MessageSquare,tone:'orange'},
          {id:'resub_pending',label:'Resub requests',value:counts.resub.pending,icon:MessageSquare,tone:'orange'},
          {id:'resub_approved',label:'Resub approved',value:counts.resub.approved,icon:CheckCircle2,tone:'green'},
          {id:'resub_rejected',label:'Resub rejected',value:counts.resub.rejected,icon:XCircle,tone:'red'},
          {id:'matching',label:'Matching results',value:filteredSubmissions.length,icon:Search,tone:'violet'},
        ].map((stat) => {
          const isActive =
            stat.id === 'matching'
              ? hasFilters
              : statusFilter === stat.id;

          return (
            <button
              key={stat.id}
              title={`${stat.label}: ${stat.value}`}
              aria-pressed={isActive}
              type="button"
              onClick={() =>
                stat.id === 'matching'
                  ? scrollToSubmissions()
                  : handleStatCardFilter(stat.id)
              }
              className={cn(
                'flex min-w-[180px] flex-1 items-center gap-2.5 border-r border-zinc-100 px-4 py-2 text-left last:border-r-0 dark:border-zinc-800 sm:px-6',
                isActive &&
                  'text-zinc-950 dark:text-white',
              )}
            >
              <stat.icon size={18} className={cn('shrink-0', !stat.value ? 'text-zinc-400' : STATUS_COLORS[stat.tone].iconColor)} />
              <span className={cn('whitespace-nowrap text-xs sm:text-sm', isActive ? 'font-semibold' : muted)}>{stat.label}</span>
              <span className="ml-auto flex items-center gap-2 whitespace-nowrap"><span className={cn('text-sm font-semibold tabular-nums', !stat.value && muted)}>{stat.value}</span></span>
            </button>
          );
        })}
      </section>

      {/* Search Bar + Filter Icon Toggle + Collapsible Filter Panel */}
      <section
        ref={submissionsRef}
        id="group-submissions-section"
        className={cn(card, 'scroll-mt-20 p-3.5 sm:scroll-mt-24 sm:p-4')}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className={cn(heading,'flex items-center gap-2 text-sm sm:text-base')}><FileText size={17} className="text-violet-600 dark:text-violet-400"/>Student submissions</h2><span className={cn(muted,'text-xs tabular-nums')}>{submissions.length} total</span></div>
        <div className="flex min-w-0 items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search submissions..."
              aria-label="Search submissions"
              className={searchInput}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-900 dark:hover:bg-zinc-700 dark:hover:text-white"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              aria-label="Reset all filters"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 sm:h-11 sm:w-11"
            >
              <X size={14} />
            </button>
          )}
          {/* Filter Icon Toggle Button */}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            aria-expanded={showFilters}
            aria-label="Toggle filters and export options"
            className={cn(
              secondaryBtn,
              'min-h-10 shrink-0 px-3.5 sm:min-h-11 sm:px-4',
            )}
          >
            <SlidersHorizontal size={15} />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-100 px-1 text-[10px] font-bold dark:bg-zinc-700">
                {activeFilterCount}
              </span>
            )}
          </button>


        </div>

        {/* Collapsible Filter & Export Controls */}
        {showFilters && (
          <div className="mt-3 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_OPTIONS.map((item) => {
                const active = statusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    aria-pressed={active}
                    className={cn(
                      'whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs',
                      active
                        ? 'border border-zinc-400 bg-white text-zinc-950 dark:border-zinc-500 dark:bg-zinc-900 dark:text-white'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100/80 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700',
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className={cn(muted,'text-xs font-medium')}>Export filtered submissions</span>
              <div className="gd-export flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => runExport('csv')}
                  disabled={!filteredSubmissions.length || exporting !== null}
                  className={smallBtn}
                >
                  {exporting === 'csv' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <FileSpreadsheet
                      size={13}
                      className="text-emerald-600 dark:text-emerald-400"
                    />
                  )}
                  <span>{exporting === 'csv' ? 'Exporting…' : 'Export CSV'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => runExport('pdf')}
                  disabled={!filteredSubmissions.length || exporting !== null}
                  className={smallBtn}
                >
                  {exporting === 'pdf' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <FileDown
                      size={13}
                      className="text-rose-600 dark:text-rose-400"
                    />
                  )}
                  <span>
                    {exporting === 'pdf' ? 'Preparing PDF…' : 'Export PDF'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 text-xs dark:border-zinc-800">
          <span className={muted}>
            {filteredSubmissions.length
              ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(
                  page * PAGE_SIZE,
                  filteredSubmissions.length,
                )} of ${filteredSubmissions.length} submissions`
              : '0 submissions'}
          </span>
          <span
            className={cn(
              'whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
              NEUTRAL_PILL,
            )}
          >
            {PAGE_SIZE} / page
          </span>
        </div>
      </section>

      {/* Submissions Cards Grid */}
      {paginatedSubmissions.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={hasFilters ? Search : FolderKanban}
            tone={hasFilters ? 'neutral' : 'blue'}
            title={
              submissions.length === 0
                ? 'No submissions yet'
                : 'No matching submissions'
            }
            description={
              submissions.length === 0
                ? 'Student submissions will appear here once students submit their projects.'
                : 'Try a different search term or reset your active filters.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={secondaryBtn}
                >
                  <X size={14} />
                  Clear filters
                </button>
              ) : null
            }
          />
        </div>
      ) : (
        <section className="space-y-3 sm:space-y-4">
          <div className="group-detail-grid min-w-0">
            {paginatedSubmissions.map((submission, index) => (
              <SubmissionCard
                key={submission.id ?? `idx-${index}`}
                submission={submission}
                groupId={groupId}
              />
            ))}
          </div>
        </section>
      )}

      {/* Pagination Bar */}
      {filteredSubmissions.length > PAGE_SIZE && (
        <div
          className={cn(
            card,
            'flex items-center justify-between gap-3 p-3.5 sm:p-4',
          )}
        >
          <p className={cn('text-xs font-medium sm:text-sm', muted)}>
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((c) => Math.max(1, c - 1))}
              disabled={page === 1}
              className={smallBtn}
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setPage((c) => Math.min(totalPages, c + 1))}
              disabled={page === totalPages}
              className={smallBtn}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
      <ReviewOverview counts={counts} total={submissions.length} onFilter={handleStatCardFilter} statusFilter={statusFilter}/>
    </div>
  );
}