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
  Status,
} from './MeetingRoomShared';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const AlertCircle = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);

const ArrowLeft = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z" />
  </Icon>
);

const ArrowRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z" />
  </Icon>
);

const BellRing = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M12 2a2 2 0 0 1 2 2v.3a6 6 0 0 1 4 5.7v4l2 3H4l2-3v-4a6 6 0 0 1 4-5.7V4a2 2 0 0 1 2-2Zm-3 17h6a3 3 0 0 1-6 0ZM5 4 7 5a9 9 0 0 0-3 6H2a11 11 0 0 1 3-7Zm14 0a11 11 0 0 1 3 7h-2a9 9 0 0 0-3-6Z" /></Icon>
);

const CalendarClock = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M4 4h3V2h2v2h6V2h2v2h3a2 2 0 0 1 2 2v5a7 7 0 0 0-9 10H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 4v2h16V8Zm15 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-.7 2v3.5l2.4 1.5.7-1.1-1.8-1.1V15Z" /></Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const Clock3 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const Filter = (p) => (
  <Icon {...p}><path d="M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z" /></Icon>
);

const Flag = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 2h2v2h16l-3 5 3 5H5v8H3Z" />
  </Icon>
);

const LayoutGrid = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z" />
  </Icon>
);

const List = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const LockKeyhole = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z" />
  </Icon>
);

const PieChart = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M11 2v11h11A10 10 0 1 1 11 2Zm2 0a10 10 0 0 1 9 9h-9Z" /></Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

const UserRound = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

const Video = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M4 5h12a2 2 0 0 1 2 2v3l4-3v10l-4-3v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" /></Icon>
);

const XCircle = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8.5 7 12 10.5 15.5 7 17 8.5 13.5 12l3.5 3.5-1.5 1.5-3.5-3.5L8.5 17 7 15.5l3.5-3.5L7 8.5Z" />
  </Icon>
);

/* ------------------------------------------------------------------ */
/* Config                                                             */
/* ------------------------------------------------------------------ */

const pageStyles = `
  .meeting-room-page {
    box-sizing: border-box;
    container: meeting-room / inline-size;
    padding-block-start: 0.25rem;
    padding-inline: clamp(0.2rem, 1%, 1rem);
    overflow-wrap: anywhere;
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
  .meeting-list-row { display: flex; flex-direction: column; }
  .meeting-list-row > .meeting-row-actions { display: flex; flex-direction: column; }
  .meeting-list-row > .meeting-row-actions > * { width: 100%; }
  .meeting-room-page :is(button, a) { -webkit-tap-highlight-color: transparent; }
  .meeting-room-page :is(button, a, input, select):focus:not(:focus-visible) { outline: none; box-shadow: none; }
  @media (max-width: 639px) {
    .meeting-room-page { padding-inline: 0.35rem; }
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
  'min-w-0 rounded-[28px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 sm:rounded-[30px]';
const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';
const primary = cn(buttonBase, 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]');
const secondary = cn(buttonBase, 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200');

const heading =
  'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300';
const insetSurface = 'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';
const selectedSurface = 'border-zinc-400 text-zinc-900 dark:border-zinc-500 dark:text-white';
const iconTone = {
  sky: 'text-sky-700 dark:text-sky-400',
  emerald: 'text-emerald-700 dark:text-emerald-400',
  amber: 'text-amber-700 dark:text-amber-400',
  violet: 'text-violet-700 dark:text-violet-400',
  red: 'text-rose-700 dark:text-rose-400',
  rose: 'text-rose-700 dark:text-rose-400',
  indigo: 'text-indigo-700 dark:text-indigo-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
  neutral: 'text-zinc-600 dark:text-zinc-300',
};

function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
  icon: Icon,
  tone = 'violet',
  id,
  labelId,
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelId}
      className={cn(
        card,
        'flex min-w-0 flex-col overflow-hidden',
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-wrap items-start justify-between gap-2 border-b px-3 py-3 sm:gap-3 sm:px-4 sm:py-3',
          'border-zinc-100 bg-white dark:border-zinc-800 dark:bg-zinc-900',
        )}
      >
        <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
          {Icon && (
            <span
              className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', iconTone[tone])}
            >
              <Icon aria-hidden="true" size={16} strokeWidth={1.8} />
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
      <div className="flex-1 p-3 sm:p-4">{children}</div>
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
      if (Object.hasOwn(counts, meeting.status))
        counts[meeting.status] += 1;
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
        meeting.agenda,
        meeting.location,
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
    <div>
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
      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
        {segments.map((item) => (
          <li
            key={item.key}
            className="flex min-w-0 items-center justify-between gap-2"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span
                className={cn('h-2 w-2 shrink-0 rounded-full', item.bar)}
              />
              <span className={cn('break-words', muted)}>
                {item.label}
              </span>
            </span>
            <span className="font-semibold tabular-nums text-zinc-900 dark:text-white">
              {item.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero + alert + counts                                              */
/* ------------------------------------------------------------------ */

function MeetingHero({ counts, ready, fetching, onRefresh, onJoin }) {
  const subtitle = !ready
    ? 'Loading your meetings…'
    : counts.pending > 0
      ? `${counts.pending} invitation${counts.pending === 1 ? '' : 's'} waiting for your response.`
      : counts.scheduled > 0
        ? `${counts.scheduled} scheduled meeting${counts.scheduled === 1 ? '' : 's'} ahead.`
        : 'No upcoming meetings right now.';

  return (
    <section
      className={cn(
        card,
        'p-4 sm:p-6',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              iconBox,
              'h-11 w-11 sm:h-14 sm:w-14',
              iconTone.violet,
            )}
          >
            <Video size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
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
        <button type="button" onClick={onJoin} className={cn(secondary, 'w-full gap-1 px-2 text-xs leading-tight sm:px-4 sm:text-sm')}><span className="shrink-0" aria-hidden="true">#</span><span className="min-w-0 text-center">Join by Meeting ID</span></button>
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
        'flex flex-col gap-3 border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-700 dark:bg-zinc-800 sm:flex-row sm:items-center sm:justify-between sm:p-4',
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className={cn(iconBox, 'h-10 w-10', iconTone.amber)}>
          <BellRing size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">
            {count} invitation{count === 1 ? '' : 's'} need your response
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
          'shrink-0 border-amber-200 dark:border-amber-500/30',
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
    <section
      className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 xl:grid-cols-5"
      aria-label="Meeting summary"
    >
      {summaryCards.map(
        ({ status: id, label, hint, tone, icon: Icon }, index) => (
          <button
            key={id}
            type="button"
            aria-pressed={status === id}
            aria-controls="student-meeting-list"
            onClick={() => onChange(id)}
            className={cn(
              card,
              status === id && selectedSurface,
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500',
              'flex h-full min-h-24 items-start justify-between gap-3 p-4 text-left sm:min-h-28',
              index === 0 && 'col-span-2 md:col-span-1',
            )}
          >
            <div className="min-w-0">
              <p
                className={cn('text-[11px] font-medium sm:text-sm', muted)}
              >
                {label}
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-white sm:mt-2 sm:text-3xl">
                {ready ? counts[id] : '—'}
              </p>
              <p
                className={cn(
                  'mt-1 hidden text-xs leading-4 sm:block',
                  muted,
                )}
              >
                {hint}
              </p>
            </div>
            <span
              className={cn(
                iconBox,
                'h-8 w-8 sm:h-10 sm:w-10',
                iconTone[tone],
              )}
            >
              <Icon size={16} aria-hidden="true" />
            </span>
          </button>
        ),
      )}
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
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <div className={cn(card, 'space-y-2 rounded-[24px] p-3 shadow-none')}>
          <div className="flex flex-wrap items-center gap-3">
            <ProgressRing percent={acceptedRate} size={52} stroke={5} />
            <div>
              <h3 className={cn('text-sm', heading)}>
                Invitation responses
              </h3>
              <p className={cn('mt-0.5 text-xs tabular-nums', muted)}>
                {counts.accepted} of {total} accepted
              </p>
            </div>
          </div>
          <SegmentedBar segments={responses} total={total} />
        </div>
        <div className={cn(card, 'space-y-2 rounded-[24px] p-3 shadow-none')}>
          <div className="flex items-center gap-2">
            <CalendarClock
              size={17}
              aria-hidden="true"
              className="text-emerald-600 dark:text-emerald-300"
            />
            <h3 className={cn('text-sm', heading)}>Meeting status</h3>
          </div>
          <SegmentedBar segments={schedule} total={total} />
        </div>
        <div
          className={cn(
            card,
            'space-y-2 rounded-[24px] p-3 shadow-none lg:col-span-2',
          )}
        >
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
                    'flex min-w-0 items-center gap-1.5 break-words rounded-full border px-2.5 py-1.5 text-xs font-medium',
                  )}
                >
                  <UserRound
                    size={13}
                    aria-hidden="true"
                    className="shrink-0"
                  />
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
  const start = datePlusDays(today, offset * 7 - ((today.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = datePlusDays(start, index);
    const key = localDateString(date);
    const count = meetings.filter(
      (meeting) => meeting.meeting_date === key,
    ).length;
    return { key, date, count };
  });
  const dateRange = `${monthFormatter.format(days[0].date)} – ${monthFormatter.format(days[6].date)}`;
  const navButton = cn(secondary, 'min-h-9 px-2.5');

  return (
    <SectionCard
      title="Weekly schedule"
      description={dateRange}
      icon={CalendarDays}
      tone="sky"
      labelId="meeting-week-heading"
      action={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={navButton}
            aria-label="Previous seven days"
            onClick={() => { setOffset((week) => week - 1); onSelect(''); }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={navButton}
            onClick={() => {
              setOffset(0);
              onSelect('');
            }}
          >
            Today
          </button>
          <button
            type="button"
            className={navButton}
            aria-label="Next seven days"
            onClick={() => { setOffset((week) => week + 1); onSelect(''); }}
          >
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      }
    >
      <p
        className={cn('mb-3 text-xs tabular-nums sm:hidden', muted)}
        aria-live="polite"
      >
        {dateRange}
      </p>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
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
                'flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[20px] border px-0.5 py-2 text-center transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 sm:min-h-[68px] sm:gap-1 sm:rounded-[18px]',
                selected
                  ? selectedSurface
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
                    ? 'bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-200'
                    : 'invisible',
                )}
              >
                {count || 0}
              </span>
            </button>
          );
        })}
      </div>
      <p className={cn('mt-2 text-xs', muted)}>{days.reduce((sum, day) => sum + day.count, 0)} meetings this week · Select a date to filter your meetings.</p>
      {selectedDay && (
        <button
          type="button"
          className={cn(secondary, 'mt-2 min-h-9')}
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

function MeetingDetailRows({ meeting, response, accepted, compact }) {
  const date = meeting.meeting_date ? new Date(`${meeting.meeting_date}T00:00:00`) : null;
  const time = [meeting.start_time, meeting.end_time]
    .filter(Boolean)
    .map((value) => String(value).slice(0, 5))
    .join(' – ');
  const mode = meeting.meeting_mode === 'online' ? 'Online' : meeting.meeting_mode === 'in_person' ? 'In person' : ''; 
  const details = [
    { label: 'Mentor', value: meeting.mentor_name?.trim(), fallback: 'Unassigned', icon: UserRound, tone: 'indigo' },
    { label: 'Date', value: date && !Number.isNaN(date.getTime()) ? monthFormatter.format(date) + ` ${date.getFullYear()}` : '', icon: CalendarDays, tone: 'sky' },
    { label: 'Time', value: time, icon: Clock3, tone: 'amber' },
    { label: 'Format', value: mode, icon: Video, tone: 'violet' },
    { label: 'Response', value: <Status value={response} />, icon: BellRing, tone: response === 'accepted' ? 'emerald' : response === 'declined' ? 'red' : 'amber' },
  ];
  if (accepted && meeting.meeting_mode === 'in_person') details.push({ label: 'Location', value: meeting.location, icon: Flag, tone: 'emerald' });
  return (
    <div className="space-y-2">
      <dl className={cn('min-w-0 divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-800 dark:border-zinc-800')}>
        {details.map(({ label, value, fallback, icon: DetailIcon, tone }) => (
          <div key={label} className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-2 py-1.5">
            <dt className={cn('flex min-w-0 items-center gap-2 text-xs sm:text-sm', muted)}><DetailIcon size={16} className={cn('shrink-0', iconTone[value ? tone : 'neutral'])}/><span>{label}</span></dt>
            <dd className={cn('min-w-0 break-words text-right text-xs font-semibold sm:text-sm', value ? heading : muted)}>{value || fallback || 'Not specified'}</dd>
          </div>
        ))}
      </dl>
      {accepted && meeting.agenda && <div className="rounded-[18px] border border-zinc-100 p-2 dark:border-white/10"><div className="flex items-center gap-2"><span className={cn(iconBox, 'h-6 w-6', iconTone.sky)}><List size={15}/></span><h4 className={cn('text-sm', heading)}>Meeting agenda</h4></div><p className={cn('mt-1 line-clamp-2 whitespace-pre-wrap break-words text-xs leading-5 sm:text-sm', muted)}>{meeting.agenda}</p></div>}
      {!accepted && <p className={cn('flex items-center gap-2 rounded-[18px] bg-zinc-50 p-2 text-xs dark:bg-white/[0.04]', muted)}><LockKeyhole size={15} className="shrink-0"/>Meeting details are available after accepting the invitation.</p>}
    </div>
  );
}

function MeetingCard({
  meeting,
  studentId,
  compact,
  featured,
  listView = false,
  invitation,
}) {
  const response = getResponse(meeting, studentId);
  const accepted = response === 'accepted';
  const canRespond =
    meeting.status === 'scheduled' && !accepted && response !== 'declined';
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
        featured && 'border-zinc-200 dark:border-zinc-700',
        listView && 'meeting-list-row',
      )}
    >
      <div
        className="meeting-row-heading flex flex-wrap items-center justify-between gap-2 px-3 pt-3"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={cn(iconBox, iconTone[statusTone], 'h-9 w-9')}>
            <CalendarDays size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0"><p className={cn("text-[10px] font-semibold uppercase tracking-wide", muted)}>Supervision meeting</p><h3 className={cn("mt-1 break-words text-base", heading)}>{meeting.title || "Untitled meeting"}</h3></div>
        </div>
        <div className="ml-auto shrink-0">
          <Status value={meeting.status} />
        </div>
      </div>

      <div
        className={cn(
          'meeting-row-details flex min-w-0 flex-1 flex-col gap-2 px-3 py-2',
        )}
      >
        <MeetingDetailRows meeting={meeting} response={response} accepted={accepted} compact={compact} />
      </div>

      <div className={cn("meeting-row-actions mt-auto grid items-center gap-2 px-3 pb-3", featured || listView ? "grid-cols-1" : "grid-cols-2")}>
        <Link
          to={`${root}/${encodeURIComponent(meeting.id)}`}
          className={cn(accepted ? primary : secondary, 'min-h-9 w-full px-2 text-xs', !canRespond && !featured && !listView && 'col-span-2')}
          aria-label={`${accepted ? 'Open meeting' : 'View invitation'}: ${meeting.title}`}
        >
          {!accepted && <LockKeyhole size={14} aria-hidden="true" />}
          {accepted ? 'View details' : 'View invitation'}
          <ArrowRight
            size={15}
            aria-hidden="true"
          />
        </Link>
        {canRespond && (
          <button
            type="button"
            className={cn(primary, 'min-h-9 w-full px-2 text-xs')}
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
      className="space-y-3"
      aria-labelledby="next-student-meeting"
    >
      <h2
        id="next-student-meeting"
        className="flex items-center gap-2 px-0.5 text-base font-semibold text-zinc-900 dark:text-white"
      >
        <span className={cn(iconBox, 'h-8 w-8', iconTone.amber)}>
          <Flag size={15} aria-hidden="true" />
        </span>
        Next scheduled meeting
      </h2>
      <MeetingCard
        meeting={meeting}
        studentId={studentId}
        invitation={invitation}
        featured
        compact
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
      <span className={cn('block text-xs font-semibold', muted)}>
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-white px-3 text-base sm:text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-0 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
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

function MeetingToolbar({
  values,
  view,
  update,
  setView,
  clear,
  hasFilters,
  resultCount,
  totalCount,
  ready,
}) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const searchWrap = useRef(null);
  useLayoutEffect(() => {
    if (searchOpen) searchRef.current?.focus({ preventScroll: true });
  }, [searchOpen]);
  useLayoutEffect(() => {
    if (!searchOpen) return;
    const close = (event) => {
      if (!searchWrap.current?.contains(event.target) && !values.search.trim()) setSearchOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [searchOpen, values.search]);

  return (
    <section aria-labelledby="meeting-search-heading" className={cn(card, 'space-y-3 p-4 sm:p-5')}>
      <div>
        <h2 id="meeting-search-heading" className={heading}>Find a meeting</h2>
        <p className={cn('mt-0.5 text-sm', muted)}>Search by title, mentor, agenda or location.</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:flex-wrap">
        <div ref={searchWrap} className={cn('flex min-w-0 items-center gap-2', (searchOpen || values.search) ? 'sm:flex-1' : 'sm:flex-none')}>
          <button type="button" aria-label="Search meetings" aria-expanded={Boolean(searchOpen || values.search)} aria-controls="meeting-search-field" onClick={() => { if (searchOpen || values.search) { update('search', ''); setSearchOpen(false); } else setSearchOpen(true); }} className={cn(secondary, 'h-11 w-11 shrink-0 px-0', (searchOpen || values.search) && selectedSurface)}>
            <Search size={18} />
          </button>
          {(searchOpen || values.search) && (
            <div id="meeting-search-field" className="flex min-h-11 min-w-0 flex-1 items-center gap-1 rounded-full border border-zinc-300 bg-white px-3 focus-within:border-zinc-500 dark:border-zinc-600 dark:bg-zinc-800">
              <input ref={searchRef} type="search" aria-label="Search meetings" value={values.search} onChange={(event) => update('search', event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') { update('search', ''); setSearchOpen(false); } }} placeholder="Search meetings…" className="meeting-search-input min-h-10 w-full min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-zinc-900 placeholder:text-zinc-500 dark:text-white sm:text-sm" />
            </div>
          )}
        </div>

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
          <ArrowRight size={12} className={open ? "-rotate-90" : "rotate-90"} />
        </button>

        <div
          role="group"
          aria-label="Meeting view"
          className="col-span-2 grid grid-cols-2 gap-2 sm:ml-auto sm:flex"
        >
          {[
            ['grid', 'Cards', LayoutGrid],
            ['list', 'List', List],
          ].map(([value, label, Icon]) => (
            <button
              type="button"
              key={value}
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={cn(
                secondary,
                'min-h-11 w-full px-2.5 text-xs sm:w-auto sm:min-h-11 sm:px-4 sm:text-sm aria-pressed:border-zinc-400 dark:aria-pressed:border-zinc-500 sm:flex-none',
              )}
            >
              <Icon size={15} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {open && (
        <div id="meeting-filter-grid" className="space-y-4 rounded-[24px] border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/40 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm', heading)}><Filter size={16} className={iconTone.sky} /> Filter &amp; sort meetings</h3>
            <button type="button" aria-label="Close filters" onClick={() => setOpen(false)} className={cn(secondary, 'h-9 min-h-9 w-9 px-0')}><XCircle size={16} /></button>
          </div>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['status', 'Status'], ['mode', 'Format'], ['date', 'Date range'], ['order', 'Sort by'],
            ].map(([key, label]) => (
              <FilterSelect key={key} label={label} value={values[key]} options={filterOptions[key]} onChange={(value) => update(key, value)} />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-700">
            <button type="button" onClick={clear} className={secondary}>Reset filters</button>
            <button type="button" onClick={() => setOpen(false)} className={primary}>Done</button>
          </div>
        </div>
      )}

      {hasFilters && (
        <button type="button" onClick={clear} className={secondary}>
          <XCircle size={15} aria-hidden="true" />
          Clear search and filters
        </button>
      )}
      {ready && (
        <p role="status" className={cn('border-t border-zinc-100 pt-3 text-sm tabular-nums dark:border-zinc-700/60', muted)}>
          {resultCount} of {totalCount} meetings
        </p>
      )}
    </section>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = 'violet',
}) {
  return (
    <div className={cn(card, "flex flex-col items-center justify-center border-dashed px-5 py-12 text-center sm:py-16")}>
      <span
        className={cn(iconBox, 'h-14 w-14', iconTone[tone])}
      >
        <Icon size={21} aria-hidden="true" />
      </span>
      <h3 className={cn('mt-4 text-base font-bold sm:text-lg', heading)}>{title}</h3>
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
              'h-40 animate-pulse bg-zinc-50 dark:bg-white/[0.02]',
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
  const [joinOpen,setJoinOpen] = useState(false);
  const [joinCode,setJoinCode] = useState('');
  const [joinResult,setJoinResult] = useState(null);
  const [joinError,setJoinError] = useState('');
  const [joinSearching,setJoinSearching] = useState(false);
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

  function showStatus(status) {
    setValues((current) => ({
      ...defaultFilters,
      order: current.order,
      status,
    }));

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

  const activeStatus = filters.find(([id]) => values.status === id)?.[1];

  return (
    <>
      <MeetingHero
        counts={counts}
        ready={ready}
        fetching={meetingsQuery.isFetching}
        onRefresh={() => meetingsQuery.refetch()}
        onJoin={() => setJoinOpen(v=>!v)}
      />
      {joinOpen && <section className={cn(card,'p-4 sm:p-5 space-y-3')}>
        <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Join by Meeting ID</h2><button type="button" className={secondary} onClick={()=>setJoinOpen(false)}>Close</button></div>
        <p className={cn(muted,'text-sm')}>Enter the ID shared by your faculty. A valid ID adds the meeting to your invitations. Accept or decline to respond.</p>
        <form className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={async e=>{
          e.preventDefault(); if(joinSearching) return;
          const code=joinCode.trim().toUpperCase();
          setJoinSearching(true); setJoinError(''); setJoinResult(null);
          try {
            const result = await api.joinSupervisionMeetingByCode(code);
            setJoinResult(result.meeting);
            await queryClient.invalidateQueries({queryKey: listKey});
          } catch (error) {setJoinError(error?.message || 'Unable to find meeting. Please try again.');}
          finally {setJoinSearching(false);}
        }}>
          <input autoFocus required disabled={joinSearching} value={joinCode} onChange={e=>{setJoinCode(e.target.value);setJoinResult(null);setJoinError('');}} placeholder="RF-2026-XXXX" aria-label="Meeting ID" className="min-w-0 flex-1 rounded-full border border-zinc-200 bg-transparent px-4 py-2 text-sm outline-zinc-500 dark:border-zinc-700"/>
          <button type="submit" disabled={joinSearching || !joinCode.trim()} className={primary}><Search size={15}/> {joinSearching ? 'Searching…' : 'Find meeting'}</button>
        </form>
        {joinError && <p role="alert" className="text-sm text-rose-600">{joinError}</p>}
        {joinResult && <div className="rounded-[24px] border border-zinc-200 p-4 space-y-2 dark:border-zinc-700"><h3 className="font-semibold">{joinResult.title}</h3><p className={cn(muted,'text-sm')}>{joinResult.meeting_date} · {joinResult.start_time?.slice(0,5)} – {joinResult.end_time?.slice(0,5)}</p><p className="text-sm">{joinResult.mentor_name || 'Faculty'} · {joinResult.status} · {getResponse(joinResult,studentId)}</p><button type="button" className={primary} onClick={()=>navigate(`${root}/${encodeURIComponent(joinResult.id)}`)}>{getResponse(joinResult,studentId) === 'accepted' ? 'Open meeting' : 'View invitation'}</button></div>}
      </section>}
      <div className="hidden space-y-3 sm:block">
        <PendingBanner
          count={ready ? counts.pending : 0}
          onReview={() => showStatus('pending')}
        />
        <DashboardCounts
          counts={counts}
          status={values.status}
          onChange={showStatus}
          ready={ready}
        />
        <UpcomingMeeting
          meeting={upcoming}
          studentId={studentId}
          invitation={invitation}
        />
        <MeetingOverview
          counts={counts}
          ready={ready}
          mentorNames={mentorNames}
        />
        {meetings.length > 0 && (
          <WeekSchedule
            meetings={meetings}
            today={now}
            selectedDay={values.day}
            onSelect={(value) => {
              setValues((current) => ({
                ...current,
                day: value,
                date: 'any',
              }));
            }}
          />
        )}
      </div>
      <MeetingToolbar
        values={values}
        view={view}
        update={update}
        setView={setView}
        clear={clear}
        hasFilters={hasFilters}
        resultCount={visible.length}
        totalCount={meetings.length}
        ready={ready}
      />
      <section id="student-meeting-list" aria-labelledby="student-meeting-list-heading" className="scroll-mt-24 space-y-3 sm:space-y-4">
        <h2 id="student-meeting-list-heading" tabIndex={-1} className={cn('flex items-center justify-center gap-2 text-lg sm:justify-start', heading)}>
          <span className={cn(iconBox, 'h-9 w-9')}>
            <CalendarClock size={17} />
          </span>
          {values.status === 'all' ? 'Your meetings' : activeStatus}
        </h2>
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
                <>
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
                        compact={false}
                        listView={view === 'list'}
                        invitation={invitation}
                      />
                    ))}
                  </div>
                </>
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
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const { user } = useAuth();

  return (
    <div className="student-project-frame">
      <div ref={pageRef} className="meeting-room-page min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
        <style>{pageStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={[{ label: 'Meeting Room', icon: Video }]} />
        </div>
        {user?.id && <MeetingList studentId={user.id} />}
      </div>
    </div>
  );
}
