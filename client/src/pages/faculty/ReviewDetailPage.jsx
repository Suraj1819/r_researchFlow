/**
 * Faculty Project Review Detail
 * Mobile-first Extra-Rounded Circular Matte-Gray System matching GroupSubmissionDetailPage.
 */
import { useEffect, useLayoutEffect, useMemo, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';
import MarkdownText from '../../components/MarkdownText';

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
    max-inline-size: 100%;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.5rem, 2.5vw, 1.25rem);
    overflow-x: clip;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-wizard-page * { min-inline-size: 0; }

  .faculty-wizard-page .submission-card { border-radius: 24px; }
  @media (min-width: 640px) {
    .faculty-wizard-page .submission-card { border-radius: 34px; }
  }
  .faculty-wizard-page .submission-panel { border-radius: 22px; }
  @media (min-width: 640px) {
    .faculty-wizard-page .submission-panel { border-radius: 30px; }
  }
  .faculty-wizard-page .submission-icon { border-radius: 9999px; }

  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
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

  @media (prefers-reduced-motion: reduce) {
    .faculty-wizard-page * {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }
`;

/* -------------------------------------------------------
   Design Tokens (Matched to GroupSubmissionDetailPage)
------------------------------------------------------- */

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'submission-card w-full min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const iconBox =
  'submission-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const textareaInput =
  'w-full min-w-0 min-h-28 resize-y rounded-[24px] border border-zinc-200 bg-zinc-50 px-4 py-3.5 text-sm leading-6 text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/15 sm:min-h-32 sm:rounded-[32px] sm:px-5 sm:py-4';

const fieldLabelCls =
  'mb-2 flex items-center justify-between gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'whitespace-nowrap inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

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
const changesBtn = cn(
  buttonBase,
  'border border-orange-500 bg-orange-500 text-white shadow-sm hover:bg-orange-600 active:scale-[0.99] dark:border-orange-400 dark:bg-orange-500 dark:hover:bg-orange-400',
);
const smallBtn = cn(secondaryBtn, 'min-h-9 px-3 text-xs sm:px-3.5');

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

const TONE_ALIAS = { blue: 'sky', green: 'emerald', neutral: 'slate', teal: 'emerald', indigo: 'violet' };
const resolveTone = (tone) => TONE_ALIAS[tone] || (ICON_TONE[tone] ? tone : 'slate');
const EMPTY_ICON = 'text-zinc-400 dark:text-zinc-500';
const EMPTY_TEXT = 'text-zinc-400 dark:text-zinc-500 italic font-normal';

const DASHBOARD_PATH = '/faculty/dashboard';
const REVIEWABLE_STATUSES = ['submitted', 'under_review', 'resubmitted', 'under_revision'];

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
const ArrowLeft = solidIcon('M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z');
const BadgeCheck = solidIcon('M12 1.9l2.45 1.8 3.03-.02.93 2.89 2.46 1.78L19.92 11.25l.95 2.9-2.46 1.78-.93 2.89-3.03-.02L12 20.6l-2.45-1.8-3.03.02-.93-2.89-2.46-1.78.95-2.9-.95-2.9 2.46-1.78.93-2.89 3.03.02L12 1.9Zm4.03 7.38a1 1 0 0 0-1.42-1.4l-3.86 3.9-1.46-1.46a1 1 0 0 0-1.42 1.42l2.17 2.17a1 1 0 0 0 1.42 0l4.57-4.63Z');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const CheckSquare = solidIcon('M5.5 2.75h13a2.75 2.75 0 0 1 2.75 2.75v13a2.75 2.75 0 0 1-2.75 2.75h-13a2.75 2.75 0 0 1-2.75-2.75v-13A2.75 2.75 0 0 1 5.5 2.75Zm11.03 7.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const ClipboardCheck = solidIcon('M9 2h6a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h1V4a2 2 0 0 1 2-2Zm0 2v1h6V4H9Zm3.5 6.5-1.5 1.5-1-1-1.5 1.5 2.5 2.5 3-3-1.5-1.5Z');
const ClipboardList = solidIcon('M9 2h6a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h1V4a2 2 0 0 1 2-2Zm0 2v1h6V4H9Zm1 6h4v2h-4v-2Zm0 4h4v2h-4v-2Zm0 4h2v2h-2v-2Z');
const Clock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const Code2 = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm4.7 5.3a1 1 0 0 0-1.4 0l-2.5 2.5a1 1 0 0 0 0 1.4l2.5 2.5a1 1 0 0 0 1.4-1.4L7.9 12l1.8-1.8a1 1 0 0 0 0-1.4Zm4.6 0a1 1 0 0 0 0 1.4l1.8 1.8-1.8 1.8a1 1 0 0 0 1.4 1.4l2.5-2.5a1 1 0 0 0 0-1.4l-2.5-2.5a1 1 0 0 0-1.4 0Z');
const CodeRepoIcon = solidIcon('M7 2.75a3 3 0 0 1 1.2 5.75v1.25c0 .7.55 1.25 1.25 1.25h5.1c.7 0 1.25-.55 1.25-1.25V8.5a3 3 0 1 1 2.4 0v1.25a3.65 3.65 0 0 1-3.65 3.65H13.2v2.1a3 3 0 1 1-2.4 0v-2.1H9.45A3.65 3.65 0 0 1 5.8 9.75V8.5A3 3 0 0 1 7 2.75Z');
const Copy = solidIcon('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const Download = solidIcon('M12 2.75a1.3 1.3 0 0 1 1.3 1.3v8.06l2.58-2.58a1.3 1.3 0 0 1 1.84 1.84l-4.8 4.8a1.3 1.3 0 0 1-1.84 0l-4.8-4.8a1.3 1.3 0 0 1 1.84-1.84l2.58 2.58V4.05A1.3 1.3 0 0 1 12 2.75ZM4.5 17.25a1.3 1.3 0 0 1 1.3 1.3v.15h12.4v-.15a1.3 1.3 0 0 1 2.6 0v.75a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2v-.75a1.3 1.3 0 0 1 1.3-1.3Z');
const ExternalLink = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const Eye = solidIcon('M12 4.75c4.9 0 8.7 3.05 10.4 6.55a1.6 1.6 0 0 1 0 1.4c-1.7 3.5-5.5 6.55-10.4 6.55S3.3 16.2 1.6 12.7a1.6 1.6 0 0 1 0-1.4C3.3 7.8 7.1 4.75 12 4.75Zm0 3.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const FileArchive = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM9 4.5v1.75h1.75V4.5H9Zm1.75 1.75V8h1.75V6.25h-1.75ZM9 8v1.75h1.75V8H9Zm.25 3.5a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-3ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileAudio = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM8.5 12a1 1 0 0 1 1 1v4.5a1 1 0 1 1-2 0V13a1 1 0 0 1 1-1Zm3.5-1.5a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1Zm3.5 2.5a1 1 0 0 1 1 1v3.5a1 1 0 1 1-2 0V14a1 1 0 0 1 1-1ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileCheck2 = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM15.8 12.3a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 0 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileCode2 = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM10.2 11.3a.9.9 0 0 0-1.27 0l-2.1 2.1a.9.9 0 0 0 0 1.27l2.1 2.1a.9.9 0 0 0 1.27-1.27l-1.46-1.46 1.46-1.47a.9.9 0 0 0 0-1.27Zm3.6 0a.9.9 0 0 0 0 1.27l1.46 1.47-1.46 1.46a.9.9 0 0 0 1.27 1.27l2.1-2.1a.9.9 0 0 0 0-1.27l-2.1-2.1a.9.9 0 0 0-1.27 0ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileDown = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM12 11.5a.9.9 0 0 0-.9.9v2.43l-.78-.78a.9.9 0 0 0-1.27 1.27l2.3 2.3a.9.9 0 0 0 1.27 0l2.3-2.3a.9.9 0 0 0-1.27-1.27l-.75.75V12.4a.9.9 0 0 0-.9-.9ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileImage = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM9.25 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm-2 7h9.5l-2.8-3.8-2.1 2.5-1.4-1.5-3.2 2.8ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileSpreadsheet = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM7.5 11.5v2.25H11V11.5H7.5Zm5.5 0v2.25h3.5V11.5H13Zm-5.5 4.25V18H11v-2.25H7.5Zm5.5 0V18h3.5v-2.25H13ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileText = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM8.25 12a.9.9 0 0 0 0 1.8h7.5a.9.9 0 0 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 0 0 0-1.8h-4.5ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileVideo = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM9.75 12v6l5.25-3-5.25-3ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const Globe = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM4.7 11h3.05c.1-1.9.5-3.6 1.15-4.9A7.55 7.55 0 0 0 4.7 11Zm0 2a7.55 7.55 0 0 0 4.2 4.9c-.65-1.3-1.05-3-1.15-4.9H4.7Zm5.05-2h4.5c-.15-2.9-1.25-5.7-2.25-6.4-1 .7-2.1 3.5-2.25 6.4Zm0 2c.15 2.9 1.25 5.7 2.25 6.4 1-.7 2.1-3.5 2.25-6.4h-4.5Zm6.5 0c-.1 1.9-.5 3.6-1.15 4.9A7.55 7.55 0 0 0 19.3 13h-3.05Zm3.05-2a7.55 7.55 0 0 0-4.2-4.9c.65 1.3 1.05 3 1.15 4.9h3.05Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero');
const Hash = solidIcon('M10.3 3.3a1.2 1.2 0 0 1 .9 1.45L10.65 7h3.9l.7-2.8a1.2 1.2 0 1 1 2.33.58L17.03 7H19a1.2 1.2 0 0 1 0 2.4h-2.57l-1.3 5.2H18a1.2 1.2 0 0 1 0 2.4h-3.47l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L12.05 17h-3.9l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L5.67 17H4a1.2 1.2 0 0 1 0-2.4h2.27l1.3-5.2H5a1.2 1.2 0 0 1 0-2.4h3.17l.7-2.8a1.2 1.2 0 0 1 1.43-.9Zm-.25 6.1-1.3 5.2h3.9l1.3-5.2h-3.9Z');
const Hourglass = solidIcon('M6 2.5h12a1.1 1.1 0 0 1 0 2.2h-.5v1.55a4 4 0 0 1-1.6 3.2L12.9 12l3 2.55a4 4 0 0 1 1.6 3.2v1.55h.5a1.1 1.1 0 0 1 0 2.2H6a1.1 1.1 0 0 1 0-2.2h.5v-1.55a4 4 0 0 1 1.6-3.2l3-2.55-3-2.55a4 4 0 0 1-1.6-3.2V4.7H6a1.1 1.1 0 0 1 0-2.2Z');
const Layers = solidIcon('M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z');
const Link2 = solidIcon('M8.5 6h3v2.5h-3a3.5 3.5 0 0 0 0 7h3V18h-3a6 6 0 0 1 0-12Zm7 0a6 6 0 0 1 0 12h-3v-2.5h3a3.5 3.5 0 0 0 0-7h-3V6zM7 11h10v2H7z');
const Loader2 = solidIcon('M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const MessageSquare = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v8.5A2.75 2.75 0 0 1 19 17.5h-7.2l-4.75 3.6a.8.8 0 0 1-1.3-.63V17.5H5a2.75 2.75 0 0 1-2.75-2.75v-8.5A2.75 2.75 0 0 1 5 3.5Zm2.75 4.75a.95.95 0 0 0 0 1.9h8.5a.95.95 0 0 0 0-1.9h-8.5Zm0 3.75a.95.95 0 0 0 0 1.9h5a.95.95 0 0 0 0-1.9h-5Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const ShieldCheck = solidIcon('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z');
const Sparkles = solidIcon('M10 3.5c.9 4.6 2.4 6.1 7 7-4.6.9-6.1 2.4-7 7-.9-4.6-2.4-6.1-7-7 4.6-.9 6.1-2.4 7-7Zm7.75 10c.45 2.3 1.2 3.05 3.5 3.5-2.3.45-3.05 1.2-3.5 3.5-.45-2.3-1.2-3.05-3.5-3.5 2.3-.45 3.05-1.2 3.5-3.5Z', 'nonzero');
const Target = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 3.25a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5Z');
const TrendingUp = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm8.5 4.25a.95.95 0 0 0 0 1.9h1.2l-3.2 3.2-1.83-1.83a.95.95 0 0 0-1.34 0l-2.5 2.5a.95.95 0 0 0 1.34 1.34L9 13.03l1.83 1.83a.95.95 0 0 0 1.34 0l3.88-3.87v1.21a.95.95 0 0 0 1.9 0v-3.5a.95.95 0 0 0-.95-.95h-3.5Z');
const UserCheck = solidIcon('M10 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM2.5 19.25c0-3.35 3.22-6 7.5-6 1.45 0 2.8.3 3.95.85l-1.2 1.2a2.3 2.3 0 0 0 0 3.25l2.45 2.45c-.25.15-.55.25-.85.25H4.1c-.9 0-1.6-.7-1.6-1.65v-.35Zm19.45-5.95a1.1 1.1 0 0 1 0 1.55l-4.7 4.7a1.1 1.1 0 0 1-1.55 0l-2.2-2.2a1.1 1.1 0 0 1 1.55-1.55l1.43 1.42 3.92-3.92a1.1 1.1 0 0 1 1.55 0Z');
const UserRound = solidIcon('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const Users = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z', 'nonzero');
const XCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm3.53 6.22a1 1 0 0 1 0 1.42L13.42 12l2.11 2.11a1 1 0 0 1-1.42 1.42L12 13.42l-2.11 2.11a1 1 0 0 1-1.42-1.42L10.58 12 8.47 9.89a1 1 0 0 1 1.42-1.42L12 10.58l2.11-2.11a1 1 0 0 1 1.42 0Z');

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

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

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function formatStatus(value) {
  const n = normalizeStatus(value) || 'unknown';
  return n
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function safeFormatDate(value) {
  if (!value) return '';
  try {
    return formatDate(value) || String(value);
  } catch {
    return String(value);
  }
}

function formatFileSize(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getProjectReviewState(p) {
  if (!p) return 'locked';
  const status = normalizeStatus(p.status);
  if (['approved', 'accepted', 'accepted_final', 'final_approved'].includes(status)) return 'approved';
  if (['rejected', 'declined', 'not_approved', 'disapproved'].includes(status)) return 'rejected';
  if (status === 'changes_requested') return 'changes_requested';
  if (['submitted', 'under_review', 'under_revision', 'resubmitted'].includes(status)) return 'awaiting_decision';
  return 'locked';
}

function getFileName(file) {
  return file.original_name || file.file_name || file.name || 'Unnamed file';
}

function getFileExtension(filename) {
  if (!filename) return '';
  const match = String(filename).match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : '';
}

function getFileVisual(file) {
  const mime = String(file.mime_type || '').toLowerCase();
  const ext = getFileExtension(getFileName(file));
  if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) {
    return { Icon: FileImage, tone: 'sky' };
  }
  if (mime.startsWith('video/') || ['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) {
    return { Icon: FileVideo, tone: 'rose' };
  }
  if (mime.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext)) {
    return { Icon: FileAudio, tone: 'orange' };
  }
  if (mime === 'application/pdf' || ext === 'pdf') return { Icon: FileCheck2, tone: 'emerald' };
  if (mime.includes('sheet') || mime.includes('excel') || ['xls', 'xlsx', 'csv', 'ods'].includes(ext)) {
    return { Icon: FileSpreadsheet, tone: 'emerald' };
  }
  if (mime.includes('zip') || mime.includes('compressed') || ['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
    return { Icon: FileArchive, tone: 'amber' };
  }
  if (['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'cpp', 'c', 'h', 'html', 'css', 'json', 'sql', 'md'].includes(ext)) {
    return { Icon: FileCode2, tone: 'violet' };
  }
  return { Icon: FileText, tone: 'slate' };
}

/* -------------------------------------------------------
   CSV & PDF Export
------------------------------------------------------- */

function escapeCsv(value) {
  const str = value == null ? '' : String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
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

const safeName = (n) => String(n || 'project').replace(/[^\w-]+/g, '_').slice(0, 40);

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function exportProjectCsv(p, meta) {
  const headers = [
    'Project Title', 'Project Code', 'Status', 'Type', 'Category', 'Department',
    'Stage', 'Ownership', 'Visibility', 'Revision', 'Submitted At', 'Duration',
    'Assigned Faculty', 'Owner / Leader', 'Team Members', 'Technologies',
    'Summary', 'Problem Statement', 'Objectives', 'Links', 'Files Count', 'Reviews Count',
  ];
  const row = [
    p.title || 'Untitled project',
    p.project_code || '',
    formatStatus(p.status),
    p.project_type || '',
    meta.categoryValue || '',
    meta.departmentValue || '',
    p.stage || '',
    p.ownership_mode || '',
    p.visibility || '',
    p.current_revision ?? '',
    safeFormatDate(p.submitted_at),
    meta.durationValue || '',
    meta.facultyNames || '',
    meta.ownerName || '',
    meta.teamMembers.map((m, i) => `${i + 1}. ${(m.student || m).full_name || 'Member'}`).join('\n'),
    meta.technologies.map((t) => t?.technology?.name || t?.name || t?.custom_name || '').filter(Boolean).join(', '),
    p.short_description || '',
    p.problem_statement || '',
    meta.objectivesText || '',
    meta.projectLinks.map((l) => `${l.label || l.link_type || 'Link'}: ${l.url}`).join('\n'),
    meta.files.length,
    meta.reviews.length,
  ].map(escapeCsv);

  const ok = downloadBlob(
    '\uFEFF' + [headers.map(escapeCsv).join(','), row.join(',')].join('\n'),
    `${safeName(p.title)}-review-report.csv`,
    'text/csv;charset=utf-8;',
  );
  if (ok) toast.success('Exported project review report to CSV');
  else toast.error('Could not start CSV download');
}

function exportProjectPdf(p, meta) {
  const block = (label, value) =>
    value
      ? `<div class="block"><div class="lbl">${esc(label)}</div><div class="val">${esc(value)}</div></div>`
      : '';
  const mItem = (label, value) =>
    value
      ? `<div class="meta-item"><span class="ml">${esc(label)}:</span> <span>${esc(value)}</span></div>`
      : '';

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/>
<title>${esc(p.title || 'Project')} — Review Report</title>
<style>
*{box-sizing:border-box}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#171717;padding:24px;max-width:900px;margin:0 auto;line-height:1.5}
h1{font-size:24px;margin:0 0 6px}h2{font-size:18px;margin:0 0 4px}
.sub,.top{color:#666;font-size:13px;margin:0 0 16px}
.card{margin-bottom:28px;padding:24px;border:1px solid #e5e5e5;border-radius:20px}
.st{font-size:13px;font-weight:700;text-transform:uppercase;color:#444;margin:18px 0 8px;border-bottom:1px solid #f0f0f0;padding-bottom:4px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:13px}
.meta-item{padding:6px 10px;background:#fafafa;border-radius:10px;word-break:break-word}
.ml{font-weight:600;color:#555}
.block{background:#fafafa;border:1px solid #eee;border-radius:14px;padding:10px 14px;margin-top:8px}
.lbl{font-size:11px;font-weight:700;color:#666;text-transform:uppercase;margin-bottom:3px}
.val{font-size:13px;white-space:pre-wrap}
.toolbar{margin-bottom:20px;padding:14px;background:#f5f5f5;border-radius:999px;text-align:center;font-size:14px}
.toolbar button{margin-left:12px;padding:8px 16px;border-radius:999px;border:1px solid #ccc;cursor:pointer;background:#fff;font-weight:600}
@media print{body{padding:0}.toolbar{display:none!important}}
</style></head><body>
<div class="toolbar"><strong>Print / Save PDF</strong><button onclick="window.print()">Click to Print / Save as PDF</button></div>
<h1>${esc(p.title || 'Untitled project')}</h1>
<p class="top">${esc(formatStatus(p.status))} · Exported ${esc(new Date().toLocaleString())}</p>
<article class="card">
  <div class="st">Project Information</div>
  <div class="grid">
    ${mItem('Code', p.project_code)}${mItem('Type', p.project_type)}
    ${mItem('Category', meta.categoryValue)}${mItem('Department', meta.departmentValue)}
    ${mItem('Stage', p.stage)}${mItem('Revision', p.current_revision)}
    ${mItem('Faculty', meta.facultyNames)}${mItem('Submitted', safeFormatDate(p.submitted_at))}
  </div>
  ${block('Project Summary', p.short_description)}
  ${block('Problem Statement', p.problem_statement)}
  ${block('Objectives', meta.objectivesText)}
  ${meta.reviews.length ? `<div class="st">Review History (${meta.reviews.length})</div>${meta.reviews.map((r) => block(`${r.reviewer?.full_name || 'Faculty reviewer'} — ${formatStatus(r.decision)}`, r.overall_comment || r.requested_changes || 'No written feedback')).join('')}` : ''}
</article>
</body></html>`;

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
        /* manual print */
      }
    }, 500);
    toast.success('PDF preview opened — use Print → Save as PDF');
    return;
  }
  downloadBlob(html, `${safeName(p.title)}-review-report.html`, 'text/html;charset=utf-8');
  toast.success('Popup blocked — HTML downloaded. Open it and Print → Save as PDF.');
}

/* -------------------------------------------------------
   UI Building Blocks
------------------------------------------------------- */

function StatusBadge({ status }) {
  const n = normalizeStatus(typeof status === 'object' ? status?.key : status);
  const isError = ['rejected', 'changes_requested'].includes(n);
  const isWaiting = ['submitted', 'under_review', 'pending', 'under_revision', 'resubmitted'].includes(n);
  const isAccepted = ['approved', 'accepted'].includes(n);
  const Icon = isError ? XCircle : isWaiting ? Clock3 : CheckCircle2;

  const badgeTone = isError
    ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
    : isWaiting
      ? 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30'
      : isAccepted
        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
        : 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30';

  const iconTone = isError
    ? ICON_TONE.red
    : isWaiting
      ? ICON_TONE.amber
      : isAccepted
        ? ICON_TONE.emerald
        : ICON_TONE.sky;

  const label =
    typeof status === 'object' && status?.label
      ? status.label
      : isAccepted
        ? 'Accepted'
        : formatStatus(status);

  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:text-xs', badgeTone)}>
      <Icon size={13} className={cn('shrink-0', iconTone)} />
      <span>{label}</span>
    </span>
  );
}

function ReviewStatePill({ state }) {
  if (state === 'awaiting_decision') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30 sm:text-xs">
        <Hourglass size={13} className={cn('shrink-0 animate-pulse motion-reduce:animate-none', ICON_TONE.amber)} />
        Awaiting your decision
      </span>
    );
  }
  if (state === 'changes_requested') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700 ring-1 ring-inset ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30 sm:text-xs">
        <Hourglass size={13} className={cn('shrink-0 animate-pulse motion-reduce:animate-none', ICON_TONE.orange)} />
        Waiting for resubmission
      </span>
    );
  }
  if (state === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30 sm:text-xs">
        <BadgeCheck size={13} className={cn('shrink-0', ICON_TONE.emerald)} />
        Approval Accepted
      </span>
    );
  }
  if (state === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30 sm:text-xs">
        <AlertCircle size={13} className={cn('shrink-0', ICON_TONE.red)} />
        Rejected
      </span>
    );
  }
  return null;
}

function SectionHeading({ icon: Icon, title, description, number, action, tone = 'slate' }) {
  return (
    <div className="mb-3.5 flex min-w-0 flex-wrap items-start justify-between gap-2.5 border-b border-zinc-100 pb-3 dark:border-zinc-700/60 sm:mb-5 sm:items-center sm:gap-3 sm:pb-4">
      <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center sm:gap-3">
        {Icon && (
          <div className={cn(iconBox, 'h-9 w-9 sm:h-11 sm:w-11')}>
            <Icon aria-hidden="true" size={17} className={ICON_TONE[resolveTone(tone)]} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h2 className="text-sm font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-base">
              {title}
            </h2>
            {number && (
              <span className="inline-flex rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 sm:px-2.5 sm:text-[11px]">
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
      {action ? <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 sm:w-auto">{action}</div> : null}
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
    <section id={id} className={cn(card, 'min-w-0 scroll-mt-16 p-3.5 sm:scroll-mt-20 sm:p-6', className)}>
      <SectionHeading
        icon={icon}
        title={title}
        description={description}
        number={number}
        tone={tone}
        action={
          action || collapsibleOnMobile ? (
            <div className="flex flex-wrap items-center gap-2">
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

function DetailBlock({ label, icon: Icon, value, tone = 'slate', emptyText = 'Not provided', meta, markdown = false }) {
  const filled = isFilled(value);

  return (
    <div
      className={cn(
        'submission-panel min-w-0 border px-4 py-3.5 transition-colors sm:px-6 sm:py-5',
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
        markdown ? (
          <div className={cn('break-words text-sm leading-6', adaptiveTextClass(true, tone))}>
            <MarkdownText>{String(value)}</MarkdownText>
          </div>
        ) : (
          <p className={cn('whitespace-pre-wrap break-words text-sm leading-6', adaptiveTextClass(true, tone))}>
            {String(value)}
          </p>
        )
      ) : (
        <p className={cn('text-sm', EMPTY_TEXT)}>{emptyText}</p>
      )}
    </div>
  );
}

function LinkDetailRow({ label, icon: Icon, href, tone = 'slate', copied, onCopy }) {
  const filled = isFilled(href);
  const url = filled ? String(href).trim() : '';
  const safeHref = url && !/^https?:\/\//i.test(url) ? `https://${url}` : url;

  return (
    <div className="flex min-w-0 flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
        <span className={cn(iconBox, 'h-9 w-9')}>
          <Icon size={16} className={adaptiveIconClass(filled, tone)} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
          {filled ? (
            <a
              href={safeHref}
              target="_blank"
              rel="noreferrer"
              className={cn(
                'block break-all text-xs font-semibold underline-offset-2 hover:underline sm:text-sm',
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
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center">
          <button
            type="button"
            onClick={onCopy}
            className={cn(smallBtn, 'w-full justify-center gap-1.5 sm:w-auto')}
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
            href={safeHref}
            target="_blank"
            rel="noreferrer"
            className={cn(smallBtn, 'w-full justify-center gap-1.5 sm:w-auto')}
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

function MemberAvatar({ avatarUrl, name }) {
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
        'relative h-11 w-11 overflow-hidden ring-2 ring-white dark:ring-zinc-800 sm:h-14 sm:w-14',
        avatarUrl && !imgError && 'bg-zinc-200 dark:bg-zinc-700',
      )}
      title={name || 'Team member'}
    >
      {avatarUrl && !imgError ? (
        <img
          src={avatarUrl}
          alt={name || 'Team member'}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
          loading="lazy"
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

function ErrorMessage({ message, onRetry }) {
  return (
    <div className="flex flex-col gap-3 rounded-[22px] border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10 sm:flex-row sm:items-center sm:justify-between sm:rounded-[30px]">
      <div className="flex items-start gap-2.5 text-sm text-rose-700 dark:text-rose-300">
        <AlertCircle size={17} className="mt-0.5 shrink-0" />
        <span className="break-words">{message}</span>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className={cn(smallBtn, 'self-start')}>
          <RefreshCw size={13} />
          Retry
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Main Page Component
------------------------------------------------------- */

export default function ReviewDetailPage() {
  const { projectId } = useParams();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [projectId]);

  const queryClient = useQueryClient();

  const [decision, setDecision] = useState('approved');
  const [comment, setComment] = useState('');
  const [changes, setChanges] = useState('');
  const [scores, setScores] = useState({});
  const [downloadingId, setDownloadingId] = useState(null);
  const [expandedReviewIds, setExpandedReviewIds] = useState(() => new Set());
  const [reviewTouched, setReviewTouched] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState('');
  const [exporting, setExporting] = useState(null);

  const {
    data: projectRes,
    isLoading,
    error: projectError,
    refetch: refetchProject,
    isFetching: projectFetching,
  } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(projectId),
    enabled: Boolean(projectId),
  });

  const {
    data: reviewsRes,
    isLoading: reviewsLoading,
    isError: reviewsError,
    error: reviewsErrorObject,
    refetch: refetchReviews,
  } = useQuery({
    queryKey: ['reviews', projectId],
    queryFn: () => api.getProjectReviews(projectId),
    enabled: Boolean(projectId),
  });

  const {
    data: rubricsRes,
    isLoading: rubricsLoading,
    isError: rubricsError,
    refetch: refetchRubrics,
  } = useQuery({
    queryKey: ['rubrics'],
    queryFn: () => api.listRubrics(),
  });

  const {
    data: filesRes,
    isLoading: filesLoading,
    isError: filesError,
    error: filesErrorObject,
    refetch: refetchFiles,
  } = useQuery({
    queryKey: ['files', projectId],
    queryFn: () => api.listFiles(projectId),
    enabled: Boolean(projectId),
  });

  const submitMutation = useMutation({
    mutationFn: (payload) => api.submitReview(projectId, payload),
    onSuccess: async (_data, variables) => {
      const dec = variables?.decision;
      toast.success(
        dec === 'approved'
          ? 'Project approved successfully'
          : dec === 'rejected'
            ? 'Project rejected — students can resubmit after updates'
            : dec === 'changes_requested'
              ? 'Changes requested — waiting for team resubmission'
              : 'Review submitted successfully',
      );
      setComment('');
      setChanges('');
      setScores({});
      setDecision('approved');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['review-queue'] }),
        queryClient.invalidateQueries({ queryKey: ['reviews', projectId] }),
        queryClient.invalidateQueries({ queryKey: ['project', projectId] }),
        queryClient.invalidateQueries({ queryKey: ['group'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);
    },
    onError: (error) => {
      toast.error(error.message || 'Could not submit review');
    },
  });

  const p = projectRes?.project;
  const rubric = rubricsRes?.rubrics?.[0] || null;
  const criteria = Array.isArray(rubric?.criteria) ? rubric.criteria : [];
  const reviews = Array.isArray(reviewsRes?.reviews) ? reviewsRes.reviews : [];
  const files = Array.isArray(filesRes?.files) ? filesRes.files : [];

  useEffect(() => {
    if (reviewTouched || reviews.length === 0) return;
    setExpandedReviewIds((previous) => {
      if (previous.size > 0) return previous;
      return new Set([reviews[0].id]);
    });
  }, [reviews, reviewTouched]);

  const toggleReview = (id) => {
    setReviewTouched(true);
    setExpandedReviewIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isReviewExpanded = (id) => expandedReviewIds.has(id);

  const expandAllReviews = () => {
    setReviewTouched(true);
    setExpandedReviewIds(new Set(reviews.map((r) => r.id)));
  };

  const collapseAllReviews = () => {
    setReviewTouched(true);
    setExpandedReviewIds(new Set());
  };

  const canReview = REVIEWABLE_STATUSES.includes(p?.status);
  const reviewState = getProjectReviewState(p);
  const isAccepted = reviewState === 'approved';
  const isRejected = reviewState === 'rejected';
  const latestReview = reviews[0] || null;

  const scoredTotal = useMemo(
    () =>
      criteria.reduce((total, criterion) => {
        const value = scores[criterion.key];
        return total + (value === undefined || value === '' ? 0 : Number(value));
      }, 0),
    [criteria, scores],
  );

  const maxTotal = useMemo(
    () => criteria.reduce((total, criterion) => total + Number(criterion.max_score || 0), 0),
    [criteria],
  );

  const completedScores = criteria.filter((c) => {
    const value = scores[c.key];
    return value !== undefined && value !== '';
  }).length;

  const handleScoreChange = (key, value, maxScore) => {
    if (value === '') {
      setScores((prev) => ({ ...prev, [key]: '' }));
      return;
    }
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return;
    setScores((prev) => ({
      ...prev,
      [key]: Math.min(Number(maxScore), Math.max(0, numericValue)),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!p || !canReview || submitMutation.isPending) return;

    if (rubricsError) {
      toast.error('The evaluation rubric failed to load. Please retry before submitting.');
      return;
    }
    if (criteria.length > 0 && completedScores !== criteria.length) {
      toast.error('Please score every rubric criterion before submitting');
      return;
    }
    const hasInvalidScores = criteria.some((criterion) => {
      const value = scores[criterion.key];
      if (value === undefined || value === '') return false;
      const numericValue = Number(value);
      const maxScore = Number(criterion.max_score);
      return !Number.isFinite(numericValue) || !Number.isFinite(maxScore) || numericValue < 0 || numericValue > maxScore;
    });
    if (hasInvalidScores) {
      toast.error('Please check your rubric scores');
      return;
    }
    if (comment.length > 5000 || changes.length > 5000) {
      toast.error('Feedback must not exceed 5,000 characters');
      return;
    }
    if (decision === 'changes_requested' && !changes.trim()) {
      toast.error('Please specify the changes required');
      return;
    }

    const cleanScores = {};
    for (const criterion of criteria) {
      const value = scores[criterion.key];
      if (value !== undefined && value !== '') cleanScores[criterion.key] = Number(value);
    }

    submitMutation.mutate({
      decision,
      overall_comment: comment.trim() || null,
      requested_changes: decision === 'changes_requested' ? changes.trim() : null,
      rubric_id: rubric?.id || null,
      scores: cleanScores,
    });
  };

  const handleDownload = async (file) => {
    if (downloadingId) return;
    try {
      setDownloadingId(file.id);
      const res = await api.getDownloadUrl(projectId, file.id);
      const url = res?.url || res?.signedUrl || res?.signed_url;
      if (!url) throw new Error('Download link is not available');
      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (!opened) toast.error('Browser blocked the download. Allow pop-ups and try again.');
    } catch (error) {
      toast.error(error.message || 'Download failed');
    } finally {
      setDownloadingId(null);
    }
  };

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

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchProject(), refetchFiles(), refetchReviews(), refetchRubrics()]);
      toast.success('Review data refreshed');
    } catch {
      toast.error('Could not refresh');
    } finally {
      setRefreshing(false);
    }
  }, [refetchProject, refetchFiles, refetchReviews, refetchRubrics]);

  const scrollToSection = useCallback((sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const objectivesList = Array.isArray(p?.objectives) ? p.objectives : [];
  const objectivesText = objectivesList
    .map((o, i) => {
      const text = typeof o === 'string' ? o : o?.title || o?.description || JSON.stringify(o);
      return `${i + 1}. ${text}`;
    })
    .join('\n');

  const teamMembers = useMemo(() => {
    const list = Array.isArray(p?.members) ? p.members : [];
    return list.filter((m) => {
      const status = String(m.membership_status || m.status || 'active').toLowerCase();
      return status === 'active' || status === 'accepted' || status === 'invited' || !m.membership_status;
    });
  }, [p?.members]);

  const technologies = useMemo(() => {
    if (Array.isArray(p?.technologies) && p.technologies.length) return p.technologies;
    if (Array.isArray(p?.project_technologies)) return p.project_technologies;
    return [];
  }, [p]);

  const planningModules = useMemo(() => {
    if (Array.isArray(p?.modules) && p.modules.length) return p.modules;
    if (Array.isArray(p?.planning_modules)) return p.planning_modules;
    if (Array.isArray(p?.work_modules)) return p.work_modules;
    return [];
  }, [p]);

  const projectLinks = useMemo(() => {
    const raw = Array.isArray(p?.links) ? p.links : Array.isArray(p?.project_links) ? p.project_links : [];
    const fromFields = [];
    if (p?.github_url) fromFields.push({ label: 'GitHub repository', url: p.github_url, link_type: 'github' });
    if (p?.demo_url) fromFields.push({ label: 'Live demo', url: p.demo_url, link_type: 'demo' });
    if (p?.docs_url) fromFields.push({ label: 'Documentation', url: p.docs_url, link_type: 'docs' });
    if (p?.design_url) fromFields.push({ label: 'Design', url: p.design_url, link_type: 'design' });
    const seen = new Set();
    const merged = [];
    for (const link of [...raw, ...fromFields]) {
      const url = String(link?.url || '').trim();
      if (!url || seen.has(url.toLowerCase())) continue;
      seen.add(url.toLowerCase());
      merged.push(link);
    }
    return merged;
  }, [p]);

  const ownerProfile = p?.owner || p?.creator || p?.created_by_student || p?.leader?.student || null;
  const leaderMember = teamMembers.find((m) => m.team_role === 'leader' || m.student_id === p?.created_by);
  const leaderStudent = leaderMember?.student || leaderMember || null;
  const ownerName = ownerProfile?.full_name || leaderStudent?.full_name || p?.created_by_name || null;
  const ownerReg = ownerProfile?.registration_number || leaderStudent?.registration_number || '';

  const departmentValue =
    p?.department ||
    p?.department_name ||
    p?.branch ||
    p?.category?.department ||
    ownerProfile?.department ||
    ownerProfile?.branch ||
    leaderStudent?.department ||
    leaderStudent?.branch ||
    teamMembers.map((m) => m.student?.branch || m.student?.department || m.branch).find(Boolean) ||
    null;

  const categoryValue =
    p?.category?.name || p?.category_name || (typeof p?.category === 'string' ? p.category : null) || null;

  const durationValue =
    p?.duration_preset ||
    (p?.duration_min_months != null || p?.duration_max_months != null
      ? `${p.duration_min_months ?? '—'}–${p.duration_max_months ?? '—'} months`
      : null);

  const facultyNames = (() => {
    if (Array.isArray(p?.assigned_faculty) && p.assigned_faculty.length) {
      return p.assigned_faculty.map((f) => f.full_name || f.name).filter(Boolean).join(', ');
    }
    if (Array.isArray(p?.faculty) && p.faculty.length) {
      return p.faculty.map((f) => f.full_name || f.name).filter(Boolean).join(', ');
    }
    if (p?.faculty_supervisor?.full_name) return p.faculty_supervisor.full_name;
    if (p?.supervisor_name) return p.supervisor_name;
    return null;
  })();

  const runExport = (type) => {
    if (!p) return;
    setExporting(type);
    const meta = {
      categoryValue,
      departmentValue,
      durationValue,
      facultyNames,
      ownerName,
      teamMembers,
      technologies,
      objectivesText,
      projectLinks,
      files,
      reviews,
    };
    try {
      if (type === 'csv') exportProjectCsv(p, meta);
      else exportProjectPdf(p, meta);
    } finally {
      setExporting(null);
    }
  };

  const sectionNavItems = [
    { id: 'section-overview', number: '01', label: 'Overview', icon: FolderKanban, done: Boolean(p?.short_description || p?.problem_statement) },
    { id: 'section-info', number: '02', label: 'Details', icon: Layers, done: Boolean(p?.project_type || p?.project_code) },
    { id: 'section-team', number: '03', label: 'Team', icon: Users, done: teamMembers.length > 0 || Boolean(ownerName) },
    { id: 'section-tech', number: '04', label: 'Tech', icon: Code2, done: technologies.length > 0 },
    { id: 'section-modules', number: '05', label: 'Modules', icon: ClipboardList, done: planningModules.length > 0 },
    { id: 'section-links', number: '06', label: 'Links', icon: Link2, done: projectLinks.length > 0 },
    { id: 'section-files', number: '07', label: 'Files', icon: FileText, done: files.length > 0 },
    { id: 'section-history', number: '08', label: 'History', icon: Clock3, done: reviews.length > 0 },
    { id: 'section-review', number: '09', label: 'Review', icon: ShieldCheck, done: isAccepted || isRejected || !canReview },
  ];

  const statusCardValue = isAccepted
    ? 'Accepted'
    : isRejected
      ? 'Rejected'
      : reviewState === 'changes_requested'
        ? 'Changes'
        : canReview
          ? 'Waiting'
          : formatStatus(p?.status);

  if (isLoading) {
    return (
      <div className="flex min-h-[35vh] flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
        <Loader2 size={28} className="animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="text-sm">Loading project details...</p>
      </div>
    );
  }

  if (projectError || !p) {
    return (
      <div className={cn(card, 'mx-auto max-w-xl px-5 py-12 text-center sm:p-12')}>
        <div className={cn(iconBox, 'mx-auto h-12 w-12')}>
          <AlertCircle size={23} className={ICON_TONE.red} />
        </div>
        <h2 className={cn('mt-4 text-base sm:text-lg', heading)}>Project unavailable</h2>
        <p className={cn('mt-2 text-sm', muted)}>
          {projectError?.message || 'Project not found or access denied.'}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => refetchProject()} className={secondaryBtn}>
            <RefreshCw size={15} />
            Retry
          </button>
          <Link to={DASHBOARD_PATH} className={primaryBtn}>
            <ArrowLeft size={15} />
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="faculty-wizard-page w-full max-w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
      <style>{fullWidthStyles}</style>

      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title={p.title || 'Project Review'} icon={FolderKanban} />
      </div>

      {/* Page Header */}
      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-11 w-11 sm:h-14 sm:w-14')}>
              <FolderKanban size={20} className={ICON_TONE.violet} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className={cn('text-[10px] font-semibold uppercase tracking-wider sm:text-[11px]', muted)}>
                  {categoryValue || 'Project Review'}
                </span>
                <StatusBadge status={p.status} />
                <ReviewStatePill state={reviewState} />
              </div>
              <h1 className="mt-1 break-words text-lg font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-2xl lg:text-3xl">
                {p.title || 'Untitled project'}
              </h1>
              <p className={cn('mt-1 break-words text-xs leading-5 sm:text-sm', muted)}>
                Submitted by{' '}
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {ownerName || p.team?.name || p.team_name || 'Unknown student'}
                </span>
                {p.project_code ? ` · ${p.project_code}` : ''}
                {p.submitted_at ? ` · ${safeFormatDate(p.submitted_at)}` : ''}
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 items-stretch gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center sm:gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || projectFetching}
              aria-label="Refresh project review"
              className={cn(primaryBtn, 'min-h-11 w-full justify-center sm:w-[136px]')}
            >
              <RefreshCw size={15} className={refreshing || projectFetching ? 'animate-spin' : ''} />
              <span>{refreshing || projectFetching ? 'Refreshing...' : 'Refresh'}</span>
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
          'scroll-mt-16 p-3.5 sm:scroll-mt-20 sm:p-6',
          isRejected && 'border-rose-300 bg-rose-50/40 dark:border-rose-500/40 dark:bg-rose-500/5',
          isAccepted && 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-500/40 dark:bg-emerald-500/5',
          reviewState === 'changes_requested' && 'border-orange-300 bg-orange-50/40 dark:border-orange-500/40 dark:bg-orange-500/5',
        )}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span
              className={cn(
                iconBox,
                'h-10 w-10 sm:h-11 sm:w-11',
                isRejected && 'bg-rose-100 dark:bg-rose-500/20',
                isAccepted && 'bg-emerald-100 dark:bg-emerald-500/20',
                reviewState === 'changes_requested' && 'bg-orange-100 dark:bg-orange-500/20',
              )}
            >
              {isAccepted ? (
                <BadgeCheck size={20} className={ICON_TONE.emerald} />
              ) : isRejected ? (
                <XCircle size={20} className={ICON_TONE.red} />
              ) : reviewState === 'changes_requested' ? (
                <RefreshCw size={19} className={ICON_TONE.orange} />
              ) : (
                <ShieldCheck size={19} className={canReview ? ICON_TONE.amber : ICON_TONE.slate} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={cn(
                    'text-sm font-bold sm:text-base',
                    isRejected
                      ? 'text-rose-700 dark:text-rose-300'
                      : isAccepted
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : reviewState === 'changes_requested'
                          ? 'text-orange-700 dark:text-orange-300'
                          : 'text-zinc-950 dark:text-white',
                  )}
                >
                  {isAccepted
                    ? 'Project Accepted'
                    : isRejected
                      ? 'Project Rejected'
                      : reviewState === 'changes_requested'
                        ? 'Changes Requested'
                        : 'Faculty Review & Approval Status'}
                </h2>
                <StatusBadge status={p.status} />
              </div>

              {isAccepted ? (
                <p className="mt-1 text-xs font-medium leading-5 text-emerald-800 dark:text-emerald-200 sm:text-sm sm:leading-6">
                  This project submission has been accepted and approved by faculty.
                </p>
              ) : isRejected ? (
                <p className="mt-1 text-xs font-semibold leading-5 text-rose-700 dark:text-rose-300 sm:text-sm sm:leading-6">
                  This project submission was rejected by faculty. Please review the feedback below.
                </p>
              ) : reviewState === 'changes_requested' ? (
                <p className="mt-1 text-xs font-medium leading-5 text-orange-800 dark:text-orange-200 sm:text-sm sm:leading-6">
                  Waiting for the team to address required changes and resubmit.
                </p>
              ) : (
                <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                  {canReview
                    ? 'Awaiting your review. Score the rubric and record your decision in the Faculty review section below.'
                    : `Current status: ${formatStatus(p.status)}. Review form is closed.`}
                </p>
              )}
            </div>
          </div>

          {canReview && (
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

        {(latestReview?.overall_comment || latestReview?.requested_changes) && (
          <div
            className={cn(
              'submission-panel mt-3.5 border p-3.5 sm:mt-4 sm:p-5',
              isRejected
                ? 'border-rose-200 bg-white dark:border-rose-500/30 dark:bg-rose-500/10'
                : isAccepted
                  ? 'border-emerald-200 bg-white dark:border-emerald-500/30 dark:bg-emerald-500/10'
                  : 'border-zinc-200 bg-zinc-50 dark:border-zinc-700/60 dark:bg-zinc-800/70',
            )}
          >
            <p
              className={cn(
                'flex items-center gap-2 text-xs font-bold sm:text-sm',
                isRejected
                  ? 'text-rose-700 dark:text-rose-300'
                  : isAccepted
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-zinc-900 dark:text-zinc-100',
              )}
            >
              <MessageSquare size={15} />
              <span>{isRejected ? 'Rejection Reason & Faculty Feedback' : 'Latest Faculty Feedback'}</span>
            </p>
            <p
              className={cn(
                'mt-2 whitespace-pre-wrap break-words text-xs leading-6 sm:text-sm',
                isRejected
                  ? 'text-rose-800 dark:text-rose-200'
                  : isAccepted
                    ? 'text-emerald-800 dark:text-emerald-200'
                    : 'text-zinc-700 dark:text-zinc-200',
              )}
            >
              {latestReview.overall_comment || latestReview.requested_changes}
            </p>
            {latestReview.created_at && (
              <p className={cn('mt-2 text-xs', muted)}>
                Reviewed on {safeFormatDate(latestReview.created_at)}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Current Project Summary Card */}
      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="mb-3 flex items-center gap-3">
          <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10')}>
            <FolderKanban size={17} className={ICON_TONE.sky} />
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn('text-[10px] font-semibold uppercase tracking-wider sm:text-[11px]', muted)}>
              Current project details
            </p>
            <h2 className="break-words text-sm font-bold text-zinc-950 dark:text-white sm:text-lg">
              {p.team?.name || p.team_name || p.title || 'Project Overview'}
            </h2>
          </div>
        </div>

        <div className="grid border-t border-zinc-100 pt-1 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InfoRow icon={UserRound} label="Lead student" filled={isFilled(ownerName)} tone="violet">
              {ownerName || 'Not provided'}
              {ownerReg ? ` · ${ownerReg}` : ''}
            </InfoRow>
            <InfoRow icon={Users} label="Ownership" value={p.ownership_mode === 'solo' || p.ownership_mode === 'personal' ? 'Solo / Personal' : p.ownership_mode === 'team' ? 'Team project' : p.ownership_mode || 'Not specified'} filled={isFilled(p.ownership_mode)} tone="sky" />
            <InfoRow icon={GraduationCap} label="Department" value={departmentValue || 'Not specified'} filled={isFilled(departmentValue)} tone="emerald" />
            <InfoRow icon={UserCheck} label="Supervisor" value={facultyNames || 'Not assigned'} filled={isFilled(facultyNames)} tone="emerald" />
          </div>
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
            <InfoRow icon={CalendarDays} label="Submitted" value={p.submitted_at ? safeFormatDate(p.submitted_at) : 'Not submitted'} filled={isFilled(p.submitted_at)} tone="orange" />
            <InfoRow icon={Clock3} label="Revision" value={p.current_revision != null ? `Revision ${p.current_revision}` : 'Not available'} filled={p.current_revision != null} tone="sky" />
            <InfoRow icon={Hourglass} label="Duration" value={durationValue || 'Not provided'} filled={isFilled(durationValue)} tone="amber" />
            <InfoRow icon={ShieldCheck} label="Last reviewed" value={latestReview?.created_at ? safeFormatDate(latestReview.created_at) : 'Not reviewed yet'} filled={Boolean(latestReview?.created_at)} tone={isRejected ? 'red' : 'emerald'} />
          </div>
        </div>
      </section>

      {/* Desktop Stats Grid */}
      <section className="submission-stats" aria-label="Review statistics">
        <StatCard label="Revision" value={p.current_revision ?? '—'} description="Current project version" icon={TrendingUp} tone="violet" />
        <StatCard label="Team members" value={teamMembers.length} description="Active rostered students" icon={Users} tone="sky" />
        <StatCard label="Files & Reviews" value={`${files.length} / ${reviews.length}`} description="Attachments / Past decisions" icon={CalendarDays} tone="amber" />
        <StatCard
          label="Status"
          value={statusCardValue}
          description={isAccepted ? 'Faculty approved this project.' : isRejected ? 'Faculty rejected this project.' : 'Waiting for your review decision.'}
          icon={isRejected ? XCircle : ShieldCheck}
          tone={isAccepted ? 'emerald' : isRejected ? 'red' : 'sky'}
          valueClassName={isRejected ? 'text-rose-600 dark:text-rose-400' : isAccepted ? 'text-emerald-600 dark:text-emerald-400' : undefined}
        />
      </section>

      {/* Sticky Section Navigator */}
      <nav
        aria-label="Review sections"
        className="sticky top-2 z-20 max-w-full rounded-full border border-zinc-200 bg-white/95 p-1 shadow-sm backdrop-blur-md dark:border-zinc-700/60 dark:bg-zinc-900/95 sm:p-1.5"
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
                  <CheckCircle2 aria-hidden="true" size={13} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 01 OVERVIEW */}
      <SectionCard id="section-overview" title="Project overview" description="Summary, problem statement and objectives submitted by the team." number="01" icon={FolderKanban} tone="violet">
        <div className="space-y-3.5 sm:space-y-4">
          <DetailBlock
            label="Project summary"
            icon={Sparkles}
            value={p.short_description}
            tone="sky"
            markdown
            meta={p.short_description ? `${String(p.short_description).trim().split(/\s+/).length} words` : undefined}
          />
          <div className="grid gap-3.5 sm:gap-4 lg:grid-cols-2">
            <DetailBlock label="Problem statement" icon={Target} value={p.problem_statement} tone="orange" markdown meta={p.problem_statement ? `${String(p.problem_statement).length} chars` : undefined} />
            <DetailBlock label="Project objectives" icon={CheckSquare} value={objectivesText || null} tone="emerald" emptyText="No objectives listed" meta={objectivesList.length ? `${objectivesList.length} items` : undefined} />
          </div>
        </div>
      </SectionCard>

      {/* 02 DETAILS */}
      <SectionCard id="section-info" title="Project information" description="Type, stage, visibility, timeline and department metadata." number="02" icon={Layers} tone="sky">
        <div className="grid lg:grid-cols-2 lg:gap-x-10">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InfoRow icon={Layers} label="Project type" value={p.project_type || 'Not provided'} filled={isFilled(p.project_type)} tone="violet" />
            <InfoRow icon={FolderKanban} label="Category" value={categoryValue || 'Not provided'} filled={isFilled(categoryValue)} tone="sky" />
            <InfoRow icon={GraduationCap} label="Department / Branch" value={departmentValue || 'Not provided'} filled={isFilled(departmentValue)} tone="emerald" />
            <InfoRow icon={ClipboardList} label="Stage" value={p.stage || 'Not provided'} filled={isFilled(p.stage)} tone="sky" />
            <InfoRow icon={ShieldCheck} label="Project code" value={p.project_code || 'Not provided'} filled={isFilled(p.project_code)} tone="amber" />
          </div>
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
            <InfoRow icon={Eye} label="Visibility" value={p.visibility || 'Not provided'} filled={isFilled(p.visibility)} tone="emerald" />
            <InfoRow icon={FileCheck2} label="Revision" value={p.current_revision != null ? String(p.current_revision) : '—'} filled={p.current_revision != null} tone="violet" />
            <InfoRow icon={Clock3} label="Submitted" value={p.submitted_at ? safeFormatDate(p.submitted_at) : '—'} filled={isFilled(p.submitted_at)} tone="orange" />
            <InfoRow
              icon={CalendarDays}
              label="Timeline"
              value={p.start_date || p.target_end_date || p.end_date ? `${p.start_date ? safeFormatDate(p.start_date) : '—'} → ${safeFormatDate(p.target_end_date || p.end_date)}` : 'Not set'}
              filled={Boolean(p.start_date || p.target_end_date || p.end_date)}
              tone="sky"
            />
            <InfoRow icon={UserCheck} label="Assigned faculty" value={facultyNames || 'Not assigned'} filled={isFilled(facultyNames)} tone="violet" />
          </div>
        </div>
      </SectionCard>

      {/* 03 TEAM */}
      <SectionCard id="section-team" title="Team & members" description="Students on this project with registration and academic details." number="03" icon={Users} tone="emerald">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-xs font-bold text-zinc-950 dark:text-white sm:text-sm">
            <UserCheck size={16} className={adaptiveIconClass(teamMembers.length > 0, 'emerald')} />
            Team members
          </h3>
          <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {teamMembers.length} member{teamMembers.length === 1 ? '' : 's'}
          </span>
        </div>

        {teamMembers.length === 0 ? (
          <p className={cn('text-sm', EMPTY_TEXT)}>No team members listed for this project.</p>
        ) : (
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            {teamMembers.map((member, index) => {
              const student = member.student || member;
              const name = student.full_name || member.full_name || `Member ${index + 1}`;
              const role = member.responsibility || member.role || member.team_role || student.role;
              const isLeader = String(member.team_role || '').toLowerCase() === 'leader';
              const reg = student.registration_number || '';
              const roll = student.roll_number || '';
              const memberReady = Boolean(name && reg && roll);

              return (
                <article
                  key={member.id || member.student_id || `${name}-${index}`}
                  className="submission-panel border border-zinc-200/90 bg-zinc-50/50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/35 sm:p-5"
                >
                  <div className="mb-3 flex items-center gap-3 border-b border-zinc-200/70 pb-3 dark:border-zinc-700/60">
                    <MemberAvatar avatarUrl={student.avatar_url} name={name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <h4 className="break-words text-sm font-bold text-zinc-950 dark:text-white sm:text-base">{name}</h4>
                        <span className="rounded-full bg-zinc-200/80 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-zinc-700 dark:bg-zinc-700/80 dark:text-zinc-200">
                          {isLeader ? 'Leader' : String(role || 'Member').replaceAll('_', ' ')}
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
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-200/60 dark:divide-zinc-700/50">
                    <InfoRow icon={Hash} label="Registration no." value={reg || 'Not provided'} filled={isFilled(reg)} tone="violet" />
                    <InfoRow icon={BadgeCheck} label="Roll number" value={roll || 'Not provided'} filled={isFilled(roll)} tone="emerald" />
                    <InfoRow icon={GraduationCap} label="Branch" value={student.branch || student.department || 'Not provided'} filled={isFilled(student.branch || student.department)} tone="orange" />
                    <InfoRow icon={Layers} label="Semester" value={student.semester != null && student.semester !== '' ? `Semester ${student.semester}` : 'Not provided'} filled={student.semester != null && String(student.semester).trim() !== ''} tone="emerald" />
                    <InfoRow icon={Clock3} label="Session" value={student.session_year || student.session || 'Not provided'} filled={isFilled(student.session_year || student.session)} tone="sky" />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* 04 TECHNOLOGIES */}
      <SectionCard id="section-tech" title="Technology stack" description="Languages, frameworks and tools declared for this project." number="04" icon={Code2} tone="violet">
        {technologies.length === 0 ? (
          <p className={cn('text-sm', EMPTY_TEXT)}>No technologies listed yet.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {technologies.map((item, index) => {
              const name = item?.technology?.name || item?.name || item?.custom_name || item?.label || `Technology ${index + 1}`;
              return (
                <span
                  key={item?.id || `${name}-${index}`}
                  className="inline-flex items-center rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  {name}
                </span>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* 05 PLANNING MODULES */}
      <SectionCard id="section-modules" title="Planning modules" description="Work structure and modules defined by the team." number="05" icon={ClipboardList} tone="amber">
        {planningModules.length === 0 ? (
          <p className={cn('text-sm', EMPTY_TEXT)}>No planning modules defined yet.</p>
        ) : (
          <ol className="space-y-2.5">
            {planningModules.map((module, index) => {
              const title = module?.title || module?.name || `Module ${index + 1}`;
              const description = module?.description || module?.summary || '';
              return (
                <li
                  key={module?.id || `${title}-${index}`}
                  className="submission-panel border border-zinc-200/90 bg-zinc-50/50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/35 sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className={cn(iconBox, 'h-8 w-8 text-xs font-bold')}>
                      <span className={ICON_TONE.amber}>{index + 1}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-bold text-zinc-950 dark:text-white">{title}</p>
                      <p className={cn('mt-1 whitespace-pre-wrap break-words text-xs leading-5 sm:text-sm', description ? muted : EMPTY_TEXT)}>
                        {description || 'No description provided'}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </SectionCard>

      {/* 06 PROJECT LINKS */}
      <SectionCard id="section-links" title="Project links" description="Source code repository, live demo and documentation resources." number="06" icon={Globe} tone="orange">
        {projectLinks.length === 0 ? (
          <p className={cn('text-sm', EMPTY_TEXT)}>No links added yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            {projectLinks.map((link, index) => {
              const type = String(link.link_type || link.type || 'other').toLowerCase();
              const label =
                link.label ||
                ({ github: 'GitHub repository', demo: 'Live demo', docs: 'Documentation', design: 'Design', video: 'Video' }[type] || 'Link');
              const key = link.id || `${type}-${index}`;
              const Icon = type === 'github' ? CodeRepoIcon : type === 'demo' ? Globe : type === 'docs' ? FileText : Link2;
              return (
                <LinkDetailRow
                  key={key}
                  label={label}
                  icon={Icon}
                  href={link.url}
                  tone={type === 'github' ? 'violet' : type === 'docs' ? 'orange' : 'sky'}
                  copied={copiedLinkKey === key}
                  onCopy={() => copyLinkToClipboard(key, link.url)}
                />
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* 07 PROJECT FILES */}
      <SectionCard
        id="section-files"
        title="Project files & resources"
        description="Supporting documents, source code, screenshots and media uploaded by the team."
        number="07"
        icon={FileCode2}
        tone="violet"
        action={
          <button type="button" onClick={() => refetchFiles()} disabled={filesLoading} className={smallBtn}>
            <RefreshCw size={13} className={filesLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      >
        {filesError ? (
          <ErrorMessage message={filesErrorObject?.message || 'Failed to load project files.'} onRetry={refetchFiles} />
        ) : filesLoading ? (
          <p role="status" className={cn('flex items-center gap-2 text-xs sm:text-sm', muted)}>
            <Loader2 size={15} className="animate-spin" />
            <span>Loading project files…</span>
          </p>
        ) : files.length === 0 ? (
          <div className={cn('rounded-[24px] border border-dashed border-zinc-200 px-5 py-8 text-center text-sm dark:border-zinc-700/60 sm:rounded-[30px]', EMPTY_TEXT)}>
            <div className={cn(iconBox, 'mx-auto mb-2.5 h-11 w-11')}>
              <FolderKanban size={20} className={EMPTY_ICON} />
            </div>
            No additional project files uploaded.
          </div>
        ) : (
          <div className="space-y-2.5">
            {files.map((file) => {
              const filename = getFileName(file);
              const ext = getFileExtension(filename);
              const size = formatFileSize(Number(file.size_bytes));
              const { Icon: TypeIcon, tone: fileTone } = getFileVisual(file);

              return (
                <div
                  key={file.id}
                  className="flex flex-col gap-3 rounded-[24px] border border-zinc-200/80 bg-zinc-50/50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/35 sm:flex-row sm:items-center sm:rounded-full sm:px-5 sm:py-3.5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className={cn(iconBox, 'h-10 w-10')}>
                      <TypeIcon size={18} className={ICON_TONE[resolveTone(fileTone)]} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">{filename}</p>
                      <p className={cn('mt-0.5 text-xs', muted)}>
                        {ext ? ext.toUpperCase() : 'FILE'}
                        {size ? ` · ${size}` : ''}
                        {file.file_kind ? ` · ${file.file_kind}` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    disabled={Boolean(downloadingId)}
                    aria-label={`Download ${filename}`}
                    className={cn(secondaryBtn, 'min-h-9 w-full px-4 text-xs sm:w-auto')}
                  >
                    {downloadingId === file.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                    <span>{downloadingId === file.id ? 'Preparing...' : 'Download'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* 08 REVIEW HISTORY */}
      <SectionCard
        id="section-history"
        title="Review history"
        description="Previous faculty decisions and feedback for this project."
        number="08"
        icon={Clock3}
        tone="amber"
        action={
          reviews.length > 0 ? (
            <div className="flex w-full shrink-0 gap-2 sm:w-auto">
              <button type="button" onClick={expandAllReviews} disabled={expandedReviewIds.size === reviews.length} className={cn(smallBtn, 'flex-1 sm:flex-initial')}>
                <ChevronDown size={13} className={ICON_TONE.violet} />
                Expand all
              </button>
              <button type="button" onClick={collapseAllReviews} disabled={expandedReviewIds.size === 0} className={cn(smallBtn, 'flex-1 sm:flex-initial')}>
                <ChevronDown size={13} className={cn('rotate-180', ICON_TONE.violet)} />
                Collapse all
              </button>
            </div>
          ) : null
        }
      >
        {reviewsLoading ? (
          <p className={cn('flex items-center gap-2 text-sm', muted)}>
            <Loader2 size={16} className="animate-spin text-amber-500" />
            Loading review history...
          </p>
        ) : reviewsError ? (
          <ErrorMessage message={reviewsErrorObject?.message || 'Failed to load review history.'} onRetry={refetchReviews} />
        ) : reviews.length === 0 ? (
          <p className={cn('text-sm', EMPTY_TEXT)}>No previous reviews recorded yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            {reviews.map((review) => {
              const expanded = isReviewExpanded(review.id);
              const panelId = `review-panel-${review.id}`;
              return (
                <article key={review.id} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleReview(review.id)}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    className={cn(
                      'flex w-full flex-col gap-2.5 py-3.5 text-left transition first:pt-0 sm:flex-row sm:items-center sm:justify-between',
                      expanded && 'pb-2',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
                        <UserRound size={18} className={ICON_TONE.violet} />
                      </div>
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">
                          {review.reviewer?.full_name || 'Faculty reviewer'}
                        </p>
                        <p className={cn('mt-0.5 text-xs', muted)}>
                          Revision {review.revision ?? '—'}
                          {review.created_at && <> · {safeFormatDate(review.created_at)}</>}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                      <StatusBadge status={review.decision} />
                      <ChevronDown size={16} className={cn('shrink-0 text-zinc-400 transition-transform duration-200', expanded && 'rotate-180')} />
                    </div>
                  </button>

                  {expanded && (
                    <div id={panelId} className="space-y-3 pb-4 pt-1">
                      {review.rubric?.name && <p className={cn('text-xs font-medium', muted)}>Rubric: {review.rubric.name}</p>}
                      {review.scores && Object.keys(review.scores).length > 0 && (
                        <div className="submission-panel border border-sky-200/80 bg-sky-50/70 p-3.5 dark:border-sky-500/20 dark:bg-sky-500/10 sm:p-4">
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-sky-800 dark:text-sky-300">Rubric scores</p>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(review.scores).map(([key, value]) => (
                              <span key={key} className="rounded-full border border-sky-200/70 bg-white/90 px-3 py-1 text-xs font-medium capitalize text-zinc-700 dark:border-sky-500/20 dark:bg-zinc-900 dark:text-zinc-200">
                                {key.replaceAll('_', ' ')}: <strong>{value}</strong>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {review.overall_comment && <DetailBlock label="Reviewer feedback" icon={MessageSquare} value={review.overall_comment} tone="slate" />}
                      {review.requested_changes && <DetailBlock label="Requested changes" icon={RefreshCw} value={review.requested_changes} tone="orange" />}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* 09 FACULTY REVIEW */}
      {canReview ? (
        <SectionCard
          id="section-review"
          title="Faculty review"
          description="Score the rubric, choose a decision and leave clear feedback for the team."
          number="09"
          icon={ShieldCheck}
          tone="emerald"
          action={<StatusBadge status={p.status} />}
        >
          <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
            <div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-white sm:text-base">Evaluation rubric</h3>
                  <p className={cn('mt-0.5 text-xs sm:text-sm', muted)}>
                    {rubricsLoading ? 'Loading evaluation criteria...' : rubric?.name || 'No rubric configured'}
                  </p>
                </div>
                {criteria.length > 0 && (
                  <span className="inline-flex self-start rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30 sm:self-auto">
                    {completedScores}/{criteria.length} scored
                  </span>
                )}
              </div>

              {rubricsLoading ? (
                <div className={cn('mt-4 flex items-center gap-2 text-sm', muted)}>
                  <Loader2 size={16} className="animate-spin text-indigo-600" />
                  Loading rubric...
                </div>
              ) : rubricsError ? (
                <div className="mt-4">
                  <ErrorMessage message="Could not load the evaluation rubric. Retry before submitting a scored review." onRetry={refetchRubrics} />
                </div>
              ) : criteria.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {criteria.map((criterion) => (
                    <div key={criterion.key} className="submission-panel overflow-hidden border border-zinc-200/90 dark:border-zinc-700/60">
                      <div className="flex flex-wrap items-center gap-2.5 border-b border-zinc-100 bg-sky-50/70 px-4 py-3 dark:border-zinc-700/60 dark:bg-sky-500/10">
                        <span className={cn(iconBox, 'h-8 w-8')}>
                          <Target size={15} className={ICON_TONE.sky} />
                        </span>
                        <p className="min-w-0 flex-1 break-words text-sm font-semibold text-zinc-950 dark:text-white">
                          {criterion.label || criterion.key}
                        </p>
                        <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 ring-1 ring-inset ring-sky-200/80 dark:bg-zinc-900 dark:text-sky-200 dark:ring-white/10">
                          Max {criterion.max_score}
                        </span>
                      </div>
                      <div className="flex flex-col gap-3 bg-white p-3.5 dark:bg-transparent sm:flex-row sm:items-center sm:justify-between sm:p-4">
                        <div className="min-w-0">
                          {criterion.description && <p className={cn('text-xs leading-5', muted)}>{criterion.description}</p>}
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <input
                            type="number"
                            min={0}
                            max={criterion.max_score}
                            step="1"
                            required
                            aria-label={`${criterion.label || criterion.key} score`}
                            value={scores[criterion.key] ?? ''}
                            onChange={(e) => handleScoreChange(criterion.key, e.target.value, criterion.max_score)}
                            placeholder="Score"
                            className="min-h-10 w-24 rounded-full border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-zinc-500 focus:ring-4 focus:ring-zinc-500/20 dark:border-zinc-600 dark:bg-zinc-900 dark:text-white dark:focus:border-zinc-400"
                          />
                          <span className={cn('text-xs font-medium', muted)}>/ {criterion.max_score}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="submission-panel flex flex-wrap items-center justify-between gap-3 border border-indigo-200/80 bg-indigo-50/70 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/10">
                    <div>
                      <p className="text-sm font-bold text-zinc-950 dark:text-white">Total score</p>
                      <p className={cn('mt-0.5 text-xs', muted)}>Based on entered rubric scores</p>
                    </div>
                    <p className="text-xl font-bold text-indigo-700 dark:text-indigo-200">
                      {scoredTotal}
                      <span className={cn('text-sm font-normal', muted)}> / {maxTotal}</span>
                    </p>
                  </div>
                </div>
              ) : (
                <div className={cn('mt-4 rounded-[22px] border border-dashed border-zinc-200 p-4 text-sm dark:border-zinc-700 sm:rounded-[30px]', muted)}>
                  No evaluation criteria are available. You can still submit a decision with written feedback.
                </div>
              )}
            </div>

            {/* Decision Cards */}
            <div className="border-t border-zinc-100 pt-5 dark:border-zinc-700/60">
              <h3 className="text-sm font-bold text-zinc-950 dark:text-white sm:text-base">Review decision</h3>
              <p className={cn('mt-0.5 text-xs sm:text-sm', muted)}>Choose the outcome that best reflects your assessment.</p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                {[
                  {
                    value: 'approved',
                    title: 'Approve',
                    description: 'The submission meets requirements.',
                    icon: CheckCircle2,
                    active: 'border-emerald-300 bg-emerald-50/90 shadow-sm dark:border-emerald-500/40 dark:bg-emerald-950/40',
                    iconTone: ICON_TONE.emerald,
                  },
                  {
                    value: 'changes_requested',
                    title: 'Request changes',
                    description: 'The team needs to make revisions.',
                    icon: RefreshCw,
                    active: 'border-orange-300 bg-orange-50/90 shadow-sm dark:border-orange-500/40 dark:bg-orange-950/40',
                    iconTone: ICON_TONE.orange,
                  },
                  {
                    value: 'rejected',
                    title: 'Reject',
                    description: 'The submission does not meet requirements.',
                    icon: XCircle,
                    active: 'border-rose-300 bg-rose-50/90 shadow-sm dark:border-rose-500/40 dark:bg-rose-950/40',
                    iconTone: ICON_TONE.red,
                  },
                ].map((option) => {
                  const Icon = option.icon;
                  const selected = decision === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDecision(option.value)}
                      aria-pressed={selected}
                      className={cn(
                        'submission-panel border p-3.5 text-left transition sm:p-4',
                        selected
                          ? option.active
                          : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60 dark:border-zinc-700/60 dark:bg-zinc-900 dark:hover:border-zinc-600',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className={cn(iconBox, 'h-9 w-9')}>
                          <Icon size={17} className={option.iconTone} />
                        </div>
                        <span
                          className={cn(
                            'h-4 w-4 rounded-full border',
                            selected
                              ? 'border-[#3D5875] bg-[#3D5875] ring-2 ring-[#3D5875]/40 ring-offset-2 dark:border-[#6885A5] dark:bg-[#6885A5] dark:ring-[#6885A5]/40 dark:ring-offset-zinc-900'
                              : 'border-zinc-300 dark:border-zinc-600',
                          )}
                        />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-zinc-950 dark:text-white">{option.title}</p>
                      <p className={cn('mt-1 text-xs leading-5', muted)}>{option.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Written Feedback */}
            <div className="border-t border-zinc-100 pt-5 dark:border-zinc-700/60">
              <label htmlFor="review-comment" className={fieldLabelCls}>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare size={14} className={adaptiveIconClass(isFilled(comment), 'sky')} />
                  <span>Faculty message / overall feedback</span>
                </span>
                <span className={cn('text-[11px] font-normal tabular-nums', muted)}>{comment.length}/5000</span>
              </label>
              <textarea
                id="review-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={5000}
                placeholder="Summarise the strengths, issues and recommendations..."
                rows={4}
                className={textareaInput}
              />

              {decision === 'changes_requested' && (
                <div className="mt-4">
                  <label htmlFor="requested-changes" className={fieldLabelCls}>
                    <span className="inline-flex items-center gap-1.5">
                      <RefreshCw size={14} className={adaptiveIconClass(isFilled(changes), 'orange')} />
                      <span>Required changes</span>
                      <span className="text-rose-500" aria-hidden="true">*</span>
                    </span>
                    <span className={cn('text-[11px] font-normal tabular-nums', muted)}>{changes.length}/5000</span>
                  </label>
                  <textarea
                    id="requested-changes"
                    value={changes}
                    onChange={(e) => setChanges(e.target.value)}
                    maxLength={5000}
                    placeholder="List the specific improvements required before resubmission..."
                    rows={4}
                    required
                    className={cn(textareaInput, 'border-orange-300 bg-orange-50/30 focus:border-orange-500 focus:ring-orange-500/20 dark:border-orange-500/30')}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-700/60 sm:flex-row sm:items-center sm:justify-between">
              <p className={cn('max-w-md text-xs leading-5', muted)}>
                The student team will receive this decision and feedback in their Notifications.
              </p>
              <button
                type="submit"
                disabled={submitMutation.isPending || (rubricsLoading && !rubricsRes) || rubricsError}
                className={cn(
                  decision === 'approved' ? approveBtn : decision === 'rejected' ? rejectBtn : changesBtn,
                  'min-h-11 w-full sm:w-auto sm:min-w-[170px]',
                )}
              >
                {submitMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <ClipboardCheck size={16} />}
                <span>{submitMutation.isPending ? 'Submitting...' : 'Submit Review'}</span>
              </button>
            </div>
          </form>
        </SectionCard>
      ) : (
        <SectionCard
          id="section-review"
          title="Faculty review"
          description="Submission window and final review outcome."
          number="09"
          icon={ShieldCheck}
          tone={isAccepted ? 'emerald' : isRejected ? 'red' : reviewState === 'changes_requested' ? 'orange' : 'slate'}
          action={<StatusBadge status={p.status} />}
        >
          {isAccepted && (
            <div className="flex items-start gap-3 rounded-[24px] border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:rounded-[28px] sm:px-5">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <p className="text-sm font-semibold leading-6 text-emerald-800 dark:text-emerald-200">
                Accepted — This project has already been approved by faculty.
              </p>
            </div>
          )}

          {isRejected && (
            <div className="flex items-start gap-3 rounded-[24px] border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10 sm:rounded-[28px] sm:px-5">
              <XCircle size={20} className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
              <p className="text-sm font-semibold leading-6 text-rose-800 dark:text-rose-200">
                Rejected — This project has been rejected by faculty. See the feedback above.
              </p>
            </div>
          )}

          {reviewState === 'changes_requested' && (
            <div className="flex items-start gap-3 rounded-[24px] border border-orange-200 bg-orange-50 p-4 dark:border-orange-500/30 dark:bg-orange-500/10 sm:rounded-[28px] sm:px-5">
              <RefreshCw size={20} className="mt-0.5 shrink-0 text-orange-600 dark:text-orange-400" />
              <p className="text-sm font-semibold leading-6 text-orange-800 dark:text-orange-200">
                Changes requested — Waiting for the team to update and resubmit.
              </p>
            </div>
          )}

          {!isAccepted && !isRejected && reviewState !== 'changes_requested' && (
            <div className="flex items-start gap-3 rounded-[24px] border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/60 sm:rounded-[28px] sm:px-5">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
              <p className={cn('text-sm leading-6', muted)}>
                This project currently has a <strong>{formatStatus(p.status || 'final')}</strong> status and is not awaiting a review decision.
              </p>
            </div>
          )}
        </SectionCard>
      )}

      {/* Export Section */}
      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
              <FileDown size={19} className={ICON_TONE.slate} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-zinc-950 dark:text-white">Export review report</h2>
              <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                Download this project&apos;s complete details and review history as CSV or PDF.
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center sm:gap-2.5">
            <button type="button" onClick={() => runExport('csv')} disabled={exporting !== null} className={secondaryBtn}>
              {exporting === 'csv' ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} className="text-emerald-600 dark:text-emerald-400" />}
              <span>{exporting === 'csv' ? 'Exporting…' : 'Export CSV'}</span>
            </button>

            <button type="button" onClick={() => runExport('pdf')} disabled={exporting !== null} className={secondaryBtn}>
              {exporting === 'pdf' ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} className="text-rose-600 dark:text-rose-400" />}
              <span>{exporting === 'pdf' ? 'Preparing PDF…' : 'Export PDF'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}