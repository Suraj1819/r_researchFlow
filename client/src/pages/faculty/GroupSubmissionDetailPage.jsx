import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

/* -------------------------------------------------------
   Styles (Extra Rounded Circular Matte-Gray System)
------------------------------------------------------- */

const fullWidthStyles = `
  html {
    scroll-behavior: smooth;
  }

  :where(main, [role="main"]):has(.faculty-wizard-page),
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-wizard-page),
  :where(div, section, article):has(> .faculty-wizard-page) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-wizard-page),
  :where(div, section, article):has(> .faculty-wizard-page) {
    padding-block-start: 0 !important;
  }

  .faculty-wizard-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-wizard-page .submission-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .faculty-wizard-page .submission-card { border-radius: 34px; }
  }
  .faculty-wizard-page .submission-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .faculty-wizard-page .submission-panel { border-radius: 30px; }
  }
  .faculty-wizard-page .submission-icon { border-radius: 9999px; }

  .faculty-wizard-page :is(button, a):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

  .submission-stats {
    display: none;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (min-width: 1024px) {
    .submission-stats { display: grid; }
  }
`;

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'submission-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const iconBox =
  'submission-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

/* Extra circular-rounded faculty message box */
const textareaInput =
  'w-full min-w-0 min-h-28 resize-y rounded-[28px] border border-zinc-200 bg-zinc-50 px-5 py-4 text-sm leading-6 text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/15 sm:min-h-32 sm:rounded-[32px]';

const fieldLabelCls =
  'mb-2 flex items-center justify-between gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'whitespace-nowrap inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm';

const primaryBtn = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white shadow-sm hover:bg-[#324962] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577393]',
);
const secondaryBtn = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80',
);
const approveBtn = cn(
  buttonBase,
  'border border-emerald-600 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 active:scale-[0.99] dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500',
);
const rejectBtn = cn(
  buttonBase,
  'border border-rose-600 bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:scale-[0.99] dark:border-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500',
);
const rejectOutlineBtn = cn(
  buttonBase,
  'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20',
);
const smallBtn = cn(secondaryBtn, 'min-h-9 px-3.5 text-xs sm:text-xs');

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

const TEXT_TONE = {
  sky: 'text-sky-900 dark:text-sky-100',
  violet: 'text-indigo-950 dark:text-indigo-100',
  emerald: 'text-emerald-950 dark:text-emerald-100',
  amber: 'text-amber-950 dark:text-amber-100',
  orange: 'text-orange-950 dark:text-orange-100',
  red: 'text-rose-900 dark:text-rose-100',
  rose: 'text-rose-900 dark:text-rose-100',
  slate: 'text-zinc-900 dark:text-zinc-100',
};

const TONE_ALIAS = { blue: 'sky', green: 'emerald', neutral: 'slate', teal: 'emerald' };
const resolveTone = (tone) => TONE_ALIAS[tone] || (ICON_TONE[tone] ? tone : 'slate');
const EMPTY_ICON = 'text-zinc-400 dark:text-zinc-500';
const EMPTY_TEXT = 'text-zinc-400 dark:text-zinc-500 italic font-normal';

function isFilled(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim() !== '';
}

function adaptiveIconClass(filled, tone) {
  return filled ? ICON_TONE[resolveTone(tone)] : EMPTY_ICON;
}

function adaptiveTextClass(filled, tone) {
  return filled ? TEXT_TONE[resolveTone(tone)] : EMPTY_TEXT;
}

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

const AlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const ArrowDownCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.5a1.1 1.1 0 1 0-2.2 0v5.75l-1.9-1.9a1.1 1.1 0 1 0-1.56 1.56l3.78 3.78a1.1 1.1 0 0 0 1.56 0l3.78-3.78a1.1 1.1 0 1 0-1.56-1.56l-1.9 1.9V7.75Z');
const Award = solidIcon('M12 2.25a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0 4.25a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5ZM7.25 15.9a8.4 8.4 0 0 0 3.6 1.45l-1.9 4.15-1.55-1.9-2.45.2 2.3-3.9Zm9.5 0 2.3 3.9-2.45-.2-1.55 1.9-1.9-4.15a8.4 8.4 0 0 0 3.6-1.45Z', 'nonzero');
const BadgeCheck = solidIcon('M12 1.9l2.45 1.8 3.03-.02.93 2.89 2.46 1.78L19.92 11.25l.95 2.9-2.46 1.78-.93 2.89-3.03-.02L12 20.6l-2.45-1.8-3.03.02-.93-2.89-2.46-1.78.95-2.9-.95-2.9 2.46-1.78.93-2.89 3.03.02L12 1.9Zm4.03 7.38a1 1 0 0 0-1.42-1.4l-3.86 3.9-1.46-1.46a1 1 0 0 0-1.42 1.42l2.17 2.17a1 1 0 0 0 1.42 0l4.57-4.63Z');
const BookOpen = solidIcon('M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z', 'nonzero');
const Briefcase = solidIcon('M9.5 3h5A2.25 2.25 0 0 1 16.75 5.25V6.5H19a2.75 2.75 0 0 1 2.75 2.75v2.5c-3 1.4-6.25 2.1-9.75 2.1s-6.75-.7-9.75-2.1v-2.5A2.75 2.75 0 0 1 5 6.5h2.25V5.25A2.25 2.25 0 0 1 9.5 3Zm-.25 3.5h5.5V5.25A.25.25 0 0 0 14.5 5h-5a.25.25 0 0 0-.25.25V6.5ZM2.25 13.9c3.02 1.3 6.27 1.95 9.75 1.95s6.73-.65 9.75-1.95v4.85a2.75 2.75 0 0 1-2.75 2.75H5a2.75 2.75 0 0 1-2.75-2.75V13.9Z');
const Building2 = solidIcon('M6 2.5h8A2 2 0 0 1 16 4.5V9h2.5a2 2 0 0 1 2 2v9.25a1.25 1.25 0 0 1-1.25 1.25H4.75A.75.75 0 0 1 4 20.75V4.5a2 2 0 0 1 2-2ZM7 6v2h2V6H7Zm4 0v2h2V6h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm5-2v2h2v-2h-2Zm0 4v2h2v-2h-2Z');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const CheckSquare = solidIcon('M5.5 2.75h13a2.75 2.75 0 0 1 2.75 2.75v13a2.75 2.75 0 0 1-2.75 2.75h-13a2.75 2.75 0 0 1-2.75-2.75v-13A2.75 2.75 0 0 1 5.5 2.75Zm11.03 7.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const Clock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const Code2 = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm4.7 5.3a1 1 0 0 0-1.4 0l-2.5 2.5a1 1 0 0 0 0 1.4l2.5 2.5a1 1 0 0 0 1.4-1.4L7.9 12l1.8-1.8a1 1 0 0 0 0-1.4Zm4.6 0a1 1 0 0 0 0 1.4l1.8 1.8-1.8 1.8a1 1 0 0 0 1.4 1.4l2.5-2.5a1 1 0 0 0 0-1.4l-2.5-2.5a1 1 0 0 0-1.4 0Z');
const Compass = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm4.3 5.45-2.4 5.4a1 1 0 0 1-.5.5l-5.4 2.4 2.4-5.4a1 1 0 0 1 .5-.5l5.4-2.4ZM12 10.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z');
const Copy = solidIcon('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const Download = solidIcon('M12 2.75a1.3 1.3 0 0 1 1.3 1.3v8.06l2.58-2.58a1.3 1.3 0 0 1 1.84 1.84l-4.8 4.8a1.3 1.3 0 0 1-1.84 0l-4.8-4.8a1.3 1.3 0 0 1 1.84-1.84l2.58 2.58V4.05A1.3 1.3 0 0 1 12 2.75ZM4.5 17.25a1.3 1.3 0 0 1 1.3 1.3v.15h12.4v-.15a1.3 1.3 0 0 1 2.6 0v.75a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2v-.75a1.3 1.3 0 0 1 1.3-1.3Z');
const ExternalLink = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const Eye = solidIcon('M12 4.75c4.9 0 8.7 3.05 10.4 6.55a1.6 1.6 0 0 1 0 1.4c-1.7 3.5-5.5 6.55-10.4 6.55S3.3 16.2 1.6 12.7a1.6 1.6 0 0 1 0-1.4C3.3 7.8 7.1 4.75 12 4.75Zm0 3.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const FileArchive = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM9 4.5v1.75h1.75V4.5H9Zm1.75 1.75V8h1.75V6.25h-1.75ZM9 8v1.75h1.75V8H9Zm.25 3.5a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-3ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileCheck2 = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM15.8 12.3a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 0 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileCode2 = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM10.2 11.3a.9.9 0 0 0-1.27 0l-2.1 2.1a.9.9 0 0 0 0 1.27l2.1 2.1a.9.9 0 0 0 1.27-1.27l-1.46-1.46 1.46-1.47a.9.9 0 0 0 0-1.27Zm3.6 0a.9.9 0 0 0 0 1.27l1.46 1.47-1.46 1.46a.9.9 0 0 0 1.27 1.27l2.1-2.1a.9.9 0 0 0 0-1.27l-2.1-2.1a.9.9 0 0 0-1.27 0ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileDown = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM12 11.5a.9.9 0 0 0-.9.9v2.43l-.78-.78a.9.9 0 0 0-1.27 1.27l2.3 2.3a.9.9 0 0 0 1.27 0l2.3-2.3a.9.9 0 0 0-1.27-1.27l-.75.75V12.4a.9.9 0 0 0-.9-.9ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileSpreadsheet = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM7.5 11.5v2.25H11V11.5H7.5Zm5.5 0v2.25h3.5V11.5H13Zm-5.5 4.25V18H11v-2.25H7.5Zm5.5 0V18h3.5v-2.25H13ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileText = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM8.25 12a.9.9 0 0 0 0 1.8h7.5a.9.9 0 0 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 0 0 0-1.8h-4.5ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const CodeRepoIcon = solidIcon('M7 2.75a3 3 0 0 1 1.2 5.75v1.25c0 .7.55 1.25 1.25 1.25h5.1c.7 0 1.25-.55 1.25-1.25V8.5a3 3 0 1 1 2.4 0v1.25a3.65 3.65 0 0 1-3.65 3.65H13.2v2.1a3 3 0 1 1-2.4 0v-2.1H9.45A3.65 3.65 0 0 1 5.8 9.75V8.5A3 3 0 0 1 7 2.75Z');
const Globe = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM4.7 11h3.05c.1-1.9.5-3.6 1.15-4.9A7.55 7.55 0 0 0 4.7 11Zm0 2a7.55 7.55 0 0 0 4.2 4.9c-.65-1.3-1.05-3-1.15-4.9H4.7Zm5.05-2h4.5c-.15-2.9-1.25-5.7-2.25-6.4-1 .7-2.1 3.5-2.25 6.4Zm0 2c.15 2.9 1.25 5.7 2.25 6.4 1-.7 2.1-3.5 2.25-6.4h-4.5Zm6.5 0c-.1 1.9-.5 3.6-1.15 4.9A7.55 7.55 0 0 0 19.3 13h-3.05Zm3.05-2a7.55 7.55 0 0 0-4.2-4.9c.65 1.3 1.05 3 1.15 4.9h3.05Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero');
const Hash = solidIcon('M10.3 3.3a1.2 1.2 0 0 1 .9 1.45L10.65 7h3.9l.7-2.8a1.2 1.2 0 1 1 2.33.58L17.03 7H19a1.2 1.2 0 0 1 0 2.4h-2.57l-1.3 5.2H18a1.2 1.2 0 0 1 0 2.4h-3.47l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L12.05 17h-3.9l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L5.67 17H4a1.2 1.2 0 0 1 0-2.4h2.27l1.3-5.2H5a1.2 1.2 0 0 1 0-2.4h3.17l.7-2.8a1.2 1.2 0 0 1 1.43-.9Zm-.25 6.1-1.3 5.2h3.9l1.3-5.2h-3.9Z');
const Hourglass = solidIcon('M6 2.5h12a1.1 1.1 0 0 1 0 2.2h-.5v1.55a4 4 0 0 1-1.6 3.2L12.9 12l3 2.55a4 4 0 0 1 1.6 3.2v1.55h.5a1.1 1.1 0 0 1 0 2.2H6a1.1 1.1 0 0 1 0-2.2h.5v-1.55a4 4 0 0 1 1.6-3.2l3-2.55-3-2.55a4 4 0 0 1-1.6-3.2V4.7H6a1.1 1.1 0 0 1 0-2.2Z');
const ImageIcon = solidIcon('M5.25 3.5h13.5A2.75 2.75 0 0 1 21.5 6.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 17.75V6.25A2.75 2.75 0 0 1 5.25 3.5ZM8.5 7.25a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5ZM4.8 18.2h13.9l-4.35-6.1-3.6 4.45-2.15-2.3-3.8 3.95Z');
const ProfileIcon = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm3.75 4a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM5 16.75h7.5c0-2-1.7-3.4-3.75-3.4S5 14.75 5 16.75ZM14.5 9a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Zm0 3.75a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Z');
const Loader2 = solidIcon('M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const Mail = solidIcon('M4.5 4.5h15a2.25 2.25 0 0 1 2.1 1.45L12 12.3 2.4 5.95A2.25 2.25 0 0 1 4.5 4.5ZM2.25 8.4l9.13 6.05a1.1 1.1 0 0 0 1.24 0l9.13-6.05v8.85a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V8.4Z');
const MessageSquare = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v8.5A2.75 2.75 0 0 1 19 17.5h-7.2l-4.75 3.6a.8.8 0 0 1-1.3-.63V17.5H5a2.75 2.75 0 0 1-2.75-2.75v-8.5A2.75 2.75 0 0 1 5 3.5Zm2.75 4.75a.95.95 0 0 0 0 1.9h8.5a.95.95 0 0 0 0-1.9h-8.5Zm0 3.75a.95.95 0 0 0 0 1.9h5a.95.95 0 0 0 0-1.9h-5Z');
const Music = solidIcon('M19.25 2.6a1 1 0 0 1 1.25.97V16a3.25 3.25 0 1 1-2.2-3.08V7.3L10 9.4v9.1a3.25 3.25 0 1 1-2.2-3.08V6.6a1.1 1.1 0 0 1 .83-1.07l10.62-2.93Z');
const Phone = solidIcon('M5.3 2.75h2.45c.6 0 1.12.42 1.23 1.01l.83 4.1a1.25 1.25 0 0 1-.55 1.3L7.5 10.4a13.5 13.5 0 0 0 6.1 6.1l1.24-1.76a1.25 1.25 0 0 1 1.3-.55l4.1.83c.59.11 1.01.63 1.01 1.23v2.45a2.55 2.55 0 0 1-2.75 2.55C9.8 20.6 3.4 14.2 2.75 5.5A2.55 2.55 0 0 1 5.3 2.75Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const ShieldCheck = solidIcon('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z');
const Sparkles = solidIcon('M10 3.5c.9 4.6 2.4 6.1 7 7-4.6.9-6.1 2.4-7 7-.9-4.6-2.4-6.1-7-7 4.6-.9 6.1-2.4 7-7Zm7.75 10c.45 2.3 1.2 3.05 3.5 3.5-2.3.45-3.05 1.2-3.5 3.5-.45-2.3-1.2-3.05-3.5-3.5 2.3-.45 3.05-1.2 3.5-3.5Z', 'nonzero');
const Tag = solidIcon('M4.5 2.75h6.6c.6 0 1.17.24 1.59.66l8 8a2.25 2.25 0 0 1 0 3.18l-6.1 6.1a2.25 2.25 0 0 1-3.18 0l-8-8a2.25 2.25 0 0 1-.66-1.59V4.5A1.75 1.75 0 0 1 4.5 2.75Zm3 3a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Z');
const Target = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 3.25a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5Z');
const TrendingUp = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm8.5 4.25a.95.95 0 0 0 0 1.9h1.2l-3.2 3.2-1.83-1.83a.95.95 0 0 0-1.34 0l-2.5 2.5a.95.95 0 0 0 1.34 1.34L9 13.03l1.83 1.83a.95.95 0 0 0 1.34 0l3.88-3.87v1.21a.95.95 0 0 0 1.9 0v-3.5a.95.95 0 0 0-.95-.95h-3.5Z');
const UnlockKeyhole = solidIcon('M12 2.25a5 5 0 0 1 4.9 4 1.1 1.1 0 0 1-2.16.43A2.8 2.8 0 0 0 9.2 7.25V9.5h8.05a2.25 2.25 0 0 1 2.25 2.25v7.5a2.25 2.25 0 0 1-2.25 2.25H6.75a2.25 2.25 0 0 1-2.25-2.25v-7.5A2.25 2.25 0 0 1 6.75 9.5H7V7.25a5 5 0 0 1 5-5Zm0 10.75a1.75 1.75 0 0 0-.9 3.25v1.35a.9.9 0 0 0 1.8 0v-1.35a1.75 1.75 0 0 0-.9-3.25Z');
const UserCheck = solidIcon('M10 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM2.5 19.25c0-3.35 3.22-6 7.5-6 1.45 0 2.8.3 3.95.85l-1.2 1.2a2.3 2.3 0 0 0 0 3.25l2.45 2.45c-.25.15-.55.25-.85.25H4.1c-.9 0-1.6-.7-1.6-1.65v-.35Zm19.45-5.95a1.1 1.1 0 0 1 0 1.55l-4.7 4.7a1.1 1.1 0 0 1-1.55 0l-2.2-2.2a1.1 1.1 0 0 1 1.55-1.55l1.43 1.42 3.92-3.92a1.1 1.1 0 0 1 1.55 0Z');
const UserRound = solidIcon('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const Users = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z', 'nonzero');
const Video = solidIcon('M4.5 5.5h9a2.25 2.25 0 0 1 2.25 2.25v8.5a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-8.5A2.25 2.25 0 0 1 4.5 5.5Zm12.75 4.3 3.1-2.2a.9.9 0 0 1 1.4.75v7.3a.9.9 0 0 1-1.4.75l-3.1-2.2V9.8Z');
const Workflow = solidIcon('M4.5 3h5A1.5 1.5 0 0 1 11 4.5v5A1.5 1.5 0 0 1 9.5 11H8.1v3.5c0 .77.63 1.4 1.4 1.4H13v-1.4A1.5 1.5 0 0 1 14.5 13h5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5v-1.4H9.5a3.6 3.6 0 0 1-3.6-3.6V11H4.5A1.5 1.5 0 0 1 3 9.5v-5A1.5 1.5 0 0 1 4.5 3Z');
const X = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');
const XCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm3.53 6.22a1 1 0 0 1 0 1.42L13.42 12l2.11 2.11a1 1 0 0 1-1.42 1.42L12 13.42l-2.11 2.11a1 1 0 0 1-1.42-1.42L10.58 12 8.47 9.89a1 1 0 0 1 1.42-1.42L12 10.58l2.11-2.11a1 1 0 0 1 1.42 0Z');

/* -------------------------------------------------------
   Status Helpers
------------------------------------------------------- */

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function formatStatus(value) {
  const n = normalizeStatus(value) || 'submitted';
  return n
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function getResubState(submission) {
  const s = normalizeStatus(submission?.resubmission_status);
  if (['pending', 'requested', 'resubmission_requested'].includes(s)) return 'pending';
  if (['approved', 'accepted'].includes(s)) return 'approved';
  if (s === 'rejected') return 'rejected';
  return 'none';
}

function statusTone(status) {
  const s = normalizeStatus(status);
  if (['approved', 'accepted'].includes(s)) return 'green';
  if (s === 'rejected') return 'red';
  if (s === 'changes_requested') return 'orange';
  if (['under_review', 'under_revision'].includes(s)) return 'violet';
  if (['pending', 'draft'].includes(s)) return 'orange';
  return 'blue';
}

function getStatusBadgeMeta(status) {
  const n = normalizeStatus(status) || 'submitted';
  if (['approved', 'accepted'].includes(n)) return { key: 'accepted', label: 'Accepted' };
  if (n === 'rejected') return { key: 'rejected', label: 'Rejected' };
  if (n === 'under_review') return { key: 'under_review', label: 'Waiting for Approval' };
  if (['under_revision', 'pending', 'changes_requested'].includes(n)) {
    return { key: 'under_review', label: formatStatus(n) };
  }
  return { key: 'submitted', label: formatStatus(n) };
}

/* -------------------------------------------------------
   UI Building Blocks
------------------------------------------------------- */

function StatusBadge({ status }) {
  const meta = typeof status === 'object' && status ? status : getStatusBadgeMeta(status);
  const isError = ['rejected', 'changes_requested', 'expired'].includes(meta.key);
  const isWaiting = ['pending', 'under_review', 'awaiting_members'].includes(meta.key);
  const isAccepted = meta.key === 'accepted';
  const isSubmitted = meta.key === 'submitted';

  const Icon = isError ? XCircle : isWaiting ? Clock3 : CheckCircle2;

  const badgeTone = isError
    ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
    : isWaiting
      ? 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30'
      : isAccepted
        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
        : isSubmitted
          ? 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30'
          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

  const iconTone = isError
    ? ICON_TONE.red
    : isWaiting
      ? ICON_TONE.amber
      : isAccepted
        ? ICON_TONE.emerald
        : ICON_TONE.sky;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold',
        badgeTone,
      )}
    >
      <Icon size={13} className={cn('shrink-0', iconTone)} />
      <span>{meta.label}</span>
    </span>
  );
}

function ResubPill({ state }) {
  if (state === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
        <Hourglass size={13} className={cn('shrink-0 animate-pulse motion-reduce:animate-none', ICON_TONE.amber)} />
        Resub request pending
      </span>
    );
  }
  if (state === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
        <BadgeCheck size={13} className={cn('shrink-0', ICON_TONE.emerald)} />
        Resubmit Approval Accepted
      </span>
    );
  }
  if (state === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30">
        <AlertCircle size={13} className={cn('shrink-0', ICON_TONE.red)} />
        Resubmit Approval Rejected
      </span>
    );
  }
  return null;
}

function SectionHeading({ icon: Icon, title, description, number, action, tone = 'slate' }) {
  return (
    <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-2.5 border-b border-zinc-100 pb-3.5 dark:border-zinc-700/60 sm:mb-5 sm:gap-3 sm:pb-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {Icon && (
          <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
            <Icon aria-hidden="true" size={18} className={ICON_TONE[resolveTone(tone)]} />
          </div>
        )}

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

      {action ? <div className="max-w-full shrink-0">{action}</div> : null}
    </div>
  );
}

function SectionCard({
  title,
  description,
  number,
  action,
  children,
  className = '',
  icon,
  tone = 'violet',
  collapsibleOnMobile = false,
  id,
}) {
  const [expanded, setExpanded] = useState(true);
  const bodyId = `${id || 'section'}-body`;

  return (
    <section id={id} className={cn(card, 'min-w-0 scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6', className)}>
      <SectionHeading
        icon={icon}
        title={title}
        description={description}
        number={number}
        tone={tone}
        action={
          action || collapsibleOnMobile ? (
            <div className="flex items-center gap-2">
              {action}
              {collapsibleOnMobile && (
                <button
                  type="button"
                  aria-controls={bodyId}
                  aria-expanded={expanded}
                  aria-label={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
                  onClick={() => setExpanded((open) => !open)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:hidden"
                >
                  <ChevronDown
                    size={15}
                    className={cn('transition-transform duration-200', expanded && 'rotate-180')}
                  />
                </button>
              )}
            </div>
          ) : null
        }
      />

      <div id={bodyId} className={cn(collapsibleOnMobile && !expanded && 'hidden sm:block')}>
        {children}
      </div>
    </section>
  );
}

function StatCard({ label: statLabel, value, description, icon: Icon, tone = 'slate', valueClassName }) {
  return (
    <article className={cn(card, 'flex min-w-0 items-start justify-between gap-3 p-4 sm:p-5')}>
      <div className="min-w-0">
        <p className={cn('text-sm font-medium', muted)}>{statLabel}</p>
        <p
          className={cn(
            'mt-2 text-2xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:text-3xl',
            valueClassName,
          )}
        >
          {value}
        </p>
        {description && <p className={cn('mt-1 text-xs', muted)}>{description}</p>}
      </div>
      <div className={cn(iconBox, 'h-11 w-11')}>
        <Icon size={20} className={ICON_TONE[resolveTone(tone)]} />
      </div>
    </article>
  );
}

function InfoRow({ icon: Icon, label: rowLabel, value, children, filled: filledProp, tone = 'slate' }) {
  const content = children ?? value;
  const filled = filledProp !== undefined ? filledProp : isFilled(value);

  return (
    <div className="flex min-w-0 flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Icon size={15} className={cn('shrink-0 transition-colors', adaptiveIconClass(filled, tone))} />
        <span>{rowLabel}</span>
      </span>
      <span
        className={cn(
          'min-w-0 break-words text-sm sm:text-right',
          filled ? cn('font-semibold', adaptiveTextClass(true, tone)) : EMPTY_TEXT,
        )}
      >
        {content}
      </span>
    </div>
  );
}

function DetailBlock({ label, icon: Icon, value, tone = 'slate', emptyText = 'Not provided', meta }) {
  const filled = isFilled(value);

  return (
    <div
      className={cn(
        'submission-panel min-w-0 border px-5 py-4 transition-colors sm:px-6 sm:py-5',
        filled
          ? 'border-zinc-200/90 bg-zinc-50/70 dark:border-zinc-700/60 dark:bg-zinc-800/40'
          : 'border-dashed border-zinc-200/80 bg-zinc-50/30 dark:border-zinc-700/70 dark:bg-zinc-900/40',
      )}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-300">
          <Icon aria-hidden="true" size={14} className={cn('shrink-0', adaptiveIconClass(filled, tone))} />
          <span>{label}</span>
        </p>
        {meta && filled ? (
          <span className={cn('text-[11px] font-medium tabular-nums', muted)}>{meta}</span>
        ) : null}
      </div>

      {filled ? (
        <p
          className={cn(
            'whitespace-pre-wrap break-words text-sm leading-6',
            adaptiveTextClass(true, tone),
          )}
        >
          {String(value)}
        </p>
      ) : (
        <p className={cn('text-sm', EMPTY_TEXT)}>{emptyText}</p>
      )}
    </div>
  );
}

function LinkDetailRow({ label, icon: Icon, href, tone = 'slate', copied, onCopy }) {
  const filled = isFilled(href);
  const url = filled ? String(href).trim() : '';

  return (
    <div className="flex min-w-0 flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={cn(iconBox, 'h-9 w-9')}>
          <Icon size={16} className={adaptiveIconClass(filled, tone)} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
          {filled ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className={cn(
                'block break-all text-sm font-semibold underline-offset-2 hover:underline',
                adaptiveTextClass(true, tone),
              )}
            >
              {url}
            </a>
          ) : (
            <p className={cn('text-sm', EMPTY_TEXT)}>Not provided</p>
          )}
        </div>
      </div>

      {filled && (
        <div className="flex shrink-0 items-center gap-2 pl-11 sm:pl-0">
          <button
            type="button"
            onClick={onCopy}
            className={cn(smallBtn, 'gap-1.5')}
            title={`Copy ${label} URL`}
          >
            {copied ? (
              <>
                <Check size={13} className="text-emerald-600 dark:text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span>Copy</span>
              </>
            )}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className={cn(smallBtn, 'gap-1.5')}
            title={`Open ${label}`}
          >
            <ExternalLink size={13} />
            <span>Open</span>
          </a>
        </div>
      )}
    </div>
  );
}

function MemberAvatar({ avatarUrl, name, loading }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const initials = useMemo(() => {
    const raw = String(name || '').trim();
    if (!raw) return '';
    return raw
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }, [name]);

  return (
    <div
      className={cn(
        iconBox,
        'relative h-12 w-12 overflow-hidden ring-2 ring-white dark:ring-zinc-800 sm:h-14 sm:w-14',
        avatarUrl && !imgError && 'bg-zinc-200 dark:bg-zinc-700',
      )}
      title={name || 'Team member'}
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin text-zinc-500" />
      ) : avatarUrl && !imgError ? (
        <img
          src={avatarUrl}
          alt={name || 'Team member'}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : initials ? (
        <span className="text-sm font-bold tracking-tight text-zinc-700 dark:text-zinc-200">
          {initials}
        </span>
      ) : (
        <UserRound size={20} className={EMPTY_ICON} />
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Data Extraction & DB Profile Lookup
------------------------------------------------------- */

const SUMMARY_LABELS = [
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

function getStudent(s) {
  return s.student || s.profiles || {};
}

function getProfileAvatar(obj) {
  if (!obj || typeof obj !== 'object') return '';
  const nested = obj.profile || obj.profiles || obj.student || obj.user || {};
  const candidate =
    obj.avatar_url ||
    obj.avatarUrl ||
    obj.profile_picture ||
    obj.profilePicture ||
    obj.photo_url ||
    obj.photoUrl ||
    obj.image_url ||
    nested.avatar_url ||
    nested.avatarUrl ||
    nested.profile_picture ||
    nested.photo_url ||
    '';
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : '';
}

function normalizeIdKey(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

function getSubmissionId(submission) {
  if (!submission) return null;
  const candidates = [
    submission.id,
    submission.submission_id,
    submission.submissionId,
    submission._id,
    submission.uuid,
  ];
  for (const v of candidates) {
    if (v !== null && v !== undefined && String(v).trim() !== '') return String(v);
  }
  return null;
}

function getPresentation(submission) {
  const nameCandidates = [
    submission.ppt_name,
    submission.pptName,
    submission.presentation_name,
    submission.presentationName,
    submission.file_name,
    submission.fileName,
    submission.presentation?.name,
    submission.ppt?.name,
    submission.attachment?.name,
  ];
  const urlCandidates = [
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
    submission.files?.ppt,
    submission.files?.presentation,
  ];
  let name = nameCandidates.find((v) => typeof v === 'string' && v.trim()) || '';
  let url = urlCandidates.find((v) => typeof v === 'string' && v.trim()) || '';

  if (url && !/^https?:\/\//i.test(url) && !url.startsWith('/')) {
    name = name || url;
    url = '';
  }
  if (!name && url) {
    try {
      name = decodeURIComponent(url.split('?')[0].split('/').pop() || 'Presentation');
    } catch {
      name = 'Presentation';
    }
  }
  const sizeRaw = [
    submission.ppt_size,
    submission.file_size,
    submission.presentation?.size,
  ].find((v) => v !== undefined && v !== null);
  const size = Number(sizeRaw);
  return {
    name,
    url,
    size: Number.isFinite(size) && size > 0 ? size : null,
    uploadedAt: submission.ppt_uploaded_at || submission.uploaded_at || null,
  };
}

function formatFileSize(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(filename) {
  const m = String(filename || '').match(/\.([a-zA-Z0-9]+)$/);
  return m ? m[1].toLowerCase() : '';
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

function safeFormatDate(value) {
  if (!value) return '';
  try {
    return formatDate(value) || String(value);
  } catch {
    return String(value);
  }
}

function getFacultyFeedback(s) {
  const candidates = [
    s.resubmission_feedback,
    s.faculty_feedback,
    s.review_feedback,
    s.review_comment,
    s.faculty_comment,
    s.rejection_reason,
    s.feedback,
    s.review?.feedback,
    s.review?.comment,
  ];
  return candidates.find((v) => typeof v === 'string' && v.trim())?.trim() || '';
}

function extractSubmission(sub) {
  const rawSummary =
    sub.project_summary ||
    sub.summary ||
    sub.description ||
    sub.project?.description ||
    '';
  const parsed = parseSummarySections(rawSummary);
  const pick = (k) => parsed[k] || sub[k] || sub.project?.[k] || '';

  let members = parseMembersFromSummary(rawSummary);
  if (!members.length) {
    if (Array.isArray(sub.members) && sub.members.length) members = sub.members;
    else if (Array.isArray(sub.team_members) && sub.team_members.length)
      members = sub.team_members;
    else if (Array.isArray(sub.member_names))
      members = sub.member_names.map((n) => (typeof n === 'string' ? { name: n } : n));
    else if (typeof sub.member_names === 'string' && sub.member_names.trim())
      members = sub.member_names
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean)
        .map((name) => ({ name }));
  }

  const structuredMembers = [
    ...(Array.isArray(sub.members) ? sub.members : []),
    ...(Array.isArray(sub.team_members) ? sub.team_members : []),
  ].filter((m) => m && typeof m === 'object');

  members = members.map((rawMember) => {
    const m = typeof rawMember === 'string' ? { name: rawMember } : { ...rawMember };
    const regKey = normalizeIdKey(m.registration_no || m.registration_number);
    const rollKey = normalizeIdKey(m.roll_no || m.roll_number);
    const match = structuredMembers.find((sm) => {
      const smReg = normalizeIdKey(sm.registration_no || sm.registration_number);
      const smRoll = normalizeIdKey(sm.roll_no || sm.roll_number);
      return (regKey && smReg === regKey) || (rollKey && smRoll === rollKey);
    });
    if (match) {
      const avatar = getProfileAvatar(match);
      if (avatar && !getProfileAvatar(m)) m.avatar_url = avatar;
    }
    return m;
  });

  const student = getStudent(sub);

  return {
    id: getSubmissionId(sub),
    projectId: sub.project_id || sub.project?.id,
    title:
      sub.project_title ||
      sub.title ||
      sub.project?.title ||
      'Untitled project',
    teamName: sub.team_name || '',
    studentName: student.full_name || sub.student_name || 'Unknown student',
    studentAvatar: getProfileAvatar(student) || getProfileAvatar(sub),
    registration: student.registration_number || student.registration_no || '',
    roll: student.roll_number || student.roll_no || '',
    email: student.email || '',
    phone: sub.phone || '',
    status:
      sub.faculty_review?.decision ||
      (sub.approval_requested_at ? 'under_review' : sub.status) ||
      'submitted',
    approvalRequested: Boolean(sub.approval_requested_at),
    submittedAt: sub.submitted_at,
    updatedAt: sub.updated_at,
    members,
    summary: parsed.project_summary,
    domain: pick('project_domain'),
    projectType: pick('project_type'),
    startDate: pick('start_date'),
    technologies: pick('technologies'),
    problem: pick('problem_statement'),
    objectives: pick('objectives'),
    methodology: pick('methodology'),
    expected: pick('expected_outcome'),
    faculty: pick('faculty_name'),
    department: pick('department'),
    github: sub.github_url || sub.github_link || '',
    demo: sub.demo_url || sub.live_url || '',
    linkedin: sub.linkedin_url || '',
    docs: sub.documentation_url || sub.docs_url || '',
    presentation: getPresentation(sub),
    feedback: sub.faculty_review?.feedback || getFacultyFeedback(sub),
    resubState: getResubState(sub),
    resubReason: sub.resubmission_reason || '',
    resubFeedback: sub.resubmission_feedback || '',
    resubRequestedAt: sub.resubmission_requested_at,
    reviewedAt: sub.faculty_review?.reviewed_at || sub.reviewed_at,
  };
}

function getCompleteness(d) {
  const checks = [
    Boolean(d.teamName),
    Boolean(d.title && d.title !== 'Untitled project'),
    d.members.length > 0,
    Boolean(d.summary),
    Boolean(d.problem),
    Boolean(d.objectives),
    Boolean(d.methodology),
    Boolean(d.expected),
    Boolean(d.technologies),
    Boolean(d.github || d.demo),
    Boolean(d.faculty),
    Boolean(d.department),
    Boolean(d.presentation.name),
  ];
  const done = checks.filter(Boolean).length;
  return {
    done,
    total: checks.length,
    percent: Math.round((done / checks.length) * 100),
  };
}

/* Fetches student profile/avatar from DB by Registration No or Roll No */
async function fetchStudentProfileByIdentifiers({ registration_no, roll_no }) {
  const params = {};
  if (registration_no) params.registration_no = registration_no;
  if (roll_no) params.roll_no = roll_no;
  if (!params.registration_no && !params.roll_no) return null;

  const lookupFn =
    api.lookupStudentProfile ||
    api.getStudentProfileByRollOrReg ||
    api.findStudentProfile ||
    api.searchStudentProfile;

  if (typeof lookupFn === 'function') {
    const res = await lookupFn(params);
    return res?.data ?? res ?? null;
  }
  return null;
}

function useMemberProfiles(members) {
  const lookupTargets = useMemo(
    () =>
      members
        .map((m) => ({
          reg: String(m.registration_no || m.registration_number || '').trim(),
          roll: String(m.roll_no || m.roll_number || '').trim(),
        }))
        .filter((t) => t.reg || t.roll),
    [members],
  );

  const queryKeyId = lookupTargets.map((t) => `${t.reg}|${t.roll}`).join(',');

  return useQuery({
    queryKey: ['member-db-profiles', queryKeyId],
    enabled:
      lookupTargets.length > 0 &&
      Boolean(
        api.lookupStudentProfile ||
          api.getStudentProfileByRollOrReg ||
          api.findStudentProfile ||
          api.searchStudentProfile,
      ),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const results = await Promise.allSettled(
        lookupTargets.map((t) =>
          fetchStudentProfileByIdentifiers({
            registration_no: t.reg,
            roll_no: t.roll,
          }),
        ),
      );
      const map = new Map();
      results.forEach((res, idx) => {
        if (res.status !== 'fulfilled' || !res.value) return;
        const profile = res.value;
        const { reg, roll } = lookupTargets[idx];
        if (reg) map.set(`reg:${normalizeIdKey(reg)}`, profile);
        if (roll) map.set(`roll:${normalizeIdKey(roll)}`, profile);
      });
      return map;
    },
  });
}

/* -------------------------------------------------------
   CSV & PDF Export
------------------------------------------------------- */

function escapeCsv(value) {
  const str = value == null ? '' : String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

function memberLine(m, i) {
  const parts = [
    m.name || m.full_name,
    m.registration_no || m.registration_number,
    m.roll_no || m.roll_number,
    m.email,
    m.phone,
    m.branch,
    m.semester ? `Sem ${m.semester}` : '',
    m.role,
  ].filter(Boolean);
  return `${i + 1}. ${parts.join(' · ')}`;
}

function buildCsv(submissions) {
  const headers = [
    'Index', 'Project Title', 'Team Name', 'Student Name', 'Registration', 'Roll',
    'Student Email', 'Contact Phone', 'Status', 'Submitted At', 'Last Updated',
    'Team Members Count', 'Team Members', 'Project Domain', 'Project Type',
    'Start Date', 'Technology Stack', 'Project Summary', 'Problem Statement',
    'Objectives', 'Methodology', 'Expected Outcome', 'GitHub', 'Live Demo',
    'LinkedIn', 'Documentation', 'Faculty Supervisor', 'Department',
    'Presentation Name', 'Presentation URL', 'Resubmission Status',
    'Resubmission Reason', 'Resubmission Feedback', 'Faculty Feedback',
  ];
  const rows = submissions.map((sub, i) => {
    const d = extractSubmission(sub);
    return [
      i + 1, d.title, d.teamName, d.studentName, d.registration, d.roll, d.email,
      d.phone, formatStatus(d.status), safeFormatDate(d.submittedAt),
      safeFormatDate(d.updatedAt), d.members.length,
      d.members.map(memberLine).join('\n'), d.domain, d.projectType, d.startDate,
      d.technologies, d.summary, d.problem, d.objectives, d.methodology, d.expected,
      d.github, d.demo, d.linkedin, d.docs, d.faculty, d.department,
      d.presentation.name, d.presentation.url,
      d.resubState === 'none' ? '' : d.resubState, d.resubReason, d.resubFeedback,
      d.feedback,
    ].map(escapeCsv);
  });
  return [headers.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\n');
}

function downloadBlob(content, filename, mime) {
  try {
    const blob = content instanceof Blob
      ? content
      : new Blob([content], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1500);
    return true;
  } catch (err) {
    console.error('Download failed', err);
    return false;
  }
}

const safeName = (n) => String(n || 'group').replace(/[^\w-]+/g, '_').slice(0, 40);

function exportCsv(submissions, name) {
  if (!submissions?.length) {
    toast.error('No submissions to export');
    return;
  }
  const ok = downloadBlob(
    '\uFEFF' + buildCsv(submissions),
    `${safeName(name)}-submissions.csv`,
    'text/csv;charset=utf-8;',
  );
  if (ok) toast.success(`Exported ${submissions.length} submission(s) to CSV`);
  else toast.error('Could not start CSV download');
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPdfHtml(submissions, groupName) {
  const block = (label, value) =>
    value
      ? `<div class="block"><div class="lbl">${esc(label)}</div><div class="val">${esc(value)}</div></div>`
      : '';
  const meta = (label, value) =>
    value
      ? `<div class="meta-item"><span class="ml">${esc(label)}:</span> <span>${esc(value)}</span></div>`
      : '';

  const cards = submissions
    .map((sub, i) => {
      const d = extractSubmission(sub);
      const memberCards = d.members
        .map(
          (m, idx) => `
        <div class="member">
          <div class="mname">${idx + 1}. ${esc(m.name || m.full_name || 'Member')}${
            m.role ? ` <span class="role">${esc(m.role)}</span>` : ''
          }</div>
          <div class="mgrid">
            ${meta('Reg', m.registration_no || m.registration_number)}
            ${meta('Roll', m.roll_no || m.roll_number)}
            ${meta('Branch', m.branch)}
            ${meta('Semester', m.semester)}
            ${meta('Email', m.email)}
            ${meta('Phone', m.phone)}
          </div>
        </div>`,
        )
        .join('');

      return `
      <article class="card">
        <div class="head">
          <h2>${i + 1}. ${esc(d.title)}</h2>
          <p class="sub">${esc(d.studentName)}${d.registration ? ` · ${esc(d.registration)}` : ''} · ${esc(formatStatus(d.status))}</p>
        </div>

        <div class="st">Project Information</div>
        <div class="grid">
          ${meta('Team', d.teamName)}${meta('Type', d.projectType)}${meta('Domain', d.domain)}
          ${meta('Start Date', d.startDate)}${meta('Tech Stack', d.technologies)}
          ${meta('Faculty', d.faculty)}${meta('Department', d.department)}
          ${meta('Contact', d.phone)}${meta('Submitted', safeFormatDate(d.submittedAt))}
        </div>

        ${d.summary ? `<div class="st">Project Summary</div>${block('Overview', d.summary)}` : ''}
        ${block('Problem Statement', d.problem)}
        ${block('Objectives', d.objectives)}
        ${block('Methodology', d.methodology)}
        ${block('Expected Outcome', d.expected)}

        ${memberCards ? `<div class="st">Team Members (${d.members.length})</div>${memberCards}` : ''}

        <div class="st">Links &amp; Files</div>
        <div class="grid">
          ${meta('GitHub', d.github)}${meta('Live Demo', d.demo)}
          ${meta('LinkedIn', d.linkedin)}${meta('Docs', d.docs)}
          ${meta('Presentation', d.presentation.name)}
        </div>

        ${d.feedback || d.resubState !== 'none' ? `<div class="st">Review &amp; Resubmission</div>
          ${meta('Resubmission', d.resubState === 'none' ? '' : formatStatus(d.resubState))}
          ${block('Student reason', d.resubReason)}
          ${block('Faculty feedback', d.feedback)}` : ''}
      </article>`;
    })
    .join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/>
<title>${esc(groupName || 'Submissions')} — Submissions</title>
<style>
*{box-sizing:border-box}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#171717;padding:24px;max-width:900px;margin:0 auto;line-height:1.5}
h1{font-size:24px;margin:0 0 6px}h2{font-size:18px;margin:0 0 4px}
.sub,.top{color:#666;font-size:13px;margin:0 0 16px}
.card{margin-bottom:28px;padding:24px;border:1px solid #e5e5e5;border-radius:20px}
.head{border-bottom:1px solid #eee;padding-bottom:12px;margin-bottom:12px}
.st{font-size:13px;font-weight:700;text-transform:uppercase;color:#444;margin:18px 0 8px;border-bottom:1px solid #f0f0f0;padding-bottom:4px}
.grid,.mgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:13px}
.meta-item{padding:6px 10px;background:#fafafa;border-radius:10px;word-break:break-word}
.ml{font-weight:600;color:#555}
.block{background:#fafafa;border:1px solid #eee;border-radius:14px;padding:10px 14px;margin-top:8px}
.lbl{font-size:11px;font-weight:700;color:#666;text-transform:uppercase;margin-bottom:3px}
.val{font-size:13px;white-space:pre-wrap}
.member{border:1px solid #eee;border-radius:14px;padding:10px 14px;margin-top:8px;break-inside:avoid}
.mname{font-weight:600;font-size:14px;margin-bottom:6px}.role{font-size:11px;font-weight:600;background:#eef;color:#446;border-radius:999px;padding:1px 8px;margin-left:6px}
.toolbar{margin-bottom:20px;padding:14px;background:#f5f5f5;border-radius:999px;text-align:center;font-size:14px}
.toolbar button{margin-left:12px;padding:8px 16px;border-radius:999px;border:1px solid #ccc;cursor:pointer;background:#fff;font-weight:600}
@media (max-width:600px){.grid,.mgrid{grid-template-columns:1fr}body{padding:14px}}
@media print{body{padding:0}.toolbar{display:none!important}.card{margin-bottom:20px}}
</style></head><body>
<div class="toolbar"><strong>Print / Save PDF</strong><button onclick="window.print()">Click to Print / Save as PDF</button></div>
<h1>${esc(groupName || 'Group')} — Submissions</h1>
<p class="top">${submissions.length} submission(s) · Exported ${esc(new Date().toLocaleString())}</p>
${cards}
</body></html>`;
}

function exportPdf(submissions, name) {
  if (!submissions?.length) {
    toast.error('No submissions to export');
    return;
  }
  const html = buildPdfHtml(submissions, name);
  let win = null;
  try {
    win = window.open('', '_blank');
  } catch {
    win = null;
  }
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch {
        /* user can click print manually */
      }
    }, 500);
    toast.success('PDF preview opened — use Print → Save as PDF');
    return;
  }
  const ok = downloadBlob(html, `${safeName(name)}-submissions.html`, 'text/html;charset=utf-8');
  if (ok) toast.success('Popup blocked — HTML downloaded. Open it and Print → Save as PDF.');
  else toast.error('Could not export PDF. Allow pop-ups and try again.');
}

/* -------------------------------------------------------
   Resubmission Panel
------------------------------------------------------- */

function ResubmissionPanel({ submission, groupId, data }) {
  const [feedback, setFeedback] = useState('');
  const [decision, setDecision] = useState('');
  const queryClient = useQueryClient();
  const state = data.resubState;
  const submissionId = getSubmissionId(submission);

  const reviewMutation = useMutation({
    mutationFn: (payload) => api.reviewGroupResubmission(groupId, submissionId, payload),
    onSuccess: async (_, variables) => {
      toast.success(
        variables.decision === 'approved'
          ? 'Resubmission request approved.'
          : 'Resubmission request rejected.',
      );
      setDecision('');
      setFeedback('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] }),
        queryClient.invalidateQueries({ queryKey: ['group', groupId] }),
      ]);
    },
    onError: (error) => toast.error(error.message || 'Unable to review request.'),
  });

  if (state === 'none') return null;

  const isPending = state === 'pending';
  const isApproved = state === 'approved';
  const tone = isPending ? 'amber' : isApproved ? 'emerald' : 'red';

  const handleReview = (e) => {
    e.preventDefault();
    if (!decision) return;
    if (decision === 'rejected' && !feedback.trim()) {
      toast.error('Please provide feedback before rejecting.');
      return;
    }
    reviewMutation.mutate({ decision, feedback: feedback.trim() });
  };

  const cancel = () => {
    setDecision('');
    setFeedback('');
  };

  return (
    <section
      id="section-resubmission"
      className={cn(
        card,
        'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6',
        state === 'rejected' && 'border-rose-200 dark:border-rose-500/35',
        isApproved && 'border-emerald-200 dark:border-emerald-500/35',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className={cn(iconBox, 'h-11 w-11')}>
            {isPending ? (
              <MessageSquare size={20} className={ICON_TONE[tone]} />
            ) : isApproved ? (
              <UnlockKeyhole size={20} className={ICON_TONE[tone]} />
            ) : (
              <XCircle size={20} className={ICON_TONE[tone]} />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-zinc-950 dark:text-white">
                {isPending
                  ? 'Student requested resubmission'
                  : isApproved
                    ? 'Waiting for student resubmission'
                    : 'Resubmission request rejected'}
              </h2>
              <ResubPill state={state} />
            </div>
            <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
              {isPending
                ? 'The student wants to edit and submit again. Approve or reject below.'
                : isApproved
                  ? 'Approved — the student can now edit and resubmit the project.'
                  : 'Rejected — the submission remains locked for the student.'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {data.resubRequestedAt && (
          <p className={cn('flex items-center gap-1.5 text-xs', muted)}>
            <Clock3 size={13} className={ICON_TONE.sky} />
            Requested {safeFormatDate(data.resubRequestedAt)}
          </p>
        )}

        <DetailBlock
          label="Student's reason"
          icon={MessageSquare}
          value={data.resubReason}
          tone="amber"
          emptyText="No reason was provided."
        />

        {data.resubFeedback && (
          <DetailBlock
            label="Your feedback"
            icon={MessageSquare}
            value={data.resubFeedback}
            tone={state === 'rejected' ? 'red' : 'sky'}
          />
        )}

        {isPending && (
          <div className="border-t border-zinc-100 pt-4 dark:border-zinc-700/60">
            {!decision ? (
              <div className="grid grid-cols-1 gap-2.5 sm:flex sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDecision('rejected')}
                  className={cn(rejectOutlineBtn, 'w-full sm:w-auto')}
                >
                  <XCircle size={16} />
                  <span>Reject request</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDecision('approved')}
                  className={cn(approveBtn, 'w-full sm:w-auto')}
                >
                  <CheckCircle2 size={16} />
                  <span>Approve request</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleReview} className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-zinc-950 dark:text-white">
                    {decision === 'approved'
                      ? 'Approve this resubmission request?'
                      : 'Reject this resubmission request'}
                  </p>
                  <button
                    type="button"
                    onClick={cancel}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    aria-label="Cancel decision"
                  >
                    <X size={14} />
                  </button>
                </div>

                {decision === 'rejected' ? (
                  <div>
                    <label htmlFor={`feedback-${submissionId}`} className={fieldLabelCls}>
                      <span className="inline-flex items-center gap-1.5">
                        <MessageSquare
                          size={14}
                          className={adaptiveIconClass(isFilled(feedback), 'amber')}
                        />
                        <span>Feedback for student</span>
                        <span className="text-rose-500" aria-hidden="true">*</span>
                      </span>
                    </label>
                    <textarea
                      id={`feedback-${submissionId}`}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      maxLength={2000}
                      rows={3}
                      required
                      placeholder="Explain why the request is rejected..."
                      className={textareaInput}
                    />
                    <p className={cn('mt-1 text-right text-xs tabular-nums', muted)}>
                      {feedback.length}/2000
                    </p>
                  </div>
                ) : (
                  <p className={cn('text-xs sm:text-sm', muted)}>
                    The student will be allowed to edit and resubmit after approval.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
                  <button
                    type="button"
                    onClick={cancel}
                    disabled={reviewMutation.isPending}
                    className={secondaryBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      reviewMutation.isPending ||
                      (decision === 'rejected' && !feedback.trim())
                    }
                    className={decision === 'approved' ? approveBtn : rejectBtn}
                  >
                    {reviewMutation.isPending ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : decision === 'approved' ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <XCircle size={15} />
                    )}
                    <span>Confirm</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------
   Submission Review Form
------------------------------------------------------- */

const MAX_FEEDBACK_LENGTH = 2000;

function GroupSubmissionReviewForm({ groupId, submission }) {
  const [feedback, setFeedback] = useState('');
  const queryClient = useQueryClient();
  const refreshGroup = () =>
    queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] });

  const review = useMutation({
    mutationFn: (decision) =>
      api.reviewGroupSubmission(
        groupId,
        submission.id ?? submission.submission_id,
        {
          decision,
          feedback: feedback.trim(),
          submitted_at: submission.submitted_at,
        },
      ),
    onSuccess: async (_, decision) => {
      await Promise.all([
        refreshGroup(),
        queryClient.invalidateQueries({ queryKey: ['group', groupId] }),
      ]);
      toast.success(
        decision === 'approved' ? 'Submission accepted!' : 'Submission rejected!',
      );
    },
    onError: refreshGroup,
    retry: false,
  });

  if (
    submission.faculty_review ||
    submission.status !== 'submitted' ||
    !submission.submitted_at
  ) {
    const decision = normalizeStatus(
      submission.faculty_review?.decision || submission.status,
    );
    const isApproved = ['approved', 'accepted'].includes(decision);
    const isRejected = decision === 'rejected';

    if (isApproved) {
      return (
        <div className="flex items-start gap-3 rounded-[28px] border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:px-5">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p className="text-sm font-semibold leading-6 text-emerald-800 dark:text-emerald-200">
            Accepted — This project submission has already been approved by faculty.
          </p>
        </div>
      );
    }

    if (isRejected) {
      return (
        <div className="flex items-start gap-3 rounded-[28px] border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10 sm:px-5">
          <XCircle size={20} className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
          <p className="text-sm font-semibold leading-6 text-rose-800 dark:text-rose-200">
            Rejected — This project submission has been rejected by faculty. See the feedback above.
          </p>
        </div>
      );
    }

    return (
      <div className="flex items-start gap-3 rounded-[28px] border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/60 sm:px-5">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
        <p className={cn('text-sm leading-6', muted)}>
          This submission is not currently awaiting an initial review decision.
        </p>
      </div>
    );
  }

  if (['pending', 'approved'].includes(submission.resubmission_status)) {
    return (
      <div className="flex items-start gap-3 rounded-[28px] border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10 sm:px-5">
        <Hourglass size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="text-sm font-medium leading-6 text-amber-800 dark:text-amber-200">
          {submission.resubmission_status === 'pending'
            ? 'Resolve the resubmission request above before reviewing this submission.'
            : 'The student can still edit this submission. Review it after they resubmit.'}
        </p>
      </div>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const decision = event.nativeEvent.submitter?.value;
    if (!feedback.trim() || review.isPending || review.isSuccess) return;
    if (decision === 'approved' || decision === 'rejected') {
      review.mutate(decision);
    }
  };

  const busy = review.isPending || review.isSuccess;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={fieldLabelCls}>
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare
              size={14}
              className={adaptiveIconClass(isFilled(feedback), 'sky')}
            />
            <span>Faculty message / feedback to student</span>
            <span className="text-rose-500" aria-hidden="true">*</span>
          </span>
          <span className={cn('text-[11px] font-normal tabular-nums', muted)}>
            {feedback.length}/{MAX_FEEDBACK_LENGTH}
          </span>
        </label>
        <textarea
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          disabled={busy}
          placeholder="Explain your decision or share constructive feedback for the student..."
          rows={3}
          required
          maxLength={MAX_FEEDBACK_LENGTH}
          className={textareaInput}
        />
        <p className={cn('mt-2 text-xs leading-5', muted)}>
          The student will receive this message in their Notifications.
        </p>
      </div>

      {review.isError && (
        <p role="alert" className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 sm:text-sm">
          {review.error?.message || 'Unable to save the decision. Try again.'}
        </p>
      )}
      {review.isSuccess && (
        <p role="status" className="rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 sm:text-sm">
          Decision saved. Refresh the page if the status has not updated.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-700/60 sm:flex sm:items-center sm:justify-end">
        <button
          type="submit"
          value="rejected"
          disabled={busy || !feedback.trim()}
          className={cn(rejectBtn, 'w-full sm:w-auto sm:min-w-[160px]')}
        >
          {review.isPending && review.variables === 'rejected' ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <XCircle size={16} aria-hidden="true" />
          )}
          <span>Reject Project</span>
        </button>
        <button
          type="submit"
          value="approved"
          disabled={busy || !feedback.trim()}
          className={cn(approveBtn, 'w-full sm:w-auto sm:min-w-[160px]')}
        >
          {review.isPending && review.variables === 'approved' ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={16} aria-hidden="true" />
          )}
          <span>Approve Project</span>
        </button>
      </div>
    </form>
  );
}

/* -------------------------------------------------------
   Project Files Section (Extra Rounded Boxes)
------------------------------------------------------- */

function getProjectFileUrl(file) {
  return (
    file?.download_url ||
    file?.downloadUrl ||
    file?.signed_url ||
    file?.signedUrl ||
    file?.url ||
    file?.public_url
  );
}

async function saveRemoteFile(url, filename) {
  const target = new URL(url, window.location.href);
  if (!['https:', 'http:', 'blob:'].includes(target.protocol)) {
    throw new Error('Invalid file download URL.');
  }
  const response = await fetch(target);
  if (!response.ok) throw new Error('Unable to download the file.');
  const blob = await response.blob();
  if (!downloadBlob(blob, filename, blob.type))
    throw new Error('Unable to save the file.');
}

function ProjectFiles({ groupId, submission }) {
  const submissionId = getSubmissionId(submission);
  const studentId = submission.student_id || getStudent(submission).id;
  const embeddedFiles = [submission.project_files, submission.files].find(Array.isArray);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['faculty-group-files', groupId, submissionId],
    queryFn: () => api.listGroupFiles(groupId),
    enabled: Boolean(groupId) && !embeddedFiles,
  });
  const [downloadingFile, setDownloadingFile] = useState(null);
  const payload = data?.data ?? data;
  const candidates =
    embeddedFiles ??
    (Array.isArray(payload) ? payload : payload?.files ?? payload?.items);
  const files = (Array.isArray(candidates) ? candidates : []).filter((file) => {
    if (!file || typeof file !== 'object') return false;
    if (embeddedFiles) return true;
    const linkedSubmission = file.submission_id ?? file.group_submission_id;
    if (linkedSubmission != null) return String(linkedSubmission) === submissionId;
    const uploader = file.student_id ?? file.uploaded_by ?? file.owner_id;
    return (
      uploader == null ||
      (studentId != null && String(uploader) === String(studentId))
    );
  });

  const downloadFile = async (file, key, filename) => {
    setDownloadingFile(key);
    try {
      const fileId = file.id ?? file.file_id ?? file.uuid ?? file.storage_path;
      let url = getProjectFileUrl(file);
      if (fileId && !url) {
        const result = await api.getGroupFileUrl(groupId, fileId);
        url = getProjectFileUrl(result?.data ?? result);
      }
      if (!url) throw new Error('No download is available for this file.');
      await saveRemoteFile(url, filename);
    } catch (error) {
      toast.error(error?.message || 'Unable to download this project file.');
    } finally {
      setDownloadingFile(null);
    }
  };

  return (
    <SectionCard
      id="section-files"
      title="Project files & resources"
      description="Supporting documents, source code, screenshots, videos and other files uploaded by the student."
      number="06"
      icon={FileCode2}
      tone="violet"
    >
      {isError && !embeddedFiles ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
          <p className={cn('text-xs sm:text-sm', muted)}>Could not load project files.</p>
          <button type="button" className={smallBtn} onClick={() => refetch()}>
            <RefreshCw size={13} />
            <span>Try again</span>
          </button>
        </div>
      ) : !embeddedFiles && groupId && isPending ? (
        <p role="status" className={cn('flex items-center gap-2 text-xs sm:text-sm', muted)}>
          <Loader2 size={15} className="animate-spin" />
          <span>Loading project files…</span>
        </p>
      ) : files.length === 0 ? (
        <div
          className={cn(
            'rounded-[30px] border border-dashed border-zinc-200 px-5 py-9 text-center text-sm dark:border-zinc-700/60',
            EMPTY_TEXT,
          )}
        >
          <div className={cn(iconBox, 'mx-auto mb-2.5 h-11 w-11')}>
            <FolderKanban size={20} className={EMPTY_ICON} />
          </div>
          No additional project files uploaded.
        </div>
      ) : (
        <div className="space-y-2.5">
          {files.map((file, index) => {
            const filename =
              file.original_name ||
              file.file_name ||
              file.filename ||
              file.name ||
              'Project file';
            const key = String(
              file.id ?? file.file_id ?? file.uuid ?? file.storage_path ?? `${filename}-${index}`,
            );
            const ext = getFileExtension(filename);
            const rawSize = file.size_bytes ?? file.size ?? file.file_size;
            const size = formatFileSize(Number(rawSize));
            const { Icon: TypeIcon, tone: fileTone } = getFileVisualMeta(ext);
            const groupUpload =
              !embeddedFiles &&
              !(
                file.submission_id ??
                file.group_submission_id ??
                file.student_id ??
                file.uploaded_by ??
                file.owner_id
              );
            const uploadedAt = file.created_at || file.uploaded_at;

            return (
              <div
                key={key}
                className="flex flex-col gap-3 rounded-[28px] border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/35 sm:flex-row sm:items-center sm:rounded-full sm:px-5 sm:py-3.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className={cn(iconBox, 'h-10 w-10')}>
                    <TypeIcon size={18} className={ICON_TONE[fileTone]} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">
                      {filename}
                    </p>
                    <p className={cn('mt-0.5 text-xs', muted)}>
                      {ext ? ext.toUpperCase() : 'FILE'}
                      {size ? ` · ${size}` : ''}
                      {groupUpload ? ' · Group upload' : ''}
                      {uploadedAt ? ` · Uploaded ${safeFormatDate(uploadedAt)}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadFile(file, key, filename)}
                    disabled={downloadingFile !== null}
                    aria-label={`Download ${filename}`}
                    className={cn(secondaryBtn, 'min-h-9 flex-1 px-4 text-xs sm:flex-initial')}
                  >
                    {downloadingFile === key ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Download size={14} />
                    )}
                    <span>Download</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}

/* -------------------------------------------------------
   Main Page Component
------------------------------------------------------- */

export default function GroupSubmissionDetailPage({
  submission,
  groupId,
  groupName,
}) {
  const d = useMemo(() => extractSubmission(submission), [submission]);
  const progress = getCompleteness(d);

  /* Lead student = First team member if present */
  const firstMember = d.members[0] || null;
  const leadStudentName =
    firstMember?.name || firstMember?.full_name || d.studentName || '';
  const leadStudentReg =
    firstMember?.registration_no ||
    firstMember?.registration_number ||
    (!firstMember ? d.registration : '');
  const leadStudentRoll =
    firstMember?.roll_no ||
    firstMember?.roll_number ||
    (!firstMember ? d.roll : '');
  const leadStudentEmail = firstMember?.email || (!firstMember ? d.email : '');

  const [exporting, setExporting] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [downloadingPpt, setDownloadingPpt] = useState(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState('');

  const status = normalizeStatus(d.status);
  const isAccepted = ['approved', 'accepted'].includes(status);
  const isRejected = status === 'rejected';
  const isResubRequested = d.resubState === 'pending';
  const isResubApproved = d.resubState === 'approved';
  const isResubRejected = d.resubState === 'rejected';

  const queryClient = useQueryClient();

  /* DB profile lookup by registration_no / roll_no */
  const { data: dbProfileMap, isFetching: profilesLoading } = useMemberProfiles(d.members);

  const memberAvatarMap = useMemo(() => {
    const map = new Map();
    const registerRecord = (rec) => {
      if (!rec || typeof rec !== 'object') return;
      const profile = rec.profile || rec.profiles || rec.student || rec.user || rec;
      const avatar = getProfileAvatar(rec) || getProfileAvatar(profile);
      if (!avatar) return;

      const regKeys = [
        rec.registration_number,
        rec.registration_no,
        profile.registration_number,
        profile.registration_no,
      ]
        .map(normalizeIdKey)
        .filter(Boolean);

      const rollKeys = [
        rec.roll_number,
        rec.roll_no,
        profile.roll_number,
        profile.roll_no,
      ]
        .map(normalizeIdKey)
        .filter(Boolean);

      regKeys.forEach((k) => map.set(`reg:${k}`, avatar));
      rollKeys.forEach((k) => map.set(`roll:${k}`, avatar));
    };

    registerRecord(submission);
    registerRecord(getStudent(submission));

    const cachedGroup = queryClient.getQueryData(['faculty-group', groupId]);
    const groupObj = cachedGroup?.data ?? cachedGroup ?? {};
    [
      groupObj.members,
      groupObj.students,
      groupObj.enrollments,
      groupObj.participants,
      groupObj.submissions,
    ].forEach((list) => {
      if (Array.isArray(list)) list.forEach(registerRecord);
    });

    if (dbProfileMap instanceof Map) {
      dbProfileMap.forEach((profile, key) => {
        const avatar = getProfileAvatar(profile);
        if (avatar) map.set(key, avatar);
      });
    }

    return map;
  }, [submission, groupId, queryClient, dbProfileMap]);

  const resolveMemberAvatar = useCallback(
    (m) => {
      const direct = getProfileAvatar(m);
      if (direct) return direct;
      const reg = normalizeIdKey(m.registration_no || m.registration_number);
      if (reg && memberAvatarMap.has(`reg:${reg}`)) {
        return memberAvatarMap.get(`reg:${reg}`);
      }
      const roll = normalizeIdKey(m.roll_no || m.roll_number);
      if (roll && memberAvatarMap.has(`roll:${roll}`)) {
        return memberAvatarMap.get(`roll:${roll}`);
      }
      return '';
    },
    [memberAvatarMap],
  );

  const doManualRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] }),
        queryClient.invalidateQueries({ queryKey: ['faculty-group-files', groupId] }),
        queryClient.invalidateQueries({ queryKey: ['member-db-profiles'] }),
      ]);
      toast.success('Submission refreshed');
    } catch {
      toast.error('Could not refresh submission');
    } finally {
      setRefreshing(false);
    }
  }, [queryClient, groupId]);

  const scrollToSection = useCallback((sectionId) => {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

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

  const runExport = (type) => {
    setExporting(type);
    try {
      if (type === 'csv') exportCsv([submission], d.title);
      else exportPdf([submission], d.title);
    } finally {
      setExporting(null);
    }
  };

  const downloadPresentation = async () => {
    if (downloadingPpt) return;
    setDownloadingPpt(true);
    try {
      let url = d.presentation.url;
      let filename = d.presentation.name;
      if (d.id && (submission.ppt_path || !url)) {
        const response = await api.getGroupPptUrl(groupId, d.id);
        const file = response?.data ?? response;
        url = file?.url || url;
        filename = file?.filename || filename;
      }
      if (!url) throw new Error('No presentation download is available.');
      await saveRemoteFile(url, filename || 'presentation');
      toast.success('Presentation download started');
    } catch (error) {
      toast.error(error?.message || 'Unable to download the presentation.');
    } finally {
      setDownloadingPpt(false);
    }
  };

  const ext = getFileExtension(d.presentation.name);
  const canDownloadPresentation = Boolean(
    d.presentation.url || (d.id && (submission.ppt_path || d.presentation.name)),
  );

  const techTags = useMemo(
    () =>
      String(d.technologies || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    [d.technologies],
  );

  const filledMembers = d.members.filter((m) => isFilled(m.name || m.full_name)).length;
  const statusBadgeMeta = getStatusBadgeMeta(d.status);

  const statusCardValue = isAccepted
    ? 'Accepted'
    : isRejected
      ? 'Rejected'
      : d.approvalRequested || status === 'under_review'
        ? 'Waiting'
        : formatStatus(d.status);

  const sectionNavItems = [
    { id: 'section-team', number: '01', label: 'Team', icon: Users, done: Boolean(d.teamName && d.members.length > 0) },
    { id: 'section-overview', number: '02', label: 'Overview', icon: FolderKanban, done: Boolean(d.title && d.title !== 'Untitled project' && d.summary) },
    { id: 'section-faculty', number: '03', label: 'Faculty', icon: GraduationCap, done: Boolean(d.faculty && d.department) },
    { id: 'section-links', number: '04', label: 'Links', icon: Globe, done: Boolean(d.github || d.demo || d.linkedin) },
    { id: 'section-ppt', number: '05', label: 'Slides', icon: FileText, done: Boolean(d.presentation.name) },
    {
      id: 'section-files',
      number: '06',
      label: 'Files',
      icon: FileCode2,
      done: Boolean(Array.isArray(submission.project_files) && submission.project_files.length) ||
        Boolean(Array.isArray(submission.files) && submission.files.length),
    },
    { id: 'section-review', number: '07', label: 'Review', icon: ShieldCheck, done: isAccepted || isRejected },
  ];

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
      <style>{fullWidthStyles}</style>

      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title={d.title} icon={FolderKanban} />
      </div>

      {/* Page Header — Back button removed; Refresh & Review are identical size & style */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}>
              <FolderKanban size={22} className={ICON_TONE.violet} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('text-[11px] font-semibold uppercase tracking-wider', muted)}>
                  {groupName || 'Project Submission'}
                </span>
                <StatusBadge status={statusBadgeMeta} />
                <ResubPill state={d.resubState} />
              </div>
              <h1 className="mt-1 break-words text-xl font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-2xl lg:text-3xl">
                {d.title}
              </h1>
              <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                Submitted by <span className="font-semibold text-zinc-800 dark:text-zinc-200">{d.studentName}</span>
                {d.teamName ? ` · Team ${d.teamName}` : ''}
                {d.submittedAt ? ` · ${safeFormatDate(d.submittedAt)}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 items-stretch gap-2.5 sm:flex sm:shrink-0 sm:items-center">
            <button
              type="button"
              onClick={doManualRefresh}
              disabled={refreshing}
              aria-label="Refresh submission"
              className={cn(primaryBtn, 'min-h-11 w-full justify-center sm:w-[136px]')}
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('section-review')}
              aria-label="Go to review section"
              className={cn(primaryBtn, 'min-h-11 w-full justify-center sm:w-[136px]')}
            >
              <ArrowDownCircle size={15} />
              <span>Review</span>
            </button>
          </div>
        </div>
      </section>

      {/* Faculty Review & Approval Status Banner */}
      <section
        id="review-status"
        aria-label="Faculty review and approval status"
        className={cn(
          card,
          'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6',
          isRejected && 'border-rose-300 bg-rose-50/40 dark:border-rose-500/40 dark:bg-rose-500/5',
          isAccepted && 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-500/40 dark:bg-emerald-500/5',
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span
              className={cn(
                iconBox,
                'h-11 w-11',
                isRejected && 'bg-rose-100 dark:bg-rose-500/20',
                isAccepted && 'bg-emerald-100 dark:bg-emerald-500/20',
              )}
            >
              {isAccepted ? (
                <BadgeCheck size={21} className={ICON_TONE.emerald} />
              ) : isRejected ? (
                <XCircle size={21} className={ICON_TONE.red} />
              ) : isResubRequested ? (
                <Clock3 size={20} className={ICON_TONE.amber} />
              ) : isResubApproved ? (
                <UnlockKeyhole size={20} className={ICON_TONE.emerald} />
              ) : (
                <ShieldCheck
                  size={20}
                  className={d.approvalRequested ? ICON_TONE.amber : ICON_TONE.slate}
                />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={cn(
                    'text-base font-bold',
                    isRejected
                      ? 'text-rose-700 dark:text-rose-300'
                      : isAccepted
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-zinc-950 dark:text-white',
                  )}
                >
                  {isAccepted
                    ? 'Project Accepted'
                    : isRejected
                      ? 'Project Rejected'
                      : 'Faculty Review & Approval Status'}
                </h2>
                <StatusBadge
                  status={
                    isAccepted
                      ? { key: 'accepted', label: 'Accepted' }
                      : isRejected
                        ? { key: 'rejected', label: 'Rejected' }
                        : statusBadgeMeta
                  }
                />
              </div>

              {isAccepted ? (
                <p className="mt-1 text-sm font-medium leading-6 text-emerald-800 dark:text-emerald-200">
                  This project submission has been accepted and approved by faculty.
                </p>
              ) : isRejected ? (
                <p className="mt-1 text-sm font-semibold leading-6 text-rose-700 dark:text-rose-300">
                  This project submission was rejected by faculty. Please review the feedback below.
                </p>
              ) : (
                <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                  {isResubRequested
                    ? 'The student requested resubmission. Approve or reject the request below.'
                    : isResubApproved
                      ? 'Resubmit Approval Accepted. Waiting for the student to edit and resubmit.'
                      : isResubRejected
                        ? 'Resubmit Approval Rejected. The submission remains locked for the student.'
                        : d.approvalRequested
                          ? 'The student requested final approval. Review the project and record your decision.'
                          : 'Awaiting your review. Record your decision in the Faculty review section below.'}
                </p>
              )}
            </div>
          </div>

          {!isAccepted && !isRejected && !isResubRequested && !isResubApproved && (
            <button
              type="button"
              onClick={() => scrollToSection('section-review')}
              className={cn(primaryBtn, 'w-full sm:ml-auto sm:w-auto')}
            >
              <ShieldCheck size={16} />
              <span>Go to review</span>
            </button>
          )}
        </div>

        {(d.feedback || d.reviewedAt) && (
          <div
            className={cn(
              'submission-panel mt-4 border p-4 sm:p-5',
              isRejected
                ? 'border-rose-200 bg-white dark:border-rose-500/30 dark:bg-rose-500/10'
                : isAccepted
                  ? 'border-emerald-200 bg-white dark:border-emerald-500/30 dark:bg-emerald-500/10'
                  : 'border-zinc-200 bg-zinc-50 dark:border-zinc-700/60 dark:bg-zinc-800/70',
            )}
          >
            {d.feedback && (
              <>
                <p
                  className={cn(
                    'flex items-center gap-2 text-sm font-bold',
                    isRejected
                      ? 'text-rose-700 dark:text-rose-300'
                      : isAccepted
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-zinc-900 dark:text-zinc-100',
                  )}
                >
                  <MessageSquare size={16} />
                  <span>{isRejected ? 'Rejection Reason & Faculty Feedback' : 'Faculty Feedback'}</span>
                </p>
                <p
                  className={cn(
                    'mt-2 whitespace-pre-wrap break-words text-sm leading-6',
                    isRejected
                      ? 'text-rose-800 dark:text-rose-200'
                      : isAccepted
                        ? 'text-emerald-800 dark:text-emerald-200'
                        : 'text-zinc-700 dark:text-zinc-200',
                  )}
                >
                  {d.feedback}
                </p>
              </>
            )}
            {d.reviewedAt && (
              <p className={cn('text-xs', d.feedback && 'mt-2.5', muted)}>
                Reviewed on {safeFormatDate(d.reviewedAt)}
              </p>
            )}
          </div>
        )}
      </section>

      <ResubmissionPanel submission={submission} groupId={groupId} data={d} />

      {/* Current Project Group Summary Card (Lead student = 1st team member) */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="mb-3 flex items-center gap-3">
          <div className={cn(iconBox, 'h-10 w-10')}>
            <FolderKanban size={18} className={ICON_TONE.sky} />
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn('text-[11px] font-semibold uppercase tracking-wider', muted)}>
              Current project group details
            </p>
            <h2 className="break-words text-base font-bold text-zinc-950 dark:text-white sm:text-lg">
              {groupName || 'Project Group'}
            </h2>
          </div>
        </div>

        <div className="grid border-t border-zinc-100 pt-1 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InfoRow
              icon={UserRound}
              label="Lead student"
              filled={isFilled(leadStudentName) && leadStudentName !== 'Unknown student'}
              tone="violet"
            >
              {leadStudentName || 'Not provided'}
              {leadStudentReg ? ` · ${leadStudentReg}` : ''}
            </InfoRow>
            <InfoRow icon={Users} label="Team name" value={d.teamName || 'Individual submission'} filled={isFilled(d.teamName)} tone="sky" />
            <InfoRow icon={GraduationCap} label="Department" value={d.department || 'Not specified'} filled={isFilled(d.department)} tone="emerald" />
            <InfoRow icon={UserCheck} label="Supervisor" value={d.faculty || 'Not assigned'} filled={isFilled(d.faculty)} tone="emerald" />
          </div>
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
            <InfoRow icon={CalendarDays} label="Submitted" value={d.submittedAt ? safeFormatDate(d.submittedAt) : 'Not submitted'} filled={isFilled(d.submittedAt)} tone="orange" />
            <InfoRow icon={Clock3} label="Last updated" value={d.updatedAt ? safeFormatDate(d.updatedAt) : 'Not available'} filled={isFilled(d.updatedAt)} tone="sky" />
            <InfoRow icon={Phone} label="Contact phone" value={d.phone || 'Not provided'} filled={isFilled(d.phone)} tone="emerald" />
            <InfoRow icon={ShieldCheck} label="Reviewed" value={d.reviewedAt ? safeFormatDate(d.reviewedAt) : 'Not reviewed yet'} filled={isFilled(d.reviewedAt)} tone={isRejected ? 'red' : 'emerald'} />
          </div>
        </div>
      </section>

      {/* Desktop Stats Grid */}
      <section className="submission-stats" aria-label="Submission statistics">
        <StatCard
          label="Completion"
          value={`${progress.percent}%`}
          description={`${progress.done} of ${progress.total} requirements ready`}
          icon={TrendingUp}
          tone="violet"
        />
        <StatCard
          label="Team members"
          value={`${filledMembers}/${d.members.length}`}
          description="Members filled in"
          icon={Users}
          tone="sky"
        />
        <StatCard
          label="Submitted"
          value={d.submittedAt ? safeFormatDate(d.submittedAt) : 'Not submitted'}
          description={d.reviewedAt ? `Reviewed ${safeFormatDate(d.reviewedAt)}` : 'Awaiting faculty review'}
          icon={CalendarDays}
          tone="amber"
          valueClassName="!text-xl sm:!text-2xl"
        />
        <StatCard
          label="Status"
          value={statusCardValue}
          description={
            isAccepted
              ? 'Faculty approved this submission.'
              : isRejected
                ? 'Faculty rejected this submission.'
                : 'Waiting for your review decision.'
          }
          icon={isRejected ? XCircle : ShieldCheck}
          tone={isAccepted ? 'emerald' : isRejected ? 'red' : 'sky'}
          valueClassName={isRejected ? 'text-rose-600 dark:text-rose-400' : isAccepted ? 'text-emerald-600 dark:text-emerald-400' : undefined}
        />
      </section>

      {/* Sticky Section Navigator */}
      <nav
        aria-label="Submission sections"
        className="sticky top-2 z-20 rounded-full border border-zinc-200 bg-white/95 p-1 shadow-sm backdrop-blur-md dark:border-zinc-700/60 dark:bg-zinc-900/95 sm:p-1.5"
      >
        <div className="no-scrollbar flex items-center justify-start gap-1 overflow-x-auto sm:justify-between">
          {sectionNavItems.map((nav) => {
            const NavIcon = nav.icon;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => scrollToSection(nav.id)}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 sm:min-h-10 sm:flex-1"
              >
                <NavIcon aria-hidden="true" size={14} className="shrink-0" />
                <span className="hidden tabular-nums opacity-60 sm:inline">{nav.number}</span>
                <span>{nav.label}</span>
                {nav.done && (
                  <CheckCircle2
                    aria-hidden="true"
                    size={13}
                    className="shrink-0 text-emerald-600 dark:text-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 01 TEAM INFORMATION (Lead student = 1st team member) */}
      <SectionCard
        id="section-team"
        title="Team information"
        description="Submitted team details, lead contact and member profiles matched from the database."
        number="01"
        icon={Users}
        tone="sky"
      >
        <div className="grid border-b border-zinc-100 pb-2 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InfoRow icon={Users} label="Team name" value={d.teamName || 'Individual submission'} filled={isFilled(d.teamName)} tone="sky" />
            <InfoRow icon={Phone} label="Primary contact phone" value={d.phone || 'Not provided'} filled={isFilled(d.phone)} tone="emerald" />
          </div>
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
            <InfoRow
              icon={UserRound}
              label="Lead student"
              value={
                leadStudentName && leadStudentName !== 'Unknown student'
                  ? `${leadStudentName}${leadStudentRoll ? ` · Roll ${leadStudentRoll}` : ''}`
                  : 'Not provided'
              }
              filled={isFilled(leadStudentName) && leadStudentName !== 'Unknown student'}
              tone="violet"
            />
            <InfoRow icon={Mail} label="Email address" value={leadStudentEmail || 'Not provided'} filled={isFilled(leadStudentEmail)} tone="orange" />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 sm:mt-6">
          <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-950 dark:text-white">
            <UserCheck size={16} className={adaptiveIconClass(filledMembers > 0, 'emerald')} />
            Team members
          </h3>
          <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {d.members.length} member{d.members.length === 1 ? '' : 's'}
          </span>
        </div>

        {d.members.length === 0 ? (
          <p className={cn('mt-3 text-sm', EMPTY_TEXT)}>No additional team members were added.</p>
        ) : (
          <div className="mt-3.5 grid gap-3.5 sm:mt-4 sm:gap-4 lg:grid-cols-2">
            {d.members.map((m, index) => {
              const avatarUrl = resolveMemberAvatar(m);
              const memberName = m.name || m.full_name || '';
              const reg = m.registration_no || m.registration_number || '';
              const roll = m.roll_no || m.roll_number || '';
              const memberReady = Boolean(memberName && reg && roll);

              return (
                <article
                  key={m.id || m.student_id || `${memberName}-${index}`}
                  className="submission-panel border border-zinc-200/90 bg-zinc-50/50 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/35 sm:p-5"
                >
                  <div className="mb-3 flex items-center gap-3.5 border-b border-zinc-200/70 pb-3.5 dark:border-zinc-700/60">
                    <MemberAvatar
                      avatarUrl={avatarUrl}
                      name={memberName}
                      loading={profilesLoading && !avatarUrl}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <h4
                          className={cn(
                            'break-words text-sm font-bold sm:text-base',
                            memberName ? 'text-zinc-950 dark:text-white' : EMPTY_TEXT,
                          )}
                        >
                          {memberName || `Member ${index + 1}`}
                        </h4>
                        <span className="rounded-full bg-zinc-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-700/80 dark:text-zinc-200">
                          {m.role || 'Member'}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                            memberReady
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
                          )}
                        >
                          {memberReady ? (
                            <>
                              <CheckCircle2 size={11} />
                              Verified info
                            </>
                          ) : (
                            <>
                              <AlertCircle size={11} />
                              Reg &amp; Roll needed
                            </>
                          )}
                        </span>
                        {avatarUrl && (
                          <span className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                            Profile matched
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-200/60 dark:divide-zinc-700/50">
                    <InfoRow icon={Hash} label="Registration no" value={reg || 'Not provided'} filled={isFilled(reg)} tone="violet" />
                    <InfoRow icon={BadgeCheck} label="Roll number" value={roll || 'Not provided'} filled={isFilled(roll)} tone="emerald" />
                    <InfoRow icon={Mail} label="Email" value={m.email || 'Not provided'} filled={isFilled(m.email)} tone="orange" />
                    <InfoRow icon={Phone} label="Phone" value={m.phone || 'Not provided'} filled={isFilled(m.phone)} tone="emerald" />
                    <InfoRow icon={BookOpen} label="Branch" value={m.branch || 'Not provided'} filled={isFilled(m.branch)} tone="orange" />
                    <InfoRow
                      icon={GraduationCap}
                      label="Semester"
                      value={m.semester ? `Semester ${m.semester}` : 'Not provided'}
                      filled={isFilled(m.semester)}
                      tone="emerald"
                    />
                    <InfoRow icon={Briefcase} label="Project role" value={m.role || 'Not provided'} filled={isFilled(m.role)} tone="violet" />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* 02 PROJECT OVERVIEW */}
      <SectionCard
        id="section-overview"
        title="Project overview"
        description="Domain, technology stack, problem statement and technical approach."
        number="02"
        icon={FolderKanban}
        tone="violet"
      >
        <div className="space-y-5">
          <div className="grid border-b border-zinc-100 pb-2 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
            <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
              <InfoRow
                icon={Sparkles}
                label="Project title"
                value={d.title !== 'Untitled project' ? d.title : 'Not provided'}
                filled={d.title !== 'Untitled project'}
                tone="amber"
              />
              <InfoRow icon={Compass} label="Project domain" value={d.domain || 'Not provided'} filled={isFilled(d.domain)} tone="sky" />
              <InfoRow icon={Tag} label="Project type" value={d.projectType || 'Not provided'} filled={isFilled(d.projectType)} tone="violet" />
            </div>
            <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
              <InfoRow icon={CalendarDays} label="Start date" value={d.startDate || 'Not provided'} filled={isFilled(d.startDate)} tone="orange" />
              <InfoRow icon={Code2} label="Technology stack" value={d.technologies || 'Not provided'} filled={isFilled(d.technologies)} tone="emerald" />
            </div>
          </div>

          {techTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn('text-xs font-medium', muted)}>Stack:</span>
              {techTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <DetailBlock
            label="Project summary"
            icon={FileText}
            value={d.summary}
            tone="sky"
            meta={`${d.summary ? d.summary.trim().split(/\s+/).length : 0} words`}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <DetailBlock
              label="Problem statement"
              icon={Target}
              value={d.problem}
              tone="orange"
              meta={`${(d.problem || '').length} chars`}
            />
            <DetailBlock
              label="Objectives"
              icon={CheckSquare}
              value={d.objectives}
              tone="emerald"
              meta={`${(d.objectives || '').length} chars`}
            />
            <DetailBlock
              label="Methodology"
              icon={Workflow}
              value={d.methodology}
              tone="violet"
              meta={`${(d.methodology || '').length} chars`}
            />
            <DetailBlock
              label="Expected outcome"
              icon={Award}
              value={d.expected}
              tone="amber"
              meta={`${(d.expected || '').length} chars`}
            />
          </div>
        </div>
      </SectionCard>

      {/* 03 FACULTY & DEPARTMENT */}
      <SectionCard
        id="section-faculty"
        title="Faculty and department"
        description="Academic department and assigned project supervisor."
        number="03"
        icon={GraduationCap}
        tone="emerald"
      >
        <div className="grid lg:grid-cols-2 lg:gap-x-10">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InfoRow icon={UserCheck} label="Faculty supervisor" value={d.faculty || 'Not provided'} filled={isFilled(d.faculty)} tone="emerald" />
          </div>
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
            <InfoRow icon={Building2} label="Department" value={d.department || 'Not provided'} filled={isFilled(d.department)} tone="violet" />
          </div>
        </div>
      </SectionCard>

      {/* 04 PROJECT LINKS */}
      <SectionCard
        id="section-links"
        title="Project links"
        description="Source code repository, live demo and professional profile links."
        number="04"
        icon={Globe}
        tone="orange"
      >
        <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
          <LinkDetailRow
            label="GitHub repository"
            icon={CodeRepoIcon}
            href={d.github}
            tone="violet"
            copied={copiedLinkKey === 'github'}
            onCopy={() => copyLinkToClipboard('github', d.github)}
          />
          <LinkDetailRow
            label="Live demo"
            icon={Globe}
            href={d.demo}
            tone="sky"
            copied={copiedLinkKey === 'demo'}
            onCopy={() => copyLinkToClipboard('demo', d.demo)}
          />
          <LinkDetailRow
            label="LinkedIn profile"
            icon={ProfileIcon}
            href={d.linkedin}
            tone="sky"
            copied={copiedLinkKey === 'linkedin'}
            onCopy={() => copyLinkToClipboard('linkedin', d.linkedin)}
          />
          {d.docs && (
            <LinkDetailRow
              label="Documentation"
              icon={FileText}
              href={d.docs}
              tone="orange"
              copied={copiedLinkKey === 'docs'}
              onCopy={() => copyLinkToClipboard('docs', d.docs)}
            />
          )}
        </div>
      </SectionCard>

      {/* 05 PROJECT PRESENTATION */}
      <SectionCard
        id="section-ppt"
        title="Project presentation"
        description="Slide deck uploaded by the student for evaluation."
        number="05"
        icon={FileText}
        tone="amber"
      >
        <div className="rounded-[30px] border border-dashed border-zinc-300/90 bg-zinc-50/70 p-4 dark:border-zinc-700 dark:bg-zinc-800/45 sm:rounded-[34px] sm:p-5">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className={cn(iconBox, 'h-11 w-11')}>
                {d.presentation.name ? (
                  <FileCheck2 size={20} className={ICON_TONE.emerald} />
                ) : (
                  <FileText size={20} className={EMPTY_ICON} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'break-words text-sm font-bold',
                    d.presentation.name ? 'text-zinc-950 dark:text-white' : EMPTY_TEXT,
                  )}
                >
                  {d.presentation.name || 'No presentation uploaded'}
                </p>

                {d.presentation.name && (
                  <p className={cn('mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5', muted)}>
                    {ext && (
                      <span className="rounded-full bg-zinc-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                        {ext}
                      </span>
                    )}
                    {d.presentation.size && <span>{formatFileSize(d.presentation.size)}</span>}
                    {d.presentation.uploadedAt && (
                      <span>Uploaded {safeFormatDate(d.presentation.uploadedAt)}</span>
                    )}
                  </p>
                )}

                <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                  PDF, PPT or PPTX · Final presentation submitted by the student
                </p>
              </div>
            </div>

            {canDownloadPresentation && (
              <div className="flex flex-wrap gap-2 sm:shrink-0">
                {d.presentation.url && (
                  <a
                    href={d.presentation.url}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(secondaryBtn, 'flex-1 sm:flex-initial')}
                    title="View presentation"
                  >
                    <Eye size={16} />
                    View
                  </a>
                )}
                <button
                  type="button"
                  onClick={downloadPresentation}
                  disabled={downloadingPpt}
                  className={cn(secondaryBtn, 'flex-1 sm:flex-initial')}
                  title="Download presentation"
                >
                  {downloadingPpt ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  {downloadingPpt ? 'Downloading...' : 'Download'}
                </button>
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      {/* 06 PROJECT FILES */}
      <ProjectFiles key={d.id} groupId={groupId} submission={submission} />

      {/* 07 FACULTY REVIEW */}
      <SectionCard
        id="section-review"
        title="Faculty review"
        description="Record your evaluation decision and feedback for the student."
        number="07"
        icon={ShieldCheck}
        tone={isAccepted ? 'emerald' : isRejected ? 'red' : 'emerald'}
        action={<StatusBadge status={statusBadgeMeta} />}
      >
        {d.feedback && (
          <div className="mb-4">
            <DetailBlock
              label={isRejected ? 'Rejection Reason & Faculty Feedback' : 'Faculty Feedback'}
              icon={MessageSquare}
              value={d.feedback}
              tone={isRejected ? 'red' : isAccepted ? 'emerald' : 'sky'}
              meta={d.reviewedAt ? `Reviewed ${safeFormatDate(d.reviewedAt)}` : undefined}
            />
          </div>
        )}

        <GroupSubmissionReviewForm
          key={`${d.id}:${submission.submitted_at}`}
          groupId={groupId}
          submission={submission}
        />
      </SectionCard>

      {/* Export */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className={cn(iconBox, 'h-11 w-11')}>
              <FileDown size={20} className={ICON_TONE.slate} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-zinc-950 dark:text-white">
                Export submission report
              </h2>
              <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                Download this submission&apos;s complete details as CSV or PDF.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:items-center">
            <button
              type="button"
              onClick={() => runExport('csv')}
              disabled={exporting !== null}
              className={secondaryBtn}
            >
              {exporting === 'csv' ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <FileSpreadsheet size={15} className="text-emerald-600 dark:text-emerald-400" />
              )}
              <span>{exporting === 'csv' ? 'Exporting…' : 'Export CSV'}</span>
            </button>

            <button
              type="button"
              onClick={() => runExport('pdf')}
              disabled={exporting !== null}
              className={secondaryBtn}
            >
              {exporting === 'pdf' ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <FileDown size={15} className="text-rose-600 dark:text-rose-400" />
              )}
              <span>{exporting === 'pdf' ? 'Preparing PDF…' : 'Export PDF'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------
   Exports
------------------------------------------------------- */

export {
  SectionCard,
  StatusBadge,
  exportCsv,
  exportPdf,
  extractSubmission,
  fullWidthStyles,
  getResubState,
  heading,
  muted,
  normalizeStatus,
  safeFormatDate,
  statusTone,
};