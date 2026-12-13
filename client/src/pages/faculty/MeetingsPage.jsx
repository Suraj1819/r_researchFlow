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
  GraduationCap,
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
    padding-block-start: 0.5rem;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.75rem, 1.5%, 1.5rem);
  }

  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid #6366f1;
    outline-offset: 2px;
  }
`;

const muted = 'text-slate-600 dark:text-slate-400';

const card =
  'min-w-0 rounded-[22px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:rounded-[26px]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 hover:border-indigo-200 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-indigo-400/30';

const cardTints = {
  blue: 'border-sky-100 bg-sky-50/75 dark:border-sky-500/25 dark:bg-sky-950/35',
  violet:
    'border-indigo-100 bg-indigo-50/75 dark:border-indigo-500/25 dark:bg-indigo-950/35',
  green:
    'border-emerald-100 bg-emerald-50/75 dark:border-emerald-500/25 dark:bg-emerald-950/35',
  orange:
    'border-amber-100 bg-amber-50/75 dark:border-amber-500/25 dark:bg-amber-950/35',
  red: 'border-rose-100 bg-rose-50/75 dark:border-rose-500/25 dark:bg-rose-950/35',
};

const control =
  'min-h-11 w-full rounded-[14px] border border-slate-200 bg-white text-sm text-slate-900 transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400';

const input = cn(control, 'mt-1.5 px-3 py-2.5');
const searchInput = cn(control, 'pl-9 pr-3');
const labelClass =
  'text-sm font-medium text-slate-700 dark:text-slate-300';

const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] px-3.5 text-sm font-semibold transition active:shadow-none disabled:cursor-not-allowed disabled:opacity-50';

const primaryBtn = cn(
  buttonBase,
  'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800',
);
const secondaryBtn = cn(
  buttonBase,
  'border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/15 dark:bg-transparent dark:text-slate-200 dark:hover:bg-indigo-500/10',
);
const smallBtn = secondaryBtn;
const dangerBtn = cn(
  buttonBase,
  'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 dark:border-rose-500/25 dark:bg-transparent dark:text-rose-300 dark:hover:bg-rose-500/10',
);

const meetingRefreshInterval = 30_000;

const TABS = [
  { id: 'meetings', label: 'Meetings', icon: CalendarDays },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'notes', label: 'Supervision notes', icon: ClipboardList },
];

const STATUS_STYLES = {
  scheduled: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  completed:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  cancelled: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  pending:
    'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  accepted:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  declined: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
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
    blue: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
    violet:
      'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
    green:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    orange:
      'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
    red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
    neutral:
      'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl',
        size === 'small' ? 'h-9 w-9' : 'h-11 w-11',
        tones[tone] || tones.blue,
      )}
    >
      <Icon
        size={size === 'small' ? 17 : 20}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </span>
  );
}

function SectionHeading({ title, description, action }) {
  return (
    <div
      className={cn(
        card,
        cardTints.blue,
        'flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5',
      )}
    >
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-white">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-5 text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        )}
      </div>
      {action}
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

  return (
    <Element
      {...(onClick && { type: 'button', onClick, 'aria-pressed': active })}
      className={cn(
        card,
        cardTints[tone],
        'min-w-0 p-3 text-left sm:p-5',
        onClick && cardHover,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 sm:flex-nowrap">
        <div className="min-w-0">
          <p
            className={cn(
              'text-xs font-semibold leading-5 sm:text-sm',
              muted,
            )}
          >
            {label}
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-slate-950 dark:text-white sm:text-3xl">
            {value}
          </p>
        </div>
        <IconTile icon={icon} tone={tone} size="small" />
      </div>
      {description && (
        <p className={cn('mt-2 hidden text-xs leading-5 sm:block', muted)}>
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
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-100 font-semibold text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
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
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize',
        STATUS_STYLES[normalized] || STATUS_STYLES.pending,
      )}
    >
      <Icon size={13} />
      {normalized.replaceAll('_', ' ')}
    </span>
  );
}

function InlineAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300"
    >
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      <p className="min-w-0 flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="rounded-md p-0.5 transition hover:bg-red-100 dark:hover:bg-red-500/10"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-14 text-center sm:py-16">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-400">
        <Icon size={24} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-neutral-900 dark:text-white">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500 dark:text-neutral-400">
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
      <Loader2 size={25} className="animate-spin text-neutral-400" />
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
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
      className="fixed inset-0 z-[100] flex items-end justify-center bg-neutral-950/55 p-0 backdrop-blur-[4px] sm:items-center sm:p-4"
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
          'max-h-[92dvh] w-full overscroll-contain overflow-y-auto rounded-t-[26px] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-neutral-950 sm:rounded-[26px]',
          wide ? 'max-w-6xl' : 'max-w-2xl',
        )}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-neutral-100 bg-white p-5 dark:border-white/10 dark:bg-neutral-950 sm:p-6">
          <div className="flex items-start gap-3">
            <IconTile icon={icon} tone={tone} />
            <div>
              <h2
                id={id}
                className="text-lg font-semibold text-neutral-900 dark:text-white"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-white/[0.05]"
          >
            <X size={17} />
          </button>
        </div>

        <div className="p-5 sm:p-6">{children}</div>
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
    <div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-neutral-200 dark:border-white/10">
      {query.isFetching ? (
        <p className="p-3 text-xs text-neutral-500">
          Searching students...
        </p>
      ) : query.isError ? (
        <p className="p-3 text-xs text-red-500">
          {getErrorMessage(query.error)}
        </p>
      ) : students.length === 0 ? (
        <p className="p-3 text-xs text-neutral-500">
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
              className="flex w-full items-center gap-3 border-b border-neutral-100 px-3 py-2.5 text-left last:border-0 hover:bg-neutral-50 disabled:opacity-40 dark:border-white/5 dark:hover:bg-white/[0.05]"
            >
              <Avatar
                name={student.full_name || student.name}
                src={student.avatar_url}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-900 dark:text-white">
                  {student.full_name || student.name || 'Student'}
                </p>
                <p className="truncate text-xs text-neutral-500">
                  {student.registration_number ||
                    student.roll_number ||
                    student.email ||
                    ''}
                  {student.branch && ` · ${student.branch}`}
                </p>
              </div>
              <Plus size={15} className="text-neutral-400" />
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
          className={cn(card, cardTints.violet, 'space-y-3 p-3 sm:p-4')}
        >
          <legend className="px-1 text-sm font-semibold text-slate-900 dark:text-white">
            Supervision team
          </legend>
          <p className={cn('text-xs leading-5', muted)}>
            Type the names you want students to see in Meeting Details.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {meetingTeamFields.map(({ inputKey, label, placeholder }) => (
              <fieldset
                key={inputKey}
                className={cn(card, 'min-w-0 space-y-2 rounded-2xl p-3')}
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
                  className={cn(secondaryBtn, 'w-full')}
                  onClick={() =>
                    setTeamNames((current) => ({
                      ...current,
                      [inputKey]: [...current[inputKey], ''],
                    }))
                  }
                >
                  <Plus size={15} aria-hidden="true" /> Add name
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
            className={cn(card, cardTints.blue, 'space-y-3 p-3 sm:p-4')}
          >
            <legend className="px-1 text-sm font-semibold text-slate-900 dark:text-white">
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
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Separate multiple registration numbers with commas.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className="text-xs font-semibold text-slate-700 dark:text-slate-200"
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
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Showing 40 results. Select all includes every matching
                student.
              </p>
            )}
            {selectedStudents.length > 0 && (
              <details className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-slate-950">
                <summary className="cursor-pointer text-sm font-medium">
                  Selected students ({selectedStudents.length})
                </summary>
                <ul className="mt-2 max-h-40 divide-y divide-slate-100 overflow-y-auto dark:divide-white/10">
                  {selectedStudents.map((student) => (
                    <li
                      key={student.id}
                      className="flex items-center justify-between gap-2 py-1 text-xs"
                    >
                      <span className="min-w-0 break-words">
                        {student.full_name ||
                          student.registration_number ||
                          'Student'}
                      </span>
                      <button
                        type="button"
                        className="shrink-0 rounded-md p-2 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                        onClick={() => removeStudent(student.id)}
                        aria-label={`Remove ${student.full_name || 'student'}`}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </fieldset>
        )}

        <fieldset className={cn(card, 'min-w-0 space-y-3 p-3 sm:p-4')}>
          <legend className="px-1 text-sm font-semibold text-slate-900 dark:text-white">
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

        <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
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
      className="flex items-end gap-2 border-t border-neutral-200 p-3 dark:border-white/10 sm:p-4"
    >
      <textarea
        className={cn(input, 'mt-0 max-h-32 resize-y')}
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
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-40 dark:bg-indigo-600 dark:text-white dark:hover:bg-indigo-500"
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
          <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <Avatar
              name={selectedStudent.full_name || selectedStudent.name}
              src={selectedStudent.avatar_url}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                {selectedStudent.full_name || selectedStudent.name}
              </p>
              <p className="text-xs text-neutral-500">Selected student</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedStudent(null);
                update('studentId', '');
              }}
              aria-label="Remove selected student"
              className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/10"
            >
              <X size={15} />
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="note-student" className={labelClass}>
              Find student <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-1.5">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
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

        <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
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
        className="flex min-w-0 flex-1 flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400"
      >
        <div
          className={cn(
            cardTints[tone],
            'flex w-full flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5',
          )}
        >
          <IconTile icon={CalendarDays} tone={tone} size="small" />
          <StatusBadge status={status} />
        </div>

        <div className="flex w-full flex-1 flex-col px-4 py-3.5 sm:p-5">
          <div>
            <h3 className="break-words text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
              {meeting.title}
            </h3>
            <p className="mt-1.5 hidden text-sm leading-5 sm:line-clamp-2 text-neutral-500 dark:text-neutral-400">
              {meeting.agenda}
            </p>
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
                className="mt-0.5 shrink-0 text-indigo-500"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                Supervisor{' '}
                <strong className="font-semibold">
                  {meeting.mentor_name}
                </strong>
              </span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
              <CalendarDays size={13} />
              {formatDate(meeting.meeting_date)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
              <Clock3 size={13} />
              {formatTime(meeting.start_time)}
              {meeting.end_time && ` – ${formatTime(meeting.end_time)}`}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1.5 text-xs font-medium text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300">
              {isInPerson ? <MapPin size={13} /> : <Video size={13} />}
              {isInPerson ? 'In person' : 'Online'}
            </span>
          </div>

          <div className="mt-4 hidden space-y-3 border-t sm:block border-neutral-100 pt-4 dark:border-white/[0.07]">
            {isInPerson && meeting.location && (
              <div className="flex min-w-0 items-start gap-2.5 text-sm">
                <MapPin
                  size={15}
                  className="mt-0.5 shrink-0 text-neutral-400"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                    Location
                  </p>
                  <p className="mt-0.5 break-words text-neutral-700 dark:text-neutral-300">
                    {meeting.location}
                  </p>
                </div>
              </div>
            )}

            <div className="flex min-w-0 items-start gap-2.5 text-sm">
              <Users
                size={15}
                className="mt-0.5 shrink-0 text-neutral-400"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                  Invited students
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">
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
                          className="rounded-full ring-2 ring-white dark:ring-neutral-950"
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

          <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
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
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.02] sm:px-5">
          <button
            type="button"
            className={secondaryBtn}
            onClick={() => onOpen(meeting, 'edit')}
          >
            <Pencil size={15} aria-hidden="true" /> Edit
          </button>
          <button
            type="button"
            className={dangerBtn}
            onClick={() => onOpen(meeting, 'delete')}
          >
            <Trash2 size={15} aria-hidden="true" /> Delete
          </button>
          {status === 'scheduled' && (
            <>
              <button
                type="button"
                disabled={updating}
                onClick={() => onStatusChange(meeting, 'completed')}
                className={smallBtn}
              >
                <CheckCircle2 size={15} aria-hidden="true" /> Complete
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => onStatusChange(meeting, 'cancelled')}
                className={dangerBtn}
              >
                <XCircle size={15} aria-hidden="true" /> Cancel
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
        title={detail.title || 'Meeting details'}
        wide
        subtitle="Meeting information and student invitations."
        onClose={onClose}
      >
        {detailQuery.isFetching && (
          <div className="mb-4 flex items-center gap-2 text-xs text-neutral-500">
            <Loader2 size={14} className="animate-spin" />
            Refreshing meeting details...
          </div>
        )}

        {detailQuery.isError && (
          <p className="mb-4 text-xs text-orange-600 dark:text-orange-300">
            Could not refresh meeting details. Showing available meeting
            data.
          </p>
        )}

        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge status={detail.status || 'scheduled'} />
            <button
              type="button"
              className={secondaryBtn}
              disabled={detailQuery.isFetching}
              onClick={() => detailQuery.refetch()}
            >
              <RefreshCw
                size={15}
                className={detailQuery.isFetching ? 'animate-spin' : ''}
                aria-hidden="true"
              />{' '}
              Refresh
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {infoTiles.map(({ icon, tone, label, value }) => (
              <div
                key={label}
                className={cn(
                  card,
                  cardHover,
                  cardTints[tone],
                  'flex min-w-0 items-center gap-2 rounded-xl p-2.5',
                )}
              >
                <IconTile icon={icon} tone={tone} size="small" />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                    {label}
                  </p>
                  <p className="mt-0.5 break-words text-sm font-medium text-neutral-800 dark:text-neutral-200">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <section className={cn(card, 'overflow-hidden')}>
            <h3
              className={cn(
                cardTints.violet,
                'flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold',
              )}
            >
              <UserRound size={16} aria-hidden="true" /> Meeting faculty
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
                  cardTints.orange,
                  'flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold',
                )}
              >
                <FileText size={16} aria-hidden="true" /> Agenda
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
                  cardTints.blue,
                  'flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold',
                )}
              >
                {isInPerson ? (
                  <MapPin size={16} aria-hidden="true" />
                ) : (
                  <Video size={16} aria-hidden="true" />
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
            <h3 className="text-sm font-semibold">
              Invited students ({participants.length})
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                ['Accepted', acceptedCount, 'green'],
                ['Awaiting', pendingCount, 'orange'],
                ['Declined', declinedCount, 'red'],
              ].map(([label, count, tone]) => (
                <div
                  key={label}
                  className={cn(
                    cardTints[tone],
                    'min-w-0 rounded-xl border px-2 py-2 text-xs sm:px-3',
                  )}
                >
                  <span className="block break-words">{label}</span>
                  <span className="text-base font-semibold tabular-nums">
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
              <p className="text-xs text-neutral-500">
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
                        card,
                        cardHover,
                        'flex flex-wrap items-center gap-2 rounded-xl p-3',
                      )}
                    >
                      <Avatar
                        name={student.full_name || student.name}
                        src={student.avatar_url}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-medium text-neutral-900 dark:text-white">
                          {student.full_name || student.name || 'Student'}
                        </p>
                        <p className="break-all text-xs text-neutral-500">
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

          <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-4 dark:border-white/10">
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
    <div className="space-y-8">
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
              tone="neutral"
              size="small"
            />
            <div>
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Find a meeting
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Search and filter your supervision meetings
              </p>
            </div>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-9 items-center gap-1.5 self-start text-xs font-medium text-neutral-500 transition hover:text-neutral-900 dark:hover:text-white sm:self-auto"
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-4 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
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
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              Active filters:
            </span>
            {search.trim() && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700 dark:bg-white/[0.07] dark:text-neutral-300">
                <Search size={12} />
                {search.trim()}
              </span>
            )}
            {filter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-xs capitalize text-neutral-700 dark:bg-white/[0.07] dark:text-neutral-300">
                <CalendarClock size={12} />
                {filter}
              </span>
            )}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <SectionHeading
          title="All meetings"
          description={
            meetingsQuery.isLoading
              ? 'Loading meetings...'
              : `${filteredMeetings.length} of ${meetings.length} meetings`
          }
          action={
            <div className="flex flex-wrap items-center gap-2">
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
            </div>
          }
        />

        {meetingsQuery.isLoading ? (
          <LoadingBox text="Loading meetings..." />
        ) : meetingsQuery.isError ? (
          <div className={card}>
            <EmptyState
              icon={AlertCircle}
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
            <p className="text-xs text-neutral-400">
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
    <div className={cn(card, 'min-h-[560px] overflow-hidden')}>
      <div className="grid min-h-[560px] grid-cols-1 md:grid-cols-[300px_minmax(0,1fr)]">
        <aside
          className={cn(
            'border-b border-neutral-200 dark:border-white/10 md:border-b-0 md:border-r',
            selectedStudent && 'hidden md:block',
          )}
        >
          <div className={cn(cardTints.blue, 'border-b p-4')}>
            <div className="flex items-center gap-2.5">
              <IconTile icon={MessageSquare} tone="blue" size="small" />
              <div>
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  Student messages
                </h2>
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  Private conversations with students
                </p>
              </div>
            </div>

            <div className="relative mt-4">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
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
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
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

          <div className="max-h-[360px] overflow-y-auto px-2 pb-3">
            {conversationsQuery.isLoading ? (
              <p className="flex items-center gap-2 p-4 text-xs text-neutral-500">
                <Loader2 size={14} className="animate-spin" />
                Loading conversations...
              </p>
            ) : conversationsQuery.isError ? (
              <p className="p-4 text-xs text-red-500">
                {getErrorMessage(conversationsQuery.error)}
              </p>
            ) : filteredConversations.length === 0 ? (
              <p className="p-4 text-xs leading-5 text-neutral-500">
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
                      'flex w-full items-center gap-3 rounded-xl p-3 text-left transition',
                      selectedStudent?.id === id
                        ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:ring-indigo-500/25'
                        : 'hover:bg-slate-50 dark:hover:bg-white/[0.04]',
                    )}
                  >
                    <Avatar
                      name={student.full_name || student.name}
                      src={student.avatar_url}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-900 dark:text-white">
                        {student.full_name || student.name || 'Student'}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-neutral-500">
                        {conversation.last_message?.message ||
                          'Open conversation'}
                      </p>
                    </div>
                    {conversation.unread_count > 0 && (
                      <span
                        aria-label={`${conversation.unread_count} unread messages`}
                        className="shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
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
            'flex min-h-[560px] min-w-0 flex-col',
            !selectedStudent && 'hidden md:flex',
          )}
        >
          {selectedStudent ? (
            <>
              <div className="flex items-center gap-3 border-b border-neutral-100 p-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-white/[0.05] md:hidden"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft size={16} />
                </button>
                <Avatar
                  name={selectedStudent.full_name}
                  src={selectedStudent.avatar_url}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                    {selectedStudent.full_name}
                  </p>
                  <p className="truncate text-xs text-neutral-500">
                    {selectedStudent.registration_number ||
                      selectedStudent.roll_number ||
                      selectedStudent.email ||
                      'Student'}
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-neutral-50/60 p-4 dark:bg-white/[0.02]">
                {messagesQuery.isLoading ? (
                  <div className="flex h-40 items-center justify-center gap-2 text-xs text-neutral-500">
                    <Loader2 size={15} className="animate-spin" />
                    Loading messages...
                  </div>
                ) : messagesQuery.isError ? (
                  <InlineAlert
                    message={getErrorMessage(messagesQuery.error)}
                  />
                ) : messages.length === 0 ? (
                  <EmptyState
                    icon={MessageSquare}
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
                            'max-w-[85%] rounded-2xl px-3.5 py-2.5 sm:max-w-[75%]',
                            isMine
                              ? 'rounded-br-md bg-indigo-600 text-white'
                              : 'rounded-bl-md border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900',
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
                                : 'text-neutral-400',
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
                <p className="border-t border-red-200 px-4 py-2 text-xs text-red-600 dark:border-red-400/20 dark:text-red-300">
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
    <div className="space-y-8">
      <section className="grid gap-3 sm:grid-cols-2">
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
          <IconTile icon={SlidersHorizontal} tone="neutral" size="small" />
          <div>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Find a note
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Search by student or note content
            </p>
          </div>
        </div>

        <div className="relative mt-4">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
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
                    note.follow_up_date && cardTints.orange,
                    'flex min-w-0 flex-col p-4 sm:p-5',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Avatar
                      name={name}
                      src={student.avatar_url}
                      size="lg"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
                        {name}
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        Created {formatDate(note.created_at)}
                      </p>
                    </div>
                    {note.follow_up_date && (
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700 dark:bg-orange-500/10 dark:text-orange-300">
                        <CalendarClock size={13} />
                        {formatDate(note.follow_up_date)}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 space-y-4 border-t border-neutral-100 pt-4 dark:border-white/[0.07]">
                    <div className="flex min-w-0 items-start gap-2.5 text-sm">
                      <FileText
                        size={15}
                        className="mt-0.5 shrink-0 text-neutral-400"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                          Discussion summary
                        </p>
                        <p className="mt-0.5 whitespace-pre-wrap break-words leading-6 text-neutral-700 dark:text-neutral-300">
                          {note.summary}
                        </p>
                      </div>
                    </div>

                    {nextSteps && (
                      <div className="flex min-w-0 items-start gap-2.5 text-sm">
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                            Next steps
                          </p>
                          <p className="mt-0.5 whitespace-pre-wrap break-words leading-6 text-neutral-700 dark:text-neutral-300">
                            {nextSteps}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  {(role === 'admin' ||
                    (user && note.faculty_id === user.id)) && (
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          saveMutation.reset();
                          setEditingNote(note);
                        }}
                        className={secondaryBtn}
                      >
                        <Pencil size={14} aria-hidden="true" /> Edit note
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {!notesQuery.isLoading &&
          !notesQuery.isError &&
          filteredNotes.length > 0 && (
            <p className="text-xs text-neutral-400">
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
    <div className="faculty-wizard-page w-full min-w-0 space-y-5 pb-8">
      <style>{fullWidthStyles}</style>
      <FacultyWorkspaceStrip
        title="Meetings & supervision"
        icon={CalendarDays}
      />
      <header
        className={cn(
          card,
          cardTints.violet,
          'flex flex-wrap items-start justify-between gap-4 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-4 dark:from-indigo-950/50 dark:via-slate-900 dark:to-sky-950/40 sm:items-center sm:p-6',
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={CalendarDays} tone="violet" />
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Meetings &amp; supervision
            </h1>
            <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
              Manage meetings, student messages and follow-ups.
            </p>
          </div>
        </div>
        <Link to="/faculty" className={secondaryBtn}>
          <ArrowLeft size={15} aria-hidden="true" /> Dashboard
        </Link>
      </header>

      <div
        role="tablist"
        aria-label="Meetings sections"
        className={cn(
          card,
          'grid grid-cols-3 gap-1.5 bg-slate-50/80 p-2 dark:bg-white/[0.04]',
        )}
      >
        {TABS.map(({ id, label, icon: Icon }, index) => (
          <button
            type="button"
            role="tab"
            id={`faculty-meetings-tab-${id}`}
            aria-controls="faculty-meetings-panel"
            tabIndex={activeTab === id ? 0 : -1}
            onKeyDown={(event) => handleTabKeys(event, index)}
            aria-selected={activeTab === id}
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'inline-flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-1.5 rounded-xl px-1.5 py-2 text-center text-xs font-semibold leading-tight transition sm:gap-2 sm:px-4 sm:text-sm',
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-neutral-600 hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-white/[0.05]',
            )}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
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
