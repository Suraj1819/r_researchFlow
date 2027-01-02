import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import RunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const layoutStyles = `
  :where(main, [role="main"]):has(.student-groups),
  :where(main, [role="main"]) :where(div, section, article):has(.student-groups),
  :where(div, section, article):has(> .student-groups) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  @media (min-width: 1024px) {
    :where(main, [role="main"]) :where(div, section, article):has(.student-groups),
    :where(div, section, article):has(> .student-groups) {
      padding-block-start: 0 !important;
    }
  }

  .student-groups {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: student-groups / inline-size;
    overflow: visible;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .student-groups > .groups-loading-content {
    padding-block-start: 16px !important;
    box-sizing: border-box;
  }

  @media (max-width: 1023px) {
    .student-groups {
      padding-block-start: 0 !important;
    }
  }


  .groups-expand { display: grid; grid-template-rows: 0fr; opacity: 0; visibility: hidden; transition: grid-template-rows 300ms cubic-bezier(.2,.75,.25,1), opacity 240ms ease, visibility 300ms; }
  .groups-expand[data-open="true"] { grid-template-rows: 1fr; opacity: 1; visibility: visible; }
  .groups-expand > div { min-height: 0; overflow: hidden; }
  @media (min-width: 768px) { .groups-expand { grid-template-rows: 1fr; opacity: 1; visibility: visible; } }

  .student-groups * { min-inline-size: 0; }

  .student-groups .groups-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .student-groups .groups-card { border-radius: 34px; }
  }
  .student-groups .groups-icon { border-radius: 9999px; }

  .student-groups input,
  .student-groups input:focus,
  .student-groups input:focus-visible,
  .student-groups input:active {
    border: 0 !important;
    outline: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
  }

  @media(max-width:639px){ .student-groups .groups-row-actions .groups-submission-buttons {display:flex;flex-wrap:nowrap;gap:8px;} .student-groups .groups-row-actions .groups-submission-buttons > * {min-width:0;flex:1 1 auto;white-space:normal; height:auto;min-height:40px;padding:8px 10px;} .student-groups .groups-row-actions .groups-submission-buttons > span {flex:0 1 auto;} }
  .groups-list { display:flex; flex-direction:column; gap:12px; }
  .groups-row-actions { min-width: 0; max-width:100%; }
  .groups-row-actions .groups-submission-buttons { display:flex; flex-wrap:wrap; }
  .groups-row-actions .groups-submission-buttons > * { width:auto; }
  .groups-row-actions > a { width:auto; }
  @media(max-width:639px){ .groups-row-actions { width:100%; } .groups-row-actions > a { width:100%; } }
  .groups-list-row { display:grid; gap:12px; padding:14px 18px; align-items:center; }
  .groups-list-actions { min-width:0; }
  @container student-groups (min-width: 60rem) { .groups-list-row { grid-template-columns:minmax(180px,1fr) minmax(280px,1.7fr) minmax(150px,auto); } }
  .groups-list-row, .groups-detail-card { animation: groupsReveal 380ms ease both; }
  @keyframes groupsReveal { from {opacity:0; transform:translateY(5px)} to {opacity:1;transform:translateY(0)} }
  .groups-summary {display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows 380ms ease,opacity 300ms,visibility 380ms;}
  .groups-summary[data-open="true"] {grid-template-rows:1fr;opacity:1;visibility:visible;}
  .groups-summary > div {overflow:hidden;min-height:0;}
  .groups-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }
  @container student-groups (min-width: 38rem) {
    .groups-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container student-groups (min-width: 60rem) {
    .groups-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  /* Shared ResearchFlow dashboard strip — desktop only. */
  .groups-stats, .groups-completion { display: none; }
  @media (min-width: 1024px) {
    .groups-stats { display: block; }
    .groups-completion { display: flex; }
  }
  .groups-metric-scroll {
    max-inline-size: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-inline: contain;
    scrollbar-width: none;
  }
  .groups-metric-scroll::-webkit-scrollbar { display: none; }
  .groups-metric-track {
    display: grid;
    grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%;
    align-items: stretch;
  }
  .groups-metric-cell + .groups-metric-cell { border-inline-start: 1px solid #f0f0f2; }
  .dark .groups-metric-cell + .groups-metric-cell { border-inline-start-color: rgba(255,255,255,.075); }
  .groups-detail-card { container: group-card / inline-size; }
  .groups-card-header { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
  .groups-card-header > :first-child { flex: 1 1 145px; }
  .groups-card-header > :last-child { margin-inline-start: auto; }
  .groups-approval-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); align-items: center; gap: 12px; }
  .groups-approval-row > dd { display: flex; justify-content: flex-end; margin: 0; }
  @container group-card (max-width: 17rem) {
    .groups-approval-row { grid-template-columns: minmax(0, 1fr); gap: 7px; }
    .groups-approval-row > dd { justify-content: flex-start; }
  }
  .groups-submission-buttons { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @container group-card (min-width: 22rem) {
    .groups-submission-buttons { grid-template-columns: repeat(2,minmax(0, 1fr)); }
  }
  @container group-card (max-width: 22rem) {
    .groups-card-header { flex-wrap: nowrap; align-items: flex-start; gap: 8px; }
    .groups-card-header > :first-child { flex: 1 1 0; }
    .groups-card-header > :last-child { flex: 0 1 auto; max-inline-size: 42%; }
  }
  /* Shared ResearchFlow surfaces: independent white cards, no gray tray or outlines. */
  .student-groups {
    --rf-groups-surface:#fff;
    --rf-groups-control:#f4f4f5;
    --rf-groups-elevation:0 2px 12px rgba(24,24,27,.065),0 1px 3px rgba(24,24,27,.035);
  }
  .dark .student-groups {
    --rf-groups-surface:#18181b;
    --rf-groups-control:#27272a;
    --rf-groups-elevation:none;
  }
  .student-groups .groups-card {
    background:var(--rf-groups-surface);
    border:0!important;
    box-shadow:none!important;
    border-radius:36px;
  }
  .student-groups :is(.groups-result-row,.groups-detail-card) {
    background:var(--rf-groups-surface);
    border:0!important;
    box-shadow:var(--rf-groups-elevation)!important;
  }
  .dark .student-groups :is(.groups-result-row,.groups-detail-card) {background:#222225;}
  .student-groups .groups-detail-card footer {background:transparent;}
  .student-groups .groups-list {gap:12px;}
  .student-groups .groups-grid {gap:16px;align-items:stretch;}
  .student-groups .groups-result-row {padding:14px 18px;animation:groupsReveal 260ms ease-out both;}
  .student-groups .groups-results-header {padding:0 2px 4px;}
  .student-groups .groups-result-row .groups-row-actions .groups-submission-buttons {gap:6px;}
  .student-groups .groups-metric-surface {background:var(--rf-groups-surface);border:0;box-shadow:none;}
  .student-groups .groups-control {
    min-height:40px;border:0;box-shadow:none;border-radius:9999px;
    font-weight:600;line-height:1.25;
  }
  .student-groups .groups-open-action {background:#eff9fd;color:#036991;}
  .dark .student-groups .groups-open-action {background:#17323f;color:#7dd3fc;}
  .student-groups .groups-neutral-action {background:var(--rf-groups-control);color:#3f3f46;}
  .dark .student-groups .groups-neutral-action {color:#e4e4e7;}
  .student-groups .groups-control[aria-busy=true] {opacity:1;cursor:wait;}
  .student-groups .rf-rabbit-mascot {color:#71717a!important;}
  .dark .student-groups .rf-rabbit-mascot {color:#a1a1aa!important;}
  .student-groups .groups-pager {display:flex;justify-content:center;padding:6px 0 12px;}
  .student-groups .groups-pager button {min-width:144px;}
  .student-groups .groups-pager-icon {width:26px;height:20px;display:inline-flex;align-items:center;justify-content:center;flex:none;}
  .student-groups .groups-summary {transition:grid-template-rows .32s cubic-bezier(.22,.61,.36,1),opacity .24s ease,visibility 0s linear .32s;}
  .student-groups .groups-summary[data-open=true] {transition-delay:0s;}
  @media(max-width:767px) {
    .student-groups .groups-card {border-radius:30px;}
    .student-groups .groups-result-row {padding:12px;}
    .student-groups .groups-grid {gap:12px;}
    .student-groups .groups-result-row .groups-row-actions {max-width:100%;}
  }
  @media (prefers-reduced-motion: reduce) {
    .student-groups * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
------------------------------------------------------- */

// Refreshed shared semantic PNGs (same filenames, no duplicate icons).
const GROUP_ICON_BASE = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/researchFlowIcons`;

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = GROUP_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-group-glyph shrink-0',className)}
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

const SolidGroupsIcon = solidIcon('rf-users.png', 'M12 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5.5 19a6.5 6.5 0 0 1 13 0v1.4a1.35 1.35 0 0 1-1.35 1.35H6.85A1.35 1.35 0 0 1 5.5 20.4Z', 'evenodd', 'M4.45 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM19.55 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM4.4 13a4.7 4.7 0 0 0-4.2 4.7v1.2c0 .72.58 1.3 1.3 1.3h2.3V19a8.2 8.2 0 0 1 1.9-5.25ZM19.6 13a4.7 4.7 0 0 1 4.2 4.7v1.2c0 .72-.58 1.3-1.3 1.3h-2.3V19a8.2 8.2 0 0 0-1.9-5.25Z');
const SolidCheckCircleIcon = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const SolidAlertCircleIcon = solidIcon('rf-alert.png', 'M12 2.1a9.9 9.9 0 1 0 0 19.8 9.9 9.9 0 0 0 0-19.8Zm-1.4 5.8a1.4 1.4 0 1 1 2.8 0v4.7a1.4 1.4 0 0 1-2.8 0Zm1.4 7.1a1.45 1.45 0 1 1 0 2.9 1.45 1.45 0 0 1 0-2.9Z', 'evenodd', '');
const SolidClockIcon = solidIcon('rf-clock.png', 'M12 3.2a8.8 8.8 0 1 0 8.8 8.8A8.81 8.81 0 0 0 12 3.2Zm0 2.6a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Zm-1.3 1.1a1.3 1.3 0 0 1 2.6 0v4.45l3.15 2a1.3 1.3 0 0 1-1.39 2.2L11.3 13.2a1.3 1.3 0 0 1-.6-1.1Z', 'evenodd', 'M12 1a11 11 0 0 1 11 11h-2.1A8.9 8.9 0 0 0 12 3.1Z');
const SolidShieldCheckIcon = solidIcon('rf-shield-check.png', 'M12 2.3 20.5 6v5.3c0 5-3.2 9-8.5 11-5.3-2-8.5-6-8.5-11V6Zm4.65 7.4a1.2 1.2 0 0 0-1.7.05l-4.05 4.18-1.89-1.9a1.2 1.2 0 1 0-1.7 1.7l2.76 2.76a1.2 1.2 0 0 0 1.72-.02l4.91-5.08a1.2 1.2 0 0 0-.05-1.69Z', 'evenodd', '');
const SolidSupervisorIcon = solidIcon('rf-faculty.png', 'M7.1 7.4c0-3.15 2-5.3 4.9-5.3 3.2 0 4.9 2.3 4.9 5.1v1.1H15v-1l-1.9-1.5-4.2 1.6v.9H7.1Zm1.25 1.8h2.9v1.7h1.5V9.2h2.9v2.1c0 2.17-1.6 3.7-3.65 3.7s-3.65-1.53-3.65-3.7ZM4.2 21.7v-2a5.6 5.6 0 0 1 4.5-5.5l2.1 2.2L9.7 20l2.3 1.7H4.2Zm15.6 0H12l2.3-1.7-1.1-3.6 2.1-2.2a5.6 5.6 0 0 1 4.5 5.5Z', 'evenodd', 'M11.2 16.9h1.6l.8 2.8-1.6 1.4-1.6-1.4ZM6.4 8.2h4.3v1.1h2.6V8.2h4.3v2.3h-4.3V10h-2.6v.5H6.4Z');
const SolidGraduationIcon = solidIcon('rf-graduation-cap.png', 'M12 2.8 23 7.9 12 13 2.9 8.8v5.8a1.05 1.05 0 0 1-2.1 0V8.2L0 7.9ZM6 12.3l6 2.8 6-2.8v4.1c0 2.15-2.7 4.15-6 4.15s-6-2-6-4.15Z', 'evenodd', 'M12 13l6-2.8v2.1l-6 2.8-6-2.8v-2.1Z');
const SolidBookIcon = solidIcon('rf-book-open.png', 'M2.3 4.3c3.7-1.2 6.6-.4 8.65 1.35v14.1C8.5 18.1 5.7 17.8 2.3 18.8Zm19.4 0c-3.7-1.2-6.6-.4-8.65 1.35v14.1c2.45-1.65 5.25-1.95 8.65-.95ZM4.5 7.75v1.4c1.65-.23 3.12.01 4.25.65V8.3c-1.35-.6-2.77-.77-4.25-.55Zm10.75.55v1.5c1.13-.64 2.6-.88 4.25-.65v-1.4c-1.48-.22-2.9-.05-4.25.55Z', 'evenodd', 'M2.3 20.3c3.4-1.05 6.2-.7 9.7 1.4 3.5-2.1 6.3-2.45 9.7-1.4V22c-3.5-1-6.3-.7-9.7 1.1C8.6 21.3 5.8 21 2.3 22Z');
const SolidCalendarIcon = solidIcon('rf-deadline.png', 'M4.3 2h2.4v20H4.3Zm3.8 2.3c2.5-1.4 4.7-.3 6.5.2 1.6.45 3.2.4 5.1-.65v10.4c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z', 'evenodd', 'M8.1 14.75c1.9-1.4 4.2-.35 6 .15 1.9.55 3.7.35 5.6-.65v2.1c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z');
const SolidSessionIcon = solidIcon('rf-calendar.png', 'M7 2a1.25 1.25 0 0 1 1.25 1.25v1.5h7.5v-1.5a1.25 1.25 0 1 1 2.5 0v1.5h1.5A2.25 2.25 0 0 1 22 7v2.3H2V7a2.25 2.25 0 0 1 2.25-2.25h1.5v-1.5A1.25 1.25 0 0 1 7 2ZM2 11h20v8.6a2.4 2.4 0 0 1-2.4 2.4H4.4A2.4 2.4 0 0 1 2 19.6Zm4 2.5v2.7h2.7v-2.7Zm4.65 0v2.7h2.7v-2.7Zm4.65 0v2.7H18v-2.7ZM6 18v2h2.7v-2Zm4.65 0v2h2.7v-2Z', 'evenodd', '');
const SolidAcademicYearIcon = solidIcon('rf-layers.png', 'M12 2.3 22 7.1 12 12 2 7.1ZM2 15.1l10 5 10-5v2.6l-10 5-10-5Z', 'evenodd', 'M2 9.8l10 5 10-5v2.6l-10 5-10-5Z');
const SolidSearchIcon = solidIcon('rf-search.png', 'M10.3 2.2a8.1 8.1 0 1 0 4.9 14.56l4.7 4.7a1.4 1.4 0 0 0 1.98-1.98l-4.7-4.7A8.1 8.1 0 0 0 10.3 2.2Zm0 3a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Z', 'evenodd', '');
const SolidSlidersIcon = solidIcon('rf-sliders.png', 'M3 5.6h4.8v2.2H3a1.1 1.1 0 0 1 0-2.2Zm10.4 0H21a1.1 1.1 0 0 1 0 2.2h-7.6ZM3 11h10.8v2.2H3A1.1 1.1 0 0 1 3 11Zm16.4 0H21a1.1 1.1 0 0 1 0 2.2h-1.6ZM3 16.4h3.3v2.2H3a1.1 1.1 0 0 1 0-2.2Zm8.9 0H21a1.1 1.1 0 0 1 0 2.2h-9.1Z', 'evenodd', 'M10.6 3.7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm6 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-7.5 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
const SolidRefreshIcon = solidIcon('rf-refresh.png', 'M12 2.8a9.2 9.2 0 0 1 7.1 3.3V3.8h2.7v7h-7V8.1h2.8A6.5 6.5 0 0 0 5.6 10.5H2.85A9.2 9.2 0 0 1 12 2.8ZM21.15 13.5A9.2 9.2 0 0 1 4.9 17.9v2.3H2.2v-7h7v2.7H6.4a6.5 6.5 0 0 0 12-2.4Z', 'evenodd', '');
const SolidResetIcon = solidIcon('rf-reset.png', 'M12 3a9 9 0 1 1-8.8 10.9h2.8a6.2 6.2 0 1 0 .8-5.4h3v2.7H2.8v-7h2.7v2.1A9 9 0 0 1 12 3Zm-1.2 4.7h2.4v4l2.6 1.8-1.4 2-3.6-2.5Z', 'evenodd', '');
const SolidCloseIcon = solidIcon('rf-close.png', 'M5.2 3.5 12 10.3l6.8-6.8 1.7 1.7L13.7 12l6.8 6.8-1.7 1.7-6.8-6.8-6.8 6.8-1.7-1.7 6.8-6.8-6.8-6.8Z', 'evenodd', '');
const SolidArrowUpRightIcon = solidIcon('rf-arrow-up-right.png', 'M6 3h13a2 2 0 0 1 2 2v13a1.5 1.5 0 1 1-3 0V8.12L5.6 20.5 3.5 18.4 15.88 6H6a1.5 1.5 0 0 1 0-3Z', 'evenodd', '');
const SolidActiveIcon = solidIcon('rf-status-active.png', 'M12 2.3a9.7 9.7 0 1 0 0 19.4 9.7 9.7 0 0 0 0-19.4Zm0 3a6.7 6.7 0 1 1 0 13.4 6.7 6.7 0 0 1 0-13.4Z', 'evenodd', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z');
const SolidInactiveIcon = solidIcon('rf-status-inactive.png', 'M12 2.3a9.7 9.7 0 1 0 0 19.4 9.7 9.7 0 0 0 0-19.4Zm0 3a6.7 6.7 0 1 1 0 13.4 6.7 6.7 0 0 1 0-13.4Z', 'evenodd', 'M8 10.7h8a1.3 1.3 0 1 1 0 2.6H8a1.3 1.3 0 0 1 0-2.6Z');
const SolidPendingIcon = solidIcon('rf-status-pending.png', 'M5 2.3h14a1.35 1.35 0 1 1 0 2.7h-.5v2a6.4 6.4 0 0 1-3.2 5.7 6.4 6.4 0 0 1 3.2 5.7v.6h.5a1.35 1.35 0 1 1 0 2.7H5a1.35 1.35 0 1 1 0-2.7h.5v-.6a6.4 6.4 0 0 1 3.2-5.7A6.4 6.4 0 0 1 5.5 7V5H5a1.35 1.35 0 1 1 0-2.7Zm3.2 2.7v2c0 2.1 1.4 3.2 3.8 4.7 2.4-1.5 3.8-2.6 3.8-4.7V5Zm3.8 9c-2.4 1.5-3.8 2.7-3.8 4.4v.6h7.6v-.6c0-1.7-1.4-2.9-3.8-4.4Z', 'evenodd', 'M9.2 7h5.6c-.25 1.3-1.2 2.15-2.8 3.15C10.4 9.15 9.45 8.3 9.2 7Z');
const SolidDeclinedIcon = solidIcon('rf-status-declined.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2ZM8.65 6.9 12 10.25l3.35-3.35 1.75 1.75L13.75 12l3.35 3.35-1.75 1.75L12 13.75 8.65 17.1 6.9 15.35 10.25 12 6.9 8.65Z', 'evenodd', '');
const SolidSubmittedIcon = solidIcon('rf-status-submitted.png', 'M21.7 2.4 2.1 10.5c-1.2.48-1.1 1.8.2 2.05l6.6 1.45 9-7.7-6.7 9.5 1.6 5.3c.32 1.05 1.55 1.1 2 .08l8-17.3c.47-1.08-.14-1.93-1.1-1.48Z', 'evenodd', 'M9 14.5 8.7 20l3.1-3.5Z');
const SolidWarningIcon = solidIcon('rf-expired-warning.png', 'M10.2 3.45a2.08 2.08 0 0 1 3.6 0l9.05 15.7A1.95 1.95 0 0 1 21.16 22H2.84a1.95 1.95 0 0 1-1.69-2.85Zm.45 5.9v4.4a1.35 1.35 0 1 0 2.7 0v-4.4a1.35 1.35 0 1 0-2.7 0Zm1.35 6.8a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Z', 'evenodd', '');
const SolidEditIcon = solidIcon('rf-edit.png', 'M14.8 4.25 19.75 9.2 8.1 20.85 2.45 21.55l.7-5.65ZM17 2.05a1.6 1.6 0 0 1 2.25 0l2.7 2.7a1.6 1.6 0 0 1 0 2.25l-1 1-5-5Z', 'evenodd', 'M4.6 16.2 13.9 6.9l1.2 1.2-9.3 9.3Z');
const SolidChevronDownIcon = solidIcon('rf-chevron-down.png', 'M4.1 7.3a1.5 1.5 0 0 1 2.12 0L12 13.08l5.78-5.78a1.5 1.5 0 1 1 2.12 2.12l-6.84 6.84a1.5 1.5 0 0 1-2.12 0L4.1 9.42a1.5 1.5 0 0 1 0-2.12Z', 'evenodd', '');
const SolidCheckIcon = solidIcon('rf-check.png', 'M20.6 5.5a1.55 1.55 0 0 1 .1 2.2L10.3 19a1.55 1.55 0 0 1-2.25.05L3.3 14.3a1.55 1.55 0 1 1 2.2-2.2l3.6 3.6 9.3-10.1a1.55 1.55 0 0 1 2.2-.1Z', 'evenodd', '');
const SolidArchiveIcon = solidIcon('rf-archive.png', 'M3.4 9.6h17.2v10a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2Zm5.1 3.2a1.25 1.25 0 1 0 0 2.5h7a1.25 1.25 0 1 0 0-2.5Z', 'evenodd', 'M3.2 2.8h17.6A2.2 2.2 0 0 1 23 5v2.8H1V5a2.2 2.2 0 0 1 2.2-2.2Z');
const SolidReviewIcon = solidIcon('rf-review.png', 'M5.05 4H8v3h8V4h2.95A2.05 2.05 0 0 1 21 6.05v13.9A2.05 2.05 0 0 1 18.95 22H5.05A2.05 2.05 0 0 1 3 19.95V6.05A2.05 2.05 0 0 1 5.05 4Zm2.25 8.3v2h2v-2Zm4.1 0v2h5.3v-2Zm-4.1 4.2v2h2v-2Zm4.1 0v2h5.3v-2Z', 'evenodd', 'M9 2h6a1.3 1.3 0 0 1 1.3 1.3V6H7.7V3.3A1.3 1.3 0 0 1 9 2Z');

/* -------------------------------------------------------
   Surface Tokens
------------------------------------------------------- */

const card =
  'groups-card min-w-0 bg-white dark:bg-zinc-900';

const muted = 'text-zinc-500 dark:text-zinc-400';
const iconBox =
  'groups-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700/80 dark:text-zinc-300';

const buttonBase =
  'groups-control inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const actionButton = cn(
  buttonBase,
  'groups-open-action',
);
const neutralButton = cn(buttonBase, 'groups-neutral-action');

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Groups' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

const groupRingSegments = [
  { key: 'other', label: 'Other', stroke: 'stroke-zinc-400 dark:stroke-zinc-500', dot: 'bg-zinc-400 dark:bg-zinc-500' },
  { key: 'accepted', label: 'Accepted', stroke: 'stroke-emerald-600 dark:stroke-emerald-400', dot: 'bg-emerald-600 dark:bg-emerald-400' },
  { key: 'rejected', label: 'Rejected', stroke: 'stroke-rose-600 dark:stroke-rose-400', dot: 'bg-rose-600 dark:bg-rose-400' },
];

function getSafeGroupRingCounts(counts = {}) {
  const count = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0;
  };
  const total = count(counts?.total);
  const accepted = Math.min(total, count(counts?.accepted));
  const rejected = Math.min(total - accepted, count(counts?.rejected));
  return { total, accepted, rejected, other: total - accepted - rejected };
}

function ProgressRing({ counts }) {
  const { total, accepted, rejected, other } = getSafeGroupRingCounts(counts);
  const segments = { accepted, rejected, other };
  const acceptedPercent = total > 0 ? Math.round(accepted / total * 100) : 0;
  let offset = 0;

  return (
    <div
      className="relative h-16 w-16 shrink-0"
      role="img"
      aria-label={groupRingSegments.map(({ key, label }) => `${label}: ${segments[key]}`).join(', ')}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="none" strokeWidth="6" className="stroke-zinc-200 dark:stroke-zinc-700" />
        {groupRingSegments.map(({ key, stroke }) => {
          if (total <= 0) return null;
          const ratio = segments[key] / total;
          const portion = Number.isFinite(ratio) ? Math.max(0, Math.min(100 - offset, ratio * 100)) : 0;
          if (!(portion > 0)) return null;
          const start = Number.isFinite(offset) ? offset : 0;
          offset = Math.min(100, start + portion);
          return (
            <circle
              key={key}
              cx="32" cy="32" r="27" fill="none" pathLength="100" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={`${portion} ${100 - portion}`}
              strokeDashoffset={-start}
              className={stroke}
            />
          );
        })}
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-bold tabular-nums text-zinc-950 dark:text-white" aria-hidden="true">
        {acceptedPercent}%
      </span>
    </div>
  );
}

/* -------------------------------------------------------
   Status & Field Helpers
------------------------------------------------------- */

const acceptedStatuses = ['approved', 'accepted', 'accepted_final', 'final_approved'];
const completedStatuses = ['completed', ...acceptedStatuses];
const inactiveStatuses = ['inactive', 'closed', 'rejected', 'cancelled', 'archived'];

function getGroups(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.groups)) return data.groups;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.groups)) return data.data.groups;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data?.items)) return data.data.items;
  return [];
}

async function loadStudentGroups() {
  const groups = getGroups(await api.listGroups());

  return Promise.all(
    groups.map(async (group) => {
      const groupId = getGroupId(group);
      const hasStatus = Object.hasOwn(group, 'submission_status');
      const status = getStatus(group);
      const needsResubmissionStatus =
        ['submitted', 'under_review', 'approval_requested'].includes(status) &&
        !Object.hasOwn(group, 'submission_resubmission_status');
      if (groupId == null || (hasStatus && !needsResubmissionStatus)) return group;

      try {
        const result = await api.getGroup(groupId);
        const submission = (result?.data ?? result)?.submission;
        const decision = submission?.faculty_review?.decision || submission?.review_status;
        const nextStatus = decision || (submission?.approval_requested_at ? 'approval_requested' : submission?.status);
        return {
          ...group,
          submission_status: nextStatus === 'draft' ? null : nextStatus || null,
          submission_project_title: nextStatus && nextStatus !== 'draft' ? submission?.project_title : null,
          submission_resubmission_status: submission?.resubmission_status || null,
        };
      } catch {
        return hasStatus ? group : { ...group, submission_status_unavailable: true };
      }
    }),
  );
}

function getGroupName(group) {
  return group.name || group.group_name || group.title || group.project_title || 'Untitled Group';
}
function getGroupId(group) {
  return group.id ?? group.group_id ?? group._id ?? null;
}
function getStatus(group) {
  return String(group.submission_status || group.status || group.state || 'active')
    .toLowerCase().trim().replace(/[\s-]+/g, '_');
}
function getGroupLifecycleStatus(group) {
  return String(group.status || group.state || 'active')
    .toLowerCase().trim().replace(/[\s-]+/g, '_');
}
function getSupervisor(group) {
  const faculty = group.faculty || group.supervisor || group.faculty_name || group.supervisor_name ||
    group.mentor || group.coordinator_name || group.faculty_details || group.assigned_faculty;
  if (typeof faculty === 'string') return faculty.trim() || 'Not assigned';
  return faculty?.full_name || faculty?.name || faculty?.display_name || faculty?.coordinator_name || faculty?.email || 'Not assigned';
}
function getBranch(group) {
  return group.branch || group.department || group.stream || group.discipline || '';
}
function getSemester(group) {
  const sem = group.semester ?? group.sem;
  if (sem === null || sem === undefined || sem === '') return null;
  return String(sem).replace(/^semester\s*/i, '').trim();
}
function getSession(group) {
  return group.session_year || group.academic_session || group.session || group.academicSession || '';
}
function getAcademicYear(group) {
  return group.academic_year || group.academicYear || group.year || '';
}
function getDeadline(group) {
  return group.submission_deadline || group.deadline || group.due_date || group.ends_at || group.end_date || null;
}
function getUpdatedAt(group) {
  return group.updated_at || group.updatedAt || group.modified_at || group.created_at || group.createdAt || null;
}
function isDeadlineExpired(deadline) {
  if (!deadline) return false;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return false;
  if (typeof deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(deadline)) date.setHours(23, 59, 59, 999);
  return date.getTime() < Date.now();
}
function getDeadlineInfo(group) {
  const deadline = getDeadline(group);
  if (!deadline) return null;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;

  if (isDeadlineExpired(deadline)) return { label: 'Expired', dateLabel: formatDate(deadline), tone: 'expired', expired: true };

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((dueDay - today) / 86400000);

  if (days === 0) return { label: 'Due today', dateLabel: formatDate(deadline), tone: 'today', expired: false };
  if (days === 1) return { label: 'Due tomorrow', dateLabel: formatDate(deadline), tone: 'soon', expired: false };

  return {
    label: days <= 7 ? `Due in ${days} days` : formatDate(deadline),
    dateLabel: days <= 7 ? formatDate(deadline) : null,
    tone: days <= 7 ? 'soon' : 'normal',
    expired: false,
  };
}

const deadlineToneText = {
  expired: 'text-rose-600 dark:text-rose-400',
  today: 'text-rose-600 dark:text-rose-400',
  soon: 'text-amber-600 dark:text-amber-400',
  normal: 'text-zinc-600 dark:text-zinc-300',
};

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

const groupStatusTones = {
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  gray: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400',
};

function groupStatusTone(status) {
  if (['expired', 'rejected', 'edit_declined', 'cancelled', 'declined'].includes(status)) return 'rose';
  if (['active', 'editing_available', ...completedStatuses].includes(status)) return 'green';
  if (['waiting_for_project_approval', 'waiting_for_resubmission_approval', 'pending', 'under_review', 'approval_requested'].includes(status)) return 'amber';
  if (['submitted', 'scheduled', 'in_progress'].includes(status)) return 'blue';
  return 'gray';
}

function StatusBadge({ status }) {
  const labels = {
    waiting_for_project_approval: 'Waiting for Project Approval',
    waiting_for_resubmission_approval: 'Waiting for Resubmit Approval',
    editing_available: 'Editing available',
    edit_declined: 'Edit request declined',
    not_submitted: 'Not Submitted',
    not_requested: 'Not Requested',
  };
  const label = labels[status] || (acceptedStatuses.includes(status) ? 'Accepted' : String(status || 'Not specified').split(/[_\s-]+/).filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
  return <span className={cn('inline-flex w-fit max-w-full items-center justify-center gap-1.5 rounded-full px-2.5 py-1 text-center text-xs font-semibold leading-4', groupStatusTones[groupStatusTone(status)])}>{status === 'submitted' && <SolidSubmittedIcon size={13} className="shrink-0" />}{status === 'expired' && <SolidWarningIcon size={13} className="shrink-0" />}{label}</span>;
}

function GroupMetricStrip({ items }) {
  return (
    <section className="groups-stats min-w-0" aria-label="Group statistics">
      <div className="groups-metric-surface min-w-0 max-w-full rounded-full">
        <div className="groups-metric-scroll rounded-[inherit] py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
          role="region" aria-label="Group statistics" tabIndex={0}>
          <dl className="groups-metric-track" style={{ '--metric-count': items.length }}>
            {items.map(({ label, value, hint, icon: MetricIcon, tone }) => {
              const filled = typeof value === 'number' && value > 0;
              return (
                <div key={label} className="groups-metric-cell flex min-h-[40px] items-center gap-3 whitespace-nowrap px-3.5 py-2 xl:px-5" title={hint}>
                  <dt className="flex min-w-0 flex-1 items-center gap-2.5">
                    <MetricIcon size={18} className={cn('shrink-0', filled ? tone : 'text-zinc-400 dark:text-zinc-500')} />
                    <span className={cn('text-sm font-medium leading-5',filled?'text-zinc-800 dark:text-zinc-200':muted)}>{label}</span>
                    {hint && <span className="sr-only"> — {hint}</span>}
                  </dt>
                  <dd className={cn('ml-auto shrink-0 text-right text-sm font-semibold tabular-nums xl:text-base',filled?'text-zinc-950 dark:text-white':muted)}>{value}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}

function InfoRow({ icon: IconComp, label, children, filled = true, tone = 'text-sky-600 dark:text-sky-400' }) {
  return (
    <div className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-3 py-1.5 text-sm">
      <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <IconComp size={15} className={cn('shrink-0',filled?tone:'text-zinc-400 dark:text-zinc-500')} />
        <span className="break-words">{label}</span>
      </span>
      <span className="min-w-0 break-words text-right text-xs font-semibold text-zinc-800 dark:text-zinc-100 sm:text-sm">{children}</span>
    </div>
  );
}

function SubmissionActions({ group, id, name, status, isExpired, groupPath, onRetry, retrying }) {
  const hasAcceptedSubmission = Boolean(group.submission_status) && acceptedStatuses.includes(status);
  const hasRejectedSubmission = Boolean(group.submission_status) && status === 'rejected';
  const hasSubmittedProject =
    Boolean(group.submission_status) && ['submitted', 'under_review', 'approval_requested'].includes(status);

  const revisionStatus = String(group.submission_resubmission_status || '').trim().toLowerCase();
  const resubmissionApproved = hasSubmittedProject && ['approved', 'accepted'].includes(revisionStatus);
  const resubmissionRejected = hasSubmittedProject && revisionStatus === 'rejected';
  const awaitingEditApproval = hasSubmittedProject && ['pending', 'requested', 'resubmission_requested'].includes(revisionStatus);
  const awaitingProjectReview = hasSubmittedProject && ['approval_requested', 'under_review'].includes(status);

  if (hasAcceptedSubmission || hasRejectedSubmission || hasSubmittedProject) {
    const canRequestApproval =
      hasSubmittedProject &&
      !awaitingProjectReview &&
      !awaitingEditApproval &&
      !resubmissionApproved &&
      !resubmissionRejected;

    const statusChip = (
      <span
        className={cn(
          'inline-flex h-11 w-full min-w-0 select-none items-center justify-center gap-2 rounded-full px-3.5 text-xs font-semibold sm:px-4 sm:text-sm',
          groupStatusTones[hasAcceptedSubmission ? 'green' : hasRejectedSubmission ? 'rose' : 'blue'],
        )}
      >
        {hasAcceptedSubmission ? <SolidCheckCircleIcon size={15} className="shrink-0" /> : hasRejectedSubmission ? <SolidDeclinedIcon size={15} className="shrink-0" /> : <SolidSubmittedIcon size={15} className="shrink-0" />}
        <span>
          {hasAcceptedSubmission ? 'Accepted' : hasRejectedSubmission ? 'Rejected' : 'Submitted'}
        </span>
      </span>
    );

    if (id == null) return statusChip;

    return (
      <div className="min-w-0 space-y-2">
        <div className="groups-submission-buttons items-center">
          {statusChip}
          <Link
            to={groupPath}
            aria-label={`View submission for ${name}`}
            className={cn(actionButton, 'min-h-11 w-full min-w-0 px-2.5 py-2 text-center text-xs leading-tight')}
          >
            <span>View Submission</span>
            <SolidArrowUpRightIcon size={15} className="shrink-0" />
          </Link>
        </div>

        {canRequestApproval && (
          <Link
            to={`${groupPath}#request-approval`}
            className={cn(neutralButton, "h-10 w-full min-w-0 px-3 py-2 text-center leading-tight")}
          >
            <SolidReviewIcon size={15} className="shrink-0" />
            <span>Request for Approval</span>
          </Link>
        )}
      </div>
    );
  }

  if (group.submission_status_unavailable) {
    return (
      <button type="button" onClick={onRetry} disabled={retrying} aria-busy={retrying} className={cn(neutralButton, 'h-11 w-full min-w-0 whitespace-nowrap')}>
        {retrying ? <RunningRabbit size={26} running/> : <SolidRefreshIcon size={16} className="shrink-0" />}
        <span>{retrying ? 'Retrying…' : 'Retry status'}</span>
      </button>
    );
  }

  if (isExpired) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex h-11 w-full min-w-0 cursor-not-allowed select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-rose-50 px-4 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
      >
        <SolidWarningIcon size={16} className="shrink-0" />
        <span>Expired</span>
      </span>
    );
  }

  if (id !== null) {
    return (
      <Link to={groupPath} aria-label={`Open group ${name}`} className={cn(actionButton, 'h-11 w-full min-w-0 whitespace-nowrap')}>
        <span>Open Group</span>
        <SolidArrowUpRightIcon size={15} className="shrink-0" />
      </Link>
    );
  }

  return (
    <span className="inline-flex h-11 w-full min-w-0 cursor-not-allowed select-none items-center justify-center whitespace-nowrap rounded-full border border-zinc-200 px-4 text-sm font-semibold text-zinc-400 dark:border-zinc-700 dark:text-zinc-500">
      <span>Open Group</span>
    </span>
  );
}

function GroupCard({ group, retrying, view }) {
  const id = getGroupId(group);
  const queryClient = useQueryClient();
  const name = getGroupName(group);
  const status = getStatus(group);
  const groupLifecycle = getGroupLifecycleStatus(group);
  const supervisor = getSupervisor(group);
  const deadline = getDeadlineInfo(group);
  const updatedAt = getUpdatedAt(group);
  const branch = getBranch(group);
  const semester = getSemester(group);
  const session = getSession(group);
  const academicYear = getAcademicYear(group);

  const isExpired = deadline?.expired === true;
  const isGroupClosed = ['closed', 'archived', 'cancelled', 'inactive'].includes(groupLifecycle);
  const isGroupActive = !isExpired && !isGroupClosed;

  const hasAcceptedSubmission = Boolean(group.submission_status) && acceptedStatuses.includes(status);
  const hasRejectedSubmission = Boolean(group.submission_status) && status === 'rejected';
  const hasSubmittedProject =
    Boolean(group.submission_status) && ['submitted', 'under_review', 'approval_requested'].includes(status);

  const revisionStatus = String(group.submission_resubmission_status || '').trim().toLowerCase();
  const resubmissionApproved = hasSubmittedProject && ['approved', 'accepted'].includes(revisionStatus);
  const resubmissionRejected = hasSubmittedProject && revisionStatus === 'rejected';
  const awaitingEditApproval = hasSubmittedProject && ['pending', 'requested', 'resubmission_requested'].includes(revisionStatus);

  // Top card badge: sirf group ka status (Active / Expired / Closed)
  const headerBadgeStatus = isExpired
    ? 'expired'
    : isGroupActive
    ? 'active'
    : groupLifecycle;

  const finalApprovalStatus = group.submission_status_unavailable
    ? 'unavailable'
    : hasAcceptedSubmission ? 'accepted'
    : hasRejectedSubmission ? 'rejected'
    : hasSubmittedProject ? 'waiting_for_project_approval'
    : 'not_submitted';

  const showResubmissionApproval = !hasAcceptedSubmission;
  const editApprovalStatus = group.submission_status_unavailable
    ? 'unavailable'
    : awaitingEditApproval ? 'waiting_for_resubmission_approval'
    : resubmissionApproved ? 'editing_available'
    : resubmissionRejected ? 'edit_declined'
    : 'not_requested';

  const groupPath = `/app/groups/${encodeURIComponent(id)}`;
  const description = group.description || group.short_description || group.project_description || '';

  const actions = <SubmissionActions group={group} id={id} name={name} status={status} isExpired={isExpired} groupPath={groupPath} retrying={retrying} onRetry={() => queryClient.invalidateQueries({ queryKey: ['student-groups'] })} />;
  const folder = <span className={cn(iconBox, 'h-11 w-11', groupStatusTones[groupStatusTone(headerBadgeStatus)])}><SolidGroupsIcon size={21}/></span>;
  const title = <div className="min-w-0 flex-1"><h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white">{name}</h3><p className={cn('mt-0.5 truncate text-xs',muted)}>{description || supervisor}</p></div>;
  const approvals = <><StatusBadge status={finalApprovalStatus}/>{showResubmissionApproval && editApprovalStatus !== 'not_requested' && <StatusBadge status={editApprovalStatus}/>}</>;
  if (view === 'list') return (
    <article className={cn(card, 'groups-result-row flex flex-col gap-2.5 lg:flex-row lg:items-center')}>
      <div className="flex min-w-0 flex-1 items-center gap-4">{folder}{title}</div>
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:justify-end">
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={headerBadgeStatus}/>{approvals}</div>
        <span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><SolidCalendarIcon size={13} className={deadline ? "text-amber-600 dark:text-amber-400" : "text-zinc-400 dark:text-zinc-500"}/>{deadline?.dateLabel || deadline?.label || 'No deadline'}</span>
        <div className="groups-row-actions border-t border-zinc-100 pt-2 dark:border-zinc-800 lg:border-0 lg:pt-0">{actions}</div>
      </div>
    </article>
  );
  return (
    <article className={cn(card, 'groups-detail-card flex min-w-0 flex-col overflow-hidden')}>
      <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">{folder}<h3 className="break-words text-base font-bold text-zinc-950 dark:text-white">{name}</h3></div>
        <SolidArrowUpRightIcon size={17} className="mt-1 shrink-0 text-zinc-400"/>
      </div>
      <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={headerBadgeStatus}/></div>
        {description && <p className={cn('mt-3 line-clamp-3 break-words text-sm leading-6',muted)}>{description}</p>}
        <div className="mt-3.5 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
          <InfoRow icon={SolidSupervisorIcon} label="Supervisor" tone="text-violet-600 dark:text-violet-400" filled={supervisor !== 'Not assigned'}>{supervisor}</InfoRow>
          {branch && <InfoRow icon={SolidBookIcon} label="Branch" tone="text-orange-600 dark:text-orange-400">{branch}</InfoRow>}
          {semester && <InfoRow icon={SolidGraduationIcon} label="Semester" tone="text-indigo-600 dark:text-indigo-400">{semester}</InfoRow>}
          {session && <InfoRow icon={SolidSessionIcon} label="Session" tone="text-sky-600 dark:text-sky-400">{session}</InfoRow>}
          {academicYear && <InfoRow icon={SolidAcademicYearIcon} label="Academic year" tone="text-teal-600 dark:text-teal-400">{academicYear}</InfoRow>}
          <InfoRow icon={SolidCalendarIcon} label="Deadline" tone="text-amber-600 dark:text-amber-400" filled={!!deadline}>{deadline?.dateLabel || deadline?.label || 'No deadline set'} {deadline && deadline.dateLabel && <span className={cn("ml-1", deadlineToneText[deadline.tone])}>{deadline.label}</span>}</InfoRow>
          {updatedAt && <InfoRow icon={SolidClockIcon} label="Updated" tone="text-cyan-600 dark:text-cyan-400">{formatDate(updatedAt)}</InfoRow>}
          <InfoRow icon={SolidShieldCheckIcon} label="Final approval" filled={!group.submission_status_unavailable && finalApprovalStatus !== 'not_submitted'} tone={finalApprovalStatus === 'rejected' ? 'text-rose-600 dark:text-rose-400' : finalApprovalStatus === 'accepted' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}><StatusBadge status={finalApprovalStatus}/></InfoRow>
          {showResubmissionApproval && <InfoRow icon={SolidReviewIcon} label="Resubmission" filled={editApprovalStatus !== 'not_requested' && editApprovalStatus !== 'unavailable'} tone="text-purple-600 dark:text-purple-400"><StatusBadge status={editApprovalStatus}/></InfoRow>}
        </div>
      </div>
      <footer className="mt-auto min-h-16 shrink-0 border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60 sm:px-5">{actions}</footer>
    </article>
  );
}

function EmptyState({ filtered, onClear }) {
  return (
    <div className={cn(card, 'border-dashed px-5 py-14 text-center sm:py-16')}>
      <div className={cn(iconBox, 'mx-auto h-14 w-14')}>
        {filtered ? <SolidSearchIcon size={24} /> : <SolidGroupsIcon size={24} />}
      </div>
      <h3 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
        {filtered ? 'No groups match your filters' : 'No groups assigned yet'}
      </h3>
      <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
        {filtered ? 'Try another search term or change the status filter.' : 'Groups assigned to you by your faculty will appear here.'}
      </p>
      {filtered && (
        <button type="button" onClick={onClear} className={cn(neutralButton, 'mt-5')}>
          <SolidResetIcon size={16} />
          <span>Clear filters</span>
        </button>
      )}
    </div>
  );
}

function GroupSkeleton({ pageRef }) {
  const ghost = 'rounded-full bg-zinc-200/80 dark:bg-zinc-700/65 motion-safe:animate-pulse';
  return (
    <div ref={pageRef} className="student-groups w-full min-w-0 pb-6 sm:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents"><StudentGroupBreadcrumb /></div>
      <div className="groups-loading-content flex min-w-0 flex-col gap-3.5 sm:gap-5">
        <div aria-hidden="true" className={cn(card, 'shrink-0 overflow-hidden')}>
          <div className="flex items-center gap-3 border-b border-zinc-100 p-4 dark:border-zinc-700/60 sm:p-5">
            <div className={cn(ghost, 'h-11 w-11 shrink-0')} />
            <div className="min-w-0 flex-1 space-y-2"><div className={cn(ghost, 'h-3 w-3/4 max-w-[190px]')} /><div className={cn(ghost, 'h-2.5 w-2/5 max-w-[120px]')} /></div>
            <div className={cn(ghost, 'h-6 w-6 shrink-0')} />
          </div>
          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex gap-2"><div className={cn(ghost, 'h-6 w-20')} /><div className={cn(ghost, 'h-6 w-24')} /></div>
            <div className={cn(ghost, 'h-2.5 w-full')} /><div className={cn(ghost, 'h-2.5 w-2/3')} /><div className={cn(ghost, 'h-2 w-full')} />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-zinc-100 bg-zinc-50/70 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/30"><div className={cn(ghost, 'h-8 w-1/3 max-w-[130px]')} /><div className={cn(ghost, 'h-8 w-24')} /></div>
        </div>
        <div role="status" className={cn(card, 'flex h-[clamp(160px,calc(100dvh_-_29rem),320px)] shrink-0 flex-col items-center justify-center gap-3 px-4 py-6 text-zinc-600 dark:text-zinc-200 sm:h-[clamp(180px,calc(100dvh_-_30rem),340px)]')}>
          <span className="inline-flex h-16 w-20 items-center justify-center"><RunningRabbit size={64} running /></span>
          <p className="text-center text-sm font-semibold">Loading groups…</p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

export default function StudentGroupsPage() {
  const pageRef = useRef(null);
  const filterMenuRef = useRef(null);
  const [search, setSearch] = useState('');
  const [view, setView] = useState('list');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const limit = view === 'cards' ? 3 : 6;
  const [filter, setFilter] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [revealingGroups, setRevealingGroups] = useState(false);
  const revealTimer = useRef(null);
  const pagerRef = useRef(null);
  const collapsingRef = useRef(false);
  const busyRef = useRef(false);

  useEffect(() => {
    setShowAllGroups(false);
    setRevealingGroups(false);
    busyRef.current = false;
    collapsingRef.current = false;
    return () => window.clearTimeout(revealTimer.current);
  }, [search, filter, view]);

  function toggleGroups() {
    if (revealingGroups || busyRef.current) return;
    if (showAllGroups) {
      collapsingRef.current = true;
      setShowAllGroups(false);
      return;
    }
    busyRef.current = true;
    setRevealingGroups(true);
    revealTimer.current = window.setTimeout(() => {
      busyRef.current = false;
      setShowAllGroups(true);
      setRevealingGroups(false);
    }, 350);
  }

  useLayoutEffect(() => {
    if (!collapsingRef.current || showAllGroups) return;
    collapsingRef.current = false;
    pagerRef.current?.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    pagerRef.current?.querySelector('button')?.focus({preventScroll:true});
  }, [showAllGroups]);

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

  /* Close filter popover on outside click or Escape */
  useEffect(() => {
    if (!filterOpen) return;
    function handleOutside(e) {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setFilterOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [filterOpen]);

  /* Manual refresh and reconnect; no polling or window-focus refetch. */
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['student-groups'],
    queryFn: loadStudentGroups,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchInterval: false,
    refetchIntervalInBackground: false,
  });

  const handleManualRefresh = async () => {
    await refetch({ cancelRefetch: false });
  };

  const groups = useMemo(() => getGroups(data), [data]);

  const stats = useMemo(() => {
    const result = { total: groups.length, active: 0, completed: 0, inactive: 0, accepted: 0, rejected: 0 };
    groups.forEach((group) => {
      const status = getStatus(group);
      const expired = isDeadlineExpired(getDeadline(group));
      if (acceptedStatuses.includes(status)) result.accepted += 1;
      if (status === 'rejected') result.rejected += 1;
      if (completedStatuses.includes(status)) result.completed += 1;
      if (!expired && !inactiveStatuses.includes(getGroupLifecycleStatus(group))) result.active += 1;
      else if (inactiveStatuses.includes(status) || expired) result.inactive += 1;
    });
    return result;
  }, [groups]);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    return groups.filter((group) => {
      const name = getGroupName(group).toLowerCase();
      const id = String(getGroupId(group) ?? '').toLowerCase();
      const supervisor = getSupervisor(group).toLowerCase();
      const status = getStatus(group);
      const expired = isDeadlineExpired(getDeadline(group));
      const isGroupActive = !expired && !inactiveStatuses.includes(getGroupLifecycleStatus(group));
      const matchesSearch = !query || name.includes(query) || id.includes(query) || supervisor.includes(query);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && isGroupActive) ||
        (filter === 'completed' && completedStatuses.includes(status));
      return matchesSearch && matchesFilter;
    });
  }, [groups, search, filter]);

  const hasFilters = Boolean(search.trim()) || filter !== 'all';

  function clearFilters() {
    setSearch('');
    setFilter('all');
    setFilterOpen(false);
  }

  if (isLoading) return <GroupSkeleton pageRef={pageRef} />;

  const dash = Boolean(isError);

  return (
    <div ref={pageRef} className="student-groups w-full min-w-0 space-y-3.5 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb />
      </div>

      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11 text-sky-600 dark:text-sky-400')}>
              <SolidGroupsIcon size={19} />
            </span>
            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">My Groups</h1>
              <p className={cn('mt-0.5 max-w-2xl text-sm leading-5', muted)}>View your assigned groups, supervisors, members and project deadlines.</p>
            </div>
          </div>
          <RabbitRefreshButton refreshing={isFetching} onClick={handleManualRefresh} size={30} aria-label="Refresh groups"
            className={cn(neutralButton, 'min-h-11 w-full shrink-0 px-4 text-sm sm:w-auto')} />
        </div>
      </section>

      {/* Error */}
      {isError && (
        <div className={cn(card, 'flex items-start gap-3 border-rose-200 p-4 text-sm dark:border-rose-500/30')}>
          <span className={cn(iconBox, 'h-10 w-10 text-rose-600 dark:text-rose-400')}>
            <SolidAlertCircleIcon size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-zinc-950 dark:text-white">Unable to load your groups</p>
            <p className={cn('mt-1', muted)}>{error?.message || 'Something went wrong while loading groups.'}</p>
            <button type="button" onClick={handleManualRefresh} disabled={isFetching} aria-busy={isFetching} className={cn(neutralButton, 'mt-3 min-h-9 px-4 text-xs')}>
              {isFetching ? <RunningRabbit size={26} running/> : <SolidResetIcon size={14} className="shrink-0" />}
              <span>{isFetching ? 'Retrying…' : 'Try again'}</span>
            </button>
          </div>
        </div>
      )}

      <GroupMetricStrip items={[
        { label: 'Total groups', value: dash ? '—' : stats.total, hint: 'Groups assigned to you', icon: SolidGroupsIcon, tone: 'text-sky-600 dark:text-sky-400' },
        { label: 'Active groups', value: dash ? '—' : stats.active, hint: 'Currently open before deadline', icon: SolidActiveIcon, tone: 'text-emerald-600 dark:text-emerald-400' },
        { label: 'Completed', value: dash ? '—' : stats.completed, hint: 'Completed or accepted', icon: SolidCheckCircleIcon, tone: 'text-emerald-600 dark:text-emerald-400' },
      ]} />

      {/* Compact meeting-style search and filter toolbar */}
      <section ref={filterMenuRef} aria-label="Find a group" className={cn(card, 'relative z-20 !rounded-[24px] p-2.5 md:!rounded-full')}>
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 focus-within:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800">
            <SolidSearchIcon size={16} className={cn('shrink-0', search.trim() ? 'text-sky-600 dark:text-sky-400' : 'text-zinc-500 dark:text-zinc-400')} />
            <input type="search" aria-label="Search groups" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search groups..." className="h-full min-w-0 flex-1 text-sm text-zinc-950 placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500 [&::-webkit-search-cancel-button]:hidden" />
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-zinc-500"><SolidCloseIcon size={14}/></button>}
          </div>
          <button type="button" onClick={() => setFilterOpen(v => !v)} aria-expanded={filterOpen} aria-controls="groups-filter-panel" className={cn(buttonBase, 'h-11 shrink-0 gap-1.5 border border-zinc-200 bg-zinc-50 px-3 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:px-4', (filterOpen || filter !== 'all') && 'border-zinc-400 bg-zinc-100 dark:border-zinc-500 dark:bg-zinc-700')}>
            <SolidSlidersIcon size={15}/><span>{filter === 'all' ? 'Filter' : 'Filtered'}</span><SolidChevronDownIcon size={13} className={cn('transition-transform duration-300', filterOpen && 'rotate-180')}/>
          </button>
        </div>
        <div id="groups-filter-panel" aria-hidden={!filterOpen} className={cn('absolute right-3 top-full z-30 mt-1.5 w-64 max-w-[calc(100vw_-_2.75rem)] origin-top-right rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg transition-[opacity,transform,visibility] duration-300 ease-out dark:border-zinc-700 dark:bg-zinc-900 motion-reduce:transition-none', filterOpen ? 'visible scale-100 opacity-100' : 'invisible pointer-events-none scale-95 opacity-0')}>
          <div className="flex items-center justify-between px-2"><span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Filter groups</span><button type="button" onClick={() => setFilterOpen(false)} aria-label="Close filters" className="grid h-8 w-8 place-items-center rounded-full text-zinc-500"><SolidCloseIcon size={14}/></button></div>
          <p className="px-2.5 py-1 text-[11px] font-semibold text-zinc-500">Status</p>
          {FILTER_OPTIONS.map(option => {
            const selected = filter === option.value;
            const count = option.value === 'all' ? stats.total : option.value === 'active' ? stats.active : stats.completed;
            const Icon = option.value === 'all' ? SolidGroupsIcon : option.value === 'active' ? SolidActiveIcon : SolidCheckCircleIcon;
            return <button key={option.value} type="button" aria-pressed={selected} onClick={() => { setFilter(option.value); setFilterOpen(false); }} className={cn('flex min-h-10 w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors', selected ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70')}><Icon size={16} className={count ? option.value === 'all' ? 'text-sky-600 dark:text-sky-400' : 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400'}/><span className="flex-1">{option.label}</span><span className="tabular-nums text-zinc-500">{count}</span><span className="inline-flex w-4 justify-center">{selected && <SolidCheckCircleIcon size={13} className="text-emerald-600 dark:text-emerald-400"/>}</span></button>;
          })}
        </div>
      </section>

      {/* Groups List */}
      <section className="min-w-0 space-y-3" aria-labelledby="your-groups-heading">
        <div className="groups-results-header flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className={cn(iconBox, 'hidden h-9 w-9 sm:inline-flex')}><SolidGroupsIcon size={18} className="text-sky-600 dark:text-sky-400" /></span>
          <div>
            <h2 id="your-groups-heading" className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">Your groups</h2><p className={cn('text-xs',muted)} aria-live="polite">Showing {Math.min(filteredGroups.length,showAllGroups ? filteredGroups.length : limit)} of {filteredGroups.length} groups</p>
          </div>
        </div>

        <div className="flex shrink-0 justify-end"><div className="inline-flex rounded-full bg-zinc-100 p-1 dark:bg-zinc-800">{['list','cards'].map(mode => <button key={mode} type="button" aria-pressed={view===mode} onClick={()=>setView(mode)} className={cn('inline-flex items-center gap-2 rounded-full px-2.5 py-2 text-xs font-semibold sm:px-4',view===mode?'bg-white text-zinc-950 dark:bg-zinc-900 dark:text-white':muted)}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{mode==='list'?<path d="M3 4h18v4H3zm0 6h18v4H3zm0 6h18v4H3z"/>:<path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z"/>}</svg>{mode==='list'?'List':'Cards'}</button>)}</div></div>
        </div>
        {!isError && filteredGroups.length === 0 ? (
          <EmptyState filtered={hasFilters} onClear={clearFilters} />
        ) : !isError ? (
          <div className={view === 'cards' ? 'groups-grid' : 'groups-list'}>
            {filteredGroups.slice(0, showAllGroups ? undefined : limit).map((group, index) => (
              <GroupCard key={getGroupId(group) ?? index} group={group} retrying={isFetching} view={view} />
            ))}
          </div>
        ) : null}
        {!isError && filteredGroups.length > limit && (
          <div ref={pagerRef} className="groups-pager">
            <button type="button" onClick={toggleGroups} disabled={revealingGroups}
              aria-expanded={showAllGroups} aria-busy={revealingGroups}
              className={neutralButton}>
              <span className="groups-pager-icon">{revealingGroups ? <RunningRabbit size={26} running/> : <SolidChevronDownIcon size={14} className={cn('transition-transform duration-300 motion-reduce:transition-none',showAllGroups && 'rotate-180')}/>}</span>
              <span>{showAllGroups ? 'View less' : 'View more'}</span>
            </button>
          </div>
        )}
      </section>

      {/* Completion summary — desktop only. */}
      {!dash && stats.total > 0 && (
        <section aria-label="Group completion" className={cn(card, 'p-4 sm:p-5')}><button type="button" aria-expanded={summaryOpen} onClick={()=>setSummaryOpen(v=>!v)} className="flex w-full items-center gap-3 text-left text-sm font-bold text-zinc-950 dark:text-white"><SolidReviewIcon size={20} className="text-sky-600"/><span className="flex-1">Status overview</span><SolidChevronDownIcon className={cn('transition-transform duration-300',summaryOpen&&'rotate-180')}/></button><div className="groups-summary" data-open={summaryOpen}><div><div className="flex items-center gap-4 pt-4">
          <ProgressRing counts={stats} />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-white sm:text-base">Group completion</h2>
            <p className={cn('mt-0.5 text-xs sm:mt-1 sm:text-sm', muted)}>
              {stats.accepted} of {stats.total} assigned groups accepted
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {groupRingSegments.map(({ key, label, dot }) => (
                <li key={key} className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', dot)} />
                  {label} <span className="font-bold tabular-nums">{key==='other'?Math.max(0,stats.total-stats.accepted-stats.rejected):stats[key]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div></div></div></section>
      )}
    </div>
  );
}