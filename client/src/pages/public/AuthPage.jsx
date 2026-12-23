import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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

/* -------------------------------------------------------
   Solid-Filled Geometric Icons (matching ProjectsPage)
------------------------------------------------------- */
function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={cn('auth-glyph shrink-0', className)}
        {...props}
      >
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const ArrowLeft = solidIcon('M10.78 5.47a1.1 1.1 0 0 0-1.56 0l-5.5 5.5a1.1 1.1 0 0 0 0 1.56l5.5 5.5a1.1 1.1 0 1 0 1.56-1.56L7.16 12.85H19.5a1.1 1.1 0 1 0 0-2.2H7.16l3.62-3.62a1.1 1.1 0 0 0 0-1.56Z');
const ArrowRight = solidIcon('M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const ClipboardCheck = solidIcon('M5.25 3.25A2.75 2.75 0 0 0 2.5 6v12a2.75 2.75 0 0 0 2.75 2.75h13.5A2.75 2.75 0 0 0 21.5 18V6a2.75 2.75 0 0 0-2.75-2.75H5.25Zm5.28 5.22a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Zm-2.22 4.62a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Z');
const Contact = solidIcon('M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm-4 10h8c0-2-1.8-3.3-4-3.3S5 15 5 17Zm10-8h4V7h-4v2Zm0 5h4v-2h-4v2Z');
const Eye = solidIcon('M12 4.5C6.7 4.5 3 8.2 1 12c2 3.8 5.7 7.5 11 7.5S21 15.8 23 12c-2-3.8-5.7-7.5-11-7.5Zm0 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z');
const EyeOff = solidIcon('M3 2 22 21l-1.5 1.5-4-4A11 11 0 0 1 12 19.5C6.7 19.5 3 15.8 1 12a17 17 0 0 1 4.1-5.1L1.5 3.5 3 2Zm5.3 8.1A4.5 4.5 0 0 0 14 15.8l-1.6-1.6a2.5 2.5 0 0 1-2.5-2.5l-1.6-1.6ZM12 4.5c5.3 0 9 3.7 11 7.5a16 16 0 0 1-3.1 4.2l-3.4-3.4A4.5 4.5 0 0 0 11.2 7.5L8.6 5A11 11 0 0 1 12 4.5Z', 'nonzero');
const FolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero');
const Hash = solidIcon('M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z');
const Info = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const LifeBuoy = solidIcon('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 6.5l3 3 1.5-1.5-3-3L5 6.5Zm13.9 0-1.5-1.5-3 3 1.5 1.5 3-3ZM5 17.5 6.5 19l3-3L8 14.5l-3 3Zm13.9 0-3-3-1.5 1.5 3 3 1.5-1.5Z');
const Loader2 = solidIcon('M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z');
const LockKeyhole = solidIcon('M8.5 7.5a3.5 3.5 0 1 1 7 0V9h.75A2.75 2.75 0 0 1 19 11.75v6.5A2.75 2.75 0 0 1 16.25 21h-8.5A2.75 2.75 0 0 1 5 18.25v-6.5A2.75 2.75 0 0 1 7.75 9H8.5V7.5Zm2 1.5h3V7.5a1.5 1.5 0 0 0-3 0V9Zm1.5 4.25a1.25 1.25 0 0 1 .75 2.25v1.25a.75.75 0 0 1-1.5 0V15.5a1.25 1.25 0 0 1 .75-2.25Z');
const Mail = solidIcon('M4 4h16a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 20 20H4a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 4 4Zm.5 3.5L12 13l7.5-5.5-1-1.5-6.5 4.8L5.5 6l-1 1.5Z');
const Monitor = solidIcon('M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-7v2h4v2H7v-2h4v-2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'nonzero');
const Moon = solidIcon('M20.8 15.6A9.3 9.3 0 0 1 8.4 3.2a9.7 9.7 0 1 0 12.4 12.4Z', 'nonzero');
const ShieldCheck = solidIcon('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z');
const Sun = solidIcon('M12 6.8a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4ZM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM3.5 5l1.5-1.5 2.8 2.8-1.5 1.5zM16.2 17.7l1.5-1.5 2.8 2.8-1.5 1.5zM16.2 6.3 19 3.5 20.5 5l-2.8 2.8zM3.5 19l2.8-2.8 1.5 1.5L5 20.5z', 'nonzero');
const User = solidIcon('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const UserPlus = solidIcon('M8.75 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM2 19c0-3.4 2.9-5.5 6.75-5.5 1.85 0 3.45.48 4.65 1.34V21H3.5A1.5 1.5 0 0 1 2 19.5V19Zm15-7h2v3.5h3.5v2H19V21h-2v-3.5h-3.5v-2H17V12Z', 'nonzero');

/* -------------------------------------------------------
   Validation & Data
------------------------------------------------------- */
const FACULTY_ROLES = new Set(['admin', 'coordinator', 'faculty', 'reviewer']);

async function loadRegistrationDepartments() {
  const { data, error } = await supabase
    .from('departments')
    .select('code, name')
    .eq('is_active', true)
    .order('name');

  if (!error && data?.length) return data;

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

/* -------------------------------------------------------
   Design Tokens
------------------------------------------------------- */
const authCard =
  'min-w-0 rounded-[28px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[34px]';

const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-full';

const TONES = {
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  red: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
};

const ICON_COLOR = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  violet: 'text-violet-600 dark:text-violet-400',
  red: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-zinc-400 dark:text-zinc-500',
};

const muted = 'text-zinc-500 dark:text-zinc-400';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white enabled:hover:bg-[#304861] dark:border-[#6885A5] dark:bg-[#4B6582] dark:enabled:hover:bg-[#405976]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);

function inputClasses(hasError) {
  return cn(
    'min-h-11 w-full min-w-0 rounded-full border bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-zinc-800 sm:text-sm',
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 dark:border-rose-500/60 dark:focus:border-rose-400'
      : 'border-zinc-200 hover:border-zinc-300 focus:border-zinc-500 focus:ring-zinc-500/15 dark:border-zinc-700 dark:hover:border-zinc-600 dark:focus:border-zinc-400',
  );
}

const tabs = {
  'student-login': {
    title: 'Welcome back',
    subtitle: 'Sign in to continue your research journey.',
    heading: 'Student login',
    note: 'Your tasks, files, and supervisor feedback are waiting for you.',
    icon: GraduationCap,
    tone: 'sky',
  },
  'student-register': {
    title: 'Create your account',
    subtitle: 'Set up your student account to get started.',
    heading: 'Student registration',
    note: 'We will send a verification link to your email after you register.',
    icon: UserPlus,
    tone: 'violet',
  },
  'faculty-login': {
    title: 'Faculty portal',
    subtitle: 'Sign in to manage research projects and students.',
    heading: 'Faculty login',
    note: 'Authorized faculty, reviewers, and coordinators only.',
    icon: ClipboardCheck,
    tone: 'emerald',
  },
};

/* -------------------------------------------------------
   Theme Toggle
------------------------------------------------------- */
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
      /* storage unavailable */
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
      className="inline-flex items-center gap-0.5 rounded-full border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-800"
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
              'flex h-8 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500',
              selected
                ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
            )}
          >
            <Icon size={14} />
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------
   Professional Left Workspace Panel
------------------------------------------------------- */
function WorkspaceSidebarPanel({ activeTab, onSelectTab }) {
  const navItems = [
    { id: 'student-login', label: 'Student portal', icon: GraduationCap, active: activeTab === 'student-login' },
    { id: 'student-register', label: 'Registration', icon: UserPlus, active: activeTab === 'student-register' },
    { id: 'faculty-login', label: 'Faculty review', icon: ClipboardCheck, active: activeTab === 'faculty-login' },
  ];

  return (
    <aside className={cn(authCard, 'hidden min-h-0 flex-col justify-between overflow-y-auto p-6 lg:flex xl:p-7')}>
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-700/60">
          <Link
            to="/"
            aria-label="ResearchFlow home"
            className="inline-flex w-fit items-center gap-3 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-500"
          >
            <BrandMark size={40} />
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-zinc-950 dark:text-white">
                ResearchFlow
              </span>
              <span className={cn('block text-[11px]', muted)}>Spaces / Auth</span>
            </div>
          </Link>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-[24px] border border-zinc-200/80 bg-gradient-to-br from-zinc-50 via-white to-sky-50/40 p-5 dark:border-zinc-700/60 dark:from-zinc-800/80 dark:via-zinc-900 dark:to-sky-950/20">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-amber-200/40 blur-2xl dark:bg-amber-500/10" />
          <div className="pointer-events-none absolute -bottom-8 -left-4 h-28 w-28 rounded-full bg-emerald-200/30 blur-2xl dark:bg-emerald-500/10" />

          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Research workflow
            </p>
            <h3 className="mt-1 text-sm font-bold text-zinc-900 dark:text-white">
              From request to review
            </h3>

            <div className="mt-5 flex items-center gap-3">
              <div className="relative flex-1">
                <div className="absolute -left-1.5 -top-1.5 h-full w-full rounded-2xl bg-amber-200/60 dark:bg-amber-500/20" />
                <div className="relative rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <div className="mb-2.5 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-200">
                      Submit details
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
                    <div className="h-1.5 w-[85%] rounded-full bg-zinc-100 dark:bg-zinc-800" />
                    <div className="h-1.5 w-[65%] rounded-full bg-zinc-100 dark:bg-zinc-800" />
                  </div>
                </div>
              </div>

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                <ArrowRight size={13} />
              </div>

              <div className="relative flex-1">
                <div className="absolute -right-1.5 -top-1.5 h-full w-full rounded-2xl bg-emerald-200/50 dark:bg-emerald-500/15" />
                <div className="relative rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                  <div className="mb-2 flex items-center justify-between gap-1">
                    <span className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-200">
                      Workspace
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Live
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full rounded-full bg-sky-500/25 dark:bg-sky-400/20" />
                    <div className="h-1.5 w-[90%] rounded-full bg-zinc-100 dark:bg-zinc-800" />
                    <div className="h-1.5 w-[70%] rounded-full bg-zinc-100 dark:bg-zinc-800" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div>
                <p className="text-xs font-semibold text-zinc-900 dark:text-white">Capture access</p>
                <p className={cn('mt-0.5 text-[11px] leading-4', muted)}>Role-verified sign in</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-900 dark:text-white">Track progress</p>
                <p className={cn('mt-0.5 text-[11px] leading-4', muted)}>Reviews & milestones</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
            Your academic workspace
          </h2>
          <p className={cn('mt-1.5 text-xs leading-5', muted)}>
            Select an access mode to manage projects, submissions, and faculty feedback.
          </p>

          <ul className="mt-4 space-y-1">
            {navItems.map(({ id, label, icon: Icon, active }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelectTab(id)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500',
                    active
                      ? 'bg-[#3D5875]/10 text-[#3D5875] dark:bg-[#6885A5]/15 dark:text-[#9BB6D3]'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
                  )}
                >
                  <Icon size={15} className={active ? ICON_COLOR.sky : ICON_COLOR.neutral} />
                  <span className="truncate">{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={cn('mt-6 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs dark:border-zinc-700/60', muted)}>
        <span className="inline-flex items-center gap-1.5">
          <FolderKanban size={13} className={ICON_COLOR.neutral} />
          ResearchFlow
        </span>
        <span>v2026</span>
      </div>
    </aside>
  );
}

/* -------------------------------------------------------
   Form Primitives
------------------------------------------------------- */
function FormField({ id, label, error, optional = false, icon: Icon, activeTone = 'sky', hasValue = false, children }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
        {optional && (
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            Optional
          </span>
        )}
      </div>

      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            size={16}
            className={cn(
              'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors',
              hasValue ? ICON_COLOR[activeTone] : ICON_COLOR.neutral,
            )}
          />
        )}
        {children}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          <Info size={13} className="mt-0.5 shrink-0" />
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
  value = '',
  visible,
  onToggle,
  autoComplete,
  placeholder = 'Enter your password',
}) {
  const hasValue = Boolean(String(value || '').trim());

  return (
    <FormField
      id={id}
      label={label}
      error={error}
      icon={LockKeyhole}
      activeTone="violet"
      hasValue={hasValue}
    >
      <input
        id={id}
        {...registerProps}
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputClasses(Boolean(error)), 'pl-10 pr-12')}
      />

      <button
        type="button"
        onClick={onToggle}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-white"
      >
        {visible ? <EyeOff size={15} /> : <Eye size={15} />}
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
    { label: 'Password strength', bar: 'bg-zinc-300 dark:bg-zinc-700' },
    { label: 'Weak', bar: 'bg-rose-500 dark:bg-rose-400' },
    { label: 'Fair', bar: 'bg-amber-500 dark:bg-amber-400' },
    { label: 'Good', bar: 'bg-sky-500 dark:bg-sky-400' },
    { label: 'Strong', bar: 'bg-emerald-500 dark:bg-emerald-400' },
  ][score];

  return (
    <div className="rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/60">
      <div className="flex items-center gap-3">
        <div className="grid flex-1 grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-colors',
                i <= score ? meta.bar : 'bg-zinc-200 dark:bg-zinc-700',
              )}
            />
          ))}
        </div>
        <span className="w-28 shrink-0 text-right text-xs font-semibold text-zinc-700 dark:text-zinc-200">
          {meta.label}
        </span>
      </div>

      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 [@media(max-height:740px)]:hidden">
        {rules.map((rule) => (
          <li key={rule.label} className={cn('flex items-center gap-1.5 text-xs', muted)}>
            <span
              className={cn(
                'flex h-4 w-4 items-center justify-center rounded-full transition-colors',
                rule.ok
                  ? 'bg-emerald-500 text-white dark:bg-emerald-400 dark:text-zinc-950'
                  : 'border border-zinc-300 dark:border-zinc-600',
              )}
            >
              {rule.ok && <Check size={10} />}
            </span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Custom rounded Branch dropdown */
function BranchDropdown({ value, onChange, departments, loading, disabled, hasError }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [coords, setCoords] = useState({ left: 0, top: 0, width: 0 });

  const selected = departments.find((d) => d.code === value);

  useLayoutEffect(() => {
    if (!open) return;
    function updatePosition() {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(Math.max(rect.width, 220), document.documentElement.clientWidth - 16);
      const left = Math.max(8, Math.min(rect.left, document.documentElement.clientWidth - width - 8));
      const menuHeight = Math.min(menuRef.current?.offsetHeight || 220, 260);
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const top = spaceBelow >= menuHeight ? rect.bottom + 8 : Math.max(8, rect.top - menuHeight - 8);
      setCoords({ left, top, width });
    }
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event) {
      if (!menuRef.current?.contains(event.target) && !buttonRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        id="branch"
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={hasError}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          inputClasses(hasError),
          'flex items-center justify-between gap-2 pl-10 pr-4 text-left',
          !selected && 'text-zinc-400 dark:text-zinc-500',
        )}
      >
        <span className="truncate">
          {selected
            ? `${selected.name} (${selected.code})`
            : loading && !departments.length
              ? 'Loading branches…'
              : 'Select branch'}
        </span>
        <ChevronDown
          size={16}
          className={cn('shrink-0 text-zinc-400 transition-transform dark:text-zinc-500', open && 'rotate-180')}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label="Branch"
            style={{ position: 'fixed', left: coords.left, top: coords.top, width: coords.width, zIndex: 120 }}
            className="max-h-64 overflow-y-auto rounded-[22px] border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            {departments.map(({ code, name }) => {
              const active = code === value;
              return (
                <button
                  key={code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(code);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-full px-3.5 py-2.5 text-left text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800',
                  )}
                >
                  <span className="truncate">
                    {name} ({code})
                  </span>
                  {active && <Check size={14} className="shrink-0" />}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */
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
  const verifyingFacultyRef = useRef(false);

  const isRegister = activeTab === 'student-register';
  const isFaculty = activeTab === 'faculty-login';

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

  const schema = isRegister ? registerSchema : loginSchema;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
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

  const fullNameValue = watch('fullName');
  const emailValue = watch('email');
  const regNoValue = watch('registration_number');
  const rollNoValue = watch('roll_number');
  const branchValue = watch('branch');
  const passwordValue = watch('password');
  const confirmPasswordValue = watch('confirmPassword');

  useEffect(() => {
    const queryTab = normalizeAuthTab(searchParams.get('tab'));
    if (Object.hasOwn(tabs, queryTab) && queryTab !== activeTab) {
      setActiveTab(queryTab);
    }
  }, [searchParams, activeTab]);

  useEffect(() => {
    if (!isAuthenticated || verifyingFacultyRef.current || isFaculty) return;
    if (role === 'admin' || role === 'coordinator') {
      navigate('/admin/dashboard', { replace: true });
    } else if (role === 'faculty' || role === 'reviewer') {
      navigate('/faculty/dashboard', { replace: true });
    } else if (role === 'student') {
      navigate('/app/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, isFaculty, navigate]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setShowPassword(false);
    setShowConfirmPassword(false);
    reset();
  };

  const onSubmit = async (values) => {
    setIsSubmitting(true);
    if (isFaculty) {
      verifyingFacultyRef.current = true;
    }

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
            toast('Account created, but some profile details may need updating.');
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
        toast('Invalid credentials.');
        return;
      }

      if (isFaculty) {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          await supabase.auth.signOut();
          toast('Invalid credentials.');
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();

        const normalizedRole = String(profile?.role || '').toLowerCase();

        if (profileError || !profile || !FACULTY_ROLES.has(normalizedRole)) {
          await supabase.auth.signOut();
          toast('Invalid credentials.');
          return;
        }

        if (normalizedRole === 'admin' || normalizedRole === 'coordinator') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/faculty/dashboard', { replace: true });
        }
        return;
      }

      toast('Signed in successfully.');
      navigate('/app/dashboard', { replace: true });
    } catch (error) {
      console.error('Authentication error:', error);
      if (isFaculty) {
        await supabase.auth.signOut().catch(() => {});
        toast('Invalid credentials.');
      } else {
        toast(error?.message || 'Something went wrong. Please try again.');
      }
    } finally {
      verifyingFacultyRef.current = false;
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
    <main className="flex min-h-svh flex-col bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white lg:h-svh">
      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-3 py-4 sm:px-6 lg:min-h-0">
        <div className="mx-auto grid w-full max-w-xl gap-3 lg:h-[min(47rem,calc(100svh-2rem))] lg:max-w-none lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-4">
          <WorkspaceSidebarPanel activeTab={activeTab} onSelectTab={switchTab} />

          {/* Main Auth Card */}
          <div className={cn(authCard, 'min-h-0 p-4 sm:p-6 lg:overflow-y-auto lg:px-7')}>
            <div className="flex min-h-full flex-col">
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3.5 dark:border-zinc-700/60">
                <Link to="/" className={cn(secondaryButton, 'min-h-9 px-3.5 text-xs')}>
                  <ArrowLeft size={14} />
                  Home
                </Link>
                <ThemeToggle />
              </div>

              <div className="my-auto py-4">
                {/* Mobile Brand */}
                <div className="mb-4 flex items-center gap-2.5 lg:hidden">
                  <BrandMark size={30} />
                  <span className="text-sm font-bold tracking-tight">ResearchFlow</span>
                </div>

                {/* Heading */}
                <div className="mb-4 flex items-center gap-3.5">
                  <span className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14', TONES[currentContent.tone])}>
                    <HeadingIcon size={24} />
                  </span>

                  <div className="min-w-0">
                    <h1 className="text-xl font-bold tracking-tight sm:text-3xl">
                      {currentContent.title}
                    </h1>
                    <p className={cn('mt-0.5 text-sm [@media(max-height:640px)]:hidden', muted)}>
                      {currentContent.subtitle}
                    </p>
                  </div>
                </div>

                {/* Tabs */}
                <div
                  role="group"
                  aria-label="Account access"
                  className="mb-4 grid grid-cols-3 gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-800"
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
                          'flex min-h-9.5 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 sm:text-sm',
                          selected
                            ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
                        )}
                      >
                        <TabIcon size={14} className="hidden shrink-0 sm:block" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Context Note */}
                <div className="mb-4 flex items-start gap-2.5 rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-2.5 dark:border-zinc-700/60 dark:bg-zinc-800/60 [@media(max-height:800px)]:hidden">
                  <Info size={16} className={cn('mt-0.5 shrink-0', ICON_COLOR[currentContent.tone])} />
                  <p className={cn('text-xs leading-5', muted)}>
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {currentContent.heading}.
                    </span>{' '}
                    {currentContent.note}
                  </p>
                </div>

                {/* Form */}
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-3.5"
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
                          activeTone="violet"
                          hasValue={Boolean(String(fullNameValue || '').trim())}
                        >
                          <input
                            id="fullName"
                            {...register('fullName')}
                            type="text"
                            placeholder="Enter your full name"
                            autoComplete="name"
                            aria-invalid={Boolean(errors.fullName)}
                            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                            className={cn(inputClasses(Boolean(errors.fullName)), 'pl-10')}
                          />
                        </FormField>

                        <FormField
                          id="email"
                          label="Email address"
                          error={errors.email}
                          icon={Mail}
                          activeTone="sky"
                          hasValue={Boolean(String(emailValue || '').trim())}
                        >
                          <input
                            id="email"
                            {...register('email')}
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'email-error' : undefined}
                            className={cn(inputClasses(Boolean(errors.email)), 'pl-10')}
                          />
                        </FormField>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField
                          id="registration_number"
                          label="Registration no."
                          error={errors.registration_number}
                          icon={Contact}
                          activeTone="emerald"
                          hasValue={Boolean(String(regNoValue || '').trim())}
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
                          activeTone="violet"
                          hasValue={Boolean(String(rollNoValue || '').trim())}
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

                      <FormField
                        id="branch"
                        label="Branch"
                        error={errors.branch}
                        icon={GraduationCap}
                        activeTone="sky"
                        hasValue={Boolean(String(branchValue || '').trim())}
                      >
                        <BranchDropdown
                          value={branchValue}
                          onChange={(code) => setValue('branch', code, { shouldValidate: true })}
                          departments={departments}
                          loading={departmentsLoading}
                          disabled={isSubmitting || !departments.length}
                          hasError={Boolean(errors.branch)}
                        />
                      </FormField>

                      {!departmentsLoading && !departments.length && (
                        <div
                          role="status"
                          className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                        >
                          <span>
                            {departmentsFailed
                              ? 'Could not load branches.'
                              : 'No active branches are available.'}
                          </span>
                          <button
                            type="button"
                            onClick={() => reloadDepartments()}
                            className="font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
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
                          value={passwordValue}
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
                          value={confirmPasswordValue}
                          visible={showConfirmPassword}
                          onToggle={() => setShowConfirmPassword((value) => !value)}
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
                        activeTone="sky"
                        hasValue={Boolean(String(emailValue || '').trim())}
                      >
                        <input
                          id="email"
                          {...register('email')}
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'email-error' : undefined}
                          className={cn(inputClasses(Boolean(errors.email)), 'pl-10')}
                        />
                      </FormField>

                      <PasswordField
                        id="password"
                        label="Password"
                        error={errors.password}
                        registerProps={register('password')}
                        value={passwordValue}
                        visible={showPassword}
                        onToggle={() => setShowPassword((value) => !value)}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                      />

                      <div className="flex justify-end">
                        <Link
                          to="/forgot-password"
                          className="text-xs font-semibold text-zinc-600 underline-offset-4 transition-colors hover:text-zinc-950 hover:underline dark:text-zinc-400 dark:hover:text-white"
                        >
                          Forgot password?
                        </Link>
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || (isRegister && !departments.length)}
                    className={cn(primaryButton, 'group w-full')}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="motion-safe:animate-spin" />
                        {isRegister ? 'Creating account…' : 'Signing in…'}
                      </>
                    ) : (
                      <>
                        {submitLabel}
                        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>

                {/* Bottom Links */}
                <div className="mt-4 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
                  {isRegister ? (
                    <p className={cn('text-center text-sm', muted)}>
                      Already have an account?{' '}
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => switchTab('student-login')}
                        className="font-semibold text-zinc-950 underline-offset-4 hover:underline dark:text-white"
                      >
                        Sign in
                      </button>
                    </p>
                  ) : (
                    <p className={cn('text-center text-sm', muted)}>
                      {isFaculty ? 'Are you a student? ' : "Don't have an account? "}
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => switchTab(isFaculty ? 'student-login' : 'student-register')}
                        className="font-semibold text-zinc-950 underline-offset-4 hover:underline dark:text-white"
                      >
                        {isFaculty ? 'Student login' : 'Create an account'}
                      </button>
                    </p>
                  )}

                  <div className={cn('mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs [@media(max-height:720px)]:hidden', muted)}>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck size={14} className={ICON_COLOR.emerald} />
                      Secure authentication
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <LifeBuoy size={14} className={ICON_COLOR.sky} />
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