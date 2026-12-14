import { createPortal } from 'react-dom';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleCheck,
  Clipboard,
  ClipboardList,
  Clock3,
  FileText,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
  UserRound,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

/* ---------- Faculty workspace styles ---------- */

const fullWidthStyles = `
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
    padding-block-start: 0.25rem;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.2rem, 1%, 1rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const muted = 'text-zinc-600 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 sm:rounded-[22px]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-zinc-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-zinc-600';

const insetSurface =
  'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50/80 dark:border-zinc-700/60 dark:bg-zinc-900/40';

const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300';

const control =
  'min-h-11 w-full rounded-[14px] border border-zinc-300 bg-white text-sm text-zinc-900 transition placeholder:text-zinc-500 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-500/20 dark:border-zinc-600 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-400';

const input = cn(control, 'mt-1.5 px-3 py-2.5');
const searchInput = cn(control, 'rounded-full pl-9 pr-3');
const labelClass =
  'text-sm font-medium text-zinc-700 dark:text-zinc-300';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryBtn = cn(
  buttonBase,
  'border-indigo-600 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800 dark:border-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-500',
);
const secondaryBtn = cn(
  buttonBase,
  'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/70',
);
const smallBtn = cn(secondaryBtn, 'min-h-10 px-3 text-xs');
const dangerBtn = cn(
  buttonBase,
  'border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100/80 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20',
);

const meetingRefreshInterval = 30_000;

const TABS = [
  { id: 'meetings', label: 'Meetings', icon: CalendarDays, accent: 'text-sky-600 dark:text-sky-400' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, accent: 'text-indigo-600 dark:text-indigo-400' },
  { id: 'notes', label: 'Supervision notes', icon: ClipboardList, accent: 'text-amber-600 dark:text-amber-400' },
];

const STATUS_STYLES = {
  scheduled: {
    pill: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/25',
    dot: 'bg-sky-500',
  },
  completed: {
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
    dot: 'bg-emerald-500',
  },
  cancelled: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    dot: 'bg-rose-500',
  },
  pending: {
    pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
    dot: 'bg-amber-500',
  },
  accepted: {
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
    dot: 'bg-emerald-500',
  },
  declined: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    dot: 'bg-rose-500',
  },
};

/* ---------- Helpers ---------- */

function getErrorMessage(error) {
  return (
    error?.response?.data?.error?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}

function toArray(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function formatDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return '';
  const match = String(value).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return value;
  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase() || '?'
  );
}

/* ---------- Small UI pieces ---------- */

function IconTile({ icon: Icon, tone = 'blue', size = 'normal' }) {
  const tones = {
    blue: 'bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-200/60 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
    violet:
      'bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-200/60 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20',
    green:
      'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/60 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
    orange:
      'bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-200/60 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/20',
    red: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/60 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
    neutral:
      'bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full',
        size === 'small' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12 sm:h-14 sm:w-14' : 'h-11 w-11',
        tones[tone] || tones.blue,
      )}
    >
      <Icon
        size={size === 'small' ? 16 : size === 'lg' ? 22 : 19}
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  );
}

function SectionHeading({ title, description, action, icon, tone = 'blue' }) {
  return (
    <div
      className={cn(
        card,
        'overflow-hidden',
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4',
          insetSurface,
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {icon && <IconTile icon={icon} tone={tone} size="small" />}
          <div className="min-w-0">
            <h2 className={cn('text-base sm:text-lg', heading)}>
              {title}
            </h2>
            {description && (
              <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
                {description}
              </p>
            )}
          </div>
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
  description,
  active,
  onClick,
}) {
  const Element = onClick ? 'button' : 'article';
  const activeRing = {
    blue: 'border-sky-400 ring-2 ring-sky-500/20 dark:border-sky-400/60',
    violet: 'border-indigo-400 ring-2 ring-indigo-500/20 dark:border-indigo-400/60',
    green: 'border-emerald-400 ring-2 ring-emerald-500/20 dark:border-emerald-400/60',
    orange: 'border-amber-400 ring-2 ring-amber-500/20 dark:border-amber-400/60',
    red: 'border-rose-400 ring-2 ring-rose-500/20 dark:border-rose-400/60',
  };

  return (
    <Element
      {...(onClick && { type: 'button', onClick, 'aria-pressed': active })}
      className={cn(
        card,
        'min-w-0 p-3.5 text-left sm:p-5',
        onClick && cardHover,
        active && (activeRing[tone] || 'border-zinc-400 ring-2 ring-zinc-500/20'),
      )}
    >
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className={cn('text-xs font-medium sm:text-sm', muted)}>
            {label}
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:mt-2 sm:text-3xl">
            {value}
          </p>
        </div>
        <IconTile icon={icon} tone={tone} size="small" />
      </div>
      {description && (
        <p className={cn('mt-2 hidden text-xs leading-5 sm:mt-3 sm:block', muted)}>
          {description}
        </p>
      )}
    </Element>
  );
}

function Avatar({ name, src, size = 'md' }) {
  const sizes = {
    sm: 'h-8 w-8 text-[10px]',
    md: 'h-10 w-10 text-xs',
    lg: 'h-12 w-12 text-sm',
  };

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/60 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20',
        sizes[size],
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name || 'User'}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || 'pending').toLowerCase();
  const style = STATUS_STYLES[normalized] || STATUS_STYLES.pending;
  const Icon =
    normalized === 'cancelled' || normalized === 'declined'
      ? XCircle
      : normalized === 'completed' || normalized === 'accepted'
        ? CheckCircle2
        : normalized === 'scheduled'
          ? CircleCheck
          : Clock3;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
        style.pill,
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />
      <Icon size={12} aria-hidden="true" />
      {normalized.replaceAll('_', ' ')}
    </span>
  );
}

function InlineAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[16px] border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300"
    >
      <AlertCircle size={17} className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
      <p className="min-w-0 flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="rounded-full p-1 transition hover:bg-rose-100 dark:hover:bg-rose-500/15"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, tone = 'neutral', title, description, action }) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center px-5 py-12 text-center sm:py-14">
      <IconTile icon={Icon} tone={tone} size="lg" />
      <h3 className={cn('mt-4 text-base', heading)}>
        {title}
      </h3>
      <p className={cn('mx-auto mt-1.5 max-w-md text-sm leading-6', muted)}>
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function LoadingBox({ text, className }) {
  return (
    <div
      className={cn(
        card,
        'flex min-h-56 flex-col items-center justify-center gap-3',
        className,
      )}
    >
      <Loader2 size={24} className="animate-spin text-indigo-600 dark:text-indigo-400" />
      <p className={cn('text-sm', muted)}>
        {text}
      </p>
    </div>
  );
}

function Modal({
  title,
  subtitle,
  icon,
  tone = 'violet',
  onClose,
  children,
  id,
  wide = false,
}) {
  const dialog = useRef(null);
  const closeButton = useRef(null);

  useLayoutEffect(() => {
    const body = document.body;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    const originalBody = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const originalOverflow = root.style.overflow;
    const originalScrollBehavior = root.style.scrollBehavior;
    const focused = document.activeElement;
    Object.assign(body.style, {
      position: 'fixed',
      top: `-${scrollY}px`,
      width: '100%',
      overflow: 'hidden',
    });
    root.style.overflow = 'hidden';
    root.style.scrollBehavior = 'auto';

    return () => {
      Object.assign(body.style, originalBody);
      root.style.overflow = originalOverflow;
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = originalScrollBehavior;
      if (focused instanceof HTMLElement && focused.isConnected)
        focused.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0;
    closeButton.current?.focus({ preventScroll: true });
  }, [id]);

  function handleDialogKeys(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    } else if (event.key === 'Tab') {
      const items = [
        ...(dialog.current?.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary',
        ) || []),
      ].filter(
        (item) => item.getClientRects().length > 0 && item.tabIndex >= 0,
      );
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-zinc-950/60 p-0 backdrop-blur-[4px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialog}
        onKeyDown={handleDialogKeys}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn(
          'max-h-[92dvh] w-full overscroll-contain overflow-y-auto rounded-t-[24px] border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900 sm:rounded-[24px]',
          wide ? 'max-w-5xl' : 'max-w-2xl',
        )}
      >
        <div className={cn('sticky top-0 z-10 flex items-start justify-between gap-3 border-b p-4 sm:p-5', insetSurface)}>
          <div className="flex min-w-0 items-start gap-3">
            <IconTile icon={icon} tone={tone} />
            <div className="min-w-0">
              <h2
                id={id}
                className={cn('break-words text-base sm:text-lg', heading)}
              >
                {title}
              </h2>
              {subtitle && (
                <p className={cn('mt-0.5 text-xs sm:text-sm', muted)}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            ref={closeButton}
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

function Field({ label, htmlFor, children, className }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

function StudentResults({ query, students, onPick, isPicked }) {
  return (
    <div className="mt-2 max-h-44 overflow-y-auto rounded-[16px] border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
      {query.isFetching ? (
        <p className={cn('p-3 text-xs', muted)}>
          Searching students...
        </p>
      ) : query.isError ? (
        <p className="p-3 text-xs text-rose-500">
          {getErrorMessage(query.error)}
        </p>
      ) : students.length === 0 ? (
        <p className={cn('p-3 text-xs', muted)}>
          No matching students found.
        </p>
      ) : (
        students.map((student) => {
          const studentId = student.id || student.student_id;

          return (
            <button
              type="button"
              key={studentId}
              disabled={!studentId || isPicked?.(studentId)}
              onClick={() => onPick({ ...student, id: studentId })}
              className="flex w-full items-center gap-3 border-b border-zinc-100 px-3 py-2.5 text-left last:border-0 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:hover:bg-zinc-800"
            >
              <Avatar
                name={student.full_name || student.name}
                src={student.avatar_url}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                  {student.full_name || student.name || 'Student'}
                </p>
                <p className={cn('truncate text-xs', muted)}>
                  {student.registration_number ||
                    student.roll_number ||
                    student.email ||
                    ''}
                  {student.branch && ` · ${student.branch}`}
                </p>
              </div>
              <Plus size={15} className="text-indigo-500" />
            </button>
          );
        })
      )}
    </div>
  );
}

/* ---------- Meeting form ---------- */

function branchName(value) {
  const name = String(value ?? '').trim();
  const key = name.toLowerCase().replace(/[^a-z]/g, '');
  if (
    [
      'cse',
      'cs',
      'computerscience',
      'computerscienceengineering',
      'computerscienceandengineering',
    ].includes(key)
  )
    return 'CSE';
  if (['ce', 'civil', 'civilengineering'].includes(key)) return 'Civil';
  return name;
}

function filterInviteRoster(roster, { branch, semester, search }) {
  const terms = search
    .toLowerCase()
    .split(/[,\n]+/)
    .map((value) => value.trim())
    .filter(Boolean);
  return roster
    .filter((student) => {
      const group = branchName(student.branch);
      if (branch && group !== branch) return false;
      if (semester && String(student.semester) !== semester) return false;
      const fields = [
        student.full_name,
        student.registration_number,
        student.roll_number,
        student.branch,
        group,
      ];
      return (
        terms.length === 0 ||
        terms.some(
          (term) =>
            (group && branchName(term) === group) ||
            fields.some((field) =>
              String(field ?? '')
                .toLowerCase()
                .includes(term),
            ),
        )
      );
    })
    .sort((a, b) => (a.full_name || '').localeCompare(b.full_name || ''));
}

const meetingTeamFields = [
  {
    key: 'supervisor_id',
    nameKey: 'supervisor_name',
    inputKey: 'supervisor_display_name',
    placeholder: 'e.g. Dr. Anjali Singh',
    label: 'Meeting supervisor',
    fallback: 'Use meeting organizer',
  },
  {
    key: 'coordinator_id',
    nameKey: 'coordinator_name',
    inputKey: 'coordinator_display_name',
    placeholder: 'e.g. Prof. Rahul Kumar',
    label: 'Coordinator',
    fallback: 'No coordinator assigned',
  },
  {
    key: 'faculty_supervision_id',
    nameKey: 'faculty_supervision_name',
    inputKey: 'faculty_supervision_display_name',
    placeholder: 'e.g. Dr. Priya Verma',
    label: 'Faculty supervision',
    fallback: 'No faculty assigned',
  },
];

function roleNames(meeting, { inputKey, nameKey }) {
  const names = meeting?.[`${inputKey}s`] ?? meeting?.[`${nameKey}s`];
  if (Array.isArray(names)) return names;
  const name = meeting?.[inputKey] || meeting?.[nameKey];
  return name ? [name] : [];
}

function cleanTeamNames(values) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function MeetingForm({
  onClose,
  onSubmit,
  loading,
  requestError,
  meeting,
}) {
  const today = new Date().toLocaleDateString('en-CA');

  const [form, setForm] = useState({
    title: meeting?.title || '',
    agenda: meeting?.agenda || '',
    meetingDate: meeting?.meeting_date || today,
    startTime: meeting?.start_time?.slice(0, 5) || '10:00',
    endTime: meeting?.end_time?.slice(0, 5) || '10:30',
    meetingMode: meeting?.meeting_mode || 'online',
    meetingLink: meeting?.meeting_link || '',
    location: meeting?.location || '',
  });

  const [teamNames, setTeamNames] = useState(() =>
    Object.fromEntries(
      meetingTeamFields.map((field) => {
        const names = roleNames(meeting, field);
        return [field.inputKey, names.length ? names : ['']];
      }),
    ),
  );
  const [studentSearch, setStudentSearch] = useState('');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [formError, setFormError] = useState('');

  const studentsQuery = useQuery({
    queryKey: ['supervision-invite-roster'],
    queryFn: api.listSupervisionInviteStudents,
    enabled: !meeting,
    staleTime: 0,
    retry: 1,
  });

  const roster = useMemo(
    () => toArray(studentsQuery.data, 'students'),
    [studentsQuery.data],
  );
  const branches = [
    ...new Set(
      roster.map((student) => branchName(student.branch)).filter(Boolean),
    ),
  ].sort();
  const semesters = [
    ...new Set(
      roster
        .map((student) => String(student.semester ?? ''))
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const students = filterInviteRoster(roster, {
    branch,
    semester,
    search: studentSearch,
  });
  const picked = new Set(selectedStudents.map((student) => student.id));
  const allSelected =
    students.length > 0 &&
    students.every((student) => picked.has(student.id));

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function selectStudents(candidates) {
    setSelectedStudents((current) => [
      ...new Map(
        [...current, ...candidates].map((student) => [
          student.id,
          student,
        ]),
      ).values(),
    ]);
    setFormError('');
  }

  function removeStudent(studentId) {
    setSelectedStudents((current) =>
      current.filter((student) => student.id !== studentId),
    );
  }

  function submit(event) {
    event.preventDefault();
    setFormError('');

    if (form.title.trim().length < 3) {
      setFormError('Title must contain at least 3 characters.');
      return;
    }

    if (!meeting && !selectedStudents.length) {
      setFormError('Add at least one student to invite.');
      return;
    }

    if (!form.meetingDate || !form.startTime || !form.endTime) {
      setFormError('Choose a date, start time and end time.');
      return;
    }

    if (form.meetingMode === 'in_person' && !form.location.trim()) {
      setFormError('Enter a location for the in-person meeting.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setFormError('End time must be later than start time.');
      return;
    }

    if (
      form.meetingMode === 'online' &&
      form.meetingLink.trim() &&
      !/^https?:\/\/.+/i.test(form.meetingLink.trim())
    ) {
      setFormError('Meeting link must start with http:// or https://.');
      return;
    }

    onSubmit({
      title: form.title.trim(),
      agenda: form.agenda.trim(),
      ...Object.fromEntries(
        meetingTeamFields.flatMap((field) => {
          const names = cleanTeamNames(teamNames[field.inputKey]);
          if (
            meeting &&
            JSON.stringify(names) ===
              JSON.stringify(roleNames(meeting, field))
          )
            return [];
          return [[`${field.inputKey}s`, names]];
        }),
      ),
      ...(!meeting && {
        student_ids: selectedStudents.map((student) => student.id),
      }),
      meeting_date: form.meetingDate,
      start_time: form.startTime,
      end_time: form.endTime,
      meeting_mode: form.meetingMode,
      meeting_link:
        form.meetingMode === 'online'
          ? form.meetingLink.trim() || null
          : null,
      location:
        form.meetingMode === 'in_person' ? form.location.trim() : null,
    });
  }

  return (
    <Modal
      id="schedule-meeting-title"
      wide
      icon={CalendarDays}
      tone="violet"
      title={meeting ? 'Edit meeting' : 'Schedule a meeting'}
      subtitle={
        meeting
          ? undefined
          : 'Set the agenda and invite students to your meeting.'
      }
      onClose={loading ? () => {} : onClose}
    >
      <form onSubmit={submit} className="space-y-5">
        <Field label="Meeting title" htmlFor="meeting-title">
          <input
            id="meeting-title"
            className={input}
            value={form.title}
            onChange={(event) => update('title', event.target.value)}
            placeholder="e.g. Final-year project review"
            maxLength={180}
            required
          />
        </Field>

        <fieldset
          className={cn('rounded-[18px] border p-3.5 sm:p-4 space-y-3', subtleSurface)}
        >
          <legend className={cn('px-1.5 text-sm', heading)}>
            Supervision team
          </legend>
          <p className={cn('text-xs leading-5', muted)}>
            Type the names you want students to see in Meeting Details.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {meetingTeamFields.map(({ inputKey, label, placeholder }) => (
              <fieldset
                key={inputKey}
                className={cn(card, 'min-w-0 space-y-2 rounded-[16px] p-3')}
              >
                <legend className={labelClass}>{label}</legend>
                {teamNames[inputKey].map((name, index) => (
                  <div
                    key={index}
                    className="flex min-w-0 items-end gap-2"
                  >
                    <input
                      type="text"
                      className={input}
                      value={name}
                      placeholder={placeholder}
                      maxLength={120}
                      aria-label={`${label} ${index + 1}`}
                      onChange={(event) => {
                        const next = event.target.value;
                        setTeamNames((current) => ({
                          ...current,
                          [inputKey]: current[inputKey].map(
                            (item, position) =>
                              position === index ? next : item,
                          ),
                        }));
                      }}
                    />
                    {teamNames[inputKey].length > 1 && (
                      <button
                        type="button"
                        className={cn(secondaryBtn, 'w-11 shrink-0 px-0')}
                        aria-label={`Remove ${label} ${index + 1}`}
                        onClick={() =>
                          setTeamNames((current) => ({
                            ...current,
                            [inputKey]: current[inputKey].filter(
                              (_, position) => position !== index,
                            ),
                          }))
                        }
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className={cn(secondaryBtn, 'min-h-9 w-full text-xs')}
                  onClick={() =>
                    setTeamNames((current) => ({
                      ...current,
                      [inputKey]: [...current[inputKey], ''],
                    }))
                  }
                >
                  <Plus size={14} aria-hidden="true" className="text-indigo-500" /> Add name
                </button>
              </fieldset>
            ))}
          </div>
        </fieldset>

        <Field label="Agenda" htmlFor="meeting-agenda">
          <textarea
            id="meeting-agenda"
            rows={3}
            className={cn(input, 'resize-y')}
            value={form.agenda}
            onChange={(event) => update('agenda', event.target.value)}
            placeholder="What should students prepare or discuss?"
            maxLength={5000}
          />
        </Field>

        {!meeting && (
          <fieldset
            className={cn('rounded-[18px] border p-3.5 sm:p-4 space-y-3', subtleSurface)}
          >
            <legend className={cn('px-1.5 text-sm', heading)}>
              Invite students
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Branch" htmlFor="meeting-branch">
                <select
                  id="meeting-branch"
                  className={input}
                  value={branch}
                  onChange={(event) => setBranch(event.target.value)}
                >
                  <option value="">All branches</option>
                  {branches.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Semester" htmlFor="meeting-semester">
                <select
                  id="meeting-semester"
                  className={input}
                  value={semester}
                  onChange={(event) => setSemester(event.target.value)}
                >
                  <option value="">All semesters</option>
                  {semesters.map((value) => (
                    <option key={value} value={value}>
                      Semester {value}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field
              label="Name, branch or registration number"
              htmlFor="meeting-students"
            >
              <input
                id="meeting-students"
                type="search"
                className={input}
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="CSE, Civil, or registration numbers"
              />
            </Field>
            <p className={cn('text-xs', muted)}>
              Separate multiple registration numbers with commas.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                role="status"
              >
                {studentsQuery.isPending
                  ? 'Loading roster…'
                  : `${students.length} matches · ${selectedStudents.length} selected`}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={smallBtn}
                  disabled={loading || !selectedStudents.length}
                  onClick={() => setSelectedStudents([])}
                >
                  Clear selected
                </button>
                <button
                  type="button"
                  className={smallBtn}
                  disabled={
                    loading ||
                    !students.length ||
                    allSelected ||
                    studentsQuery.isError
                  }
                  onClick={() => selectStudents(students)}
                >
                  {allSelected
                    ? 'All matches selected'
                    : `Select all ${students.length} matches`}
                </button>
              </div>
            </div>
            <StudentResults
              query={studentsQuery}
              students={students.slice(0, 40)}
              onPick={(student) => selectStudents([student])}
              isPicked={(id) => picked.has(id)}
            />
            {students.length > 40 && (
              <p className={cn('text-xs', muted)}>
                Showing 40 results. Select all includes every matching
                student.
              </p>
            )}
            {selectedStudents.length > 0 && (
              <details className="rounded-[16px] border border-zinc-200 bg-white px-3.5 py-2.5 dark:border-zinc-700 dark:bg-zinc-900">
                <summary className="cursor-pointer text-sm font-medium">
                  Selected students ({selectedStudents.length})
                </summary>
                <ul className="mt-2 max-h-40 divide-y divide-zinc-100 overflow-y-auto dark:divide-zinc-800">
                  {selectedStudents.map((student) => (
                    <li
                      key={student.id}
                      className="flex items-center justify-between gap-2 py-1.5 text-xs"
                    >
                      <span className="min-w-0 break-words">
                        {student.full_name ||
                          student.registration_number ||
                          'Student'}
                      </span>
                      <button
                        type="button"
                        className="shrink-0 rounded-full p-1.5 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                        onClick={() => removeStudent(student.id)}
                        aria-label={`Remove ${student.full_name || 'student'}`}
                      >
                        <X size={14} aria-hidden="true" className="text-rose-500" />
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </fieldset>
        )}

        <fieldset className={cn('rounded-[18px] border min-w-0 space-y-3 p-3.5 sm:p-4', subtleSurface)}>
          <legend className={cn('px-1.5 text-sm', heading)}>
            Meeting schedule
          </legend>
          <div className="grid min-w-0 gap-3 min-[460px]:grid-cols-2 md:grid-cols-3">
            <Field label="Date" htmlFor="meeting-date" className="min-w-0">
              <input
                id="meeting-date"
                type="date"
                className={cn(input, 'min-w-0 tabular-nums')}
                min={meeting ? undefined : today}
                value={form.meetingDate}
                onChange={(event) =>
                  update('meetingDate', event.target.value)
                }
                required
              />
            </Field>

            <Field
              label="Start time"
              htmlFor="meeting-start"
              className="min-w-0"
            >
              <input
                id="meeting-start"
                type="time"
                className={cn(input, 'min-w-0 tabular-nums')}
                value={form.startTime}
                onChange={(event) =>
                  update('startTime', event.target.value)
                }
                required
              />
            </Field>

            <Field
              label="End time"
              htmlFor="meeting-end"
              className="min-w-0"
            >
              <input
                id="meeting-end"
                type="time"
                className={cn(input, 'min-w-0 tabular-nums')}
                value={form.endTime}
                onChange={(event) => update('endTime', event.target.value)}
                required
              />
            </Field>
          </div>

          <Field
            label="Meeting format"
            htmlFor="meeting-format"
            className="min-w-0"
          >
            <select
              id="meeting-format"
              className={input}
              value={form.meetingMode}
              onChange={(event) =>
                update('meetingMode', event.target.value)
              }
            >
              <option value="online">Online meeting</option>
              <option value="in_person">In person</option>
            </select>
          </Field>

          {form.meetingMode === 'online' ? (
            <Field label="Meeting link (optional)" htmlFor="meeting-link">
              <input
                id="meeting-link"
                type="url"
                className={input}
                value={form.meetingLink}
                onChange={(event) =>
                  update('meetingLink', event.target.value)
                }
                placeholder="https://meet.google.com/..."
              />
            </Field>
          ) : (
            <Field label="Location" htmlFor="meeting-location">
              <input
                id="meeting-location"
                className={input}
                value={form.location}
                onChange={(event) =>
                  update('location', event.target.value)
                }
                placeholder="e.g. Department seminar room"
                required
              />
            </Field>
          )}
        </fieldset>

        <InlineAlert message={formError || requestError} />

        <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={secondaryBtn}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={cn(primaryBtn, 'px-5')}
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <CalendarDays size={15} />
            )}
            {loading
              ? 'Scheduling...'
              : meeting
                ? 'Save changes'
                : 'Schedule meeting'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Message composer ---------- */

function MessageComposer({ onSend, loading, disabled = false }) {
  const [message, setMessage] = useState('');

  function submit(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || loading || disabled) return;
    onSend(text, () => setMessage(''));
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-end gap-2 border-t border-zinc-200 p-3 dark:border-zinc-700/60 sm:p-4"
    >
      <textarea
        className={cn(input, 'mt-0 max-h-32 resize-y rounded-[18px]')}
        rows={1}
        maxLength={5000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Write a message..."
        aria-label="Message"
        disabled={disabled || loading}
      />
      <button
        type="submit"
        disabled={!message.trim() || loading || disabled}
        aria-label="Send message"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-40 dark:bg-indigo-600 dark:hover:bg-indigo-500"
      >
        {loading ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <Send size={17} />
        )}
      </button>
    </form>
  );
}

/* ---------- Note form ---------- */

function NoteForm({
  onClose,
  onSubmit,
  loading,
  note,
  meeting,
  requestError,
}) {
  const [form, setForm] = useState({
    studentId: note?.student_id || '',
    meetingId: meeting?.id || note?.meeting_id || '',
    projectId: note?.project_id || '',
    summary: note?.summary || '',
    nextSteps: note?.next_steps || '',
    followUpDate: note?.follow_up_date || '',
  });

  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const studentsQuery = useQuery({
    queryKey: ['note-student-search', studentSearch],
    queryFn: () => api.searchStudents(studentSearch),
    enabled: studentSearch.trim().length >= 2,
    staleTime: 10000,
    retry: 1,
  });

  const students = toArray(studentsQuery.data, 'students');

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (loading || (!note && !form.studentId) || !form.summary.trim())
      return;

    onSubmit({
      ...(!note && { student_id: form.studentId }),
      meeting_id: form.meetingId.trim() || null,
      project_id: form.projectId.trim() || null,
      summary: form.summary.trim(),
      next_steps: form.nextSteps.trim() || null,
      follow_up_date: form.followUpDate || null,
    });
  }

  return (
    <Modal
      id="add-note-title"
      icon={FileText}
      tone="orange"
      title={note ? 'Edit supervision note' : 'Add supervision note'}
      subtitle="Record discussion outcomes and the next steps."
      onClose={loading ? () => {} : onClose}
    >
      <form onSubmit={submit} className="space-y-5">
        {note ? (
          <p className={cn('text-sm font-medium', muted)}>
            {note.student?.full_name ||
              note.student_name ||
              'Student note'}
          </p>
        ) : selectedStudent ? (
          <div className={cn('flex items-center gap-3 rounded-[16px] border p-3', subtleSurface)}>
            <Avatar
              name={selectedStudent.full_name || selectedStudent.name}
              src={selectedStudent.avatar_url}
            />
            <div className="min-w-0 flex-1">
              <p className={cn('truncate text-sm', heading)}>
                {selectedStudent.full_name || selectedStudent.name}
              </p>
              <p className={cn('text-xs', muted)}>Selected student</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedStudent(null);
                update('studentId', '');
              }}
              aria-label="Remove selected student"
              className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-700"
            >
              <X size={15} />
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="note-student" className={labelClass}>
              Find student <span className="text-rose-500">*</span>
            </label>
            <div className="relative mt-1.5">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                id="note-student"
                className={searchInput}
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Search student name or registration number"
              />
            </div>

            {studentSearch.trim().length >= 2 && (
              <StudentResults
                query={studentsQuery}
                students={students}
                onPick={(student) => {
                  setSelectedStudent(student);
                  update('studentId', student.id || student.student_id);
                  setStudentSearch('');
                }}
              />
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Meeting ID (optional)" htmlFor="note-meeting">
            <input
              id="note-meeting"
              className={input}
              readOnly={Boolean(meeting)}
              value={form.meetingId}
              onChange={(event) => update('meetingId', event.target.value)}
              placeholder="Meeting UUID"
            />
          </Field>

          <Field label="Project ID (optional)" htmlFor="note-project">
            <input
              id="note-project"
              className={input}
              value={form.projectId}
              onChange={(event) => update('projectId', event.target.value)}
              placeholder="Project UUID"
            />
          </Field>
        </div>

        <Field label="Discussion summary" htmlFor="note-summary">
          <textarea
            id="note-summary"
            rows={4}
            className={cn(input, 'resize-y')}
            value={form.summary}
            onChange={(event) => update('summary', event.target.value)}
            placeholder="What was discussed? What feedback was given?"
            maxLength={10000}
            required
          />
        </Field>

        <Field label="Next steps" htmlFor="note-next">
          <textarea
            id="note-next"
            rows={3}
            className={cn(input, 'resize-y')}
            value={form.nextSteps}
            onChange={(event) => update('nextSteps', event.target.value)}
            placeholder="Tasks, deliverables and action items"
            maxLength={10000}
          />
        </Field>

        <Field label="Follow-up date (optional)" htmlFor="note-followup">
          <input
            id="note-followup"
            type="date"
            className={input}
            value={form.followUpDate}
            onChange={(event) =>
              update('followUpDate', event.target.value)
            }
          />
        </Field>

        <InlineAlert message={requestError} />

        <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={secondaryBtn}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={
              loading || (!note && !form.studentId) || !form.summary.trim()
            }
            className={cn(primaryBtn, 'px-5')}
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <CheckCircle2 size={15} />
            )}
            {loading ? 'Saving note...' : 'Save supervision note'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Meeting card ---------- */

function MeetingCard({
  meeting,
  onOpen,
  onStatusChange,
  updating,
  canManage,
}) {
  const participants = meeting.participants || meeting.students || [];
  const status = String(meeting.status || 'scheduled').toLowerCase();
  const tone =
    status === 'completed'
      ? 'green'
      : status === 'cancelled'
        ? 'red'
        : 'blue';
  const isInPerson = meeting.meeting_mode === 'in_person';

  return (
    <article
      className={cn(
        card,
        cardHover,
        'group flex min-w-0 flex-col overflow-hidden',
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(meeting)}
        className="flex min-w-0 flex-1 flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-500"
      >
        <div
          className={cn(
            insetSurface,
            'flex w-full flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5',
          )}
        >
          <IconTile icon={CalendarDays} tone={tone} size="small" />
          <StatusBadge status={status} />
        </div>

        <div className="flex w-full flex-1 flex-col px-4 py-3.5 sm:p-5">
          <div>
            <h3 className={cn('break-words text-sm sm:text-base', heading)}>
              {meeting.title}
            </h3>
            {meeting.agenda && (
              <p className={cn('mt-1.5 hidden text-sm leading-5 sm:line-clamp-2', muted)}>
                {meeting.agenda}
              </p>
            )}
          </div>

          {meeting.mentor_name && (
            <div
              className={cn(
                'mt-3 flex min-w-0 items-start gap-2 text-xs',
                muted,
              )}
            >
              <UserRound
                size={14}
                className="mt-0.5 shrink-0 text-indigo-500 dark:text-indigo-400"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                Supervisor{' '}
                <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {meeting.mentor_name}
                </strong>
              </span>
            </div>
          )}

          <div className="mt-3.5 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200">
              <CalendarDays size={13} className="text-sky-600 dark:text-sky-400" />
              {formatDate(meeting.meeting_date)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200">
              <Clock3 size={13} className="text-indigo-600 dark:text-indigo-400" />
              {formatTime(meeting.start_time)}
              {meeting.end_time && ` – ${formatTime(meeting.end_time)}`}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-700/70 dark:text-zinc-200">
              {isInPerson ? (
                <MapPin size={13} className="text-amber-600 dark:text-amber-400" />
              ) : (
                <Video size={13} className="text-emerald-600 dark:text-emerald-400" />
              )}
              {isInPerson ? 'In person' : 'Online'}
            </span>
          </div>

          <div className="mt-4 hidden space-y-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-700/60 sm:block">
            {isInPerson && meeting.location && (
              <div className={cn('flex min-w-0 items-start gap-2.5 rounded-[14px] border p-2.5 text-sm', subtleSurface)}>
                <MapPin
                  size={15}
                  className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
                />
                <div className="min-w-0">
                  <p className={cn('text-[10px] font-semibold uppercase tracking-wide', muted)}>
                    Location
                  </p>
                  <p className="mt-0.5 break-words text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {meeting.location}
                  </p>
                </div>
              </div>
            )}

            <div className={cn('flex min-w-0 items-start gap-2.5 rounded-[14px] border p-2.5 text-sm', subtleSurface)}>
              <Users
                size={15}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <div className="min-w-0">
                <p className={cn('text-[10px] font-semibold uppercase tracking-wide', muted)}>
                  Invited students
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {participants.length || meeting.participant_count || 0}
                  </span>
                  <div className="flex -space-x-2">
                    {participants.slice(0, 4).map((participant) => {
                      const student =
                        participant.student ||
                        participant.profile ||
                        participant;

                      return (
                        <span
                          key={
                            participant.student_id ||
                            student.id ||
                            student.full_name
                          }
                          title={student.full_name || student.name}
                          className="rounded-full ring-2 ring-white dark:ring-zinc-800"
                        >
                          <Avatar
                            name={student.full_name || student.name}
                            src={student.avatar_url}
                            size="sm"
                          />
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            <span>View details</span>
            <ChevronRight
              size={16}
              aria-hidden="true"
              className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
            />
          </div>
        </div>
      </button>

      {canManage && (
        <div className="grid grid-cols-2 gap-2 border-t border-zinc-100 bg-zinc-50/80 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-900/30 sm:px-5">
          <button
            type="button"
            className={cn(secondaryBtn, 'min-h-9 px-3 text-xs')}
            onClick={() => onOpen(meeting, 'edit')}
          >
            <Pencil size={14} aria-hidden="true" className="text-indigo-500" /> Edit
          </button>
          <button
            type="button"
            className={cn(dangerBtn, 'min-h-9 px-3 text-xs')}
            onClick={() => onOpen(meeting, 'delete')}
          >
            <Trash2 size={14} aria-hidden="true" /> Delete
          </button>
          {status === 'scheduled' && (
            <>
              <button
                type="button"
                disabled={updating}
                onClick={() => onStatusChange(meeting, 'completed')}
                className={cn(secondaryBtn, 'min-h-9 px-3 text-xs')}
              >
                <CheckCircle2 size={14} aria-hidden="true" className="text-emerald-600 dark:text-emerald-400" /> Complete
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => onStatusChange(meeting, 'cancelled')}
                className={cn(dangerBtn, 'min-h-9 px-3 text-xs')}
              >
                <XCircle size={14} aria-hidden="true" /> Cancel
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
}

/* ---------- Meeting details ---------- */

function MeetingDetails({ meeting, initialAction, onClose }) {
  const { user, role } = useAuth();
  const [deleteOpen, setDeleteOpen] = useState(initialAction === 'delete');
  const [editing, setEditing] = useState(initialAction === 'edit');
  const queryClient = useQueryClient();
  const [noteOpen, setNoteOpen] = useState(false);
  const [linkMessage, setLinkMessage] = useState('');
  const [studentFilter, setStudentFilter] = useState('');

  const detailQuery = useQuery({
    queryKey: ['supervision-meeting', meeting.id],
    queryFn: () => api.getSupervisionMeeting(meeting.id),
    enabled: Boolean(meeting.id),
    retry: 1,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: 'always',
  });

  const detail = detailQuery.data?.meeting || detailQuery.data || meeting;
  const participants = detail.participants || detail.students || [];
  const isInPerson = detail.meeting_mode === 'in_person';

  const noteMutation = useMutation({
    mutationFn: (payload) => api.createSupervisionNote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervision-notes'] });
      setNoteOpen(false);
    },
  });

  const updateMeeting = useMutation({
    mutationFn: (payload) =>
      api.updateSupervisionMeeting(meeting.id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['supervision-faculty-options'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-meetings'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-meeting', meeting.id],
        }),
      ]);
      setEditing(false);
    },
  });

  const deleteMeeting = useMutation({
    mutationFn: () => api.deleteSupervisionMeeting(meeting.id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
      onClose();
    },
  });

  const canManage =
    role === 'admin' || (user && detail.faculty_id === user.id);

  const canAddNote =
    canManage || (Boolean(user) && detail.supervisor_id === user.id);
  const searchTerm = studentFilter.trim().toLowerCase();
  const roster = participants.filter(({ student }) =>
    [student?.full_name, student?.registration_number].some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(searchTerm),
    ),
  );
  const acceptedCount = participants.filter(
    ({ response }) => response === 'accepted',
  ).length;
  const declinedCount = participants.filter(
    ({ response }) => response === 'declined',
  ).length;
  const pendingCount = participants.length - acceptedCount - declinedCount;
  const meetingLink = /^https?:\/\//i.test(detail.meeting_link || '')
    ? detail.meeting_link
    : null;

  async function copyMeetingLink() {
    try {
      await navigator.clipboard.writeText(meetingLink);
      setLinkMessage('Meeting link copied.');
    } catch {
      setLinkMessage('Select and copy the meeting link above.');
    }
  }

  const infoTiles = [
    {
      icon: CalendarDays,
      tone: 'blue',
      label: 'Date',
      value: formatDate(detail.meeting_date),
    },
    {
      icon: Clock3,
      tone: 'violet',
      label: 'Time',
      value: `${formatTime(detail.start_time)} – ${formatTime(detail.end_time)}`,
    },
    {
      icon: isInPerson ? MapPin : Video,
      tone: 'orange',
      label: 'Format',
      value: isInPerson ? 'In person' : 'Online',
    },
    {
      icon: Users,
      tone: 'green',
      label: 'Invitations',
      value: `${participants.length} participants`,
    },
  ];

  if (deleteOpen && canManage) {
    return (
      <Modal
        id="delete-meeting-title"
        icon={Trash2}
        tone="red"
        title="Delete meeting?"
        onClose={() => {
          if (!deleteMeeting.isPending) setDeleteOpen(false);
        }}
      >
        <div className="space-y-4">
          <p className={cn('text-sm', muted)}>
            This permanently removes <strong>{detail.title}</strong>.
            Students will no longer be able to open the invitation.
          </p>
          <InlineAlert
            message={
              deleteMeeting.isError
                ? getErrorMessage(deleteMeeting.error)
                : null
            }
          />
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={deleteMeeting.isPending}
              onClick={() => setDeleteOpen(false)}
              className={secondaryBtn}
            >
              Keep meeting
            </button>
            <button
              type="button"
              disabled={deleteMeeting.isPending}
              onClick={() => deleteMeeting.mutate()}
              className={dangerBtn}
            >
              {deleteMeeting.isPending ? 'Deleting…' : 'Delete meeting'}
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  if (editing && canManage) {
    return (
      <MeetingForm
        meeting={detail}
        loading={updateMeeting.isPending}
        requestError={
          updateMeeting.isError
            ? getErrorMessage(updateMeeting.error)
            : null
        }
        onClose={() => {
          updateMeeting.reset();
          setEditing(false);
        }}
        onSubmit={updateMeeting.mutate}
      />
    );
  }

  if (noteOpen) {
    return (
      <NoteForm
        meeting={detail}
        onClose={() => {
          noteMutation.reset();
          setNoteOpen(false);
        }}
        loading={noteMutation.isPending}
        requestError={
          noteMutation.isError ? getErrorMessage(noteMutation.error) : null
        }
        onSubmit={noteMutation.mutate}
      />
    );
  }

  return (
    <>
      <Modal
        id="meeting-details-title"
        icon={CalendarDays}
        tone="blue"
        title={detail.title || 'Meeting details'}
        wide
        subtitle="Meeting information and student invitations."
        onClose={onClose}
      >
        {detailQuery.isFetching && (
          <div className={cn('mb-4 flex items-center gap-2 text-xs', muted)}>
            <Loader2 size={14} className="animate-spin text-indigo-500" />
            Refreshing meeting details...
          </div>
        )}

        {detailQuery.isError && (
          <p className="mb-4 text-xs text-amber-600 dark:text-amber-300">
            Could not refresh meeting details. Showing available meeting
            data.
          </p>
        )}

        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge status={detail.status || 'scheduled'} />
            <button
              type="button"
              className={smallBtn}
              disabled={detailQuery.isFetching}
              onClick={() => detailQuery.refetch()}
            >
              <RefreshCw
                size={14}
                className={detailQuery.isFetching ? 'animate-spin' : ''}
                aria-hidden="true"
              />{' '}
              Refresh
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {infoTiles.map(({ icon, tone, label, value }) => (
              <div
                key={label}
                className={cn(
                  card,
                  cardHover,
                  'flex min-w-0 items-center gap-2.5 rounded-[16px] p-3',
                )}
              >
                <IconTile icon={icon} tone={tone} size="small" />
                <div className="min-w-0">
                  <p className={cn('text-[10px] font-semibold uppercase tracking-wide', muted)}>
                    {label}
                  </p>
                  <p className="mt-0.5 break-words text-xs font-semibold text-zinc-900 dark:text-zinc-100 sm:text-sm">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <section className={cn(card, 'overflow-hidden')}>
            <h3
              className={cn(
                insetSurface,
                'flex items-center gap-2 border-b px-4 py-3 text-sm',
                heading,
              )}
            >
              <UserRound size={16} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" /> Meeting faculty
            </h3>
            <dl className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className={cn('text-xs', muted)}>Organizer</dt>
                <dd className="mt-1 break-words text-sm font-semibold">
                  {detail.host_name || 'Name unavailable'}
                </dd>
              </div>
              {meetingTeamFields.map((field) => {
                const names = roleNames(detail, field);
                return (
                  <div key={field.key} className="min-w-0">
                    <dt className={cn('text-xs', muted)}>{field.label}</dt>
                    <dd className="mt-1 break-words text-sm font-semibold">
                      {names.length ? (
                        <ul className="space-y-0.5">
                          {names.map((name) => (
                            <li key={name}>{name}</li>
                          ))}
                        </ul>
                      ) : field.key === 'supervisor_id' &&
                        !detail[field.key] ? (
                        detail.host_name || 'Meeting organizer'
                      ) : detail[field.key] ? (
                        'Name unavailable'
                      ) : (
                        'Unassigned'
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>

          <div className="grid min-w-0 gap-3 lg:grid-cols-2">
            <section className={cn(card, 'overflow-hidden')}>
              <h3
                className={cn(
                  insetSurface,
                  'flex items-center gap-2 border-b px-4 py-3 text-sm',
                  heading,
                )}
              >
                <FileText size={16} aria-hidden="true" className="text-amber-600 dark:text-amber-400" /> Agenda
              </h3>
              <p
                className={cn(
                  'whitespace-pre-wrap break-words p-4 text-sm leading-6',
                  muted,
                )}
              >
                {detail.agenda || 'No agenda added.'}
              </p>
            </section>
            <section className={cn(card, 'overflow-hidden')}>
              <h3
                className={cn(
                  insetSurface,
                  'flex items-center gap-2 border-b px-4 py-3 text-sm',
                  heading,
                )}
              >
                {isInPerson ? (
                  <MapPin size={16} aria-hidden="true" className="text-sky-600 dark:text-sky-400" />
                ) : (
                  <Video size={16} aria-hidden="true" className="text-emerald-600 dark:text-emerald-400" />
                )}
                {isInPerson ? 'Location' : 'Meeting link'}
              </h3>
              <div className="space-y-3 p-4">
                <p className={cn('break-all text-sm', muted)}>
                  {isInPerson
                    ? detail.location || 'Location unavailable'
                    : meetingLink || 'Meeting link unavailable'}
                </p>
                {!isInPerson && meetingLink && (
                  <div className="flex flex-wrap gap-2">
                    {detail.status === 'scheduled' && (
                      <a
                        href={meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={primaryBtn}
                      >
                        Join online{' '}
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={copyMeetingLink}
                      className={secondaryBtn}
                    >
                      <Clipboard size={15} aria-hidden="true" /> Copy link
                    </button>
                  </div>
                )}
                {linkMessage && (
                  <p role="status" className={cn('text-xs', muted)}>
                    {linkMessage}
                  </p>
                )}
              </div>
            </section>
          </div>

          <section className={cn(card, 'space-y-3 p-4')}>
            <h3 className={cn('text-sm', heading)}>
              Invited students ({participants.length})
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                ['Accepted', acceptedCount, 'text-emerald-600 dark:text-emerald-400'],
                ['Awaiting', pendingCount, 'text-amber-600 dark:text-amber-400'],
                ['Declined', declinedCount, 'text-rose-600 dark:text-rose-400'],
              ].map(([label, count, colorClass]) => (
                <div
                  key={label}
                  className={cn(
                    subtleSurface,
                    'min-w-0 rounded-[14px] border px-3 py-2 text-xs',
                  )}
                >
                  <span className={cn('block break-words', muted)}>{label}</span>
                  <span className={cn('text-base font-semibold tabular-nums', colorClass)}>
                    {count}
                  </span>
                </div>
              ))}
            </div>
            {participants.length > 0 && (
              <input
                type="search"
                aria-label="Search invited students"
                value={studentFilter}
                onChange={(event) => setStudentFilter(event.target.value)}
                placeholder="Search by name or registration number"
                className={input}
              />
            )}
            {roster.length === 0 ? (
              <p className={cn('text-xs', muted)}>
                {participants.length
                  ? 'No matching students.'
                  : 'No participant details are available.'}
              </p>
            ) : (
              <div className="grid gap-2 md:grid-cols-2">
                {roster.map((participant) => {
                  const student =
                    participant.student ||
                    participant.profile ||
                    participant;

                  return (
                    <div
                      key={participant.student_id || student.id}
                      className={cn(
                        subtleSurface,
                        'flex flex-wrap items-center gap-2.5 rounded-[16px] border p-3',
                      )}
                    >
                      <Avatar
                        name={student.full_name || student.name}
                        src={student.avatar_url}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-medium text-zinc-900 dark:text-white">
                          {student.full_name || student.name || 'Student'}
                        </p>
                        <p className={cn('break-all text-xs', muted)}>
                          {student.registration_number ||
                            student.roll_number ||
                            student.email ||
                            ''}
                        </p>
                      </div>
                      <StatusBadge
                        status={participant.response || 'pending'}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className={secondaryBtn}
            >
              Close
            </button>
            {canManage && (
              <button
                type="button"
                onClick={() => {
                  deleteMeeting.reset();
                  setDeleteOpen(true);
                }}
                className={dangerBtn}
              >
                <Trash2 size={15} aria-hidden="true" /> Delete meeting
              </button>
            )}
            {canManage && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className={secondaryBtn}
              >
                <Pencil size={15} aria-hidden="true" /> Edit meeting
              </button>
            )}
            {canAddNote && (
              <button
                type="button"
                onClick={() => setNoteOpen(true)}
                className={primaryBtn}
              >
                <FileText size={15} aria-hidden="true" /> Add supervision
                note
              </button>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}

/* ---------- Meetings tab ---------- */

function MeetingsTab() {
  const queryClient = useQueryClient();
  const { user, role } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [mutationError, setMutationError] = useState('');

  const meetingsQuery = useQuery({
    queryKey: ['supervision-meetings'],
    queryFn: () => api.listSupervisionMeetings(),
    staleTime: 15000,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: 'always',
    retry: 1,
  });

  const meetings = toArray(meetingsQuery.data, 'meetings');

  const createMutation = useMutation({
    mutationFn: (payload) => api.createSupervisionMeeting(payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-faculty-options'],
      });
      queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setCreateOpen(false);
      setFilter('all');
      setSearch('');
      setMutationError(
        result.notification_warning
          ? 'Meeting saved, but invitation notifications could not be sent.'
          : '',
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      api.updateSupervisionMeeting(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
      setMutationError('');
    },
    onError: (error) => setMutationError(getErrorMessage(error)),
  });

  const filteredMeetings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return meetings
      .filter((meeting) => {
        const matchesStatus =
          filter === 'all' ||
          String(meeting.status || 'scheduled').toLowerCase() === filter;

        const matchesSearch =
          !query ||
          [
            meeting.title,
            meeting.agenda,
            meeting.location,
            meeting.host_name,
            meeting.supervisor_name,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query));

        return matchesStatus && matchesSearch;
      })
      .sort(
        (a, b) =>
          (Date.parse(b.created_at) || 0) -
            (Date.parse(a.created_at) || 0) ||
          String(b.id).localeCompare(String(a.id)),
      );
  }, [meetings, filter, search]);

  const counts = useMemo(
    () => ({
      all: meetings.length,
      scheduled: meetings.filter((item) => item.status === 'scheduled')
        .length,
      completed: meetings.filter((item) => item.status === 'completed')
        .length,
      cancelled: meetings.filter((item) => item.status === 'cancelled')
        .length,
    }),
    [meetings],
  );

  const hasFilters = Boolean(search.trim()) || filter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <InlineAlert
        message={mutationError}
        onDismiss={() => setMutationError('')}
      />

      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="All meetings"
          value={counts.all}
          description="Every supervision session you have created"
          icon={CalendarDays}
          tone="blue"
          active={filter === 'all'}
          onClick={() => setFilter('all')}
        />
        <StatCard
          label="Scheduled"
          value={counts.scheduled}
          description="Upcoming sessions waiting to happen"
          icon={CalendarClock}
          tone="violet"
          active={filter === 'scheduled'}
          onClick={() => setFilter('scheduled')}
        />
        <StatCard
          label="Completed"
          value={counts.completed}
          description="Sessions marked as completed"
          icon={CheckCircle2}
          tone="green"
          active={filter === 'completed'}
          onClick={() => setFilter('completed')}
        />
        <StatCard
          label="Cancelled"
          value={counts.cancelled}
          description="Sessions that were called off"
          icon={XCircle}
          tone="red"
          active={filter === 'cancelled'}
          onClick={() => setFilter('cancelled')}
        />
      </section>

      <section className={cn(card, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <IconTile
              icon={SlidersHorizontal}
              tone="violet"
              size="small"
            />
            <div>
              <h2 className={cn('text-sm', heading)}>
                Find a meeting
              </h2>
              <p className={cn('mt-0.5 text-xs', muted)}>
                Search and filter your supervision meetings
              </p>
            </div>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className={smallBtn}
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-4 relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search meetings, agenda, location..."
            aria-label="Search meetings"
            className={searchInput}
          />
        </div>

        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={cn('text-xs', muted)}>
              Active filters:
            </span>
            {search.trim() && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                <Search size={12} className="text-indigo-500" />
                {search.trim()}
              </span>
            )}
            {filter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium capitalize text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                <CalendarClock size={12} className="text-sky-500" />
                {filter}
              </span>
            )}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <SectionHeading
          title="All meetings"
          icon={CalendarDays}
          tone="blue"
          description={
            meetingsQuery.isLoading
              ? 'Loading meetings...'
              : `${filteredMeetings.length} of ${meetings.length} meetings`
          }
          action={
            <>
              <button
                type="button"
                onClick={() => meetingsQuery.refetch()}
                disabled={meetingsQuery.isFetching}
                className={secondaryBtn}
              >
                <RefreshCw
                  size={15}
                  className={
                    meetingsQuery.isFetching ? 'animate-spin' : ''
                  }
                />
                {meetingsQuery.isFetching ? 'Refreshing…' : 'Refresh'}
              </button>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className={primaryBtn}
              >
                <Plus size={16} />
                Schedule meeting
                <ArrowUpRight size={15} />
              </button>
            </>
          }
        />

        {meetingsQuery.isLoading ? (
          <LoadingBox text="Loading meetings..." />
        ) : meetingsQuery.isError ? (
          <div className={card}>
            <EmptyState
              icon={AlertCircle}
              tone="red"
              title="Could not load meetings"
              description={getErrorMessage(meetingsQuery.error)}
              action={
                <button
                  type="button"
                  onClick={() => meetingsQuery.refetch()}
                  className={primaryBtn}
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              }
            />
          </div>
        ) : filteredMeetings.length === 0 ? (
          <div className={card}>
            <EmptyState
              icon={hasFilters ? Search : CalendarDays}
              tone={hasFilters ? 'violet' : 'blue'}
              title={
                hasFilters
                  ? 'No matching meetings'
                  : 'No meetings scheduled'
              }
              description={
                hasFilters
                  ? 'Try another search term or clear your filters to see all meetings.'
                  : 'Schedule a supervision meeting and invite students to join.'
              }
              action={
                hasFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className={secondaryBtn}
                  >
                    <X size={15} />
                    Clear filters
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCreateOpen(true)}
                    className={primaryBtn}
                  >
                    <Plus size={16} />
                    Schedule first meeting
                    <ArrowUpRight size={15} />
                  </button>
                )
              }
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredMeetings.map((meeting) => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                onOpen={(item, action = 'view') =>
                  setSelectedMeeting({ meeting: item, action })
                }
                canManage={
                  role === 'admin' ||
                  (Boolean(user) && meeting.faculty_id === user.id)
                }
                updating={statusMutation.isPending}
                onStatusChange={(item, status) => {
                  setMutationError('');
                  statusMutation.mutate({ id: item.id, status });
                }}
              />
            ))}
          </div>
        )}

        {!meetingsQuery.isLoading &&
          !meetingsQuery.isError &&
          filteredMeetings.length > 0 && (
            <p className={cn('text-xs tabular-nums', muted)}>
              Showing {filteredMeetings.length} of {meetings.length}{' '}
              meetings
            </p>
          )}
      </section>

      {createOpen && (
        <MeetingForm
          onClose={() => {
            createMutation.reset();
            setCreateOpen(false);
          }}
          loading={createMutation.isPending}
          requestError={
            createMutation.isError
              ? getErrorMessage(createMutation.error)
              : null
          }
          onSubmit={createMutation.mutate}
        />
      )}

      {selectedMeeting && (
        <MeetingDetails
          key={`${selectedMeeting.meeting.id}:${selectedMeeting.action}`}
          meeting={selectedMeeting.meeting}
          initialAction={selectedMeeting.action}
          onClose={() => setSelectedMeeting(null)}
        />
      )}
    </div>
  );
}

/* ---------- Messages tab ---------- */

function MessagesTab() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [search, setSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [sendError, setSendError] = useState('');

  const conversationsQuery = useQuery({
    queryKey: ['supervision-conversations'],
    queryFn: () => api.listSupervisionConversations(),
    staleTime: 10000,
    refetchInterval: 20000,
    retry: 1,
  });

  const conversations = toArray(conversationsQuery.data, 'conversations');

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return conversations.filter((conversation) => {
      const student =
        conversation.user || conversation.student || conversation;
      const name = student.full_name || student.name || '';
      const email = student.email || '';

      return (
        !query ||
        name.toLowerCase().includes(query) ||
        email.toLowerCase().includes(query)
      );
    });
  }, [conversations, search]);

  const studentsQuery = useQuery({
    queryKey: ['message-student-search', studentSearch],
    queryFn: () => api.searchStudents(studentSearch),
    enabled: studentSearch.trim().length >= 2,
    staleTime: 10000,
    retry: 1,
  });

  const students = toArray(studentsQuery.data, 'students');

  const messagesQuery = useQuery({
    queryKey: ['supervision-messages', selectedStudent?.id],
    queryFn: () => api.listSupervisionMessages(selectedStudent.id),
    enabled: Boolean(selectedStudent?.id),
    refetchInterval: 10000,
    retry: 1,
  });

  const messages = toArray(messagesQuery.data, 'messages');

  const sendMutation = useMutation({
    mutationFn: (payload) => api.sendSupervisionMessage(payload),
    onSuccess: (_, { recipient_id }) => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-messages', recipient_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['supervision-conversations'],
      });
      setSendError('');
    },
    onError: (error) => setSendError(getErrorMessage(error)),
  });

  const selectedId = selectedStudent?.id;
  const hasUnread = messages.some(
    (message) => message.sender_id === selectedId && !message.read_at,
  );
  useEffect(() => {
    if (!selectedId || !hasUnread) return;
    let active = true;
    api
      .markSupervisionMessagesRead(selectedId)
      .then(() => {
        if (active) {
          queryClient.invalidateQueries({
            queryKey: ['supervision-conversations'],
          });
          queryClient.invalidateQueries({
            queryKey: ['supervision-messages', selectedId],
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedId, hasUnread, queryClient]);

  function chooseStudent(student) {
    const id = student.id || student.student_id;
    if (!id) return;

    setSelectedStudent({
      ...student,
      id,
      full_name: student.full_name || student.name || 'Student',
    });
    setStudentSearch('');
    setSendError('');
  }

  return (
    <div className={cn(card, 'min-h-[540px] overflow-hidden')}>
      <div className="grid min-h-[540px] grid-cols-1 md:grid-cols-[310px_minmax(0,1fr)]">
        <aside
          className={cn(
            'border-b border-zinc-200 dark:border-zinc-700/60 md:border-b-0 md:border-r',
            selectedStudent && 'hidden md:block',
          )}
        >
          <div className={cn(insetSurface, 'border-b p-4')}>
            <div className="flex items-center gap-2.5">
              <IconTile icon={MessageSquare} tone="violet" size="small" />
              <div>
                <h2 className={cn('text-sm', heading)}>
                  Student messages
                </h2>
                <p className={cn('mt-0.5 text-xs', muted)}>
                  Private conversations with students
                </p>
              </div>
            </div>

            <div className="relative mt-4">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                className={searchInput}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations"
                aria-label="Search conversations"
              />
            </div>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                className={searchInput}
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Start a new conversation"
                aria-label="Find a student to message"
              />
            </div>

            {studentSearch.trim().length >= 2 && (
              <StudentResults
                query={studentsQuery}
                students={students}
                onPick={chooseStudent}
              />
            )}
          </div>

          <div className="max-h-[360px] space-y-1 overflow-y-auto px-2.5 pb-3">
            {conversationsQuery.isLoading ? (
              <p className={cn('flex items-center gap-2 p-4 text-xs', muted)}>
                <Loader2 size={14} className="animate-spin text-indigo-500" />
                Loading conversations...
              </p>
            ) : conversationsQuery.isError ? (
              <p className="p-4 text-xs text-rose-500">
                {getErrorMessage(conversationsQuery.error)}
              </p>
            ) : filteredConversations.length === 0 ? (
              <p className={cn('p-4 text-xs leading-5', muted)}>
                No conversations yet. Search for a student above to start
                one.
              </p>
            ) : (
              filteredConversations.map((conversation) => {
                const student =
                  conversation.user ||
                  conversation.student ||
                  conversation;
                const id = student.id || conversation.student_id;

                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => chooseStudent({ ...student, id })}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-[16px] p-3 text-left transition',
                      selectedStudent?.id === id
                        ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/15 dark:ring-indigo-400/30'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-700/40',
                    )}
                  >
                    <Avatar
                      name={student.full_name || student.name}
                      src={student.avatar_url}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                        {student.full_name || student.name || 'Student'}
                      </p>
                      <p className={cn('mt-0.5 truncate text-xs', muted)}>
                        {conversation.last_message?.message ||
                          'Open conversation'}
                      </p>
                    </div>
                    {conversation.unread_count > 0 && (
                      <span
                        aria-label={`${conversation.unread_count} unread messages`}
                        className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold tabular-nums text-white"
                      >
                        {conversation.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section
          className={cn(
            'flex min-h-[540px] min-w-0 flex-col',
            !selectedStudent && 'hidden md:flex',
          )}
        >
          {selectedStudent ? (
            <>
              <div className={cn('flex items-center gap-3 border-b p-4', insetSurface)}>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 md:hidden"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft size={16} />
                </button>
                <Avatar
                  name={selectedStudent.full_name}
                  src={selectedStudent.avatar_url}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate text-sm', heading)}>
                    {selectedStudent.full_name}
                  </p>
                  <p className={cn('truncate text-xs', muted)}>
                    {selectedStudent.registration_number ||
                      selectedStudent.roll_number ||
                      selectedStudent.email ||
                      'Student'}
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-zinc-50/70 p-4 dark:bg-zinc-900/30">
                {messagesQuery.isLoading ? (
                  <div className={cn('flex h-40 items-center justify-center gap-2 text-xs', muted)}>
                    <Loader2 size={15} className="animate-spin text-indigo-500" />
                    Loading messages...
                  </div>
                ) : messagesQuery.isError ? (
                  <InlineAlert
                    message={getErrorMessage(messagesQuery.error)}
                  />
                ) : messages.length === 0 ? (
                  <EmptyState
                    icon={MessageSquare}
                    tone="violet"
                    title="Start the conversation"
                    description="Send a message to discuss project progress, feedback or supervision."
                  />
                ) : (
                  messages.map((message) => {
                    const isMine = message.sender_id === user?.id;

                    return (
                      <div
                        key={message.id}
                        className={cn(
                          'flex',
                          isMine ? 'justify-end' : 'justify-start',
                        )}
                      >
                        <div
                          className={cn(
                            'max-w-[85%] rounded-[18px] px-3.5 py-2.5 sm:max-w-[75%]',
                            isMine
                              ? 'rounded-br-md bg-indigo-600 text-white shadow-sm'
                              : 'rounded-bl-md border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100',
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-5">
                            {message.message}
                          </p>
                          <p
                            className={cn(
                              'mt-1.5 text-[10px]',
                              isMine
                                ? 'text-indigo-100'
                                : 'text-zinc-400',
                            )}
                          >
                            {message.created_at
                              ? new Date(
                                  message.created_at,
                                ).toLocaleString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })
                              : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {sendError && (
                <p className="border-t border-rose-200 px-4 py-2 text-xs text-rose-600 dark:border-rose-400/20 dark:text-rose-300">
                  {sendError}
                </p>
              )}

              <MessageComposer
                key={selectedStudent.id}
                loading={sendMutation.isPending}
                onSend={(message, clear) => {
                  setSendError('');
                  sendMutation.mutate(
                    { recipient_id: selectedStudent.id, message },
                    { onSuccess: clear },
                  );
                }}
              />
            </>
          ) : (
            <EmptyState
              icon={MessageSquare}
              tone="violet"
              title="Your messages"
              description="Select a student conversation or search for a student to start messaging."
            />
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------- Notes tab ---------- */

function NotesTab() {
  const { user, role } = useAuth();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [editingNote, setEditingNote] = useState(null);

  const notesQuery = useQuery({
    queryKey: ['supervision-notes'],
    queryFn: () => api.listSupervisionNotes(),
    staleTime: 15000,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: 'always',
    retry: 1,
  });

  const notes = toArray(notesQuery.data, 'notes');

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notes.filter((note) => {
      const student = note.student || note.profile || {};
      const studentName = student.full_name || note.student_name || '';

      return (
        !query ||
        studentName.toLowerCase().includes(query) ||
        String(note.summary || '')
          .toLowerCase()
          .includes(query) ||
        String(note.next_steps || note.nextSteps || '')
          .toLowerCase()
          .includes(query)
      );
    });
  }, [notes, search]);

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingNote
        ? api.updateSupervisionNote(editingNote.id, payload)
        : api.createSupervisionNote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervision-notes'] });
      setCreateOpen(false);
      setEditingNote(null);
    },
  });

  const followUps = notes.filter((note) => note.follow_up_date).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4">
        <StatCard
          label="Total notes"
          value={notes.length}
          description="Supervision notes you have recorded"
          icon={ClipboardList}
          tone="violet"
          onClick={() => setSearch('')}
        />
        <StatCard
          label="Follow-ups planned"
          value={followUps}
          description="Notes with a follow-up date"
          icon={CalendarClock}
          tone="orange"
        />
      </section>

      <section className={cn(card, 'p-4 sm:p-5')}>
        <div className="flex items-center gap-2.5">
          <IconTile icon={SlidersHorizontal} tone="orange" size="small" />
          <div>
            <h2 className={cn('text-sm', heading)}>
              Find a note
            </h2>
            <p className={cn('mt-0.5 text-xs', muted)}>
              Search by student or note content
            </p>
          </div>
        </div>

        <div className="relative mt-4">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="search"
            className={searchInput}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search student or note content"
            aria-label="Search supervision notes"
          />
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading
          title="All notes"
          icon={ClipboardList}
          tone="orange"
          description={
            notesQuery.isLoading
              ? 'Loading supervision notes...'
              : `${filteredNotes.length} of ${notes.length} notes`
          }
          action={
            <button
              type="button"
              onClick={() => {
                saveMutation.reset();
                setCreateOpen(true);
              }}
              className={primaryBtn}
            >
              <Plus size={16} />
              Add note
              <ArrowUpRight size={15} />
            </button>
          }
        />

        {notesQuery.isLoading ? (
          <LoadingBox text="Loading supervision notes..." />
        ) : notesQuery.isError ? (
          <div className={card}>
            <EmptyState
              icon={AlertCircle}
              tone="red"
              title="Could not load supervision notes"
              description={getErrorMessage(notesQuery.error)}
              action={
                <button
                  type="button"
                  onClick={() => notesQuery.refetch()}
                  className={primaryBtn}
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              }
            />
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className={card}>
            <EmptyState
              icon={search ? Search : ClipboardList}
              tone="orange"
              title={
                search ? 'No matching notes' : 'No supervision notes yet'
              }
              description={
                search
                  ? 'Try another search term to see more notes.'
                  : 'Record a supervision session and keep the agreed next steps in one place.'
              }
              action={
                search ? (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className={secondaryBtn}
                  >
                    <X size={15} />
                    Clear search
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      saveMutation.reset();
                      setCreateOpen(true);
                    }}
                    className={primaryBtn}
                  >
                    <Plus size={16} />
                    Add first note
                    <ArrowUpRight size={15} />
                  </button>
                )
              }
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredNotes.map((note) => {
              const student = note.student || note.profile || {};
              const name =
                student.full_name || note.student_name || 'Student';
              const nextSteps = note.next_steps || note.nextSteps;

              return (
                <article
                  key={note.id}
                  className={cn(
                    card,
                    cardHover,
                    'flex min-w-0 flex-col overflow-hidden',
                  )}
                >
                  <div className={cn('flex items-center justify-between gap-2 border-b px-4 py-3 sm:px-5', insetSurface)}>
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        name={name}
                        src={student.avatar_url}
                        size="md"
                      />
                      <div className="min-w-0">
                        <h3 className={cn('truncate text-sm sm:text-base', heading)}>
                          {name}
                        </h3>
                        <p className={cn('mt-0.5 text-xs', muted)}>
                          Created {formatDate(note.created_at)}
                        </p>
                      </div>
                    </div>
                    {note.follow_up_date && (
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25">
                        <CalendarClock size={12} />
                        {formatDate(note.follow_up_date)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col space-y-3 p-4 sm:p-5">
                    <div className={cn('flex min-w-0 items-start gap-2.5 rounded-[16px] border p-3 text-sm', subtleSurface)}>
                      <FileText
                        size={15}
                        className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
                      />
                      <div className="min-w-0">
                        <p className={cn('text-[10px] font-semibold uppercase tracking-wide', muted)}>
                          Discussion summary
                        </p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-800 dark:text-zinc-200 sm:text-sm sm:leading-6">
                          {note.summary}
                        </p>
                      </div>
                    </div>

                    {nextSteps && (
                      <div className={cn('flex min-w-0 items-start gap-2.5 rounded-[16px] border p-3 text-sm', subtleSurface)}>
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                        />
                        <div className="min-w-0">
                          <p className={cn('text-[10px] font-semibold uppercase tracking-wide', muted)}>
                            Next steps
                          </p>
                          <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-800 dark:text-zinc-200 sm:text-sm sm:leading-6">
                            {nextSteps}
                          </p>
                        </div>
                      </div>
                    )}

                    {(role === 'admin' ||
                      (user && note.faculty_id === user.id)) && (
                      <div className="mt-auto pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            saveMutation.reset();
                            setEditingNote(note);
                          }}
                          className={cn(secondaryBtn, 'min-h-9 px-3.5 text-xs')}
                        >
                          <Pencil size={13} aria-hidden="true" className="text-indigo-500" /> Edit note
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!notesQuery.isLoading &&
          !notesQuery.isError &&
          filteredNotes.length > 0 && (
            <p className={cn('text-xs tabular-nums', muted)}>
              Showing {filteredNotes.length} of {notes.length} supervision
              notes
            </p>
          )}
      </section>

      {(createOpen || editingNote) && (
        <NoteForm
          note={editingNote}
          onClose={() => {
            saveMutation.reset();
            setCreateOpen(false);
            setEditingNote(null);
          }}
          loading={saveMutation.isPending}
          requestError={
            saveMutation.isError
              ? getErrorMessage(saveMutation.error)
              : null
          }
          onSubmit={saveMutation.mutate}
        />
      )}
    </div>
  );
}

/* ---------- Page ---------- */

export default function MeetingsPage() {
  const [params, setParams] = useSearchParams();
  const active =
    TABS.find((tab) => tab.id === params.get('tab')) || TABS[0];
  const activeTab = active.id;
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab]);
  const setActiveTab = (id) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set('tab', id);
        return next;
      },
      { replace: true },
    );
  };

  const handleTabKeys = (event, index) => {
    const last = TABS.length - 1;
    const nextIndex = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index + last) % TABS.length,
      Home: 0,
      End: last,
    }[event.key];
    if (!Number.isInteger(nextIndex)) return;
    event.preventDefault();
    const next = TABS[nextIndex].id;
    setActiveTab(next);
    document.getElementById(`faculty-meetings-tab-${next}`)?.focus();
  };

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-20 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip
          title="Meetings & supervision"
          icon={CalendarDays}
        />
      </div>

      {/* Hero (MeetingRoomDetailsPage के header card जैसा layout) */}
      <header className={cn(card, 'overflow-hidden')}>
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
              <IconTile icon={CalendarDays} tone="blue" size="lg" />
              <div className="min-w-0 flex-1">
                <h1 className={cn('min-w-0 break-words text-lg leading-snug sm:text-3xl sm:leading-tight', heading)}>
                  Meetings &amp; supervision
                </h1>
                <p className={cn('mt-1 text-sm leading-6', muted)}>
                  Manage meetings, student messages and follow-ups.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pl-15 sm:pl-0">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/25">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                {active.label}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60 sm:px-6">
          <Link to="/faculty" className={secondaryBtn}>
            <ArrowLeft size={15} aria-hidden="true" /> Dashboard
          </Link>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Meetings sections"
        className={cn(
          card,
          'grid grid-cols-3 gap-1.5 p-1.5 sm:p-2',
        )}
      >
        {TABS.map(({ id, label, icon: Icon, accent }, index) => {
          const isSelected = activeTab === id;
          return (
            <button
              type="button"
              role="tab"
              id={`faculty-meetings-tab-${id}`}
              aria-controls="faculty-meetings-panel"
              tabIndex={isSelected ? 0 : -1}
              onKeyDown={(event) => handleTabKeys(event, index)}
              aria-selected={isSelected}
              key={id}
              onClick={() => setActiveTab(id)}
              className={cn(
                'inline-flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-1.5 rounded-full px-2 py-2 text-center text-xs font-semibold leading-tight transition sm:gap-2 sm:px-4 sm:text-sm',
                isSelected
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700/60',
              )}
            >
              <Icon size={15} className={isSelected ? 'text-white' : accent} />
              {label}
            </button>
          );
        })}
      </div>

      <div
        key={activeTab}
        id="faculty-meetings-panel"
        role="tabpanel"
        aria-labelledby={`faculty-meetings-tab-${active?.id}`}
      >
        {activeTab === 'meetings' && <MeetingsTab />}
        {activeTab === 'messages' && <MessagesTab />}
        {activeTab === 'notes' && <NotesTab />}
      </div>
    </div>
  );
}
