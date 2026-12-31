import { Children, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import RunningRabbit from '../../components/ui/RunningRabbit';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';

/* -------------------------------------------------------
   Styles (Extra Rounded Circular Matte-Gray System)
------------------------------------------------------- */

const layoutStyles = `
  .rf-mobile-fold-toggle,.rf-mobile-fold-summary,.rf-mobile-fold-tools,.rf-member-fold-summary {display:none;}
  @media(max-width:767px){
    .rf-mobile-fold-toggle {display:inline-flex;align-items:center;justify-content:center;flex:0 0 44px;width:44px;height:44px;border:1px solid #e4e4e7;background:#fafafa;color:#52525b;border-radius:999px;}
    .dark .rf-mobile-fold-toggle {background:#27272a;border-color:#3f3f46;color:#e4e4e7;}
    .rf-mobile-fold-toggle[aria-expanded="true"] .rf-fold-chevron {transform:rotate(180deg);}
    .rf-fold-chevron {transition:transform .18s ease;}
    .rf-mobile-fold-summary,.rf-member-fold-summary {display:block;overflow-wrap:anywhere;white-space:normal;}
    .rf-mobile-fold-tools {display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}


    .rf-mobile-section-body,.rf-member-body {min-width:0;}
    .rf-member-header {display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;}
    .rf-member-remove {grid-column:auto;justify-self:end;}
    .rf-member-header h3 {overflow-wrap:anywhere;}
    .rf-member-header .inline-flex {max-width:100%;overflow-wrap:anywhere;}

    .rf-section-heading .rf-fold-action > button {width:100%;min-height:44px;}
    .rf-section-heading .rf-fold-action-persistent {width:auto;}
  }
  @media(prefers-reduced-motion:reduce){.rf-fold-chevron {transition:none;}}


  :where(main, [role="main"]):has(.group-submission),
  :where(main, [role="main"]) :where(div, section, article):has(.group-submission),
  :where(div, section, article):has(> .group-submission) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.group-submission),
  :where(div, section, article):has(> .group-submission) {
    padding-block-start: 0 !important;
  }

  .group-submission {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: group-submission / inline-size;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .group-submission .submission-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .group-submission .submission-card { border-radius: 34px; }
  }
  .group-submission .submission-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .group-submission .submission-panel { border-radius: 30px; }
  }
  .group-submission .submission-icon { border-radius: 9999px; }

  .group-submission :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .submission-control) {
    border-radius: 9999px;
  }

  .group-submission :is(button, a, select, label.submission-control):focus-visible,
  .group-submission label.submission-control:focus-within {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .group-submission .submission-field-with-icon {
    padding-inline-start: 2.75rem;
  }

  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

  .submission-stats {
    display: none;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
  @media (min-width: 640px) {
    .submission-stats { display: grid; }
  }
  @media (min-width: 1024px) {
    .submission-stats {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1rem;
    }
  }

  .submission-member-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.875rem;
  }
  @media (min-width: 640px) {
    .submission-member-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
  }
  @media (min-width: 1120px) {
    .submission-member-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .group-submission .rf-refresh { --rf-rabbit-eye:#3d5875; min-width:176px; min-height:48px; white-space:nowrap; overflow-wrap:normal; word-break:normal; gap:9px; padding-inline:14px; }
  .group-submission .rf-refresh > span:last-child { white-space:nowrap; flex-shrink:0; overflow-wrap:normal; word-break:normal; }
  .group-submission .rf-refresh[aria-busy="true"] { opacity:1; cursor:progress; }
  .group-submission .rf-refresh-glyph { width:28px; height:26px; flex:0 0 28px; display:grid; place-items:center; color:#09956c; }
  .dark .group-submission .rf-refresh { --rf-rabbit-eye:#252526; }
  .dark .group-submission .rf-refresh-glyph { color:#42c8a0; }
  .rf-submission-popup { position:fixed; z-index:1100; box-sizing:border-box; margin:0; overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain; box-shadow:0 12px 38px #00000020; border-radius:20px; scrollbar-width:thin; }
  .rf-submission-popup li { border-radius:15px; }
  .rf-submission-popup :focus-visible { outline:2px solid #89acc8; outline-offset:-2px; }
  .rf-submission-popup-host { display:contents; }
  /* Native dialog is portaled to document.body, outside workspace containers. */
  dialog.rf-submission-dialog {
    position:fixed!important; inset:auto!important; top:50%!important; left:50%!important;
    transform:translate(-50%,-50%)!important; margin:0!important;
    width:min(28rem,calc(100vw - 24px))!important;
    max-width:calc(100vw - 24px)!important; max-height:calc(100dvh - 24px)!important;
    min-width:0!important; min-height:0!important; padding:0!important; border:0!important;
    border-radius:28px; box-sizing:border-box; background:transparent!important; color:inherit;
    overflow:auto; overscroll-behavior:contain; scrollbar-width:thin;
    box-shadow:0 18px 60px rgb(0 0 0 / .22);
  }
  dialog.rf-submission-dialog[data-wide="true"] {width:min(56rem,calc(100vw - 24px))!important;}
  dialog.rf-submission-dialog::backdrop {background:rgb(9 9 11 / .50);backdrop-filter:blur(2px);}
  .rf-submission-dialog .submission-card {border-radius:28px;box-shadow:none;}
  .rf-submission-dialog .rf-dialog-title {overflow-wrap:anywhere;}
  .rf-submission-dialog .rf-dialog-footer {display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;}
  .rf-submission-dialog .rf-dialog-footer button {min-height:44px;}
  .rf-submission-dialog .rf-dialog-close {width:40px;height:40px;flex-shrink:0;display:grid;place-items:center;border-radius:50%;border:1px solid #e4e4e7;background:#fafafa;color:#52525b;}
  .dark .rf-submission-dialog .rf-dialog-close {border-color:#3f3f46;background:#27272a;color:#e4e4e7;}
  @media(max-width:639px){
    dialog.rf-submission-dialog {border-radius:24px;}
    .rf-submission-dialog .submission-card {border-radius:24px;}
    .rf-submission-dialog .rf-dialog-footer {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));}
    .rf-submission-dialog .rf-dialog-footer button {width:100%;padding-inline:8px;}
    .rf-submission-dialog .rf-preview-header {flex-wrap:wrap;gap:10px;}
    .rf-submission-dialog .rf-preview-header > :first-child {flex:1 1 100%;}
    .rf-submission-dialog .rf-preview-header > :last-child {width:100%;justify-content:flex-end;}
  }
  .rf-png-icon {display:inline-block;vertical-align:middle;flex-shrink:0;line-height:0;}
  .rf-field-icon {transition:color .16s ease;}
  .rf-field-icon[data-icon-state="empty"] {color:#92929e;}
  .dark .rf-field-icon[data-icon-state="empty"] {color:#a1a1aa;}
  @media(prefers-reduced-motion:reduce){.rf-field-icon {transition:none;}}
  .group-submission .rf-skeleton-line { background:#e5e7eb; border-radius:999px; }
  .dark .group-submission .rf-skeleton-line { background:#3f3f46; }
  .group-submission .rf-stat-skeleton { border:1px solid #e4e4e7; border-radius:28px; background:white; }
  .dark .group-submission .rf-stat-skeleton { background:#18181b; border-color:#3f3f46; }
  .group-submission .rf-progress-track { height:5px; background:#e4e4e7; overflow:hidden; border-radius:999px; }
  .dark .group-submission .rf-progress-track { background:#3f3f46; }
  .group-submission .rf-progress-track > span { display:block; height:100%; background:#3D5875; border-radius:999px; }
  .dark .group-submission .rf-progress-track > span { background:#89acc8; }
  @media(max-width:767px){
    .group-submission .submission-header-actions {display:grid; grid-template-columns:minmax(0,1fr);gap:9px;width:100%;}
    .group-submission .rf-refresh { min-width:0; width:100%; }
    .group-submission .submission-header-actions > button {min-height:48px;font-size:14px;}
    .group-submission .rf-mobile-head-title {font-size:18px;line-height:1.35;}
    .group-submission :is(input,textarea) {font-size:16px;}
  }


  .group-submission .rf-mobile-fold-toggle {display:inline-flex;align-items:center;justify-content:center;flex:0 0 42px;width:42px;height:42px;border:1px solid #e4e4e7;background:#fafafa;color:#52525b;border-radius:999px;}
  .dark .group-submission .rf-mobile-fold-toggle {background:#27272a;border-color:#3f3f46;color:#e4e4e7;}
  .rf-mobile-fold-toggle[aria-expanded="true"] .rf-fold-chevron {transform:rotate(180deg);}
  .rf-fold-chevron {transition:transform .3s ease;}
  .group-submission .rf-mobile-fold-tools {display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}
  .group-submission .rf-mobile-section-body,.group-submission .rf-member-body,.group-submission .rf-smooth-body {display:grid;grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows .32s cubic-bezier(.22,.8,.26,1),opacity .22s ease,visibility 0s;min-width:0;}
  .group-submission .rf-fold-inner {min-height:0;min-width:0;overflow:hidden;}
  .group-submission :is(input,textarea,select):focus {outline:none;box-shadow:inset 0 0 0 1px #71717a; border-color:#71717a;}
  .dark .group-submission :is(input,textarea,select):focus {box-shadow:inset 0 0 0 1px #a1a1aa;border-color:#a1a1aa;}
  .group-submission select:focus-visible {outline:none;}

  .group-submission :is([data-mobile-collapsed="true"] > .rf-mobile-section-body,[data-member-collapsed="true"] > .rf-member-body,[data-collapsed="true"] > .rf-smooth-body) {grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows .32s cubic-bezier(.22,.8,.26,1),opacity .18s ease,visibility 0s .32s;pointer-events:none;}
  .group-submission :is([data-mobile-collapsed="true"] > .rf-section-heading,[data-member-collapsed="true"] > .rf-member-header) {margin-bottom:0;padding-bottom:0;border-bottom:0;}
  .group-submission .rf-section-heading,.group-submission .rf-member-header {transition:margin .32s ease,padding .32s ease;}
  .group-submission .rf-mobile-fold-summary,.group-submission .rf-member-fold-summary {display:block;overflow-wrap:anywhere;}
  .rf-action-rabbit {line-height:0;vertical-align:middle;}
  .rf-rabbit-idle * {animation-play-state:paused!important;}
  .rf-rabbit-idle .rf-running-rabbit-speed {display:none!important;}
  .group-submission .rf-skeleton-line {animation:rfGroupGhost 1.6s ease-in-out infinite;}
  @keyframes rfGroupGhost {0%,100%{opacity:.9}50%{opacity:.48}}
  .group-submission .rf-refresh {min-width:132px;}
  .group-submission .rf-refresh[aria-busy="true"] {opacity:1;}
  .group-submission .rf-progress-track > span {transition:width .3s ease;}
  .group-submission [aria-expanded="true"] > .rf-detail-chevron {transform:rotate(180deg);}
  @media(max-width:767px){.group-submission .submission-header-actions{grid-template-columns:minmax(0,1fr) minmax(0,1fr);}.group-submission .rf-refresh{min-width:0;padding-inline:8px;}.group-submission .rf-member-header{grid-template-columns:auto minmax(0,1fr) auto auto;}.group-submission .rf-mobile-fold-toggle{width:38px;height:38px;flex-basis:38px;}}
  @media(prefers-reduced-motion:reduce){.group-submission *, .rf-action-rabbit *{animation-duration:0s!important;transition-duration:0s!important;transition-delay:0s!important;}}

`;

/* -------------------------------------------------------
   Solid PNG Icons
------------------------------------------------------- */

// Shared public PNG assets; fallback keeps controls usable if an asset is missing.
// Both shared-folder spellings and prior ResearchFlow header/footer directories are supported.
const GROUP_ICON_BASE = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/researchFlowIcons`;
// Reuse existing assets; semantic SVG fallback if the matching PNG is missing.
function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = GROUP_ICON_BASE + '/' + file;
    const filled = /rf-icon-filled/.test(className || '');
    const empty = !filled && /rf-icon-empty|text-zinc-400|text-zinc-500/.test(className || '');
    // Preserve character artwork; tint monochrome PNGs with the semantic state color.
    const preserve = /^rf-(faculty|student)\.png$/.test(file) && !/text-white/.test(className || '');
    return (
      <span {...props} aria-hidden="true" className={cn('rf-group-glyph shrink-0',className)} data-icon-state={className?.includes('rf-icon-empty') ? 'empty' : className?.includes('rf-icon-filled') ? 'filled' : undefined}
        style={{display:'inline-grid',width:size,height:size,gridTemplate:'100% / 100%',verticalAlign:'middle',...style}}>
        {status !== 'error' && <img src={url} alt="" draggable={false} width={size} height={size}
          onLoad={() => setStatus('loaded')} onError={() => setStatus('error')}
          style={{gridArea:'1 / 1',width:'100%',height:'100%',opacity:0,pointerEvents:'none'}} />}
        {status === 'loaded' && preserve ? <img src={url} alt="" draggable={false} style={{gridArea:'1 / 1',width:'100%',height:'100%',objectFit:'contain',filter:empty?'grayscale(1) opacity(.65)':'none'}}/> : status === 'loaded' ? <span style={{gridArea:'1 / 1',width:'100%',height:'100%',backgroundColor:'currentColor',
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


const AlertCircle = SolidAlertCircleIcon;
const AlertTriangle = SolidWarningIcon;
const Archive = SolidArchiveIcon;
const ArrowLeft = solidIcon('rf-arrow-left.png', 'M21 10.5H8l5-5-2-2L2 12l9 8.5 2-2-5-5h13Z');
const ArrowDownCircle = solidIcon('rf-arrow-down-circle.png', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.3 4h2.6v8l3.6-3.6 1.8 1.8-6.7 6.7-6.7-6.7 1.8-1.8 3.6 3.6Z');
const Award = solidIcon('rf-award.png', 'M12 2a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM7 16l-2 6 7-3 7 3-2-6Z');
const BadgeCheck = solidIcon('rf-badge-check.png', 'M12 1 15 4l5 .5.5 4.5L23 12l-2.5 3-.5 4.5-5 .5-3 3-3-3-5-.5-.5-4.5L1 12l2.5-3L4 4.5 9 4Zm-1.5 15 7-7-2-2-5 5-2-2-2 2Z');
const BookOpen = SolidBookIcon;
const Briefcase = solidIcon('rf-briefcase.png', 'M8 3h8v4h5l2 2v4H1V9l2-2h5Zm2 2v2h4V5ZM1 15h9v2h4v-2h9v5l-2 2H3l-2-2Z');
const Building2 = solidIcon('rf-building2.png', 'M3 2h13v20H3Zm3 3v3h3V5Zm5 0v3h3V5ZM6 10v3h3v-3Zm5 0v3h3v-3ZM6 15v3h3v-3Zm5 0v3h3v-3ZM18 9h4v13h-4Z');
const CalendarDays = SolidSessionIcon;
const Check = SolidCheckIcon;
const CheckCircle2 = SolidCheckCircleIcon;
const CheckSquare = solidIcon('rf-check-square.png', 'M3 2h18v20H3Zm3 10 4 4 8-8-2-2-6 6-2-2Z');
const ChevronDown = SolidChevronDownIcon;
const CircleDot = SolidActiveIcon;
const ClipboardList = SolidReviewIcon;
const Clock3 = SolidClockIcon;
const Code2 = solidIcon('rf-code2.png', 'M8 5 1 12l7 7 2-2-5-5 5-5Zm8 0-2 2 5 5-5 5 2 2 7-7Zm-3-3-3 20h2.5l3-20Z');
const Compass = solidIcon('rf-compass.png', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm5.5 4.5-3 8-8 3 3-8Z');
const Copy = solidIcon('rf-copy.png', 'M8 2h13v16H8ZM3 6h3v14h11v2H3Z');
const Crown = solidIcon('rf-crown.png', 'M2 5l5 5 5-7 5 7 5-5-3 13H5Zm3 15h14v2H5Z');
const Download = solidIcon('rf-download.png', 'M10.5 2h3v11l4-4 2 2-7.5 7.5L4.5 11l2-2 4 4ZM2 18h3v3h14v-3h3v5H2Z');
const ExternalLink = SolidArrowUpRightIcon;
const Eye = solidIcon('rf-eye.png', 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Zm11-5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
const FileArchive = solidIcon('rf-file-archive.png', 'M4 2h10l6 6v14H4Zm8 2v5h5Zm-2 6h3v2h-3Zm3 2h3v2h-3Zm-3 2h3v2h-3Zm0 3v3h6v-3Z');
const FileCheck2 = solidIcon('rf-file-check2.png', 'M4 2h10l6 6v14H4Zm9 2v5h5ZM7 15l3 3 7-7-1.8-1.8-5.2 5.2-1.2-1.2Z');
const FileCode2 = solidIcon('rf-file-code2.png', 'M4 2h10l6 6v14H4Zm9 2v5h5ZM9 10l-4 4 4 4 1.5-1.5L8 14l2.5-2.5Zm6 0-1.5 1.5L16 14l-2.5 2.5L15 18l4-4Z');
const FileSpreadsheet = solidIcon('rf-file-spreadsheet.png', 'M4 2h10l6 6v14H4Zm9 2v5h5ZM7 11v8h10v-8Zm2 2h2v1H9Zm4 0h2v1h-2Zm-4 3h2v1H9Zm4 0h2v1h-2Z');
const FileText = solidIcon('rf-file-text.png', 'M4 2h10l6 6v14H4Zm9 2v5h5ZM7 11v2h10v-2Zm0 4v2h10v-2Zm0 4v1h7v-1Z');
const FolderKanban = solidIcon('rf-projects.png', 'M2 5h8l2 2h10v14H2Z');
const SubmissionProject = solidIcon('rf-projects.png', 'M2 5h8l2 2h10v14H2Z');
const SubmissionApproval = solidIcon('rf-shield-check.png', 'M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6Z');
const SubmissionDraft = solidIcon('rf-project-draft.png', 'M5 2h9l5 5v15H5Z');
const SubmissionGroup = SolidGroupsIcon;
const CodeRepoIcon = solidIcon('rf-code-repo-icon.png', 'M5 2a3 3 0 0 0-1 5.8v8.4A3 3 0 1 0 6 16V7.8A3 3 0 0 0 5 2Zm13 0a3 3 0 0 0-1 5.8V9c0 4-3 5-8 5H7v2h2c7 0 10-3 10-7V7.8A3 3 0 0 0 18 2Z');
const Globe = solidIcon('rf-globe.png', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM4 11h4l1-6a8 8 0 0 0-5 6Zm0 2a8 8 0 0 0 5 6l-1-6Zm6 0c0 4 1 7 2 7s2-3 2-7Zm0-2h4c0-4-1-7-2-7s-2 3-2 7Zm6 0h4a8 8 0 0 0-5-6Zm0 2-1 6a8 8 0 0 0 5-6Z');
const GraduationCap = SolidGraduationIcon;
const Hash = solidIcon('rf-hash.png', 'M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z');
const RegistrationIcon = solidIcon('rf-register.png', 'M3 3h18v18H3Zm4 4v2h10V7Zm0 5v2h10v-2Zm0 5v2h6v-2Z');
const RollNumberIcon = solidIcon('rf-badge-check.png', 'M3 4h18v16H3Zm3 3v5h5V7Zm7 1v2h5V8Zm0 4v2h5v-2ZM6 15v2h12v-2Z');
const Hourglass = SolidPendingIcon;
const ImageIcon = solidIcon('rf-image-icon.png', 'M2 3h20v18H2Zm5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-3 12h16l-5-7-4 5-3-3Z');
const ProfileIcon = solidIcon('rf-student.png', 'M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM3 22v-2a9 9 0 0 1 18 0v2Z');

const Mail = solidIcon('rf-mail.png', 'M2 4h20v16H2Zm2 3 8 6 8-6V5l-8 6-8-6Z');
const MessageSquare = solidIcon('rf-message-square.png', 'M2 3h20v15H8l-6 4Zm4 4v2h12V7Zm0 4v2h9v-2Z');
const Music = solidIcon('rf-music.png', 'M9 3v13a4 4 0 1 0 2 3V8l9-2v8a4 4 0 1 0 2 3V1Z');
const Phone = solidIcon('rf-phone.png', 'M4 2h5l2 6-4 2a16 16 0 0 0 7 7l2-4 6 2v5c0 2-2 2-3 2C9 22 2 15 2 5c0-2 1-3 2-3Z');
const Plus = solidIcon('rf-plus.png', 'M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z');
const RefreshCw = SolidRefreshIcon;
const RotateCcw = SolidResetIcon;
const Save = solidIcon('rf-save.png', 'M3 2h15l3 3v17H3Zm4 2v6h9V4ZM7 14v6h10v-6Z');
const SendHorizonal = SolidSubmittedIcon;
const ShieldCheck = SolidShieldCheckIcon;
const Sparkles = solidIcon('rf-sparkles.png', 'M12 1l2.5 7.5L22 11l-7.5 2.5L12 21l-2.5-7.5L2 11l7.5-2.5ZM20 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z');
const Tag = solidIcon('rf-tag.png', 'M2 2h10l10 10-10 10L2 12Zm5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z');
const Target = solidIcon('rf-target.png', 'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm0 3a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z');
const Trash2 = solidIcon('rf-trash2.png', 'M8 2h8l1 3h5v2H2V5h5Zm-3 7h14l-1 13H6Zm4 2v8h2v-8Zm4 0v8h2v-8Z');
const TrendingUp = solidIcon('rf-trending-up.png', 'M2 17l7-7 4 4 6-7h-5V4h9v9h-3V9l-7 8-4-4-6 6Z');
const UnlockKeyhole = solidIcon('rf-unlock-keyhole.png', 'M6 10V7a6 6 0 0 1 12 0h-3a3 3 0 0 0-6 0v3h11v12H4V10Zm6 3a2 2 0 0 0-1 3.7V19h2v-2.3A2 2 0 0 0 12 13Z');
const Upload = solidIcon('rf-upload.png', 'M10.5 19h3V8l4 4 2-2L12 2.5 4.5 10l2 2 4-4ZM2 18h3v3h14v-3h3v5H2Z');
const UploadCloud = solidIcon('rf-upload-cloud.png', 'M6 18a5 5 0 1 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8h-4v-5l2 2 2-2-7-7-7 7 2 2 2-2v5Z');
const UserCheck = SolidSupervisorIcon;
const UserRound = solidIcon('rf-student.png', 'M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM3 22v-2a9 9 0 0 1 18 0v2Z');
const Users = SolidGroupsIcon;
const Video = solidIcon('rf-video.png', 'M2 5h13v14H2Zm15 4 5-3v12l-5-3Z');
const Workflow = solidIcon('rf-workflow.png', 'M2 2h8v7H2Zm12 13h8v7h-8ZM5 11h2v6h5v2H5ZM12 5h7v8h-2V7h-5Z');
const X = SolidCloseIcon;
const SessionCalendar = SolidSessionIcon;
const AcademicYearLayers = SolidAcademicYearIcon;
const LockClosed = solidIcon('rf-lock-closed.png', 'M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10Zm3 0h6V7a3 3 0 0 0-6 0Zm3 3a2 2 0 0 0-1 3.7V19h2v-2.3A2 2 0 0 0 12 13Z');

/* -------------------------------------------------------
   Matte-gray neutral tokens (matching GroupSubmissionDetailPage)
------------------------------------------------------- */

const card =
  'submission-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

function ActionRabbit({size=28,idle=false,danger=false,className}) {
  return <span aria-hidden="true" className={cn('rf-action-rabbit inline-flex shrink-0 items-center justify-center',idle&&'rf-rabbit-idle',danger&&'text-rose-600 dark:text-rose-300',className)}><RunningRabbit size={size} running={!idle} eyeColor="var(--rf-rabbit-eye, #a1a1aa)"/></span>;
}

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'submission-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const fieldBase =
  'w-full min-w-0 border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800 dark:focus:ring-0 sm:text-sm';

const input = `${fieldBase} min-h-11 rounded-full`;
const textArea = `${fieldBase} min-h-24 resize-y rounded-[28px] leading-6 sm:min-h-28 sm:rounded-[32px]`;
const inputWithIcon = `${input} submission-field-with-icon`;

const label =
  'mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full submission-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white  dark:border-[#6885A5] dark:bg-[#4B6582] ',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700  dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200  sm:px-4',
);

const confirmDangerButton = cn(buttonBase, 'border-0 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20');

const dangerButton = cn(
  buttonBase,
  'border-0 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 disabled:aria-busy:opacity-100 sm:px-4',
);

const ICON_TONE = {
  sky: 'text-sky-600 dark:text-sky-400',
  violet: 'text-indigo-600 dark:text-indigo-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  orange: 'text-orange-600 dark:text-orange-400',
  red: 'text-rose-600 dark:text-rose-400',
  rose: 'text-rose-600 dark:text-rose-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
};

/* Adaptive icons: filled -> colored icon only, empty -> muted gray icon */
const EMPTY_ICON = 'text-zinc-400 dark:text-zinc-400';

const ICON_AUTO_TONE = new Map([
  [Users, 'sky'],
  [Phone, 'emerald'],
  [UserRound, 'violet'],
  [Hash, 'violet'],
  [RegistrationIcon, 'violet'],
  [RollNumberIcon, 'sky'],
  [BadgeCheck, 'emerald'],
  [Mail, 'orange'],
  [BookOpen, 'orange'],
  [GraduationCap, 'emerald'],
  [Sparkles, 'amber'],
  [Compass, 'sky'],
  [Tag, 'violet'],
  [CalendarDays, 'orange'],
  [Code2, 'emerald'],
  [UserCheck, 'emerald'],
  [Building2, 'violet'],
  [CodeRepoIcon, 'violet'],
  [Globe, 'sky'],
  [ProfileIcon, 'sky'],
  [Crown, 'amber'],
]);

function isFilled(value) {
  if (value == null) return false;
  if (Array.isArray(value)) return value.some(isFilled);
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  if (value instanceof Date) return Number.isFinite(value.getTime());
  if (typeof value === 'object') return false;
  return String(value).trim() !== '';
}

function adaptiveIconClass(filled, tone) {
  return filled ? cn('rf-icon-filled', ICON_TONE[tone === 'slate' ? 'sky' : tone] || ICON_TONE.sky) : cn('rf-icon-empty',EMPTY_ICON);
}

const REJECTION_DISPLAY_DURATION = 30 * 60 * 1000;

const emptyMember = (role = '') => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  name: '',
  registration_no: '',
  roll_no: '',
  email: '',
  phone: '',
  branch: '',
  semester: '',
  role,
  avatar_url: '',
});

const initialForm = () => ({
  team_name: '',
  team_leader: '',
  leader_id: null,
  member_names: '',
  project_title: '',
  project_summary: '',
  project_domain: '',
  project_type: 'Major Project',
  problem_statement: '',
  objectives: '',
  methodology: '',
  expected_outcome: '',
  technologies: '',
  github_url: '',
  linkedin_url: '',
  demo_url: '',
  phone: '',
  faculty_name: '',
  department: '',
  start_date: '',
  members: [
    emptyMember('Member'),
    emptyMember('Developer'),
    emptyMember('Designer / Researcher'),
    emptyMember('Member'),
  ],
});

/* -------------------------------------------------------
   Data & Status Helpers
------------------------------------------------------- */

function errorMessage(error,fallback){
  const message=error?.response?.data?.error?.message||error?.response?.data?.message||error?.response?.error?.message||error?.message;
  return typeof message==='string'&&message.trim()?message:fallback;
}

function apiStatus(err) {
  return Number(err?.status ?? err?.statusCode ?? err?.response?.status ?? 0);
}
function missingRoute(err) {
  return apiStatus(err)===404 && (err?.code==='ROUTE_NOT_FOUND'||/route|cannot\s+(get|post|delete)|not implemented/i.test(String(err?.message || '')));
}
function groupFilesIssue(err) {
  const status=apiStatus(err);
  const code=String(err?.code||err?.response?.data?.error?.code||err?.response?.error?.code||'');
  if(missingRoute(err)||code==='ROUTE_NOT_FOUND')return {title:'Supporting files unavailable (404)',detail:'The running backend has no supporting-files route. Check the route mount and restart the API server.'};
  if(status===503||code==='FILES_NOT_CONFIGURED')return {title:'Supporting files storage is not configured',detail:'Apply the supporting-files SQL migration to the connected Supabase project, then retry.'};
  if(status===401)return {title:'Session expired (401)',detail:'Sign in again, then retry.'};
  if(status===403)return {title:'File access denied (403)',detail:'Check group membership and submission access.'};
  if(status===404)return {title:'Submission files not found (404)',detail:'Refresh the submission and verify the group and submission IDs.'};
  return {title:status?'Could not load supporting files ('+status+')':'Could not connect to supporting files',detail:status>=500?'The API returned a server error. Check the backend logs and retry.':status?'Refresh the submission and retry.':'Check the API server connection and retry.'};
}
function identifiers(member) {
  const p=member?.profile || member?.student || member || {};
  return {registrationNumber:String(p.registration_no ?? p.registration_number ?? p.reg_no ?? member?.registration_number ?? member?.registration_no ?? '').trim(),rollNumber:String(p.roll_no ?? p.roll_number ?? member?.roll_number ?? member?.roll_no ?? '').trim()};
}
function studentMatches(student,registrationNumber,rollNumber) {
  const current=identifiers(student);
  return (!registrationNumber||current.registrationNumber.toLowerCase()===registrationNumber.toLowerCase()) &&
    (!rollNumber||current.rollNumber.toLowerCase()===rollNumber.toLowerCase());
}
function uniqueRosterMatch(roster, registration, roll) {
  if (!registration && !roll) return null;
  const matches = roster.filter(student => studentMatches(student, registration, roll));
  return matches.length === 1 ? matches[0] : null;
}
function mergeStudent(member, student) {
  if(!student)return member;
  const p=student.profile||student.student||student;
  const ids=identifiers(student);
  const next={...member};
  const fields={name:p.full_name||p.name,registration_no:ids.registrationNumber,roll_no:ids.rollNumber,email:p.email,phone:p.phone||p.phone_number,branch:p.branch||p.department?.name,semester:p.semester,avatar_url:extractAvatarUrl(student)};
  for(const [key,value] of Object.entries(fields))if(value!=null&&typeof value!=='object'&&String(value).trim()&&!String(next[key]||'').trim())next[key]=String(value);
  return Object.keys(next).some(key=>next[key]!==member[key])?next:member;
}
function filesFromResponse(response) {
  const data=response?.data??response;
  const files=Array.isArray(data)?data:data?.files??data?.items;
  return Array.isArray(files)?files:null;
}

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function getRejectionTimestamp(submission) {
  if (!submission) return null;

  const candidates = [
    submission.rejected_at,
    submission.rejection_at,
    submission.rejection_date,
    submission.reviewed_at,
    submission.reviewedAt,
    submission.status_updated_at,
    submission.statusUpdatedAt,
    submission.updated_at,
    submission.updatedAt,
  ];

  for (const value of candidates) {
    if (!value) continue;
    const timestamp = new Date(value).getTime();
    if (Number.isFinite(timestamp) && timestamp > 0) return timestamp;
  }

  return null;
}

function getStatusInfo(submission, now = Date.now()) {
  if (!submission) {
    return {
      key: 'draft',
      label: 'Draft',
      description: 'Your project has not been submitted yet.',
    };
  }

  if (submission.faculty_review?.decision === 'approved') {
    return {
      key: 'accepted',
      label: 'Accepted',
      description: 'Faculty approved your group submission.',
    };
  }

  if (submission.faculty_review?.decision === 'rejected') {
    return {
      key: 'rejected',
      label: 'Rejected',
      description: 'Read the faculty feedback for what needs improvement.',
    };
  }

  const acceptedStatuses = new Set([
    'accepted',
    'approved',
    'accepted_final',
    'approved_final',
    'final_accepted',
    'final_approved',
  ]);

  const rejectedStatuses = new Set([
    'rejected',
    'declined',
    'not_approved',
    'disapproved',
  ]);

  const originalStatuses = [
    submission.status,
    submission.project_status,
    submission.review_status,
    submission.approval_status,
    submission.faculty_status,
    submission.faculty_decision,
    submission.review_decision,
    submission.decision,
    submission.review?.status,
    submission.review?.decision,
    submission.faculty_review?.status,
    submission.faculty_review?.decision,
    submission.latest_review?.status,
    submission.latest_review?.decision,
  ]
    .map(normalizeStatus)
    .filter(Boolean);

  if (originalStatuses.some((status) => acceptedStatuses.has(status))) {
    return {
      key: 'accepted',
      label: 'Accepted',
      description: 'Your project has been accepted by faculty.',
    };
  }

  if (originalStatuses.some((status) => rejectedStatuses.has(status))) {
    const rejectedAt = getRejectionTimestamp(submission);
    if (rejectedAt && now - rejectedAt >= REJECTION_DISPLAY_DURATION) {
      return {
        key: 'submitted',
        label: 'Submitted',
        description: 'Your project has been submitted to faculty.',
      };
    }
    return {
      key: 'rejected',
      label: 'Rejected',
      description: 'Faculty has rejected this submission.',
    };
  }

  const status = normalizeStatus(submission.status);
  if (['submitted', 'under_review', 'under_revision', 'resubmitted', 'approval_requested'].includes(status)) {
    return {
      key: 'submitted',
      label: 'Submitted',
      description: 'Your project has been submitted to faculty.',
    };
  }

  return {
    key: 'draft',
    label: 'Draft',
    description: 'Your project is currently saved as a draft.',
  };
}

function getFacultyFeedback(submission) {
  if (!submission) return '';

  const candidates = [
    submission.faculty_review?.feedback,
    submission.resubmission_feedback,
    submission.resubmissionFeedback,
    submission.faculty_feedback,
    submission.facultyFeedback,
    submission.review_feedback,
    submission.reviewFeedback,
    submission.review_comment,
    submission.reviewComment,
    submission.faculty_comment,
    submission.facultyComment,
    submission.rejection_reason,
    submission.rejectionReason,
    submission.feedback,
    submission.review?.feedback,
    submission.review?.comment,
    submission.resubmission_review?.feedback,
    submission.resubmission_review?.comment,
  ];

  const message = candidates.find((value) => typeof value === 'string' && value.trim());
  return message?.trim() || '';
}

function extractAvatarUrl(obj) {
  if (!obj || typeof obj !== 'object') return '';
  return (
    obj.avatar_url ||
    obj.avatarUrl ||
    obj.profile_picture ||
    obj.profilePicture ||
    obj.profile_image ||
    obj.profileImage ||
    obj.profile_photo ||
    obj.profilePhoto ||
    obj.photo_url ||
    obj.photoUrl ||
    obj.photo ||
    obj.image_url ||
    obj.imageUrl ||
    obj.image ||
    obj.avatar ||
    obj.picture ||
    obj.user?.avatar_url ||
    obj.user?.avatarUrl ||
    obj.user?.profile_picture ||
    obj.user?.profile_image ||
    obj.user?.photo_url ||
    obj.profile?.avatar_url ||
    obj.profile?.avatarUrl ||
    obj.profile?.photo_url ||
    obj.profile?.profile_image ||
    obj.student?.photo_url ||
    obj.student?.avatarUrl ||
    obj.profile?.profile_picture ||
    obj.student?.avatar_url ||
    obj.student?.profile_picture ||
    obj.metadata?.avatar_url ||
    obj.user_metadata?.avatar_url ||
    ''
  );
}

/* -------------------------------------------------------
   Summary Parser
------------------------------------------------------- */

const SUMMARY_LABELS = [
  'Team leader',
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
  ['team_leader', 'Team leader'],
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

function parseSummarySections(raw) {
  const result = { project_summary: '' };
  if (!raw || typeof raw !== 'string') return result;

  for (const [key, lbl] of SECTION_MAP) {
    const re = new RegExp(
      `(?:^|\\n\\n)${lbl}:[ \\t]*([\\s\\S]*?)(?=\\n\\n(?:${LABEL_ALT})\\b|$)`,
      'gi',
    );
    let last = null;
    let m;
    while ((m = re.exec(raw))) last = m;
    if (last?.[1]?.trim()) result[key] = last[1].trim();
  }

  const idx = raw.search(new RegExp(`(?:^|\\n\\n)(?:${LABEL_ALT})\\b`, 'i'));
  result.project_summary = idx === -1 ? raw.trim() : raw.slice(0, idx).trim();
  return result;
}

function parseMembersFromSummary(raw) {
  if (!raw || typeof raw !== 'string') return [];

  const starts = [...raw.matchAll(/Team member\s*1\s*:/gi)];
  const from = starts.length ? starts[starts.length - 1].index : 0;
  const chunk = raw.slice(from);

  const seen = new Map();
  const re = /Team member\s*\d+\s*:\s*\n([\s\S]*?)(?=\n\s*\nTeam member\s*\d+\s*:|$)/gi;
  let m;
  while ((m = re.exec(chunk))) {
    const obj = {};
    m[1].split('\n').forEach((line) => {
      const i = line.indexOf(':');
      if (i < 0) return;
      const k = line.slice(0, i).trim().toLowerCase();
      const v = line.slice(i + 1).trim();
      if (MEMBER_KEYS[k] && v) obj[MEMBER_KEYS[k]] = v;
    });
    if (!obj.name) continue;
    const key = (obj.registration_no || obj.roll_no || obj.email || obj.name).toLowerCase();
    seen.set(key, obj);
  }
  return [...seen.values()];
}

function normalizeSubmission(submission, groupMembers = []) {
  const form = initialForm();
  if (!submission) return form;

  const rawSummary = submission.project_summary || '';
  const parsed = parseSummarySections(rawSummary);
  const parsedMembers = parseMembersFromSummary(rawSummary);

  const storedMembers = parsedMembers.length
    ? parsedMembers
    : Array.isArray(submission.members)
      ? submission.members
      : [];

  const names = Array.isArray(submission.member_names)
    ? submission.member_names
    : typeof submission.member_names === 'string'
      ? submission.member_names.split(',').map((n) => n.trim())
      : [];

  const count = Math.max(form.members.length, storedMembers.length);

  const normalizedMembers = Array.from({ length: count }, (_, index) => {
    const stored = storedMembers[index] || {};
    const resolvedName = stored.name || names[index] || '';
    const ids = identifiers(stored);
    const matchedRoster = uniqueRosterMatch(groupMembers, ids.registrationNumber, ids.rollNumber);

    return {
      ...(form.members[index] || emptyMember('Member')),
      ...stored,
      name: resolvedName,
      avatar_url: extractAvatarUrl(stored) || extractAvatarUrl(matchedRoster) || '',
    };
  });

  const detectedLeader =
    parsed.team_leader ||
    submission.team_leader ||
    submission.submitted_as_leader ||
    normalizedMembers.find((m) => normalizeStatus(m.role) === 'team_leader' && m.name.trim())?.name ||
    '';

  return {
    ...form,
    team_name: submission.team_name || '',
    team_leader: detectedLeader,
    member_names: names.join(', '),
    project_title: submission.project_title || '',
    project_summary: parsed.project_summary,
    project_domain: parsed.project_domain || submission.project_domain || '',
    project_type: parsed.project_type || submission.project_type || 'Major Project',
    problem_statement: parsed.problem_statement || submission.problem_statement || '',
    objectives: parsed.objectives || submission.objectives || '',
    methodology: parsed.methodology || submission.methodology || '',
    expected_outcome: parsed.expected_outcome || submission.expected_outcome || '',
    technologies: parsed.technologies || submission.technologies || '',
    github_url: submission.github_url || '',
    linkedin_url: submission.linkedin_url || '',
    demo_url: submission.demo_url || '',
    phone: submission.phone || '',
    faculty_name: parsed.faculty_name || submission.faculty_name || '',
    department: parsed.department || submission.department || '',
    start_date: parsed.start_date || submission.start_date || '',
    members: normalizedMembers,
  };
}

function getMembershipState(data) {
  const candidates = [
    data?.isMember,
    data?.is_member,
    data?.is_joined,
    data?.joined,
    data?.membership,
    data?.group?.isMember,
    data?.group?.is_member,
    data?.group?.is_joined,
    data?.data?.isMember,
    data?.data?.is_member,
    data?.data?.is_joined,
    data?.data?.joined,
  ];

  for (const value of candidates) {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
      const normalized = value.toLowerCase();
      if (['true', 'joined', 'member', 'active'].includes(normalized)) return true;
      if (['false', 'not_joined', 'inactive'].includes(normalized)) return false;
    }
  }

  const memberLists = [
    data?.members,
    data?.group?.members,
    data?.data?.members,
    data?.data?.group?.members,
  ];

  for (const members of memberLists) {
    if (!Array.isArray(members)) continue;
    if (
      members.some(
        (member) => member?.is_current_user === true || member?.isCurrentUser === true,
      )
    ) {
      return true;
    }
  }

  return false;
}

function getPptUrl(submission) {
  if (!submission) return '';
  const candidates = [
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
  ];
  return candidates.find((value) => typeof value === 'string' && value.trim()) || '';
}

function getPptSize(submission) {
  if (!submission) return null;
  const candidates = [
    submission.ppt_size,
    submission.pptSize,
    submission.file_size,
    submission.fileSize,
    submission.size,
    submission.presentation?.size,
    submission.ppt?.size,
    submission.attachment?.size,
  ];
  const value = candidates.find((v) => v !== undefined && v !== null);
  if (value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function getPptUploadedAt(submission) {
  if (!submission) return null;
  const candidates = [
    submission.ppt_uploaded_at,
    submission.pptUploadedAt,
    submission.uploaded_at,
    submission.uploadedAt,
    submission.presentation_uploaded_at,
    submission.file_uploaded_at,
  ];
  for (const v of candidates) {
    if (!v) continue;
    const d = new Date(v).getTime();
    if (Number.isFinite(d) && d > 0) return v;
  }
  return null;
}

function getFileExtension(filename) {
  if (!filename) return '';
  const match = String(filename).match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : '';
}

function getFileVisualMeta(ext) {
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) {
    return { Icon: ImageIcon, tone: 'sky', label: 'Image' };
  }
  if (['xls', 'xlsx', 'csv'].includes(ext)) {
    return { Icon: FileSpreadsheet, tone: 'emerald', label: 'Sheet' };
  }
  if (['zip'].includes(ext)) {
    return { Icon: FileArchive, tone: 'amber', label: 'Archive' };
  }
  if (['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'cpp', 'c', 'h', 'hpp', 'html', 'css', 'json', 'xml', 'sql', 'md'].includes(ext)) {
    return { Icon: FileCode2, tone: 'violet', label: 'Code' };
  }
  if (['mp4', 'webm'].includes(ext)) {
    return { Icon: Video, tone: 'rose', label: 'Video' };
  }
  if (['mp3', 'wav'].includes(ext)) {
    return { Icon: Music, tone: 'orange', label: 'Audio' };
  }
  return { Icon: FileText, tone: 'slate', label: 'Document' };
}

function formatFileSize(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFormProgress(form, submission) {
  const checks = [
    Boolean(form.team_name.trim()),
    Boolean(form.project_title.trim()),
    form.members.some((m) => m.name.trim()),
    Boolean(form.project_summary.trim()),
    Boolean(form.problem_statement.trim()),
    Boolean(form.objectives.trim()),
    Boolean(form.methodology.trim()),
    Boolean(form.expected_outcome.trim()),
    Boolean(form.technologies.trim()),
    Boolean(form.github_url.trim() || form.demo_url.trim()),
    Boolean(form.faculty_name.trim()),
    Boolean(form.department.trim()),
    Boolean(submission?.ppt_name),
  ];
  const done = checks.filter(Boolean).length;
  return {
    done,
    total: checks.length,
    percent: Math.round((done / checks.length) * 100),
  };
}

function getSubmissionId(submission) {
  if (!submission) return null;
  const candidates = [
    submission.id,
    submission.submission_id,
    submission.submissionId,
    submission._id,
    submission.uuid,
    submission.submission?.id,
    submission.submission?.submission_id,
  ];
  for (const v of candidates) {
    if (v !== null && v !== undefined && String(v).trim() !== '') {
      return String(v);
    }
  }
  return null;
}

/* -------------------------------------------------------
   Group Metadata Helpers
------------------------------------------------------- */

function getSupervisor(group) {
  const faculty =
    group.faculty ||
    group.supervisor ||
    group.faculty_name ||
    group.supervisor_name ||
    group.mentor ||
    group.coordinator_name ||
    group.faculty_details ||
    group.assigned_faculty;

  if (typeof faculty === 'string') return faculty.trim() || 'Not assigned';

  return (
    faculty?.full_name ||
    faculty?.name ||
    faculty?.display_name ||
    faculty?.coordinator_name ||
    faculty?.email ||
    'Not assigned'
  );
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
  return (
    group.session_year ||
    group.academic_session ||
    group.session ||
    group.academicSession ||
    ''
  );
}

function getAcademicYear(group) {
  return (
    group.academic_year ||
    group.academicYear ||
    group.year ||
    ''
  );
}

function getDeadline(group) {
  return (
    group.submission_deadline ||
    group.deadline ||
    group.due_date ||
    group.ends_at ||
    group.end_date ||
    null
  );
}

function getUpdatedAt(group) {
  return (
    group.updated_at ||
    group.updatedAt ||
    group.modified_at ||
    group.created_at ||
    group.createdAt ||
    null
  );
}

function isDeadlineExpired(deadline) {
  if (!deadline) return false;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return false;
  if (typeof deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    date.setHours(23, 59, 59, 999);
  }
  return date.getTime() < Date.now();
}

function getDeadlineInfo(group) {
  const deadline = getDeadline(group);
  if (!deadline) return null;

  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;

  if (isDeadlineExpired(deadline)) {
    return { label: 'Expired', dateLabel: formatDate(deadline), tone: 'expired', expired: true };
  }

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
  normal: 'text-zinc-700 dark:text-zinc-200',
};

/* -------------------------------------------------------
   UI Building Blocks
------------------------------------------------------- */

function SectionHeading({ icon: Icon, title, description, number, action, tone = 'slate', fold, filled = true }) {
  return (
    <div className="rf-section-heading mb-4 flex min-w-0 flex-col gap-3 border-b border-zinc-100 pb-3.5 dark:border-zinc-700/60 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pb-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
          <Icon aria-hidden="true" size={18} className={adaptiveIconClass(filled, tone)} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
              {title}
            </h2>
            {number && (
              <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {number}
              </span>
            )}
          </div>

          {description && (
            <p className={cn('rf-fold-description mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
              {description}
            </p>
          )}
          {fold?.collapsed && <p className={cn('rf-mobile-fold-summary mt-1 text-xs leading-5',muted)}>{fold.summary}</p>}
        </div>
        {fold&&<button type="button" className="rf-mobile-fold-toggle" aria-expanded={!fold.collapsed} aria-controls={fold.id+'-body'} aria-label={(fold.collapsed?'Expand ':'Collapse ')+title} onClick={fold.toggle}>
          <ChevronDown size={18} className="rf-fold-chevron"/>
        </button>}
      </div>

      {action ? <div className={cn("rf-fold-action flex max-w-full flex-wrap items-center gap-2 sm:shrink-0",fold?.persistentAction&&'rf-fold-action-persistent')}>{action}</div> : null}
    </div>
  );
}

/* StatCard: strictly neutral matte-gray card; only icon turns colored when filled */
function StatCard({ label: statLabel, value, description, icon: Icon, tone = 'slate', filled = false, valueClassName }) {
  return (
    <article
      className={cn(
        card,
        'flex min-w-0 items-start justify-between gap-2.5 p-3.5 transition-colors sm:gap-3 sm:p-5',
      )}
    >
      <div className="min-w-0">
        <p className={cn('text-xs font-medium sm:text-sm', muted)}>{statLabel}</p>
        <p
          className={cn(
            'mt-1.5 break-words text-lg font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:mt-2 sm:text-2xl',
            valueClassName,
          )}
        >
          {value}
        </p>
        {description && <p className={cn('mt-0.5 break-words text-[11px] sm:mt-1 sm:text-xs', muted)}>{description}</p>}
      </div>
      <div className={cn(iconBox, 'h-9 w-9 sm:h-11 sm:w-11')}>
        <Icon size={18} className={adaptiveIconClass(filled, tone)} />
      </div>
    </article>
  );
}

/* Field: label icon turns colored once the field has a value */
function Field({ label: fieldLabel, icon: LabelIcon, required, children, hint, meta, value, tone = 'slate' }) {
  const filled = isFilled(value);
  return (
    <div className="min-w-0">
      <label className={label}>
        <span className="inline-flex items-center gap-1.5">
          {LabelIcon && (
            <LabelIcon
              aria-hidden="true"
              size={14}
              className={cn('shrink-0', adaptiveIconClass(filled, tone))}
            />
          )}
          <span>{fieldLabel}</span>
          {required && (
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </span>
        {meta ? (
          <span className={cn('hidden text-[11px] font-normal tabular-nums sm:inline', muted)}>
            {meta}
          </span>
        ) : null}
      </label>

      {children}

      {hint && <p className={cn('mt-1.5 hidden text-xs leading-5 sm:block', muted)}>{hint}</p>}
    </div>
  );
}

/* IconInput: ONLY the icon changes color when filled; input box stays matte gray */
function submissionDateLabel(key) { const d = rfReadDate(key); return d ? d.toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'}) : 'Select date'; }
function rfDateKey(d) {
    return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function rfReadDate(value) {
    const key=String(value||'').slice(0,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return null;
    const [year,month,day]=key.split('-').map(Number);
    const d=new Date(0);d.setHours(12,0,0,0);d.setFullYear(year,month-1,day);
    return year>=1&&rfDateKey(d)===key?d:null;
}
function rfMonthStart(d,offset=0) {
    const next=new Date(d);next.setDate(1);next.setMonth(next.getMonth()+offset);return next;
}
function rfCalendarDays(month) {
    const first=rfMonthStart(month);
    const last=rfMonthStart(first,1);last.setDate(0);const total=last.getDate();
    return Array.from({length:Math.ceil((first.getDay()+total)/7)*7},(_,i)=>{
        const d=new Date(first);d.setDate(i-first.getDay()+1);return d;
    });
}
function rfDateAllowed(key,min,max) {
    return Boolean(rfReadDate(key))&&(!min||key>=min)&&(!max||key<=max);
}

// Fixed, anchored overlay: never participates in the form grid.
function FloatingSubmissionPopup({anchorRef,menuRef,as:Tag='ul',widthLimit=Infinity,heightLimit=300,className='',children,...props}) {
  const anchor=anchorRef.current;
  const dialog=anchor?.closest('dialog[open]');
  const host=dialog||document.body;
  useLayoutEffect(()=>{
    const el=menuRef.current, trigger=anchorRef.current;
    if(!el||!trigger)return;
    let frame=0;
    const update=()=>{
      const r=trigger.getBoundingClientRect(), vv=window.visualViewport;
      const bounds=dialog?.getBoundingClientRect();
      const left=Math.max(vv?.offsetLeft||0,bounds?.left??0)+8;
      const top=Math.max(vv?.offsetTop||0,bounds?.top??0)+8;
      const right=Math.min((vv?.offsetLeft||0)+(vv?.width||document.documentElement.clientWidth),bounds?.right??Infinity)-8;
      const bottom=Math.min((vv?.offsetTop||0)+(vv?.height||window.innerHeight),bounds?.bottom??Infinity)-8;
      const width=Math.max(0,Math.min(r.width,widthLimit,right-left));
      el.style.width=width+'px';
      el.style.left=Math.max(left,Math.min(r.left,right-width))+'px';
      const desired=Math.min(heightLimit,el.scrollHeight+2);
      const below=Math.max(0,bottom-r.bottom-7),above=Math.max(0,r.top-top-7);
      const opensAbove=below<desired&&above>below;
      const available=opensAbove?above:below;
      const maxHeight=Math.min(heightLimit,available);
      el.style.maxHeight=maxHeight+'px';
      const height=Math.min(el.scrollHeight+2,maxHeight);
      el.style.top=(opensAbove?Math.max(top,r.top-height-7):r.bottom+7)+'px';
      el.style.visibility=r.bottom<=top||r.top>=bottom||width<=0||maxHeight<36?'hidden':'visible';
      el.dataset.placement=opensAbove?'above':'below';
    };
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
    update();
    window.addEventListener('scroll',schedule,true);
    window.addEventListener('resize',schedule);
    window.visualViewport?.addEventListener('resize',schedule);
    window.visualViewport?.addEventListener('scroll',schedule);
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):null;
    observer?.observe(trigger);
    observer?.observe(el);
    return()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('scroll',schedule,true);window.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('scroll',schedule);};
  },[anchorRef,menuRef,dialog,widthLimit,heightLimit,children]);
  return createPortal(<div className={cn('rf-submission-popup-host',anchor?.closest('.dark')&&'dark')}><Tag {...props} ref={menuRef} className={cn('rf-submission-popup',className)} style={{visibility:'hidden'}}>{children}</Tag></div>,host);
}

function WorkspaceDateField({value,onChange,min,max,required=false,disabled=false,className='',label='Date'}) {
    const id=useId(),root=useRef(null),panel=useRef(null),trigger=useRef(null);
    const selected=rfReadDate(value), selectedKey=selected?rfDateKey(selected):'';
    const minKey=rfReadDate(min)?rfDateKey(rfReadDate(min)):'';
    const maxKey=rfReadDate(max)?rfDateKey(rfReadDate(max)):'';
    const today=rfDateKey(new Date());
    const initial=()=>{
        const key=selectedKey||today;
        return rfReadDate(minKey&&key<minKey?minKey:maxKey&&key>maxKey?maxKey:key)||new Date();
    };
    const [open,setOpen]=useState(false);
    const [month,setMonth]=useState(()=>rfMonthStart(initial()));
    const [focused,setFocused]=useState(()=>rfDateKey(initial()));
    const allowed=key=>rfDateAllowed(key,minKey,maxKey);
    const close=(restore=false)=>{setOpen(false);if(restore)trigger.current?.focus({preventScroll:true});};
    function openPicker(){
        if(disabled)return;
        if(open){close(true);return;}
        const d=initial();setMonth(rfMonthStart(d));setFocused(rfDateKey(d));setOpen(true);
    }
    useLayoutEffect(()=>{
        if(!open||disabled)return;
        const frame=requestAnimationFrame(()=>panel.current?.querySelector('[data-date-focus="true"]')?.focus({preventScroll:true}));
        return()=>cancelAnimationFrame(frame);
    },[open,disabled]);
    useEffect(()=>{
        if(!open)return;
        const outside=e=>{if(root.current&&!root.current.contains(e.target)&&!panel.current?.contains(e.target))setOpen(false);};
        document.addEventListener('click',outside);
        return()=>document.removeEventListener('click',outside);
    },[open]);
    useEffect(()=>{if(disabled)setOpen(false);},[disabled]);
    const choose=key=>{
        if(disabled||(!key&&required)||(key&&!allowed(key)))return;
        onChange?.({target:{value:key},currentTarget:{value:key}});
        close(true);
    };
    const monthAllowed=d=>{
        const start=rfMonthStart(d),end=rfMonthStart(d,1);end.setDate(0);
        return start.getFullYear()>=1&&start.getFullYear()<=9999&&(!minKey||rfDateKey(end)>=minKey)&&(!maxKey||rfDateKey(start)<=maxKey);
    };
    const shift=amount=>{
        const next=rfMonthStart(month,amount);
        if(!monthAllowed(next))return;
        setMonth(next);
        const first=rfDateKey(next);
        setFocused(minKey&&first<minKey?minKey:first);
    };
    function dayKeydown(e,key){
        const d=rfReadDate(key);if(!d)return;
        const shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-d.getDay(),End:6-d.getDay()};
        if(!(e.key in shifts)&&!['PageUp','PageDown'].includes(e.key))return;
        e.preventDefault();
        if(e.key in shifts)d.setDate(d.getDate()+shifts[e.key]);
        else {
            const day=d.getDate(),m=rfMonthStart(d,(e.key==='PageUp'?-1:1)*(e.shiftKey?12:1));
            const last=rfMonthStart(m,1);last.setDate(0);m.setDate(Math.min(day,last.getDate()));d.setTime(m.getTime());
        }
        const next=rfDateKey(d);if(!allowed(next))return;
        setFocused(next);setMonth(rfMonthStart(d));
        requestAnimationFrame(()=>panel.current?.querySelector('[data-date-focus="true"]')?.focus({preventScroll:true}));
    }
    const heading=month.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
    const nav='grid h-8 w-8 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600  disabled:opacity-35 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 ';
    const footerButton='min-w-0 rounded-full border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700  disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200 ';
    return <div ref={root} className="w-full min-w-0" onKeyDown={e=>{if(open&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}}}>
        <button ref={trigger} data-square-btn type="button" disabled={disabled} aria-label={label+(required?' (required)':'')+': '+(selectedKey?submissionDateLabel(selectedKey):'Select date')} aria-expanded={open} aria-controls={open?id:undefined}
            className={className+' flex min-w-0 items-center justify-between gap-2 text-left'} onClick={openPicker}>
            <span className={'min-w-0 flex-1 truncate '+(!selectedKey?'text-zinc-500 dark:text-zinc-400':'')}>{selectedKey?submissionDateLabel(selectedKey):'Select date'}</span>
            <CalendarDays size={17} className={adaptiveIconClass(Boolean(selectedKey),'orange')}/>
        </button>
        {open&&!disabled&&<FloatingSubmissionPopup as="section" anchorRef={trigger} menuRef={panel} widthLimit={360} heightLimit={400} id={id} aria-label={label+' calendar'} className="border border-zinc-200 bg-white p-2.5 dark:border-zinc-700 dark:bg-zinc-900 sm:p-3">
            <div className="flex min-w-0 items-center justify-between gap-1">
                <button data-square-btn type="button" className={nav} aria-label="Previous month" onClick={()=>shift(-1)} disabled={!monthAllowed(rfMonthStart(month,-1))}><ChevronDown size={14} className="rotate-90"/></button>
                <span aria-live="polite" className="min-w-0 flex-1 text-center text-sm font-semibold leading-tight text-zinc-900 dark:text-zinc-100">{heading}</span>
                <button data-square-btn type="button" className={nav} aria-label="Next month" onClick={()=>shift(1)} disabled={!monthAllowed(rfMonthStart(month,1))}><ChevronDown size={14} className="-rotate-90"/></button>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-0.5 text-center" role="group" aria-label={heading}>
                {['Su','Mo','Tu','We','Th','Fr','Sa'].map(day=><span key={day} className="py-1 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">{day}</span>)}
                {rfCalendarDays(month).map(d=>{
                    const key=rfDateKey(d),inMonth=d.getMonth()===month.getMonth(),active=key===selectedKey,isToday=key===today;
                    const enabled=inMonth&&allowed(key);
                    return <button data-square-btn key={key} type="button" disabled={!enabled} tabIndex={enabled&&key===focused?0:-1} data-date-focus={enabled&&key===focused?'true':undefined}
                        aria-label={submissionDateLabel(key)} aria-pressed={active} aria-current={isToday?'date':undefined}
                        onClick={()=>choose(key)} onKeyDown={e=>dayKeydown(e,key)}
                        className={'grid min-h-[30px] min-w-0 place-items-center rounded-full px-0 py-1 text-xs tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-[#3D5875] sm:min-h-[34px] '+(active?'bg-[#3D5875] font-bold text-white':isToday&&enabled?'border border-sky-300 font-semibold text-sky-700 dark:border-sky-700 dark:text-sky-300':enabled?'text-zinc-700  dark:text-zinc-200 ':'text-zinc-300 dark:text-zinc-600')}>
                        {d.getDate()}
                    </button>;
                })}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-zinc-100 pt-2 dark:border-zinc-800">
                {!required&&<button data-square-btn type="button" className={footerButton} disabled={!selectedKey} onClick={()=>choose('')}>Clear</button>}
                <button data-square-btn type="button" className={footerButton} disabled={!allowed(today)} onClick={()=>choose(today)}>Today</button>
                <button data-square-btn type="button" className={footerButton+' ml-auto'} onClick={()=>close(true)}>Close</button>
            </div>
        </FloatingSubmissionPopup>}
    </div>;
}


function IconInput({ icon: Icon, className, endAdornment, inputRef, tone, ...props }) {
  if (props.type === "date") return <WorkspaceDateField {...props} className={cn(input, className)} label="Project start date" />;
  const filled = isFilled(props.value);
  const resolvedTone = tone || ICON_AUTO_TONE.get(Icon) || 'slate';
  return <div className="min-w-0">
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
        <Icon aria-hidden="true" size={16} className={adaptiveIconClass(filled,resolvedTone)}/>
      </span>
      <input ref={inputRef} className={cn(inputWithIcon,className)} {...props}/>
    </div>
    {endAdornment&&<div className="mt-2 grid grid-cols-2 gap-2">{endAdornment}</div>}
  </div>;
}

function safeExternalUrl(value) {
  try {const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:undefined;} catch {return undefined;}
}

function LinkActions({value,copied,onCopy,copying=false,disabled=false}) {
  const href=safeExternalUrl(value);
  return <>
    <button type="button" onClick={onCopy} disabled={disabled} aria-busy={copying} className={cn(secondaryButton,'min-h-10 px-2 text-xs',copied&&'!text-emerald-700 dark:!text-emerald-300')} aria-live="polite">
      {copying?<ActionRabbit size={24}/>:copied?<Check size={15}/>:<Copy size={15} className={ICON_TONE.sky}/>}
      {copying?'Copying…':copied?'Copied':'Copy link'}
    </button>
    {href?<a href={href} target="_blank" rel="noopener noreferrer" className={cn(secondaryButton,'min-h-10 px-2 text-xs')}><ExternalLink size={15} className={ICON_TONE.slate}/>Open link</a>:<button type="button" disabled className={cn(secondaryButton,'min-h-10 px-2 text-xs')}><ExternalLink size={15}/>Open link</button>}
  </>;
}

function IconSelect({ icon: Icon, className, children, tone, value, onChange, disabled, ...props }) {
  const id = useId(), root = useRef(null), trigger = useRef(null), menu = useRef(null);
  const [open,setOpen] = useState(false);
  const options = Children.toArray(children).filter(x=>x?.type==='option').map(x=>({value:String(x.props.value ?? x.props.children), label:x.props.children, disabled:x.props.disabled}));
  const selected = options.find(x=>x.value===String(value ?? ''));
  const [active,setActive] = useState(0);
  const close = () => {setOpen(false);trigger.current?.focus({preventScroll:true});};
  useEffect(()=>{if(!open)return; const outside=e=>{if(!root.current?.contains(e.target)&&!menu.current?.contains(e.target))setOpen(false);};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[open]);
  useEffect(()=>{if(disabled)setOpen(false);},[disabled]);
  useEffect(()=>{if(!open)return;const list=menu.current,item=list?.querySelector('[data-active="true"]');if(!list||!item)return;const a=item.getBoundingClientRect(),b=list.getBoundingClientRect();if(a.top<b.top)list.scrollTop-=b.top-a.top;else if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom;},[open,active]);
  const choose = opt => {if(!opt||opt.disabled)return;onChange?.({target:{value:opt.value},currentTarget:{value:opt.value}});close();};
  const handleKey=e=>{
    if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();close();}
    else if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(!open){setOpen(true);setActive(Math.max(0,options.indexOf(selected)));}else setActive(i=>Math.max(0,Math.min(options.length-1,i+(e.key==='ArrowDown'?1:-1))));}
    else if(open&&['Enter',' '].includes(e.key)){e.preventDefault();choose(options[active]);}
    else if(open&&e.key==='Tab')setOpen(false);
  };
  return <div ref={root} className="min-w-0" onKeyDown={handleKey}>
    <button ref={trigger} id={id} type="button" disabled={disabled} role="combobox" aria-label={props['aria-label']||'Select option'} aria-expanded={open} aria-controls={open?id+'-options':undefined} aria-activedescendant={open?id+'-'+active:undefined} onClick={()=>{setActive(Math.max(0,options.indexOf(selected)));setOpen(v=>!v);}} className={cn(input,'flex items-center gap-3 text-left',className)}>
      <Icon size={16} className={adaptiveIconClass(Boolean(selected)&&isFilled(value),tone||ICON_AUTO_TONE.get(Icon)||'slate')} />
      <span className="min-w-0 flex-1 break-words">{selected?.label||'Select option'}</span><ChevronDown size={16} className={cn('text-zinc-500 transition-transform',open&&'rotate-180')}/>
    </button>
    {open&&!disabled&&<FloatingSubmissionPopup anchorRef={trigger} menuRef={menu} id={id+'-options'} role="listbox" className="border border-zinc-200 bg-white p-1.5 dark:border-zinc-700 dark:bg-zinc-800">
      {options.map((opt,i)=><li id={id+'-'+i} key={opt.value} role="option" aria-selected={selected===opt} aria-disabled={!!opt.disabled} data-active={i===active} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(opt)} onMouseEnter={()=>setActive(i)} className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm',selected===opt?'bg-slate-100 font-semibold text-[#3D5875] dark:bg-zinc-700 dark:text-white':i===active?'bg-zinc-50 dark:bg-zinc-700/60':'',opt.disabled&&'opacity-40')}>{opt.label}{selected===opt&&<Check size={16}/>}</li>)}
    </FloatingSubmissionPopup>}
  </div>;
}

/* Custom Dropdown for Team Leader (matches Full Name input size/shape; keeps member's project role intact) */
function TeamLeaderSelect({ members, selectedLeader, onSelect, disabled }) {
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const expanded = open && !disabled;

  useEffect(() => {
    if (!expanded) return;
    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [expanded]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  const filled = isFilled(selectedLeader?.name);

  return (
    <div ref={rootRef} className="relative min-w-0">
      <label htmlFor={id} className={label}>
        <span>Team leader</span>
      </label>
      <div className="relative">
        <span
          className={cn(
            'pointer-events-none absolute inset-y-0 left-4 z-10 flex items-center transition-colors',
          )}
        >
          <Crown aria-hidden="true" size={16} className={adaptiveIconClass(filled,'amber')} />
        </span>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-expanded={expanded}
          disabled={disabled}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            inputWithIcon,
            'flex items-center justify-between gap-2 text-left',
            expanded && 'border-zinc-500 bg-white ring-4 ring-zinc-500/10 dark:border-zinc-400 dark:bg-zinc-800',
          )}
        >
          <span className={cn('min-w-0 flex-1 break-words', !selectedLeader && muted)}>
            {selectedLeader ? (
              <span className="inline-flex items-center gap-2">
                <span className="break-words font-medium text-zinc-950 dark:text-white">
                  {selectedLeader.name.trim()}
                </span>
                <span className="hidden break-words text-xs text-zinc-500 dark:text-zinc-400 sm:inline">
                  ({selectedLeader.role || 'Member'})
                </span>
              </span>
            ) : members.length === 0 ? (
              'Add member names first'
            ) : (
              'Select team leader'
            )}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={16}
            className={cn(
              'shrink-0 text-zinc-400 transition-transform duration-150 dark:text-zinc-500',
              expanded && 'rotate-180',
            )}
          />
        </button>
      </div>

      {expanded && (
        <FloatingSubmissionPopup
          anchorRef={triggerRef} menuRef={menuRef}
          role="listbox"
          className="border border-zinc-200 bg-white p-1.5 dark:border-zinc-700 dark:bg-zinc-800"
        >
          {members.length === 0 ? (
            <li className={cn('px-3.5 py-2.5 text-xs', muted)}>
              Enter a member&apos;s full name below to select them as Team Leader.
            </li>
          ) : (
            members.map((member) => {
              const isSelected = selectedLeader?.id === member.id;
              return (
                <li
                  key={member.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelect(member);
                    setOpen(false);
                    triggerRef.current?.focus({preventScroll:true});
                  }}
                  className={cn(
                    'flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-full px-3.5 py-2 text-sm text-zinc-700 transition-colors  dark:text-zinc-200 ',
                    isSelected && 'bg-zinc-100 font-semibold text-zinc-950 dark:bg-zinc-700 dark:text-white',
                  )}
                >
                  <span className="min-w-0 break-words">
                    <span className="font-medium">{member.name.trim()}</span>
                    <span className={cn('ml-1.5 text-xs font-normal', muted)}>
                      · {member.role || 'Member'}
                    </span>
                  </span>
                  {isSelected && (
                    <Crown aria-hidden="true" size={14} className={cn('shrink-0', ICON_TONE.amber)} />
                  )}
                </li>
              );
            })
          )}
        </FloatingSubmissionPopup>
      )}
    </div>
  );
}

const memberRoleOptions = [
  { value: '', label: 'Select role' },
  ...[
    'Team Leader',
    'Frontend Developer',
    'Backend Developer',
    'Developer',
    'Designer',
    'Designer / Researcher',
    'Researcher',
    'Tester',
    'Member',
  ].map((role) => ({ value: role, label: role })),
];

function MemberRoleSelect({ value, onChange, disabled, memberNumber }) {
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const expanded = open && !disabled;
  const selectedIndex = memberRoleOptions.findIndex((role) => role.value === (value || ''));

  useEffect(() => {
    if (!expanded) return;

    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [expanded]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    const menu = menuRef.current;
    const option = menu?.children[activeIndex];
    if (!expanded || !option) return;

    const offset = option.offsetTop;
    if (offset < menu.scrollTop) {
      menu.scrollTop = offset;
    } else if (offset + option.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = offset + option.offsetHeight - menu.clientHeight;
    }
  }, [activeIndex, expanded]);

  function openMenu(fallbackIndex = 0) {
    setActiveIndex(selectedIndex < 0 ? fallbackIndex : selectedIndex);
    setOpen(true);
  }

  function selectRole(index) {
    onChange(memberRoleOptions[index].value);
    setOpen(false);
    triggerRef.current?.focus({preventScroll:true});
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        if (!expanded) {
          openMenu(direction === 1 ? 0 : memberRoleOptions.length - 1);
        } else {
          setActiveIndex((index) =>
            Math.min(memberRoleOptions.length - 1, Math.max(0, index + direction)),
          );
        }
        break;
      }
      case 'Home':
      case 'End':
        if (!expanded) break;
        event.preventDefault();
        setActiveIndex(event.key === 'Home' ? 0 : memberRoleOptions.length - 1);
        break;
      case 'Enter':
      case ' ':
        if (!expanded) break;
        event.preventDefault();
        selectRole(activeIndex);
        break;
      case 'Escape':
        if (!expanded) break;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        break;
      default:
        break;
    }
  }

  const filled = isFilled(value);

  return (
    <div ref={rootRef} className="relative min-w-0">
      <label htmlFor={id} id={`${id}-label`} className={label}>
        <span>
          Project role<span className="sr-only"> for member {memberNumber}</span>
        </span>
      </label>
      <div className="relative">
        <span
          className={cn(
            'pointer-events-none absolute inset-y-0 left-4 z-10 flex items-center transition-colors',
          )}
        >
          {value === 'Team Leader' ? (
            <Crown aria-hidden="true" size={16} className={adaptiveIconClass(filled,'amber')} />
          ) : (
            <Briefcase aria-hidden="true" size={16} className={adaptiveIconClass(filled,'violet')} />
          )}
        </span>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-labelledby={`${id}-label ${id}-value`}
          aria-expanded={expanded}
          aria-controls={expanded ? `${id}-options` : undefined}
          aria-activedescendant={expanded ? `${id}-option-${activeIndex}` : undefined}
          disabled={disabled}
          onKeyDown={handleKeyDown}
          onClick={() => (expanded ? setOpen(false) : openMenu())}
          className={cn(
            inputWithIcon,
            'flex items-center justify-between gap-2 text-left',
            expanded && 'border-zinc-500 ring-4 ring-zinc-500/10',
          )}
        >
          <span id={`${id}-value`} className={cn('min-w-0 break-words', !value && muted)}>
            {value || 'Select role'}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={16}
            className={cn(
              'shrink-0 text-zinc-400 transition-transform duration-150 dark:text-zinc-500',
              expanded && 'rotate-180',
            )}
          />
        </button>
      </div>

      {expanded && (
        <FloatingSubmissionPopup
          anchorRef={triggerRef} menuRef={menuRef}
          id={`${id}-options`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="border border-zinc-200 bg-white p-1.5 dark:border-zinc-700 dark:bg-zinc-800"
        >
          {memberRoleOptions.map((role, index) => (
            <li
              key={role.value}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              onClick={() => {
                selectRole(index);
              }}
              onMouseMove={() => setActiveIndex(index)}
              className={cn(
                'flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-full px-3.5 py-2 text-sm leading-5 text-zinc-700 transition-colors dark:text-zinc-200',
                index === selectedIndex
                  ? 'bg-[#DADBDD] font-semibold text-zinc-900 dark:bg-[#505359] dark:text-white'
                  : index === activeIndex && 'bg-zinc-100 dark:bg-zinc-700/70',
              )}
            >
              {role.label}
              {index === selectedIndex && (
                <CheckCircle2
                  aria-hidden="true"
                  size={16}
                  className="shrink-0 text-zinc-600 dark:text-zinc-400"
                />
              )}
            </li>
          ))}
        </FloatingSubmissionPopup>
      )}
    </div>
  );
}


function ApprovalStatusPill({
  isResubmissionPending,
  isResubmissionApproved,
  isResubmissionRejected,
  approvalRequested,
  isAccepted,
  isRejected,
}) {
  if (isAccepted || isRejected) return null;

  if (isResubmissionPending) {
    return (
      <span className="inline-flex items-center gap-1.5 max-w-full whitespace-normal rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
        <Hourglass size={13} className={cn('shrink-0 animate-pulse motion-reduce:animate-none', ICON_TONE.amber)} />
        Resubmit Approval Pending
      </span>
    );
  }
  if (isResubmissionApproved) {
    return (
      <span className="inline-flex items-center gap-1.5 max-w-full whitespace-normal rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
        <BadgeCheck size={13} className={cn('shrink-0', ICON_TONE.emerald)} />
        Resubmit Approval Accepted
      </span>
    );
  }
  if (isResubmissionRejected) {
    return (
      <span className="inline-flex items-center gap-1.5 max-w-full whitespace-normal rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
        <AlertCircle size={13} className={cn('shrink-0', ICON_TONE.red)} />
        Resubmit Approval Rejected
      </span>
    );
  }
  if (approvalRequested) {
    return (
      <span className="inline-flex items-center gap-1.5 max-w-full whitespace-normal rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
        <Hourglass size={13} className={cn('shrink-0 animate-pulse motion-reduce:animate-none', ICON_TONE.amber)} />
        Final Approval Pending
      </span>
    );
  }
  return null;
}

function StatusBadge({ status, size = 'sm' }) {
  const isError = ['rejected', 'changes_requested', 'expired'].includes(status.key);
  const isWaiting = ['pending', 'under_review', 'awaiting_members'].includes(status.key);
  const isAccepted = status.key === 'accepted';
  const isSubmitted = status.key === 'submitted';

  const Icon = status.key === 'expired' ? AlertTriangle : isError
    ? AlertCircle
    : isWaiting
      ? Clock3
      : isSubmitted ? SendHorizonal : isAccepted
        ? CheckCircle2
        : CircleDot;

  const badgeTone = isError
    ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
    : isWaiting
      ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
      : isAccepted
        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
        : isSubmitted
          ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

  const iconTone = isError
    ? ICON_TONE.red
    : isWaiting
      ? ICON_TONE.amber
      : isAccepted
        ? ICON_TONE.emerald
        : isSubmitted
          ? ICON_TONE.sky
          : ICON_TONE.slate;

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full text-left font-semibold',
        size === 'md' ? 'px-3.5 py-1.5 text-xs sm:text-sm' : 'px-3 py-1 text-xs',
        badgeTone,
      )}
    >
      <Icon size={size === 'md' ? 15 : 13} className={cn('shrink-0', iconTone)} />
      <span>{status.label}</span>
    </span>
  );
}

function InfoRow({ icon: Icon, label: rowLabel, children, filled = false, tone = 'slate' }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 py-2.5 text-sm">
      <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Icon size={15} className={cn('shrink-0 transition-colors', adaptiveIconClass(filled, tone))} />
        <span>{rowLabel}</span>
      </span>
      <span className="min-w-0 text-right font-semibold text-zinc-800 dark:text-zinc-100">
        {children}
      </span>
    </div>
  );
}

function SubmissionDialog({children,onClose,labelledBy,label='Dialog',wide=false}) {
  const ref=useRef(null),originRef=useRef(null),hostRef=useRef(null);
  useLayoutEffect(()=>{
    const node=ref.current;
    if(!node)return;
    const previous=document.activeElement;
    const syncTheme=()=>hostRef.current?.classList.toggle('dark',Boolean(originRef.current?.closest('.dark')));
    syncTheme();
    const themeObserver=new MutationObserver(syncTheme);
    for(let parent=originRef.current?.parentElement;parent;parent=parent.parentElement){
      themeObserver.observe(parent,{attributes:true,attributeFilter:['class']});
    }
    if(!node.open)node.showModal();
    return()=>{
      themeObserver.disconnect();
      if(node.open)node.close();
      if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true});
    };
  },[]);
  const backdropDown=useRef(false);
  return <>
    <span ref={originRef} hidden aria-hidden="true"/>
    {createPortal(<div ref={hostRef} className="rf-submission-dialog-host">
      <dialog ref={ref} aria-labelledby={labelledBy} aria-label={labelledBy?undefined:label}
        className="rf-submission-dialog" data-wide={wide?'true':'false'}
        onCancel={e=>{e.preventDefault();onClose?.();}}
        onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();backdropDown.current=e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);}}
        onClick={e=>{if(backdropDown.current&&e.target===e.currentTarget)onClose?.();backdropDown.current=false;}}>
        {children}
      </dialog>
    </div>,document.body)}
  </>;
}

function Modal({ open, onClose, title, description, icon: Icon, tone = 'neutral', children, footer }) {
  const titleId = useId();
  if (!open) return null;

  const iconTone = {
    neutral: 'text-zinc-700 dark:text-zinc-200',
    danger: 'text-rose-600 dark:text-rose-400',
    warning: 'text-amber-600 dark:text-amber-400',
    success: 'text-emerald-600 dark:text-emerald-400',
  };

  return (
    <SubmissionDialog onClose={onClose} labelledBy={titleId}>
      <div
        className={cn(
          card,
          'relative w-full min-w-0 p-5 sm:p-6',
        )}
      >
        <div className="flex items-start gap-3">
          {Icon && (
            <div className={cn(iconBox, 'h-10 w-10')}>
              <Icon aria-hidden="true" size={18} className={iconTone[tone]} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 id={titleId} className="rf-dialog-title text-base font-bold text-zinc-950 dark:text-white">{title}</h3>
            {description && (
              <p className={cn('mt-1 text-sm leading-6', muted)}>{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rf-dialog-close transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {children && <div className="mt-4 break-words text-sm leading-6 text-zinc-700 dark:text-zinc-300">{children}</div>}

        {footer && <div className="rf-dialog-footer mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-700/60 sm:mt-6">{footer}</div>}
      </div>
    </SubmissionDialog>
  );
}

const failedMemberAvatars = new Map();

function MemberAvatar({ member, index, loading }) {
  const [imgError, setImgError] = useState(false);
  const avatarUrl = member?.avatar_url;

  useEffect(() => {
    setImgError(Boolean(avatarUrl && (failedMemberAvatars.get(avatarUrl) || 0) > Date.now()));
  }, [avatarUrl]);

  const initials = useMemo(() => {
    const raw = String(member?.name || '').trim();
    if (!raw) return '';
    return raw
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }, [member?.name]);

  return (
    <div
      className={cn(
        iconBox,
        'relative h-12 w-12 overflow-hidden ring-2 ring-white dark:ring-zinc-800 sm:h-12 sm:w-12',
        avatarUrl && !imgError && 'bg-zinc-200 dark:bg-zinc-700',
      )}
      title={member?.name || `Member ${index + 1}`}
    >
      {loading ? (
        <ActionRabbit size={28} />
      ) : avatarUrl && !imgError ? (
        <img
          src={avatarUrl}
          loading="lazy" decoding="async"
          alt={member?.name || `Member ${index + 1}`}
          onError={() => {
            if (failedMemberAvatars.size >= 256) failedMemberAvatars.clear();
            failedMemberAvatars.set(avatarUrl, Date.now() + 5 * 60_000);
            setImgError(true);
          }}
          className="h-full w-full object-cover"
        />
      ) : initials ? (
        <span className="text-xs font-bold tracking-tight text-zinc-700 dark:text-zinc-200">
          {initials}
        </span>
      ) : (
        <UserRound size={18} />
      )}
    </div>
  );
}

function LoadingState({pageRef}) {
  const loadingRef = useRef(null);
  useLayoutEffect(() => {
    const node = loadingRef.current;
    if (!node) return;
    const locked = [];
    for (let el = node.parentElement; el; el = el.parentElement) {
      const css = getComputedStyle(el);
      if (el === document.body || el === document.documentElement || /auto|scroll/.test(css.overflowY)) {
        locked.push([el, el.style.overflowY, el.style.overscrollBehaviorY]);
        el.style.overflowY = "hidden";
        el.style.overscrollBehaviorY = "none";
        el.scrollTop = 0;
      }
    }
    const update = () => {
      const viewport = window.visualViewport;
      const bottom = viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
      const reserve = window.innerWidth < 1024 ? 96 : 40;
      node.style.height = `${Math.max(0, bottom - node.getBoundingClientRect().top - reserve)}px`;
    };
    update();
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      for (const [el, overflow, overscroll] of locked) { el.style.overflowY = overflow; el.style.overscrollBehaviorY = overscroll; }
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);
  return <div ref={pageRef} className="group-submission w-full min-w-0" aria-busy="true">
    <style>{layoutStyles}</style>
    <div className="hidden lg:contents"><StudentGroupBreadcrumb submission/></div>
    <div ref={loadingRef} className="mt-4 flex min-h-0 flex-col gap-3 overflow-hidden sm:gap-4" style={{height:'calc(100dvh - 12rem)'}}>
      <section className={cn(card,'max-h-[48%] shrink-0 overflow-hidden')} aria-hidden="true">
        <div className="flex items-center gap-3 p-3 sm:p-5"><span className="rf-skeleton-line h-11 w-11 shrink-0 sm:h-12 sm:w-12"/><div className="min-w-0 flex-1 space-y-2"><div className="rf-skeleton-line h-4 w-3/4 max-w-[260px]"/><div className="rf-skeleton-line h-3 w-1/2 max-w-[180px]"/></div><span className="rf-skeleton-line h-6 w-6"/></div>
        <div className="hidden space-y-3 border-t border-zinc-100 p-5 dark:border-zinc-800 sm:block"><div className="flex gap-2"><span className="rf-skeleton-line h-6 w-20"/><span className="rf-skeleton-line h-6 w-24"/></div><div className="rf-skeleton-line h-3 w-full"/><div className="rf-skeleton-line h-3 w-2/3"/><div className="rf-skeleton-line h-3 w-full"/></div>
        <div className="flex justify-between gap-3 border-t border-zinc-100 p-3 dark:border-zinc-800 sm:p-4"><span className="rf-skeleton-line h-8 w-24"/><span className="rf-skeleton-line h-8 w-20"/></div>
      </section>
      <section role="status" aria-live="polite" className={cn(card,'flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-hidden px-4 text-center')}><span aria-hidden="true" className="inline-flex h-16 w-20 shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300"><RunningRabbit size={64} running/></span><p className="text-sm font-medium leading-5 text-zinc-800 dark:text-zinc-100">Loading submission…</p></section>
    </div>
  </div>;
}

/* -------------------------------------------------------
   Main Page Component
------------------------------------------------------- */

const PILL_TONES = {
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  amber: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  gray: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
};

function Pill({ tone, icon: Icon, children }) {
  return (
    <span className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold leading-5', PILL_TONES[tone])}>
      {Icon && <Icon size={13} className="shrink-0" />}
      <span className="min-w-0 break-words">{children}</span>
    </span>
  );
}

function ApprovalPills({ accepted, rejected, submitted, draft, resub }) {
  return (
    <>
      {accepted ? (
        <Pill tone="green" icon={CheckCircle2}>Accepted</Pill>
      ) : rejected ? (
        <Pill tone="red" icon={AlertCircle}>Rejected</Pill>
      ) : submitted ? (
        <Pill tone="sky" icon={SendHorizonal}>Submitted</Pill>
      ) : (
        <Pill tone="gray" icon={draft ? SubmissionDraft : Clock3}>{draft ? 'Draft' : 'Not Submitted'}</Pill>
      )}
      {!accepted && resub === 'pending' && (
        <Pill tone="amber" icon={Hourglass}>Resubmit Approval Pending<span className="hidden sm:inline"> · Waiting for faculty</span></Pill>
      )}
      {!accepted && resub === 'approved' && (
        <Pill tone="green" icon={BadgeCheck}>Resubmit Approval Accepted</Pill>
      )}
      {!accepted && resub === 'rejected' && (
        <Pill tone="red" icon={AlertCircle}>Resubmit Approval Rejected</Pill>
      )}
    </>
  );
}

const APPROVAL_ENABLED = false;

function AcceptedValue({label,value,icon:Icon,tone='sky',long=false}) {
  const filled=isFilled(value);
  return <div className={cn('min-w-0',long?'rounded-[26px] border border-zinc-200/90 bg-zinc-50/70 px-5 py-4 dark:border-zinc-700/60 dark:bg-zinc-800/40':'flex flex-col gap-1 border-b border-zinc-100 py-3 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between sm:gap-4')}>
    <div className={cn('flex shrink-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400',long&&'mb-3 uppercase tracking-wide')}><Icon size={16} className={adaptiveIconClass(filled,tone)}/>{label}</div>
    <p className={cn('min-w-0 whitespace-pre-wrap break-words text-sm leading-6 [overflow-wrap:anywhere]',!long&&'sm:text-right',filled?'font-medium text-zinc-900 dark:text-zinc-100':'italic text-zinc-400 dark:text-zinc-500')}>{filled?String(value):'Not provided'}</p>
  </div>;
}
function AcceptedSection({id,title,icon:Icon,tone,children,fold}) {
  return <section id={id} data-mobile-collapsed={!!fold?.collapsed} className={cn(card,'scroll-mt-20 rounded-[28px] p-4 sm:rounded-[34px] sm:p-6')}><SectionHeading title={title} icon={Icon} tone={tone} fold={fold} description="Accepted submission details"/><div id={id+'-body'} className="rf-mobile-section-body"><div className="rf-fold-inner">{children}</div></div></section>;
}

export default function GroupSubmitPage() {
  const pageRef = useRef(null);
  const { groupId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(initialForm);
  const [mobileCollapsed,setMobileCollapsed]=useState(()=>typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? {'section-overview':true,'section-faculty':true,'section-links':true,'section-ppt':true,'section-files':true,'section-review':false} : {});
  const [memberExpanded,setMemberExpanded]=useState({});
  const setAllSections=collapsed=>{setMobileCollapsed(Object.fromEntries(['section-team','section-overview','section-faculty','section-links','section-ppt','section-files','section-review'].map(id=>[id,collapsed])));setMemberExpanded(Object.fromEntries(form.members.flatMap((member,index)=>[member.id||String(index),(member.id||String(index))+'Academic details',(member.id||String(index))+'Contact & role'].map(key=>[key,!collapsed]))));};
  const openSection=id=>setMobileCollapsed(previous=>previous[id]?{...previous,[id]:false}:previous);
  const foldFor=(id,summary,persistentAction=false)=>({id,summary,persistentAction,collapsed:!!mobileCollapsed[id],toggle:()=>setMobileCollapsed(previous=>({...previous,[id]:!previous[id]}))});

  const [manualRefreshing,setManualRefreshing]=useState(false);
  const refreshPending=useRef(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMode, setSaveMode] = useState(null);
  const savingRef = useRef(false);
  const [uploadKind, setUploadKind] = useState(null);
  const uploading = uploadKind !== null;
  const [deleting, setDeleting] = useState(false);
  const [projectFiles, setProjectFiles] = useState([]);
  const [filesStatus,setFilesStatus]=useState("idle");
  const [filesError,setFilesError]=useState(null);
  const filesRequest=useRef(null);
  const currentFileScopeRef=useRef("");
  const [previewFile, setPreviewFile] = useState(null);
  const [previewLoadingId,setPreviewLoadingId]=useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadingPpt, setDownloadingPpt] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState(null);
  const [copyingLinkKey, setCopyingLinkKey] = useState(null);
  const [joining, setJoining] = useState(false);
  const [requestingResubmission, setRequestingResubmission] = useState(false);
  const [resubmissionReason, setResubmissionReason] = useState('');
  const [, setStatusTick] = useState(0);
  const [memberLookupLoading, setMemberLookupLoading] = useState({});
  const [focusMemberIndex, setFocusMemberIndex] = useState(null);
  const memberNameRefs = useRef([]);

  const [pptDragging, setPptDragging] = useState(false);
  const [filesDragging, setFilesDragging] = useState(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState('');
  const copiedTimer = useRef(null);
  useEffect(()=>()=>clearTimeout(copiedTimer.current),[]);

  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const dirtyRef = useRef(false);
  const lookupCacheRef = useRef(new Map());
  const editedIdentifiers=useRef(new Set());
  const [lookupUnavailable,setLookupUnavailable]=useState(false);
  const [memberNotFound, setMemberNotFound] = useState({});

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['group', groupId],
    queryFn: async () => {
      const response = await api.getGroup(groupId);
      if (response == null) {
        throw new Error('getGroup returned no data. Check getGroup in lib/api.js.');
      }
      return response;
    },
    enabled: Boolean(groupId),
    staleTime: 5 * 60_000,
    gcTime: 15 * 60_000,
    refetchOnMount: true,
    refetchOnReconnect: false,
    retry: false,
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  const refreshing = manualRefreshing || (isFetching && !isLoading);
  const responseData = data?.data ?? data;

  const group =
    responseData?.group ??
    responseData?.data?.group ??
    responseData?.groupData ??
    (responseData?.id || responseData?.group_id ? responseData : null);

  const groupRoster = useMemo(() => {
    const lists = [
      responseData?.members,
      group?.members,
      responseData?.data?.members,
      responseData?.students,
      group?.students,
    ];
    return lists.find((arr) => Array.isArray(arr) && arr.length) || [];
  }, [responseData, group]);

  const submission =
    responseData?.submission ??
    responseData?.data?.submission ??
    responseData?.group_submission ??
    responseData?.data?.group_submission ??
    group?.submission ??
    group?.group_submission ??
    group?.project_submission ??
    null;

  const { hash, pathname, state } = useLocation();
  const approvalSectionRef = useRef(null);
  const joined = getMembershipState(data);
  const teamReadOnly = Boolean(responseData?.team_read_only);
  const approvalRequested = Boolean(submission?.approval_requested_at);
  const [requestingApproval, setRequestingApproval] = useState(false);
  const statusInfo = getStatusInfo(submission);
  const facultyFeedback = getFacultyFeedback(submission);
  const reviewedAt = submission?.faculty_review?.reviewed_at || submission?.reviewed_at;

  const deadline = group ? getDeadlineInfo(group) : null;
  const isExpired = Boolean(deadline?.expired);

  const rawSubmissionStatus = normalizeStatus(submission?.status);
  const resubmissionStatus = normalizeStatus(submission?.resubmission_status);

  const isSubmitted =
    statusInfo.key === 'submitted' ||
    ['submitted', 'under_review', 'under_revision', 'resubmitted', 'approval_requested'].includes(rawSubmissionStatus);

  const isDraftSaved = Boolean(submission) && !isSubmitted && statusInfo.key === 'draft';

  const isResubmissionPending = ['pending', 'requested', 'resubmission_requested'].includes(
    resubmissionStatus,
  );
  const isResubmissionApproved = ['approved', 'accepted'].includes(resubmissionStatus);
  const isResubmissionRejected = resubmissionStatus === 'rejected';
  const isRejected = statusInfo.key === 'rejected';
  const isAccepted = statusInfo.key === 'accepted';

  const canReviseRejectedSubmission =
    !isExpired && !teamReadOnly && submission?.faculty_review?.decision === 'rejected';
  const canResubmit =
    !isExpired && !isAccepted && !teamReadOnly && (canReviseRejectedSubmission || isResubmissionApproved);

  const isLocked = isExpired || teamReadOnly || isAccepted || ((isSubmitted || isRejected) && !canResubmit);

  const canRequestResubmission =
    !isExpired &&
    !teamReadOnly &&
    (isSubmitted || isRejected) &&
    !canReviseRejectedSubmission &&
    !isResubmissionPending &&
    !isResubmissionApproved &&
    !isAccepted;

  useLayoutEffect(() => {
    if (hash) return undefined;

    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [groupId, hash]);

  useEffect(() => {
    if (
      isLoading ||
      isError ||
      !['#section-team','#section-overview','#section-faculty','#section-links','#section-ppt','#section-files','#section-review'].includes(hash)
    ) {
      return undefined;
    }
    openSection(hash.slice(1));
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, isLoading, isError]);

  useEffect(() => {
    if (hash !== '#request-approval' || !joined || isLoading || isError) return;
    const frame = requestAnimationFrame(() => {
      const section = approvalSectionRef.current;
      if (!section) return;
      section.focus({ preventScroll: true });
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [groupId, hash, joined, isLoading, isError]);

  useEffect(() => {
    if (!previewFile) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewFile(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewFile]);

  useEffect(() => {
    if (!isDirty || isLocked) return undefined;
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isLocked]);

  useEffect(() => {
    if (focusMemberIndex === null) return undefined;
    const frame = requestAnimationFrame(() => {
      const inputEl = memberNameRefs.current[focusMemberIndex];
      if (inputEl) {
        inputEl.focus({ preventScroll: true });
        inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setFocusMemberIndex(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusMemberIndex, form.members.length]);

  const pptName = submission?.ppt_name || '';
  const pptUrl = getPptUrl(submission);
  const pptSize = getPptSize(submission);
  const pptUploadedAt = getPptUploadedAt(submission);
  const pptExt = getFileExtension(pptName);
  const submissionId = getSubmissionId(submission);
  currentFileScopeRef.current=groupId+"|"+(submissionId||"");

  const progress = useMemo(() => {
    const readiness = getFormProgress(form, submission);
    if (!isSubmitted && !isAccepted && !isRejected) return readiness;
    return { done: readiness.total, total: readiness.total, percent: 100 };
  }, [form, submission, isSubmitted, isAccepted, isRejected]);

  const submissionKey = submission
    ? [
        submissionId,
        submission.updated_at,
        submission.status,
        submission.resubmission_status,
        submission.project_summary?.length,
        submission.ppt_name,
      ].join('|')
    : 'none';

  useEffect(() => {
    if (dirtyRef.current) return;
    setForm(normalizeSubmission(submission, groupRoster));
    setIsDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submissionKey, groupRoster]);

  // Match members against loaded roster first, then the authenticated /students/search API.
  // Keep the submitted snapshot unchanged when locked. Debounce and deduplicate requests.
  const memberLookupSignature = useMemo(()=>form.members.map(m=>[m.id,m.registration_no,m.roll_no].join('|')).join('||'),[form.members]);
  useEffect(()=>{
    setMemberLookupLoading({});
    if(!joined||isLocked)return;
    let cancelled=false;
    const timers=form.members.map(member=>{
      const key=member.id;
      const {registrationNumber,rollNumber}=identifiers(member);
      if(!registrationNumber&&!rollNumber)return null;
      if([registrationNumber,rollNumber].filter(Boolean).some(v=>v.length<3))return null;
      const query=[registrationNumber,rollNumber].join('|').toLowerCase();
      const rosterMatch=uniqueRosterMatch(groupRoster,registrationNumber,rollNumber);
      // Saved complete entries need no further egress unless the user changes an identifier.
      if(!rosterMatch && member.name?.trim() && member.registration_no?.trim() && member.roll_no?.trim() && !editedIdentifiers.current.has(key) && !lookupCacheRef.current.has(query))return null;
      return setTimeout(async()=>{
        let student=rosterMatch, unavailable=false;
        if(!student){
          if(lookupCacheRef.current.has(query))student=lookupCacheRef.current.get(query);
          else if(queryClient.getQueryData(['rf-student-search-unavailable']) || (queryClient.getQueryData(['rf-student-search-failed',groupId,query]) || 0) > Date.now())unavailable=true;
          else {
            if(!cancelled)setMemberLookupLoading(prev=>({...prev,[key]:true}));
            try{
              const result=await queryClient.fetchQuery({queryKey:['rf-student-search',query],staleTime:5*60*1000,retry:false,queryFn:async()=>{
                if(typeof api.getStudentByIdentifiers==='function')return api.getStudentByIdentifiers(registrationNumber,rollNumber);
                if(typeof api.searchStudents==='function')return api.searchStudents(registrationNumber||rollNumber);
                return {unavailable:true};
              }});
              if(result?.unavailable){unavailable=true;queryClient.setQueryData(['rf-student-search-unavailable'],true);}
              else {
                const payload=result?.data??result;
                const candidates=Array.isArray(payload)?payload:payload?.students??payload?.items??(payload?.student?[payload.student]:payload?.profile||payload?.registration_no||payload?.registration_number?[payload]:[]);
                student=Array.isArray(candidates)?candidates.find(candidate=>studentMatches(candidate,registrationNumber,rollNumber))||null:null;
                lookupCacheRef.current.set(query,student);
              }
            }catch(err){
              unavailable=true;
              queryClient.setQueryData(['rf-student-search-failed',groupId,query],Date.now()+5*60_000);
              if(missingRoute(err))queryClient.setQueryData(['rf-student-search-unavailable'],true);
            }finally{if(!cancelled)setMemberLookupLoading(prev=>({...prev,[key]:false}));}
          }
        }
        if(cancelled)return;
        setMemberLookupLoading(prev=>prev[key]?{...prev,[key]:false}:prev);
        if(unavailable){setLookupUnavailable(true);return;}
        setMemberNotFound(prev=>({...prev,[key]:!student}));
        if(!student)return;
        setForm(prev=>{
          let changed=false;
          const members=prev.members.map(m=>{
            const ids=identifiers(m);
            if(m.id!==key||ids.registrationNumber!==registrationNumber||ids.rollNumber!==rollNumber)return m;
            const next=mergeStudent(m,student);
            if(next!==m)changed=true;
            return next;
          });
          return changed?{...prev,members}:prev;
        });
      },600);
    });
    return()=>{cancelled=true;timers.forEach(timer=>{if(timer!==null)clearTimeout(timer);});};
  },[groupId,joined,isLocked,memberLookupSignature,groupRoster,queryClient]);

  // Cache successful lists and route failures per submission; no polling.
  useEffect(()=>{
    setMemberLookupLoading({});
    const cached=queryClient.getQueryData(['rf-group-files',groupId,submissionId]);
    const unavailable=queryClient.getQueryData(['rf-group-files-unavailable',groupId,submissionId]);
    setProjectFiles(Array.isArray(cached)?cached:[]);
    setFilesStatus(unavailable&&Date.now()-unavailable<60_000?'unavailable':Array.isArray(cached)?'ready':'idle');
    setFilesError(unavailable&&Date.now()-unavailable<60_000?groupFilesIssue({status:404,message:'Route not found'}):null);
  },[groupId,submissionId,queryClient]);

  useEffect(()=>{
    if(!groupId||!joined||!submissionId)return;
    const embedded=filesFromResponse({files:responseData?.files??responseData?.project_files??submission?.files});
    if(!embedded||Array.isArray(queryClient.getQueryData(['rf-group-files',groupId,submissionId])))return;
    setProjectFiles(embedded);
    queryClient.setQueryData(['rf-group-files',groupId,submissionId],embedded);
    if(!queryClient.getQueryData(['rf-group-files-unavailable',groupId,submissionId]))setFilesStatus('ready');
  },[groupId,joined,responseData,submission,submissionId,queryClient]);

  useEffect(()=>{
    if(!groupId||!joined||!submissionId)return;
    const lastFailure=queryClient.getQueryData(['rf-group-files-unavailable',groupId,submissionId]);
    if(lastFailure&&Date.now()-lastFailure<60_000)return;
    if(Array.isArray(queryClient.getQueryData(['rf-group-files',groupId,submissionId])))return;
    loadProjectFiles();
    // Query cache + in-flight ref deduplicate StrictMode and navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[groupId,joined,submissionId,queryClient]);

  async function loadProjectFiles({force=false}={}) {
    if(!groupId||!joined||!submissionId)return;
    const scopeKey=groupId+"|"+submissionId;
    if(filesRequest.current===scopeKey)return;
    const failureKey=['rf-group-files-unavailable',groupId,submissionId];
    const lastFailure=queryClient.getQueryData(failureKey);
    if(typeof api.listGroupFiles!=='function'){setFilesError({title:'File API client is missing',detail:'Update client/src/lib/api.js with listGroupFiles and the other supporting-file methods.'});setFilesStatus('unavailable');return;}
    if(!force&&lastFailure&&Date.now()-lastFailure<60_000){setFilesError(groupFilesIssue({status:404,message:'Route not found'}));setFilesStatus('unavailable');return;}
    const target=groupId;
    const targetSubmission=submissionId;
    if(force)queryClient.removeQueries({queryKey:failureKey,exact:true});
    filesRequest.current=scopeKey;setFilesError(null);setFilesStatus('loading');
    try{
      const files=await queryClient.fetchQuery({
        queryKey:['rf-group-files',target,targetSubmission],staleTime:force?0:60_000,retry:false,
        queryFn:async()=>{const response=await api.listGroupFiles(target);const rows=filesFromResponse(response);if(!rows)throw new Error('Unexpected file-list response');return rows;}
      });
      queryClient.removeQueries({queryKey:failureKey,exact:true});
      if(currentFileScopeRef.current===scopeKey){setProjectFiles(files);setFilesError(null);setFilesStatus('ready');}
    }catch(err){
      if(currentFileScopeRef.current===scopeKey)setFilesError(groupFilesIssue(err));
      if(missingRoute(err)){
        queryClient.setQueryData(failureKey,Date.now());
        if(currentFileScopeRef.current===scopeKey)setFilesStatus('unavailable');
      }else if(currentFileScopeRef.current===scopeKey){
        setFilesStatus('error');
        toast.error(errorMessage(err,'Unable to load supporting files'));
      }
    }finally{if(filesRequest.current===scopeKey)filesRequest.current=null;}
  }

  useEffect(() => {
    if (!submission || getStatusInfo(submission).key !== 'rejected') return undefined;

    const rejectedAt = getRejectionTimestamp(submission);
    if (!rejectedAt) return undefined;

    const remaining = rejectedAt + REJECTION_DISPLAY_DURATION - Date.now();
    if (remaining <= 0) {
      setStatusTick((tick) => tick + 1);
      return undefined;
    }

    const timeout = setTimeout(() => {
      setStatusTick((tick) => tick + 1);
    }, remaining);

    return () => clearTimeout(timeout);
  }, [submission]);

  const markDirty = () => {
    if (!dirtyRef.current) {
      dirtyRef.current = true;
      setIsDirty(true);
    }
  };

  const updateField = (key, value) => {
    markDirty();
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const updateMember = (index, key, value) => {
    if(key==='registration_no'||key==='roll_no'){const id=form.members[index]?.id;if(id)editedIdentifiers.current.add(id);}
    markDirty();
    setForm((previous) => {
      const updatedMembers = previous.members.map((member, memberIndex) => {
        if (memberIndex !== index) {
          return key === 'role' && value === 'Team Leader' && member.role === 'Team Leader'
            ? { ...member, role: 'Member' }
            : member;
        }
        return { ...member, [key]: value };
      });
      const pickedByRole = key === 'role' && value === 'Team Leader';

      return {
        ...previous,
        leader_id: pickedByRole ? updatedMembers[index].id : previous.leader_id,
        team_leader: pickedByRole ? updatedMembers[index].name.trim() : previous.team_leader,
        members: updatedMembers,
      };
    });
  };

  /* Team Leader dropdown से चुनना: member का project role नहीं बदलता */
  const handleSelectTeamLeader = (member) => {
    markDirty();
    setForm((previous) => ({
      ...previous,
      leader_id: member.id,
      team_leader: member.name.trim(),
    }));
  };

  const addMember = () => {
    markDirty();
    const newMember=emptyMember('Member');
    openSection('section-team');
    setMemberExpanded(previous=>({...previous,[newMember.id]:true}));
    setForm((previous) => ({
      ...previous,
      members: [newMember, ...previous.members],
    }));
    setFocusMemberIndex(0);
  };

  const removeMember = (index) => {
    markDirty();
    setForm((previous) => {
      const removed = previous.members[index];
      const nextMembers = previous.members.filter((_, i) => i !== index);
      const nextLeader =
        removed && removed.name.trim() === previous.team_leader ? '' : previous.team_leader;
      return {
        ...previous,
        team_leader: nextLeader,
        members: nextMembers,
      };
    });
  };

  const copyLinkToClipboard = async (key, urlValue) => {
    const trimmed = String(urlValue || '').trim();
    if (!trimmed || copyingLinkKey !== null) return;
    setCopyingLinkKey(key);
    try {
      if(navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(trimmed);
      } else {
        const input=document.createElement('textarea');
        input.value=trimmed; input.style.position='fixed'; input.style.opacity='0';
        document.body.appendChild(input); input.select();
        try {if(!document.execCommand('copy'))throw new Error('Clipboard unavailable');} finally {input.remove();}
      }
      setCopiedLinkKey(key);
      toast.success('Copied');
      clearTimeout(copiedTimer.current);
      copiedTimer.current=setTimeout(() => setCopiedLinkKey(''), 1800);
    } catch {
      toast.error('Unable to copy link');
    } finally { setCopyingLinkKey(null); }
  };

  const scrollToSection = (sectionId) => {
    openSection(sectionId);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.getElementById(sectionId)?.scrollIntoView({behavior:'smooth',block:'start'});
    }));
  };

  const scrollToBottomReview = () => {
    scrollToSection('section-review');
  };

  const techTags = useMemo(
    () =>
      form.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    [form.technologies],
  );

  const removeTechTag = (tagToRemove) => {
    if (saving || isLocked) return;
    const next = techTags.filter((tag) => tag !== tagToRemove).join(', ');
    updateField('technologies', next);
  };

  const invalidateAll = () => Promise.all([
    queryClient.invalidateQueries({queryKey:['faculty-group'],refetchType:'none'}),
    queryClient.invalidateQueries({queryKey:['student-groups'],refetchType:'none'}),
    queryClient.invalidateQueries({queryKey:['my-groups'],refetchType:'none'}),
    queryClient.invalidateQueries({queryKey:['notifications'],refetchType:'none'}),
  ]);

  const refreshGroup = async (showToast=false) => {
    if(refreshPending.current)return;
    refreshPending.current=true;
    if(showToast)setManualRefreshing(true);
    try{
      const result=await refetch({cancelRefetch:false});
      if(result?.isError)throw result.error||new Error('Unable to refresh submission status');
      if(!showToast)await invalidateAll();
      if(showToast){
        if(joined&&submissionId)await loadProjectFiles({force:true});
        toast.success('Submission refreshed');
      }
      return result;
    }catch(err){if(showToast)toast.error(errorMessage(err,'Unable to refresh submission status'));return null;}
    finally{refreshPending.current=false;if(showToast)setManualRefreshing(false);}
  };

  const join = async () => {
    if (joining) return;
    if (isExpired) {
      toast.error('The deadline for this group has passed.');
      return;
    }
    setJoining(true);
    try {
      await api.joinGroup(groupId);
      toast.success('Group joined successfully');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to join this group'));
    } finally {
      setJoining(false);
    }
  };

  const requestApproval = async () => {
    if (isExpired) {
      toast.error('Deadline has passed. Approval can no longer be requested.');
      return;
    }
    if (!isSubmitted || isAccepted || isRejected || isResubmissionPending || approvalRequested || requestingApproval) return;
    setRequestingApproval(true);
    try {
      await api.requestGroupSubmissionApproval(groupId);
      await refreshGroup();
      toast.success('Approval request sent to faculty');
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to request approval'));
      await refreshGroup();
    } finally {
      setRequestingApproval(false);
    }
  };

  const getSubmissionIssue = (submit) => {
    if (!group || (isLoading && !data)) return { message: 'Wait for the group form to load.' };
    if (isExpired) return { message: 'Deadline has passed. Submissions are closed for this group.' };
    if (!joined) return { message: 'Please join the group before submitting your project.' };
    if (isLocked) return { message: 'Your submission is locked. Request faculty approval first.' };
    if (savingRef.current || uploading) return { message: 'Wait for the current save or upload to finish.' };
    if (!form.team_name.trim()) return { message: 'Please enter your team name.', section: 'section-team' };
    if (!form.project_title.trim()) return { message: 'Please enter your project title.', section: 'section-overview' };
    if (!submit) return null;

    if (!form.members.some((member) => member.name.trim()) && !form.member_names.trim()) {
      return { message: 'Please enter at least one team member.', section: 'section-team' };
    }
    if (!submission?.ppt_name) {
      return { message: 'Please upload your presentation before submitting.', section: 'section-ppt' };
    }
    return null;
  };

  const resolvedLeader = useMemo(() => {
    const named = form.members.filter((m) => m.name.trim());
    const savedName = String(form.team_leader || '').trim().toLowerCase();
    return (
      named.find((m) => m.id === form.leader_id) ||
      named.find((m) => m.name.trim().toLowerCase() === savedName) ||
      named.find((m) => m.role === 'Team Leader') ||
      null
    );
  }, [form.leader_id, form.team_leader, form.members]);
  const resolvedLeaderName = resolvedLeader?.name.trim() || '';

  const save = async (submit = false, { stayOnPage = !submit } = {}) => {
    const isFinalSubmit = submit === true;
    const issue = getSubmissionIssue(isFinalSubmit);
    if (issue) {
      toast.error(issue.message);
      if (issue.section) scrollToSection(issue.section);
      return { error: issue.message };
    }

    const memberNames = form.members.map((member) => member.name.trim()).filter(Boolean);

    const projectDetails = [
      form.project_summary.trim(),
      resolvedLeaderName ? `Team leader: ${resolvedLeaderName}` : '',
      form.problem_statement.trim() ? `Problem statement: ${form.problem_statement.trim()}` : '',
      form.objectives.trim() ? `Objectives: ${form.objectives.trim()}` : '',
      form.methodology.trim() ? `Methodology: ${form.methodology.trim()}` : '',
      form.expected_outcome.trim() ? `Expected outcome: ${form.expected_outcome.trim()}` : '',
      form.project_domain.trim() ? `Domain: ${form.project_domain.trim()}` : '',
      form.project_type.trim() ? `Project type: ${form.project_type.trim()}` : '',
      form.technologies.trim() ? `Technology stack: ${form.technologies.trim()}` : '',
      form.faculty_name.trim() ? `Faculty supervisor: ${form.faculty_name.trim()}` : '',
      form.department.trim() ? `Department: ${form.department.trim()}` : '',
      form.start_date.trim() ? `Project start date: ${form.start_date.trim()}` : '',
      ...form.members
        .filter((member) =>
          [member.name, member.registration_no, member.roll_no, member.email, member.phone].some((value) =>
            value.trim(),
          ),
        )
        .map((member, index) => {
          const values = [
            member.name && `Name: ${member.name.trim()}`,
            member.registration_no && `Registration No: ${member.registration_no.trim()}`,
            member.roll_no && `Roll No: ${member.roll_no.trim()}`,
            member.email && `Email: ${member.email.trim()}`,
            member.phone && `Phone: ${member.phone.trim()}`,
            member.branch && `Branch: ${member.branch.trim()}`,
            member.semester && `Semester: ${member.semester.trim()}`,
            `Role: ${(member.role || 'Member').trim()}`,
          ].filter(Boolean);

          return values.length ? `Team member ${index + 1}:\n${values.join('\n')}` : '';
        }),
    ]
      .filter(Boolean)
      .join('\n\n');

    savingRef.current = true;
    setSaving(true);
    setSaveMode(isFinalSubmit ? (canResubmit ? 'resubmit' : 'submit') : 'draft');

    try {
      const basePayload = {
        team_name: form.team_name.trim(),
        team_leader: resolvedLeaderName || null,
        submitted_as_leader: resolvedLeaderName || null,
        member_names: memberNames.length
          ? memberNames
          : form.member_names
              .split(',')
              .map((name) => name.trim())
              .filter(Boolean),
        project_title: form.project_title.trim(),
        project_summary: projectDetails || null,
        github_url: form.github_url.trim() || null,
        linkedin_url: form.linkedin_url.trim() || null,
        demo_url: form.demo_url.trim() || null,
        phone: form.phone.trim() || null,
      };

      const payload = isFinalSubmit
        ? {
            ...basePayload,
            status: 'submitted',
            action: 'submit',
            draft: false,
            is_draft: false,
            submit: true,
            finalize: true,
          }
        : {
            ...basePayload,
            status: 'draft',
            action: 'save_draft',
            draft: true,
            is_draft: true,
            submit: false,
            finalize: false,
          };

      if (!isFinalSubmit) {
        if (typeof api.saveGroupSubmissionDraft === 'function') {
          await api.saveGroupSubmissionDraft(groupId, payload);
        } else {
          await api.saveGroupSubmission(groupId, payload);
        }
      } else {
        await api.saveGroupSubmission(groupId, payload);
      }

      toast.success(
        isFinalSubmit
          ? canResubmit
            ? 'Project resubmitted to faculty'
            : 'Project submitted to faculty'
          : 'Draft saved — not submitted to faculty yet',
      );
      dirtyRef.current = false;
      setIsDirty(false);
      await refreshGroup(false);
      if (isFinalSubmit && !stayOnPage) navigate('/app/groups');
      return { success: true };
    } catch (err) {
      const message =
        err?.code === 'INVALID_TEAM_MEMBER'
          ? 'The database still requires profile matching for team members. The submission was not saved.'
          : errorMessage(err, 'Unable to save your project');
      if (err?.code === 'INVALID_TEAM_MEMBER') scrollToSection('section-team');
      toast.error(message, { duration: 6000 });
      console.error('Project submission failed:', err);
      return { error: message };
    } finally {
      savingRef.current = false;
      setSaving(false);
      setSaveMode(null);
    }
  };

  const openSubmitConfirm = () => {
    const issue = getSubmissionIssue(true);
    if (issue) {
      toast.error(issue.message);
      if (issue.section) scrollToSection(issue.section);
      return;
    }
    setShowSubmitConfirm((prev) => !prev);
  };

  const confirmSubmit = () => {
    setShowSubmitConfirm(false);
    save(true, { stayOnPage: false });
  };

  const appliedDraftRef = useRef(null);
  const draftReceiptRef = useRef(null);

  useEffect(() => {
    const draft = state?.assistantSubmissionDraft;
    if (!draft || isLoading || appliedDraftRef.current === draft) return;

    appliedDraftRef.current = draft;
    navigate(`${pathname}${hash}`, { replace: true, state: null });
    if (isError || !joined || isLocked) {
      window.dispatchEvent(
        new CustomEvent('researchflow:group-draft-applied', {
          detail: { groupId, error: 'This submission is unavailable for editing.' },
        }),
      );
      return;
    }

    const next = { ...form, members: form.members.map((member) => ({ ...member })) };
    let count = 0;
    const keys = [
      'team_name',
      'project_title',
      'project_summary',
      'problem_statement',
      'objectives',
      'methodology',
      'expected_outcome',
      'technologies',
      'github_url',
      'demo_url',
      'linkedin_url',
      'start_date',
      'project_domain',
      'project_type',
      'department',
      'faculty_name',
    ];
    for (const key of keys) {
      const current = form[key].trim();
      const placeholder =
        (key === 'team_name' && current === 'My Team') ||
        (key === 'project_title' && current === 'Untitled project');
      const value = draft.fields?.[key];
      if ((draft.overwrite || !current || placeholder) && typeof value === 'string' && value.trim() && current !== value) {
        next[key] = value;
        count += 1;
      }
    }
    for (const person of draft.members || []) {
      const member =
        next.members.find(
          (row) =>
            (person.registration_no && row.registration_no.trim() === person.registration_no.trim()) ||
            row.name.trim().toLowerCase() === person.name.trim().toLowerCase(),
        ) || next.members.find((row) => !row.name.trim() && !row.registration_no.trim() && !row.roll_no.trim());
      if (!member) continue;
      for (const key of ['name', 'registration_no', 'roll_no', 'branch', 'semester', 'email']) {
        if (!member[key].trim() && typeof person[key].trim() === 'string' && person[key].trim()) {
          member[key] = person[key];
          count += 1;
        }
      }
    }

    if (count > 0) {
      dirtyRef.current = true;
      setIsDirty(true);
    }
    draftReceiptRef.current = { form: next, count, prepare: state?.assistantPrepareAfterDraft };
    setForm(next);
  }, [state, pathname, hash, navigate, isLoading, isError, joined, isLocked, form, groupId]);

  const assistantSubmissionRef = useRef(null);
  useLayoutEffect(() => {
    const snapshot = JSON.stringify([form, submission?.id, submission?.updated_at, submission?.ppt_name]);
    assistantSubmissionRef.current = {
      snapshot,
      title: form.project_title,
      groupTitle: group?.title || group?.name,
      getSubmissionIssue,
      save,
    };
  });

  useEffect(() => {
    const receipt = draftReceiptRef.current;
    if (!receipt || receipt.form !== form) return;

    draftReceiptRef.current = null;
    const detail = { groupId, count: receipt.count };
    if (receipt.prepare) {
      const current = assistantSubmissionRef.current;
      const issue = current.getSubmissionIssue(true);
      if (issue) detail.error = issue.message;
      else detail.review = { snapshot: current.snapshot, title: current.title, groupTitle: current.groupTitle };
    }
    window.dispatchEvent(new CustomEvent('researchflow:group-draft-applied', { detail }));
  }, [form, groupId]);

  useEffect(() => {
    function handleAssistantSubmission(event) {
      const detail = event.detail;
      if (detail?.groupId !== groupId || typeof detail.respond !== 'function') return;

      const current = assistantSubmissionRef.current;
      const issue = current.getSubmissionIssue(detail.operation !== 'save_draft');
      if (issue) {
        detail.respond({ error: issue.message });
      } else if (detail.operation === 'save_draft') {
        detail.respond(current.save(false, { stayOnPage: true }));
      } else if (detail.operation === 'prepare') {
        detail.respond({ snapshot: current.snapshot, title: current.title, groupTitle: current.groupTitle });
      } else if (detail.operation === 'submit' && detail.snapshot !== current.snapshot) {
        detail.respond({ error: 'The draft changed. Ask me to submit it again to confirm the latest version.' });
      } else if (detail.operation === 'submit') {
        detail.respond(current.save(true, { stayOnPage: false }));
      }
    }

    window.addEventListener('researchflow:group-submit', handleAssistantSubmission);
    return () => window.removeEventListener('researchflow:group-submit', handleAssistantSubmission);
  }, [groupId]);

  const requestResubmission = async () => {
    if (isExpired) {
      toast.error('Deadline has passed. Resubmission can no longer be requested.');
      return;
    }
    if (!canRequestResubmission || requestingResubmission) return;

    const reason = resubmissionReason.trim();
    if (reason.length < 10) {
      toast.error('Please enter a reason of at least 10 characters');
      return;
    }

    setRequestingResubmission(true);
    try {
      if (typeof api.requestGroupResubmission !== 'function') {
        throw new Error('requestGroupResubmission is missing from your API module');
      }
      await api.requestGroupResubmission(groupId, reason);
      toast.success('Resubmission request sent to faculty');
      setResubmissionReason('');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to request resubmission'), { duration: 6000 });
    } finally {
      setRequestingResubmission(false);
    }
  };

  const uploadPptFile = async (file) => {
    if (!file || uploading || saving || deleting) return;

    if (isExpired) {
      toast.error('Deadline has passed. Uploads are closed.');
      return;
    }

    if (isLocked) {
      toast.error('Your submission is locked until faculty approves your request');
      return;
    }

    if (!/\.(ppt|pptx|pdf)$/i.test(file.name)) {
      toast.error('Choose a PPT, PPTX or PDF file');
      return;
    }

    setUploadKind('ppt');
    try {
      await api.uploadGroupPpt(groupId, file);
      toast.success('Presentation uploaded successfully');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Presentation upload failed'));
      console.error('Presentation upload failed:', err);
    } finally {
      setUploadKind(null);
    }
  };

  const onPpt = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    await uploadPptFile(file);
  };

  const downloadPresentation = async () => {
    if (downloadingPpt) return;
    setDownloadingPpt(true);
    try {
      let url = pptUrl;
      let blob = null;

      if (typeof api.downloadGroupPpt === 'function' && submissionId) {
        try {
          const res = await api.downloadGroupPpt(groupId, submissionId);
          const payload = res?.data ?? res;
          if (payload instanceof Blob) blob = payload;
          else if (payload?.blob instanceof Blob) blob = payload.blob;
          else {
            url =
              payload?.url ||
              payload?.download_url ||
              payload?.signedUrl ||
              payload?.signed_url ||
              url;
          }
        } catch {
          // fall through to URL-based download
        }
      }

      if (!url && !blob && typeof api.getGroupPptUrl === 'function' && submissionId) {
        const res = await api.getGroupPptUrl(groupId, submissionId);
        const payload = res?.data ?? res;
        url = payload?.url || payload?.download_url || payload?.signedUrl || payload?.signed_url || '';
      }

      if (blob instanceof Blob) {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = pptName || 'presentation';
        document.body.appendChild(anchor);
        anchor.click();
        toast.success('Presentation download started');
        anchor.remove();
        URL.revokeObjectURL(objectUrl);
        return;
      }

      if (!url) {
        toast.error('Download link is not available for this presentation yet.');
        return;
      }

      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = pptName || 'presentation';
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
        toast.success('Presentation download started');
      anchor.remove();
    } catch (err) {
      const msg = errorMessage(err, 'Unable to download presentation');
      if (/faculty|coordinator|permission|forbidden|not allowed/i.test(msg)) {
        toast.error('Download is blocked by server permissions. Ask your faculty coordinator, or use View if available.');
      } else {
        toast.error(msg);
      }
    } finally { setDownloadingPpt(false); }
  };

  const allowedProjectExtensions = [
    'ppt', 'pptx', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'zip',
    'png', 'jpg', 'jpeg', 'webp', 'gif', 'txt', 'md', 'cpp', 'c', 'h',
    'hpp', 'js', 'jsx', 'ts', 'tsx', 'py', 'java', 'html', 'css', 'json',
    'xml', 'sql', 'mp4', 'webm', 'mp3', 'wav',
  ];

  const uploadProjectFilesList = async (files) => {
    if (!files.length || uploading || saving || deletingFileId !== null) return;
    if(filesStatus!=='ready'){toast.error('Supporting files are not available yet.');return;}
    if (isExpired) {
      toast.error('Deadline has passed. Uploads are closed.');
      return;
    }
    if (isLocked) {
      toast.error('Your submission is locked until faculty approves your request.');
      return;
    }
    const invalidFile = files.find((file) => {
      const ext = getFileExtension(file.name);
      return !allowedProjectExtensions.includes(ext) || file.size > 50 * 1024 * 1024;
    });
    if (invalidFile) {
      const ext = getFileExtension(invalidFile.name);
      toast.error(
        !allowedProjectExtensions.includes(ext)
          ? `${invalidFile.name}: this file type is not supported.`
          : `${invalidFile.name}: maximum file size is 50 MB.`,
      );
      return;
    }
    if (typeof api.uploadGroupFile !== 'function') {
      toast.error('Group file upload API is missing. Add uploadGroupFile to lib/api.js and the matching backend route.');
      return;
    }
    setUploadKind('files');
    try {
      let uploaded = 0;
      for (const file of files) {
        await api.uploadGroupFile(groupId, file);
        uploaded += 1;
      }
      toast.success(`${uploaded} project file(s) uploaded successfully.`);
      if (typeof api.listGroupFiles === 'function') {
        const response = await api.listGroupFiles(groupId);
        const payload = response?.data ?? response;
        const listed = Array.isArray(payload) ? payload : (payload?.files ?? payload?.items ?? []);
        if(Array.isArray(listed)){setProjectFiles(listed);queryClient.setQueryData(['rf-group-files',groupId,submissionId],listed);}
      }
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to upload project files.'), { duration: 6000 });
      console.error('Project file upload failed:', err);
    } finally {
      setUploadKind(null);
    }
  };

  const onProjectFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    await uploadProjectFilesList(files);
  };

  const getProjectFileName = (file) =>
    file?.original_name || file?.file_name || file?.filename || file?.name || 'Project file';
  const getProjectFileId = (file) =>
    file?.id || file?.file_id || file?.uuid || file?.storage_path || getProjectFileName(file);
  const getProjectFileUrl = (file) =>
    file?.download_url || file?.downloadUrl || file?.url || file?.public_url || file?.signed_url || file?.signedUrl || '';
  const isPreviewableFile = (file) => {
    const ext = getFileExtension(getProjectFileName(file));
    return ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) && (!file?.mime_type || file.mime_type !== 'application/octet-stream');
  };

  const previewProjectFile=async(file)=>{
    if(previewLoadingId)return;
    const id=getProjectFileId(file);
    setPreviewLoadingId(id);
    try{
      if(typeof api.getGroupFileUrl!=='function')throw new Error('File preview API is unavailable');
      const scope=currentFileScopeRef.current;
      const result=await api.getGroupFileUrl(groupId,id);
      if(currentFileScopeRef.current!==scope)return;
      const payload=result?.data??result;
      const url=payload?.preview_url||payload?.previewUrl;
      if(!url)throw new Error('Preview unavailable for this file. Use Download instead.');
      setPreviewFile({...file,url,download_url:null,downloadUrl:null,signed_url:null,signedUrl:null});
    }catch(err){toast.error(errorMessage(err,'Unable to open file preview'));}
    finally{setPreviewLoadingId(null);}
  };

  const downloadProjectFile = async (file) => {
    if (downloadingFileId !== null) return;
    setDownloadingFileId(getProjectFileId(file));
    try {
      let url = getProjectFileUrl(file);
      if (typeof api.getGroupFileUrl === 'function') {
        const response = await api.getGroupFileUrl(groupId, getProjectFileId(file));
        const payload = response?.data ?? response;
        url = payload?.url || payload?.download_url || payload?.signedUrl || payload?.signed_url || url;
      }
      if (!url) throw new Error('Download URL is not available for this file.');
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = getProjectFileName(file);
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      toast.success('File download started');
      anchor.remove();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to download this file.'));
    } finally { setDownloadingFileId(null); }
  };

  const deleteProjectFile = async (file) => {
    if (isLocked || deletingFileId !== null || uploading) return;
    if (typeof api.deleteGroupFile !== 'function') {
      toast.error('Group file delete API is missing. Add deleteGroupFile to lib/api.js and the matching backend route.');
      return;
    }
    const id = getProjectFileId(file);
    setDeletingFileId(id);
    try {
      await api.deleteGroupFile(groupId, id);
      setProjectFiles((current) => current.filter((item) => getProjectFileId(item) !== id));
      queryClient.setQueryData(['rf-group-files',groupId,submissionId],current=>Array.isArray(current)?current.filter(item=>getProjectFileId(item)!==id):[]);
      if (previewFile && getProjectFileId(previewFile) === id) setPreviewFile(null);
      toast.success('Project file deleted.');
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete project file.'));
    } finally {
      setDeletingFileId(null);
    }
  };

  const downloadAllProjectFiles = async () => {
    if (!projectFiles.length || downloadingZip) return;
    if (typeof api.downloadGroupFilesZip !== 'function') {
      toast.error('ZIP download API is missing. Add downloadGroupFilesZip to lib/api.js and the matching backend route.');
      return;
    }
    setDownloadingZip(true);
    try {
      const response = await api.downloadGroupFilesZip(groupId);
      const payload = response?.data ?? response;
      const blob = payload instanceof Blob ? payload : payload?.blob;
      const url = payload?.url || payload?.download_url || payload?.downloadUrl;
      if (payload?.success === true && !blob && !url) {
        toast.success('ZIP downloaded');
        return;
      }
      if (blob instanceof Blob) {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = `group-${groupId}-project-files.zip`;
        document.body.appendChild(anchor);
        anchor.click();
        toast.success('ZIP download started');
        anchor.remove();
        URL.revokeObjectURL(objectUrl);
      } else if (url) {
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `group-${groupId}-project-files.zip`;
        anchor.target = '_blank';
        anchor.rel = 'noreferrer';
        document.body.appendChild(anchor);
        anchor.click();
        toast.success('ZIP download started');
        anchor.remove();
      } else {
        throw new Error('ZIP download response did not include a file or URL.');
      }
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to download project files as ZIP.'));
    } finally {
      setDownloadingZip(false);
    }
  };

  const deletePpt = async () => {
    if (!submissionId) {
      toast.error('Submission ID not found. Refresh the page and try again.');
      return;
    }

    if (deleting || uploading || isLocked) return;
    setDeleting(true);
    try {
      if (typeof api.deleteGroupPpt !== 'function') {
        throw new Error('deleteGroupPpt is missing from your API module');
      }
      await api.deleteGroupPpt(groupId, submissionId);
      toast.success('Presentation deleted');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete presentation'), { duration: 6000 });
      console.error('Presentation delete failed:', err);
    } finally {
      setDeleting(false);
    }
  };

  const resetForm = () => {
    setShowResetConfirm(false);
    dirtyRef.current = false;
    setIsDirty(false);
    setForm(normalizeSubmission(submission, groupRoster));
    toast.success('Form reset to the last saved version');
  };

  const sectionNavItems = useMemo(
    () => [
      {
        id: 'section-team',
        number: '01',
        label: 'Team',
        icon: Users,
        filled: Boolean(form.team_name.trim() || form.members.some(m => m.name.trim()) || (group && (group.title || group.name || group.group_name))),
        done: Boolean(form.team_name.trim() && form.members.some((m) => m.name.trim())),
      },
      {
        id: 'section-overview',
        number: '02',
        label: 'Overview',
        icon: FolderKanban,
        filled: [form.project_title, form.project_summary, form.project_domain, form.problem_statement, form.objectives, form.methodology, form.expected_outcome, form.technologies].some(isFilled),
        done: Boolean(form.project_title.trim() && form.project_summary.trim()),
      },
      {
        id: 'section-faculty',
        number: '03',
        label: 'Faculty',
        icon: SolidSupervisorIcon,
        filled: Boolean(form.faculty_name.trim() || form.department.trim() || (group && getSupervisor(group) !== 'Not assigned')),
        done: Boolean(form.faculty_name.trim() && form.department.trim()),
      },
      {
        id: 'section-links',
        number: '04',
        label: 'Links',
        icon: Globe,
        done: Boolean(form.github_url.trim() || form.demo_url.trim() || form.linkedin_url.trim()),
      },
      {
        id: 'section-ppt',
        number: '05',
        label: 'Slides',
        icon: Upload,
        done: Boolean(pptName),
      },
      {
        id: 'section-files',
        number: '06',
        label: 'Files',
        icon: FileCode2,
        done: projectFiles.length > 0,
      },
      {
        id: 'section-review',
        number: '07',
        label: 'Review',
        icon: ShieldCheck,
        done: isAccepted || isSubmitted,
      },
    ],
    [form, group, pptName, projectFiles.length, isAccepted, isSubmitted],
  );

  const submitChecklist = useMemo(
    () => [
      { label: 'Team name entered', done: Boolean(form.team_name.trim()), sectionId: 'section-team' },
      { label: 'Team leader selected', done: Boolean(resolvedLeaderName), sectionId: 'section-team' },
      { label: 'Project title entered', done: Boolean(form.project_title.trim()), sectionId: 'section-overview' },
      {
        label: 'At least one member with Roll & Reg No',
        done: form.members.some((m) => m.name.trim() && m.registration_no.trim() && m.roll_no.trim()),
        sectionId: 'section-team',
      },
      { label: 'Project summary written', done: Boolean(form.project_summary.trim()), sectionId: 'section-overview' },
      { label: 'Presentation uploaded', done: Boolean(submission?.ppt_name), sectionId: 'section-ppt' },
    ],
    [form, submission, resolvedLeaderName],
  );

  if (isLoading && !group) return <LoadingState pageRef={pageRef} />;

  if (isError && !group) {
    return (
      <div ref={pageRef} className="group-submission w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{layoutStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb submission />
        </div>
        <div className={cn(card, 'mx-auto max-w-xl p-5 text-center sm:p-8')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12 text-rose-600 dark:text-rose-400')}>
            <AlertCircle size={22} />
          </div>
          <h1 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
            Unable to load project
          </h1>
          <p className={cn('mt-2 break-words text-sm leading-6', muted)}>
            {errorMessage(error, 'An error occurred while loading this group.')}
          </p>
          <button type="button" onClick={() => refreshGroup(true)} disabled={refreshing} aria-busy={refreshing} className={cn(primaryButton, 'rf-refresh mt-5')}>
            {refreshing?<RunningRabbit size={28} running eyeColor="var(--rf-rabbit-eye)"/>:<ActionRabbit idle size={28}/>}
            {refreshing?'Refreshing…':'Try again'}
          </button>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div ref={pageRef} className="group-submission w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{layoutStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb submission />
        </div>
        <div className={cn(card, 'mx-auto max-w-xl p-5 text-center sm:p-8')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12 text-zinc-600 dark:text-zinc-400')}>
            <FolderKanban size={22} />
          </div>
          <h1 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
            Group not found
          </h1>
          <p className={cn('mt-2 text-sm', muted)}>
            This group may have been removed or you may not have access to it.
          </p>
          <Link to="/app/groups" className={cn(primaryButton, 'mt-5')}>
            <ArrowLeft size={16} />
            Back to My Groups
          </Link>
        </div>
      </div>
    );
  }

  const groupName = group.title || group.name || group.group_name || 'Project Group';
  const filledMembers = form.members.filter((m) => m.name.trim()).length;
  const displayedMemberCount = isLocked ? form.members.filter(m=>m.name?.trim()||m.registration_no?.trim()||m.roll_no?.trim()).length : form.members.length;
  const namedMembers = form.members.filter((m) => m.name.trim());

  const listedSupervisor = getSupervisor(group);
  const supervisor =
    listedSupervisor !== 'Not assigned' ? listedSupervisor : form.faculty_name.trim() || listedSupervisor;
  const semester = getSemester(group);
  const session = getSession(group);
  const academicYear = getAcademicYear(group);
  const updatedAt = submission?.updated_at || getUpdatedAt(group);

  const statusCardValue = isAccepted
    ? 'Accepted'
    : isRejected
      ? 'Rejected'
      : isSubmitted
        ? 'Submitted'
        : isDraftSaved
          ? 'Draft'
          : 'Not Submitted';

  const approval = {
    accepted: isAccepted,
    rejected: isRejected,
    submitted: isSubmitted,
    draft: isDraftSaved,
    resub: isResubmissionPending ? 'pending' : isResubmissionApproved ? 'approved' : isResubmissionRejected ? 'rejected' : 'none',
  };

  const headerStatusBadge = isAccepted
    ? { key: 'accepted', label: 'Accepted' }
    : isRejected
      ? { key: 'rejected', label: 'Rejected' }
      : isSubmitted
        ? { key: 'submitted', label: 'Submitted' }
        : statusInfo;

  return (
    <div
      ref={pageRef}
      className={cn(
        'group-submission w-full min-w-0 space-y-3.5 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8',
        joined ? 'pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pb-8' : 'pb-6',
      )}
    >
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          submission
          currentLabel={groupName}
        />
      </div>

      {/* Page Header */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}>
              <SubmissionProject size={26} className={ICON_TONE.violet} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('text-xs font-semibold', muted)}>{groupName}</span>
                <ApprovalPills {...approval} />
              </div>
              <h1 className="rf-mobile-head-title mt-1 break-words text-lg font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl">
                {form.project_title.trim() || groupName}
              </h1>
              {resolvedLeaderName && (
                <p className={cn('mt-1 text-sm', muted)}>Team leader: {resolvedLeaderName}</p>
              )}
            </div>
          </div>

          <div className="submission-header-actions grid grid-cols-2 gap-2.5 lg:flex lg:shrink-0">
            <button
              type="button"
              onClick={() => refreshGroup(true)}
              disabled={refreshing}
              aria-busy={refreshing}
              aria-label={refreshing?"Refreshing submission":"Refresh submission"}
              className={cn(buttonBase, 'rf-refresh w-full lg:w-[180px] border border-zinc-200 bg-zinc-50 text-[#3D5875]  dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 ')}
            >
              <span className="rf-refresh-glyph">{refreshing?<RunningRabbit size={28} running eyeColor="var(--rf-rabbit-eye)"/>:<ActionRabbit idle size={28}/>}</span>
              <span aria-live="polite">{refreshing ? 'Refreshing…' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={scrollToBottomReview}
              disabled={!joined}
              className={cn(primaryButton, 'w-full lg:w-[136px]')}
            >
              <ArrowDownCircle size={15} />
              <span>{isSubmitted ? 'Submitted' : 'Review'}</span>
            </button>
          </div>
        </div>
      </section>

      {isError&&group&&<div role="status" className={cn(card,'flex items-center gap-3 px-4 py-3 text-sm')}><AlertCircle size={18} className={ICON_TONE.amber}/><span className="min-w-0 flex-1">Could not refresh. Showing the last loaded submission.</span><button type="button" disabled={refreshing} className={cn(secondaryButton,'shrink-0')} onClick={()=>refreshGroup(true)}><ActionRabbit idle={!refreshing} size={24}/>{refreshing?'Retrying…':'Retry'}</button></div>}
      {/* Deadline Passed Banner Card */}
      {isExpired && (
        <section
          aria-label="Deadline passed notice"
          className={cn(card, 'p-4 sm:p-5')}
        >
          <div className="flex items-start gap-3.5">
            <span className={cn(iconBox, 'h-11 w-11')}>
              {isAccepted ? (
                <BadgeCheck size={20} className={ICON_TONE.emerald} />
              ) : (
                <AlertTriangle size={20} className={ICON_TONE.red} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  className={cn(
                    'text-base font-bold',
                    isAccepted
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-rose-800 dark:text-rose-300',
                  )}
                >
                  {isAccepted ? 'This project is accepted' : 'Deadline Passed'}
                </h2>
                <StatusBadge
                  status={
                    isAccepted
                      ? { key: 'accepted', label: 'Project Accepted' }
                      : { key: 'expired', label: 'Expired' }
                  }
                />
              </div>
              <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                {isAccepted
                  ? 'Due document accepted — this project is accepted by faculty.'
                  : !isSubmitted
                    ? "You didn't submit a project. The deadline has passed and submissions are now closed."
                    : `The submission deadline${deadline?.dateLabel ? ` (${deadline.dateLabel})` : ''} has passed. You can no longer edit, resubmit, or request approval for this project group.`}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Unified Faculty Review & Approval Status Card */}
      {joined && (
        <section
          id="request-approval"
          ref={approvalSectionRef}
          tabIndex={-1}
          aria-label="Faculty review and approval status"
          className={cn(
            card,
            'scroll-mt-[7rem] p-4 focus:outline-none sm:p-6 lg:scroll-mt-20',
          )}
        >
          <div className="flex flex-col gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className={cn(iconBox, 'h-11 w-11 inline-flex')}>
                {isAccepted ? (
                  <BadgeCheck size={20} className={ICON_TONE.emerald} />
                ) : isRejected ? (
                  <AlertCircle size={20} className={ICON_TONE.red} />
                ) : isResubmissionPending ? (
                  <Clock3 size={20} className={ICON_TONE.amber} />
                ) : isResubmissionApproved ? (
                  <UnlockKeyhole size={20} className={ICON_TONE.emerald} />
                ) : (
                  <SubmissionApproval size={23} className={approvalRequested ? ICON_TONE.amber : ICON_TONE.slate} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-zinc-950 dark:text-white">
                    Faculty Review &amp; Approval Status
                  </h2>
                </div>
              </div>
            </div>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-[20px] border border-zinc-200/80 bg-zinc-50 px-3 py-2 dark:border-zinc-700/60 dark:bg-zinc-800/70">
                    <p className="text-xs font-medium text-zinc-700 dark:text-zinc-200">Final Project Approval</p>
                    <Pill tone={isAccepted ? 'green' : isRejected ? 'red' : approvalRequested ? 'amber' : isSubmitted ? 'sky' : 'gray'}>{isAccepted ? 'Accepted' : isRejected ? 'Rejected' : approvalRequested ? 'Waiting for Project Approval' : isSubmitted ? 'Submitted' : 'Not Submitted'}</Pill>
                  </div>
                  <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-[20px] border border-zinc-200/80 bg-zinc-50 px-3 py-2 dark:border-zinc-700/60 dark:bg-zinc-800/70">
                    <p className="text-xs font-medium text-zinc-700 dark:text-zinc-200">Resubmission Approval</p>
                    <Pill tone={isResubmissionPending ? 'amber' : isResubmissionApproved ? 'green' : isResubmissionRejected ? 'red' : 'gray'}>{isResubmissionPending ? 'Waiting for Approval' : isResubmissionApproved ? 'Edit request accepted' : isResubmissionRejected ? 'Edit request declined' : 'Not Requested'}</Pill>
                  </div>
                </div>

                {isAccepted ? (
                  <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 sm:text-sm">
                    This project is accepted by faculty. Final project approval is complete.
                  </p>
                ) : isRejected ? (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400 sm:text-sm">
                    Submission rejected by faculty.{isExpired ? ' Deadline has passed.' : ' Review feedback below.'}
                  </p>
                ) : (
                  <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                    {isExpired
                      ? !isSubmitted
                        ? "You didn't submit a project. The deadline has passed."
                        : 'Deadline has passed — approval and resubmission requests are closed.'
                      : isResubmissionPending
                        ? 'Resubmit approval request is pending. Waiting for faculty decision.'
                        : isResubmissionApproved
                          ? 'Resubmit approval accepted. You can edit and resubmit the project.'
                          : isResubmissionRejected
                            ? 'Edit request declined. The submission remains locked. Review faculty feedback before requesting again.'
                            : approvalRequested
                              ? 'Final approval request sent. Waiting for faculty to review and approve the project.'
                              : isSubmitted
                                ? 'Project submitted. Request final approval from faculty when ready.'
                                : statusInfo.description}
                  </p>
                )}

            {!isExpired &&
              isSubmitted &&
              !isAccepted &&
              !isRejected &&
              !approvalRequested &&
              !isResubmissionPending &&
              !isResubmissionApproved && (
                <button
                  type="button"
                  onClick={requestApproval}
                  disabled={!APPROVAL_ENABLED || requestingApproval}
                  title={APPROVAL_ENABLED ? undefined : 'Coming soon'}
                  className={cn(
                    APPROVAL_ENABLED
                      ? primaryButton
                      : cn(buttonBase, 'border-2 border-dotted border-zinc-400 bg-zinc-100 text-zinc-500 disabled:opacity-100 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'),
                    'w-full sm:w-fit sm:self-end',
                  )}
                >
                  {requestingApproval ? <ActionRabbit size={28} /> : <SendHorizonal size={16} />}
                  <span>{requestingApproval ? 'Requesting...' : 'Request for Approval'}</span>
                </button>
              )}
          </div>

          {(facultyFeedback || reviewedAt) && (
            <div className="submission-panel mt-3 border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/70 sm:p-5">
              {facultyFeedback && (
                <>
                  <p
                    className={cn(
                      'flex items-center gap-2 text-sm font-bold',
                      isRejected
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'text-zinc-900 dark:text-zinc-100',
                    )}
                  >
                    <MessageSquare size={16} />
                    <span>{isRejected ? 'Rejection Reason & Faculty Feedback' : 'Faculty Feedback'}</span>
                  </p>
                  <p
                    className={cn(
                      'mt-2 break-words whitespace-pre-wrap text-sm leading-6',
                      isRejected
                        ? 'text-rose-800 dark:text-rose-200'
                        : 'text-zinc-700 dark:text-zinc-200',
                    )}
                  >
                    {facultyFeedback}
                  </p>
                </>
              )}
              {reviewedAt && (
                <p className={cn('text-xs', facultyFeedback && 'mt-2.5', muted)}>
                  Reviewed on {formatDate(reviewedAt)}
                </p>
              )}
            </div>
          )}

          {isResubmissionPending &&
            !isAccepted &&
            !canReviseRejectedSubmission &&
            submission?.resubmission_reason && (
              <p
                className={cn(
                  'submission-panel mt-3.5 border border-zinc-200 bg-zinc-50 p-4 text-sm whitespace-pre-wrap dark:border-zinc-700/60 dark:bg-zinc-800/70',
                  muted,
                )}
              >
                <span className="font-semibold text-zinc-950 dark:text-white">Your reason</span>
                {' · '}
                {submission.resubmission_reason}
              </p>
            )}

          {canRequestResubmission && (
            <div className="submission-panel mt-4 border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/50 sm:mt-5 sm:p-5">
              <SectionHeading
                icon={UnlockKeyhole}
                title="Request resubmission"
                description="Explain the changes you need to make and ask faculty for permission to submit again."
                tone="violet"
              />

              <Field label="Reason for resubmission" icon={MessageSquare} required value={resubmissionReason} tone="amber">
                <textarea
                  className={textArea}
                  value={resubmissionReason}
                  onChange={(event) => setResubmissionReason(event.target.value)}
                  placeholder="Explain the changes you plan to make..."
                  maxLength={2000}
                  disabled={requestingResubmission}
                />
              </Field>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <p className={cn('hidden text-xs sm:block', muted)}>
                  {resubmissionReason.length}/2000 characters · Minimum 10
                </p>
                <button
                  type="button"
                  onClick={requestResubmission}
                  disabled={requestingResubmission}
                  className={cn(primaryButton, 'w-full sm:w-auto')}
                >
                  {requestingResubmission ? (
                    <>
                      <ActionRabbit size={28} />
                      <span>Requesting...</span>
                    </>
                  ) : (
                    <>
                      <SendHorizonal size={16} />
                      <span>Request permission to resubmit</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Group Summary Card */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5">
            <div className={cn(iconBox, 'h-11 w-11')}>
              <SubmissionGroup size={23} className={ICON_TONE.sky} />
            </div>

            <div className="min-w-0 flex-1">
              <p className={cn('text-[11px] font-semibold uppercase tracking-wider', muted)}>
                Current project group
              </p>
              <h2 className="mt-0.5 text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-xl">
                {groupName}
              </h2>
              {submission?.project_title && (
                <p className="mt-0.5 break-words text-xs font-semibold text-zinc-600 dark:text-zinc-400 sm:whitespace-normal sm:text-sm">
                  {submission.project_title}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 sm:flex-col sm:items-end sm:gap-2">
            {isAccepted && <StatusBadge status={{ key: 'accepted', label: 'Project Accepted' }} />}
            {isExpired ? (
              <StatusBadge status={{ key: 'expired', label: 'Expired' }} />
            ) : !isAccepted ? (
              <StatusBadge status={statusInfo} />
            ) : null}

            {!isExpired &&
            !isAccepted &&
            !isRejected &&
            !isResubmissionApproved &&
            (!isResubmissionPending && approvalRequested && !isResubmissionRejected) ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                <Hourglass size={13} className={cn('shrink-0', ICON_TONE.amber)} />
                Waiting for Approval
              </span>
            ) : !isExpired && isResubmissionApproved && !isAccepted && !isRejected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <BadgeCheck size={13} className={cn('shrink-0', ICON_TONE.emerald)} />
                Resubmit Approval Accepted
              </span>
            ) : isResubmissionRejected && !isRejected && !isAccepted ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                <AlertCircle size={13} className={cn('shrink-0', ICON_TONE.red)} />
                Resubmit Approval Rejected
              </span>
            ) : null}
          </div>
        </div>

        {group.description && (
          <p className={cn('mt-3 whitespace-pre-wrap text-xs leading-6 sm:text-sm', muted)}>
            {group.description}
          </p>
        )}

        <div className="mt-4 grid border-t border-zinc-100 pt-1 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InfoRow icon={SolidSupervisorIcon} label="Supervisor" filled={isFilled(supervisor) && supervisor !== 'Not assigned'} tone="emerald">
              {supervisor}
            </InfoRow>
            <InfoRow icon={GraduationCap} label="Branch" filled={isFilled(getBranch(group))} tone="emerald">
              {getBranch(group) || 'Not specified'}
            </InfoRow>
            <InfoRow icon={BookOpen} label="Semester" filled={isFilled(semester)} tone="orange">
              {semester ? `Semester ${semester}` : 'Not specified'}
            </InfoRow>
            <InfoRow icon={SessionCalendar} label="Session" filled={isFilled(session)} tone="sky">
              {session || 'Not specified'}
            </InfoRow>
          </div>
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60 lg:border-t-0">
            <InfoRow icon={AcademicYearLayers} label="Academic Year" filled={isFilled(academicYear)} tone="violet">
              {academicYear || 'Not specified'}
            </InfoRow>
            <InfoRow
              icon={CalendarDays}
              label="Deadline"
              filled={Boolean(deadline)}
              tone={deadline?.expired || deadline?.tone === 'today' ? 'red' : 'amber'}
            >
              {deadline ? (
                <span className="flex flex-col items-end gap-0.5">
                  <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', deadlineToneText[deadline.tone])}>
                    <Clock3 size={13} className="shrink-0" />
                    <span>{deadline.label}</span>
                  </span>
                  {deadline.dateLabel && (
                    <span className={cn('text-xs font-normal', muted)}>{deadline.dateLabel}</span>
                  )}
                </span>
              ) : (
                <span className={cn('font-medium', muted)}>No deadline set</span>
              )}
            </InfoRow>
            <InfoRow icon={SendHorizonal} label="Submitted on" filled={Boolean(submission?.submitted_at)} tone="sky">
              {submission?.submitted_at ? formatDate(submission.submitted_at) : 'Not submitted'}
            </InfoRow>
            <InfoRow icon={Clock3} label="Last updated" filled={isFilled(updatedAt)} tone="sky">
              {updatedAt ? formatDate(updatedAt) : 'Not available'}
            </InfoRow>
          </div>
        </div>
      </section>

      {joined&&<div className="sm:hidden">
        <div className={cn(card,'p-4')}>
          <div className="flex items-center gap-3">
            <span className={cn(iconBox,'h-10 w-10')}><TrendingUp size={18} className={ICON_TONE.violet}/></span>
            <div className="min-w-0 flex-1"><div className="text-sm font-semibold">Submission progress</div><p className={cn('mt-0.5 text-xs',muted)}>{progress.done} of {progress.total} requirements ready</p></div>
            <span className="text-xl font-bold tabular-nums">{progress.percent}%</span>
          </div>
          <div className="rf-progress-track mt-3" role="progressbar" aria-label="Submission progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}><span style={{width:Math.max(0,Math.min(100,progress.percent))+'%'}}/></div>
        </div>
      </div>}
      {/* Responsive Stats Grid — Neutral Matte-Gray Cards */}
      {joined && (
        <section className="submission-stats" aria-label="Submission statistics">
          <StatCard
            label="Completion"
            value={`${progress.percent}%`}
            description={
              isSubmitted || isAccepted
                ? 'Project submitted'
                : `${progress.done}/${progress.total} ready`
            }
            icon={TrendingUp}
            tone="violet"
            filled={progress.percent > 0}
          />
          <StatCard
            label="Team members"
            value={isLocked?String(displayedMemberCount):`${filledMembers}/${displayedMemberCount}`}
            description="Filled in"
            icon={Users}
            tone="sky"
            filled={filledMembers > 0}
          />
          <StatCard
            label="Deadline"
            value={isExpired ? 'Expired' : deadline ? deadline.label : 'Active'}
            description={
              isExpired
                ? deadline?.dateLabel
                  ? `Passed ${deadline.dateLabel}`
                  : 'Deadline passed'
                : deadline?.dateLabel || 'Open'
            }
            icon={isExpired ? AlertTriangle : CalendarDays}
            tone={isExpired ? 'red' : 'amber'}
            filled={Boolean(deadline || isExpired)}
            valueClassName={isExpired ? 'text-rose-600 dark:text-rose-400' : undefined}
          />
          <StatCard
            label="Status"
            value={statusCardValue}
            valueClassName={statusCardValue === 'Submitted' ? '!text-sky-600 dark:!text-sky-400' : undefined}
            description={isSubmitted || isAccepted ? 'Sent to faculty' : statusInfo.description}
            icon={ShieldCheck}
            tone={isAccepted ? 'emerald' : isRejected ? 'red' : isSubmitted ? 'sky' : 'slate'}
            filled={isAccepted || isSubmitted || isRejected}
          />
        </section>
      )}

      {joined&&<div className="rf-mobile-fold-tools px-1">
        <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Submission sections</span>
        <div className="flex gap-2">
          <button type="button" className={cn(secondaryButton,'min-h-10 px-3 text-xs')} onClick={()=>setAllSections(false)}><ChevronDown size={14}/>Expand all</button>
          <button type="button" className={cn(secondaryButton,'min-h-10 px-3 text-xs')} onClick={()=>setAllSections(true)}><ChevronDown size={14} className="rotate-180"/>Collapse all</button>
        </div>
      </div>}
      {/* Sticky Section Navigator */}
      {joined && (
        <nav
          aria-label="Submission sections"
          className="sticky top-2 z-20 rounded-full border border-zinc-200 bg-white/95 p-1 shadow-sm backdrop-blur-md dark:border-zinc-700/60 dark:bg-zinc-900/95 sm:p-1.5"
        >
          <div className="no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto">
            {sectionNavItems.map((nav) => {
              const NavIcon = nav.icon;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => scrollToSection(nav.id)}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 max-w-full whitespace-normal rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-600 transition-colors  dark:text-zinc-300  sm:flex-1"
                >
                  <NavIcon
                    aria-hidden="true"
                    size={14}
                    className={cn('shrink-0', adaptiveIconClass(nav.filled ?? nav.done, ({'section-team':'sky','section-overview':'violet','section-faculty':'emerald','section-links':'orange','section-ppt':'sky','section-files':'violet','section-review':'emerald'})[nav.id]))}
                  />
                  <span className="hidden tabular-nums opacity-60 sm:inline">{nav.number}</span>
                  <span>{nav.label}</span>
                  {nav.done && (
                    <CheckCircle2
                      aria-hidden="true"
                      size={13}
                      className="hidden shrink-0 text-emerald-600 dark:text-emerald-400 sm:block"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Join Group Gate */}
      {!joined ? (
        <section className={cn(card, 'p-6 text-center sm:p-10')}>
          <div className={cn(iconBox, 'mx-auto h-14 w-14')}>
            <Users size={24} className="text-zinc-600 dark:text-zinc-400" />
          </div>
          <h2 className="mt-4 text-base font-bold text-zinc-950 dark:text-white sm:text-lg">
            {isExpired ? 'Group Deadline Expired' : 'Join this project group'}
          </h2>
          <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
            {isExpired
              ? 'The deadline for this project group has passed. New members can no longer join.'
              : 'You need to join this group before you can manage team details, upload the presentation or submit your project.'}
          </p>
          {!isExpired && (
            <button
              type="button"
              onClick={join}
              disabled={joining}
              className={cn(primaryButton, 'mt-5 w-full sm:w-auto')}
            >
              {joining ? <ActionRabbit size={28} /> : <Users size={16} />}
              {joining ? 'Joining group...' : 'Join group'}
            </button>
          )}
        </section>
      ) : (
        <>
          {isAccepted ? <>
            <AcceptedSection fold={foldFor("section-team","Accepted details")} id="section-team" title="Team information" icon={Users} tone="sky">
              <div className="grid gap-x-8 sm:grid-cols-2">
                <AcceptedValue label="Team name" value={form.team_name} icon={Users} tone="sky" />
                <AcceptedValue label="Team leader" value={resolvedLeaderName || form.team_leader} icon={Crown} tone="amber" />
                <AcceptedValue label="Primary contact" value={form.phone} icon={Phone} tone="emerald" />
              </div>
              <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Team members</h3>
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{namedMembers.length} {namedMembers.length === 1 ? 'member' : 'members'}</span>
              </div>
              <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {namedMembers.map((member,index)=>{
                  const ids=identifiers(member);
                  const roster = uniqueRosterMatch(groupRoster, ids.registrationNumber, ids.rollNumber);
                  const profile = roster?.profile || roster?.student || roster || {};
                  const displayMember = {...member, avatar_url: extractAvatarUrl(roster) || extractAvatarUrl(member)};
                  const leader = resolvedLeader?.id === member.id || (!resolvedLeader?.id && resolvedLeaderName && resolvedLeaderName.toLowerCase() === member.name?.trim().toLowerCase());
                  const semesterRaw = member.semester || profile.semester;
                  const semester = isFilled(semesterRaw) ? (/^semester\b/i.test(String(semesterRaw).trim()) ? String(semesterRaw) : `Semester ${semesterRaw}`) : '';
                  const academicRows = [['Registration no.',ids.registrationNumber,Hash,'violet'],['Roll no.',ids.rollNumber,BadgeCheck,'emerald'],['Branch',member.branch || profile.branch,GraduationCap,'emerald'],['Semester',semester,BookOpen,'orange'],['Session',member.session || profile.session_year || profile.session || getSession(group),SessionCalendar,'sky'],['Academic year',member.academic_year || profile.academic_year || getAcademicYear(group),AcademicYearLayers,'violet']];
                  const contactRows = [['Email',member.email || profile.email,Mail,'orange'],['Phone',member.phone || profile.phone,Phone,'emerald'],['Project role',member.role,Briefcase,'violet']];
                  const joinedAt = roster?.joined_at || roster?.accepted_at;
                  const renderRows = rows => <dl className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-700/50">{rows.map(([label,value,Icon,tone])=>{const filled=isFilled(value) && !/^(not provided|not set|not available|—|-)$/i.test(String(value).trim());return <div key={label} className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-center gap-3 py-3"><dt className="flex min-w-0 items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400"><Icon size={16} className={adaptiveIconClass(filled,tone)}/><span>{label}</span></dt><dd className={cn('min-w-0 text-right text-sm leading-5 [overflow-wrap:anywhere]',filled?'font-semibold text-zinc-900 dark:text-zinc-100':'italic text-zinc-400 dark:text-zinc-500')}>{filled?String(value):'Not provided'}</dd></div>;})}</dl>;
                  return <article key={member.id || index} className="min-w-0 self-start rounded-[30px] border border-zinc-200/90 bg-white p-4 dark:border-zinc-700/60 dark:bg-zinc-900 sm:p-6">
                    <div className="flex min-w-0 items-center gap-4 border-b border-zinc-100 pb-5 dark:border-zinc-700/60">
                      <div className="shrink-0 [&>div]:!h-16 [&>div]:!w-16"><MemberAvatar member={displayMember} index={index}/></div>
                      <div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Team member</p><h3 className="mt-1 text-lg font-bold text-zinc-950 [overflow-wrap:anywhere] dark:text-white">{member.name}</h3><div className="mt-2 flex flex-wrap items-center gap-2"><span className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold',leader?'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300':'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200')}>{leader?<Crown size={14}/>:<UserRound size={14}/>} {leader?'Leader':member.role || 'Member'}</span>{roster && <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300">Profile matched</span>}</div></div>
                    </div>
                    {[["Academic details",GraduationCap,academicRows,true],["Contact & role",Mail,contactRows,false]].map(([title,Icon,rows,initialOpen])=><div key={title} data-collapsed={!(memberExpanded[(member.id || String(index))+title] ?? (initialOpen && typeof window !== "undefined" && window.innerWidth >= 768))} className="group mt-4"><button type="button" aria-expanded={memberExpanded[(member.id || String(index))+title] ?? (initialOpen && typeof window !== "undefined" && window.innerWidth >= 768)} onClick={()=>{const key=(member.id || String(index))+title;setMemberExpanded(prev=>({...prev,[key]:!(prev[key]??(initialOpen && typeof window !== "undefined" && window.innerWidth >= 768))}));}} className="flex w-full min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 [&::-webkit-details-marker]:hidden"><Icon size={17} className={adaptiveIconClass(rows.some(row=>isFilled(row[1])),'sky')}/><span className="flex-1">{title}</span><ChevronDown size={16} className="rf-detail-chevron transition-transform motion-reduce:transition-none"/></button><div className="rf-smooth-body"><div className="rf-fold-inner">{renderRows(rows)}</div></div></div>)}
                    {joinedAt && Number.isFinite(new Date(joinedAt).getTime()) && <div className="mt-5 flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm dark:border-zinc-700 dark:bg-zinc-800"><SessionCalendar size={16} className={adaptiveIconClass(true,'sky')}/><span>{leader?'Leader':'Member'} since <strong>{new Date(joinedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</strong></span></div>}
                  </article>;
                })}
                {!namedMembers.length && <p className={muted}>No member details recorded.</p>}
              </div>
            </AcceptedSection>
            <AcceptedSection fold={foldFor("section-overview","Accepted details")} id="section-overview" title="Project overview" icon={FolderKanban} tone="violet">
              <h3 className="mb-4 text-xl font-bold tracking-tight">{form.project_title || groupName}</h3>
              <div className="grid gap-x-8 sm:grid-cols-2">
                <AcceptedValue label="Domain" value={form.project_domain} icon={Compass} tone="sky"/>
                <AcceptedValue label="Project type" value={form.project_type} icon={Tag} tone="violet"/>
                <AcceptedValue label="Start date" value={form.start_date ? submissionDateLabel(form.start_date) : ''} icon={CalendarDays} tone="orange"/>
              </div>
              <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-700"><AcceptedValue label="Technology stack" value={form.technologies} icon={Code2} tone="emerald"/>{techTags.length>0 && <div className="mt-2 flex flex-wrap gap-2">{techTags.map(tag=><span key={tag} className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium dark:border-zinc-700">{tag}</span>)}</div>}</div>
              <div className="mt-5 grid gap-3">
                {[["Project summary",form.project_summary,FileText,"sky"],["Problem statement",form.problem_statement,Target,"orange"],["Objectives",form.objectives,CheckSquare,"emerald"],["Methodology",form.methodology,Workflow,"violet"],["Expected outcome",form.expected_outcome,Award,"amber"]].map(([label,value,icon,tone],i)=><AcceptedValue key={label} long {...{label,value,icon,tone}}/>)}
              </div>
            </AcceptedSection>
            <AcceptedSection fold={foldFor("section-faculty","Accepted details")} id="section-faculty" title="Faculty and department" icon={SolidSupervisorIcon} tone="emerald">
              <div className="grid gap-4 sm:grid-cols-2"><AcceptedValue label="Faculty supervisor" value={supervisor === 'Not assigned' ? '' : supervisor} icon={SolidSupervisorIcon} tone="emerald"/><AcceptedValue label="Department" value={form.department} icon={Building2} tone="violet"/></div>
            </AcceptedSection>
            <AcceptedSection fold={foldFor("section-links","Accepted details")} id="section-links" title="Project links" icon={Globe} tone="orange">
              <div className="grid gap-4">{[["GitHub repository",form.github_url,CodeRepoIcon],["Live demo",form.demo_url,Globe],["LinkedIn profile",form.linkedin_url,ProfileIcon]].map(([label,value,Icon])=><div key={label}><AcceptedValue label={label} value={value} icon={Icon} tone="sky"/>{safeExternalUrl(value) && <a href={safeExternalUrl(value)} target="_blank" rel="noopener noreferrer" className={cn(secondaryButton,'mt-2')}><ExternalLink size={14}/>Open link</a>}</div>)}</div>
            </AcceptedSection>
          </> : <>
          {/* 01: Team Information — With Big Team Leader Input on the Right */}
          <section id="section-team" data-mobile-collapsed={!!mobileCollapsed['section-team']} className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              fold={foldFor('section-team',[(form.team_name||'Team name not set'),filledMembers+' member'+(filledMembers===1?'':'s'),resolvedLeaderName?'Leader: '+resolvedLeaderName:''].filter(Boolean).join(' · '))} 
              icon={Users}
              title="Team information"
              filled={sectionNavItems.some(nav => nav.id === 'section-team' && (nav.filled ?? nav.done))}
              description="Enter your team name and add your team member details below."
              number="01"
              tone="sky"
              action={
                !isLocked ? (
                  <button type="button" onClick={addMember} className={cn(secondaryButton, 'shrink-0')}>
                    <Plus size={16} />
                    <span>
                      Add member
                    </span>
                  </button>
                ) : null
              }
            />
            <div id="section-team-body" className="rf-mobile-section-body"><div className="rf-fold-inner">

            <div className="grid gap-4 md:grid-cols-2 md:gap-5">
              <Field label="Team name" required>
                <IconInput
                  icon={Users}
                  value={form.team_name}
                  onChange={(event) => updateField('team_name', event.target.value)}
                  placeholder="e.g. Team Innovators"
                  maxLength={120}
                  disabled={saving || isLocked}
                />
              </Field>

              <TeamLeaderSelect
                members={namedMembers}
                selectedLeader={resolvedLeader}
                onSelect={handleSelectTeamLeader}
                disabled={saving || isLocked}
              />
            </div>

            <div className="mt-4">
              <Field label="Primary contact phone">
                <IconInput
                  icon={Phone}
                  type="tel"
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  placeholder="Contact number"
                  maxLength={20}
                  disabled={saving || isLocked}
                />
              </Field>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-b border-zinc-100 pb-2.5 dark:border-zinc-700/60 sm:mt-6 sm:pb-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-950 dark:text-white">
                <UserCheck
                  size={16}
                  className={adaptiveIconClass(filledMembers > 0, 'emerald')}
                />
                Team members
              </h3>
              <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {isLocked?displayedMemberCount:`${filledMembers}/${displayedMemberCount}`}
              </span>
            </div>

            <div className="mt-3.5 space-y-3.5 sm:mt-4 sm:space-y-4">
              {form.members.map((member, index) => {
                if(isLocked&&!member.name?.trim()&&!member.registration_no?.trim()&&!member.roll_no?.trim())return null;
                const memberKey = member.id || String(index);
                const memberReady = Boolean(
                  member.name.trim() && member.registration_no.trim() && member.roll_no.trim(),
                );
                const isLeader = resolvedLeader?.id === member.id;
                const expanded=memberExpanded[memberKey]??(typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches ? true : index===0&&!isLocked);
                const memberBodyId='rf-member-body-'+index;

                return (
                  <div
                    key={memberKey}
                    data-member-collapsed={!expanded}
                    className="submission-panel border border-zinc-200/90 bg-zinc-50/70 p-4 transition-colors dark:border-zinc-700/60 dark:bg-zinc-800/40 sm:p-5"
                  >
                    <div className="rf-member-header mb-3.5 flex items-center gap-2 sm:mb-4 sm:gap-3">
                      <MemberAvatar
                        member={member}
                        index={index}
                        loading={Boolean(memberLookupLoading[memberKey])}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h3 className="text-sm font-bold text-zinc-950 dark:text-white">
                            {member.name.trim() ? member.name.trim() : `Member ${index + 1}`}
                          </h3>
                          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-700/80 dark:text-zinc-200">
                            {isLeader && <Crown size={11} className={ICON_TONE.amber} />}
                            {isLeader && member.role !== 'Team Leader'
                              ? `Team Leader · ${member.role || 'Member'}`
                              : member.role || 'Member'}
                          </span>
                          {member.name.trim() && (
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                                memberReady
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
                              )}
                            >
                              {memberReady ? (
                                <>
                                  <CheckCircle2 size={12} />
                                  Ready
                                </>
                              ) : (
                                <>
                                  <AlertCircle size={12} />
                                  Reg &amp; Roll needed
                                </>
                              )}
                            </span>
                          )}
                        </div>
                        {!expanded&&<p className={cn('rf-member-fold-summary mt-1 text-xs leading-5',muted)}>{[member.registration_no,member.roll_no,member.branch,member.semester?'Sem '+member.semester:''].filter(Boolean).join(' · ')||'Details not entered'}</p>}
                      </div>
                      <button type="button" className="rf-mobile-fold-toggle" aria-expanded={expanded} aria-controls={memberBodyId} aria-label={(expanded?'Collapse':'Expand')+' member '+(index+1)} onClick={()=>setMemberExpanded(previous=>({...previous,[memberKey]:!expanded}))}>
                        <ChevronDown size={16} className="rf-fold-chevron"/>
                      </button>
                      {!isLocked && form.members.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMember(index)}
                          className="rf-member-remove inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-0 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                          title="Remove member"
                          aria-label={`Remove member ${index + 1}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    <div id={memberBodyId} className="rf-member-body"><div className="rf-fold-inner">
                    {!isLocked && lookupUnavailable&&<p role="status" className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">Profile lookup is temporarily unavailable. You can enter details manually.</p>}
                    {!isLocked && memberNotFound[memberKey] && (
                      <p role="status" className="mb-3 text-xs font-medium text-amber-700 dark:text-amber-300">
                        No student profile found for this registration / roll number. You can fill the details manually.
                      </p>
                    )}

                    <div className="submission-member-grid">
                      <Field label="Full name" required={index === 0}>
                        <IconInput
                          icon={UserRound}
                          inputRef={(el) => {
                            memberNameRefs.current[index] = el;
                          }}
                          value={member.name}
                          onChange={(event) => updateMember(index, 'name', event.target.value)}
                          placeholder="Full name"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Registration number">
                        <IconInput
                          icon={Hash}
                          value={member.registration_no}
                          onChange={(event) => updateMember(index, 'registration_no', event.target.value)}
                          placeholder="Registration no."
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Roll number">
                        <IconInput
                          icon={BadgeCheck}
                          value={member.roll_no}
                          onChange={(event) => updateMember(index, 'roll_no', event.target.value)}
                          placeholder="Roll no."
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Email address">
                        <IconInput
                          icon={Mail}
                          type="email"
                          value={member.email}
                          onChange={(event) => updateMember(index, 'email', event.target.value)}
                          placeholder="Student email"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Phone number">
                        <IconInput
                          icon={Phone}
                          type="tel"
                          value={member.phone}
                          onChange={(event) => updateMember(index, 'phone', event.target.value)}
                          placeholder="Phone number"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Branch">
                        <IconInput
                          icon={BookOpen}
                          value={member.branch}
                          onChange={(event) => updateMember(index, 'branch', event.target.value)}
                          placeholder="e.g. CSE"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Semester">
                        <IconSelect
                          icon={GraduationCap}
                          value={member.semester}
                          onChange={(event) => updateMember(index, 'semester', event.target.value)}
                          disabled={saving || isLocked}
                        >
                          <option value="">Select semester</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                            <option key={sem} value={String(sem)}>
                              Semester {sem}
                            </option>
                          ))}
                        </IconSelect>
                      </Field>

                      <MemberRoleSelect
                        value={member.role}
                        onChange={(role) => updateMember(index, 'role', role)}
                        disabled={saving || isLocked}
                        memberNumber={index + 1}
                      />
                    </div>
                    </div></div>
                  </div>
                );
              })}
            </div>
          
            </div></div>
          </section>

          {/* 02: Project Overview */}
          <section id="section-overview" data-mobile-collapsed={!!mobileCollapsed['section-overview']} className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              fold={foldFor('section-overview',[form.project_title||'No project title',form.project_type||''].filter(Boolean).join(' · '))} 
              icon={FolderKanban}
              title="Project overview"
              filled={sectionNavItems.some(nav => nav.id === 'section-overview' && (nav.filled ?? nav.done))}
              description="Describe the problem, objectives and technical approach."
              number="02"
              tone="violet"
            />
            <div id="section-overview-body" className="rf-mobile-section-body"><div className="rf-fold-inner">

            <div className="space-y-4 sm:space-y-5">
              <Field label="Project title" required meta={`${form.project_title.length}/200`}>
                <IconInput
                  icon={Sparkles}
                  value={form.project_title}
                  onChange={(event) => updateField('project_title', event.target.value)}
                  placeholder="Enter your project title"
                  maxLength={200}
                  disabled={saving || isLocked}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                <Field label="Project domain">
                  <IconInput
                    icon={Compass}
                    value={form.project_domain}
                    onChange={(event) => updateField('project_domain', event.target.value)}
                    placeholder="Web development, AI/ML, IoT"
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field label="Project type">
                  <IconSelect
                    icon={Tag}
                    value={form.project_type}
                    onChange={(event) => updateField('project_type', event.target.value)}
                    disabled={saving || isLocked}
                  >
                    <option>Major Project</option>
                    <option>Minor Project</option>
                    <option>Research Project</option>
                    <option>Prototype</option>
                    <option>Course Project</option>
                  </IconSelect>
                </Field>

                <Field label="Project start date">
                  <IconInput
                    icon={CalendarDays}
                    type="date"
                    value={form.start_date}
                    onChange={(event) => updateField('start_date', event.target.value)}
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field label="Technology stack">
                  <IconInput
                    icon={Code2}
                    value={form.technologies}
                    onChange={(event) => updateField('technologies', event.target.value)}
                    placeholder="React, Node.js, PostgreSQL"
                    disabled={saving || isLocked}
                  />
                </Field>
              </div>

              {techTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 dark:border-zinc-700 dark:bg-zinc-900">
                  <span className={cn('mr-1 hidden text-xs font-medium sm:inline', muted)}>
                    Stack tags:
                  </span>
                  {techTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      {tag}
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => removeTechTag(tag)}
                          className="ml-0.5 rounded-full p-0.5 text-zinc-400 transition-colors "
                          aria-label={`Remove ${tag}`}
                        >
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}

              <Field
                label="Project summary"
                icon={FileText}
                value={form.project_summary}
                tone="sky"
                meta={`${form.project_summary.trim() ? form.project_summary.trim().split(/\s+/).length : 0} words`}
              >
                <textarea
                  className={textArea}
                  value={form.project_summary}
                  onChange={(event) => updateField('project_summary', event.target.value)}
                  placeholder="Summarize your project and what it aims to achieve..."
                  disabled={saving || isLocked}
                />
              </Field>

              <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
                <Field
                  label="Problem statement"
                  icon={Target}
                  value={form.problem_statement}
                  tone="orange"
                  meta={`${form.problem_statement.length} chars`}
                >
                  <textarea
                    className={textArea}
                    value={form.problem_statement}
                    onChange={(event) => updateField('problem_statement', event.target.value)}
                    placeholder="What problem are you solving, and why does it matter?"
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field
                  label="Objectives"
                  icon={CheckSquare}
                  value={form.objectives}
                  tone="emerald"
                  meta={`${form.objectives.length} chars`}
                >
                  <textarea
                    className={textArea}
                    value={form.objectives}
                    onChange={(event) => updateField('objectives', event.target.value)}
                    placeholder="List the main goals of your project..."
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field
                  label="Methodology"
                  icon={Workflow}
                  value={form.methodology}
                  tone="violet"
                  meta={`${form.methodology.length} chars`}
                >
                  <textarea
                    className={textArea}
                    value={form.methodology}
                    onChange={(event) => updateField('methodology', event.target.value)}
                    placeholder="Explain your approach, tools and implementation plan..."
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field
                  label="Expected outcome"
                  icon={Award}
                  value={form.expected_outcome}
                  tone="amber"
                  meta={`${form.expected_outcome.length} chars`}
                >
                  <textarea
                    className={textArea}
                    value={form.expected_outcome}
                    onChange={(event) => updateField('expected_outcome', event.target.value)}
                    placeholder="Describe the expected results or deliverables..."
                    disabled={saving || isLocked}
                  />
                </Field>
              </div>
            </div>
          
            </div></div>
          </section>

          {/* 03: Faculty and Department */}
          <section id="section-faculty" data-mobile-collapsed={!!mobileCollapsed['section-faculty']} className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              fold={foldFor('section-faculty',[form.faculty_name,form.department].filter(Boolean).join(' · ')||'Supervisor not added')} 
              icon={SolidSupervisorIcon}
              title="Faculty and department"
              filled={sectionNavItems.some(nav => nav.id === 'section-faculty' && (nav.filled ?? nav.done))}
              description="Add your academic department and project supervisor."
              number="03"
              tone="emerald"
            />
            <div id="section-faculty-body" className="rf-mobile-section-body"><div className="rf-fold-inner">

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field label="Faculty supervisor">
                <IconInput
                  icon={UserCheck}
                  value={form.faculty_name}
                  onChange={(event) => updateField('faculty_name', event.target.value)}
                  placeholder="Supervisor name"
                  disabled={saving || isLocked}
                />
              </Field>

              <Field label="Department">
                <IconInput
                  icon={Building2}
                  value={form.department}
                  onChange={(event) => updateField('department', event.target.value)}
                  placeholder="e.g. Computer Science and Engineering"
                  disabled={saving || isLocked}
                />
              </Field>
            </div>
          
            </div></div>
          </section>

          {/* 04: Project Links */}
          <section id="section-links" data-mobile-collapsed={!!mobileCollapsed['section-links']} className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              fold={foldFor('section-links',[form.github_url,form.demo_url,form.linkedin_url].filter(v=>v?.trim()).length+' links added')} 
              icon={Globe}
              title="Project links"
              filled={sectionNavItems.some(nav => nav.id === 'section-links' && (nav.filled ?? nav.done))}
              description="Provide links to your source code, live demo and professional profile."
              number="04"
              tone="orange"
            />
            <div id="section-links-body" className="rf-mobile-section-body"><div className="rf-fold-inner">

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              <Field label="GitHub repository">
                <IconInput
                  icon={CodeRepoIcon}
                  type="url"
                  value={form.github_url}
                  onChange={(event) => updateField('github_url', event.target.value)}
                  placeholder="https://github.com/username/project"
                  disabled={saving || isLocked}
                  endAdornment={form.github_url.trim()?<LinkActions value={form.github_url.trim()} copied={copiedLinkKey === 'github'} copying={copyingLinkKey === 'github'} disabled={copyingLinkKey !== null} onCopy={()=>copyLinkToClipboard('github',form.github_url)}/>:null}
                />
              </Field>

              <Field label="Live demo">
                <IconInput
                  icon={Globe}
                  type="url"
                  value={form.demo_url}
                  onChange={(event) => updateField('demo_url', event.target.value)}
                  placeholder="https://your-project.com"
                  disabled={saving || isLocked}
                  endAdornment={form.demo_url.trim()?<LinkActions value={form.demo_url.trim()} copied={copiedLinkKey === 'demo'} copying={copyingLinkKey === 'demo'} disabled={copyingLinkKey !== null} onCopy={()=>copyLinkToClipboard('demo',form.demo_url)}/>:null}
                />
              </Field>

              <Field label="LinkedIn profile">
                <IconInput
                  icon={ProfileIcon}
                  type="url"
                  value={form.linkedin_url}
                  onChange={(event) => updateField('linkedin_url', event.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  disabled={saving || isLocked}
                  endAdornment={form.linkedin_url.trim()?<LinkActions value={form.linkedin_url.trim()} copied={copiedLinkKey === 'linkedin'} copying={copyingLinkKey === 'linkedin'} disabled={copyingLinkKey !== null} onCopy={()=>copyLinkToClipboard('linkedin',form.linkedin_url)}/>:null}
                />
              </Field>
            </div>
          
            </div></div>
          </section>

          </>}

          {/* 05: Project Presentation */}
          <section id="section-ppt" data-mobile-collapsed={!!mobileCollapsed['section-ppt']} className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              fold={foldFor('section-ppt',pptName||'No presentation uploaded')} 
              icon={Upload}
              title="Project presentation"
              filled={sectionNavItems.some(nav => nav.id === 'section-ppt' && (nav.filled ?? nav.done))}
              description="Upload or drag & drop the presentation faculty will use to review your project."
              number="05"
              tone="amber"
            />
            <div id="section-ppt-body" className="rf-mobile-section-body"><div className="rf-fold-inner">

            <div
              onDragOver={(e) => {
                if (isLocked || uploading || saving) return;
                e.preventDefault();
                setPptDragging(true);
              }}
              onDragLeave={() => setPptDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setPptDragging(false);
                if (isLocked || uploading || saving) return;
                const dropped = e.dataTransfer?.files?.[0];
                if (dropped) uploadPptFile(dropped);
              }}
              className={cn(
                'rounded-[28px] border border-dashed p-4 transition-colors sm:rounded-[32px] sm:p-5',
                pptDragging
                  ? 'border-zinc-500 bg-zinc-100/90 dark:border-zinc-400 dark:bg-zinc-800'
                  : pptName
                    ? 'border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                    : 'border-zinc-300/90 bg-zinc-50/70 dark:border-zinc-700 dark:bg-zinc-800/45',
              )}
            >
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className={cn(iconBox, 'h-11 w-11')}>
                    {pptName ? (
                      <FileCheck2 size={20} className={ICON_TONE.emerald} />
                    ) : (
                      <FileText size={20} className={EMPTY_ICON} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold text-zinc-950 dark:text-white">
                      {pptName || 'No presentation uploaded'}
                    </p>

                    {pptName && (
                      <p className={cn('mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5', muted)}>
                        {pptExt && (
                          <span className="rounded-full bg-zinc-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                            {pptExt}
                          </span>
                        )}
                        {pptSize !== null && <span>{formatFileSize(pptSize)}</span>}
                        {pptUploadedAt && (
                          <span className="hidden sm:inline">Uploaded {formatDate(pptUploadedAt)}</span>
                        )}
                      </p>
                    )}

                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                      <span>PDF, PPT or PPTX</span>
                      <span className="hidden sm:inline"> · Drag &amp; drop here or choose your final presentation</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  {!isLocked && (
                    <label
                      className={cn(
                        secondaryButton,
                        'flex-1 sm:flex-initial',
                        uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                      )}
                    >
                      {uploadKind === 'ppt' ? (
                        <ActionRabbit size={28} />
                      ) : pptName ? (
                        <RefreshCw size={16} />
                      ) : (
                        <Upload size={16} />
                      )}
                      {uploadKind === 'ppt' ? 'Uploading...' : pptName ? 'Replace' : 'Choose file'}
                      <input
                        type="file"
                        className="hidden"
                        accept=".ppt,.pptx,.pdf"
                        onChange={onPpt}
                        disabled={isLocked || uploading || saving}
                      />
                    </label>
                  )}

                  {pptName && (
                    <button
                      type="button"
                      onClick={downloadPresentation}
                      disabled={downloadingPpt} aria-busy={downloadingPpt}
                      className={cn(secondaryButton, 'flex-1 sm:flex-initial')}
                      title="Download presentation"
                    >
                      {downloadingPpt ? <ActionRabbit/> : <Download size={16}/>} {downloadingPpt ? 'Downloading…' : 'Download'}
                    </button>
                  )}

                  {pptUrl && pptName && (
                    <a
                      href={pptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(secondaryButton, 'flex-1 sm:flex-initial')}
                      title="View presentation"
                    >
                      <Eye size={16} />
                      View
                    </a>
                  )}

                  {pptName && !isLocked && (
                    <button
                      type="button"
                      onClick={deletePpt}
                      disabled={deleting || uploading || !submissionId}
                      aria-busy={deleting}
                      className={cn(dangerButton, 'flex-1 sm:flex-initial')}
                      title={submissionId ? 'Delete presentation' : 'Submission ID missing — refresh the page'}
                    >
                      {deleting ? <ActionRabbit size={28} danger /> : <Trash2 size={16} />}
                      {deleting ? 'Deleting…' : 'Delete'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          
            </div></div>
          </section>

          {/* 06: Supporting Project Files */}
          <section id="section-files" data-mobile-collapsed={!!mobileCollapsed['section-files']} className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              fold={foldFor('section-files',filesStatus==='ready'?projectFiles.length+' supporting files':filesStatus==='loading'?'Loading files…':filesError?.title||(!submissionId?'Save draft to upload files':'Files not loaded'))} 
              icon={FileCode2}
              title="Project files & resources"
              filled={sectionNavItems.some(nav => nav.id === 'section-files' && (nav.filled ?? nav.done))}
              description="Upload supporting documents, source code, screenshots, videos, and other project files."
              number="06"
              tone="violet"
              action={
                filesStatus==='ready' && projectFiles.length > 0 ? (
                  <button
                    type="button"
                    onClick={downloadAllProjectFiles}
                    disabled={downloadingZip}
                    className={secondaryButton}
                  >
                    {downloadingZip ? (
                      <ActionRabbit size={28} />
                    ) : (
                      <Archive size={16} />
                    )}
                    <span>{downloadingZip ? 'ZIP...' : `Download ZIP (${projectFiles.length})`}</span>
                  </button>
                ) : null
              }
            />
            <div id="section-files-body" className="rf-mobile-section-body"><div className="rf-fold-inner">

            {filesStatus==='loading' && <div role="status" className="submission-panel flex min-h-[150px] flex-col items-center justify-center gap-3 border border-zinc-200 dark:border-zinc-700/60"><ActionRabbit size={58} className="text-zinc-600 dark:text-zinc-200"/><span className="text-sm font-medium">Loading project files…</span></div>}
            {filesStatus!=='ready'&&filesStatus!=='loading'&&<div className="submission-panel border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/50 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className={cn(iconBox,'h-11 w-11')}>
                    {filesStatus==='loading'?<RunningRabbit size={26} className="text-emerald-600 dark:text-emerald-400"/>:<FileText size={19} className={filesStatus==='unavailable'?ICON_TONE.amber:ICON_TONE.sky}/>}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-zinc-950 dark:text-white">{!submissionId?'Save your draft first':filesStatus==='loading'?'Loading project files':filesError?.title||'Project files & resources'}</p>
                    <p className={cn('mt-1 text-xs leading-5 sm:text-sm',muted)}>{!submissionId?'Save your project details to enable supporting file uploads.':filesStatus==='loading'?'Fetching your saved documents…':filesError?.detail||'Manage the supporting documents for this submission.'}</p>
                  </div>
                </div>
                {submissionId&&<button type="button" className={cn(secondaryButton,'w-full shrink-0 sm:w-auto')} disabled={filesStatus==='loading'} aria-busy={filesStatus==='loading'} onClick={()=>loadProjectFiles({force:true})}>
                  {filesStatus==='loading'?<RunningRabbit size={26} running/>:<ActionRabbit idle size={26} className={ICON_TONE.emerald}/>}
                  {filesStatus==='loading'?'Loading…':filesStatus==='idle'?'Load files':'Retry'}
                </button>}
              </div>
            </div>}
            {filesStatus==='ready'&&<div
              onDragOver={(e) => {
                if (isLocked || uploading || saving) return;
                e.preventDefault();
                setFilesDragging(true);
              }}
              onDragLeave={() => setFilesDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setFilesDragging(false);
                if (isLocked || uploading || saving) return;
                const dropped = Array.from(e.dataTransfer?.files || []);
                if (dropped.length) uploadProjectFilesList(dropped);
              }}
              className={cn(
                'rounded-[28px] border border-dashed p-4 transition-colors sm:rounded-[32px] sm:p-5',
                filesDragging
                  ? 'border-zinc-500 bg-zinc-100/90 dark:border-zinc-400 dark:bg-zinc-800'
                  : 'border-zinc-300/90 bg-zinc-50/70 dark:border-zinc-700 dark:bg-zinc-800/45',
              )}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div className={cn(iconBox, 'h-11 w-11')}>
                    <UploadCloud
                      size={20}
                      className={adaptiveIconClass(projectFiles.length > 0, 'violet')}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-950 dark:text-white">
                      Supporting project files
                    </p>
                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                      <span>Up to 50 MB per file</span>
                      <span className="hidden sm:inline"> · Drag &amp; drop files here or select multiple files</span>
                    </p>
                  </div>
                </div>
                {!isLocked && (
                  <label
                    className={cn(
                      secondaryButton,
                      'w-full sm:w-auto',
                      uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                    )}
                  >
                    {uploadKind === 'files' ? <ActionRabbit size={28} /> : <UploadCloud size={16} />}
                    {uploadKind === 'files' ? 'Uploading...' : 'Add files'}
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      accept=".ppt,.pptx,.pdf,.doc,.docx,.xls,.xlsx,.csv,.zip,.png,.jpg,.jpeg,.webp,.gif,.txt,.md,.cpp,.c,.h,.hpp,.js,.jsx,.ts,.tsx,.py,.java,.html,.css,.json,.xml,.sql,.mp4,.webm,.mp3,.wav"
                      onChange={onProjectFiles}
                      disabled={isLocked || uploading || saving}
                    />
                  </label>
                )}
              </div>
            </div>}

            {projectFiles.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                {projectFiles.map((file) => {
                  const fileId = getProjectFileId(file);
                  const fileName = getProjectFileName(file);
                  const fileExt = getFileExtension(fileName);
                  const fileSize = file?.size_bytes ?? file?.size ?? file?.file_size;
                  const { Icon: TypeIcon, tone: fileTone } = getFileVisualMeta(fileExt);
                  return (
                    <div
                      key={String(fileId)}
                      className="flex flex-col gap-3 rounded-[28px] border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/35 sm:flex-row sm:items-center sm:rounded-full sm:px-5 sm:py-3.5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className={cn(iconBox, 'h-10 w-10')}>
                          <TypeIcon size={18} className={ICON_TONE[fileTone]} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">
                            {fileName}
                          </p>
                          <p className={cn('mt-0.5 text-xs', muted)}>
                            {fileExt ? fileExt.toUpperCase() : 'FILE'}
                            {fileSize ? ` · ${formatFileSize(Number(fileSize))}` : ''}
                            {file?.created_at || file?.uploaded_at ? (
                              <span className="hidden sm:inline">
                                {' '}
                                · Uploaded {formatDate(file.created_at || file.uploaded_at)}
                              </span>
                            ) : (
                              ''
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isPreviewableFile(file) && (
                          <button
                            type="button"
                            onClick={() => previewProjectFile(file)}
                            disabled={previewLoadingId!==null}
                            className={cn(secondaryButton, 'min-h-9 flex-1 px-3.5 text-xs sm:flex-initial')}
                          >
                            {previewLoadingId===fileId?<ActionRabbit size={24} />:<Eye size={14}/>} {previewLoadingId===fileId?"Opening…":"Preview"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => downloadProjectFile(file)} disabled={downloadingFileId !== null} aria-busy={downloadingFileId === fileId}
                          className={cn(secondaryButton, 'min-h-9 flex-1 px-3.5 text-xs sm:flex-initial')}
                        >
                          {downloadingFileId === fileId ? <ActionRabbit size={24}/> : <Download size={14}/>} {downloadingFileId === fileId ? 'Downloading…' : 'Download'}
                        </button>
                        {!isLocked && filesStatus==='ready' && (
                          <button
                            type="button"
                            onClick={() => deleteProjectFile(file)}
                            disabled={deletingFileId !== null || uploading}
                            aria-busy={deletingFileId === fileId}
                            className={cn(dangerButton, 'min-h-9 flex-1 px-3.5 text-xs sm:flex-initial')}
                          >
                            {deletingFileId === fileId ? (
                              <ActionRabbit size={24} danger />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            {deletingFileId === fileId ? "Deleting..." : "Delete"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : filesStatus==='ready' ? (
              <div
                className={cn(
                  'mt-4 rounded-[30px] border border-dashed border-zinc-200 px-5 py-9 text-center text-sm dark:border-zinc-700/60',
                  muted,
                )}
              >
                <div className={cn(iconBox, 'mx-auto mb-2.5 h-11 w-11')}>
                  <FolderKanban size={20} className="text-zinc-400 dark:text-zinc-500" />
                </div>
                No additional project files uploaded yet.
              </div>
            ) : null}
          
            </div></div>
          </section>

          {/* Reset Form Section */}
          {!isLocked && (
            <section className={cn(card, 'p-4 sm:p-6')}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div className={cn(iconBox, 'h-11 w-11')}>
                    <RotateCcw size={18} className={ICON_TONE.red} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-zinc-950 dark:text-white">Reset form</h2>
                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                      Discard unsaved edits and restore your last saved draft.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  disabled={saving || uploading}
                  className={cn(dangerButton, 'w-full shrink-0 sm:w-auto')}
                >
                  <RotateCcw size={16} />
                  <span>Reset Form</span>
                </button>
              </div>
            </section>
          )}

          {/* 07: Review & Submit — Small Submitted badge above + Inline Confirmation Popover (NO full-screen blur) */}
          <section
            id="section-review"
            className={cn(card, 'scroll-mt-16 overflow-visible sm:scroll-mt-20')}
          >
            <div className="p-4 sm:p-6" data-mobile-collapsed={!!mobileCollapsed['section-review']}>
              <SectionHeading
                fold={foldFor('section-review',submitChecklist.filter(item=>item.done).length+'/'+submitChecklist.length+' checks complete',true)}
                icon={ShieldCheck}
                title={isAccepted ? "Faculty approval" : "Review and submit"}
              filled={sectionNavItems.some(nav => nav.id === 'section-review' && (nav.filled ?? nav.done))}
                description={isAccepted ? "Final approval record." : "Check your project information before sending it to faculty."}
                number="07"
                tone="emerald"
                action={
                  <StatusBadge status={headerStatusBadge} />
                }
              />
              <div id="section-review-body" className="rf-mobile-section-body"><div className="rf-fold-inner">

              {!isAccepted && !isLocked && (
                <div className="mb-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {submitChecklist.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => scrollToSection(item.sectionId)}
                      className="flex items-center gap-3 rounded-full border border-zinc-200/90 bg-zinc-50/80 px-4 py-2.5 text-left text-xs font-semibold text-zinc-800 transition-colors  dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 "
                    >
                      <span
                        className={cn(
                          'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white dark:bg-zinc-900',
                          item.done ? ICON_TONE.emerald : 'text-zinc-400 dark:text-zinc-500',
                        )}
                      >
                        {item.done ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                      </span>
                      <span className="min-w-0 flex-1 leading-4">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-3.5 rounded-[28px] border border-zinc-200/90 bg-zinc-50/80 px-4 py-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/60 sm:rounded-full sm:px-5">
                <span className={cn(iconBox, 'h-9 w-9')}>
                  {isAccepted ? (
                    <BadgeCheck size={16} className={ICON_TONE.emerald} />
                  ) : isExpired ? (
                    <LockClosed size={15} className={ICON_TONE.red} />
                  ) : (
                    <AlertCircle size={15} className={muted} />
                  )}
                </span>
                <p className={cn('text-xs leading-5 sm:text-sm', muted)}>
                  {isExpired
                    ? isAccepted
                      ? 'Due document accepted — this project is accepted.'
                      : !isSubmitted
                        ? "You didn't submit a project. The deadline has passed."
                        : 'Deadline has passed. This submission is closed and cannot be modified or resubmitted.'
                    : isAccepted
                      ? 'Final project approval is complete. This project has been accepted by faculty.'
                      : canReviseRejectedSubmission
                        ? 'Update the project using the faculty feedback, then resubmit it.'
                        : teamReadOnly
                          ? 'The teammate who submitted the project manages updates.'
                          : isLocked
                            ? 'Your submitted project is with faculty for review.'
                            : 'Save a draft anytime to keep your progress saved without submitting to faculty.'}
                </p>
              </div>
              </div></div>
            </div>

            <div
              aria-label="Submission actions"
              className="border-t border-zinc-200 px-4 py-4 dark:border-zinc-700/60 sm:p-6"
            >
              {isExpired ? (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
                  <div className="flex min-w-0 flex-col gap-2 text-xs font-semibold sm:flex-row sm:items-center sm:text-sm">
                    {isAccepted ? (
                      <span className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-center text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-300 sm:w-auto sm:justify-start">
                        <BadgeCheck size={16} className="shrink-0" />
                        <span>This project is accepted</span>
                      </span>
                    ) : !isSubmitted ? (
                      <span className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-center text-rose-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-300 sm:w-auto sm:justify-start">
                        <LockClosed size={15} className="shrink-0" />
                        <span>You didn&apos;t submit a project</span>
                      </span>
                    ) : (
                      <span className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-center text-rose-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-300 sm:w-auto sm:justify-start">
                        <LockClosed size={15} className="shrink-0" />
                        <span>Deadline Passed · Closed</span>
                      </span>
                    )}
                  </div>
                  <Link to="/app/groups" className={cn(secondaryButton, 'min-h-12 w-full sm:w-auto')}>
                    <ArrowLeft size={16} />
                    <span>Back to groups</span>
                  </Link>
                </div>
              ) : !isLocked ? (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                  <button
                    type="button"
                    onClick={() => save(false, { stayOnPage: true })}
                    disabled={saving || uploading}
                    className={cn(secondaryButton, 'min-h-12 w-full sm:w-auto')}
                  >
                    {saving && saveMode === 'draft' ? (
                      <ActionRabbit size={28} />
                    ) : (
                      <Save size={16} />
                    )}
                    <span>{saving && saveMode === 'draft' ? 'Saving draft...' : 'Save draft'}</span>
                  </button>

                  <div className="relative w-full sm:w-auto">
                    <Modal open={showSubmitConfirm} onClose={()=>setShowSubmitConfirm(false)} title={canResubmit?'Resubmit to faculty?':'Submit to faculty?'} description="Do you want to submit this project now?" icon={SendHorizonal} footer={<><button type="button" onClick={()=>setShowSubmitConfirm(false)} className={secondaryButton}>Cancel</button><button type="button" onClick={confirmSubmit} className={primaryButton}>Yes, submit</button></>}/>
                    <button
                      type="button"
                      onClick={openSubmitConfirm}
                      disabled={saving || uploading}
                      className={cn(
                        primaryButton,
                        'min-h-14 w-full px-7 text-sm font-bold shadow-md sm:min-w-[230px] sm:w-auto sm:text-base',
                      )}
                    >
                      {saving && (saveMode === 'submit' || saveMode === 'resubmit') ? (
                        <ActionRabbit size={28} />
                      ) : (
                        <SendHorizonal size={18} />
                      )}
                      <span>
                        {saving && saveMode === 'submit'
                          ? 'Submitting...'
                          : saving && saveMode === 'resubmit'
                            ? 'Resubmitting...'
                            : canResubmit
                              ? 'Resubmit to Faculty'
                              : 'Submit to Faculty'}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                  <div data-submitted-state role="status" className={cn(
                    'inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-7 py-3.5 text-base font-semibold sm:min-w-[230px] sm:w-auto sm:text-lg',
                    isAccepted ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : isRejected ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' : 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
                  )}>
                    {isAccepted ? <CheckCircle2 size={22} /> : isRejected ? <AlertCircle size={22} /> : <SendHorizonal size={22} />}
                    <span>{isAccepted ? 'Project Accepted' : isRejected ? 'Rejected' : 'Submitted'}</span>
                  </div>
                  <Link to="/app/groups" className={cn(secondaryButton, 'min-h-12 w-full sm:w-auto')}>
                    <ArrowLeft size={16} />
                    <span>Back to groups</span>
                  </Link>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Reset Form Confirmation Modal */}
      <Modal
        open={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        icon={AlertTriangle}
        tone="warning"
        title="Discard unsaved changes?"
        description="The form will revert to the last saved version from the server. Any edits you haven't saved will be lost."
        footer={
          <>
            <button type="button" onClick={() => setShowResetConfirm(false)} className={secondaryButton}>
              Keep editing
            </button>
            <button type="button" onClick={resetForm} className={confirmDangerButton}>
              <RotateCcw size={16} />
              Reset form
            </button>
          </>
        }
      />

      {/* Supporting File Preview Modal */}
      {previewFile && (
        <SubmissionDialog wide label="Supporting file preview" onClose={()=>setPreviewFile(null)}>
          <div
            className={cn(card, 'relative flex h-[min(86dvh,760px)] w-full flex-col overflow-hidden p-3 shadow-2xl sm:p-5')}
          >
            <div className="rf-preview-header flex items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-700/60">
              <div className="min-w-0">
                <h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white sm:text-base">
                  {getProjectFileName(previewFile)}
                </h3>
                <p className={cn('text-xs', muted)}>Supporting project file preview</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadProjectFile(previewFile)} disabled={downloadingFileId !== null} aria-busy={downloadingFileId === getProjectFileId(previewFile)}
                  className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}
                >
                  {downloadingFileId === getProjectFileId(previewFile) ? <ActionRabbit size={24}/> : <Download size={14}/>} {downloadingFileId === getProjectFileId(previewFile) ? 'Downloading…' : 'Download'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400"
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="mt-3 min-h-0 flex-1 overflow-auto rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700/60 dark:bg-zinc-950">
              {getProjectFileUrl(previewFile) ? (
                ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(
                  getFileExtension(getProjectFileName(previewFile)),
                ) ? (
                  <img
                    src={getProjectFileUrl(previewFile)}
                    alt={getProjectFileName(previewFile)}
                    className="mx-auto max-h-full w-auto object-contain p-3"
                  />
                ) : (
                  <iframe
                    src={getProjectFileUrl(previewFile)}
                    title={getProjectFileName(previewFile)}
                    className="h-full w-full border-0"
                  />
                )
              ) : (
                <div className={cn('flex h-full items-center justify-center p-6 text-center text-sm', muted)}>
                  Preview URL is not available for this file yet. Use Download to open it.
                </div>
              )}
            </div>
          </div>
        </SubmissionDialog>
      )}
    </div>
  );
}
