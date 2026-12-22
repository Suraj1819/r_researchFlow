import { mergePrefill, useAssistantPrefill } from '../../lib/assistantPrefill';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../features/auth/AuthContext';
import { supabase } from '../../lib/supabase';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';


/* -------------------------------------------------------
   Styles (Extra Rounded Circular Matte-Gray System)
------------------------------------------------------- */

const layoutStyles = `
  html {
    scroll-behavior: smooth;
    overscroll-behavior-y: none;
  }

  main:has(.faculty-profile-page) > .rf-page-enter {
    max-inline-size: none !important;
    inline-size: 100%;
    min-inline-size: 0;
    padding-block-start: 0.5rem !important;
    box-sizing: border-box;
  }

  @media (min-width: 1024px) {
    main:has(.faculty-profile-page) > .rf-page-enter {
      padding-inline: 1.75rem;
    }
  }

  .profile-page {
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

  .profile-page .profile-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .profile-page .profile-card { border-radius: 34px; }
  }
  .profile-page .profile-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .profile-page .profile-panel { border-radius: 30px; }
  }
  .profile-page .profile-icon { border-radius: 9999px; }

  .profile-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .profile-control) {
    border-radius: 9999px;
  }

  .profile-page :is(button, a, select, label.profile-control):focus-visible,
  .profile-page label.profile-control:focus-within {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .profile-page .profile-field-with-icon {
    padding-inline-start: 2.75rem;
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
------------------------------------------------------- */

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={cn('shrink-0', className)}
        {...props}
      >
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const BadgeCheck = solidIcon('M12 1.9l2.45 1.8 3.03-.02.93 2.89 2.46 1.78L19.92 11.25l.95 2.9-2.46 1.78-.93 2.89-3.03-.02L12 20.6l-2.45-1.8-3.03.02-.93-2.89-2.46-1.78.95-2.9-.95-2.9 2.46-1.78.93-2.89 3.03.02L12 1.9Zm4.03 7.38a1 1 0 0 0-1.42-1.4l-3.86 3.9-1.46-1.46a1 1 0 0 0-1.42 1.42l2.17 2.17a1 1 0 0 0 1.42 0l4.57-4.63Z');
const BookOpen = solidIcon('M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z', 'nonzero');
const Building2 = solidIcon('M6 2.5h8A2 2 0 0 1 16 4.5V9h2.5a2 2 0 0 1 2 2v9.25a1.25 1.25 0 0 1-1.25 1.25H4.75A.75.75 0 0 1 4 20.75V4.5a2 2 0 0 1 2-2ZM7 6v2h2V6H7Zm4 0v2h2V6h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm5-2v2h2v-2h-2Zm0 4v2h2v-2h-2Z');
const Camera = solidIcon('M8 4h8l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2Zm4 5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const CodeRepoIcon = solidIcon('M7 2.75a3 3 0 0 1 1.2 5.75v1.25c0 .7.55 1.25 1.25 1.25h5.1c.7 0 1.25-.55 1.25-1.25V8.5a3 3 0 1 1 2.4 0v1.25a3.65 3.65 0 0 1-3.65 3.65H13.2v2.1a3 3 0 1 1-2.4 0v-2.1H9.45A3.65 3.65 0 0 1 5.8 9.75V8.5A3 3 0 0 1 7 2.75Z');
const Copy = solidIcon('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const Edit3 = solidIcon('M16.86 3.49a2.25 2.25 0 0 1 3.18 3.18L8.29 18.42a2.25 2.25 0 0 1-1.06.59l-3.44.86a.75.75 0 0 1-.91-.91l.86-3.44a2.25 2.25 0 0 1 .59-1.06L16.86 3.49ZM15.8 6.67l-9.9 9.9-.42 1.69 1.69-.42 9.9-9.9-1.27-1.27Z');
const ExternalLink = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const Eye = solidIcon('M12 4.75c4.9 0 8.7 3.05 10.4 6.55a1.6 1.6 0 0 1 0 1.4c-1.7 3.5-5.5 6.55-10.4 6.55S3.3 16.2 1.6 12.7a1.6 1.6 0 0 1 0-1.4C3.3 7.8 7.1 4.75 12 4.75Zm0 3.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const Globe = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM4.7 11h3.05c.1-1.9.5-3.6 1.15-4.9A7.55 7.55 0 0 0 4.7 11Zm0 2a7.55 7.55 0 0 0 4.2 4.9c-.65-1.3-1.05-3-1.15-4.9H4.7Zm5.05-2h4.5c-.15-2.9-1.25-5.7-2.25-6.4-1 .7-2.1 3.5-2.25 6.4Zm0 2c.15 2.9 1.25 5.7 2.25 6.4 1-.7 2.1-3.5 2.25-6.4h-4.5Zm6.5 0c-.1 1.9-.5 3.6-1.15 4.9A7.55 7.55 0 0 0 19.3 13h-3.05Zm3.05-2a7.55 7.55 0 0 0-4.2-4.9c.65 1.3 1.05 3 1.15 4.9h3.05Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero');
const Hash = solidIcon('M10.3 3.3a1.2 1.2 0 0 1 .9 1.45L10.65 7h3.9l.7-2.8a1.2 1.2 0 1 1 2.33.58L17.03 7H19a1.2 1.2 0 0 1 0 2.4h-2.57l-1.3 5.2H18a1.2 1.2 0 0 1 0 2.4h-3.47l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L12.05 17h-3.9l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L5.67 17H4a1.2 1.2 0 0 1 0-2.4h2.27l1.3-5.2H5a1.2 1.2 0 0 1 0-2.4h3.17l.7-2.8a1.2 1.2 0 0 1 1.43-.9Zm-.25 6.1-1.3 5.2h3.9l1.3-5.2h-3.9Z');
const Link2 = solidIcon('M10.6 13.4a1 1 0 0 1 0-1.4l2.8-2.8a3 3 0 0 1 4.24 4.24l-1.4 1.4a1 1 0 0 1-1.42-1.42l1.4-1.4a1 1 0 0 0-1.41-1.41l-2.8 2.8a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-2.8 2.8a3 3 0 0 1-4.24-4.24l1.4-1.4a1 1 0 0 1 1.42 1.42l-1.4 1.4a1 1 0 0 0 1.41 1.41l2.8-2.8a1 1 0 0 1 1.4 0Z', 'nonzero');
const Loader2 = solidIcon('M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const Mail = solidIcon('M4.5 4.5h15a2.25 2.25 0 0 1 2.1 1.45L12 12.3 2.4 5.95A2.25 2.25 0 0 1 4.5 4.5ZM2.25 8.4l9.13 6.05a1.1 1.1 0 0 0 1.24 0l9.13-6.05v8.85a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V8.4Z');
const ProfileIcon = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm3.75 4a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM5 16.75h7.5c0-2-1.7-3.4-3.75-3.4S5 14.75 5 16.75ZM14.5 9a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Zm0 3.75a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const Save = solidIcon('M5.25 3h11.1c.6 0 1.17.24 1.59.66l2.4 2.4c.42.42.66.99.66 1.59v11.1A2.25 2.25 0 0 1 18.75 21H5.25A2.25 2.25 0 0 1 3 18.75V5.25A2.25 2.25 0 0 1 5.25 3ZM7 5v3.5h8V5H7Zm5 7.25a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z');
const SessionCalendar = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm2.5 3.75a.95.95 0 0 1 .95-.95h7.6a.95.95 0 1 1 0 1.9H8.2a.95.95 0 0 1-.95-.95Z');
const AcademicYearLayers = solidIcon('M12 2.5 2.5 7l9.5 4.5L21.5 7 12 2.5Zm-8.5 7.4L12 14l8.5-4.1 1 2L12 16.5 2.5 11.9l1-2Zm0 4.5L12 18.5l8.5-4.1 1 2L12 21 2.5 16.4l1-2Z', 'nonzero');
const Trash2 = solidIcon('M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const UserRound = solidIcon('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const X = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');

/* -------------------------------------------------------
   Matte-gray neutral tokens
------------------------------------------------------- */

const card =
  'profile-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'profile-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const fieldBase =
  'w-full min-w-0 border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800 dark:focus:ring-zinc-400/15 sm:text-sm';

const input = `${fieldBase} min-h-11 rounded-full`;
const textArea = `${fieldBase} min-h-24 resize-y rounded-[28px] leading-6 sm:min-h-28 sm:rounded-[32px]`;
const inputWithIcon = `${input} profile-field-with-icon`;

const label =
  'mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full profile-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#324a63] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577494]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80 sm:px-4',
);

const dangerButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-rose-700 hover:bg-rose-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-300 dark:hover:bg-rose-950/30 sm:px-4',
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

const EMPTY_ICON = 'text-zinc-400 dark:text-zinc-500';

function isFilled(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim() !== '';
}

function adaptiveIconClass(filled, tone) {
  return filled ? ICON_TONE[tone] || ICON_TONE.slate : EMPTY_ICON;
}

/* -------------------------------------------------------
   UI Building Blocks
------------------------------------------------------- */

function SectionHeading({ icon: Icon, title, description, number, action, tone = 'slate' }) {
  return (
    <div className="mb-4 flex min-w-0 flex-col gap-3 border-b border-zinc-100 pb-3.5 dark:border-zinc-700/60 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pb-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
          <Icon aria-hidden="true" size={18} className={ICON_TONE[tone]} />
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
            <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
              {description}
            </p>
          )}
        </div>
      </div>

      {action ? <div className="flex max-w-full flex-wrap items-center gap-2 sm:shrink-0">{action}</div> : null}
    </div>
  );
}

function InfoRow({ icon: Icon, label: rowLabel, children, filled = false, tone = 'slate' }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3 py-3 text-sm sm:items-center sm:gap-4">
      <span className="inline-flex shrink-0 items-center gap-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
        <Icon size={15} className={cn('shrink-0 transition-colors', adaptiveIconClass(filled, tone))} />
        <span className="whitespace-nowrap">{rowLabel}</span>
      </span>
      <span className="min-w-0 break-words text-right text-xs font-semibold leading-5 text-zinc-800 dark:text-zinc-100 sm:text-sm">
        {children}
      </span>
    </div>
  );
}

function Field({ label: fieldLabel, htmlFor, required, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className={label}>
        <span className="inline-flex items-center gap-1.5">
          <span>{fieldLabel}</span>
          {required && (
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </span>
      </label>
      {children}
    </div>
  );
}

function IconInput({ icon: Icon, className, endAdornment, tone = 'slate', filledValue, ...props }) {
  const filled = filledValue !== undefined ? isFilled(filledValue) : isFilled(props.value);
  return (
    <div className="relative flex items-center">
      <span
        className={cn(
          'pointer-events-none absolute inset-y-0 left-4 flex items-center transition-colors',
          adaptiveIconClass(filled, tone),
        )}
      >
        <Icon aria-hidden="true" size={16} />
      </span>
      <input
        className={cn(
          inputWithIcon,
          endAdornment && 'pr-20',
          className,
        )}
        {...props}
      />
      {endAdornment ? (
        <div className="absolute inset-y-0 right-2 flex items-center gap-1">
          {endAdornment}
        </div>
      ) : null}
    </div>
  );
}

function IconSelect({ icon: Icon, className, children, tone = 'slate', filledValue, ...props }) {
  const filled = filledValue !== undefined ? isFilled(filledValue) : isFilled(props.value);
  return (
    <div className="relative flex items-center">
      <span
        className={cn(
          'pointer-events-none absolute inset-y-0 left-4 flex items-center transition-colors',
          adaptiveIconClass(filled, tone),
        )}
      >
        <Icon aria-hidden="true" size={16} />
      </span>
      <select
        className={cn(
          inputWithIcon,
          'appearance-none pr-10',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-zinc-400 dark:text-zinc-500">
        <ChevronDown aria-hidden="true" size={16} />
      </span>
    </div>
  );
}

/* -------------------------------------------------------
   Config & Helpers
------------------------------------------------------- */

const ACADEMIC_YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Other'];
const SEMESTER_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8'];

function buildFormState(source) {
  return {
    full_name: source?.full_name ?? '',
    bio: source?.bio ?? '',
    registration_number: source?.registration_number ?? '',
    roll_number: source?.roll_number ?? '',
    academic_year: source?.academic_year ?? '',
    semester: source?.semester !== undefined && source?.semester !== null ? String(source.semester) : '',
    session_year: source?.session_year ?? '',
    branch: source?.branch ?? '',
    github_url: source?.github_url ?? '',
    linkedin_url: source?.linkedin_url ?? '',
    portfolio_url: source?.portfolio_url ?? '',
  };
}

async function loadAcademicDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

const professionalLinksConfig = [
  {
    key: 'github_url',
    label: 'GitHub',
    icon: CodeRepoIcon,
    tone: 'violet',
    placeholder: 'https://github.com/username',
  },
  {
    key: 'linkedin_url',
    label: 'LinkedIn Profile',
    icon: ProfileIcon,
    tone: 'sky',
    placeholder: 'https://linkedin.com/in/username',
  },
  {
    key: 'portfolio_url',
    label: 'Portfolio',
    icon: Globe,
    tone: 'emerald',
    placeholder: 'https://your-portfolio.com',
  },
];

/* -------------------------------------------------------
   Main ProfilePage Component
------------------------------------------------------- */

export default function FacultyProfile() {
  const pageRef = useRef(null);
  const queryClient = useQueryClient();
  const { profile, user, refreshProfile } = useAuth();
  const [refreshFeedback, setRefreshFeedback] = useState(null);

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

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState(() => buildFormState(profile));
  const formStateRef = useRef(formState);
  formStateRef.current = formState;

  useEffect(() => {
    if (!isEditing) {
      const synced = buildFormState(profile);
      setFormState(synced);
      formStateRef.current = synced;
    }
  }, [isEditing, profile]);

  const setField = (key, value) => {
    setFormState((prev) => {
      const next = { ...prev, [key]: value };
      formStateRef.current = next;
      return next;
    });
  };

  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadAcademicDepartments,
    enabled: isEditing || Boolean(profile?.branch),
    staleTime: 60_000,
    retry: false,
  });

  const branchCode = profile?.branch?.trim();
  const departmentName = departments.find(
    ({ code }) => code?.trim().toUpperCase() === branchCode?.toUpperCase(),
  )?.name;
  const branchLabel = departmentName ? `${departmentName} (${branchCode})` : branchCode || 'Not specified';

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState('');

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [viewPhotoOpen, setViewPhotoOpen] = useState(false);
  const [confirmDeleteInline, setConfirmDeleteInline] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState(false);

  useEffect(() => {
    if (!viewPhotoOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [viewPhotoOpen]);

  const fileRef = useRef(null);
  const photoMenuRef = useRef(null);

  useAssistantPrefill(
    profile ? 'profile' : null,
    (draft) => {
      const saved = buildFormState(profile);
      const current = isEditing ? { ...saved, ...formStateRef.current } : saved;
      const next = mergePrefill(current, draft);
      const changedKeys = Object.keys(saved).filter((key) => next[key] !== current[key]);

      if (changedKeys.length) {
        const updated = { ...formStateRef.current };
        for (const key of changedKeys) {
          updated[key] = next[key];
        }
        setFormState(updated);
        formStateRef.current = updated;
        setIsEditing(true);
      }

      return changedKeys;
    },
    user?.id,
  );

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (photoMenuRef.current && !photoMenuRef.current.contains(event.target)) {
        setPhotoMenuOpen(false);
        setConfirmDeleteInline(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !deletingPhoto) {
        setPhotoMenuOpen(false);
        setConfirmDeleteInline(false);
        setViewPhotoOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [deletingPhoto]);

  const copyLinkToClipboard = async (key, urlValue) => {
    const trimmed = String(urlValue || '').trim();
    if (!trimmed) return;
    try {
      await navigator.clipboard.writeText(trimmed);
      setCopiedLinkKey(key);
      toast.success('Link copied to clipboard');
      setTimeout(() => setCopiedLinkKey(''), 1800);
    } catch {
      toast.error('Unable to copy link');
    }
  };

  const isValidUrl = (val) => {
    const trimmed = String(val || '').trim();
    if (!trimmed) return true;
    try {
      const url = new URL(trimmed);
      return ['http:', 'https:'].includes(url.protocol);
    } catch {
      return false;
    }
  };

  const onSave = async (event) => {
    event?.preventDefault();
    const values = formStateRef.current;

    if (!values.full_name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    if (!values.branch.trim()) {
      toast.error('Please select your branch. Branch is required for faculty project routing.');
      return;
    }

    const selectedBranch = values.branch.trim().toUpperCase();
    const previousBranch = String(profile?.branch || '').trim().toUpperCase();
    if (selectedBranch !== previousBranch &&
        !departments.some(({ code }) => String(code || '').trim().toUpperCase() === selectedBranch)) {
      toast.error('Select a valid active branch from the list.');
      return;
    }

    for (const item of professionalLinksConfig) {
      if (!isValidUrl(values[item.key])) {
        toast.error(`Enter a valid URL for ${item.label} including https://`);
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        full_name: values.full_name.trim(),
        bio: values.bio.trim() || null,
        registration_number: values.registration_number.trim() || null,
        roll_number: values.roll_number.trim() || null,
        academic_year: values.academic_year.trim() || null,
        semester: values.semester.trim() || null,
        session_year: String(values.session_year ?? '').trim() || null,
        branch: selectedBranch,
        github_url: values.github_url.trim() || null,
        linkedin_url: values.linkedin_url.trim() || null,
        portfolio_url: values.portfolio_url.trim() || null,
      };

      await api.updateProfile(payload);
      if (String(profile?.branch || '').trim().toUpperCase() !== payload.branch) {
        queryClient.clear();
      }
      await refreshProfile?.();

      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const onAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Choose a JPG, PNG, or WebP image');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2 MB');
      event.target.value = '';
      return;
    }

    setUploading(true);

    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `${user.id}/avatar.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, {
          upsert: true,
          contentType: file.type,
        });

      let avatarUrl;

      if (uploadError) throw new Error(uploadError.message || 'Unable to upload avatar. Check the avatars bucket.');
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      avatarUrl = `${data.publicUrl}?t=${Date.now()}`;

      await api.updateProfile({ avatar_url: avatarUrl });
      await refreshProfile?.();

      setPhotoMenuOpen(false);
      setConfirmDeleteInline(false);
      setViewPhotoOpen(false);
      toast.success('Profile photo updated');
    } catch (error) {
      console.error('Profile photo upload failed:', error);
      toast.error(error?.message || 'Photo upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onDeleteAvatar = async () => {
    if (!user || !profile?.avatar_url || deletingPhoto) return;

    setDeletingPhoto(true);

    try {
      const avatarUrl = profile.avatar_url;
      const isAvatarStorageUrl =
        avatarUrl.includes('/storage/v1/object/public/avatars/') ||
        avatarUrl.includes('/storage/v1/object/sign/avatars/');

      if (isAvatarStorageUrl) {
        const url = new URL(avatarUrl);
        const marker = '/avatars/';
        const markerIndex = url.pathname.indexOf(marker);

        if (markerIndex !== -1) {
          const storagePath = decodeURIComponent(url.pathname.slice(markerIndex + marker.length));
          if (storagePath) {
            const { error } = await supabase.storage.from('avatars').remove([storagePath]);
            if (error) throw error;
          }
        }
      }

      await api.updateProfile({ avatar_url: null });
      await refreshProfile?.();

      setPhotoMenuOpen(false);
      setConfirmDeleteInline(false);
      setViewPhotoOpen(false);
      toast.success('Profile photo deleted');
    } catch (error) {
      console.error('Profile photo deletion failed:', error);
      toast.error(error?.message || 'Could not delete profile photo');
    } finally {
      setDeletingPhoto(false);
    }
  };

  const handleRefresh = async () => {
    if (refreshing || saving || uploading || deletingPhoto) return;
    setRefreshing(true);
    setRefreshFeedback(null);

    try {
      const [profileResult, departmentResult] = await Promise.allSettled([
        refreshProfile(),
        ...(isEditing || branchCode ? [reloadDepartments({ throwOnError: true, cancelRefetch: false })] : []),
      ]);

      if (profileResult.status === 'rejected' || !profileResult.value) {
        setRefreshFeedback({ error: true, message: 'Could not refresh your profile. Please try again.' });
      } else if (departmentResult?.status === 'rejected') {
        setRefreshFeedback({ error: true, message: 'Profile refreshed. Department information could not be updated.' });
      } else {
        setRefreshFeedback({
          error: false,
          message: isEditing ? 'Profile refreshed. Your unsaved edits were kept.' : 'Profile refreshed.',
        });
      }
    } finally {
      setRefreshing(false);
    }
  };

  const startEditing = ({ scrollToTopOnMobile = false } = {}) => {
    if (saving || uploading || deletingPhoto) return;
    const prefilled = buildFormState(profile);
    setFormState(prefilled);
    formStateRef.current = prefilled;
    setIsEditing(true);

    if (scrollToTopOnMobile) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop > 0) {
          parent.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    }
  };

  const cancelEdit = () => {
    const resetValues = buildFormState(profile);
    setFormState(resetValues);
    formStateRef.current = resetValues;
    setIsEditing(false);
  };

  const activeSource = isEditing ? formState : buildFormState(profile);
  const trackableKeys = [
    'full_name',
    'bio',
    'registration_number',
    'roll_number',
    'academic_year',
    'semester',
    'session_year',
    'branch',
    'github_url',
    'linkedin_url',
    'portfolio_url',
  ];
  const filledCount = trackableKeys.filter((k) => isFilled(activeSource[k])).length;
  const completionPercent = Math.round((filledCount / trackableKeys.length) * 100);
  const connectedLinks = professionalLinksConfig.filter((item) => isFilled(activeSource[item.key]));

  return (
    <div
      ref={pageRef}
      className="profile-page faculty-profile-page w-full min-w-0 space-y-3.5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-zinc-950 dark:text-white sm:space-y-5 md:pb-10"
    >
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title="Profile" icon={UserRound} />
      </div>

      {/* Tablet & Desktop Header Card */}
      <section className={cn(card, 'hidden p-4 sm:p-6 md:block')}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}>
              <UserRound size={22} className={ICON_TONE.violet} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('text-xs font-semibold', muted)}>Account</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {profile?.role || 'Faculty'}
                </span>
              </div>
              <h1 className="mt-1 break-words text-xl font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl">
                My Profile
              </h1>
              <p className={cn('mt-0.5 hidden text-xs leading-5 sm:block sm:text-sm', muted)}>
                View and edit your personal information, faculty details and professional links.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || saving || uploading || deletingPhoto}
              aria-busy={refreshing}
              className={cn(
                buttonBase,
                'w-full border border-zinc-300 bg-white text-zinc-800 shadow-sm hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 sm:w-[132px]',
              )}
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Refreshing' : 'Refresh'}</span>
            </button>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => startEditing({ scrollToTopOnMobile: false })}
                disabled={saving || uploading || deletingPhoto}
                className={cn(primaryButton, 'inline-flex w-full sm:w-[146px]')}
              >
                <Edit3 size={15} />
                <span>Edit profile</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className={cn(secondaryButton, 'inline-flex w-full sm:w-[132px]')}
              >
                <X size={15} />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>

        {refreshFeedback && (
          <p
            role={refreshFeedback.error ? 'alert' : 'status'}
            className={cn(
              'mt-3.5 rounded-full border px-4 py-2 text-xs font-medium sm:text-sm',
              refreshFeedback.error
                ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
            )}
          >
            {refreshFeedback.message}
          </p>
        )}
      </section>

      {/* Top Profile Card with Right-Side Overview Panel on Laptop/Desktop */}
      <section className={cn(card, 'overflow-visible lg:min-h-[25rem]')}>
        <div className="h-20 rounded-t-[28px] border-b border-zinc-200/80 bg-zinc-100/90 dark:border-zinc-700/60 dark:bg-zinc-800/80 sm:h-28 sm:rounded-t-[34px]" />

        <div className="relative px-4 pb-6 sm:px-8 sm:pb-8">
          <div
            ref={photoMenuRef}
            className="absolute -top-14 left-4 sm:-top-16 sm:left-8"
          >
            <div className="group relative h-28 w-28 sm:h-32 sm:w-32">
              <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-white bg-zinc-100 shadow-lg ring-1 ring-zinc-200 dark:border-zinc-900 dark:bg-zinc-800 dark:ring-zinc-700">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setPhotoMenuOpen((open) => !open);
                    setConfirmDeleteInline(false);
                  }}
                  className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:opacity-70"
                  aria-label="Open profile photo options"
                  aria-expanded={photoMenuOpen}
                >
                  {uploading ? (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      <Loader2 size={28} className="animate-spin" />
                    </div>
                  ) : profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile?.full_name || 'Profile'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
                      <UserRound size={48} />
                    </div>
                  )}
                </button>

                {!uploading && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoMenuOpen((open) => !open);
                      setConfirmDeleteInline(false);
                    }}
                    title="Photo options"
                    aria-label="Photo options"
                    className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-md">
                      <Edit3 size={17} />
                    </span>
                  </button>
                )}
              </div>

              {photoMenuOpen && (
                <div className="absolute left-0 top-full z-40 mt-3 w-52 overflow-visible rounded-[24px] border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                  {profile?.avatar_url && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoMenuOpen(false);
                        setConfirmDeleteInline(false);
                        setViewPhotoOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <Eye size={16} className={ICON_TONE.sky} />
                      <span>View photo</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      setPhotoMenuOpen(false);
                      setConfirmDeleteInline(false);
                      fileRef.current?.click();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Camera size={16} className={ICON_TONE.violet} />
                    <span>Change photo</span>
                  </button>

                  {profile?.avatar_url && (
                    <div className="relative">
                      <button
                        type="button"
                        disabled={deletingPhoto}
                        onClick={() => setConfirmDeleteInline((prev) => !prev)}
                        className="flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 size={16} />
                        <span>Delete photo</span>
                      </button>

                      {confirmDeleteInline && (
                        <div
                          role="alertdialog"
                          aria-label="Confirm delete profile photo"
                          className="absolute left-0 top-full z-50 mt-2 flex w-56 flex-col gap-2.5 rounded-[22px] border border-zinc-200 bg-white p-3 shadow-xl dark:border-zinc-700 dark:bg-zinc-900 sm:left-full sm:top-1/2 sm:ml-2.5 sm:mt-0 sm:-translate-y-1/2"
                        >
                          <p className="px-1 text-xs font-semibold text-zinc-900 dark:text-white">
                            Delete this photo?
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingPhoto}
                              onClick={() => setConfirmDeleteInline(false)}
                              className={cn(secondaryButton, 'min-h-9 flex-1 px-3 py-1.5 text-xs')}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={deletingPhoto}
                              onClick={onDeleteAvatar}
                              className={cn(
                                buttonBase,
                                'min-h-9 flex-1 border border-rose-600 bg-rose-600 px-3 py-1.5 text-xs text-white hover:bg-rose-700',
                              )}
                            >
                              {deletingPhoto ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Trash2 size={13} />
                              )}
                              <span>{deletingPhoto ? '...' : 'Delete'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onAvatar}
              />
            </div>
          </div>

          <div className="grid gap-6 pt-16 sm:pt-20 lg:grid-cols-12 lg:items-start lg:gap-8">
            <div className="min-w-0 lg:col-span-7">
              {isEditing ? (
                <div className="max-w-md">
                  <Field label="Full name" htmlFor="profile-full-name" required>
                    <IconInput
                      id="profile-full-name"
                      name="full_name"
                      icon={UserRound}
                      tone="violet"
                      value={formState.full_name}
                      onChange={(e) => setField('full_name', e.target.value)}
                      placeholder="Your full name"
                    />
                  </Field>
                </div>
              ) : (
                <h2 className="break-words text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                  {profile?.full_name || 'Your Name'}
                </h2>
              )}

              <div className={cn('mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm', muted)}>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-0.5 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {profile?.role || 'Faculty'}
                </span>

                {user?.email && (
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
                    <Mail size={14} className={ICON_TONE.orange} />
                    <span className="break-all">{user.email}</span>
                  </span>
                )}
              </div>

              <div className="mt-4 max-w-2xl">
                {isEditing ? (
                  <Field label="Bio" htmlFor="profile-bio">
                    <textarea
                      id="profile-bio"
                      name="bio"
                      className={textArea}
                      maxLength={500}
                      value={formState.bio}
                      onChange={(e) => setField('bio', e.target.value)}
                      placeholder="Write a short introduction about yourself..."
                    />
                  </Field>
                ) : (
                  <p className="break-words text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                    {profile?.bio || 'No bio added yet. Click “Edit profile” to add one.'}
                  </p>
                )}
              </div>
            </div>
            
          </div>
        </div>
      </section>

      <form id="profile-edit-form" onSubmit={onSave} className="space-y-4 sm:space-y-5">
        {/* 01: Academic Information */}
        <section className={cn(card, 'p-4 sm:p-6')}>
          <SectionHeading
            icon={GraduationCap}
            title="Academic Information"
            description="Your college identifiers and academic details."
            number="01"
            tone="emerald"
          />

          {!profile?.branch?.trim() && (
                  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                    <span><strong>Branch required.</strong> Select your department to receive faculty projects.</span>
                    {!isEditing && <button type="button" onClick={() => startEditing({ scrollToTopOnMobile: true })} className={cn(primaryButton, 'px-4')}>Complete profile</button>}
                  </div>
                )}

          {isEditing ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field label="Registration / Faculty ID" htmlFor="profile-registration_number">
                <IconInput
                  id="profile-registration_number"
                  name="registration_number"
                  icon={Hash}
                  tone="violet"
                  value={formState.registration_number}
                  onChange={(e) => setField('registration_number', e.target.value)}
                  placeholder="Enter registration or faculty ID"
                />
              </Field>

              <Field label="Staff ID" htmlFor="profile-roll_number">
                <IconInput
                  id="profile-roll_number"
                  name="roll_number"
                  icon={BadgeCheck}
                  tone="emerald"
                  value={formState.roll_number}
                  onChange={(e) => setField('roll_number', e.target.value)}
                  maxLength={50}
                  placeholder="Enter staff ID"
                />
              </Field>

              <Field label="Academic year" htmlFor="profile-academic_year">
                <IconSelect
                  id="profile-academic_year"
                  name="academic_year"
                  icon={AcademicYearLayers}
                  tone="violet"
                  value={formState.academic_year}
                  onChange={(e) => setField('academic_year', e.target.value)}
                >
                  <option value="">Select academic year</option>
                  {formState.academic_year && !ACADEMIC_YEAR_OPTIONS.includes(String(formState.academic_year)) && (
                    <option value={formState.academic_year}>{formState.academic_year}</option>
                  )}
                  {ACADEMIC_YEAR_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </IconSelect>
              </Field>

              <Field label="Semester" htmlFor="profile-semester">
                <IconSelect
                  id="profile-semester"
                  name="semester"
                  icon={GraduationCap}
                  tone="emerald"
                  value={formState.semester}
                  onChange={(e) => setField('semester', e.target.value)}
                >
                  <option value="">Select semester</option>
                  {formState.semester && !SEMESTER_OPTIONS.includes(String(formState.semester)) && (
                    <option value={formState.semester}>{formState.semester}</option>
                  )}
                  {SEMESTER_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {`Semester ${option}`}
                    </option>
                  ))}
                </IconSelect>
              </Field>

              <Field label="Session" htmlFor="profile-session-year">
                <IconInput
                  id="profile-session-year"
                  name="session_year"
                  icon={SessionCalendar}
                  tone="sky"
                  value={formState.session_year}
                  onChange={(e) => setField('session_year', e.target.value)}
                  placeholder="e.g. 2023-2027"
                />
              </Field>

              <Field label="Branch (required)" htmlFor="profile-branch">
                <IconSelect
                  id="profile-branch"
                  name="branch"
                  required
                  icon={BookOpen}
                  tone="orange"
                  value={formState.branch}
                  onChange={(e) => setField('branch', e.target.value)}
                >
                  <option value="">
                    {departmentsLoading && !departments.length ? 'Loading branches…' : 'Select branch'}
                  </option>
                  {formState.branch && !departments.some(({ code }) => code === formState.branch) && (
                    <option value={formState.branch}>{formState.branch} (saved)</option>
                  )}
                  {departments.map(({ code, name }) => (
                    <option key={code} value={code}>
                      {name} ({code})
                    </option>
                  ))}
                </IconSelect>
                {!departmentsLoading && !departments.length && (
                  <p role="status" className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                    {departmentsFailed ? 'Could not load branches.' : 'No active branches are available.'}{' '}
                    <button
                      type="button"
                      onClick={() => reloadDepartments()}
                      className="rounded-full px-1.5 font-semibold text-zinc-700 underline dark:text-zinc-300"
                    >
                      Retry
                    </button>
                  </p>
                )}
              </Field>
            </div>
          ) : (
            <div className="grid border-t border-zinc-100 pt-1 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
              <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
                <InfoRow
                  icon={Hash}
                  label="Registration / Faculty ID"
                  filled={isFilled(profile?.registration_number)}
                  tone="violet"
                >
                  {profile?.registration_number || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={BadgeCheck}
                  label="Staff ID"
                  filled={isFilled(profile?.roll_number)}
                  tone="emerald"
                >
                  {profile?.roll_number || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={AcademicYearLayers}
                  label="Academic Year"
                  filled={isFilled(profile?.academic_year)}
                  tone="violet"
                >
                  {profile?.academic_year || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
              </div>

              <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
                <InfoRow
                  icon={GraduationCap}
                  label="Semester"
                  filled={isFilled(profile?.semester)}
                  tone="emerald"
                >
                  {profile?.semester ? `Semester ${profile.semester}` : <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={SessionCalendar}
                  label="Session"
                  filled={isFilled(profile?.session_year)}
                  tone="sky"
                >
                  {profile?.session_year || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={Building2}
                  label="Branch"
                  filled={isFilled(profile?.branch)}
                  tone="orange"
                >
                  {isFilled(profile?.branch) ? branchLabel : <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
              </div>
            </div>
          )}
        </section>

        {/* 02: Professional Links */}
        <section className={cn(card, 'p-4 sm:p-6')}>
          <SectionHeading
            icon={Link2}
            title="Professional links"
            description="Your GitHub, LinkedIn profile and portfolio details."
            number="02"
            tone="orange"
          />

          {isEditing ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {professionalLinksConfig.map((item) => {
                const LinkIcon = item.icon;
                const currentValue = formState[item.key] ?? '';
                const trimmedValue = String(currentValue).trim();

                return (
                  <Field key={item.key} label={item.label} htmlFor={`profile-${item.key}`}>
                    <IconInput
                      id={`profile-${item.key}`}
                      name={item.key}
                      icon={LinkIcon}
                      tone={item.tone}
                      type="url"
                      value={currentValue}
                      onChange={(e) => setField(item.key, e.target.value)}
                      placeholder={item.placeholder}
                      endAdornment={
                        trimmedValue ? (
                          <>
                            <button
                              type="button"
                              onClick={() => copyLinkToClipboard(item.key, trimmedValue)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-700"
                              title={`Copy ${item.label}`}
                            >
                              {copiedLinkKey === item.key ? (
                                <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy size={15} />
                              )}
                            </button>
                            <a
                              href={trimmedValue}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-700"
                              title={`Open ${item.label}`}
                            >
                              <ExternalLink size={15} />
                            </a>
                          </>
                        ) : null
                      }
                    />
                  </Field>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
              {professionalLinksConfig.map((item) => {
                const LinkIcon = item.icon;
                const trimmedValue = String(profile?.[item.key] || '').trim();
                const filled = isFilled(trimmedValue);

                return (
                  <div
                    key={item.key}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span className="inline-flex items-center gap-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                      <LinkIcon
                        size={16}
                        className={cn('shrink-0 transition-colors', adaptiveIconClass(filled, item.tone))}
                      />
                      <span>{item.label}</span>
                    </span>

                    {filled ? (
                      <div className="flex min-w-0 items-center justify-between gap-2 pl-6 sm:justify-end sm:pl-0">
                        <a
                          href={trimmedValue}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all text-sm font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-white"
                        >
                          {trimmedValue.replace(/^https?:\/\//, '')}
                        </a>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => copyLinkToClipboard(item.key, trimmedValue)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                            title={`Copy ${item.label}`}
                            aria-label={`Copy ${item.label}`}
                          >
                            {copiedLinkKey === item.key ? (
                              <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy size={15} />
                            )}
                          </button>
                          <a
                            href={trimmedValue}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                            title={`Open ${item.label}`}
                            aria-label={`Open ${item.label}`}
                          >
                            <ExternalLink size={15} />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className={cn('pl-6 text-sm font-medium sm:pl-0', muted)}>Not provided</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Normal-flow Mobile Edit Profile Button right below Professional Links */}
        {!isEditing && (
          <div className="pt-1 md:hidden">
            <button
              type="button"
              onClick={() => startEditing({ scrollToTopOnMobile: true })}
              disabled={saving || uploading || deletingPhoto}
              className={cn(primaryButton, 'w-full py-3')}
            >
              <Edit3 size={16} aria-hidden="true" />
              <span>Edit profile</span>
            </button>
          </div>
        )}

        {/* Normal-flow Mobile Save / Cancel Actions right below Professional Links while Editing */}
        {isEditing && (
          <div className="grid grid-cols-2 gap-2.5 pt-1 md:hidden">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className={secondaryButton}
            >
              <X size={15} aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className={primaryButton}
            >
              {saving ? (
                <Loader2 size={15} aria-hidden="true" className="animate-spin" />
              ) : (
                <Save size={15} aria-hidden="true" />
              )}
              <span>{saving ? 'Saving…' : 'Save profile'}</span>
            </button>
          </div>
        )}

        {/* Centered Cancel + Save Profile Buttons on Tablet/Desktop View when Editing */}
        {isEditing && (
          <div className="hidden items-center justify-center gap-3 pt-2 md:flex">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className={secondaryButton}
            >
              <X size={15} />
              <span>Cancel</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              className={cn(primaryButton, 'min-h-12 px-7 shadow-md')}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save profile</span>
                </>
              )}
            </button>
          </div>
        )}
      </form>

      {/* Full-screen profile photo preview */}
      {viewPhotoOpen &&
        profile?.avatar_url &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => setViewPhotoOpen(false)}
            role="presentation"
          >
            <button
              type="button"
              onClick={() => setViewPhotoOpen(false)}
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Close profile photo"
            >
              <X size={20} />
            </button>

            <div
              className="w-full max-w-lg text-center"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Profile photo preview"
            >
              <img
                src={profile.avatar_url}
                alt={profile.full_name || 'Profile photo'}
                className="mx-auto max-h-[75vh] max-w-full rounded-[28px] object-contain shadow-2xl"
              />

              <p className="mt-4 text-base font-semibold text-white">
                {profile.full_name || 'Your Name'}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setViewPhotoOpen(false);
                    fileRef.current?.click();
                  }}
                  className={cn(secondaryButton, 'min-h-10 bg-white text-zinc-900')}
                >
                  <Camera size={16} />
                  <span>Change photo</span>
                </button>

                <button
                  type="button"
                  onClick={onDeleteAvatar}
                  disabled={deletingPhoto}
                  className={cn(dangerButton, 'min-h-10')}
                >
                  {deletingPhoto ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  <span>{deletingPhoto ? 'Deleting...' : 'Delete photo'}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}