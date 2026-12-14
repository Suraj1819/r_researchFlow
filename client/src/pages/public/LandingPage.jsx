import { useState } from 'react';
import { Link } from 'react-router-dom';

import PublicHeader from '../../components/layout/PublicHeader';
import PublicFooter from '../../components/layout/PublicFooter';
import { cn } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Solid-Filled Geometric Icons (StudentGroupsPage style)             */
/* ------------------------------------------------------------------ */

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const SolidGroupsIcon = (p) => (
  <Icon {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></Icon>
);
const SolidProjectsIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);
const SolidFolderOpenIcon = (p) => (
  <Icon {...p}><path d="M4.75 3.75A2.5 2.5 0 0 0 2.25 6.25v11.5A2.5 2.5 0 0 0 4.75 20.25h14.5a2.5 2.5 0 0 0 2.5-2.5v-8a2.5 2.5 0 0 0-2.5-2.5h-6.4l-1.45-1.74a2.25 2.25 0 0 0-1.73-.81H4.75v-.95Zm1.5 7.5a1 1 0 0 1 1-1h9.5a1 1 0 1 1 0 2h-9.5a1 1 0 0 1-1-1Z" /></Icon>
);
const SolidCheckCircleIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);
const SolidAlertCircleIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);
const SolidClockIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);
const SolidShieldCheckIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" /></Icon>
);
const SolidLockIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M8.5 7.5a3.5 3.5 0 1 1 7 0V9h.75A2.75 2.75 0 0 1 19 11.75v6.5A2.75 2.75 0 0 1 16.25 21h-8.5A2.75 2.75 0 0 1 5 18.25v-6.5A2.75 2.75 0 0 1 7.75 9H8.5V7.5Zm2 1.5h3V7.5a1.5 1.5 0 0 0-3 0V9Zm1.5 4.25a1.25 1.25 0 0 1 .75 2.25v1.25a.75.75 0 0 1-1.5 0V15.5a1.25 1.25 0 0 1 .75-2.25Z" /></Icon>
);
const SolidSupervisorIcon = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);
const SolidGraduationIcon = (p) => (
  <Icon {...p}><path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" /></Icon>
);
const SolidBookIcon = (p) => (
  <Icon {...p}><path d="M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z" /></Icon>
);
const SolidCalendarIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);
const SolidFileIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M6.25 2.5A2.75 2.75 0 0 0 3.5 5.25v13.5A2.75 2.75 0 0 0 6.25 21.5h11.5a2.75 2.75 0 0 0 2.75-2.75V8.56a2.75 2.75 0 0 0-.8-1.94l-3.32-3.32a2.75 2.75 0 0 0-1.94-.8H6.25Zm2.25 8.25a.9.9 0 0 0 0 1.8h7a.9.9 0 1 0 0-1.8h-7Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);
const SolidMessageIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M4.5 3.75A2.75 2.75 0 0 0 1.75 6.5v8.25A2.75 2.75 0 0 0 4.5 17.5h2.1l3.65 3.1a1.1 1.1 0 0 0 1.8-.84V17.5h7.45a2.75 2.75 0 0 0 2.75-2.75V6.5a2.75 2.75 0 0 0-2.75-2.75h-15Zm3 5.25a.9.9 0 0 0 0 1.8h9a.9.9 0 1 0 0-1.8h-9Zm0 3.5a.9.9 0 0 0 0 1.8h5.5a.9.9 0 1 0 0-1.8h-5.5Z" /></Icon>
);
const SolidBellIcon = (p) => (
  <Icon {...p}><path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5v3.58l-1.42 2.13A1.25 1.25 0 0 0 5.12 16.5h13.76a1.25 1.25 0 0 0 1.04-1.79L18.5 12.58V9A6.5 6.5 0 0 0 12 2.5Zm-2.75 15.5a2.75 2.75 0 0 0 5.5 0h-5.5Z" /></Icon>
);
const SolidChecklistIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5.25 3.25A2.75 2.75 0 0 0 2.5 6v12a2.75 2.75 0 0 0 2.75 2.75h13.5A2.75 2.75 0 0 0 21.5 18V6a2.75 2.75 0 0 0-2.75-2.75H5.25Zm5.28 5.22a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Zm-2.22 4.62a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Z" /></Icon>
);
const SolidChartIcon = (p) => (
  <Icon {...p}><path d="M4.5 3.25a1 1 0 0 1 1 1v14.25h14a1 1 0 1 1 0 2H4.5a1 1 0 0 1-1-1V4.25a1 1 0 0 1 1-1Zm12.75 3.5A1.75 1.75 0 0 1 19 8.5v7.25a1.75 1.75 0 0 1-3.5 0V8.5a1.75 1.75 0 0 1 1.75-1.75Zm-5 3.5A1.75 1.75 0 0 1 14 12v3.75a1.75 1.75 0 0 1-3.5 0V12a1.75 1.75 0 0 1 1.75-1.75Zm-5 3A1.75 1.75 0 0 1 9 15v.75a1.75 1.75 0 0 1-3.5 0V15a1.75 1.75 0 0 1 1.75-1.75Z" /></Icon>
);
const SolidSearchIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);
const SolidUploadIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.75a1 1 0 0 1 .76.35l4 4.75a1 1 0 1 1-1.52 1.3L13 6.53v8.72a1 1 0 1 1-2 0V6.53L8.76 9.15a1 1 0 0 1-1.52-1.3l4-4.75A1 1 0 0 1 12 2.75ZM4.25 16.5a1 1 0 0 1 1 1v1.25c0 .28.22.5.5.5h12.5a.5.5 0 0 0 .5-.5V17.5a1 1 0 1 1 2 0v1.25A2.5 2.5 0 0 1 18.25 21.25H5.75a2.5 2.5 0 0 1-2.5-2.5V17.5a1 1 0 0 1 1-1Z" /></Icon>
);
const SolidVideoIcon = (p) => (
  <Icon {...p}><path d="M4.5 5.75A2.75 2.75 0 0 0 1.75 8.5v7A2.75 2.75 0 0 0 4.5 18.25h9.25a2.75 2.75 0 0 0 2.75-2.75v-7a2.75 2.75 0 0 0-2.75-2.75H4.5Zm13.75 3.62 3.1-2.06a.95.95 0 0 1 1.48.79v7.8a.95.95 0 0 1-1.48.79l-3.1-2.06V9.37Z" /></Icon>
);
const SolidAwardIcon = (p) => (
  <Icon {...p}><path d="M12 2.25a6.25 6.25 0 1 0 0 12.5 6.25 6.25 0 0 0 0-12.5Zm-3.75 13.4-1.2 4.95a.9.9 0 0 0 1.32 1L12 19.65l3.63 1.95a.9.9 0 0 0 1.32-1l-1.2-4.95a7.7 7.7 0 0 1-7.5 0Z" /></Icon>
);
const SolidLayersIcon = (p) => (
  <Icon {...p}><path d="M11.48 3.12a1.15 1.15 0 0 1 1.04 0l8.25 4.25a1 1 0 0 1 0 1.78l-8.25 4.25a1.15 1.15 0 0 1-1.04 0L3.23 9.15a1 1 0 0 1 0-1.78l8.25-4.25Zm-7.3 9.65 7.3 3.76a1.15 1.15 0 0 0 1.04 0l7.3-3.76 1.05.54a1 1 0 0 1 0 1.78l-8.35 4.3a1.15 1.15 0 0 1-1.04 0l-8.35-4.3a1 1 0 0 1 0-1.78l1.05-.54Z" /></Icon>
);
const SolidRefreshIcon = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);
const SolidArrowRightIcon = (p) => (
  <Icon {...p}><path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" /></Icon>
);
const SolidArrowUpRightIcon = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);
const SolidPlusIcon = (p) => (
  <Icon {...p}><path d="M12 4.25a1.15 1.15 0 0 1 1.15 1.15v5.45h5.45a1.15 1.15 0 1 1 0 2.3h-5.45v5.45a1.15 1.15 0 1 1-2.3 0v-5.45H5.4a1.15 1.15 0 1 1 0-2.3h5.45V5.4A1.15 1.15 0 0 1 12 4.25Z" /></Icon>
);
const SolidMinusIcon = (p) => (
  <Icon {...p}><path d="M5.4 10.85h13.2a1.15 1.15 0 1 1 0 2.3H5.4a1.15 1.15 0 1 1 0-2.3Z" /></Icon>
);
const SolidCheckIcon = (p) => (
  <Icon {...p}><path d="M19.28 6.72a1.15 1.15 0 0 1 0 1.62l-8.5 8.5a1.15 1.15 0 0 1-1.62 0l-4-4a1.15 1.15 0 1 1 1.62-1.62l3.19 3.19 7.69-7.69a1.15 1.15 0 0 1 1.62 0Z" /></Icon>
);
const SolidCloseIcon = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);
const SolidBoltIcon = (p) => (
  <Icon {...p}><path d="M13.3 2.5a.9.9 0 0 1 .85 1.19L12.6 8.5h5.15a.9.9 0 0 1 .71 1.45l-7.5 9.75a.9.9 0 0 1-1.56-.84l1.55-4.86H5.75a.9.9 0 0 1-.71-1.45l7.5-9.75a.9.9 0 0 1 .76-.3Z" /></Icon>
);
const SolidSparkleIcon = (p) => (
  <Icon {...p}><path d="M12 2.5c.35 0 .66.22.77.55l1.48 4.45 4.45 1.48a.81.81 0 0 1 0 1.54l-4.45 1.48-1.48 4.45a.81.81 0 0 1-1.54 0l-1.48-4.45-4.45-1.48a.81.81 0 0 1 0-1.54l4.45-1.48 1.48-4.45A.81.81 0 0 1 12 2.5Z" /></Icon>
);

/* ------------------------------------------------------------------ */
/* Design Tokens                                                      */
/* ------------------------------------------------------------------ */

const card =
  'min-w-0 rounded-[20px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 dark:shadow-none sm:rounded-[24px]';

const subCard =
  'min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50/90 dark:border-zinc-700/60 dark:bg-zinc-900/70';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200';

const buttonBase =
  'inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryBlackButton = cn(
  buttonBase,
  'border border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white',
);

const secondaryPillButton = cn(
  buttonBase,
  'border border-[#E0E1E3] bg-[#F1F1F2] text-zinc-800 hover:bg-[#E4E5E7] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80',
);

/* Fine noise grain data URI for tactile card texture */
const grainBg = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.14'/%3E%3C/svg%3E")`,
};

/* ------------------------------------------------------------------ */
/* Reusable Primitives                                                */
/* ------------------------------------------------------------------ */

function StatusPill({ icon: IconComp = SolidShieldCheckIcon, tone = 'sky', label }) {
  const iconTone = {
    sky: 'text-sky-600 dark:text-sky-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    amber: 'text-amber-600 dark:text-amber-400',
    rose: 'text-rose-600 dark:text-rose-400',
    indigo: 'text-indigo-600 dark:text-indigo-400',
    zinc: 'text-zinc-500 dark:text-zinc-400',
  }[tone] || 'text-sky-600 dark:text-sky-400';

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-100/90 px-3 py-1 text-xs font-semibold text-zinc-700 dark:border-zinc-700/70 dark:bg-zinc-700/80 dark:text-zinc-200">
      <IconComp size={13} className={cn('shrink-0', iconTone)} />
      <span className="truncate">{label}</span>
    </span>
  );
}

function Eyebrow({ icon: IconComp = SolidLayersIcon, label }) {
  return (
    <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
      <IconComp size={14} className="text-zinc-700 dark:text-zinc-300" />
      <span>{label}</span>
    </div>
  );
}

const heroWorkspaceCards = [
  {
    id: 'plan',
    label: 'Plan',
    title: 'Project milestones',
    description: 'Break research into milestones, set deadlines and assign an owner to each deliverable.',
    icon: SolidLayersIcon,
    tone: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    rows: [
      { label: 'Research proposal', detail: 'Define the scope and deliverables', status: 'Complete', tone: 'emerald' },
      { label: 'Prototype development', detail: 'Build and document the first version', status: 'In progress', tone: 'indigo' },
      { label: 'Final documentation', detail: 'Prepare the report for submission', status: 'Planned', tone: 'sky' },
    ],
  },
  {
    id: 'team',
    label: 'Team',
    title: 'Team coordination',
    description: 'See who is responsible for each task and what needs attention before the next meeting.',
    icon: SolidGroupsIcon,
    tone: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    rows: [
      { label: 'Literature review', detail: 'Research team', status: 'Complete', tone: 'emerald' },
      { label: 'Prototype testing', detail: 'Development team', status: 'In progress', tone: 'indigo' },
      { label: 'Supervision meeting', detail: 'Project team and faculty', status: 'Scheduled', tone: 'sky' },
    ],
  },
  {
    id: 'review',
    label: 'Review',
    title: 'Faculty review',
    description: 'Follow submission decisions and keep revision feedback linked to the right draft.',
    icon: SolidChecklistIcon,
    tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    rows: [
      { label: 'Project proposal', detail: 'Initial scope and objectives', status: 'Approved', tone: 'emerald' },
      { label: 'Implementation draft', detail: 'Faculty comments attached', status: 'Revise', tone: 'amber' },
      { label: 'Final report', detail: 'Awaiting team submission', status: 'Draft', tone: 'sky' },
    ],
  },
];

function HeroWorkspaceDeck() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="min-w-0 lg:col-span-6">
      <div
        role="group"
        aria-label="Workspace previews"
        className="mb-4 inline-flex flex-wrap gap-1 rounded-2xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-700 dark:bg-zinc-800"
      >
        {heroWorkspaceCards.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={index === activeIndex}
            aria-controls={`hero-preview-${item.id}`}
            onClick={() => setActiveIndex(index)}
            className={cn(
              'inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-4',
              index === activeIndex
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'text-zinc-600 hover:bg-white dark:text-zinc-300 dark:hover:bg-zinc-700',
            )}
          >
            <item.icon size={15} />
            {item.label}
          </button>
        ))}
      </div>

      <div className="relative isolate grid pb-8">
        {heroWorkspaceCards.map((item, index) => {
          const depth = (index - activeIndex + heroWorkspaceCards.length) % heroWorkspaceCards.length;

          return (
            <article
              key={item.id}
              id={`hero-preview-${item.id}`}
              aria-hidden={depth !== 0}
              className={cn(
                'col-start-1 row-start-1 min-w-0 origin-top rounded-[26px] border border-zinc-200 p-4 motion-safe:transition-transform motion-safe:duration-300 dark:border-zinc-700 sm:p-6',
                depth === 0
                  ? 'bg-white shadow-[0_14px_35px_rgba(24,24,27,0.10)] dark:bg-zinc-900'
                  : 'pointer-events-none bg-zinc-100 dark:bg-zinc-800',
              )}
              style={{
                zIndex: heroWorkspaceCards.length - depth,
                transform: `translateY(${depth * 14}px) scaleX(${1 - depth * 0.055})`,
              }}
            >
              <div className="flex items-start gap-3">
                <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', item.tone)}>
                  <item.icon size={21} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white sm:text-xl">
                    {item.title}
                  </h2>
                  <p className={cn('mt-1 text-sm leading-5', muted)}>{item.description}</p>
                </div>
              </div>

              <ul className="mt-5 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-zinc-50 dark:divide-zinc-700 dark:border-zinc-700 dark:bg-zinc-950">
                {item.rows.map((row) => (
                  <li key={row.label} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-3 sm:px-4">
                    <div>
                      <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{row.label}</p>
                      <p className={cn('mt-0.5 text-xs', muted)}>{row.detail}</p>
                    </div>
                    <StatusPill icon={SolidClockIcon} tone={row.tone} label={row.status} />
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, icon, title, italicAccent, description, align = 'left' }) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <div className={cn('mb-3', align === 'center' && 'flex justify-center')}>
          <Eyebrow icon={icon} label={eyebrow} />
        </div>
      )}
      <h2 className="text-2xl font-bold leading-[1.15] tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
        {title}{' '}
        {italicAccent ? (
          <span className="font-serif font-normal italic text-zinc-800 dark:text-zinc-200">
            {italicAccent}
          </span>
        ) : null}
      </h2>
      {description ? (
        <p className={cn('mt-3 text-sm leading-6 sm:text-base sm:leading-7', muted)}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

function Section({ id, children, mutedBg = false, className }) {
  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-24 border-b border-zinc-200 py-14 dark:border-zinc-800 sm:py-20 lg:py-24',
        mutedBg && 'bg-zinc-50/70 dark:bg-zinc-900/40',
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-10">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Data: Interactive Architecture Accordion (Reference 1 style)        */
/* ------------------------------------------------------------------ */

const architectureItems = [
  {
    num: '01',
    title: 'Projects & milestones',
    description:
      'Break multi-month academic research into clear milestones, assign tasks to owners and keep every deliverable visible on one timeline.',
    tags: ['Milestones', 'Task owners', 'Progress rings'],
    tabs: ['Student desk', 'Team lead', 'Supervisor'],
    preview: {
      header: 'Smart Campus Research',
      sub: 'CSE-A · Milestone 2 of 4',
      chatUser: 'Can we lock the dataset schema before Friday review?',
      chatReply: 'Dataset v2.4 uploaded to Milestone 2. Ready for supervisor check:',
      attachmentTitle: 'Campus_Energy_Schema_v2.pdf',
      attachmentMeta: '2.4 MB · Verified · Milestone 2',
      chatConfirm: 'Looks clean — submitting Milestone 2 for faculty review now.',
      chatDone: 'Submitted. Dr. Priya Nair notified automatically.',
      steps: [
        { icon: SolidSearchIcon, title: 'Checked milestone tasks', meta: '6 of 6 subtasks complete' },
        { icon: SolidFileIcon, title: 'Attached versioned PDF', meta: 'v2.4 · SHA verified' },
        { icon: SolidUploadIcon, title: 'Created review packet', meta: 'Submission #RF-4821' },
        { icon: SolidMessageIcon, title: 'Notified supervisor', meta: 'In-app + instant alert' },
      ],
      footNote: 'Full audit trail recorded automatically',
    },
  },
  {
    num: '02',
    title: 'Submission groups',
    description:
      'Faculty organise cohorts by academic year, branch and semester with a single deadline, coordinator and draft-to-publish control.',
    tags: ['Cohort containers', 'Draft & publish', 'Branch filters'],
    tabs: ['Cohort setup', 'Student view', 'Deadline tracker'],
    preview: {
      header: 'CSE Final Year · 2025–26',
      sub: 'Semester 8 · 28 active teams',
      chatUser: 'When does the final thesis submission window close?',
      chatReply: 'Cohort deadline is locked by Dr. Priya Nair (Coordinator):',
      attachmentTitle: 'Semester_8_Major_Projects',
      attachmentMeta: '28 Teams · Deadline 15 Apr 2026',
      chatConfirm: 'Our team is 84% complete. Can we upload early drafts?',
      chatDone: 'Yes — draft uploads stay open until final lock.',
      steps: [
        { icon: SolidFolderOpenIcon, title: 'Configured cohort rules', meta: '2025–26 · CSE · Sem 8' },
        { icon: SolidSupervisorIcon, title: 'Assigned coordinator', meta: 'Dr. Priya Nair · IT Dept' },
        { icon: SolidShieldCheckIcon, title: 'Published to cohort', meta: '28 teams enrolled' },
        { icon: SolidClockIcon, title: 'Synced submission clock', meta: '15 Apr 2026 · 11:59 PM' },
      ],
      footNote: 'Zero manual spreadsheet tracking',
    },
  },
  {
    num: '03',
    title: 'Supervision meetings',
    description:
      'Schedule online or in-person review sessions, track student RSVPs and save structured supervision notes with follow-up dates.',
    tags: ['Online & in-person', 'RSVP tracking', 'Supervision notes'],
    tabs: ['Session planner', 'RSVP status', 'Follow-up notes'],
    preview: {
      header: 'Weekly Supervision Sync',
      sub: 'Tomorrow · 10:00 – 10:30 AM',
      chatUser: 'Are all 4 members joining tomorrow’s architecture review?',
      chatReply: '3 accepted, 1 pending. Meeting room & agenda attached:',
      attachmentTitle: 'Architecture_Review_Sync',
      attachmentMeta: 'Online Meet · 30 mins · 4 invited',
      chatConfirm: 'We will bring the updated evaluation metrics.',
      chatDone: 'Noted. Action items will save directly to the session.',
      steps: [
        { icon: SolidCalendarIcon, title: 'Scheduled review slot', meta: 'Tomorrow · 10:00 AM' },
        { icon: SolidGroupsIcon, title: 'Sent team invitations', meta: '3 accepted · 1 pending' },
        { icon: SolidFileIcon, title: 'Linked latest draft', meta: 'Draft_v3.docx attached' },
        { icon: SolidCheckCircleIcon, title: 'Prepared note template', meta: 'Next steps + follow-up' },
      ],
      footNote: 'Notes stay linked to project history',
    },
  },
  {
    num: '04',
    title: 'Faculty review pipeline',
    description:
      'Approve, request changes or reject submissions with feedback pinned directly to the exact file version — never lost in email threads.',
    tags: ['Structured decisions', 'Revision rounds', 'Version diff'],
    tabs: ['Review queue', 'Feedback thread', 'Approval log'],
    preview: {
      header: 'Submission #RF-4821 · v3.0',
      sub: 'Awaiting Dr. Priya Nair’s decision',
      chatUser: 'We addressed the methodology comments in v3.0.',
      chatReply: 'Revision v3.0 compared against v2.0. Changes verified:',
      attachmentTitle: 'Final_Report_v3.pdf',
      attachmentMeta: 'Approved · Signed off by faculty',
      chatConfirm: 'Thank you! Is our evaluation record now locked?',
      chatDone: 'Approved. Complete project record archived for grading.',
      steps: [
        { icon: SolidSearchIcon, title: 'Opened submission v3.0', meta: 'Compared with v2.0' },
        { icon: SolidMessageIcon, title: 'Verified revision notes', meta: '4 of 4 comments resolved' },
        { icon: SolidShieldCheckIcon, title: 'Recorded approval', meta: 'Status: Approved' },
        { icon: SolidAwardIcon, title: 'Archived final record', meta: 'Ready for department eval' },
      ],
      footNote: 'Every decision timestamped & traceable',
    },
  },
  {
    num: '05',
    title: 'Versioned document library',
    description:
      'Every PDF, DOCX, PPTX, dataset and archive stays organised inside its milestone with full version history and instant rollback.',
    tags: ['PDF / DOCX / PPTX', 'Version history', 'Milestone linked'],
    tabs: ['All files', 'Proposals', 'Final reports'],
    preview: {
      header: 'Project Document Library',
      sub: '14 files · 32 preserved versions',
      chatUser: 'Can we check what changed between Proposal v1 and v2?',
      chatReply: 'Both versions are preserved in Milestone 1:',
      attachmentTitle: 'Synopsis_Final_v2.docx',
      attachmentMeta: 'Updated 2h ago · Replaced v1',
      chatConfirm: 'Great, nothing gets overwritten when teammates upload.',
      chatDone: 'Every upload creates an immutable version snapshot.',
      steps: [
        { icon: SolidUploadIcon, title: 'Uploaded Synopsis v2', meta: 'DOCX · 1.8 MB' },
        { icon: SolidClockIcon, title: 'Preserved Synopsis v1', meta: 'Accessible in history' },
        { icon: SolidLayersIcon, title: 'Tagged to Milestone 1', meta: 'Proposal & planning' },
        { icon: SolidLockIcon, title: 'Applied role access', meta: 'Team + Supervisor only' },
      ],
      footNote: 'Zero lost drafts across the semester',
    },
  },
  {
    num: '06',
    title: 'Private supervision messaging',
    description:
      'Keep academic conversations between students and faculty focused inside the project workspace — separated from personal chat apps.',
    tags: ['Direct threads', 'Context-aware', 'Instant alerts'],
    tabs: ['Student thread', 'Faculty inbox', 'Notifications'],
    preview: {
      header: 'Direct Supervision Thread',
      sub: 'Team Alpha ↔ Dr. Priya Nair',
      chatUser: 'Should we include ablation results in Chapter 4?',
      chatReply: 'Yes, add a 3-row comparison table before Friday:',
      attachmentTitle: 'Chapter_4_Guidelines.pdf',
      attachmentMeta: 'Shared by Dr. Priya Nair',
      chatConfirm: 'Understood. We will upload the updated draft tonight.',
      chatDone: 'Thread pinned to Milestone 3 for quick reference.',
      steps: [
        { icon: SolidMessageIcon, title: 'Question logged in thread', meta: 'Linked to Chapter 4' },
        { icon: SolidSupervisorIcon, title: 'Supervisor replied', meta: 'Response time: 14m' },
        { icon: SolidBellIcon, title: 'Notified all 4 teammates', meta: 'Synced across devices' },
        { icon: SolidCheckCircleIcon, title: 'Action item created', meta: 'Due Friday · 5:00 PM' },
      ],
      footNote: 'Clean academic boundary, zero noise',
    },
  },
];

/* ------------------------------------------------------------------ */
/* Data: Sticky Stacking Cards (References 2, 3 & 4 style)            */
/* ------------------------------------------------------------------ */

const stackCards = [
  {
    id: 'students',
    badge: 'Students',
    title: 'Students',
    subtitle:
      'Know exactly what is due this week. Track personal tasks, upload versioned drafts and read supervisor feedback right next to your submission.',
    tint:
      'bg-gradient-to-br from-[#F4E6D8] via-[#EFE7DF] to-[#DCE3EC] dark:from-zinc-800 dark:via-zinc-800 dark:to-zinc-900',
    checks: [
      'Personal task list across every project',
      'Milestone deadlines visible at a glance',
      'Upload and replace drafts without losing history',
      'Supervisor feedback pinned to each submission',
    ],
    builtFor: ['B.Tech CSE', 'M.Sc Research', 'Final Year', 'Lab Teams'],
    widget: {
      avatar: 'SK',
      title: 'Smart Campus · Milestone 2',
      sub: 'Supervisor: Dr. Priya Nair',
      live: 'On track · 68%',
      mainMetric: '4 Tasks',
      mainCaption: '2 due this week · 0 overdue',
      cta: 'Open student desk',
      floatingTitle: 'Feedback in every round',
      floatingSub: 'Pinned directly to your uploaded file',
      floatingItems: [
        '3 revision comments resolved',
        'Draft v2.4 verified & synced',
        'Next meeting: Tomorrow 10:00 AM',
      ],
      floatingCta: 'Upload next revision',
    },
  },
  {
    id: 'leads',
    badge: 'Team leads',
    title: 'Team leads',
    subtitle:
      'Keep the whole squad moving in sync. Invite members, balance task ownership, monitor milestone completion and submit when the work is ready.',
    tint:
      'bg-gradient-to-br from-[#E2E8F0] via-[#ECEAE4] to-[#F3E2D4] dark:from-zinc-800 dark:via-zinc-800 dark:to-zinc-900',
    checks: [
      'Invite teammates and assign role-aware permissions',
      'Spot blocked tasks before deadlines slip',
      'Real-time milestone rollup across the entire team',
      'One-click submission packet for faculty review',
    ],
    builtFor: ['Project Leads', 'Capstone Groups', 'Research Labs', 'Hackathons'],
    widget: {
      avatar: 'TL',
      title: 'Team Alpha · 4 Members',
      sub: 'CSE-A · Major Project 2026',
      live: '4 Active members',
      mainMetric: '12 / 16',
      mainCaption: 'Tasks completed across 3 milestones',
      cta: 'Manage team workspace',
      floatingTitle: 'Submission readiness',
      floatingSub: 'All checklist items verified',
      floatingItems: [
        'Proposal & synopsis approved',
        'Source archive & report attached',
        'Supervisor sign-off requested',
      ],
      floatingCta: 'Submit for faculty review',
    },
  },
  {
    id: 'faculty',
    badge: 'Faculty',
    title: 'Faculty',
    subtitle:
      'Review dozens of student teams without drowning in email threads. Manage cohort groups, run supervision meetings and record clear decisions.',
    tint:
      'bg-gradient-to-br from-[#F1DFD1] via-[#E9E4DF] to-[#D8E5E1] dark:from-zinc-800 dark:via-zinc-800 dark:to-zinc-900',
    checks: [
      'Unified review queue for every supervised project',
      'Approve, request changes or reject with clear feedback',
      'Publish submission groups by branch and semester',
      'Record supervision notes with follow-up dates',
    ],
    builtFor: ['Supervisors', 'HODs', 'Coordinators', 'Review Panels'],
    widget: {
      avatar: 'PN',
      title: 'Dr. Priya Nair · Review Queue',
      sub: 'CSE Semester 8 · 28 Teams',
      live: '6 pending review',
      mainMetric: '22 Approved',
      mainCaption: 'Full revision history preserved per team',
      cta: 'Open review queue',
      floatingTitle: 'Structured faculty review',
      floatingSub: 'Every decision logged & traceable',
      floatingItems: [
        'Compare v3.0 against earlier drafts',
        'Attach inline revision requirements',
        'Export evaluation-ready cohort records',
      ],
      floatingCta: 'Review next submission',
    },
  },
  {
    id: 'cohorts',
    badge: 'Departments',
    title: 'Cohorts & groups',
    subtitle:
      'Standardise how an entire department runs major projects, mini-projects and research seminars — with one source of truth from kickoff to grading.',
    tint:
      'bg-gradient-to-br from-[#DCE5EE] via-[#ECE9E2] to-[#F3E4D5] dark:from-zinc-800 dark:via-zinc-800 dark:to-zinc-900',
    checks: [
      'Organise by academic year, branch and semester',
      'Draft groups privately before publishing to students',
      'Track submission rates across every supervisor',
      'Complete audit trail for accreditation & grading',
    ],
    builtFor: ['CSE / IT', 'ECE / EE', 'Mechanical', 'Research Cells'],
    widget: {
      avatar: 'DP',
      title: '2025–26 · Department Overview',
      sub: '4 Branches · 112 Active Projects',
      live: '94% on-time rate',
      mainMetric: '112 Teams',
      mainCaption: '18 faculty supervisors · 6 active cohorts',
      cta: 'Explore cohort groups',
      floatingTitle: 'Evaluation-ready archive',
      floatingSub: 'Proposals, meetings & approvals in one place',
      floatingItems: [
        'Zero lost files across semesters',
        'Role-isolated access per workspace',
        'Instant search across projects & notes',
      ],
      floatingCta: 'Create cohort group',
    },
  },
];

/* ------------------------------------------------------------------ */
/* Data: Workflow, Matrix, Security & FAQs                            */
/* ------------------------------------------------------------------ */

const trustItems = [
  { icon: SolidFolderOpenIcon, label: 'Submission groups' },
  { icon: SolidCalendarIcon, label: 'Supervision meetings' },
  { icon: SolidMessageIcon, label: 'Student messaging' },
  { icon: SolidShieldCheckIcon, label: 'Structured faculty review' },
];

const steps = [
  { icon: SolidBookIcon, title: 'Create a project', description: 'Define your topic, objectives and scope in one workspace.' },
  { icon: SolidGroupsIcon, title: 'Build your team', description: 'Invite collaborators and a faculty supervisor, then assign responsibilities.' },
  { icon: SolidChecklistIcon, title: 'Plan milestones', description: 'Break the project into milestones and tasks with owners and deadlines.' },
  { icon: SolidFileIcon, title: 'Work and document', description: 'Upload drafts, reports and resources into one library as the project grows.' },
  { icon: SolidUploadIcon, title: 'Submit for review', description: 'Share your work with faculty and follow the review process.' },
  { icon: SolidAwardIcon, title: 'Revise and get approved', description: 'Address feedback, resubmit and finish with a complete project record.' },
];

const reviewStages = [
  { title: 'Draft', tone: 'zinc', icon: SolidFileIcon, description: 'The team prepares files and finishes milestone work.' },
  { title: 'Submitted', tone: 'sky', icon: SolidUploadIcon, description: 'The lead submits and the supervisor is notified.' },
  { title: 'Under review', tone: 'indigo', icon: SolidClockIcon, description: 'The supervisor reads the work and prepares feedback.' },
  { title: 'Changes requested', tone: 'amber', icon: SolidAlertCircleIcon, description: 'Feedback is attached to the submission and the team revises.' },
  { title: 'Approved', tone: 'emerald', icon: SolidCheckCircleIcon, description: 'The decision is recorded and the project is complete.' },
];

const matrix = [
  { feature: 'Personal task list and deadlines', student: true, lead: true, faculty: false },
  { feature: 'Invite teammates and a supervisor', student: false, lead: true, faculty: false },
  { feature: 'Upload and version documents', student: true, lead: true, faculty: false },
  { feature: 'Submit a project for review', student: false, lead: true, faculty: false },
  { feature: 'Respond to meeting invitations', student: true, lead: true, faculty: false },
  { feature: 'Private messaging', student: true, lead: true, faculty: true },
  { feature: 'Create and publish submission groups', student: false, lead: false, faculty: true },
  { feature: 'Schedule meetings and invite students', student: false, lead: false, faculty: true },
  { feature: 'Review and decide on submissions', student: false, lead: false, faculty: true },
  { feature: 'Write supervision notes and follow-ups', student: false, lead: false, faculty: true },
];

const faqs = [
  {
    q: 'Who is ResearchFlow built for?',
    a: 'It is built for students, research teams and faculty members in academic institutions. Students and teams get a structured workspace; faculty get a focused review pipeline with feedback, revision tracking and approvals.',
  },
  {
    q: 'Can I invite teammates and supervisors to a project?',
    a: 'Yes. Each project has a shared workspace where you can invite teammates with role-aware access and add a faculty supervisor who can review your submissions and leave structured feedback.',
  },
  {
    q: 'What file types can I upload?',
    a: 'You can upload project documents, proposals, reports and presentations in common formats including PDF, DOCX, PPT, PPTX, XLSX and ZIP. Each file is organised inside the project workspace and tied to the relevant milestone or submission.',
  },
  {
    q: 'How does the faculty review process work?',
    a: 'When you submit a project, your supervisor receives a review request. They can approve, request changes with feedback, or reject with a reason. All decisions are tracked against the submission, so revisions are never lost.',
  },
  {
    q: 'What happens after a supervisor requests changes?',
    a: 'The feedback is attached to that submission. Your team updates the files and resubmits. The supervisor sees the new version alongside earlier rounds, so the full revision history stays in one place.',
  },
  {
    q: 'What are submission groups?',
    a: 'A submission group is a container faculty create for a cohort. It holds the academic year, branch, semester, coordinator and submission deadline, and can stay a draft until it is published to students.',
  },
  {
    q: 'How do supervision meetings work?',
    a: 'Faculty schedule a meeting with a date, time and format (online with a link, or in person with a location) and invite students. Students respond to the invitation, and faculty can mark the meeting completed or cancelled and add a supervision note afterwards.',
  },
  {
    q: 'Is my data private and secure?',
    a: 'Access is role-aware. Only invited teammates and the assigned supervisor can view or interact with a project workspace, and you can leave a workspace at any time.',
  },
];

/* ------------------------------------------------------------------ */
/* Section 1: Interactive Numbered Architecture (Reference 1)         */
/* ------------------------------------------------------------------ */

function ArchitectureShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const current = architectureItems[activeIndex];

  const handleSelectItem = (idx) => {
    setActiveIndex(idx);
    setActiveTabIndex(0);
  };

  return (
    <Section id="modules">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading
          eyebrow="What we build"
          icon={SolidLayersIcon}
          title="Software for how academic research"
          italicAccent="actually works"
        />
        <p className={cn('max-w-sm text-sm leading-6', muted)}>
          Projects, submission groups, supervision meetings and faculty review —
          structured in one workspace from day one.
        </p>
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Numbered Interactive Accordion List */}
        <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800 lg:col-span-5">
          {architectureItems.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div key={item.num} className="py-4 sm:py-5">
                <button
                  type="button"
                  onClick={() => handleSelectItem(idx)}
                  aria-expanded={isActive}
                  className="flex w-full items-start gap-4 text-left focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      'mt-1 font-mono text-xs font-semibold tabular-nums transition-colors',
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-zinc-400 dark:text-zinc-500',
                    )}
                  >
                    {item.num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3
                        className={cn(
                          'text-base font-bold tracking-tight transition-colors sm:text-lg',
                          isActive
                            ? 'text-zinc-950 dark:text-white'
                            : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300',
                        )}
                      >
                        {item.title}
                      </h3>
                      {isActive && (
                        <SolidSparkleIcon
                          size={14}
                          className="shrink-0 text-indigo-600 dark:text-indigo-400"
                        />
                      )}
                    </div>

                    {isActive && (
                      <div className="mt-2.5 space-y-3.5">
                        <p className={cn('text-sm leading-6', muted)}>
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Right: Textured Split Preview Panel (Chat/Activity + Live Audit Steps) */}
        <div className="lg:col-span-7">
          <div
            style={grainBg}
            className="rounded-[24px] border border-zinc-200/90 bg-gradient-to-br from-[#F3F4F8] via-[#F7F6F5] to-[#ECEEF5] p-4 shadow-sm dark:border-zinc-700/70 dark:from-zinc-800/90 dark:via-zinc-900 dark:to-zinc-800 sm:p-6"
          >
            {/* Top Context Pill Bar */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {current.tabs.map((tab, tIdx) => {
                const selected = tIdx === activeTabIndex;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTabIndex(tIdx)}
                    className={cn(
                      'rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                      selected
                        ? 'bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                        : 'border border-zinc-200/80 bg-white/90 text-zinc-600 hover:bg-white dark:border-zinc-700 dark:bg-zinc-800/90 dark:text-zinc-300',
                    )}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* Inner 2-Column Interactive Card */}
            <div className="grid gap-4 md:grid-cols-12">
              {/* Left Thread / Activity Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-700/70 dark:bg-zinc-800 md:col-span-7">
                <div>
                  <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-3 dark:border-zinc-700/60">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                      <SolidProjectsIcon size={14} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-zinc-950 dark:text-white">
                        {current.preview.header}
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {current.preview.sub}
                      </p>
                    </div>
                  </div>

                  {/* Conversation / Update Bubbles */}
                  <div className="mt-3.5 space-y-2.5 text-xs">
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#4F46E5] px-3.5 py-2.5 font-medium leading-5 text-white shadow-xs">
                      {current.preview.chatUser}
                    </div>

                    <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-zinc-100 px-3.5 py-2.5 leading-5 text-zinc-800 dark:bg-zinc-700/70 dark:text-zinc-200">
                      {current.preview.chatReply}
                    </div>

                    {/* Embedded Artifact Card */}
                    <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-2.5 dark:border-zinc-700 dark:bg-zinc-900/70">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                        <SolidFileIcon size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-zinc-950 dark:text-white">
                          {current.preview.attachmentTitle}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-emerald-600 dark:text-emerald-400">
                          ● {current.preview.attachmentMeta}
                        </p>
                      </div>
                    </div>

                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#4F46E5] px-3.5 py-2.5 font-medium leading-5 text-white shadow-xs">
                      {current.preview.chatConfirm}
                    </div>

                    <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-zinc-100 px-3.5 py-2.5 leading-5 text-zinc-800 dark:bg-zinc-700/70 dark:text-zinc-200">
                      {current.preview.chatDone}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Audit / Workflow Log Column */}
              <div className="flex flex-col justify-between md:col-span-5">
                <div>
                  <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                    Workspace activity log
                  </p>
                  <div className="space-y-2.5">
                    {current.preview.steps.map((step) => {
                      const StepIcon = step.icon;
                      return (
                        <div
                          key={step.title}
                          className="flex items-center justify-between gap-2.5 rounded-xl border border-zinc-200/90 bg-white/95 p-2.5 shadow-2xs dark:border-zinc-700/70 dark:bg-zinc-800/95"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                              <StepIcon size={13} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-zinc-900 dark:text-white">
                                {step.title}
                              </p>
                              <p className="truncate text-[10px] text-zinc-500 dark:text-zinc-400">
                                {step.meta}
                              </p>
                            </div>
                          </div>
                          <SolidCheckIcon
                            size={13}
                            className="shrink-0 text-emerald-600 dark:text-emerald-400"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/90 px-3 py-2 text-[11px] font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-300">
                  <SolidBoltIcon size={13} className="shrink-0" />
                  <span className="truncate">{current.preview.footNote}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Section 2: Sticky Scroll-Stacking Cards (References 2, 3 & 4)      */
/* ------------------------------------------------------------------ */

function StackingRoleCards() {
  const [selectedId, setSelectedId] = useState(stackCards[0].id);

  const scrollToCard = (id) => {
    setSelectedId(id);
    const el = document.getElementById(`stack-card-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Section id="roles" mutedBg>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow="Built for every role"
          icon={SolidGroupsIcon}
          title="One workspace that adapts as you"
          italicAccent="scroll through roles"
        />
        <p className={cn('max-w-md text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
          Each role card stacks cleanly as you scroll — giving students, team
          leads, faculty and departments a tailored command centre.
        </p>
      </div>

      {/* Top Interactive Filter Pills (Reference 2 header style) */}
      <div className="mt-7 flex flex-wrap items-center gap-2">
        {stackCards.map((item) => {
          const active = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToCard(item.id)}
              className={cn(
                'rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm',
                active
                  ? 'bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
              )}
            >
              {item.badge}
            </button>
          );
        })}
        <span className="pl-1.5 font-serif text-base italic text-zinc-400 dark:text-zinc-500">
          and beyond
        </span>
      </div>

      {/* Sticky Stacking Cards Deck */}
      <div className="relative isolate mt-8 space-y-6 sm:space-y-8">
        {stackCards.map((item, idx) => {
          /* Progressive sticky top offset so stacked cards fan visibly at the top edge */
          const stickyTop = `calc(5.25rem + ${idx * 18}px)`;

          return (
            <article
              key={item.id}
              id={`stack-card-${item.id}`}
              style={{
                top: stickyTop,
                zIndex: idx + 1,
              }}
              onMouseEnter={() => setSelectedId(item.id)}
              className={cn(
                'sticky scroll-mt-28 overflow-hidden rounded-[26px] border border-zinc-200/90 bg-zinc-100 p-5 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] transition-transform duration-300 dark:border-zinc-700/80 dark:bg-zinc-900 dark:shadow-[0_-10px_32px_rgba(0,0,0,0.45)] sm:rounded-[32px] sm:p-8 lg:p-10',
                item.tint,
              )}
            >
              {/* Keep the grain above the opaque gradient and below the content. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={grainBg}
              />
              <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Left Column: Title, Checklist & Built-For Badges */}
                <div className="min-w-0 lg:col-span-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-zinc-900/10 bg-white/75 px-3 py-1 text-xs font-bold text-zinc-800 backdrop-blur-xs dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-200">
                    <span className="font-mono text-[11px] text-zinc-500">0{idx + 1}</span>
                    <span>·</span>
                    <span>{item.badge}</span>
                  </div>

                  <h3 className="mt-4 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300 sm:text-base sm:leading-7">
                    {item.subtitle}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {item.checks.map((check) => (
                      <li
                        key={check}
                        className="flex items-start gap-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100"
                      >
                        <SolidCheckIcon
                          size={15}
                          className="mt-1 shrink-0 text-zinc-800 dark:text-zinc-200"
                        />
                        <span>{check}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 border-t border-zinc-900/10 pt-4 dark:border-white/10">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                      Built for
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {item.builtFor.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-zinc-900/10 bg-white/80 px-2.5 py-1 text-xs font-bold tracking-tight text-zinc-800 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Layered Primary Card + Floating Overlay Card (Reference 2/3/4) */}
                <div className="relative min-w-0 lg:col-span-7">
                  {/* Main White Preview Card */}
                  <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-md dark:border-zinc-700 dark:bg-zinc-900 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                          {item.widget.avatar}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-zinc-950 dark:text-white">
                            {item.widget.title}
                          </p>
                          <p className={cn('text-xs', muted)}>{item.widget.sub}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {item.widget.live}
                      </span>
                    </div>

                    {/* Visual Workspace Progress Area */}
                    <div className="my-5 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/60">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Milestone velocity
                        </p>
                        <div className="mt-3 flex items-end gap-1.5 h-16">
                          {[35, 50, 45, 70, 62, 88, 100].map((val, bIdx) => (
                            <div
                              key={bIdx}
                              style={{ height: `${val}%` }}
                              className={cn(
                                'flex-1 rounded-t-md transition-all',
                                bIdx === 6
                                  ? 'bg-[#4F46E5]'
                                  : 'bg-zinc-200 dark:bg-zinc-700',
                              )}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/60">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Current status
                        </p>
                        <div className="mt-2">
                          <p className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                            {item.widget.mainMetric}
                          </p>
                          <p className={cn('mt-0.5 text-xs', muted)}>
                            {item.widget.mainCaption}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                      <div className="flex -space-x-2">
                        {['SK', 'RN', 'AM', 'PN'].map((init) => (
                          <span
                            key={init}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-zinc-100 text-[10px] font-bold text-zinc-700 dark:border-zinc-900 dark:bg-zinc-800 dark:text-zinc-200"
                          >
                            {init}
                          </span>
                        ))}
                      </div>
                      <Link
                        to="/auth?tab=student-register"
                        className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
                      >
                        <span>{item.widget.cta}</span>
                        <SolidArrowUpRightIcon size={13} />
                      </Link>
                    </div>
                  </div>

                  {/* Overlapping Floating Assistant / Action Card (bottom-right) */}
                  <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 sm:ml-auto sm:-mt-8 sm:max-w-xs sm:p-4 lg:mr-3">
                    <div className="flex items-start gap-2.5">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
                        <SolidSparkleIcon size={13} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-950 dark:text-white">
                          {item.widget.floatingTitle}
                        </p>
                        <p className={cn('text-[11px]', muted)}>
                          {item.widget.floatingSub}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1.5 border-t border-zinc-100 pt-2.5 dark:border-zinc-700/70">
                      {item.widget.floatingItems.map((fItem) => (
                        <li
                          key={fItem}
                          className="flex items-center gap-2 text-[11px] font-medium text-zinc-700 dark:text-zinc-200"
                        >
                          <SolidCheckCircleIcon
                            size={13}
                            className="shrink-0 text-emerald-600 dark:text-emerald-400"
                          />
                          <span className="truncate">{fItem}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      to="/auth?tab=student-register"
                      className="mt-3 flex w-full items-center justify-center rounded-full bg-zinc-950 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
                    >
                      {item.widget.floatingCta}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Section 3: Technical Bento & Integrations (Reference 5 style)      */
/* ------------------------------------------------------------------ */

const profileLinks = {
  google: '',
  facebook: '',
  instagram: '',
  github: '',
  linkedin: '',
  youtube: '',
};

const outerOrbitApps = [
  { id: 'hubspot', label: 'HubSpot', url: 'https://www.hubspot.com/' },
  { id: 'shopify', label: 'Shopify', url: 'https://www.shopify.com/' },
  { id: 'whatsapp', label: 'WhatsApp', url: 'https://www.whatsapp.com/' },
  { id: 'sheets', label: 'Google Sheets', url: 'https://sheets.google.com/' },
  { id: 'wordpress', label: 'WordPress', url: 'https://wordpress.org/' },
  { id: 'telegram', label: 'Telegram', url: 'https://telegram.org/' },
  { id: 'calendar', label: 'Google Calendar', url: 'https://calendar.google.com/' },
  { id: 'airtable', label: 'Airtable', url: 'https://airtable.com/' },
  { id: 'stripe', label: 'Stripe', url: 'https://stripe.com/' },
  { id: 'gmail', label: 'Gmail', url: 'https://mail.google.com/' },
];

const innerOrbitApps = [
  { id: 'perplexity', label: 'Perplexity', url: 'https://www.perplexity.ai/' },
  { id: 'n8n', label: 'n8n', url: 'https://n8n.io/' },
  { id: 'openai', label: 'OpenAI', url: 'https://openai.com/' },
  { id: 'claude', label: 'Claude', url: 'https://claude.ai/' },
  { id: 'google', label: 'Google', url: 'https://www.google.com/' },
  { id: 'notion', label: 'Notion', url: 'https://www.notion.com/' },
];

const socialApps = [
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/' },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
  { id: 'github', label: 'GitHub', url: 'https://github.com/' },
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/' },
];

const orbitMotion = `
  @keyframes rf-orbit-turn {
    from { rotate: 0deg; }
    to { rotate: 360deg; }
  }

  @media (prefers-reduced-motion: no-preference) {
    .rf-orbit-ring,
    .rf-orbit-logo {
      animation: rf-orbit-turn var(--orbit-duration) linear infinite;
    }
    .rf-orbit-ring[data-direction="clockwise"] .rf-orbit-logo,
    .rf-orbit-ring[data-direction="anticlockwise"] {
      animation-direction: reverse;
    }
    .rf-orbit-ring[data-direction="anticlockwise"] .rf-orbit-logo {
      animation-direction: normal;
    }
    .rf-orbit:focus-within .rf-orbit-ring,
    .rf-orbit:focus-within .rf-orbit-logo,
    .rf-orbit[data-paused="true"] .rf-orbit-ring,
    .rf-orbit[data-paused="true"] .rf-orbit-logo {
      animation-play-state: paused;
    }
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .rf-orbit-ring:has(.rf-orbit-logo:hover),
    .rf-orbit-ring:has(.rf-orbit-logo:hover) .rf-orbit-logo {
      animation-play-state: paused;
    }
  }
`;

function AppLogo({ app }) {
  const [imageFailed, setImageFailed] = useState(false);
  const domain = new URL(app.url).hostname;

  return imageFailed ? (
    <span aria-hidden="true" className="text-sm font-bold text-zinc-700">
      {app.label[0]}
    </span>
  ) : (
    <img
      alt=""
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
      className="h-[54%] w-[54%] object-contain"
      draggable={false}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

function AppOrbitRing({ apps, radius, startAngle, duration, direction, logoSize }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-zinc-300/55 dark:border-zinc-700"
        style={{ width: `${radius * 2}%` }}
      />
      <div
        className="rf-orbit-ring pointer-events-none absolute inset-0 origin-center"
        data-direction={direction}
        style={{ '--orbit-duration': duration }}
      >
        {apps.map((app, index) => {
          const angle = (startAngle + 360 * index / apps.length) * Math.PI / 180;

          return (
            <div
              key={app.id}
              className="absolute aspect-square"
              style={{
                left: `${50 + radius * Math.cos(angle)}%`,
                top: `${50 + radius * Math.sin(angle)}%`,
                width: logoSize,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <a
                href={profileLinks[app.id] || app.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${app.label} (new tab)`}
                title={app.label}
                className="rf-orbit-logo pointer-events-auto grid h-full w-full origin-center place-items-center rounded-full border border-zinc-200/80 bg-white shadow-[0_5px_14px_rgba(24,24,27,0.07)] hover:border-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
              >
                <AppLogo app={app} />
              </a>
            </div>
          );
        })}
      </div>
    </>
  );
}

function WorkspaceOrbit() {
  const [paused, setPaused] = useState(false);

  return (
    <Section id="workspace">
      <div className="rounded-[28px] border border-zinc-200/90 bg-[#f7f6fb] px-4 pb-7 pt-7 dark:border-zinc-800 dark:bg-[#15141d] sm:rounded-[34px] sm:px-10 sm:pt-10">
        <SectionHeading
          eyebrow="ResearchFlow workspace"
          icon={SolidLayersIcon}
          title="Your workspace and"
          italicAccent="everyday apps."
          description="Open an app directly from either orbit."
        />
        <style>{orbitMotion}</style>
        <div
          role="group"
          aria-label="App shortcuts"
          data-paused={paused}
          className="rf-orbit relative isolate mx-auto aspect-square w-full max-w-[46rem]"
        >
          <AppOrbitRing apps={outerOrbitApps} radius={40} startAngle={-81} duration="42s" direction="clockwise" logoSize="8.5%" />
          <AppOrbitRing apps={innerOrbitApps} radius={25.5} startAngle={-112} duration="34s" direction="anticlockwise" logoSize="9.5%" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 grid aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-violet-950 text-white shadow-[0_12px_45px_rgba(99,66,210,0.35)]"
          >
            <SolidGraduationIcon className="h-[52%] w-[52%]" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((isPaused) => !isPaused)}
            className={cn(secondaryPillButton, 'motion-reduce:hidden')}
          >
            {paused ? 'Play orbit' : 'Pause orbit'}
          </button>
          {socialApps.map((app) => (
            <a
              key={app.id}
              href={profileLinks[app.id] || app.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${app.label} (new tab)`}
              title={app.label}
              className="grid h-11 w-11 place-items-center rounded-full border border-zinc-200 bg-white hover:border-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-600"
            >
              <AppLogo app={app} />
            </a>
          ))}
        </div>
      </div>
    </Section>
  );
}

function PlatformBento() {
  const [codeTab, setCodeTab] = useState('Submission webhook');

  const snippets = {
    'Submission webhook': `// Verified submission & instant supervisor alert
const packet = await submissions.lock({
  projectId: "RF-2026-CSE08",
  milestone: "Final Thesis v3.0",
});

// Role-aware check before notifying supervisor
if (!packet.verifyChecksum()) return;

await notify.supervisor(packet.supervisorId, {
  status: "UNDER_REVIEW",
  version: "v3.0",
});`,
    'Cohort rules': `// Publish submission group for CSE Semester 8
const group = await cohorts.publish({
  academicYear: "2025-26",
  branch: "CSE",
  semester: 8,
  deadline: "2026-04-15T23:59:00+05:30",
});

// Enrol active project teams automatically
await group.syncTeams({ notifyLeads: true });`,
    'Meeting notes': `// Record supervision note with follow-up date
await meetings.recordNote({
  meetingId: "MTG-904",
  summary: "Approved architecture & ablation plan",
  nextSteps: ["Upload Chapter 4 draft", "Run benchmark"],
  followUpDate: "2026-04-22",
});`,
  };

  return (
    <Section id="platform">
      <div className="grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Dark Terminal Code Card + Floating Confirmation Badge */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {Object.keys(snippets).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCodeTab(tab)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  codeTab === tab
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div
            style={grainBg}
            className="relative flex-1 rounded-[24px] border border-zinc-200 bg-gradient-to-br from-[#F3E6D8] via-[#ECEAE6] to-[#DCE4EE] p-5 dark:border-zinc-700/70 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-800 sm:p-6"
          >
            {/* Dark Code Window */}
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#141519] p-4 text-left shadow-xl sm:p-5">
              <div className="mb-3.5 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                <span className="ml-2 font-mono text-[11px] text-zinc-400">
                  workflow.ts
                </span>
              </div>
              <pre className="overflow-x-auto font-mono text-xs leading-6 text-zinc-200">
                <code>{snippets[codeTab]}</code>
              </pre>
            </div>

            {/* Overlapping Floating Status Card */}
            <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:ml-auto sm:-mt-6 sm:max-w-xs">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950 dark:text-indigo-400">
                  <SolidCheckIcon size={13} />
                </span>
                <div>
                  <p className="text-sm font-bold text-zinc-950 dark:text-white">
                    Submission verified, supervisor alerted
                  </p>
                  <p className={cn('mt-1 text-xs leading-5', muted)}>
                    Checksum locked and instant review notification dispatched
                    with zero manual follow-up.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Structured Spec & Included Capabilities Card */}
        <div className={cn(card, 'flex flex-col justify-between p-6 sm:p-8 lg:col-span-7')}>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              Plugs into the academic tools you run on
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {[
                {
                  dot: 'bg-zinc-400',
                  title: 'Document formats',
                  sub: 'PDF, DOCX, PPTX, XLSX, ZIP, PNG',
                },
                {
                  dot: 'bg-[#4F46E5]',
                  title: 'Review decisions',
                  sub: 'Approve, Request Changes, Reject',
                },
                {
                  dot: 'bg-[#4F46E5]',
                  title: 'Supervision & alerts',
                  sub: 'In-app threads, email alerts, RSVP links',
                },
                {
                  dot: 'bg-zinc-400',
                  title: 'Cohort governance',
                  sub: 'Academic year, branch, semester & locks',
                },
                {
                  dot: 'bg-zinc-400',
                  title: 'Version control',
                  sub: 'Immutable file snapshots per milestone',
                },
                {
                  dot: 'bg-zinc-400',
                  title: 'Meeting formats',
                  sub: 'Google Meet, Zoom, or campus room',
                },
                {
                  dot: 'bg-zinc-400',
                  title: 'Identity & access',
                  sub: 'Student, Team Lead & Faculty roles',
                },
                {
                  dot: 'bg-zinc-400',
                  title: 'Evaluation exports',
                  sub: 'Structured project & review history',
                },
              ].map((spec) => (
                <div key={spec.title} className="flex items-start gap-2.5">
                  <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', spec.dot)} />
                  <div>
                    <p
                      className={cn(
                        'text-sm font-bold',
                        spec.dot === 'bg-[#4F46E5]'
                          ? 'text-[#4F46E5] dark:text-indigo-400'
                          : 'text-zinc-950 dark:text-white',
                      )}
                    >
                      {spec.title}
                    </p>
                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>{spec.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-700/70">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              Included in every workspace
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {[
                'Role-based workspace permissions',
                'Complete revision & audit logs',
                'Invite-only team isolation',
                'Unlimited versioned file uploads',
                'Direct student-faculty messaging',
                'Supervision notes & follow-up dates',
                'Cohort deadline enforcement',
                'Mobile-ready responsive workspace',
              ].map((inc) => (
                <div
                  key={inc}
                  className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                >
                  <SolidCheckIcon
                    size={14}
                    className="shrink-0 text-[#4F46E5] dark:text-indigo-400"
                  />
                  <span>{inc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ Accordion Item                                                 */
/* ------------------------------------------------------------------ */

function FaqItem({ q, a, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-zinc-200 py-5 dark:border-zinc-800">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left focus-visible:outline-none"
      >
        <span className="text-sm font-bold text-zinc-950 dark:text-white sm:text-base">{q}</span>
        <span
          className={cn(
            'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors',
            open
              ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
              : 'border-[#E0E1E3] bg-[#F1F1F2] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
          )}
        >
          {open ? <SolidMinusIcon size={14} /> : <SolidPlusIcon size={14} />}
        </span>
      </button>
      <div
        className={cn(
          'grid transition-all duration-300',
          open ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <p className={cn('text-sm leading-6', muted)}>{a}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main Landing Page                                                  */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-950 antialiased dark:bg-zinc-900 dark:text-white">
      <PublicHeader />

      <main>
        {/* ============== Hero ============== */}
        <section className="border-b border-zinc-200 bg-white py-12 dark:border-zinc-800 dark:bg-zinc-900 sm:py-20 lg:py-24">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:gap-12 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10">
            <div className="min-w-0 lg:col-span-6">
              <StatusPill
                icon={SolidGraduationIcon}
                tone="indigo"
                label="Academic project & research platform"
              />

              <h1 className="mt-5 text-3xl font-bold leading-[1.12] tracking-tight text-zinc-950 dark:text-white sm:text-5xl lg:text-[3.35rem]">
                Plan, collaborate and review academic projects{' '}
                <span className="font-serif font-normal italic text-zinc-800 dark:text-zinc-200">
                  in one place.
                </span>
              </h1>

              <p className={cn('mt-4 max-w-xl text-sm leading-6 sm:text-base sm:leading-7', muted)}>
                ResearchFlow connects milestones, team work, versioned files and
                structured faculty review — so students, leads and supervisors
                stay aligned from first proposal to final approval.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/auth?tab=student-register" className={primaryBlackButton}>
                  <span>Get started</span>
                  <SolidArrowRightIcon size={16} />
                </Link>
                <a href="#modules" className={secondaryPillButton}>
                  <span>Explore architecture</span>
                  <SolidArrowUpRightIcon size={15} />
                </a>
              </div>

              <div className="mt-8 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                <div className="flex flex-wrap gap-2">
                  {trustItems.map(({ icon: ItemIcon, label }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:border-zinc-700/70 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      <ItemIcon size={14} className="text-zinc-500 dark:text-zinc-400" />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <HeroWorkspaceDeck />
          </div>
        </section>

        {/* ============== Interactive Numbered Architecture (Ref 1) ============== */}
        <ArchitectureShowcase />

        {/* ============== Sticky Scroll-Stacking Role Cards (Ref 2, 3, 4) ============== */}
        <StackingRoleCards />
        <WorkspaceOrbit />

        {/* ============== Technical Bento & Integrations (Ref 5) ============== */}
        <PlatformBento />

        {/* ============== Workflow Steps ============== */}
        <Section id="workflow" mutedBg>
          <SectionHeading
            eyebrow="Step-by-step lifecycle"
            icon={SolidChecklistIcon}
            title="From first idea to"
            italicAccent="final approval"
            description="Follow a structured process that connects planning, teamwork, documentation and academic evaluation."
          />

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map(({ icon: StepIcon, title, description }, index) => (
              <li key={title} className={cn(card, 'flex h-full min-w-0 flex-col p-5')}>
                <div className="flex items-center justify-between gap-3">
                  <span className={cn(iconBox, 'h-10 w-10')}>
                    <StepIcon size={18} />
                  </span>
                  <span className="rounded-full bg-zinc-100 px-3 py-1 font-mono text-xs font-bold tabular-nums text-zinc-700 dark:bg-zinc-700/80 dark:text-zinc-200">
                    0{index + 1} / 0{steps.length}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                  {title}
                </h3>
                <p className={cn('mt-2 flex-1 text-sm leading-6', muted)}>{description}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* ============== Review Pipeline ============== */}
        <Section>
          <SectionHeading
            eyebrow="Transparent evaluation"
            icon={SolidShieldCheckIcon}
            title="Every submission has a"
            italicAccent="clear status"
            description="Students always know where their work stands, and supervisors always know what needs attention next."
          />

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {reviewStages.map((stage, index) => (
              <li key={stage.title} className={cn(card, 'flex h-full min-w-0 flex-col p-4 sm:p-5')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 font-mono text-xs font-bold tabular-nums text-white dark:bg-zinc-100 dark:text-zinc-950">
                    0{index + 1}
                  </span>
                  <StatusPill icon={stage.icon} tone={stage.tone} label={stage.title} />
                </div>
                <p className={cn('mt-3.5 flex-1 text-xs leading-5', muted)}>{stage.description}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* ============== Permission Matrix ============== */}
        <Section mutedBg>
          <SectionHeading
            eyebrow="Role-aware governance"
            icon={SolidSupervisorIcon}
            title="Clear permissions for"
            italicAccent="every role"
            description="Each role gets the tools it needs and nothing it does not, so responsibilities stay clear."
          />

          <div className={cn(card, 'mt-10 overflow-x-auto')}>
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80 dark:border-zinc-700/60 dark:bg-zinc-900/50">
                  <th className="px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Capability
                  </th>
                  {[
                    { label: 'Student', icon: SolidGraduationIcon },
                    { label: 'Team lead', icon: SolidGroupsIcon },
                    { label: 'Faculty', icon: SolidSupervisorIcon },
                  ].map(({ label, icon: ColIcon }) => (
                    <th key={label} className="px-5 py-3.5 text-center">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        <ColIcon size={14} className="text-zinc-500 dark:text-zinc-400" />
                        {label}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
                {matrix.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-5 py-3.5 font-medium text-zinc-800 dark:text-zinc-200">
                      {row.feature}
                    </td>
                    {[row.student, row.lead, row.faculty].map((allowed, index) => (
                      <td key={index} className="px-5 py-3.5 text-center">
                        {allowed ? (
                          <span className="mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                            <SolidCheckIcon size={13} aria-label="Included" />
                          </span>
                        ) : (
                          <SolidMinusIcon
                            size={14}
                            className="mx-auto text-zinc-300 dark:text-zinc-600"
                            aria-label="Not included"
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* ============== FAQ ============== */}
        <section
          id="faq"
          className="scroll-mt-24 border-b border-zinc-200 py-14 dark:border-zinc-800 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-8 lg:px-10">
            <SectionHeading
              align="center"
              eyebrow="FAQ"
              icon={SolidMessageIcon}
              title="Questions,"
              italicAccent="answered"
              description="Everything you need to know before getting started."
            />
            <div className="mt-10 border-t border-zinc-200 dark:border-zinc-800">
              {faqs.map((faq, index) => (
                <FaqItem key={faq.q} q={faq.q} a={faq.a} defaultOpen={index === 0} />
              ))}
            </div>
          </div>
        </section>

        {/* ============== Final CTA ============== */}
        <section className="px-4 py-14 sm:px-8 sm:py-20 lg:px-10">
          <div
            style={grainBg}
            className="mx-auto max-w-7xl rounded-[28px] border border-zinc-200/90 bg-gradient-to-br from-[#F3E6D8] via-[#F2EFEA] to-[#DCE4EE] px-5 py-12 text-center shadow-sm dark:border-zinc-700/70 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-800 sm:rounded-[34px] sm:px-12 sm:py-16"
          >
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
              <SolidGraduationIcon size={26} />
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              Give your research a{' '}
              <span className="font-serif font-normal italic">clearer direction.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-700 dark:text-zinc-300 sm:text-base">
              Organise your work, coordinate your team and keep academic project
              activities connected in one place.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/auth?tab=student-register" className={primaryBlackButton}>
                <span>Create an account</span>
                <SolidArrowRightIcon size={16} />
              </Link>
              <Link
                to="/auth?tab=student-login"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-900/15 bg-white/85 px-5 text-sm font-semibold text-zinc-900 backdrop-blur-xs transition hover:bg-white dark:border-white/15 dark:bg-zinc-900/80 dark:text-white"
              >
                <span>Sign in</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
