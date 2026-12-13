import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation, matchPath } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  FolderKanban,
  KeyRound,
  ListChecks,
  Bell,
  Lightbulb,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  FilePlus2,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  MailOpen,
  Video,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import { useTheme } from '../../lib/ThemeContext';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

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
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      {/* stacked layers = modules of a project */}
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet:
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  orange:
    'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  neutral:
    'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const iconControl =
  'inline-flex shrink-0 items-center justify-center rounded-[12px] border border-slate-200 bg-white text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-200';

const PRIMARY_NAV = [
  { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard, tone: 'sky' },
  { to: '/app/projects', label: 'My Projects', icon: FolderKanban, tone: 'violet' },
  { to: '/app/groups', label: 'My Groups', icon: Users, tone: 'emerald' },
  { to: '/app/projects/new', label: 'New Project', icon: FilePlus2, tone: 'violet' },
  { to: '/app/projects/join', label: 'Join by ID', icon: KeyRound, tone: 'sky' },
];

const SECONDARY_NAV = [
  { to: '/app/ideas', label: 'Ideas Library', icon: Lightbulb, tone: 'amber' },
  { to: '/app/tasks', label: 'My Tasks', icon: ListChecks, tone: 'emerald' },
  { to: '/app/meetings', label: 'Meeting Room', icon: Video, tone: 'violet' },
  { to: '/app/invitations', label: 'Invitations', icon: MailOpen, tone: 'sky' },
  { to: '/app/notifications', label: 'Notifications', icon: Bell, tone: 'orange' },
];

const ACCOUNT_NAV = [
  { to: '/app/profile', label: 'Profile', icon: UserRound, tone: 'violet' },
  { to: '/app/settings', label: 'Settings', icon: Settings, tone: 'neutral' },
];

const WIDTH_KEY = 'rf-sidebar-width';
const COLLAPSE_KEY = 'rf-sidebar-collapsed';

/** Icon-only rail width */
const SIDEBAR_ICON = 72;
/** Below this → snap to icon-only */
const SIDEBAR_ICON_SNAP = 140;
/** Minimum expanded labels width */
const SIDEBAR_MIN_EXPANDED = 200;
const SIDEBAR_MAX = 380;
const SIDEBAR_DEFAULT = 248;

const scrollbarClass = 'rf-scrollbar overflow-y-auto overflow-x-hidden';

function clampDragWidth(n) {
  return Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_ICON, Math.round(n)));
}

function NavSection({ title, items, iconOnly, onNavigate, unreadCount = 0 }) {
  return (
    <div className={cn('mb-5', iconOnly && 'mb-3')}>
      {title && !iconOnly ? (
        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
          {title}
        </p>
      ) : null}

      {title && iconOnly ? (
        <div className="mx-auto mb-2 h-px w-6 bg-neutral-200 dark:bg-white/10" />
      ) : null}

      <ul className={cn('space-y-0.5', iconOnly && 'space-y-1')}>
        {items.map(({ to, label, icon: Icon, tone = 'neutral' }) => {
          const isNotifications = to === '/app/notifications';
          const showBadge = isNotifications && unreadCount > 0;

          return (
            <li key={to}>
              <NavLink
                to={to}
                end={
                  to === '/app/dashboard' ||
                  to === '/app/groups' ||
                  to === '/app/projects'
                }
                onClick={onNavigate}
                title={
                  iconOnly
                    ? `${label}${showBadge ? ` (${unreadCount} unread)` : ''}`
                    : undefined
                }
                aria-label={
                  isNotifications
                    ? `${label}${showBadge ? `, ${unreadCount} unread` : ''}`
                    : label
                }
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center rounded-[16px] text-sm font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500',
                    iconOnly
                      ? 'mx-auto h-10 w-10 justify-center'
                      : 'gap-3 px-2.5 py-2',
                    isActive
                      ? 'bg-indigo-50 font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cn(
                      'relative inline-flex shrink-0 items-center justify-center rounded-[12px] transition-colors',
                      iconOnly ? 'h-9 w-9' : 'h-8 w-8',
                      isActive
                        ? 'bg-indigo-100 text-indigo-700 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-400/20 dark:text-indigo-200 dark:ring-indigo-400/30'
                        : TONES[tone],
                    )}>
                      <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                      {showBadge && (
                        <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white dark:ring-neutral-950">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </span>

                    {!iconOnly ? (
                      <span
                        className={cn(
                          'min-w-0 flex-1 truncate transition-opacity duration-200',
                          'opacity-100',
                        )}
                      >
                        {label}
                      </span>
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

export default function AppLayout() {
  const { profile, user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const fullWidth = [
    '/app/dashboard',
    '/app/invitations',
    '/app/notifications',
    '/app/meetings/:meetingId?',
  ].some((path) => matchPath(path, location.pathname));
  const queryClient = useQueryClient();

  const [mobileOpen, setMobileOpen] = useState(false);

  /** Explicit collapse from button (true = force icon rail) */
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

  /** Icon-only when forced OR width dragged narrow */
  const iconOnly = forceCollapsed || sidebarWidth < SIDEBAR_ICON_SNAP;
  const desktopWidth = forceCollapsed
    ? SIDEBAR_ICON
    : iconOnly
      ? SIDEBAR_ICON
      : sidebarWidth;

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
    enabled: Boolean(user),
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
    staleTime: 5000,
    retry: 1,
  });

  const unreadCount = Array.isArray(notificationsData?.notifications)
    ? notificationsData.notifications.filter((n) => !n.is_read).length
    : 0;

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
  }, [location.pathname]);

  useLayoutEffect(() => {
    if (fullWidth) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [fullWidth, location.pathname]);

  const onPointerMove = useCallback((event) => {
    if (!dragRef.current.active) return;
    const delta = event.clientX - dragRef.current.startX;
    const next = clampDragWidth(dragRef.current.startW + delta);
    setSidebarWidth(next);
    /* Dragging out of icon range clears force-collapse */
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

    /* Smooth snap: narrow → icon rail, mid → min expanded */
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

  async function handleSignOut() {
    try {
      await signOut();
      queryClient.removeQueries({ queryKey: ['notifications'] });
      navigate('/auth', { replace: true });
    } catch {
      /* keep page */
    }
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  function SidebarBody({ isMobile = false }) {
    const showIconsOnly = isMobile ? false : iconOnly;
    const displayName = profile?.full_name || 'Student';
    const initial = (displayName || user?.email || '?').charAt(0).toUpperCase();

    return (
      <div className="flex h-full flex-col">
        <div
          className={cn(
            'flex shrink-0 items-center border-b border-slate-200 dark:border-white/10',
            showIconsOnly ? 'flex-col gap-2 px-2 py-3' : 'gap-3 px-3.5 py-3.5',
            isMobile && 'pr-14',
          )}
        >
          <BrandMark size={36} />

          {!showIconsOnly ? (
            <div className="min-w-0 flex-1 overflow-hidden">
              <p className="truncate text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">
                {BRAND.name}
              </p>
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                {BRAND.tagline}
              </p>
            </div>
          ) : null}

          {!isMobile ? (
            <button
              type="button"
              onClick={toggleCollapse}
              className={cn(
                iconControl,
                showIconsOnly ? 'h-8 w-8' : 'h-9 w-9',
              )}
              title={showIconsOnly ? 'Expand sidebar' : 'Minimize sidebar'}
              aria-label={showIconsOnly ? 'Expand sidebar' : 'Minimize sidebar'}
            >
              {showIconsOnly ? (
                <PanelLeftOpen aria-hidden="true" size={16} strokeWidth={1.8} />
              ) : (
                <PanelLeftClose aria-hidden="true" size={16} strokeWidth={1.8} />
              )}
            </button>
          ) : null}
        </div>

        <nav
          aria-label="Workspace navigation"
          className={cn(
            'min-h-0 flex-1 py-3',
            scrollbarClass,
            showIconsOnly ? 'px-1.5' : 'px-2.5',
          )}
        >
          <NavSection
            title="Workspace"
            items={PRIMARY_NAV}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
            unreadCount={unreadCount}
          />
          <NavSection
            title="Discover"
            items={SECONDARY_NAV}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
            unreadCount={unreadCount}
          />
          <NavSection
            title="Account"
            items={ACCOUNT_NAV}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
            unreadCount={unreadCount}
          />
        </nav>

        <div
          className={cn(
            'shrink-0 border-t border-slate-200 dark:border-white/10',
            showIconsOnly ? 'space-y-2 p-2' : 'p-3',
          )}
        >
          {!showIconsOnly ? (
            <div className="mb-2.5 flex items-center gap-2.5 rounded-xl px-1 py-1">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-100 ring-1 ring-neutral-200 dark:bg-white/10 dark:ring-white/10">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-200">
                    {initial}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-neutral-900 dark:text-white">
                  {displayName}
                </p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {user?.email}
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-neutral-100 ring-1 ring-neutral-200 dark:bg-white/10 dark:ring-white/10">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-200">
                  {initial}
                </span>
              )}
            </div>
          )}

          <div
            className={cn(
              'flex gap-1.5',
              showIconsOnly ? 'flex-col items-center' : '',
            )}
          >
            <button
              type="button"
              onClick={toggleTheme}
              className={cn(
                iconControl,
                showIconsOnly ? 'h-9 w-9' : 'h-9 flex-1',
              )}
              title={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun aria-hidden="true" size={17} strokeWidth={1.8} />
              ) : (
                <Moon aria-hidden="true" size={17} strokeWidth={1.8} />
              )}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className={cn(
                iconControl,
                'text-rose-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-300 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-200',
                showIconsOnly ? 'h-9 w-9' : 'h-9 flex-1',
              )}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut aria-hidden="true" size={17} strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-neutral-950 dark:text-neutral-50">
      <style>{`
        html { scrollbar-gutter: stable; }
        .rf-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: transparent transparent;
        }
        .rf-scrollbar:hover {
          scrollbar-color: #a3a3a3 transparent;
        }
        .dark .rf-scrollbar:hover {
          scrollbar-color: #737373 transparent;
        }
        .rf-scrollbar::-webkit-scrollbar { width: 4px; }
        .rf-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .rf-scrollbar::-webkit-scrollbar-thumb {
          background: transparent;
          border-radius: 9999px;
        }
        .rf-scrollbar:hover::-webkit-scrollbar-thumb { background: #a3a3a3; }
        .dark .rf-scrollbar:hover::-webkit-scrollbar-thumb { background: #737373; }
      `}</style>

      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-3 shadow-sm dark:border-white/10 dark:bg-neutral-950 sm:px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className={cn(iconControl, 'h-10 w-10')}
          aria-label="Open menu"
        >
          <Menu aria-hidden="true" size={18} strokeWidth={1.8} />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <BrandMark size={32} />
          <span className="truncate font-semibold tracking-tight">
            {BRAND.name}
          </span>
        </div>

        <NavLink
          to="/app/projects/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-[16px] bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          <FilePlus2 aria-hidden="true" size={16} strokeWidth={1.8} />
          New
        </NavLink>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40"
            aria-label="Close menu"
            onClick={closeMobile}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(100%,17.5rem)] flex-col overflow-hidden rounded-r-[24px] border-r border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-neutral-950">
            <button
              type="button"
              onClick={closeMobile}
              className={cn(iconControl, 'absolute right-3 top-3.5 z-10 h-9 w-9')}
              aria-label="Close menu"
            >
              <X aria-hidden="true" size={17} strokeWidth={1.8} />
            </button>
            <SidebarBody isMobile />
          </aside>
        </div>
      ) : null}

      <div className="flex w-full min-w-0">
        <div
          className={cn(
            'sticky top-0 hidden h-dvh shrink-0 lg:flex',
            isResizing && 'select-none',
          )}
          style={{
            width: desktopWidth,
            transition: isResizing
              ? 'none'
              : 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <aside
            className="my-2 ml-2 min-w-0 flex-1 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-950"
            style={{
              width: desktopWidth,
              transition: isResizing
                ? 'none'
                : 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <SidebarBody />
          </aside>

          {/* Resize handle — always available so you can drag out of icon mode */}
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
                  clampDragWidth(Math.max(SIDEBAR_ICON, (forceCollapsed ? SIDEBAR_ICON : w) - 20)),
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
            className="group relative z-20 -ml-1.5 w-3 shrink-0 cursor-col-resize touch-none"
          >
            <span
              className={cn(
                'absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-colors duration-150',
                'bg-transparent group-hover:bg-neutral-300 dark:group-hover:bg-white/20',
                isResizing && 'bg-indigo-500 dark:bg-indigo-400',
              )}
            />
            <span
              className={cn(
                'absolute left-1/2 top-1/2 h-10 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150',
                'bg-neutral-300 opacity-0 group-hover:opacity-100 dark:bg-white/25',
                isResizing &&
                  'h-12 bg-indigo-500 opacity-100 dark:bg-indigo-400',
              )}
            />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <div className={cn('w-full min-w-0', fullWidth ? 'max-w-none' : 'mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10')}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}