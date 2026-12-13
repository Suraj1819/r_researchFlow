import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clipboard,
  Clock3,
  ExternalLink,
  FileText,
  Link2,
  LockKeyhole,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  UserRound,
  ShieldCheck,
  GraduationCap,
  Users,
  Video,
  XCircle,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import {
  root,
  getResponse,
  Status,
  MeetingRoomHeader,
} from './MeetingRoomShared';

/* ------------------------------------------------------------------ */
/* Design tokens (Faculty + Student dashboard जैसे)                    */
/* ------------------------------------------------------------------ */

const pageStyles = `
  .meeting-details-page {
    box-sizing: border-box;
    container: meeting-page / inline-size;
    padding-block-start: 0.5rem;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
    overflow-wrap: anywhere;
  }
  .meeting-details-page :is(a, button, input, select, textarea):focus-visible {
    outline: 2px solid #6366f1;
    outline-offset: 2px;
  }
  .meeting-facts { grid-template-columns: minmax(0, 1fr); }
  @container meeting-page (min-width: 24rem) {
    .meeting-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container meeting-page (min-width: 56rem) {
    .meeting-facts { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
`;

const card =
  'min-w-0 rounded-[22px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:rounded-[28px]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-slate-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20';

const cardTint = {
  sky: 'border-sky-100 bg-sky-50/75 dark:border-sky-500/25 dark:bg-sky-950/35',
  emerald:
    'border-emerald-100 bg-emerald-50/75 dark:border-emerald-500/25 dark:bg-emerald-950/35',
  amber:
    'border-amber-100 bg-amber-50/75 dark:border-amber-500/25 dark:bg-amber-950/35',
  violet:
    'border-indigo-100 bg-indigo-50/75 dark:border-indigo-500/25 dark:bg-indigo-950/35',
  red: 'border-rose-100 bg-rose-50/75 dark:border-rose-500/25 dark:bg-rose-950/35',
  neutral:
    'border-slate-100 bg-slate-50 dark:border-white/10 dark:bg-slate-900',
};

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber:
    'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet:
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  neutral:
    'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const muted = 'text-slate-600 dark:text-neutral-400';
const heading =
  'font-semibold tracking-tight text-neutral-900 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-[12px] sm:rounded-[14px]';

const primary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:px-5';

const secondary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05] sm:px-4';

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
          'flex flex-wrap items-start justify-between gap-2 border-b px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5',
          cardTint[tone] || cardTint.neutral,
        )}
      >
        <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
          {Icon && (
            <span
              className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES[tone])}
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

function FactTile({ icon: Icon, label, value, tone = 'sky' }) {
  return (
    <div
      className={cn(
        card,
        cardHover,
        'flex items-center gap-2.5 rounded-[20px] p-3.5',
      )}
    >
      <span className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
        <Icon aria-hidden="true" size={16} strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className={cn('text-xs font-medium', muted)}>{label}</p>
        <p
          className={cn(
            'mt-0.5 break-words text-sm tabular-nums',
            heading,
          )}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function MeetingFactsGrid({ meeting, invited }) {
  const start = formatClock(meeting.start_time);
  const end = formatClock(meeting.end_time);
  return (
    <div className="meeting-facts grid gap-3">
      <FactTile
        icon={CalendarDays}
        label="Date"
        value={
          meeting.meeting_date
            ? formatDate(`${meeting.meeting_date}T12:00:00`)
            : '—'
        }
        tone="sky"
      />
      <FactTile
        icon={Clock3}
        label="Time"
        value={`${start} – ${end}`}
        tone="amber"
      />
      <FactTile
        icon={meeting.meeting_mode === 'online' ? Video : MapPin}
        label="Mode"
        value={modeLabel(meeting.meeting_mode)}
        tone="violet"
      />
      <FactTile
        icon={Users}
        label="Invited"
        value={
          invited != null
            ? `${invited} student${invited === 1 ? '' : 's'}`
            : 'Hidden until accepted'
        }
        tone="emerald"
      />
    </div>
  );
}

function StudentAvatar({ url, name }) {
  const [broken, setBroken] = useState(false);
  const imageUrl = typeof url === 'string' ? url.trim() : '';
  return (
    <span
      className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-indigo-100 text-xs font-semibold text-indigo-700 shadow-sm dark:border-slate-800 dark:bg-indigo-500/20 dark:text-indigo-200"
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
      className={cn(
        card,
        cardHover,
        'flex min-w-0 items-center gap-3 rounded-[20px] p-3.5 sm:rounded-[22px] sm:p-4',
      )}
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
      className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-white/10"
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
      tone="violet"
      labelId="meeting-tools-heading"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map(
          ({ key, title, description, tone, icon: Icon, run }) => {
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
                  cardHover,
                  'flex min-w-0 items-center gap-3 rounded-[20px] p-3.5 text-left focus-visible:ring-2 focus-visible:ring-indigo-500',
                )}
              >
                <span className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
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
            cardTint[feedback.fallback ? 'amber' : 'emerald'],
            'mt-3 space-y-2 rounded-[20px] border px-3.5 py-3',
          )}
        >
          <p
            role="status"
            className="text-sm font-medium text-neutral-800 dark:text-neutral-100"
          >
            {feedback.message}
          </p>
          {feedback.fallback && (
            <input
              aria-label="Link to copy"
              readOnly
              value={feedback.fallback}
              onFocus={(event) => event.currentTarget.select()}
              className="min-h-11 w-full rounded-[14px] border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-white"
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
      tone="emerald"
      className="scroll-mt-24"
    >
      <div className="space-y-4">
        <label className="relative block">
          <Search
            size={16}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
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
            className="min-h-11 w-full rounded-[16px] border border-slate-200 bg-white pl-10 pr-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        {shown.length ? (
          <>
            <p role="status" className={cn('text-xs tabular-nums', muted)}>
              Showing {start + 1}–{start + shown.length} of{' '}
              {visible.length} students
            </p>
            <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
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
                TONES.neutral,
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
      tone="violet"
      action={
        <div className="flex flex-wrap gap-2">
          <Status value={meeting.status} />
          <Status value={response} />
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
              'rounded-[16px] bg-slate-50 p-3 text-sm dark:bg-white/[0.05]',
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
        {people.map(([Icon, label, names, tone]) => (
          <div
            key={label}
            className={cn(
              card,
              cardHover,
              'flex min-w-0 items-start gap-3 rounded-[20px] p-3.5',
            )}
          >
            <span className={cn(iconBox, TONES[tone], 'h-9 w-9')}>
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
  const statusTone =
    meeting?.status === 'completed'
      ? 'emerald'
      : meeting?.status === 'cancelled'
        ? 'red'
        : 'sky';

  useEffect(() => {
    heading_.current?.focus({ preventScroll: true });
  }, [meetingId]);

  return (
    <div className="space-y-3 sm:space-y-5">
      <section
        className={cn(card, cardHover, 'overflow-hidden')}
        aria-labelledby="student-meeting-details"
      >
        <div
          className={cn(
            cardTint[statusTone],
            'flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5',
          )}
        >
          <span className={cn(iconBox, TONES[statusTone], 'h-9 w-9')}>
            <CalendarDays size={17} aria-hidden="true" />
          </span>
          {meeting && !meetingQuery.isError && (
            <Status value={meeting.status} />
          )}
        </div>
        <div className="space-y-4 px-4 py-3.5 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2
              ref={heading_}
              tabIndex={-1}
              id="student-meeting-details"
              className={cn(
                'min-w-0 break-words text-xl [overflow-wrap:anywhere] sm:text-3xl',
                heading,
              )}
            >
              {meeting?.title || 'Meeting details'}
            </h2>
            {meeting && !meetingQuery.isError && (
              <Status value={ownResponse} />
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
                className="animate-spin text-indigo-500"
                aria-hidden="true"
              />{' '}
              Loading meeting…
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.02] sm:px-5">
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
          <span className={cn(iconBox, 'mx-auto h-12 w-12', TONES.red)}>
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
          className="rounded-[20px] border border-rose-100 bg-rose-50/75 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/25 dark:bg-rose-950/35 dark:text-rose-300"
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
                tone="emerald"
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-neutral-800 dark:text-neutral-200">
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
                tone="sky"
              >
                {url ? (
                  <div className="space-y-3">
                    <p className="break-all rounded-[16px] bg-slate-50 px-3 py-2.5 text-sm text-neutral-800 dark:bg-white/[0.05] dark:text-neutral-200">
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
                tone="amber"
                className={
                  meeting.location || meeting.meeting_mode === 'online'
                    ? undefined
                    : 'lg:col-span-2'
                }
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-neutral-800 dark:text-neutral-200">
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
              tone="violet"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Status value={ownResponse} />
                <button
                  type="button"
                  className={cn(
                    secondary,
                    'border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300',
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
                  className="mt-3 text-sm text-rose-700 dark:text-rose-300"
                >
                  {responseMutation.error?.message ||
                    'Could not save your response.'}
                </p>
              )}
              {responseMutation.isSuccess && (
                <p
                  role="status"
                  className="mt-3 text-sm text-emerald-700 dark:text-emerald-300"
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
              <span className={cn(iconBox, 'h-9 w-9', TONES.neutral)}>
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
  const { meetingId } = useParams();
  const { user } = useAuth();

  return (
    <div className="meeting-details-page min-w-0 space-y-3 pb-6 text-slate-950 dark:text-white sm:space-y-5 sm:pb-8">
      <style>{pageStyles}</style>
      <MeetingRoomHeader details />
      {user?.id && meetingId && (
        <MeetingDetails
          key={meetingId}
          meetingId={meetingId}
          studentId={user.id}
        />
      )}
    </div>
  );
}
