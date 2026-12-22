import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const Hash = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z" />
  </Icon>
);

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

const ArrowRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z" />
  </Icon>
);

const Users = (p) => (
  <Icon {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const Layers = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z" />
  </Icon>
);

const Eye = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 4c4.2 0 8 3 10 8-2 5-5.8 8-10 8S4 17 2 12c2-5 5.8-8 10-8Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z" />
  </Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const AlertCircle = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);

const KeyRound = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M8 2a6 6 0 1 0 3.7 10.7L14 15v3h3v3h4v-4l-7.2-7.2A6 6 0 0 0 8 2ZM7 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" />
  </Icon>
);

const UserPlus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM2 19c0-3.3 3-6 7-6 2 0 4 .7 5 2v5H2Zm15-9h2v3h3v2h-3v3h-2v-3h-3v-2h3Z" />
  </Icon>
);

const ShieldCheck = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" /></Icon>
);

const Info = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 8h2v7h-2Zm1-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
  </Icon>
);

const RotateCcw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z" /></Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const ArrowLeft = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z" />
  </Icon>
);

const FolderOpen = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);

const FileCode2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h9l5 5v15H5Zm9 2v4h4ZM9 11l-3 3 3 3 1-1.2L8.2 14l1.8-1.8Zm6 0-1 1.2 1.8 1.8-1.8 1.8 1 1.2 3-3Z" />
  </Icon>
);

const Clock3 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const Crown = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M2 6l5 3 5-6 5 6 5-3-2 11H4Zm2 13h16v2H4Z" />
  </Icon>
);

const CalendarCheck = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M4 4h3V2h2v2h6V2h2v2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 4v2h16V8Zm13 5-1.4-1.4-4.5 4.5-2.2-2.2-1.4 1.4 3.6 3.6Z" />
  </Icon>
);

const CircleHelp = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4c2 0 3.5 1.3 3.5 3.1 0 2.5-2.5 3-2.5 4.9h-2c0-3 2.5-3.4 2.5-4.9 0-.7-.6-1.1-1.5-1.1s-1.5.5-1.5 1.3h-2C8.5 7.4 10 6 12 6Zm0 9.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z" />
  </Icon>
);

const Plus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const FolderKanban = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);

const ArrowUpRight = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const layoutStyles = `
  .join-project-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: join-project / inline-size;
    padding-inline: clamp(0.5rem, 1.4%, 1.25rem);
    overflow-wrap: anywhere;
    overflow-x: clip;
    overflow-y: visible;
  }

  .join-project-page .join-project-card { border-radius: 28px; }
  .join-member-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:1rem; }
  @container join-preview (min-width: 33rem) { .join-member-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @media (prefers-reduced-motion: no-preference) {
    .join-preview { animation: join-reveal .25s ease-out; }
    .join-member { transition: transform .2s, box-shadow .2s; }
    @keyframes join-reveal { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  }
  @media (min-width: 640px) {
    .join-project-page .join-project-card { border-radius: 34px; }
  }
  .join-project-panel { border-radius: 26px; }
  .join-project-option { border-radius: 26px; }
  .join-project-control { border-radius: 9999px; }
  .join-project-page .join-project-icon { border-radius: 9999px; }
  .join-project-page * { min-inline-size: 0; }
  .join-project-page :is(button,a,summary):focus-visible { outline: 2px solid #71717a; outline-offset: 2px; }
  .join-project-page .join-project-card { transition: border-color .2s, box-shadow .2s; }
  .join-project-page .join-project-icon { background: #f4f4f5; }
  .dark .join-project-page .join-project-icon { background: #27272a; }
  @media (prefers-reduced-motion: reduce) { .join-project-page * { animation-duration: .01ms !important; transition-duration: .01ms !important; } }

  .join-project-layout { grid-template-columns: minmax(0, 1fr); }
  @container join-project (min-width: 48rem) {
    .join-project-layout { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); }
    .join-project-lookup { position: sticky; top: var(--join-sticky-offset, 5.5rem); align-self: start; max-height: calc(100dvh - var(--join-sticky-offset, 5.5rem) - 2rem); overflow-y: auto; scrollbar-width: thin; }
  }
  @media (min-width: 1024px) { .join-project-page { --join-sticky-offset: 5.5rem; } }
  @media (max-width: 1023px) { .join-project-page .join-project-lookup { position: static; max-height: none; overflow-y: visible; } }
  .join-project-preview { container: join-preview / inline-size; }
`;

const card =
  'join-project-card min-w-0 rounded-[28px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const panelSurface = 'border-zinc-100 bg-zinc-50/70 dark:border-zinc-700/60 dark:bg-zinc-800/50';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox = 'join-project-icon inline-flex shrink-0 items-center justify-center';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  violet: 'text-violet-600 dark:text-violet-400',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  orange: 'text-orange-600 dark:text-orange-300',
  red: 'text-red-600 dark:text-red-300',
  rose: 'text-rose-600 dark:text-rose-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const buttonBase =
  'join-project-control inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
);

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm pl-10 pr-4 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15';

/* Pick the right tone for a member based on role */
function getMemberTone(role) {
  const r = String(role || '').toLowerCase();
  if (r.includes('leader') || r.includes('supervisor')) return 'amber';
  if (r.includes('frontend')) return 'sky';
  if (r.includes('backend')) return 'violet';
  if (r.includes('design')) return 'rose';
  if (r.includes('research')) return 'emerald';
  if (r.includes('test')) return 'orange';
  return 'neutral';
}

const STATUS_CONFIG = {
  draft: { label: 'Draft', tone: 'neutral' },
  personal: { label: 'Personal Project', tone: 'violet', dot: 'bg-violet-500' },
  team_project: { label: 'Team Project', tone: 'amber', dot: 'bg-amber-500' },
  awaiting_members: { label: 'Awaiting members', tone: 'amber' },
  pending: { label: 'Pending', tone: 'amber' },
  submitted: { label: 'Submitted', tone: 'sky' },
  under_review: { label: 'Under review', tone: 'violet' },
  in_review: { label: 'In review', tone: 'violet' },
  approved: { label: 'Approved', tone: 'emerald' },
  active: { label: 'Active', tone: 'emerald' },
  changes_requested: { label: 'Changes requested', tone: 'orange' },
  rejected: { label: 'Rejected', tone: 'red' },
  completed: { label: 'Completed', tone: 'sky' },
  archived: { label: 'Archived', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  closed: { label: 'Closed', tone: 'neutral' },
};

function normalizeStatusKey(raw) {
  if (!raw) return 'draft';
  const s = String(raw).toLowerCase().trim().replace(/\s+/g, '_').replace(/-/g, '_');
  // common aliases from backend
  if (['submit', 'submission'].includes(s)) return 'submitted';
  if (['review', 'reviewing'].includes(s)) return 'under_review';
  if (['approve', 'accepted'].includes(s)) return 'approved';
  if (['waiting', 'awaiting', 'waiting_members'].includes(s)) return 'awaiting_members';
  if (['change_requested', 'changes', 'revision'].includes(s)) return 'changes_requested';
  if (STATUS_CONFIG[s]) return s;
  return s;
}

const STAGE_LABELS = {
  ideation: 'Ideation',
  planning: 'Planning',
  development: 'Development',
  review: 'Review',
  deployment: 'Deployment',
  maintenance: 'Maintenance',
};

function getProjectFromResponse(response) {
  if (!response) return null;
  if (response.project) return response.project;
  if (response.data?.project) return response.data.project;
  if (response.data && !Array.isArray(response.data)) {
    return response.data;
  }
  return response;
}

function normalizeMember(member, index = 0) {
  const profile = member?.profile || member?.user || member?.student || {};

  return {
    id:
      member?.user_id ||
      member?.student_id ||
      member?.id ||
      profile?.id ||
      `member-${index}`,
    name:
      member?.name ||
      member?.full_name ||
      profile?.full_name ||
      profile?.name ||
      profile?.username ||
      member?.username ||
      'Team member',
    email: member?.email || profile?.email || '',
    registration: member?.registration_number || profile?.registration_number,
    roll: member?.roll_number || profile?.roll_number,
    branch: member?.branch || member?.department?.name || (typeof member?.department === 'string' ? member.department : null) || profile?.branch || profile?.department?.name,
    semester: member?.semester ?? profile?.semester,
    session: member?.session || profile?.session,
    academicYear: member?.academic_year || profile?.academic_year,
    responsibility: member?.responsibility || profile?.responsibility,
    joinedAt: member?.joined_at || member?.accepted_at || member?.created_at,
    isOwner: member?.is_owner === true,
    isSelf: member?.is_self === true || member?.is_me === true,
    role: member?.team_role || member?.role || member?.member_role || 'Member',
    avatar:
      member?.avatar_url ||
      member?.avatar ||
      profile?.avatar_url ||
      profile?.avatar ||
      '',
    isLeader:
      member?.is_leader === true ||
      member?.team_role === 'leader' || member?.role === 'leader' ||
      false,
  };
}

function projectOwnership(project) {
  const mode = String(project.ownership_mode || '').toLowerCase();
  if (['solo', 'personal'].includes(mode)) return 'solo';
  if (mode === 'team') return 'team';
  if (['team', 'team_only'].includes(project.visibility) || project.status === 'team_project') return 'team';
  if (project.status === 'personal') return 'solo';
  return null;
}
function OwnershipBadge({ project }) {
  const mode = projectOwnership(project);
  if (!mode) return null;
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold', mode === 'solo' ? 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300')}><Users size={13}/>{mode === 'solo' ? 'Personal Project' : 'Team Project'}</span>;
}
function normalizeProject(rawProject) {
  if (!rawProject) return null;

  const rawMembers =
    rawProject.members ||
    rawProject.project_members ||
    rawProject.team_members ||
    rawProject.team ||
    rawProject.students ||
    [];

  let members = Array.isArray(rawMembers)
    ? rawMembers.map(normalizeMember)
    : [];

  // If API only sends a count, keep empty list but preserve count below
  const memberCountHint =
    rawProject.member_count ??
    rawProject.members_count ??
    rawProject.team_size ??
    rawProject.total_members ??
    null;

  const leader =
    rawProject.leader ||
    rawProject.project_leader ||
    members.find((member) => member.isLeader) ||
    null;

  return {
    ...rawProject,
    ownership_mode: projectOwnership(rawProject),
    id: rawProject.id || rawProject.project_id,
    project_id: rawProject.project_id || rawProject.id,
    title:
      rawProject.title ||
      rawProject.project_title ||
      rawProject.name ||
      'Untitled project',
    description: rawProject.description || rawProject.short_description || rawProject.summary || '',
    code:
      rawProject.project_code ||
      rawProject.code ||
      rawProject.join_code ||
      '',
    status: normalizeStatusKey(
      (rawProject.status === 'personal' && projectOwnership(rawProject) === 'team' ? 'team_project' : rawProject.status) ||
        rawProject.project_status ||
        rawProject.workflow_status ||
        rawProject.approval_status ||
        'draft',
    ),
    project_type:
      rawProject.project_type ||
      rawProject.type ||
      rawProject.category ||
      'Academic project',
    stage: rawProject.stage || rawProject.current_stage || 'ideation',
    created_at: rawProject.created_at || rawProject.createdAt || null,
    updated_at: rawProject.updated_at || rawProject.updatedAt || null,
    start_date: rawProject.start_date || rawProject.startDate || null,
    end_date: rawProject.target_end_date || rawProject.end_date || rawProject.endDate || null,
    members,
    leader: leader ? (members.find(m => m === leader) || normalizeMember(leader)) : null,
    max_members:
      rawProject.max_members ||
      rawProject.max_team_size ||
      null,
    member_count:
      members.length > 0
        ? members.length
        : memberCountHint != null
          ? Number(memberCountHint) || 0
          : 0,
  };
}

function displayDate(value) {
  if (!value) return 'Not specified';

  try {
    return formatDate(value);
  } catch {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not specified';
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function StatusBadge({ status }) {
  const key = normalizeStatusKey(status);
  const config = STATUS_CONFIG[key] || {
    label: key.replace(/_/g, '').replace(/\b\w/g, (c) => c.toUpperCase()),
    tone: 'neutral',
  };

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium capitalize dark:border-white/10">
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', config.dot || 'bg-zinc-500')} />
      {config.label}
    </span>
  );
}

function Avatar({ name, src, size = 'md' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const initials = (name || 'U')
    .trim().split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-[11px]'
      : size === 'lg'
        ? 'h-16 w-16 text-lg'
        : 'h-10 w-10 text-xs';

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 font-semibold text-zinc-600 dark:border-white/10 dark:bg-white/[0.08] dark:text-zinc-300',
        sizeClass,
      )}
      title={name || 'Team member'}
    >
      {src && failedSrc !== src ? (
        <img
          src={src}
          alt={name || 'Team member'}
          className="h-full w-full object-cover"
          onError={(event) => {
            setFailedSrc(src);
          }}
        />
      ) : (
        initials
      )}
    </div>
  );
}

function MetaItem({ icon: Icon, label, value, tone = 'neutral' }) {
  return (
    <div className={cn('join-project-option min-w-0 border p-3 sm:p-4 transition-colors', panelSurface)}>
      <div className={cn('flex items-center gap-2 text-xs font-medium', muted)}>
        <span className={cn(iconBox, 'h-6 w-6', ICON[tone])}>
          <Icon size={13} />
        </span>
        <span>{label}</span>
      </div>
      <p className="mt-2 break-words text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {value || 'Not specified'}
      </p>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description, action, tone = 'violet' }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className={cn(iconBox, 'h-11 w-11', ICON[tone])}>
          <Icon size={19} />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            {title}
          </h2>
          {description && (
            <p className={cn('mt-1 text-sm leading-5', muted)}>{description}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

function MemberProfileCard({ member, showAcademic }) {
  const fields = [
    ['Registration no.', member.registration, Hash, 'violet'],
    ['Roll no.', member.roll, ShieldCheck, 'emerald'],
    ['Branch', member.branch, Layers, 'emerald'],
    ['Semester', member.semester, FileCode2, 'orange'],
    ['Session', member.session, CalendarDays, 'sky'],
    ['Academic year', member.academicYear, Layers, 'violet'],
  ];
  const [expanded, setExpanded] = useState(false);
  return (
    <article className={cn(card, 'join-member self-start p-4 sm:p-5')}>
      <div className="flex items-center gap-3">
        <Avatar name={member.name} src={member.avatar} size="lg" />
        <div className="min-w-0 flex-1">
          <p className={cn('text-[11px] font-semibold uppercase tracking-wide', muted)}>Team member</p>
          <h4 className="mt-1 break-words text-base font-bold text-zinc-950 dark:text-white">{member.name}</h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold', member.isLeader ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200')}>{member.isLeader ? <Crown size={12}/> : <Users size={12}/>} {member.isLeader ? 'Leader' : 'Member'}</span>
            {member.isOwner && <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">Owner</span>}
            {member.isSelf && <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">You</span>}
          </div>
        </div>
      </div>
      {member.responsibility && <p className={cn('mt-3 break-words text-sm', muted)}>{member.responsibility}</p>}
      {showAcademic && <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)} className="flex w-full items-center justify-between gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-3 text-left text-sm font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"><span className="flex items-center gap-2"><Layers size={15} className={ICON.violet}/>Academic details</span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" className={cn('shrink-0 transition-transform', expanded && 'rotate-180')}><path d="m6 9 6 6 6-6"/></svg></button>
        <div inert={!expanded} aria-hidden={!expanded} className="grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none" style={{gridTemplateRows: expanded ? '1fr' : '0fr'}}><div className="min-h-0 overflow-hidden"><dl className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
          {fields.map(([label, value, Glyph, tone]) => {
            const missing = value == null || String(value).trim() === '' || String(value).trim().toLowerCase() === 'not specified';
            return (
              <div key={label} className="flex items-start justify-between gap-3 py-3.5 text-sm leading-6">
                <dt className={cn('flex min-w-0 items-center gap-2.5', muted)}>
                  <Glyph size={17} className={cn('shrink-0', missing ? 'text-zinc-400 dark:text-zinc-500' : ICON[tone])} />
                  <span>{label}</span>
                </dt>
                <dd className={cn('min-w-0 break-words text-right', missing ? 'font-normal text-zinc-500 dark:text-zinc-400' : 'font-semibold text-zinc-900 dark:text-zinc-100')}>
                  {missing ? 'Not specified' : value}
                </dd>
              </div>
            );
          })}
        </dl></div></div>
      </div>}
      {member.joinedAt && <div className="mt-4 flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-800"><CalendarDays size={15} className={ICON.sky}/><span>Member since {displayDate(member.joinedAt)}</span></div>}
    </article>
  );
}

function ProjectPreviewCard({
  project,
  onJoin,
  onOpen,
  joining,
  isAlreadyMember,
  onReset,
}) {
  if (!project) return null;

  const members = project.members || [];
  const leader =
    project.leader || members.find((member) => member.isLeader) || null;

  const memberCount =
    members.length > 0
      ? members.length
      : project.member_count ?? 0;
  const stageLabel =
    STAGE_LABELS[project.stage] ||
    project.stage?.replaceAll('_', ' ') ||
    'Ideation';

  return (
    <div className={cn(card, 'join-preview min-w-0 overflow-hidden')}>
      <div className={cn('border-b p-4 sm:p-6', panelSurface)}>
        <div className="flex items-start justify-between gap-3">
          <div className={cn(iconBox, 'h-11 w-11', projectOwnership(project) === 'solo' ? ICON.violet : ICON.sky)}>
            <FolderKanban size={20} />
          </div>
          <div className="flex flex-wrap items-center gap-2"><OwnershipBadge project={project}/>{!['personal', 'team_project'].includes(project.status) && <StatusBadge status={project.status}/>}</div>
        </div>

        <div className="mt-5">
          <p className={cn('text-xs font-medium uppercase tracking-[0.12em]', muted)}>
            Project details
          </p>
          <h2 className="mt-2 break-words text-xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
            {project.title}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300">
              <Hash size={12} />
              {project.code || project.id}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300">
              <Layers size={12} />
              {project.project_type}
            </span>
          </div>
        </div>

        <p className={cn('mt-4 whitespace-pre-line break-words text-sm leading-6', muted)}>
          {project.description || 'No project description has been provided.'}
        </p>
      </div>

      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2.5 border-b border-zinc-100 p-3.5 sm:gap-4 sm:px-6 sm:py-4 dark:border-white/[0.06]">
        <MetaItem
          icon={Users}
          label="Team members"
          tone="emerald"
          value={
            project.max_members
              ? `${memberCount} / ${project.max_members}`
              : `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`
          }
        />
        <MetaItem
          icon={CalendarDays}
          label="Created on"
          tone="amber"
          value={displayDate(project.created_at)}
        />
      </div>

      <div className="space-y-4 p-3.5 sm:space-y-5 sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Project team
            </h3>
            <span className={cn('text-xs', muted)}>
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </span>
          </div>

          {members.length > 0 ? (
            <div className="join-member-grid mt-4">
              {members.map((member) => <MemberProfileCard key={`${project.id}-${member.id}`} member={member} showAcademic={isAlreadyMember} />)}
            </div>
          ) : <p className={cn('mt-3 rounded-[24px] border border-dashed border-zinc-200 p-4 text-sm dark:border-zinc-700', muted)}>Team member details are not available yet.</p>}
        </div>
        {leader && !members.some(member => member.id === leader.id) && <MemberProfileCard member={{...leader, isLeader:true}} showAcademic={isAlreadyMember} />}

        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2.5 sm:gap-4">
          <MetaItem icon={Layers} label="Current stage" tone="violet" value={stageLabel} />
          <MetaItem icon={CalendarDays} label="Start date" value={displayDate(project.start_date)} />
          <MetaItem icon={CalendarCheck} label="Deadline" tone="amber" value={displayDate(project.end_date)} />
        </div>

        {isAlreadyMember ? (
          <div className="join-project-option border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-500/20 dark:bg-zinc-800">
            <div className="flex items-start gap-3">
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-300">
                  You are already a member
                </p>
                <p className="mt-1 text-sm leading-5 text-zinc-700 dark:text-zinc-400">
                  This project is already associated with your account.
                </p>
                <button
                  type="button"
                  onClick={onOpen}
                  className={cn(primaryButton, 'mt-3')}
                >
                  <FolderOpen size={15} />
                  Go to Project
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 border-t border-zinc-100 pt-4 dark:border-white/[0.06] sm:flex-row">
            <button
              type="button"
              onClick={onReset}
              className={cn(secondaryButton, 'min-h-11 w-full')}
            >
              <RotateCcw size={15} />
              Reset
            </button>
            <button
              type="button"
              onClick={onJoin}
              disabled={joining || project.ownership_mode === 'solo' || project.visibility === 'private'}
              className={cn(primaryButton, 'min-h-11 w-full')}
            >
              {joining ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Join Project
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ProjectSkeleton() {
  return (
    <div className={cn(card, 'animate-pulse overflow-hidden')}>
      <div className="space-y-4 border-b border-zinc-100 p-5 dark:border-white/[0.06] sm:p-6">
        <div className="h-11 w-11 rounded-xl bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-3 w-28 rounded bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-6 w-3/4 rounded bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-4 w-full rounded bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-4 w-2/3 rounded bg-zinc-100 dark:bg-white/[0.08]" />
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="h-4 w-32 rounded bg-zinc-100 dark:bg-white/[0.08]" />
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-zinc-100 dark:bg-white/[0.08]" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/2 rounded bg-zinc-100 dark:bg-white/[0.08]" />
              <div className="h-3 w-1/3 rounded bg-zinc-100 dark:bg-white/[0.08]" />
            </div>
          </div>
        ))}
        <div className="h-11 rounded-xl bg-zinc-100 dark:bg-white/[0.08]" />
      </div>
    </div>
  );
}

function RecentProjectRow({ project }) {
  return (
    <div className={cn(card, 'flex flex-col gap-3 p-3.5 focus-within:ring-2 focus-within:ring-zinc-500/25 sm:flex-row sm:items-center sm:justify-between sm:p-4')}>
      <div className="flex min-w-0 items-center gap-3">
        <div className={cn(iconBox, 'h-10 w-10', ICON.sky)}>
          <FolderOpen size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
            {project.title}
          </p>
          <div className={cn('mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs', muted)}>
            <span className="inline-flex items-center gap-1">
              <Hash size={12} className={ICON.sky} />
              {project.code || project.id}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users size={12} className={ICON.emerald} />
              {project.member_count ?? (project.members || []).length} members
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 pl-[52px] sm:pl-0">
        <div className="flex flex-wrap items-center gap-2"><OwnershipBadge project={project}/>{!['personal', 'team_project'].includes(project.status) && <StatusBadge status={project.status}/>}</div>
        <Link
          to={`/app/projects/${project.id}`}
          className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}
        >
          <Eye size={14} className={ICON.sky} />
          View
          <ArrowUpRight size={13} />
        </Link>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

export default function JoinProjectPage() {
  const pageRef = useRef(null);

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

  useLayoutEffect(() => {
    const page = pageRef.current;
    const breadcrumb = page?.querySelector('.student-breadcrumb');
    if (!page || !breadcrumb) return;
    const update = () => {
      const top = parseFloat(window.getComputedStyle(breadcrumb).top) || 0;
      const height = breadcrumb.getBoundingClientRect().height;
      page.style.setProperty('--join-sticky-offset', `${Math.ceil(top + height + 16)}px`);
    };
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(breadcrumb);
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
      page.style.removeProperty('--join-sticky-offset');
    };
  }, []);

  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [looking, setLooking] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [refreshing, setRefreshing] = useState(false);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.listProjects(),
    retry: 1,
  });

  const allProjects = useMemo(() => {
    const response = projectsQuery.data;
    let list = [];
    if (Array.isArray(response)) list = response;
    else if (Array.isArray(response?.projects)) list = response.projects;
    else if (Array.isArray(response?.data?.projects)) list = response.data.projects;
    else if (Array.isArray(response?.data)) list = response.data;
    else if (Array.isArray(response?.items)) list = response.items;
    else if (Array.isArray(response?.data?.items)) list = response.data.items;
    else if (Array.isArray(response?.results)) list = response.results;

    return list.map(normalizeProject).filter(Boolean);
  }, [projectsQuery.data]);

  const recentProjects = allProjects.slice(0, 4);

  const isAlreadyMember = useMemo(() => {
    if (!preview) return false;
    if (preview.already_member === true) return true;

    return allProjects.some((project) => {
      const sameId =
        String(project.id) === String(preview.id) ||
        String(project.project_id) === String(preview.project_id);

      const sameCode =
        project.code &&
        preview.code &&
        project.code.toLowerCase() === preview.code.toLowerCase();

      return Boolean(sameId || sameCode);
    });
  }, [preview, allProjects]);

  const onCodeChange = (event) => {
    const value = event.target.value.replace(/\s/g, '').slice(0, 80);
    setCode(value);
    setLookupError('');
    setPreview(null);
  };

  const lookup = async (event) => {
    event?.preventDefault();

    const searchCode = code.trim().toUpperCase();

    if (!searchCode) {
      setLookupError('Please enter a Project ID to continue.');
      return;
    }

    setLooking(true);
    setLookupError('');
    setPreview(null);

    try {
      let response;

      if (typeof api.getProjectByCode === 'function') {
        response = await api.getProjectByCode(searchCode);
      } else {
        throw new Error(
          'Project code lookup is not configured. Add getProjectByCode to api.js.',
        );
      }

      const project = normalizeProject(getProjectFromResponse(response));

      if (!project || (!project.id && !project.project_id && !project.code)) {
        throw new Error('No project was found with this Project ID.');
      }

      if (project.ownership_mode === 'solo' && !project.already_member) {
        setLookupError('This is a solo project and cannot be joined.');
        return;
      }
      setPreview(project);
    } catch (error) {
      setLookupError(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to find this project. Check the Project ID and try again.',
      );
    } finally {
      setLooking(false);
    }
  };

  const refresh = async () => {
    if (refreshing || looking || loading) return;
    setRefreshing(true);

    try {
      const results = await Promise.allSettled([
        projectsQuery.refetch({ throwOnError: true, cancelRefetch: false }),
        ...(preview ? [lookup()] : []),
      ]);

      if (results[0].status === 'rejected') {
        toast.error('Could not refresh your projects.');
      }
    } finally {
      setRefreshing(false);
    }
  };

  const openProject = (project = preview) => {
    if (!project) return;

    const projectId = project.project_id || project.id;

    if (!projectId) {
      toast.error('Project ID is missing. Cannot open the workspace.');
      return;
    }

    navigate(`/app/projects/${encodeURIComponent(projectId)}`);
  };

  const join = async () => {
  if (!preview || loading) return;

  if (isAlreadyMember) {
    openProject();
    return;
  }

  if (preview.ownership_mode === 'solo' || preview.visibility === 'private') {
    toast.error('This project cannot be joined.');
    return;
  }
  setLoading(true);

  try {
    const projectCode = preview.code || code.trim();

    if (typeof api.joinByCode !== 'function') {
      throw new Error(
        'joinByCode API is missing from api.js.',
      );
    }

    const response = await api.joinByCode(projectCode);

    toast.success(
      response?.message ||
        response?.data?.message ||
        'Your request to join the project was submitted.',
    );

    await projectsQuery.refetch();

    openProject(preview);
  } catch (error) {
    toast.error(
      error?.response?.data?.message ||
        error?.message ||
        'Unable to join this project. Please try again.',
    );
  } finally {
    setLoading(false);
  }
};

  const reset = () => {
    setCode('');
    setPreview(null);
    setLookupError('');
    setLooking(false);
    setLoading(false);
  };

  return (
    <div ref={pageRef} className="join-project-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderOpen },
            { label: 'Join a project', icon: Hash },
          ]}
        />
      </div>

      <section className={cn(card, 'p-3.5 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <span className={cn(iconBox, 'h-11 w-11 rounded-full sm:h-14 sm:w-14', ICON.violet)}>
              <UserPlus aria-hidden="true" size={23} />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">Join a Project</h1>
              <p className={cn('mt-1 max-w-2xl text-sm leading-6', muted)}>
                Enter your Project ID to review the project and its team before joining.
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing || looking || loading}
              aria-busy={refreshing}
              className={cn(secondaryButton, 'min-w-0')}
            >
              <RefreshCw aria-hidden="true" size={15} className={refreshing ? 'shrink-0 motion-safe:animate-spin' : 'shrink-0'} />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
            <Link to="/app/projects" className={cn(secondaryButton, 'min-w-0')}>
              <FolderOpen aria-hidden="true" size={16} className="shrink-0" />
              My projects
            </Link>
            <Link to="/app/projects/new" className={cn(primaryButton, 'col-span-2')}>
              <Plus aria-hidden="true" size={16} />
              Create project
            </Link>
          </div>
        </div>
      </section>

      <div className="join-project-layout grid min-w-0 items-start gap-4 sm:gap-5">
        {/* Lookup form */}
        <section className={cn(card, 'join-project-lookup min-w-0 overflow-hidden')}>
          <div className={cn('border-b p-3.5 sm:p-6', panelSurface)}>
            <SectionHeading
              icon={KeyRound}
              title="Find your project"
              description="Use the Project ID shared by your project leader."
              tone="violet"
            />
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <form onSubmit={lookup} className="space-y-4">
              <div>
                <label
                  htmlFor="project-code"
                  className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Project ID
                </label>

                <div className="relative">
                  <Hash
                    size={17}
                    className={cn(
                      'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2',
                      ICON.sky,
                    )}
                  />
                  <input
                    id="project-code"
                    name="project-code"
                    type="text"
                    value={code}
                    onChange={onCodeChange}
                    placeholder="Enter your Project ID"
                    autoComplete="off"
                    disabled={refreshing || looking || loading}
                    className={cn(
                      fieldClass,
                      lookupError &&
                        'border-zinc-300 dark:border-zinc-500/50',
                    )}
                  />
                </div>

                {lookupError && (
                  <div className="mt-3 flex items-start gap-2 join-project-option border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-500/20 dark:bg-zinc-800">
                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
                    />
                    <p className="text-sm leading-5 text-zinc-700 dark:text-zinc-300">
                      {lookupError}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
                <button
                  type="submit"
                  disabled={refreshing || looking || loading || !code.trim()}
                  className={cn(primaryButton, 'min-h-11 w-full')}
                >
                  {looking ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Searching project...
                    </>
                  ) : (
                    <>
                      <Search size={16} />
                      Find project
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={refreshing || looking || loading}
                  onClick={reset}
                  className={cn(secondaryButton, 'min-h-11')}
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>
            </form>

            <div className={cn('join-project-panel border p-3 sm:p-4', panelSurface)}>
              <div className="flex items-start gap-3">
                <span className={cn(iconBox, 'h-9 w-9', ICON.sky)}>
                  <Info size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    Where can I find the Project ID?
                  </p>
                  <p className={cn('mt-1 text-sm leading-5', muted)}>
                    Ask your project leader to share the Project ID with you.
                    Enter it above to view the project before joining.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={cn(iconBox, 'h-9 w-9 rounded-full', ICON.sky)}>
                  <Eye size={17} />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Review project details
                  </p>
                  <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                    Check the title, status, and team before joining.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className={cn(iconBox, 'h-9 w-9', ICON.emerald)}>
                  <ShieldCheck size={17} />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Verify the right project
                  </p>
                  <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                    Confirm the project details before submitting your request.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className={cn(iconBox, 'h-9 w-9', ICON.violet)}>
                  <Users size={17} />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Collaborate with your team
                  </p>
                  <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                    Access your project workspace after joining successfully.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Preview */}
        <section className="join-project-preview min-w-0">
          {looking ? (
            <ProjectSkeleton />
          ) : preview ? (
            <ProjectPreviewCard
              project={preview}
              onJoin={join}
              onOpen={() => openProject(preview)}
              joining={loading}
              isAlreadyMember={isAlreadyMember}
              onReset={reset}
            />
          ) : (
            <div
              className={cn(
                card,
                panelSurface,
                'flex min-h-56 flex-col items-center justify-center border-dashed px-4 py-7 text-center sm:min-h-[360px] sm:px-6 sm:py-12',
              )}
            >
              <div className={cn(iconBox, 'h-16 w-16 rounded-2xl', ICON.violet)}>
                <FileCode2 size={28} />
              </div>
              <h2 className="mt-5 text-lg font-semibold text-zinc-900 dark:text-white">
                Project preview
              </h2>
              <p className={cn('mt-2 max-w-sm text-sm leading-6', muted)}>
                Your project details will appear here after you enter a valid
                Project ID and search.
              </p>
              <div className="mt-6 flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400">
                <CircleHelp size={14} />
                Waiting for a Project ID
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Recent projects */}
      <section className={cn(card, 'min-w-0 overflow-hidden')}>
        <div className={cn('flex flex-col gap-3 border-b p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-6', panelSurface)}>
          <SectionHeading
            icon={Clock3}
            title="Your recent projects"
            description="Projects already associated with your account."
            tone="amber"
          />
          <Link to="/app/projects" className={cn(secondaryButton, 'shrink-0')}>
            View all
            <ArrowRight size={15} />
          </Link>
        </div>

        {projectsQuery.isLoading ? (
          <div className="space-y-4 p-5 sm:p-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex animate-pulse items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-white/[0.08]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-zinc-100 dark:bg-white/[0.08]" />
                  <div className="h-3 w-1/2 rounded bg-zinc-100 dark:bg-white/[0.08]" />
                </div>
              </div>
            ))}
          </div>
        ) : recentProjects.length > 0 ? (
          <div className="grid gap-3 p-3.5 sm:gap-4 sm:p-6">
            {recentProjects.map((project) => (
              <RecentProjectRow
                key={project.id || project.project_id || project.code}
                project={project}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-10 text-center sm:px-6">
            <div className={cn(iconBox, 'h-12 w-12', ICON.neutral)}>
              <FolderOpen size={22} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-white">
              No projects found
            </h3>
            <p className={cn('mt-1 max-w-sm text-sm leading-5', muted)}>
              Your existing projects will appear here when they are available.
            </p>
            <Link to="/app/projects/new" className={cn(primaryButton, 'mt-4')}>
              <Plus size={15} />
              Create a project
            </Link>
          </div>
        )}
      </section>

      <footer className={cn(card, 'flex justify-end p-3.5 sm:p-4')}>
        <Link to="/app/projects" className={cn(secondaryButton, 'w-full sm:w-auto')}>
          <ArrowLeft aria-hidden="true" size={16} />
          Back to My Projects
        </Link>
      </footer>
    </div>
  );
}