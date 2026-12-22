import { useState } from 'react';
import { toast } from 'sonner';
import { Search, ClipboardList, AlertCircle } from 'lucide-react';

import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, ...props }) {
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
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const BadgeCheck = solidIcon('M12 1.9l2.45 1.8 3.03-.02.93 2.89 2.46 1.78L19.92 11.25l.95 2.9-2.46 1.78-.93 2.89-3.03-.02L12 20.6l-2.45-1.8-3.03.02-.93-2.89-2.46-1.78.95-2.9-.95-2.9 2.46-1.78.93-2.89 3.03.02L12 1.9Zm4.03 7.38a1 1 0 0 0-1.42-1.4l-3.86 3.9-1.46-1.46a1 1 0 0 0-1.42 1.42l2.17 2.17a1 1 0 0 0 1.42 0l4.57-4.63Z');
const BookOpen = solidIcon('M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z', 'nonzero');
const Building2 = solidIcon('M6 2.5h8A2 2 0 0 1 16 4.5V9h2.5a2 2 0 0 1 2 2v9.25a1.25 1.25 0 0 1-1.25 1.25H4.75A.75.75 0 0 1 4 20.75V4.5a2 2 0 0 1 2-2ZM7 6v2h2V6H7Zm4 0v2h2V6h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm5-2v2h2v-2h-2Zm0 4v2h2v-2h-2Z');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const CodeRepoIcon = solidIcon('M7 2.75a3 3 0 0 1 1.2 5.75v1.25c0 .7.55 1.25 1.25 1.25h5.1c.7 0 1.25-.55 1.25-1.25V8.5a3 3 0 1 1 2.4 0v1.25a3.65 3.65 0 0 1-3.65 3.65H13.2v2.1a3 3 0 1 1-2.4 0v-2.1H9.45A3.65 3.65 0 0 1 5.8 9.75V8.5A3 3 0 0 1 7 2.75Z');
const Copy = solidIcon('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const ExternalLink = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const Globe = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM4.7 11h3.05c.1-1.9.5-3.6 1.15-4.9A7.55 7.55 0 0 0 4.7 11Zm0 2a7.55 7.55 0 0 0 4.2 4.9c-.65-1.3-1.05-3-1.15-4.9H4.7Zm5.05-2h4.5c-.15-2.9-1.25-5.7-2.25-6.4-1 .7-2.1 3.5-2.25 6.4Zm0 2c.15 2.9 1.25 5.7 2.25 6.4 1-.7 2.1-3.5 2.25-6.4h-4.5Zm6.5 0c-.1 1.9-.5 3.6-1.15 4.9A7.55 7.55 0 0 0 19.3 13h-3.05Zm3.05-2a7.55 7.55 0 0 0-4.2-4.9c.65 1.3 1.05 3 1.15 4.9h3.05Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero');
const Hash = solidIcon('M10.3 3.3a1.2 1.2 0 0 1 .9 1.45L10.65 7h3.9l.7-2.8a1.2 1.2 0 1 1 2.33.58L17.03 7H19a1.2 1.2 0 0 1 0 2.4h-2.57l-1.3 5.2H18a1.2 1.2 0 0 1 0 2.4h-3.47l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L12.05 17h-3.9l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L5.67 17H4a1.2 1.2 0 0 1 0-2.4h2.27l1.3-5.2H5a1.2 1.2 0 0 1 0-2.4h3.17l.7-2.8a1.2 1.2 0 0 1 1.43-.9Zm-.25 6.1-1.3 5.2h3.9l1.3-5.2h-3.9Z');
const Link2 = solidIcon('M10.6 13.4a1 1 0 0 1 0-1.4l2.8-2.8a3 3 0 0 1 4.24 4.24l-1.4 1.4a1 1 0 0 1-1.42-1.42l1.4-1.4a1 1 0 0 0-1.41-1.41l-2.8 2.8a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-2.8 2.8a3 3 0 0 1-4.24-4.24l1.4-1.4a1 1 0 0 1 1.42 1.42l-1.4 1.4a1 1 0 0 0 1.41 1.41l2.8-2.8a1 1 0 0 1 1.4 0Z', 'nonzero');
const Loader2 = solidIcon('M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const Mail = solidIcon('M4.5 4.5h15a2.25 2.25 0 0 1 2.1 1.45L12 12.3 2.4 5.95A2.25 2.25 0 0 1 4.5 4.5ZM2.25 8.4l9.13 6.05a1.1 1.1 0 0 0 1.24 0l9.13-6.05v8.85a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V8.4Z');
const ProfileIcon = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm3.75 4a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM5 16.75h7.5c0-2-1.7-3.4-3.75-3.4S5 14.75 5 16.75ZM14.5 9a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Zm0 3.75a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const SessionCalendar = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm2.5 3.75a.95.95 0 0 1 .95-.95h7.6a.95.95 0 1 1 0 1.9H8.2a.95.95 0 0 1-.95-.95Z');
const AcademicYearLayers = solidIcon('M12 2.5 2.5 7l9.5 4.5L21.5 7 12 2.5Zm-8.5 7.4L12 14l8.5-4.1 1 2L12 16.5 2.5 11.9l1-2Zm0 4.5L12 18.5l8.5-4.1 1 2L12 21 2.5 16.4l1-2Z', 'nonzero');
const UserRound = solidIcon('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');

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
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    min-width: 0;
  }
  .lookup-strip { scrollbar-width: none; -ms-overflow-style: none; }
  .lookup-strip::-webkit-scrollbar { display: none; }
  .lookup-strip > * { flex: 1 0 190px; }
  .lookup-strip > * + * { border-inline-start: 1px solid rgba(128,128,128,.14);

  }

`;

const card =
  'min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:rounded-[34px] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber:
    'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet:
    'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
  orange:
    'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  neutral:
    'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-indigo-600 dark:text-indigo-400',
  orange: 'text-orange-600 dark:text-orange-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#3D5875] px-4 text-sm font-medium text-white transition hover:bg-[#324962] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#3D5875] dark:text-white dark:hover:bg-[#577494]';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-transparent dark:text-neutral-300 dark:hover:bg-white/[0.05]';

const inputClass =
  'w-full rounded-full border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-500 dark:border-white/10 dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white/40 dark:focus:ring-white/10';

const labelClass =
  'mb-1.5 block text-xs font-medium text-neutral-700 dark:text-neutral-300';

const professionalLinks = [
  {
    key: 'github_url',
    label: 'GitHub',
    icon: CodeRepoIcon,
    tone: 'violet',
  },
  {
    key: 'linkedin_url',
    label: 'LinkedIn Profile',
    icon: ProfileIcon,
    tone: 'sky',
  },
  {
    key: 'portfolio_url',
    label: 'Portfolio',
    icon: Globe,
    tone: 'emerald',
  },
];

const getString = (value) => {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  if (
    typeof value === 'object' ||
    typeof value === 'function'
  ) {
    return '';
  }

  return String(value);
};

const normalize = (value) =>
  getString(value).trim().toLowerCase();

const isRecord = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value);

const getStudentArray = (response) => {
  if (Array.isArray(response)) return response;

  if (!isRecord(response)) return [];

  const possibleArrays = [
    response.students,
    response.profiles,
    response.results,
    response.data,
    response.users,
    response.items,
    response.data?.students,
    response.data?.profiles,
    response.data?.results,
    response.data?.users,
    response.data?.items,
    response.data?.data,
  ];

  for (const items of possibleArrays) {
    if (Array.isArray(items)) return items;
  }

  const possibleStudents = [
    response.student,
    response.profile,
    response.user,
    response.data?.student,
    response.data?.profile,
    response.data?.user,
    response.data?.data?.student,
    response.data?.data?.profile,
  ];

  for (const item of possibleStudents) {
    if (isRecord(item)) return [item];
  }

  // Some APIs return a single student object directly.
  if (
    response.registration_number !== undefined ||
    response.roll_number !== undefined
  ) {
    return [response];
  }

  return [];
};

const getDepartment = (student) => {
  const department =
    student?.department_name ??
    student?.department?.name ??
    student?.department;

  return typeof department === 'object'
    ? getString(department?.name ?? department?.department_name)
    : getString(department);
};

function DetailCard({ icon: Icon, tone, label, value }) {
  const filled = Boolean(getString(value).trim());
  return <div className="flex min-w-0 items-center gap-2.5 px-4 py-2.5">
    <Icon size={17} className={cn('shrink-0', filled ? ICON[tone] : 'text-zinc-400')} />
    <span className={cn('text-xs whitespace-nowrap', muted)}>{label}</span>
    <span className={cn('ml-auto break-all text-right text-sm font-semibold', !filled && muted)}>{filled ? getString(value) : 'Not specified'}</span>
  </div>;
}

function InformationField({ label, value }) {
  const icons = {
    'Full Name': [UserRound, 'violet'],
    'Email Address': [Mail, 'orange'],
    'Email': [Mail, 'orange'],
    'Registration No.': [Hash, 'violet'],
    'Registration Number': [Hash, 'violet'],
    'Roll Number': [BadgeCheck, 'emerald'],
    'Academic Year': [AcademicYearLayers, 'violet'],
    'Semester': [GraduationCap, 'emerald'],
    'Session': [SessionCalendar, 'sky'],
    'Session Year': [SessionCalendar, 'sky'],
    'Branch': [Building2, 'orange'],
    'Department': [Building2, 'sky'],
    'Department ID': [Hash, 'sky'],
    'Phone': [UserRound, 'emerald'],
    'Created At': [SessionCalendar, 'sky'],
    'Updated At': [SessionCalendar, 'sky'],
  };
  const [Icon, tone] = icons[label] || [ClipboardList, 'neutral'];
  const filled = Boolean(getString(value).trim());

  return (
    <div className="flex min-w-0 items-start justify-between gap-3 py-3 text-sm sm:items-center sm:gap-4">
      <span className="inline-flex shrink-0 items-center gap-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
        <Icon size={15} className={cn('shrink-0', filled ? ICON[tone] : 'text-zinc-400 dark:text-zinc-500')} />
        <span>{label}</span>
      </span>
      <span className={cn('min-w-0 break-words text-right text-xs leading-5 sm:text-sm', filled ? 'font-semibold text-zinc-800 dark:text-zinc-100' : muted)}>
        {filled ? getString(value) : 'Not specified'}
      </span>
    </div>
  );
}

function ProfileLinkCard({ item, value }) {
  const Icon = item.icon;
  const [copied, setCopied] = useState(false);

  const safeUrl = (() => {
    const url = getString(value).trim();

    if (!url || /\s/.test(url) || (/^[a-z][a-z0-9+.-]*:/i.test(url) && !/^https?:\/\//i.test(url))) return '';

    try {
      const parsed = new URL(
        /^https?:\/\//i.test(url) ? url : `https://${url}`
      );

      return ['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password
        ? parsed.href
        : '';
    } catch {
      return '';
    }
  })();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(safeUrl);
      setCopied(true);
      toast.success('Link copied.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Unable to copy link.');
    }
  };

  const linkButton = 'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700';

  return (
    <div className="flex min-w-0 flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className={cn('inline-flex shrink-0 items-center gap-2.5 text-sm font-medium', muted)}>
        <Icon size={17} className={safeUrl ? ICON[item.tone] : 'text-zinc-400'} />
        {item.label}
      </span>
      {safeUrl ? (
        <div className="flex min-w-0 max-w-full items-center justify-between gap-2 pl-6 sm:ml-auto sm:justify-end sm:pl-0">
          <a href={safeUrl} target="_blank" rel="noopener noreferrer" title={safeUrl} className="min-w-0 break-all text-sm font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">
            {safeUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
          </a>
          <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={copyLink} className={linkButton} title={copied ? 'Copied' : 'Copy link'} aria-label={`Copy ${item.label} link`}>
            {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
          </button>
          <a href={safeUrl} target="_blank" rel="noopener noreferrer" className={linkButton} title="Open link" aria-label={`Open ${item.label}`}>
            <ExternalLink size={15} />
          </a>
          </div>
        </div>
      ) : <span className={cn('text-sm', muted)}>Not provided</span>}
    </div>
  );
}

function formatSemester(value) {
  const text = getString(value).trim();
  return /^\d+$/.test(text) ? `Semester ${text}` : text;
}

function StudentProfile({ student }) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const department = getDepartment(student);

  const avatarUrl = getString(student?.avatar_url);

  const otherFields = [
    ['User ID', student?.id],
    ['Role', student?.role],
    ['Email', student?.email],
    ['Phone', student?.phone ?? student?.phone_number],
    ['Department', department],
    ['Department ID', student?.department_id],
    ['Created At', student?.created_at],
    ['Updated At', student?.updated_at],
  ].filter(
    ([, value]) =>
      value !== null &&
      value !== undefined &&
      value !== ''
  );

  return (
    <div className="space-y-4">
      <section className={cn(card, 'overflow-hidden')}>
        <div className="h-20 border-b border-zinc-200/80 bg-zinc-100/90 dark:border-zinc-700/60 dark:bg-zinc-800/80 sm:h-28" />

        <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
          <div className="absolute -top-14 left-5 sm:-top-16 sm:left-8">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-zinc-100 text-3xl font-semibold text-zinc-500 shadow-lg ring-1 ring-neutral-200 dark:border-neutral-900 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-white/10 sm:h-32 sm:w-32">
              {avatarUrl && !avatarFailed ? (
                <img
                  src={avatarUrl}
                  alt={getString(student?.full_name) || 'Student profile'}
                  className="h-full w-full object-cover"
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <UserRound size={48} className="text-zinc-400 dark:text-zinc-500" />
              )}
            </div>
          </div>

          <div className="pt-16 sm:pt-20">
            <h2 className="break-words text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
              {getString(student?.full_name) || 'Student'}
            </h2>

            <div className={cn('mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm', muted)}>
              <span className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-0.5 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                {getString(student?.role) || 'Student'}
              </span>

              {student?.email && (
                <>
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <Mail size={14} className={ICON.orange} />
                    <span className="break-all">{student.email}</span>
                  </span>
                </>
              )}
            </div>

            {student?.bio ? (
              <p className="mt-4 max-w-2xl whitespace-pre-wrap break-words text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                {student.bio}
              </p>
            ) : (
              <p className={cn('mt-4 text-sm', muted)}>
                No bio provided.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className={cn(card, "lookup-strip hidden overflow-x-auto py-2 sm:flex")}>
        <DetailCard
          icon={BookOpen}
          tone="sky"
          label="Registration No."
          value={student?.registration_number}
        />

        <DetailCard
          icon={Hash}
          tone="violet"
          label="Roll Number"
          value={student?.roll_number}
        />

        <DetailCard
          icon={SessionCalendar}
          tone="emerald"
          label="Academic Year"
          value={student?.academic_year}
        />

        <DetailCard
          icon={GraduationCap}
          tone="amber"
          label="Semester"
          value={student?.semester}
        />
      </section>

      <section className={cn(card, 'p-5 sm:p-6')}>
        <div className="mb-3 flex items-center gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
          <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
            <GraduationCap size={18} className={ICON.emerald} />
          </div>

          <div>
            <h3 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
              Academic Information
            </h3>
            <p className={cn('text-xs', muted)}>
              College identifiers and current study details.
            </p>
          </div>
        </div>

        <div className="grid border-t border-zinc-100 pt-1 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
          <div className="min-w-0 divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InformationField label="Registration No." value={student?.registration_number} />
            <InformationField label="Roll Number" value={student?.roll_number} />
            <InformationField label="Academic Year" value={student?.academic_year} />
          </div>
          <div className="min-w-0 divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60 lg:border-t-0">
            <InformationField label="Semester" value={formatSemester(student?.semester)} />
            <InformationField label="Session" value={student?.session_year} />
            <InformationField label="Branch" value={student?.branch} />
          </div>
        </div>
      </section>

      <section className={cn(card, 'p-5 sm:p-6')}>
        <div className="mb-3 flex items-center gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
          <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
            <Link2 size={18} className={ICON.orange} />
          </div>

          <div>
            <h3 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
              Professional links
            </h3>
            <p className={cn('text-xs', muted)}>
              GitHub, LinkedIn profile and portfolio details.
            </p>
          </div>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {professionalLinks.map((item) => (
            <ProfileLinkCard
              key={item.key}
              item={item}
              value={getString(student?.[item.key])}
            />
          ))}
        </div>
      </section>

      {otherFields.length > 0 && (
        <section className={cn(card, 'p-5 sm:p-6')}>
          <div className="mb-3 flex items-center gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <div className={cn(iconBox, 'h-10 w-10', TONES.orange)}>
              <ClipboardList size={18} />
            </div>

            <div>
              <h3 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
                Additional Profile Information
              </h3>
              <p className={cn('text-xs', muted)}>
                Other fields returned by the API
              </p>
            </div>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {otherFields.map(([label, value]) => (
              <InformationField
                key={label}
                label={label}
                value={value}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function StudentLookup() {
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [rollNumber, setRollNumber] = useState('');

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  const handleSearch = async (event) => {
    event.preventDefault();

    const registration = registrationNumber.trim();
    const roll = rollNumber.trim();

    if (!registration || !roll) {
      toast.error('Enter both registration number and roll number.');
      return;
    }

    if (loading) return;
    setLoading(true);
    setSearchError('');
    setSearched(true);
    setStudent(null);

    try {
      
      const response = await api.getStudentByIdentifiers(
  registration,
  roll,
);
      const students = getStudentArray(response);

      const match = students.find((item) => {
        const registrationMatches =
          normalize(item?.registration_number) === normalize(registration);

        const rollMatches =
          normalize(item?.roll_number) === normalize(roll);

        return registrationMatches && rollMatches;
      });

      if (!match) {
        toast.error(
          'No student found matching both registration number and roll number.'
        );
        return;
      }

      setStudent(match);
      toast.success('Student profile loaded.');
    } catch (error) {
      console.error('[Student Lookup] Search failed:', error);

      const message = error?.message || 'Unable to fetch student details.';
      setSearchError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (loading) return;

    setRegistrationNumber('');
    setRollNumber('');
    setStudent(null);
    setSearched(false);
    setSearchError('');
  };

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-5 pb-8">
      <style>{fullWidthStyles}</style>
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title="Student lookup" icon={Search} />
      </div>
      <section className={cn(card, 'p-5 sm:p-6')}>
        <div className="mb-3 flex items-center gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
          <div className={cn(iconBox, 'h-10 w-10', TONES.sky)}>
            <Search size={18} />
          </div>

          <div>
            <h2 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
              Search Student
            </h2>
            <p className={cn('text-xs', muted)}>
              Both identifiers must match the same student.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="registration-number" className={labelClass}>
                Registration Number
              </label>

              <div className="relative">
                <Hash size={17} className={cn('pointer-events-none absolute left-4 top-1/2 -translate-y-1/2', registrationNumber.trim() ? ICON.violet : 'text-zinc-400')} />
              <input
                id="registration-number"
                type="text"
                autoComplete="off"
                value={registrationNumber}
                onChange={(event) => setRegistrationNumber(event.target.value)}
                placeholder="Enter registration number"
                className={cn(inputClass, "pl-11")}
                disabled={loading}
              />
              </div>
            </div>

            <div>
              <label htmlFor="roll-number" className={labelClass}>
                Roll Number
              </label>

              <div className="relative">
                <BadgeCheck size={17} className={cn('pointer-events-none absolute left-4 top-1/2 -translate-y-1/2', rollNumber.trim() ? ICON.emerald : 'text-zinc-400')} />
              <input
                id="roll-number"
                type="text"
                autoComplete="off"
                value={rollNumber}
                onChange={(event) => setRollNumber(event.target.value)}
                placeholder="Enter roll number"
                className={cn(inputClass, "pl-11")}
                disabled={loading}
              />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className={primaryButton}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={16} />
                  Find student
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className={secondaryButton}
            >
              <RefreshCw size={15} />
              Clear
            </button>
          </div>
        </form>
      </section>

      {loading && (
        <section className={cn(card, 'flex flex-col items-center px-5 py-16 text-center')}>
          <div className={cn(iconBox, 'h-14 w-14', TONES.sky)}>
            <Loader2 size={26} className="animate-spin" />
          </div>

          <h2 className="mt-4 font-semibold text-neutral-900 dark:text-white">
            Fetching student details
          </h2>

          <p className={cn('mt-2 text-sm', muted)}>
            Searching the student directory...
          </p>
        </section>
      )}

      {!loading && student && (
        <>
          <div id="student-lookup-result" role="status" className="flex scroll-mt-24 items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            <BadgeCheck size={17} />
            <span>Student found. Displaying available profile information.</span>
          </div>

          <StudentProfile
            key={student.id || `${student.registration_number}-${student.roll_number}`}
            student={student}
          />
        </>
      )}

      {!loading && searched && !student && (
        <section className={cn(card, 'px-5 py-12 text-center sm:px-8')}>
          <div className={cn(iconBox, 'mx-auto h-14 w-14', TONES.amber)}>
            <AlertCircle size={25} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
            {searchError ? 'Unable to load student' : 'Student not found'}
          </h2>

          <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
            {searchError || 'No result matched both identifiers. Check the registration number and roll number and try again.'}
          </p>

          <button
            type="button"
            onClick={() => setSearched(false)}
            className={cn(secondaryButton, 'mt-5')}
          >
            <Search size={15} />
            Try again
          </button>
        </section>
      )}

      {!loading && !searched && !student && (
        <section className={cn(card, 'px-5 py-12 text-center sm:px-8')}>
          <div className={cn(iconBox, 'mx-auto h-14 w-14', TONES.violet)}>
            <UserRound size={25} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
            Search for a student
          </h2>

          <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
            Enter both identifiers above. Once a matching student is found,
            their available profile details will appear here.
          </p>
        </section>
      )}
    </div>
  );
}
