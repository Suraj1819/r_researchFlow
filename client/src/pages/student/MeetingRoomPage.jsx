import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../../features/auth/AuthContext';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import StudentGroupBreadcrumb from '../student/StudentGroupBreadcrumb';
import {
  root,
  muted,
  getResponse,
} from './MeetingRoomShared';

/* ------------------------------------------------------------------ */
/* Solid Icons (professional, consistent stroke)                       */
/* ------------------------------------------------------------------ */

function Icon({ children, size = 16, className, ...props }) {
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
      {children}
    </svg>
  );
}

const AlertCircle = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
    />
  </Icon>
);

const ArrowLeft = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z"
    />
  </Icon>
);

const ArrowRight = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z"
    />
  </Icon>
);

const BellRing = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M12 2a2 2 0 0 1 2 2v.3a6 6 0 0 1 4 5.7v4l2 3H4l2-3v-4a6 6 0 0 1 4-5.7V4a2 2 0 0 1 2-2Zm-3 17h6a3 3 0 0 1-6 0ZM5 4 7 5a9 9 0 0 0-3 6H2a11 11 0 0 1 3-7Zm14 0a11 11 0 0 1 3 7h-2a9 9 0 0 0-3-6Z"
    />
  </Icon>
);

const CalendarClock = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M4 4h3V2h2v2h6V2h2v2h3a2 2 0 0 1 2 2v5a7 7 0 0 0-9 10H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 4v2h16V8Zm15 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-.7 2v3.5l2.4 1.5.7-1.1-1.8-1.1V15Z"
    />
  </Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z"
    />
  </Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z"
    />
  </Icon>
);

const Clock3 = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z"
    />
  </Icon>
);

const Filter = (p) => (
  <Icon {...p}>
    <path d="M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z" />
  </Icon>
);

const Flag = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M3 2h2v2h16l-3 5 3 5H5v8H3Z" />
  </Icon>
);

const LayoutGrid = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z"
    />
  </Icon>
);

const List = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z"
    />
  </Icon>
);

const Loader2 = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z"
    />
  </Icon>
);

const LockKeyhole = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z"
    />
  </Icon>
);

const PieChart = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M11 2v11h11A10 10 0 1 1 11 2Zm2 0a10 10 0 0 1 9 9h-9Z"
    />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}>
    <path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" />
  </Icon>
);

const Search = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z"
    />
  </Icon>
);

const UserRound = (p) => (
  <Icon {...p}>
    <path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" />
  </Icon>
);

const Video = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M4 5h12a2 2 0 0 1 2 2v3l4-3v10l-4-3v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
    />
  </Icon>
);

const XCircle = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8.5 7 12 10.5 15.5 7 17 8.5 13.5 12l3.5 3.5-1.5 1.5-3.5-3.5L8.5 17 7 15.5l3.5-3.5L7 8.5Z"
    />
  </Icon>
);

const MeetingCodeIcon = ({ size = 16, className }) => (
  <Icon size={size} className={className}>
    <path d="M9 2h2l-1.1 6h5L16 2h2l-1.1 6H21v2h-4.5l-.7 4H20v2h-4.5l-1.1 6h-2l1.1-6h-5l-1.1 6h-2l1.1-6H2v-2h4.9l.7-4H3V8h5zM9.5 10l-.7 4h5l.7-4z" />
  </Icon>
);

const CopyMeetingIcon = ({ size = 16, className }) => (
  <Icon size={size} className={className}>
    <path d="M8 3h11a2 2 0 0 1 2 2v12h-2V5H8V3ZM3 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z" />
  </Icon>
);

/* ------------------------------------------------------------------ */
/* Design Tokens                                                      */
/* ------------------------------------------------------------------ */

const pageStyles = `
  .meeting-room-page {
    box-sizing: border-box;
    container: meeting-room / inline-size;
    padding-block-start: 0.25rem;
    padding-inline: clamp(0.35rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
    min-inline-size: 0;
    max-inline-size: 100%;
    overflow-x: clip;
  }
  .meeting-invitation-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  @container meeting-room (min-width: 40rem) {
    .meeting-invitation-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @container meeting-room (min-width: 57rem) {
    .meeting-invitation-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  .meeting-metrics { display: none; }
  .meeting-metric-scroll {
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
    padding-block: 0.25rem;
  }
  .meeting-metric-scroll::-webkit-scrollbar { display: none; }
  .meeting-room-page .meeting-metric-cell button,
  .meeting-room-page .meeting-metric-cell button:is(:hover, :active, [aria-pressed="true"]) {
    background: transparent;
    box-shadow: none;
  }
  .meeting-room-page .meeting-schedule-link { display: none; }
  @media (min-width: 1024px) {
    .meeting-room-page .meeting-schedule-link { display: inline-flex; }
  }
  .meeting-metric-track {
    display: grid;
    grid-template-columns: repeat(5, minmax(max-content, 1fr));
    min-inline-size: 100%;
    inline-size: max-content;
  }
  .meeting-room-page .meeting-metric-cell + .meeting-metric-cell {
    border-inline-start: 1px solid #e4e4e7;
  }
  .dark .meeting-room-page .meeting-metric-cell + .meeting-metric-cell {
    border-inline-start-color: #3f3f46;
  }
  .meeting-desktop-overview { display: none; }
  @media (min-width: 1024px) {
    .meeting-metrics, .meeting-desktop-overview { display: block; }
  }
  .meeting-overview-grid { display: grid; grid-template-columns: minmax(0, 1fr); }
  @container meeting-room (min-width: 55rem) {
    .meeting-overview-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  .meeting-schedule-pair { align-items: stretch; }
  .meeting-schedule-pair > section { min-inline-size: 0; }
  .meeting-schedule-pair .meeting-schedule-header {
    min-block-size: 68px;
    align-items: center;
  }
  .meeting-list-row { display: flex; flex-direction: column; }
  .meeting-calendar-days { grid-template-columns: repeat(7, minmax(0, 1fr)); }
  .meeting-join-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: end;
  }
  .meeting-join-facts {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .meeting-join-fact {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.45fr);
    align-items: center;
    gap: 0.75rem;
    padding: 0.65rem 0;
    border-bottom: 1px solid #e4e4e7;
  }
  .meeting-join-fact:last-child { border-bottom: 0; }
  .dark .meeting-join-fact { border-color: #3f3f46; }
  @container meeting-room (min-width: 30rem) {
    .meeting-join-form { grid-template-columns: minmax(0, 1fr) auto; }
  }
  @container meeting-room (min-width: 45rem) {
    .meeting-join-facts { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .meeting-join-fact {
      display: flex;
      align-items: flex-start;
      flex-direction: column;
      gap: 0.45rem;
      padding: 0.35rem 1rem;
      border-bottom: 0;
    }
    .meeting-join-fact dd { text-align: start; }
    .meeting-join-fact:first-child { padding-inline-start: 0; }
    .meeting-join-fact + .meeting-join-fact { border-inline-start: 1px solid #e4e4e7; }
    .dark .meeting-join-fact + .meeting-join-fact { border-color: #3f3f46; }
  }
  @container meeting-room (min-width: 65rem) {
    .meeting-join-controls {
      display: grid;
      grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.35fr);
      align-items: end;
      gap: 1.5rem;
    }
  }
  @container meeting-room (max-width: 24rem) {
    .meeting-room-page .meeting-row-actions { grid-template-columns: minmax(0, 1fr); }
    .meeting-room-page .meeting-row-actions > * { grid-column: auto; }
  }
  .meeting-room-page :is(button, a) { -webkit-tap-highlight-color: transparent; }
  .meeting-room-page :is(button, a, input, select):focus:not(:focus-visible) { outline: none; box-shadow: none; }
  @media (max-width: 639px) {
    .meeting-room-page { padding-inline: 0.4rem; }
    .meeting-room-page #meeting-filter-grid { padding: 0.875rem; }
  }
  .meeting-room-page .meeting-search-input,
  .meeting-room-page .meeting-search-input:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }
  .meeting-room-page :is(a, button, input:not(.meeting-search-input), select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const card =
  'min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[32px]';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-center text-sm font-semibold leading-snug touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150';

const primary = cn(
  buttonBase,
  'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]',
);

const secondary = cn(
  buttonBase,
  'border-zinc-200/90 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
);

const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const selectedSurface =
  'border-zinc-400 text-zinc-900 dark:border-zinc-500 dark:text-white';

const iconTone = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  violet: 'text-violet-600 dark:text-violet-400',
  red: 'text-rose-600 dark:text-rose-400',
  rose: 'text-rose-600 dark:text-rose-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
  neutral: 'text-zinc-600 dark:text-zinc-300',
};

/* ------------------------------------------------------------------ */
/* Shared Components                                                  */
/* ------------------------------------------------------------------ */

function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
  icon: IconComp,
  tone = 'violet',
  id,
  labelId,
  headerClassName = '',
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelId}
      className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}
    >
      <div
        className={cn(
          'flex flex-wrap items-start justify-between gap-2 border-b border-zinc-100 bg-white px-3.5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900 sm:gap-3 sm:px-5 sm:py-4',
          headerClassName,
        )}
      >
        <div className="flex min-w-0 items-start gap-3">
          {IconComp && (
            <span
              className={cn(
                iconBox,
                'h-9 w-9 sm:h-10 sm:w-10',
                iconTone[tone],
              )}
            >
              <IconComp size={17} aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <h2
              id={labelId}
              tabIndex={-1}
              className={cn('text-sm sm:text-base', heading)}
            >
              {title}
            </h2>
            {description && (
              <p
                className={cn(
                  'mt-0.5 text-[11px] leading-4 sm:text-[13px] sm:leading-5',
                  muted,
                )}
              >
                {description}
              </p>
            )}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="flex-1 p-3.5 sm:p-5">{children}</div>
    </section>
  );
}

const filters = [
  ['all', 'All meetings'],
  ['scheduled', 'Scheduled'],
  ['pending', 'Awaiting response'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
];

const defaultFilters = {
  search: '',
  status: 'all',
  mode: 'all',
  date: 'any',
  day: '',
  order: 'upcoming',
};

const filterOptions = {
  status: filters,
  mode: [
    ['all', 'All formats'],
    ['online', 'Online'],
    ['in_person', 'In person'],
  ],
  date: [
    ['any', 'Any date'],
    ['today', 'Today'],
    ['week', 'Next 7 days'],
    ['past', 'Past meetings'],
  ],
  order: [
    ['upcoming', 'Upcoming first'],
    ['newest', 'Latest meeting date'],
    ['oldest', 'Earliest meeting date'],
    ['title', 'Title A–Z'],
  ],
};

const summaryCards = [
  {
    status: 'all',
    label: 'All meetings',
    hint: 'Every invitation',
    icon: CalendarDays,
    tone: 'violet',
  },
  {
    status: 'scheduled',
    label: 'Scheduled',
    hint: 'Upcoming sessions',
    icon: Video,
    tone: 'sky',
  },
  {
    status: 'pending',
    label: 'Awaiting',
    hint: 'Needs your response',
    icon: Clock3,
    tone: 'amber',
  },
  {
    status: 'completed',
    label: 'Completed',
    hint: 'Finished meetings',
    icon: CheckCircle2,
    tone: 'emerald',
  },
  {
    status: 'cancelled',
    label: 'Cancelled',
    hint: 'Called off',
    icon: XCircle,
    tone: 'red',
  },
];

const BAR_BY_STATUS = {
  scheduled: 'bg-sky-500 dark:bg-sky-400',
  completed: 'bg-emerald-500 dark:bg-emerald-400',
  cancelled: 'bg-rose-500 dark:bg-rose-400',
};

/* ------------------------------------------------------------------ */
/* Date + filter helpers                                              */
/* ------------------------------------------------------------------ */

function localDateString(date) {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return parts.map((part) => String(part).padStart(2, '0')).join('-');
}

function meetingDateTime(meeting) {
  return `${meeting.meeting_date || '9999-12-31'}T${meeting.start_time?.slice(0, 5) || '00:00'}`;
}

function meetingEndTime(meeting) {
  return `${meeting.meeting_date || ''}T${(meeting.end_time || meeting.start_time)?.slice(0, 5) || '00:00'}`;
}

function getMeetingCounts(meetings, studentId) {
  return meetings.reduce(
    (counts, meeting) => {
      counts.all += 1;
      if (Object.hasOwn(counts, meeting.status)) counts[meeting.status] += 1;
      if (
        meeting.status === 'scheduled' &&
        getResponse(meeting, studentId) === 'pending'
      ) {
        counts.pending += 1;
      }
      const response = getResponse(meeting, studentId);
      if (response === 'accepted') counts.accepted += 1;
      if (response === 'declined') counts.declined += 1;
      if (meeting.mentor_name?.trim()) counts.assigned += 1;
      return counts;
    },
    {
      all: 0,
      scheduled: 0,
      completed: 0,
      cancelled: 0,
      pending: 0,
      accepted: 0,
      declined: 0,
      assigned: 0,
    },
  );
}

function filterMeetings(
  meetings,
  { search, status, mode, date, day: selectedDay, order },
  studentId,
  now,
) {
  const today = localDateString(now);
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const endOfWeek = localDateString(weekEnd);
  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);

  const inRange = (meeting) => {
    const day = meeting.meeting_date;
    if (selectedDay) return day === selectedDay;
    if (date === 'any') return true;
    if (!day) return false;
    if (date === 'today') return day === today;
    if (date === 'week') return day >= today && day <= endOfWeek;
    return day < today;
  };

  const matchesStatus = (meeting) => {
    if (status === 'all') return true;
    if (status === 'pending')
      return (
        meeting.status === 'scheduled' &&
        getResponse(meeting, studentId) === 'pending'
      );
    return meeting.status === status;
  };

  const upcoming = (meeting) =>
    Boolean(meeting.meeting_date) &&
    meeting.status === 'scheduled' &&
    meetingEndTime(meeting) >=
      `${today}T${now.toTimeString().slice(0, 5)}`;

  return meetings
    .filter((meeting) => {
      const text = [
        meeting.title,
        ...(getResponse(meeting, studentId) === 'accepted'
          ? [meeting.agenda, meeting.location]
          : []),
        meeting.meeting_code,
        meeting.meeting_date,
        meeting.mentor_name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return (
        matchesStatus(meeting) &&
        (mode === 'all' || meeting.meeting_mode === mode) &&
        inRange(meeting) &&
        terms.every((word) => text.includes(word))
      );
    })
    .sort((a, b) => {
      const time = meetingDateTime(a).localeCompare(meetingDateTime(b));
      if (order === 'title')
        return (a.title || '').localeCompare(b.title || '') || time;
      if (order === 'oldest') return time;
      if (order === 'newest') return -time;
      const aUpcoming = upcoming(a);
      const bUpcoming = upcoming(b);
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      return aUpcoming ? time : -time;
    });
}

/* ------------------------------------------------------------------ */
/* Small visuals                                                      */
/* ------------------------------------------------------------------ */

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.min(100, Math.max(0, percent));
  const offset = circumference - (safe / 100) * circumference;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Accepted invitations"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-emerald-100 dark:stroke-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-emerald-400"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">
        {safe}%
      </span>
    </div>
  );
}

function SegmentedBar({ segments, total }) {
  const visible = segments.filter((item) => item.count > 0);
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
      <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
        {segments.map((item) => (
          <li
            key={item.key}
            className="flex min-w-0 items-center justify-between gap-2"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span
                className={cn('h-2 w-2 shrink-0 rounded-full', item.bar)}
              />
              <span className={cn('break-words', muted)}>{item.label}</span>
            </span>
            <span className="font-semibold tabular-nums text-zinc-900 dark:text-white">
              {item.count}
            </span>
          </li>
        ))}
      </ul>
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-zinc-200/90 dark:bg-white/10"
        role="img"
        aria-label={segments
          .map((item) => `${item.label}: ${item.count}`)
          .join(', ')}
      >
        {total > 0 &&
          visible.map((item) => (
            <div
              key={item.key}
              title={`${item.label}: ${item.count} (${Math.round((item.count / total) * 100)}%)`}
              className={cn(
                'h-full transition-[width] duration-500 motion-reduce:transition-none',
                item.bar,
              )}
              style={{ width: `${(item.count / total) * 100}%` }}
            />
          ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero + alert + counts                                              */
/* ------------------------------------------------------------------ */

function MeetingHero({ counts, ready, fetching, onRefresh, onJoin, joinOpen }) {
  const subtitle = !ready
    ? 'Loading your meetings…'
    : counts.pending > 0
      ? `${counts.pending} invitation${counts.pending === 1 ? '' : 's'} waiting for your response.`
      : counts.scheduled > 0
        ? `${counts.scheduled} scheduled meeting${counts.scheduled === 1 ? '' : 's'} ahead.`
        : 'No upcoming meetings right now.';

  return (
    <section className={cn(card, 'p-4 sm:px-5 sm:py-5')}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            className={cn(
              iconBox,
              'h-11 w-11 sm:h-12 sm:w-12',
              iconTone.violet,
            )}
          >
            <Video size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
              Meeting Room
            </h1>
            <p
              className={cn(
                'mt-0.5 text-xs leading-5 sm:mt-1 sm:text-sm',
                muted,
              )}
            >
              {subtitle}
            </p>
          </div>
        </div>
        <div className="grid w-full min-w-0 grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2 sm:ml-auto sm:w-auto">
          <button
            type="button"
            onClick={onJoin}
            aria-expanded={joinOpen}
            aria-controls="join-meeting-panel"
            className={cn(
              secondary,
              'w-full gap-1.5 px-2 text-xs leading-tight sm:px-4 sm:text-sm',
              joinOpen && selectedSurface,
            )}
          >
            <MeetingCodeIcon size={16} className={iconTone.violet} />
            <span className="min-w-0 text-center">Join by Meeting ID</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={fetching}
            className={cn(primary, 'w-full gap-1 px-2 text-xs sm:px-4 sm:text-sm')}
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
              className={fetching ? 'animate-spin' : ''}
            />
            <span>{fetching ? 'Refreshing…' : 'Refresh'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function PendingBanner({ count, onReview }) {
  if (!count) return null;
  return (
    <div
      className={cn(
        card,
        'flex flex-wrap items-center justify-between gap-2.5 border-amber-200/60 bg-amber-50/80 px-3.5 py-3 dark:border-amber-500/25 dark:bg-amber-500/10 sm:flex-nowrap sm:px-5 sm:py-3.5',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className={cn(iconBox, 'h-10 w-10', iconTone.amber)}
        >
          <BellRing size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">
            {count} invitation{count === 1 ? ' needs' : 's need'} your response
          </p>
          <p
            className={cn(
              'mt-0.5 hidden text-xs leading-5 sm:block',
              muted,
            )}
          >
            Accept to unlock the agenda, meeting link and participant list.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onReview}
        className={cn(
          secondary,
          'ml-auto min-h-9 shrink-0 border-amber-300/70 px-3.5 text-xs sm:text-sm dark:border-amber-500/30',
        )}
      >
        Review now
        <ArrowRight size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

function DashboardCounts({ counts, status, onChange, ready }) {
  return (
    <section className="meeting-metrics min-w-0" aria-label="Meeting summary">
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200/90 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div
          className="meeting-metric-scroll rounded-[inherit]"
          role="region"
          aria-label="Meeting status filters"
          tabIndex={0}
        >
          <div role="group" className="meeting-metric-track">
            {summaryCards.map(
              ({ status: id, label, hint, tone, icon: MetricIcon }) => {
                const selected = status === id;
                const value = ready ? counts[id] : '—';
                const filled = ready && counts[id] > 0;
                return (
                  <div key={id} className="meeting-metric-cell px-1.5">
                    <button
                      type="button"
                      aria-pressed={selected}
                      aria-controls="student-meeting-list"
                      onClick={() => onChange(id)}
                      title={hint}
                      className="flex min-h-11 w-full items-center gap-3 whitespace-nowrap rounded-full bg-transparent px-3 py-2.5 text-left hover:bg-transparent active:bg-transparent xl:px-4"
                    >
                      <MetricIcon
                        size={18}
                        className={
                          filled
                            ? iconTone[tone]
                            : 'text-zinc-400 dark:text-zinc-500'
                        }
                      />
                      <span
                        className={cn(
                          'text-sm font-medium',
                          filled
                            ? 'text-zinc-900 dark:text-zinc-100'
                            : muted,
                        )}
                      >
                        {label}
                      </span>
                      <span
                        className={cn(
                          'ml-auto text-right text-sm font-semibold tabular-nums xl:text-base',
                          filled
                            ? 'text-zinc-950 dark:text-white'
                            : muted,
                        )}
                      >
                        {value}
                      </span>
                    </button>
                  </div>
                );
              },
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MeetingOverview({ counts, ready, mentorNames }) {
  const total = counts.all;
  if (!ready || !total) return null;

  const acceptedRate = Math.round((counts.accepted / total) * 100);
  const schedule = [
    {
      key: 'scheduled',
      label: 'Scheduled',
      count: counts.scheduled,
      bar: BAR_BY_STATUS.scheduled,
    },
    {
      key: 'completed',
      label: 'Completed',
      count: counts.completed,
      bar: BAR_BY_STATUS.completed,
    },
    {
      key: 'cancelled',
      label: 'Cancelled',
      count: counts.cancelled,
      bar: BAR_BY_STATUS.cancelled,
    },
  ];
  const other =
    total - counts.scheduled - counts.completed - counts.cancelled;
  if (other > 0)
    schedule.push({
      key: 'other',
      label: 'Other',
      count: other,
      bar: 'bg-zinc-400',
    });
  const responses = [
    {
      key: 'accepted',
      label: 'Accepted',
      count: counts.accepted,
      bar: 'bg-emerald-600 dark:bg-emerald-400',
    },
    {
      key: 'declined',
      label: 'Declined',
      count: counts.declined,
      bar: 'bg-red-600 dark:bg-red-400',
    },
    {
      key: 'pending',
      label: 'Awaiting response',
      count: counts.pending,
      bar: 'bg-yellow-400 dark:bg-yellow-300',
    },
  ];
  const unanswered =
    total - counts.accepted - counts.declined - counts.pending;
  if (unanswered > 0)
    responses.push({
      key: 'unanswered',
      label: 'Closed without response',
      count: unanswered,
      bar: 'bg-zinc-400',
    });

  return (
    <SectionCard title="Meeting overview" icon={PieChart} tone="emerald">
      <div className="meeting-overview-grid min-w-0 gap-5">
        <div className="flex min-w-0 flex-col gap-3 px-1 py-1">
          <div className="flex min-h-[52px] items-center gap-3">
            <ProgressRing percent={acceptedRate} size={52} stroke={5} />
            <div>
              <h3 className={cn('text-sm', heading)}>Invitation responses</h3>
              <p className={cn('mt-0.5 text-xs tabular-nums', muted)}>
                {counts.accepted} of {total} accepted
              </p>
            </div>
          </div>
          <SegmentedBar segments={responses} total={total} />
        </div>
        <div className="flex min-w-0 flex-col gap-3 px-1 py-1">
          <div className="flex min-h-[52px] items-center gap-3">
            <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CalendarClock size={21} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className={cn('text-sm', heading)}>Meeting status</h3>
              <p className={cn('mt-0.5 text-xs tabular-nums', muted)}>
                {total} {total === 1 ? 'meeting' : 'meetings'} in total
              </p>
            </div>
          </div>
          <SegmentedBar segments={schedule} total={total} />
        </div>
        <div className="col-span-full min-w-0 space-y-2 border-t border-zinc-100 px-1 pt-3 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm', heading)}>
              <UserRound
                size={17}
                aria-hidden="true"
                className="text-indigo-600 dark:text-indigo-300"
              />
              Assigned meeting mentors
            </h3>
            <p className={cn('text-xs tabular-nums', muted)}>
              {counts.assigned
                ? `${counts.assigned} of ${total} meetings with a named mentor`
                : 'Name unavailable'}
            </p>
          </div>
          {mentorNames.length > 0 ? (
            <ul
              className="flex flex-wrap gap-2"
              aria-label="Meeting mentor names"
            >
              {mentorNames.map((name) => (
                <li
                  key={name}
                  className={cn(
                    iconTone.indigo,
                    'flex min-w-0 items-center gap-1.5 break-words rounded-full border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700',
                  )}
                >
                  <UserRound size={13} aria-hidden="true" className="shrink-0" />
                  <span className="min-w-0">{name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p
              className={cn(
                'rounded-xl bg-zinc-50 p-3 text-sm dark:bg-white/[0.04]',
                muted,
              )}
            >
              Mentor names are currently unavailable for these meetings.
            </p>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Week schedule                                                      */
/* ------------------------------------------------------------------ */

const weekdayFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
});

const monthFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
});

const fullDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function datePlusDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function WeekSchedule({ meetings, today, selectedDay, onSelect }) {
  const [offset, setOffset] = useState(0);
  const start = datePlusDays(
    today,
    offset * 7 - ((today.getDay() + 6) % 7),
  );
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = datePlusDays(start, index);
    const key = localDateString(date);
    const count = meetings.filter(
      (meeting) => meeting.meeting_date === key,
    ).length;
    return { key, date, count };
  });
  const dateRange = `${monthFormatter.format(days[0].date)} – ${monthFormatter.format(days[6].date)}`;
  const weekMeetings = meetings
    .filter((meeting) =>
      days.some((day) => day.key === meeting.meeting_date),
    )
    .sort((a, b) =>
      meetingDateTime(a).localeCompare(meetingDateTime(b)),
    );
  const navButton = cn(secondary, 'min-h-9 px-2.5');

  return (
    <SectionCard
      title="Weekly schedule"
      description={dateRange}
      icon={CalendarDays}
      tone="sky"
      labelId="meeting-week-heading"
      headerClassName="meeting-schedule-header"
      action={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={navButton}
            aria-label="Previous seven days"
            onClick={() => {
              setOffset((week) => week - 1);
              onSelect('', false);
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={navButton}
            onClick={() => {
              setOffset(0);
              onSelect('', false);
            }}
          >
            Today
          </button>
          <button
            type="button"
            className={navButton}
            aria-label="Next seven days"
            onClick={() => {
              setOffset((week) => week + 1);
              onSelect('', false);
            }}
          >
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      }
    >
      <div className="meeting-calendar-days grid gap-1.5 sm:gap-2">
        {days.map(({ key, date, count }) => {
          const selected = selectedDay === key;
          const isToday = key === localDateString(today);

          return (
            <button
              key={key}
              type="button"
              aria-controls="student-meeting-list"
              aria-pressed={selected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${fullDateFormatter.format(date)}, ${count} ${count === 1 ? 'meeting' : 'meetings'}`}
              onClick={() => onSelect(selected ? '' : key)}
              className={cn(
                'flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[18px] border px-0.5 py-2 text-center transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 sm:min-h-[68px] sm:gap-1 sm:rounded-[20px]',
                selected
                  ? 'border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-500/15 dark:text-sky-200'
                  : isToday
                    ? 'border-zinc-400 bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800'
                    : 'border-zinc-100 bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04]',
              )}
            >
              <span
                className={cn(
                  'text-[10px] font-medium uppercase sm:text-xs',
                  muted,
                )}
              >
                {weekdayFormatter.format(date)}
              </span>
              <span className="text-sm font-semibold tabular-nums sm:text-base">
                {date.getDate()}
              </span>
              <span
                className={cn(
                  'rounded-full px-1.5 text-[10px] font-semibold tabular-nums',
                  count > 0
                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                    : 'invisible',
                )}
              >
                {count || 0}
              </span>
            </button>
          );
        })}
      </div>
      <p className={cn('mt-2.5 text-xs', muted)}>
        {weekMeetings.length}{' '}
        {weekMeetings.length === 1 ? 'meeting' : 'meetings'} this week · Select
        a date to filter your meetings.
      </p>
      <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <h3 className={cn('mb-2 text-xs sm:text-sm', heading)}>
          This week&apos;s meetings
        </h3>
        {weekMeetings.length ? (
          <div className="max-h-44 space-y-1.5 overflow-y-auto">
            {weekMeetings.map((meeting) => (
              <Link
                key={meeting.id}
                to={`${root}/${encodeURIComponent(meeting.id)}`}
                className="flex min-w-0 items-center gap-2.5 rounded-[18px] border border-zinc-100 px-3 py-2.5 dark:border-zinc-800"
              >
                <span className={cn(iconBox, 'h-8 w-8', iconTone.sky)}>
                  <CalendarDays size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate text-sm', heading)}>
                    {meeting.title || 'Untitled meeting'}
                  </p>
                  <p className={cn('text-xs', muted)}>
                    {monthFormatter.format(
                      new Date(`${meeting.meeting_date}T00:00:00`),
                    )}
                    {meeting.start_time
                      ? ` · ${formatJoinMeetingTime(meeting.start_time)}`
                      : ''}
                  </p>
                </div>
                <MeetingStatusBadge value={meeting.status} />
                <ArrowRight size={14} className={muted} />
              </Link>
            ))}
          </div>
        ) : (
          <p className={cn('px-1 py-2 text-xs', muted)}>
            No meetings this week.
          </p>
        )}
      </div>
      {selectedDay && (
        <button
          type="button"
          className={cn(secondary, 'mt-2.5 min-h-9')}
          onClick={() => onSelect('')}
        >
          <XCircle size={15} aria-hidden="true" />
          Clear selected date
        </button>
      )}
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                              */
/* ------------------------------------------------------------------ */

const meetingBadgeStyles = {
  scheduled: {
    label: 'Scheduled',
    icon: CalendarClock,
    style:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    style:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    style:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
  },
  accepted: {
    label: 'Accepted',
    icon: CheckCircle2,
    style:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  pending: {
    label: 'Awaiting response',
    icon: Clock3,
    style:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  },
  declined: {
    label: 'Declined',
    icon: XCircle,
    style:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
  },
};

function MeetingStatusBadge({ value }) {
  const key = String(value || '').trim().toLowerCase();
  const item = meetingBadgeStyles[key] || {
    label: key ? key.replaceAll('_', ' ') : 'Not specified',
    icon: AlertCircle,
    style:
      'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
  };
  const BadgeIcon = item.icon;
  return (
    <span
      className={cn(
        'inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-left text-xs font-semibold leading-4',
        item.style,
      )}
    >
      <BadgeIcon size={13} />
      <span className="min-w-0 break-words capitalize">{item.label}</span>
    </span>
  );
}

function formatJoinMeetingDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : fullDateFormatter.format(date);
}

function formatJoinMeetingTime(value) {
  const match = /^(\d{2}):(\d{2})/.exec(String(value || ''));
  if (!match) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return '';
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? 'PM' : 'AM'}`;
}

function JoinMeetingResult({ meeting, studentId, code, onOpen }) {
  const response = getResponse(meeting, studentId);
  const isAccepted = response === 'accepted';
  const meetingCode = meeting.meeting_code || code;
  const [copyState, setCopyState] = useState('');
  const time = [meeting.start_time, meeting.end_time]
    .map(formatJoinMeetingTime)
    .filter(Boolean)
    .join(' – ');
  const mode =
    meeting.meeting_mode === 'online'
      ? 'Online'
      : meeting.meeting_mode === 'in_person'
        ? 'In person'
        : '';
  const facts = [
    {
      label: 'Mentor',
      value: meeting.mentor_name,
      icon: UserRound,
      tone: 'indigo',
    },
    {
      label: 'Date',
      value: formatJoinMeetingDate(meeting.meeting_date),
      icon: CalendarDays,
      tone: 'sky',
    },
    { label: 'Time', value: time, icon: Clock3, tone: 'amber' },
    {
      label: 'Format',
      value: mode,
      icon: mode === 'In person' ? Flag : Video,
      tone: 'violet',
    },
  ];
  const responseHelp = isAccepted
    ? 'You have accepted this invitation.'
    : response === 'declined'
      ? 'You have declined this invitation.'
      : 'Open the invitation to review and respond.';

  async function copyCode() {
    if (!meetingCode) return;
    try {
      await navigator.clipboard.writeText(meetingCode);
      setCopyState('Copied');
    } catch {
      setCopyState('Select the ID to copy manually');
    }
  }

  return (
    <article
      className="min-w-0 overflow-hidden rounded-[24px] border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
      aria-label="Meeting found"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={cn(iconBox, 'h-11 w-11', iconTone.violet)}>
            <Video size={20} />
          </span>
          <div className="min-w-0">
            <h3 className="break-words text-base font-bold leading-tight text-zinc-950 dark:text-white sm:text-lg">
              {meeting.title || 'Untitled meeting'}
            </h3>
            {meetingCode && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 dark:border-zinc-700">
                  <MeetingCodeIcon size={13} className={iconTone.violet} />
                  <span className="min-w-0 select-all break-all font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    {meetingCode}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label="Copy meeting ID"
                  title="Copy meeting ID"
                  onClick={copyCode}
                  className={cn(secondary, 'h-8 min-h-8 w-8 shrink-0 px-0')}
                >
                  {copyState === 'Copied' ? (
                    <CheckCircle2 size={14} className={iconTone.emerald} />
                  ) : (
                    <CopyMeetingIcon size={14} />
                  )}
                </button>
                <span
                  role="status"
                  className={cn(
                    'text-xs',
                    copyState === 'Copied' ? iconTone.emerald : muted,
                  )}
                >
                  {copyState}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-1.5 sm:justify-end">
          <MeetingStatusBadge value={meeting.status} />
          <MeetingStatusBadge value={response} />
        </div>
      </div>
      <dl className="meeting-join-facts min-w-0 border-y border-zinc-100 bg-zinc-50/60 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-800/30 sm:px-5">
        {facts.map(({ label, value, icon: FactIcon, tone }) => (
          <div key={label} className="meeting-join-fact min-w-0">
            <dt
              className={cn(
                'flex min-w-0 items-center gap-2 text-xs font-medium sm:text-sm',
                muted,
              )}
            >
              <FactIcon
                size={16}
                className={
                  value ? iconTone[tone] : 'text-zinc-400 dark:text-zinc-500'
                }
              />
              {label}
            </dt>
            <dd
              className={cn(
                'min-w-0 break-words text-right text-xs font-semibold sm:text-sm',
                value ? heading : muted,
              )}
            >
              {value || 'Not specified'}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex min-w-0 flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className={cn('flex min-w-0 items-center gap-2 text-xs sm:text-sm', muted)}>
          {isAccepted ? (
            <CheckCircle2 size={16} className={iconTone.emerald} />
          ) : (
            <BellRing
              size={16}
              className={
                iconTone[response === 'declined' ? 'red' : 'amber']
              }
            />
          )}
          <span>{responseHelp}</span>
        </p>
        <button
          type="button"
          onClick={onOpen}
          disabled={!meeting.id}
          className={cn(primary, 'w-full shrink-0 sm:w-auto')}
        >
          {isAccepted ? 'Open meeting' : 'View invitation'}
          <ArrowRight size={15} />
        </button>
      </div>
    </article>
  );
}

function JoinMeetingPanel({
  studentId,
  code,
  onCodeChange,
  result,
  error,
  searching,
  onSubmit,
  onClose,
  onOpenMeeting,
}) {
  return (
    <section
      id="join-meeting-panel"
      aria-labelledby="join-meeting-title"
      className={cn(card, 'overflow-hidden')}
    >
      <div className="flex min-w-0 items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn(iconBox, 'h-10 w-10', iconTone.violet)}>
            <MeetingCodeIcon size={20} />
          </span>
          <h2
            id="join-meeting-title"
            className={cn('text-base sm:text-lg', heading)}
          >
            Join by Meeting ID
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={cn(
            secondary,
            'min-h-10 shrink-0 px-3 text-xs sm:px-4 sm:text-sm',
          )}
        >
          <XCircle size={15} /> Close
        </button>
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="meeting-join-controls grid min-w-0 gap-3">
          <p className={cn('text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
            Enter the meeting ID shared by your faculty to add the meeting to
            your invitations.
          </p>
          <form className="meeting-join-form min-w-0 gap-2.5" onSubmit={onSubmit}>
            <label className="block min-w-0">
              <span className={cn('mb-1.5 block text-xs font-semibold', muted)}>
                Meeting ID
              </span>
              <span className="flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 focus-within:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-800">
                <MeetingCodeIcon
                  size={17}
                  className={
                    code.trim()
                      ? iconTone.violet
                      : 'text-zinc-400 dark:text-zinc-500'
                  }
                />
                <input
                  autoFocus
                  required
                  disabled={searching}
                  value={code}
                  onChange={(event) => onCodeChange(event.target.value)}
                  placeholder="RF-2026-XXXX"
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Meeting ID"
                  className="meeting-search-input min-h-10 min-w-0 w-full bg-transparent p-0 font-mono text-base font-medium text-zinc-950 placeholder:font-sans placeholder:font-normal placeholder:text-zinc-400 dark:text-white sm:text-sm"
                />
                {code && !searching && (
                  <button
                    type="button"
                    aria-label="Clear meeting ID"
                    onClick={() => onCodeChange('')}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500"
                  >
                    <XCircle size={15} />
                  </button>
                )}
              </span>
            </label>
            <button
              type="submit"
              disabled={searching || !code.trim()}
              aria-busy={searching}
              className={cn(primary, 'w-full whitespace-nowrap')}
            >
              {searching ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Search size={15} />
              )}
              {searching ? 'Searching…' : 'Find meeting'}
            </button>
          </form>
        </div>
        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-[18px] border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <AlertCircle size={17} />
            {error}
          </p>
        )}
        {searching && (
          <div
            role="status"
            className={cn(
              'flex items-center gap-2.5 rounded-[18px] border border-zinc-200 px-4 py-3 text-sm dark:border-zinc-700',
              muted,
            )}
          >
            <Loader2 size={17} className="animate-spin" />
            Finding your meeting…
          </div>
        )}
        {result && !searching && (
          <JoinMeetingResult
            key={result.id || code}
            meeting={result}
            studentId={studentId}
            code={code.trim().toUpperCase()}
            onOpen={() => onOpenMeeting(result.id)}
          />
        )}
      </div>
    </section>
  );
}

function MeetingDetailRows({ meeting, response, accepted }) {
  const date = meeting.meeting_date
    ? new Date(`${meeting.meeting_date}T00:00:00`)
    : null;
  const time = [meeting.start_time, meeting.end_time]
    .filter(Boolean)
    .map((value) => String(value).slice(0, 5))
    .join(' – ');
  const mode =
    meeting.meeting_mode === 'online'
      ? 'Online'
      : meeting.meeting_mode === 'in_person'
        ? 'In person'
        : '';
  const details = [
    {
      label: 'Mentor',
      value: meeting.mentor_name?.trim(),
      fallback: 'Unassigned',
      icon: UserRound,
      tone: 'indigo',
    },
    {
      label: 'Date',
      value:
        date && !Number.isNaN(date.getTime())
          ? monthFormatter.format(date) + ` ${date.getFullYear()}`
          : '',
      icon: CalendarDays,
      tone: 'sky',
    },
    { label: 'Time', value: time, icon: Clock3, tone: 'amber' },
    { label: 'Format', value: mode, icon: Video, tone: 'violet' },
    {
      label: 'Response',
      value: <MeetingStatusBadge value={response} />,
      icon: BellRing,
      tone:
        response === 'accepted'
          ? 'emerald'
          : response === 'declined'
            ? 'red'
            : 'amber',
    },
  ];
  if (accepted && meeting.meeting_mode === 'in_person')
    details.push({
      label: 'Location',
      value: meeting.location,
      icon: Flag,
      tone: 'emerald',
    });

  return (
    <div className="min-w-0 space-y-2.5">
      <dl className="min-w-0 divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-800 dark:border-zinc-800">
        {details.map(
          ({ label, value, fallback, icon: DetailIcon, tone }) => (
            <div
              key={label}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-2 py-1.5"
            >
              <dt
                className={cn(
                  'flex min-w-0 items-center gap-2 text-xs sm:text-sm',
                  muted,
                )}
              >
                <DetailIcon
                  size={16}
                  className={cn(
                    'shrink-0',
                    value
                      ? iconTone[tone]
                      : 'text-zinc-400 dark:text-zinc-500',
                  )}
                />
                <span>{label}</span>
              </dt>
              <dd
                className={cn(
                  'min-w-0 break-words text-right text-xs font-semibold sm:text-sm',
                  value ? heading : muted,
                )}
              >
                {value || fallback || 'Not specified'}
              </dd>
            </div>
          ),
        )}
      </dl>
      {accepted && meeting.agenda && (
        <div className="rounded-[18px] border border-zinc-100 p-2.5 dark:border-white/10">
          <div className="flex items-center gap-2">
            <span className={cn(iconBox, 'h-6 w-6', iconTone.sky)}>
              <List size={15} />
            </span>
            <h4 className={cn('text-sm', heading)}>Meeting agenda</h4>
          </div>
          <p
            className={cn(
              'mt-1 line-clamp-2 whitespace-pre-wrap break-words text-xs leading-5 sm:text-sm',
              muted,
            )}
          >
            {meeting.agenda}
          </p>
        </div>
      )}
      {!accepted && (
        <p
          className={cn(
            'flex items-center gap-2 rounded-[18px] bg-zinc-50 p-2.5 text-xs dark:bg-white/[0.04]',
            muted,
          )}
        >
          <LockKeyhole size={15} className="shrink-0" />
          Meeting details are available after accepting the invitation.
        </p>
      )}
    </div>
  );
}

function MeetingCard({
  meeting,
  studentId,
  featured,
  listView = false,
  invitation,
}) {
  const response = getResponse(meeting, studentId);
  const accepted = response === 'accepted';
  const canRespond =
    meeting.status === 'scheduled' &&
    !accepted &&
    response !== 'declined';
  const isUpdating =
    invitation.isPending && invitation.variables === meeting.id;
  const error =
    invitation.isError && invitation.variables === meeting.id
      ? invitation.error?.message || 'Could not accept the invitation.'
      : null;
  const statusTone =
    meeting.status === 'completed'
      ? 'emerald'
      : meeting.status === 'cancelled'
        ? 'red'
        : 'sky';

  return (
    <article
      className={cn(
        card,
        'relative isolate flex min-w-0 flex-col overflow-hidden',
        featured && 'flex-1 rounded-none border-0 shadow-none dark:border-0',
        listView && 'meeting-list-row',
      )}
    >
      <div className="meeting-row-heading flex flex-wrap items-start justify-between gap-2 px-3.5 pt-3.5 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={cn(iconBox, iconTone[statusTone], 'h-9 w-9')}>
            <CalendarDays size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className={cn('break-words text-base leading-5', heading)}>
              {meeting.title || 'Untitled meeting'}
            </h3>
            {meeting.meeting_code && (
              <p className={cn('mt-1 break-all font-mono text-[11px]', muted)}>
                {meeting.meeting_code}
              </p>
            )}
          </div>
        </div>
        <div className="ml-auto shrink-0">
          <MeetingStatusBadge value={meeting.status} />
        </div>
      </div>

      <div className="meeting-row-details flex min-w-0 flex-1 flex-col gap-2 px-3.5 py-2.5 sm:px-5">
        <MeetingDetailRows
          meeting={meeting}
          response={response}
          accepted={accepted}
        />
      </div>

      <div
        className={cn(
          'meeting-row-actions mt-auto grid items-stretch gap-2 px-3.5 pb-3.5 sm:px-5',
          canRespond ? 'grid-cols-2' : 'grid-cols-1',
        )}
      >
        <Link
          to={`${root}/${encodeURIComponent(meeting.id)}`}
          className={cn(
            accepted ? primary : secondary,
            'min-h-11 w-full px-2 text-xs',
          )}
          aria-label={`${accepted ? 'Open meeting' : 'View invitation'}: ${meeting.title}`}
        >
          {!accepted && <LockKeyhole size={14} aria-hidden="true" />}
          {accepted ? 'View details' : 'View invitation'}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
        {canRespond && (
          <button
            type="button"
            className={cn(
              buttonBase,
              'min-h-11 w-full border-emerald-200 bg-emerald-50 px-2 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
            )}
            onClick={() => invitation.mutate(meeting.id)}
            disabled={invitation.isPending}
          >
            {isUpdating ? (
              <Loader2
                size={15}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2 size={15} aria-hidden="true" />
            )}
            {isUpdating ? 'Accepting…' : 'Accept'}
          </button>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="relative z-10 border-t border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-rose-700 dark:border-rose-500/25 dark:bg-rose-950/35 dark:text-rose-300"
        >
          {error}
        </p>
      )}
    </article>
  );
}

function UpcomingMeeting({ meeting, studentId, invitation }) {
  if (!meeting) return null;

  return (
    <section
      className={cn(card, 'flex min-w-0 flex-col overflow-hidden')}
      aria-labelledby="next-student-meeting"
    >
      <div className="meeting-schedule-header flex items-center gap-2.5 border-b border-zinc-100 px-3.5 py-3.5 dark:border-zinc-800 sm:gap-3 sm:px-5">
        <span className={cn(iconBox, 'h-9 w-9', iconTone.amber)}>
          <Flag size={16} aria-hidden="true" />
        </span>
        <h2
          id="next-student-meeting"
          className={cn('text-sm sm:text-base', heading)}
        >
          Next scheduled meeting
        </h2>
      </div>
      <MeetingCard
        meeting={meeting}
        studentId={studentId}
        invitation={invitation}
        featured
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar + pagination                                               */
/* ------------------------------------------------------------------ */

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="min-w-0 space-y-1">
      <span className={cn('block text-xs font-semibold', muted)}>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-white px-3 text-base text-zinc-900 outline-none focus:border-zinc-500 focus:ring-0 dark:border-white/10 dark:bg-zinc-950 dark:text-white sm:text-sm"
      >
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function MeetingToolbar({ values, view, update, setView, clear, hasFilters }) {
  const [open, setOpen] = useState(false);

  return (
    <section
      aria-labelledby="meeting-search-heading"
      className={cn(card, 'space-y-2.5 p-3.5 sm:px-5 sm:py-4')}
    >
      <h2 id="meeting-search-heading" className="sr-only">
        Find a meeting
      </h2>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:flex-wrap">
        <div className="flex min-h-11 min-w-0 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 focus-within:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 sm:flex-1">
          <Search
            size={17}
            className={
              values.search.trim()
                ? iconTone.sky
                : 'text-zinc-400 dark:text-zinc-500'
            }
          />
          <input
            type="search"
            aria-label="Search meetings"
            value={values.search}
            onChange={(event) => update('search', event.target.value)}
            placeholder="Search meetings…"
            className="meeting-search-input min-h-10 w-full min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-zinc-900 placeholder:text-zinc-500 dark:text-white sm:text-sm"
          />
          {values.search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => update('search', '')}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500"
            >
              <XCircle size={15} />
            </button>
          )}
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear search and filters"
            className={cn(
              secondary,
              'hidden shrink-0 px-3 text-xs sm:inline-flex',
            )}
          >
            <XCircle size={15} /> Clear filters
          </button>
        )}

        <button
          type="button"
          aria-expanded={open}
          aria-controls="meeting-filter-grid"
          onClick={() => setOpen((value) => !value)}
          className={cn(
            secondary,
            'shrink-0 px-3 sm:px-4',
            (open || hasFilters) && selectedSurface,
          )}
        >
          <Filter size={15} aria-hidden="true" />
          Filter
          <ArrowRight
            size={12}
            className={open ? '-rotate-90' : 'rotate-90'}
          />
        </button>

        <div
          role="group"
          aria-label="Meeting view"
          className="col-span-2 grid grid-cols-2 gap-2 sm:ml-auto sm:flex"
        >
          {[
            ['grid', 'Cards', LayoutGrid],
            ['list', 'List', List],
          ].map(([value, label, IconComp]) => (
            <button
              type="button"
              key={value}
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={cn(
                secondary,
                'min-h-11 w-full px-2.5 text-xs sm:w-auto sm:min-h-11 sm:px-4 sm:text-sm sm:flex-none',
                view === value &&
                  'border-zinc-400 bg-zinc-100 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white',
              )}
            >
              <IconComp size={15} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {open && (
        <div
          id="meeting-filter-grid"
          className="space-y-4 rounded-[24px] border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/40 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm', heading)}>
              <Filter size={16} className={iconTone.sky} /> Filter &amp; sort
              meetings
            </h3>
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setOpen(false)}
              className={cn(secondary, 'h-9 min-h-9 w-9 px-0')}
            >
              <XCircle size={16} />
            </button>
          </div>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['status', 'Status'],
              ['mode', 'Format'],
              ['date', 'Date range'],
              ['order', 'Sort by'],
            ].map(([key, label]) => (
              <FilterSelect
                key={key}
                label={label}
                value={values[key]}
                options={filterOptions[key]}
                onChange={(value) => update(key, value)}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-700">
            <button type="button" onClick={clear} className={secondary}>
              Reset filters
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={primary}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {hasFilters && (
        <button
          type="button"
          onClick={clear}
          className={cn(secondary, 'sm:hidden')}
        >
          <XCircle size={15} aria-hidden="true" />
          Clear search and filters
        </button>
      )}
    </section>
  );
}

function EmptyState({
  icon: IconComp,
  title,
  description,
  action,
  tone = 'violet',
}) {
  return (
    <div
      className={cn(
        card,
        'flex flex-col items-center justify-center border-dashed px-5 py-12 text-center sm:py-16',
      )}
    >
      <span className={cn(iconBox, 'h-14 w-14', iconTone[tone])}>
        <IconComp size={22} aria-hidden="true" />
      </span>
      <h3 className={cn('mt-4 text-base font-bold sm:text-lg', heading)}>
        {title}
      </h3>
      {description && (
        <p className={cn('mt-1 max-w-sm text-sm leading-6', muted)}>
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function LoadingState() {
  return (
    <div
      className="space-y-3"
      role="status"
      aria-label="Loading invitations"
    >
      <div className="meeting-invitation-grid grid gap-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className={cn(
              card,
              'h-44 animate-pulse bg-zinc-50 dark:bg-white/[0.02]',
            )}
          />
        ))}
      </div>
      <p
        className={cn(
          'flex items-center justify-center gap-2 text-sm',
          muted,
        )}
      >
        <Loader2
          size={16}
          className="animate-spin text-indigo-500"
          aria-hidden="true"
        />
        Loading invitations…
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* List                                                               */
/* ------------------------------------------------------------------ */

function MeetingList({ studentId }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const listKey = ['student-supervision-meetings', studentId];
  const [values, setValues] = useState(defaultFilters);
  const [view, setView] = useState('grid');
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinResult, setJoinResult] = useState(null);
  const [joinError, setJoinError] = useState('');
  const [joinSearching, setJoinSearching] = useState(false);

  const meetingsQuery = useQuery({
    queryKey: listKey,
    queryFn: () => api.listSupervisionMeetings(),
    staleTime: 120_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  const invitation = useMutation({
    mutationFn: (id) => api.respondToSupervisionMeeting(id, 'accepted'),
    onSuccess: (_, id) => {
      queryClient.removeQueries({
        queryKey: ['student-meeting-invitation', studentId, id],
        exact: true,
        type: 'inactive',
      });
      queryClient.invalidateQueries({ queryKey: listKey });
      navigate(`${root}/${encodeURIComponent(id)}`);
    },
    onError: () => queryClient.invalidateQueries({ queryKey: listKey }),
  });

  const meetings = meetingsQuery.data?.meetings || [];
  const now = new Date();
  const today = localDateString(now);
  const nowKey = `${today}T${now.toTimeString().slice(0, 5)}`;
  const counts = getMeetingCounts(meetings, studentId);
  const mentorNames = [
    ...new Set(
      meetings
        .map((meeting) => meeting.mentor_name?.trim())
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b));
  const ready = Boolean(meetingsQuery.data);

  const upcoming = meetings
    .filter(
      (meeting) =>
        meeting.meeting_date &&
        meeting.status === 'scheduled' &&
        meetingEndTime(meeting) >= nowKey,
    )
    .sort((a, b) =>
      meetingDateTime(a).localeCompare(meetingDateTime(b)),
    )[0];

  const visible = filterMeetings(meetings, values, studentId, now);
  const hasFilters = Object.keys(defaultFilters).some(
    (key) => values[key] !== defaultFilters[key],
  );

  function update(key, value) {
    setValues((current) => ({
      ...current,
      [key]: value,
      ...(key === 'date' && { day: '' }),
    }));
  }

  function clear() {
    setValues(defaultFilters);
  }

  function scrollToMeetingList() {
    requestAnimationFrame(() => {
      const target = document.getElementById('student-meeting-list');
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      target?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      document
        .getElementById('student-meeting-list-heading')
        ?.focus({ preventScroll: true });
    });
  }

  function showStatus(status) {
    setValues((current) => ({
      ...defaultFilters,
      order: current.order,
      status,
    }));
    scrollToMeetingList();
  }

  function showDay(day, scroll = true) {
    setValues((current) => ({ ...current, day, date: 'any' }));
    if (scroll) scrollToMeetingList();
  }

  async function findMeetingByCode(event) {
    event.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (joinSearching || !code) return;
    setJoinSearching(true);
    setJoinError('');
    setJoinResult(null);
    try {
      const result = await api.joinSupervisionMeetingByCode(code);
      if (!result?.meeting?.id)
        throw new Error(
          'No meeting was returned. Please check the ID and try again.',
        );
      setJoinResult(result.meeting);
      await queryClient.invalidateQueries({ queryKey: listKey });
    } catch (error) {
      setJoinError(
        error?.message || 'Unable to find meeting. Please try again.',
      );
    } finally {
      setJoinSearching(false);
    }
  }

  const activeStatus = filters.find(([id]) => values.status === id)?.[1];

  return (
    <>
      <MeetingHero
        counts={counts}
        ready={ready}
        fetching={meetingsQuery.isFetching}
        onRefresh={() => meetingsQuery.refetch()}
        onJoin={() => setJoinOpen((v) => !v)}
        joinOpen={joinOpen}
      />
      {joinOpen && (
        <JoinMeetingPanel
          studentId={studentId}
          code={joinCode}
          onCodeChange={(value) => {
            setJoinCode(value);
            setJoinResult(null);
            setJoinError('');
          }}
          result={joinResult}
          error={joinError}
          searching={joinSearching}
          onSubmit={findMeetingByCode}
          onClose={() => setJoinOpen(false)}
          onOpenMeeting={(id) => {
            if (id) navigate(`${root}/${encodeURIComponent(id)}`);
          }}
        />
      )}
      <DashboardCounts
        counts={counts}
        status={values.status}
        onChange={showStatus}
        ready={ready}
      />
      {ready && (
        <PendingBanner
          count={counts.pending}
          onReview={() => showStatus('pending')}
        />
      )}
      <MeetingToolbar
        values={values}
        view={view}
        update={update}
        setView={setView}
        clear={clear}
        hasFilters={hasFilters}
      />
      <section
        id="student-meeting-list"
        aria-labelledby="student-meeting-list-heading"
        className="scroll-mt-24 space-y-3 sm:space-y-4"
      >
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-0.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={cn(iconBox, 'h-9 w-9')}>
              <CalendarClock size={17} className={iconTone.sky} />
            </span>
            <div className="min-w-0">
              <h2
                id="student-meeting-list-heading"
                tabIndex={-1}
                className={cn('break-words text-base sm:text-lg', heading)}
              >
                {values.status === 'all' ? 'Your meetings' : activeStatus}
              </h2>
              {ready && (
                <p role="status" className={cn('text-xs tabular-nums', muted)}>
                  {visible.length} of {meetings.length} meetings
                </p>
              )}
            </div>
          </div>
          {ready && meetings.length > 0 && (
            <a
              href="#meeting-schedule"
              className={cn(
                secondary,
                'meeting-schedule-link min-h-9 px-3 text-xs',
              )}
            >
              <CalendarDays size={15} className={iconTone.sky} /> Schedule &amp;
              overview
            </a>
          )}
        </div>
        <div className="space-y-4">
          {meetingsQuery.isPending ? (
            <LoadingState />
          ) : meetingsQuery.isError && !meetingsQuery.data ? (
            <div role="alert">
              <EmptyState
                icon={AlertCircle}
                tone="red"
                title="Could not load invitations"
                description={
                  meetingsQuery.error?.message ||
                  'Could not load meeting invitations.'
                }
                action={
                  <button
                    type="button"
                    onClick={() => meetingsQuery.refetch()}
                    className={primary}
                  >
                    <RefreshCw size={15} aria-hidden="true" />
                    Try again
                  </button>
                }
              />
            </div>
          ) : (
            <>
              {meetingsQuery.isError && (
                <p
                  role="status"
                  className="rounded-[20px] border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-amber-700 dark:border-amber-500/25 dark:bg-amber-950/35 dark:text-amber-300"
                >
                  Could not refresh. Showing the last loaded meetings.
                </p>
              )}
              {visible.length ? (
                <div
                  className={cn(
                    'grid min-w-0 gap-3 sm:gap-3.5',
                    view === 'grid' && 'meeting-invitation-grid',
                  )}
                >
                  {visible.map((meeting) => (
                    <MeetingCard
                      key={meeting.id}
                      meeting={meeting}
                      studentId={studentId}
                      listView={view === 'list'}
                      invitation={invitation}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={CalendarDays}
                  tone="violet"
                  title={
                    meetings.length
                      ? 'No matching meetings'
                      : 'No meeting invitations yet'
                  }
                  description={
                    meetings.length
                      ? 'Try another search term or clear the filters.'
                      : 'Meeting invitations and supervision sessions from your faculty will appear here.'
                  }
                  action={
                    meetings.length > 0 ? (
                      <button
                        type="button"
                        onClick={clear}
                        className={secondary}
                      >
                        Clear filters
                      </button>
                    ) : null
                  }
                />
              )}
            </>
          )}
        </div>
      </section>

      {ready && meetings.length > 0 && (
        <section
          id="meeting-schedule"
          aria-label="Schedule and overview"
          className="meeting-desktop-overview scroll-mt-24 space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-700/60 sm:space-y-4"
        >
          <div
            className={cn(
              'meeting-schedule-pair grid min-w-0 items-stretch gap-3',
              upcoming ? 'meeting-overview-grid' : 'grid-cols-1',
            )}
          >
            <UpcomingMeeting
              meeting={upcoming}
              studentId={studentId}
              invitation={invitation}
            />
            <WeekSchedule
              meetings={meetings}
              today={now}
              selectedDay={values.day}
              onSelect={showDay}
            />
          </div>
          <MeetingOverview
            counts={counts}
            ready={ready}
            mentorNames={mentorNames}
          />
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function MeetingRoomPage() {
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (
        let parent = pageRef.current?.parentElement;
        parent;
        parent = parent.parentElement
      ) {
        if (parent.scrollTop !== 0)
          parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const { user } = useAuth();

  return (
    <div className="student-project-frame">
      <div
        ref={pageRef}
        className="meeting-room-page min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8"
      >
        <style>{pageStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb
            items={[{ label: 'Meeting Room', icon: Video }]}
          />
        </div>
        {user?.id && <MeetingList studentId={user.id} />}
      </div>
    </div>
  );
}