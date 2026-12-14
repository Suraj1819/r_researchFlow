import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { useAuth } from '../../features/auth/AuthContext';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';
import { BrandMark } from './ResearchFlowAuthFrame';

function solidIcon(glyph) {
  return function AuthIcon({ size = 16, className }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
        {glyph}
      </svg>
    );
  };
}

const ArrowLeft = solidIcon(<>
  <g transform="translate(24 0) scale(-1 1)"><path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" /></g>
</>);
const ArrowRight = solidIcon(<>
  <path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" />
</>);
const Check = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" />
</>);
const ClipboardCheck = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M5.25 3.25A2.75 2.75 0 0 0 2.5 6v12a2.75 2.75 0 0 0 2.75 2.75h13.5A2.75 2.75 0 0 0 21.5 18V6a2.75 2.75 0 0 0-2.75-2.75H5.25Zm5.28 5.22a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Zm-2.22 4.62a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Z" />
</>);
const Eye = solidIcon(<>
  <path fillRule="evenodd" d="M12 4.5C6.7 4.5 3 8.2 1 12c2 3.8 5.7 7.5 11 7.5S21 15.8 23 12c-2-3.8-5.7-7.5-11-7.5Zm0 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
</>);
const EyeOff = solidIcon(<>
  <path d="M3 2 22 21l-1.5 1.5-4-4A11 11 0 0 1 12 19.5C6.7 19.5 3 15.8 1 12a17 17 0 0 1 4.1-5.1L1.5 3.5 3 2Zm5.3 8.1A4.5 4.5 0 0 0 14 15.8l-1.6-1.6a2.5 2.5 0 0 1-2.5-2.5l-1.6-1.6ZM12 4.5c5.3 0 9 3.7 11 7.5a16 16 0 0 1-3.1 4.2l-3.4-3.4A4.5 4.5 0 0 0 11.2 7.5L8.6 5A11 11 0 0 1 12 4.5Z" />
</>);
const FolderKanban = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" />
</>);
const GraduationCap = solidIcon(<>
  <path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" />
</>);
const Hash = solidIcon(<>
  <path d="M9 3h2.3l-.8 4.5h4.4l.8-4.5H18l-.8 4.5H21v2.3h-4.2l-.8 4.4h4v2.3h-4.4l-.8 4.5h-2.3l.8-4.5H9l-.8 4.5H6l.8-4.5H3v-2.3h4.2L8 9.8H4V7.5h4.4L9 3Zm1.2 6.8-.8 4.4h4.4l.8-4.4h-4.4Z" />
</>);
const Contact = solidIcon(<>
  <path fillRule="evenodd" d="M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm-4 10h8c0-2-1.8-3.3-4-3.3S5 15 5 17Zm10-8h4V7h-4v2Zm0 5h4v-2h-4v2Z" />
</>);
const Info = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" />
</>);
const LifeBuoy = solidIcon(<>
  <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 6.5l3 3 1.5-1.5-3-3L5 6.5Zm13.9 0-1.5-1.5-3 3 1.5 1.5 3-3ZM5 17.5 6.5 19l3-3L8 14.5l-3 3Zm13.9 0-3-3-1.5 1.5 3 3 1.5-1.5Z" />
</>);
const Loader2 = solidIcon(<>
  <path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" />
</>);
const LockKeyhole = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M8.5 7.5a3.5 3.5 0 1 1 7 0V9h.75A2.75 2.75 0 0 1 19 11.75v6.5A2.75 2.75 0 0 1 16.25 21h-8.5A2.75 2.75 0 0 1 5 18.25v-6.5A2.75 2.75 0 0 1 7.75 9H8.5V7.5Zm2 1.5h3V7.5a1.5 1.5 0 0 0-3 0V9Zm1.5 4.25a1.25 1.25 0 0 1 .75 2.25v1.25a.75.75 0 0 1-1.5 0V15.5a1.25 1.25 0 0 1 .75-2.25Z" />
</>);
const Mail = solidIcon(<>
  <path fillRule="evenodd" d="M4 4h16a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 20 20H4a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 4 4Zm.5 3.5L12 13l7.5-5.5-1-1.5-6.5 4.8L5.5 6l-1 1.5Z" />
</>);
const Monitor = solidIcon(<>
  <path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-7v2h4v2H7v-2h4v-2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
</>);
const Moon = solidIcon(<>
  <path d="M20.8 15.6A9.3 9.3 0 0 1 8.4 3.2a9.7 9.7 0 1 0 12.4 12.4Z" />
</>);
const ShieldCheck = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" />
</>);
const Sun = solidIcon(<>
  <circle cx="12" cy="12" r="5.2" /><path d="M11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM3.5 5l1.5-1.5 2.8 2.8-1.5 1.5zM16.2 17.7l1.5-1.5 2.8 2.8-1.5 1.5zM16.2 6.3 19 3.5 20.5 5l-2.8 2.8zM3.5 19l2.8-2.8 1.5 1.5L5 20.5z" />
</>);
const User = solidIcon(<>
  <path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" />
</>);
const UserPlus = solidIcon(<>
  <path d="M8.75 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM2 19c0-3.4 2.9-5.5 6.75-5.5 1.85 0 3.45.48 4.65 1.34V21H3.5A1.5 1.5 0 0 1 2 19.5V19Zm15-7h2v3.5h3.5v2H19V21h-2v-3.5h-3.5v-2H17V12Z" />
</>);
const Users = solidIcon(<>
  <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
</>);


/* ------------------------------------------------------------------ */
/* Validation                                                         */
/* ------------------------------------------------------------------ */


async function loadRegistrationDepartments() {
  const { data, error } = await supabase
    .from('departments')
    .select('code, name')
    .eq('is_active', true)
    .order('name');

  if (!error && data?.length) return data;

  // Use the existing registration RPC if the pre-login role cannot read the table.
  const fallback = await supabase.rpc('researchflow_active_department_options');
  if (fallback.error) throw error || fallback.error;
  return fallback.data || [];
}

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must contain at least 6 characters'),
});

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Enter your full name')
      .max(100, 'Name must be less than 100 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
    registration_number: z.string().optional(),
    roll_number: z.string().optional(),
    branch: z.string().trim().min(1, 'Select your branch'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

/* ------------------------------------------------------------------ */
/* Content                                                            */
/* Only icons and chips are coloured. All text stays neutral.         */
/* ------------------------------------------------------------------ */
const tabs = {
  'student-login': {
    title: 'Welcome back',
    subtitle: 'Sign in to continue your research journey.',
    heading: 'Student login',
    note: 'Your tasks, files, and supervisor feedback are waiting for you.',
    icon: GraduationCap,
  },
  'student-register': {
    title: 'Create your account',
    subtitle: 'Set up your student account to get started.',
    heading: 'Student registration',
    note: 'We will send a verification link to your email after you register.',
    icon: UserPlus,
  },
  'faculty-login': {
    title: 'Faculty portal',
    subtitle: 'Sign in to manage research projects and students.',
    heading: 'Faculty login',
    note: 'For faculty, reviewers, and coordinators. Students should use Student login.',
    icon: ClipboardCheck,
  },
};

const messageSurface =
  'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200';

const highlights = [
  {
    icon: FolderKanban,
    title: 'Structured workflows',
    text: 'Stay on top of submissions, tasks, and milestones.',
  },
  {
    icon: Users,
    title: 'Better collaboration',
    text: 'Keep students and supervisors aligned.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure access',
    text: 'Role-aware access for your authorized account.',
  },
];

/* ------------------------------------------------------------------ */
/* Theme (light / dark / system)                                      */
/* If your app already has a ThemeProvider or ThemeToggle, replace    */
/* this block with it. The key must match what your app uses.         */
/* ------------------------------------------------------------------ */
const THEME_KEY = 'theme';

function applyTheme(mode) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = mode === 'dark' || (mode === 'system' && prefersDark);
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
}

function ThemeToggle() {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'system';
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    applyTheme(mode);

    if (mode !== 'system') return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [mode]);

  const choose = (next) => {
    setMode(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable, theme still applies for this session */
    }
  };

  const options = [
    { value: 'light', label: 'Light theme', icon: Sun },
    { value: 'dark', label: 'Dark theme', icon: Moon },
    { value: 'system', label: 'System theme', icon: Monitor },
  ];

  return (
    <div
      role="group"
      aria-label="Theme"
      className="inline-flex items-center gap-0.5 rounded-full border border-neutral-200 bg-neutral-50 p-1 dark:border-neutral-800 dark:bg-neutral-950"
    >
      {options.map(({ value, label, icon: Icon }) => {
        const selected = mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            aria-label={label}
            title={label}
            onClick={() => choose(value)}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500',
              selected
                ? 'bg-zinc-950 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
            )}
          >
            <Icon size={14} />
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Form helpers                                                       */
/* ------------------------------------------------------------------ */
const authCard =
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 dark:shadow-none sm:rounded-[22px]';

const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300';

const actionButton =
  'inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full border border-[#3D5875] bg-[#3D5875] px-5 text-sm font-semibold text-white transition-colors enabled:hover:bg-[#304861] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582] dark:enabled:hover:bg-[#405976]';

const labelClass = 'text-sm font-medium text-neutral-800 dark:text-neutral-200';

function inputClasses(hasError) {
  return cn(
    'min-h-12 w-full rounded-[20px] border bg-zinc-50 px-4 py-2.5 text-base sm:text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500',
    hasError
      ? 'border-zinc-600 focus:border-zinc-700 focus:ring-2 focus:ring-zinc-500/20 dark:border-zinc-400 dark:focus:border-zinc-300'
      : cn(
          'border-zinc-200 hover:border-zinc-300 dark:border-zinc-600 dark:hover:border-zinc-500',
          'focus:border-zinc-500 focus:ring-2 focus:ring-zinc-500/20 dark:focus:border-zinc-400',
        ),
  );
}

function FormField({ id, label, error, optional = false, icon: Icon, children }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        {optional && (
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            Optional
          </span>
        )}
      </div>

      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            size={16}
            className={cn(
              'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2',
              'text-zinc-500 dark:text-zinc-400',
            )}
          />
        )}
        {children}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200"
        >
          <Info size={13} className="mt-px shrink-0" />
          {error.message}
        </p>
      )}
    </div>
  );
}

function PasswordField({
  id,
  label,
  error,
  registerProps,
  visible,
  onToggle,
  autoComplete,
  placeholder = 'Enter your password',
}) {
  return (
    <FormField
      id={id}
      label={label}
      error={error}
      icon={LockKeyhole}
    >
      <input
        id={id}
        {...registerProps}
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputClasses(Boolean(error)), 'pl-10 pr-14')}
      />

      <button
        type="button"
        onClick={onToggle}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </FormField>
  );
}

function PasswordStrength({ value = '' }) {
  const rules = [
    { label: '8+ characters', ok: value.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(value) },
    { label: 'Number', ok: /[0-9]/.test(value) },
  ];

  const bonus = /[^A-Za-z0-9]/.test(value) || value.length >= 12 ? 1 : 0;
  const score = value ? rules.filter((r) => r.ok).length + bonus : 0;

  const meta = [
    { label: 'Password strength', bar: 'bg-zinc-500' },
    { label: 'Weak', bar: 'bg-zinc-500' },
    { label: 'Fair', bar: 'bg-zinc-500' },
    { label: 'Good', bar: 'bg-zinc-600' },
    { label: 'Strong', bar: 'bg-zinc-700' },
  ][score];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center gap-3">
        <div className="grid flex-1 grid-cols-4 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-colors',
                i <= score ? meta.bar : 'bg-neutral-200 dark:bg-neutral-800',
              )}
            />
          ))}
        </div>
        <span className="w-28 shrink-0 text-right text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {meta.label}
        </span>
      </div>

      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 [@media(max-height:740px)]:hidden">
        {rules.map((rule) => (
          <li
            key={rule.label}
            className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
          >
            <span
              className={cn(
                'flex h-3.5 w-3.5 items-center justify-center rounded-full',
                rule.ok
                  ? 'bg-zinc-700 text-white'
                  : 'border border-neutral-300 dark:border-neutral-700',
              )}
            >
              {rule.ok && <Check size={9} />}
            </span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */
function normalizeAuthTab(tab) {
  return tab === 'staff-login' ? 'faculty-login' : tab;
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { signIn, signUp, isAuthenticated, role } = useAuth();

  const initialTab = normalizeAuthTab(searchParams.get('tab'));
  const [activeTab, setActiveTab] = useState(
    Object.hasOwn(tabs, initialTab) ? initialTab : 'student-login',
  );

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = activeTab === 'student-register';
  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-registration-departments'],
    queryFn: loadRegistrationDepartments,
    enabled: isRegister,
    staleTime: 60_000,
    retry: false,
  });
  const isFaculty = activeTab === 'faculty-login';

  const schema = isRegister ? registerSchema : loginSchema;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      registration_number: '',
      roll_number: '',
      branch: '',
    },
  });

  const passwordValue = watch('password');

  useEffect(() => {
    const queryTab = normalizeAuthTab(searchParams.get('tab'));

    if (Object.hasOwn(tabs, queryTab) && queryTab !== activeTab) {
      setActiveTab(queryTab);
    }
  }, [searchParams, activeTab]);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (role === 'admin' || role === 'coordinator') {
      navigate('/admin/dashboard', { replace: true });
    } else if (role === 'faculty' || role === 'reviewer') {
      navigate('/faculty/dashboard', { replace: true });
    } else if (role === 'student') {
      navigate('/app/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setShowPassword(false);
    setShowConfirmPassword(false);
    reset();
  };

  const onSubmit = async (values) => {
    setIsSubmitting(true);

    try {
      if (isRegister) {
        if (!departments.some(({ code }) => code === values.branch)) {
          toast('Select an available branch before registering.');
          return;
        }
        const { data, error } = await signUp({
          email: values.email.trim(),
          password: values.password,
          metadata: {
            full_name: values.fullName.trim(),
            role: 'student',
            registration_number: values.registration_number?.trim() || null,
            roll_number: values.roll_number?.trim() || null,
            branch: values.branch,
          },
        });

        if (error) {
          toast(error.message || 'Unable to create your account.');
          return;
        }

        const userId = data?.user?.id;
        const session = data?.session;

        if (userId && session) {
          const { error: profileError } = await supabase
            .from('profiles')
            .update({
              full_name: values.fullName.trim(),
              registration_number: values.registration_number?.trim() || null,
              roll_number: values.roll_number?.trim() || null,
              branch: values.branch,
            })
            .eq('id', userId);

          if (profileError) {
            console.error('Profile update error:', profileError);
            toast(
              'Account created, but some profile details may need updating.',
            );
          }
        }

        if (!session) {
          toast('Account created. Please verify your email.');
          navigate('/verify-email', {
            state: { email: values.email.trim() },
          });
          return;
        }

        toast('Account created successfully.');
        navigate('/app/dashboard', { replace: true });
        return;
      }

      const { error } = await signIn({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        toast(
          error.message || 'Unable to sign in. Check your credentials.',
        );
        return;
      }

      if (isFaculty) {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          toast('Unable to verify your account.');
          await supabase.auth.signOut();
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();

        if (profileError || !profile) {
          toast('Your faculty profile could not be found.');
          await supabase.auth.signOut();
          return;
        }

        if (profile.role === 'admin' || profile.role === 'coordinator') {
          navigate('/admin/dashboard', { replace: true });
        } else if (profile.role === 'faculty' || profile.role === 'reviewer') {
          navigate('/faculty/dashboard', { replace: true });
        } else {
          toast('This account does not have faculty portal access.');
          await supabase.auth.signOut();
        }

        return;
      }

      toast('Signed in successfully.');
      navigate('/app/dashboard', { replace: true });
    } catch (error) {
      console.error('Authentication error:', error);
      toast(error?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentContent = tabs[activeTab] || tabs['student-login'];
  const HeadingIcon = currentContent.icon;

  const tabList = [
    { id: 'student-login', label: 'Student login' },
    { id: 'student-register', label: 'Register' },
    { id: 'faculty-login', label: 'Faculty' },
  ];

  const submitLabel = isRegister
    ? 'Create account'
    : isFaculty
      ? 'Sign in to Faculty portal'
      : 'Sign in to your account';

  return (
    <main className="flex min-h-svh flex-col bg-zinc-50 text-zinc-950 dark:bg-zinc-900 dark:text-white lg:h-svh">
      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-3 py-4 sm:px-6 lg:min-h-0">
        <div className="mx-auto grid w-full max-w-xl gap-3 lg:h-[min(46rem,calc(100svh-2rem))] lg:max-w-none lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-4">
          <aside className={cn(authCard, 'hidden min-h-0 flex-col overflow-y-auto p-6 lg:flex xl:p-8')}>
            <Link
              to="/"
              aria-label="ResearchFlow home"
              className="inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-500"
            >
              <BrandMark size={48} />
              <span className="text-lg font-bold tracking-tight">ResearchFlow</span>
            </Link>

            <div className="mt-8">
              <h2 className="text-2xl font-bold tracking-tight xl:text-3xl">Your academic workspace</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                Manage projects, submissions and faculty feedback in one place.
              </p>
            </div>

            <ul className="mt-6 grid gap-2.5">
              {highlights.map(({ icon: FeatureIcon, title, text }) => (
                <li
                  key={title}
                  className="flex items-start gap-3 rounded-[18px] border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <span className={cn(iconBox, 'h-10 w-10')}>
                    <FeatureIcon size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>

          <div className={cn(authCard, 'min-h-0 p-4 sm:p-6 lg:overflow-y-auto lg:px-7')}>
            <div className="flex min-h-full flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-700">
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <ArrowLeft size={15} />
                  Home
                </Link>
                <ThemeToggle />
              </div>

              <div className="my-auto py-4">
                <div className="mb-4 flex items-center gap-2.5 lg:hidden">
                  <BrandMark size={30} />
                  <span className="text-sm font-bold tracking-tight">ResearchFlow</span>
                </div>

                {/* Heading */}
                <div className="mb-3 flex items-center gap-3.5">
                  <span
                    className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}
                  >
                    <HeadingIcon size={24} />
                  </span>

                  <div className="min-w-0">
                    <h1 className="text-xl font-bold tracking-tight sm:text-3xl">
                      {currentContent.title}
                    </h1>
                    <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400 [@media(max-height:640px)]:hidden">
                      {currentContent.subtitle}
                    </p>
                  </div>
                </div>

                {/* Tabs */}
                <div
                  role="group"
                  aria-label="Account access"
                  className="mb-4 grid grid-cols-3 gap-0.5 rounded-[18px] border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {tabList.map(({ id, label }) => {
                    const selected = activeTab === id;
                    const TabIcon = tabs[id].icon;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        disabled={isSubmitting}
                        onClick={() => switchTab(id)}
                        className={cn(
                          'flex min-h-10 items-center justify-center gap-1.5 rounded-full px-1.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 sm:text-sm',
                          selected
                            ? 'bg-[#3D5875] text-white dark:bg-[#4B6582]'
                            : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
                        )}
                      >
                        <TabIcon size={14} className="hidden shrink-0 sm:block" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Context note (hidden on short screens to keep everything in view) */}
                <div
                  className={cn(
                    'mb-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 [@media(max-height:800px)]:hidden',
                    messageSurface,
                  )}
                >
                  <Info size={16} className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                  <p className="text-xs leading-5 text-neutral-600 dark:text-neutral-400">
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {currentContent.heading}.
                    </span>{' '}
                    {currentContent.note}
                  </p>
                </div>

                {/* Form */}
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-3"
                  aria-busy={isSubmitting}
                  noValidate
                >
                  {isRegister && (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField
                          id="fullName"
                          label="Full name"
                          error={errors.fullName}
                          icon={User}
                        >
                          <input
                            id="fullName"
                            {...register('fullName')}
                            type="text"
                            placeholder="Enter your full name"
                            autoComplete="name"
                            aria-invalid={Boolean(errors.fullName)}
                              aria-describedby={errors.fullName ? "fullName-error" : undefined}
                            className={cn(
                              inputClasses(Boolean(errors.fullName)),
                              'pl-10',
                            )}
                          />
                        </FormField>

                        <FormField
                          id="email"
                          label="Email address"
                          error={errors.email}
                          icon={Mail}
                        >
                          <input
                            id="email"
                            {...register('email')}
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            aria-invalid={Boolean(errors.email)}
                              aria-describedby={errors.email ? "email-error" : undefined}
                            className={cn(
                              inputClasses(Boolean(errors.email)),
                              'pl-10',
                            )}
                          />
                        </FormField>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField
                          id="registration_number"
                          label="Registration no."
                          error={errors.registration_number}
                          icon={Contact}
                          optional
                        >
                          <input
                            id="registration_number"
                            {...register('registration_number')}
                            type="text"
                            placeholder="e.g. 220..."
                            autoComplete="off"
                            className={cn(inputClasses(false), 'pl-10')}
                          />
                        </FormField>

                        <FormField
                          id="roll_number"
                          label="Roll number"
                          error={errors.roll_number}
                          icon={Hash}
                          optional
                        >
                          <input
                            id="roll_number"
                            {...register('roll_number')}
                            type="text"
                            placeholder="Enter roll number"
                            autoComplete="off"
                            className={cn(inputClasses(false), 'pl-10')}
                          />
                        </FormField>
                      </div>

                      <FormField id="branch" label="Branch" error={errors.branch} icon={GraduationCap}>
                        <select
                          id="branch"
                          {...register('branch')}
                          required
                          disabled={isSubmitting || !departments.length}
                          aria-invalid={Boolean(errors.branch)}
                          aria-describedby={errors.branch ? 'branch-error' : undefined}
                          className={cn(inputClasses(Boolean(errors.branch)), 'pl-10 pr-5 disabled:opacity-60')}
                        >
                          <option value="" disabled>{departmentsLoading && !departments.length ? 'Loading branches…' : 'Select branch'}</option>
                          {departments.map(({ code, name }) => (
                            <option key={code} value={code}>{name} ({code})</option>
                          ))}
                        </select>
                      </FormField>
                      {!departmentsLoading && !departments.length && (
                        <div role="status" className={cn(messageSurface, 'flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2 text-xs')}>
                          <span>{departmentsFailed ? 'Could not load branches.' : 'No active branches are available.'}</span>
                          <button
                            type="button"
                            onClick={() => reloadDepartments()}
                            className="rounded-md font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
                          >
                            Retry
                          </button>
                        </div>
                      )}

                      <div className="grid gap-3 sm:grid-cols-2">
                        <PasswordField
                          id="password"
                          label="Password"
                          error={errors.password}
                          registerProps={register('password')}
                          visible={showPassword}
                          onToggle={() => setShowPassword((value) => !value)}
                          autoComplete="new-password"
                          placeholder="Create a password"
                        />

                        <PasswordField
                          id="confirmPassword"
                          label="Confirm password"
                          error={errors.confirmPassword}
                          registerProps={register('confirmPassword')}
                          visible={showConfirmPassword}
                          onToggle={() =>
                            setShowConfirmPassword((value) => !value)
                          }
                          autoComplete="new-password"
                          placeholder="Enter it again"
                        />
                      </div>

                      <PasswordStrength value={passwordValue} />
                    </>
                  )}

                  {!isRegister && (
                    <>
                      <FormField
                        id="email"
                        label="Email address"
                        error={errors.email}
                        icon={Mail}
                      >
                        <input
                          id="email"
                          {...register('email')}
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                              aria-describedby={errors.email ? "email-error" : undefined}
                          className={cn(
                            inputClasses(Boolean(errors.email)),
                            'pl-10',
                          )}
                        />
                      </FormField>

                      <PasswordField
                        id="password"
                        label="Password"
                        error={errors.password}
                        registerProps={register('password')}
                        visible={showPassword}
                        onToggle={() => setShowPassword((value) => !value)}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                      />

                      <div className="flex justify-end">
                        <Link
                          to="/forgot-password"
                          className="text-sm font-medium text-neutral-600 underline-offset-4 transition hover:text-neutral-950 hover:underline dark:text-neutral-400 dark:hover:text-white"
                        >
                          Forgot password?
                        </Link>
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || (isRegister && !departments.length)}
                    className={cn(actionButton, 'group w-full')}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={17} className="motion-safe:animate-spin" />
                        {isRegister ? 'Creating account…' : 'Signing in…'}
                      </>
                    ) : (
                      <>
                        {submitLabel}
                        <ArrowRight
                          size={17}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                </form>

                {/* Bottom links */}
                <div className="mt-3 border-t border-neutral-200 pt-3 dark:border-neutral-800">
                  {isRegister ? (
                    <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
                      Already have an account?{' '}
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => switchTab('student-login')}
                        className="font-semibold text-neutral-900 underline-offset-4 hover:underline dark:text-white"
                      >
                        Sign in
                      </button>
                    </p>
                  ) : (
                    <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
                      {isFaculty
                        ? 'Are you a student? '
                        : "Don't have an account? "}
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() =>
                          switchTab(
                            isFaculty ? 'student-login' : 'student-register',
                          )
                        }
                        className="font-semibold text-neutral-900 underline-offset-4 hover:underline dark:text-white"
                      >
                        {isFaculty ? 'Student login' : 'Create an account'}
                      </button>
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs [@media(max-height:720px)]:hidden text-neutral-500 dark:text-neutral-400">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck
                        size={14}
                        className="text-zinc-500 dark:text-zinc-400"
                      />
                      Secure authentication
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <LifeBuoy
                        size={14}
                        className="text-zinc-500 dark:text-zinc-400"
                      />
                      Need help? Contact your coordinator
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}