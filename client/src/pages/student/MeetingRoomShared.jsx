import { Link } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Clock3,
  Home,
  MapPin,
  Video,
} from 'lucide-react';
import { cn, formatDate } from '../../lib/utils';

const root = '/app/meetings';
const card =
  'min-w-0 rounded-[22px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:rounded-[26px]';
const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-slate-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20';
const hoverArrow =
  'motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-within:translate-x-1';

const muted = 'text-slate-600 dark:text-slate-400';
const control =
  'inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-2xl px-4 text-center text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50';
const primary = cn(
  control,
  'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 hover:shadow-md active:bg-indigo-800',
);
const secondary = cn(
  control,
  'border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 active:bg-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-indigo-500/15',
);
const tones = {
  sky: 'border-sky-100 bg-sky-50 text-sky-800 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300',
  indigo:
    'border-indigo-100 bg-indigo-50 text-indigo-800 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300',
  emerald:
    'border-emerald-100 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber:
    'border-amber-100 bg-amber-50 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300',
  rose: 'border-rose-100 bg-rose-50 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300',
};
const statusLabels = {
  scheduled: ['Scheduled', 'sky'],
  completed: ['Completed', 'emerald'],
  cancelled: ['Cancelled', 'rose'],
  pending: ['Awaiting response', 'amber'],
  accepted: ['Accepted', 'emerald'],
  declined: ['Declined', 'rose'],
};

function getResponse(meeting, studentId) {
  return (
    meeting.participants?.find(
      (participant) => participant.student_id === studentId,
    )?.response || 'pending'
  );
}

function displayDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '')
    ? formatDate(`${value}T12:00:00`)
    : 'Date pending';
}

function displayTime(start, end) {
  return (
    [start, end]
      .filter(Boolean)
      .map((value) => value.slice(0, 5))
      .join('–') || 'Time pending'
  );
}

function Status({ value }) {
  const [label, tone] = statusLabels[value] || [
    'Status unavailable',
    'indigo',
  ];
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold',
        tones[tone],
      )}
    >
      {label}
    </span>
  );
}

function MeetingFacts({ meeting }) {
  const inPerson = meeting.meeting_mode === 'in_person';
  const facts = [
    [CalendarDays, 'Date', displayDate(meeting.meeting_date), 'sky'],
    [
      Clock3,
      'Time',
      displayTime(meeting.start_time, meeting.end_time),
      'amber',
    ],
    [
      inPerson ? MapPin : Video,
      'Format',
      inPerson ? 'In person' : 'Online',
      inPerson ? 'emerald' : 'indigo',
    ],
  ];
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
      {facts.map(([Icon, label, value, tone]) => (
        <div
          key={label}
          className={cn(
            cardHover,
            tones[tone],
            'flex min-w-0 flex-col items-start gap-1.5 rounded-[16px] border p-2.5 shadow-sm',
          )}
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/80 dark:bg-white/10">
            <Icon size={16} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-xs font-medium">{label}</dt>
            <dd className="mt-0.5 whitespace-normal break-words text-sm font-semibold tabular-nums [overflow-wrap:anywhere]">
              {value}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

function BrandMark({ size = 40, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path
        d="m11 24 13 6.5L37 24"
        fill="none"
        stroke="#c7d2fe"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m11 30.5 13 6.5 13-6.5"
        fill="none"
        stroke="#a5b4fc"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MeetingRoomHeader({ details = false }) {
  const active =
    'inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-lg bg-indigo-50 px-1.5 font-medium text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20';

  return (
    <header
      className={cn(
        card,
        'flex items-center gap-2.5 rounded-[24px] px-2.5 py-2 sm:gap-3 sm:px-4 sm:py-2.5',
      )}
    >
      <BrandMark size={32} className="sm:h-9 sm:w-9" />
      <div className="hidden min-w-0 shrink-0 md:block">
        <p className="text-sm font-semibold leading-4 tracking-tight text-slate-950 dark:text-white">
          ProjectHub
        </p>
        <p className={cn('mt-0.5 text-xs leading-4', muted)}>
          Student project workspace
        </p>
      </div>
      <span
        aria-hidden="true"
        className="mx-1 hidden h-7 w-px shrink-0 bg-slate-200 dark:bg-white/10 md:block"
      />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1 text-xs font-medium text-slate-600 dark:text-neutral-300 sm:text-sm">
          <li className="hidden shrink-0 items-center gap-1.5 px-1.5 sm:inline-flex">
            <Home
              size={14}
              aria-hidden="true"
              className="text-slate-400"
            />
            <Link
              to="/app/dashboard"
              className="hover:text-indigo-700 dark:hover:text-indigo-200"
            >
              Workspace
            </Link>
          </li>
          <li aria-hidden="true" className="hidden shrink-0 sm:block">
            <ChevronRight size={14} className="text-slate-400" />
          </li>
          {details ? (
            <>
              <li className="min-w-0 shrink-0">
                <Link
                  to={root}
                  className="rounded-lg px-1 py-1.5 hover:text-indigo-700 dark:hover:text-indigo-200"
                >
                  Meeting Room
                </Link>
              </li>
              <li aria-hidden="true" className="shrink-0">
                <ChevronRight size={14} className="text-slate-400" />
              </li>
              <li aria-current="page" className={active}>
                <span className="truncate" title="Meeting details">
                  Meeting details
                </span>
              </li>
            </>
          ) : (
            <li aria-current="page" className={active}>
              <Video size={14} className="shrink-0" aria-hidden="true" />
              <span className="truncate">Meeting Room</span>
            </li>
          )}
        </ol>
      </nav>
      <Link
        to="/app/notifications"
        aria-label="Notifications"
        title="Notifications"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-200"
      >
        <Bell size={15} aria-hidden="true" />
      </Link>
    </header>
  );
}

export {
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
};
