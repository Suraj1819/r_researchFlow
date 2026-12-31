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

  @media (max-width: 1023px) {
    .student-groups {
      padding-block-start: 0 !important;
    }
    .student-groups > .groups-loading-content {
      padding-block-start: 16px !important;
      box-sizing: border-box;
    }
  }

  .student-groups * { min-inline-size: 0; }

  .student-groups .groups-card { border-radius: 26px; }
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
  .groups-approval-row { display: flex; align-items: flex-start; flex-wrap: wrap; justify-content: space-between; gap: 6px; }
  .groups-submission-buttons { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @container group-card (min-width: 22rem) {
    .groups-submission-buttons { grid-template-columns: repeat(2,minmax(0, 1fr)); }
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
const SolidWarningIcon = solidIcon('rf-warning.png', 'M10.2 3.45a2.08 2.08 0 0 1 3.6 0l9.05 15.7A1.95 1.95 0 0 1 21.16 22H2.84a1.95 1.95 0 0 1-1.69-2.85Zm.45 5.9v4.4a1.35 1.35 0 1 0 2.7 0v-4.4a1.35 1.35 0 1 0-2.7 0Zm1.35 6.8a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Z', 'evenodd', '');
const SolidEditIcon = solidIcon('rf-edit.png', 'M14.8 4.25 19.75 9.2 8.1 20.85 2.45 21.55l.7-5.65ZM17 2.05a1.6 1.6 0 0 1 2.25 0l2.7 2.7a1.6 1.6 0 0 1 0 2.25l-1 1-5-5Z', 'evenodd', 'M4.6 16.2 13.9 6.9l1.2 1.2-9.3 9.3Z');
const SolidChevronDownIcon = solidIcon('rf-chevron-down.png', 'M4.1 7.3a1.5 1.5 0 0 1 2.12 0L12 13.08l5.78-5.78a1.5 1.5 0 1 1 2.12 2.12l-6.84 6.84a1.5 1.5 0 0 1-2.12 0L4.1 9.42a1.5 1.5 0 0 1 0-2.12Z', 'evenodd', '');
const SolidCheckIcon = solidIcon('rf-check.png', 'M20.6 5.5a1.55 1.55 0 0 1 .1 2.2L10.3 19a1.55 1.55 0 0 1-2.25.05L3.3 14.3a1.55 1.55 0 1 1 2.2-2.2l3.6 3.6 9.3-10.1a1.55 1.55 0 0 1 2.2-.1Z', 'evenodd', '');
const SolidArchiveIcon = solidIcon('rf-archive.png', 'M3.4 9.6h17.2v10a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2Zm5.1 3.2a1.25 1.25 0 1 0 0 2.5h7a1.25 1.25 0 1 0 0-2.5Z', 'evenodd', 'M3.2 2.8h17.6A2.2 2.2 0 0 1 23 5v2.8H1V5a2.2 2.2 0 0 1 2.2-2.2Z');
const SolidReviewIcon = solidIcon('rf-review.png', 'M5.05 4H8v3h8V4h2.95A2.05 2.05 0 0 1 21 6.05v13.9A2.05 2.05 0 0 1 18.95 22H5.05A2.05 2.05 0 0 1 3 19.95V6.05A2.05 2.05 0 0 1 5.05 4Zm2.25 8.3v2h2v-2Zm4.1 0v2h5.3v-2Zm-4.1 4.2v2h2v-2Zm4.1 0v2h5.3v-2Z', 'evenodd', 'M9 2h6a1.3 1.3 0 0 1 1.3 1.3V6H7.7V3.3A1.3 1.3 0 0 1 9 2Z');

/* -------------------------------------------------------
   Surface Tokens
------------------------------------------------------- */

const card =
  'groups-card min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[34px]';

const muted = 'text-zinc-500 dark:text-zinc-400';
const iconBox =
  'groups-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700/80 dark:text-zinc-300';

const buttonBase =
  'inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const actionButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]',
);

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

function ProgressRing({ counts }) {
  const segments = { accepted: counts.accepted, rejected: counts.rejected, other: Math.max(0, counts.total - counts.accepted - counts.rejected) };
  const total = counts.total;
  const acceptedPercent = total ? Math.round((counts.accepted / total) * 100) : 0;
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
          const portion = total ? (segments[key] * 100) / total : 0;
          const start = offset;
          offset += portion;
          if (!portion) return null;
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

function StatusBadge({ status }) {
  const needsAttention = ['expired', 'rejected', 'edit_declined'].includes(status);
  const waiting = ['waiting_for_project_approval', 'waiting_for_resubmission_approval'].includes(status);
  const completed = completedStatuses.includes(status);
  const inactive = inactiveStatuses.includes(status) || ['not_submitted', 'not_requested', 'unavailable'].includes(status);

  const labels = {
    waiting_for_project_approval: 'Waiting for Project Approval',
    waiting_for_resubmission_approval: 'Waiting for Resubmit Approval',
    editing_available: 'Editing available',
    edit_declined: 'Edit request declined',
    not_submitted: 'Not Submitted',
    not_requested: 'Not Requested',
  };

  const label =
    labels[status] ||
    (acceptedStatuses.includes(status)
      ? 'Accepted'
      : status.split(/[_\s-]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));

  const IconComp = status === 'expired' ? SolidWarningIcon
    : ['rejected', 'edit_declined', 'cancelled'].includes(status) ? SolidDeclinedIcon
    : waiting ? SolidPendingIcon
    : completed ? SolidCheckCircleIcon
    : status === 'archived' ? SolidArchiveIcon
    : status === 'unavailable' ? SolidAlertCircleIcon
    : inactive ? SolidInactiveIcon
    : status === 'editing_available' ? SolidEditIcon
    : status === 'active' ? SolidActiveIcon
    : SolidShieldCheckIcon;

  const badgeTone = needsAttention
    ? 'bg-rose-50/90 text-rose-700 ring-1 ring-inset ring-rose-200/70 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20'
    : waiting
    ? 'bg-amber-50/90 text-amber-800 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20'
    : completed
    ? 'bg-emerald-50/90 text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25'
    : inactive
    ? 'bg-zinc-100 text-zinc-600 dark:bg-zinc-700/70 dark:text-zinc-300'
    : 'bg-sky-50/90 text-sky-700 ring-1 ring-inset ring-sky-200/70 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20';

  const iconTone = needsAttention ? 'text-rose-600 dark:text-rose-400'
    : waiting ? 'text-amber-600 dark:text-amber-400'
    : completed ? 'text-emerald-600 dark:text-emerald-400'
    : inactive ? 'text-zinc-400 dark:text-zinc-400'
    : 'text-sky-600 dark:text-sky-400';

  return (
    <span className={cn('inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-snug', badgeTone)}>
      <IconComp size={13} className={cn('shrink-0', iconTone)} />
      <span className="min-w-0 break-words">{label}</span>
    </span>
  );
}

function GroupMetricStrip({ items }) {
  return (
    <section className="groups-stats min-w-0" aria-label="Group statistics">
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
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
    <div className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-3 py-2 text-sm">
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
          'inline-flex h-11 w-full min-w-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold sm:px-4 sm:text-sm',
          hasAcceptedSubmission
            ? 'border border-emerald-200/90 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300'
            : hasRejectedSubmission
            ? 'border border-rose-200/90 bg-rose-50/90 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300'
            : 'border border-sky-200/90 bg-sky-100/90 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/20 dark:text-sky-200',
        )}
      >
        {hasRejectedSubmission ? (
          <SolidDeclinedIcon size={16} className="shrink-0" />
        ) : hasAcceptedSubmission ? (
          <SolidCheckCircleIcon size={16} className="shrink-0" />
        ) : (
          <SolidSubmittedIcon size={16} className="shrink-0" />
        )}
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
            className="inline-flex h-10 w-full min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-zinc-200 bg-zinc-50 px-4 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/90 dark:text-zinc-200 dark:hover:bg-zinc-700/80"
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
      <button type="button" onClick={onRetry} disabled={retrying} className={cn(actionButton, 'h-11 w-full min-w-0 whitespace-nowrap')}>
        <SolidRefreshIcon size={16} className="shrink-0" />
        <span>{retrying ? 'Retrying…' : 'Retry status'}</span>
      </button>
    );
  }

  if (isExpired) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex h-11 w-full min-w-0 cursor-not-allowed select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-zinc-100 px-4 text-sm font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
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

function GroupCard({ group, retrying }) {
  const [showDetails, setShowDetails] = useState(false);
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

  return (
    <article className={cn(card, 'groups-detail-card flex h-full min-w-0 flex-col p-3.5 sm:p-5')}>
      <div className="groups-card-header">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11 bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300')}>
            <SolidGroupsIcon size={18} />
          </div>
          <h3 className="min-w-0 break-words text-sm font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-base">
            {name}
          </h3>
        </div>

        {/* Header Badge: sirf group ka status */}
        <div className="flex max-w-full flex-wrap items-center gap-1.5">
          <StatusBadge status={headerBadgeStatus} />
        </div>
      </div>

      {description && <p className={cn('mt-3 line-clamp-2 text-sm leading-6', muted)}>{description}</p>}

      <div className="mt-4 min-w-0 divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60">
        <InfoRow icon={SolidSupervisorIcon} label="Supervisor" filled={supervisor!=='Not assigned'} tone="text-emerald-600 dark:text-emerald-400">{supervisor}</InfoRow>
        <div className={cn('groups-academic-rows divide-y divide-zinc-100 dark:divide-zinc-700/60', !showDetails && 'hidden md:block')}>
        {branch && <InfoRow icon={SolidBookIcon} label="Branch" tone="text-orange-600 dark:text-orange-400">{branch}</InfoRow>}
        {semester && <InfoRow icon={SolidGraduationIcon} label="Semester" tone="text-emerald-600 dark:text-emerald-400">Semester {semester}</InfoRow>}
        {session && <InfoRow icon={SolidSessionIcon} label="Session">{session}</InfoRow>}
        {academicYear && <InfoRow icon={SolidAcademicYearIcon} label="Academic Year" tone="text-sky-600 dark:text-sky-400">{academicYear}</InfoRow>}
        </div>

        <InfoRow icon={SolidCalendarIcon} label="Deadline" filled={!!deadline} tone={deadline?.expired?'text-rose-600 dark:text-rose-400':'text-amber-600 dark:text-amber-400'}>
          {deadline ? (
            <span className="flex flex-col items-end gap-0.5">
              <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold', deadlineToneText[deadline.tone])}>
                <SolidClockIcon size={13} className="shrink-0" />
                <span>{deadline.label}</span>
              </span>
              {deadline.dateLabel && <span className={cn('whitespace-nowrap text-xs font-normal', muted)}>{deadline.dateLabel}</span>}
            </span>
          ) : (
            <span className={cn('whitespace-nowrap font-medium', muted)}>No deadline set</span>
          )}
        </InfoRow>

        <div className={cn(!showDetails && 'hidden md:block')}>
          <InfoRow icon={SolidClockIcon} label="Last updated" filled={!!updatedAt}>
            {updatedAt ? <span className="whitespace-nowrap">{formatDate(updatedAt)}</span> : 'Not available'}
          </InfoRow>
        </div>
        <button type="button" aria-expanded={showDetails} onClick={() => setShowDetails(v => !v)}
          className="flex min-h-10 w-full items-center justify-between gap-2 rounded-full px-1 text-xs font-semibold text-zinc-600 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:text-zinc-400 dark:hover:text-white md:hidden">
          <span>{showDetails ? 'Fewer details' : 'More details'}</span>
          <SolidChevronDownIcon size={14} className={cn('transition-transform',showDetails && 'rotate-180')}/>
        </button>
      </div>

      {/* Rounded Approval Status Card */}
      <dl
        aria-label="Approval status"
        className="mt-3.5 min-w-0 divide-y divide-zinc-100 rounded-[26px] border border-zinc-200/90 bg-zinc-50/70 px-3.5 py-1 dark:divide-zinc-700/60 dark:border-zinc-700/70 dark:bg-zinc-900/35 sm:px-4"
      >
        <div className="groups-approval-row py-2.5">
          <dt className={cn('break-words text-xs font-medium leading-snug', muted)}>
            Final Project Approval
          </dt>
          <dd className="max-w-full">
            <StatusBadge status={finalApprovalStatus} />
          </dd>
        </div>
        {showResubmissionApproval && (
          <div className="groups-approval-row py-2.5">
            <dt className={cn('break-words text-xs font-medium leading-snug', muted)}>
              Resubmission Approval
            </dt>
            <dd className="max-w-full">
              <StatusBadge status={editApprovalStatus} />
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-auto min-w-0 pt-4">
        <SubmissionActions
          group={group}
          id={id}
          name={name}
          status={status}
          isExpired={isExpired}
          groupPath={groupPath}
          retrying={retrying}
          onRetry={() => queryClient.invalidateQueries({ queryKey: ['student-groups'] })}
        />
      </div>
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
        <button type="button" onClick={onClear} className={cn(actionButton, 'mt-5')}>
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
      <div className="groups-loading-content flex min-w-0 flex-col gap-3.5 sm:gap-5" style={{ minHeight: 'max(320px, calc(100dvh - 13rem))' }}>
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
        <div role="status" className={cn(card, 'flex min-h-[180px] flex-1 flex-col items-center justify-center gap-3 px-4 py-8 text-zinc-600 dark:text-zinc-200 sm:min-h-[240px]')}>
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
  const [filter, setFilter] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);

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
  const activeFilterLabel = FILTER_OPTIONS.find((opt) => opt.value === filter)?.label || 'All';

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
            className={cn(buttonBase, 'min-h-11 w-full shrink-0 border border-zinc-200 bg-white px-4 text-sm text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 sm:w-auto')} />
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
            <button type="button" onClick={handleManualRefresh} disabled={isFetching} className={cn(actionButton, 'mt-3 min-h-9 px-4 text-xs')}>
              <SolidResetIcon size={14} className={cn('shrink-0', '')} />
              <span>{isFetching ? 'Retrying…' : 'Try again'}</span>
            </button>
          </div>
        </div>
      )}

      <GroupMetricStrip items={[
        { label: 'Total groups', value: dash ? '—' : stats.total, hint: 'Groups assigned to you', icon: SolidGroupsIcon, tone: 'text-sky-600 dark:text-sky-400' },
        { label: 'Active groups', value: dash ? '—' : stats.active, hint: 'Currently open before deadline', icon: SolidActiveIcon, tone: 'text-sky-600 dark:text-sky-400' },
        { label: 'Completed', value: dash ? '—' : stats.completed, hint: 'Completed or accepted', icon: SolidCheckCircleIcon, tone: 'text-emerald-600 dark:text-emerald-400' },
      ]} />

      {/* Completion summary — desktop only. */}
      {!dash && stats.total > 0 && (
        <section aria-label="Group completion" className={cn(card, 'groups-completion items-center gap-4 p-4 sm:p-5')}>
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
        </section>
      )}

      {/* Find a Group — Search + Popover Filter Button */}
      <section className={cn(card, 'min-w-0 space-y-3 p-3.5 sm:space-y-4 sm:p-5')}>
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn(iconBox, 'hidden h-10 w-10 sm:inline-flex')}><SolidSearchIcon size={17} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-zinc-950 dark:text-white">Find a group</h2>
            <p className={cn('hidden text-xs sm:block sm:text-sm', muted)}>Search by group name, group ID or supervisor.</p>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className={cn(actionButton, 'min-h-9 shrink-0 px-3.5 text-xs sm:text-sm')}
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2.5">
          {/* Search Input */}
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-zinc-700 focus-within:border-zinc-400 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:focus-within:border-zinc-400">
            <SolidSearchIcon size={16} className="pointer-events-none shrink-0 text-sky-600 dark:text-sky-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search groups, IDs or supervisors..."
              aria-label="Search groups"
              className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-sm text-zinc-900 outline-none ring-0 focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className={cn(actionButton, 'h-8 min-h-0 w-8 shrink-0 px-0')}
              >
                <SolidCloseIcon size={15} />
              </button>
            )}
          </div>

          {/* Filter Trigger + Popover */}
          <div ref={filterMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-expanded={filterOpen}
              aria-haspopup="menu"
              aria-label="Filter groups by status"
              className={cn(
                'inline-flex h-11 min-w-11 touch-manipulation items-center justify-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 sm:px-4 sm:text-sm',
                filter !== 'all'
                  ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80',
              )}
            >
              <SolidSlidersIcon size={16} className="shrink-0" />
              <span className="hidden sm:inline">{filter === 'all' ? 'Filter' : activeFilterLabel}</span>
              {filter !== 'all' && (
                <span className="h-2 w-2 rounded-full bg-white sm:hidden" aria-hidden="true" />
              )}
            </button>

            {filterOpen && (
              <div
                role="menu"
                aria-label="Status filter options"
                className="absolute right-0 z-30 mt-2 w-48 origin-top-right rounded-[24px] border border-zinc-200/90 bg-white p-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-800"
              >
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Filter by status
                </p>
                {FILTER_OPTIONS.map((option) => {
                  const selected = filter === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        setFilter(option.value);
                        setFilterOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-left text-xs font-semibold transition-colors sm:text-sm',
                        selected
                          ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                          : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-700/70',
                      )}
                    >
                      <span>{option.label}</span>
                      {selected && <SolidCheckIcon size={15} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
          <span className={cn('text-sm font-medium', muted)}>
            {filteredGroups.length} of {groups.length} groups
          </span>
          <span className="hidden text-xs font-medium text-zinc-400 dark:text-zinc-500 sm:inline">
            {stats.inactive} inactive or closed
          </span>
        </div>
      </section>

      {/* Groups List */}
      <section className="min-w-0 space-y-4" aria-labelledby="your-groups-heading">
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'hidden h-10 w-10 sm:inline-flex')}><SolidGroupsIcon size={18} className="text-sky-600 dark:text-sky-400" /></span>
          <div>
            <h2 id="your-groups-heading" className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">Your groups</h2>
          </div>
        </div>

        {!isError && filteredGroups.length === 0 ? (
          <EmptyState filtered={hasFilters} onClear={clearFilters} />
        ) : !isError ? (
          <div className="groups-grid">
            {filteredGroups.map((group, index) => (
              <GroupCard key={getGroupId(group) ?? index} group={group} retrying={isFetching} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}