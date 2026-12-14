import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../../features/auth/AuthContext';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from '../student/StudentGroupBreadcrumb';
import {
  root,
  getResponse,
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

const Bell = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M12 2a2 2 0 0 1 2 2v.3a6.5 6.5 0 0 1 4.5 6.2V14l2 2.5a1 1 0 0 1-.8 1.6H4.3a1 1 0 0 1-.8-1.6l2-2.5v-3.5A6.5 6.5 0 0 1 10 4.3V4a2 2 0 0 1 2-2Zm-3 17h6a3 3 0 0 1-6 0Z" /></Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const CalendarPlus = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M4 4h3V2h2v2h6V2h2v2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 4v2h16V8Zm7 4v3H8v2h3v3h2v-3h3v-2h-3v-3Z" /></Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const Clipboard = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M9 2h6l1 3h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Zm-1 9v2h8v-2Zm0 4v2h6v-2Z" /></Icon>
);

const Clock3 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const ExternalLink = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const FileText = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z" /></Icon>
);

const Link2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M8.5 6h3v2.5h-3a3.5 3.5 0 0 0 0 7h3V18h-3a6 6 0 0 1 0-12Zm7 0a6 6 0 0 1 0 12h-3v-2.5h3a3.5 3.5 0 0 0 0-7h-3V6zM7 11h10v2H7z" />
  </Icon>
);

const LockKeyhole = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const MapPin = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M12 2a8 8 0 0 0-8 8c0 5.5 8 12 8 12s8-6.5 8-12a8 8 0 0 0-8-8Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" /></Icon>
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

const ShieldCheck = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" /></Icon>
);

const GraduationCap = (p) => (
  <Icon {...p}><path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" /></Icon>
);

const Users = (p) => (
  <Icon {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></Icon>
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
/* Design tokens (Faculty + Student dashboard जैसे)                    */
/* ------------------------------------------------------------------ */

const pageStyles = `
  .meeting-details-page {
    box-sizing: border-box;
    container: meeting-page / inline-size;
    padding-block-start: 0.25rem;
    padding-inline: clamp(0.2rem, 1%, 1rem);
    overflow-wrap: break-word;
    word-break: normal;
  }
  .meeting-details-page :is(a, button, input:not(.meeting-roster-search), select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
  .meeting-details-page .meeting-roster-search,
  .meeting-details-page .meeting-roster-search:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }
`;

const card =
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 sm:rounded-[22px]';
const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';
const primary = cn(buttonBase, 'border-zinc-300 bg-zinc-200 text-zinc-950 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white');
const secondary = cn(buttonBase, 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200');

const heading =
  'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300';
const insetSurface = 'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';

const muted = 'text-zinc-600 dark:text-zinc-400';

const rosterPageSize = 12;
const meetingRefreshInterval = 30_000;

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function joinLink(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function formatClock(value) {
  const match = /^(\d{2}):(\d{2})/.exec(value || '');
  if (!match) return value || '—';
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const twelve = hours % 12 || 12;
  return `${twelve}:${match[2]} ${suffix}`;
}

function modeLabel(mode) {
  if (mode === 'online') return 'Online';
  if (mode === 'in_person') return 'In person';
  return mode ? String(mode).replaceAll('_', ' ') : '—';
}

/* ------------------------------------------------------------------ */
/* UI building blocks                                                 */
/* ------------------------------------------------------------------ */

function MeetingStatus({ value }) {
  const label = String(value || 'Pending').replaceAll('_', ' ');
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-zinc-500 dark:bg-zinc-400" />
      {label}
    </span>
  );
}

function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
  icon: Icon,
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
          'flex flex-wrap items-start justify-between gap-2 border-b px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5',
          insetSurface,
        )}
      >
        <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
          {Icon && (
            <span
              className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9')}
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
      <div className="flex-1 p-3.5 sm:p-5">{children}</div>
    </section>
  );
}

function MeetingFact({ icon: Icon, label, value }) {
  return (
    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-2.5">
      <dt className={cn('flex items-center gap-2 text-sm', muted)}>
        <span className={cn(iconBox, 'h-6 w-6')}>
          <Icon size={14} />
        </span>
        {label}
      </dt>
      <dd className="min-w-0 break-words text-right text-sm font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">{value}</dd>
    </div>
  );
}

function MeetingFactsGrid({ meeting, invited }) {
  const start = formatClock(meeting.start_time);
  const end = formatClock(meeting.end_time);
  return (
    <dl className="divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60">
      <MeetingFact
        icon={CalendarDays}
        label="Date"
        value={
          meeting.meeting_date
            ? formatDate(`${meeting.meeting_date}T12:00:00`)
            : '—'
        }
      />
      <MeetingFact
        icon={Clock3}
        label="Time"
        value={`${start} – ${end}`}
      />
      <MeetingFact
        icon={meeting.meeting_mode === 'online' ? Video : MapPin}
        label="Mode"
        value={modeLabel(meeting.meeting_mode)}
      />
      <MeetingFact
        icon={Users}
        label="Invited"
        value={
          invited != null
            ? `${invited} student${invited === 1 ? '' : 's'}`
            : 'Hidden until accepted'
        }
      />
    </dl>
  );
}

function StudentAvatar({ url, name }) {
  const [broken, setBroken] = useState(false);
  const imageUrl = typeof url === 'string' ? url.trim() : '';
  return (
    <span
      className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-zinc-100 text-xs font-semibold text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-500/20 dark:text-zinc-200"
      aria-hidden="true"
    >
      {imageUrl && !broken ? (
        <img
          src={imageUrl}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : name ? (
        getInitials(name)
      ) : (
        <Users size={16} />
      )}
    </span>
  );
}

function StudentRosterCard({ participant }) {
  const { student } = participant;
  const name = student?.full_name?.trim();

  return (
    <li
      className="flex min-w-0 items-center gap-3 border-b border-zinc-100 py-3 last:border-b-0 dark:border-zinc-700/60"
    >
      <StudentAvatar
        key={student?.avatar_url || ''}
        url={student?.avatar_url}
        name={name}
      />
      <div className="min-w-0">
        <p className={cn('break-words text-sm', heading)}>
          {name || 'Name unavailable'}
        </p>
        <p className={cn('mt-1 break-all text-xs tabular-nums', muted)}>
          {student?.registration_number ||
            'Registration number unavailable'}
        </p>
      </div>
    </li>
  );
}

function RosterPagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Invited student pages"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4 dark:border-white/10"
    >
      <button
        type="button"
        disabled={page <= 1}
        className={secondary}
        onClick={() => onChange(page - 1)}
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Previous
      </button>
      <span
        aria-live="polite"
        className={cn('text-sm tabular-nums', muted)}
      >
        Page {page} of {pageCount}
      </span>
      <button
        type="button"
        disabled={page >= pageCount}
        className={secondary}
        onClick={() => onChange(page + 1)}
      >
        Next
        <ArrowRight size={15} aria-hidden="true" />
      </button>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar (.ics)                                                    */
/* ------------------------------------------------------------------ */

function escapeCalendarText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n|\r/g, '\\n')
    .replace(/[,;]/g, '\\$&');
}

function calendarDateTime(day, time) {
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || '');
  const clock = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time || '');
  if (!date || !clock) return null;

  const [, year, month, dateOfMonth] = date;
  const [, hours, minutes, seconds = '00'] = clock;
  if (Number(hours) > 23 || Number(minutes) > 59 || Number(seconds) > 59)
    return null;
  return `${year}${month}${dateOfMonth}T${hours}${minutes}${seconds}`;
}

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let output = '';
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      output += '\r\n ';
      bytes = 1;
    }
    output += character;
    bytes += size;
  }
  return output;
}

function meetingCalendar(meeting) {
  const start = calendarDateTime(meeting.meeting_date, meeting.start_time);
  const end = calendarDateTime(meeting.meeting_date, meeting.end_time);
  if (!start || !end || end <= start) return null;

  const timestamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
  const location =
    meeting.meeting_mode === 'in_person'
      ? meeting.location
      : joinLink(meeting.meeting_link);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ProjectHub//Meeting Room//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${escapeCalendarText(meeting.id)}@projecthub`,
    `DTSTAMP:${timestamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeCalendarText(meeting.title)}`,
    `DESCRIPTION:${escapeCalendarText(meeting.agenda)}`,
  ];
  if (location) lines.push(`LOCATION:${escapeCalendarText(location)}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return `${lines.map(foldCalendarLine).join('\r\n')}\r\n`;
}

function downloadCalendar(meeting) {
  const data = meetingCalendar(meeting);
  if (!data) return;

  const file = new Blob([data], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'projecthub-meeting.ics';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------------------------------------------ */
/* Meeting actions                                                    */
/* ------------------------------------------------------------------ */

function MeetingActions({ meeting, url }) {
  const [feedback, setFeedback] = useState(null);
  const scheduled = meeting.status === 'scheduled';
  const calendarReady = scheduled && Boolean(meetingCalendar(meeting));

  async function copy(text, key, label) {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ key, message: `${label} copied to clipboard.` });
    } catch {
      setFeedback({
        key,
        message: `Select and copy the ${label.toLowerCase()} below.`,
        fallback: text,
      });
    }
  }

  function pageLink() {
    const link = new URL(window.location.href);
    link.hash = '';
    return link.href;
  }

  function saveCalendar() {
    downloadCalendar(meeting);
    setFeedback({
      key: 'calendar',
      message:
        'Calendar file downloaded. Open it to add this meeting to your calendar.',
    });
  }

  const actions = [
    {
      key: 'page',
      title: 'Copy page link',
      description: 'Open this meeting in ProjectHub.',
      tone: 'violet',
      icon: Link2,
      run: () => copy(pageLink(), 'page', 'Meeting page link'),
    },
    ...(url && scheduled
      ? [
          {
            key: 'join',
            title: 'Copy join link',
            description: 'Copy the online meeting address.',
            tone: 'sky',
            icon: Clipboard,
            run: () => copy(url, 'join', 'Join link'),
          },
        ]
      : []),
    ...(calendarReady
      ? [
          {
            key: 'calendar',
            title: 'Add to calendar',
            description: 'Download a calendar event (.ics).',
            tone: 'emerald',
            icon: CalendarPlus,
            run: saveCalendar,
          },
        ]
      : []),
  ];

  return (
    <SectionCard
      id="meeting-actions"
      className="scroll-mt-24"
      title="Meeting actions"
      description="Share the meeting or save it to your calendar."
      icon={Link2}
      labelId="meeting-tools-heading"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map(
          ({ key, title, description, icon: Icon, run }) => {
            const copied =
              feedback?.key === key &&
              !feedback.fallback &&
              key !== 'calendar';
            return (
              <button
                key={key}
                type="button"
                onClick={run}
                className={cn(
                  card,
                  'flex min-w-0 items-center gap-3 rounded-[20px] p-3.5 text-left focus-visible:ring-2 focus-visible:ring-zinc-500',
                )}
              >
                <span className={cn(iconBox, 'h-9 w-9')}>
                  {copied ? (
                    <CheckCircle2 size={16} aria-hidden="true" />
                  ) : (
                    <Icon size={16} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn('block break-words text-sm', heading)}
                  >
                    {copied ? 'Copied' : title}
                  </span>
                  <span
                    className={cn('mt-1 block text-xs leading-5', muted)}
                  >
                    {description}
                  </span>
                </span>
              </button>
            );
          },
        )}
      </div>
      {feedback && (
        <div
          className={cn(
            insetSurface,
            'mt-3 space-y-2 rounded-[20px] border px-3.5 py-3',
          )}
        >
          <p
            role="status"
            className="text-sm font-medium text-zinc-800 dark:text-zinc-100"
          >
            {feedback.message}
          </p>
          {feedback.fallback && (
            <input
              aria-label="Link to copy"
              readOnly
              value={feedback.fallback}
              onFocus={(event) => event.currentTarget.select()}
              className="min-h-11 w-full rounded-full border border-zinc-200 bg-white px-3 text-sm text-zinc-900 dark:border-white/10 dark:bg-zinc-800 dark:text-white"
            />
          )}
        </div>
      )}
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Roster                                                             */
/* ------------------------------------------------------------------ */

function ParticipantRoster({ participants }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const term = search.trim().toLowerCase();
  const visible = participants
    .filter(({ student }) =>
      [student?.full_name, student?.registration_number].some((value) =>
        String(value ?? '')
          .toLowerCase()
          .includes(term),
      ),
    )
    .sort((a, b) =>
      (a.student?.full_name || '').localeCompare(
        b.student?.full_name || '',
      ),
    );

  const pageCount = Math.max(
    1,
    Math.ceil(visible.length / rosterPageSize),
  );
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * rosterPageSize;
  const shown = visible.slice(start, start + rosterPageSize);

  return (
    <SectionCard
      id="meeting-roster"
      labelId="student-meeting-roster"
      title={`Invited students (${participants.length})`}
      description="Search by name or registration number."
      icon={Users}
      className="scroll-mt-24"
    >
      <div className="space-y-4">
        <label className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-full border border-zinc-300 bg-white px-4 text-zinc-700 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none shrink-0 text-zinc-500"
          />
          <input
            type="search"
            value={search}
            aria-label="Search invited students"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name or registration number"
            className="meeting-roster-search min-h-10 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-inherit placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm"
          />
        </label>
        {shown.length ? (
          <>
            <p role="status" className={cn('text-xs tabular-nums', muted)}>
              Showing {start + 1}–{start + shown.length} of{' '}
              {visible.length} students
            </p>
            <ul className="grid gap-x-6 md:grid-cols-2">
              {shown.map((participant) => (
                <StudentRosterCard
                  key={participant.student_id}
                  participant={participant}
                />
              ))}
            </ul>
            <RosterPagination
              page={currentPage}
              pageCount={pageCount}
              onChange={(next) => {
                setPage(next);
                document.getElementById('student-meeting-roster')?.focus();
              }}
            />
          </>
        ) : (
          <div className="flex flex-col items-center px-5 py-8 text-center">
            <span
              className={cn(
                iconBox,
                'h-12 w-12 rounded-[24px]',
              )}
            >
              <Users size={21} aria-hidden="true" />
            </span>
            <p className={cn('mt-3 text-sm', muted)}>
              {participants.length
                ? 'No matching students.'
                : 'No invited students available.'}
            </p>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Invitation preview (locked state)                                  */
/* ------------------------------------------------------------------ */

function InvitationPreview({ meeting, response, mutation, retry }) {
  const canRespond =
    meeting.status === 'scheduled' &&
    response !== 'accepted' &&
    response !== 'declined';
  const busy = mutation.isPending;

  return (
    <SectionCard
      title="Meeting invitation"
      description={
        response === 'accepted'
          ? 'Your invitation is accepted. Refresh to load the meeting details.'
          : response === 'declined'
            ? 'Declined invitations cannot be accepted again.'
            : 'Accept to unlock the agenda, meeting link and participant list.'
      }
      icon={LockKeyhole}
      action={
        <div className="flex flex-wrap gap-2">
          <MeetingStatus value={meeting.status} />
          <MeetingStatus value={response} />
        </div>
      }
    >
      <div className="space-y-4">
        {canRespond && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={primary}
              onClick={() => mutation.mutate('accepted')}
              disabled={busy}
            >
              {busy && mutation.variables === 'accepted' ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2 size={16} aria-hidden="true" />
              )}
              {busy && mutation.variables === 'accepted'
                ? 'Accepting…'
                : 'Accept invitation'}
            </button>
            {response !== 'declined' && (
              <button
                type="button"
                className={secondary}
                onClick={() => mutation.mutate('declined')}
                disabled={busy}
              >
                <XCircle size={16} aria-hidden="true" />
                Decline
              </button>
            )}
          </div>
        )}
        {response === 'accepted' && (
          <button
            type="button"
            className={secondary}
            onClick={retry}
            disabled={busy}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Load meeting details
          </button>
        )}
        {!canRespond && response !== 'accepted' && (
          <p
            className={cn(
              'rounded-[16px] bg-zinc-50 p-3 text-sm dark:bg-white/[0.05]',
              muted,
            )}
          >
            {response === 'declined'
              ? 'Your decline has been recorded.'
              : 'This meeting is no longer accepting responses.'}
          </p>
        )}
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Meeting details                                                    */
/* ------------------------------------------------------------------ */

function SupervisionTeam({ meeting }) {
  const people = [
    [
      UserRound,
      'Meeting supervisor',
      meeting.supervisor_names?.length
        ? meeting.supervisor_names
        : [
            meeting.supervisor_name ||
              (!meeting.supervisor_id ? meeting.host_name : null),
          ].filter(Boolean),
      'violet',
    ],
    [
      ShieldCheck,
      'Coordinator',
      meeting.coordinator_names ??
        [meeting.coordinator_name].filter(Boolean),
      'sky',
    ],
    [
      GraduationCap,
      'Faculty supervision',
      meeting.faculty_supervision_names ??
        [meeting.faculty_supervision_name].filter(Boolean),
      'emerald',
    ],
  ];

  return (
    <div className="space-y-2" role="group" aria-label="Supervision team">
      <p className={cn('text-xs font-semibold', muted)}>
        Supervision team
      </p>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {people.map(([Icon, label, names]) => (
          <div
            key={label}
            className={cn(
              card,
              'flex min-w-0 items-start gap-3 rounded-[20px] p-3.5',
            )}
          >
            <span className={cn(iconBox, 'h-9 w-9')}>
              <Icon size={17} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className={cn('text-xs font-medium', muted)}>{label}</dt>
              <dd className={cn('mt-1 break-words text-sm', heading)}>
                {names.length ? (
                  <ul className="space-y-0.5">
                    {names.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                ) : (
                  'Unassigned'
                )}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

function MeetingDetails({ meetingId, studentId }) {
  const queryClient = useQueryClient();
  const heading_ = useRef(null);
  const queryKey = ['student-meeting-invitation', studentId, meetingId];
  const listKey = ['student-supervision-meetings', studentId];
  const meetingQuery = useQuery({
    queryKey,
    queryFn: () => api.getSupervisionMeeting(meetingId),
    retry: false,
    refetchInterval: meetingRefreshInterval,
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
  });
  const responseMutation = useMutation({
    mutationFn: (response) =>
      api.respondToSupervisionMeeting(meetingId, response),
    onSuccess: async ({ participant }) => {
      const response = participant.response;
      const updateResponse = (meeting) => ({
        ...meeting,
        participants: (meeting.participants || []).map((item) =>
          item.student_id === studentId ? { ...item, response } : item,
        ),
      });
      await Promise.all([
        queryClient.cancelQueries({ queryKey }),
        queryClient.cancelQueries({ queryKey: listKey }),
      ]);
      queryClient.setQueryData(queryKey, (data) => {
        if (!data?.meeting) return data;
        if (response === 'accepted')
          return { ...data, meeting: updateResponse(data.meeting) };
        const {
          id,
          title,
          meeting_date,
          start_time,
          end_time,
          meeting_mode,
          status,
        } = data.meeting;
        return {
          ...data,
          meeting: {
            id,
            title,
            meeting_date,
            start_time,
            end_time,
            meeting_mode,
            status,
            details_unlocked: false,
            participants: [{ student_id: studentId, response }],
          },
        };
      });
      queryClient.setQueryData(listKey, (data) =>
        data?.meetings
          ? {
              ...data,
              meetings: data.meetings.map((item) =>
                item.id === meetingId ? updateResponse(item) : item,
              ),
            }
          : data,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: listKey }),
      ]);
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: listKey });
    },
  });
  const meeting = meetingQuery.data?.meeting;
  const ownResponse = meeting
    ? getResponse(meeting, studentId)
    : 'pending';
  const unlocked =
    meeting?.details_unlocked === true && ownResponse === 'accepted';
  const url =
    unlocked && meeting?.meeting_mode === 'online'
      ? joinLink(meeting.meeting_link)
      : null;
  const invited = unlocked ? (meeting.participants || []).length : null;

  useEffect(() => {
    heading_.current?.focus({ preventScroll: true });
  }, [meetingId]);

  return (
    <div className="space-y-3 pb-16 sm:space-y-5 sm:pb-0">
      <section
        className={cn(card, 'overflow-hidden')}
        aria-labelledby="student-meeting-details"
      >
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
              <span className={cn(iconBox, 'h-11 w-11 sm:h-14 sm:w-14')}>
                <CalendarDays size={22} />
              </span>
              <h1
                ref={heading_}
                tabIndex={-1}
                id="student-meeting-details"
                className={cn(
                  'min-w-0 flex-1 break-words text-lg leading-snug sm:text-3xl sm:leading-tight',
                  heading,
                )}
              >
                {meeting?.title || 'Meeting details'}
              </h1>
            </div>
            {meeting && !meetingQuery.isError && (
              <div className="flex flex-wrap items-center gap-2 pl-14 sm:pl-0">
                <MeetingStatus value={meeting.status} />
                <MeetingStatus value={ownResponse} />
              </div>
            )}
          </div>
          {meeting && !meetingQuery.isError && (
            <MeetingFactsGrid meeting={meeting} invited={invited} />
          )}
          {unlocked && !meetingQuery.isError && (
            <SupervisionTeam meeting={meeting} />
          )}
          {meetingQuery.isPending && (
            <p
              role="status"
              className={cn('flex items-center gap-2 text-sm', muted)}
            >
              <Loader2
                size={16}
                className="animate-spin text-zinc-500"
                aria-hidden="true"
              />{' '}
              Loading meeting…
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60 sm:px-6">
          <div className="flex flex-wrap gap-2">
            <Link to={root} className={secondary}>
              <ArrowLeft size={16} aria-hidden="true" /> All meetings
            </Link>
            <Link to="/app/notifications" className={secondary}>
              <Bell size={15} aria-hidden="true" /> Notifications
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={secondary}
              disabled={meetingQuery.isFetching}
              onClick={() => {
                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                meetingQuery.refetch();
              }}
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={meetingQuery.isFetching ? 'animate-spin' : ''}
              />{' '}
              Refresh
            </button>
            {unlocked &&
              !meetingQuery.isError &&
              url &&
              meeting.status === 'scheduled' && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primary}
                >
                  Join online <ExternalLink size={15} aria-hidden="true" />
                </a>
              )}
          </div>
        </div>
      </section>

      {unlocked && !meetingQuery.isError && (
        <nav
          aria-label="Meeting sections"
          className={cn(card, 'flex flex-wrap gap-2 p-3 sm:px-5')}
        >
          {(url || meeting.meeting_mode === 'online') && (
            <a href="#meeting-link" className={secondary}>
              Meeting link
            </a>
          )}
          {meeting.location && (
            <a href="#meeting-location" className={secondary}>
              Location
            </a>
          )}
          {meeting.agenda && (
            <a href="#meeting-agenda" className={secondary}>
              Agenda
            </a>
          )}
          <a href="#meeting-actions" className={secondary}>
            Meeting actions
          </a>
          <a href="#meeting-roster" className={secondary}>
            <Users size={15} aria-hidden="true" /> Invited students
          </a>
        </nav>
      )}

      {/* Error */}
      {meetingQuery.isError && (
        <section className={cn(card, 'p-6 text-center sm:p-10')}>
          <span className={cn(iconBox, 'mx-auto h-12 w-12')}>
            <AlertCircle size={21} aria-hidden="true" />
          </span>
          <h3 className={cn('mt-4 text-lg', heading)}>
            Meeting unavailable
          </h3>
          <p
            role="alert"
            className={cn(
              'mx-auto mt-2 max-w-md text-sm leading-6',
              muted,
            )}
          >
            {meetingQuery.error?.message || 'This meeting is unavailable.'}
          </p>
          <button
            type="button"
            onClick={() => meetingQuery.refetch()}
            className={cn(primary, 'mt-5')}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
        </section>
      )}

      {/* Locked: invitation */}
      {meeting && !meetingQuery.isError && !unlocked && (
        <InvitationPreview
          meeting={meeting}
          response={ownResponse}
          mutation={responseMutation}
          retry={() => meetingQuery.refetch()}
        />
      )}
      {responseMutation.isError && !unlocked && (
        <p
          role="alert"
          className="rounded-[20px] border border-zinc-100 bg-zinc-50/75 px-4 py-3 text-sm text-zinc-700 dark:border-zinc-500/25 dark:bg-zinc-950/35 dark:text-zinc-300"
        >
          {responseMutation.error?.message ||
            'Could not save your response.'}
        </p>
      )}

      {/* Unlocked */}
      {unlocked && !meetingQuery.isError && (
        <>
          <div className="grid min-w-0 gap-3 sm:gap-5 lg:grid-cols-2">
            {meeting.location && (
              <SectionCard
                id="meeting-location"
                className="scroll-mt-24"
                title="Location"
                description="Where the meeting takes place."
                icon={MapPin}
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                  {meeting.location}
                </p>
              </SectionCard>
            )}

            {meeting.meeting_mode === 'online' && (
              <SectionCard
                id="meeting-link"
                className="scroll-mt-24"
                title="Meeting link"
                description="Join from any device."
                icon={Video}
              >
                {url ? (
                  <div className="space-y-3">
                    <p className="break-all rounded-[16px] bg-zinc-50 px-3 py-2.5 text-sm text-zinc-800 dark:bg-white/[0.05] dark:text-zinc-200">
                      {url}
                    </p>
                    {meeting.status === 'scheduled' && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={primary}
                      >
                        Join online{' '}
                        <ExternalLink size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ) : (
                  <p className={cn('text-sm', muted)}>
                    The host hasn’t added a meeting link yet.
                  </p>
                )}
              </SectionCard>
            )}

            {meeting.agenda && (
              <SectionCard
                id="meeting-agenda"
                title="Agenda"
                description="Topics to be discussed."
                icon={FileText}
                className={
                  meeting.location || meeting.meeting_mode === 'online'
                    ? undefined
                    : 'lg:col-span-2'
                }
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                  {meeting.agenda}
                </p>
              </SectionCard>
            )}
          </div>

          {meeting.status === 'scheduled' ? (
            <SectionCard
              title="Your response"
              description="Declining is final and will lock the meeting details again."
              icon={CheckCircle2}
            >
              <div className="flex flex-wrap items-center gap-2">
                <MeetingStatus value={ownResponse} />
                <button
                  type="button"
                  className={cn(
                    secondary,
                    'border-zinc-200 text-zinc-700 dark:border-zinc-500/30 dark:text-zinc-300',
                  )}
                  disabled={responseMutation.isPending}
                  onClick={() => responseMutation.mutate('declined')}
                >
                  {responseMutation.isPending ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle size={16} aria-hidden="true" />
                  )}
                  {responseMutation.isPending
                    ? 'Declining…'
                    : 'Decline invitation'}
                </button>
              </div>
              {responseMutation.isError && (
                <p
                  role="alert"
                  className="mt-3 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  {responseMutation.error?.message ||
                    'Could not save your response.'}
                </p>
              )}
              {responseMutation.isSuccess && (
                <p
                  role="status"
                  className="mt-3 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  Response saved.
                </p>
              )}
            </SectionCard>
          ) : (
            <p
              role="status"
              className={cn(
                card,
                'flex items-center gap-3 p-4 text-sm',
                muted,
              )}
            >
              <span className={cn(iconBox, 'h-9 w-9')}>
                <AlertCircle size={16} aria-hidden="true" />
              </span>
              {meeting.status === 'cancelled'
                ? 'This meeting was cancelled. Invitations are closed.'
                : 'The meeting has ended. Your last response is shown above.'}
            </p>
          )}

          <MeetingActions meeting={meeting} url={url} />
          <ParticipantRoster participants={meeting.participants || []} />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function MeetingRoomDetailsPage() {
  const pageRef = useRef(null);
  const { meetingId } = useParams();
  const { user } = useAuth();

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
  }, [meetingId]);

  return (
    <div className="student-project-frame">
      <div ref={pageRef} className="meeting-details-page min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
        <style>{pageStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={[
            { label: 'Meeting Room', to: root, icon: Video },
            { label: 'Meeting details', icon: CalendarDays },
          ]} />
        </div>
        {user?.id && meetingId && (
          <MeetingDetails
            key={meetingId}
            meetingId={meetingId}
            studentId={user.id}
          />
        )}
      </div>
    </div>
  );
}
