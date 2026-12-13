import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BellRing,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Flag,
  LayoutGrid,
  List,
  Loader2,
  LockKeyhole,
  PieChart,
  RefreshCw,
  Search,
  UserRound,
  Video,
  XCircle,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import {
  root,
  card,
  cardHover,
  hoverArrow,
  muted,
  primary,
  secondary,
  tones,
  getResponse,
  MeetingFacts,
  Status,
  MeetingRoomHeader,
} from './MeetingRoomShared';

/* ------------------------------------------------------------------ */
/* Config                                                             */
/* ------------------------------------------------------------------ */

const pageStyles = `
  .meeting-room-page {
    box-sizing: border-box;
    container: meeting-room / inline-size;
    padding-block-start: 0.5rem;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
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
  .meeting-room-page :is(a, button, input, select, textarea):focus-visible {
    outline: 2px solid #6366f1;
    outline-offset: 2px;
  }
`;

const heading =
  'font-semibold tracking-tight text-slate-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-xl';
const cardTint = {
  ...tones,
  violet: tones.indigo,
  red: tones.rose,
  neutral:
    'border-slate-100 bg-slate-50 dark:border-white/10 dark:bg-slate-900',
};
const TONES = cardTint;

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
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-slate-950 dark:text-white">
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
        className="flex h-2.5 overflow-hidden rounded-full bg-slate-200/90 dark:bg-white/10"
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
            <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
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

function MeetingHero({ counts, ready, fetching, onRefresh }) {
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
        cardTint.violet,
        'bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-4 dark:from-indigo-950/60 dark:via-neutral-900 dark:to-slate-900 sm:p-6',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              iconBox,
              'h-11 w-11 sm:h-14 sm:w-14',
              TONES.violet,
            )}
          >
            <Video size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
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
        <button
          type="button"
          onClick={onRefresh}
          disabled={fetching}
          className={cn(secondary, 'shrink-0')}
        >
          <RefreshCw
            size={15}
            aria-hidden="true"
            className={fetching ? 'animate-spin' : ''}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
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
        'flex flex-col gap-3 border-amber-200/80 bg-amber-50/60 p-3.5 dark:border-amber-500/25 dark:bg-amber-500/[0.06] sm:flex-row sm:items-center sm:justify-between sm:p-4',
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className={cn(iconBox, 'h-10 w-10', TONES.amber)}>
          <BellRing size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">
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
              cardTint[tone],
              cardHover,
              'flex min-h-20 items-start justify-between gap-2 p-3 text-left sm:min-h-28 sm:p-4',
              index === 0 && 'col-span-2 md:col-span-1',
            )}
          >
            <div className="min-w-0">
              <p
                className={cn('text-[11px] font-medium sm:text-sm', muted)}
              >
                {label}
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-neutral-900 dark:text-white sm:mt-2 sm:text-3xl">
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
                TONES[tone],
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
      bar: 'bg-slate-400',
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
      bar: 'bg-slate-400',
    });

  return (
    <SectionCard title="Meeting overview" icon={PieChart} tone="emerald">
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <div className={cn(card, 'space-y-3 rounded-[20px] p-4')}>
          <div className="flex flex-wrap items-center gap-3">
            <ProgressRing percent={acceptedRate} />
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
        <div className={cn(card, 'space-y-3 rounded-[20px] p-4')}>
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
            'space-y-3 rounded-[20px] p-4 lg:col-span-2',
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
                    tones.indigo,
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
                'rounded-xl bg-slate-50 p-3 text-sm dark:bg-white/[0.04]',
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
  const start = datePlusDays(today, offset * 7);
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
            onClick={() => setOffset((week) => week - 1)}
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
            onClick={() => setOffset((week) => week + 1)}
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
                'flex min-h-16 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[14px] border px-0.5 py-2 text-center transition hover:border-indigo-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 sm:min-h-20 sm:gap-1 sm:rounded-[18px]',
                selected
                  ? 'border-slate-200 bg-indigo-50 text-indigo-800 dark:border-white/10 dark:bg-indigo-500/20 dark:text-indigo-200'
                  : isToday
                    ? 'border-indigo-200 bg-indigo-50/60 dark:border-indigo-400/30 dark:bg-indigo-500/10'
                    : 'border-slate-100 bg-slate-50 dark:border-white/10 dark:bg-white/[0.04]',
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
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200'
                    : 'invisible',
                )}
              >
                {count || 0}
              </span>
            </button>
          );
        })}
      </div>
      {selectedDay && (
        <button
          type="button"
          className={cn(secondary, 'mt-4')}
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

function MeetingCard({
  meeting,
  studentId,
  compact,
  featured,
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
        cardHover,
        'group relative isolate flex min-w-0 flex-col overflow-hidden',
        featured && 'shadow-md',
      )}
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
        <Status value={meeting.status} />
      </div>

      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col gap-3 px-4 py-3.5 sm:p-5',
          compact &&
            'xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] xl:items-start',
        )}
      >
        <div className="min-w-0 space-y-2">
          <h3
            className={cn(
              'break-words text-base [overflow-wrap:anywhere]',
              heading,
            )}
          >
            {meeting.title}
          </h3>
          <div className="flex flex-wrap gap-2">
            <Status value={response} />
          </div>
          {meeting.mentor_name && (
            <p
              className={cn(
                'flex min-w-0 items-start gap-1.5 text-xs',
                muted,
              )}
            >
              <UserRound
                size={14}
                className="mt-0.5 shrink-0 text-indigo-500"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                Assigned mentor{' '}
                <strong className="font-semibold">
                  {meeting.mentor_name}
                </strong>
              </span>
            </p>
          )}
        </div>
        <MeetingFacts meeting={meeting} />
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.02] sm:px-5">
        <Link
          to={`${root}/${encodeURIComponent(meeting.id)}`}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg text-sm font-semibold text-indigo-700 after:absolute after:inset-0 after:content-[''] dark:text-indigo-200"
          aria-label={`${accepted ? 'Open meeting' : 'View invitation'}: ${meeting.title}`}
        >
          {!accepted && <LockKeyhole size={14} aria-hidden="true" />}
          {accepted ? 'View details' : 'View invitation'}
          <ArrowRight
            size={15}
            className={hoverArrow}
            aria-hidden="true"
          />
        </Link>
        {canRespond && (
          <button
            type="button"
            className={cn(primary, 'relative z-10 min-h-9 px-3 sm:px-4')}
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
            {isUpdating ? 'Accepting…' : 'Accept invitation'}
          </button>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="relative z-10 border-t border-rose-100 bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:border-rose-500/25 dark:bg-rose-950/35 dark:text-rose-300"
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
      className="space-y-2.5"
      aria-labelledby="next-student-meeting"
    >
      <h2
        id="next-student-meeting"
        className="flex items-center gap-2 px-0.5 text-base font-semibold text-neutral-900 dark:text-white"
      >
        <span className={cn(iconBox, 'h-8 w-8', TONES.amber)}>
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
        className="min-h-11 w-full rounded-[16px] border border-slate-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-slate-950 dark:text-white"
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
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3 rounded-[20px] border border-slate-100 bg-slate-50/75 p-3 dark:border-white/10 dark:bg-white/[0.04] sm:p-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[10rem] flex-1">
          <span
            className={cn(
              'mb-1 hidden text-xs font-semibold sm:block',
              muted,
            )}
          >
            Search meetings
          </span>
          <span className="relative block">
            <Search
              size={16}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search meetings"
              value={values.search}
              onChange={(event) => update('search', event.target.value)}
              placeholder="Search title, agenda or location"
              className="min-h-11 w-full rounded-[16px] border border-slate-200 bg-white pl-10 pr-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </span>
        </label>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="meeting-filter-grid"
          onClick={() => setOpen((value) => !value)}
          className={cn(
            secondary,
            'sm:hidden',
            hasFilters && 'border-indigo-400 text-indigo-700',
          )}
        >
          <Filter size={15} aria-hidden="true" />
          Filters
        </button>

        <div
          role="group"
          aria-label="Meeting view"
          className="hidden gap-1 sm:flex"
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
                'aria-pressed:bg-indigo-50 aria-pressed:text-indigo-700 dark:aria-pressed:bg-indigo-500/15 dark:aria-pressed:text-indigo-200',
              )}
            >
              <Icon size={15} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        id="meeting-filter-grid"
        className={cn(
          'grid-cols-2 gap-2 sm:grid xl:grid-cols-4',
          open ? 'grid' : 'hidden',
        )}
      >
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

      {hasFilters && (
        <button type="button" onClick={clear} className={secondary}>
          <XCircle size={15} aria-hidden="true" />
          Clear search and filters
        </button>
      )}
    </div>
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
    <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
      <span
        className={cn(iconBox, 'h-12 w-12 rounded-[24px]', TONES[tone])}
      >
        <Icon size={21} aria-hidden="true" />
      </span>
      <h3 className={cn('mt-4 text-sm', heading)}>{title}</h3>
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
              'h-40 animate-pulse bg-slate-50 dark:bg-white/[0.02]',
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
  const meetingsQuery = useQuery({
    queryKey: listKey,
    queryFn: () => api.listSupervisionMeetings(),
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
      />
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
      <SectionCard
        id="student-meeting-list"
        labelId="student-meeting-list-heading"
        title={
          values.status === 'all' ? 'Meeting invitations' : activeStatus
        }
        description="Search, filter and open your meetings."
        icon={CalendarClock}
        tone="violet"
        className="scroll-mt-24"
        action={
          <span
            className={cn('hidden text-xs tabular-nums sm:inline', muted)}
          >
            {ready ? `${visible.length} of ${meetings.length}` : ''}
          </span>
        }
      >
        <div className="space-y-4">
          <MeetingToolbar
            values={values}
            view={view}
            update={update}
            setView={setView}
            clear={clear}
            hasFilters={hasFilters}
          />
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
                  className="rounded-[14px] border border-amber-100 bg-amber-50/75 px-3 py-2 text-sm text-amber-700 dark:border-amber-500/25 dark:bg-amber-950/35 dark:text-amber-300"
                >
                  Could not refresh. Showing the last loaded meetings.
                </p>
              )}
              {visible.length ? (
                <>
                  <p
                    role="status"
                    className={cn(
                      'hidden text-xs tabular-nums sm:block',
                      muted,
                    )}
                  >
                    {visible.length}{' '}
                    {visible.length === 1 ? 'meeting' : 'meetings'}
                  </p>
                  <div
                    className={cn(
                      'grid gap-3',
                      view === 'grid' && 'meeting-invitation-grid',
                    )}
                  >
                    {visible.map((meeting) => (
                      <MeetingCard
                        key={meeting.id}
                        meeting={meeting}
                        studentId={studentId}
                        compact={view === 'list'}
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
                      : 'Invitations from your supervisor will appear here.'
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
      </SectionCard>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function MeetingRoomPage() {
  const { user } = useAuth();

  return (
    <div className="meeting-room-page min-w-0 space-y-3 pb-6 text-slate-950 dark:text-white sm:space-y-5 sm:pb-8">
      <style>{pageStyles}</style>
      <MeetingRoomHeader />
      {user?.id && <MeetingList studentId={user.id} />}
    </div>
  );
}
