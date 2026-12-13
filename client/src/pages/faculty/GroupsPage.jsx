import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  FolderOpen,
  FolderPlus,
  GraduationCap,
  Loader2,
  RefreshCw,
  Search,
  Users,
  AlertCircle,
  Filter,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  BookOpen,
  Building2,
  ChevronRight,
  CircleCheck,
  CircleAlert,
  CalendarClock,
  UserRound,
  SlidersHorizontal,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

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
      {/* stacked layers = modules of a project */}
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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

  .faculty-wizard-page :is(a, button, input, select, textarea):focus-visible,
  [data-faculty-dialog] :is(a, button, input, select, textarea):focus-visible {
    outline: 2px solid #6366f1;
    outline-offset: 2px;
  }

  .faculty-group-metrics { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 29rem) {
    .faculty-group-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 62rem) {
    .faculty-group-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  .faculty-group-grid { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 40rem) {
    .faculty-group-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 66rem) {
    .faculty-group-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`;

const muted = 'text-slate-600 dark:text-slate-400';

const card =
  'min-w-0 rounded-[28px] border border-slate-200 bg-white shadow-sm sm:rounded-[32px] dark:border-white/10 dark:bg-neutral-900';

const groupCardTones = {
  blue: 'border-sky-100 bg-sky-50 hover:border-sky-300 focus-within:border-sky-300 dark:border-sky-400/20 dark:bg-sky-950/40 dark:hover:border-sky-400/60 dark:focus-within:border-sky-400/60',
  green: 'border-emerald-100 bg-emerald-50 hover:border-emerald-300 focus-within:border-emerald-300 dark:border-emerald-400/20 dark:bg-emerald-950/40 dark:hover:border-emerald-400/60 dark:focus-within:border-emerald-400/60',
  violet: 'border-indigo-100 bg-indigo-50 hover:border-indigo-300 focus-within:border-indigo-300 dark:border-indigo-400/20 dark:bg-indigo-950/45 dark:hover:border-indigo-400/60 dark:focus-within:border-indigo-400/60',
  orange: 'border-amber-100 bg-amber-50 hover:border-amber-300 focus-within:border-amber-300 dark:border-amber-400/20 dark:bg-amber-950/40 dark:hover:border-amber-400/60 dark:focus-within:border-amber-400/60',
};

const tintedGroupCard =
  'min-w-0 rounded-[28px] border shadow-sm hover:shadow-lg hover:shadow-slate-900/10 focus-within:shadow-lg focus-within:shadow-slate-900/10 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 dark:hover:shadow-black/40 dark:focus-within:shadow-black/40';

const fieldClass =
  'min-h-12 w-full min-w-0 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-2.5 text-base text-slate-950 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:border-white/15 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-indigo-400 sm:text-sm';
const input = cn(fieldClass, 'mt-1.5');

function IconTile({ icon: Icon, tone = 'blue', size = 'normal' }) {
  const tones = {
    blue: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
    red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
    neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl',
        size === 'small' ? 'h-9 w-9' : 'h-11 w-11',
        tones[tone] || tones.blue,
      )}
    >
      <Icon size={size === 'small' ? 17 : 20} strokeWidth={1.8} />
    </span>
  );
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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

function GroupProgress({ label, value, tone = 'indigo' }) {
  const fill = tone === 'emerald'
    ? 'bg-gradient-to-r from-teal-500 to-emerald-600 dark:to-emerald-400'
    : 'bg-gradient-to-r from-indigo-500 to-violet-600 dark:to-violet-400';

  return (
    <div>
      <div className="mb-2 flex flex-wrap justify-between gap-x-2 gap-y-1 text-xs font-medium text-slate-700 dark:text-slate-200">
        <span>{label}</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"
      >
        <div className={cn('h-full rounded-full', fill)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function getWindowDate(value, endOfDay = false) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00'}`)
    : new Date(value);
  return date;
}

function getWindowProgress(start, deadline, now) {
  if (!start || !deadline) return null;
  const startTime = getWindowDate(start).getTime();
  const endTime = getWindowDate(deadline, true).getTime();
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || endTime <= startTime) return null;

  const elapsed = (now - startTime) / (endTime - startTime);
  return Math.max(0, Math.min(100, Math.floor(elapsed * 100)));
}

function StatCard({ label, value, icon: Icon, tone, description, progress }) {
  return (
    <article className={cn(tintedGroupCard, groupCardTones[tone], 'flex flex-col p-5 sm:p-6')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-neutral-900 dark:text-white">
            {value}
          </p>
        </div>
        <IconTile icon={Icon} tone={tone} />
      </div>
      {description && (
        <p className={cn('mt-3 text-sm leading-5', muted)}>
          {description}
        </p>
      )}
      {progress != null && (
        <div className="mt-auto pt-4">
          <GroupProgress label="Share of all groups" value={progress} tone="emerald" />
        </div>
      )}
    </article>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className={cn(card, 'px-5 py-14 text-center sm:py-16')}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-400">
        {hasFilters ? <Search size={24} /> : <FolderOpen size={24} />}
      </div>

      <h3 className="mt-4 text-base font-semibold text-neutral-900 dark:text-white">
        {hasFilters ? 'No matching groups' : 'No submission groups yet'}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500 dark:text-neutral-400">
        {hasFilters
          ? 'Try another search term or clear your filters to see all groups.'
          : 'Create a submission group to organise student projects by academic year, branch and semester.'}
      </p>

      {hasFilters ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-neutral-200 px-4 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.05]"
        >
          <X size={15} />
          Clear filters
        </button>
      ) : (
        <Link
          to="/faculty/groups/new"
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 dark:bg-indigo-600 dark:text-white dark:hover:bg-indigo-500"
        >
          <FolderPlus size={16} />
          Create first group
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}

function DeadlineBadge({ deadline, getDeadlineState }) {
  const state = getDeadlineState(deadline);
  if (!state) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        state.style,
      )}
    >
      {state.label === 'Deadline passed' ? (
        <CircleAlert size={13} />
      ) : state.label === 'Due today' ? (
        <Clock3 size={13} />
      ) : (
        <CircleCheck size={13} />
      )}
      {state.label}
    </span>
  );
}

const initialForm = {
  title: '',
  description: '',
  academic_year: '',
  session_year: '',
  branch: '',
  semester: '',
  coordinator_name: '',
  starts_at: '',
  submission_deadline: '',
  is_published: true,
};

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Other'];
const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export default function GroupsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [editingGroup, setEditingGroup] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [editError, setEditError] = useState('');
  const editDialog = useRef(null);
  const editIsOpen = Boolean(editingGroup);

  useEffect(() => {
    if (!editIsOpen) return;

    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    editDialog.current?.querySelector('#group-title')?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [editIsOpen]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const { data: departments = [], isFetching: departmentsLoading, isError: departmentsFailed, refetch: reloadDepartments } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    enabled: Boolean(editingGroup),
    staleTime: 60_000,
  });

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['groups'],
    queryFn: api.listGroups,
  });

  const groups = data?.groups || [];

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => api.updateGroup(id, payload),
    onSuccess: async (_data, { id }) => {
      setEditingGroup(null);
      setEditError('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['groups'] }),
        queryClient.invalidateQueries({ queryKey: ['faculty-group', id] }),
      ]);
    },
    onError: (err) => {
      setEditError(err.message || 'Failed to update group.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteGroup(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      setDeleteError('');
      await queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
    onError: (err) => {
      setDeleteError(err.message || 'Failed to delete group.');
    },
  });

  const academicYears = useMemo(
    () =>
      [...new Set(groups.map((group) => group.academic_year).filter(Boolean))]
        .sort((a, b) => String(b).localeCompare(String(a))),
    [groups],
  );

  const branches = useMemo(
    () =>
      [...new Set(groups.map((group) => group.branch).filter(Boolean))].sort(),
    [groups],
  );

  const filteredGroups = useMemo(() => {
    const term = search.trim().toLowerCase();

    return groups.filter((group) => {
      const matchesSearch =
        !term ||
        [
          group.title,
          group.name,
          group.academic_year,
          group.session_year,
          group.branch,
          group.coordinator_name,
          group.creator?.full_name,
          group.description,
          group.semester,
        ].some((value) =>
          String(value || '').toLowerCase().includes(term),
        );

      const matchesYear =
        yearFilter === 'all' ||
        String(group.academic_year) === yearFilter;

      const matchesBranch =
        branchFilter === 'all' || group.branch === branchFilter;

      return matchesSearch && matchesYear && matchesBranch;
    });
  }, [groups, search, yearFilter, branchFilter]);

  const hasFilters =
    Boolean(search.trim()) ||
    yearFilter !== 'all' ||
    branchFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setYearFilter('all');
    setBranchFilter('all');
  };

  function openEdit(group) {
    setEditingGroup(group);
    setEditError('');

    setEditForm({
      title: group.title || group.name || '',
      description: group.description || '',
      academic_year: group.academic_year || '',
      session_year: group.session_year || '',
      branch: group.branch || '',
      semester: String(group.semester ?? ''),
      coordinator_name: group.coordinator_name || '',
      starts_at: group.starts_at?.slice(0, 10) || '',
      submission_deadline: group.submission_deadline?.slice(0, 10) || '',
      is_published: group.is_published !== false,
    });
  }

  function closeEdit() {
    if (updateMutation.isPending) return;
    setEditingGroup(null);
    setEditError('');
  }

  function handleEditDialogKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeEdit();
      return;
    }

    if (event.key !== 'Tab') return;
    const controls = editDialog.current?.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'
    );
    if (!controls?.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function updateField(name, value) {
    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    setEditError('');

    if (editForm.title.trim().length < 3) {
      setEditError('Title must contain at least 3 characters.');
      return;
    }

    if (![editForm.academic_year, editForm.session_year, editForm.semester, editForm.branch].every((value) => value.trim())) {
      setEditError('Academic year, session, semester and branch are required.');
      return;
    }

    if (
      editForm.starts_at &&
      editForm.submission_deadline &&
      editForm.submission_deadline < editForm.starts_at
    ) {
      setEditError('Submission deadline cannot be before the start date.');
      return;
    }

    updateMutation.mutate({
      id: editingGroup.id,
      payload: {
        title: editForm.title.trim(),
        description: editForm.description.trim() || null,
        academic_year: editForm.academic_year.trim(),
        session_year: editForm.session_year.trim(),
        branch: editForm.branch.trim(),
        semester: editForm.semester.trim(),
        coordinator_name: editForm.coordinator_name.trim() || null,
        starts_at: editForm.starts_at || null,
        submission_deadline: editForm.submission_deadline || null,
        is_published: editForm.is_published,
      },
    });
  }

  const getDeadlineState = (deadline) => {
    if (!deadline) return null;

    const deadlineDate = getWindowDate(deadline, true);
    if (Number.isNaN(deadlineDate.getTime())) return null;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const deadlineDay = new Date(
      deadlineDate.getFullYear(),
      deadlineDate.getMonth(),
      deadlineDate.getDate(),
    );

    if (deadlineDay < today) {
      return {
        label: 'Deadline passed',
        style: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
      };
    }

    if (deadlineDay.getTime() === today.getTime()) {
      return {
        label: 'Due today',
        style: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
      };
    }

    return {
      label: 'Upcoming deadline',
      style: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    };
  };

  const now = Date.now();
  const publishedCount = groups.filter(
    (group) => group.is_published !== false,
  ).length;

  const upcomingDeadlines = groups.filter((group) => {
    const state = getDeadlineState(group.submission_deadline);
    return state?.label === 'Upcoming deadline' || state?.label === 'Due today';
  }).length;

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-5 pb-8">
      <style>{fullWidthStyles}</style>
      <section>
        <header className={cn(card, 'mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-4')}>
          <div className="flex items-center gap-2.5">
            <BrandMark size={36} />
            <div className="text-sm font-semibold leading-tight text-slate-950 dark:text-white">
              ProjectHub
              <span className={cn('block text-xs font-normal', muted)}>Faculty workspace</span>
            </div>
          </div>
          <span aria-hidden="true" className="hidden h-8 w-px bg-slate-200 dark:bg-white/10 sm:block" />
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <li><Link to="/faculty" className="rounded-lg px-2 py-1 text-slate-600 hover:text-indigo-700 dark:text-slate-300">Faculty</Link></li><li aria-hidden="true"><ChevronRight size={14} className="text-slate-400" /></li>
              <li aria-current="page" className="inline-flex min-h-9 min-w-0 items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
                <FolderPlus size={15} aria-hidden="true" className="shrink-0" />
                <span className="break-words">Submission groups</span>
              </li>
            </ol>
          </nav>
        </header>

        <div className={cn(card, 'flex flex-col gap-5 border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-5 dark:border-indigo-400/20 dark:from-indigo-950/60 dark:via-neutral-900 dark:to-slate-900 sm:p-7 lg:flex-row lg:items-end lg:justify-between')}>
          <div className="max-w-3xl">
            <IconTile icon={FolderOpen} tone="violet" />
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
              Submission groups
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600 dark:text-neutral-400 sm:text-base">
              Manage academic groups, organise project submissions, and keep
              track of coordinators, academic sessions and deadlines from one place.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:bg-white/[0.05]"
            >
              <RefreshCw
                size={15}
                className={isFetching ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <Link
              to="/faculty/groups/new"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-600 dark:text-white dark:hover:bg-indigo-500"
            >
              <FolderPlus size={16} />
              New group
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <nav aria-label="Page sections" className={cn(card, 'flex flex-wrap gap-2 p-3')}>
        {[['group-filters', 'Find a group', Search],['group-list', 'Browse groups', FolderPlus]].map(([id, label, Icon]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:text-slate-200 dark:hover:bg-indigo-500/15">
            <Icon size={15} aria-hidden="true" className="text-indigo-500" /> {label}
          </a>
        ))}
      </nav>

      {deleteError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p className="min-w-0 flex-1">{deleteError}</p>
          <button
            type="button"
            onClick={() => setDeleteError('')}
            aria-label="Dismiss error"
            className="rounded-md p-0.5 transition hover:bg-red-100 dark:hover:bg-red-500/10"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section aria-label="Group statistics" className="faculty-group-metrics grid gap-4">
        <StatCard
          label="Total groups"
          value={isLoading || error ? '—' : groups.length}
          description="All groups available to your faculty account"
          icon={FolderOpen}
          tone="blue"
        />
        <StatCard
          label="Published groups"
          value={isLoading || error ? '—' : publishedCount}
          description={groups.length ? `${groups.length - publishedCount} drafts` : 'Groups visible to students'}
          icon={CheckCircle2}
          tone="green"
          progress={groups.length ? Math.round((publishedCount / groups.length) * 100) : null}
        />
        <StatCard
          label="Academic years"
          value={isLoading || error ? '—' : academicYears.length}
          description="Distinct academic years represented"
          icon={GraduationCap}
          tone="violet"
        />
        <StatCard
          label="Branches covered"
          value={isLoading || error ? '—' : branches.length}
          description="Branches represented across groups"
          icon={Users}
          tone="orange"
        />
      </section>

      <section id="group-filters" className={cn(card, 'scroll-mt-24 p-4 sm:p-5')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <IconTile icon={SlidersHorizontal} tone="neutral" size="small" />
            <div>
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Find a group
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Search and filter the available submission groups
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

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search groups, coordinators..."
              aria-label="Search submission groups"
              className={cn(fieldClass, 'pl-10 pr-4')}
            />
          </div>

          <select
            value={yearFilter}
            onChange={(event) => setYearFilter(event.target.value)}
            aria-label="Filter by academic year"
            className={fieldClass}
          >
            <option value="all">All academic years</option>
            {academicYears.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={branchFilter}
            onChange={(event) => setBranchFilter(event.target.value)}
            aria-label="Filter by branch"
            className={fieldClass}
          >
            <option value="all">All branches</option>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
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
            {yearFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700 dark:bg-white/[0.07] dark:text-neutral-300">
                <CalendarDays size={12} />
                {yearFilter}
              </span>
            )}
            {branchFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700 dark:bg-white/[0.07] dark:text-neutral-300">
                <GraduationCap size={12} />
                {branchFilter}
              </span>
            )}
          </div>
        )}
      </section>

      <section id="group-list" className="scroll-mt-24 space-y-4">
        <SectionHeading
          title="All groups"
          description={
            isLoading
              ? 'Loading submission groups...'
              : `${filteredGroups.length} of ${groups.length} groups`
          }
          action={
            !isLoading && groups.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <FolderOpen size={14} />
                {groups.length} total
              </span>
            ) : null
          }
        />

        {!isLoading && !error && groups.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-600 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300">
              <CircleCheck size={13} className="text-emerald-600 dark:text-emerald-400" />
              {publishedCount} published
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-600 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300">
              <CalendarClock size={13} className="text-sky-600 dark:text-sky-400" />
              {upcomingDeadlines} upcoming or due today
            </span>
          </div>
        )}

        {isLoading ? (
          <div className={cn(card, 'flex min-h-56 flex-col items-center justify-center gap-3')}>
            <Loader2 size={25} className="animate-spin text-neutral-400" />
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Loading submission groups...
            </p>
          </div>
        ) : error ? (
          <div className={cn(card, 'px-5 py-12 text-center')}>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle size={22} />
            </div>
            <h3 className="mt-4 font-semibold text-neutral-900 dark:text-white">
              Could not load groups
            </h3>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              {error.message || 'Something went wrong while fetching groups.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-indigo-600 px-4 text-sm font-medium text-white dark:bg-indigo-600 dark:text-white"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : filteredGroups.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
        ) : (
          <div className="faculty-group-grid grid gap-4">
            {filteredGroups.map((group) => {
              const title = group.title || group.name || 'Untitled group';
              const coordinator =
                group.coordinator_name ||
                group.creator?.full_name ||
                'Not assigned';
              const tone = group.is_published === false ? 'orange' : 'violet';
              const windowProgress = getWindowProgress(group.starts_at, group.submission_deadline, now);

              return (
                <article
                  key={group.id}
                  className={cn(
                    tintedGroupCard,
                    groupCardTones[tone],
                    'group flex flex-col overflow-hidden',
                  )}
                >
                  <Link
                    to={`/faculty/groups/${group.id}`}
                    className="flex min-w-0 flex-1 flex-col p-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <IconTile icon={FolderOpen} tone={tone} />
                      <ArrowUpRight
                        size={17}
                        className="mt-1 shrink-0 text-slate-600 group-hover:text-indigo-700 group-focus-within:text-indigo-700 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 dark:text-slate-300 dark:group-hover:text-indigo-300 dark:group-focus-within:text-indigo-300"
                      />
                    </div>

                    <div className="mt-4">
                      <h3 className="break-words text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
                        {title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-5 text-neutral-500 dark:text-neutral-400">
                        {group.description || 'No description has been added for this group.'}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.academic_year && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                          <GraduationCap size={13} />
                          {group.academic_year}
                        </span>
                      )}
                      {group.session_year && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                          <CalendarDays size={13} />
                          {group.session_year}
                        </span>
                      )}
                      {group.semester && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1.5 text-xs font-medium text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300">
                          <BookOpen size={13} />
                          Semester {group.semester}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid gap-3 rounded-2xl border border-slate-200/80 bg-white/75 p-3.5 dark:border-white/10 dark:bg-white/[0.05]">
                      {group.branch && (
                        <div className="flex min-w-0 items-start gap-2.5 text-sm">
                          <GraduationCap size={15} className="mt-0.5 shrink-0 text-neutral-400" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                              Branch
                            </p>
                            <p className="mt-0.5 break-words text-neutral-700 dark:text-neutral-300">
                              {group.branch}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex min-w-0 items-start gap-2.5 text-sm">
                        <UserRound size={15} className="mt-0.5 shrink-0 text-neutral-400" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            Coordinator
                          </p>
                          <p className="mt-0.5 break-words text-neutral-700 dark:text-neutral-300">
                            {coordinator}
                          </p>
                        </div>
                      </div>

                      {group.submission_deadline && (
                        <div className="flex min-w-0 items-start gap-2.5 text-sm">
                          <CalendarDays size={15} className="mt-0.5 shrink-0 text-neutral-400" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                              Submission deadline
                            </p>
                            <p className="mt-0.5 break-words font-medium text-neutral-800 dark:text-neutral-200">
                              {formatDate(group.submission_deadline)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <DeadlineBadge
                        deadline={group.submission_deadline}
                        getDeadlineState={getDeadlineState}
                      />
                      {group.is_published === false ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300">
                          <Clock3 size={13} />
                          Draft
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                          <CheckCircle2 size={13} />
                          Published
                        </span>
                      )}
                    </div>

                    <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 dark:border-indigo-400/20 dark:bg-indigo-500/10">
                      {windowProgress !== null ? (
                        <GroupProgress label="Submission window elapsed" value={windowProgress} />
                      ) : (
                        <p className={cn('text-xs', muted)}>A start date and later deadline are needed for window progress.</p>
                      )}
                      {group.starts_at && (
                        <p className={cn('mt-2 text-xs', muted)}>Starts {formatDate(group.starts_at)}</p>
                      )}
                    </div>

                    <div className="flex-1" />
                    <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-4 text-sm dark:border-white/[0.07]">
                      <span className="font-semibold text-indigo-700 group-hover:text-indigo-900 dark:text-indigo-200 dark:group-hover:text-white">
                        View group details
                      </span>
                      <ArrowRight
                        size={16}
                        className="text-indigo-600 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 dark:text-indigo-300"
                      />
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-3 border-t border-neutral-100 bg-neutral-50/70 px-5 py-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <span className="text-xs text-neutral-400">
                      Group actions
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(group)}
                        aria-label={`Edit ${title}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:bg-white/[0.06]"
                      >
                        <Edit3 size={13} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError('');
                          setDeleteTarget(group);
                        }}
                        aria-label={`Delete ${title}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:border-red-400/20 dark:bg-neutral-950 dark:text-red-300 dark:hover:bg-red-500/10"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!isLoading && !error && filteredGroups.length > 0 && (
          <p role="status" className="text-xs text-slate-600 dark:text-slate-400">
            Showing {filteredGroups.length} of {groups.length} submission groups
          </p>
        )}
      </section>

      <footer className="flex flex-col gap-2 border-t border-neutral-200 pt-4 text-xs text-neutral-400 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
        <span>ResearchFlow · Faculty workspace</span>
        <span>Academic project management</span>
      </footer>

      {editingGroup && createPortal(
        <div
          className="fixed inset-0 z-[1000] isolate flex items-end justify-center bg-slate-950/25 p-2 backdrop-blur-lg dark:bg-black/45 sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEdit();
          }}
        >
          <div
            ref={editDialog}
            role="dialog" data-faculty-dialog
            aria-modal="true"
            onKeyDown={handleEditDialogKeyDown}
            aria-labelledby="edit-group-title"
            className="flex max-h-[calc(100dvh-1rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:max-h-[calc(100dvh-2.5rem)] sm:rounded-[32px]"
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 bg-white p-4 dark:border-white/10 dark:bg-slate-900 sm:p-6">
              <div className="flex items-start gap-3">
                <IconTile icon={Edit3} tone="violet" />
                <div>
                  <h2 id="edit-group-title" className="text-lg font-semibold text-neutral-900 dark:text-white">
                    Edit submission group
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    Update the academic details and submission schedule.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEdit}
                disabled={updateMutation.isPending}
                aria-label="Close edit form"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-white/10 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-indigo-500/15"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="flex min-h-0 flex-1 flex-col" aria-busy={updateMutation.isPending}>
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
                <div>
                  <label htmlFor="group-title" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Group title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="group-title"
                    required
                    minLength={3}
                    maxLength={200}
                    value={editForm.title}
                    onChange={(event) => updateField('title', event.target.value)}
                    className={input}
                    placeholder="e.g. Final Year Projects 2026"
                  />
                </div>

                <div>
                  <label htmlFor="group-description" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Description
                  </label>
                  <textarea
                    id="group-description"
                    rows={3}
                    maxLength={2000}
                    value={editForm.description}
                    onChange={(event) => updateField('description', event.target.value)}
                    className={cn(input, 'min-h-24 resize-y')}
                    placeholder="Describe the purpose of this group..."
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="academic-year" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Academic year <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="academic-year"
                      required
                      value={editForm.academic_year}
                      onChange={(event) => updateField('academic_year', event.target.value)}
                      className={input}
                    >
                      <option value="">Select academic year</option>
                      {editForm.academic_year && !ACADEMIC_YEARS.includes(editForm.academic_year) && (
                        <option value={editForm.academic_year}>{editForm.academic_year} (saved)</option>
                      )}
                      {ACADEMIC_YEARS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="session-year" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Session year
                    </label>
                    <input
                      id="session-year"
                      required
                      maxLength={100}
                      value={editForm.session_year}
                      onChange={(event) => updateField('session_year', event.target.value)}
                      className={input}
                      placeholder="2026-27"
                    />
                  </div>

                  <div>
                    <label htmlFor="group-branch" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Branch
                    </label>
                    <select
                      id="group-branch"
                      required
                      value={editForm.branch}
                      onChange={(event) => updateField('branch', event.target.value)}
                      className={input}
                    >
                      <option value="">{departmentsLoading && !departments.length ? 'Loading departments…' : 'Select branch'}</option>
                      {editForm.branch && !departments.some(({ code }) => code === editForm.branch) && (
                        <option value={editForm.branch}>{editForm.branch} (saved)</option>
                      )}
                      {departments.map(({ code, name }) => <option key={code} value={code}>{name} ({code})</option>)}
                    </select>
                    {!departmentsLoading && !departments.length && (
                      <p role="status" className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {departmentsFailed ? 'Could not load departments.' : 'No active departments.'}{' '}
                        <button type="button" onClick={() => reloadDepartments()} className="rounded font-semibold text-indigo-700 underline dark:text-indigo-300">Retry</button>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="group-semester" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Semester
                    </label>
                    <select
                      id="group-semester"
                      required
                      value={editForm.semester}
                      onChange={(event) => updateField('semester', event.target.value)}
                      className={input}
                    >
                      <option value="">Select semester</option>
                      {editForm.semester && !SEMESTERS.includes(editForm.semester) && (
                        <option value={editForm.semester}>{editForm.semester} (saved)</option>
                      )}
                      {SEMESTERS.map((option) => <option key={option} value={option}>{`Semester ${option}`}</option>)}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="coordinator-name" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Coordinator name
                    </label>
                    <input
                      id="coordinator-name"
                      maxLength={120}
                      value={editForm.coordinator_name}
                      onChange={(event) => updateField('coordinator_name', event.target.value)}
                      className={input}
                      placeholder="Faculty coordinator"
                    />
                  </div>

                  <div>
                    <label htmlFor="group-start-date" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Start date
                    </label>
                    <input
                      id="group-start-date"
                      type="date"
                      value={editForm.starts_at}
                      onChange={(event) => updateField('starts_at', event.target.value)}
                      className={input}
                    />
                  </div>

                  <div>
                    <label htmlFor="group-deadline" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Submission deadline
                    </label>
                    <input
                      id="group-deadline"
                      type="date"
                      min={editForm.starts_at || undefined}
                      value={editForm.submission_deadline}
                      onChange={(event) => updateField('submission_deadline', event.target.value)}
                      className={input}
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 p-4 transition hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-white/[0.03]">
                  <input
                    type="checkbox"
                    checked={editForm.is_published}
                    onChange={(event) => updateField('is_published', event.target.checked)}
                    className="mt-1 h-4 w-4 accent-indigo-600"
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-sm font-medium text-neutral-900 dark:text-white">
                      Publish group
                      <span className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                        editForm.is_published
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                          : 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
                      )}>
                        {editForm.is_published ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                      Published groups are visible to students whose academic year, session, semester and branch match.
                    </span>
                  </span>
                </label>

                {editError && (
                  <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>{editError}</span>
                  </div>
                )}

              </div>

              <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-100 bg-white p-4 dark:border-white/10 dark:bg-slate-900 sm:px-6">
                <button
                  type="button"
                  onClick={closeEdit}
                  disabled={updateMutation.isPending}
                  className="min-h-11 rounded-full border border-neutral-200 px-4 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.05]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-600 dark:text-white dark:hover:bg-indigo-500"
                >
                  {updateMutation.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={15} />
                  )}
                  {updateMutation.isPending ? 'Saving changes...' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleteMutation.isPending
            ) {
              setDeleteTarget(null);
              setDeleteError('');
            }
          }}
        >
          <div
            role="alertdialog" data-faculty-dialog
            aria-modal="true"
            aria-labelledby="delete-group-title"
            className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-neutral-950 sm:p-6"
          >
            <IconTile icon={Trash2} tone="red" />
            <h2 id="delete-group-title" className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
              Delete this group?
            </h2>
            <p className="mt-2 break-words text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              Are you sure you want to delete{' '}
              <strong className="text-neutral-900 dark:text-white">
                {deleteTarget.title || deleteTarget.name || 'this group'}
              </strong>
              ? This action cannot be undone. Associated student submissions
              and membership records may also be affected.
            </p>

            {deleteError && (
              <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError('');
                }}
                disabled={deleteMutation.isPending}
                className="min-h-10 rounded-xl border border-neutral-200 px-4 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                disabled={deleteMutation.isPending}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteMutation.isPending && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                {deleteMutation.isPending ? 'Deleting...' : 'Delete group'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
