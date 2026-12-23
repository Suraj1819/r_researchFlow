import ResearchFlowChat from '../ai/ResearchFlowChat.jsx';
import { createContext, useContext, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../../features/auth/AuthContext';
import { useTheme } from '../../lib/ThemeContext';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Faculty Workspace',
  logoUrl: '',
};

/* -------------------------------------------------------
   Original Stacked Layers Brand Icon + Image Container
------------------------------------------------------- */

function OriginalBrandIcon({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${BRAND.name} logo`}
      className="h-full w-full"
    >
      <rect width="48" height="48" rx="24" fill="#27272a" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path
        d="m11 24 13 6.5L37 24"
        fill="none"
        stroke="#d4d4d8"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m11 30.5 13 6.5 13-6.5"
        fill="none"
        stroke="#a1a1aa"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrandLogo({ size = 38, src = BRAND.logoUrl, className }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !imgFailed;

  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-900 shadow-sm ring-2 ring-zinc-500/15 dark:ring-white/10',
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={BRAND.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <OriginalBrandIcon size={size} />
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Solid-Filled Monochrome Icons (Matching AppLayout)
------------------------------------------------------- */

function SolidReviewQueueIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 2.25A2.75 2.75 0 0 0 6.25 5v.25H5A2.75 2.75 0 0 0 2.25 8v11A2.75 2.75 0 0 0 5 21.75h14A2.75 2.75 0 0 0 21.75 19V8A2.75 2.75 0 0 0 19 5.25h-1.25V5A2.75 2.75 0 0 0 15 2.25H9Zm-.95 2.75c0-.52.43-.95.95-.95h6c.52 0 .95.43.95.95v1.2a.55.55 0 0 1-.55.55H8.6a.55.55 0 0 1-.55-.55V5Zm7.48 6.53a.95.95 0 0 0-1.36-1.32l-3.32 3.42-1.32-1.32a.95.95 0 1 0-1.34 1.34l2 2a.95.95 0 0 0 1.36-.01l3.98-4.11Z"
      />
    </svg>
  );
}

function SolidGroupsIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
    </svg>
  );
}

function SolidMeetingsIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z" />
    </svg>
  );
}

function SolidStudentLookupIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z"
      />
    </svg>
  );
}

function SolidCoordinatorIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z" />
    </svg>
  );
}

function SolidBellIcon({ size = 21, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2a1.1 1.1 0 0 1 1.1 1.1v.58a6.85 6.85 0 0 1 5.75 6.75v3.52l1.34 2.02A1.35 1.35 0 0 1 19.06 18H4.94a1.35 1.35 0 0 1-1.13-2.03l1.34-2.02v-3.52a6.85 6.85 0 0 1 5.75-6.75V3.1A1.1 1.1 0 0 1 12 2ZM9.1 19.45a2.95 2.95 0 0 0 5.8 0H9.1Z" />
    </svg>
  );
}

function SolidProfileIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 6.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Zm-5.4 10.6a7.72 7.72 0 0 0 10.8 0 6.2 6.2 0 0 0-10.8 0Z"
      />
    </svg>
  );
}

function SolidSunIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1.75a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0V2.85A1.1 1.1 0 0 1 12 1.75Zm0 16.7a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0v-1.55a1.1 1.1 0 0 1 1.1-1.1ZM4.75 4.75a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56Zm11.84 11.84a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56ZM1.75 12a1.1 1.1 0 0 1 1.1-1.1H4.4a1.1 1.1 0 1 1 0 2.2H2.85A1.1 1.1 0 0 1 1.75 12Zm16.7 0a1.1 1.1 0 0 1 1.1-1.1h1.55a1.1 1.1 0 1 1 0 2.2h-1.55a1.1 1.1 0 0 1-1.1-1.1ZM4.75 19.25a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0ZM16.59 7.41a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0Z" />
    </svg>
  );
}

function SolidMoonIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.63 2.55a.9.9 0 0 1 .98 1.02 7.45 7.45 0 0 0 8.82 8.82.9.9 0 0 1 1.02.98A9.75 9.75 0 1 1 11.63 2.55Z" />
    </svg>
  );
}

function SolidLogoutIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M5.75 3.25A2.75 2.75 0 0 0 3 6v12a2.75 2.75 0 0 0 2.75 2.75h5.5a1.1 1.1 0 1 0 0-2.2h-5.5a.55.55 0 0 1-.55-.55V6c0-.3.25-.55.55-.55h5.5a1.1 1.1 0 1 0 0-2.2h-5.5Zm10.42 4.17a1.1 1.1 0 0 1 1.56 0l3.48 3.48a1.55 1.55 0 0 1 0 2.2l-3.48 3.48a1.1 1.1 0 1 1-1.56-1.56l1.6-1.6H10.5a1.1 1.1 0 1 1 0-2.2h7.27l-1.6-1.6a1.1 1.1 0 0 1 0-1.56Z" />
    </svg>
  );
}

function SolidSpinnerIcon({ size = 18, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('animate-spin', className)}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3.2" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SolidMenuIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="3" y="4.75" width="18" height="2.6" rx="1.3" />
      <rect x="3" y="10.7" width="14" height="2.6" rx="1.3" />
      <rect x="3" y="16.65" width="18" height="2.6" rx="1.3" />
    </svg>
  );
}

function SolidCloseIcon({ size = 19, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" />
    </svg>
  );
}

function SolidSidebarCollapseIcon({ size = 18, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3.5A2.5 2.5 0 0 0 2.5 6v12A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V6A2.5 2.5 0 0 0 19 3.5H5ZM9 6v12h10a.5.5 0 0 0 .5-.5v-11A.5.5 0 0 0 19 6H9Zm6.78 3.47a.85.85 0 0 1 0 1.2L14.45 12l1.33 1.33a.85.85 0 1 1-1.2 1.2l-1.93-1.93a.85.85 0 0 1 0-1.2l1.93-1.93a.85.85 0 0 1 1.2 0Z"
      />
    </svg>
  );
}

function SolidSidebarExpandIcon({ size = 18, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3.5A2.5 2.5 0 0 0 2.5 6v12A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V6A2.5 2.5 0 0 0 19 3.5H5ZM9 6v12h10a.5.5 0 0 0 .5-.5v-11A.5.5 0 0 0 19 6H9Zm3.47 3.47a.85.85 0 0 1 1.2 0l1.93 1.93a.85.85 0 0 1 0 1.2l-1.93 1.93a.85.85 0 1 1-1.2-1.2L13.8 12l-1.33-1.33a.85.85 0 0 1 0-1.2Z"
      />
    </svg>
  );
}

function SolidSearchIcon({ size = 19, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z"
      />
    </svg>
  );
}

/* -------------------------------------------------------
   Faculty Navigation Configuration
------------------------------------------------------- */

const NAV = [
  {
    to: '/faculty/dashboard',
    label: 'Review Queue',
    icon: SolidReviewQueueIcon,
    section: 'workspace',
    end: true,
    keywords: 'queue submissions evaluate grade review dashboard',
  },
  {
    to: '/faculty/groups',
    label: 'Submission Groups',
    icon: SolidGroupsIcon,
    section: 'workspace',
    end: true,
    keywords: 'teams squads student groups cohorts',
  },
  {
    to: '/faculty/meetings',
    label: 'Meetings & Supervision',
    icon: SolidMeetingsIcon,
    section: 'workspace',
    end: true,
    keywords: 'schedule supervision calls meetings sessions',
  },
  {
    to: '/faculty/student-lookup',
    label: 'Student Lookup',
    icon: SolidStudentLookupIcon,
    section: 'workspace',
    end: true,
    keywords: 'find search student roll directory',
  },
  {
    to: '/faculty/profile',
    label: 'Profile',
    icon: SolidProfileIcon,
    section: 'account',
    end: true,
    keywords: 'faculty bio department settings account',
  },
  {
    to: '/admin/dashboard',
    label: 'Faculty Overview',
    icon: SolidCoordinatorIcon,
    section: 'administration',
    roles: ['coordinator', 'admin'],
    end: true,
    keywords: 'admin coordinator overview reports',
  },
];

const MOBILE_BOTTOM_TABS = [
  { to: '/faculty/dashboard', label: 'Queue', icon: SolidReviewQueueIcon, end: true },
  { to: '/faculty/groups', label: 'Groups', icon: SolidGroupsIcon, end: true },
  { to: '/faculty/meetings', label: 'Meetings', icon: SolidMeetingsIcon, end: true },
  { to: '/faculty/profile', label: 'Profile', icon: SolidProfileIcon, end: true },
];

const WIDTH_KEY = 'rf-faculty-sidebar-width';
const COLLAPSE_KEY = 'rf-faculty-sidebar-collapsed';

const SIDEBAR_ICON = 74;
const SIDEBAR_ICON_SNAP = 140;
const SIDEBAR_MIN_EXPANDED = 216;
const SIDEBAR_MAX = 350;
const SIDEBAR_DEFAULT = 260;

const scrollbarClass = 'rf-faculty-scrollbar overflow-y-auto overflow-x-hidden';

function clampDragWidth(n) {
  return Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_ICON, Math.round(n)));
}

/* -------------------------------------------------------
   Clean SaaS Navigation Group (Rounded Pills + Larger Icons)
------------------------------------------------------- */

function NavSection({ title, items, iconOnly, onNavigate }) {
  if (!items.length) return null;

  return (
    <div className={cn('mb-5', iconOnly && 'mb-3.5')}>
      {title && !iconOnly ? (
        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          {title}
        </p>
      ) : null}

      {title && iconOnly ? (
        <div className="mx-auto mb-2.5 h-px w-6 bg-zinc-200 dark:bg-zinc-800" />
      ) : null}

      <ul className="space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="min-w-0">
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              title={iconOnly ? label : undefined}
              aria-label={label}
              className={({ isActive }) =>
                cn(
                  'relative flex touch-manipulation items-center rounded-full font-medium transition-colors duration-150 active:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:active:bg-zinc-700',
                  iconOnly
                    ? 'mx-auto h-11 w-11 justify-center'
                    : 'min-h-11 w-full gap-2.5 px-2.5 py-1.5 text-sm',
                  isActive
                    ? 'bg-zinc-200 font-semibold text-zinc-950 hover:bg-zinc-200 dark:bg-zinc-700 dark:text-white dark:hover:bg-zinc-700'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'relative grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors duration-200 motion-reduce:transition-none',
                      isActive
                        ? 'bg-white text-zinc-950 dark:bg-zinc-900 dark:text-zinc-100'
                        : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
                    )}
                  >
                    <Icon size={iconOnly ? 19 : 18} />
                  </span>

                  {!iconOnly ? (
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                  ) : null}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------
   Quick Command Palette Modal (Ctrl+K / ⌘K)
------------------------------------------------------- */

function CommandPaletteModal({ open, onClose, onNavigate, onToggleTheme, theme, items }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const actions = useMemo(() => {
    const navActions = items.map((item) => ({
      id: item.to,
      label: item.label,
      hint: item.to.replace(/^\/(faculty|admin)\//, ''),
      icon: item.icon,
      keywords: item.keywords || '',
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
  }, [items, onNavigate, onToggleTheme, onClose, theme]);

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
      const timer = setTimeout(() => inputRef.current?.focus(), 25);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/45 p-3.5 pt-[10vh] transition-opacity sm:p-4 sm:pt-[12vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation"
        onKeyDown={handleKeyDown}
        className="rf-modal-enter w-full max-w-lg overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex items-center gap-3 border-b border-zinc-200/80 px-4 py-3.5 dark:border-zinc-800">
          <SolidSearchIcon size={18} className="shrink-0 text-zinc-950 dark:text-white" />
          <input
            ref={inputRef}
            type="search"
            aria-label="Search faculty workspace pages and actions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page or run action..."
            className="min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500 sm:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 touch-manipulation rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
          >
            ESC
          </button>
        </div>

        <div className="rf-faculty-scrollbar max-h-[60vh] overflow-y-auto overscroll-contain p-2 sm:max-h-80">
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
                        'flex w-full touch-manipulation items-center justify-between gap-3 rounded-full px-4 py-2.5 text-left text-sm transition-colors',
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-700 dark:text-zinc-200',
                      )}
                    >
                      <span className="flex items-center gap-3 font-medium">
                        <span
                          className={cn(
                            'grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors duration-150 motion-reduce:transition-none',
                            active
                              ? 'bg-white/15 text-white dark:bg-zinc-900/10 dark:text-zinc-950'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
                          )}
                        >
                          <Icon size={17} />
                        </span>
                        {item.label}
                      </span>
                      <span
                        className={cn(
                          'text-xs capitalize',
                          active ? 'text-zinc-300 dark:text-zinc-700' : 'text-zinc-500 dark:text-zinc-400',
                        )}
                      >
                        {item.hint}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No matching pages found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Main Faculty Application Shell
------------------------------------------------------- */

// A single shared shell for both faculty and coordinator routes.
const FacultyLayoutContext = createContext(false);
export function FacultyWorkspaceBoundary({ children }) {
  const alreadyInsideLayout = useContext(FacultyLayoutContext);
  return alreadyInsideLayout ? children : <FacultyLayout>{children}</FacultyLayout>;
}

export default function FacultyLayout({ children } = {}) {
  const { profile, user, role, signOut } = useAuth();
  const workspaceRole = String(profile?.role || role || '').trim().toLowerCase();
  const canOpenAdmin = ['coordinator', 'admin'].includes(workspaceRole);
  const homePath = canOpenAdmin ? '/admin/dashboard' : '/faculty/dashboard';
  const workspaceLabel = canOpenAdmin ? 'Coordinator Workspace' : BRAND.tagline;
  const mobileTabs = canOpenAdmin ? [{ to: '/admin/dashboard', label: 'Overview', icon: SolidCoordinatorIcon, end: true }, ...MOBILE_BOTTOM_TABS.slice(1)] : MOBILE_BOTTOM_TABS;
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );

  const mobileMenuButtonRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  // Touch swipe-to-close state for mobile drawer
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
      if (Number.isFinite(stored) && stored >= SIDEBAR_ICON) {
        return clampDragWidth(stored);
      }
    } catch {
      /* ignore */
    }
    return SIDEBAR_DEFAULT;
  });

  const [isResizing, setIsResizing] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startW: 0 });

  const iconOnly = forceCollapsed || sidebarWidth < SIDEBAR_ICON_SNAP;
  const desktopWidth = forceCollapsed || iconOnly ? SIDEBAR_ICON : sidebarWidth;

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
    enabled: Boolean(user),
    refetchInterval: 180_000,
    refetchIntervalInBackground: false,
    staleTime: 60_000,
    retry: 1,
  });

  const unreadCount = Array.isArray(notificationsData?.notifications)
    ? notificationsData.notifications.filter((n) => !n.is_read).length
    : 0;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncViewport = () => setIsDesktop(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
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

  useEffect(() => {
    setMobileOpen(false);
    setDrawerDragX(0);
    setIsSwipingDrawer(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const drawer = mobileDrawerRef.current;
    const opener = mobileMenuButtonRef.current;
    drawer?.querySelector('button')?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      if (opener?.getClientRects().length) opener.focus();
    };
  }, [mobileOpen]);

  useLayoutEffect(() => {
    const resetScroll = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname]);

  const handleDrawerKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setMobileOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = Array.from(
      mobileDrawerRef.current?.querySelectorAll('a[href], button:not([disabled])') || [],
    );
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  const handleDrawerTouchStart = (e) => {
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

    if (!isSwipingDrawer && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      setIsSwipingDrawer(true);
    }
    if (isSwipingDrawer || (dx < -8 && Math.abs(dx) > Math.abs(dy))) {
      setDrawerDragX(Math.min(0, dx));
    }
  };

  const handleDrawerTouchEnd = () => {
    if (!swipeStartRef.current.tracking) return;
    swipeStartRef.current.tracking = false;
    if (drawerDragX < -72) {
      setMobileOpen(false);
    }
    setDrawerDragX(0);
    setIsSwipingDrawer(false);
  };

  const onPointerMove = useCallback((event) => {
    if (!dragRef.current.active) return;
    const delta = event.clientX - dragRef.current.startX;
    const next = clampDragWidth(dragRef.current.startW + delta);
    setSidebarWidth(next);
    if (next >= SIDEBAR_MIN_EXPANDED) {
      setForceCollapsed(false);
    }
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
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startW,
    };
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
      setSidebarWidth((w) =>
        w < SIDEBAR_MIN_EXPANDED ? SIDEBAR_DEFAULT : w,
      );
    } else {
      setForceCollapsed(true);
    }
  }

  const visibleNav = useMemo(
    () => NAV.filter((item) => !item.roles || item.roles.includes(workspaceRole)),
    [workspaceRole],
  );

  const workspaceItems = visibleNav.filter((item) => item.section === 'workspace');
  const accountItems = visibleNav.filter((item) => item.section === 'account');
  const adminItems = visibleNav.filter((item) => item.section === 'administration');

  function closeMobile() {
    setMobileOpen(false);
  }

  async function handleSignOut() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      queryClient.removeQueries({ queryKey: ['notifications'] });
      navigate('/auth', { replace: true });
    } catch (error) {
      console.error('Faculty sign-out failed:', error);
      setLoggingOut(false);
    }
  }

  const circularIconButtonClass =
    'inline-flex shrink-0 touch-manipulation items-center justify-center rounded-full border border-zinc-200/90 bg-white text-zinc-700 shadow-2xs transition-[background-color,color,transform] duration-150 hover:bg-zinc-100 active:scale-95 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800';

  function SidebarBody({ isMobile = false }) {
    const showIconsOnly = isMobile ? false : iconOnly;
    const displayName = profile?.full_name || (canOpenAdmin ? 'Coordinator' : 'Faculty');
    const initial = (displayName || user?.email || '?').charAt(0).toUpperCase();

    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#0e0e11]">
        {/* Brand Header */}
        <div
          className={cn(
            'flex shrink-0 items-center border-b border-zinc-200/80 dark:border-zinc-800/80',
            showIconsOnly ? 'flex-col gap-2.5 px-2 py-4' : 'justify-between gap-2.5 px-4 py-4',
            isMobile && 'pr-14',
          )}
        >
          {!showIconsOnly ? (
            <Link
              to={homePath}
              onClick={closeMobile}
              className="flex min-w-0 flex-1 touch-manipulation items-center gap-3 rounded-full py-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
            >
              <BrandLogo size={38} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15.5px] font-bold tracking-tight text-zinc-950 dark:text-white">
                  {BRAND.name}
                </p>
                <p className="truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {workspaceLabel}
                </p>
              </div>
            </Link>
          ) : (
            <Link to={homePath} title={BRAND.name}>
              <BrandLogo size={38} />
            </Link>
          )}

          {!isMobile ? (
            <button
              type="button"
              onClick={toggleCollapse}
              className={cn(circularIconButtonClass, 'h-9 w-9')}
              title={showIconsOnly ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={showIconsOnly ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {showIconsOnly ? (
                <SolidSidebarExpandIcon size={17} />
              ) : (
                <SolidSidebarCollapseIcon size={17} />
              )}
            </button>
          ) : null}
        </div>

        {/* Quick Command Search Pill inside Sidebar */}
        <div className={cn('shrink-0 pt-3.5', showIconsOnly ? 'px-2' : 'px-3.5')}>
          {!showIconsOnly ? (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex h-10 w-full touch-manipulation items-center justify-between gap-2 rounded-full border border-zinc-200/90 bg-zinc-50/90 px-3.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100/80 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:bg-zinc-900"
            >
              <span className="flex items-center gap-2.5">
                <SolidSearchIcon size={16} className="text-zinc-400" />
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

        {/* Navigation Sections */}
        <nav
          aria-label="Faculty navigation"
          className={cn(
            'min-h-0 flex-1 overscroll-contain py-3.5',
            scrollbarClass,
            showIconsOnly ? 'px-2' : 'px-3',
          )}
        >
          <NavSection
            title="Faculty Workspace"
            items={workspaceItems}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
          />
          <NavSection
            title="Account"
            items={accountItems}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
          />
          <NavSection
            title="Administration"
            items={adminItems}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
          />
        </nav>

        {/* Bottom Profile, Theme & Session Footer */}
        <div
          className={cn(
            'shrink-0 border-t border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800/80 dark:bg-zinc-900/40',
            showIconsOnly
              ? 'space-y-2 p-2.5'
              : 'space-y-2.5 p-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] lg:pb-3',
          )}
        >
          {!showIconsOnly ? (
            <>
              <Link
                to="/faculty/profile"
                onClick={closeMobile}
                className="flex touch-manipulation items-center gap-3 rounded-full border border-zinc-200/85 bg-white p-2 pr-3.5 shadow-2xs transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/95 dark:hover:bg-zinc-900"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-900 text-xs font-bold text-white">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initial}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold leading-tight text-zinc-900 dark:text-white">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                    {user?.email || 'Faculty Account'}
                  </p>
                </div>
              </Link>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className={cn(
                    circularIconButtonClass,
                    'h-11 w-full gap-2 text-xs font-semibold lg:h-9.5',
                  )}
                  title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? (
                    <>
                      <SolidSunIcon size={isMobile ? 20 : 17} className="text-zinc-700 dark:text-zinc-200" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <SolidMoonIcon size={isMobile ? 20 : 17} />
                      <span>Dark</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={loggingOut}
                  className="inline-flex h-11 w-full touch-manipulation items-center justify-center gap-2 rounded-full border border-rose-200/90 bg-rose-50/90 px-3 text-xs font-semibold text-rose-600 shadow-2xs transition-all hover:bg-rose-100/80 disabled:cursor-not-allowed disabled:opacity-75 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25 lg:h-9.5"
                  title={loggingOut ? 'Logging out...' : 'Sign out'}
                  aria-label="Sign out"
                >
                  {loggingOut ? (
                    <>
                      <SolidSpinnerIcon size={isMobile ? 18 : 16} />
                      <span className="truncate">Logging out...</span>
                    </>
                  ) : (
                    <>
                      <SolidLogoutIcon size={isMobile ? 20 : 17} />
                      <span>Logout</span>
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Link
                to="/faculty/profile"
                title={displayName}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-zinc-900 text-xs font-bold text-white"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initial}</span>
                )}
              </Link>

              <button
                type="button"
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label="Toggle theme"
                className={cn(circularIconButtonClass, 'h-9.5 w-9.5')}
              >
                {theme === 'dark' ? (
                  <SolidSunIcon size={18} className="text-zinc-700 dark:text-zinc-200" />
                ) : (
                  <SolidMoonIcon size={18} />
                )}
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={loggingOut}
                title={loggingOut ? 'Logging out...' : 'Sign out'}
                aria-label={loggingOut ? 'Logging out...' : 'Sign out'}
                className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-full border border-rose-200/80 bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-75 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
              >
                {loggingOut ? <SolidSpinnerIcon size={17} /> : <SolidLogoutIcon size={18} />}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <FacultyLayoutContext.Provider value={true}>
    <div className="min-h-dvh overflow-x-clip bg-[#FAFAFA] text-zinc-950 antialiased selection:bg-zinc-500/20 dark:bg-[#09090B] dark:text-zinc-50">
      <style>{`
        html {
          scrollbar-gutter: stable;
          -webkit-tap-highlight-color: transparent;
        }
        @keyframes rfPageEnter {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes rfModalEnter {
          from {
            opacity: 0;
            transform: scale(0.97) translateY(-6px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .rf-page-enter {
          animation: rfPageEnter 200ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .rf-modal-enter {
          animation: rfModalEnter 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .rf-page-enter, .rf-modal-enter {
            animation: none !important;
          }
        }
        /* Keep any bottom-pinned Edit Profile bar cleanly above the mobile bottom dock */
        @media (max-width: 1023px) {
          [data-profile-actions],
          .profile-edit-bar,
          .edit-profile-bar {
            bottom: calc(5.25rem + env(safe-area-inset-bottom)) !important;
            margin-bottom: 1rem;
          }

          /* Mobile & Tablet: hide floating AI launcher circle + quick suggestion pills (use dock AI tab) */
          body > div.fixed:has(button[aria-label*="AI" i]):not([role="dialog"]),
          body > button.fixed[aria-label*="AI" i],
          #root ~ div.fixed:has(button[aria-label*="AI" i]):not([role="dialog"]),
          #root ~ button.fixed[aria-label*="AI" i],
          .rf-ai-launcher,
          .rf-floating-ai {
            display: none !important;
          }
        }
        .rf-faculty-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: transparent transparent;
        }
        .rf-faculty-scrollbar:hover {
          scrollbar-color: #a1a1aa transparent;
        }
        .dark .rf-faculty-scrollbar:hover {
          scrollbar-color: #52525b transparent;
        }
        .rf-faculty-scrollbar::-webkit-scrollbar { width: 4px; }
        .rf-faculty-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .rf-faculty-scrollbar::-webkit-scrollbar-thumb {
          background: transparent;
          border-radius: 9999px;
        }
        .rf-faculty-scrollbar:hover::-webkit-scrollbar-thumb { background: #a1a1aa; }
        .dark .rf-faculty-scrollbar:hover::-webkit-scrollbar-thumb { background: #52525b; }
      `}</style>

      {/* Always-Mounted GPU-Accelerated Mobile Drawer */}
      <div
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
          id="faculty-mobile-drawer"
          ref={mobileDrawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Faculty navigation menu"
          onKeyDown={handleDrawerKeyDown}
          onTouchStart={handleDrawerTouchStart}
          onTouchMove={handleDrawerTouchMove}
          onTouchEnd={handleDrawerTouchEnd}
          style={{
            transform: mobileOpen
              ? `translate3d(${drawerDragX}px, 0, 0)`
              : 'translate3d(-105%, 0, 0)',
            transition: isSwipingDrawer
              ? 'none'
              : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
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
          <SidebarBody isMobile />
        </aside>
      </div>

      {/* Quick Navigation Command Palette */}
      <CommandPaletteModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={(path) => {
          setCommandOpen(false);
          navigate(path);
        }}
        onToggleTheme={toggleTheme}
        theme={theme}
        items={visibleNav}
      />

      <div className="flex w-full min-w-0">
        {/* Desktop Full-Height Docked Sidebar */}
        <div
          className={cn(
            'sticky top-0 hidden h-dvh shrink-0 lg:flex',
            isResizing && 'select-none',
          )}
          style={{
            width: desktopWidth,
            transition: isResizing
              ? 'none'
              : 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <aside
            className="min-w-0 flex-1 overflow-hidden border-r border-zinc-200/85 bg-white dark:border-zinc-800/85 dark:bg-[#0e0e11]"
            style={{
              width: desktopWidth,
              transition: isResizing
                ? 'none'
                : 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <SidebarBody />
          </aside>

          {/* Hairline Resize Handle */}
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
                setSidebarWidth((w) =>
                  clampDragWidth(
                    Math.max(SIDEBAR_ICON, (forceCollapsed ? SIDEBAR_ICON : w) - 20),
                  ),
                );
              }
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                setForceCollapsed(false);
                setSidebarWidth((w) =>
                  clampDragWidth((forceCollapsed ? SIDEBAR_ICON : w) + 20),
                );
              }
            }}
            title="Drag to resize · Double-click to reset"
            className="group relative z-20 -ml-1 w-2 shrink-0 cursor-col-resize touch-none"
          >
            <span
              className={cn(
                'absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 transition-colors duration-150',
                'bg-zinc-200 dark:bg-zinc-800',
                isResizing && 'bg-zinc-700 dark:bg-zinc-400',
              )}
            />
          </div>
        </div>

        {/* Right Workspace Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile-Only Spacious Sticky Header */}
          <header
            className={cn(
              'sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-1 border-b border-zinc-200/85 bg-white px-2.5 transition-shadow duration-200 dark:border-zinc-800/85 dark:bg-zinc-950 sm:px-5 lg:hidden',
              isScrolled && 'shadow-sm',
            )}
          >
            {/* Left: Circular Menu Button + Project Logo */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
              <button
                type="button"
                ref={mobileMenuButtonRef}
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-controls="faculty-mobile-drawer"
                aria-haspopup="dialog"
                className={cn(circularIconButtonClass, 'h-11 w-11')}
                aria-label="Open menu"
              >
                <SolidMenuIcon size={20} />
              </button>

              <Link
                to={homePath}
                aria-label={BRAND.name}
                title={BRAND.name}
                className="touch-manipulation rounded-full transition-transform"
              >
                <BrandLogo size={40} />
              </Link>
            </div>

            {/* Right: Circular Search, Dark Mode, Notifications, Student Lookup */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className={cn(circularIconButtonClass, 'h-11 w-11')}
                aria-label="Search workspace"
                title="Search"
              >
                <SolidSearchIcon size={19} />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className={cn(circularIconButtonClass, 'h-11 w-11')}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <SolidSunIcon size={21} className="text-zinc-700 dark:text-zinc-200" />
                ) : (
                  <SolidMoonIcon size={21} />
                )}
              </button>

              <NavLink
                to="/faculty/dashboard"
                aria-label={unreadCount > 0 ? `Alerts, ${unreadCount} unread` : 'Review Queue'}
                title="Review Queue"
                className={cn(circularIconButtonClass, 'relative h-11 w-11')}
              >
                <SolidBellIcon size={21} />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:bg-zinc-100 dark:text-zinc-950 dark:ring-zinc-950">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/faculty/student-lookup"
                aria-label="Student Lookup"
                title="Student Lookup"
                className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full bg-zinc-900 text-white shadow-sm transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:bg-zinc-100 dark:text-zinc-950"
              >
                <SolidGroupsIcon size={20} />
              </NavLink>
            </div>
          </header>

          {/* Main Routed Workspace Content */}
          <main
            className={cn(
              'min-h-[calc(100dvh-4rem)] min-w-0 flex-1 lg:min-h-dvh',
              'pb-[calc(7.5rem+env(safe-area-inset-bottom))] lg:pb-0',
            )}
          >
            <div
              key={location.pathname}
              className="rf-page-enter mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
            >
              {children ?? <Outlet />}
            </div>

            {/* Desktop-Only Floating AI Chat (Unmounted on Mobile/Tablet) */}
            {user?.id && isDesktop && (
              <ResearchFlowChat key={`${user.id}-desktop`} workspace="faculty" />
            )}
          </main>
        </div>
      </div>

      {/* Mobile & Tablet Floating Bottom Dock with Faculty AI */}
      <nav
        aria-label="Mobile quick navigation"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(0.65rem+env(safe-area-inset-bottom))] z-40 px-2.5 lg:hidden"
      >
        <ul className="pointer-events-auto mx-auto grid max-w-[26rem] grid-cols-5 items-center gap-1 rounded-[1.6rem] border border-zinc-200/90 bg-white/95 p-1.5 shadow-[0_10px_30px_-12px_rgba(24,24,27,0.32)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 dark:shadow-black/50">
          {mobileTabs.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'group relative flex min-h-[3.35rem] touch-manipulation flex-col items-center justify-center gap-1 rounded-2xl px-0.5 pb-1.5 pt-1 text-[10px] font-medium leading-none transition-[background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500',
                    isActive
                      ? 'bg-zinc-100 font-semibold text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'grid h-8 w-8 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-150 group-active:scale-90 motion-reduce:transition-none',
                        isActive
                          ? 'bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50'
                          : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300',
                      )}
                    >
                      <Icon size={20} />
                    </span>
                    <span className="max-w-full truncate leading-none">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}

          {user?.id && !isDesktop && (
            <li className="rf-mobile-ai-slot min-w-0">
              <ResearchFlowChat key={`${user.id}-mobile`} workspace="faculty" mobileNav />
            </li>
          )}
        </ul>
      </nav>
    </div>
    </FacultyLayoutContext.Provider>
  );
}