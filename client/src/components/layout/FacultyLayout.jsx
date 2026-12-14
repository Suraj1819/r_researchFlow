import ResearchFlowChat from '../ai/ResearchFlowChat.jsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  ClipboardList,
  FolderPlus,
  User,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  Search,
  CalendarDays,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import { useTheme } from '../../lib/ThemeContext';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

function BrandMark({ size = 40, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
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
  violet:
    'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  neutral:
    'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  violet: 'text-violet-600 dark:text-violet-300',
  amber: 'text-amber-600 dark:text-amber-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

const NAV = [
  {
    to: '/faculty/dashboard',
    label: 'Review Queue',
    icon: ClipboardList,
    tone: 'sky',
    section: 'workspace',
    end: true,
  },
  {
    to: '/faculty/groups',
    label: 'Submission Groups',
    icon: FolderPlus,
    tone: 'emerald',
    section: 'workspace',
    end: true,
  },
  {
    to: '/faculty/meetings',
    label: 'Meetings & Supervision',
    icon: CalendarDays,
    tone: 'violet',
    section: 'workspace',
    end: true,
  },
  {
    to: '/faculty/student-lookup',
    label: 'Student Lookup',
    icon: Search,
    tone: 'sky',
    section: 'workspace',
    end: true,
  },
  {
    to: '/faculty/profile',
    label: 'Profile',
    icon: User,
    tone: 'violet',
    section: 'account',
    end: true,
  },
  {
    to: '/admin/dashboard',
    label: 'Coordinator Overview',
    icon: LayoutDashboard,
    tone: 'neutral',
    section: 'administration',
    roles: ['coordinator', 'admin'],
    end: true,
  },
];

const WIDTH_KEY = 'rf-faculty-sidebar-width';
const COLLAPSE_KEY = 'rf-faculty-sidebar-collapsed';

const SIDEBAR_ICON = 72;
const SIDEBAR_ICON_SNAP = 140;
const SIDEBAR_MIN_EXPANDED = 200;
const SIDEBAR_MAX = 380;
const SIDEBAR_DEFAULT = 248;

const scrollbarClass = 'rf-faculty-scrollbar overflow-y-auto overflow-x-hidden';

function clampDragWidth(n) {
  return Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_ICON, Math.round(n)));
}

function NavigationSection({ title, items, iconOnly, onNavigate }) {
  if (!items.length) return null;

  return (
    <div className={cn('mb-5', iconOnly && 'mb-3')}>
      {!iconOnly ? (
        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
          {title}
        </p>
      ) : (
        <div className="mx-auto mb-2 h-px w-6 bg-neutral-200 dark:bg-white/10" />
      )}

      <ul className={cn('space-y-0.5', iconOnly && 'space-y-1')}>
        {items.map(({ to, label, icon: Icon, tone, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              title={iconOnly ? label : undefined}
              aria-label={label}
              className={({ isActive }) =>
                cn(
                  'group flex items-center rounded-2xl text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  iconOnly
                    ? 'mx-auto h-10 w-10 justify-center'
                    : 'gap-3 px-2.5 py-2',
                  isActive
                    ? 'bg-indigo-50 text-indigo-800 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {!iconOnly ? (
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        TONES[tone],
                        isActive &&
                          'ring-1 ring-neutral-200/80 dark:ring-white/15',
                      )}
                    >
                      <Icon size={15} strokeWidth={1.75} />
                    </span>
                  ) : (
                    <Icon size={18} strokeWidth={1.75} className={ICON[tone]} />
                  )}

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

export default function FacultyLayout() {
  const { profile, user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuButtonRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const drawer = mobileDrawerRef.current;
    const opener = mobileMenuButtonRef.current;
    drawer?.querySelector('button')?.focus();
    return () => {
      if (opener?.getClientRects().length) opener.focus();
    };
  }, [mobileOpen]);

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
  const [loggingOut, setLoggingOut] = useState(false);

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

  useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
    enabled: Boolean(user),
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
    staleTime: 5000,
    retry: 1,
  });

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

  const visibleNav = NAV.filter(
    (item) => !item.roles || item.roles.includes(profile?.role),
  );

  const workspaceItems = visibleNav.filter((item) => item.section === 'workspace');
  const accountItems = visibleNav.filter((item) => item.section === 'account');
  const adminItems = visibleNav.filter(
    (item) => item.section === 'administration',
  );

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

  function SidebarBody({ isMobile = false }) {
    const showIconsOnly = isMobile ? false : iconOnly;
    const displayName = profile?.full_name || 'Faculty';
    const initial = (displayName || user?.email || '?').charAt(0).toUpperCase();

    return (
      <div className="flex h-full flex-col">
        <div
          className={cn(
            'flex shrink-0 items-center border-b border-neutral-200 dark:border-white/10',
            showIconsOnly ? 'flex-col gap-2 px-2 py-3' : cn('gap-3 px-3.5 py-3.5', isMobile && 'pr-14'),
          )}
        >
          <BrandMark size={40} />

          {!showIconsOnly ? (
            <div className="min-w-0 flex-1 overflow-hidden">
              <p className="truncate text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">
                ResearchFlow
              </p>
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                Faculty workspace
              </p>
            </div>
          ) : null}

          {!isMobile ? (
            <button
              type="button"
              onClick={toggleCollapse}
              className={cn(
                'flex shrink-0 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-800 dark:border-white/10 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-white',
                showIconsOnly ? 'h-8 w-8' : 'h-9 w-9',
              )}
              title={showIconsOnly ? 'Expand sidebar' : 'Minimize sidebar'}
              aria-label={showIconsOnly ? 'Expand sidebar' : 'Minimize sidebar'}
            >
              {showIconsOnly ? (
                <PanelLeftOpen size={15} />
              ) : (
                <PanelLeftClose size={15} />
              )}
            </button>
          ) : null}
        </div>

        <nav
          aria-label="Faculty navigation"
          className={cn(
            'min-h-0 flex-1 overflow-y-auto py-3',
            scrollbarClass,
            showIconsOnly ? 'px-1.5' : 'px-2.5',
          )}
        >
          <NavigationSection
            title="Faculty Workspace"
            items={workspaceItems}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
          />
          <NavigationSection
            title="Account"
            items={accountItems}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
          />
          <NavigationSection
            title="Administration"
            items={adminItems}
            iconOnly={showIconsOnly}
            onNavigate={closeMobile}
          />
        </nav>

        <div
          className={cn(
            'shrink-0 border-t border-neutral-200 dark:border-white/10',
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
            <div
              className="mx-auto flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-neutral-100 ring-1 ring-neutral-200 dark:bg-white/10 dark:ring-white/10"
              title={displayName}
            >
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
                'flex items-center justify-center rounded-xl border border-neutral-200 transition hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-white/[0.05]',
                showIconsOnly ? 'h-9 w-9' : 'h-9 flex-1',
              )}
              title={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun size={15} className={ICON.amber} />
              ) : (
                <Moon size={15} className={ICON.violet} />
              )}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={loggingOut}
              className={cn(
                'flex items-center justify-center rounded-xl border border-neutral-200 text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-red-400 dark:hover:border-red-500/30 dark:hover:bg-red-500/10',
                showIconsOnly ? 'h-9 w-9' : 'h-9 flex-1',
              )}
              title={loggingOut ? 'Logging out...' : 'Logout'}
              aria-label="Logout"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <style>{`
        .rf-faculty-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: transparent transparent;
        }
        .rf-faculty-scrollbar:hover {
          scrollbar-color: #a3a3a3 transparent;
        }
        .dark .rf-faculty-scrollbar:hover {
          scrollbar-color: #737373 transparent;
        }
        .rf-faculty-scrollbar::-webkit-scrollbar { width: 4px; }
        .rf-faculty-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .rf-faculty-scrollbar::-webkit-scrollbar-thumb {
          background: transparent;
          border-radius: 9999px;
        }
        .rf-faculty-scrollbar:hover::-webkit-scrollbar-thumb { background: #a3a3a3; }
        .dark .rf-faculty-scrollbar:hover::-webkit-scrollbar-thumb { background: #737373; }
      `}</style>

      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex min-h-14 items-center gap-3 border-b border-slate-200 bg-white px-3 shadow-sm dark:border-white/10 dark:bg-slate-900 lg:hidden">
        <button
          type="button"
          ref={mobileMenuButtonRef}
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? "faculty-mobile-drawer" : undefined}
          aria-haspopup="dialog"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 dark:border-white/10"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <BrandMark size={32} />
          <span className="truncate font-semibold tracking-tight">
            ResearchFlow
          </span>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/45"
            aria-label="Close menu"
            onClick={closeMobile}
          />
          <aside
            id="faculty-mobile-drawer"
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Faculty navigation menu"
            onKeyDown={handleDrawerKeyDown}
            className="absolute inset-y-2 left-2 flex w-[min(calc(100%_-_1rem),19rem)] flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={closeMobile}
              className="absolute right-3 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 dark:border-white/10"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
            <SidebarBody isMobile />
          </aside>
        </div>
      ) : null}

      <div className="flex w-full min-w-0">
        <div
          className={cn(
            'sticky top-0 hidden h-dvh shrink-0 py-2 pl-2 lg:flex',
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
            className="h-full min-w-0 flex-1 overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900"
            style={{
              width: desktopWidth,
              transition: isResizing
                ? 'none'
                : 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <SidebarBody />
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
                setSidebarWidth((w) =>
                  clampDragWidth(
                    Math.max(
                      SIDEBAR_ICON,
                      (forceCollapsed ? SIDEBAR_ICON : w) - 20,
                    ),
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
            className="group relative z-20 -ml-1.5 w-3 shrink-0 cursor-col-resize touch-none"
          >
            <span
              className={cn(
                'absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-colors duration-150',
                'bg-transparent group-hover:bg-neutral-300 dark:group-hover:bg-white/20',
                isResizing && 'bg-violet-500 dark:bg-violet-400',
              )}
            />
            <span
              className={cn(
                'absolute left-1/2 top-1/2 h-10 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150',
                'bg-neutral-300 opacity-0 group-hover:opacity-100 dark:bg-white/25',
                isResizing &&
                  'h-12 bg-violet-500 opacity-100 dark:bg-violet-400',
              )}
            />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <div className="w-full min-w-0 px-3 pb-6 pt-2 sm:px-4">
            <Outlet />
              {user?.id && <ResearchFlowChat key={user.id} workspace="faculty" />}
          </div>
        </main>
      </div>
    </div>
  );
}