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
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  BookOpen,
  ChevronRight,
  CircleCheck,
  CircleAlert,
  CalendarClock,
  UserRound,
  SlidersHorizontal,
  Home,
  LayoutDashboard,
  Flag,
  TrendingUp,
  Layers3,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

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
    padding-block-start: 0.35rem;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }
  .faculty-metrics { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 22rem) {
    .faculty-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 58rem) {
    .faculty-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  .group-cards-grid { grid-template-columns: minmax(0, 1fr); }
  @container faculty-page (min-width: 32rem) {
    .group-cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-page (min-width: 64rem) {
    .group-cards-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`;

const BRAND = { name: 'ProjectHub', tagline: 'Faculty workspace' };

const card =
  'min-w-0 rounded-[22px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:rounded-[26px]';
const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-slate-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-white/20';
const cardTint = {
  sky: 'border-sky-100 bg-sky-50/75 dark:border-sky-500/25 dark:bg-sky-950/35',
  emerald: 'border-emerald-100 bg-emerald-50/75 dark:border-emerald-500/25 dark:bg-emerald-950/35',
  amber: 'border-amber-100 bg-amber-50/75 dark:border-amber-500/25 dark:bg-amber-950/35',
  violet: 'border-indigo-100 bg-indigo-50/75 dark:border-indigo-500/25 dark:bg-indigo-950/35',
  red: 'border-rose-100 bg-rose-50/75 dark:border-rose-500/25 dark:bg-rose-950/35',
  orange: 'border-orange-100 bg-orange-50/75 dark:border-orange-500/25 dark:bg-orange-950/35',
  neutral: 'border-slate-100 bg-slate-50 dark:border-white/10 dark:bg-slate-900',
};
const muted = 'text-slate-600 dark:text-neutral-400';
const heading = 'font-semibold tracking-tight text-neutral-900 dark:text-white';
const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-[12px] sm:rounded-[14px]';
const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};
const primaryButton =
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[14px] bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:min-h-11 sm:gap-2 sm:rounded-[16px] sm:px-4 sm:text-sm';
const secondaryButton =
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[14px] border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05] sm:min-h-11 sm:gap-2 sm:rounded-[16px] sm:px-3 sm:text-sm';
const fieldClass =
  'min-h-11 w-full min-w-0 rounded-[14px] border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-950 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-neutral-950 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-indigo-400 sm:min-h-12 sm:rounded-[16px] sm:px-4 sm:py-2.5 sm:text-sm';
const input = cn(fieldClass, 'mt-1.5');

function BrandMark({ size = 40, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={`${BRAND.name} logo`} className={cn('shrink-0', className)}>
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconTile({ icon: Icon, tone = 'sky', size = 'normal' }) {
  return (
    <span className={cn(iconBox, size === 'small' ? 'h-8 w-8 sm:h-9 sm:w-9' : 'h-9 w-9 sm:h-11 sm:w-11', TONES[tone] || TONES.sky)}>
      <Icon size={size === 'small' ? 15 : 18} strokeWidth={1.8} className="sm:hidden" />
      <Icon size={size === 'small' ? 17 : 20} strokeWidth={1.8} className="hidden sm:block" />
    </span>
  );
}

function ProgressBar({ value, label, barClass = 'bg-indigo-600 dark:bg-indigo-400', showValue = false, size = 'md' }) {
  const progress = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  const height = size === 'lg' ? 'h-2 sm:h-2.5' : size === 'sm' ? 'h-1.5' : 'h-1.5 sm:h-2';
  return (
    <div className="min-w-0">
      {(label || showValue) && (
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] sm:mb-1.5 sm:text-xs">
          {label ? <span className="min-w-0 truncate font-medium text-neutral-600 dark:text-neutral-300">{label}</span> : <span />}
          {showValue ? <span className="shrink-0 tabular-nums font-semibold text-neutral-900 dark:text-white">{progress}%</span> : null}
        </div>
      )}
      <div className={cn(height, 'overflow-hidden rounded-full bg-slate-200/90 dark:bg-white/10')} role="progressbar" aria-label={typeof label === 'string' ? label : 'Progress'} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-[width] duration-500 ease-out motion-reduce:transition-none', barClass)} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function SectionCard({ title, description, action, children, className = '', bodyClassName = '', icon: Icon, tone = 'violet' }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}>
      <div className={cn('flex flex-wrap items-start justify-between gap-2 border-b px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5', cardTint[tone] || cardTint.neutral)}>
        <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', TONES[tone])}>
              <Icon aria-hidden="true" size={15} strokeWidth={1.8} className="sm:hidden" />
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} className="hidden sm:block" />
            </span>
          )}
          <div className="min-w-0">
            <h2 className={cn('text-sm sm:text-base', heading)}>{title}</h2>
            {description && <p className={cn('mt-0.5 text-[11px] leading-4 sm:text-[13px] sm:leading-5', muted)}>{description}</p>}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn('flex-1 p-3 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

function StatCard({ label, value, icon: Icon, tone = 'sky', description, progress }) {
  return (
    <article className={cn(card, cardTint[tone] || cardTint.neutral, cardHover, 'flex min-w-0 flex-col p-3 sm:p-5')}>
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className={cn('text-[11px] font-medium sm:text-sm', muted)}>{label}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums text-neutral-900 dark:text-white sm:mt-2 sm:text-3xl">{value}</p>
        </div>
        <div className={cn(iconBox, 'h-8 w-8 sm:h-10 sm:w-10', TONES[tone])}>
          <Icon size={15} className="sm:hidden" />
          <Icon size={18} className="hidden sm:block" />
        </div>
      </div>
      {description && <p className={cn('mt-2 text-[11px] leading-4 sm:mt-3 sm:text-xs sm:leading-5', muted)}>{description}</p>}
      {progress !== undefined && progress !== null && (
        <div className="mt-3 sm:mt-4">
          <ProgressBar
            value={progress}
            showValue
            size="sm"
            barClass={
              tone === 'emerald' ? 'bg-emerald-500 dark:bg-emerald-400'
                : tone === 'amber' || tone === 'orange' ? 'bg-amber-500 dark:bg-amber-400'
                  : tone === 'violet' ? 'bg-indigo-500 dark:bg-indigo-400'
                    : tone === 'red' ? 'bg-rose-500 dark:bg-rose-400'
                      : 'bg-sky-500 dark:bg-sky-400'
            }
          />
        </div>
      )}
    </article>
  );
}

function GroupsBreadcrumb() {
  return (
    <header className={cn(card, 'flex items-center gap-2 px-2 py-1.5 shadow-sm sm:gap-3 sm:px-4 sm:py-2.5')}>
      <BrandMark size={28} className="sm:h-9 sm:w-9" />
      <div className="hidden min-w-0 md:block">
        <p className="text-sm font-semibold leading-4 tracking-tight text-slate-950 dark:text-white">{BRAND.name}</p>
        <p className={cn('mt-0.5 text-xs leading-4', muted)}>{BRAND.tagline}</p>
      </div>
      <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-slate-200 dark:bg-white/10 md:block" />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[11px] font-medium text-slate-600 dark:text-neutral-300 sm:text-sm">
          <li className="hidden items-center gap-1.5 px-1.5 sm:inline-flex">
            <Home aria-hidden="true" size={14} className="text-slate-400" />
            <Link to="/faculty" className="transition hover:text-indigo-700 dark:hover:text-indigo-300">Faculty</Link>
          </li>
          <li className="inline-flex min-w-0 items-center gap-1">
            <ChevronRight aria-hidden="true" size={12} className="hidden shrink-0 text-slate-400 sm:block" />
            <span aria-current="page" className="inline-flex min-h-7 min-w-0 items-center gap-1 rounded-lg bg-indigo-50 px-1.5 font-medium text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20 sm:min-h-8 sm:gap-1.5">
              <FolderPlus aria-hidden="true" size={12} className="shrink-0 sm:h-3.5 sm:w-3.5" />
              <span className="truncate">Submission groups</span>
            </span>
          </li>
        </ol>
      </nav>
    </header>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className={cn(card, 'px-4 py-10 text-center sm:px-5 sm:py-16')}>
      <div className={cn(iconBox, 'mx-auto h-12 w-12 rounded-[18px] sm:h-14 sm:w-14 sm:rounded-[20px]', hasFilters ? TONES.amber : TONES.violet)}>
        {hasFilters ? <Search size={20} className="sm:h-6 sm:w-6" /> : <FolderOpen size={20} className="sm:h-6 sm:w-6" />}
      </div>
      <h3 className={cn('mt-3 text-sm sm:mt-4 sm:text-base', heading)}>{hasFilters ? 'No matching groups' : 'No submission groups yet'}</h3>
      <p className={cn('mx-auto mt-1.5 max-w-md text-xs leading-5 sm:mt-2 sm:text-sm sm:leading-6', muted)}>
        {hasFilters
          ? 'Try another search term or clear your filters to see all groups.'
          : 'Create a submission group to organise student projects by academic year, branch and semester.'}
      </p>
      {hasFilters ? (
        <button type="button" onClick={onClear} className={cn(secondaryButton, 'mt-4 sm:mt-5')}><X size={14} /> Clear filters</button>
      ) : (
        <Link to="/faculty/groups/new" className={cn(primaryButton, 'mt-4 sm:mt-5')}><FolderPlus size={15} /> Create first group <ArrowUpRight size={14} /></Link>
      )}
    </div>
  );
}

function DeadlineBadge({ deadline, getDeadlineState }) {
  const state = getDeadlineState(deadline);
  if (!state) return null;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs', state.style)}>
      {state.label === 'Deadline passed' ? <CircleAlert size={11} className="sm:h-3.5 sm:w-3.5" /> : state.label === 'Due today' ? <Clock3 size={11} className="sm:h-3.5 sm:w-3.5" /> : <CircleCheck size={11} className="sm:h-3.5 sm:w-3.5" />}
      {state.label}
    </span>
  );
}

const initialForm = {
  title: '', description: '', academic_year: '', session_year: '', branch: '', semester: '',
  coordinator_name: '', starts_at: '', submission_deadline: '', is_published: true,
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

  const { data, isLoading, error, refetch, isFetching } = useQuery({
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
    onError: (err) => setEditError(err.message || 'Failed to update group.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteGroup(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      setDeleteError('');
      await queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
    onError: (err) => setDeleteError(err.message || 'Failed to delete group.'),
  });

  const academicYears = useMemo(
    () => [...new Set(groups.map((g) => g.academic_year).filter(Boolean))].sort((a, b) => String(b).localeCompare(String(a))),
    [groups],
  );
  const branches = useMemo(
    () => [...new Set(groups.map((g) => g.branch).filter(Boolean))].sort(),
    [groups],
  );

  const filteredGroups = useMemo(() => {
    const term = search.trim().toLowerCase();
    return groups.filter((group) => {
      const matchesSearch =
        !term ||
        [group.title, group.name, group.academic_year, group.session_year, group.branch, group.coordinator_name, group.creator?.full_name, group.description, group.semester]
          .some((value) => String(value || '').toLowerCase().includes(term));
      const matchesYear = yearFilter === 'all' || String(group.academic_year) === yearFilter;
      const matchesBranch = branchFilter === 'all' || group.branch === branchFilter;
      return matchesSearch && matchesYear && matchesBranch;
    });
  }, [groups, search, yearFilter, branchFilter]);

  const hasFilters = search.trim() || yearFilter !== 'all' || branchFilter !== 'all';
  const clearFilters = () => {
    setSearch('');
    setYearFilter('all');
    setBranchFilter('all');
  };

  const publishedCount = useMemo(() => groups.filter((g) => g.is_published !== false).length, [groups]);
  const draftCount = groups.length - publishedCount;
  const publishedRate = groups.length ? Math.round((publishedCount / groups.length) * 100) : 0;

  const getDeadlineState = (deadline) => {
    if (!deadline) return null;
    const d = new Date(deadline);
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfDeadline = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diffDays = Math.round((startOfDeadline - startOfToday) / 86400000);
    if (diffDays < 0) return { label: 'Deadline passed', style: cardTint.red };
    if (diffDays === 0) return { label: 'Due today', style: cardTint.orange };
    if (diffDays <= 7) return { label: `Due in ${diffDays}d`, style: cardTint.amber };
    return { label: 'On track', style: cardTint.emerald };
  };

  const overdueCount = useMemo(() => groups.filter((g) => getDeadlineState(g.submission_deadline)?.label === 'Deadline passed').length, [groups]);
  const dueTodayCount = useMemo(() => groups.filter((g) => getDeadlineState(g.submission_deadline)?.label === 'Due today').length, [groups]);
  const upcomingDeadlines = useMemo(() => groups.filter((g) => {
    const s = getDeadlineState(g.submission_deadline);
    return s && s.label !== 'Deadline passed';
  }).length, [groups]);

  const openEdit = (group) => {
    setEditingGroup(group);
    setEditForm({
      title: group.title || group.name || '',
      description: group.description || '',
      academic_year: group.academic_year || '',
      session_year: group.session_year || '',
      branch: group.branch || '',
      semester: group.semester ? String(group.semester) : '',
      coordinator_name: group.coordinator_name || '',
      starts_at: group.starts_at ? group.starts_at.slice(0, 10) : '',
      submission_deadline: group.submission_deadline ? group.submission_deadline.slice(0, 10) : '',
      is_published: group.is_published !== false,
    });
    setEditError('');
  };

  const closeEdit = () => {
    if (updateMutation.isPending) return;
    setEditingGroup(null);
    setEditError('');
  };

  const updateField = (key, value) => setEditForm((prev) => ({ ...prev, [key]: value }));

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingGroup) return;
    const payload = {
      title: editForm.title.trim(),
      description: editForm.description.trim() || null,
      academic_year: editForm.academic_year,
      session_year: editForm.session_year.trim() || null,
      branch: editForm.branch,
      semester: editForm.semester || null,
      coordinator_name: editForm.coordinator_name.trim() || null,
      starts_at: editForm.starts_at || null,
      submission_deadline: editForm.submission_deadline || null,
      is_published: editForm.is_published,
    };
    updateMutation.mutate({ id: editingGroup.id, payload });
  };

  const handleEditDialogKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeEdit();
    }
  };

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-2.5 pb-5 sm:space-y-4 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <GroupsBreadcrumb />

      {/* Hero */}
      <section className={cn(card, cardTint.violet, 'space-y-3 p-3 sm:space-y-4 sm:p-6')}>
        <div className="flex flex-col gap-3 sm:gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className={cn(iconBox, 'h-10 w-10 sm:h-12 sm:w-12', TONES.violet)}>
                <FolderPlus size={18} className="sm:h-[22px] sm:w-[22px]" />
              </span>
              <div className="min-w-0">
                <h1 className="break-words text-lg font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">Submission groups</h1>
                <p className={cn('mt-0.5 text-xs leading-5 sm:mt-1 sm:text-sm sm:leading-6', muted)}>Organise cohorts by year, branch & semester — track deadlines and publication.</p>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-1.5 sm:gap-2">
            <button type="button" onClick={() => refetch()} disabled={isFetching} className={secondaryButton}>
              <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} /> <span className="hidden xs:inline sm:inline">Refresh</span>
            </button>
            <Link to="/faculty/groups/new" className={primaryButton}><FolderPlus size={15} /> New group <ArrowUpRight size={14} className="hidden sm:inline" /></Link>
          </div>
        </div>

        {(overdueCount > 0 || dueTodayCount > 0) && (
          <div className={cn(card, 'flex flex-col gap-2.5 border-amber-200/80 bg-amber-50/50 p-3 dark:border-amber-500/20 dark:bg-amber-500/[0.06] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4')}>
            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
              <div className={cn(iconBox, 'h-8 w-8 sm:h-10 sm:w-10', TONES.amber)}><Flag size={15} className="sm:h-[18px] sm:w-[18px]" /></div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-neutral-900 dark:text-white sm:text-sm">
                  {overdueCount > 0 ? `${overdueCount} group${overdueCount === 1 ? '' : 's'} past deadline` : `${dueTodayCount} deadline${dueTodayCount === 1 ? '' : 's'} due today`}
                </p>
                <p className={cn('mt-0.5 text-[11px] leading-4 sm:text-xs sm:leading-5', muted)}>Review these groups so students are not blocked on submission.</p>
              </div>
            </div>
            <a href="#group-list" className={cn(secondaryButton, 'shrink-0 border-amber-200 dark:border-amber-500/30')}>Browse groups <ArrowRight size={13} /></a>
          </div>
        )}
      </section>

      {/* Quick nav */}
      <nav aria-label="Page sections" className={cn(card, 'flex flex-wrap gap-1.5 p-2 sm:gap-2 sm:p-3')}>
        {[['group-stats', 'Overview', LayoutDashboard], ['group-filters', 'Find', Search], ['group-list', 'Browse', FolderOpen]].map(([id, label, Icon]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-8 items-center gap-1.5 rounded-[12px] border border-slate-200 px-2.5 text-[11px] font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:text-slate-200 dark:hover:bg-indigo-500/15 sm:min-h-10 sm:rounded-[14px] sm:px-3 sm:text-sm">
            <Icon size={13} aria-hidden="true" className="text-indigo-500 sm:h-[15px] sm:w-[15px]" /> {label}
          </a>
        ))}
      </nav>

      {deleteError && (
        <div role="alert" className="flex items-start gap-2.5 rounded-[16px] border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300 sm:gap-3 sm:rounded-[20px] sm:p-3.5 sm:text-sm">
          <AlertCircle size={15} className="mt-0.5 shrink-0 sm:h-[17px] sm:w-[17px]" />
          <p className="min-w-0 flex-1">{deleteError}</p>
          <button type="button" onClick={() => setDeleteError('')} aria-label="Dismiss error" className="rounded-md p-0.5 transition hover:bg-red-100 dark:hover:bg-red-500/10"><X size={14} /></button>
        </div>
      )}

      {/* Metrics */}
      <section id="group-stats" className="faculty-metrics grid gap-2 scroll-mt-20 sm:gap-3 sm:scroll-mt-24">
        <StatCard label="Total groups" value={groups.length} description={`${publishedCount} published · ${draftCount} draft`} icon={FolderOpen} tone="sky" progress={groups.length ? publishedRate : 0} />
        <StatCard label="Published" value={publishedCount} description="Visible to matching students" icon={CheckCircle2} tone="emerald" progress={publishedRate} />
        <StatCard label="Upcoming deadlines" value={upcomingDeadlines} description={`${dueTodayCount} due today · ${overdueCount} overdue`} icon={CalendarClock} tone="amber" progress={groups.length ? (upcomingDeadlines / groups.length) * 100 : 0} />
        <StatCard label="Branches covered" value={branches.length} description={`${academicYears.length} academic year${academicYears.length === 1 ? '' : 's'}`} icon={Users} tone="violet" progress={Math.min(100, branches.length * 12)} />
      </section>

      {/* Insights row */}
      <section className="grid min-w-0 gap-3 sm:gap-4 lg:grid-cols-2">
        <SectionCard title="Publication health" icon={TrendingUp} tone="emerald" description="How many groups are live for students.">
          <div className="space-y-3 sm:space-y-4">
            <ProgressBar value={publishedRate} label="Published share" showValue size="lg" barClass="bg-emerald-500 dark:bg-emerald-400" />
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div className={cn(card, cardTint.emerald, 'p-2.5 sm:p-3')}>
                <p className={cn('text-[10px] font-medium sm:text-[11px]', muted)}>Published</p>
                <p className="mt-0.5 text-base font-semibold tabular-nums text-neutral-900 dark:text-white sm:mt-1 sm:text-lg">{publishedCount}</p>
              </div>
              <div className={cn(card, cardTint.neutral, 'p-2.5 sm:p-3')}>
                <p className={cn('text-[10px] font-medium sm:text-[11px]', muted)}>Draft</p>
                <p className="mt-0.5 text-base font-semibold tabular-nums text-neutral-900 dark:text-white sm:mt-1 sm:text-lg">{draftCount}</p>
              </div>
            </div>
            {groups.length > 0 && (
              <div className={cn('flex items-center gap-2 rounded-[14px] border px-3 py-2 sm:rounded-[16px] sm:px-3.5 sm:py-2.5', cardTint.sky)}>
                <Sparkles size={14} className="shrink-0 text-sky-600 dark:text-sky-400" />
                <p className={cn('text-[11px] leading-4 sm:text-xs sm:leading-5', muted)}>
                  {publishedRate >= 80 ? 'Strong visibility — most groups are live.' : publishedRate >= 40 ? 'Mixed state — consider publishing remaining drafts.' : 'Low visibility — publish groups so students can submit.'}
                </p>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Deadline pipeline" icon={Flag} tone="amber" description="Groups that need scheduling attention.">
          <div className="space-y-2 sm:space-y-3">
            {[
              { label: 'Overdue', value: overdueCount, bar: 'bg-rose-500 dark:bg-rose-400', tone: 'red' },
              { label: 'Due today', value: dueTodayCount, bar: 'bg-orange-500 dark:bg-orange-400', tone: 'orange' },
              { label: 'Upcoming', value: Math.max(0, upcomingDeadlines - dueTodayCount), bar: 'bg-emerald-500 dark:bg-emerald-400', tone: 'emerald' },
            ].map((item) => {
              const pct = groups.length ? Math.round((item.value / groups.length) * 100) : 0;
              return (
                <div key={item.label} className={cn('rounded-[14px] border p-2.5 sm:rounded-[16px] sm:p-3', cardTint[item.tone])}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs sm:mb-2 sm:text-sm">
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">{item.label}</span>
                    <span className="tabular-nums font-semibold text-neutral-900 dark:text-white">{item.value}</span>
                  </div>
                  <ProgressBar value={pct} showValue size="sm" barClass={item.bar} />
                </div>
              );
            })}
          </div>
        </SectionCard>
      </section>

      {/* Filters */}
      <section id="group-filters" className="scroll-mt-20 sm:scroll-mt-24">
        <SectionCard
          title="Find a group"
          icon={SlidersHorizontal}
          tone="sky"
          description="Search and filter the available submission groups."
          action={hasFilters ? <button type="button" onClick={clearFilters} className={cn(secondaryButton, 'min-h-8 px-2.5 text-[11px] sm:min-h-9 sm:px-3 sm:text-xs')}><X size={12} /> Clear</button> : null}
        >
          <div className="grid gap-2.5 sm:gap-3 md:grid-cols-3">
            <div className="relative">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 sm:left-4 sm:h-4 sm:w-4" aria-hidden="true" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search groups, coordinators..." aria-label="Search submission groups" className={cn(fieldClass, 'pl-9 pr-3 sm:pl-10 sm:pr-4')} />
            </div>
            <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} aria-label="Filter by academic year" className={fieldClass}>
              <option value="all">All academic years</option>
              {academicYears.map((year) => <option key={year} value={String(year)}>{year}</option>)}
            </select>
            <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} aria-label="Filter by branch" className={fieldClass}>
              <option value="all">All branches</option>
              {branches.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
            </select>
          </div>
          {hasFilters && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2">
              <span className={cn('text-[10px] sm:text-xs', muted)}>Active:</span>
              {search.trim() && <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs', cardTint.sky)}> <Search size={10} className="sm:h-3 sm:w-3" /> {search.trim()}</span>}
              {yearFilter !== 'all' && <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs', cardTint.violet)}> <CalendarDays size={10} className="sm:h-3 sm:w-3" /> {yearFilter}</span>}
              {branchFilter !== 'all' && <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs', cardTint.emerald)}> <GraduationCap size={10} className="sm:h-3 sm:w-3" /> {branchFilter}</span>}
            </div>
          )}
        </SectionCard>
      </section>

      {/* Group list */}
      <section id="group-list" className="scroll-mt-20 space-y-3 sm:scroll-mt-24 sm:space-y-4">
        <SectionCard
          title="All groups"
          icon={Layers3}
          tone="violet"
          description={isLoading ? 'Loading submission groups...' : `Showing ${filteredGroups.length} of ${groups.length} groups`}
          action={!isLoading && groups.length > 0 ? <span className={cn('inline-flex items-center gap-1 text-[10px] sm:gap-1.5 sm:text-xs', muted)}><FolderOpen size={12} className="sm:h-3.5 sm:w-3.5" /> {groups.length} total</span> : null}
        >
          {!isLoading && !error && groups.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5 sm:mb-4 sm:gap-2">
              <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-xs', cardTint.emerald)}><CircleCheck size={11} className="text-emerald-600 dark:text-emerald-400 sm:h-[13px] sm:w-[13px]" /> {publishedCount} published</span>
              <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-xs', cardTint.sky)}><CalendarClock size={11} className="text-sky-600 dark:text-sky-400 sm:h-[13px] sm:w-[13px]" /> {upcomingDeadlines} upcoming</span>
              {overdueCount > 0 && <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-xs', cardTint.red)}><CircleAlert size={11} className="text-red-600 dark:text-red-400 sm:h-[13px] sm:w-[13px]" /> {overdueCount} overdue</span>}
            </div>
          )}

          {isLoading ? (
            <div className={cn(card, 'flex min-h-40 flex-col items-center justify-center gap-2.5 sm:min-h-56 sm:gap-3')}>
              <Loader2 size={22} className="animate-spin text-indigo-500 sm:h-[25px] sm:w-[25px]" />
              <p className={cn('text-xs sm:text-sm', muted)}>Loading submission groups...</p>
            </div>
          ) : error ? (
            <div className={cn(card, 'px-4 py-8 text-center sm:px-5 sm:py-12')}>
              <div className={cn(iconBox, 'mx-auto h-10 w-10 sm:h-12 sm:w-12', TONES.red)}><AlertCircle size={18} className="sm:h-[22px] sm:w-[22px]" /></div>
              <h3 className={cn('mt-3 text-sm sm:mt-4 sm:text-base', heading)}>Could not load groups</h3>
              <p className={cn('mt-1.5 text-xs sm:mt-2 sm:text-sm', muted)}>{error.message || 'Something went wrong while fetching groups.'}</p>
              <button type="button" onClick={() => refetch()} className={cn(primaryButton, 'mt-4 sm:mt-5')}><RefreshCw size={14} /> Try again</button>
            </div>
          ) : filteredGroups.length === 0 ? (
            <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
          ) : (
            <div className="group-cards-grid grid gap-3 sm:gap-4">
              {filteredGroups.map((group) => {
                const title = group.title || group.name || 'Untitled group';
                const coordinator = group.coordinator_name || group.creator?.full_name || 'Not assigned';
                const deadlineState = getDeadlineState(group.submission_deadline);
                return (
                  <article key={group.id} className={cn(card, cardHover, 'group flex min-w-0 flex-col overflow-hidden')}>
                    <Link to={`/faculty/groups/${group.id}`} className="flex min-w-0 flex-1 flex-col outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-400">
                      <div className={cn('flex items-start justify-between gap-2 border-b px-3.5 py-3 sm:gap-3 sm:px-5 sm:py-4', cardTint.violet)}>
                        <IconTile icon={FolderOpen} tone="violet" size="small" />
                        <ArrowUpRight size={15} className="mt-0.5 shrink-0 text-neutral-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-900 dark:group-hover:text-white sm:mt-1 sm:h-[17px] sm:w-[17px]" />
                      </div>
                      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                        <h3 className="break-words text-sm font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-base">{title}</h3>
                        <p className={cn('mt-1 line-clamp-2 min-h-8 text-xs leading-4 sm:mt-1.5 sm:min-h-10 sm:text-sm sm:leading-5', muted)}>{group.description || 'No description has been added for this group.'}</p>

                        <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                          {group.academic_year && <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1.5 sm:text-xs', cardTint.sky)}><GraduationCap size={11} className="sm:h-[13px] sm:w-[13px]" />{group.academic_year}</span>}
                          {group.session_year && <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1.5 sm:text-xs', cardTint.violet)}><CalendarDays size={11} className="sm:h-[13px] sm:w-[13px]" />{group.session_year}</span>}
                          {group.semester && <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1.5 sm:text-xs', cardTint.neutral)}><BookOpen size={11} className="sm:h-[13px] sm:w-[13px]" />Sem {group.semester}</span>}
                        </div>

                        <div className="mt-3 space-y-2 border-t border-neutral-100 pt-3 dark:border-white/[0.07] sm:mt-5 sm:space-y-3 sm:pt-4">
                          {group.branch && (
                            <div className="flex min-w-0 items-start gap-2 text-xs sm:gap-2.5 sm:text-sm">
                              <GraduationCap size={13} className="mt-0.5 shrink-0 text-indigo-500 sm:h-[15px] sm:w-[15px]" />
                              <div className="min-w-0">
                                <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-400 sm:text-[11px]">Branch</p>
                                <p className="mt-0.5 break-words text-neutral-700 dark:text-neutral-300">{group.branch}</p>
                              </div>
                            </div>
                          )}
                          <div className="flex min-w-0 items-start gap-2 text-xs sm:gap-2.5 sm:text-sm">
                            <UserRound size={13} className="mt-0.5 shrink-0 text-sky-500 sm:h-[15px] sm:w-[15px]" />
                            <div className="min-w-0">
                              <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-400 sm:text-[11px]">Coordinator</p>
                              <p className="mt-0.5 break-words text-neutral-700 dark:text-neutral-300">{coordinator}</p>
                            </div>
                          </div>
                          {group.submission_deadline && (
                            <div className="flex min-w-0 items-start gap-2 text-xs sm:gap-2.5 sm:text-sm">
                              <CalendarDays size={13} className="mt-0.5 shrink-0 text-amber-500 sm:h-[15px] sm:w-[15px]" />
                              <div className="min-w-0">
                                <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-400 sm:text-[11px]">Deadline</p>
                                <p className="mt-0.5 break-words font-medium text-neutral-800 dark:text-neutral-200">{formatDate(group.submission_deadline)}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-4 sm:gap-2">
                          <DeadlineBadge deadline={group.submission_deadline} getDeadlineState={getDeadlineState} />
                          {group.is_published === false ? (
                            <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs', cardTint.neutral)}><Clock3 size={11} className="sm:h-[13px] sm:w-[13px]" /> Draft</span>
                          ) : (
                            <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs', cardTint.emerald)}><CheckCircle2 size={11} className="sm:h-[13px] sm:w-[13px]" /> Published</span>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs dark:border-white/[0.07] sm:mt-5 sm:pt-4 sm:text-sm">
                          <span className="font-medium text-neutral-700 dark:text-neutral-300">View details</span>
                          <ArrowRight size={14} className="text-neutral-400 transition group-hover:translate-x-1 group-hover:text-neutral-900 dark:group-hover:text-white sm:h-4 sm:w-4" />
                        </div>
                      </div>
                    </Link>
                    <div className="flex items-center justify-between gap-2 border-t border-neutral-100 bg-slate-50/80 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.02] sm:gap-3 sm:px-5 sm:py-3">
                      <span className={cn('text-[10px] sm:text-xs', muted)}>Actions</span>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <button type="button" onClick={() => openEdit(group)} className={cn(secondaryButton, 'min-h-8 px-2.5 text-[11px] sm:min-h-9 sm:px-3 sm:text-xs')}><Edit3 size={12} className="sm:h-[13px] sm:w-[13px]" /> Edit</button>
                        <button type="button" onClick={() => { setDeleteTarget(group); setDeleteError(''); }} className={cn(secondaryButton, 'min-h-8 border-red-200 px-2.5 text-[11px] text-red-700 hover:bg-red-50 dark:border-red-400/30 dark:text-red-300 dark:hover:bg-red-500/10 sm:min-h-9 sm:px-3 sm:text-xs')}><Trash2 size={12} className="sm:h-[13px] sm:w-[13px]" /> Delete</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </SectionCard>
      </section>

      <footer className={cn(card, 'flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-[10px] text-slate-500 dark:text-neutral-500 sm:px-5 sm:py-3 sm:text-xs')}>
        <span className="inline-flex items-center gap-1.5 sm:gap-2"><GraduationCap size={13} className="text-indigo-500 sm:h-[15px] sm:w-[15px]" /> {BRAND.name} · Faculty workspace</span>
        <span className="hidden sm:inline">Academic project management</span>
      </footer>

      {/* Edit modal */}
      {editingGroup && createPortal(
        <div className="fixed inset-0 z-[1000] isolate flex items-end justify-center bg-slate-950/25 p-1.5 backdrop-blur-lg dark:bg-black/45 sm:items-center sm:p-5" onMouseDown={(e) => { if (e.target === e.currentTarget) closeEdit(); }}>
          <div ref={editDialog} role="dialog" aria-modal="true" onKeyDown={handleEditDialogKeyDown} aria-labelledby="edit-group-title" className="flex max-h-[calc(100dvh-0.75rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:max-h-[calc(100dvh-2.5rem)] sm:rounded-[28px]">
            <div className={cn('flex shrink-0 items-start justify-between gap-2.5 border-b p-3.5 sm:gap-3 sm:p-6', cardTint.violet)}>
              <div className="flex items-start gap-2.5 sm:gap-3">
                <IconTile icon={Edit3} tone="violet" size="small" />
                <div>
                  <h2 id="edit-group-title" className="text-base font-semibold text-neutral-900 dark:text-white sm:text-lg">Edit submission group</h2>
                  <p className={cn('mt-0.5 text-xs sm:mt-1 sm:text-sm', muted)}>Update the academic details and submission schedule.</p>
                </div>
              </div>
              <button type="button" onClick={closeEdit} disabled={updateMutation.isPending} aria-label="Close edit form" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-white/10 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-indigo-500/15 sm:h-10 sm:w-10"><X size={15} className="sm:h-[17px] sm:w-[17px]" /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="flex min-h-0 flex-1 flex-col" aria-busy={updateMutation.isPending}>
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3.5 sm:space-y-5 sm:p-6">
                <div>
                  <label htmlFor="group-title" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Group title <span className="text-red-500">*</span></label>
                  <input id="group-title" required minLength={3} maxLength={200} value={editForm.title} onChange={(e) => updateField('title', e.target.value)} className={input} placeholder="e.g. Final Year Projects 2026" />
                </div>
                <div>
                  <label htmlFor="group-description" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Description</label>
                  <textarea id="group-description" rows={3} maxLength={2000} value={editForm.description} onChange={(e) => updateField('description', e.target.value)} className={cn(input, 'min-h-20 resize-y sm:min-h-24')} placeholder="Describe the purpose of this group..." />
                </div>
                <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                  <div>
                    <label htmlFor="academic-year" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Academic year <span className="text-red-500">*</span></label>
                    <select id="academic-year" required value={editForm.academic_year} onChange={(e) => updateField('academic_year', e.target.value)} className={input}>
                      <option value="">Select academic year</option>
                      {editForm.academic_year && !ACADEMIC_YEARS.includes(editForm.academic_year) && <option value={editForm.academic_year}>{editForm.academic_year} (saved)</option>}
                      {ACADEMIC_YEARS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="session-year" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Session year</label>
                    <input id="session-year" required maxLength={100} value={editForm.session_year} onChange={(e) => updateField('session_year', e.target.value)} className={input} placeholder="2026-27" />
                  </div>
                  <div>
                    <label htmlFor="group-branch" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Branch</label>
                    <select id="group-branch" required value={editForm.branch} onChange={(e) => updateField('branch', e.target.value)} className={input}>
                      <option value="">{departmentsLoading && !departments.length ? 'Loading departments…' : 'Select branch'}</option>
                      {editForm.branch && !departments.some(({ code }) => code === editForm.branch) && <option value={editForm.branch}>{editForm.branch} (saved)</option>}
                      {departments.map(({ code, name }) => <option key={code} value={code}>{name} ({code})</option>)}
                    </select>
                    {departmentsFailed && (
                      <button type="button" onClick={() => reloadDepartments()} className={cn(secondaryButton, 'mt-2 min-h-8 text-[11px]')}>
                        <RefreshCw size={12} /> Retry departments
                      </button>
                    )}
                  </div>
                  <div>
                    <label htmlFor="group-semester" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Semester</label>
                    <select id="group-semester" value={editForm.semester} onChange={(e) => updateField('semester', e.target.value)} className={input}>
                      <option value="">Select semester</option>
                      {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="coordinator-name" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Coordinator</label>
                    <input id="coordinator-name" maxLength={120} value={editForm.coordinator_name} onChange={(e) => updateField('coordinator_name', e.target.value)} className={input} placeholder="Faculty name" />
                  </div>
                  <div>
                    <label htmlFor="starts-at" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Starts on</label>
                    <input id="starts-at" type="date" value={editForm.starts_at} onChange={(e) => updateField('starts_at', e.target.value)} className={input} />
                  </div>
                  <div>
                    <label htmlFor="submission-deadline" className="text-xs font-medium text-neutral-700 dark:text-neutral-300 sm:text-sm">Submission deadline</label>
                    <input id="submission-deadline" type="date" value={editForm.submission_deadline} onChange={(e) => updateField('submission_deadline', e.target.value)} className={input} />
                  </div>
                </div>

                <label className={cn('flex cursor-pointer items-start gap-2.5 rounded-[16px] border p-3 transition hover:bg-neutral-50 dark:hover:bg-white/[0.03] sm:gap-3 sm:rounded-[20px] sm:p-4', cardTint.sky)}>
                  <input type="checkbox" checked={editForm.is_published} onChange={(e) => updateField('is_published', e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <p className="text-xs font-medium text-neutral-900 dark:text-white sm:text-sm">Publish this group</p>
                    <p className={cn('mt-0.5 text-[11px] leading-4 sm:text-xs sm:leading-5', muted)}>Published groups are visible to matching students for submissions.</p>
                  </div>
                </label>

                {editError && (
                  <div role="alert" className="flex items-start gap-2 rounded-[14px] border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300 sm:gap-2.5 sm:rounded-[16px] sm:text-sm">
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    <p className="min-w-0 flex-1">{editError}</p>
                  </div>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/80 px-3.5 py-3 dark:border-white/10 dark:bg-white/[0.02] sm:gap-3 sm:px-6 sm:py-4">
                <button type="button" onClick={closeEdit} disabled={updateMutation.isPending} className={secondaryButton}>Cancel</button>
                <button type="submit" disabled={updateMutation.isPending} className={primaryButton}>
                  {updateMutation.isPending ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : <><CheckCircle2 size={14} /> Save changes</>}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}

      {/* Delete modal */}
      {deleteTarget && createPortal(
        <div className="fixed inset-0 z-[1000] isolate flex items-end justify-center bg-slate-950/25 p-1.5 backdrop-blur-lg dark:bg-black/45 sm:items-center sm:p-5" onMouseDown={(e) => { if (e.target === e.currentTarget && !deleteMutation.isPending) setDeleteTarget(null); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="delete-group-title" className="w-full max-w-md overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:rounded-[28px]">
            <div className={cn('flex items-start gap-2.5 border-b p-3.5 sm:gap-3 sm:p-5', cardTint.red)}>
              <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES.red)}><Trash2 size={16} className="sm:h-[18px] sm:w-[18px]" /></div>
              <div className="min-w-0">
                <h2 id="delete-group-title" className="text-base font-semibold text-neutral-900 dark:text-white sm:text-lg">Delete group?</h2>
                <p className={cn('mt-0.5 text-xs leading-5 sm:mt-1 sm:text-sm', muted)}>This will permanently remove <strong className="text-neutral-800 dark:text-neutral-200">{deleteTarget.title || deleteTarget.name}</strong> and cannot be undone.</p>
              </div>
            </div>
            {deleteError && (
              <div className="mx-3.5 mt-3 flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 p-2.5 text-xs text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300 sm:mx-5 sm:mt-4 sm:text-sm">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <p className="min-w-0 flex-1">{deleteError}</p>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2 p-3.5 sm:gap-3 sm:p-5">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending} className={secondaryButton}>Cancel</button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className={cn(primaryButton, 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-500/30 dark:bg-red-600 dark:hover:bg-red-700')}
              >
                {deleteMutation.isPending ? <><Loader2 size={14} className="animate-spin" /> Deleting…</> : <><Trash2 size={14} /> Delete group</>}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
