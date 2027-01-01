import ResearchFlowChat from '../ai/ResearchFlowChat.jsx';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation, matchPath } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';

import { useAuth } from '../../features/auth/AuthContext';
import { useTheme } from '../../lib/ThemeContext';
import { api } from '../../lib/api';
import { useProjectJoinRequestsQuery } from '../../lib/projectJoinRequests';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';
import RunningRabbit from '../../components/ui/RunningRabbit';

export function WorkspaceLoading({ label = "Loading Research Flow Workspace..." } = {}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] grid min-h-[100dvh] w-full place-items-center bg-white px-5 dark:bg-[#09090b]"
    >
      <div className="relative grid h-24 w-24 place-items-center rounded-full">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-zinc-200/80 dark:border-zinc-800"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#3159d4] border-r-blue-400 motion-safe:animate-spin dark:border-t-blue-400 dark:border-r-blue-300"
        />
        <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-white">
          <img
            src="/researchFlow3.png"
            alt=""
            className="h-full w-full rounded-full object-contain"
            draggable={false}
          />
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
};

/* -------------------------------------------------------
   Brand Icon + Image Container (no border/ring)
------------------------------------------------------- */

function OriginalBrandIcon({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={`${BRAND.name} logo`} className="h-full w-full">
      <rect width="48" height="48" rx="24" fill="#000" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#e4e4e7" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a1a1aa" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BrandLogo({ size = 38, src = BRAND.logoUrl, className }) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => setImgFailed(false), [src]);
  const showImage = Boolean(src) && !imgFailed;
  return (
    <div
      style={{ width: size, height: size }}
      className={cn('relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white', className)}
    >
      {showImage ? (
        <img src={src} alt={BRAND.name} onError={() => setImgFailed(true)} className="h-full w-full object-contain" />
      ) : (
        <OriginalBrandIcon size={size} />
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Solid Icons
------------------------------------------------------- */

/* Shared ResearchFlow PNG silhouettes.
   Use one crisp inherited color in both themes; no double image or icon well.
   Original SVG remains available while the PNG loads or if it fails. */
const WORKSPACE_ICON_BASE = '/researchFlowIcons';

function WorkspaceGlyph({ file, size = 20, className, children }) {
  const [ready, setReady] = useState(false);
  const src = `${WORKSPACE_ICON_BASE}/${file}`;
  return (
    <span
      aria-hidden="true"
      data-ready={ready ? 'true' : 'false'}
      data-icon={file}
      className={cn('rf-workspace-glyph inline-grid shrink-0 align-middle', className)}
      style={{ width: size, height: size, '--rf-workspace-icon-url': `url("${src}")` }}
    >
      <img
        alt="" src={src} width={size} height={size} decoding="async"
        draggable={false} className="rf-workspace-glyph-source"
        onLoad={() => setReady(true)} onError={() => setReady(false)}
      />
      {ready ? (
        <span className="rf-workspace-glyph-mask" />
      ) : (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"
          focusable="false" className="rf-workspace-glyph-fallback">
          {children}
        </svg>
      )}
    </span>
  );
}

function SolidOverviewIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-dashboard.png" size={size} className={className}>
      <path d="M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z" />
    </WorkspaceGlyph>
  );
}
function SolidProjectsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-projects.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidProjectNewIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-project-new.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z" />
    </WorkspaceGlyph>
  );
}
function SolidGroupsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-users.png" size={size} className={className}>
      <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
    </WorkspaceGlyph>
  );
}
function SolidKeyIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-key.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M14.75 2.75a6.5 6.5 0 0 0-6.1 8.74l-5.54 5.54a1.3 1.3 0 0 0-.36.91V20c0 .72.58 1.3 1.3 1.3h2.45a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.2a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.16c.34 0 .67-.14.91-.38l.54-.54a6.5 6.5 0 1 0 1.84-12.63Zm1.65 4.4a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3Z" />
    </WorkspaceGlyph>
  );
}
function SolidIdeasIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-project-ideas.png" size={size} className={className}>
      <path d="M12 2a7 7 0 0 0-4.38 12.46c.64.52 1.11 1.21 1.28 2.04h6.2c.17-.83.64-1.52 1.28-2.04A7 7 0 0 0 12 2ZM9 18h6a1.05 1.05 0 0 1 0 2.1H9A1.05 1.05 0 1 1 9 18Zm1.4 3.1h3.2a.8.8 0 0 1 0 1.6h-3.2a.8.8 0 0 1 0-1.6Z" />
    </WorkspaceGlyph>
  );
}
function SolidTasksIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-tasks.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" />
    </WorkspaceGlyph>
  );
}
function SolidVideoIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-video.png" size={size} className={className}>
      <path d="M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z" />
    </WorkspaceGlyph>
  );
}
function SolidInvitationIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-invitation.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z" />
    </WorkspaceGlyph>
  );
}
function SolidBellIcon({ size = 21, className }) {
  return (
    <WorkspaceGlyph file="rf-bell.png" size={size} className={className}>
      <path d="M12 2a1.1 1.1 0 0 1 1.1 1.1v.58a6.85 6.85 0 0 1 5.75 6.75v3.52l1.34 2.02A1.35 1.35 0 0 1 19.06 18H4.94a1.35 1.35 0 0 1-1.13-2.03l1.34-2.02v-3.52a6.85 6.85 0 0 1 5.75-6.75V3.1A1.1 1.1 0 0 1 12 2ZM9.1 19.45a2.95 2.95 0 0 0 5.8 0H9.1Z" />
    </WorkspaceGlyph>
  );
}
function SolidProfileIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-user.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 6.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Zm-5.4 10.6a7.72 7.72 0 0 0 10.8 0 6.2 6.2 0 0 0-10.8 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidSettingsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-settings.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.25 2.4a1.85 1.85 0 0 1 3.5 0l.37 1.14c.28.1.55.21.81.34l1.08-.55a1.85 1.85 0 0 1 2.46.8l.88 1.52a1.85 1.85 0 0 1-.54 2.54l-.98.7c.03.29.05.59.05.89s-.02.6-.05.89l.98.7a1.85 1.85 0 0 1 .54 2.54l-.88 1.52a1.85 1.85 0 0 1-2.46.8l-1.08-.55c-.26.13-.53.24-.81.34l-.37 1.14a1.85 1.85 0 0 1-3.5 0l-.37-1.14a7.3 7.3 0 0 1-.81-.34l-1.08.55a1.85 1.85 0 0 1-2.46-.8l-.88-1.52a1.85 1.85 0 0 1 .54-2.54l.98-.7A7.2 7.2 0 0 1 6.12 12c0-.3.02-.6.05-.89l-.98-.7a1.85 1.85 0 0 1-.54-2.54l.88-1.52a1.85 1.85 0 0 1 2.46-.8l1.08.55c.26-.13.53-.24.81-.34l.37-1.14ZM12 8.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidCreditCardIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-credit-card.png" size={size} className={className}>
      <path d="M2.25 6.75A2.75 2.75 0 0 1 5 4h14a2.75 2.75 0 0 1 2.75 2.75v10.5A2.75 2.75 0 0 1 19 20H5a2.75 2.75 0 0 1-2.75-2.75V6.75Zm2.5-.55a.55.55 0 0 0-.55.55V7.5h15.6v-.75a.55.55 0 0 0-.55-.55H4.75ZM4.2 9.7v1.55h15.6V9.7H4.2Zm2.3 4.05a1.1 1.1 0 0 0 0 2.2h4.5a1.1 1.1 0 1 0 0-2.2H6.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidSunIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-sun.png" size={size} className={className}>
      <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1.75a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0V2.85A1.1 1.1 0 0 1 12 1.75Zm0 16.7a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0v-1.55a1.1 1.1 0 0 1 1.1-1.1ZM4.75 4.75a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56Zm11.84 11.84a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56ZM1.75 12a1.1 1.1 0 0 1 1.1-1.1H4.4a1.1 1.1 0 1 1 0 2.2H2.85A1.1 1.1 0 0 1 1.75 12Zm16.7 0a1.1 1.1 0 0 1 1.1-1.1h1.55a1.1 1.1 0 1 1 0 2.2h-1.55a1.1 1.1 0 0 1-1.1-1.1ZM4.75 19.25a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0ZM16.59 7.41a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidMoonIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-moon.png" size={size} className={className}>
      <path d="M11.63 2.55a.9.9 0 0 1 .98 1.02 7.45 7.45 0 0 0 8.82 8.82.9.9 0 0 1 1.02.98A9.75 9.75 0 1 1 11.63 2.55Z" />
    </WorkspaceGlyph>
  );
}
function SolidLogoutIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-logout.png" size={size} className={className}>
      <path d="M5.75 3.25A2.75 2.75 0 0 0 3 6v12a2.75 2.75 0 0 0 2.75 2.75h5.5a1.1 1.1 0 1 0 0-2.2h-5.5a.55.55 0 0 1-.55-.55V6c0-.3.25-.55.55-.55h5.5a1.1 1.1 0 1 0 0-2.2h-5.5Zm10.42 4.17a1.1 1.1 0 0 1 1.56 0l3.48 3.48a1.55 1.55 0 0 1 0 2.2l-3.48 3.48a1.1 1.1 0 1 1-1.56-1.56l1.6-1.6H10.5a1.1 1.1 0 1 1 0-2.2h7.27l-1.6-1.6a1.1 1.1 0 0 1 0-1.56Z" />
    </WorkspaceGlyph>
  );
}
// Shared soft-danger action for both the full sidebar and account popover.
function LogoutButton({ onClick, pending, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-busy={pending}
      aria-label={pending ? 'Logging out' : 'Logout'}
      className={cn(
        'relative z-10 inline-flex min-h-10 w-full touch-manipulation items-center justify-center gap-2 rounded-full border-0 bg-rose-50 px-3 text-[13px] font-semibold text-rose-700 shadow-none transition-colors duration-150 hover:bg-rose-100/80 active:bg-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-wait disabled:opacity-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/15 dark:active:bg-rose-500/20 motion-reduce:transition-none',
        className,
      )}
    >
      <span className="inline-flex shrink-0 items-center justify-center text-rose-500 dark:text-rose-400">
        {pending ? <RunningRabbit size={23} running={true} eyeColor="var(--rf-logout-eye, #fff1f2)" className="[--rf-logout-eye:#fff1f2] dark:[--rf-logout-eye:#2a1821]" /> : <SolidLogoutIcon size={17} />}
      </span>
      <span className="min-w-0 truncate">
        {pending ? 'Logging out...' : 'Logout'}
      </span>
    </button>
  );
}
function SolidMenuIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-menu.png" size={size} className={className}>
      <rect x="3" y="4.75" width="18" height="2.6" rx="1.3" />
      <rect x="3" y="10.7" width="14" height="2.6" rx="1.3" />
      <rect x="3" y="16.65" width="18" height="2.6" rx="1.3" />
    </WorkspaceGlyph>
  );
}
function SolidCloseIcon({ size = 19, className }) {
  return (
    <WorkspaceGlyph file="rf-close.png" size={size} className={className}>
      <path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" />
    </WorkspaceGlyph>
  );
}
function SolidSidebarCollapseIcon({ size = 18, className }) {
  return (
    <WorkspaceGlyph file="rf-sidebar-collapse.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.5 2.5 0 0 0 2.5 6v12A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V6A2.5 2.5 0 0 0 19 3.5H5ZM9 6v12h10a.5.5 0 0 0 .5-.5v-11A.5.5 0 0 0 19 6H9Zm6.78 3.47a.85.85 0 0 1 0 1.2L14.45 12l1.33 1.33a.85.85 0 1 1-1.2 1.2l-1.93-1.93a.85.85 0 0 1 0-1.2l1.93-1.93a.85.85 0 0 1 1.2 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidSidebarExpandIcon({ size = 18, className }) {
  return (
    <WorkspaceGlyph file="rf-sidebar-expand.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.5 2.5 0 0 0 2.5 6v12A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V6A2.5 2.5 0 0 0 19 3.5H5ZM9 6v12h10a.5.5 0 0 0 .5-.5v-11A.5.5 0 0 0 19 6H9Zm3.47 3.47a.85.85 0 0 1 1.2 0l1.93 1.93a.85.85 0 0 1 0 1.2l-1.93 1.93a.85.85 0 1 1-1.2-1.2L13.8 12l-1.33-1.33a.85.85 0 0 1 0-1.2Z" />
    </WorkspaceGlyph>
  );
}
function SolidSearchIcon({ size = 19, className }) {
  return (
    <WorkspaceGlyph file="rf-search.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidChevronRightIcon({ size = 15, className }) {
  return (
    <WorkspaceGlyph file="rf-chevron-right.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M9.47 6.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06L14.19 12 9.47 7.28a.75.75 0 0 1 0-1.06Z" />
    </WorkspaceGlyph>
  );
}

/* -------------------------------------------------------
   Navigation Configuration
------------------------------------------------------- */

const PRIMARY_NAV = [
  { to: '/app/dashboard', label: 'Overview', icon: SolidOverviewIcon, keywords: 'home dashboard summary' },
  { to: '/app/projects', label: 'My Projects', icon: SolidProjectsIcon, keywords: 'repos repositories work' },
  { to: '/app/groups', label: 'My Groups', icon: SolidGroupsIcon, keywords: 'team squad members' },
  { to: '/app/tasks', label: 'My Tasks', icon: SolidTasksIcon, keywords: 'todos deadlines assignments' },
];
const SECONDARY_NAV = [
  { to: '/app/ideas', label: 'Ideas Library', icon: SolidIdeasIcon, keywords: 'topics research inspiration' },
  { to: '/app/meetings', label: 'Meeting Room', icon: SolidVideoIcon, keywords: 'call video conference' },
  { to: '/app/invitations', label: 'Invitations', icon: SolidInvitationIcon, keywords: 'invites requests join' },
  { to: '/app/notifications', label: 'Notifications', icon: SolidBellIcon, keywords: 'alerts updates activity' },
];
const QUICK_NAV = [
  { to: '/app/projects/new', label: 'New Project', icon: SolidProjectNewIcon, keywords: 'create add project' },
  { to: '/app/projects/join', label: 'Join by ID', icon: SolidKeyIcon, keywords: 'code invite token' },
];
const ACCOUNT_NAV = [
  { to: '/app/profile', label: 'Profile', icon: SolidProfileIcon, keywords: 'student details bio links' },
  { to: '/app/billing', label: 'Billing', icon: SolidCreditCardIcon, keywords: 'plan subscription payment invoices' },
  { to: '/app/settings', label: 'Settings', icon: SolidSettingsIcon, keywords: 'account preferences' },
];
const MOBILE_BOTTOM_TABS = [
  { to: '/app/dashboard', label: 'Overview', icon: SolidOverviewIcon, end: true },
  { to: '/app/projects', label: 'Projects', icon: SolidProjectsIcon, end: true },
  { to: '/app/tasks', label: 'Tasks', icon: SolidTasksIcon, end: false },
  { to: '/app/profile', label: 'Profile', icon: SolidProfileIcon, end: false },
];
const ALL_NAV_ITEMS = [...PRIMARY_NAV, ...SECONDARY_NAV, ...QUICK_NAV, ...ACCOUNT_NAV];

const WIDTH_KEY = 'rf-sidebar-width';
const COLLAPSE_KEY = 'rf-sidebar-collapsed';
const SIDEBAR_ICON = 76;
const SIDEBAR_ICON_SNAP = 140;
const SIDEBAR_MIN_EXPANDED = 224;
const SIDEBAR_MAX = 350;
const SIDEBAR_DEFAULT = 264;
function clampDragWidth(n) {
  return Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_ICON, Math.round(n)));
}

/* -------------------------------------------------------
   NavSection
------------------------------------------------------- */

function SidebarHoverNavigation({ children, className, label = 'Workspace navigation' }) {
  const navRef = useRef(null);
  const targetRef = useRef(null);
  const location = useLocation();
  const [pill, setPill] = useState({ x: 0, y: 0, width: 0, height: 0, visible: false });
  const hide = useCallback(() => {
    targetRef.current = null;
    setPill((prev) => ({ ...prev, visible: false }));
  }, []);
  const measure = useCallback(
    (target) => {
      const nav = navRef.current;
      if (!nav || !target || !nav.contains(target) || target.classList.contains('rf-nav-selected') || target.disabled) {
        hide();
        return;
      }
      const rect = target.getBoundingClientRect();
      const base = nav.getBoundingClientRect();
      targetRef.current = target;
      setPill({
        x: rect.left - base.left - nav.clientLeft + nav.scrollLeft,
        y: rect.top - base.top - nav.clientTop + nav.scrollTop,
        width: rect.width,
        height: rect.height,
        visible: true,
      });
    },
    [hide],
  );
  useLayoutEffect(() => {
    hide();
  }, [location.pathname, hide]);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (targetRef.current) measure(targetRef.current);
    });
    observer.observe(nav);
    return () => observer.disconnect();
  }, [measure]);
  return (
    <nav
      ref={navRef}
      aria-label={label}
      className={cn('relative isolate', className)}
      onPointerOver={(event) => {
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
        const target = event.target.closest?.('[data-rf-sidebar-item]');
        if (target && target !== targetRef.current) measure(target);
      }}
      onPointerLeave={hide}
      onFocus={(event) => {
        const target = event.target.closest?.('[data-rf-sidebar-item]');
        if (target && target.matches(':focus-visible')) measure(target);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide();
      }}
      onClick={hide}
    >
      <span
        aria-hidden="true"
        className="rf-sidebar-hover-pill"
        style={{
          width: pill.width,
          height: pill.height,
          transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`,
          opacity: pill.visible ? 1 : 0,
        }}
      />
      {children}
    </nav>
  );
}

// One badge style for all navigation surfaces. Never depends on the active
// route's icon color, and never shows a zero badge.
function CountBadge({ count, className, label }) {
  if (!(count > 0)) return null;
  return (
    <span
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(
        'pointer-events-none inline-flex h-5 min-w-5 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-red-600 text-[10px] font-bold tabular-nums leading-none text-white dark:bg-red-600 dark:text-white',
        count < 100 ? 'w-5' : 'px-1.5',
        className,
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

function getPendingInvitations(items, now = Date.now()) {
  return items.filter((item) => {
    if (String(item?.status || '').trim().toLowerCase() !== 'pending' || item.is_expired) return false;
    const expiry = Date.parse(item.expires_at || '');
    return !Number.isFinite(expiry) || expiry > now;
  });
}

// Same task states and response shape as MyTasksPage.
function getTaskCounts(payload) {
  const tasks = Array.isArray(payload?.tasks) ? payload.tasks : Array.isArray(payload) ? payload : [];
  const valid = tasks.filter(task => task && typeof task === 'object');
  const total = valid.length;
  const closed = new Set(['completed', 'complete', 'done', 'cancelled', 'canceled', 'archived']);
  const active = valid.filter(task => !closed.has(String(task.status || 'todo').trim().toLowerCase().replace(/[\s-]+/g, '_'))).length;
  return { total, active };
}

function getTaskNoticeIds(notifications) {
  return new Set(notifications.filter(item => item?.id && (
    String(item.type || '').toLowerCase().startsWith('task_') ||
    String(item.metadata?.event || '').toLowerCase().startsWith('task_')
  )).map(item => String(item.id)));
}

function getNavCount(to, unreadCount, pendingInvitationCount, taskCount = 0) {
  if (to === '/app/notifications') return unreadCount;
  if (to === '/app/invitations') return pendingInvitationCount;
  if (to === '/app/tasks') return taskCount;
  return 0;
}

function NavSection({ title, items, iconOnly, onNavigate, unreadCount = 0, pendingInvitationCount = 0, taskCount = 0, totalTaskCount = 0 }) {
  return (
    <div className={cn('mb-4', iconOnly && 'mb-3')}>
      {title && !iconOnly ? (
        <p className="mb-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
          {title}
        </p>
      ) : null}
      {title && iconOnly ? <div className="mx-auto mb-2.5 h-px w-6 bg-zinc-200 dark:bg-zinc-800" /> : null}

      <ul className={cn('rf-nav-track space-y-1', iconOnly && 'flex flex-col items-center')}>
        {items.map(({ to, label, icon: Icon }) => {
          const count = getNavCount(to, unreadCount, pendingInvitationCount, taskCount);
          const countDescription = to === '/app/notifications' ? 'unread' : 'pending';
          const accessibleLabel = to === '/app/tasks'
            ? `${label}, ${taskCount} open of ${totalTaskCount} total`
            : count > 0 ? `${label}, ${count} ${countDescription}` : label;
          return (
            <li key={to} className={cn('min-w-0', iconOnly && 'flex w-full justify-center')}>
              <NavLink
                to={to}
                end={to === '/app/dashboard' || to === '/app/groups' || to === '/app/projects'}
                onClick={onNavigate}
                data-rf-sidebar-item
                title={iconOnly || to === '/app/tasks' ? accessibleLabel : undefined}
                aria-label={accessibleLabel}
                className={({ isActive }) =>
                  cn(
                    'group relative z-10 flex touch-manipulation items-center font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500',
                    iconOnly ? 'rf-nav-compact h-11 w-11 shrink-0 justify-center rounded-full' : 'min-h-[42px] w-full gap-2.5 rounded-full px-2.5 py-1.5 text-[13.5px]',
                    isActive
                      ? 'rf-nav-selected font-semibold text-[#3159d4] dark:text-blue-300'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'relative grid shrink-0 place-items-center text-current',
                        iconOnly ? 'h-8 w-8' : 'h-7 w-7',
                      )}
                    >
                      <Icon size={iconOnly ? 22 : 20} />
                      {iconOnly && <CountBadge count={count} className="absolute -right-1.5 -top-1.5 z-10 h-[18px] min-w-[18px] px-1 text-[9px] ring-2 ring-white dark:ring-[#0e0e11]" />}
                    </span>
                    {!iconOnly ? (
                      <>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        <CountBadge count={count} />
                      </>
                    ) : null}
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------
   Collapsed Profile Popover
------------------------------------------------------- */

function CollapsedProfileMenu({
  open,
  onClose,
  displayName,
  email,
  avatarUrl,
  initial,
  theme,
  onToggleTheme,
  onSignOut,
  isSigningOut,
  anchorRef,
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target)
      ) {
        onClose();
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={menuRef}
      role="dialog"
      aria-label="Account menu"
      className="rf-modal-enter fixed bottom-4 left-[86px] z-50 w-72 max-w-[calc(100vw-102px)] overflow-hidden rounded-[32px] border border-zinc-200/90 bg-white p-2 shadow-2xl shadow-zinc-900/15 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/60"
    >
      <div className="flex min-w-0 items-center gap-3 rounded-full border border-zinc-100 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black text-sm font-bold text-white dark:bg-white dark:text-black">
          {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : <span>{initial}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">{displayName}</p>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{email || 'Student Account'}</p>
        </div>
      </div>

      <SidebarHoverNavigation className="mt-1.5" label="Account actions">
        <ul className="rf-nav-track space-y-0.5">
          {[
            { to: '/app/profile', label: 'Profile', icon: <SolidProfileIcon size={17} /> },
            { to: '/app/billing', label: 'Billing', icon: <SolidCreditCardIcon size={17} /> },
            { to: '/app/settings', label: 'Settings', icon: <SolidSettingsIcon size={17} /> },
          ].map(({ to, label, icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                data-rf-sidebar-item
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'relative z-10 flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'rf-nav-selected text-[#3159d4] dark:text-blue-300'
                      : 'text-zinc-700 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center text-current',
                      )}
                    >
                      {icon}
                    </span>
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="my-1.5 h-px bg-zinc-200/80 dark:bg-zinc-800" />

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          data-rf-sidebar-item
          className="relative z-10 flex w-full items-center justify-between gap-3 rounded-full px-3 py-2.5 text-left text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
        >
          <span className="flex items-center gap-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center text-current">
              {theme === 'dark' ? <SolidSunIcon size={17} /> : <SolidMoonIcon size={17} />}
            </span>
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </span>
        </button>

        <LogoutButton onClick={onSignOut} pending={isSigningOut} className="mt-1.5 min-h-11" />
      </SidebarHoverNavigation>
    </div>
  );
}

/* -------------------------------------------------------
   Notifications / Invitations Popovers
------------------------------------------------------- */

function NotificationListPopover({ open, onClose, anchorRef, notifications, loading, unreadCount }) {
  const menuRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target)
      ) {
        onClose();
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, anchorRef]);
  if (!open) return null;

  const list = Array.isArray(notifications) ? notifications : [];
  return (
    <div
      ref={menuRef}
      role="dialog"
      aria-label="Notifications"
      className="rf-modal-enter fixed inset-x-3 top-16 z-50 max-h-[calc(100dvh-5rem)] flex flex-col overflow-hidden rounded-[28px] sm:left-auto sm:w-[22rem] border border-zinc-200/90 bg-white p-2 shadow-2xl shadow-zinc-900/15 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/60 sm:right-5"
    >
      <div className="flex items-center justify-between px-2 py-1.5">
        <p className="text-sm font-bold text-zinc-950 dark:text-white">Notifications</p>
        <CountBadge count={unreadCount} label={`${unreadCount} unread notifications`} />
      </div>
      <div className="rf-scrollbar min-h-0 max-h-80 overflow-y-auto overscroll-contain">
        {loading ? (
          <p className="px-3 py-6 text-center text-sm text-zinc-500">Loading...</p>
        ) : list.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-zinc-500">No notifications</p>
        ) : (
          <ol className="space-y-1">
            {[...list].sort((a,b) => Number(Boolean(a.is_read)) - Number(Boolean(b.is_read)) || (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0)).slice(0, 8).map((n, idx) => (
              <li key={n.id || idx}>
                <Link
                  to="/app/notifications"
                  onClick={onClose}
                  className="flex items-start gap-3 rounded-2xl px-3 py-2.5 text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
                    {/^project_join_/.test(n.metadata?.event || '') ? <SolidGroupsIcon size={18} className={n.metadata?.join_request_status === 'approved' ? 'text-emerald-600 dark:text-emerald-400' : n.metadata?.join_request_status === 'rejected' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'} /> : <SolidBellIcon size={18} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block break-words font-medium',
                        n.is_read ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-950 dark:text-white',
                      )}
                    >
                      {n.title || n.message || 'Notification'}
                    </span>
                    {n.message || n.body || n.description ? (
                      <span className="block break-words text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                        {n.message || n.body || n.description}
                      </span>
                    ) : null}
                  </span>
                  {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500" />}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
      <Link
        to="/app/notifications"
        onClick={onClose}
        className="mt-1.5 flex shrink-0 min-h-10 items-center justify-center rounded-full border border-zinc-200 text-xs font-semibold text-[#3D5875] transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-sky-200 dark:hover:bg-zinc-900"
      >
        View all notifications
      </Link>
    </div>
  );
}

function InvitationsPopover({ open, onClose, anchorRef, invitations, loading, pendingInvitationCount, pendingJoinRequests = [], requestsLoading = false, requestsError }) {
  const menuRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target)
      ) {
        onClose();
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, anchorRef]);
  if (!open) return null;

  const list = Array.isArray(invitations) ? invitations : [];
  return (
    <div
      ref={menuRef}
      role="dialog"
      aria-label="Invitations"
      className="rf-modal-enter fixed inset-x-3 top-16 z-50 max-h-[calc(100dvh-5rem)] flex flex-col overflow-hidden rounded-[28px] sm:left-auto sm:w-[22rem] border border-zinc-200/90 bg-white p-2 shadow-2xl shadow-zinc-900/15 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/60 sm:right-5"
    >
      <div className="flex items-center justify-between px-2 py-1.5">
        <p className="text-sm font-bold text-zinc-950 dark:text-white">Invitations</p>
        <CountBadge count={pendingInvitationCount} label={`${pendingInvitationCount} pending invitations and join requests`} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pb-2 text-xs text-zinc-500 dark:text-zinc-400">
        <Link to="/app/invitations" onClick={onClose} className="inline-flex items-center gap-1.5"><SolidInvitationIcon size={14} className={list.length ? 'text-sky-600 dark:text-sky-300' : 'text-zinc-400'}/>Received <span className="font-semibold tabular-nums">{loading ? '—' : list.length}</span></Link>
        <Link to="/app/invitations?tab=requested&direction=received" onClick={onClose} className="inline-flex items-center gap-1.5"><SolidGroupsIcon size={14} className={pendingJoinRequests.length ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-400'}/>Requested <span className="font-semibold tabular-nums">{requestsLoading || requestsError ? '—' : pendingJoinRequests.length}</span></Link>
      </div>
      <div className="rf-scrollbar min-h-0 max-h-80 overflow-y-auto overscroll-contain">
        <ol className="space-y-1">
          {pendingJoinRequests.slice(0,5).map(row => (
            <li key={`request-${row.id}`}><Link to="/app/invitations?tab=requested&direction=received" onClick={onClose} className="flex items-start gap-3 rounded-2xl px-3 py-2.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-amber-600 dark:bg-zinc-800 dark:text-amber-400"><SolidGroupsIcon size={18}/></span>
              <span className="min-w-0 flex-1"><span className="block break-words font-medium text-zinc-950 dark:text-white">{row.project?.title || 'Project join request'}</span><span className="block break-words text-xs leading-5 text-zinc-500 dark:text-zinc-400">{row.requester?.full_name || 'Student'} wants to join</span><span className="text-xs font-medium text-amber-600 dark:text-amber-400">Requested</span></span>
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500"/>
            </Link></li>
          ))}
          {list.slice(0,5).map((inv,idx) => (
            <li key={`invite-${inv.id || idx}`}><Link to="/app/invitations" onClick={onClose} className="flex items-start gap-3 rounded-2xl px-3 py-2.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-sky-600 dark:bg-zinc-800 dark:text-sky-300"><SolidInvitationIcon size={18}/></span>
              <span className="min-w-0 flex-1"><span className="block break-words font-medium text-zinc-950 dark:text-white">{inv.project?.title || inv.project_name || inv.title || inv.group_name || 'Invitation'}</span><span className="block break-words text-xs leading-5 text-zinc-500 dark:text-zinc-400">{inv.sender?.full_name || inv.sender_name || (typeof inv.from === 'string' ? inv.from : null) || inv.email || 'Invited you'}</span><span className="text-xs font-medium text-sky-600 dark:text-sky-300">Received</span></span>
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500"/>
            </Link></li>
          ))}
        </ol>
        {!list.length && !pendingJoinRequests.length && <p className="px-3 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">{loading || requestsLoading ? 'Loading…' : requestsError ? 'Could not load join requests' : 'No pending invitations or requests'}</p>}
      </div>
      <Link
        to="/app/invitations"
        onClick={onClose}
        className="mt-1.5 flex shrink-0 min-h-10 items-center justify-center rounded-full border border-zinc-200 text-xs font-semibold text-[#3D5875] transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-sky-200 dark:hover:bg-zinc-900"
      >
        View all invitations
      </Link>
    </div>
  );
}

/* -------------------------------------------------------
   Command Palette
------------------------------------------------------- */

function CommandPaletteModal({ open, onClose, onNavigate, onToggleTheme, theme, unreadCount, pendingInvitationCount, taskCount = 0 }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const actions = useMemo(() => {
    const navActions = ALL_NAV_ITEMS.map((item) => ({
      id: item.to,
      label: item.label,
      hint: item.to.replace('/app/', ''),
      icon: item.icon,
      keywords: item.keywords,
      run: () => onNavigate(item.to),
    }));
    return [
      ...navActions,
      {
        id: 'toggle-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Appearance',
        icon: theme === 'dark' ? SolidSunIcon : SolidMoonIcon,
        keywords: 'theme dark light mode color',
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
    ];
  }, [onNavigate, onToggleTheme, onClose, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      const t = setTimeout(() => inputRef.current?.focus(), 25);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);
  useEffect(() => setSelectedIndex(0), [query]);

  if (!open) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((p) => (filtered.length ? (p + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((p) => (filtered.length ? (p - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-zinc-950/50 p-3.5 pt-[10vh] transition-opacity backdrop-blur-[2px] sm:p-4 sm:pt-[12vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-rf-layout-modal="open"
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation"
        onKeyDown={handleKeyDown}
        className="rf-modal-enter w-full max-w-lg overflow-hidden rounded-[28px] border border-zinc-200 bg-white shadow-2xl shadow-zinc-950/20 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/60"
      >
        <div className="border-b border-zinc-200/80 p-3 dark:border-zinc-800">
          <div className="flex items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50/80 px-4 py-2.5 transition-colors focus-within:border-zinc-400 focus-within:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:focus-within:border-zinc-600 dark:focus-within:bg-zinc-900">
            <SolidSearchIcon size={18} className="shrink-0 text-zinc-500 dark:text-zinc-400" />
            <input
              ref={inputRef}
              type="text"
              aria-label="Search workspace pages and actions"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search workspace..."
              autoComplete="off"
              spellCheck={false}
              className="rf-command-input min-w-0 w-full flex-1 appearance-none border-0 bg-transparent p-0 text-[15px] leading-6 text-zinc-900 outline-none ring-0 placeholder:text-zinc-400 focus:outline-none focus:ring-0 dark:text-white dark:placeholder:text-zinc-500"
            />
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 touch-manipulation rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
            >
              ESC
            </button>
          </div>
        </div>
        <div className="rf-scrollbar max-h-[min(60vh,26rem)] overflow-y-auto overscroll-contain p-2 sm:max-h-80">
          {filtered.length > 0 ? (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === selectedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={item.run}
                      className={cn(
                        'flex w-full touch-manipulation items-center justify-between gap-3 rounded-full px-3 py-2.5 text-left text-sm transition-colors duration-100',
                        active
                          ? 'rf-workspace-selected bg-[#eef3ff] text-[#3159d4] dark:bg-[#22314b] dark:text-blue-300'
                          : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3 font-medium">
                        <span
                          className={cn(
                            'grid h-7 w-7 shrink-0 place-items-center text-current',
                          )}
                        >
                          <Icon size={19} />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span
                        className={cn(
                          'shrink-0 truncate text-xs capitalize',
                          active ? 'text-blue-700 dark:text-blue-300' : 'text-zinc-500 dark:text-zinc-400',
                        )}
                      >
                        {getNavCount(item.id, unreadCount, pendingInvitationCount, taskCount) > 0 ? (
                          <CountBadge count={getNavCount(item.id, unreadCount, pendingInvitationCount, taskCount)} label={`${getNavCount(item.id, unreadCount, pendingInvitationCount, taskCount)} ${item.id === '/app/notifications' ? 'unread' : item.id === '/app/tasks' ? 'open tasks' : 'pending'}`} />
                        ) : item.hint}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">No matching pages found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Main App Shell
------------------------------------------------------- */

export default function AppLayout() {
  return <AppLayoutShell key="stable-join-query-v1" />;
}

// Keep query keys shared with the existing pages. Do not retry denied requests:
// token refresh and session recovery belong to the API/AuthContext layer.
function retryWorkspaceQuery(failureCount, error) {
  const status = Number(error?.status ?? error?.statusCode ?? error?.response?.status);
  const code = String(error?.code || '').toUpperCase();
  return failureCount < 1
    && status !== 401 && status !== 403
    && !['AUTH_REQUIRED', 'AUTH_SESSION_MISSING', 'UNAUTHORIZED', 'FORBIDDEN', 'PGRST301', '42501'].includes(code)
    && error?.name !== 'AbortError';
}

function AppLayoutShell() {
  const { profile, user, signOut, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const usesProjectFrame = [
    '/app/dashboard',
    '/app/projects',
    '/app/projects/join',
    '/app/ideas',
    '/app/tasks',
    '/app/invitations',
    '/app/notifications',
    '/app/profile',
    '/app/billing',
    '/app/settings',
  ].some((path) => matchPath(path, location.pathname));
  const fullWidth = ['/app/meetings/:meetingId?'].some((path) => matchPath(path, location.pathname));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const signingOutRef = useRef(false);
  const authReady = Boolean(user?.id && !loading && !isSigningOut);

  // Protect even a stale query callback that was queued before the logout click.
  const assertWorkspaceSession = () => {
    if (signingOutRef.current || !authReady) {
      const error = new Error('Workspace session is not available.');
      error.code = 'AUTH_REQUIRED';
      throw error;
    }
  };

  const profileButtonRef = useRef(null);
  const notifButtonRef = useRef(null);
  const inviteButtonRef = useRef(null);

  const [drawerDragX, setDrawerDragX] = useState(0);
  const [isSwipingDrawer, setIsSwipingDrawer] = useState(false);
  const swipeStartRef = useRef({ x: 0, y: 0, tracking: false });

  const [forceCollapsed, setForceCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [sidebarWidth, setSidebarWidth] = useState(() => {
    try {
      const stored = Number(localStorage.getItem(WIDTH_KEY));
      if (Number.isFinite(stored) && stored >= SIDEBAR_ICON) return clampDragWidth(stored);
    } catch {
      /* ignore */
    }
    return SIDEBAR_DEFAULT;
  });

  const [isResizing, setIsResizing] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startW: 0 });

  const iconOnly = forceCollapsed || sidebarWidth < SIDEBAR_ICON_SNAP;
  const desktopWidth = forceCollapsed ? SIDEBAR_ICON : iconOnly ? SIDEBAR_ICON : sidebarWidth;

  const { data: notificationsData, isLoading: notifLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => {
      assertWorkspaceSession();
      return api.listNotifications(false);
    },
    enabled: authReady,
    refetchInterval: authReady ? 180_000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: authReady,
    refetchOnReconnect: authReady,
    staleTime: 60_000,
    retry: retryWorkspaceQuery,
  });
  const notifications = authReady && Array.isArray(notificationsData?.notifications) ? notificationsData.notifications : [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const { data: invitationsData, isLoading: inviteLoading, dataUpdatedAt: invitationsUpdatedAt } = useQuery({
    queryKey: ['invitations'],
    // Use the same endpoint and cache shape as InvitationsPage.
    queryFn: () => {
      assertWorkspaceSession();
      return api.listMyInvitations();
    },
    enabled: authReady,
    refetchInterval: authReady ? 180_000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: authReady,
    refetchOnReconnect: authReady,
    staleTime: 60_000,
    retry: retryWorkspaceQuery,
  });
  const invitations = !authReady ? [] : Array.isArray(invitationsData?.invitations) ? invitationsData.invitations
    : Array.isArray(invitationsData) ? invitationsData : [];
  // Recalculate even when an unchanged response passes its expiry time.
  // Both queries already refresh every three minutes; no extra poll.
  const pendingInvitations = useMemo(
    () => getPendingInvitations(invitations),
    [invitations, invitationsUpdatedAt],
  );
  const joinRequests = useProjectJoinRequestsQuery(user?.id, notifications, authReady);
  const pendingJoinRequests = authReady ? joinRequests.received.filter(row => String(row.status || '').toLowerCase() === 'pending') : [];
  const pendingInvitationCount = pendingInvitations.length + pendingJoinRequests.length;

  // Reuse MyTasksPage's exact query key. No separate count API or timer.
  const { data: myTasksData } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: async () => {
      assertWorkspaceSession();
      const { data, error, status } = await supabase.rpc('rf_list_my_task_inbox');
      if (error) throw Object.assign(new Error(error.message), { code: error.code, status });
      if (!Array.isArray(data)) throw new Error('Unexpected task inbox response.');
      return { tasks: data };
    },
    enabled: authReady,
    staleTime: 60_000,
    refetchInterval: false,
    refetchOnWindowFocus: authReady,
    refetchOnReconnect: authReady,
    retry: retryWorkspaceQuery,
  });
  const { active: taskCount, total: totalTaskCount } = useMemo(() => getTaskCounts(authReady ? myTasksData : undefined), [myTasksData, authReady]);

  // The existing notification refresh can signal newly assigned or changed
  // tasks. A read/delete action or an unrelated notice must not fetch tasks.
  const previousTaskNotices = useRef(null);
  useEffect(() => {
    if (signingOutRef.current || !authReady || !notificationsData) {
      previousTaskNotices.current = null;
      return;
    }
    const next = getTaskNoticeIds(notifications);
    const previous = previousTaskNotices.current;
    previousTaskNotices.current = { userId: user.id, ids: next };
    if (!previous || previous.userId !== user.id) return;
    if ([...next].some(id => !previous.ids.has(id))) {
      queryClient.invalidateQueries({ queryKey: ['my-tasks'], exact: true }, { cancelRefetch: false });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard-tasks'], refetchType: 'none' });
    }
  }, [notificationsData, user?.id, authReady, queryClient]);

  useEffect(() => {
    if (!iconOnly) setProfileMenuOpen(false);
  }, [iconOnly]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (signingOutRef.current) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, forceCollapsed ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [forceCollapsed]);
  useEffect(() => {
    try {
      localStorage.setItem(WIDTH_KEY, String(sidebarWidth));
    } catch {
      /* ignore */
    }
  }, [sidebarWidth]);

  // Close the outgoing route's overlays before the next route paints.
  useLayoutEffect(() => {
    setMobileOpen(false);
    setCommandOpen(false);
    setProfileMenuOpen(false);
    setNotifOpen(false);
    setInviteOpen(false);
    setDrawerDragX(0);
    setIsSwipingDrawer(false);

    if (window.innerWidth < 1024) {
      window.dispatchEvent(new CustomEvent('rf:close-mobile-chat'));
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    // Scroll locking is declarative below; never capture/restore body overflow.
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !signingOutRef.current) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useLayoutEffect(() => {
    const reset = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    reset();
    const frame = requestAnimationFrame(reset);
    return () => cancelAnimationFrame(frame);
  }, [location.pathname]);

  const handleDrawerTouchStart = (e) => {
    if (signingOutRef.current) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY, tracking: true };
    setIsSwipingDrawer(false);
  };
  const handleDrawerTouchMove = (e) => {
    if (!swipeStartRef.current.tracking) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    const dx = touch.clientX - swipeStartRef.current.x;
    const dy = touch.clientY - swipeStartRef.current.y;
    if (!isSwipingDrawer && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) setIsSwipingDrawer(true);
    if (isSwipingDrawer || (dx < -8 && Math.abs(dx) > Math.abs(dy))) setDrawerDragX(Math.min(0, dx));
  };
  const handleDrawerTouchEnd = () => {
    if (!swipeStartRef.current.tracking) return;
    swipeStartRef.current.tracking = false;
    if (drawerDragX < -72) setMobileOpen(false);
    setDrawerDragX(0);
    setIsSwipingDrawer(false);
  };

  const onPointerMove = useCallback((event) => {
    if (!dragRef.current.active) return;
    const delta = event.clientX - dragRef.current.startX;
    const next = clampDragWidth(dragRef.current.startW + delta);
    setSidebarWidth(next);
    if (next >= SIDEBAR_MIN_EXPANDED) setForceCollapsed(false);
  }, []);

  const stopResize = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsResizing(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    setSidebarWidth((w) => {
      if (w < SIDEBAR_ICON_SNAP) {
        setForceCollapsed(true);
        return SIDEBAR_ICON;
      }
      if (w < SIDEBAR_MIN_EXPANDED) {
        setForceCollapsed(false);
        return SIDEBAR_MIN_EXPANDED;
      }
      setForceCollapsed(false);
      return w;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopResize);
    window.addEventListener('pointercancel', stopResize);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopResize);
      window.removeEventListener('pointercancel', stopResize);
    };
  }, [onPointerMove, stopResize]);

  function startResize(event) {
    event.preventDefault();
    const startW = forceCollapsed ? SIDEBAR_ICON : sidebarWidth;
    dragRef.current = { active: true, startX: event.clientX, startW };
    setIsResizing(true);
    setForceCollapsed(false);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }
  function handleResizeDoubleClick() {
    setForceCollapsed(false);
    setSidebarWidth(SIDEBAR_DEFAULT);
  }
  function toggleCollapse() {
    if (forceCollapsed || iconOnly) {
      setForceCollapsed(false);
      setSidebarWidth((w) => (w < SIDEBAR_MIN_EXPANDED ? SIDEBAR_DEFAULT : w));
    } else {
      setForceCollapsed(true);
    }
  }
  async function handleSignOut() {
    if (signingOutRef.current || isSigningOut || !user?.id) return;
    signingOutRef.current = true;
    // Keep the clicked logout button mounted in every sidebar mode.
    // Disable the layout's query observers and prevent duplicate submissions.
    flushSync(() => {
      setIsSigningOut(true);
      setNotifOpen(false);
      setInviteOpen(false);
      setCommandOpen(false);
    });

    try {
      // Stop queued/refetching workspace queries, including the active page.
      // Requests whose transport does not accept AbortSignal may still finish;
      // do not try to bypass authentication or swallow their server errors.
      // Let one rabbit gallop paint before signOut can trigger the auth guard
      // and unmount this layout. Cancellation runs during the same interval.
      await Promise.all([
        queryClient.cancelQueries(),
        new Promise((resolve) => window.setTimeout(resolve, 650)),
      ]);
      const result = await signOut();
      if (result?.error) throw result.error;

      // A signed-out account must not leave private workspace data in memory.
      // Keep local theme/sidebar preferences; only reset this QueryClient.
      queryClient.clear();
      navigate('/auth', { replace: true });
    } catch (error) {
      // Do not claim logout succeeded when AuthContext reports failure.
      signingOutRef.current = false;
      setIsSigningOut(false);
      toast.error(error?.message || 'Could not sign out. Please try again.');
    }
  }
  function closeMobile() {
    setMobileOpen(false);
  }

  const displayName = profile?.full_name || 'Student';
  const initial = (displayName || user?.email || '?').charAt(0).toUpperCase();
  const circularIconButtonClass =
    'inline-flex shrink-0 touch-manipulation items-center justify-center rounded-full border-0 bg-transparent text-zinc-600 transition-[color,transform] duration-150 hover:text-[#3159d4] active:scale-95 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-400 dark:hover:text-blue-300';

  function renderSidebarBody(isMobile = false) {
    const showIconsOnly = isMobile ? false : iconOnly;
    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#0e0e11]">
        <div
          className={cn(
            'flex shrink-0 items-center border-b border-zinc-200/75 dark:border-zinc-800/75',
            showIconsOnly ? 'flex-col gap-2.5 px-2 py-4' : 'justify-between gap-2.5 px-4 py-3.5',
            isMobile && 'pr-14',
          )}
        >
          {!showIconsOnly ? (
            <Link
              to="/app/dashboard"
              onClick={closeMobile}
              className="flex min-w-0 flex-1 touch-manipulation items-center gap-3 rounded-full py-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
            >
              <BrandLogo size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold tracking-tight text-zinc-950 dark:text-white">{BRAND.name}</p>
                <p className="truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{BRAND.tagline}</p>
              </div>
            </Link>
          ) : (
            <Link to="/app/dashboard" title={BRAND.name}>
              <BrandLogo size={38} />
            </Link>
          )}
          {!isMobile ? (
            <button
              type="button"
              onClick={toggleCollapse}
              className={cn(circularIconButtonClass, 'h-8 w-8')}
              title={showIconsOnly ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={showIconsOnly ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {showIconsOnly ? <SolidSidebarExpandIcon size={16} /> : <SolidSidebarCollapseIcon size={16} />}
            </button>
          ) : null}
        </div>

        <div className={cn('relative z-10 shrink-0 bg-white py-3 dark:bg-[#0e0e11]', showIconsOnly ? 'px-2' : 'px-3.5')}>
          {!showIconsOnly ? (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="group flex h-10 w-full touch-manipulation items-center justify-between gap-2 rounded-full border border-zinc-200/85 bg-zinc-50/80 px-4 text-[12.5px] font-medium text-zinc-500 shadow-2xs transition-colors hover:border-zinc-300 hover:bg-zinc-100/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
            >
              <span className="flex items-center gap-2">
                <SolidSearchIcon
                  size={15}
                  className="text-zinc-400 transition-colors group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
                />
                <span>Quick jump...</span>
              </span>
              <kbd className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 font-sans text-[10px] font-semibold text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                ⌘K
              </kbd>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              title="Quick jump (⌘K)"
              aria-label="Quick jump"
              className={cn(circularIconButtonClass, 'mx-auto flex h-10 w-10')}
            >
              <SolidSearchIcon size={18} />
            </button>
          )}
        </div>

        <SidebarHoverNavigation
          className={cn(
            'min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pt-1 pb-3',
            showIconsOnly ? 'rf-nav-compact-only rf-scrollbar-hidden px-2' : 'rf-scrollbar px-3',
          )}
        >
          <NavSection title="Workspace" items={PRIMARY_NAV} iconOnly={showIconsOnly} onNavigate={closeMobile} unreadCount={unreadCount} pendingInvitationCount={pendingInvitationCount} taskCount={taskCount} totalTaskCount={totalTaskCount} />
          <NavSection title="Collaboration" items={SECONDARY_NAV} iconOnly={showIconsOnly} onNavigate={closeMobile} unreadCount={unreadCount} pendingInvitationCount={pendingInvitationCount} taskCount={taskCount} totalTaskCount={totalTaskCount} />
          <NavSection title="Quick Actions" items={QUICK_NAV} iconOnly={showIconsOnly} onNavigate={closeMobile} unreadCount={unreadCount} pendingInvitationCount={pendingInvitationCount} taskCount={taskCount} totalTaskCount={totalTaskCount} />
          {!showIconsOnly && (
            <NavSection title="Account" items={ACCOUNT_NAV} iconOnly={false} onNavigate={closeMobile} unreadCount={unreadCount} pendingInvitationCount={pendingInvitationCount} taskCount={taskCount} totalTaskCount={totalTaskCount} />
          )}
        </SidebarHoverNavigation>

        <div
          className={cn(
            'shrink-0 border-t border-zinc-200/75 bg-zinc-50/60 dark:border-zinc-800/75 dark:bg-zinc-900/35',
            showIconsOnly
              ? 'flex items-center justify-center p-3'
              : 'space-y-2 p-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] lg:pb-3',
          )}
        >
          {!showIconsOnly ? (
            <>
              <Link
                to="/app/profile"
                onClick={closeMobile}
                className="group flex touch-manipulation items-center gap-2.5 rounded-full border border-zinc-200/80 bg-white p-2 shadow-2xs transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/90 dark:hover:border-zinc-700"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black text-xs font-bold text-white dark:bg-white dark:text-black">
                  {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : <span>{initial}</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold leading-tight text-zinc-900 dark:text-white">{displayName}</p>
                  <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{user?.email || 'Student Account'}</p>
                </div>
                <SolidChevronRightIcon
                  size={15}
                  className="shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 dark:text-zinc-500"
                />
              </Link>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex min-h-10 w-full touch-manipulation items-center justify-center gap-2 rounded-full border-0 bg-zinc-100 px-3 text-[12px] font-semibold text-zinc-700 shadow-none transition-colors duration-150 hover:bg-zinc-200/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-800 motion-reduce:transition-none"
                  title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? (
                    <>
                      <SolidSunIcon size={15} />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <SolidMoonIcon size={15} />
                      <span>Dark</span>
                    </>
                  )}
                </button>
                <LogoutButton onClick={handleSignOut} pending={isSigningOut} className="!text-[12px]" />
              </div>
            </>
          ) : (
            <button
              ref={profileButtonRef}
              type="button"
              onClick={() => setProfileMenuOpen((p) => !p)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="dialog"
              aria-label="Open account menu"
              title={`${displayName} · Account menu`}
              className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-black text-sm font-bold text-white shadow-sm transition-all hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:bg-white dark:text-black"
            >
              {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : <span>{initial}</span>}
            </button>
          )}
        </div>
      </div>
    );
  }

  // During logout the existing layout remains visible. Never render private
  // content once the auth context has actually removed the user.
  if (!user?.id) return isSigningOut ? null : <WorkspaceLoading />;
  if (loading && !isSigningOut) return <WorkspaceLoading />;

  return (
    <div
      data-rf-student-layout=""
      data-rf-scroll-shell=""
      onClickCapture={(event) => {
        if (signingOutRef.current) { event.preventDefault(); event.stopPropagation(); }
      }}
      onSubmitCapture={(event) => {
        if (signingOutRef.current) { event.preventDefault(); event.stopPropagation(); }
      }}
      className="min-h-dvh overflow-x-clip bg-[#FAFAFA] text-zinc-950 antialiased selection:bg-zinc-500/20 dark:bg-[#09090B] dark:text-zinc-50">
      <style>{`
        .rf-workspace-glyph { grid-template: 100% / 100%; vertical-align: middle; pointer-events: none; }
        .rf-workspace-glyph-source, .rf-workspace-glyph-mask, .rf-workspace-glyph-fallback { grid-area: 1 / 1; width: 100%; height: 100%; pointer-events: none; }
        /* Render only the original silhouette, with no duplicate colored layer. */
        .rf-workspace-glyph-source { opacity: 0; object-fit: contain; transform: scale(1.18); }
        .rf-workspace-glyph-mask { background: currentColor; transform: scale(1.18); -webkit-mask: var(--rf-workspace-icon-url) center / contain no-repeat; mask: var(--rf-workspace-icon-url) center / contain no-repeat; }
        @supports not ((mask-image: url("")) or (-webkit-mask-image: url(""))) {
          .rf-workspace-glyph-mask { display: none; }
          .rf-workspace-glyph[data-ready="true"] > .rf-workspace-glyph-source { opacity: 1; filter: grayscale(1) contrast(.85) brightness(1.2); }
          .dark .rf-workspace-glyph[data-ready="true"] > .rf-workspace-glyph-source { filter: grayscale(1) contrast(.75) brightness(2.1); }
        }
        .rf-nav-track { position: relative; z-index: 1; }
        .rf-sidebar-hover-pill { position: absolute; top: 0; left: 0; z-index: 0; pointer-events: none; border-radius: 9999px; background: #f4f5f7; transition: transform 240ms cubic-bezier(.22,1,.36,1), width 240ms cubic-bezier(.22,1,.36,1), height 240ms cubic-bezier(.22,1,.36,1), opacity 140ms ease; }
        .dark .rf-sidebar-hover-pill { background: #25262b; }
        @media (prefers-reduced-motion: reduce) { .rf-sidebar-hover-pill { transition: none; } }
        .rf-nav-track a.rf-nav-selected { background: #eef3ff !important; color: #3159d4 !important; box-shadow: none !important; }
        .dark .rf-nav-track a.rf-nav-selected { background: #202c45 !important; color: #a5bfff !important; box-shadow: none !important; }
        /* Collapsed sidebar: only the standalone icon is visible, even when active. */
        .rf-nav-compact-only .rf-sidebar-hover-pill { display: none; }
        .rf-nav-track a.rf-nav-compact,
        .rf-nav-track a.rf-nav-selected.rf-nav-compact { background: transparent !important; border: 0 !important; box-shadow: none !important; }
        .dark .rf-nav-track a.rf-nav-selected.rf-nav-compact { background: transparent !important; color: #93aeff !important; box-shadow: none !important; }
        .rf-nav-track a.rf-nav-compact:not(.rf-nav-selected):hover { color: #3159d4; }
        .dark .rf-nav-track a.rf-nav-compact:not(.rf-nav-selected):hover { color: #93aeff; }
        .rf-nav-track a.rf-nav-selected .rf-workspace-glyph, .rf-nav-track a.rf-nav-selected svg { color: inherit !important; }
        .rf-nav-track a:focus:not(:focus-visible) { outline: none !important; box-shadow: none !important; }
        input.rf-command-input, input.rf-command-input:focus, input.rf-command-input:focus-visible { outline: none !important; box-shadow: none !important; border: 0 !important; background: transparent !important; }
        html { scrollbar-gutter: stable; -webkit-tap-highlight-color: transparent; }

        /* Keep document scrolling independent of stale auth-modal styles. */
        html:has([data-rf-student-layout]) {
          overflow-x: clip !important;
          overflow-y: auto !important;
          height: auto !important;
          touch-action: auto !important;
        }
        body:has([data-rf-student-layout]),
        #root:has([data-rf-student-layout]) {
          position: static !important;
          height: auto !important;
          max-height: none !important;
          min-height: 100dvh;
          overflow: visible !important;
          touch-action: auto !important;
        }
        [data-rf-student-layout] [data-rf-scroll-shell],
        [data-rf-student-layout][data-rf-scroll-shell] {
          overflow-y: visible !important;
          touch-action: auto !important;
        }

        /* The background is locked only for real open modal surfaces.
           Native dialogs are detected even if they use a body portal.
           Explicit markers support non-native modals; menus/popovers do not
           lock scrolling. No page changes to an inline body style are needed. */
        html:has([data-rf-student-layout]):has(dialog:modal, [data-rf-layout-modal="open"]) {
          overflow-y: hidden !important;
        }
        body:has([data-rf-student-layout]):has(dialog:modal, [data-rf-layout-modal="open"]) {
          overflow: hidden !important;
        }
        @media (max-width: 1023px) {
          html:has([data-rf-student-layout] [data-rf-layout-drawer="open"]),
          body:has([data-rf-student-layout] [data-rf-layout-drawer="open"]) {
            overflow: hidden !important;
          }
        }
        @keyframes rfPageEnter { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes rfModalEnter { from { opacity: 0; transform: scale(0.96) translateY(6px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        .rf-page-enter { animation: rfPageEnter 200ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .rf-modal-enter { animation: rfModalEnter 160ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) { .rf-page-enter, .rf-modal-enter { animation: none !important; } }
        .student-project-frame { box-sizing: border-box; inline-size: 100%; max-inline-size: 82rem; margin-inline: auto; padding: 1rem 0.75rem 2.25rem; overflow-x: clip; }
        @media (min-width: 640px) { .student-project-frame { padding: 1.5rem 1.25rem 2.5rem; } }
        @media (min-width: 1024px) { .student-project-frame { padding: 1.75rem 1.75rem; } }
        .student-project-frame > :is(.student-dashboard, .projects-page, .join-project-page, .ideas-page, .my-tasks-page, .invitations-page, .notifications-page, .workspace-page, .billing-page) { box-sizing: border-box; inline-size: 100%; max-inline-size: 100%; margin-inline: 0; padding-block-start: 0.25rem; padding-inline: clamp(0.2rem, 1%, 1rem); }
        @media (max-width: 1023px) {
          [data-profile-actions], .profile-edit-bar, .edit-profile-bar { bottom: calc(5.25rem + env(safe-area-inset-bottom)) !important; margin-bottom: 1rem; }
        }
        .rf-scrollbar { scrollbar-width: thin; scrollbar-color: rgba(161, 161, 170, 0.35) transparent; }
        .rf-scrollbar::-webkit-scrollbar { width: 4px; }
        .rf-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .rf-scrollbar::-webkit-scrollbar-thumb { background: rgba(161, 161, 170, 0.35); border-radius: 9999px; }
        .rf-scrollbar-hidden { scrollbar-width: none; -ms-overflow-style: none; }
        .rf-scrollbar-hidden::-webkit-scrollbar { display: none; }
      `}</style>

      {/* Mobile Drawer */}
      <div
        data-rf-layout-drawer={mobileOpen ? 'open' : 'closed'}
        aria-hidden={!mobileOpen}
        className={cn(
          'fixed inset-0 z-50 lg:hidden',
          mobileOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible delay-300',
        )}
      >
        <button
          type="button"
          tabIndex={mobileOpen ? 0 : -1}
          aria-label="Close menu"
          onClick={closeMobile}
          className={cn(
            'absolute inset-0 bg-zinc-950/50 transition-opacity duration-300 ease-out',
            mobileOpen ? 'opacity-100' : 'opacity-0',
          )}
        />
        <aside
          onTouchStart={handleDrawerTouchStart}
          onTouchMove={handleDrawerTouchMove}
          onTouchEnd={handleDrawerTouchEnd}
          style={{
            transform: mobileOpen ? `translate3d(${drawerDragX}px, 0, 0)` : 'translate3d(-105%, 0, 0)',
            transition: isSwipingDrawer ? 'none' : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="absolute inset-y-0 left-0 flex w-[min(86vw,19.5rem)] flex-col overflow-hidden rounded-r-[28px] border-r border-zinc-200 bg-white shadow-2xl will-change-transform dark:border-zinc-800 dark:bg-[#0e0e11]"
        >
          <button
            type="button"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={closeMobile}
            className={cn(circularIconButtonClass, 'absolute right-3 top-3.5 z-10 h-10 w-10')}
            aria-label="Close menu"
          >
            <SolidCloseIcon size={18} />
          </button>
          {renderSidebarBody(true)}
        </aside>
      </div>

      <CollapsedProfileMenu
        open={iconOnly && profileMenuOpen}
        onClose={() => { if (!signingOutRef.current) setProfileMenuOpen(false); }}
        displayName={displayName}
        email={user?.email}
        avatarUrl={profile?.avatar_url}
        initial={initial}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSignOut={handleSignOut}
        isSigningOut={isSigningOut}
        anchorRef={profileButtonRef}
      />

      <NotificationListPopover
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        anchorRef={notifButtonRef}
        notifications={notifications}
        loading={notifLoading}
        unreadCount={unreadCount}
      />
      <InvitationsPopover
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        anchorRef={inviteButtonRef}
        invitations={pendingInvitations}
        pendingJoinRequests={pendingJoinRequests}
        requestsLoading={joinRequests.query.isLoading}
        requestsError={joinRequests.query.error}
        loading={inviteLoading}
        pendingInvitationCount={pendingInvitationCount}
      />

      <CommandPaletteModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={(path) => {
          setCommandOpen(false);
          navigate(path);
        }}
        onToggleTheme={toggleTheme}
        theme={theme}
        unreadCount={unreadCount}
        pendingInvitationCount={pendingInvitationCount}
        taskCount={taskCount}
      />

      <div data-rf-scroll-shell="" className="flex w-full min-w-0 overflow-x-clip">
        {/* Desktop Sidebar */}
        <div
          className={cn('sticky top-0 hidden h-dvh shrink-0 lg:flex', isResizing && 'select-none')}
          style={{ width: desktopWidth, transition: isResizing ? 'none' : 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          <aside
            className="min-w-0 flex-1 overflow-hidden border-r border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-[#0e0e11]"
            style={{ width: desktopWidth, transition: isResizing ? 'none' : 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          >
            {renderSidebarBody()}
          </aside>
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
            aria-valuemin={SIDEBAR_ICON}
            aria-valuemax={SIDEBAR_MAX}
            aria-valuenow={desktopWidth}
            tabIndex={0}
            onPointerDown={startResize}
            onDoubleClick={handleResizeDoubleClick}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setForceCollapsed(false);
                setSidebarWidth((w) => clampDragWidth(Math.max(SIDEBAR_ICON, (forceCollapsed ? SIDEBAR_ICON : w) - 20)));
              }
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                setForceCollapsed(false);
                setSidebarWidth((w) => clampDragWidth((forceCollapsed ? SIDEBAR_ICON : w) + 20));
              }
            }}
            title="Drag to resize · Double-click to reset"
            className="group relative z-20 -ml-1 w-2 shrink-0 cursor-col-resize touch-none"
          >
            <span
              className={cn(
                'absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 transition-colors duration-150',
                'bg-transparent group-hover:bg-zinc-300 dark:group-hover:bg-zinc-700',
                isResizing && 'bg-zinc-700 dark:bg-zinc-400',
              )}
            />
          </div>
        </div>

        {/* Right Workspace */}
        <div data-rf-scroll-shell="" className="flex min-w-0 flex-1 flex-col overflow-x-clip">
          <header
            className={cn(
              'sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-1 border-b border-zinc-200/85 bg-white px-2.5 transition-shadow duration-200 dark:border-zinc-800/85 dark:bg-zinc-950 sm:px-5 lg:hidden',
              isScrolled && 'shadow-sm',
            )}
          >
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className={cn(circularIconButtonClass, 'h-11 w-11 max-[380px]:h-9 max-[380px]:w-9')}
                aria-label="Open menu"
              >
                <SolidMenuIcon size={20} />
              </button>
              <Link
                to="/app/dashboard"
                aria-label={BRAND.name}
                title={BRAND.name}
                className="touch-manipulation rounded-full transition-transform"
              >
                <BrandLogo size={40} />
              </Link>
            </div>
            <div className="flex shrink-0 items-center gap-1 max-[380px]:gap-0.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className={cn(circularIconButtonClass, 'h-11 w-11 max-[380px]:h-9 max-[380px]:w-9')}
                aria-label="Search workspace"
                title="Search"
              >
                <SolidSearchIcon size={19} />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className={cn(circularIconButtonClass, 'h-11 w-11 max-[380px]:h-9 max-[380px]:w-9')}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <SolidSunIcon size={21} className="text-zinc-700 dark:text-zinc-200" />
                ) : (
                  <SolidMoonIcon size={21} />
                )}
              </button>
              <button
                ref={notifButtonRef}
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setInviteOpen(false);
                }}
                className={cn(circularIconButtonClass, 'relative h-11 w-11 max-[380px]:h-9 max-[380px]:w-9')}
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                title="Notifications"
                aria-expanded={notifOpen}
                aria-haspopup="dialog"
              >
                <SolidBellIcon size={21} />
                <CountBadge count={unreadCount} className="absolute -right-0.5 -top-0.5 z-10 ring-2 ring-white dark:ring-zinc-950" />
              </button>
              <button
                ref={inviteButtonRef}
                type="button"
                onClick={() => {
                  setInviteOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className={cn(circularIconButtonClass, 'relative h-11 w-11 max-[380px]:h-9 max-[380px]:w-9')}
                aria-label={pendingInvitationCount > 0 ? `Invitations, ${pendingInvitationCount} pending` : 'Invitations'}
                title="Invitations"
                aria-expanded={inviteOpen}
                aria-haspopup="dialog"
              >
                <SolidInvitationIcon size={19} />
                <CountBadge count={pendingInvitationCount} className="absolute -right-0.5 -top-0.5 z-10 ring-2 ring-white dark:ring-zinc-950" />
              </button>
              <NavLink
                to="/app/projects/new"
                aria-label="New Project"
                title="New Project"
                className="rf-workspace-inverse inline-flex h-11 w-11 max-[380px]:h-9 max-[380px]:w-9 shrink-0 touch-manipulation items-center justify-center rounded-full bg-[#3159d4] text-white shadow-sm transition-all hover:bg-[#2749b9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-[#4567d8] dark:hover:bg-[#3858c4]"
              >
                <SolidProjectNewIcon size={21} />
              </NavLink>
            </div>
          </header>

          <main
            inert={isSigningOut ? true : undefined}
            data-rf-scroll-shell=""
            className={cn(
              'min-h-[calc(100dvh-4rem)] min-w-0 flex-1 overflow-x-clip lg:min-h-dvh',
              'pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0',
            )}
          >
            <div
              key={location.pathname}
              data-rf-scroll-shell=""
              className={cn(
                'rf-page-enter w-full min-w-0',
                usesProjectFrame
                  ? 'student-project-frame'
                  : fullWidth
                    ? 'max-w-none'
                    : 'mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8',
              )}
            >
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Mobile dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(0.65rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:hidden"
      >
        <MobileDock taskCount={taskCount} totalTaskCount={totalTaskCount} />
      </nav>
    </div>
  );
}

/* -------------------------------------------------------
   Mobile Dock (clean 5-slot circular alignment)
------------------------------------------------------- */

function MobileDock({ taskCount = 0, totalTaskCount = 0 }) {
  return (
    <ul className="pointer-events-auto grid w-full max-w-[22rem] grid-cols-5 items-center justify-items-center gap-1 rounded-full border border-zinc-200/90 bg-white/95 px-2 py-1.5 shadow-[0_8px_28px_-12px_rgba(24,24,27,0.3)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 dark:shadow-black/50">
      {MOBILE_BOTTOM_TABS.map(({ to, label, icon: Icon, end }) => (
        <li key={to} className="flex items-center justify-center">
          <NavLink
            to={to}
            end={end}
            aria-label={to === '/app/tasks' ? `${label}, ${taskCount} open of ${totalTaskCount} total` : label}
            title={to === '/app/tasks' ? `${label}, ${taskCount} open of ${totalTaskCount} total` : label}
            className={({ isActive }) =>
              cn(
                'relative grid h-11 w-11 shrink-0 touch-manipulation place-items-center rounded-full transition-colors duration-200 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 motion-reduce:transition-none',
                isActive
                  ? 'rf-workspace-selected text-[#3159d4] dark:text-blue-300'
                  : 'text-zinc-500 hover:text-[#3159d4] dark:text-zinc-400 dark:hover:text-blue-300',
              )
            }
          >
            <Icon size={21} />
            {to === '/app/tasks' && (
              <CountBadge count={taskCount} className="absolute right-0 top-0 z-10 h-[18px] min-w-[18px] px-1 text-[9px] ring-2 ring-white dark:ring-zinc-950" />
            )}
          </NavLink>
        </li>
      ))}

      <li className="rf-mobile-ai-dock flex items-center justify-center">
        <style>{`
          .rf-mobile-ai-dock,
          .rf-mobile-ai-dock > div {
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .rf-mobile-ai-dock button {
            width: 44px !important;
            height: 44px !important;
            min-width: 44px !important;
            min-height: 44px !important;
            padding: 0 !important;
            margin: 0 !important;
            border-radius: 9999px !important;
            border: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
            overflow: hidden !important;
            display: grid !important;
            place-items: center !important;
          }
          .dark .rf-mobile-ai-dock button {
            border: 0 !important;
            background: transparent !important;
          }
          .rf-mobile-ai-dock button img {
            width: 100% !important;
            height: 100% !important;
            max-width: none !important;
            object-fit: cover !important;
            border-radius: 9999px !important;
          }
          .rf-mobile-ai-dock button span:not(:has(svg)):not(:has(img)) {
            position: absolute !important;
            width: 1px !important;
            height: 1px !important;
            padding: 0 !important;
            margin: -1px !important;
            overflow: hidden !important;
            clip-path: inset(50%) !important;
            white-space: nowrap !important;
          }
          .rf-mobile-ai-dock button span:has(svg),
          .rf-mobile-ai-dock button span:has(img) {
            width: 100% !important;
            height: 100% !important;
            margin: 0 !important;
            display: grid !important;
            place-items: center !important;
          }
        `}</style>
        <ResearchFlowChat workspace="student" mobileNav />
      </li>
    </ul>
  );
}