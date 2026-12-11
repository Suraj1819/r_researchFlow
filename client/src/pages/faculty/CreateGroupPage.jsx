import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  FileText,
  FolderKanban,
  Plus,
  GraduationCap,
  Hash,
  Info,
  Layers,
  Loader2,
  RefreshCw,
  RotateCcw,
  UserRound,
} from 'lucide-react';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

/* -------------------------------------------------------
   Design system
------------------------------------------------------- */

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
  :where(main, [role="main"]):has(.faculty-create-group),
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-create-group),
  :where(div, section, article):has(> .faculty-create-group) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.faculty-create-group),
  :where(div, section, article):has(> .faculty-create-group) {
    padding-block-start: 0 !important;
  }

  .faculty-create-group {
    padding-block-start: 0.5rem;
    container: faculty-group / inline-size;
    padding-inline: clamp(0.75rem, 1.5%, 1.5rem);
  }

  .faculty-group-form { grid-template-columns: minmax(0, 1fr); }

  @container faculty-group (min-width: 58rem) {
    .faculty-group-form { grid-template-columns: minmax(0, 2fr) minmax(18rem, 1fr); }
    .faculty-group-summary { position: sticky; top: 6rem; }
  }
`;

const GROUP_SECTIONS = [
  { id: 'group-information', label: 'Group information', icon: ClipboardList, tone: 'violet', fields: ['title', 'description'] },
  { id: 'academic-details', label: 'Academic details', icon: GraduationCap, tone: 'emerald', fields: ['academic_year', 'session_year', 'semester', 'branch'] },
  { id: 'group-coordinator', label: 'Coordinator', icon: UserRound, tone: 'sky', fields: ['coordinator_name'] },
  { id: 'submission-schedule', label: 'Schedule', icon: CalendarDays, tone: 'amber', fields: ['starts_at', 'submission_deadline'] },
  { id: 'group-summary', label: 'Review summary', icon: FileText, tone: 'violet' },
];

function formatSubmissionWindow(start, deadline) {
  if (!start || !deadline) return null;
  const minutes = Math.round((new Date(deadline) - new Date(start)) / 60000);
  if (!Number.isFinite(minutes)) return null;
  if (minutes < 0) return 'Deadline is before the start time.';
  if (minutes === 0) return 'Start and deadline are at the same time.';
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remaining = minutes % 60;
  return `Submission window · ${[days && `${days}d`, hours && `${hours}h`, remaining && `${remaining}m`].filter(Boolean).join(' ')}`;
}

const card =
  'min-w-0 rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900 sm:rounded-[32px]';

const muted = 'text-neutral-500 dark:text-neutral-400';

const iconBox = 'flex shrink-0 items-center justify-center rounded-xl';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-violet-600 dark:text-violet-300',
  orange: 'text-orange-600 dark:text-orange-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors enabled:hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-white/10 dark:bg-transparent dark:text-neutral-300 dark:hover:bg-white/[0.05]';

const input =
  'w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20';

const labelCls =
  'mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300';

const hint = 'mt-1.5 text-xs leading-5 text-neutral-500 dark:text-neutral-400';

function SectionHeading({ icon: Icon, title, description, number, tone = 'violet' }) {
  return (
    <div className="flex items-start gap-3">
      <div className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
            {title}
          </h2>
          {number && (
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-400">
              STEP {number}
            </span>
          )}
        </div>
        {description && (
          <p className={cn('mt-1 text-sm leading-6', muted)}>{description}</p>
        )}
      </div>
    </div>
  );
}

function Field({
  label: fieldLabel,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  type = 'text',
  hintText,
  min,
  max,
  step,
  icon: Icon,
  tone = 'neutral',
}) {
  return (
    <div className="min-w-0">
      <label className={labelCls} htmlFor={name}>
        <span className="inline-flex items-center gap-1.5">
          {Icon ? <Icon size={14} aria-hidden="true" className={ICON[tone]} /> : null}
          {fieldLabel}
        </span>
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        className={input}
      />
      {hintText && <p className={hint}>{hintText}</p>}
    </div>
  );
}

function TextAreaField({
  label: fieldLabel,
  name,
  value,
  onChange,
  placeholder,
  hintText,
  rows = 4,
  icon: Icon,
  tone = 'neutral',
}) {
  return (
    <div>
      <label className={labelCls} htmlFor={name}>
        <span className="inline-flex items-center gap-1.5">
          {Icon ? <Icon size={14} aria-hidden="true" className={ICON[tone]} /> : null}
          {fieldLabel}
        </span>
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={cn(input, 'min-h-24 resize-y leading-6')}
      />
      {hintText && <p className={hint}>{hintText}</p>}
    </div>
  );
}

function SummaryItem({ icon: Icon, label: itemLabel, value, tone = 'neutral' }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
      <div className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className={cn('text-xs', muted)}>{itemLabel}</p>
        <p className="mt-1 break-words text-sm font-medium text-neutral-900 dark:text-white">
          {value || 'Not specified'}
        </p>
      </div>
    </div>
  );
}

const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Other'];

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function CreateGroupPage() {
  const {
    data: departments = [],
    isFetching: loadingDepartments,
    isError: departmentError,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    staleTime: 60_000,
    retry: false,
  });
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: '',
    description: '',
    academic_year: '',
    session_year: '',
    semester: '',
    branch: '',
    coordinator_name: '',
    starts_at: '',
    submission_deadline: '',
  };

  const [form, setForm] = useState({
    title: '',
    description: '',
    academic_year: '',
    session_year: '',
    semester: '',
    branch: '',
    coordinator_name: '',
    starts_at: '',
    submission_deadline: '',
  });

  const set = (key) => (event) => {
    setForm((previous) => ({
      ...previous,
      [key]: event.target.value,
    }));
  };

  const sectionCounts = GROUP_SECTIONS.map(({ fields }) =>
    fields?.filter((field) => form[field].trim()).length ?? 0
  );
  const filledCount = sectionCounts.reduce((sum, count) => sum + count, 0);

  const resetForm = () => {
    setForm({ ...emptyForm });
  };

  const refreshPage = () => {
    if (saving) return;
    const hasUnsavedFields = Object.values(form).some(Boolean);
    if (hasUnsavedFields && !window.confirm('Refresh this page and discard the unsaved form changes?')) return;
    window.location.reload();
  };

  const submit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      toast.error('Please enter a group title');
      return;
    }

    if (!ACADEMIC_YEARS.includes(form.academic_year)) {
      toast.error('Select an academic year.');
      return;
    }

    if (!form.session_year.trim()) {
      toast.error('Enter an academic session.');
      return;
    }

    if (!/^[1-8]$/.test(form.semester)) {
      toast.error('Select a semester.');
      return;
    }

    if (!departments.some(({ code }) => code === form.branch)) {
      toast.error('Select an active department.');
      return;
    }

    if (
      form.starts_at &&
      form.submission_deadline &&
      new Date(form.submission_deadline) < new Date(form.starts_at)
    ) {
      toast.error('Submission deadline cannot be before the start date');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      academic_year: form.academic_year.trim(),
      session_year: form.session_year.trim(),
      semester: form.semester.trim(),
      branch: form.branch.trim(),
      coordinator_name: form.coordinator_name.trim() || null,
      starts_at: form.starts_at
        ? new Date(form.starts_at).toISOString()
        : null,
      submission_deadline: form.submission_deadline
        ? new Date(form.submission_deadline).toISOString()
        : null,
    };

    setSaving(true);

    try {
      const response = await api.createGroup(payload);

      if (!response?.group?.id) {
        throw new Error('Group was created, but its ID was not returned');
      }

      toast.success('Group created successfully. Matching students notified.');
      navigate(`/faculty/groups/${response.group.id}`);
    } catch (error) {
      toast.error(error.message || 'Failed to create group');
    } finally {
      setSaving(false);
    }
  };

  const submissionWindow = formatSubmissionWindow(form.starts_at, form.submission_deadline);
  const completion = Math.round((filledCount / 9) * 100);

  return (
    <div className="faculty-create-group w-full min-w-0 space-y-5 pb-8">
      <style>{fullWidthStyles}</style>
      <header className={cn(card, 'flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-4')}>
        <Link to="/faculty" className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
          <BrandMark size={36} />
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-slate-950 dark:text-white">ProjectHub</span>
            <span className={cn('block text-xs', muted)}>Faculty workspace</span>
          </span>
        </Link>
        <span aria-hidden="true" className="hidden h-8 w-px bg-slate-200 dark:bg-white/10 sm:block" />
        <nav aria-label="Breadcrumb" className="order-last min-w-0 basis-full lg:order-none lg:flex-1 lg:basis-auto">
          <ol className="flex flex-wrap items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
            <li>
              <Link to="/faculty" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-2 hover:bg-slate-50 hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-white/10">
                <GraduationCap size={15} aria-hidden="true" />
                Faculty
              </Link>
            </li>
            <li className="flex items-center">
              <ChevronRight size={14} aria-hidden="true" className="text-slate-400" />
              <Link to="/faculty/groups" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-2 hover:bg-slate-50 hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-white/10">
                <FolderKanban size={15} aria-hidden="true" />
                Submission groups
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight size={14} aria-hidden="true" className="text-slate-400" />
              <span aria-current="page" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
                <Plus size={15} aria-hidden="true" /> Create group
              </span>
            </li>
          </ol>
        </nav>
        <button
          type="button"
          onClick={refreshPage}
          disabled={saving}
          className={cn(secondaryButton, 'ml-auto shrink-0 px-3 sm:min-h-12 sm:px-5')}
        >
          <RefreshCw size={17} aria-hidden="true" />
          Refresh
        </button>
      </header>

      <section className={cn(card, 'flex flex-wrap items-center justify-between gap-5 p-4 sm:p-6')}>
        <div className="flex min-w-0 items-start gap-3 sm:gap-4">
          <div className={cn(iconBox, 'h-11 w-11 rounded-2xl sm:h-14 sm:w-14', TONES.violet)}>
            <FolderKanban size={23} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">Create submission group</h1>
            <p className={cn('mt-1.5 text-sm leading-6', muted)}>
              Configure the academic batch, timeline and instructions for project submissions.
            </p>
          </div>
        </div>
        <div className="w-full min-w-0 rounded-2xl bg-slate-50 p-3 dark:bg-white/[0.04] sm:w-56">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium">
            <span className={muted}>{filledCount} of 9 fields filled</span>
            <span className="tabular-nums text-indigo-700 dark:text-indigo-300">{completion}%</span>
          </div>
          <div role="progressbar" aria-label="Fields filled" aria-valuemin={0} aria-valuemax={9} aria-valuenow={filledCount} className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div className="h-full rounded-full bg-indigo-600 transition-[width] duration-300 motion-reduce:transition-none dark:bg-indigo-400" style={{ width: `${completion}%` }} />
          </div>
        </div>
      </section>

      <nav aria-label="Jump to a form section" className={cn(card, 'p-3 sm:p-4')}>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {GROUP_SECTIONS.map(({ id, label, icon: Icon, tone, fields }, index) => (
            <li key={id} className={cn('min-w-0', !fields && 'col-span-2 sm:col-span-1')}>
              <a
                href={`#${id}`}
                className="flex h-full min-w-0 items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-2.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/10"
              >
                <span className={cn(iconBox, 'h-8 w-8', TONES[tone])}>
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-900 dark:text-white sm:text-sm">{label}</span>
                  {fields && <span className={cn('block text-xs tabular-nums', muted)}>{sectionCounts[index]}/{fields.length} filled</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Guidance banner */}
      <div className="flex items-start gap-3 rounded-[24px] border border-sky-200 bg-sky-50 p-4 dark:border-sky-500/20 dark:bg-sky-500/[0.06]">
        <span className={cn(iconBox, 'mt-0.5 h-8 w-8', TONES.sky)}>
          <Info size={15} />
        </span>
        <div>
          <p className="text-sm font-semibold text-sky-900 dark:text-sky-200">
            Before creating the group
          </p>
          <p className="mt-1 text-sm leading-6 text-sky-800 dark:text-sky-200/80">
            Enter the correct academic year and session so eligible students
            can identify the appropriate submission group. Check the deadline
            before notifying students.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="faculty-group-form grid items-start gap-5">
        <div className="min-w-0 space-y-5">
          {/* Section 1 */}
          <section id="group-information" className={cn(card, 'scroll-mt-28 space-y-5 p-5 sm:p-6')}>
            <SectionHeading
              icon={ClipboardList}
              title="Group information"
              description="Set the title and explain what students need to submit."
              number="01"
              tone="violet"
            />

            <div className="border-t border-neutral-100 dark:border-white/[0.06]" />

            <Field
              label="Group title"
              name="title"
              value={form.title}
              onChange={set('title')}
              placeholder="e.g. Final Year Major Project Submission"
              required
              hintText="Choose a clear title that students can recognize easily."
              icon={Hash}
              tone="violet"
            />

            <TextAreaField
              label="Description and instructions"
              name="description"
              value={form.description}
              onChange={set('description')}
              placeholder="Explain submission requirements, required documents, naming conventions and other instructions..."
              hintText="Mention the expected deliverables, report format and any important submission rules."
              rows={5}
              icon={FileText}
              tone="sky"
            />
          </section>

          {/* Section 2 */}
          <section id="academic-details" className={cn(card, 'scroll-mt-28 space-y-5 p-5 sm:p-6')}>
            <SectionHeading
              icon={GraduationCap}
              title="Academic details"
              description="Define the batch, session, semester and branch for this group."
              number="02"
              tone="emerald"
            />

            <div className="border-t border-neutral-100 dark:border-white/[0.06]" />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="academic_year">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap size={14} className={ICON.emerald} aria-hidden="true" />
                    Academic year
                  </span>
                </label>
                <select
                  id="academic_year"
                  name="academic_year"
                  value={form.academic_year}
                  onChange={set('academic_year')}
                  className={cn(input, 'rounded-full')}
                  required
                >
                  <option value="">Select academic year</option>
                  {ACADEMIC_YEARS.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>

              <Field
                label="Academic session"
                name="session_year"
                value={form.session_year}
                onChange={set('session_year')}
                placeholder="e.g. 2026-27"
                required
                hintText="Enter the same session text used in student profiles, such as 2026-2027."
                icon={CalendarDays}
                tone="amber"
              />

              <div>
                <label className={labelCls} htmlFor="semester">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers size={14} className={ICON.sky} />
                    Semester
                  </span>
                </label>
                <select
                  id="semester"
                  name="semester"
                  value={form.semester}
                  onChange={set('semester')}
                  className={cn(input, 'rounded-full')}
                  required
                >
                  <option value="">Select semester</option>
                  {Array.from({ length: 8 }, (_, index) => (
                    <option key={index + 1} value={String(index + 1)}>
                      Semester {index + 1}
                    </option>
                  ))}
                </select>
                <p className={hint}>Select the semester relevant to this submission.</p>
              </div>

              <div>
                <label className={labelCls} htmlFor="branch">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 size={14} className={ICON.violet} />
                    Branch / Department
                  </span>
                </label>
                <select
                  id="branch"
                  name="branch"
                  value={form.branch}
                  onChange={set('branch')}
                  className={cn(input, 'rounded-full')}
                  required
                >
                  <option value="">{loadingDepartments && !departments.length ? 'Loading departments…' : 'Select department'}</option>
                  {departments.map(({ code, name }) => (
                    <option key={code} value={code}>{name} ({code})</option>
                  ))}
                </select>
                {!loadingDepartments && !departments.length && (
                  <p role="status" className={hint}>
                    {departmentError ? 'Could not load departments.' : 'No active departments are available.'}{' '}
                    <button type="button" onClick={() => reloadDepartments()} className="rounded font-semibold text-indigo-700 underline dark:text-indigo-300">
                      Retry
                    </button>
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section id="group-coordinator" className={cn(card, 'scroll-mt-28 space-y-5 p-5 sm:p-6')}>
            <SectionHeading
              icon={UserRound}
              title="Coordinator details"
              description="Add the faculty member or coordinator responsible for this group."
              number="03"
              tone="sky"
            />

            <div className="border-t border-neutral-100 dark:border-white/[0.06]" />

            <Field
              label="Coordinator name"
              name="coordinator_name"
              value={form.coordinator_name}
              onChange={set('coordinator_name')}
              placeholder="e.g. Prof. Amit Kumar"
              hintText="Optional. Name students should contact for submission queries."
              icon={UserRound}
              tone="sky"
            />
          </section>

          {/* Section 4 */}
          <section id="submission-schedule" className={cn(card, 'scroll-mt-28 space-y-5 p-5 sm:p-6')}>
            <SectionHeading
              icon={CalendarDays}
              title="Submission schedule"
              description="Set when submissions begin and the final submission deadline."
              number="04"
              tone="amber"
            />

            <div className="border-t border-neutral-100 dark:border-white/[0.06]" />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Start date and time"
                name="starts_at"
                type="datetime-local"
                value={form.starts_at}
                onChange={set('starts_at')}
                hintText="Optional. When the submission period begins."
                icon={Clock3}
                tone="sky"
              />

              <Field
                label="Submission deadline"
                name="submission_deadline"
                type="datetime-local"
                value={form.submission_deadline}
                onChange={set('submission_deadline')}
                min={form.starts_at || undefined}
                hintText="Optional. The final date and time for submitting a project."
                icon={CalendarDays}
                tone="amber"
              />
            </div>

            {submissionWindow && (
              <p className={cn('flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium', TONES.sky)} aria-live="polite">
                <Clock3 size={16} aria-hidden="true" />
                {submissionWindow}
              </p>
            )}

            <div className="flex items-start gap-3 rounded-[24px] border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/[0.06]">
              <span className={cn(iconBox, 'mt-0.5 h-8 w-8', TONES.amber)}>
                <Clock3 size={15} />
              </span>
              <div>
                <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                  Review the schedule before publishing
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-800 dark:text-amber-200/80">
                  The deadline is included in the group configuration. Whether
                  late submissions are blocked depends on server-side rules.
                </p>
              </div>
            </div>
          </section>

        </div>

        {/* Section 5: Summary */}
        <section id="group-summary" className={cn(card, 'faculty-group-summary scroll-mt-28 space-y-4 p-5 sm:p-6')}>
          <SectionHeading
            icon={FileText}
            title="Group summary"
            description="Check the main details before creating the group."
            number="05"
            tone="emerald"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <SummaryItem
              icon={ClipboardList}
              label="Group title"
              value={form.title.trim()}
              tone="violet"
            />
            <SummaryItem
              icon={GraduationCap}
              label="Academic year"
              value={form.academic_year.trim()}
              tone="emerald"
            />
            <SummaryItem
              icon={CalendarDays}
              label="Session"
              value={form.session_year.trim()}
              tone="amber"
            />
            <SummaryItem
              icon={Layers}
              label="Semester / Branch"
              value={
                [form.semester ? `Semester ${form.semester}` : '', form.branch]
                  .filter(Boolean)
                  .join(' · ') || ''
              }
              tone="sky"
            />
            <SummaryItem
              icon={UserRound}
              label="Coordinator"
              value={form.coordinator_name.trim()}
              tone="sky"
            />
            <SummaryItem
              icon={Clock3}
              label="Deadline"
              value={
                form.submission_deadline
                  ? new Date(form.submission_deadline).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })
                  : ''
              }
              tone="orange"
            />
          </div>

          <div className="rounded-[24px] border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06]">
            <div className="flex items-start gap-3">
              <span className={cn(iconBox, 'mt-0.5 h-8 w-8', TONES.emerald)}>
                <CheckCircle2 size={15} />
              </span>
              <div>
                <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
                  Student notifications
                </p>
                <p className="mt-1 text-sm leading-6 text-emerald-800 dark:text-emerald-200/80">
                  Matching students will be notified when the group is created.
                  The target group is defined by academic year, session, semester and department.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Sticky actions */}
        <div className={cn(card, 'z-10 p-3 sm:sticky sm:bottom-3 sm:p-4 col-span-full')}>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <Link to="/faculty/groups" className={secondaryButton}>
                <ArrowLeft size={15} />
                Cancel
              </Link>
              <button
                type="button"
                onClick={resetForm}
                disabled={saving || filledCount === 0}
                className={secondaryButton}
              >
                <RotateCcw size={15} />
                Clear
              </button>
            </div>

            <button type="submit" disabled={saving || !departments.length} className={primaryButton}>
              {saving ? (
                <>
                  <Loader2 size={16} aria-hidden="true" className="motion-safe:animate-spin" />
                  Creating group...
                </>
              ) : (
                <>
                  Create group
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}