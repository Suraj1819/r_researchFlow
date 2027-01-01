import { flushSync } from 'react-dom';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import { useStandaloneMode } from '../../lib/standaloneMode';
import AuthToolbar from '../../components/pwa/AuthToolbar';
import { AUTH_MOTION, authMotionDuration, beginAuthRouteReveal, FeedbackOrb, authModalLink } from './AuthFeedback';
/* Load the background only when the auth route is opened. */
const LandingPage = lazy(() => import('./LandingPage'));

// Public registration preflight. Unlike the authenticated API helper, this
// endpoint does not require an existing user session or send the password.
const REGISTRATION_API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

async function prepareRegistration(email) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(`${REGISTRATION_API_BASE}/auth/prepare-registration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      cache: 'no-store',
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const error = new Error(body?.error?.message || 'Unable to check registration. Please try again.');
      error.code = body?.error?.code;
      throw error;
    }
    if (!['signup', 'verify_email'].includes(body?.next)) {
      throw new Error('Unable to check registration. Please try again.');
    }
    return body.next;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Registration check timed out. Please try again.');
    }
    if (error instanceof TypeError) {
      throw new Error('Unable to reach the registration server. Please try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function verificationDestination(email, authTab = 'student-login', requested = true) {
  return {
    destination: '/verify-email',
    state: {
      email,
      authTab,
      ...(requested ? { verificationRequestAt: Date.now() } : {}),
    },
    verifyEmail: true,
  };
}


/* -------------------------------------------------------
   Solid-Filled Geometric Icons (matching ProjectsPage)
------------------------------------------------------- */
const AUTH_ICON_BASE = '/researchFlowIcons';

function solidIcon(path, rule = 'evenodd', file = null) {
  return function SolidIcon({ size = 16, className, style, ...props }) {
    const [failed, setFailed] = useState(false);

    // Preserve the original glyph if a shared asset is missing.
    if (!file || failed) {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24"
          fill="currentColor" aria-hidden="true" focusable="false"
          className={cn('auth-glyph shrink-0', className)} style={style} {...props}>
          <path fillRule={rule} clipRule={rule} d={path} />
        </svg>
      );
    }

    const src = `${AUTH_ICON_BASE}/${file}`;
    return (
      <span aria-hidden="true" data-icon={file}
        className={cn('auth-glyph rf-auth-png relative inline-block shrink-0', className)}
        style={{ width: size, height: size, '--rf-auth-icon-url': `url("${src}")`, ...style }}
        {...props}>
        <img src={src} alt="" width={size} height={size} draggable={false}
          decoding="async" className="rf-auth-png-image" onError={() => setFailed(true)} />
        <span className="rf-auth-png-mask" />
      </span>
    );
  };
}

const CloseIcon = solidIcon('M6.4 4.98a1 1 0 0 0-1.42 1.42L10.58 12l-5.6 5.6a1 1 0 1 0 1.42 1.42l5.6-5.6 5.6 5.6a1 1 0 0 0 1.42-1.42L13.42 12l5.6-5.6a1 1 0 0 0-1.42-1.42L12 10.58 6.4 4.98Z', 'evenodd', 'rf-close.png');
const ArrowRight = solidIcon('M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z', 'evenodd', 'rf-arrow-right.png');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z', 'evenodd', 'rf-check.png');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z', 'evenodd', 'rf-chevron-down.png');
const Contact = solidIcon('M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm-4 10h8c0-2-1.8-3.3-4-3.3S5 15 5 17Zm10-8h4V7h-4v2Zm0 5h4v-2h-4v2Z', 'evenodd', 'rf-contact.png');
const Eye = solidIcon('M12 4.5C6.7 4.5 3 8.2 1 12c2 3.8 5.7 7.5 11 7.5S21 15.8 23 12c-2-3.8-5.7-7.5-11-7.5Zm0 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z', 'evenodd', 'rf-eye.png');
const EyeOff = solidIcon('M3 2 22 21l-1.5 1.5-4-4A11 11 0 0 1 12 19.5C6.7 19.5 3 15.8 1 12a17 17 0 0 1 4.1-5.1L1.5 3.5 3 2Zm5.3 8.1A4.5 4.5 0 0 0 14 15.8l-1.6-1.6a2.5 2.5 0 0 1-2.5-2.5l-1.6-1.6ZM12 4.5c5.3 0 9 3.7 11 7.5a16 16 0 0 1-3.1 4.2l-3.4-3.4A4.5 4.5 0 0 0 11.2 7.5L8.6 5A11 11 0 0 1 12 4.5Z', 'nonzero', 'rf-eye-off.png');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero', 'rf-layers.png');
const Hash = solidIcon('M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z', 'evenodd', 'rf-hash.png');
const Info = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z', 'evenodd', 'rf-info.png');
const Loader2 = solidIcon('M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z');
const LockKeyhole = solidIcon('M8.5 7.5a3.5 3.5 0 1 1 7 0V9h.75A2.75 2.75 0 0 1 19 11.75v6.5A2.75 2.75 0 0 1 16.25 21h-8.5A2.75 2.75 0 0 1 5 18.25v-6.5A2.75 2.75 0 0 1 7.75 9H8.5V7.5Zm2 1.5h3V7.5a1.5 1.5 0 0 0-3 0V9Zm1.5 4.25a1.25 1.25 0 0 1 .75 2.25v1.25a.75.75 0 0 1-1.5 0V15.5a1.25 1.25 0 0 1 .75-2.25Z', 'evenodd', 'rf-lock.png');
const Mail = solidIcon('M4 4h16a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 20 20H4a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 4 4Zm.5 3.5L12 13l7.5-5.5-1-1.5-6.5 4.8L5.5 6l-1 1.5Z', 'evenodd', 'rf-mail.png');
const ShieldCheck = solidIcon('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z', 'evenodd', 'rf-shield-check.png');
const User = solidIcon('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero', 'rf-user.png');
const UserPlus = solidIcon('M8.75 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM2 19c0-3.4 2.9-5.5 6.75-5.5 1.85 0 3.45.48 4.65 1.34V21H3.5A1.5 1.5 0 0 1 2 19.5V19Zm15-7h2v3.5h3.5v2H19V21h-2v-3.5h-3.5v-2H17V12Z', 'nonzero', 'rf-register.png');

const StudentRoleIcon = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero', 'rf-student.png');
const FacultyRoleIcon = solidIcon('M5.25 3.25A2.75 2.75 0 0 0 2.5 6v12a2.75 2.75 0 0 0 2.75 2.75h13.5A2.75 2.75 0 0 0 21.5 18V6a2.75 2.75 0 0 0-2.75-2.75H5.25Zm5.28 5.22a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Zm-2.22 4.62a.9.9 0 0 1 0 1.28l-2.3 2.3a.9.9 0 0 1-1.28 0l-1.1-1.1a.9.9 0 1 1 1.28-1.28l.46.46 1.66-1.66a.9.9 0 0 1 1.28 0Zm2.22.63a.9.9 0 0 1 .9-.9h4.5a.9.9 0 1 1 0 1.8h-4.5a.9.9 0 0 1-.9-.9Z', 'evenodd', 'rf-faculty.png');
const SignInIcon = solidIcon('M13 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7v-2h7V5h-7V3ZM11 6l6 6-6 6-1.5-1.5L13 13H2v-2h11L9.5 7.5 11 6Z', 'evenodd', 'rf-login.png');

/* -------------------------------------------------------
   Validation & Data
------------------------------------------------------- */
const dashboardFor = (role) => ['admin', 'coordinator'].includes(role) ? '/admin/dashboard' : ['faculty', 'reviewer'].includes(role) ? '/faculty/dashboard' : '/app/dashboard';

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
const TONES = {
  sky: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  teal: 'bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  violet: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  red: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
};

const ICON_COLOR = {
  sky: 'text-blue-600 dark:text-blue-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  violet: 'text-blue-600 dark:text-blue-400',
  red: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-zinc-400 dark:text-zinc-500',
};

const muted = 'text-zinc-600 dark:text-zinc-400';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-[#3159d4] bg-[#3159d4] text-white enabled:hover:bg-[#2749b9] dark:border-[#4567d8] dark:bg-[#4567d8] dark:enabled:hover:bg-[#3858c4]',
);

function inputClasses(hasError) {
  return cn(
    'min-h-12 w-full min-w-0 rounded-full border bg-zinc-50/85 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-500 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-zinc-800 sm:text-sm',
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 dark:border-rose-500/60 dark:focus:border-rose-400'
      : 'border-zinc-200 hover:border-zinc-300 focus:border-[#3159d4] focus:ring-[#3159d4]/10 dark:border-zinc-700 dark:hover:border-zinc-600 dark:focus:border-blue-400',
  );
}

const tabs = {
  'student-login': {
    title: 'Student login',
    subtitle: 'Sign in to your Research Flow Workspace.',
    heading: 'Student login',
    note: 'Your tasks, files, and supervisor feedback are waiting for you.',
    icon: StudentRoleIcon,
    tone: 'sky',
  },
  'student-register': {
    title: 'Create student account',
    subtitle: 'Enter your academic details to get started.',
    heading: 'Student registration',
    note: 'We will send a verification link to your email after you register.',
    icon: UserPlus,
    tone: 'violet',
  },
  'faculty-login': {
    title: 'Faculty login',
    subtitle: 'For faculty and authorized admin accounts.',
    heading: 'Faculty login',
    note: 'Faculty and Admin accounts use this shared sign-in.',
    icon: FacultyRoleIcon,
    tone: 'teal',
  },

};

/* -------------------------------------------------------
   Theme Toggle
------------------------------------------------------- */
const workspaceOptions = [
  { id: 'student-login', label: 'Student Login', icon: StudentRoleIcon },
  { id: 'student-register', label: 'Register', icon: UserPlus },
  { id: 'faculty-login', label: 'Faculty Login', icon: FacultyRoleIcon },
];

function RoleSelector({ activeTab, onSelectTab, disabled }) {
  const activeIndex = Math.max(0, workspaceOptions.findIndex(option => option.id === activeTab));
  return (
    <div role="group" aria-label="Choose account access" className="rf-auth-tabs grid grid-cols-3 gap-1.5 rounded-full border border-zinc-200/90 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="rf-tab-indicator-track" aria-hidden="true">
        <span className="rf-tab-indicator" data-role={activeTab} style={{ '--rf-tab-index': activeIndex }} />
      </div>
      {workspaceOptions.map(({id,label,icon:Icon})=>{
        const selected=activeTab===id;
        return <button key={id} type="button" disabled={disabled} aria-pressed={selected} onClick={()=>onSelectTab(id)}
          className={cn('rf-tab-button flex min-h-11 min-w-0 items-center justify-center gap-1 rounded-full px-1.5 py-2 text-xs font-semibold leading-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-60 sm:gap-1.5 sm:px-2.5 sm:text-[13px]', selected ? (id === 'faculty-login' ? 'text-teal-700 dark:text-teal-300' : 'text-[#3159d4] dark:text-blue-300') : 'text-zinc-600 dark:text-zinc-400')}>
          <Icon size={17} className="hidden shrink-0 min-[640px]:block"/><span className="min-w-0 text-center">{label}</span>
        </button>;
      })}
    </div>
  );
}

/* -------------------------------------------------------
   Form Primitives
------------------------------------------------------- */
function FormField({ id, label, error, optional = false, icon: Icon, activeTone = 'sky', hasValue = false, children }) {
  return (
    <div className="min-w-0">
      <div className="rf-field-label flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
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
        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-white"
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
    { label: 'Good', bar: 'bg-blue-500 dark:bg-blue-400' },
    { label: 'Strong', bar: 'bg-emerald-500 dark:bg-emerald-400' },
  ][score];

  return (
    <div className="rf-password-strength rounded-[14px] border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/60">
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

      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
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
  const [coords, setCoords] = useState(null);

  const selected = departments.find((d) => d.code === value);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = buttonRef.current?.closest('.rf-auth-dialog');
    const gap = 8;

    function updatePosition() {
      const button = buttonRef.current?.getBoundingClientRect();
      const modal = dialog?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!button || !modal || !menu) return;

      // Keep the list centered horizontally in the auth card, not in the
      // narrow trigger column. Respect the visible area on small screens.
      const vv = window.visualViewport;
      const visibleTop = vv?.offsetTop ?? 0;
      const visibleBottom = visibleTop + (vv?.height ?? window.innerHeight);
      const upper = Math.max(modal.top + gap, visibleTop + gap);
      const lower = Math.min(modal.bottom - gap, visibleBottom - gap);
      const available = Math.max(0, lower - upper);
      const preferred = Math.min(304, menu.scrollHeight + 2, available);
      const below = Math.max(0, lower - Math.max(upper, button.bottom + gap));
      const above = Math.max(0, Math.min(lower, button.top - gap) - upper);
      let top;
      let maxHeight;

      if (below >= preferred) {
        top = Math.max(upper, button.bottom + gap);
        maxHeight = preferred;
      } else if (above >= preferred) {
        maxHeight = preferred;
        top = Math.min(lower, button.top - gap) - preferred;
      } else {
        // Neither side has enough room: center the list inside the popup.
        maxHeight = preferred;
        top = upper + (available - preferred) / 2;
      }

      const next = { top: Math.round(top - modal.top - dialog.clientTop), maxHeight: Math.floor(maxHeight) };
      setCoords((prev) => prev?.top === next.top && prev?.maxHeight === next.maxHeight ? prev : next);
    }
    updatePosition();
    const frame = window.requestAnimationFrame(() => {
      updatePosition();
      const option = menuRef.current?.querySelector('[aria-selected="true"]') || menuRef.current?.querySelector('[role="option"]');
      option?.focus({ preventScroll: true });
      const menu = menuRef.current;
      if (option && menu) {
        const item = option.getBoundingClientRect();
        const list = menu.getBoundingClientRect();
        if (item.top < list.top) menu.scrollTop += item.top - list.top;
        else if (item.bottom > list.bottom) menu.scrollTop += item.bottom - list.bottom;
      }
    });
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(updatePosition) : null;
    if (dialog) observer?.observe(dialog);
    if (buttonRef.current) observer?.observe(buttonRef.current);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    window.visualViewport?.addEventListener('resize', updatePosition);
    window.visualViewport?.addEventListener('scroll', updatePosition);
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.visualViewport?.removeEventListener('resize', updatePosition);
      window.visualViewport?.removeEventListener('scroll', updatePosition);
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
      if (event.key === 'Escape') { setOpen(false); buttonRef.current?.focus({preventScroll:true}); }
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
        onClick={() => { if (!open) setCoords(null); setOpen((prev) => !prev); }}
        className={cn(
          inputClasses(hasError),
          'flex items-center justify-between gap-2 pl-10 pr-4 text-left',
          !selected && 'text-zinc-400 dark:text-zinc-500',
        )}
      >
        <span className="min-w-0 whitespace-normal break-words leading-5 [overflow-wrap:anywhere]">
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
            style={{ top: coords?.top ?? 0, maxHeight: coords?.maxHeight ?? 304, visibility: coords ? 'visible' : 'hidden' }}
            className="rf-branch-menu border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
            onKeyDown={(event) => {
              const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
              if (!keys.includes(event.key)) return;
              event.preventDefault();
              const options = Array.from(menuRef.current?.querySelectorAll('[role="option"]') || []);
              if (!options.length) return;
              const current = options.indexOf(document.activeElement);
              const index = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 :
                Math.max(0, Math.min(options.length - 1, current + (event.key === 'ArrowDown' ? 1 : -1)));
              options[index]?.focus();
            }}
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
                    buttonRef.current?.focus({preventScroll:true});
                  }}
                  className={cn(
                    'flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium leading-5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500',
                    active
                      ? 'bg-blue-50 text-[#3159d4] dark:bg-blue-500/15 dark:text-blue-300'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800',
                  )}
                >
                  <span className="min-w-0 whitespace-normal break-words [overflow-wrap:anywhere]">
                    {name} ({code})
                  </span>
                  {active && <Check size={14} className="shrink-0" />}
                </button>
              );
            })}
          </div>,
          document.getElementById('rf-auth-dialog') || document.body,
        )}
    </>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */
function normalizeAuthTab(tab) {
  return tab === 'staff-login' || tab === 'admin-login' ? 'faculty-login' : tab;
}

const authStyles = `
/* Shared ResearchFlow PNG system: currentColor keeps form and status icons consistent. */
.rf-auth-png{vertical-align:middle;}
.rf-auth-png-image,.rf-auth-png-mask{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
.rf-auth-png-image{object-fit:contain;opacity:0;}
.rf-auth-png-mask{background:currentColor;transform:scale(1.16);-webkit-mask:var(--rf-auth-icon-url) center / contain no-repeat;mask:var(--rf-auth-icon-url) center / contain no-repeat;}
.rf-auth-png:is([data-icon="rf-student.png"],[data-icon="rf-faculty.png"])>.rf-auth-png-mask{display:none;}
.rf-auth-png[data-icon="rf-student.png"]>.rf-auth-png-image{opacity:1;transform:scale(1.22);filter:hue-rotate(-45deg) saturate(.85) brightness(1.12);}
.rf-auth-png[data-icon="rf-faculty.png"]>.rf-auth-png-image{opacity:1;transform:scale(1.22);filter:hue-rotate(-90deg) saturate(.88) brightness(1.1);}
.dark .rf-auth-png[data-icon="rf-student.png"]>.rf-auth-png-image{filter:hue-rotate(-45deg) saturate(.82) brightness(1.35);}
.dark .rf-auth-png[data-icon="rf-faculty.png"]>.rf-auth-png-image{filter:hue-rotate(-90deg) saturate(.85) brightness(1.35);}

.rf-auth-background {width:100%;min-width:0;pointer-events:none;user-select:none}
.rf-auth-page {
  --rf-modal-edge:clamp(9px,2vw,22px);
  position:fixed;inset:0;z-index:1000;display:grid;place-items:center;
  padding:var(--rf-modal-edge);overflow:hidden;
  background:rgba(18,20,29,.48);
  backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);
  font-family:Inter,"Segoe UI",system-ui,sans-serif;isolation:isolate;
}
.rf-auth-page.rf-auth-standalone{background:#fafafa;backdrop-filter:none;-webkit-backdrop-filter:none;padding-top:max(var(--rf-modal-edge),env(safe-area-inset-top));padding-bottom:max(var(--rf-modal-edge),env(safe-area-inset-bottom))}
.dark .rf-auth-page.rf-auth-standalone{background:#09090b}
.rf-auth-standalone .rf-auth-dialog{box-shadow:none;max-height:100%}
.rf-auth-standalone .rf-auth-heading{padding-right:0}
.rf-auth-standalone .rf-auth-dialog:focus{outline:none}
.rf-auth-page *, .rf-auth-page *::before,.rf-auth-page *::after{box-sizing:border-box}
.rf-auth-page p,.rf-auth-page h1{overflow-wrap:break-word;text-wrap:pretty}
.rf-auth-dialog {
  position:relative;display:flex;flex-direction:column;
  width:var(--rf-dialog-width,min(100%,520px));max-width:100%;min-width:0;
  height:var(--rf-dialog-height,auto);
  transition:width 400ms cubic-bezier(.22,1,.36,1),height 400ms cubic-bezier(.22,1,.36,1);
  animation:rfDialogEnter .3s cubic-bezier(.22,1,.36,1);
  max-height:calc(100vh - 2 * var(--rf-modal-edge));
  max-height:calc(100dvh - 2 * var(--rf-modal-edge));
  border-radius:28px;border:1px solid #e8e8ed;
  background:#fff;color:#18181b;box-shadow:0 24px 70px -20px #171b3966;
}
.dark .rf-auth-dialog{background:#18181b;color:#fafafa;border-color:#3f3f46;box-shadow:0 25px 70px #0008}
.rf-auth-register .rf-auth-dialog{width:var(--rf-dialog-width,min(100%,680px))}
.rf-auth-scroll{flex:1 1 auto;min-height:0;max-height:inherit;overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;scrollbar-gutter:stable both-edges;overscroll-behavior:contain;border-radius:inherit}
.rf-auth-register .rf-auth-scroll,.rf-auth-scroll.rf-overflow-needed{overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#c8c9d0 transparent}
.dark .rf-auth-register .rf-auth-scroll,.dark .rf-auth-scroll.rf-overflow-needed{scrollbar-color:#52525b transparent}
.rf-auth-close{
  position:absolute;z-index:5;top:15px;right:15px;
  display:grid;place-items:center;width:36px;height:36px;
  border-radius:999px;border:1px solid #e7e7ec;color:#565662;background:#fff;
}
.rf-auth-close:hover{background:#f4f4f5;color:#18181b}
.dark .rf-auth-close{background:#27272a;border-color:#3f3f46;color:#d4d4d8}
.dark .rf-auth-close:hover{background:#3f3f46}
.rf-auth-card{min-width:0;padding:27px 30px 24px}
.rf-auth-heading{display:flex;align-items:center;gap:12px;padding-right:36px;margin-bottom:21px;min-height:50px}
.rf-auth-heading .rf-heading-icon{width:46px;height:46px;flex-shrink:0;border-radius:50%}
.rf-auth-heading h1{font-size:clamp(1.55rem,4vw,2rem);font-weight:650;line-height:1.15;letter-spacing:-.045em;margin:0}
.rf-auth-heading p{font-size:14px;line-height:1.45;margin-top:5px}
.rf-auth-tabs{position:relative;isolation:isolate;margin-bottom:20px}
.rf-tab-indicator-track{position:absolute;inset:4px;pointer-events:none;z-index:0;}
.rf-tab-indicator{position:absolute;inset-block:0;left:0;width:calc((100% - 12px)/3);border-radius:999px;background:#eaf0ff;box-shadow:0 1px 5px #18181b0a,inset 0 0 0 1px #d5e1fd;transform:translateX(calc(var(--rf-tab-index,0) * (100% + 6px)));transition:transform 400ms cubic-bezier(.22,1,.36,1),background-color 220ms ease,box-shadow 220ms ease;}
.dark .rf-tab-indicator{background:#22314b;box-shadow:0 1px 5px #0003,inset 0 0 0 1px #354d75;}
.rf-tab-indicator[data-role="faculty-login"]{background:#e2f5f0;box-shadow:0 1px 5px #18181b0a,inset 0 0 0 1px #cae8df;}
.dark .rf-tab-indicator[data-role="faculty-login"]{background:#153c39;box-shadow:0 1px 5px #0003,inset 0 0 0 1px #245451;}
.rf-tab-button{position:relative;z-index:1;transition:color 200ms ease;}
.rf-tab-button[aria-pressed="false"]:hover{color:#3159d4;}
.dark .rf-tab-button[aria-pressed="false"]:hover{color:#93b4ff;}
.rf-tab-panel{min-width:0;}
.rf-auth-dialog[data-tab-switching="true"] .rf-submit-morph:disabled{opacity:1;cursor:wait;}

.rf-auth-tabs button:nth-of-type(2) span{white-space:nowrap}
.rf-auth-form>*+*{margin-top:15px}
.rf-auth-bottom{margin-top:17px;padding-top:14px}
.rf-auth-register .rf-auth-card{padding:28px 28px 22px}
.rf-auth-register .rf-auth-form>*+*{margin-top:12px}
.rf-auth-register .rf-auth-bottom{margin-top:14px;padding-top:12px}
.rf-auth-register .rf-auth-footnote{display:none}
.rf-auth-register .rf-branch-field{grid-column:1/-1;min-width:0}
.rf-branch-menu{
  position:absolute;left:50%;transform:translateX(-50%);z-index:120;
  width:min(520px,calc(100% - 32px));overflow-y:auto;overflow-x:hidden;
  overscroll-behavior:contain;scrollbar-width:thin;border-radius:20px;
  animation:rfBranchOpen .18s cubic-bezier(.22,1,.36,1);
}
@keyframes rfBranchOpen{from{opacity:0;transform:translate(-50%,5px)}to{opacity:1;transform:translate(-50%,0)}}
@media(min-width:720px){
  .rf-auth-register .rf-register-details{grid-template-columns:repeat(2,minmax(0,1fr))}
  .rf-auth-register .rf-register-details .rf-field-label{gap:3px}
  .rf-auth-register .rf-register-details .rf-field-label label{font-size:12px;white-space:nowrap}
  .rf-auth-register .rf-register-details .rf-field-label>span{padding:0;background:transparent;font-size:10px}
}
@media(max-width:540px){
  .rf-auth-dialog{border-radius:24px}
  .rf-auth-card,.rf-auth-register .rf-auth-card{padding:22px 18px 18px}
  .rf-auth-heading{gap:10px;padding-right:30px;margin-bottom:16px}
  .rf-auth-heading .rf-heading-icon{width:40px;height:40px;border-radius:50%}
  .rf-auth-heading h1{font-size:clamp(1.4rem,5.5vw,1.8rem)}
  .rf-auth-heading p{font-size:13px}
  .rf-auth-close{top:11px;right:11px;width:34px;height:34px}
  .rf-auth-tabs{margin-bottom:16px}
  .rf-auth-tabs button{min-height:42px;font-size:11px}
  .rf-auth-form>*+*{margin-top:12px}
  .rf-auth-bottom{margin-top:14px;padding-top:11px}
  .rf-auth-footnote{display:none}
}
@media(max-height:600px){
  .rf-auth-card{padding-block:19px 16px}
  .rf-auth-heading{margin-bottom:14px}
  .rf-auth-heading .rf-heading-icon{width:40px;height:40px}
  .rf-auth-heading h1{font-size:1.6rem}
  .rf-auth-heading p{font-size:13px}
  .rf-auth-tabs{margin-bottom:13px}
  .rf-auth-form>*+*{margin-top:10px}
  .rf-auth-bottom{margin-top:12px;padding-top:10px}
  .rf-auth-footnote{display:none}
}
@keyframes rfDialogEnter{from{opacity:0;transform:translateY(10px) scale(.975)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes rfRegisterEnter{from{opacity:.25;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}

@keyframes rfAuthIn{from{opacity:.7;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}



/* Independent card and circular feedback: the card only fades.
   Only the submit button and the separate orb change size. */
.rf-auth-dialog{--rf-motion:cubic-bezier(.22,1,.36,1);--rf-orb-size:48px;isolation:isolate;background:transparent;border-color:transparent;box-shadow:none}
.dark .rf-auth-dialog{background:transparent;border-color:transparent;box-shadow:none}
.rf-auth-dialog .rf-morph-surface{
  position:absolute;z-index:-1;inset:-1px;border-radius:inherit;background:#fff;
  border:1px solid #e8e8ed;box-shadow:0 24px 70px -20px #171b3966;
  opacity:1;transition:opacity 190ms ease;
}
.dark .rf-auth-dialog .rf-morph-surface{background:#18181b;border-color:#3f3f46;box-shadow:0 25px 70px #0008}
.rf-auth-dialog .rf-morph-form{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;opacity:1;transition:opacity 190ms ease,visibility 0s;}
.rf-auth-dialog[data-phase]:not([data-phase="idle"]){outline:none;width:var(--rf-frozen-width,100%);height:var(--rf-frozen-height,var(--rf-dialog-height));}
.rf-auth-dialog[data-phase="collapse"],.rf-auth-dialog[data-phase="pending"]{--rf-orb-size:82px;--rf-time:420ms;}
.rf-auth-dialog[data-phase="smile"],.rf-auth-dialog[data-phase="sad"]{--rf-orb-size:108px;--rf-time:300ms;}
.rf-auth-dialog[data-phase="logo"]{--rf-orb-size:148px;--rf-time:540ms;}
.rf-auth-dialog:is([data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-morph-surface,
.rf-auth-dialog:is([data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-morph-form{
  opacity:0;visibility:hidden;pointer-events:none;transition:opacity 190ms ease,visibility 0s 190ms;
}
.rf-auth-dialog[data-phase="restore"] .rf-morph-surface,
.rf-auth-dialog[data-phase="restore"] .rf-morph-form{opacity:1;visibility:visible;transition:opacity 350ms ease 120ms,visibility 0s 120ms;}
.rf-submit-morph{position:relative;display:flex;margin-inline:auto;transition:width 260ms var(--rf-motion),padding 260ms var(--rf-motion),opacity 160ms ease;}
.rf-submit-morph .rf-submit-label{display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;transition:opacity 140ms ease,transform 220ms var(--rf-motion);}
.rf-auth-dialog:is([data-phase="press"],[data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-submit-morph{width:48px;padding-inline:0;opacity:1;}
.rf-auth-dialog:is([data-phase="press"],[data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-submit-label{opacity:0;transform:scale(.85);}
.rf-orb{position:fixed;z-index:10;left:50%;top:50%;width:var(--rf-orb-size);height:var(--rf-orb-size);transform:translate(-50%,-50%);display:grid;place-items:center;pointer-events:none;opacity:0;
 transition:left var(--rf-time,520ms) var(--rf-motion),top var(--rf-time,520ms) var(--rf-motion),width var(--rf-time,520ms) var(--rf-motion),height var(--rf-time,520ms) var(--rf-motion),opacity 180ms ease;}
/* The orb is its own white circle, anchored to a single center. */
.rf-auth-dialog .rf-orb{isolation:isolate;}
.rf-auth-dialog .rf-orb::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:50%;background:#fff;border:1px solid #e8e8ed;box-shadow:0 18px 55px -14px #12152c55;transition:background-color 220ms ease,border-color 220ms ease,box-shadow 220ms ease;}
.rf-auth-dialog[data-phase="press"] .rf-orb::before{background:#3159d4;border-color:transparent;box-shadow:none;}
.rf-auth-dialog[data-phase="press"] .rf-orb{left:var(--rf-button-x,50%);top:var(--rf-button-y,50%);opacity:1;transition:opacity 130ms ease 90ms;}
.rf-auth-dialog:is([data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-orb{opacity:1;left:50%;top:50%;}
.rf-auth-dialog[data-phase="restore"]{--rf-orb-size:108px;}
.rf-auth-dialog[data-phase="restore"] .rf-orb{opacity:0;left:50%;top:50%;transition:opacity 230ms ease,width 520ms var(--rf-motion),height 520ms var(--rf-motion);}
.rf-orb-ring,.rf-orb-face,.rf-orb-logo{position:absolute;display:grid;place-items:center;transition:opacity 250ms ease,transform 450ms var(--rf-motion);}
.rf-orb-ring{inset:13px;opacity:1;transition:opacity 200ms ease,inset 520ms var(--rf-motion);}
.rf-orb-ring::before{content:"";position:absolute;inset:0;border:2px solid #e4e4e7;border-top-color:#3159d4;border-right-color:#8199ed;border-radius:50%;animation:rfOrbSpin .88s linear infinite;transition:border-color 240ms ease,border-width 240ms ease;}
.rf-auth-dialog[data-phase="idle"] .rf-orb-ring::before,.rf-auth-dialog:is([data-phase="smile"],[data-phase="sad"],[data-phase="restore"]) .rf-orb-ring::before{animation-play-state:paused;}
.rf-auth-dialog[data-phase="press"] .rf-orb-ring{inset:14px;}
.rf-auth-dialog[data-phase="press"] .rf-orb-ring::before{border-width:2px;border-color:#ffffff55;border-top-color:white;border-right-color:white;}

.dark .rf-auth-dialog[data-phase="press"] .rf-orb-ring::before{border-color:#ffffff55;border-top-color:white;border-right-color:white;}
.rf-auth-dialog[data-phase="restore"] .rf-orb-ring{opacity:0;}
.rf-auth-dialog[data-phase="smile"] .rf-orb-ring::before{border-color:#05966930;}
.rf-auth-dialog[data-phase="sad"] .rf-orb-ring::before{border-color:#e11d4830;}


.rf-auth-dialog[data-phase="logo"] .rf-orb-ring{inset:12px;opacity:1;}


.rf-orb-bot{position:absolute;inset:28%;display:grid;place-items:center;pointer-events:none;opacity:0;transform:scale(.82);transition:opacity 110ms ease,transform 220ms var(--rf-motion);}
.rf-orb-bot img{display:block;width:100%;height:100%;object-fit:contain;user-select:none;}

.rf-auth-dialog:is([data-phase="collapse"],[data-phase="pending"]) .rf-orb-bot{opacity:1;transform:scale(1);transition:opacity 170ms ease 60ms,transform 260ms var(--rf-motion) 60ms;}

.rf-auth-dialog:is([data-phase="collapse"],[data-phase="pending"]) .rf-orb-bot img{animation:rfBotBreathe 1.65s ease-in-out infinite;transform-origin:center;}
@keyframes rfBotBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.075)}}
.rf-orb-face{inset:14%;border-radius:50%;opacity:0;transform:scale(.72);color:#059669;background:transparent;}
.rf-orb-face img,.rf-orb-face svg{position:absolute;display:block;width:100%;height:100%;object-fit:contain;user-select:none;}
.rf-orb-face .rf-orb-mascot{inset:0;opacity:0;}
.rf-orb-face .rf-orb-face-fallback{inset:10%;width:80%;height:80%;}
.rf-orb-face[data-mascot-ready="true"] .rf-orb-mascot{opacity:1;}
.rf-orb-face[data-mascot-ready="true"] .rf-orb-face-fallback{visibility:hidden;}
.rf-orb-face--sad{color:#e11d48;}


.rf-auth-dialog[data-phase="smile"] .rf-orb-face--smile,.rf-auth-dialog[data-phase="sad"] .rf-orb-face--sad{opacity:1;transform:scale(1);transition:opacity 170ms ease 80ms,transform 290ms cubic-bezier(.18,.8,.25,1.12) 80ms;}

.rf-orb-logo{inset:20%;opacity:0;transform:scale(.82);border-radius:50%;overflow:hidden;}
.rf-orb-logo img{width:100%;height:100%;object-fit:contain;border-radius:50%;}
.rf-orb-logo .rf-logo-fallback{display:none;font-size:32px;font-weight:750;letter-spacing:-.06em;color:#3159d4;}
.rf-orb-logo[data-missing="true"] img{display:none;}.rf-orb-logo[data-missing="true"] .rf-logo-fallback{display:block;}
.rf-auth-dialog[data-phase="logo"] .rf-orb-logo{opacity:1;transform:scale(1);transition:opacity 240ms ease 130ms,transform 380ms var(--rf-motion) 130ms;}
.rf-orb-halo{position:absolute;inset:0;border:1.5px solid #8399f3;border-radius:50%;opacity:0;}
.rf-auth-dialog[data-phase="logo"] .rf-orb-halo{animation:rfOrbRipple 580ms 100ms var(--rf-motion) both;}
.rf-auth-dialog[data-phase="logo"] .rf-orb-halo--two{animation-delay:210ms;}
.rf-auth-dialog[data-phase="logo"] .rf-orb::before{animation:rfOrbGlint 600ms 100ms ease-out both;}
@keyframes rfOrbSpin{to{transform:rotate(360deg)}}
@keyframes rfOrbRipple{0%{opacity:0;transform:scale(.9)}20%{opacity:.42}100%{opacity:0;transform:scale(1.58)}}

@keyframes rfOrbGlint{0%,100%{box-shadow:0 18px 55px -14px #12152c55}45%{box-shadow:0 16px 48px -12px #3159d466}}
@media(max-height:420px){.rf-auth-dialog[data-phase="logo"]{--rf-orb-size:120px}}

@media(prefers-reduced-motion:reduce){.rf-auth-page *,.rf-auth-page *::before,.rf-auth-page *::after{animation:none!important;transition-duration:0ms!important;transition-delay:0ms!important}}
`;

/* Route-based modal: keep the existing landing links and Supabase sign-in flow.
   Scroll lock and keyboard handling are cleaned up on close or navigation. */
function useAuthModal({ dialogRef, backgroundRef, closeRef, busyRef, navigate, standalone }) {
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const body = document.body;
    const background = backgroundRef.current;
    const previousActive = document.activeElement;
    const previous = {
      rootOverflow:root.style.overflow,
      bodyOverflow:body.style.overflow,
      bodyPadding:body.style.paddingRight,
      inert:background?.inert,
    };
    const scrollbar = Math.max(0,window.innerWidth-root.clientWidth);
    if(scrollbar>0){
      const currentPadding=parseFloat(window.getComputedStyle(body).paddingRight)||0;
      body.style.paddingRight=`${currentPadding+scrollbar}px`;
    }
    root.style.overflow='hidden';
    body.style.overflow='hidden';
    if(background)background.inert=true;
    (standalone ? dialogRef.current : closeRef.current)?.focus({preventScroll:true});

    function dismiss() {
      if(!standalone && !busyRef.current) navigate('/',{replace:true});
    }
    function keyHandler(event) {
      const dialog=dialogRef.current;
      if(!dialog)return;
      if(event.key==='Escape'){
        // The branch list owns Escape while expanded; don't close the entire auth popup.
        if(dialog.querySelector('[role="listbox"]'))return;
        event.preventDefault();
        dismiss();
        return;
      }
      if(event.key!=='Tab')return;
      if(busyRef.current){event.preventDefault();dialog.focus({preventScroll:true});return;}
      const elements=Array.from(dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'))
        .filter(el=>el.getClientRects().length>0 && !el.closest('[aria-hidden="true"]'));
      if(!elements.length){event.preventDefault();dialog.focus();return;}
      const first=elements[0],last=elements[elements.length-1],active=document.activeElement;
      if(event.shiftKey && (active===first || !dialog.contains(active))){event.preventDefault();last.focus();}
      else if(!event.shiftKey && (active===last || !dialog.contains(active))){event.preventDefault();first.focus();}
    }
    document.addEventListener('keydown',keyHandler);
    return () => {
      document.removeEventListener('keydown',keyHandler);
      root.style.overflow=previous.rootOverflow;
      body.style.overflow=previous.bodyOverflow;
      body.style.paddingRight=previous.bodyPadding;
      if(background)background.inert=previous.inert;
      if(previousActive instanceof HTMLElement && previousActive.isConnected)previousActive.focus({preventScroll:true});
    };
  },[dialogRef, backgroundRef, closeRef, busyRef, navigate, standalone]);
}

// The visual sequence has a single source of truth. The server request runs
// concurrently; a quick response never skips the feedback, and a slow one
// keeps the same spinner visible until verification finishes.
const pause = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const prefersLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function AuthPage() {
  const navigate = useNavigate();
  const standalone = useStandaloneMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const { signIn, signUp, isAuthenticated, role } = useAuth();

  const initialTab = normalizeAuthTab(searchParams.get('tab'));
  const [activeTab, setActiveTab] = useState(
    Object.hasOwn(tabs, initialTab) ? initialTab : 'student-login',
  );

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [phase, setPhase] = useState('idle');
  const [tabSwitching, setTabSwitching] = useState(false);
  const selectedTabRef = useRef(activeTab);
  const previousTabRef = useRef(activeTab);
  const tabSwitchRef = useRef(false);
  const tabTimerRef = useRef(null);
  const headingRef = useRef(null);
  const panelRef = useRef(null);
  const pageRef = useRef(null);
  const isSubmitting = phase !== 'idle';
  const dialogRef = useRef(null);
  const backgroundRef = useRef(null);
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const formRef = useRef(null);
  const submitRef = useRef(null);
  const [overflowNeeded, setOverflowNeeded] = useState(false);
  const closeRef = useRef(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(false);
  const runRef = useRef(0);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; runRef.current += 1; clearTimeout(tabTimerRef.current); };
  }, []);
  useAuthModal({dialogRef, backgroundRef, closeRef, busyRef, navigate, standalone});
  const closePopup = () => {
    if (!standalone && !busyRef.current) navigate('/', { replace: true });
  };
  useLayoutEffect(() => {
    if (formRef.current) formRef.current.inert = isSubmitting;
  }, [isSubmitting]);

  const isRegister = activeTab === 'student-register';
  const isFaculty = activeTab === 'faculty-login';

  // Measure the target layout at its final width, before painting. Height
  // and width then interpolate together instead of chasing each other frame by frame.
  useLayoutEffect(() => {
    const page = pageRef.current;
    const dialog = dialogRef.current;
    const viewport = scrollRef.current;
    const content = contentRef.current;
    if (!page || !dialog || !viewport || !content) return undefined;
    let frame = 0;
    let targetWidth = null;
    const px = value => parseFloat(value) || 0;
    function measure(force = false) {
      if (busyRef.current) return;
      const pageStyle = getComputedStyle(page);
      const dialogStyle = getComputedStyle(dialog);
      const available = page.clientWidth - px(pageStyle.paddingLeft) - px(pageStyle.paddingRight);
      const nextWidth = Math.max(0, Math.min(isRegister ? 680 : 520, available));
      if (!nextWidth) return;
      // Ignore intermediate horizontal layouts while the width transition runs.
      if (!force && targetWidth === nextWidth && Math.abs(dialog.offsetWidth - nextWidth) > 1) return;
      targetWidth = nextWidth;
      const borderX = px(dialogStyle.borderLeftWidth) + px(dialogStyle.borderRightWidth);
      const borderY = px(dialogStyle.borderTopWidth) + px(dialogStyle.borderBottomWidth);
      const gutter = Math.max(0, viewport.offsetWidth - viewport.clientWidth);
      const previousWidth = content.style.width;
      const targetContentWidth = Math.max(0, nextWidth - borderX - gutter);
      // Measure the real form, not a duplicate with conflicting input IDs.
      content.style.width = targetContentWidth + 'px';
      const naturalHeight = Math.ceil(content.offsetHeight + borderY);
      content.style.width = previousWidth;
      const maxHeight = page.clientHeight - px(pageStyle.paddingTop) - px(pageStyle.paddingBottom);
      const nextHeight = Math.max(0, Math.min(naturalHeight, maxHeight));
      const widthValue = nextWidth + 'px';
      const heightValue = nextHeight + 'px';
      if (dialog.style.getPropertyValue('--rf-dialog-width') !== widthValue) dialog.style.setProperty('--rf-dialog-width', widthValue);
      if (dialog.style.getPropertyValue('--rf-dialog-height') !== heightValue) dialog.style.setProperty('--rf-dialog-height', heightValue);
    }
    measure(true);
    function schedule(force = false) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => measure(force));
    }
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
    observer?.observe(content);
    const onResize = () => schedule(true);
    const onTransitionEnd = event => {
      if (event.target === dialog && event.propertyName === 'width') schedule(true);
    };
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    dialog.addEventListener('transitionend', onTransitionEnd);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      dialog.removeEventListener('transitionend', onTransitionEnd);
    };
  }, [activeTab, isSubmitting, isRegister]);

  // Heading and form enter from the selected tab's direction. The selector
  // is never remounted, so the pill slides continuously even on rapid clicks.
  useLayoutEffect(() => {
    const oldTab = previousTabRef.current;
    previousTabRef.current = activeTab;
    if (oldTab === activeTab || prefersLessMotion()) return undefined;
    const from = workspaceOptions.findIndex(option => option.id === oldTab);
    const to = workspaceOptions.findIndex(option => option.id === activeTab);
    const direction = to > from ? 1 : -1;
    const elements = [headingRef.current, panelRef.current].filter(Boolean);
    const animations = elements.map((element, index) => element.animate?.([
      { opacity: 0.18, transform: 'translateX(' + (direction * (index ? 18 : 12)) + 'px)' },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 320, delay: index ? 60 : 20, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })).filter(Boolean);
    return () => animations.forEach(animation => animation.cancel());
  }, [activeTab]);

  useEffect(() => {
    const viewport=scrollRef.current;
    const content=contentRef.current;
    if (!viewport || !content) return undefined;
    viewport.scrollTop=0;
    if (isRegister) { setOverflowNeeded(false); return undefined; }
    function measure() {
      setOverflowNeeded(viewport.scrollHeight > viewport.clientHeight + 2);
    }
    measure();
    const observer=typeof ResizeObserver==='function' ? new ResizeObserver(measure) : null;
    observer?.observe(viewport);
    observer?.observe(content);
    window.addEventListener('resize',measure);
    window.visualViewport?.addEventListener('resize',measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize',measure);
      window.visualViewport?.removeEventListener('resize',measure);
    };
  }, [isRegister, activeTab]);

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
    if (!isAuthenticated || busyRef.current || isSubmitting) return;
    if (role === 'admin' || role === 'coordinator') {
      navigate('/admin/dashboard', { replace: true });
    } else if (role === 'faculty' || role === 'reviewer') {
      navigate('/faculty/dashboard', { replace: true });
    } else if (role === 'student') {
      navigate('/app/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, isSubmitting, navigate]);

  const switchTab = (tab, syncUrl = true) => {
    if (busyRef.current || !Object.hasOwn(tabs, tab) || tab === selectedTabRef.current) return;
    selectedTabRef.current = tab;
    clearTimeout(tabTimerRef.current);
    const animate = !prefersLessMotion();
    tabSwitchRef.current = animate;
    setTabSwitching(animate);
    setActiveTab(tab);
    setShowPassword(false);
    setShowConfirmPassword(false);
    reset();
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (syncUrl) setSearchParams({ tab }, { replace: true });
    if (animate) {
      tabTimerRef.current = setTimeout(() => {
        tabSwitchRef.current = false;
        if (mountedRef.current) setTabSwitching(false);
      }, 420);
    }
  };

  const queryTab = normalizeAuthTab(searchParams.get('tab')) || 'student-login';
  useEffect(() => {
    if (Object.hasOwn(tabs, queryTab) && queryTab !== selectedTabRef.current && !busyRef.current) {
      switchTab(queryTab, false);
    }
  }, [queryTab, isSubmitting]);

  // Authentication work only. Do not publish success until the provider has
  // verified the session and account role. Keep email verification separate.
  const authenticate = async (values) => {
    if (isRegister) {
      if (!departments.some(({ code }) => code === values.branch)) {
        throw new Error('Select an available branch before registering.');
      }
      const email = values.email.trim().toLowerCase();
      const next = await prepareRegistration(email);
      if (next === 'verify_email') return verificationDestination(email);

      const { data, error } = await signUp({
        email,
        password: values.password,
        metadata: {
          full_name: values.fullName.trim(),
          role: 'student',
          registration_number: values.registration_number?.trim() || null,
          roll_number: values.roll_number?.trim() || null,
          branch: values.branch,
        },
      });
      // Supabase enforces uniqueness, including registrations racing with
      // the preflight. Recheck ambiguous/duplicate responses on the server,
      // rather than treating an obfuscated user as a new account.
      const duplicateError = error && ['user_already_exists', 'email_exists'].includes(error.code);
      const ambiguous = !error && !data?.session &&
        Array.isArray(data?.user?.identities) && data.user.identities.length === 0;

      if (duplicateError || ambiguous) {
        const retryNext = await prepareRegistration(email);
        if (retryNext === 'verify_email') return verificationDestination(email);
        throw new Error('Unable to complete registration. Please try again.');
      }
      if (error) throw error;
      if (!data?.session) {
        return verificationDestination(email);
      }
      // Preserve the existing additional profile update. A profile update
      // failure must not be portrayed as a failed account creation.
      let warning = '';
      if (data.user?.id) {
        try {
          const { error: profileError } = await supabase.from('profiles').update({
            full_name: values.fullName.trim(),
            registration_number: values.registration_number?.trim() || null,
            roll_number: values.roll_number?.trim() || null,
            branch: values.branch,
          }).eq('id', data.user.id);
          if (profileError) throw profileError;
        } catch (error) {
          console.error('Profile update error:', error);
          warning = 'Account created, but some profile details may need updating.';
        }
      }
      return { destination: '/app/dashboard', warning };
    }
    const { error, role: verifiedRole } = await signIn({
      email: values.email.trim(),
      password: values.password,
      portal: isFaculty ? 'faculty' : 'student',
    });
    if (error) {
      // A password sign-in explicitly rejected for unconfirmed email can
      // continue to verification without creating or replacing an account.
      if (error.code === 'email_not_confirmed') {
        return {
          destination: '/verify-email',
          state: { email: values.email.trim(), authTab: isFaculty ? 'faculty-login' : 'student-login' },
          verifyEmail: true,
        };
      }
      const invalid = ['invalid_credentials', 'PORTAL_ROLE_MISMATCH'].includes(error.code);
      throw new Error(invalid ? 'Invalid credentials.' : error.message || 'Unable to sign in.');
    }
    return { destination: dashboardFor(verifiedRole) };
  };

  const onSubmit = async (values) => {
    if (busyRef.current || tabSwitchRef.current || !mountedRef.current) return;
    const dialog = dialogRef.current;
    const button = submitRef.current;
    if (!dialog || !button) return;

    busyRef.current = true;
    const run = ++runRef.current;
    const current = () => mountedRef.current && runRef.current === run;
    const minimal = prefersLessMotion();
    // Freeze the card at its original size. Only its opacity changes;
    // the separate orb animates from the button to the viewport center.
    dialog.style.animationName = 'none';
    const target = button.getBoundingClientRect();
    const backdrop = pageRef.current?.getBoundingClientRect();
    const originX = backdrop?.left || 0;
    const originY = backdrop?.top || 0;
    dialog.style.setProperty('--rf-frozen-width', `${dialog.offsetWidth}px`);
    dialog.style.setProperty('--rf-frozen-height', `${dialog.offsetHeight}px`);
    dialog.style.setProperty('--rf-button-x', `${target.left + target.width / 2 - originX}px`);
    dialog.style.setProperty('--rf-button-y', `${target.top + target.height / 2 - originY}px`);
    dialog.focus({ preventScroll: true });

    let fast = false;
    const advance = async (next, duration = 0) => {
      if (!current()) return false;
      flushSync(() => setPhase(next));
      // Commit and trigger CSS transitions before the next state, including
      // instant responses and reduced-motion settings.
      if (duration) {
        await pause(authMotionDuration(next, minimal, fast));
      }
      return current();
    };
    const intro = async () => {
      if (!await advance('press', AUTH_MOTION.press)) return false;
      if (!await advance('collapse', AUTH_MOTION.collapse)) return false;
      return advance('pending');
    };
    // Start the request and animation together; determine the fast path
    // when the orb reaches center. There is no extra pending timer.
    let settled = false;
    const request = authenticate(values).then(
      (result) => { settled = true; return { ok: true, result }; },
      (error) => { settled = true; return { ok: false, error }; },
    );
    const motion = intro().then(ready => { fast = settled; return ready; });
    const [ready, outcome] = await Promise.all([motion, request]);
    if (!ready || !current()) return;

    if (!outcome.ok) {
      if (!await advance('sad', AUTH_MOTION.sad)) return;
      // Start restoring the existing card and show the toast as the form
      // begins fading back in. Do not remount or replay the modal entrance.
      const restoration = advance('restore', AUTH_MOTION.restore);
      if (!minimal) await pause(120);
      if (!current()) return;
      toast.error(outcome.error?.message || 'Something went wrong. Please try again.');
      if (!await restoration || !current()) return;
      busyRef.current = false;
      flushSync(() => setPhase('idle'));
      dialog.style.removeProperty('--rf-frozen-height');
      dialog.style.removeProperty('--rf-frozen-width');
      submitRef.current?.focus({ preventScroll: true });
      return;
    }

    if (!await advance('smile', AUTH_MOTION.smile)) return;
    if (!await advance('logo', AUTH_MOTION.logo)) return;
    const { destination, state, warning, verifyEmail } = outcome.result;
    // Keep the success bubble mounted until navigation actually replaces
    // this route. Never reset to the login form after a successful response.
    try { beginAuthRouteReveal(dialog); } catch { /* Never block authentication for visual effects. */ }
    navigate(destination, { replace: true, state });
    if (warning) toast(warning);
    if (verifyEmail) toast('Check your email or request a new verification link.');
  };

  const currentContent = tabs[activeTab] || tabs['student-login'];
  const HeadingIcon = currentContent.icon;

  const submitLabel = isRegister ? 'Create account' : 'Sign in';

  const popup = (
    <div ref={pageRef} className={cn("rf-auth-page", isRegister && "rf-auth-register", standalone && "rf-auth-standalone")} onClick={(event) => {
      if (event.target === event.currentTarget) closePopup();
    }}>
      <style>{authStyles}</style>
      <div
        id="rf-auth-dialog" ref={dialogRef} role="dialog" aria-modal="true"
        aria-labelledby={isSubmitting ? undefined : 'rf-auth-title'}
        aria-label={isSubmitting ? 'Research Flow authentication' : undefined}
        tabIndex={-1} className="rf-auth-dialog" data-phase={phase}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && event.animationName === 'rfDialogEnter') {
            event.currentTarget.style.animationName = 'none';
          }
        }} data-tab-switching={tabSwitching ? "true" : "false"}
      >
        <div className="rf-morph-surface" aria-hidden="true" />
        <FeedbackOrb />
        {isSubmitting && <span className="sr-only" role="status" aria-live="polite">{phase === 'sad' ? 'Authentication failed' : phase === 'smile' ? 'Authentication successful' : phase === 'logo' ? 'Opening Research Flow Workspace' : phase === 'restore' ? 'Returning to form' : 'Verifying account'}</span>}
        <div ref={formRef} className="rf-morph-form" aria-hidden={isSubmitting ? true : undefined}>
        {!standalone && <button ref={closeRef} type="button" disabled={isSubmitting} aria-label="Close authentication" title="Close" onClick={closePopup} className="rf-auth-close focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-40"><CloseIcon size={19} /></button>}
        <div ref={scrollRef} className={cn("rf-auth-scroll", !isRegister && overflowNeeded && "rf-overflow-needed")}>
          <div ref={contentRef} className="rf-auth-card">
            {standalone && <AuthToolbar disabled={isSubmitting} />}
            <div ref={headingRef} className="rf-auth-heading">
              <span className={cn('rf-heading-icon grid place-items-center',TONES[currentContent.tone])}><HeadingIcon size={23}/></span>
              <div className="min-w-0">
                <h1 id="rf-auth-title">{currentContent.title}</h1>
                <p className={muted}>{currentContent.subtitle}</p>
              </div>
            </div>
            <RoleSelector activeTab={activeTab} onSelectTab={switchTab} disabled={isSubmitting}/>

                <div ref={panelRef} className="rf-tab-panel">
                {/* Form */}
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className={cn("rf-auth-form space-y-4",isRegister && "rf-register-form")}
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

                      <div className="rf-register-details grid gap-3 sm:grid-cols-2">
                        <FormField
                          id="registration_number"
                          label="Registration no."
                          error={errors.registration_number}
                          icon={Contact}
                          activeTone="sky"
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
                        <div className="rf-branch-field sm:col-span-2">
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
                        </div>
                      </div>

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
                            className="font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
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
                          state={{ authTab: activeTab, email: emailValue || '' }}
                          onClick={(event) => authModalLink(event, navigate, '/forgot-password', { state: { authTab: activeTab, email: emailValue || '' } }, 'recovery')}
                          className="text-xs font-semibold text-[#3159d4] underline-offset-4 transition-colors hover:underline dark:text-blue-300"
                        >
                          Forgot password?
                        </Link>
                      </div>
                    </>
                  )}

                  <button
                    ref={submitRef}
                    type="submit"
                    disabled={isSubmitting || tabSwitching || (isRegister && !departments.length)}
                    aria-label={isSubmitting ? (isRegister ? 'Creating account' : 'Signing in') : submitLabel}
                    className={cn(primaryButton, 'group min-h-12 w-full rf-submit-morph')}
                  >
                    <span className="rf-submit-label">{isRegister ? <UserPlus size={16}/> : <SignInIcon size={16}/>} {submitLabel}<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
                  </button>
                </form>

                {/* Bottom Links */}
                <div className="rf-auth-bottom mt-4 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
                  {isRegister ? (
                    <p className={cn('text-center text-sm', muted)}>
                      Already have an account?{' '}
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => switchTab('student-login')}
                        className="font-semibold text-[#3159d4] underline-offset-4 hover:underline dark:text-blue-300"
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
                        className="font-semibold text-[#3159d4] underline-offset-4 hover:underline dark:text-blue-300"
                      >
                        {isFaculty ? 'Student login' : 'Create an account'}
                      </button>
                    </p>
                  )}

                  <div className={cn('rf-auth-footnote mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs', muted)}>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck size={14} className={ICON_COLOR.emerald} />
                      Secure authentication
                    </span>

                  </div>
                </div>
                </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );


  return (
    <>
      {!standalone && <div ref={backgroundRef} className="rf-auth-background" aria-hidden="true">
        <Suspense fallback={<div className="min-h-svh bg-zinc-50 dark:bg-zinc-950" />}>
          <LandingPage />
        </Suspense>
      </div>}
      {typeof document === 'undefined' ? popup : createPortal(popup, document.body)}
    </>
  );
}
