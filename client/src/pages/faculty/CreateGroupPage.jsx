import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const ArrowLeft = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z" />
  </Icon>
);

const ArrowRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z" />
  </Icon>
);

const Building2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 3h13v6h5v12H3Zm3 3v2h2V6Zm5 0v2h2V6Zm-5 5v2h2v-2Zm5 0v2h2v-2Zm5 1v2h2v-2ZM6 16v2h2v-2Zm5 0v5h2v-5Zm5 0v2h2v-2Z" />
  </Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const ChevronRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M8 3l9 9-9 9-2-2 7-7-7-7Z" />
  </Icon>
);

const ClipboardList = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M9 2h6l1 3h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Zm-1 8v2h8v-2Zm0 4v2h8v-2Zm0 4v1h6v-1Z" /></Icon>
);

const Clock3 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const FileText = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z" /></Icon>
);

const FolderKanban = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);

const Plus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z" />
  </Icon>
);

const GraduationCap = (p) => (
  <Icon {...p}><path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" /></Icon>
);

const Hash = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z" />
  </Icon>
);

const Info = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 8h2v7h-2Zm1-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
  </Icon>
);

const Layers = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const RotateCcw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z" /></Icon>
);

const UserRound = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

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
      <rect width="48" height="48" rx="14" fill="#52525b" />
      {/* stacked layers = modules of a project */}
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#e4e4e7" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#d4d4d8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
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
    padding-block-start: 0.35rem;
    container: faculty-group / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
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
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-800 sm:rounded-[22px]';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox = 'flex shrink-0 items-center justify-center rounded-full';

const TONES = {
  sky: 'bg-zinc-100 text-sky-700 dark:bg-zinc-700 dark:text-sky-300',
  emerald: 'bg-zinc-100 text-emerald-700 dark:bg-zinc-700 dark:text-emerald-300',
  amber: 'bg-zinc-100 text-amber-700 dark:bg-zinc-700 dark:text-amber-300',
  violet: 'bg-zinc-100 text-violet-700 dark:bg-zinc-700 dark:text-violet-300',
  orange: 'bg-zinc-100 text-orange-700 dark:bg-zinc-700 dark:text-orange-300',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-violet-600 dark:text-violet-300',
  orange: 'text-orange-600 dark:text-orange-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-zinc-200 px-6 text-sm font-semibold text-zinc-900 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:opacity-50 dark:border-white/10 dark:bg-transparent dark:text-zinc-300 ';

const input =
  'w-full min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20';

const labelCls =
  'mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300';

const hint = 'mt-1.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400';

function SectionHeading({ icon: Icon, title, description, number, tone = 'violet' }) {
  return (
    <div className="flex items-start gap-3">
      <div className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            {title}
          </h2>
          {number && (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500 dark:bg-white/[0.06] dark:text-zinc-400">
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
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
      <div className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className={cn('text-xs', muted)}>{itemLabel}</p>
        <p className="mt-1 break-words text-sm font-medium text-zinc-900 dark:text-white">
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

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '';
  const localTime = date.getTime() - date.getTimezoneOffset() * 60_000;
  return new Date(localTime).toISOString().slice(0, 16);
}

export default function CreateGroupPage() {
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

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
  const location = useLocation();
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

  const [assistantDraft, setAssistantDraft] = useState(null);
  const groupFormRef = useRef(null);
  const submittedDraftRef = useRef(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    const draft = location.state?.assistantGroupDraft;
    if (!draft) return;

    setAssistantDraft(draft);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!assistantDraft || loadingDepartments) return;

    const branch = departments.find(({ code }) =>
      code.toLowerCase() === assistantDraft.branch?.trim().toLowerCase(),
    )?.code ?? '';
    const filledForm = {
      title: assistantDraft.title ?? '',
      description: assistantDraft.description ?? '',
      academic_year: assistantDraft.academic_year ?? '',
      session_year: assistantDraft.session_year ?? '',
      semester: assistantDraft.semester ?? '',
      branch,
      coordinator_name: assistantDraft.coordinator_name ?? '',
      starts_at: toLocalDateTimeInput(assistantDraft.starts_at),
      submission_deadline: toLocalDateTimeInput(assistantDraft.submission_deadline),
    };

    setForm(filledForm);
    setAssistantDraft(null);

    if (!branch || departmentError) {
      toast.error('Select an active branch to submit this draft.');
      return;
    }

    submittedDraftRef.current = filledForm;
  }, [assistantDraft, departments, departmentError, loadingDepartments]);

  useEffect(() => {
    if (submittedDraftRef.current !== form) return;

    submittedDraftRef.current = null;
    groupFormRef.current?.requestSubmit();
  }, [form]);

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
    if (submittingRef.current) return;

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

    submittingRef.current = true;
    setSaving(true);

    try {
      const response = await api.createGroup(payload);

      if (!response?.group?.id) {
        throw new Error('Group was created, but its ID was not returned');
      }

      toast.success('Group created successfully. Matching students notified.');
      navigate(`/faculty/groups/${response.group.id}`);
    } catch (error) {
      toast.error(error.message || 'Failed to create group. Check Groups before retrying.');
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  };

  const submissionWindow = formatSubmissionWindow(form.starts_at, form.submission_deadline);
  const completion = Math.round((filledCount / 9) * 100);

  return (
    <div ref={pageRef} className="faculty-create-group w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <header className={cn(card, 'flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-4')}>
        <Link to="/faculty" className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500">
          <BrandMark size={36} />
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-zinc-950 dark:text-white">ResearchFlow</span>
            <span className={cn('block text-xs', muted)}>Faculty workspace</span>
          </span>
        </Link>
        <span aria-hidden="true" className="hidden h-8 w-px bg-zinc-200 dark:bg-white/10 lg:block" />
        <nav aria-label="Breadcrumb" className="hidden min-w-0 lg:block lg:flex-1">
          <ol className="flex flex-wrap items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 sm:text-sm">
            <li>
              <Link to="/faculty" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-2 focus-visible:ring-2 focus-visible:ring-zinc-500 ">
                <GraduationCap size={15} aria-hidden="true" />
                Faculty
              </Link>
            </li>
            <li className="flex items-center">
              <ChevronRight size={14} aria-hidden="true" className="text-zinc-400" />
              <Link to="/faculty/groups" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-2 focus-visible:ring-2 focus-visible:ring-zinc-500 ">
                <FolderKanban size={15} aria-hidden="true" />
                Submission groups
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight size={14} aria-hidden="true" className="text-zinc-400" />
              <span aria-current="page" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-zinc-50 px-2.5 font-semibold text-zinc-700 dark:bg-zinc-500/15 dark:text-zinc-200">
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
          <div className={cn(iconBox, 'h-11 w-11 rounded-full sm:h-14 sm:w-14', TONES.violet)}>
            <FolderKanban size={23} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">Create submission group</h1>
            <p className={cn('mt-1.5 text-sm leading-6', muted)}>
              Configure the academic batch, timeline and instructions for project submissions.
            </p>
          </div>
        </div>
        <div className="w-full min-w-0 rounded-2xl bg-zinc-50 p-3 dark:bg-white/[0.04] sm:w-56">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium">
            <span className={muted}>{filledCount} of 9 fields filled</span>
            <span className="tabular-nums text-zinc-700 dark:text-zinc-300">{completion}%</span>
          </div>
          <div role="progressbar" aria-label="Fields filled" aria-valuemin={0} aria-valuemax={9} aria-valuenow={filledCount} className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
            <div className="h-full rounded-full bg-zinc-600 transition-[width] duration-300 motion-reduce:transition-none dark:bg-zinc-400" style={{ width: `${completion}%` }} />
          </div>
        </div>
      </section>

      <nav aria-label="Jump to a form section" className={cn(card, 'p-3 sm:p-4')}>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {GROUP_SECTIONS.map(({ id, label, icon: Icon, tone, fields }, index) => (
            <li key={id} className={cn('min-w-0', !fields && 'col-span-2 sm:col-span-1')}>
              <a
                href={`#${id}`}
                className="flex h-full min-w-0 items-center gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:border-white/10 dark:bg-white/[0.03] "
              >
                <span className={cn(iconBox, 'h-8 w-8', TONES[tone])}>
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-zinc-900 dark:text-white sm:text-sm">{label}</span>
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

      <form ref={groupFormRef} onSubmit={submit} className="faculty-group-form grid items-start gap-5">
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

            <div className="border-t border-zinc-100 dark:border-white/[0.06]" />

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

            <div className="border-t border-zinc-100 dark:border-white/[0.06]" />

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
                    <button type="button" onClick={() => reloadDepartments()} className="rounded font-semibold text-zinc-700 underline dark:text-zinc-300">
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

            <div className="border-t border-zinc-100 dark:border-white/[0.06]" />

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

            <div className="border-t border-zinc-100 dark:border-white/[0.06]" />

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