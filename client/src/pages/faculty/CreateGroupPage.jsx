import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

/* -------------------------------------------------------
   Solid Geometric Icons
------------------------------------------------------- */

function Icon({ children, size = 16, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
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
  <Icon {...p}>
    <path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" />
  </Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" />
  </Icon>
);

const ClipboardList = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 2h6l1 3h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Zm-1 8v2h8v-2Zm0 4v2h8v-2Zm0 4v1h6v-1Z" />
  </Icon>
);

const Clock3 = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" />
  </Icon>
);

const FileText = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z" />
  </Icon>
);

const FolderKanban = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" />
  </Icon>
);

const GraduationCap = (p) => (
  <Icon {...p}>
    <path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" />
  </Icon>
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
  <Icon {...p}>
    <path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" />
  </Icon>
);

const UserRound = (p) => (
  <Icon {...p}>
    <path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" />
  </Icon>
);

const Users = (p) => (
  <Icon {...p}>
    <path d="M9 3.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm7.25 1.5a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5ZM2 18.25c0-3.05 3.02-5.25 7-5.25s7 2.2 7 5.25v.5c0 .69-.56 1.25-1.25 1.25h-11.5C2.56 20 2 19.44 2 18.75v-.5Zm15.4-4.75c2.75.34 4.6 2.13 4.6 4.6v.65c0 .69-.56 1.25-1.25 1.25h-3.1c.22-.45.35-.96.35-1.5v-.5c0-1.76-.88-3.34-2.32-4.38.55-.1 1.13-.14 1.72-.12Z" />
  </Icon>
);

/* -------------------------------------------------------
   Design System & Alignment Overrides
------------------------------------------------------- */

const fullWidthStyles = `
  :where(main, [role="main"]):has(.faculty-create-group),
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-create-group),
  :where(div, section, article):has(> .faculty-create-group) {
    min-inline-size: 0;
    max-inline-size: none !important;
    padding-block-start: 0 !important;
    margin-block-start: 0 !important;
  }

  .faculty-create-group {
    padding-block-start: 0;
    container: faculty-group / inline-size;
    padding-inline: clamp(0.25rem, 1%, 1rem);
  }

  .faculty-group-form {
    grid-template-columns: minmax(0, 1fr);
  }

  @container faculty-group (min-width: 58rem) {
    .faculty-group-form {
      grid-template-columns: minmax(0, 1.8fr) minmax(22rem, 1fr);
    }
    .faculty-group-summary {
      position: sticky;
      top: 5.25rem;
      max-height: calc(100dvh - 6rem);
      overflow-y: auto;
    }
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

function formatReadableDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (!Number.isFinite(d.getTime())) return null;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/* Academic Session Formatter matching Student ProfilePage ("23-27" / "2023-27" / "2023-2027" -> "2023-27") */
function formatSessionShort(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  const nums = trimmed.match(/\d{2,4}/g);
  if (nums && nums.length >= 2) {
    const startYear = nums[0].length === 2 ? `20${nums[0]}` : nums[0];
    const endTwoDigit = nums[1].slice(-2);
    return `${startYear}-${endTwoDigit}`;
  }
  return trimmed;
}

/* Canonical session key so "23-27", "2023-27", "2023 to 2027", and "2023-2027" all match identically */
function canonicalSessionKey(raw) {
  const trimmed = String(raw || '').trim().toLowerCase();
  if (!trimmed) return '';
  const nums = trimmed.match(/\d{2,4}/g);
  if (nums && nums.length >= 2) {
    const startYear = nums[0].length === 2 ? `20${nums[0]}` : nums[0];
    const endYear = nums[1].length === 2 ? `20${nums[1]}` : nums[1];
    return `${startYear}-${endYear}`;
  }
  return trimmed.replace(/\s+/g, '');
}

const card =
  'min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[34px]';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox = 'flex shrink-0 items-center justify-center rounded-full';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/70 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20',
  violet: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/70 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/20',
  orange: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200/70 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/20',
  neutral: 'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-white/[0.06] dark:text-zinc-300 dark:ring-white/10',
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
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#3D5875] px-5 text-xs font-semibold text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#4B6582] dark:text-white sm:min-h-11 sm:px-6 sm:text-sm';

const secondaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 sm:text-sm';

const input =
  'w-full min-w-0 rounded-[22px] border border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700/80 dark:bg-zinc-800/70 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-white/40 dark:focus:bg-zinc-800 dark:focus:ring-0';

const labelCls =
  'mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300';

const hint = 'mt-1.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400';

function SectionHeading({ icon: IconComp, title, description, number, tone = 'violet' }) {
  return (
    <div className="flex items-start gap-3">
      <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', TONES[tone])}>
        <IconComp size={17} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white sm:text-base">
            {title}
          </h2>
          {number && (
            <span className="hidden rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300 lg:inline-flex">
              STEP {number}
            </span>
          )}
        </div>
        {description && (
          <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
            {description}
          </p>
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
  onBlur,
  placeholder,
  required = false,
  type = 'text',
  hintText,
  min,
  max,
  step,
  list,
  icon: IconComp,
  tone = 'neutral',
}) {
  return (
    <div className="min-w-0">
      <label className={labelCls} htmlFor={name}>
        <span className="inline-flex items-center gap-1.5">
          {IconComp ? <IconComp size={14} aria-hidden="true" className={ICON[String(value ?? "").trim() ? tone : "neutral"]} /> : null}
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
        onBlur={onBlur}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        list={list}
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
  icon: IconComp,
  tone = 'neutral',
}) {
  return (
    <div>
      <label className={labelCls} htmlFor={name}>
        <span className="inline-flex items-center gap-1.5">
          {IconComp ? <IconComp size={14} aria-hidden="true" className={ICON[String(value ?? "").trim() ? tone : "neutral"]} /> : null}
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

function SummaryItem({ icon: IconComp, label: itemLabel, value, tone = 'neutral', filled = Boolean(value), fallback = 'Not specified' }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 shrink-0 items-center gap-2.5">
        <IconComp size={17} className={filled ? ICON[tone] : 'text-zinc-400 dark:text-zinc-500'} />
        <span className="text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">{itemLabel}</span>
      </div>
      <p className={cn('min-w-0 break-words text-right text-xs sm:text-sm', filled ? 'font-semibold text-zinc-900 dark:text-white' : 'font-normal text-zinc-400 dark:text-zinc-500')}>
        {value || fallback}
      </p>
    </div>
  );
}

/* Matches ProfilePage ACADEMIC_YEAR_OPTIONS; 4th Year and Final Year are unified */
const ACADEMIC_YEAR_OPTIONS = [
  { value: '1st Year', label: '1st Year' },
  { value: '2nd Year', label: '2nd Year' },
  { value: '3rd Year', label: '3rd Year' },
  { value: '4th Year', label: '4th Year (Final Year)' },
];

const VALID_ACADEMIC_VALUES = ACADEMIC_YEAR_OPTIONS.map((o) => o.value);
const SEMESTER_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8'];

const DEFAULT_SESSIONS = [
  '2022-26',
  '2023-27',
  '2024-28',
  '2025-29',
  '2026-30',
];

function normalizeSemester(v) {
  const m = String(v || '').match(/([1-8])/);
  return m ? m[1] : String(v || '').trim();
}

/* Treat 4th Year and Final Year as the exact same batch (matching ProfilePage options) */
function normalizeYear(v) {
  const s = String(v || '').trim().toLowerCase();
  if (!s) return '';
  if (s.startsWith('1') || s.includes('first')) return '1st year';
  if (s.startsWith('2') || s.includes('second')) return '2nd year';
  if (s.startsWith('3') || s.includes('third')) return '3rd year';
  if (s.startsWith('4') || s.includes('fourth') || s.includes('final')) return '4th year';
  return s;
}

/* Branch code match against ProfilePage `branch` (stored via researchflow_active_department_options code) */
function matchesBranch(profileBranch, selectedCode, selectedName) {
  const pb = String(profileBranch || '').trim().toUpperCase();
  if (!pb) return false;
  const code = String(selectedCode || '').trim().toUpperCase();
  const name = String(selectedName || '').trim().toUpperCase();
  return pb === code || (name && pb === name);
}

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

async function loadStudentAcademicProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, registration_number, roll_number, academic_year, semester, session_year, branch, role')
    .eq('role', 'student');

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
    refetchOnWindowFocus: false,
    retry: false,
  });

  const {
    data: studentProfiles = [],
    isFetching: loadingProfiles,
  } = useQuery({
    queryKey: ['researchflow-student-academic-profiles'],
    queryFn: loadStudentAcademicProfiles,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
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

  const [form, setForm] = useState(emptyForm);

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

    const branch =
      departments.find(
        ({ code, name }) =>
          code?.trim().toUpperCase() === assistantDraft.branch?.trim().toUpperCase() ||
          name?.trim().toUpperCase() === assistantDraft.branch?.trim().toUpperCase(),
      )?.code ?? '';

    const normalizedYear =
      ACADEMIC_YEAR_OPTIONS.find(
        (opt) => normalizeYear(opt.value) === normalizeYear(assistantDraft.academic_year),
      )?.value ?? '';

    const filledForm = {
      title: assistantDraft.title ?? '',
      description: assistantDraft.description ?? '',
      academic_year: normalizedYear,
      session_year: formatSessionShort(assistantDraft.session_year ?? ''),
      semester: normalizeSemester(assistantDraft.semester),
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
    const val = event.target.value;
    setForm((previous) => {
      if (key === 'academic_year' && !previous.semester) {
        const defaultSemMap = {
          '1st Year': '1',
          '2nd Year': '3',
          '3rd Year': '5',
          '4th Year': '7',
        };
        return {
          ...previous,
          academic_year: val,
          semester: defaultSemMap[val] || previous.semester,
        };
      }
      return {
        ...previous,
        [key]: val,
      };
    });
  };

  const handleSessionBlur = () => {
    if (!form.session_year.trim()) return;
    const formatted = formatSessionShort(form.session_year);
    if (formatted !== form.session_year) {
      setForm((prev) => ({ ...prev, session_year: formatted }));
    }
  };

  /* Session suggestions directly from existing student profiles + standard sessions */
  const sessionOptions = useMemo(() => {
    const setVals = new Set(DEFAULT_SESSIONS);
    studentProfiles.forEach((p) => {
      if (p.session_year && String(p.session_year).trim()) {
        setVals.add(formatSessionShort(p.session_year));
      }
    });
    return Array.from(setVals).sort();
  }, [studentProfiles]);

  const selectedDepartment = useMemo(
    () =>
      departments.find(
        (d) => d.code?.trim().toUpperCase() === form.branch?.trim().toUpperCase(),
      ),
    [departments, form.branch],
  );

  /* Exact 4-Field Student Profile Match (same schema as ProfilePage.jsx) */
  const hasAllAcademicCriteria = Boolean(
    form.academic_year.trim() &&
      form.session_year.trim() &&
      form.semester.trim() &&
      form.branch.trim(),
  );

  const matchingStudents = useMemo(() => {
    if (!hasAllAcademicCriteria) return [];

    const targetYear = normalizeYear(form.academic_year);
    const targetSession = canonicalSessionKey(form.session_year);
    const targetSem = normalizeSemester(form.semester);

    return studentProfiles.filter((student) => {
      const sYear = normalizeYear(student.academic_year);
      const sSession = canonicalSessionKey(student.session_year);
      const sSem = normalizeSemester(student.semester);
      const sBranch = student.branch;

      if (!sYear || !sSession || !sSem || !sBranch) return false;

      return (
        sYear === targetYear &&
        sSession === targetSession &&
        sSem === targetSem &&
        matchesBranch(sBranch, form.branch, selectedDepartment?.name)
      );
    });
  }, [
    hasAllAcademicCriteria,
    studentProfiles,
    form.academic_year,
    form.session_year,
    form.semester,
    form.branch,
    selectedDepartment,
  ]);

  /* Readiness check for Review Summary "Ready" status */
  const hasValidSchedule =
    !form.starts_at ||
    !form.submission_deadline ||
    new Date(form.submission_deadline) >= new Date(form.starts_at);

  const isFormReady = Boolean(
    form.title.trim() &&
      VALID_ACADEMIC_VALUES.includes(form.academic_year) &&
      form.session_year.trim() &&
      SEMESTER_OPTIONS.includes(form.semester) &&
      departments.some(({ code }) => code === form.branch) &&
      hasValidSchedule,
  );

  const sectionCounts = GROUP_SECTIONS.map(
    ({ fields }) => fields?.filter((field) => form[field].trim()).length ?? 0,
  );
  const filledCount = sectionCounts.reduce((sum, count) => sum + count, 0);

  const refreshPage = () => {
    if (saving) return;
    const hasUnsavedFields = Object.values(form).some(Boolean);
    if (hasUnsavedFields && !window.confirm('Refresh this page and discard the unsaved form changes?')) return;
    window.location.reload();
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const formattedSession = formatSessionShort(form.session_year);
    if (formattedSession !== form.session_year) {
      setForm((prev) => ({ ...prev, session_year: formattedSession }));
    }

    if (!form.title.trim()) {
      toast.error('Please enter a group title');
      return;
    }

    if (!VALID_ACADEMIC_VALUES.includes(form.academic_year)) {
      toast.error('Select a valid academic year.');
      return;
    }

    if (!formattedSession) {
      toast.error('Enter an academic session (e.g. 2023-27).');
      return;
    }

    if (!SEMESTER_OPTIONS.includes(form.semester)) {
      toast.error('Select semester.');
      return;
    }

    if (!departments.some(({ code }) => code === form.branch)) {
      toast.error('Select an active branch / department.');
      return;
    }

    if (!hasValidSchedule) {
      toast.error('Submission deadline cannot be before the start date');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      academic_year: form.academic_year.trim(),
      academic_year_aliases:
        form.academic_year === '4th Year' ? ['4th Year', 'Final Year'] : [form.academic_year.trim()],
      session_year: formattedSession,
      semester: form.semester.trim(),
      branch: form.branch.trim(),
      branch_name: selectedDepartment?.name || null,
      coordinator_name: form.coordinator_name.trim() || null,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      submission_deadline: form.submission_deadline
        ? new Date(form.submission_deadline).toISOString()
        : null,
      target_student_ids: matchingStudents.map((s) => s.id),
      strict_profile_match: true,
    };

    submittingRef.current = true;
    setSaving(true);

    try {
      const response = await api.createGroup(payload);

      if (!response?.group?.id) {
        throw new Error('Group was created, but its ID was not returned');
      }

      toast.success(
        matchingStudents.length > 0
          ? `Group created for ${form.branch} (Sem ${form.semester}) · ${matchingStudents.length} student(s) matched.`
          : `Group created for ${form.branch} (Sem ${form.semester}).`,
      );
      navigate(`/faculty/groups/${response.group.id}`);
    } catch (error) {
      toast.error(error.message || 'Failed to create group. Check Groups before retrying.');
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  };

  const submissionWindow = formatSubmissionWindow(form.starts_at, form.submission_deadline);
  const selectedYearLabel =
    ACADEMIC_YEAR_OPTIONS.find((o) => o.value === form.academic_year)?.label || form.academic_year;

  return (
    <div ref={pageRef} className="faculty-create-group w-full min-w-0 space-y-3 pb-8 sm:space-y-4">
      <style>{fullWidthStyles}</style>

      {/* Faculty Workspace Breadcrumb — Laptop/Desktop Only */}
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title="Create group" icon={FolderKanban} />
      </div>

      {/* Hero Header Card */}
      <section className={cn(card, 'flex flex-col gap-3.5 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-5')}>
        <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
          <div className={cn(iconBox, 'h-10 w-10 sm:h-12 sm:w-12', TONES.violet)}>
            <FolderKanban size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
              Create submission group
            </h1>
            <p className={cn('mt-0.5 hidden text-sm leading-5 sm:block', muted)}>
              Set batch details, branch eligibility, and submission schedule for students.
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-2.5 sm:w-auto sm:shrink-0">
          <Link to="/faculty/groups" className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to groups</span>
          </Link>
          <button
            type="button"
            onClick={refreshPage}
            disabled={saving}
            className={cn(secondaryButton, 'flex-1 sm:flex-none')}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Quick Section Jump Pills — Laptop/Desktop Only */}
      <nav aria-label="Jump to a form section" className={cn(card, 'hidden overflow-hidden lg:block')}>
        <ul className="grid grid-cols-5 divide-x divide-zinc-100 dark:divide-zinc-800">
          {GROUP_SECTIONS.map(({ id, label, icon: IconComp, tone, fields }, index) => (
            <li key={id} className="min-w-0">
              <a
                href={`#${id}`}
                className="flex h-full min-w-0 items-center gap-2.5 px-4 py-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-500"
              >
                <span className={cn('flex shrink-0 items-center justify-center', ICON[(fields ? sectionCounts[index] > 0 : isFormReady) ? tone : 'neutral'])}>
                  <IconComp size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-zinc-900 dark:text-white">
                    {label}
                  </span>
                  {fields ? (
                    <span className={cn('block text-[11px] tabular-nums', muted)}>
                      {sectionCounts[index]}/{fields.length} filled
                    </span>
                  ) : (
                    <span className={cn('block text-[11px]', muted)}>
                      {isFormReady ? 'Ready' : 'Live preview'}
                    </span>
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Batch & Branch Eligibility Notice — Laptop/Desktop Only */}
      <div className="hidden items-start gap-3.5 rounded-[28px] border border-sky-200/90 bg-sky-50/80 p-4 dark:border-sky-500/20 dark:bg-sky-500/[0.06] lg:flex">
        <span className={cn(iconBox, 'mt-0.5 h-8 w-8', TONES.sky)}>
          <Info size={15} />
        </span>
        <div>
          <p className="text-sm font-semibold text-sky-950 dark:text-sky-200">
            Batch &amp; Branch Eligibility
          </p>
          <p className="mt-0.5 text-sm leading-6 text-sky-800 dark:text-sky-200/80">
            Select the target <strong>Academic Year</strong>, <strong>Academic Session</strong>, <strong>Semester</strong>, and <strong>Branch</strong> so the group is visible only to students matching those exact profile details (4th Year and Final Year are matched together).
          </p>
        </div>
      </div>

      {/* Main 2-Column Form + Sticky Review Summary */}
      <form ref={groupFormRef} onSubmit={submit} className="faculty-group-form grid items-start gap-4 sm:gap-5">
        <div className="min-w-0 space-y-4 sm:space-y-5">
          {/* Section 01: Group Information */}
          <section id="group-information" className={cn(card, 'scroll-mt-24 space-y-4 p-4 sm:space-y-5 sm:p-6')}>
            <SectionHeading
              icon={ClipboardList}
              title="Group details"
              description="Set the title and instructions for student submissions."
              number="01"
              tone="violet"
            />

            <div className="border-t border-zinc-100 dark:border-zinc-800" />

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
              rows={4}
              icon={FileText}
              tone="sky"
            />
          </section>

          {/* Section 02: Academic Details (Linked to Student ProfilePage schema) */}
          <section id="academic-details" className={cn(card, 'scroll-mt-24 space-y-4 p-4 sm:space-y-5 sm:p-6')}>
            <SectionHeading
              icon={GraduationCap}
              title="Academic details"
              description="Select the batch, session, semester, and branch."
              number="02"
              tone="emerald"
            />

            <div className="border-t border-zinc-100 dark:border-zinc-800" />

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div>
                <label className={labelCls} htmlFor="academic_year">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap size={14} className={ICON[form.academic_year ? "emerald" : "neutral"]} aria-hidden="true" />
                    Academic year
                  </span>
                  <span className="ml-1 text-red-500">*</span>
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
                  {ACADEMIC_YEAR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className={hint}>4th Year and Final Year match the same student batch.</p>
              </div>

              <div>
                <Field
                  label="Academic session"
                  name="session_year"
                  value={form.session_year}
                  onChange={set('session_year')}
                  onBlur={handleSessionBlur}
                  placeholder="e.g. 2023-27 or 2026-27"
                  list="session-year-options"
                  required
                  hintText="Matches student profile session (e.g. 2023-27)."
                  icon={CalendarDays}
                  tone="amber"
                />
                <datalist id="session-year-options">
                  {sessionOptions.map((sess) => (
                    <option key={sess} value={sess} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className={labelCls} htmlFor="semester">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers size={14} className={ICON[form.semester ? "sky" : "neutral"]} />
                    Semester
                  </span>
                  <span className="ml-1 text-red-500">*</span>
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
                  {SEMESTER_OPTIONS.map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
                <p className={hint}>Select semester.</p>
              </div>

              <div>
                <label className={labelCls} htmlFor="branch">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 size={14} className={ICON[form.branch ? "violet" : "neutral"]} />
                    Branch / Department
                  </span>
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <select
                  id="branch"
                  name="branch"
                  value={form.branch}
                  onChange={set('branch')}
                  className={cn(input, 'rounded-full')}
                  required
                >
                  <option value="">
                    {loadingDepartments && !departments.length
                      ? 'Loading branches…'
                      : 'Select branch'}
                  </option>
                  {departments.map(({ code, name }) => (
                    <option key={code} value={code}>
                      {name} ({code})
                    </option>
                  ))}
                </select>
                <p className={hint}>Only students from this branch will see this group.</p>
                {!loadingDepartments && !departments.length && (
                  <p role="status" className={hint}>
                    {departmentError ? 'Could not load branches.' : 'No active branches are available.'}{' '}
                    <button
                      type="button"
                      onClick={() => reloadDepartments()}
                      className="rounded font-semibold text-zinc-900 underline dark:text-white"
                    >
                      Retry
                    </button>
                  </p>
                )}
              </div>
            </div>

            {/* Live Student Profile Match Preview */}
            {hasAllAcademicCriteria && (
              <div
                className={cn(
                  'rounded-2xl border p-3.5 sm:p-4',
                  matchingStudents.length > 0
                    ? 'border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06]'
                    : 'border-amber-200/80 bg-amber-50/70 dark:border-amber-500/20 dark:bg-amber-500/[0.06]',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        iconBox,
                        'h-8 w-8',
                        matchingStudents.length > 0 ? TONES.emerald : TONES.amber,
                      )}
                    >
                      <Users size={15} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-white sm:text-sm">
                        {loadingProfiles
                          ? 'Checking matching student profiles…'
                          : `${matchingStudents.length} eligible student(s) matched`}
                      </p>
                      <p className={cn('text-xs', muted)}>
                        {selectedDepartment ? `${selectedDepartment.name} (${form.branch})` : form.branch} · {selectedYearLabel} · Session {formatSessionShort(form.session_year)} · Sem {form.semester}
                      </p>
                    </div>
                  </div>
                </div>

                {matchingStudents.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {matchingStudents.slice(0, 8).map((st) => (
                      <span
                        key={st.id}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-white/10"
                      >
                        {st.full_name || 'Student'}
                        {st.registration_number ? ` (${st.registration_number})` : ''}
                        {st.roll_number ? ` · Roll ${st.roll_number}` : ''}
                      </span>
                    ))}
                    {matchingStudents.length > 8 && (
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
                        +{matchingStudents.length - 8} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Section 03: Coordinator Details */}
          <section id="group-coordinator" className={cn(card, 'scroll-mt-24 space-y-4 p-4 sm:space-y-5 sm:p-6')}>
            <SectionHeading
              icon={UserRound}
              title="Coordinator details"
              description="Add the faculty coordinator overseeing evaluations for this group."
              number="03"
              tone="sky"
            />

            <div className="border-t border-zinc-100 dark:border-zinc-800" />

            <Field
              label="Coordinator name"
              name="coordinator_name"
              value={form.coordinator_name}
              onChange={set('coordinator_name')}
              placeholder="e.g. Prof. R. K. Sharma"
              hintText="Optional — displayed to students on the submission group card."
              icon={UserRound}
              tone="sky"
            />
          </section>

          {/* Section 04: Submission Schedule */}
          <section id="submission-schedule" className={cn(card, 'scroll-mt-24 space-y-4 p-4 sm:space-y-5 sm:p-6')}>
            <SectionHeading
              icon={CalendarDays}
              title="Submission schedule"
              description="Set when submissions open and the final cutoff date and time."
              number="04"
              tone="amber"
            />

            <div className="border-t border-zinc-100 dark:border-zinc-800" />

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field
                label="Starts at"
                name="starts_at"
                type="datetime-local"
                value={form.starts_at}
                onChange={set('starts_at')}
                hintText="Leave blank to allow submissions immediately."
                icon={Clock3}
                tone="emerald"
              />

              <Field
                label="Submission deadline"
                name="submission_deadline"
                type="datetime-local"
                value={form.submission_deadline}
                onChange={set('submission_deadline')}
                min={form.starts_at || undefined}
                hintText="Students will see a countdown up to this deadline."
                icon={CalendarDays}
                tone="amber"
              />
            </div>

            {submissionWindow && (
              <div
                className={cn(
                  'flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs font-medium',
                  submissionWindow.startsWith('Deadline is before')
                    ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300'
                    : 'border-amber-200/80 bg-amber-50/70 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200',
                )}
              >
                <Clock3 size={14} className="shrink-0" />
                <span>{submissionWindow}</span>
              </div>
            )}
          </section>

          {/* Bottom Form Action Bar */}
          <div className={cn(card, 'flex items-center justify-end gap-2.5 p-3.5 sm:p-5')}>
            <Link to="/faculty/groups" className={cn(secondaryButton, 'flex-1 sm:flex-none')}>
              Cancel
            </Link>
            <button type="submit" disabled={saving} className={cn(primaryButton, 'flex-1 sm:flex-none')}>
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  <span>Creating…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span className="sm:hidden">Create group</span>
                  <span className="hidden sm:inline">Create submission group</span>
                  <ArrowRight size={15} aria-hidden="true" className="hidden sm:inline" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sticky Live Review Summary Sidebar — Laptop/Desktop Only */}
        <aside
          id="group-summary"
          aria-label="Review summary"
          className={cn(card, 'faculty-group-summary scroll-mt-24 space-y-4 p-4 sm:p-5')}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className={cn(iconBox, 'h-9 w-9', TONES.violet)}>
                <FileText size={16} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-zinc-950 dark:text-white">Review summary</h2>
                <p className={cn('text-xs', muted)}>Live preview before creating</p>
              </div>
            </div>
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-white/[0.07] dark:text-zinc-300">
              {filledCount}/9
            </span>
          </div>
          <div role="progressbar" aria-label="Form completion" aria-valuemin={0} aria-valuemax={9} aria-valuenow={filledCount} className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-[#3D5875] transition-all duration-300" style={{ width: `${filledCount / 9 * 100}%` }} />
          </div>

          <div className="border-t border-zinc-100 dark:border-zinc-800" />

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            <SummaryItem
              icon={Hash}
              label="Group title"
              value={form.title.trim()}
              tone="violet"
            />
            <SummaryItem icon={FileText} label="Instructions" value={form.description.trim()} tone="sky" />
            <SummaryItem icon={GraduationCap} label="Academic year" value={selectedYearLabel} tone="violet" />
            <SummaryItem icon={CalendarDays} label="Session year" value={formatSessionShort(form.session_year)} tone="sky" />
            <SummaryItem icon={Building2} label="Branch" value={selectedDepartment ? `${selectedDepartment.name} (${selectedDepartment.code})` : form.branch} tone="sky" />
            <SummaryItem icon={Layers} label="Semester" value={form.semester ? `Semester ${form.semester}` : ''} tone="violet" />
            <SummaryItem
              icon={Users}
              label="Eligible students" filled={hasAllAcademicCriteria && !loadingProfiles}
              value={
                hasAllAcademicCriteria
                  ? (loadingProfiles ? 'Checking…' : `${matchingStudents.length} student(s) matched`)
                  : 'Not specified'
              }
              tone="emerald"
            />
            <SummaryItem
              icon={UserRound}
              label="Coordinator"
              value={form.coordinator_name.trim()}
              tone="sky"
            />
            <SummaryItem
              icon={Clock3}
              label="Opens at"
              value={formatReadableDate(form.starts_at)} fallback="Immediately upon creation"
              tone="emerald"
            />
            <SummaryItem
              icon={CalendarDays}
              label="Deadline"
              value={formatReadableDate(form.submission_deadline)} fallback="No deadline"
              tone="amber"
            />
          </div>

          <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
            {isFormReady ? (
              <div className="flex items-center justify-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Ready</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 rounded-full border border-zinc-200/90 bg-zinc-50 px-4 py-2.5 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-white/[0.03] dark:text-zinc-400">
                <span>Fill required fields to mark Ready</span>
              </div>
            )}
          </div>
        </aside>
      </form>
    </div>
  );
}