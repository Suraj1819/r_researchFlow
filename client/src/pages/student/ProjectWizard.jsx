import { useAuth } from '../../features/auth/AuthContext';
import { mergePrefill, useAssistantPrefill } from '../../lib/assistantPrefill';
import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Send,
  GraduationCap,
  Link2,
  GitBranch,
  Rocket,
  Video,
  PenTool,
  ClipboardCheck,
  Globe,
  Lock,
  Pencil,
  Database,
  Server,
  Smartphone,
  Cloud,
  Brain,
  Palette,
  Cpu,
  LayoutTemplate,
  Braces,
} from 'lucide-react';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import {
  step1Schema,
  PROJECT_TYPES,
  STAGES,
  DURATION_PRESETS,
} from '../../schemas/project';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const FolderOpen = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);

const FilePlus2 = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4Zm-3 6v3H7v2h3v3h2v-3h3v-2h-3v-3Z" /></Icon>
);

const Check = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 12l2-2 4 4 10-10 2 2L9 18Z" />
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

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

const User = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

const Users = (p) => (
  <Icon {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></Icon>
);

const FileText = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z" /></Icon>
);

const ClipboardList = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M9 2h6l1 3h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Zm-1 8v2h8v-2Zm0 4v2h8v-2Zm0 4v1h6v-1Z" /></Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const Hash = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z" />
  </Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const Target = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
  </Icon>
);

const BookOpen = (p) => (
  <Icon {...p}><path d="M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z" /></Icon>
);

const UserPlus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM2 19c0-3.3 3-6 7-6 2 0 4 .7 5 2v5H2Zm15-9h2v3h3v2h-3v3h-2v-3h-3v-2h3Z" />
  </Icon>
);

const Layers = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z" />
  </Icon>
);

const Flag = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 2h2v2h16l-3 5 3 5H5v8H3Z" />
  </Icon>
);

const Info = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 8h2v7h-2Zm1-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
  </Icon>
);

const Circle = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" />
  </Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z" />
  </Icon>
);

const Eye = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 4c4.2 0 8 3 10 8-2 5-5.8 8-10 8S4 17 2 12c2-5 5.8-8 10-8Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
  </Icon>
);

const Clock3 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const Save = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h12l5 5v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a3 3 0 0 1 3-3Zm1 2v6h11V4Zm0 10v6h12v-6Z" /></Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const AlertTriangle = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.3 3.5a2 2 0 0 1 3.4 0l8.2 14A2.3 2.3 0 0 1 20 21H4a2.3 2.3 0 0 1-1.9-3.5ZM11 8v6h2V8Zm1 8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
  </Icon>
);

const ExternalLink = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const Inbox = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 3h14l3 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6Zm1.5 2-2 7h4l1.5 3h4l1.5-3h4l-2-7Z" />
  </Icon>
);

const Copy = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z" /></Icon>
);

const layoutStyles = `
  .project-wizard {
    padding-block-start: 0.35rem;
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: project-wizard / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: normal;
    word-break: normal;
    --wizard-card-radius: 28px;
    --wizard-panel-radius: 24px;
    --wizard-option-radius: 24px;
  }

  @media (min-width: 640px) {
    .project-wizard {
      --wizard-card-radius: 34px;
      --wizard-panel-radius: 28px;
    }
  }

  .project-wizard .wizard-card { border-radius: var(--wizard-card-radius); }
  .project-wizard .wizard-panel { border-radius: var(--wizard-panel-radius); }
  .project-wizard .wizard-option { border-radius: var(--wizard-option-radius); }
  .project-wizard .wizard-control { border-radius: 9999px; }
  .project-wizard .wizard-icon:where(:not([class*="rounded-"])) { border-radius: 9999px; }
  .project-wizard .wizard-footer {
    border-bottom-left-radius: var(--wizard-card-radius);
    border-bottom-right-radius: var(--wizard-card-radius);
  }

  .project-wizard-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .project-wizard-form { container: project-form / inline-size; }

  .project-overview {
    display: none;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .project-basics-grid,
  .project-fields-two,
  .project-fields-three {
    grid-template-columns: minmax(0, 1fr);
  }

  .project-wizard input[type="date"] { color-scheme: light; }
  .dark .project-wizard input[type="date"] { color-scheme: dark; }
  .project-wizard input[type="date"]::-webkit-calendar-picker-indicator { cursor: pointer; }

  .project-wizard input,
  .project-wizard textarea,
  .project-wizard select {
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
  }

  .pw-stepper-full { display: none; }
  .pw-stepper-compact { display: block; }
  .pw-step-hint { display: none; }

  .pw-summary-desktop { display: none; }
  .pw-summary-mobile { display: block; }

  summary.pw-summary-toggle::-webkit-details-marker { display: none; }

  @container project-wizard (min-width: 40rem) {
    .project-overview { display: grid; }
    .pw-stepper-full { display: block; }
    .pw-stepper-compact { display: none; }
  }

  @container project-wizard (min-width: 64rem) {
    .project-overview { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .project-wizard-body { grid-template-columns: minmax(0, 1fr) clamp(17rem, 23%, 22rem); }
    .pw-summary-desktop { display: block; }
    .pw-summary-mobile { display: none; }
    .project-wizard-summary { position: sticky; top: calc(3.75rem + 3.5rem + 0.75rem); }
  }

  @container project-wizard (min-width: 75rem) {
    .pw-step-hint { display: block; }
  }

  @container project-form (min-width: 34rem) {
    .project-fields-two,
    .project-fields-three { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container project-form (min-width: 43rem) {
    .project-fields-three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @container project-form (min-width: 50rem) {
    .project-basics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .project-basics-title { grid-column: 1 / -1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .project-wizard * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
  }
`;

const card =
  'wizard-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const innerCard =
  'wizard-panel min-w-0 border border-zinc-200/90 bg-white dark:border-zinc-700/60 dark:bg-zinc-900';

const mutedPanel =
  'wizard-panel min-w-0 border border-zinc-200/90 bg-zinc-50/70 dark:border-zinc-700/60 dark:bg-zinc-800/40';

const muted = 'text-zinc-500 dark:text-zinc-400';

const labelClass =
  'mb-1.5 block text-[13px] font-medium text-zinc-800 dark:text-zinc-200 sm:text-sm';

const inputClass =
  'wizard-option min-h-11 w-full min-w-0 border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:focus:ring-rose-500/15 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800 dark:focus:ring-zinc-400/15 sm:text-sm';

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-[#3D5875] bg-[#3D5875] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#324a63] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#3D5875]/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577494] sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80 sm:px-4';

const ghostButton =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-zinc-600 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:opacity-50 dark:text-zinc-300';

const dangerGhost = 'text-rose-600 dark:text-rose-400';

const iconBox =
  'wizard-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  amber: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  violet: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  pink: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  indigo: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  red: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  neutral: 'bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  violet: 'text-indigo-600 dark:text-indigo-400',
  pink: 'text-rose-600 dark:text-rose-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
  red: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const EMPTY_ICON = 'text-zinc-400 dark:text-zinc-500';

const BASE_STEPS = [
  { id: 1, label: 'Basics', icon: FileText, tone: 'sky', hint: 'Title, problem and objectives' },
  { id: 2, label: 'Technologies', icon: Code2, tone: 'violet', hint: 'Stack and tools you will use' },
  { id: 3, label: 'Planning', icon: ClipboardList, tone: 'amber', hint: 'Modules and work structure' },
  { id: 4, label: 'Links', icon: Link2, tone: 'pink', hint: 'Repos, demo and design URLs' },
  { id: 5, label: 'Team', icon: Users, tone: 'emerald', hint: 'Manage project participants' },
  { id: 6, label: 'Review', icon: Send, tone: 'indigo', hint: 'Check everything and submit' },
];

const VISIBILITY_OPTIONS = [
  { value: 'private', label: 'Private (Personal)', desc: 'Only you can see this project. No teammate notifications.', icon: Lock, tone: 'neutral' },
  { value: 'team', label: 'Team only', desc: 'Access is limited to the creator and accepted team members.', icon: Users, tone: 'emerald' },
  { value: 'faculty', label: 'Faculty', desc: 'For projects that require a faculty supervisor.', icon: GraduationCap, tone: 'violet' },
];

const LINK_TYPE_META = {
  github: { label: 'GitHub', icon: GitBranch, tone: 'neutral' },
  demo: { label: 'Live demo', icon: Rocket, tone: 'sky' },
  docs: { label: 'Documentation', icon: BookOpen, tone: 'indigo' },
  design: { label: 'Design', icon: PenTool, tone: 'pink' },
  video: { label: 'Video', icon: Video, tone: 'amber' },
  other: { label: 'Other', icon: Globe, tone: 'neutral' },
};

const MEMBER_ROLES = ['Team Lead', 'Developer', 'Designer', 'Researcher', 'Tester', 'Documentation'];
const MAX_TEAM_MEMBERS = 4;

const emptyMember = () => ({
  full_name: '',
  avatar_url: '',
  student_id: null,
  registrationAuto: false,
  rollAuto: false,
  registration_number: '',
  roll_number: '',
  branch: '',
  semester: '',
  session: '',
  academic_year: '',
  role: '',
  status: 'idle',
  lookupStatus: 'idle',
  lookupMessage: '',
  inviteError: '',
});

const defaultForm = {
  title: 'Untitled project',
  short_description: '',
  problem_statement: '',
  objectives: [''],
  project_type: 'major',
  ownership_mode: 'team',
  category_id: null,
  stage: 'planning',
  duration_preset: '3-6',
  duration_min_months: 3,
  duration_max_months: 6,
  start_date: '',
  target_end_date: '',
  visibility: 'team',
};

const normalizeReg = (value) => String(value || '').trim().toLowerCase();

// ProfilePage.jsx obtains the signed-in student's exact row through useAuth().
const extractStudentProfileFromDb = async ({registrationNumber, rollNumber, currentUserId, ownProfile}) => {
  const reg = String(registrationNumber || '').trim();
  const roll = String(rollNumber || '').trim();
  if (!reg && !roll) return null;
  const matches = student => student?.id &&
    (!reg || normalizeReg(student.registration_number) === normalizeReg(reg)) &&
    (!roll || normalizeReg(student.roll_number) === normalizeReg(roll));
  const mine = ownProfile?.id === currentUserId && matches(ownProfile) ? ownProfile : null;
  // A registration number matching my authenticated profile is enough to show
  // my own details. It will never be treated as an invitee.
  if (mine && reg) return mine;
  let response;
  try {
    // Work with both the existing getStudentByIdentifiers and revised API.
    response = typeof api.lookupTeamStudent === 'function'
      ? await api.lookupTeamStudent(reg,roll)
      : await api.getStudentByIdentifiers(reg,roll);
  } catch (error) {
    if (error?.status === 404 && typeof api.getStudentByIdentifiers === 'function') {
      try { response = await api.getStudentByIdentifiers(reg,roll); }
      catch (fallbackError) { if (mine && fallbackError?.code !== 'AMBIGUOUS_STUDENT' && fallbackError?.status !== 409) return mine; throw fallbackError; }
    } else {
      // If the server is unavailable, show only my own authenticated profile;
      // never allow it to be sent as an invitation. Do not override ambiguity.
      if (mine && error?.code !== 'AMBIGUOUS_STUDENT' && error?.status !== 409) return mine;
      throw error;
    }
  }
  const candidates = Array.isArray(response?.students) ? response.students :
    response?.student ? [response.student] : null;
  if (!candidates) throw new Error('Unexpected student response.');
  const verified = candidates.filter(matches);
  if (verified.length > 1) throw Object.assign(new Error('Multiple students match.'),{code:'AMBIGUOUS_STUDENT'});
  const student = verified[0] || null;
  if (student?.id === currentUserId && mine) return {...mine,...Object.fromEntries(Object.entries(student).filter(([,value])=>value !== null && value !== undefined && value !== ''))};
  return student || mine;
};

const academicText = value => String(value ?? '').trim();
const semesterLabel = value => {
  const text = academicText(value);
  return text ? (/^semester\b/i.test(text) ? text : 'Semester ' + text) : '';
};

function AcademicInformation({ person, departments = [], compact = false, collapsible = true, review = false }) {
  const branch = academicText(person?.branch || person?.department);
  const department = departments.find(item => normalizeReg(item.code) === normalizeReg(branch));
  const branchLabel = department ? department.name + ' (' + department.code + ')' : branch;
  const rows = [
    ['Registration No.', person?.registration_number, Hash, 'violet'],
    ['Roll Number', person?.roll_number, CheckCircle2, 'emerald'],
    ['Academic Year', person?.academic_year, Layers, 'violet'],
    ['Semester', semesterLabel(person?.semester), GraduationCap, 'emerald'],
    ['Session', person?.session_year || person?.session, CalendarDays, 'sky'],
    ['Branch', branchLabel, BookOpen, 'orange'],
  ];
  const content = (
    <div className={cn('grid min-w-0 border-t border-zinc-100 dark:border-zinc-700/70', review ? 'grid-cols-1' : 'lg:grid-cols-2 lg:gap-x-7')}>
      {(review ? [rows] : [rows.slice(0,3),rows.slice(3)]).map((column,index) => (
        <dl key={index} className="min-w-0 divide-y divide-zinc-100 dark:divide-zinc-800">
          {column.map(([label,value,RowIcon,tone]) => (
            <div key={label} className={cn('flex min-w-0 items-start justify-between gap-3',compact ? 'py-2.5' : 'py-3')}>
              <dt className="flex min-w-0 shrink-0 items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm"><RowIcon size={15} className={academicText(value) ? (ICON[tone] || ICON.amber) : EMPTY_ICON}/>{label}</dt>
              <dd className={cn('min-w-0 break-words text-right text-sm font-semibold leading-5 [overflow-wrap:anywhere]', academicText(value) ? 'text-zinc-900 dark:text-zinc-100' : muted)}>{academicText(value) || 'Not specified'}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
  const heading = (
    <><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-emerald-600 dark:bg-zinc-800 dark:text-emerald-300"><GraduationCap size={18}/></span><span className="min-w-0 flex-1 text-sm font-semibold text-zinc-950 dark:text-white sm:text-base">Academic Information</span></>
  );
  if (collapsible) return (
    <details className={cn(card,'group w-full min-w-0 overflow-hidden')}>
      <summary className="pw-summary-toggle flex cursor-pointer list-none items-center gap-3 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400 sm:p-4">
        {heading}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-300"><ChevronDown size={16} className="transition-transform group-open:rotate-180"/></span>
      </summary>
      <div className="px-3 pb-2 sm:px-4 sm:pb-3">{content}</div>
    </details>
  );
  return <section className="w-full min-w-0"><div className="mb-2 flex items-center gap-2">{heading}</div>{content}</section>;
}

function MemberLookupIndicator({member}) {
  const id = useId();
  const [open,setOpen] = useState(false);
  const hasId = Boolean(academicText(member.registration_number) || academicText(member.roll_number));
  if (!hasId) return null;
  const loading = member.lookupStatus === 'loading';
  const matched = member.lookupStatus === 'found' && Boolean(member.student_id);
  const tip = loading ? 'Finding student profile…' : matched ? 'Student information matched' :
    member.lookupMessage || 'Not matched. You can continue with manual details.';
  const Icon = loading ? Loader2 : matched ? CheckCircle2 : AlertTriangle;
  return (
    <span className="group relative inline-flex shrink-0">
      <button type="button" aria-label={tip} aria-describedby={id} aria-expanded={open} onClick={()=>setOpen(v=>!v)} onBlur={()=>setOpen(false)}
        className={cn('flex h-9 w-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400',loading ? 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800' : matched ? 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300' : 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300')}>
        <Icon size={17} className={loading ? 'animate-spin' : ''}/>
      </button>
      <span id={id} role="tooltip" className={cn('pointer-events-none absolute right-0 top-full z-30 mt-2 w-52 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium leading-5 text-zinc-700 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200',open ? 'block' : 'hidden group-hover:block group-focus-within:block')}>{tip}</span>
    </span>
  );
}

const hasMemberIdentifiers = member => Boolean(academicText(member.registration_number) || academicText(member.roll_number));
const canInviteMember = (member, ownerId) => member.lookupStatus === 'found' && Boolean(member.student_id) && member.student_id !== ownerId && member.status !== 'sent';
const projectRosterPayload = (members, ownerId, ownerProfile) => members.filter(member => member.student_id !== ownerId && hasMemberIdentifiers(member) && !(academicText(member.registration_number) && normalizeReg(member.registration_number) === normalizeReg(ownerProfile?.registration_number))).map(member => ({
  full_name: academicText(member.full_name),
  registration_number: academicText(member.registration_number),
  roll_number: academicText(member.roll_number),
  department: academicText(member.branch),
  semester: academicText(member.semester),
  academic_year: academicText(member.academic_year),
  responsibility: academicText(member.role),
}));

const detectLinkType = (url) => {
  const value = String(url || '').toLowerCase();
  if (/github\.com|gitlab\.com|bitbucket\.org/.test(value)) return 'github';
  if (/figma\.com|dribbble\.com|behance\.net/.test(value)) return 'design';
  if (/youtube\.com|youtu\.be|vimeo\.com|loom\.com/.test(value)) return 'video';
  if (/notion\.|docs\.google|drive\.google|readthedocs|gitbook/.test(value)) return 'docs';
  if (/vercel\.app|netlify\.app|herokuapp\.com|onrender\.com|pages\.dev/.test(value)) return 'demo';
  return null;
};

const techIcon = (category) => {
  const c = String(category || '').toLowerCase();
  if (/front|ui|web|css|html/.test(c)) return LayoutTemplate;
  if (/back|server|api|runtime/.test(c)) return Server;
  if (/data|sql|storage/.test(c)) return Database;
  if (/mobile|android|ios/.test(c)) return Smartphone;
  if (/cloud|devops|deploy|host/.test(c)) return Cloud;
  if (/\bai\b|ml|machine|learning/.test(c)) return Brain;
  if (/design|ux/.test(c)) return Palette;
  if (/embedded|iot|hardware/.test(c)) return Cpu;
  if (/lang/.test(c)) return Braces;
  return Code2;
};

const formatDate = (value) => {
  if (!value) return 'Not set';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

function SectionHeading({ icon: Icon, title, description, tone = 'neutral', filled = false }) {
  return (
    <div className="mb-4 flex items-start gap-2.5 sm:mb-5 sm:gap-3">
      <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', filled ? ICON[tone] : EMPTY_ICON)}>
        <Icon aria-hidden="true" size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold tracking-tight text-zinc-950 dark:text-white sm:text-base">{title}</h3>
        <p className={cn('mt-0.5 hidden max-w-prose text-sm leading-6 sm:block', muted)}>{description}</p>
      </div>
    </div>
  );
}

function Field({ label, required, error, hint, counter, children, className, icon: FieldIcon, filled = false, tone = 'sky' }) {
  const generatedId = useId();
  const isControl =
    isValidElement(children) && ['input', 'select', 'textarea'].includes(children.type);
  const controlId = isControl ? children.props.id || generatedId : undefined;
  const messageId = `${generatedId}-message`;
  const isSelect = isControl && children.type === 'select';
  const control = isControl
    ? cloneElement(children, {
        id: controlId,
        'aria-required': required || children.props['aria-required'],
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-describedby':
          [children.props['aria-describedby'], (error || hint) && messageId].filter(Boolean).join(' ') || undefined,
        className: cn(children.props.className, isSelect && 'appearance-none pr-10'),
      })
    : children;

  return (
    <div className={cn('min-w-0', className)}>
      {label && (
        <label htmlFor={controlId} className={cn(labelClass, 'flex items-center gap-1.5')}>
          {FieldIcon && (
            <FieldIcon
              aria-hidden="true"
              size={14}
              className={cn('shrink-0', filled ? ICON[tone] : EMPTY_ICON)}
            />
          )}
          <span>
            {label}
            {required && <span aria-hidden="true" className="ml-1 text-zinc-500">*</span>}
          </span>
        </label>
      )}
      {isSelect ? (
        <div className="relative">
          {control}
          <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400" />
        </div>
      ) : (
        control
      )}
      {(error || hint || counter) && (
        <div className="mt-1.5 flex items-start justify-between gap-3 text-xs leading-5">
          <p
            id={messageId}
            className={cn('flex min-w-0 items-start gap-1.5', error ? 'text-rose-600 dark:text-rose-400' : muted)}
          >
            {error && <AlertTriangle aria-hidden="true" size={13} className="mt-1 shrink-0" />}
            <span>{error || hint}</span>
          </p>
          {counter && <span className={cn('shrink-0 tabular-nums', muted)}>{counter}</span>}
        </div>
      )}
    </div>
  );
}

function InfoNote({ icon: Icon = Info, tone = 'sky', title, children, filled = true }) {
  return (
    <div className={cn(mutedPanel, 'flex items-start gap-2.5 p-3 sm:gap-3 sm:p-4')}>
      <div className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', filled ? ICON[tone] : EMPTY_ICON)}>
        <Icon size={15} />
      </div>
      <div className={cn('min-w-0 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
        {title && <p className="mb-0.5 font-medium text-zinc-900 dark:text-white">{title}</p>}
        {children}
      </div>
    </div>
  );
}

const STATUS_LABELS = {
  sent: 'Invited',
  pending: 'Pending',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
};

function StatusBadge({ status }) {
  const tone =
    status === 'accepted' || status === 'sent'
      ? TONES.emerald
      : status === 'pending'
        ? TONES.amber
        : status === 'declined' || status === 'expired'
          ? TONES.red
          : TONES.neutral;
  const Icon =
    status === 'accepted' || status === 'sent'
      ? CheckCircle2
      : status === 'pending'
        ? Clock3
        : status === 'declined' || status === 'expired'
          ? X
          : Circle;

  return (
    <span className={cn('inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium', tone)}>
      <Icon aria-hidden="true" size={12} />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function SummaryItem({ done, label, value, icon: Icon, tone, onClick }) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={cn(iconBox, 'h-8 w-8', done ? (ICON[tone] || ICON.neutral) : EMPTY_ICON)}>
          <Icon aria-hidden="true" size={15} />
        </span>
        <span className={cn('truncate font-medium', done ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-zinc-400')}>{label}</span>
      </span>
      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold tabular-nums',
          done ? TONES[tone] || TONES.emerald : TONES.neutral,
        )}
      >
        {value}
      </span>
    </>
  );

  return (
    <li>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-center justify-between gap-2 rounded-lg px-1.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
        >
          {body}
        </button>
      ) : (
        <div className="flex items-center justify-between gap-2 py-2.5 text-sm">{body}</div>
      )}
    </li>
  );
}

function MiniStat({ label, value, tone = 'neutral', icon: Icon = Circle, filled = false }) {
  return (
    <div className={cn(innerCard, 'flex min-w-0 items-center justify-between gap-2 p-3 sm:p-4')}>
      <div className="min-w-0">
        <p className={cn('truncate whitespace-nowrap text-xs font-medium', muted)}>{label}</p>
        <p className="mt-0.5 text-lg font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:mt-1 sm:text-2xl">{value}</p>
      </div>
      <span className={cn(iconBox, 'h-8 w-8 sm:h-10 sm:w-10', filled ? (ICON[tone] || TONES.neutral) : EMPTY_ICON)}>
        <Icon aria-hidden="true" size={15} />
      </span>
    </div>
  );
}

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-zinc-200 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-[#3D5875] transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-[#6885A5]"
        />
      </svg>
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-zinc-950 dark:text-white',
          size < 48 ? 'text-[10px]' : 'text-sm',
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

function ReviewSection({ icon: Icon, tone, title, onEdit, children, filled = false }) {
  return (
    <section className={cn(innerCard, 'p-3 sm:p-5')}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
          <span className={cn(iconBox, 'h-8 w-8', filled ? ICON[tone] : EMPTY_ICON)}>
            <Icon aria-hidden="true" size={15} />
          </span>
          <span className="min-w-0 truncate">{title}</span>
        </h3>
        {onEdit && (
          <button type="button" onClick={onEdit} className={ghostButton} aria-label={`Edit ${title}`}>
            <Pencil aria-hidden="true" size={13} /> <span className="hidden sm:inline">Edit</span>
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function EmptyLine({ children }) {
  return <p className={cn('text-sm italic', muted)}>{children}</p>;
}

function SummaryContent({ form, typeLabel, visibilityMeta, checklist, step, onGo, acceptedInvites, pendingInvites }) {
  const hasTitle = Boolean(form.title?.trim() && form.title.trim() !== 'Untitled project');

  return (
    <>
      <div className="wizard-panel border border-zinc-100 bg-zinc-50/60 p-3 dark:border-zinc-400/20 dark:bg-zinc-400/10">
        <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">{form.title || 'Untitled project'}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize', hasTitle ? TONES.indigo : TONES.neutral)}>
            <Flag aria-hidden="true" size={11} className={hasTitle ? undefined : EMPTY_ICON} /> {typeLabel}
          </span>
          <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize', form.ownership_mode ? TONES.emerald : TONES.neutral)}>
            {form.ownership_mode === 'solo' ? <User aria-hidden="true" size={11} /> : <Users aria-hidden="true" size={11} />}
            {form.ownership_mode}
          </span>
          <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium', form.visibility ? TONES[visibilityMeta.tone] : TONES.neutral)}>
            <visibilityMeta.icon aria-hidden="true" size={11} /> {visibilityMeta.label}
          </span>
        </div>
      </div>

      <ul className="mt-2 divide-y divide-zinc-100 dark:divide-white/[0.06]">
        {checklist.map((item) => (
          <SummaryItem
            key={item.key}
            done={item.done}
            label={item.label}
            value={item.value}
            icon={item.icon}
            tone={item.tone}
            onClick={item.go <= step && item.go !== step ? () => onGo(item.go) : undefined}
          />
        ))}
      </ul>

      {form.ownership_mode === 'team' && (
        <div className="mt-3 flex items-center gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-white/[0.06]">
          <Clock3 aria-hidden="true" size={13} className={acceptedInvites.length || pendingInvites.length ? ICON.amber : EMPTY_ICON} />
          <span className={muted}>
            {acceptedInvites.length} accepted · {pendingInvites.length} pending
          </span>
        </div>
      )}
    </>
  );
}

// Ghost / Skeleton matching MyTasksPage with StudentGroupBreadcrumb preserved
function ProjectWizardSkeleton({ pageRef, projectId }) {
  return (
    <div ref={pageRef} className="project-wizard w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10">
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderOpen },
            {
              label: projectId ? 'Continue setup' : 'New project',
              icon: projectId ? FileText : FilePlus2,
            },
          ]}
        />
      </div>

      <div className={cn(card, 'animate-pulse p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-5 w-40 rounded-full bg-zinc-100 dark:bg-zinc-800" />
              <div className="h-3.5 w-64 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:flex">
            <div className="h-10 w-24 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-10 w-28 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          </div>
        </div>
      </div>

      <div className={cn(card, 'animate-pulse p-4 sm:p-5')}>
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-36 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-4 w-24 rounded-full bg-zinc-100 dark:bg-zinc-800" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-10 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={cn(card, 'h-44 animate-pulse p-5')} />
        ))}
      </div>
    </div>
  );
}

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function ProjectWizard() {
  const { user, profile } = useAuth();
  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    staleTime: 60_000,
    retry: false,
  });

  const ownershipGroupId = useId();
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const stepStatusRef = useRef(null);
  const previousStep = useRef(step);
  const pageRef = useRef(null);
  const basicsEdited = useRef(false);
  const lookupTimers = useRef({});
  const lookupVersions = useRef({});
  const memberLookupCache = useRef(new Map());
  const membersHydratedFor = useRef(null);
  const rosterDirty = useRef(false);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    stepStatusRef.current?.focus({ preventScroll: true });
  }, [step]);

  const [form, setForm] = useState(defaultForm);
  const isFacultyProject = form.visibility === 'faculty' && form.ownership_mode !== 'solo';
  const isSoloProject = form.ownership_mode === 'solo' || form.visibility === 'private';
  const participantStep = isFacultyProject
    ? { id: 5, label: 'Faculty', icon: GraduationCap, tone: 'violet', hint: 'Choose supervisors' }
    : isSoloProject
      ? { id: 5, label: 'Solo', icon: User, tone: 'sky', hint: 'Your profile details' }
      : BASE_STEPS[4];
  const STEPS = BASE_STEPS.map(item => item.id === 5 ? participantStep : item);
  const [facultyMode, setFacultyMode] = useState('auto');
  const [facultySearch, setFacultySearch] = useState('');
  const [facultyTerm, setFacultyTerm] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState([]);
  const [copyStatus, setCopyStatus] = useState('');
  const copyTimer = useRef(null);
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  const copyProjectId = async () => {
    try {
      if (!projectCode) return;
      await navigator.clipboard.writeText(projectCode);
      setCopyStatus('Copied');
    } catch {
      setCopyStatus('Copy failed');
    }
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyStatus(''), 2200);
  };
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentId, setCurrentId] = useState(projectId || null);
  const [createdCode, setCreatedCode] = useState('');

  const [techSearch, setTechSearch] = useState('');
  const [selectedTechs, setSelectedTechs] = useState([]);
  const [addingTechId, setAddingTechId] = useState(null);

  const [invitations, setInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);
  const [members, setMembers] = useState(() => Array.from({ length: MAX_TEAM_MEMBERS }, emptyMember));
  const [inviting, setInviting] = useState(false);

  const [links, setLinks] = useState([{ label: '', url: '', link_type: 'github' }]);
  const [modules, setModules] = useState([{ title: '', description: '' }]);

  const { data: projectData, isLoading: loadingProject, isError: projectFailed, error: projectError, refetch: reloadProject } = useQuery({
    queryKey: ['project', currentId],
    queryFn: () => api.getProject(currentId),
    enabled: !!currentId,
  });

  const savedProject = projectData?.project;
  const projectCode = String(savedProject?.project_code || createdCode || '').trim();
  const canEditExisting = !currentId || Boolean(user?.id &&
    (savedProject?.created_by === user.id || savedProject?.members?.some(member =>
      member.student_id === user.id && member.team_role === 'leader' && member.membership_status === 'active')));
  const editingFinalized = Boolean(savedProject?.status && !['draft','awaiting_members'].includes(savedProject.status));
  const alreadySubmitted = editingFinalized && savedProject?.visibility === 'faculty';
  const savedFacultyIds = savedProject?.assigned_faculty_ids || [];

  const defaultFacultyQuery = useQuery({
    queryKey: ['faculty-default', user?.id, profile?.branch, profile?.semester, profile?.session_year, profile?.academic_year],
    queryFn: () => api.projectFacultyOptions(''),
    enabled: Boolean(user?.id && isFacultyProject && !alreadySubmitted && step >= 5 && facultyMode === 'auto'),
    staleTime: 60_000, retry: false, refetchOnWindowFocus: false,
  });
  const facultySearchQuery = useQuery({
    queryKey: ['faculty-search', user?.id, facultyTerm],
    queryFn: () => api.projectFacultyOptions(facultyTerm),
    enabled: Boolean(user?.id && isFacultyProject && !alreadySubmitted && step === 5 && facultyMode === 'manual' && facultyTerm.length >= 2),
    staleTime: 60_000, retry: false, refetchOnWindowFocus: false,
  });
  const defaultFaculty = defaultFacultyQuery.data?.faculty?.[0];
  const facultyReady = !isFacultyProject || alreadySubmitted || (facultyMode === 'auto'
    ? Boolean(defaultFaculty) && !defaultFacultyQuery.isError
    : selectedFaculty.length > 0);
  const searchFaculty = () => {
    const term = facultySearch.trim();
    if (term.length < 2) return;
    if (term === facultyTerm) facultySearchQuery.refetch();
    else setFacultyTerm(term);
  };
  const toggleFaculty = (person) => setSelectedFaculty(previous => previous.some(p => p.id === person.id)
    ? previous.filter(p => p.id !== person.id) : [...previous, person]);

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
  }, [loadingProject, step]);

  const { data: techCatalog, isLoading: loadingTechnologies, refetch: reloadTechnologies } = useQuery({
    queryKey: ['technologies', techSearch],
    queryFn: () => api.listTechnologies(techSearch ? { search: techSearch } : {}),
  });

  useEffect(() => {
    if (!projectData?.project) return;
    const p = projectData.project;

    if (!basicsEdited.current) {
      setForm({
        title: p.title || 'Untitled project',
        short_description: p.short_description || '',
        problem_statement: p.problem_statement || '',
        objectives: p.objectives?.length ? p.objectives : [''],
        project_type: p.project_type || 'major',
        ownership_mode: p.ownership_mode || 'team',
        category_id: p.category_id || null,
        stage: p.stage || 'planning',
        duration_preset: 'custom',
        duration_min_months: p.duration_min_months ?? 3,
        duration_max_months: p.duration_max_months ?? 6,
        start_date: p.start_date || '',
        target_end_date: p.target_end_date || '',
        visibility: p.visibility || 'team',
      });
    }

    if (membersHydratedFor.current !== p.id) {
      membersHydratedFor.current = p.id;
      const roster = (p.roster || []).filter(person => !person.is_leader);
      const active = (p.members || []).filter(member => member.team_role !== 'leader' && member.membership_status === 'active');
      const seen = new Set();
      const existing = [...active.map(member => ({...member.student, responsibility: member.responsibility || roster.find(entry=>entry.linked_student_id===member.student_id || (entry.registration_number && normalizeReg(entry.registration_number)===normalizeReg(member.student?.registration_number)))?.responsibility, linked_student_id: member.student_id, alreadyJoined: true})), ...roster]
        .filter(member => {
          const key = normalizeReg(member.registration_number) || ('roll:'+normalizeReg(member.roll_number));
          if (!hasMemberIdentifiers(member) || !key || seen.has(key)) return false;
          seen.add(key); return true;
        }).slice(0, MAX_TEAM_MEMBERS)
        .map(member => ({...emptyMember(), full_name: member.full_name === 'Unmatched student' ? '' : academicText(member.full_name), avatar_url: academicText(member.avatar_url), registration_number: academicText(member.registration_number),
          roll_number: academicText(member.roll_number), branch: academicText(member.branch || member.department), semester: academicText(member.semester),
          session: academicText(member.session_year || member.session), academic_year: academicText(member.academic_year),
          role: academicText(member.responsibility), student_id: member.linked_student_id || null,
          status: member.alreadyJoined ? 'sent' : 'idle', lookupStatus: 'loading'}));
      setMembers([...existing, ...Array.from({length: MAX_TEAM_MEMBERS - existing.length}, emptyMember)]);
      existing.forEach((member,index) => scheduleMemberLookup(index,member.registration_number,member.roll_number));
    }

    if (p.technologies?.length) {
      setSelectedTechs(
        p.technologies.map((t) => ({
          id: t.technology?.id || t.technology_id,
          name: t.technology?.name || 'Technology',
          category: t.technology?.category || '',
          usage_status: t.usage_status,
          purpose: t.purpose,
        })),
      );
    } else {
      setSelectedTechs([]);
    }
  }, [projectData]);

  const canInvite = form.ownership_mode === 'team' && form.visibility !== 'private';

  const loadInvitations = async (reportError = false) => {
    if (!currentId || !canInvite || !canEditExisting) {
      setInvitations([]);
      return [];
    }

    setLoadingInvitations(true);
    try {
      const response = await api.listProjectInvitations(currentId);
      const list = response.invitations || [];
      setInvitations(list);
      return list;
    } catch (err) {
      console.error('Failed to load project invitations:', err);
      if (reportError === true) throw err;
      return [];
    } finally {
      setLoadingInvitations(false);
    }
  };

  useEffect(() => {
    loadInvitations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, canInvite, canEditExisting]);

  useEffect(() => {
    if (!invitations.length) return;

    const invited = new Set(
      invitations
        .filter((item) => ['pending', 'accepted'].includes(item.status))
        .map((item) => normalizeReg(item.invitee?.registration_number)),
    );

    setMembers((previous) =>
      previous.map((member) =>
        member.status === 'idle' && invited.has(normalizeReg(member.registration_number))
          ? { ...member, status: 'sent' }
          : member,
      ),
    );
  }, [invitations]);

  const updateField = (key, value) => {
    basicsEdited.current = true;
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  useAssistantPrefill(!projectId && !currentId ? 'project' : null, (draft) => {
    const next = mergePrefill(form, {
      overwrite: draft.overwrite,
      fields: {
        title: draft.fields?.title?.slice(0, 200),
        short_description: draft.fields?.description?.slice(0, 500),
      },
    });
    const changed = ['title', 'short_description'].filter((key) => next[key] !== form[key]);
    for (const key of changed) updateField(key, next[key]);
    return changed;
  }, user?.id);

  // One debounced request per identifier pair, with stale-response protection and a bounded local cache.
  const lookupMemberAcademicDetails = async (index, regNo, rollNo, version, force = false) => {
    const reg = academicText(regNo);
    const roll = academicText(rollNo);
    const current = () => lookupVersions.current[index] === version;
    const patch = values => {
      if (!current()) return;
      setMembers(previous => previous.map((m,i) => i === index && current() ? {...m,...values,branch:values.branch || m.branch} : m));
    };
    if (!reg && !roll) return;
    patch({lookupStatus:'loading',lookupMessage:''});
    const cacheKey = JSON.stringify([user?.id,normalizeReg(reg),normalizeReg(roll)]);
    try {
      const cached = memberLookupCache.current.get(cacheKey);
      const student = !force && cached && Date.now() - cached.at < 60_000
        ? cached.student : await extractStudentProfileFromDb({registrationNumber:reg,rollNumber:roll,currentUserId:user?.id,ownProfile:profile});
      if (!current()) return;
      if (!student) {
        patch({lookupStatus:'not_found',lookupMessage:'Not matched. You can continue with manual details.'});
        return;
      }
      if (memberLookupCache.current.size >= 40) memberLookupCache.current.delete(memberLookupCache.current.keys().next().value);
      memberLookupCache.current.set(cacheKey,{student,at:Date.now()});
      rosterDirty.current = true;
      patch({
        student_id: student.id,
        avatar_url: academicText(student.avatar_url),
        full_name: academicText(student.full_name || student.name),
        registration_number: academicText(student.registration_number),
        roll_number: academicText(student.roll_number),
        registrationAuto: !reg,
        rollAuto: !roll,
        branch: academicText(student.branch || student.department_code || student.department),
        semester: academicText(student.semester),
        session: academicText(student.session_year || student.session || student.batch_session),
        academic_year: academicText(student.academic_year || student.academicYear),
        lookupStatus:'found',
        lookupMessage:'',
      });
    } catch (error) {
      const message = error?.code === 'AMBIGUOUS_STUDENT'
        ? 'Not matched. More than one student matches; enter both numbers or continue manually.'
        : error?.status === 401 || error?.status === 403
          ? 'Profile lookup unavailable. You can continue with manual details.'
          : 'Profile lookup unavailable. You can continue with manual details.';
      patch({lookupStatus:'error',lookupMessage:message});
    }
  };
  const scheduleMemberLookup = (index, reg, roll, immediate = false) => {
    clearTimeout(lookupTimers.current[index]);
    const version = (lookupVersions.current[index] || 0) + 1;
    lookupVersions.current[index] = version;
    if (!academicText(reg) && !academicText(roll)) return;
    if (immediate) { lookupMemberAcademicDetails(index,reg,roll,version,true); return; }
    // Wait until typing pauses; one identifier is sufficient.
    lookupTimers.current[index] = setTimeout(() => lookupMemberAcademicDetails(index,reg,roll,version), 700);
  };
  useEffect(() => () => {
    Object.values(lookupTimers.current).forEach(clearTimeout);
    lookupVersions.current = {};
    memberLookupCache.current.clear();
  }, [user?.id]);

  const updateMember = (index, key, value) => {
    rosterDirty.current = true;
    if (key !== 'registration_number' && key !== 'roll_number') {
      setMembers(previous => previous.map((member,i)=>i===index ? {...member,[key]:value}:member));
      return;
    }
    const old = members[index];
    const next = {...old,[key]:value};
    if (key === 'registration_number') {
      next.registrationAuto = false;
      if (old.rollAuto && normalizeReg(old[key]) !== normalizeReg(value)) {
        next.roll_number = '';
        next.rollAuto = false;
      }
    } else {
      next.rollAuto = false;
      if (old.registrationAuto && normalizeReg(old[key]) !== normalizeReg(value)) {
        next.registration_number = '';
        next.registrationAuto = false;
      }
    }
    Object.assign(next,{student_id:null,full_name:'',avatar_url:'',branch:old.lookupStatus === 'found' ? '' : old.branch,semester:'',session:'',academic_year:'',status:'idle',
      inviteError:'',lookupStatus:academicText(next.registration_number) || academicText(next.roll_number) ? 'loading' : 'idle',lookupMessage:''});
    setMembers(previous => previous.map((member,i)=>i===index ? next : member));
    scheduleMemberLookup(index,next.registration_number,next.roll_number);
  };
  const clearMember = index => {
    rosterDirty.current = true;
    clearTimeout(lookupTimers.current[index]);
    lookupVersions.current[index] = (lookupVersions.current[index] || 0) + 1;
    setMembers(previous=>previous.map((member,i)=>i===index ? emptyMember() : member));
  };

  const handleDurationPreset = (preset) => {
    const found = DURATION_PRESETS.find((d) => d.value === preset);
    updateField('duration_preset', preset);

    if (found && found.min !== null) {
      updateField('duration_min_months', found.min);
      updateField('duration_max_months', found.max);
    }
  };

  const projectPayload = () => ({
    title: form.title,
    short_description: form.short_description || null,
    problem_statement: form.problem_statement || null,
    objectives: form.objectives.filter((objective) => objective.trim()),
    project_type: form.project_type,
    ownership_mode: form.ownership_mode,
    category_id: form.category_id || null,
    stage: form.stage,
    duration_min_months: form.duration_min_months,
    duration_max_months: form.duration_max_months,
    start_date: form.start_date || null,
    target_end_date: form.target_end_date || null,
    visibility: form.ownership_mode === 'solo' ? 'private' : form.visibility,
  });

  const persistEditedRoster = async (projectId) => {
    if (!rosterDirty.current || !projectId || form.ownership_mode !== 'team' || form.visibility === 'private') return;
    await api.saveRoster(projectId, projectRosterPayload(members,user?.id,profile));
    rosterDirty.current = false;
  };

  const saveDraft = async (showToast = true, redirectToProjects = false) => {
    if (redirectToProjects) setSavingDraft(true);
    else setSaving(true);

    try {
      const payload = projectPayload();
      if (currentId && !canEditExisting) throw new Error('Only the project leader can edit this project.');

      if (currentId) {
        await api.updateProject(currentId, payload);
        await persistEditedRoster(currentId);
        if (showToast) toast.success(editingFinalized ? 'Project changes saved' : 'Draft saved');
      } else {
        const response = await api.createDraft(payload);
        const newId = response?.project?.id;

        if (!newId) {
          throw new Error('The draft was created, but no project ID was returned.');
        }

        await persistEditedRoster(newId);
        setCreatedCode(String(response?.project?.project_code || ''));
        setCurrentId(newId);
        navigate(`/app/projects/${newId}/setup`, { replace: true });

        if (showToast) toast.success('Draft created');
      }

      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      if (redirectToProjects) navigate('/app/projects');
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to save draft');
      if (err.fieldErrors) setErrors(err.fieldErrors);
      return false;
    } finally {
      if (redirectToProjects) setSavingDraft(false);
      else setSaving(false);
    }
  };

  const validateStep1 = () => {
    const result = step1Schema.safeParse({
      ...form,
      objectives: form.objectives.filter((objective) => objective.trim()),
    });

    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const goNext = async () => {
    if (step === 1) {
      if (!validateStep1()) return;
      const saved = await saveDraft(false);
      if (!saved) return;
    }

    if ((step === 2 || step === 5) && currentId) {
      const saved = await saveDraft(false);
      if (!saved) return;
    }

    if (step === 5 && !facultyReady) {
      toast.error('Select a faculty member or find a matching default faculty.');
      return;
    }
    setStep((previous) => Math.min(6, previous + 1));
  };

  const goBack = () => setStep((previous) => Math.max(1, previous - 1));

  const addTech = async (technology) => {
    if (!technology?.id) return;
    if (addingTechId === technology.id) return;
    if (selectedTechs.some((item) => item.id === technology.id)) {
      toast.message(`${technology.name} is already added.`);
      return;
    }

    if (!currentId) {
      toast.error('Save the draft first.');
      return;
    }

    setAddingTechId(technology.id);
    try {
      const response = await api.addProjectTechnology(currentId, {
        technology_id: technology.id,
        usage_status: 'planned',
      });

      const saved = response.technology;

      setSelectedTechs((previous) => {
        if (previous.some((item) => item.id === technology.id)) return previous;
        return [
          ...previous,
          {
            id: saved?.technology?.id || technology.id,
            name: saved?.technology?.name || technology.name,
            category: saved?.technology?.category || technology.category || '',
            usage_status: saved?.usage_status || 'planned',
          },
        ];
      });

      await queryClient.invalidateQueries({ queryKey: ['project', currentId] });
    } catch (err) {
      toast.error(err.message || 'Failed to add technology');
    } finally {
      setAddingTechId(null);
    }
  };

  const removeTech = async (technologyId) => {
    if (!currentId) return;

    try {
      await api.removeProjectTechnology(currentId, technologyId);
      setSelectedTechs((previous) => previous.filter((item) => item.id !== technologyId));
      await queryClient.invalidateQueries({ queryKey: ['project', currentId] });
    } catch (err) {
      toast.error(err.message || 'Failed to remove technology');
    }
  };

  const sendMemberInvites = async () => {
    if (!currentId || !canInvite) return { sent: 0, failed: 0 };

    const results = new Map();
    const next = [...members];
    let sent = 0;
    let failed = 0;

    for (let index = 0; index < next.length; index += 1) {
      const member = next[index];
      const registrationNumber = member.registration_number.trim();
      if (!canInviteMember(member,user?.id)) continue;

      const key = member.student_id;
      if (results.has(key)) {
        next[index] = { ...member, ...results.get(key) };
        continue;
      }

      let result = { status: 'sent', inviteError: '' };
      try {
        await api.inviteMember(currentId, { invitee_id: member.student_id });
        sent += 1;
      } catch (err) {
        const alreadyAdded = ['ALREADY_MEMBER', 'INVITATION_EXISTS'].includes(err?.code);
        if (!alreadyAdded) {
          const inviteError = err?.status >= 500
            ? 'The server could not send this invitation. Please retry.'
            : err?.message || 'Could not send this invitation. Please retry.';
          result = { status: 'failed', inviteError };
          failed += 1;
        }
      }

      results.set(key, result);
      next[index] = { ...member, ...result };
    }

    setMembers(previous => previous.map((member,index) => next[index]?.student_id && next[index].student_id === member.student_id && results.has(member.student_id) ? {...member,...results.get(member.student_id)} : member));
    await loadInvitations();

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['project', currentId] }),
      queryClient.invalidateQueries({ queryKey: ['projects'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ]);

    return { sent, failed };
  };

  const handleSendInvites = async () => {
    if (!canInvite) return;
    if (!currentId) {
      toast.error('Save the project draft before inviting teammates.');
      return;
    }

    const filled = members.filter(member => canInviteMember(member,user?.id));

    if (!filled.length) {
      toast.message('No matched students to invite. Manual details can still be saved.');
      return;
    }

    setInviting(true);

    try {
      if (!(await saveDraft(false))) return;
      const { sent, failed } = await sendMemberInvites();

      if (sent > 0) {
        toast.success(`${sent} invitation${sent === 1 ? '' : 's'} sent.`);
      }
      if (failed) {
        toast.error('Check the invitation errors beside the registration numbers.');
      } else if (!sent) {
        toast.message('These students have already been invited or added.');
      }
    } finally {
      setInviting(false);
    }
  };

  const handleComplete = async () => {
    if (!currentId) {
      toast.error('Save the project draft first.');
      return;
    }

    if (!validateStep1()) {
      setStep(1);
      return;
    }

    const payload = projectPayload();
    const submitToFaculty = payload.visibility === 'faculty';
    if (!canEditExisting) { toast.error('Only the project leader can edit this project.'); return; }
    if (submitToFaculty && !facultyReady) { setStep(5); return; }
    setSaving(true);

    try {
      await api.updateProject(currentId, payload);
      await persistEditedRoster(currentId);

      if (canInvite && members.some(member => canInviteMember(member,user?.id))) {
        const { failed } = await sendMemberInvites();
        if (failed) {
          setStep(5);
          toast.error('Correct the team invitation errors and retry.');
          return;
        }
      }

      if (editingFinalized) {
        // Keep the existing visibility, assignments and review status; no duplicate finalization or submission.
      } else if (submitToFaculty) {
        await api.submitProject(currentId, facultyMode === 'manual' ? selectedFaculty.map(p => p.id) : []);
      } else {
        await api.finalizeProject(currentId);

        const { project } = await api.getProject(currentId);
        const savedStatus = String(project?.status || '').toLowerCase().replace(/[\s-]+/g, '_');
        const finalizedStatuses = payload.visibility === 'private'
          ? ['personal', 'private', 'finalized', 'private_final']
          : ['personal', 'finalized', 'team', 'team_only', 'team_project', 'team_finalized'];
        if (project?.visibility !== payload.visibility || !finalizedStatuses.includes(savedStatus)) {
          throw new Error('The server did not save this project as finalized. Your project is still available in Projects.');
        }
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project', currentId] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);

      toast.success(editingFinalized ? 'Project changes saved.' : submitToFaculty
        ? 'Project submitted to faculty.'
        : payload.visibility === 'private'
          ? 'Project finalized as Personal.'
          : 'Team project finalized.');
      navigate(`/app/projects/${currentId}`);
    } catch (err) {
      toast.error(err.message || 'Could not complete the project.');
      if (err.fieldErrors) setErrors(err.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  if (loadingProject && currentId) {
    return <ProjectWizardSkeleton pageRef={pageRef} projectId={currentId} />;
  }

  if (currentId && (projectFailed || !savedProject || !canEditExisting)) {
    return <div className={cn(card,'mx-auto w-full p-6 text-center sm:p-10')}>
      <Lock size={28} className="mx-auto mb-3 text-zinc-500"/>
      <h2 className="text-lg font-semibold">{projectFailed ? 'Unable to load project' : 'Project editing unavailable'}</h2>
      <p className={cn('mt-2 text-sm',muted)}>{projectFailed ? projectError?.message : 'Only the project owner or team leader can edit this project.'}</p>
      <button type="button" className={cn(secondaryButton,'mt-5')} onClick={()=>navigate('/app/projects')}>Back to projects</button>
    </div>;
  }

  const CurrentStepIcon = STEPS[step - 1].icon;
  const pendingInvites = invitations.filter((item) => item.status === 'pending');
  const acceptedInvites = invitations.filter((item) => item.status === 'accepted');
  const filledMembers = members.filter(
    (member) => member.student_id !== user?.id && hasMemberIdentifiers(member),
  );
  const filledLinks = links.filter((link) => link.url.trim());
  const filledModules = modules.filter((m) => m.title.trim() || m.description.trim());
  const cleanObjectives = form.objectives.filter((objective) => objective.trim());

  const basicsDone =
    form.title.trim().length > 0 &&
    form.short_description.trim().length >= 30 &&
    form.problem_statement.trim().length >= 50 &&
    cleanObjectives.length > 0;

  const checklist = [
    { key: 'basics', label: 'Basics', icon: FileText, tone: 'sky', done: basicsDone, value: basicsDone ? 'Complete' : 'Incomplete', go: 1 },
    { key: 'tech', label: 'Technologies', icon: Code2, tone: 'violet', done: selectedTechs.length > 0, value: `${selectedTechs.length}`, go: 2 },
    {
      key: 'team',
      label: participantStep.label,
      icon: participantStep.icon,
      tone: participantStep.tone,
      done: isFacultyProject ? facultyReady : isSoloProject || filledMembers.length > 0,
      value: isFacultyProject ? (alreadySubmitted ? String(savedFacultyIds.length) : facultyMode === 'auto' ? 'Automatic' : String(selectedFaculty.length)) : isSoloProject ? 'Solo' : `${filledMembers.length}/${MAX_TEAM_MEMBERS}`,
      go: 5,
    },
    { key: 'modules', label: 'Modules', icon: ClipboardList, tone: 'amber', done: filledModules.length > 0, value: `${filledModules.length}`, go: 3 },
    { key: 'links', label: 'Links', icon: Link2, tone: 'pink', done: filledLinks.length > 0, value: `${filledLinks.length}`, go: 4 },
  ].sort((a,b) => a.go - b.go);
  const readyCount = checklist.filter((item) => item.done).length;
  const completionPercent = Math.round((readyCount / checklist.length) * 100);
  const progressPercent = Math.round(((step - 1) / (STEPS.length - 1)) * 100);

  const durationLabel =
    DURATION_PRESETS.find((d) => d.value === form.duration_preset)?.label ||
    `${form.duration_min_months}–${form.duration_max_months} months`;
  const typeLabel = PROJECT_TYPES.find((t) => t.value === form.project_type)?.label || form.project_type;
  const stageLabel = STAGES.find((s) => s.value === form.stage)?.label || form.stage;
  const visibilityMeta = VISIBILITY_OPTIONS.find((o) => o.value === form.visibility) || VISIBILITY_OPTIONS[1];

  const busy = saving || savingDraft || inviting || refreshing;
  const catalogSource = techCatalog?.technologies || [];

  const summaryProps = {
    form,
    typeLabel,
    visibilityMeta,
    checklist,
    step,
    onGo: setStep,
    acceptedInvites,
    pendingInvites,
  };

  const handleRefresh = async () => {
    if (busy) return;
    setRefreshing(true);
    const options = { throwOnError: true, cancelRefetch: false };

    try {
      const results = await Promise.allSettled([
        reloadDepartments(options),
        reloadTechnologies(options),
        ...(currentId ? [reloadProject(options), loadInvitations(true)] : []),
      ]);

      if (results.some((result) => result.status === 'rejected')) {
        toast.error('Some project data could not be refreshed.');
      } else {
        toast.success('Project data refreshed.');
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div ref={pageRef} className="project-wizard min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderOpen },
            {
              label: currentId ? 'Continue setup' : 'New project',
              icon: currentId ? FileText : FilePlus2,
            },
          ]}
        />
      </div>

      {/* Compact single-row header */}
      <section className={cn(card, 'px-4 py-3 sm:px-5 sm:py-3.5')}>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={cn(
                iconBox,
                'h-10 w-10 shrink-0 sm:h-11 sm:w-11',
                ICON.violet,
              )}
            >
              {currentId ? (
                <FileText aria-hidden="true" size={20} />
              ) : (
                <FilePlus2 aria-hidden="true" size={20} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
                  {currentId ? 'Continue project setup' : 'Create a new project'}
                </h1>
                <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', TONES.neutral)}>
                  <Pencil aria-hidden="true" size={11} /> {editingFinalized ? 'Editing project' : 'Project draft'}
                </span>
              </div>
              <p className={cn('truncate text-xs leading-5 sm:text-sm', muted)}>
                Define your project, add your team and review the details before submitting.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2 self-end sm:max-w-[55%] sm:self-center">
            {projectCode && (
              <button
                type="button"
                onClick={copyProjectId}
                className="inline-flex min-w-0 flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                title="Copy project code"
              >
                <Hash aria-hidden="true" size={12} className={ICON.sky} />
                <span className="font-semibold">Project ID</span>
                <span className="min-w-0 break-all text-left font-mono">{projectCode}</span>
                <Copy aria-hidden="true" size={12} className="opacity-60" />
                <span aria-live="polite">{copyStatus || 'Copy'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={busy || loadingProject}
              className={cn(secondaryButton, 'min-h-10 h-10 whitespace-nowrap px-3.5 text-xs font-semibold sm:text-sm')}
            >
              <RefreshCw size={15} className={cn(refreshing ? 'animate-spin' : '', ICON.emerald)} />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>
      </section>

      <dl aria-label="Project overview" className="project-overview gap-2 sm:gap-4">
        {[
          { label: 'Current step', value: STEPS[step - 1].label, detail: `Step ${step} of ${STEPS.length}`, icon: CurrentStepIcon, tone: 'indigo', filled: true },
          { label: 'Technologies', value: selectedTechs.length, detail: 'in your stack', icon: Code2, tone: 'violet', filled: selectedTechs.length > 0 },
          {
            label: 'Team members',
            value: form.ownership_mode === 'solo' ? 'Solo' : filledMembers.length,
            detail: form.ownership_mode === 'team' ? `of ${MAX_TEAM_MEMBERS} slots` : 'no invitations',
            icon: Users,
            tone: 'emerald',
            filled: form.ownership_mode === 'solo' || filledMembers.length > 0,
          },
          { label: 'Project links', value: filledLinks.length, detail: 'added', icon: Link2, tone: 'sky', filled: filledLinks.length > 0 },
        ].map(({ label, value, detail, icon: Icon, tone, filled }) => (
          <div key={label} className={cn(innerCard, 'flex min-w-0 items-center gap-2.5 p-2.5 shadow-sm motion-reduce:transition-none sm:gap-3 sm:p-4')}>
            <span className={cn(iconBox, 'h-9 w-9 sm:h-11 sm:w-11', filled ? ICON[tone] : EMPTY_ICON)}>
              <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <dt className={cn('truncate text-[11px] font-medium sm:text-xs', muted)}>{label}</dt>
              <dd className="flex flex-wrap items-baseline gap-x-2">
                <span className="truncate text-base font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:text-xl">{value}</span>
                <span className={cn('hidden text-xs sm:inline', muted)}>{detail}</span>
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <section className={cn(card, 'p-3 sm:p-5')} aria-label="Setup progress">
        <div className="mb-2 flex items-center justify-between gap-3 sm:mb-4">
          <h2
            ref={stepStatusRef}
            tabIndex={-1}
            className="flex min-w-0 scroll-mt-6 items-center gap-2 rounded-lg text-sm font-semibold text-zinc-900 focus:outline focus:outline-2 focus:outline-zinc-500 dark:text-zinc-100"
            aria-label={`Setup steps, step ${step} of ${STEPS.length}: ${STEPS[step - 1].label}`}
          >
            <span className={cn(iconBox, 'h-8 w-8 rounded-lg', ICON[STEPS[step - 1].tone])}>
              <CurrentStepIcon aria-hidden="true" size={15} />
            </span>
            <span className="min-w-0 truncate">
              {STEPS[step - 1].label}
              <span className={cn('ml-2 hidden text-xs font-normal md:inline', muted)}>{STEPS[step - 1].hint}</span>
            </span>
          </h2>

          <span className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300 sm:hidden">
            Step {step}/{STEPS.length}
          </span>
          <span className="hidden shrink-0 items-center gap-2 whitespace-nowrap text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300 sm:inline-flex">
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
              <span
                role="progressbar"
                aria-label="Project setup progress"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="block h-full rounded-full bg-zinc-600 transition-[width] duration-300 motion-reduce:transition-none dark:bg-zinc-400"
                style={{ width: `${progressPercent}%` }}
              />
            </span>
            {progressPercent}% complete
          </span>
        </div>

        <div className="pw-stepper-compact">
          <ol className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
            {STEPS.map((item) => {
              const done = step > item.id;
              const active = step === item.id;
              return (
                <li key={item.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setStep(item.id)}
                    disabled={!done && !active}
                    aria-current={active ? 'step' : undefined}
                    aria-label={`Step ${item.id}: ${item.label}`}
                    className={cn(
                      'flex min-h-11 w-full min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-left text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:cursor-not-allowed',
                      active ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]'
                        : done ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
                    )}
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/80 text-[10px] tabular-nums dark:bg-black/20">
                      {done ? <Check size={13} aria-hidden="true" /> : item.id}
                    </span>
                    <span className="min-w-0 truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="pw-stepper-full">
          <ol className="flex items-start">
            {STEPS.map((item, index) => {
              const Icon = item.icon;
              const done = step > item.id;
              const active = step === item.id;
              const connectorFilled = step > STEPS[Math.max(index - 1, 0)].id;

              return (
                <li key={item.id} className="relative flex min-w-0 flex-1 flex-col items-center text-center">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-[-50%] top-5 h-0.5 w-full -translate-y-1/2 rounded-full transition-colors',
                        connectorFilled ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-zinc-200 dark:bg-zinc-700',
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (done || active) setStep(item.id);
                    }}
                    disabled={!done && !active}
                    aria-current={active ? 'step' : undefined}
                    className="group relative z-10 flex w-full min-w-0 flex-col items-center gap-2 wizard-option px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:cursor-not-allowed"
                  >
                    <span
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white transition dark:bg-zinc-950',
                        active
                          ? 'border-[#3D5875] text-[#3D5875] dark:border-[#6885A5] dark:text-[#A8C0D8]'
                          : done
                            ? 'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-500'
                            : 'border-zinc-200 text-zinc-400 dark:border-zinc-700 dark:text-zinc-500',
                      )}
                    >
                      {done ? <Check aria-hidden="true" size={18} strokeWidth={2.6} /> : <Icon aria-hidden="true" size={17} />}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          'block text-sm font-semibold leading-5',
                          active ? 'text-zinc-950 dark:text-white' : done ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-500 dark:text-zinc-500',
                        )}
                      >
                        {item.label}
                      </span>
                      <span className={cn('pw-step-hint mx-auto mt-0.5 max-w-[10rem] text-xs leading-4', muted)}>{item.hint}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <div className="project-wizard-body items-start gap-3 sm:gap-6">
        <details className={cn(card, 'pw-summary-mobile group')}>
          <summary className="pw-summary-toggle wizard-card flex cursor-pointer list-none items-center gap-3 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-500 sm:p-4">
            <ProgressRing percent={completionPercent} size={40} stroke={4} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">Project summary</p>
              <p className={cn('text-xs', muted)}>
                {readyCount} of {checklist.length} sections ready
              </p>
            </div>
            <ChevronDown aria-hidden="true" size={18} className="shrink-0 text-zinc-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-zinc-100 p-3 dark:border-white/[0.06] sm:p-4">
            <SummaryContent {...summaryProps} />
          </div>
        </details>

        <div className={cn(card, 'project-wizard-form')}>
          {/* ───────── STEP 1: Basics ───────── */}
          {step === 1 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={FileText}
                  tone="sky"
                  title="Project basics"
                  description="Define the title, scope and key details of your project."
                  filled={basicsDone}
                />

                <div className="project-basics-grid grid gap-3 sm:gap-4">
                  <Field
                    className="project-basics-title"
                    label="Project title"
                    required
                    error={errors.title}
                    icon={FileText}
                    tone="sky"
                    filled={Boolean(form.title?.trim() && form.title.trim() !== 'Untitled project')}
                  >
                    <input
                      value={form.title}
                      onChange={(event) => updateField('title', event.target.value)}
                      className={inputClass}
                      placeholder="e.g. Smart Campus Navigation System"
                    />
                  </Field>

                  <Field
                    label="Short description"
                    required
                    error={errors.short_description}
                    hint="30 to 500 characters"
                    counter={`${form.short_description.length}/500`}
                    icon={BookOpen}
                    tone="sky"
                    filled={form.short_description.trim().length >= 30}
                  >
                    <textarea
                      rows={4}
                      value={form.short_description}
                      onChange={(event) => updateField('short_description', event.target.value)}
                      className={cn(inputClass, 'resize-y')}
                      placeholder="Summarise the project in a few lines"
                    />
                  </Field>

                  <Field
                    label="Problem statement"
                    required
                    error={errors.problem_statement}
                    hint="Minimum 50 characters"
                    counter={`${form.problem_statement.length} characters`}
                    icon={Target}
                    tone="amber"
                    filled={form.problem_statement.trim().length >= 50}
                  >
                    <textarea
                      rows={5}
                      value={form.problem_statement}
                      onChange={(event) => updateField('problem_statement', event.target.value)}
                      className={cn(inputClass, 'resize-y')}
                      placeholder="Describe the problem this project addresses"
                    />
                  </Field>
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Target}
                  tone="emerald"
                  title="Objectives"
                  description="List the concrete goals this project aims to achieve."
                  filled={cleanObjectives.length > 0}
                />

                <Field required error={errors.objectives}>
                  <ol className="space-y-2">
                    {form.objectives.map((objective, index) => {
                      const hasObj = Boolean(objective.trim());
                      return (
                        <li key={index} className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums',
                              hasObj
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500',
                            )}
                          >
                            {index + 1}
                          </span>
                          <input
                            value={objective}
                            onChange={(event) => {
                              const next = [...form.objectives];
                              next[index] = event.target.value;
                              updateField('objectives', next);
                            }}
                            className={inputClass}
                            placeholder={`Objective ${index + 1}`}
                            aria-label={`Objective ${index + 1}`}
                          />
                          {form.objectives.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateField('objectives', form.objectives.filter((_, i) => i !== index))
                              }
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                              aria-label={`Remove objective ${index + 1}`}
                            >
                              <X size={15} />
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ol>

                  <button
                    type="button"
                    onClick={() => updateField('objectives', [...form.objectives, ''])}
                    className={cn(ghostButton, 'mt-3 text-zinc-700 dark:text-zinc-300')}
                  >
                    <Plus size={14} /> Add objective
                  </button>
                </Field>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Layers}
                  tone="violet"
                  title="Classification"
                  description="Help reviewers understand your project type and ownership."
                  filled={Boolean(form.project_type || form.stage)}
                />

                <div className="project-fields-two grid gap-3 sm:gap-4">
                  <Field label="Project type" icon={Flag} tone="violet" filled={Boolean(form.project_type)}>
                    <select
                      className={inputClass}
                      value={form.project_type}
                      onChange={(event) => updateField('project_type', event.target.value)}
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Lifecycle stage" icon={Layers} tone="sky" filled={Boolean(form.stage)}>
                    <select
                      className={inputClass}
                      value={form.stage}
                      onChange={(event) => updateField('stage', event.target.value)}
                    >
                      {STAGES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <fieldset className="mt-4 min-w-0 sm:mt-5">
                  <legend className={labelClass}>Ownership</legend>
                  <div className="project-fields-two grid gap-2.5 sm:gap-3">
                    {[
                      { value: 'solo', label: 'Solo', description: 'Work on your own', icon: User, tone: 'violet' },
                      { value: 'team', label: 'Team', description: `You and up to ${MAX_TEAM_MEMBERS} teammates`, icon: Users, tone: 'emerald' },
                    ].map(({ value, label, description, icon: Icon, tone }) => {
                      const selected = form.ownership_mode === value;

                      return (
                        <label key={value} className="relative min-w-0 cursor-pointer">
                          <input
                            type="radio"
                            name={ownershipGroupId}
                            value={value}
                            checked={selected}
                            disabled={editingFinalized}
                            className="peer sr-only"
                            onChange={() => {
                              basicsEdited.current = true;
                              setForm((previous) => ({
                                ...previous,
                                ownership_mode: value,
                                visibility:
                                  value === 'solo'
                                    ? 'private'
                                    : previous.visibility === 'private'
                                      ? 'team'
                                      : previous.visibility,
                              }));
                            }}
                          />
                          <span
                            className={cn(
                              'wizard-option flex h-full items-center gap-3 border p-3.5 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-[#3D5875]/25 sm:p-4',
                              selected
                                ? 'border-[#3D5875] bg-[#3D5875]/[0.06] ring-2 ring-[#3D5875]/25 dark:border-[#6885A5] dark:bg-[#4B6582]/15 dark:ring-[#6885A5]/30'
                                : 'border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800/60',
                            )}
                          >
                            <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', selected ? ICON[tone] : EMPTY_ICON)}>
                              <Icon aria-hidden="true" size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-zinc-950 dark:text-white">{label}</span>
                              <span className={cn('mt-0.5 block text-xs leading-5', muted)}>{description}</span>
                            </span>
                            {selected ? (
                              <CheckCircle2 aria-hidden="true" size={20} className={cn('shrink-0', ICON.emerald)} />
                            ) : (
                              <Circle aria-hidden="true" size={20} className="shrink-0 text-zinc-300 dark:text-zinc-600" />
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-4 sm:mt-5">
                  <span className={labelClass}>
                    Visibility<span aria-hidden="true" className="ml-1 text-zinc-600 dark:text-zinc-400">*</span>
                  </span>
                  <p className={cn('mb-2.5 text-xs sm:mb-3', muted)}>
                    Faculty projects include supervisor selection after Links.
                  </p>

                  <div className="project-fields-three grid gap-2.5 sm:gap-3">
                    {VISIBILITY_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const selected = form.visibility === option.value;
                      const disabled = editingFinalized || (form.ownership_mode === 'solo' && option.value !== 'private');

                      return (
                        <button
                          key={option.value}
                          type="button"
                          disabled={disabled}
                          onClick={() => updateField('visibility', option.value)}
                          aria-pressed={selected}
                          className={cn(
                            'wizard-option h-full min-w-0 border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#3D5875]/25 disabled:cursor-not-allowed disabled:opacity-50 sm:p-4',
                            selected
                              ? 'border-[#3D5875] bg-[#3D5875]/[0.06] text-zinc-950 ring-2 ring-[#3D5875]/25 dark:border-[#6885A5] dark:bg-[#4B6582]/15 dark:text-white dark:ring-[#6885A5]/30'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/60',
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={cn(
                                iconBox,
                                'h-9 w-9',
                                selected ? ICON[option.tone] : EMPTY_ICON,
                              )}
                            >
                              <Icon aria-hidden="true" size={16} />
                            </span>
                            <span className="text-sm font-semibold">{option.label}</span>
                            {selected && (
                              <CheckCircle2 aria-hidden="true" size={17} className={cn('ml-auto shrink-0', ICON.emerald)} />
                            )}
                          </div>
                          <p className={cn('mt-1.5 text-xs leading-5 sm:mt-2', selected ? 'text-zinc-800 dark:text-zinc-200' : muted)}>
                            {option.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={CalendarDays}
                  tone="amber"
                  title="Timeline"
                  description="Set an expected duration and target dates."
                  filled={Boolean(form.start_date || form.target_end_date)}
                />

                <div className="mb-3 sm:mb-4">
                  <span className={labelClass}>Expected duration</span>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_PRESETS.map((duration) => {
                      const active = form.duration_preset === duration.value;
                      return (
                        <button
                          key={duration.value}
                          type="button"
                          onClick={() => handleDurationPreset(duration.value)}
                          aria-pressed={active}
                          className={cn(
                            'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/25 sm:px-3.5',
                            active
                              ? 'border-zinc-500 bg-zinc-50 text-zinc-800 dark:border-zinc-400/60 dark:bg-zinc-500/15 dark:text-zinc-200'
                              : 'border-zinc-300 bg-white text-zinc-600 dark:border-white/15 dark:bg-transparent dark:text-zinc-300',
                          )}
                        >
                          {active ? <Check aria-hidden="true" size={14} /> : <Clock3 aria-hidden="true" size={13} className="opacity-60" />}
                          {duration.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="project-fields-two grid gap-3 sm:gap-4">
                  <Field label="Start date" icon={CalendarDays} tone="amber" filled={Boolean(form.start_date)}>
                    <input
                      type="date"
                      value={form.start_date || ''}
                      onChange={(event) => updateField('start_date', event.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Expected completion" icon={Flag} tone="emerald" filled={Boolean(form.target_end_date)} error={errors.target_end_date}>
                    <input
                      type="date"
                      value={form.target_end_date || ''}
                      onChange={(event) => updateField('target_end_date', event.target.value)}
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* ───────── STEP 2: Technologies ───────── */}
          {step === 2 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Code2}
                  tone="violet"
                  title="Technologies"
                  description="Select the tools, frameworks and platforms you plan to use."
                  filled={selectedTechs.length > 0 || Boolean(techSearch.trim())}
                />

                <div className="relative">
                  <Search aria-hidden="true" className={cn('pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2', techSearch.trim() ? ICON.violet : EMPTY_ICON)} />
                  <input
                    className={cn(inputClass, 'pl-10 pr-10')}
                    style={{ paddingInlineStart: 44, paddingInlineEnd: 44 }}
                    placeholder="Search, e.g. React, PostgreSQL"
                    aria-label="Search technologies"
                    value={techSearch}
                    onChange={(event) => setTechSearch(event.target.value)}
                  />
                  {techSearch && (
                    <button
                      type="button"
                      onClick={() => setTechSearch('')}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400"
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', selectedTechs.length > 0 ? ICON.emerald : EMPTY_ICON)}>
                    <CheckCircle2 aria-hidden="true" size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">Selected technologies</p>
                    <p className={cn('text-xs', muted)}>{selectedTechs.length} selected</p>
                  </div>
                </div>

                {selectedTechs.length === 0 ? (
                  <div className={cn(mutedPanel, 'flex items-center gap-3 border-dashed p-3 text-xs sm:p-4 sm:text-sm', muted)}>
                    <Inbox aria-hidden="true" size={18} className={cn('shrink-0', EMPTY_ICON)} />
                    Nothing selected yet. Pick from the catalog below.
                  </div>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {selectedTechs.map((technology) => {
                      const Icon = techIcon(technology.category);
                      return (
                        <li
                          key={technology.id}
                          className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 py-1 pl-2.5 pr-1.5 text-xs font-medium text-zinc-900 dark:border-zinc-400/20 dark:bg-zinc-500/10 dark:text-zinc-100"
                        >
                          <Icon aria-hidden="true" size={12} className={ICON.violet} />
                          <span className="min-w-0 truncate">{technology.name}</span>
                          <button
                            type="button"
                            onClick={() => removeTech(technology.id)}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-500"
                            aria-label={`Remove ${technology.name}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className={cn(innerCard, 'overflow-hidden')}>
                <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03] sm:px-5 sm:py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">Technology catalog</p>
                    <p className={cn('hidden text-xs sm:block', muted)}>Click Add to include a technology once in your project</p>
                  </div>
                  <span className={cn('shrink-0 text-xs tabular-nums', muted)}>{catalogSource.length} available</span>
                </div>

                <div className="max-h-80 overflow-y-auto overscroll-contain sm:max-h-96">
                  {loadingTechnologies ? (
                    <div className="flex items-center justify-center gap-2 p-8 text-sm text-zinc-500">
                      <Loader2 className="h-4 w-4 animate-spin" /> Loading technologies…
                    </div>
                  ) : catalogSource.length === 0 ? (
                    <div className={cn('flex flex-col items-center gap-2 p-8 text-center text-sm', muted)}>
                      <Search aria-hidden="true" size={20} className={EMPTY_ICON} />
                      {techSearch ? `No technologies match “${techSearch}”.` : 'No technologies available.'}
                    </div>
                  ) : (
                    catalogSource.slice(0, 40).map((technology) => {
                      const Icon = techIcon(technology.category);
                      const isProcessing = addingTechId === technology.id;
                      const isAlreadyAdded = selectedTechs.some((item) => item.id === technology.id);

                      return (
                        <div
                          key={technology.id}
                          className="flex min-h-14 w-full items-center justify-between gap-3 border-b border-zinc-100 px-3 py-2.5 text-left text-sm transition-colors last:border-b-0 dark:border-white/[0.06] sm:px-5 sm:py-3"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className={cn(iconBox, 'h-9 w-9', isAlreadyAdded ? ICON.violet : EMPTY_ICON)}>
                              <Icon aria-hidden="true" size={15} />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-zinc-900 dark:text-zinc-100">{technology.name}</span>
                              {technology.category && (
                                <span className={cn('block truncate text-xs', muted)}>{technology.category}</span>
                              )}
                            </span>
                          </span>

                          <button
                            type="button"
                            disabled={isProcessing || isAlreadyAdded || addingTechId !== null}
                            onClick={() => addTech(technology)}
                            aria-disabled={isProcessing || isAlreadyAdded || addingTechId !== null}
                            className={cn(
                              'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:cursor-not-allowed',
                              isAlreadyAdded
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-75 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : isProcessing
                                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
                            )}
                          >
                            {isProcessing ? (
                              <>
                                <Loader2 aria-hidden="true" size={13} className="animate-spin" />
                                <span>Adding…</span>
                              </>
                            ) : isAlreadyAdded ? (
                              <span>Added</span>
                            ) : (
                              <>
                                <Plus aria-hidden="true" size={12} />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ───────── STEP 3: Planning ───────── */}
          {step === 3 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={ClipboardList}
                  tone="amber"
                  title="Project planning"
                  description="Define high-level modules. You can add detailed tasks later."
                  filled={filledModules.length > 0}
                />
              </div>

              <div className="space-y-3 sm:space-y-4">
                {modules.map((module, index) => {
                  const hasTitle = Boolean(module.title.trim());
                  const hasDesc = Boolean(module.description.trim());
                  const hasModuleData = hasTitle || hasDesc;

                  return (
                    <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                        <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
                          <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', hasModuleData ? ICON.amber : EMPTY_ICON)}>
                            <ClipboardList aria-hidden="true" size={15} />
                          </span>
                          Module {index + 1}
                        </h3>

                        {modules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setModules((previous) => previous.filter((_, i) => i !== index))}
                            className={cn(ghostButton, dangerGhost, 'h-9 w-9 !rounded-full p-0')}
                            aria-label={`Remove module ${index + 1}`}
                          >
                            <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-3">
                        <Field
                          label="Title"
                          icon={Layers}
                          tone="amber"
                          filled={hasTitle}
                        >
                          <input
                            value={module.title}
                            onChange={(event) =>
                              setModules((previous) =>
                                previous.map((item, i) => (i === index ? { ...item, title: event.target.value } : item)),
                              )
                            }
                            className={inputClass}
                            placeholder="e.g. Authentication module"
                          />
                        </Field>

                        <Field
                          label="Description"
                          icon={FileText}
                          tone="sky"
                          filled={hasDesc}
                        >
                          <textarea
                            rows={2}
                            value={module.description}
                            onChange={(event) =>
                              setModules((previous) =>
                                previous.map((item, i) => (i === index ? { ...item, description: event.target.value } : item)),
                              )
                            }
                            className={cn(inputClass, 'resize-y')}
                            placeholder="What will this module do?"
                          />
                        </Field>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setModules((previous) => [...previous, { title: '', description: '' }])}
                className={cn(secondaryButton, 'w-full sm:w-auto')}
              >
                <Plus size={15} /> Add module
              </button>
            </div>
          )}

          {/* ───────── STEP 4: Links ───────── */}
          {step === 4 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Link2}
                  tone="pink"
                  title="Project links"
                  description="Add GitHub, demo, documentation or design links."
                  filled={filledLinks.length > 0}
                />

                <InfoNote tone="pink" filled={filledLinks.length > 0}>
                  Add repository, live demo, documentation or design links. Link type is detected automatically from the URL — you can change it anytime.
                </InfoNote>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {links.map((link, index) => {
                  const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                  const TypeIcon = meta.icon;
                  const hasUrl = Boolean(link.url.trim());
                  const hasLabel = Boolean(link.label.trim());

                  const patch = (key, value) =>
                    setLinks((previous) =>
                      previous.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
                    );

                  return (
                    <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                        <h3 className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white sm:gap-2.5">
                          <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', hasUrl ? ICON[meta.tone] : EMPTY_ICON)}>
                            <TypeIcon aria-hidden="true" size={15} />
                          </span>
                          Link {index + 1}
                          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', hasUrl ? TONES[meta.tone] : TONES.neutral)}>{meta.label}</span>
                        </h3>

                        {links.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setLinks((previous) => previous.filter((_, i) => i !== index))}
                            className={cn(ghostButton, dangerGhost, 'h-9 w-9 !rounded-full p-0')}
                            aria-label={`Remove link ${index + 1}`}
                          >
                            <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="project-fields-three grid gap-3">
                        <Field label="Label" icon={Pencil} tone="sky" filled={hasLabel}>
                          <input
                            value={link.label}
                            onChange={(event) => patch('label', event.target.value)}
                            className={inputClass}
                            placeholder="GitHub repo"
                          />
                        </Field>

                        <Field label="URL" icon={Link2} tone="pink" filled={hasUrl}>
                          <input
                            type="url"
                            inputMode="url"
                            autoCapitalize="none"
                            value={link.url}
                            onChange={(event) => {
                              const url = event.target.value;
                              const detected = detectLinkType(url);
                              setLinks((previous) =>
                                previous.map((item, i) =>
                                  i === index ? { ...item, url, link_type: detected || item.link_type } : item,
                                ),
                              );
                            }}
                            className={inputClass}
                            placeholder="https://…"
                          />
                        </Field>

                        <Field label="Type" icon={Globe} tone="indigo" filled={hasUrl}>
                          <select
                            className={inputClass}
                            value={link.link_type}
                            onChange={(event) => patch('link_type', event.target.value)}
                          >
                            {Object.entries(LINK_TYPE_META).map(([value, item]) => (
                              <option key={value} value={value}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </Field>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setLinks((previous) => [...previous, { label: '', url: '', link_type: 'github' }])}
                className={cn(secondaryButton, 'w-full sm:w-auto')}
              >
                <Plus size={15} /> Add link
              </button>
            </div>
          )}

          {/* ───────── STEP 5: Participants ───────── */}
          {step === 5 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">

              {isSoloProject && (
                <div className="space-y-4 sm:space-y-5">
                  <section className={cn(card,'w-full min-w-0 p-4 sm:p-6')}>
                    <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-100 text-zinc-500 ring-4 ring-zinc-50 dark:bg-zinc-800 dark:ring-zinc-800 sm:h-24 sm:w-24">
                        {profile?.avatar_url ? <img src={profile.avatar_url} alt="" loading="lazy" className="h-full w-full object-cover" onError={event=>{event.currentTarget.style.display='none';}}/> : <User size={34}/>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words text-xl font-bold text-zinc-950 dark:text-white sm:text-2xl">{profile?.full_name || 'Student'}</h3>
                          <span className={cn('rounded-full px-3 py-1 text-xs font-semibold',TONES.emerald)}>Project owner</span>
                        </div>
                        {profile?.bio && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-700 dark:text-zinc-300">{profile.bio}</p>}
                      </div>
                    </div>
                  </section>
                  <AcademicInformation person={profile} departments={departments}/>
                </div>
              )}
              {isFacultyProject && alreadySubmitted && <div className={cn(innerCard,'p-4 sm:p-6')}><SectionHeading icon={GraduationCap} tone="violet" title="Faculty assignment" description="Existing faculty assignment will be preserved when saving changes." filled={savedFacultyIds.length > 0}/><p className="mt-3 text-sm font-medium">{savedFacultyIds.length} assigned faculty member{savedFacultyIds.length === 1 ? '' : 's'}</p></div>}
              {isFacultyProject && !alreadySubmitted && <div className={cn(innerCard,'space-y-4 p-4 sm:p-6')}>
                <SectionHeading icon={GraduationCap} tone="violet" title="Who do you want to share this project with?" description="Assign one or more faculty members to review your project." filled={facultyReady}/>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[['auto','Automatic assignment'],['manual','Select faculty manually']].map(([value,label]) => <button key={value} type="button" aria-pressed={facultyMode === value} onClick={() => setFacultyMode(value)} className={cn(secondaryButton,'justify-start py-3',facultyMode === value && 'ring-2 ring-[#3D5875]/50')}>{facultyMode === value ? <CheckCircle2 size={16}/> : <Circle size={16}/>} {label}</button>)}
                </div>
                {facultyMode === 'auto' ? <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-700">
                  <p className="text-sm font-semibold">Matching faculty</p>
                  <p className={cn('mt-1 text-xs',muted)}>{[profile?.branch,profile?.semester,profile?.session_year,profile?.academic_year].filter(Boolean).join(' · ') || 'Complete your academic profile first.'}</p>
                  {defaultFacultyQuery.isFetching ? <p className="mt-3 text-sm">Finding faculty…</p> : defaultFacultyQuery.isError ? <p role="alert" className="mt-3 text-sm text-rose-600">{defaultFacultyQuery.error?.message || 'Unable to load faculty.'} <button type="button" className="underline" onClick={() => defaultFacultyQuery.refetch()}>Retry</button></p> : defaultFaculty ? <p className="mt-3 text-sm font-medium">{defaultFaculty.full_name} · {defaultFaculty.branch} <span className="text-emerald-600">Eligible</span></p> : <p className="mt-3 text-sm text-amber-600">No exact match. Select a faculty member manually.</p>}
                  <p className={cn('mt-2 text-xs',muted)}>One matching faculty is assigned at submission.</p>
                </div> : <div className="space-y-3">
                  <div className="flex flex-wrap gap-2"><input aria-label="Search faculty" className={cn(inputClass,'min-w-0 flex-1')} placeholder="Name, Faculty ID or Staff ID" value={facultySearch} maxLength={100} onChange={e=>setFacultySearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();searchFaculty();}}}/><button type="button" className={primaryButton} disabled={facultySearch.trim().length<2 || facultySearchQuery.isFetching} onClick={searchFaculty}>Search</button></div>
                  {facultySearchQuery.isFetching && <p className={muted}>Searching…</p>}
                  {facultySearchQuery.isError && <p role="alert" className="text-sm text-rose-600">{facultySearchQuery.error?.message}</p>}
                  {facultyTerm && facultySearchQuery.isSuccess && !facultySearchQuery.data?.faculty?.length && <EmptyLine>No faculty found. Try another name or ID.</EmptyLine>}
                  <div className="space-y-2">{(facultySearchQuery.data?.faculty || []).map(person => <label key={person.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700"><input type="checkbox" className="h-4 w-4 accent-[#3D5875]" checked={selectedFaculty.some(p=>p.id===person.id)} onChange={()=>toggleFaculty(person)}/><span className="min-w-0 flex-1"><span className="block font-medium">{person.full_name}</span><span className={cn('block break-words text-xs',muted)}>{person.branch || 'Branch not specified'} · Faculty ID: {person.registration_number || '—'} · Staff ID: {person.roll_number || '—'}</span></span></label>)}</div>
                  <div className="flex flex-wrap gap-2">{selectedFaculty.map(person=><button type="button" key={person.id} onClick={()=>toggleFaculty(person)} className={secondaryButton} aria-label={'Remove '+person.full_name}>{person.full_name} ×</button>)}</div>
                  <p className={cn('text-xs',muted)}>{selectedFaculty.length} selected · only assigned faculty can review.</p>
                </div>}
              </div>}
              {canInvite && <div className={cn(innerCard,'p-3 sm:p-5')}><SectionHeading icon={Users} tone="emerald" title="Team members" description="Add up to 4 teammates by registration or roll number." filled={filledMembers.length > 0}/></div>}
              {canInvite && (
                <>
                  <div className="space-y-3 sm:space-y-4">
                    {members.map((member, index) => {
                      const initials = member.full_name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('').toUpperCase();
                      const hasAnyInput = Boolean(
                        member.registration_number.trim() ||
                          member.roll_number.trim() ||
                          member.branch.trim() ||
                          member.role.trim(),
                      );


                      return (
                        <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
                            <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold sm:h-14 sm:w-14',
                                  initials ? 'bg-[#3D5875] text-white dark:bg-[#4B6582]' : TONES.neutral,
                                )}
                              >
                                <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full">
                                  {initials || <UserPlus size={16} className={EMPTY_ICON} />}
                                  {member.avatar_url && (
                                    <img key={member.avatar_url} src={member.avatar_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full rounded-full object-cover" onError={event => { event.currentTarget.style.display = 'none'; }}/>
                                  )}
                                </span>
                              </span>
                              <span className="min-w-0">
                                <span className="block break-words text-sm font-bold sm:text-base">{member.full_name || `Member ${index + 1}`}</span>
                                {member.role && <span className={cn('mt-0.5 block text-xs font-normal', muted)}>{member.role}</span>}
                              </span>
                            </h3>

                            <div className="flex items-center gap-2">
                              <MemberLookupIndicator member={member}/>
                              {member.status === 'sent' && <StatusBadge status="sent" />}

                              {hasAnyInput && (
                                <button
                                  type="button"
                                  onClick={() => clearMember(index)}
                                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                                  aria-label={`Clear member ${index + 1}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>

                          {member.status === 'failed' && (
                            <p role="alert" className="mb-3 text-sm text-amber-700 dark:text-amber-300">
                              {member.inviteError}
                            </p>
                          )}

                          <div className="project-fields-two grid gap-3 sm:gap-4">
                            <Field
                              label="Registration number"
                              icon={Hash}
                              tone="sky"
                              filled={Boolean(member.registration_number.trim())}
                            >
                              <input
                                value={member.registration_number}
                                onChange={(event) => updateMember(index, 'registration_number', event.target.value)}
                                className={inputClass}
                                maxLength={50}
                                placeholder="Enter registration number"
                                inputMode="numeric"
                                autoCapitalize="characters"
                                disabled={inviting}
                              />
                            </Field>

                            <Field
                              label="Roll number"
                              icon={CheckCircle2}
                              tone="emerald"
                              filled={Boolean(member.roll_number.trim())}
                            >
                              <input
                                value={member.roll_number}
                                onChange={(event) => updateMember(index, 'roll_number', event.target.value)}
                                className={inputClass}
                                maxLength={50}
                                placeholder="Enter roll number"
                                disabled={inviting}
                              />
                            </Field>

                            <Field
                              label="Branch"
                              icon={GraduationCap}
                              tone="violet"
                              filled={Boolean(member.branch.trim())}
                            >
                              <select
                                aria-label={`Branch for member ${index + 1}`}
                                value={member.branch}
                                onChange={(event) => updateMember(index, 'branch', event.target.value)}
                                className={cn(inputClass, 'rounded-full')}
                                disabled={inviting || (member.lookupStatus === 'found' && Boolean(member.branch))}
                              >
                                <option value="">{departmentsLoading && !departments.length ? 'Loading branches…' : 'Not specified'}</option>
                                {member.branch && !departments.some(({ code }) => code === member.branch) && (
                                  <option value={member.branch}>{member.branch}</option>
                                )}
                                {departments.map(({ code, name }) => (
                                  <option key={code} value={code}>{name} ({code})</option>
                                ))}
                              </select>
                            </Field>

                            <Field
                              label="Role in project"
                              icon={User}
                              tone="amber"
                              filled={Boolean(member.role.trim())}
                            >
                              <select
                                value={member.role}
                                onChange={(event) => updateMember(index, 'role', event.target.value)}
                                className={inputClass}
                                disabled={inviting}
                              >
                                <option value="">Not defined</option>
                                {MEMBER_ROLES.map((role) => (
                                  <option key={role} value={role}>
                                    {role}
                                  </option>
                                ))}
                              </select>
                            </Field>
                          </div>

                          <div className="mt-4">
                            <AcademicInformation compact person={member} departments={departments}/>
                          </div>
                        </div>
                      );
                    })}


                  </div>

                  <div className={cn(mutedPanel, 'flex flex-wrap items-center justify-between gap-3 p-3 sm:p-5')}>
                    <p className={cn('min-w-0 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
                      {filledMembers.length
                        ? `${filledMembers.length} member${filledMembers.length === 1 ? '' : 's'} added. Matched students can be invited. Manual details will be saved when you continue.`
                        : 'Enter a registration or roll number to add a teammate.'}
                    </p>

                    <button
                      type="button"
                      onClick={handleSendInvites}
                      disabled={busy || !members.some(member => canInviteMember(member,user?.id))}
                      className={cn(primaryButton, 'w-full max-w-full whitespace-nowrap sm:w-auto')}
                    >
                      {inviting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                      {inviting ? 'Sending…' : 'Send invitations'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
                    <MiniStat label="Pending" value={pendingInvites.length} tone="amber" icon={Clock3} filled={pendingInvites.length > 0} />
                    <MiniStat label="Accepted" value={acceptedInvites.length} tone="emerald" icon={CheckCircle2} filled={acceptedInvites.length > 0} />
                    <MiniStat label="Total" value={invitations.length} tone="sky" icon={Send} filled={invitations.length > 0} />
                  </div>

                  <div className={cn(innerCard, 'p-3 sm:p-5')}>
                    <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', invitations.length > 0 ? ICON.violet : EMPTY_ICON)}>
                          <Users aria-hidden="true" size={16} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">Invitation history</h3>
                          <p className={cn('hidden text-xs sm:block', muted)}>Track who has been invited</p>
                        </div>
                      </div>
                      <button type="button" onClick={loadInvitations} disabled={loadingInvitations} className={ghostButton} aria-label="Refresh invitations">
                        <RefreshCw aria-hidden="true" size={13} className={loadingInvitations ? 'animate-spin' : ''} />
                        <span className="hidden sm:inline">{loadingInvitations ? 'Refreshing…' : 'Refresh'}</span>
                      </button>
                    </div>

                    {loadingInvitations && invitations.length === 0 ? (
                      <div className="flex items-center justify-center gap-2 wizard-option border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-white/10 dark:bg-transparent">
                        <Loader2 size={15} className="animate-spin" /> Loading invitations…
                      </div>
                    ) : invitations.length === 0 ? (
                      <div
                        className={cn(
                          'flex flex-col items-center gap-2 wizard-option border border-dashed border-zinc-300 bg-zinc-50/50 p-5 text-center text-sm dark:border-white/10 dark:bg-transparent',
                          muted,
                        )}
                      >
                        <Inbox aria-hidden="true" size={20} className={EMPTY_ICON} />
                        No invitations have been sent yet.
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {invitations.map((invitation) => {
                          const name = invitation.invitee?.full_name || 'Registered student';
                          return (
                            <li
                              key={invitation.id}
                              className="flex items-center justify-between gap-3 wizard-option border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-transparent"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-600 text-xs font-semibold text-white dark:bg-zinc-500 sm:h-10 sm:w-10"
                                >
                                  {name.trim().slice(0, 1).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-zinc-950 dark:text-white">{name}</p>
                                  <p className={cn('mt-0.5 truncate text-xs', muted)}>
                                    {invitation.invitee?.registration_number || 'Not defined'}
                                    {invitation.created_at && (
                                      <span className="hidden sm:inline">
                                        {` · Sent ${new Date(invitation.created_at).toLocaleDateString()}`}
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>

                              <StatusBadge status={invitation.status} />
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ───────── STEP 6: Review ───────── */}
          {step === 6 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'space-y-3 p-3 sm:p-5')}>
                <SectionHeading
                  icon={Send}
                  tone="indigo"
                  title="Review and submit"
                  description="Check your project details before submitting. Use Edit to jump back to any section."
                  filled={basicsDone}
                />

                {!basicsDone && (
                  <InfoNote icon={AlertTriangle} tone="amber" title="Basics are incomplete">
                    Add a description of at least 30 characters, a problem statement of at least 50 characters and one
                    objective before submitting.
                  </InfoNote>
                )}
              </div>

              <ReviewSection
                icon={FileText}
                tone="sky"
                title="Project details"
                onEdit={() => setStep(1)}
                filled={Boolean(form.title?.trim() || form.short_description?.trim() || form.problem_statement?.trim())}
              >
                <p className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">{form.title || 'Not defined'}</p>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Description</p>
                    {form.short_description ? (
                      <p className={cn('mt-1 whitespace-pre-wrap text-sm leading-6', muted)}>{form.short_description}</p>
                    ) : (
                      <EmptyLine>Not defined</EmptyLine>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Problem statement</p>
                    {form.problem_statement ? (
                      <p className={cn('mt-1 whitespace-pre-wrap text-sm leading-6', muted)}>{form.problem_statement}</p>
                    ) : (
                      <EmptyLine>Not defined</EmptyLine>
                    )}
                  </div>
                </div>
              </ReviewSection>

              <ReviewSection icon={Target} tone="emerald" title="Objectives" onEdit={() => setStep(1)} filled={cleanObjectives.length > 0}>
                {cleanObjectives.length ? (
                  <ol className="space-y-2">
                    {cleanObjectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm leading-6">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                          {index + 1}
                        </span>
                        <span className="min-w-0 text-zinc-800 dark:text-zinc-200">{objective}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              {/* Single card with Left: Icon + Label, Right: Details */}
              <section className={cn(innerCard, 'p-3 sm:p-5')} aria-label="Project classification and timeline">
                <dl className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {[
                    { label: 'Type', value: typeLabel, icon: Flag, tone: 'violet', filled: Boolean(form.project_type) },
                    { label: 'Stage', value: stageLabel, icon: Layers, tone: 'sky', filled: Boolean(form.stage) },
                    {
                      label: 'Ownership',
                      value: form.ownership_mode === 'solo' ? 'Solo project' : 'Team project',
                      icon: form.ownership_mode === 'solo' ? User : Users,
                      tone: 'emerald',
                      filled: Boolean(form.ownership_mode),
                    },
                    {
                      label: 'Visibility',
                      value: visibilityMeta.label,
                      icon: visibilityMeta.icon || Eye,
                      tone: visibilityMeta.tone,
                      filled: Boolean(form.visibility),
                    },
                    { label: 'Duration', value: durationLabel, icon: Clock3, tone: 'amber', filled: Boolean(form.duration_preset) },
                    {
                      label: 'Timeline',
                      value: `${formatDate(form.start_date)} → ${formatDate(form.target_end_date)}`,
                      icon: CalendarDays,
                      tone: 'amber',
                      filled: Boolean(form.start_date || form.target_end_date),
                    },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <div key={row.label} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                        <dt className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          <span className={cn(iconBox, 'h-9 w-9', row.filled ? (ICON[row.tone] || ICON.neutral) : EMPTY_ICON)}>
                            <Icon aria-hidden="true" size={16} />
                          </span>
                          <span className="truncate">{row.label}</span>
                        </dt>
                        <dd className="text-right text-sm font-semibold capitalize text-zinc-950 dark:text-white">
                          {row.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>

              <ReviewSection icon={Code2} tone="violet" title={`Technology stack (${selectedTechs.length})`} onEdit={() => setStep(2)} filled={selectedTechs.length > 0}>
                {selectedTechs.length ? (
                  <ul className="flex flex-wrap gap-2">
                    {selectedTechs.map((technology) => {
                      const Icon = techIcon(technology.category);
                      return (
                        <li
                          key={technology.id}
                          className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', TONES.violet)}
                        >
                          <Icon aria-hidden="true" size={12} />
                          {technology.name}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              {form.ownership_mode === 'team' && (
                <ReviewSection icon={Users} tone="emerald" title={`Team (${filledMembers.length} of ${MAX_TEAM_MEMBERS})`} onEdit={() => setStep(5)} filled={filledMembers.length > 0}>
                  {filledMembers.length ? (
                    <ul className="grid w-full auto-rows-fr items-stretch gap-4 md:grid-cols-2">
                      {filledMembers.map((member, index) => {
                        const initials = member.full_name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('').toUpperCase();
                        return (
                          <li key={index} className="flex min-w-0 flex-col rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 sm:p-5">
                            <div className="mb-4 flex min-w-0 items-start gap-3">
                              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-100 text-lg font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200" aria-hidden="true">
                                {initials || <User size={23}/>}
                                {member.avatar_url && <img key={member.avatar_url} src={member.avatar_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={event=>{event.currentTarget.style.display='none'}}/>}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="break-words text-base font-bold leading-6 text-zinc-950 dark:text-white sm:text-lg">{member.full_name || `Member ${index+1}`}</p>
                                <p className="mt-1 break-words text-sm font-medium text-zinc-500 dark:text-zinc-400">{member.role || 'Role not specified'}</p>
                                {member.status === 'sent' && <div className="mt-2"><StatusBadge status="sent"/></div>}
                              </div>
                              <MemberLookupIndicator member={member}/>
                            </div>
                            <AcademicInformation person={member} departments={departments} compact review collapsible={false}/>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <EmptyLine>Not defined</EmptyLine>
                  )}
                  <p className={cn('mt-3 text-xs', muted)}>
                    {acceptedInvites.length} accepted · {pendingInvites.length} pending
                  </p>
                </ReviewSection>
              )}

              <ReviewSection icon={ClipboardList} tone="amber" title={`Planning modules (${filledModules.length})`} onEdit={() => setStep(3)} filled={filledModules.length > 0}>
                {filledModules.length ? (
                  <ul className="space-y-2">
                    {filledModules.map((module, index) => (
                      <li key={index} className={cn(mutedPanel, 'p-3')}>
                        <div className="flex items-center gap-2">
                          <Layers size={14} className={module.title.trim() ? ICON.amber : EMPTY_ICON} />
                          <p className="text-sm font-medium text-zinc-950 dark:text-white">{module.title.trim() || 'Not defined'}</p>
                        </div>
                        <div className="mt-1 flex items-start gap-2">
                          <FileText size={13} className={cn('mt-0.5 shrink-0', module.description.trim() ? ICON.sky : EMPTY_ICON)} />
                          <p className={cn('text-xs leading-5', muted)}>{module.description.trim() || 'Not defined'}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              <ReviewSection icon={Link2} tone="pink" title={`Project links (${filledLinks.length})`} onEdit={() => setStep(4)} filled={filledLinks.length > 0}>
                {filledLinks.length ? (
                  <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {filledLinks.map((link, index) => {
                      const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                      const Icon = meta.icon;
                      return (
                        <li key={index} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                          <span className={cn(iconBox, 'h-9 w-9', ICON[meta.tone])}>
                            <Icon aria-hidden="true" size={15} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{link.label || meta.label}</p>
                          </div>
                          <div className="flex min-w-0 max-w-[50%] items-center gap-1.5">
                            <span className="truncate text-sm font-medium text-zinc-950 dark:text-white">{link.url.replace(/^https?:\/\//, '')}</span>
                            <a
                              href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                              aria-label={`Open ${meta.label}`}
                            >
                              <ExternalLink size={13} />
                            </a>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              {isFacultyProject && <ReviewSection icon={GraduationCap} tone="violet" title="Faculty assignment" onEdit={() => setStep(5)} filled={facultyReady}>
                <p className="text-sm">{alreadySubmitted ? savedFacultyIds.length + ' assigned faculty (unchanged)' : facultyMode === 'auto' ? (defaultFaculty?.full_name || 'No matching faculty') + ' (automatic)' : selectedFaculty.map(p=>p.full_name).join(', ') || 'No faculty selected'}</p>
              </ReviewSection>}
              {isSoloProject && <ReviewSection icon={User} tone="sky" title="Solo project owner" onEdit={() => setStep(5)} filled={Boolean(profile)}><p className="text-sm">{profile?.full_name || 'Student'}</p></ReviewSection>}
              <InfoNote icon={ClipboardCheck} tone="emerald" title="Project visibility">
                {editingFinalized ? 'Saving updates the existing project without changing its visibility, faculty assignment or review status.' : form.visibility === 'faculty'
                  ? 'Submit sends this project only to assigned faculty for review.'
                  : form.visibility === 'private'
                    ? 'Finalize saves this as a Personal project visible only to you.'
                    : 'Finalize saves this as a Team project. Invited teammates get access after accepting.'}
              </InfoNote>
            </div>
          )}

          <div className="wizard-footer sticky bottom-0 z-10 border-t border-zinc-200 bg-white p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] dark:border-white/10 dark:bg-zinc-900 sm:p-4">
            {step < 6 ? (
              <div className={cn('ml-auto grid w-full gap-1.5 sm:max-w-md sm:gap-2', step > 1 ? 'grid-cols-3' : 'grid-cols-2')}>
                {step > 1 && (
                  <button type="button" onClick={goBack} disabled={busy} className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')} aria-label="Back">
                    <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => saveDraft(true, true)}
                  disabled={busy}
                  className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}
                  aria-label="Save draft and exit"
                >
                  {savingDraft ? <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span>{editingFinalized ? 'Save changes' : 'Save draft'}</span>
                </button>
                <button type="button" onClick={goNext} disabled={busy} className={cn(primaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}>
                  {saving && <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" />}
                  <span>Continue</span>
                  {!saving && <ChevronRight className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />}
                </button>
              </div>
            ) : (
              <div className="ml-auto grid w-full grid-cols-2 gap-1.5 sm:max-w-lg sm:gap-2">
                <button
                  type="button"
                  onClick={() => saveDraft(true, true)}
                  disabled={busy}
                  className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}
                  aria-label="Save draft and exit"
                >
                  {savingDraft ? <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span>{editingFinalized ? 'Save changes' : 'Save draft'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleComplete}
                  disabled={busy}
                  className={cn(primaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" />
                  ) : form.visibility === 'faculty' ? (
                    <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{editingFinalized ? 'Save changes' : form.visibility === 'faculty' ? 'Submit project' : 'Finalize'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className={cn(card, 'project-wizard-summary pw-summary-desktop p-4 sm:p-5')} aria-label="Project summary">
          <div className="mb-4 flex items-center gap-3">
            <ProgressRing percent={completionPercent} />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Project summary</h2>
              <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                {readyCount} of {checklist.length} sections ready
              </p>
            </div>
          </div>
          <SummaryContent {...summaryProps} />
        </aside>
      </div>
    </div>
  );
}