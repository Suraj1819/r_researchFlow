import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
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
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  UsersRound,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

import GroupSubmissionDetailPage, {
  AutoRefreshToggle,
  EmptyState,
  ICON,
  InfoItem,
  LastRefreshedBadge,
  LiveBadge,
  PageHeader,
  ProgressBar,
  ProgressRing,
  SectionCard,
  StatCard,
  StatusBadge,
  TONES,
  card,
  cardHover,
  cardTint,
  chip,
  exportCsv,
  exportPdf,
  extractSubmission,
  fieldClass,
  fullWidthStyles,
  getResubState,
  heading,
  iconBox,
  muted,
  normalizeStatus,
  primaryButton,
  safeFormatDate,
  secondaryButton,
  statusTone,
  useAutoRefresh,
} from './GroupSubmissionDetailPage';

const PAGE_SIZE = 10;

function SubmissionCard({ submission, groupId, index }) {
  const navigate = useNavigate();
  const d = useMemo(() => extractSubmission(submission), [submission]);
  const tone = statusTone(d.status);

  const openDetail = () => {
    if (!d.id) {
      toast.error('Submission id missing from API response.');
      return;
    }
    navigate(`/faculty/groups/${groupId}?submission=${encodeURIComponent(d.id)}`);
  };

  return (
    <article className={cn(card, cardHover, 'group flex min-w-0 flex-col overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/25')}>
      <button type="button" onClick={openDetail} className="flex min-w-0 flex-1 flex-col text-left focus-visible:outline-none">
        <div className={cn('flex min-w-0 items-start gap-2 border-b px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5', cardTint[tone])}>
          <span className={cn(iconBox, 'h-8 w-8 rounded-full text-[11px] font-semibold tabular-nums sm:h-10 sm:w-10 sm:text-sm', TONES[tone])}>
            {String(index).padStart(2, '0')}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-xs font-semibold leading-5 text-neutral-900 dark:text-white sm:text-sm sm:leading-6">{d.title}</h3>
            <p className={cn('mt-0.5 truncate text-[11px] sm:text-xs', muted)}>
              {d.studentName}
              {d.registration ? ` · ${d.registration}` : d.roll ? ` · ${d.roll}` : ''}
            </p>
          </div>
          <div className="hidden sm:block">
            <StatusBadge status={d.status} />
          </div>
        </div>

        <div className="flex flex-1 flex-col p-3 sm:p-5">
          <div className="mb-2 sm:hidden">
            <StatusBadge status={d.status} />
          </div>
          {d.summary ? (
            <p className={cn('line-clamp-2 break-words text-xs leading-5 sm:text-sm sm:leading-6', muted)}>{d.summary}</p>
          ) : (
            <p className={cn('text-xs italic sm:text-sm', muted)}>No summary provided.</p>
          )}

          <div className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
            {d.submittedAt ? (
              <div className={cn('flex items-center gap-1.5 text-xs sm:gap-2 sm:text-sm', muted)}>
                <Clock3 size={13} aria-hidden="true" className={cn('shrink-0 sm:h-[15px] sm:w-[15px]', ICON.sky)} />
                <span className="truncate">Submitted {safeFormatDate(d.submittedAt)}</span>
              </div>
            ) : null}
            {d.members.length > 0 ? (
              <div className={cn('flex items-center gap-1.5 text-xs sm:gap-2 sm:text-sm', muted)}>
                <UsersRound size={13} aria-hidden="true" className={cn('shrink-0 sm:h-[15px] sm:w-[15px]', ICON.violet)} />
                <span>
                  {d.members.length} team member{d.members.length !== 1 ? 's' : ''}
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
            {d.teamName ? <span className={chip}><Users size={10} aria-hidden="true" className="sm:h-3 sm:w-3" />{d.teamName}</span> : null}
            {d.projectType ? (
              <span className={cn('inline-flex items-center rounded-md px-2 py-1 text-[10px] font-medium sm:rounded-[14px] sm:px-2.5 sm:py-1.5 sm:text-xs', TONES.violet)}>
                {d.projectType}
              </span>
            ) : null}
            {d.resubState === 'pending' ? (
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium sm:px-2.5 sm:py-1.5 sm:text-xs', TONES.amber)}>
                <MessageSquare size={10} aria-hidden="true" className="sm:h-3 sm:w-3" />
                Resub request
              </span>
            ) : null}
            {d.resubState === 'approved' ? (
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium sm:px-2.5 sm:py-1.5 sm:text-xs', TONES.emerald)}>
                <Hourglass size={10} aria-hidden="true" className="sm:h-3 sm:w-3" />
                Awaiting resub
              </span>
            ) : null}
            {d.presentation.name || d.presentation.url ? (
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium sm:px-2.5 sm:py-1.5 sm:text-xs', TONES.sky)}>
                <FileText size={10} aria-hidden="true" className="sm:h-3 sm:w-3" />
                PPT
              </span>
            ) : null}
          </div>

          <div className="mt-auto border-t border-neutral-100 pt-3 dark:border-white/[0.07] sm:pt-4">
            <div className="mt-0 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-[14px] bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm transition group-hover:bg-indigo-700 dark:bg-indigo-500 dark:group-hover:bg-indigo-600 sm:min-h-10 sm:gap-2 sm:rounded-[16px] sm:px-4 sm:text-sm">
              View submission
              <ArrowUpRight size={14} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
            </div>
          </div>
        </div>
      </button>
    </article>
  );
}

/* ──────────────────────── PAGE ──────────────────────── */

export default function GroupDetailPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const selectedSubmissionId = searchParams.get('submission');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(null);

  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(() => Date.now());

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['faculty-group', groupId],
    queryFn: () => api.getGroup(groupId),
    enabled: Boolean(groupId),
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const doManualRefresh = useCallback(async () => {
    await refetch();
    setLastRefreshedAt(Date.now());
  }, [refetch]);

  const onAutoTick = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['faculty-group', groupId] });
    setLastRefreshedAt(Date.now());
  }, [queryClient, groupId]);

  const { remaining: autoRemaining } = useAutoRefresh(autoRefresh, onAutoTick);

  const payload = data?.data || data || {};
  const group = payload.group || payload;
  const submissions = Array.isArray(payload.submissions)
    ? payload.submissions
    : Array.isArray(group.submissions)
      ? group.submissions
      : [];

  const selectedSubmission = useMemo(() => {
    if (!selectedSubmissionId) return null;
    const target = String(selectedSubmissionId);
    return (
      submissions.find((s) =>
        [s.id, s.submission_id, s.submissionId, s._id, s.uuid].some((v) => v != null && String(v) === target),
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
      const matchesStatus = statusFilter === 'all' || normalizeStatus(d.status) === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [submissions, search, statusFilter]);

  const pendingRequests = useMemo(
    () => submissions.filter((s) => getResubState(s) === 'pending').length,
    [submissions],
  );
  const approvedSubmissions = useMemo(
    () => submissions.filter((s) => ['approved', 'accepted'].includes(normalizeStatus(s.faculty_review?.decision || s.status))).length,
    [submissions],
  );
  const approvalPercent = submissions.length ? Math.round((approvedSubmissions / submissions.length) * 100) : 0;

  const totalPages = Math.max(1, Math.ceil(filteredSubmissions.length / PAGE_SIZE));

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

  const groupName = group.name || group.group_name || group.title || 'Submission Group';
  const groupCode = group.group_code || group.code || group.join_code;

  const runExport = (type) => {
    setExporting(type);
    try {
      if (type === 'csv') exportCsv(filteredSubmissions, groupName);
      else exportPdf(filteredSubmissions, groupName);
    } finally {
      setExporting(null);
    }
  };

  if (isLoading) {
    return (
      <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{fullWidthStyles}</style>
        <PageHeader crumbs={[{ label: 'Group details', icon: FileText }]} />
        <div className="group-metrics grid gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={cn(card, 'h-28 animate-pulse bg-neutral-50 dark:bg-white/[0.02]')} />
          ))}
        </div>
        <div className={cn(card, 'flex min-h-24 items-center justify-center gap-3 p-6')}>
          <Loader2 size={20} className="animate-spin text-neutral-400" />
          <span className={cn('text-sm', muted)}>Loading group details...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="faculty-wizard-page w-full min-w-0 space-y-4 pb-8">
        <style>{fullWidthStyles}</style>
        <PageHeader crumbs={[{ label: 'Group details', icon: FileText }]} />
        <Link
          to="/faculty/groups"
          className={cn('inline-flex items-center gap-2 text-sm transition hover:text-neutral-900 dark:hover:text-white', muted)}
        >
          <ArrowLeft size={16} />
          Back to groups
        </Link>
        <div className={cn(card, 'p-6 text-center sm:p-10')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12', TONES.red)}>
            <XCircle size={21} />
          </div>
          <h2 className={cn('mt-4 text-lg', heading)}>Unable to load group</h2>
          <p className={cn('mx-auto mt-2 max-w-md break-words text-sm leading-6', muted)}>
            {error?.message || 'Something went wrong while loading this group.'}
          </p>
          <button type="button" onClick={() => refetch()} className={cn(primaryButton, 'mt-5')}>
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (selectedSubmissionId) {
    if (!selectedSubmission) {
      return (
        <div className="faculty-wizard-page w-full min-w-0 space-y-4 pb-8">
          <style>{fullWidthStyles}</style>
          <PageHeader
            crumbs={[
              { label: groupName, onClick: () => navigate(`/faculty/groups/${groupId}`) },
              { label: 'Submission', icon: FileText },
            ]}
          />
          <div className={cn(card, 'border-dashed px-5 py-14 text-center')}>
            <div className={cn(iconBox, 'mx-auto h-12 w-12 rounded-[24px]', TONES.amber)}>
              <FileText size={21} />
            </div>
            <h2 className={cn('mt-4 text-lg', heading)}>Submission not found</h2>
            <p className={cn('mt-2 text-sm', muted)}>This submission is not in the current group data.</p>
            <button type="button" onClick={() => navigate(`/faculty/groups/${groupId}`)} className={cn(primaryButton, 'mt-5')}>
              <ArrowLeft size={15} />
              Back to group
            </button>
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

  return (
    <main className="faculty-wizard-page w-full min-w-0 space-y-2.5 pb-5 sm:space-y-4 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <PageHeader crumbs={[{ label: 'Group details', icon: FileText }]} />

      {/* Hero */}
      <section className={cn(card, cardTint.violet, 'space-y-3 p-3 sm:space-y-4 sm:p-6')}>
        <div className="flex flex-col gap-3 sm:gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-2.5 sm:gap-4">
            <div className={cn(iconBox, 'h-10 w-10 sm:h-14 sm:w-14', TONES.violet)}>
              <UsersRound size={18} aria-hidden="true" className="sm:hidden" />
              <UsersRound size={24} aria-hidden="true" className="hidden sm:block" />
            </div>
            <div className="min-w-0">
              <p className={cn('text-[10px] font-medium uppercase tracking-wide sm:text-xs', muted)}>Faculty workspace</p>
              <h1 className="mt-0.5 break-words text-lg font-semibold tracking-tight text-neutral-900 dark:text-white sm:mt-1 sm:text-3xl">
                {groupName}
              </h1>
              <p className={cn('mt-1 max-w-2xl whitespace-pre-wrap text-xs leading-5 sm:mt-1.5 sm:text-sm sm:leading-6', muted)}>
                {group.description || 'Review student submissions, approve resubmission requests and export reports.'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2">
                {group.status ? <StatusBadge status={group.status} /> : null}
                {groupCode ? <span className={chip}><Hash size={10} aria-hidden="true" className={cn(ICON.violet, 'sm:h-3 sm:w-3')} />{groupCode}</span> : null}
                {group.branch ? <span className={chip}><GraduationCap size={11} aria-hidden="true" className={cn(ICON.violet, 'sm:h-[13px] sm:w-[13px]')} />{group.branch}</span> : null}
                {group.academic_year ? <span className={chip}><CalendarDays size={11} aria-hidden="true" className={cn(ICON.sky, 'sm:h-[13px] sm:w-[13px]')} />{group.academic_year}</span> : null}
                <LastRefreshedBadge lastRefreshedAt={lastRefreshedAt} />
                {autoRefresh ? <LiveBadge /> : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={doManualRefresh}
              disabled={isFetching}
              className={secondaryButton}
              title="Refresh submissions and resubmission states"
            >
              <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
              {isFetching ? 'Refreshing...' : 'Refresh'}
            </button>
            <AutoRefreshToggle enabled={autoRefresh} onToggle={() => setAutoRefresh((v) => !v)} remaining={autoRemaining} />
          </div>
        </div>

        {pendingRequests > 0 ? (
          <div className={cn(card, 'flex flex-col gap-2.5 border-amber-200/80 bg-amber-50/60 p-3 dark:border-amber-500/20 dark:bg-amber-500/[0.06] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4')}>
            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
              <div className={cn(iconBox, 'h-8 w-8 sm:h-10 sm:w-10', TONES.amber)}>
                <MessageSquare size={15} aria-hidden="true" className="sm:h-[18px] sm:w-[18px]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-neutral-900 dark:text-white sm:text-sm">
                  {pendingRequests} resubmission request{pendingRequests === 1 ? '' : 's'} awaiting your decision
                </p>
                <p className={cn('mt-0.5 text-[11px] leading-4 sm:text-xs sm:leading-5', muted)}>
                  Open a submission to approve or reject the student&apos;s request.
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Meta row */}
      {(group.created_at || group.submission_deadline || groupCode || group.branch || group.academic_year) && (
        <section className="grid gap-2 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
          {groupCode ? <InfoItem icon={ShieldCheck} label="Group code" value={groupCode} tone="sky" /> : null}
          {group.created_at ? <InfoItem icon={CalendarDays} label="Created" tone="violet" value={formatDate(group.created_at)} /> : null}
          {group.submission_deadline ? (
            <InfoItem icon={Clock3} label="Submission deadline" tone="amber" value={formatDate(group.submission_deadline)} />
          ) : null}
          {group.branch ? <InfoItem icon={Users} label="Branch" value={group.branch} tone="emerald" /> : null}
          {group.academic_year ? <InfoItem icon={GraduationCap} label="Academic year" tone="rose" value={group.academic_year} /> : null}
        </section>
      )}

      {/* Summary cards */}
      <section className="group-metrics grid gap-2 sm:gap-3">
        <StatCard icon={FileText} label="Total submissions" value={submissions.length} hint="All student submissions" tone="sky" />
        <StatCard icon={CheckCircle2} label="Approved" value={approvedSubmissions} hint="Approved projects" tone="emerald" />
        <StatCard icon={MessageSquare} label="Resubmission requests" value={pendingRequests} hint="Awaiting faculty decision" tone="amber" />
        <StatCard icon={Search} label="Matching results" value={filteredSubmissions.length} hint="Based on current filters" tone="violet" />
      </section>

      {/* Approval progress */}
      <section className={cn(card, 'flex flex-wrap items-center gap-3 p-3 sm:gap-4 sm:p-5')}>
        <div className="hidden sm:block">
          <ProgressRing percent={approvalPercent} size={64} stroke={5} label="Approved submissions" />
        </div>
        <div className="sm:hidden">
          <ProgressRing percent={approvalPercent} size={52} stroke={4} label="Approved submissions" />
        </div>
        <div className="min-w-0 flex-1" style={{ minWidth: '10rem' }}>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:mb-2 sm:text-sm">
            <span className={cn('inline-flex items-center gap-1.5 sm:gap-2', heading)}>
              <CheckCircle2 size={14} aria-hidden="true" className="text-emerald-600 dark:text-emerald-400 sm:h-[17px] sm:w-[17px]" />
              Approval progress
            </span>
            <span className={cn('text-[11px] tabular-nums sm:text-sm', muted)}>
              {approvedSubmissions} of {submissions.length} approved
            </span>
          </div>
          <ProgressBar value={approvalPercent} label="Approved submissions" barClass="bg-emerald-500 dark:bg-emerald-400" />
        </div>
      </section>

      {/* Filters + export */}
      <SectionCard
        title="Student submissions"
        description="Search by project, student, team or roll number. Export as CSV or PDF."
        icon={FolderKanban}
        tone="sky"
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runExport('csv')}
              disabled={!filteredSubmissions.length || exporting !== null}
              className={secondaryButton}
            >
              {exporting === 'csv' ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} />}
              {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
            </button>
            <button
              type="button"
              onClick={() => runExport('pdf')}
              disabled={!filteredSubmissions.length || exporting !== null}
              className={secondaryButton}
            >
              {exporting === 'pdf' ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
              {exporting === 'pdf' ? 'Preparing PDF...' : 'Export PDF'}
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project, student, team or roll number..."
              aria-label="Search submissions"
              className={cn(fieldClass, 'pl-10 pr-12 [&::-webkit-search-cancel-button]:hidden')}
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-200"
              >
                <X size={15} />
              </button>
            ) : null}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={cn(fieldClass, 'pr-8 sm:w-52')}
            aria-label="Filter submissions by status"
          >
            <option value="all">All statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under review</option>
            <option value="changes_requested">Changes requested</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-4 dark:border-white/[0.07]">
          <span className={cn('text-sm', muted)}>
            {filteredSubmissions.length
              ? `${(page - 1) * PAGE_SIZE + 1} – ${Math.min(page * PAGE_SIZE, filteredSubmissions.length)} of ${filteredSubmissions.length}`
              : '0'}{' '}
            submissions
          </span>
          <span className={chip}>{PAGE_SIZE} per page</span>
        </div>
      </SectionCard>

      {/* Cards grid */}
      {paginatedSubmissions.length === 0 ? (
        <EmptyState
          title={submissions.length === 0 ? 'No submissions yet' : 'No matching submissions'}
          description={
            submissions.length === 0
              ? 'Student submissions will appear here once they are submitted.'
              : 'Try a different search term or change the status filter.'
          }
        />
      ) : (
        <section className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className={cn(iconBox, 'h-7 w-7 rounded-[10px] sm:h-8 sm:w-8 sm:rounded-[11px]', TONES.violet)}>
              <FolderKanban size={13} aria-hidden="true" className="sm:h-[15px] sm:w-[15px]" />
            </span>
            <h2 className={cn('text-xs sm:text-sm', heading)}>Submissions</h2>
            <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums sm:px-2.5 sm:text-xs', TONES.violet)}>
              {filteredSubmissions.length}
            </span>
            <div className="h-px flex-1 bg-neutral-200 dark:bg-white/10" />
          </div>

          <div className="submission-cards-grid grid min-w-0 gap-3 sm:gap-4">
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

      {filteredSubmissions.length > PAGE_SIZE ? (
        <div className={cn(card, 'flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4')}>
          <p className={cn('text-xs sm:text-sm', muted)}>
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setPage((c) => Math.max(1, c - 1))}
              disabled={page === 1}
              className={secondaryButton}
            >
              <ChevronLeft size={14} className="sm:h-4 sm:w-4" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((c) => Math.min(totalPages, c + 1))}
              disabled={page === totalPages}
              className={secondaryButton}
            >
              Next
              <ChevronRight size={14} className="sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}