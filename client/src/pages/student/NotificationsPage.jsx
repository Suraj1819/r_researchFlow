import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { useProjectJoinRequests, joinRequestEvent, joinRequestStatus } from '../../lib/projectJoinRequests';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import RunningRabbit from '../../components/ui/RunningRabbit';

/* -------------------------------------------------------
   Styles (Matched to ProfilePage Matte-Gray Rounded System)
------------------------------------------------------- */

const layoutStyles = `
  /* Direct image display; selectors also cover the profile-photo portal. */
  .rf-notification-glyph > .rf-notification-png {
    filter: var(--rf-notification-image-tone, grayscale(1) contrast(.65) brightness(1.15));
  }
  .dark .rf-notification-glyph > .rf-notification-png {
    filter: var(--rf-notification-image-tone, grayscale(1) contrast(.65) brightness(1.9));
  }
  .rf-notification-tone-empty { --rf-notification-image-tone: grayscale(1) contrast(.65) brightness(1.6); }
  .dark .rf-notification-tone-empty { --rf-notification-image-tone: grayscale(1) contrast(.65) brightness(1.45); }
  .rf-notification-tone-sky { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.2) hue-rotate(157deg); }
  .rf-notification-tone-indigo { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(193deg); }
  .rf-notification-tone-emerald { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg); }
  .rf-notification-tone-amber { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(355deg); }
  .rf-notification-tone-orange { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(350deg); }
  .rf-notification-tone-rose { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg); }
  .dark .rf-notification-tone-sky { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(157deg) brightness(1.75); }
  .dark .rf-notification-tone-indigo { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(193deg) brightness(1.8); }
  .dark .rf-notification-tone-emerald { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65); }
  .dark .rf-notification-tone-amber { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.4) hue-rotate(355deg) brightness(1.5); }
  .dark .rf-notification-tone-orange { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(350deg) brightness(1.55); }
  .dark .rf-notification-tone-rose { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75); }
  .text-white > .rf-notification-glyph > .rf-notification-png,
  .dark .text-white > .rf-notification-glyph > .rf-notification-png {
    filter: brightness(0) invert(1);
  }

  .notifications-page .text-emerald-700 > .rf-notification-glyph,
  .notifications-page .text-emerald-300 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg);
  }
  .notifications-page .text-rose-700 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg);
  }
  .dark .notifications-page .text-emerald-700 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65);
  }
  .dark .notifications-page .text-rose-700 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75);
  }

  html {
    scroll-behavior: smooth;
    overscroll-behavior-y: none;
  }

  .notifications-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overscroll-behavior-y: contain;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .notifications-page .profile-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .notifications-page .profile-card { border-radius: 34px; }
  }
  .notifications-page .profile-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .notifications-page .profile-panel { border-radius: 30px; }
  }
  .notifications-page .profile-icon { border-radius: 9999px; }

  .notifications-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .profile-control) {
    border-radius: 9999px;
  }

  .notifications-page :is(button, a, select, input):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .notifications-page .inbox-metrics { display: none; }
  @media (min-width: 1024px) {
    .notifications-page .inbox-metrics { display: block; }
  }
  .notifications-page .inbox-metric-scroll {
    overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
  }
  .notifications-page .inbox-metric-scroll::-webkit-scrollbar { display: none; }
  .notifications-page .inbox-metric-track {
    display: grid; grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%; inline-size: max-content;
  }
  .notifications-page .inbox-metric-cell + .inbox-metric-cell { border-inline-start: 1px solid #e4e4e7; }
  .dark .notifications-page .inbox-metric-cell + .inbox-metric-cell { border-color: #3f3f46; }
  /* No mouse/touch selection tint or border; retain accessible keyboard focus. */
  .notifications-page .inbox-metric-button,
  .notifications-page .inbox-metric-button:hover,
  .notifications-page .inbox-metric-button:active,
  .notifications-page .inbox-metric-button[aria-pressed="true"] {
    background: transparent;
    border: 0;
    box-shadow: none;
    -webkit-tap-highlight-color: transparent;
  }
  .notifications-page .inbox-metric-button:focus:not(:focus-visible) {
    outline: none;
    box-shadow: none;
  }

  .notifications-page .inbox-item-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: .5rem;
  }
  .notifications-page .inbox-item-actions > * {
    min-height: 44px;
    flex: 0 0 auto;
    gap: .45rem;
    padding-inline: 1rem;
  }
  .notifications-page .inbox-item-actions .inbox-delete {
    min-width: 104px;
  }
  @media (min-width: 640px) {
    .notifications-page .inbox-item-actions { margin-inline-start: 3.75rem; }
  }
  @media (max-width: 639px) {
    .notifications-page {
      padding-block-end: max(5.75rem, calc(5rem + env(safe-area-inset-bottom, 0px)));
    }
    .notifications-page .inbox-item-actions {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin-inline-start: 0;
      gap: .5rem;
    }
    .notifications-page .inbox-item-actions > * {
      inline-size: 100%;
      min-width: 0;
      min-height: 44px;
      padding-inline: .55rem;
      gap: .35rem;
    }
    .notifications-page .inbox-item-actions .inbox-delete,
    .notifications-page .inbox-item-actions[data-action-count="1"] > :not(.inbox-delete) {
      grid-column: 1 / -1;
    }
  }
  .notifications-page .inbox-filter-popover {
    animation: rf-notification-filter-in .14s ease-out;
  }
  @media (max-width: 639px) {
    /* In-flow compact filter on Android: the page scrolls normally and the
       options cannot be clipped under the floating bottom navigation. */
    .notifications-page .inbox-filter-popover {
      position: static;
      inset: auto;
      inline-size: 100%;
      max-inline-size: none;
      margin-block-start: .75rem;
      box-shadow: none;
    }
    .notifications-page .inbox-filter-options {
      max-height: min(34vh, 240px);
      max-height: min(34dvh, 240px);
      overscroll-behavior-y: contain;
      -webkit-overflow-scrolling: touch;
    }
  }
  @keyframes rf-notification-filter-in {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @media (prefers-reduced-motion: reduce) {
    .notifications-page .inbox-filter-popover { animation: none; }
  }
  .notifications-page input[type="search"]::-webkit-search-cancel-button {
    -webkit-appearance: none;
    appearance: none;
  }
  .notifications-page .profile-field-with-icon {
    padding-inline-start: 2.75rem;
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons (ProfilePage Style)
------------------------------------------------------- */

const NOTIFICATION_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, style, ...props }) {
    const [status, setStatus] = useState('loading');
    const loaded = status === 'loaded';
    return (
      <span
        className={cn('rf-notification-glyph shrink-0', className)}
        aria-hidden="true"
        {...props}
        style={{ display: 'inline-grid', width: size, height: size, gridTemplate: '100% / 100%', verticalAlign: 'middle', ...style }}
      >
        {status !== 'error' && (
          <img
            className="rf-notification-png"
            src={`${NOTIFICATION_ICON_BASE}/${file}`}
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

const Activity = solidIcon('rf-activity.png', 'M3 12.5h4.2l2.3-7.2 4.1 13.4 2.7-6.2H21v-2h-5.9l-1.5 3.4L9.5 2.4 5.8 10.5H3v2Z');
const AlertCircle = solidIcon('rf-alert.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.05a1.1 1.1 0 0 0-2.2 0v4.4a1.1 1.1 0 0 0 2.2 0V7.3Zm-.1 9.55a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const Bell = solidIcon('rf-bell.png', 'M12 2a2.25 2.25 0 0 1 2.25 2.25v.28a6.75 6.75 0 0 1 4.5 6.37v3.35l1.95 2.45a1.1 1.1 0 0 1-.86 1.8H4.16a1.1 1.1 0 0 1-.86-1.8l1.95-2.45V10.9a6.75 6.75 0 0 1 4.5-6.37v-.28A2.25 2.25 0 0 1 12 2Zm-3 17.5h6a3 3 0 0 1-6 0Z');
const MeetingIcon = solidIcon('rf-video.png', 'M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z');
const Check = solidIcon('rf-check.png', 'M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const NotificationRead = solidIcon('rf-notification-read.png', 'M17.7 6.3a1.25 1.25 0 0 1 1.77 1.77l-8.4 8.4a1.25 1.25 0 0 1-1.77 0l-3.8-3.8a1.25 1.25 0 0 1 1.77-1.77l2.92 2.92 7.51-7.52Zm3.5 2.5a1.25 1.25 0 0 1 0 1.77l-8.4 8.4a1.25 1.25 0 0 1-1.77 0l-1.5-1.5a1.25 1.25 0 0 1 1.77-1.77l.61.61 7.52-7.51a1.25 1.25 0 0 1 1.77 0Z');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
// Status dots intentionally remain a CSS shape; no new asset is needed.
function Circle({ size = 16, className }) {
  return <span aria-hidden="true" className={cn('inline-block shrink-0 rounded-full bg-current', className)} style={{ width: size, height: size }} />;
}
const NotificationUnread = solidIcon('rf-notification-unread.png', 'M5 3.5h9.25a1 1 0 0 1 .85.47L18 8.8v9.45A2.75 2.75 0 0 1 15.25 21H5a2.75 2.75 0 0 1-2.75-2.75v-12A2.75 2.75 0 0 1 5 3.5Zm1.6 7.25a1 1 0 0 0 0 2h7.1a1 1 0 1 0 0-2H6.6Zm0 4.5a1 1 0 0 0 0 2h4.5a1 1 0 1 0 0-2H6.6ZM19.75 2.25a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5Z');
const Clock = solidIcon('rf-clock.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const ExternalLink = solidIcon('rf-arrow-up-right.png', 'M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const FilterIcon = solidIcon('rf-sliders.png', 'M3.75 5.25A1.25 1.25 0 0 1 5 4h14a1.25 1.25 0 0 1 .98 2.02L14.5 13v5.75a1.25 1.25 0 0 1-1.95 1.03l-2.5-1.67A1.25 1.25 0 0 1 9.5 17.07V13L4.02 6.02A1.25 1.25 0 0 1 3.75 5.25Z');
const FolderOpen = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const Inbox = solidIcon('rf-inbox.png', 'M4.75 3.5h14.5A2.25 2.25 0 0 1 21.5 5.75v12.5A2.25 2.25 0 0 1 19.25 20.5H4.75A2.25 2.25 0 0 1 2.5 18.25V5.75A2.25 2.25 0 0 1 4.75 3.5Zm.25 9.5v5.25h14V13h-3.6l-1.2 2.4a1 1 0 0 1-.9.55h-4.2a1 1 0 0 1-.9-.55L8.6 13H5Z');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const Search = solidIcon('rf-search.png', 'M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3Zm0 2.5a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Z');
const ProjectMeetings = solidIcon('rf-project-meetings.png', 'M5 3.5h5a2.4 2.4 0 0 1 1.7.7l1.7 1.7H19a2.75 2.75 0 0 1 2.75 2.75v9.1A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm3 6A1.5 1.5 0 0 0 6.5 11v5A1.5 1.5 0 0 0 8 17.5h5a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 13 9.5H8Zm7.5 2.6v2.8l2.8 1.7a.65.65 0 0 0 .95-.56v-5.08a.65.65 0 0 0-.95-.56l-2.8 1.7Z');
const Trash2 = solidIcon('rf-trash.png', 'M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const InvitationIcon = solidIcon('rf-invitation.png', 'M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z');
const Users = solidIcon('rf-submission-groups.png', 'M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const X = solidIcon('rf-close.png', 'M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');

/* -------------------------------------------------------
   Minimal Matte-Gray Tokens & Icon Tones
------------------------------------------------------- */

const card =
  'profile-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'profile-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const ICON_TONE = {
  sky: 'rf-notification-tone-sky text-sky-600 dark:text-sky-400',
  violet: 'rf-notification-tone-indigo text-indigo-600 dark:text-indigo-400',
  emerald: 'rf-notification-tone-emerald text-emerald-600 dark:text-emerald-400',
  amber: 'rf-notification-tone-amber text-amber-600 dark:text-amber-400',
  orange: 'rf-notification-tone-orange text-orange-600 dark:text-orange-400',
  red: 'rf-notification-tone-rose text-rose-600 dark:text-rose-400',
  rose: 'rf-notification-tone-rose text-rose-600 dark:text-rose-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
};

const READ_ICON_TONE = 'rf-notification-tone-empty text-zinc-500 dark:text-zinc-400';

function getNotificationIconClass(unread, tone) {
  return unread ? ICON_TONE[tone] || ICON_TONE.slate : READ_ICON_TONE;
}

const BADGE_TONE = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  slate: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
};

const buttonBase =
  'text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full profile-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#324a63] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577494]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 sm:px-4',
);

const dangerButton = cn(
  buttonBase,
  'border-0 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 sm:px-4',
);

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

// Central semantic mapping: metadata.event is the new server contract;
// type/title fallbacks keep older notifications working without extra requests.
const notificationStyle = (icon, label, tone, category) => ({ icon, label, tone, category });
const inviteStates = {
  accepted: ['Invitation accepted', 'emerald', Check],
  declined: ['Invitation declined', 'red', X],
  expired: ['Invitation expired', 'amber', Clock],
  cancelled: ['Invitation cancelled', 'red', X],
  revoked: ['Invitation cancelled', 'red', X],
};
function getInvitationStatus(item) {
  const metadata = item.metadata || {};
  const status = String(metadata.invitation_status || 'pending').toLowerCase();
  const expiry = Date.parse(metadata.expires_at || '');
  return status === 'pending' && Number.isFinite(expiry) && expiry <= Date.now() ? 'expired' : status;
}
function isInvitationHistory(item) {
  return item.type !== 'invitation' && Boolean(item.metadata?.invitation_id) &&
    (['invitation_created', 'invitation_resent'].includes(item.metadata?.event) ||
      /project (team )?invitation( resent)?$/i.test(String(item.title || '')));
}

function getNotificationStyle(item) {
  const type = String(item.type || '').toLowerCase();
  const metadata = item.metadata || {};
  const event = String(metadata.event || '').toLowerCase();
  const title = String(item.title || '').toLowerCase();
  const make = (icon, label, tone, category) => notificationStyle(icon, label, tone, category);

  if (joinRequestEvent(item)) {
    const status = joinRequestStatus(item);
    if (status === 'approved') return make(Check, 'Join request approved', 'emerald', 'join-requests');
    if (status === 'rejected') return make(X, 'Join request rejected', 'red', 'join-requests');
    return make(InvitationIcon, 'Join request', 'amber', 'join-requests');
  }
  if (type === 'supervision_meeting' || metadata.meeting_id) {
    if (event === 'deleted' || event === 'cancelled' || /meeting (removed|cancelled)/.test(title)) return make(X, 'Meeting cancelled', 'red', 'meetings');
    if (event === 'rescheduled' || /reschedul/.test(title)) return make(Clock, 'Meeting rescheduled', 'amber', 'meetings');
    if (event === 'completed' || /meeting completed/.test(title)) return make(Check, 'Meeting completed', 'emerald', 'meetings');
    if (event === 'updated') return make(MeetingIcon, 'Meeting update', 'sky', 'meetings');
    if (event === 'scheduled') return make(MeetingIcon, 'Meeting scheduled', 'sky', 'meetings');
    return make(MeetingIcon, 'Meeting invitation', 'sky', 'meetings');
  }
  if (type === 'submission_group' || metadata.group_id) {
    if (['group_deleted', 'group_unpublished'].includes(event)) return make(X, 'Group unavailable', 'red', 'groups');
    if (event === 'deadline_updated' || event === 'group_deadline_updated' || /deadline/.test(title)) return make(Clock, 'Submission deadline', 'amber', 'groups');
    if (event === 'group_updated') return make(Users, 'Group updated', 'sky', 'groups');
    if (event === 'group_created' || event === 'group_published') return make(Users, 'New submission group', 'violet', 'groups');
    if (/approv|accept/.test(title)) return make(Check, 'Submission approved', 'emerald', 'groups');
    if (/reject/.test(title)) return make(X, 'Submission rejected', 'red', 'groups');
    return make(Users, 'Submission group', 'violet', 'groups');
  }
  if (type === 'invitation' || event.startsWith('invitation_') || metadata.invitation_id) {
    if (isInvitationHistory(item)) return make(InvitationIcon, 'Invitation history', 'slate', 'invitations');
    const status = getInvitationStatus(item);
    const outcome = Object.prototype.hasOwnProperty.call(inviteStates, status) ? inviteStates[status] : null;
    if (outcome) return make(outcome[2], outcome[0], outcome[1], 'invitations');
    return make(InvitationIcon, event === 'invitation_resent' ? 'Invitation resent' : 'Project invitation', 'violet', 'invitations');
  }
  if (type.startsWith('review_') || event.startsWith('review_') || event === 'faculty_feedback_updated' || metadata.review_id) {
    const decision = String(metadata.decision || type.replace(/^review_/, '') || event).toLowerCase();
    if (decision === 'approved' || event === 'review_approved') return make(Check, 'Approved', 'emerald', 'reviews');
    if (decision === 'rejected' || event === 'review_rejected') return make(X, 'Rejected', 'red', 'reviews');
    if (event === 'faculty_feedback_updated') return make(NotificationUnread, 'Faculty feedback updated', 'amber', 'reviews');
    if (decision === 'changes_requested' || event === 'review_changes_requested') return make(NotificationUnread, 'Changes requested', 'amber', 'reviews');
    return make(NotificationUnread, 'Faculty review', 'sky', 'reviews');
  }
  if (type.startsWith('task_') || /^(task|module|milestone)_/.test(event)) {
    if (event === 'task_deleted') return make(Trash2, 'Task deleted', 'red', 'tasks');
    const status = String(metadata.changes?.status?.to || '').toLowerCase();
    if (event === 'task_deadline_updated' || metadata.changes?.due_date || metadata.changes?.planned_date) return make(Clock, 'Deadline updated', 'amber', 'tasks');
    if (['completed', 'done'].includes(status)) return make(Check, 'Completed', 'emerald', 'tasks');
    if (['blocked', 'cancelled'].includes(status)) return make(AlertCircle, 'Task blocked', 'red', 'tasks');
    if (event.startsWith('milestone_')) return make(Clock, event.endsWith('_created') ? 'New milestone' : 'Milestone update', 'violet', 'tasks');
    if (event.startsWith('module_')) return make(FolderOpen, event.endsWith('_created') ? 'New module' : 'Module update', 'sky', 'tasks');
    if (type === 'task_assigned') return make(NotificationUnread, 'Task assigned', 'sky', 'tasks');
    return make(NotificationUnread, event === 'task_status_updated' ? 'Task status updated' : event === 'task_updated' ? 'Task updated' : 'New task', 'sky', 'tasks');
  }
  if (type === 'project' || type === 'project_update' || type.startsWith('member_') || event.startsWith('project_') || event.startsWith('member_')) {
    if (event === 'project_deleted' || type === 'member_removed' || event === 'member_removed') return make(X, type === 'member_removed' || event === 'member_removed' ? 'Member removed' : 'Project removed', 'red', 'projects');
    if (event === 'project_deadline_updated') return make(Clock, 'Project deadline', 'amber', 'projects');
    if (type === 'member_joined' || event === 'member_joined') return make(Users, 'Member joined', 'emerald', 'projects');
    if (event === 'project_team_updated' || event === 'project_roster_updated') return make(Users, 'Team updated', 'sky', 'projects');
    if (event === 'project_finalized') return make(Check, 'Project finalized', 'emerald', 'projects');
    if (event === 'project_resubmitted') return make(FolderOpen, 'Project resubmitted', 'sky', 'projects');
    if (event === 'project_submitted') return make(FolderOpen, 'Project submitted', 'sky', 'projects');
    return make(FolderOpen, 'Project update', 'sky', 'projects');
  }
  if (type === 'success') return make(Check, 'Success', 'emerald', 'general');
  if (type === 'error' || type === 'warning') return make(AlertCircle, type === 'error' ? 'Alert' : 'Warning', type === 'error' ? 'red' : 'amber', 'general');
  return make(Bell, 'General', 'slate', 'general');
}

function getNotificationDestination(item) {
  const metadata = item.metadata || {};
  if (metadata.deleted || ['deleted', 'project_deleted', 'group_deleted', 'group_unpublished', 'member_removed'].includes(metadata.event) || item.type === 'member_removed') return null;
  if (joinRequestEvent(item)) return { url: '/app/invitations?tab=requested&direction=' + (metadata.event === 'project_join_requested' ? 'received' : 'sent'), label: 'View request' };
  if (metadata.meeting_id) return { url: '/app/meetings/' + encodeURIComponent(metadata.meeting_id), label: metadata.event === 'cancelled' ? 'View meeting' : 'Open meeting' };
  if (metadata.group_id) return { url: '/app/groups/' + encodeURIComponent(metadata.group_id), label: 'Open group' };
  // Only accepted inbound invitation cards may link into the team workspace.
  if ((item.type === 'invitation' || isInvitationHistory(item)) && getInvitationStatus(item) !== 'accepted') return null;
  if (!item.project_id) return null;
  return { url: '/app/projects/' + encodeURIComponent(item.project_id), label: getNotificationStyle(item).category === 'reviews' ? 'View review' : 'Open project' };
}

function RefreshGlyph({ busy, colored = false }) {
  return <span className={cn('inline-flex h-5 w-7 shrink-0 items-center justify-center', colored && 'text-emerald-600 dark:text-emerald-400')} aria-hidden="true">
    <RunningRabbit size={28} running={busy} eyeColor="currentColor" />
  </span>;
}

function formatRelativeOrDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return formatDate(dateValue);

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 0) return formatDate(dateValue);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 172800) return 'Yesterday';
  return formatDate(dateValue);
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
                  <MetricIcon size={filled ? 18 : 16} className={filled ? ICON_TONE[tone] : READ_ICON_TONE}/>
                  <span className={cn('text-sm font-medium', filled ? 'text-zinc-900 dark:text-zinc-100' : muted)}>{metricLabel}</span>
                  <span className={cn('ml-auto text-right text-sm font-semibold tabular-nums xl:text-base', filled ? 'text-zinc-950 dark:text-white' : muted)}>{ready ? value : '—'}</span>
                </button>
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function RabbitBusy({ danger = false } = {}) {
  return <span aria-hidden="true" className={cn("inline-flex h-5 w-7 shrink-0 items-center justify-center", danger ? "text-rose-700 dark:text-rose-300" : "text-zinc-500 dark:text-zinc-300")}><RunningRabbit size={26} running eyeColor="currentColor" /></span>;
}

function NotificationSkeleton() {
  return (
    <div className={cn(card, 'animate-pulse motion-reduce:animate-none p-4 sm:p-5')}>
      <div className="flex gap-3.5 sm:gap-4">
        <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-28 max-w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-4 w-3/4 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-3 w-full max-w-lg rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-3 w-2/3 rounded-full bg-zinc-100 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

export default function NotificationsPage() {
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

  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [deletingItemId, setDeletingItemId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const filterRef = useRef(null);
  useEffect(() => {
    if (!filterDrawerOpen) return undefined;
    const dismiss = (event) => {
      if (!filterRef.current?.contains(event.target)) setFilterDrawerOpen(false);
    };
    const keyboard = (event) => {
      if (event.key === 'Escape') setFilterDrawerOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', keyboard);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', keyboard);
    };
  }, [filterDrawerOpen]);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
    staleTime: 30_000,
    refetchInterval: false,
  });

  const items = useMemo(
    () => (Array.isArray(data?.notifications) ? data.notifications : []),
    [data],
  );

  const requests = useProjectJoinRequests(user?.id, items, items.some(joinRequestEvent));
  const requestMap = useMemo(() => new Map(requests.received.map(row => [row.id,row])), [requests.received]);
  const unreadCount = useMemo(
    () => items.filter((item) => !item.is_read).length,
    [items],
  );
  const readCount = items.length - unreadCount;

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const item of items) {
      const key = getNotificationStyle(item).category;
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [items]);
  const invitationCount = categoryCounts.invitations || 0;
  const projectActivityCount = (categoryCounts.projects || 0) + (categoryCounts.meetings || 0);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFilter === 'unread' && item.is_read) return false;
      if (activeFilter === 'read' && !item.is_read) return false;
      const style = getNotificationStyle(item);
      if (activeFilter === 'project-activity' && !['projects', 'meetings'].includes(style.category)) return false;
      if (!['all', 'unread', 'read', 'project-activity'].includes(activeFilter) && activeFilter !== style.category) return false;
      if (!query) return true;
      return [item.title, item.message, style.label, item.metadata?.faculty_name, item.metadata?.actor_name]
        .some(value => String(value || '').toLowerCase().includes(query));
    });
  }, [items, activeFilter, searchQuery]);

  const refreshNotifications = async () => {
    const result = await refetch({ cancelRefetch: false });
    if (items.some(joinRequestEvent)) await requests.query.refetch({ cancelRefetch: false });
    return result;
  };
  const refreshing = (isFetching && !isLoading) || (requests.query.isFetching && !requests.query.isLoading);

  const updateNotificationCache = (transform) => {
    queryClient.setQueryData(['notifications'], old => (
      old && Array.isArray(old.notifications)
        ? { ...old, notifications: transform(old.notifications) }
        : old
    ));
  };
  const cancelNotificationFetch = () => queryClient.cancelQueries({ queryKey: ['notifications'] });

  const markRead = useMutation({
    mutationFn: (id) => api.markNotificationRead(id),
    onMutate: cancelNotificationFetch,
    onSuccess: (_result, id) => updateNotificationCache(list => list.map(item => item.id === id ? { ...item, is_read: true } : item)),
  });

  const markAllRead = useMutation({
    mutationFn: () => api.markAllNotificationsRead(),
    onMutate: cancelNotificationFetch,
    onSuccess: () => updateNotificationCache(list => list.map(item => ({ ...item, is_read: true }))),
  });

  const respondToInvitation = useMutation({
    mutationFn: ({ invitationId, accept }) => {
      if (!invitationId) {
        throw new Error(
          'Invitation ID nahi mila. Page refresh karke dobara try karein.',
        );
      }

      return accept
        ? api.acceptInvitation(invitationId)
        : api.declineInvitation(invitationId);
    },

    onMutate: async ({ invitationId, accept }) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });

      const previousData = queryClient.getQueryData(['notifications']);

      queryClient.setQueryData(['notifications'], (old) => {
        if (!old || !Array.isArray(old.notifications)) return old;

        return {
          ...old,
          notifications: old.notifications.map((item) => {
            if (
              item.type !== 'invitation' ||
              String(item.metadata?.invitation_id) !== String(invitationId) ||
              getInvitationStatus(item) !== 'pending'
            ) {
              return item;
            }

            return {
              ...item,
              metadata: {
                ...item.metadata,
                invitation_status: accept ? 'accepted' : 'declined',
              },
            };
          }),
        };
      });

      return { previousData };
    },

    onError: (_error, variables, context) => {
      const oldList = context?.previousData?.notifications;
      if (Array.isArray(oldList)) {
        const previous = new Map(oldList.filter(item => item.type === 'invitation' &&
          String(item.metadata?.invitation_id) === String(variables.invitationId)).map(item => [item.id, item.metadata]));
        updateNotificationCache(list => list.map(item => previous.has(item.id)
          ? { ...item, metadata: previous.get(item.id) } : item));
      }
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project-members'] }),
        queryClient.invalidateQueries({ queryKey: ['invitations'] }),
      ]);
    },
  });

  const deleteNotification = useMutation({
    mutationFn: (id) => api.deleteNotification(id),
    onMutate: async (id) => {
      setDeletingItemId(id);
      await cancelNotificationFetch();
    },
    onSettled: () => setDeletingItemId(null),
    onSuccess: (_result, id) => updateNotificationCache(list => list.filter(item => item.id !== id)),
  });

  const deleteAllNotifications = useMutation({
    mutationFn: () => api.deleteAllNotifications(),
    onMutate: cancelNotificationFetch,
    onSuccess: () => updateNotificationCache(() => []),
  });

  const mutationError =
    respondToInvitation.error ||
    deleteAllNotifications.error ||
    deleteNotification.error ||
    markAllRead.error ||
    markRead.error;

  const dismissMutationError = () => {
    respondToInvitation.reset();
    deleteAllNotifications.reset();
    deleteNotification.reset();
    markAllRead.reset();
    markRead.reset();
  };

  const anyDeletePending =
    deleteNotification.isPending || deleteAllNotifications.isPending;

  const hasLoadError = Boolean(error) && !data;
  const dash = isLoading || hasLoadError;

  const filterOptions = [
    { id: 'all', label: 'All notifications', count: items.length, icon: Bell, tone: 'sky' },
    { id: 'unread', label: 'Unread', count: unreadCount, icon: NotificationUnread, tone: 'violet' },
    { id: 'read', label: 'Read', count: readCount, icon: NotificationRead, tone: 'slate' },
    { id: 'invitations', label: 'Invitations', count: invitationCount, icon: InvitationIcon, tone: 'violet' },
    { id: 'join-requests', label: 'Join requests', count: categoryCounts['join-requests'] || 0, icon: InvitationIcon, tone: 'amber' },
    { id: 'groups', label: 'Submission groups', count: categoryCounts.groups || 0, icon: Users, tone: 'violet' },
    { id: 'projects', label: 'Projects', count: categoryCounts.projects || 0, icon: FolderOpen, tone: 'sky' },
    { id: 'meetings', label: 'Meetings', count: categoryCounts.meetings || 0, icon: MeetingIcon, tone: 'sky' },
    { id: 'reviews', label: 'Faculty reviews', count: categoryCounts.reviews || 0, icon: NotificationUnread, tone: 'emerald' },
    { id: 'tasks', label: 'Tasks & milestones', count: categoryCounts.tasks || 0, icon: Activity, tone: 'amber' },
    { id: 'general', label: 'General', count: categoryCounts.general || 0, icon: Bell, tone: 'slate' },
    { id: 'project-activity', label: 'Projects & meetings', count: projectActivityCount, icon: ProjectMeetings, tone: 'sky' },
  ];

  const activeFilterOption =
    filterOptions.find((opt) => opt.id === activeFilter) || filterOptions[0];

  return (
    <div
      ref={pageRef}
      className="notifications-page w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10"
    >
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Notifications', icon: Bell }]} />
      </div>

      {!isLoading && (<>
      {/* Header Section */}
      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <Bell
                aria-hidden="true"
                size={19}
                className={unreadCount > 0 ? ICON_TONE.violet : ICON_TONE.slate}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                  Notifications
                </h1>
                {unreadCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                    <Circle size={6} className={cn('fill-current', ICON_TONE.violet)} />
                    <span>{unreadCount} unread</span>
                  </span>
                ) : (
                  !dash &&
                  items.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      <NotificationRead size={12} className={READ_ICON_TONE} />
                      <span>All caught up</span>
                    </span>
                  )
                )}
              </div>

              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                Keep track of project updates, invitations, submissions and team activity.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refreshNotifications}
              disabled={isFetching || anyDeletePending || markRead.isPending || markAllRead.isPending || respondToInvitation.isPending}
              aria-busy={refreshing}
              className={cn(secondaryButton, 'min-h-10 w-full whitespace-nowrap px-3.5 sm:w-auto sm:min-w-[148px]', refreshing && 'disabled:opacity-100 disabled:cursor-wait')}
            >
              <RefreshGlyph busy={refreshing} colored />
              <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => deleteAllNotifications.mutate()}
              disabled={items.length === 0 || anyDeletePending || respondToInvitation.isPending || markAllRead.isPending || markRead.isPending}
              aria-busy={deleteAllNotifications.isPending}
              className={cn(dangerButton, 'min-h-10 w-full px-3.5 sm:w-auto', deleteAllNotifications.isPending && 'disabled:opacity-100 disabled:cursor-wait')}
            >
              {deleteAllNotifications.isPending ? (
                <RabbitBusy danger />
              ) : (
                <Trash2 size={15} className={ICON_TONE.red} />
              )}
              <span>{deleteAllNotifications.isPending ? 'Deleting...' : 'Delete all'}</span>
            </button>

            {(unreadCount > 0 || markAllRead.isPending) && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending || anyDeletePending}
                className={cn(primaryButton, 'col-span-2 min-h-10 w-full px-3.5 sm:col-span-1 sm:w-auto')}
              >
                {markAllRead.isPending ? (
                  <RabbitBusy />
                ) : (
                  <NotificationRead size={15} />
                )}
                <span>{markAllRead.isPending ? 'Marking…' : 'Mark all read'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <InboxMetricStrip label="Notification summary" selected={activeFilter} onSelect={(id) => {
        setActiveFilter(id);
        requestAnimationFrame(() => {
          const target = pageRef.current?.querySelector('#notifications-results');
          target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        });
      }} ready={!dash} items={[
        { id: 'all', label: 'All notifications', value: items.length, icon: Bell, tone: 'sky' },
        { id: 'unread', label: 'Unread', value: unreadCount, icon: NotificationUnread, tone: 'violet' },
        { id: 'read', label: 'Read', value: readCount, icon: NotificationRead, tone: 'emerald' },
        { id: 'invitations', label: 'Invitations', value: invitationCount, icon: InvitationIcon, tone: 'amber' },
        { id: 'project-activity', label: 'Projects & meetings', value: projectActivityCount, icon: ProjectMeetings, tone: 'sky' },
      ]}/>

      </>)}

      {/* Mutation error */}
      {mutationError && (
        <div
          role="alert"
          className={cn(
            card,
            'flex items-start gap-3 p-4 text-sm',
          )}
        >
          <span className={cn(iconBox, 'h-9 w-9')}>
            <AlertCircle size={16} className={ICON_TONE.red} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-950 dark:text-white">
              Could not update notifications
            </p>
            <p className={cn('mt-1 break-words', muted)}>
              {mutationError.message || 'Please try again.'}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissMutationError}
            aria-label="Dismiss error"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-500"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && data && (
        <div role="status" className="flex items-center gap-2 px-2 text-xs text-amber-700 dark:text-amber-300">
          <AlertCircle size={14} className={ICON_TONE.amber} />
          Refresh failed. Showing your last loaded notifications.
        </div>
      )}

      {/* Load error */}
      {hasLoadError && !isLoading && (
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
            Unable to load notifications
          </h2>
          <p className={cn('mt-2 max-w-md break-words text-sm leading-6', muted)}>
            {error.message || 'Something went wrong. Please try again.'}
          </p>
          <button
            type="button"
            onClick={refreshNotifications}
            disabled={isFetching}
            className={cn(primaryButton, 'mt-5')}
          >
            <RefreshGlyph busy={isFetching} />
            <span>Try again</span>
          </button>
        </section>
      )}

      {/* Loading */}
      {isLoading && (
        <section className="space-y-3 sm:space-y-4" role="status" aria-busy="true" aria-label="Loading notifications">
          <div aria-hidden="true" className={cn(card, 'animate-pulse motion-reduce:animate-none overflow-hidden')}>
            <div className="flex items-center gap-3 p-4 sm:p-5">
              <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-40 max-w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
            <div className="space-y-3 border-t border-zinc-100 p-4 dark:border-zinc-800 sm:p-5">
              <div className="flex gap-2"><div className="h-6 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800"/><div className="h-6 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800"/></div>
              <div className="h-3 w-full rounded-full bg-zinc-200 dark:bg-zinc-800"/>
              <div className="h-3 w-2/3 rounded-full bg-zinc-200 dark:bg-zinc-800"/>
            </div>
            <div className="flex justify-between border-t border-zinc-100 p-4 dark:border-zinc-800"><div className="h-8 w-28 rounded-full bg-zinc-200 dark:bg-zinc-800"/><div className="h-8 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800"/></div>
          </div>
          <div className={cn(card, 'grid h-[clamp(160px,calc(100dvh_-_29rem),320px)] place-items-center px-5 py-6 sm:h-[clamp(180px,calc(100dvh_-_30rem),380px)]')}>
            <div className="flex flex-col items-center gap-4 text-center text-zinc-600 dark:text-zinc-300">
              <span aria-hidden="true"><RunningRabbit size={64} running eyeColor="currentColor" /></span>
              <p className="text-sm font-medium">Loading notifications...</p>
            </div>
          </div>
        </section>
      )}

      {/* Empty */}
      {!isLoading && !hasLoadError && items.length === 0 && (
        <section id="notifications-results" style={{ scrollMarginTop: "6rem" }}
          className={cn(
            card,
            'flex min-h-72 flex-col items-center justify-center border-dashed px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-16 w-16')}>
            <Inbox size={26} className={READ_ICON_TONE} />
          </div>
          <h2 className="mt-5 text-lg font-bold text-zinc-950 dark:text-white">
            You&apos;re all caught up
          </h2>
          <p className={cn('mt-2 max-w-sm text-sm leading-6', muted)}>
            There are no notifications right now. Project invitations, updates,
            submission groups and faculty activity will appear here.
          </p>
          <button
            type="button"
            onClick={refreshNotifications}
            disabled={isFetching}
            className={cn(secondaryButton, 'mt-5')}
          >
            <RefreshGlyph busy={isFetching} />
            <span>Check again</span>
          </button>
        </section>
      )}

      {/* Search + Desktop Filter + Recent Activity */}
      {!isLoading && !hasLoadError && items.length > 0 && (
        <section className="space-y-4 sm:space-y-5">
          {/* Search Card: Mobile shows ONLY simple search input; Tablet/Desktop shows search + Filter button & clean drawer */}
          <div ref={filterRef} className={cn(card, 'relative z-20 p-3 sm:px-4 sm:py-3')}>
            <div className="flex items-center gap-2.5">
              <div className="relative min-w-0 flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-500 dark:text-zinc-400">
                  <Search size={16} className={searchQuery.trim() ? ICON_TONE.sky : READ_ICON_TONE} />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search notifications..."
                  aria-label="Search notifications"
                  className="profile-field-with-icon min-h-11 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-9 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm"
                />
                {searchQuery && <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')} className="absolute inset-y-0 right-2 my-auto flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400"><X size={14}/></button>}
              </div>

              <button
                type="button"
                onClick={() => setFilterDrawerOpen((prev) => !prev)}
                aria-expanded={filterDrawerOpen}
                aria-controls="notifications-filter-panel"
                className={cn(
                  secondaryButton,
                  'shrink-0 gap-1.5 px-2.5 sm:px-4',
                  (filterDrawerOpen || activeFilter !== 'all') &&
                    'border-zinc-400 bg-zinc-100 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white',
                )}
              >
                <FilterIcon size={15} className={ICON_TONE.slate} />
                <span>{activeFilter === 'all' ? 'Filter' : 'Filtered'}</span>
                <ChevronDown
                  size={14}
                  className={cn(
                    'transition-transform duration-200',
                    filterDrawerOpen && 'rotate-180',
                  )}
                />
              </button>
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
              <div id="notifications-filter-panel" role="group" aria-label="Filter notifications"
                className="inbox-filter-popover absolute right-3 top-full z-30 mt-1.5 w-72 max-w-[calc(100vw_-_2.75rem)] rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:right-4">
                <div className="mb-1 flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Filter notifications</span>
                  <button type="button" onClick={() => setFilterDrawerOpen(false)} aria-label="Close filter options"
                    className="inline-flex h-8 w-8 items-center justify-center text-zinc-500 dark:text-zinc-400"><X size={14} /></button>
                </div>
                <div className="inbox-filter-options max-h-[min(60vh,390px)] space-y-0.5 overflow-y-auto pr-0.5">
                  {filterOptions.filter(option => option.id !== 'project-activity' || activeFilter === 'project-activity').map(option => {
                    const selected = activeFilter === option.id;
                    const OptionIcon = option.icon;
                    return <button key={option.id} type="button" aria-pressed={selected}
                      onClick={() => { setActiveFilter(option.id); setFilterDrawerOpen(false); }}
                      className={cn('flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors sm:min-h-9',
                        selected ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70')}>
                      <OptionIcon size={16} className={option.count ? ICON_TONE[option.tone] : READ_ICON_TONE} />
                      <span className="min-w-0 flex-1 truncate">{option.label}</span>
                      <span className="tabular-nums text-zinc-500 dark:text-zinc-400">{option.count}</span>
                      <span className="inline-flex w-4 shrink-0 justify-center">{selected && <Check size={13} className={ICON_TONE.emerald} />}</span>
                    </button>;
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section Heading */}
          <div id="notifications-results" style={{ scrollMarginTop: "6rem" }} className="flex items-center justify-between gap-3 px-0.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className={cn(iconBox, 'h-9 w-9')}>
                <Activity
                  size={16}
                  className={unreadCount > 0 ? ICON_TONE.emerald : READ_ICON_TONE}
                />
              </span>
              <h2 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                Recent activity
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-zinc-200">
              <Bell
                size={13}
                className={unreadCount > 0 ? ICON_TONE.violet : READ_ICON_TONE}
              />
              <span>
                {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
              </span>
            </span>
          </div>

          {/* Empty Filtered Results */}
          {filteredItems.length === 0 ? (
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
                No matching notifications
              </p>
              <p className={cn('mt-1 max-w-xs text-xs leading-5', muted)}>
                Try changing the filter or clearing your search text.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className={cn(secondaryButton, 'mt-4 min-h-9 text-xs')}
              >
                <RefreshCw size={14} />
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <ul className="space-y-3 sm:space-y-3.5">
              {filteredItems.map((item) => {
                const unread = !item.is_read;
                const style = getNotificationStyle(item);
                const NotificationIcon = style.icon;
                const mainIconClass = getNotificationIconClass(unread, style.tone);

                const invitationId = item.metadata?.invitation_id;
                const invitationStatus = getInvitationStatus(item);
                const isInvitationNotification = item.type === 'invitation';
                const responding = isInvitationNotification &&
                  respondToInvitation.isPending &&
                  String(respondToInvitation.variables?.invitationId) === String(invitationId);
                const isInvitation = isInvitationNotification && Boolean(invitationId) &&
                  (invitationStatus === 'pending' || responding);
                const destination = getNotificationDestination(item);
                const metadata = item.metadata || {};
                const joinRow = metadata.event === 'project_join_requested' ? requestMap.get(metadata.join_request_id) : null;
                const pendingJoin = joinRow?.status === 'pending' && joinRequestStatus(item) === 'pending';
                const joinBusy = requests.decision.isPending && requests.decision.variables?.id === joinRow?.id;
                const canApproveJoin = joinRow?.already_member || joinRow?.project?.join_requests_allowed !== false;
                const actorName = metadata.faculty_name || metadata.actor_name;
                const showActor = actorName && !String(item.message || '').toLowerCase().includes(String(actorName).toLowerCase());

                const deleting =
                  deleteNotification.isPending && deletingItemId === item.id;

                const markingRead =
                  markRead.isPending && markRead.variables === item.id;

                return (
                  <li
                    key={item.id}
                    className={cn(
                      card,
                      'relative min-w-0 p-3 transition-colors sm:p-4',
                      unread ? 'border-indigo-200/90 dark:border-indigo-400/25' : 'hover:border-zinc-300 dark:hover:border-zinc-600',
                    )}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
                        <NotificationIcon size={18} className={mainIconClass} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                          <div className="min-w-0">
                            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                              <span
                                className={cn(
                                  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                                  BADGE_TONE[style.tone] || BADGE_TONE.slate,
                                )}
                              >
                                {style.label}
                              </span>

                              {unread && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                                  <Circle size={6} className={ICON_TONE.violet} />
                                  <span>Unread</span>
                                </span>
                              )}
                            </div>

                            <h3
                              className={cn(
                                'break-words text-sm leading-6 text-zinc-950 dark:text-white sm:text-base',
                                unread ? 'font-bold' : 'font-semibold',
                              )}
                            >
                              {destination && !responding ? (
                                <Link
                                  to={destination.url}
                                  onClick={() => {
                                    if (unread && !markRead.isPending) markRead.mutate(item.id);
                                  }}
                                  className="transition-colors hover:text-[#3D5875] dark:hover:text-sky-300"
                                >
                                  {item.title || style.label}
                                </Link>
                              ) : (
                                item.title || 'Notification'
                              )}
                            </h3>
                          </div>

                          <span
                            title={formatDate(item.created_at)}
                            className={cn(
                              'inline-flex shrink-0 items-center gap-1.5 text-xs font-medium',
                              muted,
                            )}
                          >
                            <Clock size={13} className={READ_ICON_TONE} />
                            <span>{formatRelativeOrDate(item.created_at)}</span>
                          </span>
                        </div>

                        {(showActor || (metadata.revision && !String(item.message || '').includes('Revision ' + metadata.revision))) && (
                          <div className={cn('mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]', muted)}>
                            {showActor && <span className="inline-flex items-center gap-1"><Users size={12} className={READ_ICON_TONE} />{actorName}</span>}
                            {metadata.revision && !String(item.message || '').includes('Revision ' + metadata.revision) && <span>Revision {metadata.revision}</span>}
                          </div>
                        )}

                        {item.message && (
                          <p
                            className={cn(
                              'mt-1.5 whitespace-pre-wrap break-words text-xs leading-5 sm:mt-2 sm:text-sm sm:leading-6',
                              muted,
                            )}
                          >
                            {item.message}
                          </p>
                        )}

                        {(pendingJoin || joinBusy) && !requests.query.error && (
                          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                            <button type="button" disabled={requests.decision.isPending || anyDeletePending || !canApproveJoin}
                              onClick={() => requests.decision.mutate({id:joinRow.id,action:'approve'})}
                              className={cn(buttonBase,'min-h-11 border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300')}>
                              {joinBusy && requests.decision.variables?.action==='approve' ? <RabbitBusy /> : <Check size={15}/>}
                              {joinBusy && requests.decision.variables?.action==='approve' ? 'Approving…' : 'Approve'}
                            </button>
                            <button type="button" disabled={requests.decision.isPending || anyDeletePending || joinRow.already_member}
                              onClick={() => requests.decision.mutate({id:joinRow.id,action:'reject'})}
                              className={cn(dangerButton,'min-h-11 px-4 text-sm')}>
                              {joinBusy && requests.decision.variables?.action==='reject' ? <RabbitBusy /> : <X size={15}/>}
                              {joinBusy && requests.decision.variables?.action==='reject' ? 'Rejecting…' : 'Reject'}
                            </button>
                            {joinRow.already_member && <p className={cn('col-span-2 w-full text-xs',muted)}>Already a member. Approve to resolve the request.</p>}
                            {!canApproveJoin && <p className={cn('col-span-2 w-full text-xs',muted)}>Project is closed to new members.</p>}
                          </div>
                        )}
                        {metadata.event === 'project_join_requested' && joinRequestStatus(item)==='pending' && requests.query.error && <p className={cn('mt-2 text-xs',muted)}>Unable to verify this request. Open Requested to retry.</p>}

                        {isInvitation && (
                          <div className="mt-3 rounded-[22px] border border-zinc-200/80 bg-zinc-50/90 p-3 dark:border-zinc-700/60 dark:bg-zinc-800/50">
                            <div className="flex items-start gap-2.5">
                              <span className={cn(iconBox, 'h-8 w-8')}>
                                <InvitationIcon size={14} className={mainIconClass} />
                              </span>
                              <div>
                                <p className="text-xs font-bold text-zinc-950 dark:text-white sm:text-sm">
                                  Project team invitation
                                </p>
                                <p className={cn('mt-0.5 text-xs', muted)}>
                                  Accept to join the project team, or decline this invitation.
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                              <button
                                type="button"
                                disabled={
                                  respondToInvitation.isPending || anyDeletePending
                                }
                                onClick={() =>
                                  respondToInvitation.mutate({
                                    invitationId,
                                    accept: true,
                                  })
                                }
                                className={cn(buttonBase, 'min-h-10 border border-emerald-200 bg-emerald-50 py-1.5 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300')}
                              >
                                {responding &&
                                respondToInvitation.variables?.accept ? (
                                  <RabbitBusy />
                                ) : (
                                  <Check size={14} />
                                )}
                                <span>{responding && respondToInvitation.variables?.accept ? 'Accepting…' : 'Accept'}</span>
                              </button>

                              <button
                                type="button"
                                disabled={
                                  respondToInvitation.isPending || anyDeletePending
                                }
                                onClick={() =>
                                  respondToInvitation.mutate({
                                    invitationId,
                                    accept: false,
                                  })
                                }
                                className={cn(dangerButton, 'min-h-10 py-1.5 text-xs')}
                              >
                                {responding &&
                                !respondToInvitation.variables?.accept ? (
                                  <RabbitBusy />
                                ) : (
                                  <X size={14} />
                                )}
                                <span>{responding && !respondToInvitation.variables?.accept ? 'Declining…' : 'Decline'}</span>
                              </button>
                            </div>
                          </div>
                        )}

                      </div>
                    </div>

                    <div
                      className="inbox-item-actions mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800"
                      data-action-count={Number(Boolean(destination && !responding)) + Number(unread)}
                    >
                          {destination && !responding && (
                              <Link
                                to={destination.url}
                                onClick={() => {
                                  if (unread && !markRead.isPending) markRead.mutate(item.id);
                                }}
                                className={cn(primaryButton, 'min-h-11 px-4 py-2 text-xs sm:text-sm')}
                              >
                                <span>{destination.label}</span>
                                <ExternalLink size={13} />
                              </Link>
                            )}

                          {unread && (
                            <button
                              type="button"
                              onClick={() => markRead.mutate(item.id)}
                              disabled={
                                markRead.isPending ||
                                anyDeletePending ||
                                respondToInvitation.isPending
                              }
                              className={cn(secondaryButton, 'min-h-11 px-4 py-2 text-xs sm:text-sm')}
                            >
                              {markingRead ? (
                                <RabbitBusy />
                              ) : (
                                <NotificationRead size={13} className={ICON_TONE.emerald} />
                              )}
                              <span>{markingRead ? 'Marking…' : 'Mark as read'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteNotification.mutate(item.id)}
                            disabled={
                              anyDeletePending ||
                              markRead.isPending ||
                              markAllRead.isPending ||
                              respondToInvitation.isPending
                            }
                            aria-busy={deleting}
                            aria-label={`Delete ${item.title || 'notification'}`}
                            title="Delete notification"
                            className={cn(dangerButton, 'inbox-delete min-h-11 px-4 py-2 text-xs sm:text-sm', deleting && 'disabled:opacity-100 disabled:cursor-wait')}
                          >
                            {deleting ? (
                              <RabbitBusy danger />
                            ) : (
                              <Trash2 size={16} className={ICON_TONE.red} />
                            )}
                            <span>{deleting ? 'Deleting…' : 'Delete'}</span>
                          </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
