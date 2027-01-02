import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../../features/auth/AuthContext';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import RunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';
import StudentGroupBreadcrumb from '../student/StudentGroupBreadcrumb';
import {
  root,
  muted,
  getResponse,
} from './MeetingRoomShared';

/* ------------------------------------------------------------------ */
/* Shared ResearchFlow PNG icons with semantic color and SVG fallback */
/* ------------------------------------------------------------------ */

const MEETING_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = MEETING_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-meeting-glyph shrink-0',className)}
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
const InvitationIcon = solidIcon('rf-invitation.png', 'M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z');
const CalendarDays = solidIcon('rf-calendar.png', 'M7 2a1.25 1.25 0 0 1 1.25 1.25v1.5h7.5v-1.5a1.25 1.25 0 1 1 2.5 0v1.5h1.5A2.25 2.25 0 0 1 22 7v2.3H2V7a2.25 2.25 0 0 1 2.25-2.25h1.5v-1.5A1.25 1.25 0 0 1 7 2ZM2 11h20v8.6a2.4 2.4 0 0 1-2.4 2.4H4.4A2.4 2.4 0 0 1 2 19.6Zm4 2.5v2.7h2.7v-2.7Zm4.65 0v2.7h2.7v-2.7Zm4.65 0v2.7H18v-2.7ZM6 18v2h2.7v-2Zm4.65 0v2h2.7v-2Z', 'evenodd', '');
const CalendarClock = CalendarDays;
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const Clock3 = solidIcon('rf-clock.png', 'M12 3.2a8.8 8.8 0 1 0 8.8 8.8A8.81 8.81 0 0 0 12 3.2Zm0 2.6a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Zm-1.3 1.1a1.3 1.3 0 0 1 2.6 0v4.45l3.15 2a1.3 1.3 0 0 1-1.39 2.2L11.3 13.2a1.3 1.3 0 0 1-.6-1.1Z', 'evenodd', 'M12 1a11 11 0 0 1 11 11h-2.1A8.9 8.9 0 0 0 12 3.1Z');
const Filter = solidIcon('rf-sliders.png', 'M3 5.6h4.8v2.2H3a1.1 1.1 0 0 1 0-2.2Zm10.4 0H21a1.1 1.1 0 0 1 0 2.2h-7.6ZM3 11h10.8v2.2H3A1.1 1.1 0 0 1 3 11Zm16.4 0H21a1.1 1.1 0 0 1 0 2.2h-1.6ZM3 16.4h3.3v2.2H3a1.1 1.1 0 0 1 0-2.2Zm8.9 0H21a1.1 1.1 0 0 1 0 2.2h-9.1Z', 'evenodd', 'M10.6 3.7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm6 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-7.5 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
const LocationIcon = solidIcon('rf-building.png', 'M6 2.5h8A2 2 0 0 1 16 4.5V9h2.5a2 2 0 0 1 2 2v9.25a1.25 1.25 0 0 1-1.25 1.25H4.75A.75.75 0 0 1 4 20.75V4.5a2 2 0 0 1 2-2ZM7 6v2h2V6H7Zm4 0v2h2V6h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm5-2v2h2v-2h-2Zm0 4v2h2v-2h-2Z');
const LayoutGrid = solidIcon('rf-view-grid.png', 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');
const List = solidIcon('rf-view-list.png', 'M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const LockKeyhole = solidIcon('rf-lock.png', 'M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z', 'evenodd');
const PieChart = solidIcon('rf-status-overview.png', 'M11 2.25A9.75 9.75 0 1 0 21.75 13H15.9A4.15 4.15 0 1 1 11 8.1V2.25Zm2 0V11h8.75A9.75 9.75 0 0 0 13 2.25ZM13 4.9a7.2 7.2 0 0 1 5.9 5.9H13V4.9Z', 'evenodd', '');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 2.8a9.2 9.2 0 0 1 7.1 3.3V3.8h2.7v7h-7V8.1h2.8A6.5 6.5 0 0 0 5.6 10.5H2.85A9.2 9.2 0 0 1 12 2.8ZM21.15 13.5A9.2 9.2 0 0 1 4.9 17.9v2.3H2.2v-7h7v2.7H6.4a6.5 6.5 0 0 0 12-2.4Z', 'evenodd', '');
const Search = solidIcon('rf-search.png', 'M10.3 2.2a8.1 8.1 0 1 0 4.9 14.56l4.7 4.7a1.4 1.4 0 0 0 1.98-1.98l-4.7-4.7A8.1 8.1 0 0 0 10.3 2.2Zm0 3a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Z', 'evenodd', '');
const UserRound = solidIcon('rf-faculty.png', 'M7.1 7.4c0-3.15 2-5.3 4.9-5.3 3.2 0 4.9 2.3 4.9 5.1v1.1H15v-1l-1.9-1.5-4.2 1.6v.9H7.1Zm1.25 1.8h2.9v1.7h1.5V9.2h2.9v2.1c0 2.17-1.6 3.7-3.65 3.7s-3.65-1.53-3.65-3.7ZM4.2 21.7v-2a5.6 5.6 0 0 1 4.5-5.5l2.1 2.2L9.7 20l2.3 1.7H4.2Zm15.6 0H12l2.3-1.7-1.1-3.6 2.1-2.2a5.6 5.6 0 0 1 4.5 5.5Z', 'evenodd', 'M11.2 16.9h1.6l.8 2.8-1.6 1.4-1.6-1.4ZM6.4 8.2h4.3v1.1h2.6V8.2h4.3v2.3h-4.3V10h-2.6v.5H6.4Z');
const Video = solidIcon('rf-video.png', 'M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z');
const XCircle = solidIcon('rf-status-declined.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2ZM8.65 6.9 12 10.25l3.35-3.35 1.75 1.75L13.75 12l3.35 3.35-1.75 1.75L12 13.75 8.65 17.1 6.9 15.35 10.25 12 6.9 8.65Z', 'evenodd', '');
const MeetingCodeIcon = solidIcon('rf-hash.png', 'M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z', 'evenodd');
const CopyMeetingIcon = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z', 'evenodd');
const CloseIcon = solidIcon('rf-close.png', 'M5.2 3.5 12 10.3l6.8-6.8 1.7 1.7L13.7 12l6.8 6.8-1.7 1.7-6.8-6.8-6.8 6.8-1.7-1.7 6.8-6.8-6.8-6.8Z', 'evenodd', '');
const PendingIcon = solidIcon('rf-status-pending.png', 'M5 2.3h14a1.35 1.35 0 1 1 0 2.7h-.5v2a6.4 6.4 0 0 1-3.2 5.7 6.4 6.4 0 0 1 3.2 5.7v.6h.5a1.35 1.35 0 1 1 0 2.7H5a1.35 1.35 0 1 1 0-2.7h.5v-.6a6.4 6.4 0 0 1 3.2-5.7A6.4 6.4 0 0 1 5.5 7V5H5a1.35 1.35 0 1 1 0-2.7Zm3.2 2.7v2c0 2.1 1.4 3.2 3.8 4.7 2.4-1.5 3.8-2.6 3.8-4.7V5Zm3.8 9c-2.4 1.5-3.8 2.7-3.8 4.4v.6h7.6v-.6c0-1.7-1.4-2.9-3.8-4.4Z', 'evenodd', 'M9.2 7h5.6c-.25 1.3-1.2 2.15-2.8 3.15C10.4 9.15 9.45 8.3 9.2 7Z');
const AgendaIcon = solidIcon('rf-file.png', 'M5 2h9l5 5v15H5Zm9 2v4h4ZM9 11l-3 3 3 3 1-1.2L8.2 14l1.8-1.8Zm6 0-1 1.2 1.8 1.8-1.8 1.8 1 1.2 3-3Z', 'evenodd');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M4.1 7.3a1.5 1.5 0 0 1 2.12 0L12 13.08l5.78-5.78a1.5 1.5 0 1 1 2.12 2.12l-6.84 6.84a1.5 1.5 0 0 1-2.12 0L4.1 9.42a1.5 1.5 0 0 1 0-2.12Z', 'evenodd', '');
const ArrowLeft = ({ className, ...props }) => <ArrowRight {...props} className={cn('rotate-180', className)} />;

/* ------------------------------------------------------------------ */
/* Design Tokens                                                      */
/* ------------------------------------------------------------------ */

const pageStyles = `
  .meeting-filter-popover { animation: rf-meeting-filter-in .14s ease-out; }
  @keyframes rf-meeting-filter-in { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
  @media(max-width:639px) { .meeting-filter-popover { position:static; inset:auto; width:100%; max-width:none; margin-top:.75rem; box-shadow:none; } .meeting-filter-options { max-height:min(34dvh,240px); overscroll-behavior-y:contain; -webkit-overflow-scrolling:touch; } }
  @media(prefers-reduced-motion:reduce) { .meeting-filter-popover { animation:none; } }

  .meeting-room-page .meeting-row-heading { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: start; }
  .meeting-room-page .meeting-row-heading > div:first-child { min-width: 0; width: auto; }
  .meeting-room-page .meeting-card-status { justify-self: end; }
  .meeting-room-page {
    box-sizing: border-box;
    container: meeting-room / inline-size;
    padding-block-start: 0.25rem;
    padding-inline: clamp(0.35rem, 1.2%, 1.25rem);
    overflow-wrap: break-word;
    word-break: normal;
    min-inline-size: 0;
    max-inline-size: 100%;
    overflow-x: clip;
    overflow-y: visible;
  }

  .meeting-room-page .meeting-hero-actions { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); width: 100%; }
  .meeting-room-page .meeting-hero-actions > button { min-height: 46px; white-space: nowrap; }
  .meeting-loading-ghost { display: flex; flex-direction: column; gap: 14px; min-height: var(--meeting-loading-height, max(320px, calc(100dvh - 12rem))); }
  .meeting-loading-ghost > :first-child { flex-shrink: 0; }
  .meeting-loading-ghost .meeting-rabbit-panel { flex: 1 1 auto; }
  .meeting-desktop-ghost-block { display:block; border-radius:9999px; background:#e7e7ea; animation:meetingGhostPulse 1.65s ease-in-out infinite; }
  .dark .meeting-desktop-ghost-block { background:#343438; }
  @keyframes meetingGhostPulse { 0%,100% { opacity:1; } 50% { opacity:.55; } }
  @media (prefers-reduced-motion: reduce) { .meeting-desktop-ghost-block { animation:none; } }
  .meeting-collapse { display:grid; grid-template-rows:0fr; opacity:0; visibility:hidden; transition:grid-template-rows 380ms cubic-bezier(.22,1,.36,1), opacity 250ms ease, visibility 380ms; }
  .meeting-collapse[data-open="true"] { grid-template-rows:1fr; opacity:1; visibility:visible; }
  @media (prefers-reduced-motion: reduce) { .meeting-collapse { transition:none !important; } }
  .meeting-collapse > div { min-height:0; overflow:hidden; }
  .meeting-collapse[data-open="true"] > div { padding-bottom:2px; }
  .meeting-room-page > .meeting-collapse[data-open="false"] { margin-top:0 !important; }

  @media (max-width: 1023px) {
    .meeting-room-page { padding-block-start: 0 !important; }
    .meeting-room-page > .meeting-loading-ghost, .meeting-room-page > .meeting-hero { margin-top: 16px !important; }
  }
  @container meeting-room (max-width: 21rem) {
    .meeting-room-page .meeting-hero-actions { grid-template-columns: minmax(0, 1fr); }
  }
  @container meeting-room (min-width: 44rem) {
    .meeting-room-page .meeting-hero-actions { width: auto; grid-template-columns: auto auto; }
  }
  .meeting-invitation-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  @container meeting-room (min-width: 40rem) {
    .meeting-invitation-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container meeting-room (min-width: 60rem) {
    .meeting-invitation-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  .meeting-detail-card { container: meeting-card / inline-size; }
  .meeting-facts-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: .85rem; }
  .meeting-fact { min-width: 0; display: flex; gap: .3rem; flex-direction: column; align-items: flex-start; padding: .55rem 0; border-bottom: 1px solid #f4f4f5; }
  .dark .meeting-fact { border-bottom-color: #3f3f46; }
  .meeting-fact dd { text-align: start; }
  .meeting-fact-wide { grid-column: 1 / -1; flex-direction: row; align-items: center; justify-content: space-between; gap: .5rem; border-bottom: 0; }
  .meeting-fact-wide dd { text-align: end; }
  @container meeting-card (max-width: 15rem) {
    .meeting-facts-grid { grid-template-columns: 1fr; }
  }
  /* Cards view: classic Groups-style detail rows. List view keeps its compact fact grid. */
  .meeting-detail-card:not(.meeting-list-row) {
    padding: 1rem;
  }
  .meeting-detail-card:not(.meeting-list-row) .meeting-facts-grid {
    display: block;
    border-top: 1px solid #e4e4e7;
  }
  .dark .meeting-detail-card:not(.meeting-list-row) .meeting-facts-grid {
    border-top-color: #3f3f46;
  }
  .meeting-detail-card:not(.meeting-list-row) .meeting-fact {
    display: grid;
    grid-template-columns: minmax(0, auto) minmax(0, 1fr);
    align-items: center;
    gap: .75rem;
    min-height: 2.35rem;
    padding: .5rem 0;
    border-bottom: 1px solid #f4f4f5;
  }
  .dark .meeting-detail-card:not(.meeting-list-row) .meeting-fact {
    border-bottom-color: #3f3f46;
  }
  .meeting-detail-card:not(.meeting-list-row) .meeting-fact:last-child {
    border-bottom: 0;
  }
  .meeting-detail-card:not(.meeting-list-row) .meeting-fact dd {
    min-width: 0;
    text-align: right;
    overflow-wrap: anywhere;
  }
  .meeting-detail-card:not(.meeting-list-row) .meeting-row-actions {
    padding-top: .9rem;
  }
  .meeting-detail-card:not(.meeting-list-row) .meeting-row-actions > * {
    min-height: 2.75rem;
  }
  @container meeting-room (min-width: 40rem) {
    .meeting-detail-card:not(.meeting-list-row) { padding: 1.25rem; }
  }
  @container meeting-card (max-width: 15rem) {
    .meeting-detail-card:not(.meeting-list-row) .meeting-fact { gap: .4rem; }
    .meeting-detail-card:not(.meeting-list-row) .meeting-fact dt { font-size: .7rem; }
  }
  .meeting-metrics { display: none; }
  .meeting-metric-scroll {
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
    padding-block: 0.25rem;
  }
  .meeting-metric-scroll::-webkit-scrollbar { display: none; }
  .meeting-room-page .meeting-metric-cell button,
  .meeting-room-page .meeting-metric-cell button:is(:hover, :active, [aria-pressed="true"]) {
    background: transparent;
    box-shadow: none;
  }
  .meeting-room-page .meeting-schedule-link { display: none; }
  @media (min-width: 1024px) {
    .meeting-room-page .meeting-schedule-link { display: inline-flex; }
  }
  .meeting-metric-track {
    display: grid;
    grid-template-columns: repeat(5, minmax(max-content, 1fr));
    min-inline-size: 100%;
    inline-size: max-content;
  }
  .meeting-room-page .meeting-metric-cell + .meeting-metric-cell {
    border-inline-start: 1px solid #e4e4e7;
  }
  .dark .meeting-room-page .meeting-metric-cell + .meeting-metric-cell {
    border-inline-start-color: #3f3f46;
  }
  .meeting-desktop-overview { display: none; }
  @media (min-width: 1024px) {
    .meeting-metrics, .meeting-desktop-overview { display: block; }
  }
  .meeting-overview-grid { display: grid; grid-template-columns: minmax(0, 1fr); }
  @container meeting-room (min-width: 55rem) {
    .meeting-overview-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  .meeting-schedule-pair { align-items: stretch; }
  .meeting-schedule-pair > section { min-inline-size: 0; }
  .meeting-schedule-pair .meeting-schedule-header {
    min-block-size: 68px;
    align-items: center;
  }
  .meeting-list-row { display: flex; flex-direction: column; }
  @container meeting-room (min-width: 45rem) {
    .meeting-list-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .85rem 1.25rem; align-items: center; }
    .meeting-list-row .meeting-row-heading { grid-column: 1; }
    .meeting-list-row .meeting-row-details { grid-row: 2; grid-column: 1 / -1; margin-top: 0; }
    .meeting-list-row .meeting-row-actions { grid-column: 2; grid-row: 1; padding-top: 0; margin-top: 0; grid-template-columns: 1fr; min-width: 9rem; }
    .meeting-list-row .meeting-facts-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: .75rem; border-top: 1px solid #e4e4e7; padding-top: .5rem; }
    .dark .meeting-list-row .meeting-facts-grid { border-top-color: #3f3f46; }
    .meeting-list-row .meeting-fact { border-bottom: 0; padding: .15rem 0; }
    .meeting-list-row .meeting-fact-wide { grid-column: auto; flex-direction: column; justify-content: flex-start; align-items: flex-start; }
    .meeting-list-row .meeting-fact-wide dd { text-align: start; }
    .meeting-list-row .meeting-row-error { grid-column: 1 / -1; }
  }
  @container meeting-room (min-width: 73rem) {
    .meeting-list-row { grid-template-columns: minmax(13rem, 1.25fr) minmax(0, 3fr) minmax(9rem, .8fr); gap: 1rem; }
    .meeting-list-row .meeting-row-heading { grid-column: 1; align-self: center; flex-direction: column; align-items: flex-start; gap: .45rem; }
    .meeting-list-row .meeting-row-heading > div:first-child { flex: 0 1 auto; width: 100%; }
    .meeting-list-row .meeting-row-heading > div:last-child { margin-left: 0; }
    .meeting-list-row .meeting-row-details { grid-column: 2; grid-row: 1; }
    .meeting-list-row .meeting-row-actions { grid-column: 3; grid-row: 1; }
    .meeting-list-row .meeting-facts-grid { border-top: 0; padding-top: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .meeting-room-page *, .meeting-room-page *::before, .meeting-room-page *::after { scroll-behavior: auto; animation-duration: .01ms !important; transition-duration: .01ms !important; }
  }
  .meeting-result-heading { grid-template-columns: minmax(0, 1fr); }
  .meeting-result-heading h3 { overflow-wrap: anywhere; word-break: normal; }
  .meeting-result-heading .font-mono { overflow-wrap: anywhere; word-break: normal; }
  @container meeting-room (min-width: 48rem) {
    .meeting-result-heading { grid-template-columns: minmax(0, 1fr) auto; align-items: start; }
  }
  @container meeting-card (max-width: 28rem) {
    .meeting-row-heading { display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; }
    .meeting-row-heading > div:first-child { width: 100%; }
    .meeting-row-heading > div:first-child > div { flex: 1; min-width: 0; }
    .meeting-card-status { margin-left: 0; }
  }
  .meeting-room-page .meeting-detail-card .meeting-row-heading { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: .5rem; }
  .meeting-room-page .meeting-detail-card .meeting-row-heading > div:first-child { width: auto; min-width: 0; }
  .meeting-room-page .meeting-detail-card .meeting-card-status { justify-self: end; margin-left: 0; }
  .meeting-room-page #join-meeting-panel { scroll-margin-top: 5rem; }
  .meeting-calendar-days { grid-template-columns: repeat(7, minmax(0, 1fr)); }
  .meeting-join-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: end;
  }
  .meeting-join-facts {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .meeting-join-fact {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.45fr);
    align-items: center;
    gap: 0.75rem;
    padding: 0.65rem 0;
    border-bottom: 1px solid #e4e4e7;
  }
  .meeting-join-fact:last-child { border-bottom: 0; }
  .dark .meeting-join-fact { border-color: #3f3f46; }
  @container meeting-room (min-width: 30rem) {
    .meeting-join-form { grid-template-columns: minmax(0, 1fr) auto; }
  }
  @container meeting-room (min-width: 45rem) {
    .meeting-join-facts { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .meeting-join-fact {
      display: flex;
      align-items: flex-start;
      flex-direction: column;
      gap: 0.45rem;
      padding: 0.35rem 1rem;
      border-bottom: 0;
    }
    .meeting-join-fact dd { text-align: start; }
    .meeting-join-fact:first-child { padding-inline-start: 0; }
    .meeting-join-fact + .meeting-join-fact { border-inline-start: 1px solid #e4e4e7; }
    .dark .meeting-join-fact + .meeting-join-fact { border-color: #3f3f46; }
  }
  @container meeting-room (min-width: 65rem) {
    .meeting-join-controls {
      display: grid;
      grid-template-columns: minmax(0, 0.75fr) minmax(0, 1.25fr);
      align-items: center;
      gap: 1rem;
    }
  }
  @container meeting-room (max-width: 24rem) {
    .meeting-room-page .meeting-row-actions { grid-template-columns: minmax(0, 1fr); }
    .meeting-room-page .meeting-row-actions > * { grid-column: auto; }
  }
  .meeting-room-page :is(button, a) { -webkit-tap-highlight-color: transparent; }
  .meeting-room-page :is(button, a, input, select):focus:not(:focus-visible) { outline: none; box-shadow: none; }
  @media (max-width: 639px) {
    .meeting-room-page { padding-inline: 0.4rem; }
    .meeting-room-page #meeting-filter-grid { padding: 0.875rem; }
  }
  .meeting-room-page .meeting-search-input,
  .meeting-room-page .meeting-search-input:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }
  .meeting-room-page :is(a, button, input:not(.meeting-search-input):not(.meeting-toolbar-search), select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
  /* Projects-style meeting cards: one surface, aligned header/body/footer. */
  .meeting-invitation-grid { align-items: stretch; }
  .meeting-detail-card:not(.meeting-list-row) { padding: 0; border-radius: 30px; box-shadow: none; }
  .meeting-room-page .meeting-detail-card:not(.meeting-list-row) .meeting-row-heading { display:flex; flex-wrap:wrap; align-items:flex-start; gap:.65rem; padding:1.15rem; border-bottom:1px solid #f0f0f2; min-height:6rem; }
  .meeting-detail-card:not(.meeting-list-row) .meeting-row-details { margin:0; padding:1rem 1.15rem; gap:.8rem; }
  .meeting-detail-card:not(.meeting-list-row) .meeting-facts-grid { border:0; display:grid; grid-template-columns:1fr; gap:.55rem; }
  .meeting-detail-card:not(.meeting-list-row) .meeting-fact { border:0; padding:0; min-height:1.6rem; grid-template-columns:minmax(0, .85fr) minmax(0, 1.4fr); }
  .meeting-detail-card:not(.meeting-list-row) .meeting-fact dd { text-align:right; font-weight:500; }
  .meeting-detail-card:not(.meeting-list-row) .meeting-row-actions { padding:.85rem 1.15rem; border-top:1px solid #f0f0f2; }
  .dark .meeting-detail-card:not(.meeting-list-row) :is(.meeting-row-heading,.meeting-row-actions) { border-color:#27272a; }
  .meeting-detail-card .meeting-row-actions a { background:#eff8ff; color:#0369a1; border-color:transparent; }
  .dark .meeting-detail-card .meeting-row-actions a { background:rgba(14,165,233,.12); color:#7dd3fc; border-color:transparent; }
  .meeting-detail-card .meeting-row-actions button:not(:disabled) { border-color:transparent; }
  @container meeting-card (max-width: 18rem) { .meeting-detail-card:not(.meeting-list-row) .meeting-fact { grid-template-columns:1fr; gap:.2rem; } .meeting-detail-card:not(.meeting-list-row) .meeting-fact dd { text-align:left; padding-left:1.4rem; } }

  .meeting-room-page .rf-project-style-meeting { padding:0; border-radius:28px; box-shadow:none; border:0; }
  .meeting-room-page .rf-project-style-meeting:not(.meeting-list-row) .meeting-row-heading { min-height:0; display:flex; flex-wrap:nowrap; align-items:center; padding:.875rem 1rem; }
  .meeting-room-page .rf-project-style-meeting .meeting-row-heading h3 { font-size:1rem; font-weight:700; }
  .meeting-room-page .rf-project-style-meeting:not(.meeting-list-row) .meeting-row-details { padding:1rem; gap:.75rem; }
  .meeting-room-page .rf-project-style-meeting:not(.meeting-list-row) .meeting-facts-grid { border-top:1px solid #f0f0f2; padding-top:.875rem; }
  .dark .meeting-room-page .rf-project-style-meeting:not(.meeting-list-row) .meeting-facts-grid { border-color:#27272a; }
  .meeting-room-page .rf-project-style-meeting:not(.meeting-list-row) .meeting-row-actions { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; padding:.75rem 1rem; }
  .meeting-room-page .rf-project-style-meeting .meeting-row-actions > a, .meeting-room-page .rf-project-style-meeting .meeting-row-actions > button { width:auto; min-height:40px; flex:1 1 auto; font-size:13px; }
  .meeting-footer-code { display:flex; align-items:center; margin-right:auto; }
  .meeting-footer-code > span { background:#f4f4f5; border-radius:999px; padding:0 .55rem; }
  .dark .meeting-footer-code > span { background:#27272a; }
  .meeting-room-page .rf-project-style-meeting.meeting-list-row { display:flex; flex-direction:column; gap:.75rem; padding:1rem; height:auto; }
  .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-heading { width:100%; display:flex; flex-wrap:nowrap; align-items:center; }
  .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-details { margin:0; width:100%; }
  .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-actions { display:flex; flex-wrap:wrap; width:100%; min-width:0; padding-top:.75rem; border-top:1px solid #f0f0f2; }
  .dark .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-actions { border-color:#27272a; }
  @media(min-width:640px) { .meeting-room-page .rf-project-style-meeting { border-radius:34px; } }
  @media(min-width:1024px) { .meeting-room-page .rf-project-style-meeting.meeting-list-row { flex-direction:row; align-items:center; } .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-heading { flex:1 1 15rem; width:auto; } .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-details { flex:2 1 24rem; width:auto; } .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-actions { flex:0 1 12rem; width:auto; border:0; padding:0; } .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-facts-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  /* Compact Projects-style list; cards remain unchanged. */
  .meeting-room-page .rf-project-style-meeting.meeting-list-row { height:auto; padding:.75rem 1rem; gap:.6rem; }
  .meeting-room-page .meeting-list-row .meeting-row-heading { flex-direction:row; align-items:center; }
  .meeting-room-page .meeting-list-row .meeting-row-heading > div:first-child { width:auto; flex:1 1 auto; align-items:center; }
  .meeting-room-page .meeting-list-row .meeting-card-status { display:none; }
  .meeting-compact-meta { display:flex; flex-wrap:wrap; align-items:center; gap:.45rem .85rem; min-width:0; }
  .meeting-compact-meta > span { display:inline-flex; align-items:center; gap:.35rem; font-size:.75rem; }
  .meeting-room-page .meeting-list-row .meeting-row-actions { margin:0; padding:0; border:0; }
  .meeting-room-page .meeting-list-row .meeting-row-actions > * { min-height:2.5rem; width:auto; white-space:nowrap; }
  @container meeting-room (min-width: 58rem) {
    .meeting-room-page .rf-project-style-meeting.meeting-list-row { flex-direction:row; align-items:center; min-height:76px; gap:1rem; }
    .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-heading { flex:1 1 15rem; width:auto; }
    .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-details { flex:0 1 auto; width:auto; }
    .meeting-room-page .rf-project-style-meeting.meeting-list-row .meeting-row-actions { flex:0 0 auto; width:auto; flex-wrap:nowrap; }
  }
  @container meeting-room (max-width: 57.99rem) {
    .meeting-room-page .rf-project-style-meeting.meeting-list-row { flex-direction:column; align-items:stretch; }
    .meeting-room-page .rf-project-style-meeting.meeting-list-row :is(.meeting-row-heading,.meeting-row-details,.meeting-row-actions) { flex:0 0 auto; width:100%; }
  }
  .meeting-room-page .rf-project-style-meeting.meeting-featured { border-radius:0; }

  /* ResearchFlow's shared white, borderless card family. No extra gray tray. */
  .meeting-room-page {
    --rf-meeting-surface:#fff;
    --rf-meeting-child:#fff;
    --rf-meeting-elevation:0 2px 12px rgba(24,24,27,.065),0 1px 3px rgba(24,24,27,.035);
    --rf-meeting-divider:#f0f0f1;
  }
  .dark .meeting-room-page {
    --rf-meeting-surface:#18181b;
    --rf-meeting-child:#222225;
    --rf-meeting-elevation:none;
    --rf-meeting-divider:#303035;
  }
  .meeting-room-page .rf-meeting-surface {
    background:var(--rf-meeting-surface);
    border:0!important;
    box-shadow:none!important;
    border-radius:36px;
  }
  .meeting-room-page .rf-project-style-meeting:not(.meeting-featured) {
    background:var(--rf-meeting-child);
    border:0!important;
    box-shadow:var(--rf-meeting-elevation)!important;
    border-radius:36px;
    animation:rfMeetingReveal .26s ease-out both;
  }
  .meeting-room-page .rf-project-style-meeting.meeting-featured {
    background:var(--rf-meeting-surface);
    box-shadow:none!important;
    border-radius:0;
  }
  .meeting-room-page .rf-project-style-meeting:not(.meeting-list-row) :is(.meeting-row-heading,.meeting-row-actions,.meeting-facts-grid) {
    border-color:var(--rf-meeting-divider);
    background:transparent;
  }
  .meeting-room-page .rf-meeting-section-head {background:transparent;}
  .meeting-room-page .meeting-result-grid {gap:12px;align-items:stretch;}
  .meeting-room-page .meeting-result-grid.meeting-invitation-grid {gap:16px;}
  .meeting-room-page .meeting-card-more {padding:12px 5px 10px;margin-inline:-5px;}
  .meeting-room-page .meeting-list-row:not(.meeting-featured) {padding:14px 18px;}
  .meeting-room-page .meeting-list-row .meeting-row-actions > * {flex:0 1 auto;white-space:normal;overflow-wrap:anywhere;}
  .meeting-room-page .rf-meeting-control {
    border:0;
    box-shadow:none;
    min-height:40px;
    border-radius:9999px;
    font-weight:600;
    line-height:1.25;
  }
  .meeting-room-page .rf-meeting-control[aria-busy=true] {opacity:1;cursor:wait;}
  .meeting-room-page .rf-rabbit-mascot {color:#71717a!important;}
  .dark .meeting-room-page .rf-rabbit-mascot {color:#a1a1aa!important;}
  .meeting-room-page .meeting-pager {display:flex;justify-content:center;padding:4px 0 12px;}
  .meeting-room-page .meeting-pager button {min-width:134px;}
  .meeting-room-page .meeting-pager-icon {display:inline-flex;width:28px;height:20px;flex:none;align-items:center;justify-content:center;}
  .meeting-room-page .meeting-collapse {transition:grid-template-rows .32s cubic-bezier(.22,.61,.36,1),opacity .24s ease,visibility 0s linear .32s;}
  .meeting-room-page .meeting-collapse[data-open=true] {transition-delay:0s;}
  /* Match the My Groups view switch, including mobile. */
  .meeting-room-page .meeting-view-switch {
    display:inline-flex;align-items:center;gap:3px;padding:4px;
    border-radius:9999px;background:#f4f4f5;flex-shrink:0;
  }
  .dark .meeting-room-page .meeting-view-switch {background:#27272a;}
  .meeting-room-page .meeting-view-switch button {
    display:inline-flex;align-items:center;justify-content:center;gap:6px;
    min-height:33px;padding:7px 12px;border:0;border-radius:9999px;
    white-space:nowrap;color:#71717a;font-size:12px;font-weight:600;
    background:transparent;transition:background-color .18s ease,color .18s ease;
  }
  .dark .meeting-room-page .meeting-view-switch button {color:#a1a1aa;}
  .meeting-room-page .meeting-view-switch button[aria-pressed=true] {background:#fff;color:#18181b;}
  .dark .meeting-room-page .meeting-view-switch button[aria-pressed=true] {background:#18181b;color:#fafafa;}
  .meeting-room-page .rf-project-style-meeting.meeting-list-row:not(.meeting-featured) {animation-name:rfMeetingListReveal;}
  @keyframes rfMeetingReveal {from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
  @keyframes rfMeetingListReveal {from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
  @media(max-width:420px) {
    .meeting-room-page .meeting-view-switch button {padding:6px 9px;gap:4px;}
  }
  @media(max-width:767px) {
    .meeting-room-page .rf-meeting-surface,
    .meeting-room-page .rf-project-style-meeting:not(.meeting-featured) {border-radius:30px;}
    .meeting-room-page .meeting-list-row:not(.meeting-featured) {padding:12px;}
    .meeting-room-page .meeting-list-row .meeting-row-actions > * {flex:1 1 130px;}
    .meeting-room-page .meeting-result-grid.meeting-invitation-grid {gap:12px;}
  }
  @media(prefers-reduced-motion:reduce) {
    .meeting-room-page .rf-project-style-meeting:not(.meeting-featured) {animation:none!important;}
    .meeting-room-page .meeting-collapse {transition:none!important;}
  }

`;

const card =
  'rf-meeting-surface min-w-0 bg-white dark:bg-zinc-900';

const buttonBase =
  'rf-meeting-control inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full px-4 text-center text-sm font-semibold leading-snug touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150';

const primary = cn(
  buttonBase,
  'bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/20',
);

const secondary = cn(
  buttonBase,
  'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);

const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700/80 dark:text-zinc-300';

const selectedSurface =
  'bg-zinc-100 text-zinc-900 dark:bg-zinc-700 dark:text-white';

const iconTone = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  violet: 'text-violet-600 dark:text-violet-400',
  red: 'text-rose-600 dark:text-rose-400',
  rose: 'text-rose-600 dark:text-rose-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
  neutral: 'text-zinc-600 dark:text-zinc-300',
};

/* ------------------------------------------------------------------ */
/* Shared Components                                                  */
/* ------------------------------------------------------------------ */

function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
  icon: IconComp,
  tone = 'violet',
  id,
  labelId,
  headerClassName = '',
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelId}
      className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}
    >
      <div
        className={cn(
          'rf-meeting-section-head flex flex-wrap items-start justify-between gap-2 border-b border-zinc-100 px-3.5 py-3.5 dark:border-zinc-800 sm:gap-3 sm:px-5 sm:py-4',
          headerClassName,
        )}
      >
        <div className="flex min-w-0 items-start gap-3">
          {IconComp && (
            <span
              className={cn(
                iconBox,
                'h-9 w-9 sm:h-10 sm:w-10',
                iconTone[tone],
              )}
            >
              <IconComp size={17} aria-hidden="true" />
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

const filters = [
  ['all', 'All meetings'],
  ['scheduled', 'Scheduled'],
  ['ongoing', 'Ongoing'],
  ['pending', 'Awaiting response'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
  ['expired', 'Expired'],
];

const defaultFilters = {
  search: '',
  status: 'all',
  mode: 'all',
  date: 'any',
  day: '',
  order: 'upcoming',
};

const filterOptions = {
  status: filters,
  mode: [
    ['all', 'All formats'],
    ['online', 'Online'],
    ['in_person', 'In person'],
  ],
  date: [
    ['any', 'Any date'],
    ['today', 'Today'],
    ['week', 'Next 7 days'],
    ['past', 'Past meetings'],
  ],
  order: [
    ['upcoming', 'Upcoming first'],
    ['newest', 'Latest meeting date'],
    ['oldest', 'Earliest meeting date'],
    ['title', 'Title A–Z'],
  ],
};

const summaryCards = [
  {
    status: 'all',
    label: 'All meetings',
    hint: 'Every invitation',
    icon: CalendarDays,
    tone: 'violet',
  },
  {
    status: 'scheduled',
    label: 'Scheduled',
    hint: 'Upcoming sessions',
    icon: Video,
    tone: 'sky',
  },
  {
    status: 'pending',
    label: 'Awaiting',
    hint: 'Needs your response',
    icon: PendingIcon,
    tone: 'amber',
  },
  {
    status: 'completed',
    label: 'Completed',
    hint: 'Finished meetings',
    icon: CheckCircle2,
    tone: 'emerald',
  },
  {
    status: 'cancelled',
    label: 'Cancelled',
    hint: 'Called off',
    icon: XCircle,
    tone: 'red',
  },
];

const BAR_BY_STATUS = {
  ongoing: 'bg-emerald-500',
  expired: 'bg-zinc-400',
  scheduled: 'bg-sky-500 dark:bg-sky-400',
  completed: 'bg-emerald-500 dark:bg-emerald-400',
  cancelled: 'bg-rose-500 dark:bg-rose-400',
};

/* ------------------------------------------------------------------ */
/* Date + filter helpers                                              */
/* ------------------------------------------------------------------ */

function effectiveMeeting(meeting, now = Date.now()) {
  if (!meeting || meeting.status !== 'scheduled' || !meeting.meeting_date || !meeting.end_time) return meeting;
  const end = Date.parse(`${meeting.meeting_date}T${meeting.end_time}+05:30`);
  const start = Date.parse(`${meeting.meeting_date}T${meeting.start_time}+05:30`);
  if (Number.isFinite(end) && Number(now) >= end) return { ...meeting, status: 'expired' };
  if (Number.isFinite(start) && Number(now) >= start) return { ...meeting, status: 'ongoing' };
  return meeting;
}
function useMeetingClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 1000);
    window.addEventListener('focus', tick);
    return () => { clearInterval(timer); window.removeEventListener('focus', tick); };
  }, []);
  return now;
}

function localDateString(date) {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return parts.map((part) => String(part).padStart(2, '0')).join('-');
}

function meetingDateTime(meeting) {
  return `${meeting.meeting_date || '9999-12-31'}T${meeting.start_time?.slice(0, 5) || '00:00'}`;
}

function meetingEndTime(meeting) {
  return `${meeting.meeting_date || ''}T${(meeting.end_time || meeting.start_time)?.slice(0, 5) || '00:00'}`;
}

function getMeetingCounts(meetings, studentId) {
  return meetings.reduce(
    (counts, meeting) => {
      counts.all += 1;
      if (Object.hasOwn(counts, meeting.status)) counts[meeting.status] += 1;
      if (
        ['scheduled', 'ongoing'].includes(meeting.status) &&
        getResponse(meeting, studentId) === 'pending'
      ) {
        counts.pending += 1;
      }
      const response = getResponse(meeting, studentId);
      if (response === 'accepted') counts.accepted += 1;
      if (response === 'declined') counts.declined += 1;
      if (meeting.mentor_name?.trim()) counts.assigned += 1;
      return counts;
    },
    {
      all: 0,
      scheduled: 0,
      ongoing: 0,
      completed: 0,
      cancelled: 0,
      expired: 0,
      pending: 0,
      accepted: 0,
      declined: 0,
      assigned: 0,
    },
  );
}

function filterMeetings(
  meetings,
  { search, status, mode, date, day: selectedDay, order },
  studentId,
  now,
) {
  const today = localDateString(now);
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const endOfWeek = localDateString(weekEnd);
  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);

  const inRange = (meeting) => {
    const day = meeting.meeting_date;
    if (selectedDay) return day === selectedDay;
    if (date === 'any') return true;
    if (!day) return false;
    if (date === 'today') return day === today;
    if (date === 'week') return day >= today && day <= endOfWeek;
    return day < today;
  };

  const matchesStatus = (meeting) => {
    if (status === 'all') return true;
    if (status === 'pending')
      return (
        ['scheduled', 'ongoing'].includes(meeting.status) &&
        getResponse(meeting, studentId) === 'pending'
      );
    return meeting.status === status;
  };

  const upcoming = (meeting) =>
    Boolean(meeting.meeting_date) &&
    ['scheduled', 'ongoing'].includes(meeting.status) &&
    meetingEndTime(meeting) >=
      `${today}T${now.toTimeString().slice(0, 5)}`;

  return meetings
    .filter((meeting) => {
      const text = [
        meeting.title,
        ...(getResponse(meeting, studentId) === 'accepted'
          ? [meeting.agenda, meeting.location]
          : []),
        meeting.meeting_code,
        meeting.meeting_date,
        meeting.mentor_name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return (
        matchesStatus(meeting) &&
        (mode === 'all' || meeting.meeting_mode === mode) &&
        inRange(meeting) &&
        terms.every((word) => text.includes(word))
      );
    })
    .sort((a, b) => {
      const time = meetingDateTime(a).localeCompare(meetingDateTime(b));
      if (order === 'title')
        return (a.title || '').localeCompare(b.title || '') || time;
      if (order === 'oldest') return time;
      if (order === 'newest') return -time;
      const aUpcoming = upcoming(a);
      const bUpcoming = upcoming(b);
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      return aUpcoming ? time : -time;
    });
}

/* ------------------------------------------------------------------ */
/* Small visuals                                                      */
/* ------------------------------------------------------------------ */

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.min(100, Math.max(0, percent));
  const offset = circumference - (safe / 100) * circumference;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Accepted invitations"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-emerald-100 dark:stroke-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-emerald-400"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">
        {safe}%
      </span>
    </div>
  );
}

function SegmentedBar({ segments, total }) {
  const visible = segments.filter((item) => item.count > 0);
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
      <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
        {segments.map((item) => (
          <li
            key={item.key}
            className="flex min-w-0 items-center justify-between gap-2"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span
                className={cn('h-2 w-2 shrink-0 rounded-full', item.bar)}
              />
              <span className={cn('break-words', muted)}>{item.label}</span>
            </span>
            <span className="font-semibold tabular-nums text-zinc-900 dark:text-white">
              {item.count}
            </span>
          </li>
        ))}
      </ul>
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-zinc-200/90 dark:bg-white/10"
        role="img"
        aria-label={segments
          .map((item) => `${item.label}: ${item.count}`)
          .join(', ')}
      >
        {total > 0 &&
          visible.map((item) => (
            <div
              key={item.key}
              title={`${item.label}: ${item.count} (${Math.round((item.count / total) * 100)}%)`}
              className={cn(
                'h-full transition-[width] duration-500 motion-reduce:transition-none',
                item.bar,
              )}
              style={{ width: `${(item.count / total) * 100}%` }}
            />
          ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero + alert + counts                                              */
/* ------------------------------------------------------------------ */

function MeetingHero({ counts, ready, fetching, onRefresh, onJoin, joinOpen }) {
  const subtitle = !ready
    ? 'Loading your meetings…'
    : counts.pending > 0
      ? `${counts.pending} invitation${counts.pending === 1 ? '' : 's'} waiting for your response.`
      : counts.scheduled > 0
        ? `${counts.scheduled} scheduled meeting${counts.scheduled === 1 ? '' : 's'} ahead.`
        : 'No upcoming meetings right now.';

  return (
    <section className={cn(card, 'meeting-hero min-h-[80px] px-4 py-3.5 sm:px-5')}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className={cn(
              iconBox,
              'h-11 w-11',
              iconTone.sky,
            )}
          >
            <Video size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
              Meeting Room
            </h1>
            <p
              className={cn(
                'mt-0.5 text-xs leading-5 sm:mt-1 sm:text-sm',
                muted,
              )}
            >
              {subtitle}
            </p>
          </div>
        </div>
        <div className="meeting-hero-actions grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2 sm:ml-auto sm:w-auto">
          <button
            type="button"
            onClick={onJoin}
            aria-expanded={joinOpen}
            aria-controls="join-meeting-panel"
            className={cn(
              primary,
              'w-full gap-1.5 px-2 text-xs leading-tight sm:px-4 sm:text-sm',
            )}
          >
            <MeetingCodeIcon size={16} />
            <span className="min-w-0 text-center">Join by Meeting ID</span>
          </button>
          <RabbitRefreshButton
            onClick={onRefresh}
            refreshing={fetching}
            size={28}
            aria-label="Refresh meetings"
            className={cn(secondary, 'w-full min-h-[46px] gap-1.5 px-2 text-xs sm:px-4 sm:text-sm')}
          />
        </div>
      </div>
    </section>
  );
}

function PendingBanner({ count, onReview }) {
  if (!count) return null;
  return (
    <div
      className={cn(
        card,
        'flex flex-wrap items-center justify-between gap-2.5 border-amber-200/60 bg-amber-50/80 px-3.5 py-3 dark:border-amber-500/25 dark:bg-amber-500/10 sm:flex-nowrap sm:px-5 sm:py-3.5',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className={cn(iconBox, 'h-10 w-10', iconTone.amber)}
        >
          <InvitationIcon size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">
            {count} invitation{count === 1 ? ' needs' : 's need'} your response
          </p>
          <p
            className={cn(
              'mt-0.5 hidden text-xs leading-5 sm:block',
              muted,
            )}
          >
            Accept to unlock the agenda, meeting link and participant list.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onReview}
        className={cn(
          secondary,
          'ml-auto min-h-9 shrink-0 border-amber-300/70 px-3.5 text-xs sm:text-sm dark:border-amber-500/30',
        )}
      >
        Review now
        <ArrowRight size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

function DashboardCounts({ counts, status, onChange, ready }) {
  return (
    <section className="meeting-metrics min-w-0" aria-label="Meeting summary">
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200/90 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div
          className="meeting-metric-scroll rounded-[inherit]"
          role="region"
          aria-label="Meeting status filters"
          tabIndex={0}
        >
          <div role="group" className="meeting-metric-track">
            {summaryCards.map(
              ({ status: id, label, hint, tone, icon: MetricIcon }) => {
                const selected = status === id;
                const value = ready ? counts[id] : '—';
                const filled = ready && counts[id] > 0;
                return (
                  <div key={id} className="meeting-metric-cell px-1.5">
                    <button
                      type="button"
                      aria-pressed={selected}
                      aria-controls="student-meeting-list"
                      onClick={() => onChange(id)}
                      title={hint}
                      className="flex min-h-11 w-full items-center gap-3 whitespace-nowrap rounded-full bg-transparent px-3 py-2.5 text-left hover:bg-transparent active:bg-transparent xl:px-4"
                    >
                      <MetricIcon
                        size={18}
                        className={
                          filled
                            ? iconTone[tone]
                            : 'text-zinc-400 dark:text-zinc-500'
                        }
                      />
                      <span
                        className={cn(
                          'text-sm font-medium',
                          filled
                            ? 'text-zinc-900 dark:text-zinc-100'
                            : muted,
                        )}
                      >
                        {label}
                      </span>
                      <span
                        className={cn(
                          'ml-auto text-right text-sm font-semibold tabular-nums xl:text-base',
                          filled
                            ? 'text-zinc-950 dark:text-white'
                            : muted,
                        )}
                      >
                        {value}
                      </span>
                    </button>
                  </div>
                );
              },
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MeetingOverview({ counts, ready, mentorNames }) {
  const total = counts.all;
  if (!ready || !total) return null;

  const acceptedRate = Math.round((counts.accepted / total) * 100);
  const schedule = [
    {
      key: 'scheduled',
      label: 'Scheduled',
      count: counts.scheduled,
      bar: BAR_BY_STATUS.scheduled,
    },
    {
      key: 'completed',
      label: 'Completed',
      count: counts.completed,
      bar: BAR_BY_STATUS.completed,
    },
    {
      key: 'cancelled',
      label: 'Cancelled',
      count: counts.cancelled,
      bar: BAR_BY_STATUS.cancelled,
    },
  ];
  schedule.push({ key: 'ongoing', label: 'Ongoing', count: counts.ongoing, bar: BAR_BY_STATUS.ongoing }, { key: 'expired', label: 'Expired', count: counts.expired, bar: BAR_BY_STATUS.expired });
  const other = total - counts.scheduled - counts.completed - counts.cancelled - counts.ongoing - counts.expired;
  if (other > 0)
    schedule.push({
      key: 'other',
      label: 'Other',
      count: other,
      bar: 'bg-zinc-400',
    });
  const responses = [
    {
      key: 'accepted',
      label: 'Accepted',
      count: counts.accepted,
      bar: 'bg-emerald-600 dark:bg-emerald-400',
    },
    {
      key: 'declined',
      label: 'Declined',
      count: counts.declined,
      bar: 'bg-red-600 dark:bg-red-400',
    },
    {
      key: 'pending',
      label: 'Awaiting response',
      count: counts.pending,
      bar: 'bg-yellow-400 dark:bg-yellow-300',
    },
  ];
  const unanswered =
    total - counts.accepted - counts.declined - counts.pending;
  if (unanswered > 0)
    responses.push({
      key: 'unanswered',
      label: 'Closed without response',
      count: unanswered,
      bar: 'bg-zinc-400',
    });

  return (
    <SectionCard title="Meeting overview" icon={PieChart} tone="emerald">
      <div className="meeting-overview-grid min-w-0 gap-5">
        <div className="flex min-w-0 flex-col gap-3 px-1 py-1">
          <div className="flex min-h-[52px] items-center gap-3">
            <ProgressRing percent={acceptedRate} size={52} stroke={5} />
            <div>
              <h3 className={cn('text-sm', heading)}>Invitation responses</h3>
              <p className={cn('mt-0.5 text-xs tabular-nums', muted)}>
                {counts.accepted} of {total} accepted
              </p>
            </div>
          </div>
          <SegmentedBar segments={responses} total={total} />
        </div>
        <div className="flex min-w-0 flex-col gap-3 px-1 py-1">
          <div className="flex min-h-[52px] items-center gap-3">
            <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CalendarClock size={21} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className={cn('text-sm', heading)}>Meeting status</h3>
              <p className={cn('mt-0.5 text-xs tabular-nums', muted)}>
                {total} {total === 1 ? 'meeting' : 'meetings'} in total
              </p>
            </div>
          </div>
          <SegmentedBar segments={schedule} total={total} />
        </div>
        <div className="col-span-full min-w-0 space-y-2 border-t border-zinc-100 px-1 pt-3 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm', heading)}>
              <UserRound
                size={17}
                aria-hidden="true"
                className="text-indigo-600 dark:text-indigo-300"
              />
              Assigned meeting mentors
            </h3>
            <p className={cn('text-xs tabular-nums', muted)}>
              {counts.assigned
                ? `${counts.assigned} of ${total} meetings with a named mentor`
                : 'Name unavailable'}
            </p>
          </div>
          {mentorNames.length > 0 ? (
            <ul
              className="flex flex-wrap gap-2"
              aria-label="Meeting mentor names"
            >
              {mentorNames.map((name) => (
                <li
                  key={name}
                  className={cn(
                    iconTone.indigo,
                    'flex min-w-0 items-center gap-1.5 break-words rounded-full border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700',
                  )}
                >
                  <UserRound size={13} aria-hidden="true" className="shrink-0" />
                  <span className="min-w-0">{name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p
              className={cn(
                'rounded-xl bg-zinc-50 p-3 text-sm dark:bg-white/[0.04]',
                muted,
              )}
            >
              Mentor names are currently unavailable for these meetings.
            </p>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Week schedule                                                      */
/* ------------------------------------------------------------------ */

const weekdayFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
});

const monthFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
});

const fullDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function datePlusDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function WeekSchedule({ meetings, today, selectedDay, onSelect }) {
  const [offset, setOffset] = useState(0);
  const start = datePlusDays(
    today,
    offset * 7 - ((today.getDay() + 6) % 7),
  );
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = datePlusDays(start, index);
    const key = localDateString(date);
    const count = meetings.filter(
      (meeting) => meeting.meeting_date === key,
    ).length;
    return { key, date, count };
  });
  const dateRange = `${monthFormatter.format(days[0].date)} – ${monthFormatter.format(days[6].date)}`;
  const weekMeetings = meetings
    .filter((meeting) =>
      days.some((day) => day.key === meeting.meeting_date),
    )
    .sort((a, b) =>
      meetingDateTime(a).localeCompare(meetingDateTime(b)),
    );
  const navButton = cn(secondary, 'min-h-9 px-2.5');

  return (
    <SectionCard
      title="Weekly schedule"
      description={dateRange}
      icon={CalendarDays}
      tone="sky"
      labelId="meeting-week-heading"
      headerClassName="meeting-schedule-header"
      action={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={navButton}
            aria-label="Previous seven days"
            onClick={() => {
              setOffset((week) => week - 1);
              onSelect('', false);
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={navButton}
            onClick={() => {
              setOffset(0);
              onSelect('', false);
            }}
          >
            Today
          </button>
          <button
            type="button"
            className={navButton}
            aria-label="Next seven days"
            onClick={() => {
              setOffset((week) => week + 1);
              onSelect('', false);
            }}
          >
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      }
    >
      <div className="meeting-calendar-days grid gap-1.5 sm:gap-2">
        {days.map(({ key, date, count }) => {
          const selected = selectedDay === key;
          const isToday = key === localDateString(today);

          return (
            <button
              key={key}
              type="button"
              aria-controls="student-meeting-list"
              aria-pressed={selected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${fullDateFormatter.format(date)}, ${count} ${count === 1 ? 'meeting' : 'meetings'}`}
              onClick={() => onSelect(selected ? '' : key)}
              className={cn(
                'flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[24px] border px-0.5 py-2 text-center transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 sm:min-h-[68px] sm:gap-1 sm:rounded-[20px]',
                selected
                  ? 'border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-500/15 dark:text-sky-200'
                  : isToday
                    ? 'border-zinc-400 bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800'
                    : 'border-zinc-100 bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04]',
              )}
            >
              <span
                className={cn(
                  'text-[10px] font-medium uppercase sm:text-xs',
                  muted,
                )}
              >
                {weekdayFormatter.format(date)}
              </span>
              <span className="text-sm font-semibold tabular-nums sm:text-base">
                {date.getDate()}
              </span>
              <span
                className={cn(
                  'rounded-full px-1.5 text-[10px] font-semibold tabular-nums',
                  count > 0
                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                    : 'invisible',
                )}
              >
                {count || 0}
              </span>
            </button>
          );
        })}
      </div>
      <p className={cn('mt-2.5 text-xs', muted)}>
        {weekMeetings.length}{' '}
        {weekMeetings.length === 1 ? 'meeting' : 'meetings'} this week · Select
        a date to filter your meetings.
      </p>
      <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <h3 className={cn('mb-2 text-xs sm:text-sm', heading)}>
          This week&apos;s meetings
        </h3>
        {weekMeetings.length ? (
          <div className="max-h-44 space-y-1.5 overflow-y-auto">
            {weekMeetings.map((meeting) => (
              <Link
                key={meeting.id}
                to={meeting.status === 'expired' ? '#' : `${root}/${encodeURIComponent(meeting.id)}`}
                aria-disabled={meeting.status === 'expired'}
                onClick={(event) => { if (meeting.status === 'expired') event.preventDefault(); }}
                className="flex min-w-0 items-center gap-2.5 rounded-[24px] border border-zinc-100 px-3 py-2.5 dark:border-zinc-800"
              >
                <span className={cn(iconBox, 'h-8 w-8', iconTone.sky)}>
                  <CalendarDays size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate text-sm', heading)}>
                    {meeting.title || 'Untitled meeting'}
                  </p>
                  <p className={cn('text-xs', muted)}>
                    {monthFormatter.format(
                      new Date(`${meeting.meeting_date}T00:00:00`),
                    )}
                    {meeting.start_time
                      ? ` · ${formatJoinMeetingTime(meeting.start_time)}`
                      : ''}
                  </p>
                </div>
                <MeetingStatusBadge value={meeting.status} />
                <ArrowRight size={14} className={muted} />
              </Link>
            ))}
          </div>
        ) : (
          <p className={cn('px-1 py-2 text-xs', muted)}>
            No meetings this week.
          </p>
        )}
      </div>
      {selectedDay && (
        <button
          type="button"
          className={cn(secondary, 'mt-2.5 min-h-9')}
          onClick={() => onSelect('')}
        >
          <CloseIcon size={15} aria-hidden="true" />
          Clear selected date
        </button>
      )}
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                              */
/* ------------------------------------------------------------------ */

const compactMeetingStatuses = {
  ongoing: { label: 'Ongoing', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
  accepted: { label: 'Accepted', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
  completed: { label: 'Completed', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
  scheduled: { label: 'Scheduled', tone: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' },
  pending: { label: 'Awaiting response', tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' },
  expired: { label: 'Expired', tone: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' },
  cancelled: { label: 'Cancelled', tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400' },
  declined: { label: 'Declined', tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400' },
};

function MeetingStatusBadge({ value }) {
  const key = String(value || '').trim().toLowerCase();
  const item = Object.hasOwn(compactMeetingStatuses, key) ? compactMeetingStatuses[key] : { label: key.replaceAll('_', ' ') || 'Not specified', tone: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' };
  return <span className={cn('inline-flex w-fit max-w-full items-center justify-center rounded-full px-3 py-1 text-xs font-semibold leading-4 text-center', item.tone)}>{item.label}</span>;
}

function formatJoinMeetingDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : fullDateFormatter.format(date);
}

function formatJoinMeetingTime(value) {
  const match = /^(\d{2}):(\d{2})/.exec(String(value || ''));
  if (!match) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return '';
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? 'PM' : 'AM'}`;
}

function JoinMeetingResult({ meeting, studentId, code, onOpen }) {
  const response = getResponse(meeting, studentId);
  const isAccepted = response === 'accepted';
  const meetingCode = meeting.meeting_code || code;
  const time = [meeting.start_time, meeting.end_time]
    .map(formatJoinMeetingTime)
    .filter(Boolean)
    .join(' – ');
  const mode =
    meeting.meeting_mode === 'online'
      ? 'Online'
      : meeting.meeting_mode === 'in_person'
        ? 'In person'
        : '';
  const facts = [
    {
      label: 'Mentor',
      value: meeting.mentor_name,
      icon: UserRound,
      tone: 'indigo',
    },
    {
      label: 'Date',
      value: formatJoinMeetingDate(meeting.meeting_date),
      icon: CalendarDays,
      tone: 'sky',
    },
    { label: 'Time', value: time, icon: Clock3, tone: 'amber' },
    {
      label: 'Format',
      value: mode,
      icon: mode === 'In person' ? LocationIcon : Video,
      tone: 'violet',
    },
  ];
  const closed = ['expired', 'cancelled'].includes(meeting.status);
  const blocked = closed || response === 'declined' || (meeting.status === 'completed' && !isAccepted);
  const count = meeting.participant_count;
  facts.push({ label: 'Participants', value: count != null && Number.isFinite(Number(count)) ? String(count) : '', icon: UserRound, tone: 'emerald' });
  const responseHelp = closed ? (meeting.status === 'expired' ? 'This meeting has ended.' : 'This meeting was cancelled.') : isAccepted
    ? 'You have accepted this invitation.'
    : response === 'declined'
      ? 'You have declined this invitation.'
      : meeting.is_participant === false ? 'Join to review and respond to this invitation.' : 'Open the invitation to review and respond.';


  return (
    <article
      className="min-w-0 overflow-hidden rounded-[30px] sm:rounded-[36px] border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
      aria-label="Meeting found"
    >
      <div className="flex min-w-0 items-start justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-1 min-w-0 items-start gap-2.5">
          <span className={cn(iconBox, 'h-11 w-11', meeting.status === 'expired' ? iconTone.slate : iconTone.violet)}>
            <Video size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-base font-bold leading-tight text-zinc-950 dark:text-white sm:text-lg">
              {meeting.title || 'Untitled meeting'}
            </h3>
            {meetingCode && <MeetingCodeCopy code={meetingCode} />}

          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <MeetingStatusBadge value={meeting.status} />
          {response && <MeetingStatusBadge value={response} />}
        </div>
      </div>

      <dl className="min-w-0 divide-y divide-zinc-200/70 rounded-[24px] bg-zinc-50/80 mx-3 px-4 py-1 dark:divide-zinc-700/60 dark:bg-zinc-800/50 sm:mx-5 sm:px-5">
        {facts.map(({ label, value, icon: FactIcon, tone }) => (
          <div key={label} className="flex min-w-0 items-center justify-between gap-3 py-2.5">
            <dt
              className={cn(
                'flex min-w-0 items-center gap-2 text-xs font-medium sm:text-sm',
                muted,
              )}
            >
              <FactIcon
                size={16}
                className={
                  value ? iconTone[tone] : 'text-zinc-400 dark:text-zinc-500'
                }
              />
              {label}
            </dt>
            <dd
              className={cn(
                'min-w-0 break-words text-right text-xs font-semibold sm:text-sm',
                value ? heading : muted,
              )}
            >
              {value || 'Not available'}
            </dd>
          </div>
        ))}
      </dl>
      {isAccepted && !closed && <div className="px-4 pt-3"><CardParticipants meeting={meeting} /></div>}
      <div className="flex min-w-0 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className={cn('flex min-w-0 items-center gap-2 text-xs sm:text-sm', muted)}>
          {isAccepted ? (
            <CheckCircle2 size={16} className={iconTone.emerald} />
          ) : (
            <InvitationIcon
              size={16}
              className={
                iconTone[response === 'declined' ? 'red' : 'amber']
              }
            />
          )}
          <span>{responseHelp}</span>
        </p>
        <button
          type="button"
          onClick={onOpen}
          disabled={!meeting.id || blocked}
          className={cn(primary, 'w-full shrink-0 sm:w-auto', blocked && (meeting.status === 'expired' ? '!border-zinc-200 !bg-zinc-100 !text-zinc-500 dark:!border-zinc-700 dark:!bg-zinc-800 dark:!text-zinc-400' : '!border-rose-100 !bg-rose-50 !text-rose-700 dark:!border-rose-500/20 dark:!bg-rose-500/10 dark:!text-rose-400'), blocked && 'disabled:!opacity-100')}
        >
          {meeting.status === 'expired' ? <><Clock3 size={17} /> Meeting expired</> : meeting.status === 'cancelled' ? <><XCircle size={17} /> Meeting cancelled</> : response === 'declined' ? <><XCircle size={17} /> Declined</> : blocked ? <><CheckCircle2 size={17} /> Meeting completed</> : <>{isAccepted ? 'View details' : meeting.is_participant === false ? 'Join meeting' : 'View invitation'}<ArrowRight size={15} /></>}
        </button>
      </div>
    </article>
  );
}

function JoinMeetingPanel({
  studentId,
  code,
  onCodeChange,
  result,
  error,
  searching,
  onSubmit,
  onClose,
  onOpenMeeting,
}) {
  return (
    <section
      id="join-meeting-panel"
      aria-labelledby="join-meeting-title"
      className={cn(card, 'overflow-hidden !rounded-[32px] sm:!rounded-[40px]')}
    >
      <div className="flex min-w-0 items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn(iconBox, 'h-10 w-10', iconTone.violet)}>
            <MeetingCodeIcon size={20} />
          </span>
          <h2
            id="join-meeting-title"
            className={cn('text-base sm:text-lg', heading)}
          >
            Join by Meeting ID
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={cn(
            secondary,
            'min-h-10 shrink-0 px-3 text-xs sm:px-4 sm:text-sm',
          )}
        >
          <CloseIcon size={15} /> Close
        </button>
      </div>
      <div className="space-y-3 px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
        <div className="meeting-join-controls grid min-w-0 gap-2.5 rounded-[24px] px-1 py-1 sm:px-2">
          <p className={cn('text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
            Enter the meeting ID shared by your faculty to add the meeting to
            your invitations.
          </p>
          <form className="meeting-join-form min-w-0 gap-2" onSubmit={onSubmit}>
            <label className="block min-w-0">
              <span className={cn('mb-1.5 block text-xs font-semibold', muted)}>
                Meeting ID
              </span>
              <span className="flex min-h-[52px] w-full min-w-0 items-center gap-3 rounded-full border border-zinc-200 bg-zinc-50 px-4 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800">
                <MeetingCodeIcon
                  size={17}
                  className={
                    code.trim()
                      ? iconTone.violet
                      : 'text-zinc-400 dark:text-zinc-500'
                  }
                />
                <input
                  autoFocus
                  required
                  disabled={searching}
                  value={code}
                  onChange={(event) => onCodeChange(event.target.value)}
                  placeholder="RF-2026-XXXX"
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Meeting ID"
                  aria-invalid={Boolean(error)}
                  className="meeting-search-input min-h-10 min-w-0 w-full bg-transparent p-0 font-mono text-base font-medium text-zinc-950 placeholder:font-sans placeholder:font-normal placeholder:text-zinc-400 dark:text-white sm:text-sm"
                />
                {code && !searching && (
                  <button
                    type="button"
                    aria-label="Clear meeting ID"
                    onClick={() => onCodeChange('')}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500"
                  >
                    <CloseIcon size={15} />
                  </button>
                )}
              </span>
            </label>
            <button
              type="submit"
              disabled={searching || !code.trim()}
              aria-busy={searching}
              className={cn(primary, 'min-h-[52px] w-full whitespace-nowrap px-5 sm:px-6')}
            >
              {searching ? <RunningRabbit size={24} running /> : <Search size={15} />}
              {searching ? 'Searching…' : 'Find meeting'}
            </button>
          </form>
        </div>
        {searching && (
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-[24px] bg-zinc-50 px-4 py-4 text-center dark:bg-zinc-800/40"
          >
            <span className="flex h-14 w-20 items-center justify-center text-zinc-600 dark:text-zinc-200">
              <RunningRabbit size={56} running />
            </span>
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Finding your meeting…
            </span>
          </div>
        )}
        {error && !searching && <p role="alert" className="rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/35 dark:text-rose-300">{error}</p>}
        <MeetingCollapse open={Boolean(result && !searching)}>
        {result && !searching && (
          <JoinMeetingResult
            key={result.id || code}
            meeting={result}
            studentId={studentId}
            code={code.trim().toUpperCase()}
            onOpen={() => onOpenMeeting(result.id)}
          />
        )}
        </MeetingCollapse>
      </div>
    </section>
  );
}

function MeetingDetailRows({ meeting, response, accepted }) {
  const date = meeting.meeting_date
    ? new Date(`${meeting.meeting_date}T00:00:00`)
    : null;
  const time = [meeting.start_time, meeting.end_time]
    .filter(Boolean)
    .map(formatJoinMeetingTime)
    .filter(Boolean)
    .join(' – ');
  const mode =
    meeting.meeting_mode === 'online'
      ? 'Online'
      : meeting.meeting_mode === 'in_person'
        ? 'In person'
        : '';
  const details = [
    {
      label: 'Mentor',
      value: meeting.mentor_name?.trim(),
      fallback: 'Unassigned',
      icon: UserRound,
      tone: 'indigo',
    },
    {
      label: 'Date',
      value:
        date && !Number.isNaN(date.getTime())
          ? monthFormatter.format(date) + ` ${date.getFullYear()}`
          : '',
      icon: CalendarDays,
      tone: 'sky',
    },
    { label: 'Time', value: time, icon: Clock3, tone: 'amber' },
    { label: 'Format', value: mode, icon: mode === 'In person' ? LocationIcon : Video, tone: 'violet' },
    {
      label: 'Your response',
      value: <MeetingStatusBadge value={response} />,
      icon: InvitationIcon,
      tone:
        response === 'accepted'
          ? 'emerald'
          : response === 'declined'
            ? 'red'
            : 'amber',
    },
  ];
  if (accepted && meeting.meeting_mode === 'in_person')
    details.push({
      label: 'Location',
      value: meeting.location,
      icon: LocationIcon,
      tone: 'emerald',
    });

  return (
    <div className="min-w-0 space-y-2.5">
      <dl className="meeting-facts-grid min-w-0 border-t border-zinc-100 dark:border-zinc-700/60">
        {details.map(
          ({ label, value, fallback, icon: DetailIcon, tone }) => (
            <div
              key={label}
              className={cn("meeting-fact", (label === "Your response" || label === "Location") && "meeting-fact-wide")}
            >
              <dt
                className={cn(
                  'flex min-w-0 items-center gap-1.5 text-xs font-medium',
                  muted,
                )}
              >
                <DetailIcon
                  size={16}
                  className={cn(
                    'shrink-0',
                    value
                      ? iconTone[tone]
                      : 'text-zinc-400 dark:text-zinc-500',
                  )}
                />
                <span>{label}</span>
              </dt>
              <dd
                className={cn(
                  'min-w-0 break-words text-xs font-semibold sm:text-sm',
                  value ? heading : muted,
                )}
              >
                {value || fallback || 'Not specified'}
              </dd>
            </div>
          ),
        )}
      </dl>
      {accepted && meeting.agenda && (
        <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <span className={cn(iconBox, 'h-6 w-6', iconTone.sky)}>
              <AgendaIcon size={15} />
            </span>
            <h4 className={cn('text-sm', heading)}>Meeting agenda</h4>
          </div>
          <p
            className={cn(
              'mt-1 line-clamp-2 whitespace-pre-wrap break-words text-xs leading-5 sm:text-sm',
              muted,
            )}
          >
            {meeting.agenda}
          </p>
        </div>
      )}
      {!accepted && ['scheduled', 'ongoing'].includes(meeting.status) && response !== 'declined' && (
        <p
          className={cn(
            'flex items-center gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800',
            muted,
          )}
        >
          <LockKeyhole size={15} className="shrink-0" />
          Meeting details are available after accepting the invitation.
        </p>
      )}
    </div>
  );
}

function MeetingCollapse({ open, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => { if (ref.current) ref.current.inert = !open; }, [open]);
  return <div ref={ref} className="meeting-collapse" data-open={open} aria-hidden={!open}><div>{children}</div></div>;
}

function CardAvatar({ person }) {
  const [failed, setFailed] = useState(false);
  const name = person.full_name || '';
  const url = typeof person.avatar_url === 'string' ? person.avatar_url.trim() : '';
  return <span title={name || 'Participant'} className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-zinc-200 text-[10px] font-semibold text-zinc-700 dark:border-zinc-900 dark:bg-zinc-700 dark:text-zinc-100">
    {url && !failed ? <img src={url} alt={name || 'Participant'} loading="lazy" decoding="async" width={36} height={36} className="h-full w-full object-cover" onError={() => setFailed(true)} /> : (name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(n => n[0].toUpperCase()).join('') || <UserRound size={15}/>)}
  </span>;
}

function CardParticipants({ meeting }) {
  const people = Array.isArray(meeting.participant_preview) ? meeting.participant_preview : [];
  if (!people.length) return null;
  const count = Math.max(people.length, Number(meeting.participant_count) || 0);
  return <div className="flex min-w-0 items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
    <div className="min-w-0"><p className="text-xs font-semibold text-zinc-900 dark:text-white">Participants</p><p className={cn('text-[11px]', muted)}>{count} {count === 1 ? 'participant' : 'participants'}</p></div>
    <div className="flex shrink-0 items-center -space-x-2">{people.slice(0,4).map((person,i) => <CardAvatar key={`${person.id || i}:${person.avatar_url || ''}`} person={person}/>)}{count > 4 && <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-zinc-100 text-[10px] font-semibold dark:border-zinc-900 dark:bg-zinc-700">+{count-4}</span>}</div>
  </div>;
}

function MeetingCodeCopy({ code }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => {
    setCopied(false);
    return () => clearTimeout(timer.current);
  }, [code]);

  async function copy(event) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(String(code));
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
      toast.success('Copied', {
        id: 'meeting-code-copy', duration: 2000,
        icon: <span className="inline-flex text-emerald-600 dark:text-emerald-400"><CheckCircle2 size={18} /></span>,
      });
    } catch {
      toast.error('Could not copy meeting ID.', { id: 'meeting-code-copy' });
    }
  }
  return (
    <span className="mt-0.5 inline-flex max-w-full items-center gap-1 text-zinc-500 dark:text-zinc-400">
      <span className="min-w-0 break-all font-mono text-xs leading-tight">{code}</span>
      <button type="button" onClick={copy} aria-label={copied ? 'Meeting ID copied' : `Copy meeting ID ${code}`} title={copied ? 'Copied' : 'Copy meeting ID'}
        className={cn('inline-flex h-6 w-6 shrink-0 items-center justify-center border-0 bg-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1', copied ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white')}>
        {copied ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg> : <CopyMeetingIcon size={12} />}
      </button>
    </span>
  );
}

function MeetingCard({
  meeting,
  studentId,
  featured,
  listView = false,
  invitation,
}) {
  const response = getResponse(meeting, studentId);
  const accepted = response === 'accepted';
  const canRespond =
    ['scheduled', 'ongoing'].includes(meeting.status) &&
    !accepted &&
    response !== 'declined';
  const isUpdating =
    invitation.isPending && invitation.variables === meeting.id;
  const error =
    invitation.isError && invitation.variables === meeting.id
      ? invitation.error?.message || 'Could not accept the invitation.'
      : null;
  const statusTone =
    meeting.status === 'completed'
      ? 'emerald'
      : meeting.status === 'expired'
        ? 'slate'
        : meeting.status === 'cancelled'
          ? 'red'
        : 'sky';

  return (
    <article
      className={cn(
        card,
        'meeting-detail-card rf-project-style-meeting relative isolate flex h-full min-w-0 flex-col overflow-hidden',
        featured && 'meeting-featured h-auto flex-1 rounded-none border-0 shadow-none dark:border-0',
        listView && 'meeting-list-row',
      )}
    >
      <div className="meeting-row-heading flex min-w-0 flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-[1_1_12rem] items-start gap-2.5">
          <span className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11', statusTone === 'sky' ? 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300' : statusTone === 'emerald' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' : statusTone === 'slate' ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300')}>
            <Video size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className={cn('break-words text-base font-semibold leading-snug tracking-tight sm:text-lg', heading)}>
              {meeting.title || 'Untitled meeting'}
            </h3>
            {meeting.meeting_code && <p className="mt-0.5 break-all font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{meeting.meeting_code}</p>}

          </div>
        </div>
        <div className="meeting-card-status ml-auto max-w-full shrink-0">
          <Link to={`${root}/${encodeURIComponent(meeting.id)}`} aria-label="Open meeting" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-400"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h13v13h-2V8.4L6.4 19 5 17.6 15.6 7H6z"/></svg></Link>
        </div>

      </div>

      <div className="meeting-row-details mt-3 flex min-w-0 flex-1 flex-col gap-2">
        {listView ? (
          <div className="meeting-compact-meta">
            <MeetingStatusBadge value={meeting.status} />
            <MeetingStatusBadge value={response} />
            {meeting.mentor_name && <span className={muted}><UserRound size={14} className={iconTone.indigo} />{meeting.mentor_name}</span>}
            {meeting.meeting_date && <span className={muted}><CalendarDays size={14} className={iconTone.sky} />{new Date(`${meeting.meeting_date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
            {meeting.start_time && <span className={muted}><Clock3 size={14} className={iconTone.amber} />{[meeting.start_time, meeting.end_time].filter(Boolean).map(formatJoinMeetingTime).join(' – ')}</span>}
            {meeting.meeting_mode && <span className={muted}><Video size={14} className={iconTone.violet} />{meeting.meeting_mode === 'online' ? 'Online' : meeting.meeting_mode === 'in_person' ? 'In person' : meeting.meeting_mode}</span>}
          </div>
        ) : <>
          <div className="flex flex-wrap items-center gap-2"><MeetingStatusBadge value={meeting.status} /></div>
          {accepted && <CardParticipants meeting={meeting} />}
          <MeetingDetailRows meeting={meeting} response={response} accepted={accepted} />
        </>}
      </div>

      <div
        className={cn(
          'meeting-row-actions mt-auto grid items-stretch gap-2 pt-3',
          canRespond ? 'grid-cols-2' : 'grid-cols-1',
        )}
      >
        {['expired', 'cancelled'].includes(meeting.status) || response === 'declined' || (meeting.status === 'completed' && !accepted) ? (
          <button type="button" disabled className={cn('flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold', meeting.status === 'cancelled' || response === 'declined' && meeting.status !== 'expired' ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400' : meeting.status === 'expired' ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400')}>
            {meeting.status === 'expired' ? <Clock3 size={17} /> : meeting.status === 'cancelled' || response === 'declined' ? <XCircle size={17} /> : <CheckCircle2 size={17} />}
            {meeting.status === 'expired' ? (accepted ? 'Meeting expired' : 'Invitation expired') : meeting.status === 'cancelled' ? 'Meeting cancelled' : response === 'declined' ? 'Declined' : 'Meeting completed'}
          </button>
        ) : (
          <Link to={`${root}/${encodeURIComponent(meeting.id)}`} className={cn(accepted ? primary : secondary, 'min-h-11 w-full px-3 text-xs sm:text-sm')}>
            {!accepted && <LockKeyhole size={14} />}
            {accepted ? (meeting.status === 'ongoing' ? 'Join meeting' : 'View details') : 'View invitation'}
            <ArrowRight size={15} />
          </Link>
        )}
        {canRespond && (
          <button
            type="button"
            className={cn(
              buttonBase,
              'min-h-10 w-full border-emerald-200 bg-emerald-50 px-2 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 sm:text-sm',
            )}
            onClick={() => invitation.mutate(meeting.id)}
            disabled={invitation.isPending}
            aria-busy={isUpdating}
          >
            {isUpdating ? (
              <RunningRabbit size={28} running />
            ) : (
              <CheckCircle2 size={15} aria-hidden="true" />
            )}
            {isUpdating ? 'Accepting…' : 'Accept'}
          </button>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="meeting-row-error relative z-10 mt-2 rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/25 dark:bg-rose-950/35 dark:text-rose-300"
        >
          {error}
        </p>
      )}
    </article>
  );
}

function UpcomingMeeting({ meeting, studentId, invitation }) {
  if (!meeting) return null;

  return (
    <section
      className={cn(card, 'flex min-w-0 flex-col overflow-hidden')}
      aria-labelledby="next-student-meeting"
    >
      <div className="meeting-schedule-header flex items-center gap-2.5 border-b border-zinc-100 px-3.5 py-3.5 dark:border-zinc-800 sm:gap-3 sm:px-5">
        <span className={cn(iconBox, 'h-9 w-9', iconTone.amber)}>
          <CalendarClock size={16} aria-hidden="true" />
        </span>
        <h2
          id="next-student-meeting"
          className={cn('text-sm sm:text-base', heading)}
        >
          Next scheduled meeting
        </h2>
      </div>
      <MeetingCard
        meeting={meeting}
        studentId={studentId}
        invitation={invitation}
        featured
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar + pagination                                               */
/* ------------------------------------------------------------------ */

function MeetingToolbar({ values, update, clear, hasFilters, meetings, studentId, now }) {
  const [open, setOpen] = useState(false);
  const filterRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = event => { if (!filterRef.current?.contains(event.target)) setOpen(false); };
    const keyboard = event => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', keyboard);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', keyboard); };
  }, [open]);
  const filtered = ['status', 'mode', 'date', 'day', 'order'].some(key => values[key] !== defaultFilters[key]);
  const reset = () => { for (const key of ['status', 'mode', 'date', 'day', 'order']) update(key, defaultFilters[key]); };
  const statusIcons = { all: [Video, 'sky'], scheduled: [CalendarDays, 'sky'], ongoing: [Video, 'emerald'], pending: [Clock3, 'amber'], completed: [CheckCircle2, 'emerald'], cancelled: [XCircle, 'red'], expired: [Clock3, 'slate'] };
  return (
    <section ref={filterRef} aria-label="Find a meeting" className={cn(card, 'relative z-20 !rounded-[24px] p-2.5 md:!rounded-full', (filtered || open) && 'md:!rounded-[28px]')}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2.5 md:flex md:flex-nowrap">
        <div className="relative min-w-0 w-full md:flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center"><Search size={16} className={values.search.trim() ? iconTone.sky : iconTone.slate}/></span>
          <input type="search" aria-label="Search meetings" value={values.search} onChange={event => update('search', event.target.value)} placeholder="Search meetings..." className="meeting-toolbar-search h-11 !min-h-11 w-full !rounded-full border border-zinc-200 bg-zinc-50 pl-11 pr-9 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-0 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 sm:text-sm [&::-webkit-search-cancel-button]:hidden" />
          {values.search && <button type="button" aria-label="Clear search" onClick={() => update('search', '')} className="absolute inset-y-0 right-2 my-auto flex h-7 w-7 items-center justify-center rounded-full text-zinc-500"><CloseIcon size={14}/></button>}
        </div>
        <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-controls="meeting-filter-panel" className={cn(secondary, 'h-11 !min-h-11 w-auto justify-self-end shrink-0 !rounded-full gap-1.5 px-3 md:gap-2 md:px-4', (open || filtered) && 'border-zinc-400 bg-zinc-100 dark:border-zinc-500 dark:bg-zinc-700')}>
          <Filter size={15} className={iconTone.slate}/><span>{filtered ? 'Filtered' : 'Filter'}</span><ChevronDown size={14} className={cn('transition-transform duration-200', open && 'rotate-180')}/>
        </button>


      </div>
      {filtered && <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs"><span className={muted}>Active filters: <strong className="font-semibold text-zinc-800 dark:text-zinc-200">{['status','mode','date','order'].filter(key => values[key] !== defaultFilters[key]).map(key => filterOptions[key].find(([id]) => id === values[key])?.[1]).concat(values.day ? [values.day] : []).join(' · ')}</strong></span><button type="button" onClick={reset} className="shrink-0 font-semibold text-zinc-700 underline underline-offset-2 dark:text-zinc-300">Clear filters</button></div>}
      {open && <div id="meeting-filter-panel" role="group" aria-label="Filter meetings" className="meeting-filter-popover absolute right-3 top-full z-30 mt-1.5 w-72 max-w-[calc(100vw_-_2.75rem)] rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:right-4">
        <div className="mb-1 flex items-center justify-between px-2"><span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Filter meetings</span><button type="button" onClick={() => setOpen(false)} aria-label="Close filter options" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500"><CloseIcon size={14}/></button></div>
        <div className="meeting-filter-options max-h-[min(60vh,390px)] space-y-2 overflow-y-auto pr-0.5">
          {[[ 'status','Status',Video ],['mode','Format',Video],['date','Date range',CalendarDays],['order','Sort by',List]].map(([key,label,DefaultIcon]) => <div key={key} role="group" aria-label={label} className="space-y-0.5"><p className="px-2.5 py-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">{label}</p>{filterOptions[key].map(([id,text]) => {
            const selected = values[key] === id && !(key === 'date' && values.day);
            const [OptionIcon,tone] = key === 'status' ? statusIcons[id] : [DefaultIcon,'sky'];
            const count = key === 'status' ? filterMeetings(meetings, {...defaultFilters,status:id},studentId,now).length : null;
            return <button key={id} type="button" aria-pressed={selected} onClick={() => { update(key,id); setOpen(false); }} className={cn('flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors sm:min-h-9', selected ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70')}><OptionIcon size={16} className={(count ?? Number(selected)) > 0 ? iconTone[tone] : iconTone.slate}/><span className="min-w-0 flex-1 truncate">{text}</span>{count !== null && <span className="tabular-nums text-zinc-500 dark:text-zinc-400">{count}</span>}<span className="inline-flex w-4 shrink-0 justify-center">{selected && <CheckCircle2 size={13} className={iconTone.emerald}/>}</span></button>;
          })}</div>)}
        </div>
      </div>}
    </section>
  );
}

function EmptyState({
  icon: IconComp,
  title,
  description,
  action,
  tone = 'violet',
}) {
  return (
    <div
      className={cn(
        card,
        'flex flex-col items-center justify-center border-dashed px-5 py-12 text-center sm:py-16',
      )}
    >
      <span className={cn(iconBox, 'h-14 w-14', iconTone[tone])}>
        <IconComp size={22} aria-hidden="true" />
      </span>
      <h3 className={cn('mt-4 text-base font-bold sm:text-lg', heading)}>
        {title}
      </h3>
      {description && (
        <p className={cn('mt-1 max-w-sm text-sm leading-6', muted)}>
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function MeetingGhostBlock({ className = '' }) {
  return <span className={cn('meeting-desktop-ghost-block', className)}/>;
}

function MeetingDesktopGhost({ view = 'cards' }) {
  if (view === 'list') {
    return (
      <div className={cn(card, 'flex min-w-0 items-center gap-3 p-4 sm:gap-4 sm:p-5')}>
        <MeetingGhostBlock className="h-11 w-11 shrink-0"/>
        <div className="min-w-0 flex-1 space-y-2">
          <MeetingGhostBlock className="h-3 w-3/5 max-w-[210px]"/>
          <MeetingGhostBlock className="h-2.5 w-2/5 max-w-[120px]"/>
          <div className="flex items-center gap-2 pt-1">
            <MeetingGhostBlock className="h-5 w-16"/>
            <MeetingGhostBlock className="h-5 w-20"/>
          </div>
        </div>
        <MeetingGhostBlock className="hidden h-9 w-24 shrink-0 sm:block"/>
      </div>
    );
  }
  return (
    <div className={cn(card, 'flex min-w-0 flex-col overflow-hidden')}>
      <div className="flex items-center gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
        <MeetingGhostBlock className="h-11 w-11 shrink-0"/>
        <div className="min-w-0 flex-1 space-y-2">
          <MeetingGhostBlock className="h-3 w-3/4 max-w-[185px]"/>
          <MeetingGhostBlock className="h-2.5 w-2/5 max-w-[110px]"/>
        </div>
        <MeetingGhostBlock className="h-6 w-6 shrink-0"/>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex gap-2">
          <MeetingGhostBlock className="h-6 w-20"/>
          <MeetingGhostBlock className="h-6 w-24"/>
        </div>
        <div className="space-y-2">
          <MeetingGhostBlock className="h-2.5 w-full"/>
          <MeetingGhostBlock className="h-2.5 w-2/3"/>
        </div>
        <MeetingGhostBlock className="h-1.5 w-full"/>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/40 sm:px-5">
        <MeetingGhostBlock className="h-8 w-[42%] max-w-[130px]"/>
        <div className="flex min-w-0 flex-1 justify-end gap-2">
          <MeetingGhostBlock className="h-8 w-12"/>
          <MeetingGhostBlock className="h-8 w-12"/>
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  const loadingRef = useRef(null);
  useLayoutEffect(() => {
    const node = loadingRef.current;
    if (!node) return;
    const update = () => {
      const viewport = window.visualViewport;
      const bottom = viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
      const reserve = window.innerWidth < 1024 ? 84 : 24;
      node.style.setProperty('--meeting-loading-height', `${Math.max(320, bottom - node.getBoundingClientRect().top - reserve)}px`);
    };
    update();
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);
  return (
    <div ref={loadingRef} className="meeting-loading-ghost w-full min-w-0">
      <div aria-hidden="true" className="meeting-desktop-ghost hidden lg:block"><MeetingDesktopGhost /></div>
      <div aria-hidden="true" className={cn(card, 'flex min-w-0 flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:gap-4 sm:p-5 lg:hidden')}>
        <div className="motion-safe:animate-pulse h-12 w-12 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <div className="min-w-0 flex-1 space-y-3 motion-safe:animate-pulse">
          <div className="h-4 w-3/4 max-w-[260px] rounded-full bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-3 w-1/2 max-w-[180px] rounded-full bg-zinc-100 dark:bg-zinc-800" />
        </div>
        <div className="flex w-full gap-2 motion-safe:animate-pulse sm:w-auto">
          <div className="h-9 flex-1 rounded-full bg-zinc-100 dark:bg-zinc-800 sm:w-24" />
          <div className="h-9 flex-1 rounded-full bg-zinc-100 dark:bg-zinc-800 sm:w-24" />
        </div>
      </div>
    <section role="status" aria-busy="true" aria-live="polite" className={cn(card, 'meeting-rabbit-panel flex min-h-[220px] w-full min-w-0 flex-col items-center justify-center gap-3 px-4 py-8 text-center sm:min-h-[300px] lg:min-h-[340px]')}>
      <span aria-hidden="true" className="inline-flex h-16 w-20 shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300">
        <RunningRabbit size={64} running />
      </span>
      <p className={cn('text-sm font-medium leading-5', heading)}>Loading meetings…</p>
    </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* List                                                               */
/* ------------------------------------------------------------------ */

function MeetingList({ studentId }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const listKey = ['student-supervision-meetings', studentId];
  const [values, setValues] = useState(defaultFilters);
  // Same default as My Groups, with either view available on every screen.
  const [view, setView] = useState('list');
  const effectiveView = view;
  const pageSize = effectiveView === 'list' ? 6 : 3;
  const [showAll, setShowAll] = useState(false);
  const [showBusy, setShowBusy] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const showTimer = useRef(null);
  const showLock = useRef(false);
  const pagerRef = useRef(null);
  const closingMore = useRef(false);
  useEffect(() => () => clearTimeout(showTimer.current), []);
  useEffect(() => {
    clearTimeout(showTimer.current);
    showLock.current = false;
    closingMore.current = false;
    setShowAll(false);
    setShowBusy(false);
  }, [values, effectiveView]);
  function toggleMore() {
    if (showBusy || showLock.current) return;
    if (showAll) {
      closingMore.current = true;
      setShowAll(false);
      return;
    }
    showLock.current = true;
    setShowBusy(true);
    showTimer.current = setTimeout(() => {
      showLock.current = false;
      setShowAll(true);
      setShowBusy(false);
    }, 350);
  }
  useEffect(() => {
    if (showAll || !closingMore.current) return;
    closingMore.current = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => {
      pagerRef.current?.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'});
      pagerRef.current?.querySelector('button')?.focus({preventScroll:true});
    }, reduced ? 0 : 340);
    return () => window.clearTimeout(timer);
  }, [showAll]);
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinResult, setJoinResult] = useState(null);
  const [joinError, setJoinError] = useState('');
  const [joinSearching, setJoinSearching] = useState(false);

  const meetingsQuery = useQuery({
    queryKey: listKey,
    queryFn: () => api.listSupervisionMeetings(),
    staleTime: 120_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  const lastErrorToast = useRef(0);
  useEffect(() => {
    if (!meetingsQuery.isError || !meetingsQuery.errorUpdatedAt ||
        lastErrorToast.current === meetingsQuery.errorUpdatedAt) return;
    lastErrorToast.current = meetingsQuery.errorUpdatedAt;
    toast.error(meetingsQuery.error?.message || 'Could not load meetings.');
  }, [meetingsQuery.isError, meetingsQuery.errorUpdatedAt, meetingsQuery.error]);

  const refreshing = useRef(false);
  async function refreshMeetings() {
    if (refreshing.current || meetingsQuery.isFetching) return;
    refreshing.current = true;
    try {
      const result = await meetingsQuery.refetch();
      if (result.isSuccess) toast.success('Meetings refreshed');
      // Query errors are announced once by the effect above.
    } catch (error) {
      toast.error(error?.message || 'Unable to refresh meetings.');
    } finally {
      refreshing.current = false;
    }
  }

  const invitation = useMutation({
    mutationFn: (id) => api.respondToSupervisionMeeting(id, 'accepted'),
    onSuccess: (_, id) => {
      queryClient.removeQueries({
        queryKey: ['student-meeting-invitation', studentId, id],
        exact: true,
        type: 'inactive',
      });
      queryClient.invalidateQueries({ queryKey: listKey });
      toast.success('Meeting invitation accepted');
      navigate(`${root}/${encodeURIComponent(id)}`);
    },
    onError: (error) => {
      toast.error(error?.message || 'Could not accept the invitation.');
      queryClient.invalidateQueries({ queryKey: listKey });
    },
  });

  const clock = useMeetingClock();
  const meetings = (meetingsQuery.data?.meetings || []).map(m => effectiveMeeting(m, clock));
  const now = new Date(clock);
  const today = localDateString(now);
  const nowKey = `${today}T${now.toTimeString().slice(0, 5)}`;
  const counts = getMeetingCounts(meetings, studentId);
  const mentorNames = [
    ...new Set(
      meetings
        .map((meeting) => meeting.mentor_name?.trim())
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b));
  const ready = Boolean(meetingsQuery.data);

  const upcoming = meetings
    .filter(
      (meeting) =>
        meeting.meeting_date &&
        ['scheduled', 'ongoing'].includes(meeting.status) &&
        meetingEndTime(meeting) >= nowKey,
    )
    .sort((a, b) =>
      meetingDateTime(a).localeCompare(meetingDateTime(b)),
    )[0];

  const visible = filterMeetings(meetings, values, studentId, now);
  const hasFilters = Object.keys(defaultFilters).some(
    (key) => values[key] !== defaultFilters[key],
  );

  function update(key, value) {
    setValues((current) => ({
      ...current,
      [key]: value,
      ...(key === 'date' && { day: '' }),
    }));
  }

  function clear() {
    setValues(defaultFilters);
  }

  function scrollToMeetingList() {
    requestAnimationFrame(() => {
      const target = document.getElementById('student-meeting-list');
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      target?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      document
        .getElementById('student-meeting-list-heading')
        ?.focus({ preventScroll: true });
    });
  }

  function showStatus(status) {
    setValues((current) => ({
      ...defaultFilters,
      order: current.order,
      status,
    }));
    scrollToMeetingList();
  }

  function showDay(day, scroll = true) {
    setValues((current) => ({ ...current, day, date: 'any' }));
    if (scroll) scrollToMeetingList();
  }

  async function findMeetingByCode(event) {
    event.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (joinSearching || !code) return;
    setJoinSearching(true);
    setJoinError('');
    setJoinResult(null);
    try {
      const result = await api.findSupervisionMeetingByCode(code);
      if (!result?.meeting?.id)
        throw new Error(
          'No meeting was returned. Please check the ID and try again.',
        );
      setJoinResult(result.meeting);
      toast.success("Meeting found");
    } catch (error) {
      const message = error?.message || 'Unable to find meeting. Please try again.';
      setJoinError(message);
      toast.error(message);
    } finally {
      setJoinSearching(false);
    }
  }

  const activeStatus = filters.find(([id]) => values.status === id)?.[1];

  if (meetingsQuery.isPending) return <LoadingState />;

  return (
    <>
      <MeetingHero
        counts={counts}
        ready={ready}
        fetching={meetingsQuery.isFetching}
        onRefresh={refreshMeetings}
        onJoin={() => setJoinOpen((v) => !v)}
        joinOpen={joinOpen}
      />
      <MeetingCollapse open={joinOpen}>
        <JoinMeetingPanel
          studentId={studentId}
          code={joinCode}
          onCodeChange={(value) => {
            setJoinCode(value);
            setJoinResult(null);
            setJoinError('');
          }}
          result={effectiveMeeting(joinResult ? { ...joinResult, ...(meetings.find(m => m.id === joinResult.id) || {}) } : null, clock)}
          error={joinError}
          searching={joinSearching}
          onSubmit={findMeetingByCode}
          onClose={() => setJoinOpen(false)}
          onOpenMeeting={async (id) => {
            if (!id || joinSearching) return;
            if (joinResult?.is_participant === false) {
              setJoinSearching(true);
              try {
                const joined = await api.joinSupervisionMeetingByCode(joinResult.meeting_code || joinCode);
                if (!joined?.meeting?.id) throw new Error('Unable to join meeting.');
                setJoinResult({ ...joined.meeting, is_participant: true });
                await queryClient.invalidateQueries({ queryKey: listKey });
              } catch (error) { setJoinError(error.message || 'Unable to join meeting.'); return; }
              finally { setJoinSearching(false); }
            }
            navigate(`${root}/${encodeURIComponent(id)}`);
          }}
        />
      </MeetingCollapse>
      <DashboardCounts
        counts={counts}
        status={values.status}
        onChange={showStatus}
        ready={ready}
      />
      {ready && (
        <PendingBanner
          count={counts.pending}
          onReview={() => showStatus('pending')}
        />
      )}
      <MeetingToolbar
        values={values}
        update={update}
        clear={clear}
        hasFilters={hasFilters}
        meetings={meetings}
        studentId={studentId}
        now={now}
      />
      <section
        id="student-meeting-list"
        aria-labelledby="student-meeting-list-heading"
        className="scroll-mt-24 space-y-3 sm:space-y-4"
      >
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-0.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span className={cn(iconBox, 'h-9 w-9')}>
              <CalendarClock size={17} className={iconTone.sky} />
            </span>
            <div className="min-w-0">
              <h2
                id="student-meeting-list-heading"
                tabIndex={-1}
                className={cn('break-words text-base sm:text-lg', heading)}
              >
                {values.status === 'all' ? 'Your meetings' : activeStatus}
              </h2>
              {ready && (
                <p role="status" className={cn('text-xs tabular-nums', muted)}>
                  Showing {showAll ? visible.length : Math.min(pageSize,visible.length)} of {visible.length} meetings
                </p>
              )}
            </div>
          </div>
          <div className="meeting-result-tools flex shrink-0 flex-wrap items-center justify-end gap-2">
          <div role="group" aria-label="Meeting view" className="meeting-view-switch">
            {[['list','List',List],['grid','Cards',LayoutGrid]].map(([mode,label,IconComp]) => (
              <button key={mode} type="button" aria-pressed={view === mode} onClick={() => setView(mode)}>
                <IconComp size={16}/>
                <span>{label}</span>
              </button>
            ))}
          </div>
          {ready && meetings.length > 0 && (
            <a
              href="#meeting-schedule"
              onClick={() => setOverviewOpen(true)}
              className={cn(
                secondary,
                'meeting-schedule-link min-h-9 px-3 text-xs',
              )}
            >
              <CalendarDays size={15} className={iconTone.sky} /> Schedule &amp;
              overview
            </a>
          )}
          </div>
        </div>
        <div className="space-y-4">
          {meetingsQuery.isError && !meetingsQuery.data ? (
            <div role="alert">
              <EmptyState
                icon={AlertCircle}
                tone="red"
                title="Could not load invitations"
                description={
                  meetingsQuery.error?.message ||
                  'Could not load meeting invitations.'
                }
                action={
                  <RabbitRefreshButton onClick={refreshMeetings} refreshing={meetingsQuery.isFetching} label="Try again" size={28} className={primary} />
                }
              />
            </div>
          ) : (
            <>
              {meetingsQuery.isError && (
                <p
                  role="status"
                  className="rounded-[20px] border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-amber-700 dark:border-amber-500/25 dark:bg-amber-950/35 dark:text-amber-300"
                >
                  Could not refresh. Showing the last loaded meetings.
                </p>
              )}
              {visible.length ? (
                <>
                <div
                  className={cn(
                    'meeting-result-grid grid min-w-0',
                    effectiveView === 'grid' && 'meeting-invitation-grid',
                  )}
                  data-count={Math.min(pageSize, visible.length)}
                >
                  {visible.slice(0, pageSize).map((meeting) => (
                    <MeetingCard
                      key={meeting.id}
                      meeting={meeting}
                      studentId={studentId}
                      listView={effectiveView === 'list'}
                      invitation={invitation}
                    />
                  ))}
                </div>
                {visible.length > pageSize && <>
                  <MeetingCollapse open={showAll}>
                    <div className={cn('meeting-card-more meeting-result-grid grid min-w-0',effectiveView === 'grid' && 'meeting-invitation-grid')} data-count={visible.length - pageSize}>
                      {visible.slice(pageSize).map(meeting => <MeetingCard key={meeting.id} meeting={meeting} studentId={studentId} listView={effectiveView === 'list'} invitation={invitation} />)}
                    </div>
                  </MeetingCollapse>
                  <div ref={pagerRef} className="meeting-pager">
                    <button type="button" className={cn(secondary, 'min-h-10 rounded-full px-5')} onClick={toggleMore} disabled={showBusy} aria-busy={showBusy} aria-expanded={showAll}>
                      <span className="meeting-pager-icon">{showBusy ? <RunningRabbit size={28} running/> : <ChevronDown size={14} className={cn('transition-transform duration-300',showAll && 'rotate-180')}/>}</span>
                      <span>{showAll ? 'View less' : 'View more'}</span>
                    </button>
                  </div>
                </>}
                </>
              ) : (
                <EmptyState
                  icon={CalendarDays}
                  tone="violet"
                  title={
                    meetings.length
                      ? 'No matching meetings'
                      : 'No meeting invitations yet'
                  }
                  description={
                    meetings.length
                      ? 'Try another search term or clear the filters.'
                      : 'Meeting invitations and supervision sessions from your faculty will appear here.'
                  }
                  action={
                    meetings.length > 0 ? (
                      <button
                        type="button"
                        onClick={clear}
                        className={secondary}
                      >
                        Clear filters
                      </button>
                    ) : null
                  }
                />
              )}
            </>
          )}
        </div>
      </section>

      {ready && meetings.length > 0 && (
        <section
          id="meeting-schedule"
          aria-label="Schedule and overview"
          className="meeting-desktop-overview scroll-mt-24 space-y-3 sm:space-y-4"
        >
          <button type="button" aria-expanded={overviewOpen} onClick={() => setOverviewOpen(v => !v)} className="rf-meeting-surface flex w-full min-h-[64px] items-center justify-between gap-3 px-5 py-3 text-left font-semibold text-zinc-900 dark:text-white">
            <span className="flex items-center gap-3"><CalendarDays size={19} className={iconTone.sky} /> Schedule &amp; overview</span>
            <ChevronDown size={16} className={cn('transition-transform duration-300', overviewOpen && 'rotate-180')} />
          </button>
          <MeetingCollapse open={overviewOpen}>
          <div className="space-y-3">
          <div
            className={cn(
              'meeting-schedule-pair grid min-w-0 items-stretch gap-3',
              upcoming ? 'meeting-overview-grid' : 'grid-cols-1',
            )}
          >
            <UpcomingMeeting
              meeting={upcoming}
              studentId={studentId}
              invitation={invitation}
            />
            <WeekSchedule
              meetings={meetings}
              today={now}
              selectedDay={values.day}
              onSelect={showDay}
            />
          </div>
          <MeetingOverview
            counts={counts}
            ready={ready}
            mentorNames={mentorNames}
          />
          </div>
          </MeetingCollapse>
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function MeetingRoomPage() {
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (
        let parent = pageRef.current?.parentElement;
        parent;
        parent = parent.parentElement
      ) {
        if (parent.scrollTop !== 0)
          parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const { user } = useAuth();

  return (
    <div className="student-project-frame">
      <div
        ref={pageRef}
        className="meeting-room-page min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8"
      >
        <style>{pageStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb
            items={[{ label: 'Meeting Room', icon: Video }]}
          />
        </div>
        {user?.id && <MeetingList studentId={user.id} />}
      </div>
    </div>
  );
}