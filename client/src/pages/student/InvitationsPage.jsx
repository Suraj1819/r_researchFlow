import { useEffect, useLayoutEffect, useId, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link, useLocation } from 'react-router-dom';
import { useProjectJoinRequests } from '../../lib/projectJoinRequests';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../features/auth/AuthContext';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import RunningRabbit from '../../components/ui/RunningRabbit';

/* -------------------------------------------------------
   Styles (Matched to Minimal Matte-Gray Rounded System)
------------------------------------------------------- */

const layoutStyles = `
  .invitations-page .rf-invite-collection { display:grid; grid-template-columns:minmax(0,1fr); gap:.75rem; align-items:stretch; }
  @media(min-width:768px) { .invitations-page .rf-invite-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; } }
  .invitations-page .rf-invite-card { display:flex; flex-direction:column; height:100%; }
  .invitations-page .rf-invite-card .rf-invite-top { align-items:flex-start; }
  .invitations-page .rf-invite-card .rf-invite-main { flex-basis:100%; }
  .invitations-page .rf-invite-card .rf-invite-meta { flex:1 1 0; }
  .invitations-page .rf-invite-card .rf-invite-card-actions { margin-top:auto; padding-top:1rem; }
  .invitations-page .rf-invite-card .rf-invite-collapse[data-open="true"] { margin-bottom:.85rem; }
  .invitations-page .rf-invite-entry { box-shadow:none; transition:none; }
  .invitations-page .rf-invite-summary-toggle:hover { background:transparent; }
  .invitations-page .rf-invite-summary-toggle { -webkit-tap-highlight-color:transparent; }
  @media(max-width:767px) { .invitations-page .rf-invite-entry { padding:.85rem; } .invitations-page .rf-invite-actions { gap:.4rem; } .invitations-page .rf-invite-actions > * { max-width:100%; } }

  /* Direct shared PNG icon rendering with semantic color tones. */
  .rf-invitation-glyph > .rf-invitation-png {
    filter: var(--rf-invitation-image-tone, grayscale(1) contrast(.65) brightness(1.15));
  }
  .dark .rf-invitation-glyph > .rf-invitation-png {
    filter: var(--rf-invitation-image-tone, grayscale(1) contrast(.65) brightness(1.9));
  }
  .rf-invitation-tone-empty { --rf-invitation-image-tone: grayscale(1) contrast(.65) brightness(1.6); }
  .dark .rf-invitation-tone-empty { --rf-invitation-image-tone: grayscale(1) contrast(.65) brightness(1.45); }
  .rf-invitation-tone-sky { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.2) hue-rotate(157deg); }
  .rf-invitation-tone-indigo { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(193deg); }
  .rf-invitation-tone-emerald { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg); }
  .rf-invitation-tone-amber { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(355deg); }
  .rf-invitation-tone-orange { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(350deg); }
  .rf-invitation-tone-rose { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg); }
  .dark .rf-invitation-tone-sky { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(157deg) brightness(1.75); }
  .dark .rf-invitation-tone-indigo { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(193deg) brightness(1.8); }
  .dark .rf-invitation-tone-emerald { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65); }
  .dark .rf-invitation-tone-amber { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.4) hue-rotate(355deg) brightness(1.5); }
  .dark .rf-invitation-tone-orange { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(350deg) brightness(1.55); }
  .dark .rf-invitation-tone-rose { --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75); }
  .text-white > .rf-invitation-glyph > .rf-invitation-png,
  .dark .text-white > .rf-invitation-glyph > .rf-invitation-png {
    filter: brightness(0) invert(1);
  }

  .invitations-page .text-emerald-700 > .rf-invitation-glyph,
  .invitations-page .text-emerald-300 > .rf-invitation-glyph {
    --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg);
  }
  .invitations-page .text-rose-700 > .rf-invitation-glyph {
    --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg);
  }
  .dark .invitations-page .text-emerald-700 > .rf-invitation-glyph {
    --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65);
  }
  .dark .invitations-page .text-rose-700 > .rf-invitation-glyph {
    --rf-invitation-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75);
  }

  .invitations-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: visible;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .invitations-page .profile-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .invitations-page .profile-card { border-radius: 34px; }
  }
  .invitations-page .profile-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .invitations-page .profile-panel { border-radius: 30px; }
  }
  .invitations-page .profile-icon { border-radius: 9999px; }

  .invitations-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .profile-control) {
    border-radius: 9999px;
  }

  .invitations-page :is(button, a, select, input):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .invitations-page .inbox-metrics { display: none; }
  @media (min-width: 1024px) {
    .invitations-page .inbox-metrics { display: block; }
  }
  .invitations-page .inbox-metric-scroll {
    overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
  }
  .invitations-page .inbox-metric-scroll::-webkit-scrollbar { display: none; }
  .invitations-page .inbox-metric-track {
    display: grid; grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%; inline-size: max-content;
  }
  .invitations-page .inbox-metric-cell + .inbox-metric-cell { border-inline-start: 1px solid #e4e4e7; }
  .dark .invitations-page .inbox-metric-cell + .inbox-metric-cell { border-color: #3f3f46; }
  /* No mouse/touch selection tint or border; retain accessible keyboard focus. */
  .invitations-page .inbox-metric-button,
  .invitations-page .inbox-metric-button:hover,
  .invitations-page .inbox-metric-button:active,
  .invitations-page .inbox-metric-button[aria-pressed="true"] {
    background: transparent;
    border: 0;
    box-shadow: none;
    -webkit-tap-highlight-color: transparent;
  }
  .invitations-page .inbox-metric-button:focus:not(:focus-visible) {
    outline: none;
    box-shadow: none;
  }


  .invitations-page .rf-invite-action { transition: background-color .18s ease, color .18s ease, transform .18s ease; }
  .invitations-page .rf-invite-action:active:not(:disabled) { transform:scale(.97); }
  .invitations-page .rf-invite-action[aria-busy="true"] { opacity:1; cursor:wait; }
  .invitations-page .rf-refresh-rabbit[data-running="false"] .rf-running-rabbit-track * { animation-play-state:paused !important; }
  .invitations-page .rf-refresh-rabbit[data-running="false"] .rf-running-rabbit-speed { visibility:hidden; }
  .invitations-page .rf-invite-view-switch { display:inline-flex; flex:none; gap:.2rem; padding:.2rem; border-radius:9999px; }
  .invitations-page .rf-invite-view-switch button { min-height:37px; padding:.35rem .7rem; }
  .invitations-page .rf-invite-entry { border-radius:30px; }
  .invitations-page .rf-invite-top { display:flex; align-items:center; gap: .85rem; flex-wrap:wrap; }
  .invitations-page .rf-invite-main { display:flex; flex:1 1 240px; align-items:center; min-width:0; gap:.7rem; }
  .invitations-page .rf-invite-meta { display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-start; gap:.5rem; }
  .invitations-page .rf-invite-actions { display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:.45rem; }
  .invitations-page .rf-invite-actions > * { flex:none; min-height:44px; }
  .invitations-page .rf-invite-collapse { display:grid; grid-template-rows:0fr; opacity:0; visibility:hidden; transition:grid-template-rows .38s cubic-bezier(.2,.75,.25,1), opacity .26s ease, visibility 0s linear .38s; }
  .invitations-page .rf-invite-collapse[data-open="true"] { grid-template-rows:1fr; opacity:1; visibility:visible; transition-delay:0s; }
  .invitations-page .rf-invite-collapse > div { min-height:0; overflow:hidden; }
  .invitations-page .rf-invite-card-actions { justify-content:flex-start; margin-top:.85rem; padding-top:.85rem; border-top:1px solid #f0f0f1; }
  .dark .invitations-page .rf-invite-card-actions { border-color:#27272a; }
  .invitations-page .invitation-filter-popup { animation:rfInvitePopup .18s ease-out; width:min(22rem,calc(100vw - 2.5rem)); max-width:100%; transform-origin:top right; }
  .invitations-page .invitation-filter-options { max-height:min(55dvh,400px); overflow-y:auto; }
  @keyframes rfInvitePopup { from {opacity:0;transform:translateY(-5px) scale(.98)} to {opacity:1;transform:translateY(0) scale(1)} }
  /* Sent project group: compact summary + independent student disclosure. */
  .invitations-page .rf-sent-project-header { align-items:center; flex-wrap:wrap; }
  .invitations-page .rf-sent-project-header > :nth-child(2) { flex:1 1 220px; min-width:0; }
  .invitations-page .rf-sent-project-actions { margin-inline-start:auto; flex:0 0 auto; }
  @media (max-width:767px) {
    .invitations-page .rf-sent-project-header { align-items:flex-start; gap:.6rem; }
    .invitations-page .rf-sent-project-header > :nth-child(2) { flex:1 1 0; }
    .invitations-page .rf-sent-project-actions { flex:1 1 100%; margin-inline-start:0; justify-content:flex-start; }
    .invitations-page .rf-sent-project-actions > :last-child { margin-inline-start:auto; }
  }
  .invitations-page .rf-invite-summary-toggle { text-align:left; border-radius:18px !important; }
  .invitations-page .rf-invite-expand[aria-expanded="true"] { background:#e4e4e7; }
  .dark .invitations-page .rf-invite-expand[aria-expanded="true"] { background:#3f3f46; }
  .invitations-page .rf-invite-pagination { display:flex; flex-direction:column; align-items:center; gap:.65rem; padding:.75rem .25rem .25rem; }
  .invitations-page .rf-invite-pagination-actions { display:flex; justify-content:center; flex-wrap:wrap; gap:.5rem; }
  .invitations-page .rf-invite-pagination-actions > button { min-height:44px; min-width:120px; }
  .invitations-page .rf-invite-entry { overflow-wrap:anywhere; }
  .invitations-page .rf-invite-collapse { pointer-events:none; }
  .invitations-page .rf-invite-collapse[data-open="true"] { pointer-events:auto; }
  /* Bounded two-card loading layout, never a full-viewport overlay or body scroll lock. */
  .invitations-page[data-loading="true"] { padding-block-end:.5rem; }
  .invitations-page .rf-invite-loading {
    display:grid; gap:clamp(.7rem,1.8dvh,1.1rem); width:100%;
  }
  .invitations-page .rf-invite-ghost-card {
    box-sizing:border-box; display:flex; flex-direction:column; justify-content:center;
    gap:clamp(.7rem,2dvh,1.25rem); padding:clamp(.85rem,2.5vw,1.6rem);
    height:clamp(128px,22dvh,190px); min-width:0;
  }
  .invitations-page .rf-invite-ghost-icon { width:clamp(42px,7dvh,60px); height:clamp(42px,7dvh,60px); }
  .invitations-page .rf-invite-ghost-field { height:clamp(33px,5.5dvh,45px); }
  .invitations-page .rf-invite-rabbit-card {
    box-sizing:border-box; height:clamp(155px,36dvh,280px); min-width:0;
  }
  @media (max-height:550px) {
    .invitations-page .rf-invite-ghost-card { height:112px; padding:.65rem .85rem; gap:.6rem; }
    .invitations-page .rf-invite-ghost-icon { width:36px; height:36px; }
    .invitations-page .rf-invite-ghost-field { height:26px; }
    .invitations-page .rf-invite-rabbit-card { height:125px; }
  }
  @media (max-width:767px) {
    .invitations-page .rf-invite-view-switch { display:none; }
    .invitations-page .rf-invite-entry { border-radius:26px; }
    .invitations-page .rf-invite-top { gap:.6rem; }
    .invitations-page .rf-invite-main { flex-basis:100%; }
    .invitations-page .rf-invite-meta { flex:1 1 100%; padding-inline-start:0; }
    .invitations-page .rf-invite-actions { flex:1 1 100%; justify-content:flex-start; }
    .invitations-page .rf-item-delete { width:44px; min-width:44px; height:44px; padding:0 !important; flex:none; }
    .invitations-page .rf-item-delete[aria-busy="true"] { width:48px; }
    .invitations-page .rf-item-delete .rf-action-label { display:none; }
    .invitations-page .invitation-filter-options { max-height:min(45dvh,320px); }
    .invitations-page { padding-block-end: max(3rem, calc(2rem + env(safe-area-inset-bottom, 0px))); }
    .invitations-page[data-loading="true"] { padding-block-end:.5rem; }
  }
  @media (prefers-reduced-motion:reduce) {
    .invitations-page .rf-invite-collapse, .invitations-page .rf-invite-action, .invitations-page .invitation-filter-popup { transition:none !important; animation:none !important; }
  }
  .invitations-page input[type="search"]::-webkit-search-cancel-button { -webkit-appearance: none; }

  .invitations-page .profile-field-with-icon {
    padding-inline-start: 2.75rem;
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
------------------------------------------------------- */

const ProjectCodeIcon = ({size=15,className}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={cn('shrink-0',className)} aria-hidden="true"><path d="M9 3h2l-1 5h5l1-5h2l-1 5h4v2h-4.4l-1 4H20v2h-4.8l-1 5h-2l1-5h-5l-1 5h-2l1-5H3v-2h3.6l1-4H4V8h4zM9.6 10l-1 4h5l1-4z"/></svg>;
const INVITATION_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, style, ...props }) {
    const [status, setStatus] = useState('loading');
    const loaded = status === 'loaded';
    return (
      <span
        className={cn('rf-invitation-glyph shrink-0', className)}
        aria-hidden="true"
        {...props}
        style={{ display: 'inline-grid', width: size, height: size, gridTemplate: '100% / 100%', verticalAlign: 'middle', ...style }}
      >
        {status !== 'error' && (
          <img
            className="rf-invitation-png"
            src={`${INVITATION_ICON_BASE}/${file}`}
            alt=""
            width={size}
            height={size}
            draggable={false}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            style={{
              gridArea: '1 / 1', width: '100%', height: '100%',
              objectFit: 'contain', transform: 'scale(1.16)',
              visibility: loaded ? 'visible' : 'hidden',
              pointerEvents: 'none',
            }}
          />
        )}
        {!loaded && (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            focusable="false"
            aria-hidden="true"
            style={{ gridArea: '1 / 1', pointerEvents: 'none' }}
          >
            <path fillRule={rule} clipRule={rule} d={path} />
          </svg>
        )}
      </span>
    );
  };
}

const AlertCircle = solidIcon('rf-alert.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.05a1.1 1.1 0 0 0-2.2 0v4.4a1.1 1.1 0 0 0 2.2 0V7.3Zm-.1 9.55a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const CalendarDays = solidIcon('rf-calendar.png', 'M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const Check = solidIcon('rf-check.png', 'M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
function Circle({ size = 16, className }) {
  return <span aria-hidden="true" className={cn('inline-block shrink-0 rounded-full bg-current', className)} style={{ width: size, height: size }} />;
}
const PendingIcon = solidIcon('rf-status-pending.png', 'M6 2.5h12a1.15 1.15 0 0 1 .2 2.28v.97c0 2.7-1.35 4.64-3.66 6.25 2.31 1.61 3.66 3.55 3.66 6.25v.97A1.15 1.15 0 0 1 18 21.5H6a1.15 1.15 0 0 1-.2-2.28v-.97c0-2.7 1.35-4.64 3.66-6.25C7.15 10.39 5.8 8.45 5.8 5.75v-.97A1.15 1.15 0 0 1 6 2.5Zm1.9 3.25c0 1.65.85 2.95 2.55 4.15L12 11l1.55-1.1c1.7-1.2 2.55-2.5 2.55-4.15v-1H7.9v1Zm.25 12.55v.95h7.7v-.95c0-1.35-.85-2.6-2.25-3.6L12 13.6l-1.6 1.1c-1.4 1-2.25 2.25-2.25 3.6Z');
const ExternalLink = solidIcon('rf-arrow-up-right.png', 'M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const FilterIcon = solidIcon('rf-sliders.png', 'M3.75 5.25A1.25 1.25 0 0 1 5 4h14a1.25 1.25 0 0 1 .98 2.02L14.5 13v5.75a1.25 1.25 0 0 1-1.95 1.03l-2.5-1.67A1.25 1.25 0 0 1 9.5 17.07V13L4.02 6.02A1.25 1.25 0 0 1 3.75 5.25Z');


const Loader2 = solidIcon('rf-loader.png', 'M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const InvitationIcon = solidIcon('rf-invitation.png', 'M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z');
const MessageSquareText = solidIcon('rf-messages.png', 'M4.25 3.5h15.5A2.25 2.25 0 0 1 22 5.75v10.5A2.25 2.25 0 0 1 19.75 18.5H9.4l-4.65 3.1a1 1 0 0 1-1.55-.83V18.5A2.25 2.25 0 0 1 2 16.25V5.75A2.25 2.25 0 0 1 4.25 3.5Zm2.5 4a1 1 0 0 0 0 2h10.5a1 1 0 1 0 0-2H6.75Zm0 3.75a1 1 0 0 0 0 2h6.5a1 1 0 1 0 0-2h-6.5Z');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const Search = solidIcon('rf-search.png', 'M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3Zm0 2.5a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Z');
const Trash2 = solidIcon('rf-trash.png', 'M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const UserRound = solidIcon('rf-user.png', 'M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z');
const X = solidIcon('rf-close.png', 'M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');
const DeclinedIcon = solidIcon('rf-status-declined.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm3.54 6.22a1 1 0 0 0-1.42 0L12 10.59 9.88 8.47a1 1 0 0 0-1.42 1.42L10.59 12l-2.13 2.12a1 1 0 1 0 1.42 1.42L12 13.41l2.12 2.13a1 1 0 0 0 1.42-1.42L13.41 12l2.13-2.12a1 1 0 0 0 0-1.41Z');

/* -------------------------------------------------------
   Minimal Matte-Gray Tokens & Icon Tones
------------------------------------------------------- */

const card =
  'profile-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'profile-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const ICON_TONE = {
  sky: 'rf-invitation-tone-sky text-sky-600 dark:text-sky-400',
  violet: 'rf-invitation-tone-indigo text-indigo-600 dark:text-indigo-400',
  emerald: 'rf-invitation-tone-emerald text-emerald-600 dark:text-emerald-400',
  amber: 'rf-invitation-tone-amber text-amber-600 dark:text-amber-400',
  orange: 'rf-invitation-tone-orange text-orange-600 dark:text-orange-400',
  red: 'rf-invitation-tone-rose text-rose-600 dark:text-rose-400',
  rose: 'rf-invitation-tone-rose text-rose-600 dark:text-rose-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
};

const READ_ICON_TONE = 'rf-invitation-tone-empty text-zinc-500 dark:text-zinc-400';

function getStatusIconClass(isPending, tone) {
  return isPending ? ICON_TONE[tone] || ICON_TONE.slate : READ_ICON_TONE;
}

const BADGE_TONE = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  slate: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
};

const buttonBase =
  'rf-invite-action text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full profile-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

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

const successButton = cn(buttonBase, 'border-0 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20 sm:px-4');
const ListViewIcon = solidIcon('rf-view-list.png', 'M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const CardViewIcon = solidIcon('rf-view-grid.png', 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');

function useInvitationView() {
  const [desktopView, setDesktopView] = useState('list');
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width:767px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width:767px)');
    const change = () => setMobile(media.matches);
    change();
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  return [mobile ? 'list' : desktopView, setDesktopView];
}

function InviteViewSwitch({view, onView}) {
  return <div role="group" aria-label="Invitation view" className="rf-invite-view-switch border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/70">
    {[['list',ListViewIcon,'List'],['cards',CardViewIcon,'Cards']].map(([id,Icon,label])=><button key={id} type="button" aria-label={label+' view'} aria-pressed={view===id} onClick={()=>onView(id)} className={cn('rf-invite-action inline-flex items-center gap-1.5 rounded-full text-xs font-semibold',view===id?'bg-zinc-200 text-zinc-950 dark:bg-zinc-600 dark:text-white':'text-zinc-500 dark:text-zinc-400')}><Icon size={15}/><span className="hidden lg:inline">{label}</span></button>)}
  </div>;
}

function SmoothInviteCollapse({open, children, id}) {
  return <div id={id} className="rf-invite-collapse" data-open={open?'true':'false'} aria-hidden={!open}><div ref={el=>{if(el)el.inert=!open;}}>{children}</div></div>;
}

function InviteExpandButton({open,id,onClick,label='details'}) {
  return <button type="button" aria-label={(open?'Collapse ':'Expand ')+label} title={(open?'Collapse ':'Expand ')+label} aria-expanded={open} aria-controls={id} onClick={onClick} className={cn(secondaryButton,'rf-invite-expand !h-11 !w-11 !p-0 shrink-0')}><ChevronDown size={17} className={cn(READ_ICON_TONE,'transition-transform duration-300',open&&'rotate-180')}/></button>;
}

function InvitationEntry({view, title, subtitle, icon:Icon=InvitationIcon, tone='slate', badge, date, details, actions}) {
  const [open,setOpen] = useState(false);
  const detailsId = useId();
  const isCard = view === 'cards';
  const toggle = () => setOpen(v=>!v);
  return <li className={cn(card,'rf-invite-entry min-w-0 p-3 sm:p-4',isCard&&'rf-invite-card sm:p-5')}>
    <div className="rf-invite-top">
      <button type="button" aria-label={(open?'Collapse ':'Expand ')+title} aria-expanded={open} aria-controls={detailsId} onClick={toggle} className="rf-invite-main rf-invite-summary-toggle">
        <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full',BADGE_TONE[tone]||BADGE_TONE.slate)}><Icon size={18} className={ICON_TONE[tone]||READ_ICON_TONE}/></span>
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-semibold leading-5 text-zinc-950 dark:text-white sm:text-base">{title}</span>
          {subtitle&&<span className={cn('mt-1 block break-words text-xs leading-4 sm:text-sm',muted)}>{subtitle}</span>}
        </span>
      </button>
      <div className="rf-invite-meta">{badge}{date&&<span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><CalendarDays size={14} className={ICON_TONE.sky}/>{date}</span>}</div>
      <div className="rf-invite-actions">{!isCard&&actions}<InviteExpandButton open={open} id={detailsId} onClick={toggle}/></div>
    </div>
    <SmoothInviteCollapse open={open} id={detailsId}><div className="mt-3 border-t border-zinc-200/70 pt-3 dark:border-zinc-800 sm:pt-4">{details}</div></SmoothInviteCollapse>
    {isCard&&<div className="rf-invite-actions rf-invite-card-actions">{actions}</div>}
  </li>;
}

const INVITE_BATCH_SIZE = 10;

// Client-side batching over cached, already-filtered results.
function useInvitePagination(total, scope) {
  const [limit,setLimit] = useState(INVITE_BATCH_SIZE);
  const [busy,setBusy] = useState(false);
  const timer = useRef(null);
  const footerRef = useRef(null);
  const count = Math.min(limit,total);
  const remaining = Math.max(0,total-count);
  useEffect(()=>{
    setLimit(INVITE_BATCH_SIZE);
    setBusy(false);
    return ()=>{
      if(timer.current!==null) window.clearTimeout(timer.current);
      timer.current=null;
    };
  },[scope]);
  const more = () => {
    if(timer.current!==null||remaining===0) return;
    setBusy(true);
    timer.current=window.setTimeout(()=>{
      timer.current=null;
      setLimit(value=>value+INVITE_BATCH_SIZE);
      setBusy(false);
    },300);
  };
  const less = () => {
    if(timer.current!==null) window.clearTimeout(timer.current);
    timer.current=null;
    setBusy(false);
    setLimit(INVITE_BATCH_SIZE);
    window.requestAnimationFrame(()=>{
      const el=footerRef.current;
      if(!el)return;
      el.querySelector('button')?.focus({preventScroll:true});
      el.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
  };
  return {limit,count,total,remaining,busy,more,less,footerRef};
}

function InvitePagination({pagination,noun='invitations'}) {
  const {count,total,remaining,busy,more,less,footerRef}=pagination;
  if(total<=INVITE_BATCH_SIZE)return null;
  return <div ref={footerRef} className="rf-invite-pagination">
    <p className={cn('text-xs font-medium tabular-nums',muted)} aria-live="polite">Showing {count} of {total} {noun}</p>
    <div className="rf-invite-pagination-actions">
      {remaining>0&&<button type="button" onClick={more} disabled={busy} aria-busy={busy} className={cn(secondaryButton,'!min-h-11 px-5',busy&&'disabled:opacity-100 disabled:cursor-wait')}>
        {busy?<RabbitBusy/>:<ChevronDown size={15} className={READ_ICON_TONE}/>}<span>{busy?'Showing more…':'View more'}</span>
        {!busy&&<span className="rounded-full bg-zinc-200/80 px-2 py-0.5 text-[11px] tabular-nums dark:bg-zinc-700">+{Math.min(INVITE_BATCH_SIZE,remaining)}</span>}
      </button>}
      {count>INVITE_BATCH_SIZE&&<button type="button" disabled={busy} onClick={less} className={cn(secondaryButton,'!min-h-11 px-5')}><ChevronDown size={15} className={cn(READ_ICON_TONE,'rotate-180')}/>View less</button>}
    </div>
  </div>;
}

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

const formatCount = count => count > 99 ? '99+' : String(count);
function effectiveInvitationStatus(item) {
  const status = String(item?.status || 'unknown').toLowerCase();
  const expires = Date.parse(item?.expires_at || '');
  if (status === 'pending' && (item.is_expired || (Number.isFinite(expires) && expires <= Date.now()))) return 'expired';
  return status;
}

function invitationNotificationIndex(data) {
  const index = new Map();
  for (const item of Array.isArray(data?.notifications) ? data.notifications : []) {
    if (item.type !== 'invitation' || !item.metadata?.invitation_id) continue;
    const key = String(item.metadata.invitation_id);
    const entry = { notificationId: String(item.id), status: String(item.metadata.invitation_status || 'pending'), expiresAt: String(item.metadata.expires_at || ''), createdAt: Date.parse(item.created_at || '') || 0 };
    // Keep the newest actionable record if legacy data contains duplicate cards.
    if (!index.has(key) || entry.createdAt > index.get(key).createdAt) index.set(key, entry);
  }
  return index;
}

function invitationNotificationChanged(previous, next, cachedInvitations) {
  if (!previous) return false;
  const known = new Map(cachedInvitations.map(item => [String(item.id), item]));
  for (const [id, entry] of next) {
    const old = previous.get(id);
    if (old && old.notificationId === entry.notificationId && old.status === entry.status && old.expiresAt === entry.expiresAt) continue;
    const invite = known.get(id);
    if (entry.status === 'pending' && !invite) return true;
    if (invite && (effectiveInvitationStatus(invite) !== entry.status ||
      (entry.expiresAt && Date.parse(entry.expiresAt) !== Date.parse(invite.expires_at || '')))) return true;
  }
  return false;
}

function RefreshGlyph({ busy = false }) {
  return <span aria-hidden="true" data-running={busy?'true':'false'} className="rf-refresh-rabbit inline-flex h-5 w-7 shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300"><RunningRabbit size={26} running={busy} eyeColor="#fafafa" /></span>;
}

function getInvitationStatus(status) {
  switch (status) {
    case 'pending':
      return {
        label: 'Awaiting response',
        tone: 'amber',
        icon: PendingIcon,
      };

    case 'accepted':
      return {
        label: 'Accepted',
        tone: 'emerald',
        icon: CheckCircle2,
      };

    case 'declined':
      return {
        label: 'Declined',
        tone: 'red',
        icon: DeclinedIcon,
      };

    case 'expired':
      return { label: 'Expired', tone: 'amber', icon: CalendarDays };
    case 'cancelled':
    case 'revoked':
      return { label: 'Cancelled', tone: 'red', icon: DeclinedIcon };
    default:
      return {
        label: status || 'Unknown',
        tone: 'slate',
        icon: InvitationIcon,
      };
  }
}

function sentStatus(item) {
  const value = effectiveInvitationStatus(item);
  return value === 'rejected' ? 'declined' : ['revoked','canceled'].includes(value) ? 'cancelled' : value;
}

function sentCounts(items) {
  const result = { all: items.length, pending: 0, accepted: 0, declined: 0, expired: 0, cancelled: 0, unknown: 0 };
  for (const item of items) {
    const status = sentStatus(item);
    if (status !== 'all' && Object.prototype.hasOwnProperty.call(result,status)) result[status]++;
    else result.unknown++;
  }
  return result;
}

function sentNoticeSignatures(payload) {
  return new Set((Array.isArray(payload?.notifications) ? payload.notifications : []).filter(item =>
    item?.id && item.metadata?.invitation_id &&
    ['invitation_accepted','invitation_declined','invitation_rejected','invitation_expired','invitation_cancelled','invitation_revoked'].includes(String(item.metadata.event || '').toLowerCase())
  ).map(item => String(item.id) + ':' + String(item.metadata.event) + ':' + String(item.metadata.invitation_status || '')));
}

function groupSentInvitations(items, visible) {
  const groups = new Map();
  for (const item of items) {
    const id = String(item.project_id);
    if (!groups.has(id)) groups.set(id,{ project: item.project, all: [], visible: [] });
    groups.get(id).all.push(item);
  }
  for (const item of visible) groups.get(String(item.project_id))?.visible.push(item);
  return [...groups.values()].filter(group => group.visible.length);
}

function sentDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}).format(date) : null;
}

function SentStatusBadge({item}) {
  const status = sentStatus(item);
  const meta = getInvitationStatus(status);
  const StatusIcon = meta.icon;
  return <span className={cn('inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',BADGE_TONE[meta.tone] || BADGE_TONE.slate)}>
    <StatusIcon size={13} className={ICON_TONE[meta.tone] || READ_ICON_TONE}/>
    <span>{status === 'pending' ? 'Pending' : meta.label}</span>
  </span>;
}

function SentDetailRow({icon: Icon, label, value, tone='sky'}) {
  return <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-start gap-2 py-2 text-xs sm:text-sm">
    <dt className={cn('flex min-w-0 items-center gap-2',muted)}><Icon size={15} className={value ? ICON_TONE[tone] : READ_ICON_TONE}/><span>{label}</span></dt>
    <dd className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-200">{value || 'Not specified'}</dd>
  </div>;
}

function SentProjectCard({group, options, onDelete, deleting, deletingProjectId, view}) {
  const [expandedIds,setExpandedIds] = useState({});
  const [groupExpanded,setGroupExpanded] = useState(false);
  const groupDetailsId = useId();
  const listMode = view === 'list';
  const showStudents = groupExpanded;
  const toggleGroup = () => setGroupExpanded(prev=>!prev);
  const project = group.project;
  const summary = sentCounts(group.all);
  const busy = deleting && deletingProjectId === project.id;
  const visibleSignature = group.visible.map(item=>item.id).join(',');
  const studentPagination = useInvitePagination(group.visible.length,visibleSignature);
  const visible = group.visible.slice(0,studentPagination.limit);
  useEffect(()=>{setExpandedIds({});},[visibleSignature]);
  const projectActions = <>
        <Link to={`/app/projects/${project.id}`} aria-label={'Open project: '+(project.title||'Untitled project')}
          className={cn(primaryButton,'min-h-11 !gap-1.5 !px-4 !text-xs sm:!text-sm')}>
          <span>Open project</span><ExternalLink size={14} className={ICON_TONE.sky}/>
        </Link>
        <button type="button" title="Remove this project's invitations from sent history"
          aria-label={(busy?'Deleting invitations for ':'Delete all sent invitations for ')+(project.title||'this project')}
          disabled={deleting || !project.id} aria-busy={busy} onClick={()=>onDelete(project.id)}
          className={cn(dangerButton,'rf-item-delete min-h-11 !gap-1.5 !px-4 !text-xs sm:!text-sm',busy && 'disabled:opacity-100 disabled:cursor-wait')}>
          {busy?<RabbitBusy danger />:<Trash2 size={15} className={ICON_TONE.red}/>}
          <span className="rf-action-label" aria-live="polite">{busy?'Deleting…':'Delete'}</span>
        </button>

  </>;
  return (
    <li className={cn(card,'relative rf-invite-entry min-w-0 p-3 sm:p-4',view==='cards'&&'rf-invite-card sm:p-5')}>
      <div className="rf-sent-project-header flex min-w-0 items-start gap-3">
        <div className={cn(iconBox,'h-10 w-10 sm:h-11 sm:w-11')}><InvitationIcon size={18} className={summary.pending ? ICON_TONE.amber : READ_ICON_TONE}/></div>
        <button type="button" aria-expanded={showStudents} aria-controls={groupDetailsId} aria-label={(showStudents?'Collapse ':'Expand ')+(project.title||'project invitations')} onClick={toggleGroup} className="rf-invite-summary-toggle min-w-0 flex-1">
          <span className="block break-words text-sm font-semibold leading-5 sm:text-base">{project.title || 'Untitled project'}</span>
          <span className={cn('mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs',muted)}>
            {project.project_code && <span className="inline-flex items-center gap-1"><ProjectCodeIcon size={13} className={ICON_TONE.violet}/>{project.project_code}</span>}
            <span className="font-medium text-zinc-700 dark:text-zinc-200">{summary.all} {summary.all===1?'student':'students'} invited</span>
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
            {options.slice(1).filter(option=>summary[option.id]>0).map(option=>{
              const Glyph=option.icon;
              return <span key={option.id} className={cn('inline-flex items-center gap-1.5',ICON_TONE[option.tone] || READ_ICON_TONE)}><Glyph size={13}/><span className="tabular-nums">{summary[option.id]} {option.label.toLowerCase()}</span></span>;
            })}
          </span>
        </button>
        <div className="rf-sent-project-actions rf-invite-actions">
          {listMode&&projectActions}
          <InviteExpandButton open={showStudents} id={groupDetailsId} onClick={toggleGroup} label="project invitations"/>
        </div>
      </div>
      <SmoothInviteCollapse open={showStudents} id={groupDetailsId}>
      <ul className="mt-3 divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-800 dark:border-zinc-800">
        {visible.map(item=>{
          const name=item.invitee?.full_name || 'Name unavailable';
          const ids=[item.invitee?.registration_number,item.invitee?.roll_number].filter(Boolean).join(' · ');
          const status=sentStatus(item), meta=getInvitationStatus(status);
          const expanded=expandedIds[item.id] ?? false;
          const response=sentDate(item.responded_at), expires=sentDate(item.expires_at);
          return <li key={item.id} className="min-w-0 py-2">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
              <button type="button" aria-expanded={expanded} aria-label={(expanded?'Hide':'Show')+' details for '+name}
                onClick={()=>setExpandedIds(prev=>({...prev,[item.id]:!expanded}))}
                className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 !rounded-xl text-left sm:px-1">
                <span className={cn(iconBox,'h-9 w-9')}><UserRound size={16} className={ICON_TONE.sky}/></span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-sm font-semibold leading-5">{name}</span>
                  {ids && <span className={cn('block break-words text-[11px] leading-4',muted)}>{ids}</span>}
                  <span className="mt-1 inline-flex sm:hidden"><SentStatusBadge item={item}/></span>
                </span>
                <span className="hidden shrink-0 sm:inline-flex"><SentStatusBadge item={item}/></span>
                <ChevronDown size={14} className={cn(READ_ICON_TONE,'shrink-0 transition-transform',expanded&&'rotate-180')}/>
              </button>

            </div>
            <SmoothInviteCollapse open={expanded}><dl className="mt-2 min-w-0 divide-y divide-zinc-100 px-2 dark:divide-zinc-800">
              <SentDetailRow icon={CalendarDays} label="Invitation date" value={sentDate(item.created_at)} tone="amber"/>
              {response && <SentDetailRow icon={meta.icon} label={status==='accepted'?'Accepted on':status==='declined'?'Declined on':'Responded on'} value={response} tone={meta.tone}/>}
              {expires && ['pending','expired'].includes(status) && <SentDetailRow icon={PendingIcon} label={status==='expired'?'Expired on':'Expires on'} value={expires} tone="amber"/>}
            </dl></SmoothInviteCollapse>
          </li>;
        })}
      </ul>
      <InvitePagination pagination={studentPagination} noun="students"/>
      </SmoothInviteCollapse>
      {!listMode && <div className="rf-invite-actions rf-invite-card-actions">{projectActions}</div>}
    </li>
  );
}

function SentInvitationsPanel({ items, loading, error, onRefresh, fetching, onDelete, deleting, deletingProjectId, view, onView }) {
  const [search,setSearch] = useState('');
  const [statusFilter,setStatusFilter] = useState('all');
  const [open,setOpen] = useState(false);
  const filterRef = useRef(null);
  const buttonRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = event => { if (!filterRef.current?.contains(event.target)) setOpen(false); };
    const escape = event => { if (event.key === 'Escape') { setOpen(false);buttonRef.current?.focus(); } };
    document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);
    return () => {document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape);};
  },[open]);
  const counts = sentCounts(items);
  const options = [
    {id:'all',label:'All invitations',icon:InvitationIcon,tone:'sky'},
    {id:'pending',label:'Pending',icon:PendingIcon,tone:'amber'},
    {id:'accepted',label:'Accepted',icon:CheckCircle2,tone:'emerald'},
    {id:'declined',label:'Declined',icon:DeclinedIcon,tone:'red'},
    {id:'expired',label:'Expired',icon:CalendarDays,tone:'amber'},
    {id:'cancelled',label:'Cancelled',icon:X,tone:'red'},
    ...(counts.unknown ? [{id:'unknown',label:'Other',icon:InvitationIcon,tone:'slate'}] : []),
  ];
  const term = search.trim().toLowerCase();
  const filtered = items.filter(item => {
    const status = sentStatus(item);
    const category = ['pending','accepted','declined','expired','cancelled'].includes(status) ? status : 'unknown';
    return (statusFilter === 'all' || statusFilter === category) &&
      (!term || [item.project?.title,item.project?.project_code,item.invitee?.full_name,item.invitee?.registration_number,item.invitee?.roll_number].some(value => String(value || '').toLowerCase().includes(term)));
  });
  const groups = groupSentInvitations(items,filtered);
  const sentPagination = useInvitePagination(groups.length,JSON.stringify([term,statusFilter]));
  const clear = () => {setSearch('');setStatusFilter('all');};
  return <section className="space-y-4 sm:space-y-5" aria-label="Sent project invitations">
    {loading && <InvitationLoading label="Loading sent invitations" />}
    {error && <div className={cn(card,'flex flex-wrap items-center justify-between gap-3 p-4')} role="alert"><div className="min-w-0"><p className="text-sm font-bold">Could not refresh sent invitations</p><p className={cn('mt-1 break-words text-xs',muted)}>{error.message || 'Please try again.'}</p></div><button type="button" className={secondaryButton} disabled={fetching} onClick={onRefresh}><RefreshGlyph busy={fetching}/> Retry</button></div>}
    {!loading && (!error || items.length > 0) && <>
      <InboxMetricStrip label="Sent invitation summary" selected={statusFilter} onSelect={setStatusFilter}
        ready={!loading} items={options.filter(option => ['all','pending','accepted','declined','expired'].includes(option.id)).map(option => ({...option, value: counts[option.id]}))}/>
      {items.length > 0 && <div ref={filterRef} className={cn(card,'relative z-20 p-3 sm:px-4')}>
        <div className="flex items-center gap-2.5">
          <div className="relative min-w-0 flex-1"><span className="pointer-events-none absolute inset-y-0 left-4 flex items-center"><Search size={16} className={term ? ICON_TONE.sky : READ_ICON_TONE}/></span><input value={search} onChange={event=>setSearch(event.target.value)} type="search" aria-label="Search sent invitations" placeholder="Search invitations..." className="profile-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-9 text-base text-zinc-950 outline-none placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white sm:text-sm"/>{search && <button type="button" aria-label="Clear search" onClick={()=>setSearch('')} className="absolute inset-y-0 right-2 my-auto grid h-8 w-8 place-items-center text-zinc-500"><X size={13}/></button>}</div>
          <button ref={buttonRef} type="button" className={cn(secondaryButton,'shrink-0 gap-1.5 px-2.5 sm:px-4', (open||statusFilter!=='all') && 'border-zinc-400 bg-zinc-100 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white')} aria-expanded={open} aria-controls="sent-invitation-filter" onClick={()=>setOpen(v=>!v)}><FilterIcon size={15} className={ICON_TONE.slate}/><span>Filter</span><ChevronDown size={13} className={cn('transition-transform',open&&'rotate-180')}/></button>
              <InviteViewSwitch view={view} onView={onView}/>
        </div>
        {(term || statusFilter!=='all') && <div className="mt-2 flex items-center justify-between gap-2 px-1 text-xs"><span className={muted}>{filtered.length} of {items.length} invitations</span><button type="button" className="font-semibold text-zinc-700 dark:text-zinc-200" onClick={clear}>Clear filters</button></div>}
        {open && <div id="sent-invitation-filter" role="group" aria-label="Filter sent invitations" className="invitation-filter-popup absolute right-3 top-full z-30 mt-1.5 w-64 max-w-[calc(100vw_-_2.75rem)] rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:right-4 md:right-[7rem] lg:right-[10rem]">
          <div className="mb-1 flex items-center justify-between px-2"><span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Filter by status</span><button type="button" className="grid h-8 w-8 place-items-center text-zinc-500" aria-label="Close filter" onClick={()=>{setOpen(false);buttonRef.current?.focus();}}><X size={14}/></button></div>
          <div className="invitation-filter-options max-h-80 space-y-0.5 overflow-y-auto">{options.map(option=>{const OptionIcon=option.icon;return <button key={option.id} type="button" aria-pressed={statusFilter===option.id} onClick={()=>{setStatusFilter(option.id);setOpen(false);buttonRef.current?.focus();}} className={cn('flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-2.5 py-1.5 text-left text-sm font-medium sm:min-h-10',statusFilter===option.id?'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white':'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70')}><OptionIcon size={16} className={counts[option.id]?ICON_TONE[option.tone]:READ_ICON_TONE}/><span className="min-w-0 flex-1">{option.label}</span><span className={cn('tabular-nums',option.id==='pending' && counts.pending ? 'font-bold text-rose-600 dark:text-rose-400' : muted)}>{counts[option.id]}</span><span className="inline-flex w-4 justify-center">{statusFilter===option.id&&<Check size={13} className={ICON_TONE.emerald}/>}</span></button>;})}</div>
        </div>}
      </div>}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={cn(iconBox,'h-9 w-9')}><InvitationIcon size={16} className={counts.pending ? ICON_TONE.amber : READ_ICON_TONE}/></span>
          <h2 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">Sent invitations</h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-zinc-200">
          <InvitationIcon size={13} className={counts.pending ? ICON_TONE.amber : READ_ICON_TONE}/>
          {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
        </span>
      </div>
      <ul className={cn("rf-invite-collection", view === "cards" && "rf-invite-grid")}>
        {groups.slice(0,sentPagination.limit).map(group => <SentProjectCard key={group.project.id} group={group} options={options} onDelete={onDelete} deleting={deleting} deletingProjectId={deletingProjectId} view={view}/>)}
      </ul>
      <InvitePagination pagination={sentPagination} noun="projects"/>
      {!groups.length&&<div className={cn(card,'border-dashed px-5 py-8 text-center')}><span className={cn(iconBox,'mx-auto h-12 w-12')}><InvitationIcon size={21} className={READ_ICON_TONE}/></span><h3 className="mt-3 text-sm font-bold">{items.length?'No matching sent invitations':'No invitations sent yet'}</h3><p className={cn('mt-1 text-xs',muted)}>{items.length?'Try another search or status.':'Invite students to a team project to track their responses here.'}</p>{items.length>0?<button type="button" className={cn(secondaryButton,'mt-3')} onClick={clear}>Clear filters</button>:<Link className={cn(secondaryButton,'mt-3')} to="/app/projects">My projects <ExternalLink size={13}/></Link>}</div>}
    </>}
  </section>;
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function InboxMetricStrip({ items, selected, onSelect, ready, label }) {
  return (
    <section className="inbox-metrics min-w-0" aria-label={label}>
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div className="inbox-metric-scroll rounded-[inherit] py-1.5" role="region" aria-label={label} tabIndex={0}>
          <div className="inbox-metric-track" role="group" style={{ '--metric-count': items.length }}>
            {items.map(({ id, label: metricLabel, value, icon: MetricIcon, tone }) => {
              const filled = ready && value > 0;
              return <div key={id} className="inbox-metric-cell px-1.5">
                <button type="button" disabled={!ready} aria-pressed={selected === id} onClick={() => onSelect(id)}
                  className="inbox-metric-button flex min-h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-full border-0 bg-transparent px-3 py-2 text-left shadow-none ring-0 hover:bg-transparent active:bg-transparent focus:bg-transparent dark:bg-transparent dark:hover:bg-transparent dark:active:bg-transparent dark:focus:bg-transparent xl:px-4">
                  <MetricIcon size={18} className={filled ? ICON_TONE[tone] : READ_ICON_TONE}/>
                  <span className={cn('text-sm font-medium', filled ? 'text-zinc-900 dark:text-zinc-100' : muted)}>{metricLabel}</span>
                  <span className={cn('ml-auto text-right text-sm font-semibold tabular-nums xl:text-base', filled ? (id === 'pending' ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-950 dark:text-white') : muted)}>{ready ? value : '—'}</span>
                </button>
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function RabbitBusy({ danger = false, success = false } = {}) {
  return <span aria-hidden="true" className={cn("inline-flex h-5 w-7 shrink-0 items-center justify-center", danger ? "text-rose-700 dark:text-rose-300" : success ? "text-emerald-700 dark:text-emerald-300" : "text-zinc-500 dark:text-zinc-300")}><RunningRabbit size={26} running eyeColor="#fafafa" /></span>;
}

function InvitationLoading({ label = "Loading invitations" }) {
  return <section className="rf-invite-loading" role="status" aria-busy="true" aria-label={label}>
    <div aria-hidden="true" className={cn(card,'rf-invite-ghost-card animate-pulse motion-reduce:animate-none')}>
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="rf-invite-ghost-icon shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-800"/>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="h-4 w-48 max-w-[85%] rounded-full bg-zinc-200 dark:bg-zinc-800"/>
          <div className="h-3 w-80 max-w-full rounded-full bg-zinc-200 dark:bg-zinc-800"/>
        </div>
      </div>
      <div className="rf-invite-ghost-actions flex items-center gap-2.5 sm:gap-3">
        <div className="rf-invite-ghost-field min-w-0 flex-1 rounded-full bg-zinc-200 dark:bg-zinc-800"/>
        <div className="rf-invite-ghost-field w-[36%] min-w-0 rounded-full bg-zinc-200 dark:bg-zinc-800 sm:w-32"/>
      </div>
    </div>
    <div className={cn(card,'rf-invite-rabbit-card grid place-items-center px-4')}>
      <div className="flex flex-col items-center gap-3.5 text-center text-zinc-600 dark:text-zinc-300">
        <RunningRabbit size={72} running eyeColor="#fafafa"/>
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{label}…</p>
      </div>
    </div>
  </section>;
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

function RequestedPanel({ requests, refresh, fetching, initialDirection, view, onView }) {
  const {query, decision, remove, received, sent} = requests;
  const [direction,setDirection] = useState(initialDirection === 'sent' ? 'sent' : 'received');
  useEffect(() => { if (initialDirection === 'sent' || initialDirection === 'received') setDirection(initialDirection); },[initialDirection]);
  const [search,setSearch] = useState('');
  const [filter,setFilter] = useState('all');
  const [open,setOpen] = useState(false);
  const filterRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = e => { if (!filterRef.current?.contains(e.target)) setOpen(false); };
    const escape = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown',close);
    document.addEventListener('keydown',escape);
    return () => { document.removeEventListener('pointerdown',close); document.removeEventListener('keydown',escape); };
  },[open]);
  const incoming = direction === 'received';
  const items = incoming ? received : sent;
  const pending = received.filter(row => row.status === 'pending').length;
  const options = [
    {id:'all',label:'All requests',icon:InvitationIcon,tone:'sky'},
    {id:'pending',label:'Pending',icon:PendingIcon,tone:'amber'},
    {id:'approved',label:'Approved',icon:CheckCircle2,tone:'emerald'},
    {id:'rejected',label:'Rejected',icon:DeclinedIcon,tone:'red'},
  ].map(option => ({...option,value:option.id==='all'?items.length:items.filter(row=>row.status===option.id).length}));
  const term = search.trim().toLowerCase();
  const visible = items.filter(row => (filter==='all'||row.status===filter) &&
    (!term || [row.project?.title,row.project?.project_code,row.requester?.full_name,row.owner?.full_name,row.requester?.registration_number,row.requester?.roll_number].some(v=>String(v||'').toLowerCase().includes(term))));
  const requestedPagination = useInvitePagination(visible.length,JSON.stringify([direction,term,filter]));
  const clear = () => {setSearch('');setFilter('all');};
  return <section className="space-y-3.5 sm:space-y-5" aria-label="Project join requests">
    {!query.isLoading && <div className={cn(card,'flex gap-1 p-1.5 sm:max-w-lg')}>
      {[{id:'received',label:'Incoming requests',count:pending},{id:'sent',label:'My requests',count:sent.length}].map(tab=><button key={tab.id} type="button" aria-pressed={direction===tab.id}
        onClick={()=>{setDirection(tab.id);clear();setOpen(false);}} className={cn('flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold sm:text-sm',direction===tab.id?'bg-[#3D5875] text-white dark:bg-[#4B6582]':'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800')}>
        <span>{tab.label}</span><span className={cn('inline-flex !h-6 !w-6 shrink-0 items-center justify-center !rounded-full !p-0 text-[10px] font-bold leading-none tabular-nums',tab.id==='received'&&tab.count?'bg-red-600 text-white':direction===tab.id?'bg-white/20 text-white':'bg-zinc-100 dark:bg-zinc-800')} title={String(tab.count)}>{tab.count>99?'99+':tab.count}</span>
      </button>)}
    </div>}
    {query.isLoading && <InvitationLoading label="Loading join requests" />}
    {query.error && <div className={cn(card,'flex flex-wrap items-center justify-between gap-3 p-4')} role="alert"><div><p className="text-sm font-bold">Could not load join requests</p><p className={cn('mt-1 text-xs',muted)}>{query.error.message}</p></div><button type="button" className={secondaryButton} disabled={fetching} onClick={refresh}><RefreshGlyph busy={fetching}/> Retry</button></div>}
    {!query.isLoading && (!query.error||query.data) && <>
      <InboxMetricStrip label="Join request summary" selected={filter} onSelect={setFilter} ready={!query.isLoading} items={options}/>
      <div ref={filterRef} className={cn(card,'relative z-20 p-3 sm:px-4')}>
        <div className="flex items-center gap-2.5">
          <div className="relative min-w-0 flex-1"><span className="pointer-events-none absolute inset-y-0 left-4 flex items-center"><Search size={16} className={term?ICON_TONE.sky:READ_ICON_TONE}/></span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search join requests" placeholder="Search requests..." className="profile-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-9 text-base outline-none placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white sm:text-sm"/>{search&&<button type="button" aria-label="Clear search" onClick={()=>setSearch('')} className="absolute inset-y-0 right-2 my-auto grid h-8 w-8 place-items-center text-zinc-500"><X size={14}/></button>}</div>
          <button type="button" aria-expanded={open} aria-controls="join-request-filter" className={cn(secondaryButton,'shrink-0 gap-1.5 px-3')} onClick={()=>setOpen(v=>!v)}><FilterIcon size={15}/> Filter <ChevronDown size={13} className={open?'rotate-180':''}/></button>
              <InviteViewSwitch view={view} onView={onView}/>
        </div>
        {open&&<div id="join-request-filter" className="invitation-filter-popup absolute right-3 top-full z-30 mt-1.5 w-64 max-w-[calc(100vw_-_2.75rem)] rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
          <div className="flex items-center justify-between px-2 py-1"><span className="text-xs font-semibold">Filter requests</span><button type="button" aria-label="Close filter" onClick={()=>setOpen(false)} className="grid h-8 w-8 place-items-center"><X size={14}/></button></div>
          {options.map(opt=><button key={opt.id} type="button" aria-pressed={filter===opt.id} onClick={()=>{setFilter(opt.id);setOpen(false);}} className={cn('flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-3 text-left text-xs font-medium',filter===opt.id?'bg-zinc-100 dark:bg-zinc-800':'hover:bg-zinc-50 dark:hover:bg-zinc-800')}><opt.icon size={16} className={opt.value?ICON_TONE[opt.tone]:READ_ICON_TONE}/><span className="flex-1">{opt.label}</span><span className={muted}>{opt.value}</span>{filter===opt.id&&<Check size={13} className={ICON_TONE.emerald}/>}</button>)}
        </div>}
        {(term||filter!=='all')&&<div className="mt-2 flex justify-between px-1 text-xs"><span className={muted}>{visible.length} of {items.length} requests</span><button type="button" onClick={clear} className="font-semibold">Clear filters</button></div>}
      </div>
      <div className="flex flex-wrap items-center gap-2 px-1"><h2 className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold sm:text-lg"><InvitationIcon size={18} className={pending&&incoming?ICON_TONE.amber:READ_ICON_TONE}/>{incoming?'Incoming join requests':'My join requests'}</h2><span className="shrink-0 whitespace-nowrap !rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-semibold dark:border-zinc-700">{visible.length} {visible.length===1?'item':'items'}</span><button type="button" className={cn(dangerButton,'ml-auto shrink-0 whitespace-nowrap !rounded-full px-3 disabled:cursor-wait',remove.isPending&&!remove.variables?.id&&'disabled:opacity-100')} disabled={!items.length||remove.isPending||decision.isPending||Boolean(query.error)} aria-busy={remove.isPending&&!remove.variables?.id} onClick={()=>remove.mutate({direction})}>{remove.isPending&&!remove.variables?.id?<RabbitBusy danger />:<Trash2 size={15}/>} {remove.isPending&&!remove.variables?.id?'Deleting…':'Delete all'}</button></div>
      <ul className={cn("rf-invite-collection", view === "cards" && "rf-invite-grid")}>
        {visible.slice(0,requestedPagination.limit).map(row=>{
          const option = options.find(o=>o.id===row.status)||options[0];
          const StatusIcon=option.icon;
          const person=incoming?row.requester:row.owner;
          const busy=decision.isPending&&decision.variables?.id===row.id;
          const action=decision.variables?.action;
          const canApprove=row.already_member||row.project?.join_requests_allowed!==false;
          return <InvitationEntry key={row.id} view={view} title={row.project?.title||'Project'}
            subtitle={[row.project?.project_code,(incoming?'Requested by: ':'Owner: ')+(person?.full_name||'Student')].filter(Boolean).join(' · ')}
            tone={option.tone} date={row.created_at ? formatDate(row.created_at) : null}
            badge={<span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',BADGE_TONE[option.tone])}><StatusIcon size={13} className={ICON_TONE[option.tone]}/>{option.label}</span>}
            details={<div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs sm:text-sm"><span className={cn('flex items-center gap-1.5',muted)}><UserRound size={14} className={ICON_TONE.sky}/>{incoming?'Requested by':'Project owner'}</span><span className="break-words font-semibold">{person?.full_name||'Student'}</span></div>
                  {incoming&&(person?.registration_number||person?.roll_number)&&<p className={cn('text-xs sm:text-right',muted)}>{[person.registration_number,person.roll_number,person.branch].filter(Boolean).join(' · ')}</p>}
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs sm:text-sm"><span className={cn('flex items-center gap-1.5',muted)}><CalendarDays size={14} className={ICON_TONE.amber}/>Requested on</span><span>{sentDate(row.created_at)}</span></div>
                  {row.responded_at&&<div className="flex flex-wrap items-center justify-between gap-1 text-xs sm:text-sm"><span className={cn("inline-flex items-center gap-1.5",muted)}><StatusIcon size={14} className={ICON_TONE[option.tone]}/>Responded on</span><span>{sentDate(row.responded_at)}</span></div>}
                  {row.status==='pending'&&<p className={cn('text-xs',muted)}>{row.already_member?'Student is already a team member. Approve to resolve this request.':incoming?(canApprove?'Student is waiting for your decision.':'Project is currently closed to new members.'):'Waiting for the project owner to respond.'}</p>}
                </div>} actions={<>{incoming&&row.status==='pending'&&<>
                <button type="button" disabled={remove.isPending||decision.isPending||!canApprove||Boolean(query.error)} aria-busy={busy&&action==='approve'} onClick={()=>decision.mutate({id:row.id,action:'approve'})} className={cn(successButton,'min-h-11 px-4')}>{busy&&action==='approve'?<RabbitBusy success />:<Check size={15}/>} {busy&&action==='approve'?'Approving…':'Approve'}</button>
                <button type="button" disabled={remove.isPending||decision.isPending||row.already_member||Boolean(query.error)} aria-busy={busy&&action==='reject'} onClick={()=>decision.mutate({id:row.id,action:'reject'})} className={cn(dangerButton,'min-h-11 px-4')}>{busy&&action==='reject'?<RabbitBusy danger />:<X size={15}/>} {busy&&action==='reject'?'Rejecting…':'Reject'}</button>
              </>}
              {(incoming||row.status==='approved'&&row.already_member)&&<Link to={'/app/projects/'+encodeURIComponent(row.project_id)} className={cn(primaryButton,'min-h-11 whitespace-nowrap px-4')}>Open project <ExternalLink size={13}/></Link>}
              <button type="button" className={cn(dangerButton,'rf-item-delete min-h-11 whitespace-nowrap px-4',remove.isPending&&remove.variables?.id===row.id&&'disabled:opacity-100 disabled:cursor-wait')} disabled={remove.isPending||decision.isPending||Boolean(query.error)} aria-busy={remove.isPending&&remove.variables?.id===row.id} aria-label={remove.isPending&&remove.variables?.id===row.id?'Deleting request':'Delete request'} onClick={()=>remove.mutate({direction,id:row.id})}>{remove.isPending&&remove.variables?.id===row.id?<RabbitBusy danger />:<Trash2 size={15}/>} <span className="rf-action-label">{remove.isPending&&remove.variables?.id===row.id?'Deleting…':'Delete'}</span></button></>}/>;

        })}
      </ul>
      <InvitePagination pagination={requestedPagination} noun="requests"/>
      {!visible.length&&<div className={cn(card,'border-dashed px-5 py-8 text-center')}><span className={cn(iconBox,'mx-auto h-12 w-12')}><InvitationIcon size={21} className={READ_ICON_TONE}/></span><h3 className="mt-3 text-sm font-bold">{items.length?'No matching requests':incoming?'No incoming requests':'No join requests sent'}</h3><p className={cn('mt-1 text-xs',muted)}>{items.length?'Try another search or filter.':incoming?'Requests from students will appear here.':'Use a project code to request access.'}</p>{items.length>0&&<button type="button" className={cn(secondaryButton,'mt-3')} onClick={clear}>Clear filters</button>}</div>}
    </>}
  </section>;
}

export default function InvitationsPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const location = useLocation();
  const [inboxMode,setInboxMode] = useState(() => new URLSearchParams(location.search).get('tab') === 'requested' ? 'requested' : 'received');
  useEffect(() => { if (new URLSearchParams(location.search).get('tab') === 'requested') setInboxMode('requested'); }, [location.search, location.key]);
  const pageRef = useRef(null);
  const [view,onView] = useInvitationView();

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

  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState(null);
  const [deletingAllActive, setDeletingAllActive] = useState(false);
  const filterRef = useRef(null);
  useEffect(() => {
    if (!filterDrawerOpen) return undefined;
    const outside = event => { if (!filterRef.current?.contains(event.target)) setFilterDrawerOpen(false); };
    const escape = event => { if (event.key === 'Escape') setFilterDrawerOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [filterDrawerOpen]);

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['invitations'],
    queryFn: api.listMyInvitations,
    staleTime: 30_000,
    refetchInterval: false,
  });

  // Same key and response shape as AppLayout and NotificationsPage. Reuse their
  // cache, no new periodic fetch. On the existing global refresh the badge
  // updates automatically, including notifications unrelated to invitations.
  const notificationQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
    staleTime: 60_000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });
  const joinRequests = useProjectJoinRequests(user?.id, notificationQuery.data?.notifications);
  const pendingRequests = joinRequests.received.filter(row => row.status === "pending").length;
  const sentQuery = useQuery({
    queryKey: ['sent-project-invitations',user?.id],
    queryFn: async () => {
      const { data,error } = await supabase.rpc('rf_list_sent_project_invitations');
      if (error) throw new Error(error.message);
      if (!Array.isArray(data)) throw new Error('Unexpected sent invitations response.');
      return data;
    },
    enabled: Boolean(user?.id),
    staleTime: 60_000,
    refetchOnMount: 'always',
    refetchInterval: false,
    retry: 1,
  });
  const sentInvitations = Array.isArray(sentQuery.data) ? sentQuery.data : [];
  const clearSentMutation = useMutation({
    mutationFn: async ({projectId, all, ownerId}) => {
      if (!ownerId || ownerId !== user?.id) throw new Error('Authentication required.');
      if (all !== true && !projectId) throw new Error('Project is required.');
      const {data,error} = all === true
        ? await supabase.rpc('rf_hide_sent_project_invitations', {p_invitation_id:null,p_clear_all:true})
        : await supabase.rpc('rf_hide_sent_project_group', {p_project_id:projectId});
      if (error) throw new Error(error.message);
      if (!Array.isArray(data?.invitations)) throw new Error('Unexpected sent invitation response. Refresh to check the result.');
      return data;
    },
    onMutate: ({ownerId}) => queryClient.cancelQueries({queryKey:['sent-project-invitations',ownerId],exact:true}),
    onSuccess: async (result, selection) => {
      const key=['sent-project-invitations',selection.ownerId];
      await queryClient.cancelQueries({queryKey:key,exact:true});
      queryClient.setQueryData(key,result.invitations);
      toast.success(result.removed_count ? `${result.removed_count} invitation${result.removed_count===1?'':'s'} removed from your sent history.` : 'No matching invitations remained.');
    },
    onError: error => toast.error(error?.message || 'Could not delete sent invitations.'),
  });
  function deleteSent(projectId) {
    if (!user?.id || clearSentMutation.isPending || !projectId) return;
    clearSentMutation.mutate({projectId,all:false,ownerId:user.id});
  }
  const previousSentNotice = useRef(null);
  useEffect(() => {
    if (!user?.id || !notificationQuery.data) return;
    const next = sentNoticeSignatures(notificationQuery.data);
    const previous = previousSentNotice.current;
    previousSentNotice.current = { userId:user.id, signatures:next };
    if (!previous || previous.userId !== user.id) return;
    if ([...next].some(sig => !previous.signatures.has(sig))) {
      queryClient.invalidateQueries({ queryKey:['sent-project-invitations',user.id], exact:true }, { cancelRefetch:false });
    }
  },[user?.id,notificationQuery.data,queryClient]);


  // Refresh invitation data only when an incoming actionable notification is
  // new or its status/expiry changed; unrelated notifications and read flags
  // must not cause an invitation request. Clearing an inbox does not recreate it.
  const previousInvitationNotices = useRef(null);
  useEffect(() => {
    if (!notificationQuery.data) return;
    const next = invitationNotificationIndex(notificationQuery.data);
    const previous = previousInvitationNotices.current;
    previousInvitationNotices.current = next;
    const cached = queryClient.getQueryData(['invitations']);
    if (Array.isArray(cached?.invitations) && invitationNotificationChanged(previous, next, cached.invitations)) {
      queryClient.invalidateQueries({ queryKey: ['invitations'], exact: true }, { cancelRefetch: false });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard-invitations'], refetchType: 'none' });
    }
  }, [notificationQuery.data, queryClient]);

  const invitations = useMemo(
    () => (Array.isArray(data?.invitations) ? data.invitations : []),
    [data],
  );

  const counts = useMemo(() => {
    const result = { all: invitations.length, pending: 0, accepted: 0, declined: 0, expired: 0, cancelled: 0 };
    for (const item of invitations) {
      const status = effectiveInvitationStatus(item);
      if (status === 'revoked') result.cancelled++;
      else if (status !== 'all' && Object.prototype.hasOwnProperty.call(result, status)) result[status]++;
    }
    return result;
  }, [invitations, notificationQuery.dataUpdatedAt]);

  const refreshing = notificationQuery.isFetching || (inboxMode === 'requested' ? joinRequests.query.isFetching : inboxMode === 'sent' ? sentQuery.isFetching : isFetching);
  async function refresh() {
    const [result, notices] = await Promise.all([
      inboxMode === 'requested' ? joinRequests.query.refetch({ cancelRefetch:false }) : inboxMode === 'sent' ? sentQuery.refetch({ cancelRefetch:false }) : refetch({ cancelRefetch:false }),
      notificationQuery.refetch({ cancelRefetch:false }),
    ]);
    if (result.isError || notices.isError) toast.error(result.error?.message || notices.error?.message || 'Could not refresh invitations.');
  }

  function patchInvitationInbox(transform) {
    queryClient.setQueryData(['invitations'], old => Array.isArray(old?.invitations)
      ? { ...old, invitations: transform(old.invitations) } : old);
  }
  function patchInvitationResponse(id, response, status) {
    patchInvitationInbox(list => list.map(item => String(item.id) === String(id)
      ? { ...item, ...(response?.invitation || {}), status, is_expired: false,
          project: response?.invitation?.project || item.project,
          inviter: response?.invitation?.inviter || item.inviter } : item));
  }

  const clearInboxMutation = useMutation({
    mutationFn: async ({ id }) => {
      if (typeof api.clearMyInvitationInbox !== 'function') {
        throw new Error('The loaded API client is missing clearMyInvitationInbox.');
      }
      return api.clearMyInvitationInbox(id);
    },
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ['invitations'], exact: true });
      if (id) {
        setDeletingItemId(id);
      } else {
        setDeletingAllActive(true);
      }
    },
    onSettled: (_data, _err, variables) => {
      if (variables?.id) {
        setDeletingItemId(null);
      } else {
        setDeletingAllActive(false);
      }
    },
    onSuccess: async (result, selection) => {
      const count = result?.cleared_count;
      patchInvitationInbox(list => selection?.id ? list.filter(item => String(item.id) !== String(selection.id)) : []);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['invitations'], refetchType: 'none' }),
        queryClient.invalidateQueries({ queryKey: ['student-dashboard-invitations'] }),
      ]);
      if (!selection?.id) {
        setActiveFilter('all');
        setSearch('');
      }
      toast.success(
        count
          ? `${count} ${count === 1 ? 'invitation' : 'invitations'} removed from your inbox.`
          : 'No matching invitations remained in your inbox.',
      );
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to delete invitation.');
    },
  });

  function updateNotificationResponse(invitationId, status) {
    queryClient.setQueryData(['notifications'], (data) => {
      if (!Array.isArray(data?.notifications)) return data;
      return { ...data, notifications: data.notifications.map((item) =>
        item.type === 'invitation' && String(item.metadata?.invitation_id) === String(invitationId)
          ? { ...item, metadata: { ...item.metadata, invitation_status: status } } : item
      ) };
    });
  }

  const acceptMutation = useMutation({
    mutationFn: (invitationId) => api.acceptInvitation(invitationId),
    onMutate: () => queryClient.cancelQueries({ queryKey: ['invitations'], exact: true }),
    onSuccess: async (response, invitationId) => {
      patchInvitationResponse(invitationId, response, 'accepted');
      updateNotificationResponse(invitationId, 'accepted');
      toast.success('Invitation accepted successfully');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['invitations'], refetchType: 'none' }),
        queryClient.invalidateQueries({ queryKey: ['student-dashboard-invitations'] }),
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['my-projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project-members'] }),
      ]);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to accept invitation');
    },
  });

  const declineMutation = useMutation({
    mutationFn: (invitationId) => api.declineInvitation(invitationId),
    onMutate: () => queryClient.cancelQueries({ queryKey: ['invitations'], exact: true }),
    onSuccess: async (response, invitationId) => {
      patchInvitationResponse(invitationId, response, 'declined');
      updateNotificationResponse(invitationId, 'declined');
      toast.success('Invitation declined');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['invitations'], refetchType: 'none' }),
        queryClient.invalidateQueries({ queryKey: ['student-dashboard-invitations'] }),
      ]);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to decline invitation');
    },
  });

  const filteredInvitations = useMemo(() => {
    const term = search.trim().toLowerCase();

    return invitations.filter((invitation) => {
      const status = effectiveInvitationStatus(invitation);
      const matchesStatus = activeFilter === 'all' || status === activeFilter ||
        (activeFilter === 'cancelled' && status === 'revoked');

      const matchesSearch =
        !term ||
        (invitation.project?.title || '').toLowerCase().includes(term) ||
        (invitation.inviter?.full_name || '').toLowerCase().includes(term) ||
        (invitation.message || '').toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [invitations, activeFilter, search, notificationQuery.dataUpdatedAt]);
  const receivedPagination = useInvitePagination(filteredInvitations.length,JSON.stringify([user?.id,inboxMode,activeFilter,search.trim().toLowerCase()]));

  const isResponding =
    acceptMutation.isPending ||
    declineMutation.isPending ||
    clearInboxMutation.isPending;

  const hasError = Boolean(error) && !data;

  const filterOptions = [
    { id: 'all', label: 'All statuses', count: counts.all, icon: InvitationIcon, tone: 'sky' },
    { id: 'pending', label: 'Pending', count: counts.pending, icon: PendingIcon, tone: 'amber' },
    { id: 'accepted', label: 'Accepted', count: counts.accepted, icon: CheckCircle2, tone: 'emerald' },
    { id: 'declined', label: 'Declined', count: counts.declined, icon: DeclinedIcon, tone: 'red' },
    { id: 'expired', label: 'Expired', count: counts.expired, icon: CalendarDays, tone: 'amber' },
    { id: 'cancelled', label: 'Cancelled', count: counts.cancelled, icon: X, tone: 'red' },
  ];

  const pageLoading = inboxMode === 'received' ? isLoading : inboxMode === 'sent' ? sentQuery.isLoading : joinRequests.query.isLoading;

  const activeFilterOption =
    filterOptions.find((opt) => opt.id === activeFilter) || filterOptions[0];

  return (
    <div
      ref={pageRef}
      data-loading={pageLoading}
      className="invitations-page w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10"
    >
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Invitations', icon: InvitationIcon }]} />
      </div>

      {!pageLoading && <>
      {/* Header Section */}
      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'relative h-11 w-11')}>
              <InvitationIcon
                aria-hidden="true"
                size={19}
                className={counts.pending + pendingRequests > 0 ? ICON_TONE.amber : ICON_TONE.slate}
              />
              {counts.pending + pendingRequests > 0 && <span aria-label={(counts.pending + pendingRequests) + ' pending invitations and requests'} className="absolute -right-1 -top-1 inline-flex min-h-[19px] min-w-[19px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none tabular-nums text-white ring-2 ring-white dark:bg-red-500 dark:ring-zinc-900">{formatCount(counts.pending + pendingRequests)}</span>}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                  Invitations
                </h1>
                {!isLoading && !hasError && counts.pending > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" aria-live="polite">
                    <Circle size={6} className={ICON_TONE.red} />
                    <span>{counts.pending} pending</span>
                  </span>
                )}
              </div>

              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                Manage received and sent invitations, and approve project join requests.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">

            <button
              type="button"
              onClick={refresh}
              disabled={refreshing || isResponding || clearSentMutation.isPending || joinRequests.decision.isPending}
              aria-busy={refreshing}
              className={cn(secondaryButton, 'min-h-11 w-full whitespace-nowrap px-3.5 sm:w-auto sm:min-w-[145px]', refreshing && 'disabled:opacity-100 disabled:cursor-wait', inboxMode==='requested' && 'col-span-2')}
            >
              <RefreshGlyph busy={refreshing} />
              <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
            </button>

            {inboxMode === 'received' && <button
              type="button"
              onClick={() => clearInboxMutation.mutate({})}
              disabled={!invitations.length || hasError || isFetching || isResponding}
              aria-busy={deletingAllActive}
              className={cn(dangerButton, 'min-h-11 w-full px-3.5 sm:w-auto sm:min-w-[126px]',deletingAllActive && 'disabled:opacity-100 disabled:cursor-wait')}
            >
              {deletingAllActive ? (
                <RabbitBusy danger />
              ) : (
                <Trash2 size={15} className={ICON_TONE.red} />
              )}
              <span>{deletingAllActive ? 'Deleting...' : 'Delete all'}</span>
            </button>}
            {inboxMode === 'sent' && <button type="button" onClick={()=>{if(user?.id && !clearSentMutation.isPending) clearSentMutation.mutate({all:true,ownerId:user.id});}}
              disabled={!user?.id || !sentInvitations.length || sentQuery.isFetching || clearSentMutation.isPending}
              aria-busy={clearSentMutation.isPending && clearSentMutation.variables?.all}
              className={cn(dangerButton,'min-h-11 w-full px-3.5 sm:w-auto sm:min-w-[126px]',clearSentMutation.isPending && clearSentMutation.variables?.all && 'disabled:opacity-100 disabled:cursor-wait')}>
              {clearSentMutation.isPending && clearSentMutation.variables?.all ? <RabbitBusy danger /> : <Trash2 size={15} className={ICON_TONE.red}/>}
              <span>{clearSentMutation.isPending && clearSentMutation.variables?.all ? 'Deleting…' : 'Delete all'}</span>
            </button>}
          </div>
        </div>
      </section>

      <div className="flex min-w-0 items-center" role="group" aria-label="Invitation direction">
        <div className="inline-flex w-full min-w-0 items-center gap-1 rounded-full border border-zinc-200 bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:w-auto">
          {[
            {id:'received',label:'Received',count:counts.all,icon:InvitationIcon},
            {id:'sent',label:'Sent',count:sentQuery.data ? sentInvitations.length : null,icon:ExternalLink},
            {id:'requested',label:'Requested',count:joinRequests.query.data ? pendingRequests || joinRequests.received.length + joinRequests.sent.length : null,icon:UserRound},
          ].map(tab => {
            const TabIcon = tab.icon;
            const selected = inboxMode===tab.id;
            return <button key={tab.id} type="button" aria-pressed={selected}
              onClick={()=>{setInboxMode(tab.id);setFilterDrawerOpen(false);}}
              className={cn('flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1 rounded-full px-1.5 text-xs font-semibold transition-colors sm:flex-none sm:gap-1.5 sm:px-5 sm:text-sm',selected?'bg-[#3D5875] text-white dark:bg-[#4B6582]':'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800')}>
              <TabIcon size={16} className={cn('hidden sm:inline-flex',selected?'text-white':READ_ICON_TONE)}/>
              <span>{tab.label}</span>
              {tab.count!==null && <span className={cn('inline-flex min-h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums',tab.id==='requested'&&pendingRequests?'bg-red-600 text-white':selected?'bg-white/20 text-white':'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400')}>{formatCount(tab.count)}</span>}
            </button>;
          })}
        </div>
      </div>
      </>}
      {inboxMode==='requested' ? <RequestedPanel requests={joinRequests} refresh={refresh} fetching={refreshing} initialDirection={new URLSearchParams(location.search).get('direction')} view={view} onView={onView}/> : inboxMode==='sent' ? <>
        <SentInvitationsPanel items={sentInvitations} loading={sentQuery.isLoading} error={sentQuery.error} onRefresh={refresh} fetching={refreshing} onDelete={deleteSent} deleting={clearSentMutation.isPending} deletingProjectId={clearSentMutation.variables?.projectId} view={view} onView={onView}/>
      </> : <>
      {!isLoading && <InboxMetricStrip label="Invitation summary" selected={activeFilter} onSelect={(id) => {
        setActiveFilter(id);
        requestAnimationFrame(() => {
          const target = pageRef.current?.querySelector('#invitations-results');
          target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        });
      }} ready={!isLoading && !hasError} items={[
        { id: 'all', label: 'All invitations', value: counts.all, icon: InvitationIcon, tone: 'sky' },
        { id: 'pending', label: 'Pending', value: counts.pending, icon: PendingIcon, tone: 'amber' },
        { id: 'accepted', label: 'Accepted', value: counts.accepted, icon: CheckCircle2, tone: 'emerald' },
        { id: 'declined', label: 'Declined', value: counts.declined, icon: DeclinedIcon, tone: 'red' },
        { id: 'expired', label: 'Expired', value: counts.expired, icon: CalendarDays, tone: 'amber' },
      ]}/>}

      {/* Loading */}
      {isLoading && <InvitationLoading />}

      {error && data && <p role="status" className="px-2 text-xs text-amber-700 dark:text-amber-300">Refresh failed. Showing your last loaded invitations.</p>}

      {/* Error */}
      {!isLoading && hasError && (
        <section
          className={cn(
            card,
            'flex flex-col items-center px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-14 w-14')}>
            <AlertCircle size={24} className={ICON_TONE.red} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
            Unable to load invitations
          </h2>
          <p className={cn('mt-2 max-w-md break-words text-sm leading-6', muted)}>
            {error?.message ||
              'Something went wrong while fetching your invitations.'}
          </p>
          <button
            type="button"
            onClick={refresh}
            disabled={isFetching}
            className={cn(primaryButton, 'mt-5')}
          >
            <RefreshGlyph busy={refreshing} />
            <span>Try again</span>
          </button>
        </section>
      )}

      {/* Empty state */}
      {!isLoading && !hasError && invitations.length === 0 && (
        <section id="invitations-results" style={{ scrollMarginTop: "6rem" }}
          className={cn(
            card,
            'flex min-h-72 flex-col items-center justify-center border-dashed px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-16 w-16')}>
            <InvitationIcon size={26} className={READ_ICON_TONE} />
          </div>
          <h2 className="mt-5 text-lg font-bold text-zinc-950 dark:text-white">
            No invitations yet
          </h2>
          <p className={cn('mt-2 max-w-sm text-sm leading-6', muted)}>
            When someone invites you to join a project, the invitation will
            appear here. You can review the project details before responding.
          </p>
          <button
            type="button"
            onClick={refresh}
            disabled={isFetching}
            className={cn(secondaryButton, 'mt-5')}
          >
            <RefreshGlyph busy={refreshing} />
            <span>Check again</span>
          </button>
        </section>
      )}

      {/* Search + Desktop Filter + Invitation List */}
      {!isLoading && !hasError && invitations.length > 0 && (
        <section className="space-y-4 sm:space-y-5">
          {/* Search Card: Mobile shows ONLY simple search input; Tablet/Desktop shows search + Filter button & clean drawer */}
          <div ref={filterRef} className={cn(card, 'relative z-20 p-3 sm:px-4 sm:py-3')}>
            <div className="flex items-center gap-2.5">
              <div className="relative min-w-0 flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-500 dark:text-zinc-400">
                  <Search size={16} className={search.trim() ? ICON_TONE.sky : READ_ICON_TONE} />
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search invitations..."
                  aria-label="Search invitations"
                  className="profile-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-9 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm"
                />
                {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute inset-y-0 right-2 my-auto flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400"><X size={14}/></button>}
              </div>

              <button
                type="button"
                onClick={() => setFilterDrawerOpen((prev) => !prev)}
                aria-expanded={filterDrawerOpen}
                aria-controls="invitations-filter-panel"
                className={cn(
                  secondaryButton,
                  'shrink-0 gap-1.5 px-2.5 sm:px-4',
                  (filterDrawerOpen || activeFilter !== 'all') &&
                    'border-zinc-400 bg-zinc-100 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white',
                )}
              >
                <FilterIcon size={15} className={ICON_TONE.slate} />
                <span>Filter</span>
                <ChevronDown
                  size={14}
                  className={cn(
                    'transition-transform duration-200',
                    filterDrawerOpen && 'rotate-180',
                  )}
                />
              </button>
              <InviteViewSwitch view={view} onView={onView}/>
            </div>

            {activeFilter !== 'all' && (
              <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs">
                <span className={muted}>
                  Active filter:{' '}
                  <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {activeFilterOption.label}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="font-semibold text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
                >
                  Clear filter
                </button>
              </div>
            )}

            {filterDrawerOpen && (
              <div id="invitations-filter-panel" role="group" aria-label="Filter by status"
                className="invitation-filter-popup absolute right-3 top-full z-30 mt-1.5 w-64 max-w-[calc(100vw_-_2.75rem)] rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:right-4 md:right-[7rem] lg:right-[10rem]">
                <div className="mb-1 flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Filter by status</span>
                  <button type="button" onClick={() => setFilterDrawerOpen(false)} aria-label="Close filter options" className="inline-flex h-8 w-8 items-center justify-center text-zinc-500 dark:text-zinc-400"><X size={14}/></button>
                </div>
                <div className="invitation-filter-options max-h-80 space-y-0.5 overflow-y-auto">
                  {filterOptions.map(option => {
                    const selected = activeFilter === option.id;
                    const OptionIcon = option.icon;
                    return <button key={option.id} type="button" aria-pressed={selected}
                      onClick={() => {setActiveFilter(option.id);setFilterDrawerOpen(false);}}
                      className={cn('flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-2.5 py-1.5 text-left text-sm font-medium sm:min-h-10',
                        selected ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70')}>
                      <OptionIcon size={16} className={option.count ? ICON_TONE[option.tone] : READ_ICON_TONE}/>
                      <span className="flex-1">{option.label}</span>
                      <span className={cn('tabular-nums', option.id === 'pending' && option.count ? 'font-bold text-rose-600 dark:text-rose-400' : muted)}>{option.count}</span>
                      <span className="inline-flex w-4 justify-center">{selected && <Check size={13} className={ICON_TONE.emerald}/>}</span>
                    </button>;
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section Heading */}
          <div id="invitations-results" style={{ scrollMarginTop: "6rem" }} className="flex items-center justify-between gap-3 px-0.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className={cn(iconBox, 'h-9 w-9')}>
                <InvitationIcon
                  size={16}
                  className={counts.pending > 0 ? ICON_TONE.amber : READ_ICON_TONE}
                />
              </span>
              <h2 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                Received invitations
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-zinc-200">
              <InvitationIcon
                size={13}
                className={counts.pending > 0 ? ICON_TONE.amber : READ_ICON_TONE}
              />
              <span>
                {filteredInvitations.length}{' '}
                {filteredInvitations.length === 1 ? 'item' : 'items'}
              </span>
            </span>
          </div>

          {/* No filter matches */}
          {filteredInvitations.length === 0 ? (
            <div
              className={cn(
                card,
                'flex flex-col items-center justify-center border-dashed px-5 py-10 text-center',
              )}
            >
              <div className={cn(iconBox, 'h-12 w-12')}>
                <Search size={20} className={READ_ICON_TONE} />
              </div>
              <p className="mt-3 text-sm font-bold text-zinc-950 dark:text-white">
                No matching invitations
              </p>
              <p className={cn('mt-1 max-w-xs text-xs leading-5', muted)}>
                Try another search term or select a different status.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveFilter('all');
                }}
                className={cn(secondaryButton, 'mt-4 min-h-9 text-xs')}
              >
                <X size={14} />
                <span>Clear filters</span>
              </button>
            </div>
          ) : (
            <>
            <ul className={cn("rf-invite-collection", view === "cards" && "rf-invite-grid")}>
              {filteredInvitations.slice(0,receivedPagination.limit).map((invitation) => {
                const currentStatus = effectiveInvitationStatus(invitation);
                const isPending = currentStatus === 'pending';
                const status = getInvitationStatus(currentStatus);
                const StatusIcon = status.icon;
                const inviterName = invitation.inviter?.full_name || 'Name unavailable';

                const isAccepting =
                  acceptMutation.isPending &&
                  acceptMutation.variables === invitation.id;

                const isDeclining =
                  declineMutation.isPending &&
                  declineMutation.variables === invitation.id;

                const isDeletingItem =
                  clearInboxMutation.isPending && deletingItemId === invitation.id;

                const mainIconClass = getStatusIconClass(isPending, 'amber');
                const statusIconClass = ICON_TONE[status.tone] || READ_ICON_TONE;

                return <InvitationEntry key={invitation.id} view={view}
                  title={invitation.project?.title || 'Untitled project'}
                  subtitle={[invitation.project?.project_code, "Invited by "+inviterName].filter(Boolean).join(" · ")}
                  tone={status.tone} date={invitation.created_at ? formatDate(invitation.created_at) : null}
                  badge={<span className={cn('inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', BADGE_TONE[status.tone] || BADGE_TONE.slate)}><StatusIcon size={13} className={statusIconClass}/>{status.label}</span>}
                  details={<><dl className="min-w-0 divide-y divide-zinc-200/70 dark:divide-zinc-800">
                          <SentDetailRow icon={ProjectCodeIcon} label="Project code" value={invitation.project?.project_code} tone="violet"/>
                          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-2 py-2 text-xs sm:text-sm">
                            <dt className={cn('flex min-w-0 items-center gap-2', muted)}><UserRound size={15} className={invitation.inviter?.full_name ? ICON_TONE.sky : READ_ICON_TONE}/>Invited by</dt>
                            <dd className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-200">{inviterName}</dd>
                          </div>
                          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-2 py-2 text-xs sm:text-sm">
                            <dt className={cn('flex min-w-0 items-center gap-2', muted)}><CalendarDays size={15} className={invitation.created_at ? ICON_TONE.amber : READ_ICON_TONE}/>Invitation date</dt>
                            <dd className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-200">{invitation.created_at ? formatDate(invitation.created_at) : 'Not specified'}</dd>
                          </div>
                          {invitation.expires_at && (isPending || currentStatus === 'expired') && (
                            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-2 py-2 text-xs sm:text-sm">
                              <dt className={cn('flex min-w-0 items-center gap-2', muted)}><PendingIcon size={15} className={ICON_TONE.amber}/>Expires</dt>
                              <dd className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-200">{formatDate(invitation.expires_at)}</dd>
                            </div>
                          )}
                        </dl>

                        {/* Message */}
                        {invitation.message && (
                          <div className="mt-3 border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
                            <div className="flex items-center gap-2">
                              <MessageSquareText
                                size={15}
                                className={mainIconClass}
                              />
                              <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                Message from inviter
                              </p>
                            </div>

                            <p
                              className={cn(
                                'mt-1.5 whitespace-pre-wrap break-words text-xs leading-5 sm:text-sm sm:leading-6',
                                muted,
                              )}
                            >
                              {invitation.message}
                            </p>
                          </div>
                        )}

                        {/* Status note */}
                        {isPending && (
                          <p className={cn('mt-3 text-xs leading-5', muted)}>
                            Review this invitation and choose whether to join the
                            project team.
                          </p>
                        )}

                        {currentStatus === 'accepted' && (
                          <p className={cn('mt-3 flex items-center gap-2 text-xs font-medium', muted)}>
                            <CheckCircle2 size={14} className={ICON_TONE.emerald} />
                            <span>You accepted this invitation.</span>
                          </p>
                        )}

                        {currentStatus === 'declined' && (
                          <p className={cn('mt-3 flex items-center gap-2 text-xs', muted)}>
                            <DeclinedIcon size={14} className={ICON_TONE.red} />
                            <span>You declined this invitation.</span>
                          </p>
                        )}

                        {currentStatus === 'expired' && (
                          <p className={cn('mt-3 flex items-center gap-2 text-xs', muted)}><CalendarDays size={14} className={ICON_TONE.amber}/>This invitation has expired.</p>
                        )}</>}
                  actions={<>{isPending && (
                            <>
                              <button
                                type="button"
                                disabled={isResponding} aria-busy={isAccepting}
                                onClick={() => acceptMutation.mutate(invitation.id)}
                                className={cn(successButton, 'min-h-11 px-4 py-1.5', isAccepting && 'disabled:opacity-100 disabled:cursor-wait')}
                              >
                                {isAccepting ? (
                                  <RabbitBusy success />
                                ) : (
                                  <Check size={14} />
                                )}
                                <span>
                                  {isAccepting ? 'Accepting...' : 'Accept'}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={isResponding} aria-busy={isDeclining}
                                onClick={() => declineMutation.mutate(invitation.id)}
                                className={cn(dangerButton, 'min-h-11 px-4 py-1.5', isDeclining && 'disabled:opacity-100 disabled:cursor-wait')}
                              >
                                {isDeclining ? (
                                  <RabbitBusy danger />
                                ) : (
                                  <X size={14} />
                                )}
                                <span>{isDeclining ? 'Declining...' : 'Decline'}</span>
                              </button>
                            </>
                          )}

                          {currentStatus === 'accepted' && invitation.project?.id && (
                            <Link
                              to={`/app/projects/${invitation.project.id}`}
                              className={cn(primaryButton, 'min-h-11 px-4 py-1.5')}
                            >
                              <span>Open project</span>
                              <ExternalLink size={13} />
                            </Link>
                          )}

                          <button
                            type="button"
                            disabled={isResponding || !invitation.id}
                            aria-busy={isDeletingItem} aria-label={isDeletingItem ? "Deleting invitation" : "Delete invitation"}
                            onClick={() =>
                              clearInboxMutation.mutate({ id: invitation.id })
                            }
                            className={cn(dangerButton, 'rf-item-delete min-h-11 px-4',isDeletingItem && 'disabled:opacity-100 disabled:cursor-wait')}
                          >
                            {isDeletingItem ? (
                              <RabbitBusy danger />
                            ) : (
                              <Trash2 size={14} className={ICON_TONE.red} />
                            )}
                            <span className="rf-action-label">{isDeletingItem ? 'Deleting...' : 'Delete'}</span>
                          </button></>}
                />;

              })}
            </ul>
            <InvitePagination pagination={receivedPagination} noun="invitations"/>
            </>
          )}
        </section>
      )}
      </>}
    </div>
  );
}
