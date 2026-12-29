import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../../features/auth/AuthContext';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from '../student/StudentGroupBreadcrumb';
import {
  root,
  getResponse,
} from './MeetingRoomShared';

const DETAIL_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = DETAIL_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-detail-glyph shrink-0',className)}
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
const ArrowRight = solidIcon('rf-arrow-right.png', 'M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z', 'evenodd');
const Bell = solidIcon('rf-bell.png', 'M12 2a2.25 2.25 0 0 1 2.25 2.25v.28a6.75 6.75 0 0 1 4.5 6.37v3.35l1.95 2.45a1.1 1.1 0 0 1-.86 1.8H4.16a1.1 1.1 0 0 1-.86-1.8l1.95-2.45V10.9a6.75 6.75 0 0 1 4.5-6.37v-.28A2.25 2.25 0 0 1 12 2Zm-3 17.5h6a3 3 0 0 1-6 0Z');
const CalendarDays = solidIcon('rf-calendar.png', 'M7 2a1.25 1.25 0 0 1 1.25 1.25v1.5h7.5v-1.5a1.25 1.25 0 1 1 2.5 0v1.5h1.5A2.25 2.25 0 0 1 22 7v2.3H2V7a2.25 2.25 0 0 1 2.25-2.25h1.5v-1.5A1.25 1.25 0 0 1 7 2ZM2 11h20v8.6a2.4 2.4 0 0 1-2.4 2.4H4.4A2.4 2.4 0 0 1 2 19.6Zm4 2.5v2.7h2.7v-2.7Zm4.65 0v2.7h2.7v-2.7Zm4.65 0v2.7H18v-2.7ZM6 18v2h2.7v-2Zm4.65 0v2h2.7v-2Z', 'evenodd', '');
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const Clipboard = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z', 'evenodd');
const Clock3 = solidIcon('rf-clock.png', 'M12 3.2a8.8 8.8 0 1 0 8.8 8.8A8.81 8.81 0 0 0 12 3.2Zm0 2.6a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Zm-1.3 1.1a1.3 1.3 0 0 1 2.6 0v4.45l3.15 2a1.3 1.3 0 0 1-1.39 2.2L11.3 13.2a1.3 1.3 0 0 1-.6-1.1Z', 'evenodd', 'M12 1a11 11 0 0 1 11 11h-2.1A8.9 8.9 0 0 0 12 3.1Z');
const ExternalLink = solidIcon('rf-arrow-up-right.png', 'M6 3h13a2 2 0 0 1 2 2v13a1.5 1.5 0 1 1-3 0V8.12L5.6 20.5 3.5 18.4 15.88 6H6a1.5 1.5 0 0 1 0-3Z', 'evenodd', '');
const FileText = solidIcon('rf-file.png', 'M5 2h9l5 5v15H5Zm9 2v4h4ZM9 11l-3 3 3 3 1-1.2L8.2 14l1.8-1.8Zm6 0-1 1.2 1.8 1.8-1.8 1.8 1 1.2 3-3Z', 'evenodd');
const Link2 = solidIcon('rf-link.png', 'M10.6 13.4a1 1 0 0 1 0-1.4l2.8-2.8a3 3 0 0 1 4.24 4.24l-1.4 1.4a1 1 0 0 1-1.42-1.42l1.4-1.4a1 1 0 0 0-1.41-1.41l-2.8 2.8a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-2.8 2.8a3 3 0 0 1-4.24-4.24l1.4-1.4a1 1 0 0 1 1.42 1.42l-1.4 1.4a1 1 0 0 0 1.41 1.41l2.8-2.8a1 1 0 0 1 1.4 0Z', 'nonzero');
const LockKeyhole = solidIcon('rf-lock.png', 'M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z', 'evenodd');
const Loader2 = solidIcon('rf-loader.png', 'M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z', 'evenodd', '');
const MapPin = solidIcon('rf-building.png', 'M6 2.5h8A2 2 0 0 1 16 4.5V9h2.5a2 2 0 0 1 2 2v9.25a1.25 1.25 0 0 1-1.25 1.25H4.75A.75.75 0 0 1 4 20.75V4.5a2 2 0 0 1 2-2ZM7 6v2h2V6H7Zm4 0v2h2V6h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm5-2v2h2v-2h-2Zm0 4v2h2v-2h-2Z');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 2.8a9.2 9.2 0 0 1 7.1 3.3V3.8h2.7v7h-7V8.1h2.8A6.5 6.5 0 0 0 5.6 10.5H2.85A9.2 9.2 0 0 1 12 2.8ZM21.15 13.5A9.2 9.2 0 0 1 4.9 17.9v2.3H2.2v-7h7v2.7H6.4a6.5 6.5 0 0 0 12-2.4Z', 'evenodd', '');
const Search = solidIcon('rf-search.png', 'M10.3 2.2a8.1 8.1 0 1 0 4.9 14.56l4.7 4.7a1.4 1.4 0 0 0 1.98-1.98l-4.7-4.7A8.1 8.1 0 0 0 10.3 2.2Zm0 3a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Z', 'evenodd', '');
const UserRound = solidIcon('rf-faculty.png', 'M7.1 7.4c0-3.15 2-5.3 4.9-5.3 3.2 0 4.9 2.3 4.9 5.1v1.1H15v-1l-1.9-1.5-4.2 1.6v.9H7.1Zm1.25 1.8h2.9v1.7h1.5V9.2h2.9v2.1c0 2.17-1.6 3.7-3.65 3.7s-3.65-1.53-3.65-3.7ZM4.2 21.7v-2a5.6 5.6 0 0 1 4.5-5.5l2.1 2.2L9.7 20l2.3 1.7H4.2Zm15.6 0H12l2.3-1.7-1.1-3.6 2.1-2.2a5.6 5.6 0 0 1 4.5 5.5Z', 'evenodd', 'M11.2 16.9h1.6l.8 2.8-1.6 1.4-1.6-1.4ZM6.4 8.2h4.3v1.1h2.6V8.2h4.3v2.3h-4.3V10h-2.6v.5H6.4Z');
const ShieldCheck = solidIcon('rf-shield-check.png', 'M12 2.3 20.5 6v5.3c0 5-3.2 9-8.5 11-5.3-2-8.5-6-8.5-11V6Zm4.65 7.4a1.2 1.2 0 0 0-1.7.05l-4.05 4.18-1.89-1.9a1.2 1.2 0 1 0-1.7 1.7l2.76 2.76a1.2 1.2 0 0 0 1.72-.02l4.91-5.08a1.2 1.2 0 0 0-.05-1.69Z', 'evenodd', '');
const Users = solidIcon('rf-users.png', 'M12 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5.5 19a6.5 6.5 0 0 1 13 0v1.4a1.35 1.35 0 0 1-1.35 1.35H6.85A1.35 1.35 0 0 1 5.5 20.4Z', 'evenodd', 'M4.45 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM19.55 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM4.4 13a4.7 4.7 0 0 0-4.2 4.7v1.2c0 .72.58 1.3 1.3 1.3h2.3V19a8.2 8.2 0 0 1 1.9-5.25ZM19.6 13a4.7 4.7 0 0 1 4.2 4.7v1.2c0 .72-.58 1.3-1.3 1.3h-2.3V19a8.2 8.2 0 0 0-1.9-5.25Z');
const Video = solidIcon('rf-video.png', 'M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z');
const XCircle = solidIcon('rf-status-declined.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2ZM8.65 6.9 12 10.25l3.35-3.35 1.75 1.75L13.75 12l3.35 3.35-1.75 1.75L12 13.75 8.65 17.1 6.9 15.35 10.25 12 6.9 8.65Z', 'evenodd', '');
const HashIcon = solidIcon('rf-hash.png', 'M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z', 'evenodd');
const PendingIcon = solidIcon('rf-status-pending.png', 'M5 2.3h14a1.35 1.35 0 1 1 0 2.7h-.5v2a6.4 6.4 0 0 1-3.2 5.7 6.4 6.4 0 0 1 3.2 5.7v.6h.5a1.35 1.35 0 1 1 0 2.7H5a1.35 1.35 0 1 1 0-2.7h.5v-.6a6.4 6.4 0 0 1 3.2-5.7A6.4 6.4 0 0 1 5.5 7V5H5a1.35 1.35 0 1 1 0-2.7Zm3.2 2.7v2c0 2.1 1.4 3.2 3.8 4.7 2.4-1.5 3.8-2.6 3.8-4.7V5Zm3.8 9c-2.4 1.5-3.8 2.7-3.8 4.4v.6h7.6v-.6c0-1.7-1.4-2.9-3.8-4.4Z', 'evenodd', 'M9.2 7h5.6c-.25 1.3-1.2 2.15-2.8 3.15C10.4 9.15 9.45 8.3 9.2 7Z');
const ArrowLeft = ({ className, ...props }) => <ArrowRight {...props} className={cn('rotate-180', className)} />;
const CalendarPlus = CalendarDays;
const GraduationCap = UserRound;

/* ------------------------------------------------------------------ */
/* Design tokens (Faculty + Student dashboard जैसे)                    */
/* ------------------------------------------------------------------ */

const pageStyles = `
  .meeting-details-page {
    box-sizing: border-box;
    container: meeting-page / inline-size;
    padding-block-start: 0.25rem;
    padding-inline: clamp(0.2rem, 1%, 1rem);
    overflow-wrap: break-word;
    word-break: normal;
    min-inline-size: 0;
    max-inline-size: 100%;
    overflow-x: clip;
  }
  .meeting-details-page :is(a, button, input:not(.meeting-roster-search), select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
  .meeting-details-page .meeting-facts-track {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .meeting-details-page .meeting-fact-cell {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    align-items: center;
    gap: .75rem;
    min-height: 2.4rem;
    padding: .5rem 0;
    border-bottom: 1px solid #f1f1f2;
  }
  .dark .meeting-details-page .meeting-fact-cell { border-color: #27272a; }
  @container meeting-page (min-width: 40rem) {
    .meeting-details-page .meeting-fact-cell {
      grid-template-columns: minmax(0, .65fr) minmax(0, 1.35fr);
    }
  }
  .meeting-details-page .meeting-content-grid { display: grid; grid-template-columns: minmax(0,1fr); }
  .meeting-details-page .meeting-roster-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 122px), 1fr));
    gap: .65rem .4rem;
    align-items: start;
  }
  .meeting-details-page .student-avatar-profile {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: .3rem;
    min-width: 0;
    padding: .35rem .25rem;
  }
  .meeting-details-page .student-profile-circle {
    display: grid;
    place-items: center;
    width: 62px;
    height: 62px;
    border: 1px solid #e4e4e7;
    border-radius: 50%;
    padding: 3px;
  }
  .dark .meeting-details-page .student-profile-circle { border-color: #3f3f46; }
  .meeting-details-page .student-profile-circle > span { width: 100%; height: 100%; font-size: 16px; }
  .meeting-details-page .student-profile-name { overflow-wrap: anywhere; font-size: .8rem; line-height: 1.35; font-weight: 600; }
  .meeting-details-page .student-profile-reg { white-space: nowrap; font-size: .7rem; line-height: 1.35; }
  @container meeting-page (min-width: 45rem) {
    .meeting-details-page .meeting-roster-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 1rem .65rem; }
    .meeting-details-page .student-profile-circle { width: 72px; height: 72px; }
  }
  @container meeting-page (min-width: 45rem) {
    .meeting-details-page .meeting-content-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
  }
  /* One scrolling capsule, not a card containing individual button capsules. */
  .meeting-details-page .meeting-section-nav {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: .25rem;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    min-height: 3rem;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
    -webkit-overflow-scrolling: touch;
    scroll-padding-inline: .75rem;
    padding: .25rem .5rem;
  }
  .meeting-details-page .meeting-section-nav::-webkit-scrollbar { display: none; }
  .meeting-details-page .meeting-section-nav > a {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: .5rem;
    padding: .65rem .8rem;
    min-height: 2.5rem;
    border: 0;
    border-radius: 999px;
    background: transparent;
    box-shadow: none;
    white-space: nowrap;
    text-decoration: none;
    transition: color .15s, background-color .15s;
  }
  .meeting-details-page .meeting-section-nav > a:focus-visible { outline-offset: -2px; }
  @media (hover: hover) {
    .meeting-details-page .meeting-section-nav > a:hover { background: #f4f4f5; color: #18181b; }
    .dark .meeting-details-page .meeting-section-nav > a:hover { background: #27272a; color: #fafafa; }
  }
  @container meeting-page (min-width: 40rem) {
    .meeting-details-page .meeting-section-nav { padding-inline: .75rem; gap: .35rem; }
  }
  .meeting-details-page :is(a,button) { -webkit-tap-highlight-color: transparent; }
  .meeting-details-page :is(a,button):focus:not(:focus-visible) { outline: none; box-shadow: none; }
  .meeting-details-page .meeting-fact-cell:last-child { border-bottom: 0; }
  .meeting-details-page .meeting-header-grid { display: grid; grid-template-columns: minmax(0,1fr); gap: 1rem; }
  @container meeting-page (min-width: 53rem) {
    .meeting-details-page .meeting-header-grid.has-team { grid-template-columns: repeat(2,minmax(0,1fr)); }
    .meeting-details-page .meeting-header-grid.has-team > :nth-child(2) { border-inline-start: 1px solid #e4e4e7; padding-inline-start: 1.25rem; }
    .dark .meeting-details-page .meeting-header-grid.has-team > :nth-child(2) { border-inline-start-color: #3f3f46; }
  }
  .meeting-details-page .meeting-link-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0,1fr));
    gap: .5rem;
  }
  .meeting-details-page .meeting-link-actions > * {
    min-width: 0;
    min-height: 2.75rem;
    white-space: nowrap;
    padding-inline: .75rem;
    line-height: 1.2;
    font-size: .8125rem;
  }
  @container meeting-page (max-width: 19rem) {
    .meeting-details-page .meeting-link-actions { grid-template-columns: minmax(0,1fr); }
  }
  @container meeting-page (min-width: 40rem) {
    .meeting-details-page .meeting-link-actions { display: flex; flex-wrap: wrap; }
    .meeting-details-page .meeting-link-actions > * { flex: 0 1 auto; padding-inline: 1.25rem; font-size: .875rem; }
  }
  @container meeting-page (max-width: 39.99rem) {
    .meeting-details-page .meeting-link-actions .mobile-open-full { display: none; }
    .meeting-details-page .meeting-link-actions .mobile-open-short { display: inline; }
    .meeting-details-page .meeting-link-actions .open-video-glyph { display: none !important; }
  }
  @container meeting-page (min-width: 40rem) {
    .meeting-details-page .meeting-link-actions .mobile-open-short { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .meeting-details-page *, .meeting-details-page *::before, .meeting-details-page *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
  }
  .meeting-details-page .meeting-roster-search,
  .meeting-details-page .meeting-roster-search:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }
`;

const card =
  'min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[34px]';
const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-center text-sm font-semibold leading-snug touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150';
const primary = cn(buttonBase, 'border-[#3D5875] bg-[#3D5875] text-white hover:border-[#324A64] hover:bg-[#324A64] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#587694]');
const secondary = cn(buttonBase, 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700');

const heading =
  'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300';
const insetSurface = 'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';

const muted = 'text-zinc-600 dark:text-zinc-400';

const rosterPageSize = 12;
const meetingRefreshInterval = 60_000;

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function joinLink(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function formatClock(value) {
  const match = /^(\d{2}):(\d{2})/.exec(value || '');
  if (!match) return value || '—';
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const twelve = hours % 12 || 12;
  return `${twelve}:${match[2]} ${suffix}`;
}

function modeLabel(mode) {
  if (mode === 'online') return 'Online';
  if (mode === 'in_person') return 'In person';
  return mode ? String(mode).replaceAll('_', ' ') : '—';
}

/* ------------------------------------------------------------------ */
/* UI building blocks                                                 */
/* ------------------------------------------------------------------ */

const statusStyles = {
  scheduled: ['Scheduled', CalendarDays, 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300'],
  completed: ['Completed', CheckCircle2, 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'],
  cancelled: ['Cancelled', XCircle, 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'],
  accepted: ['Accepted', CheckCircle2, 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'],
  pending: ['Awaiting response', PendingIcon, 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'],
  declined: ['Declined', XCircle, 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'],
};
function MeetingStatus({ value }) {
  const key = String(value || '').trim().toLowerCase();
  const [label, StatusIcon, tone] = Object.hasOwn(statusStyles, key) ? statusStyles[key] : [key.replaceAll('_', ' ') || 'Not specified', AlertCircle, 'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'];
  return <span className={cn('inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-4', tone)}><StatusIcon size={13}/><span className="min-w-0 break-words capitalize">{label}</span></span>;
}

// Clipboard fallback for browsers where the modern clipboard API is unavailable.
function legacyCopyText(text) {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false;
  const previous = document.activeElement;
  const selection = document.getSelection();
  const ranges = [];
  if (selection) {
    for (let i = 0; i < selection.rangeCount; i++) ranges.push(selection.getRangeAt(i).cloneRange());
  }
  const input = document.createElement('textarea');
  input.value = text;
  input.readOnly = true;
  input.setAttribute('aria-hidden', 'true');
  input.style.cssText = 'position:fixed;top:0;left:-9999px;width:1px;height:1px;opacity:0;font-size:16px;';
  document.body.appendChild(input);
  try {
    input.focus({ preventScroll: true });
    input.select();
    input.setSelectionRange(0, text.length);
    return document.execCommand('copy') === true;
  } catch {
    return false;
  } finally {
    input.remove();
    previous?.focus?.({ preventScroll: true });
    if (selection && ranges.length) {
      try {
        selection.removeAllRanges();
        ranges.forEach(range => selection.addRange(range));
      } catch { /* selection can change while the page updates */ }
    }
  }
}
async function copyMeetingText(text, label) {
  if (!text) return false;
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
  } catch {
    if (!legacyCopyText(text)) {
      toast.error(`Could not copy ${label}. Select it and copy manually.`);
      return false;
    }
  }
  toast.success('Copied');
  return true;
}

// Each button owns its timer; copying one field never changes another button.
function useCopyFeedback() {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const pending = useRef(false);
  const timer = useRef(null);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);
  async function copy(text, label) {
    if (pending.current || !text) return null;
    pending.current = true;
    setBusy(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    setCopied(false);
    try {
      const success = await copyMeetingText(text, label);
      if (active.current && success) {
        setCopied(true);
        timer.current = window.setTimeout(() => {
          if (active.current) setCopied(false);
          timer.current = null;
        }, 2000);
      }
      return success;
    } finally {
      pending.current = false;
      if (active.current) setBusy(false);
    }
  }
  return { copied, busy, copy };
}

function CopyButton({ value, getValue, label = 'Copy link', copyLabel = 'link', ariaLabel, className, iconClassName = detailTones.sky, iconSize = 15, onResult }) {
  const { copied, busy, copy } = useCopyFeedback();
  async function handleCopy() {
    const text = getValue ? getValue() : value;
    const result = await copy(text, copyLabel);
    if (result !== null) onResult?.(result, text);
  }
  return (
    <button type="button" disabled={busy} aria-busy={busy} aria-label={copied ? 'Copied' : (ariaLabel || label)}
      title={copied ? 'Copied' : (ariaLabel || label)} onClick={handleCopy}
      className={cn(secondary, 'rf-copy-button whitespace-nowrap', className,
        copied && 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/10')}>
      {copied ? <CheckCircle2 size={iconSize} className="text-emerald-600 dark:text-emerald-400"/> : <Clipboard size={iconSize} className={iconClassName}/>}
      <span className="inline-grid items-center justify-items-center whitespace-nowrap">
        <span className={cn('col-start-1 row-start-1', copied && 'invisible')} aria-hidden={copied}>{label}</span>
        <span className={cn('col-start-1 row-start-1', !copied && 'invisible')} aria-hidden={!copied}>Copied</span>
      </span>
    </button>
  );
}

function MeetingIdChip({ code }) {
  if (!code) return null;
  return <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-2">
    <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 dark:bg-zinc-800">
      <HashIcon size={14} className="text-sky-600 dark:text-sky-400"/>
      <span className="min-w-0 select-all break-all font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-200">{code}</span>
    </span>
    <CopyButton value={code} label="Copy ID" copyLabel="meeting ID" ariaLabel="Copy meeting ID" iconSize={14}
      iconClassName="text-zinc-500 dark:text-zinc-300" className="min-h-8 shrink-0 gap-1.5 px-3 text-xs"/>
  </div>;
}

function MeetingLoadingSkeleton({ unlocking = false }) {
  const block = 'rounded-full bg-zinc-100 dark:bg-zinc-800';
  return (
    <section role="status" aria-busy="true" aria-live="polite" className={cn(card, 'space-y-4 p-4 sm:p-5')}>
      <div className="flex items-center gap-3">
        <span className={cn(iconBox, 'h-11 w-11 text-violet-600 dark:text-violet-400')}><Loader2 size={21} className="animate-spin motion-reduce:animate-none"/></span>
        <div className="min-w-0 flex-1">
          <h2 className={cn('text-base sm:text-lg', heading)}>{unlocking ? 'Loading meeting details…' : 'Loading meeting…'}</h2>
          <p className={cn('mt-0.5 text-xs sm:text-sm', muted)}>{unlocking ? 'Retrieving your accepted invitation.' : 'Retrieving your meeting invitation.'}</p>
        </div>
      </div>
      <div className="space-y-4 animate-pulse motion-reduce:animate-none" aria-hidden="true">
        {!unlocking && <div className="meeting-facts-track min-w-0 border-t border-zinc-100 dark:border-zinc-800">
          {[1, 2, 3, 4].map((n) => <div className="meeting-fact-cell" key={n}><div className={cn(block, 'h-3 w-20 max-w-full')}/><div className={cn(block, 'ml-auto h-4 w-28 max-w-full')}/></div>)}
        </div>}
        <div className="space-y-3 rounded-[22px] border border-zinc-200 p-4 dark:border-zinc-700">
          <div className={cn(block, 'h-4 w-36 max-w-full')}/>
          <div className={cn(block, 'h-3 w-full')}/>
          <div className={cn(block, 'h-3 w-2/3')}/>
        </div>
        {!unlocking && <div className="grid grid-cols-2 gap-2">
          <div className={cn(block, 'h-11')}/><div className={cn(block, 'h-11')}/>
        </div>}
      </div>
      {!unlocking && <Link to={root} className={secondary}><ArrowLeft size={15}/> All meetings</Link>}
    </section>
  );
}

function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
  icon: Icon,
  tone = 'violet',
  id,
  labelId,
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelId}
      className={cn(
        card,
        'flex min-w-0 flex-col overflow-hidden',
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-3 sm:gap-3 sm:px-5 sm:py-3.5',
          'border-zinc-100 bg-white dark:border-zinc-800 dark:bg-zinc-900',
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          {Icon && (
            <span
              className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', detailTones[tone])}
            >
              <Icon aria-hidden="true" size={17} />
            </span>
          )}
          <div className="min-w-0">
            <h2
              id={labelId}
              tabIndex={-1}
              className={cn('text-sm sm:text-base', heading)}
            >
              {title}
            </h2>
            {description && (
              <p
                className={cn(
                  'mt-0.5 text-[11px] leading-4 sm:text-[13px] sm:leading-5',
                  muted,
                )}
              >
                {description}
              </p>
            )}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="flex-1 p-3.5 sm:p-5">{children}</div>
    </section>
  );
}

const detailTones = {sky:'text-sky-600 dark:text-sky-400', amber:'text-amber-600 dark:text-amber-400', violet:'text-violet-600 dark:text-violet-400', rose:'text-rose-600 dark:text-rose-400', neutral:'text-zinc-500 dark:text-zinc-400', emerald:'text-emerald-600 dark:text-emerald-400'};
function MeetingFact({ icon: FactIcon, label, value, tone = 'sky', fallback = 'Not specified' }) {
  return (
    <div className="meeting-fact-cell min-w-0">
      <dt className={cn('flex min-w-0 items-center gap-2.5 text-xs font-medium sm:text-sm', muted)}>
        <FactIcon size={16} className={value ? detailTones[tone] : 'text-zinc-400 dark:text-zinc-500'} />
        <span className="min-w-0 break-words">{label}</span>
      </dt>
      <dd className={cn('min-w-0 break-words text-right text-xs font-semibold sm:text-sm', value ? heading : muted)}>{value || fallback}</dd>
    </div>
  );
}

function MeetingFactsGrid({ meeting, participantCount }) {
  const facts = [
    { icon: CalendarDays, label: 'Meeting date', value: meeting.meeting_date ? formatDate(`${meeting.meeting_date}T12:00:00`) : '', tone: 'sky' },
    { icon: Clock3, label: 'Meeting time', value: [meeting.start_time, meeting.end_time].filter(Boolean).map(formatClock).join(' – '), tone: 'amber' },
    { icon: meeting.meeting_mode === 'in_person' ? MapPin : Video, label: 'Meeting format', value: ['online', 'in_person'].includes(meeting.meeting_mode) ? modeLabel(meeting.meeting_mode) : '', tone: 'violet' },
    { icon: Users, label: 'Total participants', value: participantCount != null ? `${participantCount} student${participantCount === 1 ? '' : 's'}` : '', tone: 'emerald', fallback: 'Hidden until accepted' },
  ];
  return (
    <dl className="meeting-facts-track min-w-0 border-t border-zinc-100 dark:border-zinc-800">
      {facts.map(({ label, ...fact }) => <MeetingFact key={label} label={label} {...fact}/>)}
    </dl>
  );
}

function StudentAvatar({ url, name }) {
  const [broken, setBroken] = useState(false);
  const imageUrl = typeof url === 'string' ? url.trim() : '';
  return (
    <span
      className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-zinc-100 text-xs font-semibold text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-500/20 dark:text-zinc-200"
      aria-hidden="true"
    >
      {imageUrl && !broken ? (
        <img
          src={imageUrl}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : name ? (
        getInitials(name)
      ) : (
        <Users size={16} />
      )}
    </span>
  );
}

// The same list and count drive both the summary and roster.
function buildParticipantRoster(meeting) {
  const entries = [];
  const knownRegistrations = new Set();
  const knownIds = new Set();
  const normalizeReg = (value) => String(value ?? '').trim().toLowerCase();
  const registered = Array.isArray(meeting?.participants) ? meeting.participants : [];
  for (const person of registered) {
    if (!person?.student_id || knownIds.has(person.student_id)) continue;
    knownIds.add(person.student_id);
    const student = person.student || {};
    const registration = normalizeReg(student.registration_number);
    if (registration) knownRegistrations.add(registration);
    entries.push({
      key: `registered:${person.student_id}`,
      student: {
        full_name: student.full_name,
        registration_number: student.registration_number,
        avatar_url: student.avatar_url,
      },
    });
  }
  const manual = Array.isArray(meeting?.manual_participants) ? meeting.manual_participants : [];
  for (const person of manual) {
    const name = String(person?.full_name ?? '').trim();
    const registration = String(person?.registration_number ?? '').trim();
    const key = normalizeReg(registration);
    if (!name || !key || knownRegistrations.has(key)) continue;
    knownRegistrations.add(key);
    entries.push({
      key: `manual:${key}`,
      student: { full_name: name, registration_number: registration },
    });
  }
  return entries;
}

function StudentRosterCard({ participant }) {
  const { student } = participant;
  const name = student?.full_name?.trim();
  const registration = String(student?.registration_number ?? '').trim();
  const { copied, busy, copy } = useCopyFeedback();

  return (
    <li className="student-avatar-profile">
      <div className="student-profile-circle">
        <StudentAvatar key={student?.avatar_url || ''} url={student?.avatar_url} name={name}/>
      </div>
      <p className={cn('student-profile-name',heading)}>{name || 'Name unavailable'}</p>
      {registration ? (
        <button type="button" disabled={busy} aria-busy={busy}
          className={cn('student-profile-reg inline-flex min-h-7 min-w-0 max-w-full items-center justify-center gap-1 rounded-full px-1 tabular-nums hover:bg-zinc-100 dark:hover:bg-zinc-800', copied ? 'text-emerald-600 dark:text-emerald-400' : muted)}
          title={copied ? 'Copied' : `Copy registration number: ${registration}`} aria-label={copied ? 'Copied' : `Copy registration number for ${name || 'student'}`}
          onClick={() => copy(registration, 'registration number')}>
          <HashIcon size={11} className={cn('shrink-0', copied ? 'invisible' : detailTones.violet)}/>
          <span className="inline-grid min-w-0 items-center justify-items-center whitespace-nowrap">
            <span className={cn('col-start-1 row-start-1 max-w-full truncate', copied && 'invisible')}>{registration}</span>
            <span className={cn('col-start-1 row-start-1', !copied && 'invisible')}>Copied</span>
          </span>
          {copied ? <CheckCircle2 size={12} className="shrink-0"/> : <Clipboard size={12} className="shrink-0 text-zinc-400 dark:text-zinc-500"/>}
        </button>
      ) : <p className={cn('student-profile-reg', muted)}>Not specified</p>}
    </li>
  );
}

function RosterPagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Participant pages"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4 dark:border-white/10"
    >
      <button
        type="button"
        disabled={page <= 1}
        className={secondary}
        onClick={() => onChange(page - 1)}
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Previous
      </button>
      <span
        aria-live="polite"
        className={cn('text-sm tabular-nums', muted)}
      >
        Page {page} of {pageCount}
      </span>
      <button
        type="button"
        disabled={page >= pageCount}
        className={secondary}
        onClick={() => onChange(page + 1)}
      >
        Next
        <ArrowRight size={15} aria-hidden="true" />
      </button>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar (.ics)                                                    */
/* ------------------------------------------------------------------ */

function escapeCalendarText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n|\r/g, '\\n')
    .replace(/[,;]/g, '\\$&');
}

function calendarDateTime(day, time) {
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || '');
  const clock = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time || '');
  if (!date || !clock) return null;

  const [, year, month, dateOfMonth] = date;
  const [, hours, minutes, seconds = '00'] = clock;
  if (Number(hours) > 23 || Number(minutes) > 59 || Number(seconds) > 59)
    return null;
  return `${year}${month}${dateOfMonth}T${hours}${minutes}${seconds}`;
}

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let output = '';
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      output += '\r\n ';
      bytes = 1;
    }
    output += character;
    bytes += size;
  }
  return output;
}

function meetingCalendar(meeting) {
  const start = calendarDateTime(meeting.meeting_date, meeting.start_time);
  const end = calendarDateTime(meeting.meeting_date, meeting.end_time);
  if (!start || !end || end <= start) return null;

  const timestamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
  const location =
    meeting.meeting_mode === 'in_person'
      ? meeting.location
      : joinLink(meeting.meeting_link);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ResearchFlow//Meeting Room//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${escapeCalendarText(meeting.id)}@projecthub`,
    `DTSTAMP:${timestamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeCalendarText(meeting.title)}`,
    `DESCRIPTION:${escapeCalendarText(meeting.agenda)}`,
  ];
  if (location) lines.push(`LOCATION:${escapeCalendarText(location)}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return `${lines.map(foldCalendarLine).join('\r\n')}\r\n`;
}

function downloadCalendar(meeting) {
  const data = meetingCalendar(meeting);
  if (!data) return;

  const file = new Blob([data], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'researchflow-meeting.ics';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------------------------------------------ */
/* Meeting actions                                                    */
/* ------------------------------------------------------------------ */

function canOpenMeetingLink(meeting, url) {
  return Boolean(url) && ['scheduled', 'completed'].includes(meeting.status);
}

function MeetingLinkPanel({ meeting, url }) {
  const canOpen = canOpenMeetingLink(meeting, url);
  return <SectionCard id="meeting-link" className="scroll-mt-24" title="Meeting link" icon={Video} tone="sky">
    {url ? <div className="space-y-3">
      <div className="flex min-w-0 items-center gap-3 rounded-[24px] border border-zinc-200/90 bg-zinc-50 px-3.5 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/50">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sky-600 dark:bg-zinc-700 dark:text-sky-300"><Link2 size={19}/></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Online meeting address</p>
          <p className="mt-1 select-all break-all text-sm font-medium text-zinc-800 dark:text-zinc-100">{url}</p>
        </div>
      </div>
      {canOpen ? <div className="meeting-link-actions">
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open meeting link" className={cn(primary, 'min-h-11 gap-1.5 whitespace-nowrap')}>
          <Video size={16} className="open-video-glyph"/>
          <span className="mobile-open-full">Open meeting link</span>
          <span className="mobile-open-short hidden">Open link</span>
          <ExternalLink size={15}/>
        </a>
        <CopyButton value={url} label="Copy link" copyLabel="meeting link" iconSize={16} className="min-h-11 gap-1.5"/>
      </div> : <p className={cn('flex items-center gap-2 text-xs', muted)}><AlertCircle size={15}/> This meeting is no longer available to join.</p>}
    </div> : <div className="flex min-w-0 items-center gap-3 rounded-[24px] bg-zinc-50 p-3.5 dark:bg-zinc-800/40">
      <span className={cn(iconBox, 'h-10 w-10')}><Link2 size={18}/></span>
      <p className={cn('text-sm', muted)}>The host hasn’t added a valid meeting link yet.</p>
    </div>}
  </SectionCard>;
}

function MeetingActions({ meeting }) {
  const [fallback, setFallback] = useState('');
  const calendarReady = meeting.status === 'scheduled' && Boolean(meetingCalendar(meeting));

  function pageLink() {
    const link = new URL(window.location.href);
    link.hash = '';
    return link.href;
  }

  function saveCalendar() {
    try {
      if (!calendarReady) return;
      downloadCalendar(meeting);
      toast.success('Calendar file downloaded');
    } catch {
      toast.error('Could not download calendar file.');
    }
  }

  return <SectionCard id="meeting-actions" className="scroll-mt-24" title="Meeting actions" icon={Link2} labelId="meeting-tools-heading">
    <div className="min-w-0 divide-y divide-zinc-100 dark:divide-zinc-700/60">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={cn(iconBox, 'h-10 w-10', detailTones.sky)}><Link2 size={17}/></span>
          <div className="min-w-0"><p className={cn('text-sm font-semibold', heading)}>Meeting page link</p><p className={cn('mt-0.5 text-xs', muted)}>Share the ResearchFlow meeting page.</p></div>
        </div>
        <CopyButton getValue={pageLink} label="Copy link" copyLabel="meeting page link" ariaLabel="Copy meeting page link"
          onResult={(success, text) => setFallback(success ? '' : text)}
          className="min-h-10 shrink-0 px-3.5 text-xs sm:text-sm"/>
      </div>
      {calendarReady && <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={cn(iconBox, 'h-10 w-10', detailTones.emerald)}><CalendarPlus size={17}/></span>
          <div className="min-w-0"><p className={cn('text-sm font-semibold', heading)}>Add to calendar</p><p className={cn('mt-0.5 text-xs', muted)}>Download the meeting event (.ics).</p></div>
        </div>
        <button type="button" onClick={saveCalendar} className={cn(secondary, 'min-h-10 shrink-0 px-3.5 text-xs sm:text-sm')}><CalendarDays size={15} className={detailTones.emerald}/> Download</button>
      </div>}
    </div>
    {fallback && <div role="status" className="mt-3 space-y-2 rounded-[24px] border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-800">
      <p className={cn('text-xs', muted)}>Select this link to copy manually.</p>
      <input aria-label="Meeting page link to copy" readOnly value={fallback} onFocus={event => event.currentTarget.select()} className="min-h-10 w-full rounded-full border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"/>
    </div>}
  </SectionCard>;
}

/* ------------------------------------------------------------------ */
/* Roster                                                             */
/* ------------------------------------------------------------------ */

function ParticipantRoster({ participants }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const term = search.trim().toLowerCase();
  const visible = participants
    .filter(({ student }) =>
      [student?.full_name, student?.registration_number].some((value) =>
        String(value ?? '')
          .toLowerCase()
          .includes(term),
      ),
    )
    .sort((a, b) =>
      (a.student?.full_name || '').localeCompare(
        b.student?.full_name || '',
      ),
    );

  const pageCount = Math.max(
    1,
    Math.ceil(visible.length / rosterPageSize),
  );
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * rosterPageSize;
  const shown = visible.slice(start, start + rosterPageSize);

  return (
    <SectionCard
      id="meeting-roster"
      labelId="student-meeting-roster"
      title="Meeting participants"
      action={<span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"><span className="text-emerald-600 dark:text-emerald-400">{participants.length}</span> <span className="hidden sm:inline">{participants.length === 1 ? 'participant' : 'participants'}</span><span className="sr-only sm:hidden">participants</span></span>}
      tone="emerald"
      icon={Users}
      className="scroll-mt-24"
    >
      <div className="space-y-3">
        {(participants.length > 1 || search) && <label className="flex min-h-10 min-w-0 w-full items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-zinc-700 focus-within:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200 sm:max-w-md">
          <Search
            size={16}
            aria-hidden="true"
            className={cn("pointer-events-none shrink-0", search.trim() ? detailTones.sky : "text-zinc-400")}
          />
          <input
            type="search"
            value={search}
            aria-label="Search meeting participants"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search participants…"
            className="meeting-roster-search min-h-9 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-inherit placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm"
          />
        </label>}
        {shown.length ? (
          <>
            {term && <p role="status" className={cn('text-xs tabular-nums',muted)}>{visible.length} matching students</p>}
            <ul className="meeting-roster-grid min-w-0" aria-label="Participant profiles">
              {shown.map((participant) => (
                <StudentRosterCard
                  key={participant.key}
                  participant={participant}
                />
              ))}
            </ul>
            <RosterPagination
              page={currentPage}
              pageCount={pageCount}
              onChange={(next) => {
                setPage(next);
                document.getElementById('student-meeting-roster')?.focus({preventScroll:true});
              }}
            />
          </>
        ) : (
          <div className="flex flex-col items-center px-5 py-8 text-center">
            <span
              className={cn(
                iconBox,
                'h-12 w-12 rounded-full',
              )}
            >
              <Users size={21} aria-hidden="true" />
            </span>
            <p className={cn('mt-3 text-sm', muted)}>
              {participants.length
                ? 'No matching students.'
                : 'No participants available.'}
            </p>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Invitation preview (locked state)                                  */
/* ------------------------------------------------------------------ */

function InvitationPreview({ meeting, response, mutation, retry, fetching }) {
  const canRespond =
    meeting.status === 'scheduled' &&
    response !== 'accepted' &&
    response !== 'declined';
  const busy = mutation.isPending;
  if (response === 'accepted' && (fetching || busy)) return <MeetingLoadingSkeleton unlocking />;

  return (
    <SectionCard
      title="Meeting invitation"
      description={
        response === 'accepted'
          ? 'Your invitation is accepted. Refresh to load the meeting details.'
          : response === 'declined'
            ? 'Declined invitations cannot be accepted again.'
            : 'Accept to unlock the agenda, meeting link and participant list.'
      }
      icon={LockKeyhole}
      action={
        <div className="flex flex-wrap gap-2">
          <MeetingStatus value={meeting.status} />
          <MeetingStatus value={response} />
        </div>
      }
    >
      <div className="space-y-3">
        {canRespond && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={cn(buttonBase, 'w-full min-h-11 border-emerald-200 bg-emerald-50 px-2 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 sm:text-sm')}
              onClick={() => mutation.mutate('accepted')}
              disabled={busy}
            >
              {busy && mutation.variables === 'accepted' ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2 size={16} aria-hidden="true" />
              )}
              {busy && mutation.variables === 'accepted'
                ? 'Accepting…'
                : 'Accept'}
            </button>
            {response !== 'declined' && (
              <button
                type="button"
                className={cn(secondary, 'w-full min-h-10 px-2 text-xs text-rose-700 dark:text-rose-300 sm:text-sm')}
                onClick={() => mutation.mutate('declined')}
                disabled={busy}
              >
                {busy && mutation.variables === 'declined' ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <XCircle size={16} aria-hidden="true" />}
                {busy && mutation.variables === 'declined' ? 'Declining…' : 'Decline'}
              </button>
            )}
          </div>
        )}
        {response === 'accepted' && (
          <button
            type="button"
            className={secondary}
            onClick={retry}
            disabled={busy || fetching}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Load meeting details
          </button>
        )}
        {!canRespond && response !== 'accepted' && (
          <p
            className={cn(
              'rounded-[24px] bg-zinc-50 p-3 text-sm dark:bg-white/[0.05]',
              muted,
            )}
          >
            {response === 'declined'
              ? 'Your decline has been recorded.'
              : 'This meeting is no longer accepting responses.'}
          </p>
        )}
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Meeting details                                                    */
/* ------------------------------------------------------------------ */

function SupervisionTeam({ meeting }) {
  const people = [
    [
      UserRound,
      'Meeting supervisor',
      meeting.supervisor_names?.length
        ? meeting.supervisor_names
        : [
            meeting.supervisor_name ||
              (!meeting.supervisor_id ? meeting.host_name : null),
          ].filter(Boolean),
      'violet',
    ],
    [
      ShieldCheck,
      'Coordinator',
      meeting.coordinator_names ??
        [meeting.coordinator_name].filter(Boolean),
      'sky',
    ],
    [
      GraduationCap,
      'Faculty supervision',
      meeting.faculty_supervision_names ??
        [meeting.faculty_supervision_name].filter(Boolean),
      'emerald',
    ],
  ];

  return (
    <div className="min-w-0" role="group" aria-label="Supervision team">
      <p className={cn('border-b border-zinc-100 pb-2 text-xs font-semibold dark:border-zinc-800', muted)}>
        Supervision team
      </p>
      <dl className="meeting-facts-track min-w-0">
        {people.map(([Icon, label, names, tone]) => <MeetingFact key={label} icon={Icon} label={label} tone={tone} value={names.filter(n => typeof n === 'string' && n.trim()).join(', ')} fallback="Unassigned" />)}
      </dl>
    </div>
  );
}

function MeetingDetails({ meetingId, studentId }) {
  const queryClient = useQueryClient();
  const heading_ = useRef(null);
  const queryKey = ['student-meeting-invitation', studentId, meetingId];
  const listKey = ['student-supervision-meetings', studentId];
  const meetingQuery = useQuery({
    queryKey,
    queryFn: () => api.getSupervisionMeeting(meetingId),
    retry: false,
    refetchInterval: meetingRefreshInterval,
    refetchIntervalInBackground: false,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: 'always',
  });
  const shownLoadError = useRef(false);
  const manualRefresh = useRef(false);
  const loadToastId = `meeting-load-${meetingId}`;
  useEffect(() => {
    if (meetingQuery.isSuccess) shownLoadError.current = false;
    if (meetingQuery.isError && !shownLoadError.current && !manualRefresh.current) {
      shownLoadError.current = true;
      toast.error(meetingQuery.error?.message || 'Could not load meeting details.', { id: loadToastId });
    }
  }, [meetingQuery.isError, meetingQuery.isSuccess, meetingQuery.error, loadToastId]);

  async function refreshMeeting() {
    if (manualRefresh.current || meetingQuery.isFetching) return;
    manualRefresh.current = true;
    try {
      const result = await meetingQuery.refetch();
      if (result.isSuccess && result.data?.meeting) {
        toast.success('Meeting refreshed', { id: loadToastId });
      } else {
        shownLoadError.current = true;
        toast.error(result.error?.message || 'Meeting unavailable.', { id: loadToastId });
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to refresh meeting.', { id: loadToastId });
    } finally {
      manualRefresh.current = false;
    }
  }

  const responseMutation = useMutation({
    mutationFn: (response) =>
      api.respondToSupervisionMeeting(meetingId, response),
    onSuccess: async ({ participant }) => {
      const response = participant.response;
      toast.success(response === 'accepted' ? 'Meeting invitation accepted' : response === 'declined' ? 'Meeting invitation declined' : 'Response saved');
      const updateResponse = (meeting) => ({
        ...meeting,
        participants: (meeting.participants || []).map((item) =>
          item.student_id === studentId ? { ...item, response } : item,
        ),
      });
      await Promise.all([
        queryClient.cancelQueries({ queryKey }),
        queryClient.cancelQueries({ queryKey: listKey }),
      ]);
      queryClient.setQueryData(queryKey, (data) => {
        if (!data?.meeting) return data;
        if (response === 'accepted')
          return { ...data, meeting: updateResponse(data.meeting) };
        const {
          id,
          title,
          meeting_date,
          start_time,
          end_time,
          meeting_mode,
          status,
        } = data.meeting;
        return {
          ...data,
          meeting: {
            id,
            title,
            meeting_date,
            start_time,
            end_time,
            meeting_mode,
            status,
            details_unlocked: false,
            participants: [{ student_id: studentId, response }],
          },
        };
      });
      queryClient.setQueryData(listKey, (data) =>
        data?.meetings
          ? {
              ...data,
              meetings: data.meetings.map((item) =>
                item.id === meetingId ? updateResponse(item) : item,
              ),
            }
          : data,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: listKey }),
      ]);
    },
    onError: (error) => {
      toast.error(error?.message || 'Could not save your response.');
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: listKey });
    },
  });
  const meeting = meetingQuery.data?.meeting;
  const ownResponse = meeting
    ? getResponse(meeting, studentId)
    : 'pending';
  const unlocked =
    meeting?.details_unlocked === true && ownResponse === 'accepted';
  const url =
    unlocked && meeting?.meeting_mode === 'online'
      ? joinLink(meeting.meeting_link)
      : null;
  const roster = unlocked ? buildParticipantRoster(meeting) : [];
  const participantCount = unlocked ? roster.length : null;

  useEffect(() => {
    heading_.current?.focus({ preventScroll: true });
  }, [meetingId, Boolean(meeting)]);

  if (!meeting && (meetingQuery.isPending || meetingQuery.isFetching)) return <MeetingLoadingSkeleton />;
  const unavailable = meetingQuery.isError || !meeting;

  return (
    <div className="space-y-3 pb-16 sm:space-y-4 sm:pb-0">
      <section
        className={cn(card, 'overflow-hidden')}
        aria-labelledby="student-meeting-details"
      >
        <div className="p-4 sm:p-5">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
              <span className={cn(iconBox, 'h-11 w-11 text-sky-600 dark:text-sky-400')}>
                <Video size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <h1 ref={heading_} tabIndex={-1} id="student-meeting-details" className={cn('break-words text-xl font-bold leading-snug sm:text-2xl', heading)}>
                  {meeting?.title || 'Meeting details'}
                </h1>
                {meeting && !unavailable && <MeetingIdChip key={meeting.meeting_code || ''} code={meeting.meeting_code}/>}
              </div>
            </div>
            {meeting && !meetingQuery.isError && (
              <div className="flex max-w-full flex-wrap items-center gap-2 sm:justify-end">
                <MeetingStatus value={meeting.status} />
                <MeetingStatus value={ownResponse} />
              </div>
            )}
          </div>
          {meeting && !meetingQuery.isError && (
            <div className={cn('meeting-header-grid', unlocked && 'has-team')}>
              <div className="min-w-0">
                <p className={cn('pb-2 text-xs font-semibold', muted)}>Meeting information</p>
                <MeetingFactsGrid meeting={meeting} participantCount={participantCount} />
              </div>
              {unlocked && <SupervisionTeam meeting={meeting} />}
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2 border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
          <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Link to={root} className={secondary}>
              <ArrowLeft size={16} aria-hidden="true" /> All meetings
            </Link>
            <Link to="/app/notifications" className={secondary}>
              <Bell size={15} aria-hidden="true" /> Notifications
            </Link>
          </div>
          <div className={cn("grid min-w-0 gap-2 sm:flex sm:flex-wrap", unlocked && !meetingQuery.isError && canOpenMeetingLink(meeting, url) ? "grid-cols-2" : "grid-cols-1")}>
            <button
              type="button"
              className={secondary}
              aria-busy={meetingQuery.isFetching}
              disabled={meetingQuery.isFetching}
              onClick={refreshMeeting}
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={cn(detailTones.emerald, meetingQuery.isFetching && 'motion-safe:animate-spin')}
              />{' '}
              {meetingQuery.isFetching ? 'Refreshing…' : 'Refresh'}
            </button>
            {unlocked &&
              !meetingQuery.isError &&
              canOpenMeetingLink(meeting, url) && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primary}
                >
                  {meeting.status === "scheduled" ? "Join online" : "Open link"} <ExternalLink size={15} aria-hidden="true" />
                </a>
              )}
          </div>
        </div>
      </section>

      {unlocked && !meetingQuery.isError && (
        <nav
          aria-label="Meeting sections"
          className="meeting-section-nav rounded-full border border-zinc-200/90 bg-white text-sm font-medium text-zinc-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-zinc-300"
        >
          {(url || meeting.meeting_mode === 'online') && (
            <a href="#meeting-link" className="meeting-nav-link">
              <Video size={15} className="text-zinc-400 dark:text-zinc-500"/> Meeting link
            </a>
          )}
          {meeting.location && (
            <a href="#meeting-location" className="meeting-nav-link">
              <MapPin size={15} className="text-zinc-400 dark:text-zinc-500"/> Location
            </a>
          )}
          {meeting.agenda && (
            <a href="#meeting-agenda" className="meeting-nav-link">
              <FileText size={15} className="text-zinc-400 dark:text-zinc-500"/> Agenda
            </a>
          )}
          <a href="#meeting-actions" className="meeting-nav-link">
            <Link2 size={15} className="text-zinc-400 dark:text-zinc-500"/> Meeting actions
          </a>
          <a href="#meeting-roster" className="meeting-nav-link">
            <Users size={15} className="text-zinc-400 dark:text-zinc-500" aria-hidden="true" /> Participants
          </a>
        </nav>
      )}

      {/* Error */}
      {unavailable && (
        <section className={cn(card, 'p-6 text-center sm:p-10')}>
          <span className={cn(iconBox, 'mx-auto h-12 w-12')}>
            <AlertCircle size={21} aria-hidden="true" />
          </span>
          <h3 className={cn('mt-4 text-lg', heading)}>
            Meeting unavailable
          </h3>
          <p
            role="alert"
            className={cn(
              'mx-auto mt-2 max-w-md text-sm leading-6',
              muted,
            )}
          >
            {meetingQuery.error?.message || 'This meeting is unavailable.'}
          </p>
          <button
            type="button"
            onClick={refreshMeeting}
            className={cn(primary, 'mt-5')}
            disabled={meetingQuery.isFetching}
          >
            <RefreshCw size={15} aria-hidden="true" className={meetingQuery.isFetching ? "animate-spin" : ""}/>
            {meetingQuery.isFetching ? "Retrying…" : "Try again"}
          </button>
        </section>
      )}

      {/* Locked: invitation */}
      {meeting && !meetingQuery.isError && !unlocked && (
        <InvitationPreview
          meeting={meeting}
          response={ownResponse}
          mutation={responseMutation}
          retry={refreshMeeting}
          fetching={meetingQuery.isFetching}
        />
      )}
      {responseMutation.isError && !unlocked && (
        <p
          role="alert"
          className="rounded-[28px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {responseMutation.error?.message ||
            'Could not save your response.'}
        </p>
      )}

      {/* Unlocked */}
      {unlocked && !meetingQuery.isError && (
        <>
          <div className={cn("grid min-w-0 gap-3 sm:gap-4", meeting.location && meeting.meeting_mode === "online" ? "meeting-content-grid" : "grid-cols-1")}>
            {meeting.location && (
              <SectionCard
                id="meeting-location"
                className="scroll-mt-24"
                title="Location"
                description="Where the meeting takes place."
                icon={MapPin}
                tone="emerald"
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                  {meeting.location}
                </p>
              </SectionCard>
            )}

            {meeting.meeting_mode === 'online' && <MeetingLinkPanel meeting={meeting} url={url} />}

            {meeting.agenda && (
              <SectionCard
                id="meeting-agenda"
                title="Meeting agenda"
                description="Topics to be discussed."
                icon={FileText}
                className={
                  'col-span-full'
                }
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                  {meeting.agenda}
                </p>
              </SectionCard>
            )}
          </div>

          {meeting.status === 'scheduled' ? (
            <SectionCard
              title="Your response"
              description="Your invitation has been accepted."
              icon={CheckCircle2}
              tone="emerald"
            >
              <div className="flex flex-wrap items-center gap-2">
                <MeetingStatus value={ownResponse} />
              </div>
              {responseMutation.isError && (
                <p
                  role="alert"
                  className="mt-3 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  {responseMutation.error?.message ||
                    'Could not save your response.'}
                </p>
              )}
              {responseMutation.isSuccess && (
                <p
                  role="status"
                  className="mt-3 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  Response saved.
                </p>
              )}
            </SectionCard>
          ) : (
            <p
              role="status"
              className={cn(
                card,
                'flex items-center gap-3 p-4 text-sm',
                muted,
              )}
            >
              <span className={cn(iconBox, 'h-9 w-9')}>
                <AlertCircle size={16} aria-hidden="true" />
              </span>
              {meeting.status === 'cancelled'
                ? 'This meeting was cancelled. Invitations are closed.'
                : 'The meeting has ended. Your last response is shown above.'}
            </p>
          )}

          <MeetingActions meeting={meeting} />
          <ParticipantRoster participants={roster} />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function MeetingRoomDetailsPage() {
  const pageRef = useRef(null);
  const { meetingId } = useParams();
  const { user, loading: authLoading } = useAuth();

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
  }, [meetingId]);

  return (
    <div className="student-project-frame">
      <div ref={pageRef} className="meeting-details-page min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
        <style>{pageStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={[
            { label: 'Meeting Room', to: root, icon: Video },
            { label: 'Meeting details', icon: CalendarDays },
          ]} />
        </div>
        {authLoading ? <MeetingLoadingSkeleton /> : user?.id && meetingId ? (
          <MeetingDetails
            key={meetingId}
            meetingId={meetingId}
            studentId={user.id}
          />
        ) : (
          <section className={cn(card, "p-5 text-center")}><p className={heading}>Meeting unavailable</p><p className={cn("mt-1 text-sm", muted)}>Open a meeting from your meeting room.</p><Link to={root} className={cn(secondary, "mt-4")}><ArrowLeft size={15}/> All meetings</Link></section>
        )}
      </div>
    </div>
  );
}

