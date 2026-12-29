import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

/* -------------------------------------------------------
   Styles (Matched to Minimal Matte-Gray Rounded System)
------------------------------------------------------- */

const layoutStyles = `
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

  html {
    scroll-behavior: smooth;
    overscroll-behavior-y: none;
  }

  .invitations-page {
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


  .invitations-page .inbox-item-actions {
    display: flex; flex-wrap: wrap; align-items: center; gap: .5rem;
  }
  @media (max-width: 639px) {
    .invitations-page .inbox-item-actions > * { flex: 1 1 8rem; }
  }
  .invitations-page .profile-field-with-icon {
    padding-inline-start: 2.75rem;
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
------------------------------------------------------- */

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

const READ_ICON_TONE = 'rf-invitation-tone-empty text-zinc-400 dark:text-zinc-500';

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
  'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30 sm:px-4',
);

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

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

    default:
      return {
        label: status || 'Unknown',
        tone: 'slate',
        icon: InvitationIcon,
      };
  }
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

function InvitationSkeleton() {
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

export default function InvitationsPage() {
  const queryClient = useQueryClient();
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

  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState(null);
  const [deletingAllActive, setDeletingAllActive] = useState(false);

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['invitations'],
    queryFn: api.listMyInvitations,
  });

  const invitations = useMemo(
    () => (Array.isArray(data?.invitations) ? data.invitations : []),
    [data],
  );

  const counts = useMemo(
    () => ({
      all: invitations.length,
      pending: invitations.filter((item) => item.status === 'pending').length,
      accepted: invitations.filter((item) => item.status === 'accepted').length,
      declined: invitations.filter((item) => item.status === 'declined').length,
    }),
    [invitations],
  );

  async function refresh() {
    const result = await refetch({ cancelRefetch: false });
    if (result.isError) toast.error(result.error?.message || 'Could not refresh invitations.');
  }

  const clearInboxMutation = useMutation({
    mutationFn: async ({ id }) => {
      if (typeof api.clearMyInvitationInbox !== 'function') {
        throw new Error('The loaded API client is missing clearMyInvitationInbox.');
      }
      return api.clearMyInvitationInbox(id);
    },
    onMutate: ({ id }) => {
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
    onSuccess: async ({ cleared_count: count }, selection) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['invitations'] }),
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
    onSuccess: async (_, invitationId) => {
      updateNotificationResponse(invitationId, 'accepted');
      toast.success('Invitation accepted successfully');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['invitations'] }),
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
    onSuccess: async (_, invitationId) => {
      updateNotificationResponse(invitationId, 'declined');
      toast.success('Invitation declined');
      await queryClient.invalidateQueries({
        queryKey: ['invitations'],
      });
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to decline invitation');
    },
  });

  const filteredInvitations = useMemo(() => {
    const term = search.trim().toLowerCase();

    return invitations.filter((invitation) => {
      const matchesStatus =
        activeFilter === 'all' || invitation.status === activeFilter;

      const matchesSearch =
        !term ||
        (invitation.project?.title || '').toLowerCase().includes(term) ||
        (invitation.inviter?.full_name || '').toLowerCase().includes(term) ||
        (invitation.message || '').toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [invitations, activeFilter, search]);

  const isResponding =
    acceptMutation.isPending ||
    declineMutation.isPending ||
    clearInboxMutation.isPending;

  const hasError = Boolean(error);

  const filterOptions = [
    { id: 'all', label: 'All statuses', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'accepted', label: 'Accepted', count: counts.accepted },
    { id: 'declined', label: 'Declined', count: counts.declined },
  ];

  const activeFilterOption =
    filterOptions.find((opt) => opt.id === activeFilter) || filterOptions[0];

  return (
    <div
      ref={pageRef}
      className="invitations-page w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10"
    >
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Invitations', icon: InvitationIcon }]} />
      </div>

      {/* Header Section */}
      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <InvitationIcon
                aria-hidden="true"
                size={19}
                className={counts.pending > 0 ? ICON_TONE.amber : ICON_TONE.slate}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                  Invitations
                </h1>
                {!isLoading && !hasError && counts.pending > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                    <Circle size={6} className={cn('fill-current', ICON_TONE.amber)} />
                    <span>{counts.pending} pending</span>
                  </span>
                )}
              </div>

              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                Review project invitations and respond to requests to join a team.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refresh}
              disabled={isFetching || isResponding}
              aria-busy={isFetching}
              className={cn(secondaryButton, 'min-h-10 w-full px-3.5 sm:w-auto')}
            >
              {isFetching ? (
                <Loader2 size={15} className={cn('animate-spin', ICON_TONE.slate)} />
              ) : (
                <RefreshCw size={15} className={ICON_TONE.emerald} />
              )}
              <span>{isFetching ? 'Refreshing' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => clearInboxMutation.mutate({})}
              disabled={!invitations.length || hasError || isFetching || isResponding}
              aria-busy={deletingAllActive}
              className={cn(dangerButton, 'min-h-10 w-full px-3.5 sm:w-auto')}
            >
              {deletingAllActive ? (
                <Loader2 size={15} className={cn('animate-spin', ICON_TONE.slate)} />
              ) : (
                <Trash2 size={15} className={ICON_TONE.red} />
              )}
              <span>{deletingAllActive ? 'Deleting...' : 'Delete all'}</span>
            </button>
          </div>
        </div>
      </section>

      <InboxMetricStrip label="Invitation summary" selected={activeFilter} onSelect={(id) => {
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
      ]}/>

      {/* Loading */}
      {isLoading && (
        <section className="space-y-3" role="status" aria-busy="true" aria-label="Loading invitations">
          <div className={cn('flex items-center gap-2 pb-1 text-sm', muted)}>
            <Loader2 size={16} className={cn('animate-spin', ICON_TONE.violet)} />
            <span>Loading invitations...</span>
          </div>
          <InvitationSkeleton />
          <InvitationSkeleton />
          <InvitationSkeleton />
        </section>
      )}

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
            {isFetching ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <RefreshCw size={15} />
            )}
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
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            <span>Check again</span>
          </button>
        </section>
      )}

      {/* Search + Desktop Filter + Invitation List */}
      {!isLoading && !hasError && invitations.length > 0 && (
        <section className="space-y-4 sm:space-y-5">
          {/* Search Card: Mobile shows ONLY simple search input; Tablet/Desktop shows search + Filter button & clean drawer */}
          <div className={cn(card, 'p-3 sm:px-4 sm:py-3')}>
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
              <div
                id="invitations-filter-panel"
                className="mt-3 rounded-[22px] border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/40"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Filter by status
                  </span>
                  <button
                    type="button"
                    onClick={() => setFilterDrawerOpen(false)}
                    aria-label="Close filter options"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {filterOptions.map((option) => {
                    const selected = activeFilter === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setActiveFilter(option.id);
                          setFilterDrawerOpen(false);
                        }}
                        className={cn(
                          'inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
                          selected
                            ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]'
                            : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200',
                        )}
                      >
                        <span>{option.label}</span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[11px] tabular-nums',
                            selected
                              ? 'bg-white/20 text-white'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
                          )}
                        >
                          {option.count}
                        </span>
                      </button>
                    );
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
                <RefreshCw size={14} />
                <span>Clear filters</span>
              </button>
            </div>
          ) : (
            <ul className="space-y-3 sm:space-y-3.5">
              {filteredInvitations.map((invitation) => {
                const isPending = invitation.status === 'pending';
                const status = getInvitationStatus(invitation.status);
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

                return (
                  <li
                    key={invitation.id}
                    className={cn(
                      card,
                      'relative min-w-0 p-3.5 transition-colors sm:p-4',
                      isPending ? 'border-amber-200/90 dark:border-amber-400/25' : 'hover:border-zinc-300 dark:hover:border-zinc-600',
                    )}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
                        <InvitationIcon size={18} className={mainIconClass} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                          <div className="min-w-0">
                            <h3
                              className={cn(
                                'break-words text-sm leading-6 text-zinc-950 dark:text-white sm:text-base',
                                isPending ? 'font-bold' : 'font-semibold',
                              )}
                            >
                              {invitation.project?.title || 'Untitled project'}
                            </h3>
                          </div>

                          <span className={cn('inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', BADGE_TONE[status.tone] || BADGE_TONE.slate)}>
                            <StatusIcon size={13} className={statusIconClass} />
                            <span>{status.label}</span>
                          </span>
                        </div>

                        <dl className="mt-2 min-w-0 divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-800 dark:border-zinc-800">
                          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-2 py-2 text-xs sm:text-sm">
                            <dt className={cn('flex min-w-0 items-center gap-2', muted)}><UserRound size={15} className={invitation.inviter?.full_name ? ICON_TONE.sky : READ_ICON_TONE}/>Invited by</dt>
                            <dd className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-200">{inviterName}</dd>
                          </div>
                          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-2 py-2 text-xs sm:text-sm">
                            <dt className={cn('flex min-w-0 items-center gap-2', muted)}><CalendarDays size={15} className={invitation.created_at ? ICON_TONE.amber : READ_ICON_TONE}/>Invitation date</dt>
                            <dd className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-200">{invitation.created_at ? formatDate(invitation.created_at) : 'Not specified'}</dd>
                          </div>
                        </dl>

                        {/* Message */}
                        {invitation.message && (
                          <div className="mt-3 rounded-[22px] border border-zinc-200/80 bg-zinc-50/90 p-3 dark:border-zinc-700/60 dark:bg-zinc-800/50">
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

                        {invitation.status === 'accepted' && (
                          <p className={cn('mt-3 flex items-center gap-2 text-xs font-medium', muted)}>
                            <CheckCircle2 size={14} className={ICON_TONE.emerald} />
                            <span>You accepted this invitation.</span>
                          </p>
                        )}

                        {invitation.status === 'declined' && (
                          <p className={cn('mt-3 flex items-center gap-2 text-xs', muted)}>
                            <DeclinedIcon size={14} className={ICON_TONE.red} />
                            <span>You declined this invitation.</span>
                          </p>
                        )}

                        {/* Actions */}
                        <div className="inbox-item-actions mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                          {isPending && (
                            <>
                              <button
                                type="button"
                                disabled={isResponding}
                                onClick={() => acceptMutation.mutate(invitation.id)}
                                className={cn(buttonBase, 'min-h-10 border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300')}
                              >
                                {isAccepting ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Check size={14} />
                                )}
                                <span>
                                  {isAccepting ? 'Accepting...' : 'Accept invitation'}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={isResponding}
                                onClick={() => declineMutation.mutate(invitation.id)}
                                className={cn(dangerButton, 'min-h-10 px-4 py-1.5 text-xs')}
                              >
                                {isDeclining ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <X size={14} />
                                )}
                                <span>{isDeclining ? 'Declining...' : 'Decline'}</span>
                              </button>
                            </>
                          )}

                          {invitation.status === 'accepted' && invitation.project?.id && (
                            <Link
                              to={`/app/projects/${invitation.project.id}`}
                              className={cn(primaryButton, 'min-h-9 px-4 py-1.5 text-xs')}
                            >
                              <span>Open project</span>
                              <ExternalLink size={13} />
                            </Link>
                          )}

                          <button
                            type="button"
                            disabled={isResponding || !invitation.id}
                            aria-busy={isDeletingItem}
                            onClick={() =>
                              clearInboxMutation.mutate({ id: invitation.id })
                            }
                            className={cn(dangerButton, 'min-h-10 px-3.5 py-1.5 text-xs')}
                          >
                            {isDeletingItem ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Trash2 size={14} className={ICON_TONE.red} />
                            )}
                            <span>{isDeletingItem ? 'Deleting...' : 'Delete'}</span>
                          </button>
                        </div>
                      </div>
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
