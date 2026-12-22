import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  GraduationCap,
  Hash, BookOpen, Building2, AlignLeft,
  BriefcaseBusiness,
  Palette,
  Accessibility,
  Sun,
  Moon,
  Monitor,
  Globe,
  Github,
  Linkedin,
  Link as LinkIcon,
  EyeOff,
  BellRing,
  MessageSquare,
  FileText,
  LockKeyhole,
  Share2,
  ChevronRight,
  Copy,
  Download,
  SlidersHorizontal,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import { useTheme } from '../../lib/ThemeContext';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const UserRound = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

const Bell = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M12 2a2 2 0 0 1 2 2v.3a6.5 6.5 0 0 1 4.5 6.2V14l2 2.5a1 1 0 0 1-.8 1.6H4.3a1 1 0 0 1-.8-1.6l2-2.5v-3.5A6.5 6.5 0 0 1 10 4.3V4a2 2 0 0 1 2-2Zm-3 17h6a3 3 0 0 1-6 0Z" /></Icon>
);

const ShieldCheck = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" /></Icon>
);

const Camera = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M8 4h8l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2Zm4 5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" /></Icon>
);

const Save = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h12l5 5v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a3 3 0 0 1 3-3Zm1 2v6h11V4Zm0 10v6h12v-6Z" /></Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const Check = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 12l2-2 4 4 10-10 2 2L9 18Z" />
  </Icon>
);

const Mail = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 3v2l8 5 8-5V7l-8 5Z" />
  </Icon>
);

const Eye = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 4c4.2 0 8 3 10 8-2 5-5.8 8-10 8S4 17 2 12c2-5 5.8-8 10-8Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z" />
  </Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const RotateCcw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z" /></Icon>
);

const SettingsIcon = (props) => (
  <Icon {...props}><path transform="translate(2 0) scale(.84)" fillRule="evenodd" d="M10 2h4l.6 2.6 2 .9L19 4l2.8 2.8-1.5 2.3.9 2 2.8.7v4l-2.8.7-.9 2 1.5 2.3L19 23.6l-2.4-1.5-2 .9-.6 2.6h-4L9.4 23l-2-.9L5 23.6l-2.8-2.8 1.5-2.3-.9-2L0 15.8v-4l2.8-.7.9-2-1.5-2.3L5 4l2.4 1.5 2-.9ZM12 9a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Z" /></Icon>
);

const ExternalLink = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z" />
  </Icon>
);

const Plus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z" />
  </Icon>
);

const X = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const AlertCircle = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const layoutStyles = `
  .settings-page {
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: settings / inline-size;
    padding-block-start: 0.35rem;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }

  .settings-page input, .settings-page select, .settings-page textarea { box-sizing: border-box; }
  .settings-page select { padding-right: 2rem; }
  .settings-grid { grid-template-columns: minmax(0, 1fr); }
  .settings-options { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .settings-detail-panel {
    display: grid;
    align-content: start;
    gap: 1rem;
  }
  @container settings (min-width: 44rem) {
    .settings-grid { grid-template-columns: minmax(12rem, 14rem) minmax(0, 1fr); }
    .settings-options { grid-template-columns: minmax(0, 1fr); }
  }

  @media (min-width: 1024px) {
    @container settings (min-width: 44rem) {
      .settings-preferences {
        position: sticky;
        top: 5rem;
        align-self: start;
        max-block-size: calc(100dvh - 6rem);
        overflow-y: auto;
      }
    }
  }
`;

const BRAND = {
  name: 'Research Flow Workspace',
  tagline: 'Student project workspace',
};

/* Card and icon styles */
const card = 'min-w-0 rounded-[28px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 sm:rounded-[32px]';

const muted = 'text-zinc-600 dark:text-zinc-400';

const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-full';

const TONES = {
  sky: 'bg-zinc-100/90 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  emerald:
    'bg-zinc-100/90 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  amber:
    'bg-zinc-100/90 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  violet:
    'bg-zinc-100/90 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  indigo:
    'bg-zinc-100/90 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-200 dark:ring-zinc-400/20',
  orange:
    'bg-zinc-100/90 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  rose:
    'bg-zinc-100/90 text-zinc-700 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-400/20',
  neutral:
    'bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200/70 dark:bg-white/[0.08] dark:text-zinc-300 dark:ring-white/10',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-violet-600 dark:text-violet-300',
  indigo: 'text-indigo-600 dark:text-indigo-300',
  orange: 'text-orange-600 dark:text-orange-300',
  rose: 'text-rose-600 dark:text-rose-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

/* Cohesive Rounded Pill Buttons */
const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#3D5875] hover:bg-[#304862] px-5 text-sm font-semibold text-white shadow-sm shadow-zinc-600/20 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#3D5875] dark:text-white ';

const secondaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-zinc-300/90 bg-white/90 px-4 text-sm font-medium text-zinc-700 shadow-sm transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-zinc-200 ';

const inputClass =
  'min-h-12 w-full min-w-0 rounded-full border border-zinc-300/90 bg-white/95 px-4 py-2.5 text-base text-zinc-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15 dark:border-white/15 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20 sm:text-sm';

const textareaClass =
  'w-full min-w-0 rounded-[28px] border border-zinc-300/90 bg-white/95 px-4 py-3 text-base text-zinc-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 dark:border-white/15 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20 sm:text-sm';

const labelClass =
  'mb-1.5 block text-xs font-semibold tracking-wide text-zinc-700 dark:text-zinc-300';

const DEFAULT_PREFERENCES = {
  notifications: {
    email: true,
    projectUpdates: true,
    feedback: true,
    deadlines: true,
    announcements: true,
  },
  privacy: {
    showProfile: true,
    showGithub: true,
    showLinkedin: true,
    showPortfolio: true,
  },
  accessibility: {
    reducedMotion: false,
    compactMode: false,
    fontScale: 'default',
  },
};

const SUGGESTED_SKILLS = [
  'React',
  'Python',
  'Machine Learning',
  'UI/UX Design',
  'Node.js',
  'Data Analytics',
  'SQL',
  'Research Writing',
];

function readPreferences() {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const saved = localStorage.getItem('rf-settings-preferences');
    if (!saved) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(saved);
    return {
      notifications: {
        ...DEFAULT_PREFERENCES.notifications,
        ...parsed.notifications,
      },
      privacy: { ...DEFAULT_PREFERENCES.privacy, ...parsed.privacy },
      accessibility: {
        ...DEFAULT_PREFERENCES.accessibility,
        ...parsed.accessibility,
      },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function readValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value === 'true';
  } catch {
    return fallback;
  }
}

function readSkills() {
  if (typeof window === 'undefined') return ['React', 'Python'];
  try {
    const saved = localStorage.getItem('rf-profile-skills');
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : ['React', 'Python'];
  } catch {
    return ['React', 'Python'];
  }
}

/* -------------------------------------------------------
   Reusable Components
------------------------------------------------------- */

function SectionHeading({ icon: Icon, title, description, tone = 'neutral', badge }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3.5">
        <div className={cn(iconBox, 'h-11 w-11', TONES[tone], ICON[tone])}>
          <Icon size={19} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-white">
              {title}
            </h3>
            {badge && (
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                  TONES[tone],
                )}
              >
                {badge}
              </span>
            )}
          </div>
          <p className={cn('mt-0.5 text-xs leading-5', muted)}>{description}</p>
        </div>
      </div>
    </div>
  );
}

function PreferenceToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
  tone = 'neutral',
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className={cn(iconBox, 'mt-0.5 h-9 w-9', TONES[checked ? tone : 'neutral'], ICON[checked ? tone : 'neutral'])}>
            <Icon size={16} />
          </span>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            {title}
          </p>
          {description && (
            <p className={cn('mt-0.5 text-xs leading-5', muted)}>{description}</p>
          )}
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/25',
          checked
            ? 'border-zinc-600 bg-zinc-600 dark:border-zinc-500 dark:bg-zinc-500'
            : 'border-zinc-300 bg-zinc-200 dark:border-white/15 dark:bg-white/10',
        )}
      >
        <span
          className={cn(
            'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform',
            checked ? 'translate-x-[23px]' : 'translate-x-1',
          )}
        />
      </button>
    </div>
  );
}

function ThemeOption({
  value,
  currentTheme,
  onSelect,
  icon: Icon,
  title,
  description,
  previewClass,
}) {
  const selected = currentTheme === value;

  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      aria-pressed={selected}
      className={cn(
        'group flex flex-col justify-between rounded-[26px] border p-4 text-left transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/25',
        selected
          ? 'border-zinc-400 bg-zinc-100 shadow-sm dark:border-zinc-400/50 dark:bg-zinc-800'
          : 'border-zinc-200/90 bg-white/80 dark:border-white/10 dark:bg-white/[0.03] ',
      )}
    >
      <div>
        {/* Mini UI Preview Box */}
        <div
          className={cn(
            'mb-3.5 h-16 w-full overflow-hidden rounded-2xl border p-2.5 transition-transform ',
            previewClass,
          )}
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-zinc-400" />
            <span className="h-2 w-2 rounded-full bg-zinc-400" />
            <span className="h-2 w-2 rounded-full bg-zinc-400" />
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <span className="h-4 w-4 rounded-full bg-zinc-500/80" />
            <div className="flex-1 space-y-1">
              <div className="h-1.5 w-2/3 rounded-full bg-current opacity-25" />
              <div className="h-1.5 w-1/2 rounded-full bg-current opacity-15" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full',
              selected ? TONES.violet : TONES.neutral,
            )}
          >
            <Icon size={18} />
          </div>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
              selected
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300',
            )}
          >
            {selected && <Check size={12} />}
            {selected ? 'Active' : 'Select'}
          </span>
        </div>

        <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
          {title}
        </p>
        <p className={cn('mt-1 text-xs leading-5', muted)}>{description}</p>
      </div>
    </button>
  );
}

/* -------------------------------------------------------
   Breadcrumb Bar
------------------------------------------------------- */

/* -------------------------------------------------------
   Data Loader
------------------------------------------------------- */

async function loadAcademicDepartments() {
  const { data, error } = await supabase
    .from('departments')
    .select('code, name')
    .eq('is_active', true)
    .order('name');

  if (!error) return data || [];

  const fallback = await supabase.rpc('researchflow_active_department_options');
  if (fallback.error) throw error || fallback.error;
  return fallback.data || [];
}

/* -------------------------------------------------------
   Main Settings Page
------------------------------------------------------- */

const professionalLinks = [
  { key: 'github_url', preference: 'showGithub', label: 'GitHub', icon: Github, tone: 'neutral' },
  { key: 'linkedin_url', preference: 'showLinkedin', label: 'LinkedIn', icon: Linkedin, tone: 'sky' },
  { key: 'portfolio_url', preference: 'showPortfolio', label: 'Portfolio', icon: Globe, tone: 'emerald' },
];

function getWebLink(value) {
  if (!value?.trim()) return '';
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

function ProfessionalLinks({ profile, preferences, onEdit }) {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const links = professionalLinks.map((item) => ({
    ...item,
    url: getWebLink(profile?.[item.key]),
    include: preferences.privacy[item.preference],
  }));
  const shareableLinks = links.filter((item) => item.url && item.include);
  const shareText = shareableLinks.map(({ label, url }) => `${label}: ${url}`).join('\n');
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function shareLinks(copyOnly) {
    if (!shareText || busy) return;
    setBusy(true);
    setStatus(null);

    try {
      if (!copyOnly && canShare) {
        await navigator.share({ title: 'Professional links', text: shareText });
        setStatus({ text: 'Share sheet completed.', error: false });
      } else {
        await navigator.clipboard.writeText(shareText);
        setStatus({ text: 'Professional links copied.', error: false });
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        setStatus({ text: 'Sharing failed. You can copy the URLs from the cards below.', error: true });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={cn(card, 'p-4 sm:p-6')} aria-label="Professional links">
      <SectionHeading icon={LinkIcon} tone="emerald" title="Professional links"
        description="Share your saved GitHub, LinkedIn and Portfolio links. Privacy preferences control which links are included."
      />
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {links.map(({ key, label, icon: Icon, tone, url, include }) => (
          <article key={key} className="min-w-0 rounded-[28px] border border-zinc-100 bg-white/90 p-3.5 transition-[border-color,box-shadow,transform] motion-reduce:transition-none dark:border-white/10 dark:bg-zinc-900/80 ">
            <div className="flex items-center gap-2.5">
              <span className={cn(iconBox, 'h-8 w-8', TONES[url ? tone : 'neutral'], ICON[url ? tone : 'neutral'])}><Icon size={16} aria-hidden="true" /></span>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">{label}</h3>
            </div>
            {url ? (
              <>
                <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <span className="min-w-0 truncate">{url.replace(/^https?:\/\//, '')}</span>
                  <ExternalLink size={12} aria-hidden="true" className="shrink-0" />
                </a>
                {!include && <p className={cn('mt-1 text-xs', muted)}>Excluded from sharing</p>}
              </>
            ) : <p className={cn('mt-2 text-xs', muted)}>Not connected</p>}
          </article>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => shareLinks(false)} disabled={!shareText || busy} className={primaryButton}>
          <Share2 size={15} aria-hidden="true" /> Share links
        </button>
        {canShare && (
          <button type="button" onClick={() => shareLinks(true)} disabled={!shareText || busy} className={secondaryButton}>
            <Copy size={15} aria-hidden="true" /> Copy links
          </button>
        )}
        <button type="button" onClick={onEdit} className={secondaryButton}>
          <LinkIcon size={15} aria-hidden="true" /> Edit links
        </button>
      </div>
      {status && <p role={status.error ? 'alert' : 'status'} className={cn('mt-3 rounded-xl p-2.5 text-sm', TONES[status.error ? 'amber' : 'emerald'])}>{status.text}</p>}
    </section>
  );
}

export default function SettingsPage() {
  const pageRef = useRef(null);
  const { profile, user, refreshProfile, applyUpdatedProfile } = useAuth();
  const saveLock = useRef(false);
  const { themePreference: theme, setTheme } = useTheme();
  const fileInputRef = useRef(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFeedback, setRefreshFeedback] = useState(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });

      // The app shell can scroll independently of the browser window.
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);


  const [activeTab, setActiveTab] = useState('profile');
  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-registration-departments'],
    queryFn: loadAcademicDepartments,
    enabled: activeTab === 'profile',
    staleTime: 30 * 60_000,
    gcTime: 60 * 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
    retry: false,
  });

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [preferences, setPreferences] = useState(readPreferences);
  const [showEmail, setShowEmail] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [skills, setSkills] = useState(readSkills);
  const [skillInput, setSkillInput] = useState('');

  const [profileVisible, setProfileVisible] = useState(() =>
    readValue('rf-profile-visible', true),
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, errors, dirtyFields },
  } = useForm({
    defaultValues: {
      full_name: '',
      bio: '',
      registration_number: '',
      roll_number: '',
      academic_year: '',
      semester: '',
      session_year: '',
      branch: '',
      github_url: '',
      linkedin_url: '',
      portfolio_url: '',
    },
  });

  const watchedValues = watch();

  useEffect(() => {
    if (!profile) return;
    reset({
      full_name: profile.full_name || '',
      bio: profile.bio || '',
      registration_number: profile.registration_number || '',
      roll_number: profile.roll_number || '',
      academic_year: profile.academic_year || '',
      semester: profile.semester || '',
      session_year: profile.session_year || '',
      branch: profile.branch || '',
      github_url: profile.github_url || '',
      linkedin_url: profile.linkedin_url || '',
      portfolio_url: profile.portfolio_url || '',
    }, { keepDirtyValues: true });
    setAvatarPreview(
      profile.avatar_url || profile.avatar || profile.profile_picture || '',
    );
  }, [profile, reset]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'rf-settings-preferences',
        JSON.stringify(preferences),
      );
    } catch {
      toast.error('Could not save preferences in this browser.');
    }
  }, [preferences]);

  useEffect(() => {
    try {
      localStorage.setItem('rf-profile-visible', String(profileVisible));
    } catch {
      /* keep for session */
    }
  }, [profileVisible]);

  useEffect(() => {
    try {
      localStorage.setItem('rf-profile-skills', JSON.stringify(skills));
    } catch {
      /* keep for session */
    }
  }, [skills]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      'rf-reduced-motion',
      preferences.accessibility.reducedMotion,
    );
    document.documentElement.classList.toggle(
      'rf-compact-mode',
      preferences.accessibility.compactMode,
    );
    return () => {
      document.documentElement.classList.remove('rf-reduced-motion');
      document.documentElement.classList.remove('rf-compact-mode');
    };
  }, [preferences.accessibility]);

  /* Dynamic Profile Completion Percentage */
  const updatePreference = (group, key, value) => {
    setPreferences((current) => ({
      ...current,
      [group]: { ...current[group], [key]: value },
    }));
  };

  const addSkill = (rawSkill) => {
    const clean = rawSkill.trim();
    if (!clean) return;
    if (skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      toast.info(`${clean} is already added.`);
      setSkillInput('');
      return;
    }
    if (skills.length >= 12) {
      toast.error('You can add up to 12 skill tags.');
      return;
    }
    setSkills((prev) => [...prev, clean]);
    setSkillInput('');
  };

  const removeSkill = (target) => {
    setSkills((prev) => prev.filter((item) => item !== target));
  };

  async function handleRefresh() {
    if (refreshing || saving || uploadingAvatar) return;
    setRefreshing(true);
    setRefreshFeedback(null);
    try {
      setPreferences(readPreferences());
      setProfileVisible(readValue('rf-profile-visible', true));
      const refreshedProfile = await refreshProfile();
      setRefreshFeedback(refreshedProfile
        ? Object.keys(dirtyFields).length ? 'Settings refreshed. Unsaved profile edits were kept.' : 'Profile and preferences refreshed.'
        : 'Preferences reloaded. The profile could not be refreshed.');
    } catch {
      setRefreshFeedback('Could not refresh settings. Please try again.');
    } finally {
      setRefreshing(false);
    }
  }

  const saveProfile = async (values) => {
    if (saveLock.current || refreshing || uploadingAvatar) return;
    saveLock.current = true;
    setSaving(true);
    try {
      const payload = {
        full_name: values.full_name.trim(),
        bio: values.bio.trim(),
        registration_number: values.registration_number.trim(),
        roll_number: values.roll_number.trim(),
        academic_year: values.academic_year,
        semester: values.semester,
        session_year: values.session_year.trim() || null,
        branch: values.branch.trim() || null,
        github_url: values.github_url.trim(),
        linkedin_url: values.linkedin_url.trim(),
        portfolio_url: values.portfolio_url.trim(),
      };
      const changed = Object.fromEntries(Object.entries(payload).filter(([key, value]) =>
        dirtyFields[key] && String(value ?? '') !== String(profile?.[key] ?? '').trim()
      ));
      if (!Object.keys(changed).length) { reset(values); toast.info('No profile changes to save.'); return; }
      const result = await api.updateProfile(changed);
      if (result?.profile && applyUpdatedProfile) applyUpdatedProfile(result.profile);
      else if (refreshProfile) await refreshProfile();
      const saved = result?.profile;
      reset(saved ? Object.fromEntries(Object.keys(values).map(key => [key, saved[key] ?? ''])) : values);
      toast.success('Profile updated successfully.');
    } catch (error) {
      console.error('Profile update failed:', error);
      toast.error(
        error?.message || 'Unable to update your profile. Please try again.',
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  const handleAvatarSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please select a JPG, PNG or WebP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Avatar size must be less than 2 MB.');
      event.target.value = '';
      return;
    }

    setUploadingAvatar(true);
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarPreview(String(reader.result || ''));
      setUploadingAvatar(false);
      toast.success('Photo preview updated for this session. Permanent upload is not configured.');
    };
    reader.onerror = () => {
      setUploadingAvatar(false);
      toast.error('Could not read that image. Try another file.');
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const copyEmailToClipboard = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      toast.success('Email copied to clipboard.');
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error('Could not copy email.');
    }
  };

  const saveAllPreferences = () => {
    try {
      localStorage.setItem(
        'rf-settings-preferences',
        JSON.stringify(preferences),
      );
      localStorage.setItem('rf-profile-visible', String(profileVisible));
      toast.success('Your preferences have been saved.');
    } catch {
      toast.error('Could not save settings in this browser.');
    }
  };

  const resetPreferences = () => {
    setPreferences({
      notifications: { ...DEFAULT_PREFERENCES.notifications },
      privacy: { ...DEFAULT_PREFERENCES.privacy },
      accessibility: { ...DEFAULT_PREFERENCES.accessibility },
    });
    setProfileVisible(true);
    setTheme('light');
    try {
      localStorage.removeItem('rf-settings-preferences');
      localStorage.setItem('rf-profile-visible', 'true');
    } catch {
      /* state still reset */
    }
    toast.success('Preferences reset to defaults.');
  };

  const exportSettingsBackup = () => {
    try {
      const snapshot = {
        exportedAt: new Date().toISOString(),
        workspace: BRAND.name,
        profile: watchedValues,
        skills,
        preferences,
        profileVisible,
        theme,
      };
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `researchflow-settings-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Settings backup downloaded.');
    } catch {
      toast.error('Unable to export settings backup.');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserRound, tone: 'sky' },
    { id: 'appearance', label: 'Appearance', icon: Palette, tone: 'violet' },
    { id: 'notifications', label: 'Notifications', icon: Bell, tone: 'amber' },
    { id: 'privacy', label: 'Privacy', icon: ShieldCheck, tone: 'emerald' },
    {
      id: 'accessibility',
      label: 'Accessibility',
      icon: Accessibility,
      tone: 'orange',
    },
    {
      id: 'account',
      label: 'Data & Backup',
      icon: SlidersHorizontal,
      tone: 'rose',
    },
  ];

  const displayName =
    watchedValues.full_name?.trim() || profile?.full_name || 'Your profile';
  const email = user?.email || profile?.email || profile?.user?.email || '';
  const bioLength = watchedValues.bio?.length || 0;
  const filledFields = Object.values(watchedValues).filter(value => String(value ?? '').trim()).length;
  const fieldCount = Object.keys(watchedValues).length || 1;
  const completion = Math.round(filledFields / fieldCount * 100);

  return (
    <div ref={pageRef} className="settings-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>

      {/* Top Pill Breadcrumb */}
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Settings', icon: SettingsIcon }]} />
      </div>

      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className={cn(iconBox, 'h-11 w-11 sm:h-14 sm:w-14', TONES.indigo, ICON.indigo)}>
              <SettingsIcon size={23} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                Settings &amp; Preferences
              </h1>
              <p className={cn('mt-1 text-sm leading-5 sm:leading-6', muted)}>
                Manage your profile, appearance, notifications and privacy.
              </p>
            </div>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || saving || uploadingAvatar}
              aria-busy={refreshing}
              className={cn(secondaryButton, 'min-w-0 whitespace-nowrap px-2.5 text-xs sm:px-4 sm:text-sm')}
            >
              <RefreshCw size={15} aria-hidden="true" className={cn(ICON.indigo, 'shrink-0', refreshing && 'motion-safe:animate-spin')} />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
            <button type="button" onClick={resetPreferences} disabled={refreshing} className={cn(secondaryButton, 'min-w-0 whitespace-nowrap px-2.5 text-xs sm:px-4 sm:text-sm')}>
              <RotateCcw size={15} aria-hidden="true" className={cn(ICON.rose, 'shrink-0')} />
              <span>Reset<span className="hidden sm:inline"> defaults</span></span>
            </button>
          </div>
        </div>
        {refreshFeedback && (
          <p role="status" className={cn('mt-3 rounded-xl px-3 py-2 text-sm', TONES.neutral)}>{refreshFeedback}</p>
        )}
      </section>

      {/* Unsaved Changes Alert Pill */}
      {isDirty && activeTab === 'profile' && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-zinc-300/80 bg-zinc-50 px-4 py-2.5 shadow-sm dark:border-zinc-500/30 dark:bg-zinc-800"
        >
          <div className="flex items-center gap-2.5 text-xs font-semibold text-zinc-900 dark:text-zinc-200 sm:text-sm">
            <AlertCircle size={16} className="shrink-0 text-zinc-600" />
            <span>You have unsaved profile changes.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 transition dark:border-zinc-500/30 dark:bg-black/30 dark:text-zinc-200"
            >
              Discard
            </button>
            <button
              type="button"
              disabled={!isDirty || saving || uploadingAvatar || refreshing}
              onClick={handleSubmit(saveProfile)}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}
              {saving ? "Saving…" : "Save now"}
            </button>
          </div>
        </div>
      )}

      <div className="settings-grid grid min-w-0 items-start gap-4 sm:gap-5">
        <aside className="settings-preferences min-w-0 space-y-3">
          <section aria-label="Account summary" className={cn(card, 'flex min-w-0 items-center gap-3 p-3.5 sm:p-4')}>
            <span className={cn(iconBox, 'relative h-11 w-11 overflow-hidden sm:h-12 sm:w-12', ICON.sky)}>
              <UserRound size={22} aria-hidden="true" />
              {avatarPreview && (
                <img
                  key={avatarPreview}
                  src={avatarPreview}
                  alt=""
                  onError={(event) => { event.currentTarget.hidden = true; }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </span>
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold leading-5 text-zinc-950 dark:text-white">{displayName}</p>
              {email && <p className={cn('mt-0.5 break-all text-xs leading-4', muted)}>{email}</p>}
            </div>
          </section>
          <section className={cn(card, 'hidden p-4 md:block')}>
            <div className="flex items-center justify-between gap-2 text-sm font-semibold text-zinc-900 dark:text-white"><span>Profile details</span><span>{completion}%</span></div>
            <div role="progressbar" aria-label="Profile fields filled" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10"><div className="h-full rounded-full bg-[#3D5875] transition-all" style={{width: `${completion}%`}} /></div>
            <p className={cn('mt-2 text-xs', muted)}>{filledFields} of {fieldCount} fields filled</p>
          </section>
          <div className={cn(card, 'min-w-0 p-2.5 sm:p-3')}>
            <h2 className="mb-2 flex items-center gap-2 px-2 text-sm font-semibold text-zinc-950 dark:text-white">
              <SlidersHorizontal size={16} aria-hidden="true" className={ICON.indigo} />
              Preferences
            </h2>
            <nav aria-label="Settings preferences" className="settings-options grid min-w-0 gap-2">
              {tabs.map(({ id, label, icon: Icon, tone }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-pressed={active}
                    className={cn(
                      'flex min-h-11 min-w-0 items-center gap-1.5 rounded-full border border-transparent px-3 py-2 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 sm:gap-2 sm:text-sm',
                      active
                        ? TONES[tone]
                        : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/5 ',
                    )}
                  >
                    <span className={cn(iconBox, 'h-7 w-7', ICON[tone])}>
                      <Icon size={14} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 break-words">{label}</span>
                    {active && <ChevronRight size={14} aria-hidden="true" className={cn('shrink-0', ICON[tone])} />}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="settings-detail-panel min-w-0">
          {activeTab === 'profile' && (
            <>
              {/* Card 1: Sky Colored Personal Info Card */}
              <section className={card}>
                <div className="p-3.5 sm:p-6">
                  <SectionHeading
                    icon={UserRound}
                    tone="sky"
                    badge="Public Identity"
                    title="Profile information"
                    description="Update your photo, display name and short bio shown across Research Flow Workspace."
                  />

                  {/* Avatar Upload Strip */}
                  <div className="flex flex-col gap-4 rounded-[28px] border border-zinc-200/70 bg-white/75 p-4 dark:border-white/10 dark:bg-black/20 sm:flex-row sm:items-center">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800 text-2xl font-bold text-white shadow-md ring-4 ring-white dark:ring-white/10">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Your profile"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        displayName.charAt(0).toUpperCase()
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                        Profile photo
                      </p>
                      <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                        JPG, PNG or WebP. Maximum file size: 2 MB.
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleAvatarSelect}
                      />
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={uploadingAvatar}
                          onClick={() => fileInputRef.current?.click()}
                          className={secondaryButton}
                        >
                          {uploadingAvatar ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Camera size={15} className={ICON.sky} />
                          )}
                          {uploadingAvatar ? 'Reading...' : 'Change photo'}
                        </button>
                        {avatarPreview && (
                          <button
                            type="button"
                            onClick={() => {
                              setAvatarPreview('');
                              toast.info('Photo cleared for this session.');
                            }}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50/80 px-3.5 text-xs font-semibold text-zinc-700 transition dark:border-zinc-500/25 dark:bg-zinc-500/10 dark:text-zinc-300"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSubmit(saveProfile)}
                    className="mt-6 space-y-5"
                  >
                    <div>
                      <label className={labelClass} htmlFor="full_name">
                        Full name
                      </label>
                      <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-7 w-7", TONES[String(watchedValues.full_name ?? "").trim() ? "sky" : "neutral"], ICON[String(watchedValues.full_name ?? "").trim() ? "sky" : "neutral"])}><UserRound size={15} /></span><input
                        id="full_name"
                        {...register('full_name', {
                          required: 'Full name is required.',
                        })}
                        aria-invalid={Boolean(errors.full_name)}
                        className={cn(inputClass, 'pl-12')}
                        placeholder="Enter your full name"
                      /></div>
                      {errors.full_name && (
                        <p className="mt-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                          {errors.full_name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          className="text-xs font-semibold tracking-wide text-zinc-700 dark:text-zinc-300"
                          htmlFor="bio"
                        >
                          Bio &amp; research summary
                        </label>
                        <span className="rounded-full bg-zinc-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-500/15 dark:text-zinc-300">
                          {bioLength} / 500
                        </span>
                      </div>
                      <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-4 h-7 w-7", TONES[String(watchedValues.bio ?? "").trim() ? "violet" : "neutral"], ICON[String(watchedValues.bio ?? "").trim() ? "violet" : "neutral"])}><AlignLeft size={15} /></span><textarea
                        id="bio"
                        {...register('bio')}
                        rows={3}
                        maxLength={500}
                        className={cn(textareaClass, 'resize-y pl-12')}
                        placeholder="Tell teammates and mentors about your skills and project interests..."
                      /></div>
                    </div>

                    <div>
                      <label className={labelClass} htmlFor="account_email">
                        Account email address
                      </label>
                      <div className="relative">
                        <Mail
                          size={17}
                          className={cn(
                            'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2',
                            ICON[String(email ?? "").trim() ? "sky" : "neutral"],
                          )}
                        />
                        <input
                          id="account_email"
                          type="text"
                          value={showEmail ? email : (email ? "••••••••••••" : "")}
                          readOnly
                          className={cn(inputClass, 'pl-11 pr-24')}
                          placeholder="Email linked to your account"
                        />
                        <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                          {email && (
                            <button
                              type="button"
                              onClick={copyEmailToClipboard}
                              aria-label="Copy email"
                              className="grid h-9 w-9 place-items-center rounded-full text-zinc-500 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 "
                            >
                              {copiedEmail ? (
                                <Check size={16} className="text-zinc-600" />
                              ) : (
                                <Copy size={16} />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setShowEmail((v) => !v)}
                            aria-label={showEmail ? 'Hide email' : 'Show email'}
                            className="grid h-9 w-9 place-items-center rounded-full text-zinc-500 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 "
                          >
                            {showEmail ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                        </div>
                      </div>
                      <p className={cn('mt-1.5 text-xs', muted)}>
                        Verified login email (read-only).
                      </p>
                    </div>

                    {/* Skills editor is available on tablet and desktop. */}
                    <div className="hidden rounded-[28px] md:block border border-zinc-200/70 bg-white/75 p-4 dark:border-white/10 dark:bg-black/20">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          Skills &amp; Domain Tags
                        </p>
                        <span className={cn('text-[11px]', muted)}>
                          {skills.length}/12 tags
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100/90 py-1 pl-3 pr-2 text-xs font-semibold text-zinc-800 ring-1 ring-inset ring-zinc-200/70 dark:bg-zinc-500/20 dark:text-zinc-200 dark:ring-zinc-400/20"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeSkill(skill)}
                              aria-label={`Remove ${skill}`}
                              className="inline-flex h-4 w-4 items-center justify-center rounded-full "
                            >
                              <X size={11} />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addSkill(skillInput);
                            }
                          }}
                          className={cn(inputClass, 'min-h-10 text-xs')}
                          placeholder="Add a skill (e.g. React, Python, Data Science)..."
                        />
                        <button
                          type="button"
                          onClick={() => addSkill(skillInput)}
                          className={cn(primaryButton, 'min-h-10 px-4')}
                        >
                          <Plus size={15} />
                          Add
                        </button>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className={cn('text-[11px]', muted)}>Quick add:</span>
                        {SUGGESTED_SKILLS.filter(
                          (item) => !skills.includes(item),
                        )
                          .slice(0, 5)
                          .map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => addSkill(item)}
                              className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 transition dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 "
                            >
                              + {item}
                            </button>
                          ))}
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-zinc-200/60 pt-5 dark:border-white/[0.06]">
                      <button
                        type="submit"
                        disabled={!isDirty || saving || uploadingAvatar || refreshing}
                        className={primaryButton}
                      >
                        {saving ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Save size={16} />
                        )}
                        {saving ? 'Saving profile…' : 'Save profile'}
                      </button>
                    </div>
                  </form>
                </div>
              </section>

              {/* Card 2: Violet Colored Academic & Batch Card */}
              <section className={card}>
                <div className="p-3.5 sm:p-6">
                  <SectionHeading
                    icon={GraduationCap}
                    tone="violet"
                    badge="University Record"
                    title="Academic & batch details"
                    description="Update your college identifiers, academic session, semester and branch."
                  />
                  <form
                    onSubmit={handleSubmit(saveProfile)}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          className={labelClass}
                          htmlFor="registration_number"
                        >
                          Registration number
                        </label>
                        <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-7 w-7", TONES[String(watchedValues.registration_number ?? "").trim() ? "sky" : "neutral"], ICON[String(watchedValues.registration_number ?? "").trim() ? "sky" : "neutral"])}><Hash size={15} /></span><input
                          id="registration_number"
                          {...register('registration_number')}
                          className={cn(inputClass, 'pl-12')}
                          placeholder="e.g. 23105135001"
                        /></div>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="roll_number">
                          Roll number
                        </label>
                        <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-7 w-7", TONES[String(watchedValues.roll_number ?? "").trim() ? "indigo" : "neutral"], ICON[String(watchedValues.roll_number ?? "").trim() ? "indigo" : "neutral"])}><Hash size={15} /></span><input
                          id="roll_number"
                          {...register('roll_number')}
                          className={cn(inputClass, 'pl-12')}
                          placeholder="e.g. 23-CSE-01"
                        /></div>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="academic_year">
                          Academic year
                        </label>
                        <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-7 w-7", TONES[String(watchedValues.academic_year ?? "").trim() ? "violet" : "neutral"], ICON[String(watchedValues.academic_year ?? "").trim() ? "violet" : "neutral"])}><GraduationCap size={15} /></span><select
                          id="academic_year"
                          {...register('academic_year')}
                          className={cn(inputClass, 'pl-12')}
                        >
                          <option value="">Select academic year</option>
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="Final Year">Final Year</option>
                          <option value="Other">Other</option>
                        </select></div>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="semester">
                          Semester
                        </label>
                        <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-7 w-7", TONES[String(watchedValues.semester ?? "").trim() ? "amber" : "neutral"], ICON[String(watchedValues.semester ?? "").trim() ? "amber" : "neutral"])}><BookOpen size={15} /></span><select
                          id="semester"
                          {...register('semester')}
                          className={cn(inputClass, 'pl-12')}
                        >
                          <option value="">Select semester</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <option key={n} value={String(n)}>
                              Semester {n}
                            </option>
                          ))}
                        </select></div>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="session_year">
                          Academic session
                        </label>
                        <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-7 w-7", TONES[String(watchedValues.session_year ?? "").trim() ? "emerald" : "neutral"], ICON[String(watchedValues.session_year ?? "").trim() ? "emerald" : "neutral"])}><CalendarDays size={15} /></span><input
                          id="session_year"
                          {...register('session_year')}
                          className={cn(inputClass, 'pl-12')}
                          placeholder="e.g. 2026-27"
                        /></div>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="branch">
                          Branch / Department
                        </label>
                        <div className="relative min-w-0"><span className={cn(iconBox, "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-7 w-7", TONES[String(watchedValues.branch ?? "").trim() ? "sky" : "neutral"], ICON[String(watchedValues.branch ?? "").trim() ? "sky" : "neutral"])}><Building2 size={15} /></span><select
                          id="branch"
                          {...register('branch')}
                          className={cn(inputClass, 'pl-12')}
                        >
                          <option value="">
                            {departmentsLoading && !departments.length
                              ? 'Loading branches…'
                              : 'Select branch'}
                          </option>
                          {profile?.branch &&
                            !departments.some(
                              ({ code }) => code === profile.branch,
                            ) && (
                              <option value={profile.branch}>
                                {profile.branch} (saved)
                              </option>
                            )}
                          {departments.map(({ code, name }) => (
                            <option key={code} value={code}>
                              {name} ({code})
                            </option>
                          ))}
                        </select></div>
                        {!departmentsLoading && !departments.length && (
                          <p
                            role="status"
                            className="mt-2 text-xs text-zinc-600 dark:text-zinc-300"
                          >
                            {departmentsFailed
                              ? 'Could not load branches.'
                              : 'No active branches are available.'}{' '}
                            <button
                              type="button"
                              onClick={() => reloadDepartments()}
                              className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-semibold text-zinc-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:bg-zinc-500/20 dark:text-zinc-300"
                            >
                              Retry
                            </button>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-zinc-200/60 pt-5 dark:border-white/[0.06]">
                      <button
                        type="submit"
                        disabled={!isDirty || saving || uploadingAvatar || refreshing}
                        className={primaryButton}
                      >
                        {saving ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Save size={16} />
                        )}
                        {saving ? 'Saving...' : 'Save academic details'}
                      </button>
                    </div>
                  </form>
                </div>
              </section>

              {/* Card 3: Emerald Colored Professional Links Card */}
              <section className={card}>
                <div className="p-3.5 sm:p-6">
                  <SectionHeading
                    icon={BriefcaseBusiness}
                    tone="emerald"
                    badge="Developer Showcase"
                    title="Professional links"
                    description="Connect your GitHub, LinkedIn and personal portfolio so evaluators can explore your work."
                  />
                  <form
                    onSubmit={handleSubmit(saveProfile)}
                    className="space-y-5"
                  >
                    <div>
                      <label className={labelClass} htmlFor="github_url">
                        GitHub URL
                      </label>
                      <div className="relative">
                        <Github
                          size={17}
                          className={cn(
                            'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2',
                            ICON[String(watchedValues.github_url ?? "").trim() ? "indigo" : "neutral"],
                          )}
                        />
                        <input
                          id="github_url"
                          {...register('github_url')}
                          type="url"
                          className={cn(inputClass, 'pl-11')}
                          placeholder="https://github.com/username"
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="linkedin_url">
                        LinkedIn URL
                      </label>
                      <div className="relative">
                        <Linkedin
                          size={17}
                          className={cn(
                            'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2',
                            ICON[String(watchedValues.linkedin_url ?? "").trim() ? "sky" : "neutral"],
                          )}
                        />
                        <input
                          id="linkedin_url"
                          {...register('linkedin_url')}
                          type="url"
                          className={cn(inputClass, 'pl-11')}
                          placeholder="https://linkedin.com/in/username"
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="portfolio_url">
                        Portfolio URL
                      </label>
                      <div className="relative">
                        <Globe
                          size={17}
                          className={cn(
                            'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2',
                            ICON[String(watchedValues.portfolio_url ?? "").trim() ? "emerald" : "neutral"],
                          )}
                        />
                        <input
                          id="portfolio_url"
                          {...register('portfolio_url')}
                          type="url"
                          className={cn(inputClass, 'pl-11')}
                          placeholder="https://yourportfolio.com"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-zinc-200/60 pt-5 dark:border-white/[0.06]">
                      <button
                        type="submit"
                        disabled={!isDirty || saving || uploadingAvatar || refreshing}
                        className={primaryButton}
                      >
                        {saving ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Save size={16} />
                        )}
                        {saving ? 'Saving...' : 'Save links'}
                      </button>
                    </div>
                  </form>
                </div>
              </section>
            </>
          )}

          {/* ================= TAB 2: APPEARANCE ================= */}
          {activeTab === 'appearance' && (
            <>
              <section className={card}>
                <div className="p-3.5 sm:p-6">
                  <SectionHeading
                    icon={Palette}
                    tone="violet"
                    badge="Theme Studio"
                    title="Appearance & display"
                    description="Choose how Research Flow Workspace looks and feels on this device."
                  />

                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    Color theme
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <ThemeOption
                      value="light"
                      currentTheme={theme}
                      onSelect={setTheme}
                      icon={Sun}
                      title="Light"
                      description="Crisp daylight surfaces with subtle colored accents."
                      previewClass="border-zinc-200 bg-zinc-50 text-zinc-900"
                    />
                    <ThemeOption
                      value="dark"
                      currentTheme={theme}
                      onSelect={setTheme}
                      icon={Moon}
                      title="Dark"
                      description="Low-glare dark workspace built for late-night coding."
                      previewClass="border-white/15 bg-gradient-to-br from-zinc-900 to-zinc-800 text-white"
                    />
                    <ThemeOption
                      value="system"
                      currentTheme={theme}
                      onSelect={setTheme}
                      icon={Monitor}
                      title="System"
                      description="Automatically syncs with your OS appearance."
                      previewClass="border-zinc-200 bg-gradient-to-r from-white via-zinc-100 to-zinc-300 text-zinc-800"
                    />
                  </div>

                  <div className="mt-6 rounded-[28px] border border-zinc-200/70 bg-white/75 p-4 dark:border-white/10 dark:bg-black/20">
                    <div className="flex items-start gap-3">
                      <span className={cn(iconBox, 'h-9 w-9', ICON.violet)}>
                        <CheckCircle2 size={16} />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                          Instant sync across tabs
                        </p>
                        <p className={cn('mt-1 text-xs leading-5', muted)}>
                          Your selected theme is saved in this browser and applies
                          immediately throughout the workspace.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
              <ProfessionalLinks profile={profile} preferences={preferences} onEdit={() => setActiveTab('profile')} />
            </>
          )}

          {/* ================= TAB 3: NOTIFICATIONS ================= */}
          {activeTab === 'notifications' && (
            <section className={card}>
              <div className="p-3.5 sm:p-6">
                <SectionHeading
                  icon={Bell}
                  tone="amber"
                  badge="Alerts & Reminders"
                  title="Notifications"
                  description="Control which project alerts, mentor feedback and deadline reminders you receive."
                />

                <div className="divide-y divide-zinc-200/60 dark:divide-white/[0.06]">
                  <PreferenceToggle
                    icon={BellRing}
                    tone="amber"
                    title="Email notifications"
                    description="Allow email notifications where the app supports them."
                    checked={preferences.notifications.email}
                    onChange={(v) =>
                      updatePreference('notifications', 'email', v)
                    }
                  />
                  <PreferenceToggle
                    icon={FileText}
                    tone="sky"
                    title="Project updates"
                    description="Updates to projects and repositories you participate in."
                    checked={preferences.notifications.projectUpdates}
                    onChange={(v) =>
                      updatePreference('notifications', 'projectUpdates', v)
                    }
                  />
                  <PreferenceToggle
                    icon={MessageSquare}
                    tone="violet"
                    title="Feedback and comments"
                    description="Feedback from faculty supervisors and project collaborators."
                    checked={preferences.notifications.feedback}
                    onChange={(v) =>
                      updatePreference('notifications', 'feedback', v)
                    }
                  />
                  <PreferenceToggle
                    icon={CalendarDays}
                    tone="orange"
                    title="Deadline reminders"
                    description="Timely reminders for upcoming project milestones and reviews."
                    checked={preferences.notifications.deadlines}
                    onChange={(v) =>
                      updatePreference('notifications', 'deadlines', v)
                    }
                  />
                  <PreferenceToggle
                    icon={Bell}
                    tone="emerald"
                    title="Announcements"
                    description="Important department notices and workspace announcements."
                    checked={preferences.notifications.announcements}
                    onChange={(v) =>
                      updatePreference('notifications', 'announcements', v)
                    }
                  />
                </div>

                <div className="mt-5 flex justify-end border-t border-zinc-200/60 pt-5 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={saveAllPreferences}
                    className={primaryButton}
                  >
                    <Save size={16} />
                    Save notification settings
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ================= TAB 4: PRIVACY ================= */}
          {activeTab === 'privacy' && (
            <section className={card}>
              <div className="p-3.5 sm:p-6">
                <SectionHeading
                  icon={ShieldCheck}
                  tone="emerald"
                  badge="Visibility Controls"
                  title="Privacy and visibility"
                  description="Manage who can view your student profile and public developer links."
                />

                <div className="divide-y divide-zinc-200/60 dark:divide-white/[0.06]">
                  <PreferenceToggle
                    icon={Eye}
                    tone="sky"
                    title="Public profile visibility"
                    description="Make your student profile discoverable to peers and mentors."
                    checked={profileVisible}
                    onChange={setProfileVisible}
                  />
                  <PreferenceToggle
                    icon={Github}
                    tone="neutral"
                    title="Show GitHub link"
                    description="Display your GitHub profile badge on project cards."
                    checked={preferences.privacy.showGithub}
                    onChange={(v) =>
                      updatePreference('privacy', 'showGithub', v)
                    }
                  />
                  <PreferenceToggle
                    icon={Linkedin}
                    tone="sky"
                    title="Show LinkedIn link"
                    description="Display your LinkedIn profile link where supported."
                    checked={preferences.privacy.showLinkedin}
                    onChange={(v) =>
                      updatePreference('privacy', 'showLinkedin', v)
                    }
                  />
                  <PreferenceToggle
                    icon={LinkIcon}
                    tone="violet"
                    title="Show portfolio link"
                    description="Display your personal website link on your profile."
                    checked={preferences.privacy.showPortfolio}
                    onChange={(v) =>
                      updatePreference('privacy', 'showPortfolio', v)
                    }
                  />
                </div>

                <div className="mt-5 rounded-[28px] border border-zinc-200/80 bg-zinc-50/90 p-4 dark:border-zinc-500/25 dark:bg-zinc-500/10">
                  <div className="flex items-start gap-3">
                    <span className={cn(iconBox, 'h-9 w-9', ICON.amber)}>
                      <LockKeyhole size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-300">
                        Visibility sync note
                      </p>
                      <p className="mt-1 text-xs leading-5 text-zinc-800 dark:text-zinc-400">
                        These visibility controls save your browser preferences.
                        Backend profile endpoints apply server-level rules when
                        rendering public directories.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex justify-end border-t border-zinc-200/60 pt-5 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={saveAllPreferences}
                    className={primaryButton}
                  >
                    <Save size={16} />
                    Save privacy settings
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ================= TAB 5: ACCESSIBILITY ================= */}
          {activeTab === 'accessibility' && (
            <section className={card}>
              <div className="p-3.5 sm:p-6">
                <SectionHeading
                  icon={Accessibility}
                  tone="orange"
                  badge="Comfort & Motion"
                  title="Accessibility"
                  description="Fine-tune motion, layout density and text readability."
                />

                <div className="divide-y divide-zinc-200/60 dark:divide-white/[0.06]">
                  <PreferenceToggle
                    icon={Accessibility}
                    tone="orange"
                    title="Reduce motion"
                    description="Minimize interface transitions and hover animations."
                    checked={preferences.accessibility.reducedMotion}
                    onChange={(v) =>
                      updatePreference('accessibility', 'reducedMotion', v)
                    }
                  />
                  <PreferenceToggle
                    icon={Monitor}
                    tone="violet"
                    title="Compact layout"
                    description="Enable tighter spacing across supported dashboard panels."
                    checked={preferences.accessibility.compactMode}
                    onChange={(v) =>
                      updatePreference('accessibility', 'compactMode', v)
                    }
                  />
                </div>

                {/* Rounded Pill Font Scale Selector */}
                <div className="mt-5 rounded-[28px] border border-zinc-200/70 bg-white/75 p-4 dark:border-white/10 dark:bg-black/20">
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    Reading comfort scale
                  </p>
                  <p className={cn('mt-0.5 text-xs', muted)}>
                    Choose your preferred text density for documentation and
                    forms.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { id: 'compact', label: 'Compact' },
                      { id: 'default', label: 'Standard' },
                      { id: 'relaxed', label: 'Large & Relaxed' },
                    ].map((scale) => {
                      const active =
                        (preferences.accessibility.fontScale || 'default') ===
                        scale.id;
                      return (
                        <button
                          key={scale.id}
                          type="button"
                          onClick={() =>
                            updatePreference(
                              'accessibility',
                              'fontScale',
                              scale.id,
                            )
                          }
                          className={cn(
                            'rounded-full px-4 py-2 text-xs font-semibold transition-all',
                            active
                              ? 'bg-zinc-600 text-white shadow-sm'
                              : 'border border-zinc-200 bg-white text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300',
                          )}
                        >
                          {scale.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex justify-end border-t border-zinc-200/60 pt-5 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={saveAllPreferences}
                    className={primaryButton}
                  >
                    <Save size={16} />
                    Save accessibility settings
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ================= TAB 6: DATA & BACKUP ================= */}
          {activeTab === 'account' && (
            <section className={card}>
              <div className="p-3.5 sm:p-6">
                <SectionHeading
                  icon={SlidersHorizontal}
                  tone="rose"
                  badge="Portability & Reset"
                  title="Data backup & workspace controls"
                  description="Export a portable JSON copy of your profile & settings or restore factory defaults."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col justify-between rounded-[28px] border border-zinc-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-black/20">
                    <div>
                      <span className={cn(iconBox, 'h-9 w-9', ICON.indigo)}>
                        <Download size={16} />
                      </span>
                      <h4 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
                        Export settings JSON
                      </h4>
                      <p className={cn('mt-1 text-xs leading-5', muted)}>
                        Download a complete snapshot of your profile details,
                        skills and UI preferences.
                      </p>
                    </div>
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={exportSettingsBackup}
                        className={cn(primaryButton, 'w-full')}
                      >
                        <Download size={15} />
                        Download backup (.json)
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-[28px] border border-zinc-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-black/20">
                    <div>
                      <span className={cn(iconBox, 'h-9 w-9', ICON.rose)}>
                        <RotateCcw size={16} />
                      </span>
                      <h4 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
                        Reset local preferences
                      </h4>
                      <p className={cn('mt-1 text-xs leading-5', muted)}>
                        Restore theme, notification toggles and accessibility
                        settings back to default values.
                      </p>
                    </div>
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={resetPreferences}
                        className={cn(primaryButton, 'w-full')}
                      >
                        <RotateCcw size={15} />
                        Reset all preferences
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Footer Status Pill Card */}
          <div className={cn(card, 'p-4')}>
            <div className="flex items-start gap-3">
              <span className={cn(iconBox, 'h-9 w-9', ICON.emerald)}>
                <ShieldCheck size={16} />
              </span>
              <div>
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  Your settings, synced safely
                </p>
                <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                  Profile, academic records and links are persisted directly to
                  your Research Flow Workspace account. Theme and interface preferences are
                  saved locally on this device.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}