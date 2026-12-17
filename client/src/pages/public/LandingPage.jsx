import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Mic,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  SquarePen,
} from 'lucide-react';

import PublicHeader from '../../components/layout/PublicHeader';
import PublicFooter from '../../components/layout/PublicFooter';
import { cn } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Solid-Filled Geometric Icons                                       */
/* ------------------------------------------------------------------ */

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const SolidGroupsIcon = (p) => (
  <Icon {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></Icon>
);
const SolidProjectsIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);
const SolidFolderOpenIcon = (p) => (
  <Icon {...p}><path d="M4.75 3.75A2.5 2.5 0 0 0 2.25 6.25v11.5A2.5 2.5 0 0 0 4.75 20.25h14.5a2.5 2.5 0 0 0 2.5-2.5v-8a2.5 2.5 0 0 0-2.5-2.5h-6.4l-1.45-1.74a2.25 2.25 0 0 0-1.73-.81H4.75v-.95Zm1.5 7.5a1 1 0 0 1 1-1h9.5a1 1 0 1 1 0 2h-9.5a1 1 0 0 1-1-1Z" /></Icon>
);
const SolidCheckCircleIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);
const SolidClockIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);
const SolidShieldCheckIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" /></Icon>
);
const SolidSupervisorIcon = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);
const SolidGraduationIcon = (p) => (
  <Icon {...p}><path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" /></Icon>
);
const SolidCalendarIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);
const SolidMessageIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M4.5 3.75A2.75 2.75 0 0 0 1.75 6.5v8.25A2.75 2.75 0 0 0 4.5 17.5h2.1l3.65 3.1a1.1 1.1 0 0 0 1.8-.84V17.5h7.45a2.75 2.75 0 0 0 2.75-2.75V6.5a2.75 2.75 0 0 0-2.75-2.75h-15Zm3 5.25a.9.9 0 0 0 0 1.8h9a.9.9 0 1 0 0-1.8h-9Zm0 3.5a.9.9 0 0 0 0 1.8h5.5a.9.9 0 1 0 0-1.8h-5.5Z" /></Icon>
);
const SolidSearchIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);
const SolidLayersIcon = (p) => (
  <Icon {...p}><path d="M11.48 3.12a1.15 1.15 0 0 1 1.04 0l8.25 4.25a1 1 0 0 1 0 1.78l-8.25 4.25a1.15 1.15 0 0 1-1.04 0L3.23 9.15a1 1 0 0 1 0-1.78l8.25-4.25Zm-7.3 9.65 7.3 3.76a1.15 1.15 0 0 0 1.04 0l7.3-3.76 1.05.54a1 1 0 0 1 0 1.78l-8.35 4.3a1.15 1.15 0 0 1-1.04 0l-8.35-4.3a1 1 0 0 1 0-1.78l1.05-.54Z" /></Icon>
);
const SolidArrowRightIcon = (p) => (
  <Icon {...p}><path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" /></Icon>
);
const SolidArrowUpRightIcon = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);
const SolidPlusIcon = (p) => (
  <Icon {...p}><path d="M12 4.25a1.15 1.15 0 0 1 1.15 1.15v5.45h5.45a1.15 1.15 0 1 1 0 2.3h-5.45v5.45a1.15 1.15 0 1 1-2.3 0v-5.45H5.4a1.15 1.15 0 1 1 0-2.3h5.45V5.4A1.15 1.15 0 0 1 12 4.25Z" /></Icon>
);
const SolidMinusIcon = (p) => (
  <Icon {...p}><path d="M5.4 10.85h13.2a1.15 1.15 0 1 1 0 2.3H5.4a1.15 1.15 0 1 1 0-2.3Z" /></Icon>
);
const SolidCheckIcon = (p) => (
  <Icon {...p}><path d="M19.28 6.72a1.15 1.15 0 0 1 0 1.62l-8.5 8.5a1.15 1.15 0 0 1-1.62 0l-4-4a1.15 1.15 0 1 1 1.62-1.62l3.19 3.19 7.69-7.69a1.15 1.15 0 0 1 1.62 0Z" /></Icon>
);
const SolidBoltIcon = (p) => (
  <Icon {...p}><path d="M13.3 2.5a.9.9 0 0 1 .85 1.19L12.6 8.5h5.15a.9.9 0 0 1 .71 1.45l-7.5 9.75a.9.9 0 0 1-1.56-.84l1.55-4.86H5.75a.9.9 0 0 1-.71-1.45l7.5-9.75a.9.9 0 0 1 .76-.3Z" /></Icon>
);
const SolidSparkleIcon = (p) => (
  <Icon {...p}><path d="M12 2.5c.35 0 .66.22.77.55l1.48 4.45 4.45 1.48a.81.81 0 0 1 0 1.54l-4.45 1.48-1.48 4.45a.81.81 0 0 1-1.54 0l-1.48-4.45-4.45-1.48a.81.81 0 0 1 0-1.54l4.45-1.48 1.48-4.45A.81.81 0 0 1 12 2.5Z" /></Icon>
);
const SolidBotIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25a1 1 0 0 1 1 1v1.5h2.25A3.75 3.75 0 0 1 19 8.5v6.75A3.75 3.75 0 0 1 15.25 19h-6.5A3.75 3.75 0 0 1 5 15.25V8.5a3.75 3.75 0 0 1 3.75-3.75H11v-1.5a1 1 0 0 1 1-1Zm-2.75 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5.5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm-5.25 5.25a.9.9 0 0 0 0 1.8h5a.9.9 0 1 0 0-1.8h-5Z" /></Icon>
);
const SolidCompassIcon = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm3.82 6.08a.85.85 0 0 1 .2.88l-1.76 4.7a1.5 1.5 0 0 1-.88.88l-4.7 1.76a.85.85 0 0 1-1.08-1.08l1.76-4.7a1.5 1.5 0 0 1 .88-.88l4.7-1.76a.85.85 0 0 1 .88.2ZM12 13.1a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2Z" /></Icon>
);
const SolidWorkflowIcon = (p) => (
  <Icon {...p}><path d="M5.5 3.25A2.25 2.25 0 0 0 3.25 5.5v3A2.25 2.25 0 0 0 5.5 10.75h3A2.25 2.25 0 0 0 10.75 8.5V7.75h2.5v4.5H10.75V11.5A2.25 2.25 0 0 0 8.5 9.25h-3A2.25 2.25 0 0 0 3.25 11.5v3A2.25 2.25 0 0 0 5.5 16.75h3a2.25 2.25 0 0 0 2.25-2.25v-.75h2.5v1.75A2.25 2.25 0 0 0 15.5 17.75h3a2.25 2.25 0 0 0 2.25-2.25v-3A2.25 2.25 0 0 0 18.5 10.25h-3a2.25 2.25 0 0 0-2.25 2.25v.75h-2.5v-4.5h2.5V9.5A2.25 2.25 0 0 0 15.5 11.75h3A2.25 2.25 0 0 0 20.75 9.5v-3A2.25 2.25 0 0 0 18.5 4.25h-3A2.25 2.25 0 0 0 13.25 6.5v.25h-2.5V5.5A2.25 2.25 0 0 0 8.5 3.25h-3Z" /></Icon>
);

/* ------------------------------------------------------------------ */
/* Signature ResearchFlow AI Brand Mark                               */
/* ------------------------------------------------------------------ */

function ResearchFlowMark({ size = 34, className = '' }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-950',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        width={size * 0.56}
        height={size * 0.56}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="5.5" cy="17.5" r="1.9" fill="currentColor" stroke="none" />
        <path d="M7.4 17.5h3.6a3 3 0 0 0 3-3v-1.8a3 3 0 0 1 3-3h1.2" />
        <path d="M19 4.6v3.8M17.1 6.5h3.8" className="text-zinc-400 dark:text-zinc-500" />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Design Tokens & Reusable Primitives                                */
/* ------------------------------------------------------------------ */

const card =
  'min-w-0 rounded-[22px] border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:rounded-[26px]';

const muted = 'text-zinc-600 dark:text-zinc-400';

const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

const buttonBase =
  'inline-flex min-h-10 sm:min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full px-4 sm:px-5 text-xs sm:text-sm font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryBlackButton = cn(
  buttonBase,
  'border border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white',
);

const secondaryPillButton = cn(
  buttonBase,
  'border border-zinc-200 bg-zinc-100 text-zinc-800 hover:bg-zinc-200/80 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800',
);

const grainBg = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.11'/%3E%3C/svg%3E")`,
};

function StatusPill({ icon: IconComp = SolidShieldCheckIcon, tone = 'sky', label, className }) {
  const iconTone = {
    sky: 'text-sky-600 dark:text-sky-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    amber: 'text-amber-600 dark:text-amber-400',
    indigo: 'text-indigo-600 dark:text-indigo-400',
    zinc: 'text-zinc-500 dark:text-zinc-400',
  }[tone] || 'text-indigo-600 dark:text-indigo-400';

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200/90 bg-zinc-100/90 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 sm:px-3 sm:text-xs',
        className,
      )}
    >
      <IconComp size={13} className={cn('shrink-0', iconTone)} />
      <span className="truncate">{label}</span>
    </span>
  );
}

function Eyebrow({ icon: IconComp = SolidLayersIcon, label }) {
  return (
    <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 sm:text-[11px]">
      <IconComp size={14} className="text-zinc-700 dark:text-zinc-300" />
      <span>{label}</span>
    </div>
  );
}

function SectionHeading({ eyebrow, icon, title, italicAccent, description, align = 'left' }) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <div className={cn('mb-2.5 sm:mb-3', align === 'center' && 'flex justify-center')}>
          <Eyebrow icon={icon} label={eyebrow} />
        </div>
      )}
      <h2 className="text-xl font-bold leading-[1.16] tracking-tight text-zinc-950 dark:text-white sm:text-3xl lg:text-[2.6rem]">
        {title}{' '}
        {italicAccent ? (
          <span className="font-serif font-normal italic text-zinc-800 dark:text-zinc-200">
            {italicAccent}
          </span>
        ) : null}
      </h2>
      {description ? (
        <p className={cn('mt-2.5 text-xs leading-5 sm:mt-3.5 sm:text-base sm:leading-7', muted)}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

function Section({ id, children, mutedBg = false, className }) {
  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-20 border-b border-zinc-200 py-11 dark:border-zinc-800/80 sm:py-18 lg:py-24',
        mutedBg && 'bg-zinc-50/80 dark:bg-zinc-900/40',
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-10">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Interactive Landing Page AI Navigator Data                         */
/* ------------------------------------------------------------------ */

const landingQuickRoutes = [
  {
    id: 'login',
    chip: 'Take me to Login page',
    prompt: 'Take me to Login page',
    reply: 'Opening Student & Faculty Sign-In portal right now…',
    badge: 'Route · /auth?tab=student-login',
    title: 'Sign In to ResearchFlow',
    meta: 'Redirecting to authentication portal',
    status: 'Opening',
    action: { type: 'route', target: '/auth?tab=student-login' },
    cursorTargets: { chip: { x: 20, y: 74 }, input: { x: 45, y: 84 }, send: { x: 89, y: 88 } },
  },
  {
    id: 'workspace',
    chip: 'Explore Workspace',
    prompt: 'Show Research Flow Workspace features',
    reply: 'Jumping to Role-Based Academic Workspaces…',
    badge: 'Section · #roles',
    title: 'Research Flow Workspace',
    meta: 'Student, Faculty & Cohort portals',
    status: 'Navigated',
    action: { type: 'scroll', target: 'roles' },
    cursorTargets: { chip: { x: 48, y: 74 }, input: { x: 45, y: 84 }, send: { x: 89, y: 88 } },
  },
  {
    id: 'automation',
    chip: 'Workflow Engine',
    prompt: 'Show connected workflow nodes',
    reply: 'Opening the Connected Workflow Automation pipeline…',
    badge: 'Section · #automation',
    title: 'Neural Workflow Pipeline',
    meta: 'Trigger → Condition → Automated Action',
    status: 'Navigated',
    action: { type: 'scroll', target: 'automation' },
    cursorTargets: { chip: { x: 74, y: 74 }, input: { x: 45, y: 84 }, send: { x: 89, y: 88 } },
  },
  {
    id: 'features',
    chip: 'ResearchFlow AI',
    prompt: 'Show ResearchFlow AI capabilities',
    reply: 'Opening the ResearchFlow AI & Voice Command suite…',
    badge: 'Section · #researchflow-ai',
    title: 'ResearchFlow AI Suite',
    meta: 'Projects, cohorts, voice & review automation',
    status: 'Navigated',
    action: { type: 'scroll', target: 'researchflow-ai' },
    cursorTargets: { chip: { x: 32, y: 74 }, input: { x: 45, y: 84 }, send: { x: 89, y: 88 } },
  },
];

function resolveLandingIntent(rawText) {
  const text = rawText.trim().toLowerCase();
  if (!text) return null;

  if (text.includes('register') || text.includes('signup') || text.includes('sign up') || text.includes('create account')) {
    return {
      reply: 'Opening Student Registration page so you can launch your workspace…',
      badge: 'Route · /auth?tab=student-register',
      title: 'Create ResearchFlow Account',
      meta: 'Redirecting to registration',
      status: 'Opening',
      action: { type: 'route', target: '/auth?tab=student-register' },
    };
  }
  if (text.includes('login') || text.includes('sign in') || text.includes('signin') || text.includes('auth')) {
    return {
      reply: 'Taking you to the ResearchFlow Login page…',
      badge: 'Route · /auth?tab=student-login',
      title: 'Student & Faculty Login',
      meta: 'Redirecting to sign-in portal',
      status: 'Opening',
      action: { type: 'route', target: '/auth?tab=student-login' },
    };
  }
  if (text.includes('workflow') || text.includes('automation') || text.includes('trigger')) {
    return {
      reply: 'Opening the Connected Workflow Automation pipeline…',
      badge: 'Section · #automation',
      title: 'Workflow Automation Engine',
      meta: 'Scrolling to workflow nodes',
      status: 'Navigated',
      action: { type: 'scroll', target: 'automation' },
    };
  }
  if (text.includes('workspace') || text.includes('role') || text.includes('student') || text.includes('faculty')) {
    return {
      reply: 'Opening Research Flow Workspace cards…',
      badge: 'Section · #roles',
      title: 'Research Flow Workspace',
      meta: 'Scrolling to role workspaces',
      status: 'Navigated',
      action: { type: 'scroll', target: 'roles' },
    };
  }
  if (text.includes('faq') || text.includes('question') || text.includes('help')) {
    return {
      reply: 'Opening Frequently Asked Questions…',
      badge: 'Section · #faq',
      title: 'Questions & Answers',
      meta: 'Scrolling to FAQ section',
      status: 'Navigated',
      action: { type: 'scroll', target: 'faq' },
    };
  }
  return {
    reply: 'Showing ResearchFlow AI capabilities on this page…',
    badge: 'Section · #researchflow-ai',
    title: 'ResearchFlow AI Suite',
    meta: 'Scrolling to AI features overview',
    status: 'Navigated',
    action: { type: 'scroll', target: 'researchflow-ai' },
  };
}

/* ------------------------------------------------------------------ */
/* Interactive Landing AI Navigator Card                              */
/* ------------------------------------------------------------------ */

function LiveChatbotNavigatorCard() {
  const navigate = useNavigate();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState('replied');
  const [typedText, setTypedText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [clicking, setClicking] = useState(false);
  const [customTurn, setCustomTurn] = useState(null);

  const current = landingQuickRoutes[scenarioIdx];

  const executeNavigationAction = (action) => {
    if (!action) return;
    if (action.type === 'route') {
      navigate(action.target);
    } else if (action.type === 'scroll') {
      const el = document.getElementById(action.target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const triggerCommand = (promptText, presetItem = null, shouldNavigateNow = true) => {
    setPlaying(false);
    const resolved = presetItem || resolveLandingIntent(promptText);
    if (!resolved) return;

    setCustomTurn({
      prompt: promptText,
      reply: resolved.reply,
      badge: resolved.badge,
      title: resolved.title,
      meta: resolved.meta,
      status: resolved.status,
      action: resolved.action,
    });
    setPhase('replied');
    setUserInput('');
    setTypedText('');

    if (shouldNavigateNow) {
      window.setTimeout(() => {
        executeNavigationAction(resolved.action);
      }, 360);
    }
  };

  useEffect(() => {
    if (!playing) return undefined;

    let cancelled = false;
    const timers = [];

    const wait = (ms) =>
      new Promise((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    async function runSequence() {
      setCustomTurn(null);
      setTypedText('');
      setClicking(false);
      setPhase('move-to-chip');
      await wait(700);
      if (cancelled) return;

      setPhase('click-chip');
      setClicking(true);
      await wait(220);
      if (cancelled) return;
      setClicking(false);

      setPhase('typing');
      const full = current.prompt;
      for (let i = 1; i <= full.length; i += 2) {
        if (cancelled) return;
        setTypedText(full.slice(0, i));
        await wait(26);
      }
      setTypedText(full);
      await wait(280);
      if (cancelled) return;

      setPhase('click-send');
      setClicking(true);
      await wait(220);
      if (cancelled) return;
      setClicking(false);
      setTypedText('');

      setPhase('thinking');
      await wait(750);
      if (cancelled) return;

      setPhase('replied');
      await wait(2200);
      if (cancelled) return;
      setScenarioIdx((prev) => (prev + 1) % landingQuickRoutes.length);
    }

    runSequence();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [scenarioIdx, playing, current.prompt]);

  const activeData = customTurn || {
    prompt: current.prompt,
    reply: current.reply,
    badge: current.badge,
    title: current.title,
    meta: current.meta,
    status: current.status,
    action: current.action,
  };

  const cursorPos = (() => {
    if (phase === 'move-to-chip' || phase === 'click-chip') return current.cursorTargets.chip;
    if (phase === 'typing') return current.cursorTargets.input;
    if (phase === 'click-send') return current.cursorTargets.send;
    return { x: 80, y: 60 };
  })();

  const showUserBubble = Boolean(customTurn) || phase === 'thinking' || phase === 'replied';
  const showReplyBubble = Boolean(customTurn) || phase === 'replied';

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    triggerCommand(userInput, null, true);
  };

  return (
    <div className="min-w-0 lg:col-span-6">
      {/* Top Quick Route Controls */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {landingQuickRoutes.map((item, idx) => {
            const active = !customTurn && idx === scenarioIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setScenarioIdx(idx);
                  triggerCommand(item.prompt, item, true);
                }}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all sm:text-xs',
                  active
                    ? 'bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800',
                )}
              >
                {item.chip}
              </button>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-1 rounded-full border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900 sm:inline-flex">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause auto preview' : 'Play auto preview'}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {playing ? <Pause size={11} /> : <Play size={11} />}
            <span>{playing ? 'Auto' : 'Paused'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomTurn(null);
              setPlaying(true);
              setScenarioIdx((prev) => (prev + 1) % landingQuickRoutes.length);
            }}
            aria-label="Reset demo"
            className="grid h-6 w-6 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <RotateCcw size={11} />
          </button>
        </div>
      </div>

      {/* Interactive AI Navigator Card */}
      <div className="relative isolate flex h-[24.5rem] flex-col overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white text-zinc-900 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.14)] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none sm:h-[28.5rem] sm:rounded-[28px]">
        {/* Animated Pointer (Desktop Auto-Preview Only) */}
        {playing && !customTurn && (
          <div
            aria-hidden="true"
            style={{ left: `${cursorPos.x}%`, top: `${cursorPos.y}%` }}
            className="pointer-events-none absolute z-30 hidden -translate-x-1 -translate-y-1 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block"
          >
            <div className="relative">
              {clicking && (
                <span className="absolute -left-2.5 -top-2.5 h-8 w-8 animate-ping rounded-full bg-indigo-500/45" />
              )}
              <MousePointer2
                size={20}
                className={cn(
                  'drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)] transition-transform duration-150',
                  clicking ? 'scale-90 text-indigo-600 dark:text-indigo-400' : 'text-zinc-900 dark:text-white',
                )}
                fill="currentColor"
              />
            </div>
          </div>
        )}

        {/* Card Header */}
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-100 bg-white px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <ResearchFlowMark size={30} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-[14px]">
                  ResearchFlow AI
                </span>
                <span className="inline-flex items-center rounded-full border border-zinc-200/80 bg-zinc-100/80 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
                  Live Router
                </span>
              </div>
              <p className="flex items-center gap-1.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                Click any chip or type a command
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCustomTurn(null);
              setUserInput('');
              setPlaying(true);
            }}
            title="New prompt"
            className="grid h-8 w-8 place-items-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <SquarePen size={14} />
          </button>
        </header>

        {/* Conversation Body */}
        <div className="flex min-h-0 flex-1 flex-col justify-between space-y-2.5 overflow-y-auto px-3.5 py-3 dark:bg-zinc-900 sm:px-4">
          <div className="rounded-2xl border border-zinc-200/70 bg-zinc-50/90 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/60 sm:p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 sm:text-xs">
              <Sparkles size={13} className="text-indigo-500 dark:text-indigo-400" />
              <span>Instant Workspace Command</span>
            </div>
            <p className="mt-1 text-[11px] leading-4 text-zinc-600 dark:text-zinc-400 sm:leading-5">
              Tap a quick route below or type e.g. “Login page”, “Workspace”, “Workflow”, or “ResearchFlow AI”.
            </p>
          </div>

          <div className="flex-1 space-y-2.5 py-0.5">
            {showUserBubble && (
              <div className="flex flex-col items-end">
                <p className="max-w-[88%] rounded-[18px] rounded-br-sm bg-zinc-900 px-3.5 py-2 text-xs leading-5 text-white shadow-xs dark:bg-zinc-800 dark:text-zinc-100 sm:text-[13px]">
                  {activeData.prompt}
                </p>
              </div>
            )}

            {phase === 'thinking' && !customTurn && (
              <div className="flex items-center gap-2 px-1">
                <ResearchFlowMark size={16} />
                <span className="flex items-center gap-1 rounded-2xl border border-zinc-200/80 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      style={{ animationDelay: `${delay}ms` }}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"
                    />
                  ))}
                </span>
              </div>
            )}

            {showReplyBubble && (
              <div className="flex flex-col items-start space-y-2">
                <p className="max-w-[92%] rounded-[18px] rounded-tl-sm border border-zinc-200/80 bg-zinc-50 px-3.5 py-2 text-xs leading-5 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 sm:text-[13px]">
                  {activeData.reply}
                </p>

                {/* Clickable Action Destination Card */}
                <button
                  type="button"
                  onClick={() => executeNavigationAction(activeData.action)}
                  className="w-full max-w-[92%] rounded-2xl border border-indigo-200/90 bg-indigo-50/70 p-2.5 text-left transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-indigo-950/40 dark:hover:border-indigo-400/60 sm:p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {activeData.badge}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      <Check size={10} />
                      {activeData.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {activeData.title}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
                    <span className="truncate">{activeData.meta}</span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-indigo-600 dark:text-indigo-400">
                      Open <ArrowUpRight size={12} />
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Interactive One-Tap Quick Navigation Chips */}
          <div className="flex gap-1.5 overflow-x-auto pt-1 no-scrollbar">
            {[
              { label: 'Login Page', prompt: 'Take me to Login page', action: { type: 'route', target: '/auth?tab=student-login' } },
              { label: 'Sign Up', prompt: 'Create an account', action: { type: 'route', target: '/auth?tab=student-register' } },
              { label: 'Workspace', prompt: 'Show Research Flow Workspace features', action: { type: 'scroll', target: 'roles' } },
              { label: 'Workflow', prompt: 'Show connected workflow nodes', action: { type: 'scroll', target: 'automation' } },
              { label: 'ResearchFlow AI', prompt: 'Show ResearchFlow AI capabilities', action: { type: 'scroll', target: 'researchflow-ai' } },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() =>
                  triggerCommand(
                    chip.prompt,
                    {
                      reply: `Opening ${chip.label}…`,
                      badge: chip.action.type === 'route' ? `Route · ${chip.action.target}` : `Section · #${chip.action.target}`,
                      title: chip.label,
                      meta: 'Instant navigation triggered',
                      status: 'Opened',
                      action: chip.action,
                    },
                    true,
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-zinc-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition hover:border-zinc-900 hover:bg-zinc-900 hover:text-white dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300 dark:hover:border-zinc-100 dark:hover:bg-zinc-100 dark:hover:text-zinc-950"
              >
                <span>{chip.label}</span>
                <ArrowUpRight size={11} />
              </button>
            ))}
          </div>
        </div>

        {/* Live Interactive Input Composer */}
        <form
          onSubmit={handleFormSubmit}
          className="shrink-0 border-t border-zinc-100 bg-white px-3 pb-3 pt-2 dark:border-zinc-800 dark:bg-zinc-900 sm:px-3.5 sm:pb-3.5"
        >
          <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50/90 px-3 py-1.5 focus-within:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/80 dark:focus-within:border-zinc-600">
            <Mic size={15} className="shrink-0 text-zinc-400" />
            <input
              type="text"
              value={userInput || (playing ? typedText : '')}
              onFocus={() => {
                setPlaying(false);
                setTypedText('');
              }}
              onChange={(e) => {
                setPlaying(false);
                setUserInput(e.target.value);
              }}
              placeholder="Type “Login page”, “Workspace”, “Workflow”…"
              aria-label="Navigate ResearchFlow"
              className="min-w-0 flex-1 bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 sm:text-[13px]"
            />
            <button
              type="submit"
              aria-label="Go to destination"
              className={cn(
                'grid h-7 w-7 shrink-0 place-items-center rounded-full transition-all sm:h-8 sm:w-8',
                userInput.trim() || typedText
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'bg-zinc-900/35 text-white dark:bg-zinc-100/30 dark:text-zinc-950',
              )}
            >
              <ArrowUp size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Data: ResearchFlow AI Suite                                        */
/* ------------------------------------------------------------------ */

const aiCategories = [
  {
    id: 'project-ops',
    badge: '01 · Projects & Tasks',
    title: 'Project & Task Execution',
    icon: SolidProjectsIcon,
    summary:
      'Create projects, structure multi-week milestones, assign tasks and sync deadlines in a single command.',
    capabilities: [
      'Generate full project workspaces with abstract, milestones & starter tasks',
      'Assign owners, update task status and track completion across boards',
      'Import faculty submission groups directly into active project workspaces',
      'Inspect repository links, file versions and team activity logs instantly',
    ],
    promptExample: '“Create project ‘Autonomous Drone Navigation’ and assign dataset prep.”',
    botResponse: 'Workspace created with 3 milestones. Task “Dataset Preparation” synced to /app/tasks.',
    executedTools: [
      { label: 'Created project workspace', meta: 'Autonomous Drone Navigation' },
      { label: 'Generated milestone plan', meta: 'Proposal · Prototype · Final' },
      { label: 'Assigned & synced task', meta: 'Live workspace updated' },
    ],
  },
  {
    id: 'faculty-groups',
    badge: '02 · Faculty & Cohorts',
    title: 'Smart Cohort & Group Setup',
    icon: SolidSupervisorIcon,
    summary:
      'Launch semester submission groups by year, session, semester and branch — while students find guides effortlessly.',
    capabilities: [
      'Configure faculty groups with Academic Year, Session, Semester & Branch',
      'Search supervisors by research domain, department or open slots',
      'Auto-fill group submission forms and validate required fields before publishing',
      'Monitor student enrollment, team rosters and submission readiness',
    ],
    promptExample: '“Create a faculty group for Academic Year 2026–27, Semester 8, Branch CSE.”',
    botResponse: 'All cohort fields validated. Opening /faculty/groups/new with pre-filled parameters.',
    executedTools: [
      { label: 'Validated cohort schema', meta: '2026–27 · Sem 8 · CSE' },
      { label: 'Pre-filled group form', meta: 'Zero missing fields' },
      { label: 'Routed to publisher', meta: '/faculty/groups/new' },
    ],
  },
  {
    id: 'page-navigation',
    badge: '03 · Voice & Navigation',
    title: 'Bilingual Voice & Page Control',
    icon: SolidCompassIcon,
    summary:
      'Navigate every route across Student and Faculty portals hands-free using natural Hindi or English voice commands.',
    capabilities: [
      'Jump directly to Dashboard, Projects, Groups, Tasks or Meeting Room',
      'Switch project tabs (Overview, Tasks, Team, Tech, Files, Links, Activity)',
      'Dictate commands in Hindi or English with live transcription & read-aloud replies',
      'Context-aware quick prompts tailored to your active screen',
    ],
    promptExample: '“मेरे पेंडिंग टास्क दिखाओ और मीटिंग रूम ओपन करो।”',
    botResponse: 'Found 3 pending tasks across 2 projects. Navigating to Meeting Room (/app/meetings) now.',
    executedTools: [
      { label: 'Transcribed Hindi voice', meta: 'hi-IN · Tasks + Navigate' },
      { label: 'Queried deliverables', meta: '3 incomplete tasks' },
      { label: 'Opened Meeting Room', meta: '/app/meetings' },
    ],
  },
  {
    id: 'review-intelligence',
    badge: '04 · Review & Personal Space',
    title: 'Submission Guard & Personal Desk',
    icon: SolidShieldCheckIcon,
    summary:
      'Prepare verified submission packets with confirmation safeguards and organize private notes in Personal Space.',
    capabilities: [
      'Prepare, inspect and confirm group submissions with human-in-the-loop safety',
      'Convert multi-round faculty review comments into actionable task checklists',
      'Save private research notes, viva checklists and priority items in Personal Space',
      'Track approval status from Draft to Under Review and Final Sign-off',
    ],
    promptExample: '“Prepare my CSE Semester 8 group submission draft before sending.”',
    botResponse: 'Draft fields applied to your group form. Please review the summary card and confirm.',
    executedTools: [
      { label: 'Applied submission draft', meta: 'Required fields populated' },
      { label: 'Confirmation guard', meta: 'Awaiting user sign-off' },
      { label: 'Linked versioned report', meta: 'Ready for review queue' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Data: Neural / Connected Workflow Pipeline                         */
/* ------------------------------------------------------------------ */

const neuralWorkflowPipelines = [
  {
    id: 'deadline-pulse',
    badge: 'Pipeline 01 · Cohort Governance',
    title: 'Automated Deadline & Lock Pulse',
    status: 'Active Engine',
    tone: 'indigo',
    description:
      'Connected event nodes monitor semester deadlines, snapshot file versions and lock evaluation queues automatically.',
    nodes: [
      {
        step: 'TRIGGER',
        label: '48h Before Semester Deadline',
        meta: 'Scans incomplete team packets across active cohorts',
        accent: 'border-indigo-300 bg-indigo-50/90 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-950/60 dark:text-indigo-300',
        dot: 'bg-indigo-500',
      },
      {
        step: 'CONDITION',
        label: 'Verify Draft & Version Checksum',
        meta: 'Snapshots latest PDF/DOCX & notifies team leads',
        accent: 'border-sky-300 bg-sky-50/90 text-sky-700 dark:border-sky-500/40 dark:bg-sky-950/60 dark:text-sky-300',
        dot: 'bg-sky-500',
      },
      {
        step: 'ACTION',
        label: 'Lock Cohort & Compile Review Queue',
        meta: 'Freezes late edits & alerts assigned faculty guide',
        accent: 'border-emerald-300 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300',
        dot: 'bg-emerald-500',
      },
    ],
  },
  {
    id: 'supervision-synapse',
    badge: 'Pipeline 02 · Supervision Loop',
    title: 'Viva & Supervision Sync Network',
    status: 'Live Sync',
    tone: 'emerald',
    description:
      'Every scheduled review session links RSVPs, draft attachments and post-meeting action items into Personal Space.',
    nodes: [
      {
        step: 'TRIGGER',
        label: 'Faculty Schedules Review Slot',
        meta: 'Dispatches RSVP invites with latest milestone draft',
        accent: 'border-indigo-300 bg-indigo-50/90 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-950/60 dark:text-indigo-300',
        dot: 'bg-indigo-500',
      },
      {
        step: 'CONDITION',
        label: 'Session Completed & Note Logged',
        meta: 'Captures supervisor remarks & follow-up target date',
        accent: 'border-sky-300 bg-sky-50/90 text-sky-700 dark:border-sky-500/40 dark:bg-sky-950/60 dark:text-sky-300',
        dot: 'bg-sky-500',
      },
      {
        step: 'ACTION',
        label: 'Pin Tasks to Personal Space',
        meta: 'Auto-creates prioritized subtasks for team members',
        accent: 'border-emerald-300 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300',
        dot: 'bg-emerald-500',
      },
    ],
  },
  {
    id: 'ai-revision-routing',
    badge: 'Pipeline 03 · ResearchFlow AI',
    title: 'AI Revision & Approval Routing',
    status: 'Rolling Out',
    tone: 'amber',
    description:
      'ResearchFlow AI bridges faculty feedback directly to student revision tasks and final department sign-off.',
    nodes: [
      {
        step: 'TRIGGER',
        label: 'Faculty Requests Changes on v2.0',
        meta: 'Inline comments pinned to exact report section',
        accent: 'border-indigo-300 bg-indigo-50/90 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-950/60 dark:text-indigo-300',
        dot: 'bg-indigo-500',
      },
      {
        step: 'CONDITION',
        label: 'ResearchFlow AI Extracts Checklist',
        meta: 'Breaks feedback into trackable revision subtasks',
        accent: 'border-sky-300 bg-sky-50/90 text-sky-700 dark:border-sky-500/40 dark:bg-sky-950/60 dark:text-sky-300',
        dot: 'bg-sky-500',
      },
      {
        step: 'ACTION',
        label: 'v3.0 Verified & Approved',
        meta: 'Archives complete audit trail for final evaluation',
        accent: 'border-emerald-300 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300',
        dot: 'bg-emerald-500',
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Data: Research Flow Workspace Role Cards                           */
/* ------------------------------------------------------------------ */

const stackCards = [
  {
    id: 'researchflow-ai-hub',
    badge: 'ResearchFlow AI · Command Center',
    title: 'ResearchFlow AI',
    subtitle:
      'Operate your entire academic workspace through natural conversation. Speak in Hindi or English to open pages, create projects, assign tasks and trigger connected workflows.',
    tint:
      'bg-gradient-to-br from-[#EAE8FF] via-[#F2F1FA] to-[#E1ECFA] dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90',
    checks: [
      'Create projects, milestones & tasks in one sentence',
      'Instant page navigation across Projects, Groups & Meetings',
      'Hindi & English voice dictation with read-aloud responses',
      'Connected workflow triggers for deadlines & meeting follow-ups',
    ],
    builtFor: ['Voice & Chat', 'Auto-Navigation', 'Smart Tasks', 'Workflow Triggers'],
    widget: {
      avatar: 'AI',
      title: 'ResearchFlow AI · Live Engine',
      sub: 'Connected to Student & Faculty Portals',
      live: 'Engine active',
      mainMetric: '100% Sync',
      mainCaption: 'Projects, Groups, Meetings, Tasks & Personal Space',
      cta: 'Launch AI workspace',
      floatingTitle: 'Autonomous execution log',
      floatingSub: 'Every command verified & synced',
      floatingItems: [
        'Opened /app/projects & filtered tasks',
        'Pre-filled semester cohort group form',
        'Pinned supervision note to Personal Space',
      ],
      floatingCta: 'Try ResearchFlow AI',
    },
  },
  {
    id: 'students',
    badge: 'Students & Personal Space',
    title: 'Student Workspace',
    subtitle:
      'Stay ahead of every deliverable. Manage shared project milestones alongside your private Personal Space desk for notes, viva checklists and reference files.',
    tint:
      'bg-gradient-to-br from-[#F4E6D8] via-[#EFE7DF] to-[#DCE3EC] dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90',
    checks: [
      'Ask ResearchFlow AI to check pending tasks and due dates',
      'Private Student Personal Space for notes & checklists',
      'Versioned uploads (PDF, DOCX, PPTX, ZIP) with full history',
      'Draft & confirm faculty group submissions with AI form-fill',
    ],
    builtFor: ['B.Tech & M.Tech', 'Capstone Teams', 'Research Scholars', 'Lab Groups'],
    widget: {
      avatar: 'ST',
      title: 'Smart Campus · Milestone 2',
      sub: 'Supervisor: Dr. Priya Nair',
      live: 'On track · 78%',
      mainMetric: '4 Tasks',
      mainCaption: '2 due this week · Personal Space synced',
      cta: 'Open student workspace',
      floatingTitle: 'AI & feedback in every round',
      floatingSub: 'Pinned directly to your uploaded file',
      floatingItems: [
        'Revision checklist generated from feedback',
        'Draft v2.4 verified & checksum locked',
        'Next review: Tomorrow 10:00 AM',
      ],
      floatingCta: 'Start your project',
    },
  },
  {
    id: 'faculty',
    badge: 'Faculty & Supervisors',
    title: 'Faculty Command',
    subtitle:
      'Create semester submission groups in seconds, search student records across cohorts, conduct structured reviews and log supervision notes with follow-up dates.',
    tint:
      'bg-gradient-to-br from-[#F1DFD1] via-[#E9E4DF] to-[#D8E5E1] dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90',
    checks: [
      'Create cohorts by Academic Year, Session, Semester & Branch',
      'Unified review queue to approve or request changes',
      'Schedule online or in-person viva meetings with RSVP tracking',
      'Record supervision notes with automated follow-up reminders',
    ],
    builtFor: ['Project Guides', 'Coordinators', 'HODs', 'Evaluation Panels'],
    widget: {
      avatar: 'FC',
      title: 'Dr. Priya Nair · Review Queue',
      sub: 'CSE Semester 8 · 28 Teams',
      live: '6 awaiting review',
      mainMetric: '22 Approved',
      mainCaption: 'Full revision history preserved per team',
      cta: 'Open faculty portal',
      floatingTitle: 'Structured review pipeline',
      floatingSub: 'Every decision logged & traceable',
      floatingItems: [
        'Compare v3.0 against earlier drafts',
        'Pin inline revision comments to files',
        'Export evaluation-ready cohort records',
      ],
      floatingCta: 'Create submission group',
    },
  },
  {
    id: 'cohorts',
    badge: 'Departments & Governance',
    title: 'Cohorts & Governance',
    subtitle:
      'Standardise how an entire department runs major projects and research seminars — combining role-isolated workspaces, audit trails and automated deadline governance.',
    tint:
      'bg-gradient-to-br from-[#DCE5EE] via-[#ECE9E2] to-[#F3E4D5] dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90',
    checks: [
      'Organise cohorts across CSE, IT, ECE, EE and Mechanical',
      'Draft submission groups privately before publishing',
      'Automated deadline locks & progress visibility',
      'Complete audit trail for accreditation and grading',
    ],
    builtFor: ['CSE / IT', 'ECE / EE', 'Mechanical', 'Research Cells'],
    widget: {
      avatar: 'DP',
      title: '2026–27 · Department Overview',
      sub: '4 Branches · 112 Active Projects',
      live: '94% on-time rate',
      mainMetric: '112 Teams',
      mainCaption: '18 faculty supervisors · 6 active cohorts',
      cta: 'Explore cohort groups',
      floatingTitle: 'Evaluation-ready archive',
      floatingSub: 'Proposals, meetings & approvals unified',
      floatingItems: [
        'Zero lost drafts across semesters',
        'Role-isolated access per workspace',
        'Instant AI search across projects & notes',
      ],
      floatingCta: 'Configure department cohort',
    },
  },
];

/* ------------------------------------------------------------------ */
/* Data: Trust Items, Matrix & FAQs                                   */
/* ------------------------------------------------------------------ */

const trustItems = [
  { icon: SolidBotIcon, label: 'ResearchFlow AI' },
  { icon: SolidSearchIcon, label: 'Faculty & cohort search' },
  { icon: SolidFolderOpenIcon, label: 'Semester cohorts' },
  { icon: SolidWorkflowIcon, label: 'Neural workflow engine' },
];

const matrix = [
  { feature: 'ResearchFlow AI (projects, search & instant navigation)', student: true, lead: true, faculty: true },
  { feature: 'Hindi & English voice dictation with read-aloud replies', student: true, lead: true, faculty: true },
  { feature: 'Student Personal Space (private notes, files & checklists)', student: true, lead: true, faculty: false },
  { feature: 'Create projects, milestones & prioritized tasks', student: true, lead: true, faculty: false },
  { feature: 'Invite teammates and search/request a supervisor', student: false, lead: true, faculty: false },
  { feature: 'Upload and version documents (PDF, DOCX, PPTX, ZIP)', student: true, lead: true, faculty: false },
  { feature: 'Prepare, draft & confirm faculty group submissions', student: false, lead: true, faculty: false },
  { feature: 'Create and publish semester submission groups', student: false, lead: false, faculty: true },
  { feature: 'Schedule supervision meetings & write follow-up notes', student: false, lead: false, faculty: true },
  { feature: 'Review submissions, compare versions & record decisions', student: false, lead: false, faculty: true },
];

const faqs = [
  {
    q: 'What can ResearchFlow AI manage inside the workspace?',
    a: 'ResearchFlow AI controls your entire academic workspace: it opens any route or project tab, creates projects, adds and tracks tasks, searches faculty directories and submission groups, pre-fills semester cohort forms, saves notes to Student Personal Space and supports both English and Hindi voice commands.',
  },
  {
    q: 'How does ResearchFlow AI set up faculty submission groups?',
    a: 'Faculty can type or speak a prompt like “Create a group for Academic Year 2026–27, Session 2026–27, Semester 8, Branch CSE.” ResearchFlow AI validates all required fields, asks follow-up questions if anything is missing, and opens the pre-filled group form ready for publishing.',
  },
  {
    q: 'How do connected workflow pipelines work?',
    a: 'Connected workflow nodes link triggers, conditions and automated actions — handling 48-hour deadline reminders, version snapshots, post-meeting task creation in Personal Space and AI-extracted revision checklists when faculty request changes.',
  },
  {
    q: 'Does ResearchFlow AI support both Hindi and English?',
    a: 'Yes. You can type or speak in Hindi or English using the built-in voice controls, and ResearchFlow AI detects the language automatically to execute actions and read responses aloud.',
  },
  {
    q: 'How are permissions and data protected during AI actions?',
    a: 'Every action strictly enforces Student, Team Lead and Faculty role permissions. High-impact actions such as deleting a project or submitting final group packets always require explicit confirmation.',
  },
];

/* ------------------------------------------------------------------ */
/* Section: ResearchFlow AI Showcase                                  */
/* ------------------------------------------------------------------ */

function ResearchFlowAiShowcase() {
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const current = aiCategories[activeCatIdx];

  return (
    <Section id="researchflow-ai" mutedBg>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <SectionHeading
          eyebrow="ResearchFlow AI"
          icon={SolidBotIcon}
          title="Intelligent execution across"
          italicAccent="every workspace"
          description="Built directly into Student and Faculty portals — run project actions, configure semester cohorts, search faculty and jump to any page."
        />
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <StatusPill icon={SolidSparkleIcon} tone="indigo" label="English + Hindi Voice" />
          <StatusPill icon={SolidShieldCheckIcon} tone="emerald" label="Confirmation-guarded" />
        </div>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="ResearchFlow AI capabilities"
        className="mt-6 flex gap-3 overflow-x-auto pb-2 no-scrollbar sm:mt-9 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4"
      >
        {aiCategories.map((cat, idx) => {
          const CatIcon = cat.icon;
          const isSelected = idx === activeCatIdx;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveCatIdx(idx)}
              className={cn(
                'flex w-[15.5rem] shrink-0 flex-col items-start rounded-2xl border p-4 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 sm:w-auto sm:p-5',
                isSelected
                  ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800/80',
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-xl sm:h-9 sm:w-9',
                    isSelected
                      ? 'bg-indigo-500 text-white'
                      : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                  )}
                >
                  <CatIcon size={16} />
                </span>
                <span
                  className={cn(
                    'font-mono text-[10px] font-semibold uppercase tracking-wider',
                    isSelected ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400',
                  )}
                >
                  {cat.badge.split('·')[0]}
                </span>
              </div>
              <p className="mt-3 text-sm font-bold tracking-tight">{cat.title}</p>
              <p
                className={cn(
                  'mt-1.5 line-clamp-2 text-xs leading-5',
                  isSelected ? 'text-zinc-300 dark:text-zinc-600' : muted,
                )}
              >
                {cat.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Category Panel */}
      <div
        style={grainBg}
        className="mt-5 rounded-[22px] border border-zinc-200/90 bg-gradient-to-br from-[#F3F4F8] via-[#F7F6F5] to-[#ECEEF5] p-4 shadow-xs dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-900 sm:mt-6 sm:rounded-[32px] sm:p-8 lg:p-10"
      >
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300 sm:px-3 sm:text-[11px]">
              <SolidBotIcon size={13} />
              {current.badge}
            </span>

            <h3 className="mt-3 text-lg font-bold tracking-tight text-zinc-950 dark:text-white sm:mt-4 sm:text-3xl">
              {current.title}
            </h3>

            <p className={cn('mt-2 text-xs leading-5 sm:mt-3 sm:text-sm sm:leading-6', muted)}>
              {current.summary}
            </p>

            <ul className="mt-4 space-y-2 sm:mt-5 sm:space-y-2.5">
              {current.capabilities.map((cap, i) => (
                <li
                  key={cap}
                  className={cn(
                    'items-start gap-2 text-xs font-medium text-zinc-900 dark:text-zinc-200 sm:text-sm',
                    i >= 2 ? 'hidden sm:flex' : 'flex',
                  )}
                >
                  <SolidCheckCircleIcon
                    size={15}
                    className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                  />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="rounded-[20px] border border-zinc-200/90 bg-white p-3.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[24px] sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <ResearchFlowMark size={28} />
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      ResearchFlow AI
                    </p>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 sm:text-[11px]">
                      ● Workspace tools active
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  Role-Verified
                </span>
              </div>

              <div className="mt-3.5 space-y-2.5 text-xs sm:mt-4 sm:space-y-3 sm:text-sm">
                <div className="ml-auto max-w-[90%] rounded-[18px] rounded-br-sm bg-zinc-900 px-3.5 py-2.5 font-medium leading-5 text-white dark:bg-zinc-800 dark:text-zinc-100 sm:px-4 sm:py-3 sm:leading-6">
                  {current.promptExample}
                </div>

                <div className="max-w-[94%] rounded-[18px] rounded-tl-sm border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 leading-5 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 sm:px-4 sm:py-3 sm:leading-6">
                  {current.botResponse}
                </div>
              </div>

              <div className="mt-4 hidden border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:block">
                <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                  Actions executed automatically
                </p>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {current.executedTools.map((tool) => (
                    <div
                      key={tool.label}
                      className="rounded-xl border border-zinc-200/80 bg-zinc-50/90 p-3 dark:border-zinc-800 dark:bg-zinc-950/60"
                    >
                      <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                        <SolidCheckIcon size={12} />
                        <span className="font-mono text-[10px] font-bold uppercase">Done</span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {tool.label}
                      </p>
                      <p className={cn('mt-0.5 text-[11px]', muted)}>{tool.meta}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Section: Neural / Connected Node Workflow Cards                    */
/* ------------------------------------------------------------------ */

function NeuralWorkflowSection() {
  return (
    <Section id="automation">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <SectionHeading
          eyebrow="Connected Workflow Graph"
          icon={SolidWorkflowIcon}
          title="Neural workflow pipelines"
          italicAccent="across every stage"
          description="Visual trigger-to-action pathways connecting semester deadlines, supervision meetings and AI review routing."
        />
        <StatusPill
          icon={SolidBoltIcon}
          tone="indigo"
          label="Trigger → Condition → Action"
          className="self-start lg:self-auto"
        />
      </div>

      {/* Connected Node Cards */}
      <div className="mt-7 grid items-stretch gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {neuralWorkflowPipelines.map((pipeline) => (
          <article
            key={pipeline.id}
            className={cn(
              card,
              'relative flex flex-col justify-between overflow-hidden p-5 sm:p-7',
            )}
          >
            {/* Subtle Neural Grid Background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(99, 102, 241, 0.35) 1px, transparent 0)',
                backgroundSize: '18px 18px',
              }}
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {pipeline.badge}
                </span>
                <StatusPill icon={SolidBoltIcon} tone={pipeline.tone} label={pipeline.status} />
              </div>

              <h3 className="mt-3 text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                {pipeline.title}
              </h3>
              <p className={cn('mt-1.5 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
                {pipeline.description}
              </p>

              {/* Connected Neural Nodes with Curved SVG Connectors */}
              <div className="relative mt-5 space-y-0">
                {pipeline.nodes.map((node, nIdx) => (
                  <div key={node.step} className="relative">
                    {/* Node Card */}
                    <div className="relative z-10 rounded-2xl border border-zinc-200/90 bg-white/95 p-3.5 shadow-2xs backdrop-blur-xs transition-colors hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-950/90 dark:hover:border-indigo-500/40">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider',
                            node.accent,
                          )}
                        >
                          <span className={cn('h-1.5 w-1.5 rounded-full', node.dot)} />
                          {node.step}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                          0{nIdx + 1}
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-bold text-zinc-900 dark:text-zinc-100 sm:text-[13px]">
                        {node.label}
                      </p>
                      <p className={cn('mt-0.5 text-[11px] leading-4', muted)}>
                        {node.meta}
                      </p>
                    </div>

                    {/* Curved Neural Nerve Connector Line Between Nodes */}
                    {nIdx < pipeline.nodes.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="relative flex h-7 items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 120 28"
                          className="h-7 w-28 overflow-visible text-indigo-500/70 dark:text-indigo-400/70"
                          fill="none"
                        >
                          <path
                            d="M 60 0 C 60 12, 36 14, 60 28"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeDasharray="3 3"
                          />
                          <path
                            d="M 60 0 C 60 12, 84 14, 60 28"
                            stroke="currentColor"
                            strokeWidth="1.25"
                            opacity="0.45"
                          />
                          <circle cx="60" cy="14" r="2.75" fill="currentColor" />
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mt-5 flex items-center justify-between border-t border-zinc-100 pt-3.5 text-[11px] font-semibold text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <SolidSparkleIcon size={13} className="text-indigo-600 dark:text-indigo-400" />
                <span>Event-driven node sync</span>
              </span>
              <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                ● Live
              </span>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Section: Research Flow Workspace Role Cards                        */
/* ------------------------------------------------------------------ */

function StackingRoleCards() {
  const [selectedId, setSelectedId] = useState(stackCards[0].id);

  const scrollToCard = (id) => {
    setSelectedId(id);
    const el = document.getElementById(`stack-card-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Section id="roles" mutedBg>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow="Research Flow Workspace"
          icon={SolidGroupsIcon}
          title="Workspaces tailored"
          italicAccent="to every academic role"
        />
        <p className={cn('hidden max-w-md text-sm leading-6 sm:block', muted)}>
          Unified portals for ResearchFlow AI, Student Personal Space, Faculty Command and Department Cohorts.
        </p>
      </div>

      {/* Role Filter Pills */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:mt-7 sm:flex-wrap sm:overflow-visible">
        {stackCards.map((item) => {
          const active = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToCard(item.id)}
              className={cn(
                'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:px-4 sm:py-2 sm:text-sm',
                active
                  ? 'bg-zinc-950 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800',
              )}
            >
              {item.badge}
            </button>
          );
        })}
      </div>

      {/* Stacking Workspace Cards */}
      <div className="relative isolate mt-6 space-y-5 sm:mt-9 sm:space-y-8 lg:space-y-12">
        {stackCards.map((item, idx) => {
          const stickyTop = `calc(4.75rem + ${idx * 20}px)`;

          return (
            <article
              key={item.id}
              id={`stack-card-${item.id}`}
              style={{
                top: stickyTop,
                zIndex: idx + 1,
              }}
              onMouseEnter={() => setSelectedId(item.id)}
              className={cn(
                'scroll-mt-24 overflow-hidden rounded-[22px] border border-zinc-200/90 bg-zinc-100 p-5 shadow-xs transition-transform duration-300 dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[30px] sm:p-8 lg:sticky lg:min-h-[32rem] lg:p-11 lg:shadow-[0_-10px_34px_rgba(0,0,0,0.07)]',
                item.tint,
              )}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={grainBg}
              />
              <div className="relative grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
                {/* Left Column */}
                <div className="min-w-0 lg:col-span-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-zinc-900/10 bg-white/85 px-3 py-1 text-[11px] font-bold text-zinc-800 dark:border-zinc-700/80 dark:bg-zinc-950/80 dark:text-zinc-200 sm:text-xs">
                    <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">0{idx + 1}</span>
                    <span>·</span>
                    <span>{item.badge}</span>
                  </div>

                  <h3 className="mt-3 text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:mt-4 sm:text-3xl lg:text-[2.45rem] lg:leading-[1.12]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-zinc-700 dark:text-zinc-300 sm:mt-3.5 sm:text-base sm:leading-7">
                    {item.subtitle}
                  </p>

                  <ul className="mt-4 space-y-2 sm:mt-6 sm:space-y-3">
                    {item.checks.map((check, cIdx) => (
                      <li
                        key={check}
                        className={cn(
                          'items-start gap-2 text-xs font-medium text-zinc-900 dark:text-zinc-100 sm:text-sm',
                          cIdx >= 2 ? 'hidden sm:flex' : 'flex',
                        )}
                      >
                        <SolidCheckIcon
                          size={15}
                          className="mt-0.5 shrink-0 text-zinc-800 dark:text-zinc-200"
                        />
                        <span>{check}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 hidden border-t border-zinc-900/10 pt-4 dark:border-zinc-800 sm:block">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                      Capabilities & scope
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {item.builtFor.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-zinc-900/10 bg-white/85 px-2.5 py-1 text-xs font-bold tracking-tight text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/80 dark:text-zinc-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="relative min-w-0 lg:col-span-7">
                  <div className="rounded-[20px] border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-950 sm:rounded-[24px] sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3.5 dark:border-zinc-800">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-950 sm:h-11 sm:w-11">
                          {item.widget.avatar}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-zinc-950 dark:text-white sm:text-base">
                            {item.widget.title}
                          </p>
                          <p className={cn('text-[11px] sm:text-xs', muted)}>{item.widget.sub}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 sm:px-3 sm:text-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {item.widget.live}
                      </span>
                    </div>

                    <div className="my-4 grid gap-3 sm:my-6 sm:grid-cols-2 sm:gap-4">
                      <div className="hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:block">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Execution velocity
                        </p>
                        <div className="mt-3.5 flex h-20 items-end gap-2">
                          {[35, 50, 45, 70, 62, 88, 100].map((val, bIdx) => (
                            <div
                              key={bIdx}
                              style={{ height: `${val}%` }}
                              className={cn(
                                'flex-1 rounded-t-md transition-all',
                                bIdx === 6 ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-zinc-200 dark:bg-zinc-800',
                              )}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-2xl sm:p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 sm:text-[11px]">
                          Workspace coverage
                        </p>
                        <div className="mt-1.5 sm:mt-2">
                          <p className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                            {item.widget.mainMetric}
                          </p>
                          <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                            {item.widget.mainCaption}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
                      <div className="flex -space-x-2">
                        {['AI', 'SK', 'RN', 'PN'].map((init) => (
                          <span
                            key={init}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-zinc-100 text-[10px] font-bold text-zinc-700 dark:border-zinc-950 dark:bg-zinc-800 dark:text-zinc-200 sm:h-8 sm:w-8"
                          >
                            {init}
                          </span>
                        ))}
                      </div>
                      <Link
                        to="/auth?tab=student-register"
                        className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white sm:px-4"
                      >
                        <span>{item.widget.cta}</span>
                        <SolidArrowUpRightIcon size={13} />
                      </Link>
                    </div>
                  </div>

                  {/* Floating Assistant Card (Tablet/Desktop) */}
                  <div className="mt-4 hidden rounded-2xl border border-zinc-200 bg-white p-4 shadow-md dark:border-zinc-800 dark:bg-zinc-900 sm:ml-auto sm:-mt-7 sm:block sm:max-w-xs lg:mr-4">
                    <div className="flex items-start gap-2.5">
                      <ResearchFlowMark size={28} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-950 dark:text-white">
                          {item.widget.floatingTitle}
                        </p>
                        <p className={cn('text-[11px]', muted)}>
                          {item.widget.floatingSub}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1.5 border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
                      {item.widget.floatingItems.map((fItem) => (
                        <li
                          key={fItem}
                          className="flex items-center gap-2 text-[11px] font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          <SolidCheckCircleIcon
                            size={13}
                            className="shrink-0 text-emerald-600 dark:text-emerald-400"
                          />
                          <span className="truncate">{fItem}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      to="/auth?tab=student-register"
                      className="mt-3 flex w-full items-center justify-center rounded-full bg-zinc-950 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                    >
                      {item.widget.floatingCta}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Section: Workspace Ecosystem Orbit (Desktop/Tablet Only)           */
/* ------------------------------------------------------------------ */

const profileLinks = {
  google: '',
  facebook: '',
  instagram: '',
  github: '',
  linkedin: '',
  youtube: '',
};

const outerOrbitApps = [
  { id: 'hubspot', label: 'HubSpot', url: 'https://www.hubspot.com/' },
  { id: 'shopify', label: 'Shopify', url: 'https://www.shopify.com/' },
  { id: 'whatsapp', label: 'WhatsApp', url: 'https://www.whatsapp.com/' },
  { id: 'sheets', label: 'Google Sheets', url: 'https://sheets.google.com/' },
  { id: 'wordpress', label: 'WordPress', url: 'https://wordpress.org/' },
  { id: 'telegram', label: 'Telegram', url: 'https://telegram.org/' },
  { id: 'calendar', label: 'Google Calendar', url: 'https://calendar.google.com/' },
  { id: 'airtable', label: 'Airtable', url: 'https://airtable.com/' },
  { id: 'stripe', label: 'Stripe', url: 'https://stripe.com/' },
  { id: 'gmail', label: 'Gmail', url: 'https://mail.google.com/' },
];

const innerOrbitApps = [
  { id: 'perplexity', label: 'Perplexity', url: 'https://www.perplexity.ai/' },
  { id: 'n8n', label: 'n8n', url: 'https://n8n.io/' },
  { id: 'openai', label: 'OpenAI', url: 'https://openai.com/' },
  { id: 'claude', label: 'Claude', url: 'https://claude.ai/' },
  { id: 'google', label: 'Google', url: 'https://www.google.com/' },
  { id: 'notion', label: 'Notion', url: 'https://www.notion.com/' },
];

const socialApps = [
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/' },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
  { id: 'github', label: 'GitHub', url: 'https://github.com/' },
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/' },
];

const orbitMotion = `
  @keyframes rf-orbit-turn {
    from { rotate: 0deg; }
    to { rotate: 360deg; }
  }

  @media (prefers-reduced-motion: no-preference) {
    .rf-orbit-ring,
    .rf-orbit-logo {
      animation: rf-orbit-turn var(--orbit-duration) linear infinite;
    }
    .rf-orbit-ring[data-direction="clockwise"] .rf-orbit-logo,
    .rf-orbit-ring[data-direction="anticlockwise"] {
      animation-direction: reverse;
    }
    .rf-orbit-ring[data-direction="anticlockwise"] .rf-orbit-logo {
      animation-direction: normal;
    }
    .rf-orbit:focus-within .rf-orbit-ring,
    .rf-orbit:focus-within .rf-orbit-logo,
    .rf-orbit[data-paused="true"] .rf-orbit-ring,
    .rf-orbit[data-paused="true"] .rf-orbit-logo {
      animation-play-state: paused;
    }
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .rf-orbit-ring:has(.rf-orbit-logo:hover),
    .rf-orbit-ring:has(.rf-orbit-logo:hover) .rf-orbit-logo {
      animation-play-state: paused;
    }
  }
`;

function AppLogo({ app }) {
  const [imageFailed, setImageFailed] = useState(false);
  const domain = new URL(app.url).hostname;

  return imageFailed ? (
    <span aria-hidden="true" className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
      {app.label[0]}
    </span>
  ) : (
    <img
      alt=""
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
      className="h-[54%] w-[54%] object-contain"
      draggable={false}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

function AppOrbitRing({ apps, radius, startAngle, duration, direction, logoSize }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-zinc-300/60 dark:border-zinc-800"
        style={{ width: `${radius * 2}%` }}
      />
      <div
        className="rf-orbit-ring pointer-events-none absolute inset-0 origin-center"
        data-direction={direction}
        style={{ '--orbit-duration': duration }}
      >
        {apps.map((app, index) => {
          const angle = (startAngle + 360 * index / apps.length) * Math.PI / 180;

          return (
            <div
              key={app.id}
              className="absolute aspect-square"
              style={{
                left: `${50 + radius * Math.cos(angle)}%`,
                top: `${50 + radius * Math.sin(angle)}%`,
                width: logoSize,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <a
                href={profileLinks[app.id] || app.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${app.label} (new tab)`}
                title={app.label}
                className="rf-orbit-logo pointer-events-auto grid h-full w-full origin-center place-items-center rounded-full border border-zinc-200/90 bg-white shadow-xs hover:border-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <AppLogo app={app} />
              </a>
            </div>
          );
        })}
      </div>
    </>
  );
}

function WorkspaceOrbit() {
  const [paused, setPaused] = useState(false);

  return (
    <Section id="workspace" className="hidden sm:block">
      <div className="rounded-[28px] border border-zinc-200/90 bg-[#f7f6fb] px-4 pb-7 pt-7 dark:border-zinc-800 dark:bg-zinc-900/60 sm:rounded-[34px] sm:px-10 sm:pt-10">
        <SectionHeading
          eyebrow="Connected Ecosystem"
          icon={SolidLayersIcon}
          title="Research Flow Workspace and"
          italicAccent="everyday tools."
          description="Connect your research workflow with AI models, automation engines like n8n and daily communication tools."
        />
        <style>{orbitMotion}</style>
        <div
          role="group"
          aria-label="App shortcuts"
          data-paused={paused}
          className="rf-orbit relative isolate mx-auto aspect-square w-full max-w-[42rem]"
        >
          <AppOrbitRing apps={outerOrbitApps} radius={40} startAngle={-81} duration="42s" direction="clockwise" logoSize="8.5%" />
          <AppOrbitRing apps={innerOrbitApps} radius={25.5} startAngle={-112} duration="34s" direction="anticlockwise" logoSize="9.5%" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 grid aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-950 text-white shadow-[0_12px_45px_rgba(99,102,241,0.35)]"
          >
            <SolidGraduationIcon className="h-[52%] w-[52%]" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((isPaused) => !isPaused)}
            className={cn(secondaryPillButton, 'motion-reduce:hidden')}
          >
            {paused ? 'Play orbit' : 'Pause orbit'}
          </button>
          {socialApps.map((app) => (
            <a
              key={app.id}
              href={profileLinks[app.id] || app.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${app.label} (new tab)`}
              title={app.label}
              className="grid h-11 w-11 place-items-center rounded-full border border-zinc-200 bg-white hover:border-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <AppLogo app={app} />
            </a>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ Accordion Item                                                 */
/* ------------------------------------------------------------------ */

function FaqItem({ q, a, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-zinc-200 py-4 dark:border-zinc-800 sm:py-5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left focus-visible:outline-none"
      >
        <span className="text-xs font-bold text-zinc-950 dark:text-white sm:text-base">{q}</span>
        <span
          className={cn(
            'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors sm:h-9 sm:w-9',
            open
              ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
              : 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300',
          )}
        >
          {open ? <SolidMinusIcon size={13} /> : <SolidPlusIcon size={13} />}
        </span>
      </button>
      <div
        className={cn(
          'grid transition-all duration-300',
          open ? 'mt-2.5 grid-rows-[1fr] opacity-100 sm:mt-3' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <p className={cn('text-xs leading-5 sm:text-sm sm:leading-6', muted)}>{a}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main Landing Page                                                  */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      <PublicHeader />

      <main>
        {/* ============== Hero with Interactive ResearchFlow AI ============== */}
        <section className="border-b border-zinc-200 bg-white pb-10 pt-5 dark:border-zinc-800/80 dark:bg-zinc-950 sm:pb-16 sm:pt-8 lg:pb-20 lg:pt-10">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-7 px-4 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10">
            <div className="min-w-0 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill
                  icon={SolidBotIcon}
                  tone="indigo"
                  label="Research Flow Workspace"
                />
                <StatusPill
                  icon={SolidBoltIcon}
                  tone="emerald"
                  label="Powered by ResearchFlow AI"
                  className="hidden sm:inline-flex"
                />
              </div>

              <h1 className="mt-3.5 text-2xl font-bold leading-[1.12] tracking-tight text-zinc-950 dark:text-white sm:mt-4 sm:text-4xl lg:text-[3.3rem]">
                Research Flow Workspace{' '}
                <span className="font-serif font-normal italic text-zinc-800 dark:text-zinc-200">
                  built with ResearchFlow AI.
                </span>
              </h1>

              <p className={cn('mt-3 max-w-xl text-xs leading-5 sm:mt-4 sm:text-base sm:leading-7', muted)}>
                Manage academic projects, semester cohorts, Student Personal Space
                and faculty reviews in one unified workspace — accelerated by
                bilingual voice commands and connected workflow pipelines.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                <Link to="/auth?tab=student-register" className={primaryBlackButton}>
                  <span>Get started</span>
                  <SolidArrowRightIcon size={15} />
                </Link>
                <a href="#researchflow-ai" className={secondaryPillButton}>
                  <span>Explore ResearchFlow AI</span>
                  <SolidArrowUpRightIcon size={14} />
                </a>
              </div>

              <div className="mt-6 hidden border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:block">
                <div className="flex flex-wrap gap-2">
                  {trustItems.map(({ icon: ItemIcon, label }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <ItemIcon size={14} className="text-zinc-500 dark:text-zinc-400" />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive ResearchFlow AI Card */}
            <LiveChatbotNavigatorCard />
          </div>
        </section>

        {/* ============== ResearchFlow AI Showcase ============== */}
        <ResearchFlowAiShowcase />

        {/* ============== Neural / Connected Node Workflow Cards ============== */}
        <NeuralWorkflowSection />

        {/* ============== Research Flow Workspace Role Cards ============== */}
        <StackingRoleCards />

        {/* ============== Connected Ecosystem Orbit (Desktop/Tablet Only) ============== */}
        <WorkspaceOrbit />

        {/* ============== Permission Matrix (Tablet & Desktop Only) ============== */}
        <Section mutedBg className="hidden sm:block">
          <SectionHeading
            eyebrow="Role-aware governance"
            icon={SolidSupervisorIcon}
            title="Clear permissions for"
            italicAccent="every role"
            description="Each role gets the ResearchFlow AI tools, workspace portals and controls it needs — keeping responsibilities crystal clear."
          />

          <div className={cn(card, 'mt-10 overflow-x-auto')}>
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <th className="px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Capability
                  </th>
                  {[
                    { label: 'Student', icon: SolidGraduationIcon },
                    { label: 'Team lead', icon: SolidGroupsIcon },
                    { label: 'Faculty', icon: SolidSupervisorIcon },
                  ].map(({ label, icon: ColIcon }) => (
                    <th key={label} className="px-5 py-3.5 text-center">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        <ColIcon size={14} className="text-zinc-500 dark:text-zinc-400" />
                        {label}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {matrix.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-5 py-3.5 font-medium text-zinc-800 dark:text-zinc-200">
                      {row.feature}
                    </td>
                    {[row.student, row.lead, row.faculty].map((allowed, index) => (
                      <td key={index} className="px-5 py-3.5 text-center">
                        {allowed ? (
                          <span className="mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                            <SolidCheckIcon size={13} aria-label="Included" />
                          </span>
                        ) : (
                          <SolidMinusIcon
                            size={14}
                            className="mx-auto text-zinc-300 dark:text-zinc-700"
                            aria-label="Not included"
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* ============== FAQ ============== */}
        <section
          id="faq"
          className="scroll-mt-20 border-b border-zinc-200 py-11 dark:border-zinc-800/80 sm:py-18 lg:py-24"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-8 lg:px-10">
            <SectionHeading
              align="center"
              eyebrow="FAQ"
              icon={SolidMessageIcon}
              title="Questions,"
              italicAccent="answered"
              description="Everything you need to know about Research Flow Workspace and ResearchFlow AI."
            />
            <div className="mt-7 border-t border-zinc-200 dark:border-zinc-800 sm:mt-10">
              {faqs.map((faq, index) => (
                <FaqItem key={faq.q} q={faq.q} a={faq.a} defaultOpen={index === 0} />
              ))}
            </div>
          </div>
        </section>

        {/* ============== Final CTA ============== */}
        <section className="px-4 py-11 sm:px-8 sm:py-18 lg:px-10">
          <div
            style={grainBg}
            className="mx-auto max-w-7xl rounded-[22px] border border-zinc-200/90 bg-gradient-to-br from-[#F3E6D8] via-[#F2EFEA] to-[#DCE4EE] px-5 py-9 text-center shadow-xs dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90 sm:rounded-[34px] sm:px-12 sm:py-16"
          >
            <ResearchFlowMark size={46} className="mx-auto" />
            <h2 className="mx-auto mt-4 max-w-2xl text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:mt-5 sm:text-4xl">
              Step into{' '}
              <span className="font-serif font-normal italic">Research Flow Workspace.</span>
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-xs leading-5 text-zinc-700 dark:text-zinc-300 sm:mt-3 sm:text-base sm:leading-6">
              Run projects, connect with faculty supervisors, automate routine
              workflows and keep every submission aligned with ResearchFlow AI.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:mt-7 sm:gap-3">
              <Link to="/auth?tab=student-register" className={primaryBlackButton}>
                <span>Create an account</span>
                <SolidArrowRightIcon size={15} />
              </Link>
              <Link
                to="/auth?tab=student-login"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-zinc-900/15 bg-white/85 px-4 text-xs font-semibold text-zinc-900 backdrop-blur-xs transition hover:bg-white dark:border-zinc-700 dark:bg-zinc-950/80 dark:text-zinc-100 dark:hover:bg-zinc-900 sm:min-h-11 sm:px-5 sm:text-sm"
              >
                <span>Sign in</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}