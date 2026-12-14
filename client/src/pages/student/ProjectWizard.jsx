import { useAuth } from '../../features/auth/AuthContext';
import { mergePrefill, useAssistantPrefill } from '../../lib/assistantPrefill';
import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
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
  Home,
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
    <path fillRule="evenodd" d="M12 4c4.2 0 8 3 10 8-2 5-5.8 8-10 8S4 17 2 12c2-5 5.8-8 10-8Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z" />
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

const RotateCcw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z" /></Icon>
);

/* -------------------------------------------------------
   Brand (edit name / tagline here)
------------------------------------------------------- */

const BRAND = {
  name: 'ProjectHub',
  tagline: 'Student project workspace',
};

function BrandMark({ size = 40, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${BRAND.name} logo`}
      className={cn('shrink-0', className)}
    >
      <rect width="48" height="48" rx="14" fill="#27272a" />
      {/* stacked layers = modules of a project */}
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#d4d4d8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* -------------------------------------------------------
   Styles
   Layout switches use CONTAINER queries (not viewport), so
   the wizard adapts correctly next to a sidebar as well.
------------------------------------------------------- */

const layoutStyles = `
  /*
    Width / top-padding release is owned by StudentGroupBreadcrumb
    (.student-breadcrumb). Do NOT duplicate max-inline-size rules here —
    mismatched parent selectors between pages make the sticky breadcrumb
    and cards jump when navigating Wizard ↔ My Groups.
  */

  /* Match My Groups outer spacing exactly so the bar never resizes. */
  .project-wizard {
    padding-block-start: 0.35rem;
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: project-wizard / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
    /* Same radii as .groups-card on StudentGroupsPage */
    --wizard-card-radius: 18px;
    --wizard-panel-radius: 18px;
    --wizard-option-radius: 20px;
  }

  @media (min-width: 640px) {
    .project-wizard {
      --wizard-card-radius: 22px;
      --wizard-panel-radius: 22px;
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

  /* Stepper: compact segmented bar on small containers, connected stepper on wider ones. */
  .pw-stepper-full { display: none; }
  .pw-stepper-compact { display: block; }
  .pw-step-hint { display: none; }

  /* Summary: collapsible panel on small containers, sticky sidebar on large ones. */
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
    /* Sit below the sticky student breadcrumb (h-11 / sm:h-14) */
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

// Same card surface as StudentGroupsPage (.groups-card)
const card =
  'wizard-card min-w-0 border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900';

const innerCard =
  'wizard-panel min-w-0 border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-800';

const mutedPanel =
  'wizard-panel min-w-0 border border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-900';

const muted = 'text-zinc-600 dark:text-zinc-400';

const labelClass =
  'mb-1.5 block text-[13px] font-medium text-zinc-800 dark:text-zinc-200 sm:text-sm';

const inputClass =
  'wizard-option min-h-11 w-full min-w-0 border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20 sm:px-3.5 sm:text-sm';

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-transparent bg-zinc-900 px-4 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-700 shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-zinc-200 sm:px-4';

const ghostButton =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-zinc-600 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:opacity-50 dark:text-zinc-300 ';

const dangerGhost =
  'text-zinc-600 dark:text-zinc-400 ';

const iconBox = 'wizard-icon inline-flex shrink-0 items-center justify-center';

// Monochrome-leaning palette: violet maps to indigo, pink maps to slate.
const TONES = {
  sky: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-100 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-400/15',
  emerald: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-100 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-400/15',
  amber: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-100 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-400/15',
  violet: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-100 dark:bg-zinc-500/15 dark:text-zinc-200 dark:ring-zinc-400/20',
  pink: 'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-500/20 dark:text-zinc-200 dark:ring-white/10',
  indigo: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-100 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-400/15',
  red: 'bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-100 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-400/15',
  neutral: 'bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200 dark:bg-white/[0.07] dark:text-zinc-300 dark:ring-white/10',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-indigo-600 dark:text-indigo-300',
  pink: 'text-zinc-600 dark:text-zinc-300',
  indigo: 'text-indigo-600 dark:text-indigo-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

/* -------------------------------------------------------
   Constants
------------------------------------------------------- */

const STEPS = [
  { id: 1, label: 'Basics', icon: FileText, tone: 'sky', hint: 'Title, problem and objectives' },
  { id: 2, label: 'Technologies', icon: Code2, tone: 'violet', hint: 'Stack and tools you will use' },
  { id: 3, label: 'Team', icon: Users, tone: 'emerald', hint: 'Invite teammates by reg. no.' },
  { id: 4, label: 'Planning', icon: ClipboardList, tone: 'amber', hint: 'Modules and work structure' },
  { id: 5, label: 'Links', icon: Link2, tone: 'pink', hint: 'Repos, demo and design URLs' },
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

const MEMBER_ROLES = ['Team Lead', 'Developer', 'Designer', 'Researcher', 'Tester', 'Documentation', 'Other'];


const MAX_TEAM_MEMBERS = 4;

const emptyMember = () => ({
  registration_number: '',
  roll_number: '',
  branch: '',
  role: '',
  status: 'idle',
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

/* -------------------------------------------------------
   Small components
------------------------------------------------------- */

function SectionHeading({ icon: Icon, title, description, tone = 'neutral' }) {
  return (
    <div className="mb-4 flex items-start gap-2.5 sm:mb-5 sm:gap-3">
      <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', ICON[tone])}>
        <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-base">{title}</h3>
        <p className={cn('mt-0.5 hidden max-w-prose text-sm leading-6 sm:block', muted)}>{description}</p>
      </div>
    </div>
  );
}

function Field({ label, required, error, hint, counter, children, className, icon: Icon }) {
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
          {Icon && <Icon aria-hidden="true" size={14} className="shrink-0 text-zinc-600 dark:text-zinc-300" />}
          <span>
            {label}
            {required && <span aria-hidden="true" className="ml-1 text-zinc-600 dark:text-zinc-400">*</span>}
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
            className={cn('flex min-w-0 items-start gap-1.5', error ? 'text-zinc-700 dark:text-zinc-400' : muted)}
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

function InfoNote({ icon: Icon = Info, tone = 'sky', title, children }) {
  return (
    <div className={cn(mutedPanel, 'flex items-start gap-2.5 p-3 sm:gap-3 sm:p-4')}>
      <div className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', ICON[tone])}>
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
    <span className={cn('inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', tone)}>
      <Icon aria-hidden="true" size={12} />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function SummaryItem({ done, label, value, icon: Icon, tone, onClick }) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={cn(iconBox, 'h-8 w-8 rounded-[10px]', ICON[tone] || TONES.neutral)}>
          <Icon aria-hidden="true" size={15} strokeWidth={1.8} />
        </span>
        <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">{label}</span>
      </span>
      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-medium tabular-nums',
          done ? TONES.emerald : TONES.neutral,
        )}
      >
        {done && <Check aria-hidden="true" size={12} className="shrink-0" />}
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
          className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-center justify-between gap-2 rounded-lg px-1.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 "
        >
          {body}
        </button>
      ) : (
        <div className="flex items-center justify-between gap-2 py-2.5 text-sm">{body}</div>
      )}
    </li>
  );
}

function MiniStat({ label, value, tone = 'neutral', icon: Icon = Circle }) {
  return (
    <div className={cn(innerCard, 'flex items-center justify-between gap-3 p-3 sm:p-4')}>
      <div className="min-w-0">
        <p className={cn('text-xs font-medium', muted)}>{label}</p>
        <p className="mt-0.5 text-xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:mt-1 sm:text-2xl">{value}</p>
      </div>
      <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', ICON[tone] || TONES.neutral)}>
        <Icon aria-hidden="true" size={16} />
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
          className="stroke-zinc-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-zinc-400"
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

function ReviewSection({ icon: Icon, tone, title, onEdit, children }) {
  return (
    <section className={cn(innerCard, 'p-3 sm:p-5')}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
          <span className={cn(iconBox, 'h-8 w-8 rounded-lg', ICON[tone])}>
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

/* Shared body for the desktop sidebar and the mobile collapsible summary. */
function SummaryContent({ form, typeLabel, visibilityMeta, checklist, step, onGo, acceptedInvites, pendingInvites }) {
  return (
    <>
      <div className="wizard-panel border border-zinc-100 bg-zinc-50/60 p-3 dark:border-zinc-400/20 dark:bg-zinc-400/10">
        <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">{form.title || 'Untitled project'}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize', TONES.indigo)}>
            <Flag aria-hidden="true" size={11} /> {typeLabel}
          </span>
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize', TONES.emerald)}>
            {form.ownership_mode === 'solo' ? <User aria-hidden="true" size={11} /> : <Users aria-hidden="true" size={11} />}
            {form.ownership_mode}
          </span>
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', TONES[visibilityMeta.tone])}>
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
          <Clock3 aria-hidden="true" size={13} className={ICON.amber} />
          <span className={muted}>
            {acceptedInvites.length} accepted · {pendingInvites.length} pending
          </span>
        </div>
      )}
    </>
  );
}

/* -------------------------------------------------------
   Main wizard
------------------------------------------------------- */

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function ProjectWizard() {
  const { user } = useAuth();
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

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    stepStatusRef.current?.focus({ preventScroll: true });
  }, [step]);
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentId, setCurrentId] = useState(projectId || null);

  const [techSearch, setTechSearch] = useState('');
  const [selectedTechs, setSelectedTechs] = useState([]);

  const [invitations, setInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);
  const [members, setMembers] = useState(() => Array.from({ length: MAX_TEAM_MEMBERS }, emptyMember));
  const [inviting, setInviting] = useState(false);

  const [links, setLinks] = useState([{ label: '', url: '', link_type: 'github' }]);
  const [modules, setModules] = useState([{ title: '', description: '' }]);

  const { data: projectData, isLoading: loadingProject, refetch: reloadProject } = useQuery({
    queryKey: ['project', currentId],
    queryFn: () => api.getProject(currentId),
    enabled: !!currentId,
  });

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
  }, [loadingProject, step]);

  const { data: techCatalog, isLoading: loadingTechnologies, refetch: reloadTechnologies } = useQuery({
    queryKey: ['technologies', techSearch],
    queryFn: () => api.listTechnologies(techSearch ? { search: techSearch } : {}),
  });

  useEffect(() => {
    if (!projectData?.project) return;

    const p = projectData.project;

    if (!basicsEdited.current) setForm({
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
    if (!currentId || !canInvite) {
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
  }, [currentId, canInvite]);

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

  const updateMember = (index, key, value) => {
    setMembers((previous) =>
      previous.map((member, i) =>
        i === index
          ? {
              ...member,
              [key]: value,
              status: key === 'registration_number' ? 'idle' : member.status,
              inviteError: key === 'registration_number' ? '' : member.inviteError,
            }
          : member,
      ),
    );
  };

  const clearMember = (index) => {
    setMembers((previous) => previous.map((member, i) => (i === index ? emptyMember() : member)));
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

  const saveDraft = async (showToast = true, redirectToProjects = false) => {
    if (redirectToProjects) setSavingDraft(true);
    else setSaving(true);

    try {
      const payload = projectPayload();

      if (currentId) {
        await api.updateProject(currentId, payload);
        if (showToast) toast.success('Draft saved');
      } else {
        const response = await api.createDraft(payload);
        const newId = response?.project?.id;

        if (!newId) {
          throw new Error('The draft was created, but no project ID was returned.');
        }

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

    if ((step === 2 || step === 3) && currentId) {
      const saved = await saveDraft(false);
      if (!saved) return;
    }

    setStep((previous) => Math.min(6, previous + 1));
  };

  const goBack = () => setStep((previous) => Math.max(1, previous - 1));

  const addTech = async (technology) => {
    if (selectedTechs.some((item) => item.id === technology.id)) return;

    if (!currentId) {
      toast.error('Save the draft first.');
      return;
    }

    try {
      const response = await api.addProjectTechnology(currentId, {
        technology_id: technology.id,
        usage_status: 'planned',
      });

      const saved = response.technology;

      setSelectedTechs((previous) => [
        ...previous,
        {
          id: saved.technology.id,
          name: saved.technology.name,
          category: saved.technology.category,
          usage_status: saved.usage_status,
        },
      ]);

      await queryClient.invalidateQueries({ queryKey: ['project', currentId] });
    } catch (err) {
      toast.error(err.message || 'Failed to add technology');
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
      if (!registrationNumber) continue;

      const key = normalizeReg(registrationNumber);
      if (results.has(key)) {
        next[index] = { ...member, ...results.get(key) };
        continue;
      }

      let result = { status: 'sent', inviteError: '' };
      try {
        await api.inviteMember(currentId, { registration_number: registrationNumber });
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

    setMembers(next);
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

    const filled = members.filter((member) => member.registration_number.trim());

    if (!filled.length) {
      toast.error('Enter at least one registration number.');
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
    setSaving(true);

    try {
      await api.updateProject(currentId, payload);

      if (canInvite) {
        const { failed } = await sendMemberInvites();
        if (failed) {
          setStep(3);
          toast.error('Correct the team invitation errors and retry.');
          return;
        }
      }

      if (submitToFaculty) {
        await api.submitProject(currentId);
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

      toast.success(submitToFaculty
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
    return (
      <div ref={pageRef} className="mx-auto flex min-h-[40vh] max-w-[1600px] flex-col items-center justify-center gap-3">
        <BrandMark size={44} />
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" aria-hidden="true" />
        <p className={cn('text-sm', muted)}>Loading your project…</p>
      </div>
    );
  }

  const CurrentStepIcon = STEPS[step - 1].icon;
  const pendingInvites = invitations.filter((item) => item.status === 'pending');
  const acceptedInvites = invitations.filter((item) => item.status === 'accepted');
  const filledMembers = members.filter((member) => member.registration_number.trim());
  const filledLinks = links.filter((link) => link.url.trim());
  const filledModules = modules.filter((m) => m.title.trim());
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
      label: 'Team',
      icon: Users,
      tone: 'emerald',
      done: form.ownership_mode === 'solo' || filledMembers.length > 0,
      value: form.ownership_mode === 'solo' ? 'Solo' : `${filledMembers.length}/${MAX_TEAM_MEMBERS}`,
      go: 3,
    },
    { key: 'modules', label: 'Modules', icon: ClipboardList, tone: 'amber', done: filledModules.length > 0, value: `${filledModules.length}`, go: 4 },
    { key: 'links', label: 'Links', icon: Link2, tone: 'pink', done: filledLinks.length > 0, value: `${filledLinks.length}`, go: 5 },
  ];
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

  const filteredCatalog = (techCatalog?.technologies || []).filter(
    (technology) => !selectedTechs.some((selected) => selected.id === technology.id),
  );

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

      {/* Breadcrumb — Workspace → Projects → New project / Continue setup */}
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

      {/* Title header — same structure as StudentGroupsPage */}
      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span
              className={cn(
                iconBox,
                'h-11 w-11 rounded-full sm:h-14 sm:w-14',
                TONES.violet,
              )}
            >
              {currentId ? (
                <FileText aria-hidden="true" size={22} strokeWidth={1.8} />
              ) : (
                <FilePlus2 aria-hidden="true" size={22} strokeWidth={1.8} />
              )}
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                {currentId ? 'Continue project setup' : 'Create a new project'}
              </h1>
              <p className={cn('mt-0.5 max-w-2xl text-xs leading-5 sm:mt-1 sm:text-sm sm:leading-6', muted)}>
                Define your project, add your team and review the details before submitting.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', TONES.amber)}>
              <Pencil aria-hidden="true" size={12} /> Draft
            </span>
            {currentId && (
              <span className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-white/80 px-2.5 py-1 text-xs text-zinc-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-300 sm:inline-flex">
                <Hash aria-hidden="true" size={12} />
                <span className="font-mono font-medium">{String(currentId).slice(0, 8)}</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={busy || loadingProject}
              className={cn(secondaryButton, 'w-full sm:w-auto')}
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>
      </section>

      {/* Overview stats */}
      <dl aria-label="Project overview" className="project-overview gap-2 sm:gap-4">
        {[
          { label: 'Current step', value: STEPS[step - 1].label, detail: `Step ${step} of ${STEPS.length}`, icon: CurrentStepIcon, tone: 'indigo' },
          { label: 'Technologies', value: selectedTechs.length, detail: 'in your stack', icon: Code2, tone: 'violet' },
          {
            label: 'Team members',
            value: form.ownership_mode === 'solo' ? 'Solo' : filledMembers.length,
            detail: form.ownership_mode === 'team' ? `of ${MAX_TEAM_MEMBERS} slots` : 'no invitations',
            icon: Users,
            tone: 'emerald',
          },
          { label: 'Project links', value: filledLinks.length, detail: 'added', icon: Link2, tone: 'sky' },
        ].map(({ label, value, detail, icon: Icon, tone }) => (
          <div key={label} className={cn(innerCard, 'flex min-w-0 items-center gap-2.5 p-2.5 shadow-sm motion-reduce:transition-none sm:gap-3 sm:p-4')}>
            <span className={cn(iconBox, 'h-9 w-9 sm:h-11 sm:w-11', ICON[tone])}>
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

      {/* Stepper */}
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

          <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300 sm:hidden">
            Step {step}/{STEPS.length}
          </span>
          <span className="hidden shrink-0 items-center gap-2 text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300 sm:inline-flex">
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

        {/* Labeled steps for compact layouts */}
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
                      active ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : done ? 'border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-400/25 dark:bg-zinc-500/10 dark:text-zinc-200'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-400',
                    )}
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/80 text-[10px] tabular-nums dark:bg-black/20">
                      {done ? <Check size={13} aria-hidden="true" /> : item.id}
                    </span>
                    <span className="min-w-0 break-words">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Full stepper: wider containers */}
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
                        connectorFilled ? 'bg-zinc-500 dark:bg-zinc-400' : 'bg-zinc-200 dark:bg-white/10',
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
                          ? 'border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                          : done
                            ? 'border-zinc-500 bg-zinc-500 text-white dark:border-zinc-400 dark:bg-zinc-500'
                            : 'border-zinc-200 text-zinc-400 dark:border-white/10 dark:text-zinc-500',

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
        {/* Mobile / tablet: collapsible summary */}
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

        {/* Step content */}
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
                />

                <div className="project-basics-grid grid gap-3 sm:gap-4">
                  <Field className="project-basics-title" label="Project title" required error={errors.title}>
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
                  >
                    <textarea
                      rows={4}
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
                />

                <Field required error={errors.objectives}>
                  <ol className="space-y-2">
                    {form.objectives.map((objective, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={cn(iconBox, 'h-11 w-8 shrink-0 text-xs font-semibold tabular-nums sm:w-11 sm:text-sm', ICON.emerald)}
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
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-300 text-zinc-500 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/20 dark:border-white/15 dark:text-zinc-400 "
                            aria-label={`Remove objective ${index + 1}`}
                          >
                            <X size={15} />
                          </button>
                        )}
                      </li>
                    ))}
                  </ol>

                  <button
                    type="button"
                    onClick={() => updateField('objectives', [...form.objectives, ''])}
                    className={cn(ghostButton, 'mt-3 text-zinc-700 dark:text-zinc-300 ')}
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
                />

                <div className="project-fields-two grid gap-3 sm:gap-4">
                  <Field label="Project type">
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

                  <Field label="Lifecycle stage">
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
                              'wizard-option flex h-full items-center gap-3 border p-3 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-zinc-500/25 sm:p-4',
                              selected
                                ? 'border-zinc-500 bg-zinc-50/70 ring-1 ring-inset ring-zinc-500/20 dark:border-zinc-400/60 dark:bg-zinc-500/10'
                                : 'border-zinc-200 bg-white dark:border-white/10 dark:bg-white/[0.02] ',
                            )}
                          >
                            <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', ICON[tone])}>
                              <Icon aria-hidden="true" size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-zinc-950 dark:text-white">{label}</span>
                              <span className={cn('mt-0.5 block text-xs leading-5', muted)}>{description}</span>
                            </span>
                            {selected ? (
                              <CheckCircle2 aria-hidden="true" size={20} className="shrink-0 text-zinc-600 dark:text-zinc-300" />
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
                    Visibility does not automatically assign a faculty supervisor.
                  </p>

                  <div className="project-fields-three grid gap-2.5 sm:gap-3">
                    {VISIBILITY_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const selected = form.visibility === option.value;
                      const disabled = form.ownership_mode === 'solo' && option.value !== 'private';

                      return (
                        <button
                          key={option.value}
                          type="button"
                          disabled={disabled}
                          onClick={() => updateField('visibility', option.value)}
                          aria-pressed={selected}
                          className={cn(
                            'wizard-option h-full min-w-0 border p-3 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/25 disabled:cursor-not-allowed disabled:opacity-50 sm:p-4',
                            selected
                              ? 'border-zinc-500 bg-zinc-50/70 text-zinc-950 ring-1 ring-inset ring-zinc-500/20 dark:border-zinc-400/60 dark:bg-zinc-500/10 dark:text-zinc-100'
                              : 'border-zinc-200 bg-white text-zinc-700 dark:border-white/10 dark:bg-transparent dark:text-zinc-300 ',
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                iconBox,
                                'h-8 w-8 rounded-lg',
                                selected ? 'bg-zinc-100 text-zinc-700 dark:bg-zinc-400/20 dark:text-zinc-200' : TONES[option.tone],
                              )}
                            >
                              <Icon aria-hidden="true" size={15} />
                            </span>
                            <span className="text-sm font-semibold">{option.label}</span>
                            {selected && (
                              <CheckCircle2 aria-hidden="true" size={17} className="ml-auto shrink-0 text-zinc-600 dark:text-zinc-300" />
                            )}
                          </div>
                          <p className={cn('mt-1.5 text-xs leading-5 sm:mt-2', selected ? 'text-zinc-900 dark:text-zinc-200' : muted)}>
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
                              : 'border-zinc-300 bg-white text-zinc-600 dark:border-white/15 dark:bg-transparent dark:text-zinc-300 ',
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
                  <Field label="Start date" icon={CalendarDays}>
                    <input
                      type="date"
                      value={form.start_date || ''}
                      onChange={(event) => updateField('start_date', event.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Expected completion" icon={Flag} error={errors.target_end_date}>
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
                />

                <div className="relative">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    className={cn(inputClass, 'pl-10 pr-10')} style={{ paddingInlineStart: 44, paddingInlineEnd: 44 }}
                    placeholder="Search, e.g. React, PostgreSQL"
                    aria-label="Search technologies"
                    value={techSearch}
                    onChange={(event) => setTechSearch(event.target.value)}
                  />
                  {techSearch && (
                    <button
                      type="button"
                      onClick={() => setTechSearch('')}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 "
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', ICON.emerald)}>
                    <CheckCircle2 aria-hidden="true" size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">Selected technologies</p>
                    <p className={cn('text-xs', muted)}>{selectedTechs.length} selected</p>
                  </div>
                </div>

                {selectedTechs.length === 0 ? (
                  <div className={cn(mutedPanel, 'flex items-center gap-3 border-dashed p-3 text-xs sm:p-4 sm:text-sm', muted)}>
                    <Inbox aria-hidden="true" size={18} className="shrink-0" />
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
                            className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-500 "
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
                    <p className={cn('hidden text-xs sm:block', muted)}>Click a technology to add it to your project</p>
                  </div>
                  <span className={cn('shrink-0 text-xs tabular-nums', muted)}>{filteredCatalog.length} available</span>
                </div>

                <div className="max-h-80 overflow-y-auto overscroll-contain sm:max-h-96">
                  {loadingTechnologies ? (
                    <div className="flex items-center justify-center gap-2 p-8 text-sm text-zinc-500">
                      <Loader2 className="h-4 w-4 animate-spin" /> Loading technologies…
                    </div>
                  ) : filteredCatalog.length === 0 ? (
                    <div className={cn('flex flex-col items-center gap-2 p-8 text-center text-sm', muted)}>
                      <Search aria-hidden="true" size={20} />
                      {techSearch ? `No technologies match “${techSearch}”.` : 'No more technologies to add.'}
                    </div>
                  ) : (
                    filteredCatalog.slice(0, 40).map((technology) => {
                      const Icon = techIcon(technology.category);
                      return (
                        <button
                          key={technology.id}
                          type="button"
                          onClick={() => addTech(technology)}
                          className="group flex min-h-14 w-full items-center justify-between gap-3 border-b border-zinc-100 px-3 py-2.5 text-left text-sm transition-colors last:border-b-0 focus-visible:bg-zinc-50/60 focus-visible:outline-none dark:border-white/[0.06] sm:px-5 sm:py-3"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className={cn(iconBox, 'h-9 w-9', ICON.violet)}>
                              <Icon aria-hidden="true" size={15} />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-zinc-900 dark:text-zinc-100">{technology.name}</span>
                              {technology.category && (
                                <span className={cn('block truncate text-xs', muted)}>{technology.category}</span>
                              )}
                            </span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors dark:border-white/15 dark:text-zinc-300">
                            <Plus aria-hidden="true" size={12} /> Add
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ───────── STEP 3: Team ───────── */}
          {step === 3 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Users}
                  tone="emerald"
                  title="Team members"
                  description="Add up to 4 teammates. Registered students get an invitation notification."
                />

                {!canInvite ? (
                  <InfoNote icon={Check} tone="emerald" title="Private project">
                    Only the creator has access. Choose Team ownership and Team only or Faculty visibility to add members.
                  </InfoNote>
                ) : (
                  <InfoNote title="How invitations work">
                    When you send invitations, every registration number that matches a registered student receives a
                    notification. If an invitation fails, correct or remove that registration number before completing the project.
                  </InfoNote>
                )}
              </div>

              {canInvite && (
                <>
                  <div className="space-y-3 sm:space-y-4">
                    {members.map((member, index) => {
                      const initials = (member.registration_number || '').trim().slice(0, 2).toUpperCase();
                      const hasData =
                        member.registration_number || member.roll_number || member.branch || member.role;

                      return (
                        <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
                            <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold sm:h-10 sm:w-10',
                                  initials ? 'bg-zinc-600 text-white dark:bg-zinc-500' : TONES.neutral,
                                )}
                              >
                                {initials || <UserPlus size={16} />}
                              </span>
                              <span className="min-w-0 truncate">
                                Member {index + 1}
                                {member.role && <span className={cn('ml-2 text-xs font-normal', muted)}>{member.role}</span>}
                              </span>
                            </h3>

                            <div className="flex items-center gap-2">
                              {member.status === 'sent' && <StatusBadge status="sent" />}

                              {hasData && (
                                <button
                                  type="button"
                                  onClick={() => clearMember(index)}
                                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition dark:border-white/10 dark:text-zinc-400 "
                                  aria-label={`Clear member ${index + 1}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>

                          {member.status === 'failed' && (
                            <p role="alert" className="mb-3 text-sm text-zinc-700 dark:text-zinc-300">
                              {member.inviteError}
                            </p>
                          )}
                          <div className="project-fields-two grid gap-3 sm:gap-4">
                            <Field label="Registration number">
                              <input
                                value={member.registration_number}
                                onChange={(event) => updateMember(index, 'registration_number', event.target.value)}
                                className={inputClass}
                                placeholder="Exact registration number"
                                disabled={inviting}
                              />
                            </Field>

                            <Field label="Roll number">
                              <input
                                value={member.roll_number}
                                onChange={(event) => updateMember(index, 'roll_number', event.target.value)}
                                className={inputClass}
                                placeholder="e.g. 21"
                                disabled={inviting}
                              />
                            </Field>

                            <Field label="Branch">
                              <select
                                aria-label={`Branch for member ${index + 1}`}
                                value={member.branch}
                                onChange={(event) => updateMember(index, 'branch', event.target.value)}
                                className={cn(inputClass, 'rounded-full')}
                                disabled={inviting}
                              >
                                <option value="">{departmentsLoading && !departments.length ? 'Loading branches…' : 'Select branch'}</option>
                                {member.branch && !departments.some(({ code }) => code === member.branch) && (
                                  <option value={member.branch}>{member.branch} (saved)</option>
                                )}
                                {departments.map(({ code, name }) => (
                                  <option key={code} value={code}>{name} ({code})</option>
                                ))}
                              </select>
                            </Field>

                            <Field label="Role in project">
                              <select
                                value={member.role}
                                onChange={(event) => updateMember(index, 'role', event.target.value)}
                                className={inputClass}
                                disabled={inviting}
                              >
                                <option value="">Select a role</option>
                                {MEMBER_ROLES.map((role) => (
                                  <option key={role} value={role}>
                                    {role}
                                  </option>
                                ))}
                              </select>
                            </Field>
                          </div>
                        </div>
                      );
                    })}

                    {!departmentsLoading && !departments.length && members.length > 0 && (
                      <p role="status" className={cn('text-sm', muted)}>
                        {departmentsFailed ? 'Could not load branches.' : 'No active branches are available.'}{' '}
                        <button type="button" onClick={() => reloadDepartments()} className="rounded-full px-2 py-1 font-semibold text-zinc-700 underline dark:text-zinc-300">
                          Retry
                        </button>
                      </p>
                    )}
                  </div>

                  <div className={cn(mutedPanel, 'flex flex-wrap items-center justify-between gap-3 p-3 sm:p-5')}>
                    <p className={cn('min-w-0 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
                      {filledMembers.length
                        ? `${filledMembers.length} member${filledMembers.length === 1 ? '' : 's'} added. Invitations also go out when you complete the project.`
                        : 'Fill in at least one registration number to send invitations.'}
                    </p>

                    <button
                      type="button"
                      onClick={handleSendInvites}
                      disabled={busy || !filledMembers.length}
                      className={cn(primaryButton, 'w-full max-w-full sm:w-auto')}
                    >
                      {inviting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                      {inviting ? 'Sending…' : 'Send invitations'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <MiniStat label="Pending" value={pendingInvites.length} tone="amber" icon={Clock3} />
                    <MiniStat label="Accepted" value={acceptedInvites.length} tone="emerald" icon={CheckCircle2} />
                    <MiniStat label="Total" value={invitations.length} tone="sky" icon={Send} />
                  </div>

                  <div className={cn(innerCard, 'p-3 sm:p-5')}>
                    <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', ICON.violet)}>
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
                        <Inbox aria-hidden="true" size={20} />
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
                                    {invitation.invitee?.registration_number || 'Not available'}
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

          {/* ───────── STEP 4: Planning ───────── */}
          {step === 4 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={ClipboardList}
                  tone="amber"
                  title="Project planning"
                  description="Define high-level modules. You can add detailed tasks later."
                />

                <InfoNote tone="amber">
                  Modules help structure your work. Permanent storage requires a backend save endpoint — for now they
                  are kept in this form.
                </InfoNote>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {modules.map((module, index) => (
                  <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                    <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                      <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
                        <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', ICON.amber)}>
                          <ClipboardList aria-hidden="true" size={15} />
                        </span>
                        Module {index + 1}
                      </h3>

                      {modules.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setModules((previous) => previous.filter((_, i) => i !== index))}
                          className={cn(ghostButton, dangerGhost)}
                          aria-label={`Remove module ${index + 1}`}
                        >
                          <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Field label="Title">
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

                      <Field label="Description">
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
                ))}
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

          {/* ───────── STEP 5: Links ───────── */}
          {step === 5 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Link2}
                  tone="pink"
                  title="Project links"
                  description="Add GitHub, demo, documentation or design links."
                />

                <InfoNote tone="pink">
                  Links are currently held in this form's state. Permanent storage requires a backend save endpoint.
                  The link type is picked automatically from the URL, and you can change it.
                </InfoNote>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {links.map((link, index) => {
                  const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                  const TypeIcon = meta.icon;
                  const patch = (key, value) =>
                    setLinks((previous) =>
                      previous.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
                    );

                  return (
                    <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                        <h3 className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white sm:gap-2.5">
                          <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', ICON[meta.tone])}>
                            <TypeIcon aria-hidden="true" size={15} />
                          </span>
                          Link {index + 1}
                          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', TONES[meta.tone])}>{meta.label}</span>
                        </h3>

                        {links.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setLinks((previous) => previous.filter((_, i) => i !== index))}
                            className={cn(ghostButton, dangerGhost)}
                            aria-label={`Remove link ${index + 1}`}
                          >
                            <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="project-fields-three grid gap-3">
                        <Field label="Label">
                          <input
                            value={link.label}
                            onChange={(event) => patch('label', event.target.value)}
                            className={inputClass}
                            placeholder="GitHub repo"
                          />
                        </Field>

                        <Field label="URL">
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

                        <Field label="Type">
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

          {/* ───────── STEP 6: Review ───────── */}
          {step === 6 && (
            <div className="space-y-3 p-2 sm:space-y-4 sm:p-5">
              <div className={cn(innerCard, 'space-y-3 p-3 sm:p-5')}>
                <SectionHeading
                  icon={Send}
                  tone="indigo"
                  title="Review and submit"
                  description="Check your project details before submitting. Use Edit to jump back to any section."
                />

                {!basicsDone && (
                  <InfoNote icon={AlertTriangle} tone="amber" title="Basics are incomplete">
                    Add a description of at least 30 characters, a problem statement of at least 50 characters and one
                    objective before submitting.
                  </InfoNote>
                )}
              </div>

              <ReviewSection icon={FileText} tone="sky" title="Project details" onEdit={() => setStep(1)}>
                <p className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">{form.title || 'Untitled project'}</p>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Description</p>
                    {form.short_description ? (
                      <p className={cn('mt-1 whitespace-pre-wrap text-sm leading-6', muted)}>{form.short_description}</p>
                    ) : (
                      <EmptyLine>No description added.</EmptyLine>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Problem statement</p>
                    {form.problem_statement ? (
                      <p className={cn('mt-1 whitespace-pre-wrap text-sm leading-6', muted)}>{form.problem_statement}</p>
                    ) : (
                      <EmptyLine>No problem statement added.</EmptyLine>
                    )}
                  </div>
                </div>
              </ReviewSection>

              <ReviewSection icon={Target} tone="emerald" title="Objectives" onEdit={() => setStep(1)}>
                {cleanObjectives.length ? (
                  <ol className="space-y-2">
                    {cleanObjectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm leading-6">
                        <span className={cn(iconBox, 'mt-0.5 h-6 w-6 rounded-md text-xs font-semibold tabular-nums', ICON.emerald)}>
                          {index + 1}
                        </span>
                        <span className="min-w-0 text-zinc-800 dark:text-zinc-200">{objective}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyLine>No objectives added.</EmptyLine>
                )}
              </ReviewSection>

              <div className="project-fields-two grid gap-2.5 sm:gap-3">
                {[
                  { label: 'Type', value: typeLabel, icon: Flag, tone: 'violet' },
                  { label: 'Stage', value: stageLabel, icon: Layers, tone: 'sky' },
                  { label: 'Ownership', value: form.ownership_mode === 'solo' ? 'Solo project' : 'Team project', icon: form.ownership_mode === 'solo' ? User : Users, tone: 'emerald' },
                  { label: 'Visibility', value: visibilityMeta.label, icon: Eye, tone: visibilityMeta.tone },
                  { label: 'Duration', value: durationLabel, icon: Clock3, tone: 'amber' },
                  { label: 'Dates', value: `${formatDate(form.start_date)} → ${formatDate(form.target_end_date)}`, icon: CalendarDays, tone: 'amber' },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div key={row.label} className={cn(innerCard, 'flex items-center gap-3 p-3 sm:p-4')}>
                      <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', ICON[row.tone])}>
                        <Icon aria-hidden="true" size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className={cn('text-xs', muted)}>{row.label}</p>
                        <p className="mt-0.5 text-sm font-medium capitalize text-zinc-950 dark:text-white">{row.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <ReviewSection icon={Code2} tone="violet" title={`Technology stack (${selectedTechs.length})`} onEdit={() => setStep(2)}>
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
                  <EmptyLine>No technologies selected.</EmptyLine>
                )}
              </ReviewSection>

              {form.ownership_mode === 'team' && (
                <ReviewSection icon={Users} tone="emerald" title={`Team (${filledMembers.length} of ${MAX_TEAM_MEMBERS})`} onEdit={() => setStep(3)}>
                  {filledMembers.length ? (
                    <ul className="wizard-panel divide-y divide-zinc-100 border border-zinc-200 dark:divide-white/[0.06] dark:border-white/10">
                      {filledMembers.map((member, index) => (
                        <li key={index} className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4 sm:py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-600 text-xs font-semibold text-white dark:bg-zinc-500"
                            >
                              {member.registration_number.trim().slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-zinc-950 dark:text-white">{member.registration_number}</p>
                              <p className={cn('truncate text-xs', muted)}>
                                {[member.branch, member.roll_number && `Roll ${member.roll_number}`, member.role]
                                  .filter(Boolean)
                                  .join(' · ') || 'No extra details'}
                              </p>
                            </div>
                          </div>
                          {member.status === 'sent' && <StatusBadge status="sent" />}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <EmptyLine>No teammates added.</EmptyLine>
                  )}
                  <p className={cn('mt-3 text-xs', muted)}>
                    {acceptedInvites.length} accepted · {pendingInvites.length} pending
                  </p>
                </ReviewSection>
              )}

              <ReviewSection icon={ClipboardList} tone="amber" title={`Planning modules (${filledModules.length})`} onEdit={() => setStep(4)}>
                {filledModules.length ? (
                  <ul className="space-y-2">
                    {filledModules.map((module, index) => (
                      <li key={index} className={cn(mutedPanel, 'p-3')}>
                        <p className="text-sm font-medium text-zinc-950 dark:text-white">{module.title}</p>
                        {module.description && <p className={cn('mt-0.5 text-xs leading-5', muted)}>{module.description}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyLine>No modules added.</EmptyLine>
                )}
              </ReviewSection>

              <ReviewSection icon={Link2} tone="pink" title={`Links (${filledLinks.length})`} onEdit={() => setStep(5)}>
                {filledLinks.length ? (
                  <ul className="space-y-2">
                    {filledLinks.map((link, index) => {
                      const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                      const Icon = meta.icon;
                      return (
                        <li key={index} className={cn(mutedPanel, 'flex items-center gap-3 p-3')}>
                          <span className={cn(iconBox, 'h-8 w-8 rounded-lg', ICON[meta.tone])}>
                            <Icon aria-hidden="true" size={14} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-zinc-950 dark:text-white">{link.label || meta.label}</p>
                            <p className={cn('truncate text-xs', muted)}>{link.url}</p>
                          </div>
                          <ExternalLink aria-hidden="true" size={14} className="shrink-0 text-zinc-400" />
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyLine>No links added.</EmptyLine>
                )}
              </ReviewSection>

              <InfoNote icon={ClipboardCheck} tone="emerald" title="Project visibility">
                {form.visibility === 'faculty'
                  ? 'Submit project sends it to faculty for review.'
                  : form.visibility === 'private'
                    ? 'Finalize saves this as a Personal project visible only to you.'
                    : 'Finalize saves this as a Team project. Invited teammates get access after accepting.'}
              </InfoNote>
            </div>
          )}

          {/* Sticky wizard actions */}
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
                  <span>Save draft</span>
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
                  <span>Save draft</span>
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
                  <span>{form.visibility === 'faculty' ? 'Submit project' : 'Finalize'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Large containers: sticky summary sidebar */}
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