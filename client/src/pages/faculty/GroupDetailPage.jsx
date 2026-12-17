import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileDown,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  GraduationCap,
  Hash,
  Hourglass,
  Layers3,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  Users,
  UsersRound,
  X,
  XCircle,
} from 'lucide-react';

import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

import GroupSubmissionDetailPage, {
  exportCsv,
  exportPdf,
  extractSubmission,
  getResubState,
  normalizeStatus,
  safeFormatDate,
} from './GroupSubmissionDetailPage';

/* ---------- Workspace Styles (Consistent Matte Slate/Zinc Design System) ---------- */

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
    padding-inline: clamp(0.15rem, 0.8%, 0.75rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const PAGE_SIZE = 10;

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'min-w-0 rounded-[22px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[24px]';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/50';

const control =
  'min-h-10 w-full rounded-full border border-zinc-200/90 bg-zinc-50 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-white/10 sm:min-h-11';

const searchInput = cn(
  control,
  'rounded-full pl-9 pr-9 text-xs sm:pl-10 sm:pr-10 sm:text-sm [&::-webkit-search-cancel-button]:hidden',
);

const buttonBase =
  'inline-flex min-h-9 max-w-full min-w-0 shrink-0 touch-manipulation items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:px-4 sm:text-sm';

const primaryBtn = cn(
  buttonBase,
  'border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#324962] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577393]',
);
const secondaryBtn = cn(
  buttonBase,
  'border-zinc-200/90 bg-white text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);
const smallBtn = cn(secondaryBtn, 'min-h-8 px-3 text-xs');

const heroBtn = 'min-h-10 flex-1 px-4 text-xs sm:w-auto sm:min-w-[10.5rem] sm:flex-none sm:px-5 sm:text-sm';

const NEUTRAL_PILL =
  'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/90 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700';

const STATUS_OPTIONS = [
  { id: 'all', label: 'All statuses' },
  { id: 'submitted', label: 'Submitted' },
  { id: 'under_review', label: 'Under review' },
  { id: 'changes_requested', label: 'Changes requested' },
  { id: 'approved', label: 'Approved' },
  { id: 'resub_pending', label: 'Resub requests' },
  { id: 'rejected', label: 'Rejected' },
];

/* ---------- Helpers ---------- */

function getSubmissionStatusMeta(rawStatus) {
  const s = normalizeStatus(rawStatus);
  if (s === 'approved' || s === 'accepted') {
    return {
      label: 'Approved',
      tone: 'green',
      pill: NEUTRAL_PILL,
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    };
  }
  if (s === 'rejected') {
    return {
      label: 'Rejected',
      tone: 'red',
      pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
      icon: XCircle,
      iconColor: 'text-rose-600 dark:text-rose-400',
    };
  }
  if (s === 'changes_requested') {
    return {
      label: 'Changes requested',
      tone: 'orange',
      pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
      icon: MessageSquare,
      iconColor: 'text-amber-600 dark:text-amber-400',
    };
  }
  if (s === 'under_review') {
    return {
      label: 'Under review',
      tone: 'violet',
      pill: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/25',
      icon: Hourglass,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
    };
  }
  return {
    label: 'Submitted',
    tone: 'blue',
    pill: NEUTRAL_PILL,
    icon: Clock3,
    iconColor: 'text-sky-600 dark:text-sky-400',
  };
}

/* ---------- Small UI Pieces ---------- */

function GhostBlock({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-full bg-zinc-200/80 dark:bg-zinc-800',
        className,
      )}
    />
  );
}

function DetailGhostLoader() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading group details"
      className="space-y-3 sm:space-y-4"
    >
      <div className={cn(card, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <GhostBlock className="h-11 w-11 shrink-0" />
            <div className="space-y-2">
              <GhostBlock className="h-5 w-44 rounded-lg" />
              <GhostBlock className="h-3.5 w-64 rounded-lg" />
            </div>
          </div>
          <div className="flex gap-2">
            <GhostBlock className="h-10 w-28" />
            <GhostBlock className="h-10 w-36" />
          </div>
        </div>
      </div>

      <div className="grid gap-3.5 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className={cn(card, 'flex flex-col overflow-hidden p-4 sm:p-5')}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <GhostBlock className="h-9 w-9" />
                <GhostBlock className="h-4 w-36 rounded-lg" />
              </div>
              <GhostBlock className="h-6 w-20" />
            </div>
            <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <GhostBlock className="h-3.5 w-full rounded-lg" />
              <GhostBlock className="h-3.5 w-full rounded-lg" />
              <GhostBlock className="h-3.5 w-4/5 rounded-lg" />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <GhostBlock className="h-6 w-20" />
              <GhostBlock className="h-8 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IconTile({ icon: Icon, tone = 'neutral', size = 'normal' }) {
  const tones = {
    blue: 'bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
    violet:
      'bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20',
    green:
      'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
    orange:
      'bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
    red: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
    neutral:
      'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700/80',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full',
        size === 'small'
          ? 'h-9 w-9'
          : size === 'lg'
            ? 'h-11 w-11 sm:h-12 sm:w-12'
            : 'h-10 w-10',
        tones[tone] || tones.neutral,
      )}
    >
      <Icon
        size={size === 'small' ? 16 : size === 'lg' ? 20 : 18}
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  );
}

function SubmissionStatusBadge({ status }) {
  const meta = getSubmissionStatusMeta(status);
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none sm:text-xs',
        meta.pill,
      )}
    >
      <Icon size={12} aria-hidden="true" className={cn('shrink-0', meta.iconColor)} />
      <span>{meta.label}</span>
    </span>
  );
}

function RoundedSelect({ value, onChange, children, ariaLabel, className }) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <select
        value={value}
        onChange={onChange}
        aria-label={ariaLabel}
        className={cn(control, 'appearance-none px-4 py-2.5 pr-10')}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
      />
    </div>
  );
}

function EmptyState({
  icon: Icon,
  tone = 'neutral',
  title,
  description,
  action,
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
      <IconTile icon={Icon} tone={tone} size="lg" />
      <h3 className={cn('mt-3.5 text-sm sm:text-base', heading)}>{title}</h3>
      <p
        className={cn(
          'mx-auto mt-1 max-w-md text-xs leading-5 sm:text-sm sm:leading-6',
          muted,
        )}
      >
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Submission Card (MeetingsPage & GroupsPage Style) ---------- */

function SubmissionCard({ submission, groupId, index }) {
  const navigate = useNavigate();
  const d = useMemo(() => extractSubmission(submission), [submission]);
  const meta = getSubmissionStatusMeta(d.status);

  const openDetail = () => {
    if (!d.id) {
      toast.error('Submission id missing from API response.');
      return;
    }
    navigate(`/faculty/groups/${groupId}?submission=${encodeURIComponent(d.id)}`);
  };

  return (
    <article
      className={cn(
        card,
        'flex min-w-0 flex-col justify-between overflow-hidden transition-colors duration-150 hover:border-zinc-300 dark:hover:border-zinc-700',
      )}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800 sm:px-5">
        <button
          type="button"
          onClick={openDetail}
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold tabular-nums text-zinc-800 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700">
            {String(index).padStart(2, '0')}
          </span>
          <h3
            className={cn(
              'truncate text-sm transition hover:text-sky-600 dark:hover:text-sky-400 sm:text-[15.5px]',
              heading,
            )}
          >
            {d.title}
          </h3>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <SubmissionStatusBadge status={d.status} />
          <button
            type="button"
            onClick={openDetail}
            aria-label={`Open ${d.title}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Detailed Metadata Rows */}
      <div
        onClick={openDetail}
        className="cursor-pointer divide-y divide-zinc-100 px-4 dark:divide-zinc-800 sm:px-5"
      >
        <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <UserRound size={14} className="shrink-0 text-zinc-400" />
            Student
          </span>
          <span className="max-w-[65%] truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {d.studentName}
            {d.registration ? ` · ${d.registration}` : d.roll ? ` · ${d.roll}` : ''}
          </span>
        </div>

        {d.teamName && (
          <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
            <span
              className={cn('inline-flex items-center gap-2 font-medium', muted)}
            >
              <Users size={14} className="shrink-0 text-zinc-400" />
              Team
            </span>
            <span className="max-w-[65%] truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {d.teamName}
              {d.members.length > 0 ? ` (${d.members.length})` : ''}
            </span>
          </div>
        )}

        {d.projectType && (
          <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
            <span
              className={cn('inline-flex items-center gap-2 font-medium', muted)}
            >
              <Layers3 size={14} className="shrink-0 text-zinc-400" />
              Category
            </span>
            <span className="max-w-[65%] truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {d.projectType}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <Clock3 size={14} className="shrink-0 text-zinc-400" />
            Submitted
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {d.submittedAt ? safeFormatDate(d.submittedAt) : 'Not recorded'}
          </span>
        </div>

        {d.summary && (
          <div className="flex items-start justify-between gap-3 py-2.5 text-xs sm:text-[13px]">
            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-2 font-medium',
                muted,
              )}
            >
              <FileText size={14} className="shrink-0 text-zinc-400" />
              Summary
            </span>
            <span className="line-clamp-1 text-right font-medium text-zinc-700 dark:text-zinc-300">
              {d.summary}
            </span>
          </div>
        )}
      </div>

      {/* Card Footer: Tags + View Pill Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800/40 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {d.resubState === 'pending' && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25">
              <MessageSquare size={11} />
              Resub request
            </span>
          )}
          {d.resubState === 'approved' && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25">
              <Hourglass size={11} />
              Awaiting resub
            </span>
          )}
          {(d.presentation.name || d.presentation.url) && (
            <span
              className={cn(
                'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold',
                NEUTRAL_PILL,
              )}
            >
              <FileText size={11} className="text-sky-600 dark:text-sky-400" />
              PPT
            </span>
          )}
          {!d.resubState && !d.presentation.name && !d.presentation.url && (
            <span
              className={cn(
                'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold',
                NEUTRAL_PILL,
              )}
            >
              <UsersRound size={11} className={meta.iconColor} />
              {d.members.length > 0
                ? `${d.members.length} member${d.members.length !== 1 ? 's' : ''}`
                : 'Individual'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={openDetail}
          className={cn(primaryBtn, 'min-h-8 px-3.5 text-xs')}
        >
          <span className="sm:hidden">View</span>
          <span className="hidden sm:inline">View submission</span>
          <ArrowUpRight size={13} />
        </button>
      </div>
    </article>
  );
}

/* ──────────────────────── PAGE ──────────────────────── */

export default function GroupDetailPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const submissionsRef = useRef(null);

  const selectedSubmissionId = searchParams.get('submission');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(null);

  const { data, isLoading, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['faculty-group', groupId],
    queryFn: () => api.getGroup(groupId),
    enabled: Boolean(groupId),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: 'always',
    staleTime: 10_000,
  });

  const handleManualRefresh = useCallback(async () => {
    try {
      const result = await refetch();
      if (result.isError) {
        toast.error('Could not refresh submissions');
      } else {
        toast.success('Submissions refreshed');
      }
    } catch {
      toast.error('Could not refresh submissions');
    }
  }, [refetch]);

  const scrollToSubmissions = useCallback(() => {
    submissionsRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const payload = data?.data || data || {};
  const group = payload.group || payload;
  const submissions = Array.isArray(payload.submissions)
    ? payload.submissions
    : Array.isArray(group.submissions)
      ? group.submissions
      : [];

  const showGhost = (isLoading || isPending) && !data;

  const selectedSubmission = useMemo(() => {
    if (!selectedSubmissionId) return null;
    const target = String(selectedSubmissionId);
    return (
      submissions.find((s) =>
        [s.id, s.submission_id, s.submissionId, s._id, s.uuid].some(
          (v) => v != null && String(v) === target,
        ),
      ) || null
    );
  }, [submissions, selectedSubmissionId]);

  const filteredSubmissions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return submissions.filter((submission) => {
      const d = extractSubmission(submission);
      const matchesSearch =
        !query ||
        [d.title, d.studentName, d.registration, d.roll, d.teamName, d.summary]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(query));

      const normalized = normalizeStatus(d.status);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'approved' &&
          ['approved', 'accepted'].includes(normalized)) ||
        (statusFilter === 'resub_pending' &&
          getResubState(submission) === 'pending') ||
        normalized === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [submissions, search, statusFilter]);

  const pendingRequests = useMemo(
    () => submissions.filter((s) => getResubState(s) === 'pending').length,
    [submissions],
  );
  const approvedSubmissions = useMemo(
    () =>
      submissions.filter((s) =>
        ['approved', 'accepted'].includes(
          normalizeStatus(s.faculty_review?.decision || s.status),
        ),
      ).length,
    [submissions],
  );
  const approvalPercent = submissions.length
    ? Math.round((approvedSubmissions / submissions.length) * 100)
    : 0;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubmissions.length / PAGE_SIZE),
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, groupId]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedSubmissions = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredSubmissions.slice(start, start + PAGE_SIZE);
  }, [filteredSubmissions, page]);

  const groupName =
    group.name || group.group_name || group.title || 'Submission Group';
  const groupCode = group.group_code || group.code || group.join_code;

  const activeFilterCount = statusFilter !== 'all' ? 1 : 0;
  const hasFilters = Boolean(search.trim() || activeFilterCount > 0);

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const handleStatCardFilter = (filterId) => {
    setStatusFilter(filterId);
    scrollToSubmissions();
  };

  const runExport = (type) => {
    setExporting(type);
    try {
      if (type === 'csv') exportCsv(filteredSubmissions, groupName);
      else exportPdf(filteredSubmissions, groupName);
    } finally {
      setExporting(null);
    }
  };

  /* ---------- Loading State ---------- */
  if (showGhost) {
    return (
      <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
        <style>{fullWidthStyles}</style>
        <div className="hidden lg:contents">
          <FacultyWorkspaceStrip title="Group details" icon={FolderKanban} />
        </div>
        <DetailGhostLoader />
      </div>
    );
  }

  /* ---------- Error State ---------- */
  if (isError && !data) {
    return (
      <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
        <style>{fullWidthStyles}</style>
        <div className="hidden lg:contents">
          <FacultyWorkspaceStrip title="Group details" icon={FolderKanban} />
        </div>
        <div className={card}>
          <EmptyState
            icon={XCircle}
            tone="red"
            title="Unable to load group"
            description={
              error?.message || 'Something went wrong while loading this group.'
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/faculty/groups" className={secondaryBtn}>
                  <ArrowLeft size={14} />
                  Back to groups
                </Link>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className={primaryBtn}
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  /* ---------- Selected Submission Detail View ---------- */
  if (selectedSubmissionId) {
    if (!selectedSubmission) {
      return (
        <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
          <style>{fullWidthStyles}</style>
          <div className="hidden lg:contents">
            <FacultyWorkspaceStrip title={groupName} icon={FolderKanban} />
          </div>
          <div className={card}>
            <EmptyState
              icon={FileText}
              tone="orange"
              title="Submission not found"
              description="This submission is not in the current group data."
              action={
                <button
                  type="button"
                  onClick={() => navigate(`/faculty/groups/${groupId}`)}
                  className={primaryBtn}
                >
                  <ArrowLeft size={14} />
                  Back to group
                </button>
              }
            />
          </div>
        </div>
      );
    }

    return (
      <GroupSubmissionDetailPage
        submission={selectedSubmission}
        groupId={groupId}
        groupName={groupName}
        onBack={() => navigate(`/faculty/groups/${groupId}`)}
      />
    );
  }

  /* ---------- Main Group Detail View ---------- */
  return (
    <main className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
      <style>{fullWidthStyles}</style>

      {/* Top Breadcrumb */}
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title={groupName} icon={FolderKanban} />
      </div>

      {/* Hero Card with Single-Line Refresh & View / View Submissions Buttons */}
      <header className={cn(card, 'overflow-hidden')}>
        <div className="space-y-3.5 p-4 sm:p-5">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <IconTile icon={UsersRound} tone="violet" size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/faculty/groups"
                    aria-label="Back to all groups"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 lg:hidden"
                  >
                    <ArrowLeft size={14} />
                  </Link>
                  <h1
                    className={cn(
                      'break-words text-lg leading-snug sm:text-2xl',
                      heading,
                    )}
                  >
                    {groupName}
                  </h1>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {submissions.length} submissions
                  </span>
                </div>

                <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                  {group.description ||
                    'Review student submissions, approve resubmission requests and export reports.'}
                </p>

                {/* Metadata Chips */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {groupCode && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold',
                        NEUTRAL_PILL,
                      )}
                    >
                      <Hash
                        size={11}
                        className="text-indigo-600 dark:text-indigo-400"
                      />
                      {groupCode}
                    </span>
                  )}
                  {group.branch && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold',
                        NEUTRAL_PILL,
                      )}
                    >
                      <GraduationCap
                        size={11}
                        className="text-sky-600 dark:text-sky-400"
                      />
                      {group.branch}
                    </span>
                  )}
                  {group.academic_year && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold',
                        NEUTRAL_PILL,
                      )}
                    >
                      <CalendarDays
                        size={11}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                      {group.academic_year}
                    </span>
                  )}
                  {group.submission_deadline && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold',
                        NEUTRAL_PILL,
                      )}
                    >
                      <Clock3
                        size={11}
                        className="text-amber-600 dark:text-amber-400"
                      />
                      Due {formatDate(group.submission_deadline)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right Action Buttons: Never wrap text; "View" on mobile, "View submissions" on laptop/desktop */}
            <div className="flex items-center gap-2.5 lg:shrink-0">
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isFetching}
                className={cn(secondaryBtn, heroBtn)}
              >
                <RefreshCw
                  size={15}
                  className={cn('shrink-0', isFetching && 'animate-spin')}
                />
                <span>{isFetching ? 'Refreshing…' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={scrollToSubmissions}
                className={cn(primaryBtn, heroBtn)}
              >
                <span className="sm:hidden">View</span>
                <span className="hidden sm:inline">View submissions</span>
                <ArrowDown size={15} className="shrink-0" />
              </button>
            </div>
          </div>

          {/* Pending Resubmission Requests Alert Banner */}
          {pendingRequests > 0 && (
            <div
              className={cn(
                'flex flex-col gap-2.5 rounded-[20px] border p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4',
                subtleSurface,
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <IconTile icon={MessageSquare} tone="orange" size="small" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white sm:text-sm">
                    {pendingRequests} resubmission request
                    {pendingRequests === 1 ? '' : 's'} awaiting your decision
                  </p>
                  <p className={cn('text-[11px] sm:text-xs', muted)}>
                    Open a submission below to approve or reject the
                    student&apos;s request.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleStatCardFilter('resub_pending')}
                className={cn(smallBtn, 'shrink-0 self-start sm:self-auto')}
              >
                <span>Review now</span>
                <ArrowDown size={13} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Desktop-Only Clickable Quick Filter Stats Cards */}
      <section className="hidden gap-3 sm:grid-cols-2 lg:grid lg:grid-cols-4">
        {[
          {
            id: 'all',
            label: 'Total submissions',
            value: submissions.length,
            icon: FileText,
            tone: 'blue',
          },
          {
            id: 'approved',
            label: 'Approved',
            value: approvedSubmissions,
            icon: CheckCircle2,
            tone: 'green',
          },
          {
            id: 'resub_pending',
            label: 'Resub requests',
            value: pendingRequests,
            icon: MessageSquare,
            tone: 'orange',
          },
          {
            id: 'matching',
            label: 'Matching results',
            value: filteredSubmissions.length,
            icon: ShieldCheck,
            tone: 'violet',
          },
        ].map((stat) => {
          const isActive =
            stat.id === 'matching'
              ? hasFilters
              : statusFilter === stat.id;

          return (
            <button
              key={stat.id}
              type="button"
              onClick={() =>
                stat.id === 'matching'
                  ? scrollToSubmissions()
                  : handleStatCardFilter(stat.id)
              }
              className={cn(
                card,
                'flex items-center justify-between p-4 text-left transition-all duration-150 hover:border-zinc-300 dark:hover:border-zinc-700',
                isActive &&
                  'border-zinc-900 ring-1 ring-zinc-900/10 dark:border-zinc-300 dark:ring-white/10',
              )}
            >
              <div>
                <p className={cn('text-xs font-medium', muted)}>{stat.label}</p>
                <p className={cn('mt-1 text-2xl tabular-nums', heading)}>
                  {stat.value}
                </p>
              </div>
              <IconTile icon={stat.icon} tone={stat.tone} />
            </button>
          );
        })}
      </section>

      {/* Professional Approval Progress Card (Mobile + Desktop) */}
      <section className={cn(card, 'p-4 sm:p-5')}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <IconTile icon={CheckCircle2} tone="green" size="small" />
            <div className="min-w-0">
              <h2 className={cn('truncate text-xs sm:text-sm', heading)}>
                Approval progress
              </h2>
              <p className={cn('text-[11px] sm:text-xs', muted)}>
                {approvedSubmissions} of {submissions.length} approved
              </p>
            </div>
          </div>

          <span
            className={cn(
              'shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold tabular-nums sm:text-sm',
              approvalPercent === 100 && submissions.length > 0
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25'
                : NEUTRAL_PILL,
            )}
          >
            {approvalPercent}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={approvalPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Approval progress"
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 dark:bg-emerald-400"
            style={{ width: `${approvalPercent}%` }}
          />
        </div>
      </section>

      {/* Search Bar + Filter Icon Toggle + Collapsible Filter Panel */}
      <section
        ref={submissionsRef}
        id="group-submissions-section"
        className={cn(card, 'scroll-mt-20 p-3.5 sm:scroll-mt-24 sm:p-4')}
      >
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project, student, team or roll..."
              aria-label="Search submissions"
              className={searchInput}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-900 dark:hover:bg-zinc-700 dark:hover:text-white"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Filter Icon Toggle Button */}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            aria-expanded={showFilters}
            aria-label="Toggle filters and export options"
            className={cn(
              showFilters || activeFilterCount > 0
                ? primaryBtn
                : secondaryBtn,
              'min-h-10 shrink-0 px-3.5 sm:min-h-11 sm:px-4',
            )}
          >
            <SlidersHorizontal size={15} />
            <span className="hidden sm:inline">Filter</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white/20 px-1 text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              aria-label="Reset all filters"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 sm:h-11 sm:w-11"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Collapsible Filter & Export Controls */}
        {showFilters && (
          <div className="mt-3 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_OPTIONS.map((item) => {
                const active = statusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={cn(
                      'whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs',
                      active
                        ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100/80 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700',
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <RoundedSelect
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                ariaLabel="Filter submissions by status"
                className="sm:w-56"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </RoundedSelect>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => runExport('csv')}
                  disabled={!filteredSubmissions.length || exporting !== null}
                  className={smallBtn}
                >
                  {exporting === 'csv' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <FileSpreadsheet
                      size={13}
                      className="text-emerald-600 dark:text-emerald-400"
                    />
                  )}
                  <span>{exporting === 'csv' ? 'Exporting…' : 'Export CSV'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => runExport('pdf')}
                  disabled={!filteredSubmissions.length || exporting !== null}
                  className={smallBtn}
                >
                  {exporting === 'pdf' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <FileDown
                      size={13}
                      className="text-rose-600 dark:text-rose-400"
                    />
                  )}
                  <span>
                    {exporting === 'pdf' ? 'Preparing PDF…' : 'Export PDF'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 text-xs dark:border-zinc-800">
          <span className={muted}>
            {filteredSubmissions.length
              ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(
                  page * PAGE_SIZE,
                  filteredSubmissions.length,
                )} of ${filteredSubmissions.length} submissions`
              : '0 submissions'}
          </span>
          <span
            className={cn(
              'whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
              NEUTRAL_PILL,
            )}
          >
            {PAGE_SIZE} / page
          </span>
        </div>
      </section>

      {/* Submissions Cards Grid */}
      {paginatedSubmissions.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={hasFilters ? Search : FolderKanban}
            tone={hasFilters ? 'neutral' : 'blue'}
            title={
              submissions.length === 0
                ? 'No submissions yet'
                : 'No matching submissions'
            }
            description={
              submissions.length === 0
                ? 'Student submissions will appear here once students submit their projects.'
                : 'Try a different search term or reset your active filters.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={secondaryBtn}
                >
                  <X size={14} />
                  Clear filters
                </button>
              ) : null
            }
          />
        </div>
      ) : (
        <section className="space-y-3 sm:space-y-4">
          <div className="grid min-w-0 gap-3.5 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
            {paginatedSubmissions.map((submission, index) => (
              <SubmissionCard
                key={submission.id ?? `idx-${index}`}
                submission={submission}
                groupId={groupId}
                index={(page - 1) * PAGE_SIZE + index + 1}
              />
            ))}
          </div>
        </section>
      )}

      {/* Pagination Bar */}
      {filteredSubmissions.length > PAGE_SIZE && (
        <div
          className={cn(
            card,
            'flex items-center justify-between gap-3 p-3.5 sm:p-4',
          )}
        >
          <p className={cn('text-xs font-medium sm:text-sm', muted)}>
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((c) => Math.max(1, c - 1))}
              disabled={page === 1}
              className={smallBtn}
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setPage((c) => Math.min(totalPages, c + 1))}
              disabled={page === totalPages}
              className={smallBtn}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}