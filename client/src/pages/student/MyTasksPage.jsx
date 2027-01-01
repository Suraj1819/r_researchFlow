import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { cn, formatDate } from '../../lib/utils';
import { useAuth } from '../../features/auth/AuthContext';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import RunningRabbit from '../../components/ui/RunningRabbit';

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
------------------------------------------------------- */

const TASK_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = file ? TASK_ICON_BASE + '/' + file : ''; 
    return (
      <span {...props} aria-hidden="true" className={cn('rf-task-glyph shrink-0',className)}
        style={{display:'inline-grid',width:size,height:size,gridTemplate:'100% / 100%',verticalAlign:'middle',...style}}>
        {url && status !== 'error' && <img src={url} alt="" draggable={false} width={size} height={size}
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
const AlertTriangle = solidIcon('rf-warning.png', 'M10.2 3.45a2.08 2.08 0 0 1 3.6 0l9.05 15.7A1.95 1.95 0 0 1 21.16 22H2.84a1.95 1.95 0 0 1-1.69-2.85Zm.45 5.9v4.4a1.35 1.35 0 1 0 2.7 0v-4.4a1.35 1.35 0 1 0-2.7 0Zm1.35 6.8a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Z', 'evenodd', '');
const ArrowDownUp = solidIcon('rf-sort.png', 'M6.7 2.2a1.35 1.35 0 0 1 1.35 1.35v13.7l2.25-2.25a1.35 1.35 0 1 1 1.91 1.91l-4.54 4.54a1.35 1.35 0 0 1-1.91 0l-4.54-4.54a1.35 1.35 0 0 1 1.91-1.91l2.22 2.25V3.55A1.35 1.35 0 0 1 6.7 2.2Z', 'evenodd', 'M17.3 21.8a1.35 1.35 0 0 1-1.35-1.35V6.75L13.7 9a1.35 1.35 0 1 1-1.91-1.91l4.54-4.54a1.35 1.35 0 0 1 1.91 0l4.54 4.54A1.35 1.35 0 0 1 20.87 9l-2.22-2.25v13.7a1.35 1.35 0 0 1-1.35 1.35Z');
const ArrowUpRight = solidIcon('rf-arrow-up-right.png', 'M6 3h13a2 2 0 0 1 2 2v13a1.5 1.5 0 1 1-3 0V8.12L5.6 20.5 3.5 18.4 15.88 6H6a1.5 1.5 0 0 1 0-3Z', 'evenodd', '');
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const CheckSquare = solidIcon('rf-tasks.png', 'M4.2 5.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 6a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Zm-8.3 8.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 15a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Z', 'evenodd', '');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M4.1 7.3a1.5 1.5 0 0 1 2.12 0L12 13.08l5.78-5.78a1.5 1.5 0 1 1 2.12 2.12l-6.84 6.84a1.5 1.5 0 0 1-2.12 0L4.1 9.42a1.5 1.5 0 0 1 0-2.12Z', 'evenodd', '');
const CircleDot = solidIcon('rf-status-todo.png', 'M6 2.8h12A3.2 3.2 0 0 1 21.2 6v12a3.2 3.2 0 0 1-3.2 3.2H6A3.2 3.2 0 0 1 2.8 18V6A3.2 3.2 0 0 1 6 2.8Zm.3 3.05a.45.45 0 0 0-.45.45v11.4c0 .25.2.45.45.45h11.4a.45.45 0 0 0 .45-.45V6.3a.45.45 0 0 0-.45-.45Z', 'evenodd', '');
const FilterIcon = solidIcon('rf-sliders.png', 'M3 5.6h4.8v2.2H3a1.1 1.1 0 0 1 0-2.2Zm10.4 0H21a1.1 1.1 0 0 1 0 2.2h-7.6ZM3 11h10.8v2.2H3A1.1 1.1 0 0 1 3 11Zm16.4 0H21a1.1 1.1 0 0 1 0 2.2h-1.6ZM3 16.4h3.3v2.2H3a1.1 1.1 0 0 1 0-2.2Zm8.9 0H21a1.1 1.1 0 0 1 0 2.2h-9.1Z', 'evenodd', 'M10.6 3.7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm6 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-7.5 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
const Flag = solidIcon('rf-priority.png', 'M12 2.2a1.6 1.6 0 0 1 1.13.47l6.6 6.6a1.6 1.6 0 0 1-2.26 2.26L12 6.06l-5.47 5.47a1.6 1.6 0 0 1-2.26-2.26l6.6-6.6A1.6 1.6 0 0 1 12 2.2Z', 'evenodd', 'M12 12a1.6 1.6 0 0 1 1.13.47l6.6 6.6a1.6 1.6 0 0 1-2.26 2.26L12 15.86l-5.47 5.47a1.6 1.6 0 0 1-2.26-2.26l6.6-6.6A1.6 1.6 0 0 1 12 12Z');
const Layers = solidIcon('rf-layers.png', 'M12 2.3 22 7.1 12 12 2 7.1ZM2 15.1l10 5 10-5v2.6l-10 5-10-5Z', 'evenodd', 'M2 9.8l10 5 10-5v2.6l-10 5-10-5Z');
const ListChecks = solidIcon('rf-tasks.png', 'M4.2 5.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 6a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Zm-8.3 8.2a1 1 0 0 1 1.4.1l1.25 1.56 2.35-2.62a1 1 0 1 1 1.5 1.32l-3.1 3.45a1 1 0 0 1-1.52-.04l-1.98-2.48a1 1 0 0 1 .1-1.34ZM12.5 15a1 1 0 0 1 1-1h6.5a1 1 0 1 1 0 2h-6.5a1 1 0 0 1-1-1Z', 'evenodd', '');
const Loader2 = solidIcon('rf-loader.png', 'M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z', 'evenodd', '');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 2.8a9.2 9.2 0 0 1 7.1 3.3V3.8h2.7v7h-7V8.1h2.8A6.5 6.5 0 0 0 5.6 10.5H2.85A9.2 9.2 0 0 1 12 2.8ZM21.15 13.5A9.2 9.2 0 0 1 4.9 17.9v2.3H2.2v-7h7v2.7H6.4a6.5 6.5 0 0 0 12-2.4Z', 'evenodd', '');
const RotateCcw = solidIcon('rf-reset.png', 'M12 3a9 9 0 1 1-8.8 10.9h2.8a6.2 6.2 0 1 0 .8-5.4h3v2.7H2.8v-7h2.7v2.1A9 9 0 0 1 12 3Zm-1.2 4.7h2.4v4l2.6 1.8-1.4 2-3.6-2.5Z', 'evenodd', '');
const Search = solidIcon('rf-search.png', 'M10.3 2.2a8.1 8.1 0 1 0 4.9 14.56l4.7 4.7a1.4 1.4 0 0 0 1.98-1.98l-4.7-4.7A8.1 8.1 0 0 0 10.3 2.2Zm0 3a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Z', 'evenodd', '');
const Target = solidIcon('rf-status-overview.png', 'M11 2.25A9.75 9.75 0 1 0 21.75 13H15.9A4.15 4.15 0 1 1 11 8.1V2.25Zm2 0V11h8.75A9.75 9.75 0 0 0 13 2.25ZM13 4.9a7.2 7.2 0 0 1 5.9 5.9H13V4.9Z', 'evenodd', '');
const Trash2 = solidIcon('rf-trash.png', 'M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z', 'evenodd', '');
const X = solidIcon('rf-close.png', 'M5.2 3.5 12 10.3l6.8-6.8 1.7 1.7L13.7 12l6.8 6.8-1.7 1.7-6.8-6.8-6.8 6.8-1.7-1.7 6.8-6.8-6.8-6.8Z', 'evenodd', '');
const ProjectIcon = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z', 'evenodd', '');
const DueIcon = solidIcon('rf-deadline.png', 'M4.3 2h2.4v20H4.3Zm3.8 2.3c2.5-1.4 4.7-.3 6.5.2 1.6.45 3.2.4 5.1-.65v10.4c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z', 'evenodd', 'M8.1 14.75c1.9-1.4 4.2-.35 6 .15 1.9.55 3.7.35 5.6-.65v2.1c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z');
const InProgressIcon = solidIcon('rf-activity.png', 'M3 12.5h4.2l2.3-7.2 4.1 13.4 2.7-6.2H21v-2h-5.9l-1.5 3.4L9.5 2.4 5.8 10.5H3v2Z', 'evenodd', '');

/* -------------------------------------------------------
   Styles (Matched to Minimal Matte-Gray Rounded System)
------------------------------------------------------- */

const Clock = solidIcon('rf-clock.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');

const ListViewIcon = solidIcon('rf-view-list.png','M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const CardViewIcon = solidIcon('rf-view-grid.png','M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');

const breadcrumbItems = [{ label: 'My Tasks', icon: CheckSquare }];
const pageClass =
  'my-tasks-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-10';

const layoutStyles = `
  .my-tasks-page {
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: my-tasks / inline-size;
    padding-block-start: 0.35rem;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: visible;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .my-tasks-page .task-card { border-radius: 26px; }
  .my-tasks-page .task-inbox-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .my-tasks-page .task-card { border-radius: 30px; }
    .my-tasks-page .task-inbox-card { border-radius: 28px; }
  }
  .my-tasks-page .task-filter-popover {
    animation: rf-task-filter-in .16s ease-out;
  }
  @keyframes rf-task-filter-in {
    from { opacity:0; transform:translateY(-4px); }
    to { opacity:1; transform:translateY(0); }
  }
  @media (max-width: 639px) {
    .my-tasks-page .task-filter-popover {
      inline-size:min(20rem,calc(100vw - 2.5rem));
      max-inline-size:100%;
      margin-block-start:.45rem;
    }
    .my-tasks-page .task-filter-options {
      max-height:min(41dvh,300px);
      overscroll-behavior-y:contain;
      -webkit-overflow-scrolling:touch;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .my-tasks-page .task-filter-popover { animation:none; }
  }
  .my-tasks-page input[type="search"]::-webkit-search-cancel-button { -webkit-appearance:none; }
  .my-tasks-page .task-inbox-card { container-type:inline-size; }
  @container (max-width: 18rem) {
    .task-inbox-card .task-card-footer { flex-wrap:wrap; }
    .task-inbox-card .task-card-actions { width:100%; }
    .task-inbox-card .task-card-actions > * { flex:1; }
  }

  .my-tasks-page .task-dialog { border-radius: 28px; }
  @media (min-width: 640px) {
    .my-tasks-page .task-dialog { border-radius: 30px; }
  }

  .my-tasks-page .task-icon { border-radius: 9999px; }

  .my-tasks-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .task-control) {
    border-radius: 9999px;
  }

  .my-tasks-page :is(button, a, select, input):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .my-tasks-page .tasks-metrics { display: none; }
  .my-tasks-page .tasks-metric-scroll {
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
  }
  .my-tasks-page .tasks-metric-scroll::-webkit-scrollbar { display: none; }
  .my-tasks-page .tasks-metric-track {
    display: grid;
    grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%;
    inline-size: max-content;
  }
  .my-tasks-page .tasks-metric-cell + .tasks-metric-cell {
    border-inline-start: 1px solid #e4e4e7;
  }
  .dark .my-tasks-page .tasks-metric-cell + .tasks-metric-cell {
    border-inline-start-color: #3f3f46;
  }
  @media (min-width: 1024px) {
    .my-tasks-page .tasks-metrics { display: block; }
  }
  .my-tasks-page .tasks-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  @container my-tasks (min-width: 42rem) {
    .my-tasks-page .tasks-grid[data-view="cards"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container my-tasks (min-width: 68rem) {
    .my-tasks-page .tasks-grid[data-view="cards"] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  .my-tasks-page .rf-task-collapse { display:grid; grid-template-rows:0fr; opacity:0; visibility:hidden; pointer-events:none; transition:grid-template-rows .32s cubic-bezier(.2,.75,.25,1),opacity .24s ease,visibility 0s linear .32s; }
  .my-tasks-page .rf-task-collapse[data-open="true"] { grid-template-rows:1fr; opacity:1; visibility:visible; pointer-events:auto; transition-delay:0s; }
  .my-tasks-page .rf-task-collapse > div { min-height:0; overflow:hidden; }
  .my-tasks-page .rf-task-action { transition:background-color .18s ease,color .18s ease,transform .18s ease; }
  .my-tasks-page .rf-task-action:active:not(:disabled) { transform:scale(.97); }
  .my-tasks-page .rf-task-action[aria-busy="true"] { opacity:1; cursor:wait; }
  .my-tasks-page .rf-task-refresh[data-running="false"] .rf-running-rabbit-track * { animation-play-state:paused!important; }
  .my-tasks-page .rf-task-refresh[data-running="false"] .rf-running-rabbit-speed { visibility:hidden; }
  .my-tasks-page .rf-task-toggle { text-align:left; border-radius:18px!important; }
  .my-tasks-page .rf-task-expand { width:44px; height:44px; min-width:44px; padding:0!important; flex:none; }
  .my-tasks-page .rf-task-expand[aria-expanded="true"] { background:#e4e4e7; }
  .dark .my-tasks-page .rf-task-expand[aria-expanded="true"] { background:#3f3f46; }
  .my-tasks-page .rf-task-row { display:flex; flex-wrap:wrap; align-items:center; gap:.65rem .85rem; }
  .my-tasks-page .rf-task-summary { flex:1 1 240px; display:flex; align-items:center; gap:.7rem; min-width:0; }
  .my-tasks-page .rf-task-card-header { flex-wrap:nowrap; }
  .my-tasks-page .rf-task-card-header .rf-task-summary { flex:1 1 0; }
  .my-tasks-page .rf-task-meta { display:flex; flex-wrap:wrap; align-items:center; gap:.4rem .6rem; min-width:0; }
  .my-tasks-page .rf-task-actions { display:flex; flex-wrap:wrap; align-items:center; gap:.45rem; min-inline-size:0; max-inline-size:100%; }
  .my-tasks-page .rf-task-actions > * { min-height:44px; flex:0 0 auto; }
  .my-tasks-page .rf-task-entry, .my-tasks-page .rf-task-activity-entry { overflow-wrap:anywhere; }
  .my-tasks-page .rf-task-view-switch { display:inline-flex; flex:none; gap:.2rem; padding:.2rem; border-radius:9999px; }
  .my-tasks-page .rf-task-view-switch button { min-height:37px; padding:.35rem .65rem; }
  .my-tasks-page .rf-task-pagination { display:flex; flex-direction:column; align-items:center; gap:.65rem; padding:.75rem .25rem .25rem; }
  .my-tasks-page .rf-task-pagination-actions { display:flex; justify-content:center; flex-wrap:wrap; gap:.5rem; }
  .my-tasks-page .rf-task-pagination-actions > button { min-height:44px; min-width:120px; }
  /* A single flat details surface; no cards inside each field. The container
     responds to the actual task width, not the viewport (important in Cards). */
  .my-tasks-page .rf-task-details {
    container: rf-task-details / inline-size;
    min-inline-size:0;
    margin-block-start:.75rem;
    padding:.75rem .9rem;
    border-radius:20px;
    background:transparent;
    color:#18181b;
  }
  .dark .my-tasks-page .rf-task-details { background:transparent; color:#fafafa; }
  .my-tasks-page .rf-task-detail-grid {
    display:grid;
    grid-template-columns:minmax(0,1fr);
    column-gap:1.5rem;
    margin:0;
  }
  .my-tasks-page .rf-task-detail-field {
    display:grid;
    grid-template-columns:minmax(0,7rem) minmax(0,1fr);
    align-items:baseline;
    column-gap:.75rem;
    min-inline-size:0;
    padding:.5rem 0;
    border-block-end:1px solid rgba(161,161,170,.18);
  }
  .my-tasks-page .rf-task-detail-field:last-child { border-block-end:0; }
  .my-tasks-page .rf-task-detail-field dt { font-size:.75rem; line-height:1.4; color:#71717a; overflow-wrap:anywhere; }
  .dark .my-tasks-page .rf-task-detail-field dt { color:#a1a1aa; }
  .my-tasks-page .rf-task-detail-field dd {
    min-inline-size:0; margin:0; font-size:.8125rem; line-height:1.5;
    font-weight:600; white-space:pre-wrap; overflow-wrap:anywhere;
  }
  .my-tasks-page .rf-task-detail-field dd > span { max-inline-size:100%; }
  .my-tasks-page .rf-task-detail-description { white-space:pre-wrap; overflow-wrap:anywhere; margin:0 0 .5rem; padding:0 0 .75rem; border-block-end:1px solid rgba(161,161,170,.20); }
  .my-tasks-page .rf-task-change-list { margin:0; }
  .my-tasks-page .rf-task-change-row {
    display:grid; grid-template-columns:minmax(0,1fr); gap:.5rem;
    padding:.65rem 0; border-block-end:1px solid rgba(161,161,170,.18);
    min-inline-size:0;
  }
  .my-tasks-page .rf-task-change-row:last-child { border-block-end:0; padding-block-end:.1rem; }
  .my-tasks-page .rf-task-change-values {
    display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);
    gap:.65rem; align-items:center; min-inline-size:0; max-inline-size:none;
  }
  .my-tasks-page .rf-task-change-values > div { min-inline-size:0; }
  .my-tasks-page .rf-task-change-values[data-compact="true"] {
    display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr); align-items:center; gap:.75rem;
  }
  .my-tasks-page .rf-task-change-values[data-compact="true"] > div { max-inline-size:100%; }
  .my-tasks-page .rf-task-change-arrow { align-self:end; margin-block-end:.45rem; color:#a1a1aa; }
  .my-tasks-page .rf-task-change-values[data-compact="true"] .rf-task-change-arrow { align-self:center; margin-block-end:0; margin-block-start:1rem; }
  @container rf-task-details (min-width: 34rem) {
    .my-tasks-page .rf-task-detail-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .my-tasks-page .rf-task-detail-field:nth-child(2n+1):nth-last-child(-n+2) { border-block-end:0; }
    .my-tasks-page .rf-task-change-row { grid-template-columns:8rem minmax(0,1fr); align-items:start; gap:1rem; }
    .my-tasks-page .rf-task-change-label { padding-block-start:.2rem; }
  }
  @container rf-task-details (min-width: 62rem) {
    .my-tasks-page .rf-task-detail-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
    .my-tasks-page .rf-task-detail-grid[data-activity="true"] { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .my-tasks-page .rf-task-detail-grid:not([data-activity="true"]) .rf-task-detail-field { border-block-end:1px solid rgba(161,161,170,.18); }
    .my-tasks-page .rf-task-detail-grid:not([data-activity="true"]) .rf-task-detail-field:nth-child(3n+1):nth-last-child(-n+3),
    .my-tasks-page .rf-task-detail-grid:not([data-activity="true"]) .rf-task-detail-field:nth-child(3n+2):nth-last-child(-n+2),
    .my-tasks-page .rf-task-detail-grid:not([data-activity="true"]) .rf-task-detail-field:last-child { border-block-end:0; }
  }
  @container rf-task-details (max-width: 16rem) {
    .my-tasks-page .rf-task-detail-field { grid-template-columns:minmax(0,1fr); gap:.2rem; }
    .my-tasks-page .rf-task-change-values, .my-tasks-page .rf-task-change-values[data-compact="true"] { display:grid; grid-template-columns:minmax(0,1fr); gap:.35rem; }
    .my-tasks-page .rf-task-change-arrow, .my-tasks-page .rf-task-change-values[data-compact="true"] .rf-task-change-arrow { margin:0; transform:rotate(90deg); inline-size:1rem; }
  }
  .my-tasks-page .rf-task-ghost { display:flex; flex-direction:column; justify-content:center; gap:clamp(.7rem,2dvh,1.25rem); padding:clamp(.85rem,2.5vw,1.6rem); height:clamp(128px,22dvh,190px); }
  .my-tasks-page .rf-task-rabbit-card { height:clamp(155px,36dvh,280px); }
  .my-tasks-page[data-loading="true"] { padding-block-end:.5rem; }
  @media (max-width:767px) {
    .my-tasks-page .rf-task-view-switch { display:none; }
    .my-tasks-page .rf-task-summary { flex-basis:100%; }
    .my-tasks-page .rf-task-meta { flex:1 1 100%; }
    .my-tasks-page .rf-task-actions { flex:1 1 100%; }
    .my-tasks-page .rf-task-delete { width:44px; min-width:44px; padding:0!important; }
    .my-tasks-page .rf-task-delete .rf-task-delete-label { display:none; }
  }
  @media(max-height:550px) {
    .my-tasks-page .rf-task-ghost { height:112px; padding:.7rem .85rem; gap:.5rem; }
    .my-tasks-page .rf-task-rabbit-card { height:125px; }
  }
  @media(prefers-reduced-motion:reduce) {
    .my-tasks-page .rf-task-collapse,.my-tasks-page .rf-task-action { transition:none!important; }
  }
  .my-tasks-page :is(a,button) { -webkit-tap-highlight-color:transparent; }
  .my-tasks-page :is(a,button):focus:not(:focus-visible) {outline:none;box-shadow:none;}
  .my-tasks-page .rf-task-detail-field dt { display:flex; align-items:center; gap:.45rem; }
  .my-tasks-page .rf-task-details { padding:.85rem .15rem .25rem; border-top:1px solid rgba(161,161,170,.18); border-radius:0; }
  .my-tasks-page .rf-task-change-row { padding:.85rem 0; }
  .my-tasks-page .rf-task-change-values > div { padding:.15rem 0; }
  .my-tasks-page .rf-task-change-arrow { display:grid; place-items:center; }
  .my-tasks-page .rf-task-collapse { transition-duration:.38s,.28s,0s; }
  .my-tasks-page .rf-task-collapse:not([data-open="true"]) { transition-delay:0s,0s,.38s; }
  .my-tasks-page .task-inbox-card { box-shadow:none; }
  .my-tasks-page .task-field-with-icon {
    padding-inline-start: 2.75rem;
  }
`;

const card =
  'task-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_2px_8px_rgba(24,24,27,0.035)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'task-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  orange: 'text-orange-600 dark:text-orange-400',
  violet: 'text-violet-600 dark:text-violet-400',
  red: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-zinc-600 dark:text-zinc-300',
};

const buttonBase =
  'rf-task-action text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full task-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const primaryButton = cn(
  buttonBase,
  'border-0 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20 sm:px-4',
);

const secondaryButton = cn(
  buttonBase,
  'border-0 bg-zinc-100/90 text-zinc-700 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 sm:px-4',
);

const dangerButton = cn(
  buttonBase,
  'border-0 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 sm:px-4',
);

const fieldClass =
  'task-control min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm px-4 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15';

/* -------------------------------------------------------
   Status / Priority config
------------------------------------------------------- */

const STATUS = {
  todo: {
    label: 'To do',
    icon: CircleDot,
    tone: 'amber',
  },
  in_progress: {
    label: 'In progress',
    icon: InProgressIcon,
    tone: 'sky',
  },
  blocked: {
    label: 'Blocked',
    icon: AlertTriangle,
    tone: 'red',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    tone: 'emerald',
  },
};

const PRIORITY = {
  low: {
    label: 'Low',
    tone: 'neutral',
    rank: 4,
  },
  medium: {
    label: 'Medium',
    tone: 'sky',
    rank: 3,
  },
  high: {
    label: 'High',
    tone: 'amber',
    rank: 2,
  },
  urgent: {
    label: 'Urgent',
    tone: 'red',
    rank: 1,
  },
};

const DUE_STYLE = {
  overdue: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300',
  today: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  soon: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  normal: 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
};

function normalizeStatus(status) {
  const key = String(status || 'todo').toLowerCase().trim().replace(/[\s-]+/g, '_');
  return key === 'to_do' ? 'todo' : key;
}

function getDueInfo(date, status) {
  if (!date) return null;
  const due = new Date(date);
  if (Number.isNaN(due.getTime())) return null;

  if (normalizeStatus(status) === 'completed') {
    return { label: formatDate(date), tone: 'normal' };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const days = Math.round((dueDay - today) / 86400000);

  if (days < 0) {
    return {
      label: `${Math.abs(days)} day${days === -1 ? '' : 's'} overdue`,
      tone: 'overdue',
    };
  }

  if (days === 0) return { label: 'Due today', tone: 'today' };
  if (days === 1) return { label: 'Due tomorrow', tone: 'soon' };

  return {
    label: days <= 7 ? `Due in ${days} days` : formatDate(date),
    tone: days <= 7 ? 'soon' : 'normal',
  };
}

function isOverdue(task) {
  return getDueInfo(task.due_date, task.status)?.tone === 'overdue';
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function SelectFilter({ label, value, onChange, options, icon: IconComponent }) {
  return (
    <label className="relative block min-w-0">
      <span className={cn('mb-1.5 block text-xs font-semibold', muted)}>{label}</span>
      <div className="relative">
        <IconComponent
          aria-hidden="true"
          size={14}
          className={cn('pointer-events-none absolute left-4 top-1/2 -translate-y-1/2', ICON.sky)}
        />
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(fieldClass, 'task-field-with-icon min-h-10 appearance-none py-1.5 pr-9 text-sm')}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={14}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
        />
      </div>
    </label>
  );
}

const PILL_TONE = {
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
};

function isOpenTask(task) {
  return !['completed','complete','done','cancelled','canceled','archived'].includes(normalizeStatus(task.status));
}

function matchesStatus(task, filter) {
  if (filter === 'all') return true;
  if (filter === 'open') return isOpenTask(task);
  if (filter === 'overdue') return isOpenTask(task) && isOverdue(task);
  return normalizeStatus(task.status) === filter;
}

function StatusBadge({ statusKey }) {
  const meta = STATUS[statusKey] || STATUS.todo;
  const IconComponent = meta.icon;
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none', PILL_TONE[meta.tone] || PILL_TONE.neutral)}>
    <IconComponent size={12} className={ICON[meta.tone]} />{meta.label}
  </span>;
}

function PriorityBadge({ priorityKey }) {
  const meta = PRIORITY[priorityKey] || PRIORITY.medium;
  return <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold leading-none text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
    <Flag size={11} className={ICON[meta.tone]} />{meta.label}
  </span>;
}

function canDeleteTask(task, userId) {
  return Boolean(userId && task?.id && task.assigned_to === userId);
}

const TASK_BATCH_SIZE = 10;
function useTaskPagination(total, scope) {
  const [limit,setLimit] = useState(TASK_BATCH_SIZE);
  const [busy,setBusy] = useState(false);
  const timer = useRef(null), footer = useRef(null);
  const count = Math.min(total,limit), remaining = Math.max(0,total-count);
  useEffect(()=>{
    setLimit(TASK_BATCH_SIZE);setBusy(false);
    return ()=>{if(timer.current!==null)window.clearTimeout(timer.current);timer.current=null;};
  },[scope]);
  const more = ()=>{
    if(timer.current!==null||!remaining)return;
    setBusy(true);
    timer.current=window.setTimeout(()=>{timer.current=null;setLimit(n=>n+TASK_BATCH_SIZE);setBusy(false);},300);
  };
  const less = ()=>{
    if(timer.current!==null)window.clearTimeout(timer.current);
    timer.current=null;setBusy(false);setLimit(TASK_BATCH_SIZE);
    window.requestAnimationFrame(()=>{footer.current?.querySelector('button')?.focus({preventScroll:true});footer.current?.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
  };
  return {limit,busy,count,total,remaining,more,less,footer};
}

function TaskPagination({pagination,noun}) {
  const {count,total,remaining,busy,more,less,footer}=pagination;
  if(total<=TASK_BATCH_SIZE)return null;
  return <div ref={footer} className="rf-task-pagination">
    <p className={cn('text-xs font-medium tabular-nums',muted)} aria-live="polite">Showing {count} of {total} {noun}</p>
    <div className="rf-task-pagination-actions">
      {remaining>0&&<button type="button" onClick={more} disabled={busy} aria-busy={busy} className={cn(secondaryButton,'!min-h-11 px-5',busy&&'disabled:opacity-100 disabled:cursor-wait')}>{busy?<RabbitBusy neutral/>:<ChevronDown size={15}/>}<span>{busy?'Showing more…':'View more'}</span>{!busy&&<span className="rounded-full bg-zinc-200/80 px-2 py-0.5 text-[11px] dark:bg-zinc-700">+{Math.min(TASK_BATCH_SIZE,remaining)}</span>}</button>}
      {count>TASK_BATCH_SIZE&&<button type="button" onClick={less} disabled={busy} className={cn(secondaryButton,'!min-h-11 px-5')}><ChevronDown size={15} className="rotate-180"/>View less</button>}
    </div>
  </div>;
}

function TaskExpandButton({open,id,onClick,label='details'}) {
  return <button type="button" aria-expanded={open} aria-controls={id} aria-label={(open?'Collapse ':'Expand ')+label} title={(open?'Collapse ':'Expand ')+label} onClick={onClick} className={cn(secondaryButton,'rf-task-expand')}><ChevronDown size={17} className={cn('transition-transform duration-300 motion-reduce:transition-none',open&&'rotate-180')}/></button>;
}
function TaskViewSwitch({view,onChange}) {
  return <div className="rf-task-view-switch border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/70" role="group" aria-label="Task view">
    {[['list',ListViewIcon,'List'],['cards',CardViewIcon,'Cards']].map(([id,Icon,label])=><button key={id} type="button" aria-pressed={view===id} aria-label={label+' view'} onClick={()=>onChange(id)} className={cn('rf-task-action inline-flex items-center gap-1.5 rounded-full text-xs font-semibold',view===id?'bg-zinc-200 text-zinc-950 dark:bg-zinc-600 dark:text-white':'text-zinc-500 dark:text-zinc-400')}><Icon size={15}/><span className="hidden lg:inline">{label}</span></button>)}
  </div>;
}
const UserGlyph = solidIcon(null, 'M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM3 21v-2a9 9 0 0 1 18 0v2Z');
const HashGlyph = solidIcon(null, 'M9 2h2L9.5 8h5L16 2h2l-1.5 6H22v2h-6l-1 4h5v2h-5.5L13 22h-2l1.5-6h-5L6 22H4l1.5-6H2v-2h4l1-4H3V8h4.5Z');
const TextGlyph = solidIcon(null, 'M5 2h10l5 5v15H5Zm3 9v2h9v-2Zm0 5v2h9v-2Z');
const ArrowGlyph = solidIcon(null, 'M3 11h14l-5-5 1.5-1.5L21 12l-7.5 7.5L12 18l5-5H3Z');
const DETAIL_GLYPHS = {Project:ProjectIcon,'Project code':HashGlyph,Status:CircleDot,Priority:Flag,Deadline:DueIcon,'Last updated':Clock,'Updated by':UserGlyph,Task:CheckSquare,'Date and time':Clock,Activity:InProgressIcon};
const CHANGE_GLYPHS = {title:TextGlyph,status:CircleDot,priority:Flag,due_date:DueIcon,planned_date:Clock,description:TextGlyph,assigned_to:UserGlyph,module_id:Layers,estimated_effort:Clock,actual_effort:Clock};

function TaskDetailField({label,value,code=false}) {
  if(value==null||value==='')return null;
  const Glyph = DETAIL_GLYPHS[label] || TextGlyph;
  return (
    <div className="rf-task-detail-field">
      <dt><Glyph size={14} className={ICON.sky}/><span>{label}</span></dt>
      <dd className={cn('text-zinc-800 dark:text-zinc-100',code&&'font-mono tracking-tight')}>{value}</dd>
    </div>
  );
}

function TaskCard({ task, view='list', canDelete, selectMode, selected, onSelect, onDelete, busy, removing }) {
  const [expanded,setExpanded] = useState(false);
  const detailsId = useId();
  const isCard = view==='cards';
  const statusKey = normalizeStatus(task.status);
  const status = STATUS[statusKey] || { label: statusKey.replaceAll('_', ' '), tone: 'neutral' };
  const StatusIcon = status.icon || CheckSquare;
  const priorityKey = String(task.priority || 'medium').toLowerCase();
  const due = getDueInfo(task.due_date,statusKey);
  const projectName = task.project?.title || 'Project';
  const updated = task.updated_at || task.created_at;
  const title = task.title || 'Untitled task';
  const toggle = ()=>setExpanded(v=>!v);
  const selection = canDelete&&selectMode&&<label className="grid h-11 w-10 shrink-0 cursor-pointer place-items-center rounded-full" title="Select task"><input type="checkbox" checked={selected} onChange={()=>onSelect(task.id)} disabled={busy} aria-label={'Select '+title} className="h-4 w-4 accent-[#3D5875]"/></label>;
  const summary = <button type="button" aria-expanded={expanded} aria-controls={detailsId} aria-label={(expanded?'Collapse ':'Expand ')+title} onClick={toggle} className="rf-task-summary rf-task-toggle">
    <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-full',PILL_TONE[status.tone]||PILL_TONE.neutral)}><StatusIcon size={19} className={ICON[status.tone]}/></span>
    <span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold leading-5 sm:text-base">{title}</span><span className={cn('mt-1 flex items-center gap-1.5 text-xs',muted)}><ProjectIcon size={14} className={ICON.sky}/><span className="break-words">{projectName}</span></span>{task.description&&<span className={cn('mt-1 block line-clamp-1 text-xs leading-5',muted)}>{task.description}</span>}</span>
  </button>;
  const badges = <div className="rf-task-meta">
    {STATUS[statusKey]?<StatusBadge statusKey={statusKey}/>:<span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs capitalize dark:bg-zinc-800">{status.label}</span>}
    <PriorityBadge priorityKey={priorityKey}/>
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium',due?PILL_TONE[due.tone==='overdue'?'red':due.tone==='normal'?'neutral':'amber']:PILL_TONE.neutral)}><DueIcon size={12} className={due?.tone==='overdue'?ICON.red:due&&['today','soon'].includes(due.tone)?ICON.amber:ICON.neutral}/>{due?.label||'No deadline'}</span>
  </div>;
  const actions = <div className="rf-task-actions">
    {task.project_id&&<Link to={`/app/projects/${task.project_id}?tab=tasks`} className={cn(primaryButton,'!px-3')}>Open <ArrowUpRight size={13} className={ICON.sky}/></Link>}
    {canDelete&&<button type="button" disabled={busy} aria-busy={removing} onClick={()=>onDelete([task.id])} aria-label={'Remove '+title+' from My Tasks'} title="Remove from My Tasks" className={cn(dangerButton,'rf-task-delete !px-3',removing&&'disabled:opacity-100 disabled:cursor-wait')}>{removing?<RabbitBusy/>:<Trash2 size={15} className={ICON.red}/>}<span className="rf-task-delete-label">{removing?'Removing…':'Remove'}</span></button>}
    <TaskExpandButton open={expanded} id={detailsId} onClick={toggle}/>
  </div>;
  return <article className={cn(card,'rf-task-entry task-inbox-card min-w-0 p-3 sm:p-4',isCard&&'flex h-full flex-col gap-2',selected&&'ring-1 ring-sky-400/60')}>
    {isCard?<><div className="rf-task-row rf-task-card-header">{summary}{selection}</div><div className="mt-3">{badges}</div></>:<div className="rf-task-row">{summary}{selection}{badges}{actions}</div>}
    <SmoothCollapse open={expanded} id={detailsId}>
      <div className="rf-task-details">
        {task.description&&<p className="rf-task-detail-description text-sm leading-6 text-zinc-700 dark:text-zinc-200">{task.description}</p>}
        <dl className="rf-task-detail-grid">
          <TaskDetailField label="Project" value={projectName}/>
          <TaskDetailField label="Project code" value={task.project?.project_code} code/>
          <TaskDetailField label="Status" value={STATUS[statusKey]?<StatusBadge statusKey={statusKey}/>:status.label}/>
          <TaskDetailField label="Priority" value={PRIORITY[priorityKey]?<ChangeValue change={{key:'priority'}} value={PRIORITY[priorityKey].label}/>:priorityKey}/>
          <TaskDetailField label="Deadline" value={<span className={cn('inline-flex items-center gap-1.5',due?.tone==='overdue'?'text-rose-700 dark:text-rose-300':due&&['today','soon'].includes(due.tone)?'text-amber-700 dark:text-amber-300':'text-zinc-700 dark:text-zinc-300')}><DueIcon size={13}/><span>{task.due_date?formatDate(task.due_date):'No deadline'}</span></span>}/>
          <TaskDetailField label="Last updated" value={updated?<span className="inline-flex items-center gap-1.5"><Clock size={13} className={ICON.neutral}/><span>{formatDate(updated)}</span></span>:null}/>
        </dl>
      </div>
    </SmoothCollapse>
    {isCard&&<div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800"><span className={cn('text-xs',muted)}>{updated?'Updated '+formatDate(updated):'No update date'}</span>{actions}</div>}
  </article>;
}

function getTaskActivity(payload) {
  const notifications = Array.isArray(payload?.notifications) ? payload.notifications : [];
  return notifications.filter(item => {
    const event = String(item?.metadata?.event || '').toLowerCase();
    const type = String(item?.type || '').toLowerCase();
    return event.startsWith('task_') || (!event && type.startsWith('task_'));
  }).sort((a,b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0));
}

function activityStyle(item) {
  const event = String(item.metadata?.event || item.type || '').toLowerCase();
  if (event === 'task_deleted') return { label: 'Deleted', Icon: Trash2, tone: 'red' };
  if (event === 'task_deadline_updated') return { label: 'Deadline updated', Icon: DueIcon, tone: 'amber' };
  if (item.metadata?.changes?.status?.to === 'completed') return { label: 'Completed', Icon: CheckCircle2, tone: 'emerald' };
  if (event === 'task_status_updated' || item.metadata?.changes?.status) { const target=STATUS[normalizeStatus(item.metadata?.changes?.status?.to)]; return { label:'Status updated', Icon:target?.icon||InProgressIcon, tone:target?.tone||'sky' }; }
  if (String(item.type || '').toLowerCase() === 'task_assigned') return { label: 'Assigned', Icon: CheckSquare, tone: 'sky' };
  if (event === 'task_updated') return { label: 'Updated', Icon: InProgressIcon, tone: 'sky' };
  return { label: event === 'task_assigned' ? 'Assigned' : 'Created', Icon: CheckSquare, tone: 'sky' };
}

function readableTaskValue(value) {
  if(typeof value!=='string'&&typeof value!=='number')return '';
  const text=String(value).trim();
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text)?'':text;
}
function describeTaskChanges(item,userId) {
  const m=item.metadata||{}, allowed={title:'Title',status:'Status',priority:'Priority',due_date:'Deadline',planned_date:'Planned date',description:'Description',assigned_to:'Assignee',module_id:'Module',estimated_effort:'Estimated effort',actual_effort:'Actual effort'};
  const named=(values)=>values.map(readableTaskValue).find(Boolean);
  return Object.entries(m.changes||{}).filter(([key,value])=>allowed[key]&&value&&typeof value==='object'&&('from' in value)&&('to' in value)).map(([key,change])=>{
    const value=(raw,before)=>{
      if(raw==null||raw==='')return key==='assigned_to'?'Unassigned':'Not set';
      if(key==='assigned_to') {
        if(userId&&String(raw)===String(userId))return 'You';
        return named(before?[change.from_name,change.old_name,m.previous_assignee_name,m.old_assignee_name,m.previous_assignee?.full_name]:[change.to_name,change.new_name,m.new_assignee_name,m.assignee_name,m.assigned_to_name,m.new_assignee?.full_name])
          || (m.actor_id&&String(raw)===String(m.actor_id)?readableTaskValue(m.actor_name):'')
          || readableTaskValue(raw?.full_name||raw?.name||raw)||'Team member';
      }
      if(key==='module_id')return named(before?[change.from_name,m.old_module_name,raw?.title,raw]:[change.to_name,m.new_module_name,raw?.title,raw])||'Module';
      if(key==='status')return STATUS[normalizeStatus(raw)]?.label||String(raw).replaceAll('_',' ');
      if(key==='priority')return PRIORITY[String(raw).toLowerCase()]?.label||String(raw);
      if(['due_date','planned_date'].includes(key)&&Number.isFinite(Date.parse(raw)))return formatDate(raw);
      return readableTaskValue(raw)||'Not available';
    };
    const before=value(change.from,true),after=value(change.to,false);
    return {key,label:allowed[key],before,after,summary:(key==='assigned_to'&&before==='Team member'&&after==='Team member'&&JSON.stringify(change.from)!==JSON.stringify(change.to))?'Reassigned to another team member':(key==='module_id'&&before==='Module'&&after==='Module'&&JSON.stringify(change.from)!==JSON.stringify(change.to))?'Module changed':null};
  });
}
function taskChangeTone(key,value) {
  if(key==='status')return PILL_TONE[STATUS[normalizeStatus(value)]?.tone]||PILL_TONE.neutral;
  if(key==='priority')return PILL_TONE[PRIORITY[String(value).toLowerCase()]?.tone]||PILL_TONE.neutral;
  return PILL_TONE.sky;
}
function ChangeValue({change,value}) {
  const meta=change.key==='status'?STATUS[normalizeStatus(value)]:change.key==='priority'?PRIORITY[String(value).toLowerCase()]:null;
  const Glyph=change.key==='status'?meta?.icon:change.key==='priority'?Flag:CHANGE_GLYPHS[change.key];
  const isPill=change.key==='status'||change.key==='priority';
  return <span className={cn('inline-flex max-w-full min-w-0 items-center gap-1.5 text-xs font-semibold whitespace-pre-wrap',isPill?'rounded-full px-2.5 py-1 '+taskChangeTone(change.key,value):'text-zinc-800 dark:text-zinc-100')}>{Glyph&&<Glyph size={13} className={ICON[meta?.tone || 'sky']}/>}<span className="min-w-0 [overflow-wrap:anywhere]">{value}</span></span>;
}

// Classify only notification metadata already returned for this account.
// Project updates are not automatically personal assignments.
function isPersonalTaskNotice(item, userId) {
  if (!userId || !item) return false;
  const meta = item.metadata || {};
  const assigned = meta.changes?.assigned_to || {};
  return String(item.type || '').toLowerCase() === 'task_assigned' ||
    String(meta.assigned_to || '') === String(userId) ||
    String(assigned.from || '') === String(userId) ||
    String(assigned.to || '') === String(userId);
}

function formatTaskEventTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return {
    date: new Intl.DateTimeFormat('en-IN', { day:'2-digit', month:'short', year:'numeric' }).format(date),
    time: new Intl.DateTimeFormat('en-IN', { hour:'numeric', minute:'2-digit', hour12:true, timeZoneName:'short' }).format(date),
    exact: date.toISOString(),
  };
}

function SmoothCollapse({ open, id, children }) {
  return <div id={id} aria-hidden={!open} data-open={open?'true':'false'} className="rf-task-collapse"><div ref={el=>{if(el)el.inert=!open;}}>{children}</div></div>;
}

function TaskActivityRow({item,userId,onRemove,removingId,removing}) {
  const [expanded,setExpanded] = useState(false);
  const detailsId = useId();
  const {label,Icon:ActivityIcon,tone}=activityStyle(item);
  const personal=isPersonalTaskNotice(item,userId), timestamp=formatTaskEventTime(item.created_at), m=item.metadata||{};
  const actor=readableTaskValue(m.actor_name);
  const message=typeof item.message==='string'?item.message:'';
  const taskTitle=readableTaskValue(m.task_title||m.task_name)||(actor&&message.startsWith(actor+':')?message.slice(actor.length+1).trim():message);
  const changes=describeTaskChanges(item,userId);
  const preview=changes.find(change=>change.key==='status')||changes[0];
  const deleting=removing&&removingId===item.id;
  const toggle=()=>setExpanded(v=>!v);
  return <article className="rf-task-activity-entry rounded-[24px] border border-zinc-100 bg-white px-3 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-4">
    <div className="rf-task-row">
      <button type="button" aria-expanded={expanded} aria-controls={detailsId} aria-label={(expanded?'Collapse ':'Expand ')+(item.title||label)} onClick={toggle} className="rf-task-summary rf-task-toggle">
        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full',PILL_TONE[tone]||PILL_TONE.neutral)}><ActivityIcon size={17} className={ICON[tone]}/></span>
        <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-1.5"><span className={cn('rounded-full px-2 py-1 text-[11px] font-semibold',PILL_TONE[tone]||PILL_TONE.neutral)}>{label}</span><span className="rounded-full bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{personal?'My task':'Project activity'}</span>{!item.is_read&&<span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" aria-label="Unread"/>}</span><span className="mt-1 block break-words text-sm font-semibold text-zinc-950 dark:text-white sm:text-base">{item.title||label}</span>{taskTitle&&<span className={cn('mt-0.5 block line-clamp-2 text-xs leading-5 sm:text-sm',muted)}>{taskTitle}</span>}{actor&&<span className={cn('mt-0.5 block text-xs',muted)}>By {actor}</span>}</span>
      </button>
      <div className="rf-task-meta">
        {preview&&<div className="flex min-w-0 flex-wrap items-center gap-1.5">{preview.summary?<span className={cn('text-xs',muted)}>{preview.summary}</span>:preview.key==='status'||preview.key==='priority'?<><ChangeValue change={preview} value={preview.before}/><span className="text-zinc-400" aria-label="changed to"><ArrowGlyph size={15}/></span><ChangeValue change={preview} value={preview.after}/></>:<span className={cn('text-xs',muted)}>{preview.label} changed</span>}</div>}
        {timestamp&&<time dateTime={timestamp.exact} title={timestamp.exact} className={cn('inline-flex flex-wrap items-center gap-1.5 text-xs',muted)}><Clock size={13} className={ICON.neutral}/>{timestamp.date} · {timestamp.time}</time>}
      </div>
      <div className="rf-task-actions">
        {item.id&&<button type="button" disabled={removing} aria-busy={deleting} onClick={()=>onRemove(item.id)} title="Remove only this notification" aria-label={'Remove update: '+(item.title||label)} className={cn(dangerButton,'rf-task-delete !px-3',deleting&&'disabled:opacity-100 disabled:cursor-wait')}>{deleting?<RabbitBusy/>:<Trash2 size={15} className={ICON.red}/>}<span className="rf-task-delete-label">{deleting?'Removing…':'Remove'}</span></button>}
        <TaskExpandButton open={expanded} id={detailsId} onClick={toggle}/>
      </div>
    </div>
    <SmoothCollapse open={expanded} id={detailsId}>
      <div className="rf-task-details">
        {message&&message.trim()!==taskTitle?.trim()&&message.trim()!==[actor,taskTitle].filter(Boolean).join(': ')&&<p className="rf-task-detail-description text-sm leading-6 text-zinc-700 dark:text-zinc-200">{message}</p>}
        <dl className="rf-task-detail-grid" data-activity="true">
          <TaskDetailField label="Updated by" value={actor}/>
          <TaskDetailField label="Task" value={taskTitle}/>
          <TaskDetailField label="Project" value={readableTaskValue(m.project_title||m.project_name||m.project?.title)}/>
          <TaskDetailField label="Project code" value={readableTaskValue(m.project_code||m.project?.project_code)} code/>
          <TaskDetailField label="Date and time" value={timestamp?<time dateTime={timestamp.exact}>{timestamp.date} · {timestamp.time}</time>:null}/>
          <TaskDetailField label="Activity" value={<span className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',PILL_TONE[tone]||PILL_TONE.neutral)}><ActivityIcon size={13} className={ICON[tone]}/>{label}</span>}/>
        </dl>
        {changes.length>0&&<section className="mt-3 border-t border-zinc-200/70 pt-3 dark:border-zinc-700/60" aria-label="Changes">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200"><InProgressIcon size={14} className={ICON.sky}/>Change history <span className="rounded-full bg-zinc-200/80 px-1.5 py-0.5 text-[10px] tabular-nums dark:bg-zinc-700">{changes.length}</span></h4>
          <dl className="rf-task-change-list">
            {changes.map(change=><div key={change.key} className="rf-task-change-row">
              <dt className="rf-task-change-label text-sm font-semibold text-zinc-800 dark:text-zinc-100">{change.label}</dt>
              <dd className="m-0 min-w-0">
                {change.summary?<p className="break-words text-sm text-sky-700 dark:text-sky-300">{change.summary}</p>:<div className="rf-task-change-values" data-compact={['status','priority','due_date','planned_date','assigned_to'].includes(change.key)?'true':'false'}>
                  <div><p className={cn('mb-1 text-[11px] font-medium',muted)}>Previous</p><ChangeValue change={change} value={change.before}/></div>
                  <span className="rf-task-change-arrow" aria-label="changed to"><ArrowGlyph size={15}/></span>
                  <div><p className={cn('mb-1 text-[11px] font-medium',muted)}>Updated</p><ChangeValue change={change} value={change.after}/></div>
                </div>}
              </dd>
            </div>)}
          </dl>
        </section>}
      </div>
    </SmoothCollapse>
  </article>;
}

function TaskActivity({ items, loading, error, userId, onRemove, removingId, removing }) {
  const [expanded, setExpanded] = useState(false);
  const [scope, setScope] = useState('all');
  const personalCount = items.filter(item => isPersonalTaskNotice(item, userId)).length;
  const unread = items.filter(item => !item.is_read).length;
  const visible = items.filter(item => scope === 'all' || (scope === 'personal' ? isPersonalTaskNotice(item,userId) : !isPersonalTaskNotice(item,userId)));
  const pagination = useTaskPagination(visible.length,JSON.stringify([scope,userId]));
  const displayItems = visible.slice(0,pagination.limit);
  const tabs = [
    { id:'all', label:'All updates', count:items.length },
    { id:'personal', label:'My tasks', count:personalCount },
    { id:'project', label:'Project updates', count:items.length - personalCount },
  ];
  return (
    <section className={cn(card, 'overflow-hidden p-3.5 sm:p-4')} aria-label="Recent task updates">
      <button type="button" onClick={() => setExpanded(v => !v)} aria-expanded={expanded} aria-controls="task-activity-panel" className="rf-task-toggle flex w-full min-w-0 items-center gap-3 text-left">
        <span className={cn(iconBox, 'h-11 w-11')}><InProgressIcon size={18} className={items.length ? ICON.sky : 'text-zinc-400 dark:text-zinc-500'} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-zinc-950 dark:text-white">Task updates</span>
          <span className="block text-xs text-zinc-500 dark:text-zinc-400">{items.length ? `${items.length} recent ${items.length === 1 ? 'update' : 'updates'}` : loading ? 'Loading updates…' : error ? 'Could not load updates' : 'No recent updates'}</span>
        </span>
        {unread > 0 && <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{unread > 99 ? '99+' : unread}</span>}
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-100 dark:bg-zinc-800"><ChevronDown size={15} className={cn('text-zinc-500 transition-transform duration-300 motion-reduce:transition-none',expanded&&'rotate-180')}/></span>
      </button>
      <SmoothCollapse open={expanded} id="task-activity-panel"><div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <div className="mb-3 flex min-w-0 items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Task update scope">
          {tabs.map(tab => <button key={tab.id} type="button" aria-pressed={scope === tab.id} onClick={() => setScope(tab.id)}
            className={cn('inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-semibold transition-colors sm:min-h-10 sm:px-3 sm:text-xs',
              scope === tab.id ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#4B6582] dark:bg-[#4B6582]' : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800')}>
            <span className="whitespace-nowrap">{tab.label}</span><span className={cn('rounded-full px-1.5 py-0.5 text-[10px] tabular-nums', scope === tab.id ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400')}>{tab.count}</span>
          </button>)}
        </div>
        <div className="space-y-2">
          {displayItems.map((item,i)=><TaskActivityRow key={item.id||i} item={item} userId={userId} onRemove={onRemove} removingId={removingId} removing={removing}/>)}
        </div>
        {!visible.length && <div role="status" className="flex min-w-0 flex-col items-center justify-center rounded-[22px] bg-zinc-50 px-3 py-6 text-center dark:bg-zinc-800/40">
          {loading ? <RunningRabbit size={44} running eyeColor="currentColor" /> : <span className={cn(iconBox, 'mb-2 h-10 w-10')}><InProgressIcon size={18} className="text-zinc-400 dark:text-zinc-500" /></span>}
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{loading ? 'Loading updates…' : error ? 'Unable to load updates' : 'No task updates'}</p>
          <p className={cn('mt-1 max-w-xs text-xs leading-5', muted)}>{loading ? 'Checking recent activity.' : error ? 'Refresh the page to try again.' : 'New activity will appear here.'}</p>
        </div>}
        <TaskPagination pagination={pagination} noun="updates"/>
        <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2">
          <Link to="/app/notifications" className="inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-full bg-zinc-100 px-4 text-xs font-semibold text-[#3D5875] hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 sm:w-auto">All notifications <ArrowUpRight size={13} /></Link>

        </div>
      </div></SmoothCollapse>
    </section>
  );
}

function EmptyState({ filtered = false, onClear }) {
  return (
    <div className={cn(card, 'border-dashed px-5 py-12 text-center sm:py-16')}>
      <div className={cn(iconBox, 'mx-auto h-14 w-14')}>
        {filtered ? (
          <Search size={22} className={ICON.sky} />
        ) : (
          <CheckSquare size={22} className={ICON.violet} />
        )}
      </div>

      <h3 className="mt-4 text-base font-bold text-zinc-950 dark:text-white sm:text-lg">
        {filtered ? 'No tasks match your filters' : 'Your task inbox is clear'}
      </h3>

      <p className={cn('mx-auto mt-2 max-w-md text-xs leading-6 sm:text-sm', muted)}>
        {filtered
          ? 'Try another search term or clear the filters to see your tasks.'
          : 'New assigned tasks will appear here. Your original project tasks remain in their projects.'}
      </p>

      {filtered ? (
        <button type="button" onClick={onClear} className={cn(secondaryButton, 'mt-5')}>
          <RotateCcw size={15} className={ICON.neutral} />
          <span>Clear filters</span>
        </button>
      ) : (
        <Link to="/app/projects" className={cn(primaryButton, 'mt-5')}>
          <span>Browse projects</span>
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}

function RabbitBusy({neutral=false}={}) {
  return <span aria-hidden="true" className={cn('inline-flex h-5 w-7 shrink-0 items-center justify-center',neutral?'text-zinc-600 dark:text-zinc-300':'text-rose-700 dark:text-rose-300')}><RunningRabbit size={26} running eyeColor="#fafafa"/></span>;
}
function TaskRefreshGlyph({busy=false}) {
  return <span aria-hidden="true" data-running={busy?'true':'false'} className="rf-task-refresh inline-flex h-5 w-7 shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300"><RunningRabbit size={26} running={busy} eyeColor="#fafafa"/></span>;
}
function TaskSkeleton({ pageRef }) {
  return <div ref={pageRef} className={pageClass} data-loading="true">
    <style>{layoutStyles}</style>
    <div className="hidden lg:contents"><StudentGroupBreadcrumb items={breadcrumbItems}/></div>
    <section className="space-y-3 sm:space-y-4" role="status" aria-busy="true" aria-label="Loading tasks">
      <div aria-hidden="true" className={cn(card,'rf-task-ghost animate-pulse motion-reduce:animate-none')}>
        <div className="flex items-center gap-3"><div className="h-12 w-12 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-800"/><div className="min-w-0 flex-1 space-y-2.5"><div className="h-4 w-48 max-w-[85%] rounded-full bg-zinc-200 dark:bg-zinc-800"/><div className="h-3 w-80 max-w-full rounded-full bg-zinc-200 dark:bg-zinc-800"/></div></div>
        <div className="flex gap-3"><div className="h-9 min-w-0 flex-1 rounded-full bg-zinc-200 dark:bg-zinc-800"/><div className="h-9 w-[34%] rounded-full bg-zinc-200 dark:bg-zinc-800 sm:w-32"/></div>
      </div>
      <div className={cn(card,'rf-task-rabbit-card grid place-items-center px-4')}><div className="flex flex-col items-center gap-3 text-center text-zinc-600 dark:text-zinc-300"><RunningRabbit size={72} running eyeColor="#fafafa"/><p className="text-sm font-semibold text-zinc-900 dark:text-white">Loading tasks…</p></div></div>
    </section>
  </div>;
}

/* -------------------------------------------------------
   Progress & Delete Dialog
------------------------------------------------------- */

function TaskMetricStrip({ stats }) {
  const completion = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const items = [
    { label: 'All tasks', value: stats.total, icon: ListChecks, tone: 'sky' },
    { label: 'To do', value: stats.todo, icon: CircleDot, tone: 'amber' },
    { label: 'In progress', value: stats.in_progress, icon: InProgressIcon, tone: 'sky' },
    { label: 'Blocked', value: stats.blocked, icon: AlertTriangle, tone: 'red' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2, tone: 'emerald' },
    { label: 'Progress', value: completion, suffix: '%', icon: Target, tone: completion === 100 ? 'emerald' : 'violet' },
  ];

  return (
    <section className="tasks-metrics min-w-0" aria-label="Task statistics">
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div className="tasks-metric-scroll rounded-[inherit] py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
          role="region" aria-label="Task statistics" tabIndex={0}>
          <dl className="tasks-metric-track" style={{ '--metric-count': items.length }}>
            {items.map(({ label, value, icon: MetricIcon, tone, suffix = '' }) => {
              const filled = value > 0;
              return (
                <div key={label} className="tasks-metric-cell flex min-h-[40px] items-center gap-2 whitespace-nowrap px-3 py-2 xl:gap-3 xl:px-4">
                  <dt className="flex min-w-0 flex-1 items-center gap-2">
                    <MetricIcon size={18} className={filled ? ICON[tone] : 'text-zinc-400 dark:text-zinc-500'} />
                    <span className={cn('text-sm font-medium leading-5', filled ? 'text-zinc-800 dark:text-zinc-200' : muted)}>{label}</span>
                  </dt>
                  <dd className={cn('ml-auto shrink-0 text-right text-sm font-semibold tabular-nums xl:text-base', filled ? 'text-zinc-950 dark:text-white' : muted)}>{value}{suffix}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------
   Main Page
------------------------------------------------------- */

export default function MyTasksPage() {
  const pageRef = useRef(null);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedIds, setSelectedIds] = useState([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [advancedFilterOpen, setAdvancedFilterOpen] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [desktopView,setDesktopView]=useState('list');
  const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:767px)').matches);
  useEffect(()=>{
    const media=window.matchMedia('(max-width:767px)');
    const update=()=>setMobile(media.matches);
    update();
    if(media.addEventListener){media.addEventListener('change',update);return()=>media.removeEventListener('change',update);}
    media.addListener(update);return()=>media.removeListener(update);
  },[]);
  const view=mobile?'list':desktopView;

  const filterRef = useRef(null);
  const filterButtonRef = useRef(null);

  useEffect(() => {
    if (!filterDrawerOpen) return undefined;
    const dismiss = event => {
      if (!filterRef.current?.contains(event.target)) setFilterDrawerOpen(false);
    };
    const keydown = event => {
      if (event.key === 'Escape') {
        setFilterDrawerOpen(false);
        filterButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', keydown);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', keydown);
    };
  }, [filterDrawerOpen]);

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

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('rf_list_my_task_inbox');
      if (error) throw new Error(error.message);
      if (!Array.isArray(data)) throw new Error('Unexpected task inbox response.');
      return { tasks: data };
    },
    enabled: Boolean(user?.id),
    staleTime: 60_000,
    refetchInterval: false,
  });
  // Same cached notifications as the AppLayout, no extra polling.
  const noticeQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });
  const activity = useMemo(() => getTaskActivity(noticeQuery.data), [noticeQuery.data]);
  const removeActivity = useMutation({
    mutationFn: async (id) => {
      if (!activity.some(item => item.id === id)) throw new Error('Update is no longer in your inbox.');
      // Existing endpoint deletes only a notification belonging to the caller.
      // Never call the task removal or task deletion endpoint here.
      return api.deleteNotification(id);
    },
    onMutate: () => queryClient.cancelQueries({ queryKey: ['notifications'], exact: true }),
    onSuccess: async (_result, id) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'], exact: true });
      queryClient.setQueryData(['notifications'], old => Array.isArray(old?.notifications)
        ? { ...old, notifications: old.notifications.filter(item => item.id !== id) }
        : old);
      toast.success('Task update removed.');
    },
    onError: error => toast.error(error?.message || 'Could not remove this update.'),
  });

  const tasks = Array.isArray(data?.tasks)
    ? data.tasks
    : Array.isArray(data)
      ? data
      : [];

  const deletableTaskIds = tasks
    .filter((task) => canDeleteTask(task, user?.id))
    .map((task) => task.id)
    .filter(Boolean);

  const deletableIds = new Set(deletableTaskIds);
  const validSelectedIds = selectedIds.filter(id => deletableIds.has(id));

  const bulkDelete = useMutation({
    mutationFn: async ({ ids, clearAll }) => {
      const safeIds = [...new Set(ids)].filter(id => deletableIds.has(id));
      if (!clearAll && (!safeIds.length || safeIds.length !== ids.length)) throw new Error('Refresh your task inbox and try again.');
      // Deliberately never call api.deleteMyTasks: older backends physically delete tasks.
      const { data: removedIds, error } = await supabase.rpc('rf_dismiss_my_task_inbox', {
        p_task_ids: clearAll ? [] : safeIds,
        p_clear_all: Boolean(clearAll),
      });
      if (error) throw new Error(error.message);
      if (!Array.isArray(removedIds)) throw new Error('Unexpected inbox removal response.');
      return { removedIds, clearAll };
    },
    onMutate: () => queryClient.cancelQueries({ queryKey: ['my-tasks'], exact: true }),
    onSuccess: async ({ removedIds, clearAll }, { ids }) => {
      const remove = new Set(removedIds);
      // Remove confirmed inbox entries, never modify project task caches.
      queryClient.setQueryData(['my-tasks'], old => Array.isArray(old)
        ? old.filter(task => !remove.has(task.id))
        : Array.isArray(old?.tasks) ? { ...old, tasks: old.tasks.filter(task => !remove.has(task.id)) } : old);
      setSelectedIds(old => old.filter(id => !remove.has(id)));
      await queryClient.invalidateQueries({ queryKey: ['my-tasks'], exact: true }, { cancelRefetch: false });
      if (removedIds.length) toast.success(`${removedIds.length} ${removedIds.length === 1 ? 'task' : 'tasks'} removed from My Tasks.`);
      else toast.info('No matching tasks in your inbox.');
    },
    onError: error => toast.error(error?.message || 'Could not remove tasks.'),
  });

  function removeTasks(ids, clearAll = false) {
    const safeIds = [...new Set(Array.isArray(ids) ? ids : [])].filter(id => deletableIds.has(id));
    if (!safeIds.length || bulkDelete.isPending) return;
    bulkDelete.mutate({ ids: safeIds, clearAll });
  }
  function toggleTaskSelection(id) {
    if (!deletableIds.has(id) || bulkDelete.isPending) return;
    setSelectedIds(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
  }

  async function refreshTasks() {
    const [result] = await Promise.all([refetch({ cancelRefetch: false }), noticeQuery.refetch({ cancelRefetch: false })]);
    if (result.isError) toast.error('Could not refresh your tasks.');
  }

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [sort, setSort] = useState('updated_desc');
  const [showCompleted, setShowCompleted] = useState(true);

  const stats = useMemo(() => {
    const result = {
      total: tasks.length,
      todo: 0,
      in_progress: 0,
      blocked: 0,
      completed: 0,
      overdue: 0,
    };

    tasks.forEach((task) => {
      const status = normalizeStatus(task.status);
      if (Object.hasOwn(result, status)) {
        result[status] += 1;
      }
      if (isOpenTask(task) && isOverdue(task)) result.overdue += 1;
    });

    result.active = tasks.filter(isOpenTask).length;
    return result;
  }, [tasks]);

  const projects = useMemo(() => {
    const projectMap = new Map();

    tasks.forEach((task) => {
      if (!task.project_id) return;
      if (!projectMap.has(task.project_id)) {
        projectMap.set(task.project_id, {
          id: task.project_id,
          title: task.project?.title || 'Project',
          code: task.project?.project_code || '',
        });
      }
    });

    return [...projectMap.values()];
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = tasks.filter((task) => {
      const status = normalizeStatus(task.status);
      const priority = String(task.priority || 'medium').toLowerCase();

      if (!showCompleted && status === 'completed') return false;
      if (!matchesStatus(task, statusFilter)) return false;
      if (priorityFilter !== 'all' && priority !== priorityFilter) return false;
      if (projectFilter !== 'all' && String(task.project_id) !== projectFilter) {
        return false;
      }

      if (query) {
        const searchable = [
          task.title,
          task.description,
          task.project?.title,
          task.project?.project_code,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!searchable.includes(query)) return false;
      }

      return true;
    });

    const dueTime = (task) => {
      if (!task.due_date) return null;
      const time = new Date(task.due_date).getTime();
      return Number.isNaN(time) ? null : time;
    };

    const createdTime = (task) => {
      if (!task.created_at) return 0;
      const time = new Date(task.created_at).getTime();
      return Number.isNaN(time) ? 0 : time;
    };

    return result.sort((a, b) => {
      if (sort === 'priority_desc') {
        return (
          (PRIORITY[String(a.priority || 'medium').toLowerCase()]?.rank || 3) -
          (PRIORITY[String(b.priority || 'medium').toLowerCase()]?.rank || 3)
        );
      }

      if (sort === 'updated_desc') return (Date.parse(b.updated_at || b.created_at) || 0) - (Date.parse(a.updated_at || a.created_at) || 0);
      if (sort === 'created_desc') return createdTime(b) - createdTime(a);
      if (sort === 'created_asc') return createdTime(a) - createdTime(b);

      const aDue = dueTime(a);
      const bDue = dueTime(b);

      if (aDue === null && bDue === null) return 0;
      if (aDue === null) return 1;
      if (bDue === null) return -1;

      return sort === 'due_desc' ? bDue - aDue : aDue - bDue;
    });
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    projectFilter,
    sort,
    showCompleted,
  ]);

  const groupedTasks = useMemo(()=>[
    ...Object.keys(STATUS).flatMap(status=>filteredTasks.filter(task=>normalizeStatus(task.status)===status)),
    ...filteredTasks.filter(task=>!STATUS[normalizeStatus(task.status)]),
  ],[filteredTasks]);
  const taskPagination=useTaskPagination(groupedTasks.length,JSON.stringify([user?.id,search.trim().toLowerCase(),statusFilter,priorityFilter,projectFilter,sort,showCompleted]));
  const visibleTasks=groupedTasks.slice(0,taskPagination.limit);
  const visibleDeletable=visibleTasks.filter(task=>deletableIds.has(task.id));
  const statusOptions = [
    { id: 'all', label: 'All tasks', icon: ListChecks, tone: 'sky', count: stats.total },
    { id: 'open', label: 'Open tasks', icon: CheckSquare, tone: 'sky', count: stats.active },
    { id: 'todo', label: 'To do', icon: CircleDot, tone: 'amber', count: stats.todo },
    { id: 'in_progress', label: 'In progress', icon: InProgressIcon, tone: 'sky', count: stats.in_progress },
    { id: 'blocked', label: 'Blocked', icon: AlertTriangle, tone: 'red', count: stats.blocked },
    { id: 'completed', label: 'Completed', icon: CheckCircle2, tone: 'emerald', count: stats.completed },
    { id: 'overdue', label: 'Overdue', icon: DueIcon, tone: 'red', count: stats.overdue },
  ];
  const filterCount = Number(statusFilter !== 'all') + Number(priorityFilter !== 'all') + Number(projectFilter !== 'all') + Number(sort !== 'updated_desc') + Number(!showCompleted);
  const activeStatusLabel = statusOptions.find(option => option.id === statusFilter)?.label || 'All tasks';

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    projectFilter !== 'all' ||
    !showCompleted ||
    sort !== 'updated_desc';

  function selectStatus(id) {
    setStatusFilter(id);
    if (id === 'completed') setShowCompleted(true);
    setFilterDrawerOpen(false);
    filterButtonRef.current?.focus();
  }

  function clearFilters() {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setProjectFilter('all');
    setShowCompleted(true);
    setSort('updated_desc');
  }

  if (isLoading) return <TaskSkeleton pageRef={pageRef} />;

  const dash = Boolean(isError);

  return (
    <div ref={pageRef} className={pageClass}>
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={breadcrumbItems} />
      </div>

      {/* Header */}
      <section className={cn(card, 'px-4 py-3.5 sm:px-5 sm:py-4')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <ListChecks size={19} className={ICON.sky} />
            </span>

            <div className="min-w-0 flex-1">
              <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                My Tasks
              </h1>

              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                {stats.total} total · {stats.active} open · {stats.completed} completed
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refreshTasks}
              disabled={isFetching || noticeQuery.isFetching || bulkDelete.isPending}
              aria-busy={isFetching || noticeQuery.isFetching}
              className={cn(secondaryButton, 'min-h-10 w-full px-3.5 text-sm sm:w-auto')}
            >
              <TaskRefreshGlyph busy={isFetching||noticeQuery.isFetching}/>
              <span>{isFetching || noticeQuery.isFetching ? 'Refreshing' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => removeTasks(deletableTaskIds, true)}
              aria-busy={bulkDelete.isPending&&bulkDelete.variables?.clearAll}
              disabled={!deletableTaskIds.length || isFetching || bulkDelete.isPending}
              className={cn(dangerButton, 'min-h-10 w-full px-3.5 text-sm sm:w-auto')}
            >
              {bulkDelete.isPending && bulkDelete.variables?.clearAll ? (
                <RabbitBusy />
              ) : (
                <Trash2 size={15} className={ICON.red} />
              )}
              <span>{bulkDelete.isPending && bulkDelete.variables?.clearAll ? 'Removing…' : 'Clear all tasks'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Error */}
      {isError && (
        <div className={cn(card, 'flex items-start gap-3 p-4 text-sm sm:p-5')}>
          <span className={cn(iconBox, 'h-10 w-10')}>
            <AlertCircle size={18} className={ICON.red} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-zinc-950 dark:text-white">
              Unable to load your tasks
            </p>
            <p className={cn('mt-1 break-words', muted)}>
              {error?.message || 'Something went wrong while loading tasks.'}
            </p>
            <button
              type="button"
              onClick={refreshTasks}
              disabled={isFetching}
              className={cn(secondaryButton, 'mt-3 min-h-9 text-xs')}
            >
              <TaskRefreshGlyph busy={isFetching||noticeQuery.isFetching}/>
              <span>Try again</span>
            </button>
          </div>
        </div>
      )}

      {/* Desktop statistics strip */}
      {!dash && <TaskMetricStrip stats={stats} />}
      <TaskActivity items={activity} loading={noticeQuery.isLoading} error={noticeQuery.isError} userId={user?.id} onRemove={id => {if (!removeActivity.isPending) removeActivity.mutate(id);}} removingId={removeActivity.variables} removing={removeActivity.isPending} />


      {/* Search and compact notification-style filter */}
      <section ref={filterRef} className={cn(card, 'relative z-20 p-3 sm:px-4 sm:py-3')} aria-label="Search and filter tasks">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
              <Search size={16} className={search.trim() ? ICON.sky : 'text-zinc-400 dark:text-zinc-500'} />
            </span>
            <input id="task-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks"
              className="task-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-10 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 sm:text-sm" />
            {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search" className="absolute inset-y-0 right-2 my-auto grid h-8 w-8 place-items-center text-zinc-500"><X size={14} /></button>}
          </div>
          <button ref={filterButtonRef} type="button" onClick={() => setFilterDrawerOpen(v => !v)} aria-expanded={filterDrawerOpen} aria-controls="my-tasks-filter-panel"
            className={cn(secondaryButton, 'shrink-0 gap-1.5 px-3 sm:px-4', (filterDrawerOpen || filterCount > 0) && 'border-zinc-400 bg-zinc-100 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white')}>
            <FilterIcon size={15} className={filterCount ? ICON.sky : ICON.neutral} />
            <span>Filter</span>
            {filterCount > 0 ? <span className="rounded-full bg-[#3D5875] px-1.5 py-0.5 text-[10px] font-bold text-white">{filterCount}</span> : <ChevronDown size={13} className={cn('transition-transform duration-300 ease-out motion-reduce:transition-none', filterDrawerOpen && 'rotate-180')} />}
          </button>
          <TaskViewSwitch view={view} onChange={setDesktopView}/>
        </div>
        {hasFilters && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <span className={muted}>{filteredTasks.length} of {stats.total} tasks{statusFilter !== 'all' && <span className="ml-1 font-semibold text-zinc-800 dark:text-zinc-200">· {activeStatusLabel}</span>}</span>
          <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1.5 px-2 py-1 font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"><RotateCcw size={12} /> Clear filters</button>
        </div>}
        {filterDrawerOpen && (
          <div id="my-tasks-filter-panel" role="group" aria-label="Filter tasks" className="task-filter-popover absolute right-3 top-full z-30 mt-1.5 w-[292px] max-w-[calc(100vw_-_2.75rem)] rounded-[23px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:right-4 md:right-[7rem] lg:right-[10rem]">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Filter tasks</span>
              <button type="button" onClick={() => {setFilterDrawerOpen(false);filterButtonRef.current?.focus();}} aria-label="Close filter options" className="grid h-8 w-8 place-items-center text-zinc-500 dark:text-zinc-400"><X size={14} /></button>
            </div>
            <div className="task-filter-options max-h-[min(58dvh,390px)] space-y-0.5 overflow-y-auto pr-0.5">
              {statusOptions.map(option => {
                const selected = statusFilter === option.id;
                const OptionIcon = option.icon;
                return <button key={option.id} type="button" aria-pressed={selected} onClick={() => selectStatus(option.id)}
                  className={cn('flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors sm:min-h-9', selected ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70')}>
                  <OptionIcon size={16} className={option.count ? ICON[option.tone] : 'text-zinc-400 dark:text-zinc-500'} />
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  <span className="tabular-nums text-zinc-500 dark:text-zinc-400">{option.count}</span>
                  <span className="inline-flex w-4 shrink-0 justify-center">{selected && <CheckCircle2 size={13} className={ICON.emerald} />}</span>
                </button>;
              })}
              <div className="mt-1 border-t border-zinc-100 pt-1 dark:border-zinc-800">
                <button type="button" aria-expanded={advancedFilterOpen} onClick={() => setAdvancedFilterOpen(v => !v)}
                  className="flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800">
                  <FilterIcon size={15} className={ICON.neutral} /><span className="flex-1">More filters &amp; sort</span><ChevronDown size={13} className={cn('transition-transform duration-300 ease-out motion-reduce:transition-none', advancedFilterOpen && 'rotate-180')}/>
                </button>
                <SmoothCollapse open={advancedFilterOpen}><div className="space-y-2.5 px-2 pb-2 pt-1">
                  <SelectFilter label="Priority" icon={Flag} value={priorityFilter} onChange={setPriorityFilter} options={[{ value:'all',label:'All priorities' },...Object.entries(PRIORITY).map(([value,item]) => ({value,label:item.label}))]} />
                  <SelectFilter label="Project" icon={ProjectIcon} value={projectFilter} onChange={setProjectFilter} options={[{value:'all',label:'All projects'},...projects.map(project => ({value:String(project.id),label:project.title || project.code}))]} />
                  <SelectFilter label="Sort within groups" icon={ArrowDownUp} value={sort} onChange={setSort} options={[
                    {value:'updated_desc',label:'Recently updated'}, {value:'due_asc',label:'Nearest due date'}, {value:'due_desc',label:'Furthest due date'},
                    {value:'priority_desc',label:'Highest priority'}, {value:'created_desc',label:'Recently created'}, {value:'created_asc',label:'Oldest first'}
                  ]} />
                  <label className="flex min-h-9 items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300"><input type="checkbox" checked={showCompleted} onChange={event => {setShowCompleted(event.target.checked);if(!event.target.checked && statusFilter==='completed') setStatusFilter('all');}} className="h-4 w-4 accent-[#3D5875]" /> Show completed tasks</label>
                </div></SmoothCollapse>
              </div>
            </div>
            <div className="mt-1 flex items-center justify-between gap-2 border-t border-zinc-100 px-2 pt-2 dark:border-zinc-800">
              <button type="button" disabled={!hasFilters} onClick={clearFilters} className="min-h-9 px-2 text-xs font-semibold text-zinc-500 disabled:opacity-40 dark:text-zinc-400">Reset</button>
              <button type="button" onClick={() => {setFilterDrawerOpen(false);filterButtonRef.current?.focus();}} className="min-h-9 rounded-full bg-[#3D5875] px-4 text-xs font-semibold text-white dark:bg-[#4B6582]">Done</button>
            </div>
          </div>
        )}
      </section>

      {/* Tasks list */}
      <section id="your-tasks" className="scroll-mt-20 space-y-3">
        <div className="flex min-w-0 items-center justify-between gap-3 text-left">
          <div className="flex min-w-0 items-center gap-3">
            <span className={cn(iconBox, 'h-9 w-9')}>
              <ListChecks size={17} className={ICON.emerald} />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                Your tasks
              </h2>
              <p className={cn('text-xs sm:text-sm', muted)}>
                {filteredTasks.length} of {tasks.length} tasks
              </p>
            </div>
          </div>
          {deletableTaskIds.length > 0 && <button type="button" aria-pressed={selectionMode} onClick={() => {
            setSelectionMode(v => !v);
            if (selectionMode) setSelectedIds([]);
          }} disabled={bulkDelete.isPending} className={cn(secondaryButton, 'min-h-10 shrink-0 px-3 text-xs', selectionMode && 'bg-zinc-100 dark:bg-zinc-700')}>
            {selectionMode ? <X size={14}/> : <CheckSquare size={15} className={ICON.sky}/>}
            {selectionMode ? 'Cancel' : 'Select'}
          </button>}
        </div>

        {selectionMode && deletableTaskIds.length > 0 && (
          <div className={cn(card, 'flex flex-wrap items-center justify-between gap-2 px-3 py-2')}>
            <label className="flex min-h-9 cursor-pointer items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={visibleDeletable.length>0 && visibleDeletable.every(task=>validSelectedIds.includes(task.id))} disabled={bulkDelete.isPending || !visibleDeletable.length} onChange={event => {
                const visibleIds = visibleDeletable.map(task=>task.id);
                setSelectedIds(old => event.target.checked ? [...new Set([...old, ...visibleIds])] : old.filter(id => !visibleIds.includes(id)));
              }} className="h-4 w-4 accent-[#3D5875]" />
              Select visible
            </label>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{validSelectedIds.length} selected</span>
            <button type="button" onClick={() => removeTasks(validSelectedIds)} aria-busy={bulkDelete.isPending&&!bulkDelete.variables?.clearAll} disabled={!validSelectedIds.length || bulkDelete.isPending} className={cn(dangerButton, 'min-h-9 px-3 text-xs')}>
              {bulkDelete.isPending && !bulkDelete.variables?.clearAll ? <RabbitBusy /> : <Trash2 size={13} />} {bulkDelete.isPending && !bulkDelete.variables?.clearAll ? 'Removing…' : 'Remove selected'}
            </button>
          </div>
        )}
        {!isError && tasks.length === 0 ? (
          <EmptyState />
        ) : !isError && filteredTasks.length === 0 ? (
          <EmptyState filtered onClear={clearFilters} />
        ) : !isError ? (
          <div className="space-y-4">
            {Object.entries(STATUS).map(([statusKey, config]) => {
              const groupTasks = visibleTasks.filter(
                (task) => normalizeStatus(task.status) === statusKey,
              );

              if (!groupTasks.length) return null;
              const StatusIcon = config.icon;

              return (
                <div key={statusKey} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cn(iconBox, 'h-8 w-8')}>
                      <StatusIcon size={14} className={ICON[config.tone]} />
                    </span>
                    <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                      {config.label}
                    </h3>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {groupTasks.length}
                    </span>
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                  </div>

                  <div className="tasks-grid min-w-0 gap-2.5 sm:gap-3" data-view={view}>
                    {groupTasks.map((task) => (
                      <TaskCard key={task.id} task={task} view={view} canDelete={deletableIds.has(task.id)} selectMode={selectionMode} selected={validSelectedIds.includes(task.id)} onSelect={toggleTaskSelection} onDelete={removeTasks} busy={bulkDelete.isPending || isFetching} removing={bulkDelete.isPending && (bulkDelete.variables?.clearAll || bulkDelete.variables?.ids?.includes(task.id))} />
                    ))}
                  </div>
                </div>
              );
            })}

            {visibleTasks.some((task) => !STATUS[normalizeStatus(task.status)]) && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className={cn(iconBox, 'h-8 w-8')}>
                    <Layers size={14} className={ICON.neutral} />
                  </span>
                  <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    Other statuses
                  </h3>
                  <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                </div>

                <div className="tasks-grid gap-2.5 sm:gap-3" data-view={view}>
                  {visibleTasks
                    .filter((task) => !STATUS[normalizeStatus(task.status)])
                    .map((task) => (
                      <TaskCard key={task.id} task={task} view={view} canDelete={deletableIds.has(task.id)} selectMode={selectionMode} selected={validSelectedIds.includes(task.id)} onSelect={toggleTaskSelection} onDelete={removeTasks} busy={bulkDelete.isPending || isFetching} removing={bulkDelete.isPending && (bulkDelete.variables?.clearAll || bulkDelete.variables?.ids?.includes(task.id))} />
                    ))}
                </div>
              </div>
            )}
            <TaskPagination pagination={taskPagination} noun="tasks"/>
          </div>
        ) : null}
      </section>


    </div>
  );
}
