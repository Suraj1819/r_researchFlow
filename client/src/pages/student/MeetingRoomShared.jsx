import { Link } from 'react-router-dom';
import { cn, formatDate } from '../../lib/utils';

function Icon({ children, size = 16, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

const Bell = (props) => (
  <Icon {...props}>
    <path
      fillRule="evenodd"
      d="M12 2a2 2 0 0 1 2 2v.3a6.5 6.5 0 0 1 4.5 6.2V14l2 2.5a1 1 0 0 1-.8 1.6H4.3a1 1 0 0 1-.8-1.6l2-2.5v-3.5A6.5 6.5 0 0 1 10 4.3V4a2 2 0 0 1 2-2Zm-3 17h6a3 3 0 0 1-6 0Z"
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

const ChevronRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9.5 6.5 15 12l-5.5 5.5-1.4-1.4L12.2 12 8.1 7.9Z" />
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

const Home = (props) => (
  <Icon {...props}>
    <path d="M11.35 2.75a1 1 0 0 1 1.3 0l8 6.85a1 1 0 0 1 .35.76V19.5A1.5 1.5 0 0 1 19.5 21h-4.75a.75.75 0 0 1-.75-.75V15a2 2 0 1 0-4 0v5.25a.75.75 0 0 1-.75.75H4.5A1.5 1.5 0 0 1 3 19.5v-9.14a1 1 0 0 1 .35-.76l8-6.85Z" />
  </Icon>
);

const MapPin = (props) => (
  <Icon {...props}>
    <path
      fillRule="evenodd"
      d="M12 2a8 8 0 0 0-8 8c0 5.5 8 12 8 12s8-6.5 8-12a8 8 0 0 0-8-8Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"
    />
  </Icon>
);

const Video = (props) => (
  <Icon {...props}>
    <path
      fillRule="evenodd"
      d="M4 5h12a2 2 0 0 1 2 2v3l4-3v10l-4-3v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
    />
  </Icon>
);

const root = '/app/meetings';
const card =
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 sm:rounded-[22px]';
const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-zinc-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-zinc-600';
const hoverArrow =
  'motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-within:translate-x-1';

const muted = 'text-zinc-600 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300';
const insetSurface =
  'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';

const control =
  'inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-center text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';
const primary = cn(
  control,
  'border-zinc-300 bg-zinc-200 text-zinc-950 hover:bg-zinc-300 dark:border-zinc-500 dark:bg-zinc-700 dark:text-white dark:hover:bg-zinc-600',
);
const secondary = cn(
  control,
  'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/70',
);

const neutralTone =
  'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200';
const tones = {
  sky: neutralTone,
  indigo: neutralTone,
  emerald: neutralTone,
  amber: neutralTone,
  rose: neutralTone,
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

function formatClock(value) {
  const match = /^(\d{2}):(\d{2})/.exec(value || '');
  if (!match) return value || '';
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const twelve = hours % 12 || 12;
  return `${twelve}:${match[2]} ${suffix}`;
}

function displayTime(start, end) {
  return (
    [start, end]
      .filter(Boolean)
      .map((value) => formatClock(value))
      .join(' – ') || 'Time pending'
  );
}

function Status({ value }) {
  const [label] = statusLabels[value] || [
    String(value || 'Status unavailable').replaceAll('_', ' '),
    'indigo',
  ];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-zinc-500 dark:bg-zinc-400"
      />
      {label}
    </span>
  );
}

function MeetingFacts({ meeting }) {
  const inPerson = meeting.meeting_mode === 'in_person';
  const facts = [
    [CalendarDays, 'Date', displayDate(meeting.meeting_date)],
    [Clock3, 'Time', displayTime(meeting.start_time, meeting.end_time)],
    [inPerson ? MapPin : Video, 'Mode', inPerson ? 'In person' : 'Online'],
  ];

  return (
    <dl className="divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60">
      {facts.map(([IconComp, label, value]) => (
        <div
          key={label}
          className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-2.5"
        >
          <dt className={cn('flex items-center gap-2 text-sm', muted)}>
            <span className={cn(iconBox, 'h-6 w-6')}>
              <IconComp size={14} aria-hidden="true" />
            </span>
            {label}
          </dt>
          <dd className="min-w-0 break-words text-right text-sm font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">
            {value}
          </dd>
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
      <rect
        width="48"
        height="48"
        rx="24"
        className="fill-zinc-900 dark:fill-zinc-700"
      />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path
        d="m11 24 13 6.5L37 24"
        fill="none"
        stroke="#d4d4d8"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m11 30.5 13 6.5 13-6.5"
        fill="none"
        stroke="#a1a1aa"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MeetingRoomHeader({ details = false }) {
  const active =
    'inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-900 dark:bg-zinc-700 dark:text-white sm:text-sm';

  return (
    <header
      className={cn(
        card,
        'flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3',
      )}
    >
      <BrandMark size={34} className="sm:h-9 sm:w-9" />
      <div className="hidden min-w-0 shrink-0 md:block">
        <p className={cn('text-sm leading-4', heading)}>ProjectHub</p>
        <p className={cn('mt-0.5 text-xs leading-4', muted)}>
          Student project workspace
        </p>
      </div>
      <span
        aria-hidden="true"
        className="mx-1 hidden h-7 w-px shrink-0 bg-zinc-200 dark:bg-zinc-700 md:block"
      />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 sm:text-sm">
          <li className="hidden shrink-0 items-center gap-1.5 px-1.5 sm:inline-flex">
            <Home size={14} aria-hidden="true" className="text-zinc-400" />
            <Link
              to="/app/dashboard"
              className="hover:text-zinc-950 dark:hover:text-white"
            >
              Workspace
            </Link>
          </li>
          <li aria-hidden="true" className="hidden shrink-0 sm:block">
            <ChevronRight size={14} className="text-zinc-400" />
          </li>
          {details ? (
            <>
              <li className="min-w-0 shrink-0">
                <Link
                  to={root}
                  className="rounded-full px-2 py-1 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-700 dark:hover:text-white"
                >
                  Meeting Room
                </Link>
              </li>
              <li aria-hidden="true" className="shrink-0">
                <ChevronRight size={14} className="text-zinc-400" />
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
        className={cn(
          iconBox,
          'h-9 w-9 border border-zinc-200 bg-white hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800 dark:hover:bg-zinc-700',
        )}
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
  heading,
  iconBox,
  insetSurface,
  primary,
  secondary,
  tones,
  getResponse,
  MeetingFacts,
  Status,
  MeetingRoomHeader,
};
