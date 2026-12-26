import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../lib/ThemeContext';
import { cn } from '../../lib/utils';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
};

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const headerStyles = `
  .rf-pub-pill {
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 9999px;
    pointer-events: none;
    will-change: transform, width, height, opacity;
    transition:
      transform 280ms ${EASE},
      width 280ms ${EASE},
      height 280ms ${EASE},
      opacity 180ms ease;
  }

  .rf-pub-pill--hover {
    z-index: 0;
    background: rgba(24, 24, 27, 0.06);
  }
  :is(.dark .rf-pub-pill--hover) {
    background: rgba(255, 255, 255, 0.08);
  }

  .rf-header-outer {
    transition: padding 420ms ${EASE};
    will-change: padding;
  }

  .rf-header-shell {
    transition:
      max-width 460ms ${EASE},
      border-radius 460ms ${EASE},
      padding-inline 420ms ${EASE},
      padding-block 360ms ${EASE},
      background-color 280ms ease,
      box-shadow 420ms ${EASE};
    will-change: max-width, border-radius, box-shadow;
  }

  .rf-overlay-collapse {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    translate: 0 -8px;
    scale: 0.985;
    pointer-events: none;
    visibility: hidden;
    transition:
      grid-template-rows 340ms ${EASE},
      opacity 220ms ease,
      translate 340ms ${EASE},
      scale 340ms ${EASE},
      visibility 0s linear 340ms;
  }

  .rf-overlay-collapse[data-open='true'] {
    grid-template-rows: 1fr;
    opacity: 1;
    translate: 0 0;
    scale: 1;
    pointer-events: auto;
    visibility: visible;
    transition:
      grid-template-rows 360ms ${EASE},
      opacity 240ms ease 40ms,
      translate 360ms ${EASE},
      scale 360ms ${EASE},
      visibility 0s;
  }

  .rf-overlay-inner {
    overflow: hidden;
    min-height: 0;
  }

  .rf-tagline-collapse {
    display: grid;
    grid-template-rows: 1fr;
    opacity: 1;
    transition: grid-template-rows 320ms ${EASE}, opacity 200ms ease;
  }

  .rf-tagline-collapse[data-collapsed='true'] {
    grid-template-rows: 0fr;
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .rf-pub-pill,
    .rf-header-outer,
    .rf-header-shell,
    .rf-overlay-collapse,
    .rf-tagline-collapse {
      transition: none;
    }
  }
`;

function OriginalBrandIcon({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${BRAND.name} logo`}
      className="h-full w-full"
    >
      <rect width="48" height="48" rx="24" fill="#000000" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path
        d="m11 24 13 6.5L37 24"
        fill="none"
        stroke="#e4e4e7"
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

function BrandLogo({ src = BRAND.logoUrl, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !imgFailed;

  return (
    <div
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/5 transition-transform duration-300 dark:bg-white dark:ring-white/10',
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={BRAND.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-105 object-cover"
          draggable={false}
          decoding="async"
        />
      ) : (
        <OriginalBrandIcon size={36} />
      )}
    </div>
  );
}

const solid = (d) =>
  function SolidIcon({ size = 15, className = '' }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={cn('shrink-0', className)}
      >
        <path fillRule="evenodd" clipRule="evenodd" d={d} />
      </svg>
    );
  };

const GridIcon = solid(
  'M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z',
);
const FlowIcon = solid('M3 3h7v7H7.5v4.5H14V14h7v7h-7v-4.5H5.5V10H3z');
const HelpIcon = solid(
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4.5c-2 0-3.5 1.3-3.5 3.2h2c0-.8.6-1.3 1.5-1.3s1.5.5 1.5 1.3c0 1.4-2.5 1.7-2.5 4.1h2c0-1.6 2.5-2 2.5-4.2 0-1.9-1.5-3.1-3.5-3.1ZM11 15.5v2h2v-2Z',
);
const BulbIcon = solid(
  'M12 2a7 7 0 0 0-4.38 12.46c.64.52 1.11 1.21 1.28 2.04h6.2c.17-.83.64-1.52 1.28-2.04A7 7 0 0 0 12 2ZM9 18h6a1.05 1.05 0 0 1 0 2.1H9A1.05 1.05 0 1 1 9 18Zm1.4 3.1h3.2a.8.8 0 0 1 0 1.6h-3.2a.8.8 0 0 1 0-1.6Z',
);
const FolderIcon = solid(
  'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z',
);
const UsersIcon = solid(
  'M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z',
);
const DocIcon = solid(
  'M6 2.5A2.5 2.5 0 0 0 3.5 5v14A2.5 2.5 0 0 0 6 21.5h12a2.5 2.5 0 0 0 2.5-2.5V8.41c0-.66-.26-1.3-.73-1.77l-3.41-3.41A2.5 2.5 0 0 0 14.59 2.5H6Zm2.5 8.25a.9.9 0 0 0 0 1.8h7a.9.9 0 1 0 0-1.8h-7Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z',
);
const ReviewIcon = solid(
  'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z',
);
const CalendarIcon = solid(
  'M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zM5 10v9h14v-9z',
);
const InboxIcon = solid(
  'M5 3h14l3 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6zm1.5 2-2 8H9a3 3 0 0 0 6 0h4.5l-2-8z',
);

const features = [
  { icon: FolderIcon, title: 'Project management', text: 'Milestones, tasks and owners in one place.', href: '/#modules' },
  { icon: UsersIcon, title: 'Team collaboration', text: 'Invite members with role-based access.', href: '/#modules' },
  { icon: DocIcon, title: 'Documents and files', text: 'Versioned files tied to every milestone.', href: '/#modules' },
  { icon: ReviewIcon, title: 'Faculty review', text: 'Approve, reject or request changes.', href: '/#modules' },
  { icon: InboxIcon, title: 'Submission groups', text: 'Group by year, branch and deadline.', href: '/#roles' },
  { icon: CalendarIcon, title: 'Supervision meetings', text: 'Schedule sessions and keep notes.', href: '/#workflow' },
];

const navItems = [
  { label: 'How it works', to: '/#workflow', icon: FlowIcon },
  { label: 'FAQ', to: '/#faq', icon: HelpIcon },
  { label: 'Ideas', to: '/ideas', icon: BulbIcon },
];

const pillItem =
  'relative z-10 inline-flex h-9 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold leading-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 sm:text-[13.5px]';
const idle = 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white';
const activePill = 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950';
const roundButton =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100/90 text-zinc-700 transition-colors duration-200 hover:bg-zinc-200/80 hover:text-zinc-950 active:scale-95 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-white';

const EMPTY_BOX = { x: 0, y: 0, width: 0, height: 0, visible: false };

export default function PublicHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(null); // 'features' | 'mobile' | null
  const [scrolled, setScrolled] = useState(false);
  const [hoverBox, setHoverBox] = useState(EMPTY_BOX);
  const headerRef = useRef(null);
  const trackRef = useRef(null);
  const itemRefs = useRef(new Map());
  const rafRef = useRef(0);
  const dark = theme === 'dark';
  const close = () => setOpen(null);

  const activeKey =
    open === 'features'
      ? 'Features'
      : navItems.find(({ to }) => to === location.pathname || to === `${location.pathname}${location.hash}`)?.label;

  const handleSmartNavigate = (e, to) => {
    if (!to) return;
    close();

    if (to.startsWith('/#')) {
      e.preventDefault();
      const id = to.slice(2);
      if (location.pathname !== '/') {
        navigate(`/#${id}`);
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `/#${id}`);
      }
      return;
    }

    if (to === '/' && location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.replaceState(null, '', '/');
    }
  };

  useEffect(() => {
    const updateScroll = () => {
      rafRef.current = 0;
      const next = window.scrollY > 28;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    setOpen(null);
    setHoverBox(EMPTY_BOX);
  }, [location.pathname, location.hash, location.search]);

  useLayoutEffect(() => {
    const reset = () => setHoverBox(EMPTY_BOX);
    window.addEventListener('resize', reset);
    return () => window.removeEventListener('resize', reset);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPress = (e) => !headerRef.current?.contains(e.target) && setOpen(null);
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleItemEnter = (key) => {
    if (activeKey === key) {
      setHoverBox((prev) => ({ ...prev, visible: false }));
      return;
    }
    const el = itemRefs.current.get(key);
    const track = trackRef.current;
    if (!el || !track) return;
    const trackRect = track.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setHoverBox({
      x: elRect.left - trackRect.left,
      y: elRect.top - trackRect.top,
      width: elRect.width,
      height: elRect.height,
      visible: true,
    });
  };

  const handleTrackLeave = () => {
    setHoverBox((prev) => ({ ...prev, visible: false }));
  };

  const setItemRef = (key) => (node) => {
    if (node) itemRefs.current.set(key, node);
    else itemRefs.current.delete(key);
  };

  return (
    <>
      <style>{headerStyles}</style>
      <header
        ref={headerRef}
        className={cn(
          'rf-header-outer sticky top-0 z-50 w-full',
          scrolled ? 'px-3 pt-2.5 sm:px-6' : 'px-0 pt-0',
        )}
      >
        <div
          className={cn(
            'rf-header-shell mx-auto flex items-center gap-2.5 bg-white/90 backdrop-blur-xl dark:bg-zinc-950/90',
            scrolled
              ? 'min-h-12 max-w-5xl rounded-full px-3 py-1.5 shadow-xl shadow-black/10 sm:min-h-13 sm:px-4 dark:shadow-black/50'
              : 'min-h-14 max-w-7xl rounded-none px-4 py-2 sm:min-h-16 sm:px-6',
          )}
        >
          <Link
            to="/"
            onClick={(e) => handleSmartNavigate(e, '/')}
            aria-label={`${BRAND.name} home`}
            className="flex min-w-0 shrink-0 touch-manipulation items-center gap-2.5 rounded-full"
          >
            <BrandLogo className={cn(scrolled && 'scale-90')} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-4 tracking-tight text-zinc-950 dark:text-white">
                {BRAND.name}
              </p>
              <div className="rf-tagline-collapse hidden sm:grid" data-collapsed={scrolled ? 'true' : 'false'}>
                <p className="rf-overlay-inner mt-0.5 text-[11px] font-medium leading-4 text-zinc-500 dark:text-zinc-400">
                  {BRAND.tagline}
                </p>
              </div>
            </div>
          </Link>

          <nav
            ref={trackRef}
            aria-label="Primary"
            onMouseLeave={handleTrackLeave}
            className="relative isolate ml-2 hidden items-center gap-1 py-0.5 lg:flex"
          >
            <span
              aria-hidden="true"
              className="rf-pub-pill rf-pub-pill--hover"
              style={{
                width: `${hoverBox.width}px`,
                height: `${hoverBox.height}px`,
                opacity: hoverBox.visible ? 1 : 0,
                transform: `translate3d(${hoverBox.x}px, ${hoverBox.y}px, 0)`,
              }}
            />

            <button
              ref={setItemRef('Features')}
              type="button"
              aria-expanded={open === 'features'}
              onMouseEnter={() => handleItemEnter('Features')}
              onFocus={() => handleItemEnter('Features')}
              onBlur={handleTrackLeave}
              onClick={() => setOpen(open === 'features' ? null : 'features')}
              className={cn(pillItem, 'group', activeKey === 'Features' ? activePill : idle)}
            >
              <GridIcon
                className={cn(
                  'transition-colors duration-200',
                  activeKey === 'Features'
                    ? 'text-current'
                    : 'text-zinc-500 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white',
                )}
              />
              <span>Features</span>
              <ChevronDown
                size={14}
                className={cn('transition-transform duration-300', open === 'features' && 'rotate-180')}
              />
            </button>

            {navItems.map(({ label, to, icon: Icon }) => {
              const isActive = activeKey === label;
              return to.includes('#') ? (
                <a
                  key={label}
                  href={to}
                  ref={setItemRef(label)}
                  onMouseEnter={() => handleItemEnter(label)}
                  onFocus={() => handleItemEnter(label)}
                  onBlur={handleTrackLeave}
                  onClick={(e) => handleSmartNavigate(e, to)}
                  className={cn(pillItem, 'group', isActive ? activePill : idle)}
                >
                  <Icon
                    className={cn(
                      'transition-colors duration-200',
                      isActive
                        ? 'text-current'
                        : 'text-zinc-500 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white',
                    )}
                  />
                  <span>{label}</span>
                </a>
              ) : (
                <Link
                  key={label}
                  to={to}
                  ref={setItemRef(label)}
                  onMouseEnter={() => handleItemEnter(label)}
                  onFocus={() => handleItemEnter(label)}
                  onBlur={handleTrackLeave}
                  onClick={close}
                  className={cn(pillItem, 'group', isActive ? activePill : idle)}
                >
                  <Icon
                    className={cn(
                      'transition-colors duration-200',
                      isActive
                        ? 'text-current'
                        : 'text-zinc-500 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white',
                    )}
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={roundButton}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link
              to="/auth?tab=student-login"
              onClick={close}
              className={cn(pillItem, idle, 'hidden hover:bg-zinc-100 sm:inline-flex dark:hover:bg-zinc-900')}
            >
              Sign in
            </Link>
            <Link
              to="/auth?tab=student-register"
              onClick={close}
              className={cn(
                pillItem,
                'hidden bg-zinc-950 text-white hover:bg-zinc-800 sm:inline-flex dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200',
              )}
            >
              Get started
              <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(open === 'mobile' ? null : 'mobile')}
              aria-expanded={open === 'mobile'}
              aria-label="Menu"
              className={cn(roundButton, 'lg:hidden')}
            >
              {open === 'mobile' ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* Desktop Centered Features Dropdown */}
        <div
          data-open={open === 'features' ? 'true' : 'false'}
          className="rf-overlay-collapse absolute inset-x-0 top-full z-50 mt-2 hidden px-4 lg:grid"
        >
          <div className="rf-overlay-inner mx-auto w-full max-w-3xl rounded-3xl bg-white/95 p-3 shadow-2xl shadow-black/15 backdrop-blur-xl dark:bg-zinc-950/95 dark:shadow-black/60">
            <div className="grid gap-1 sm:grid-cols-2">
              {features.map(({ icon: Icon, title, text, href }) => (
                <a
                  key={title}
                  href={href}
                  onClick={(e) => handleSmartNavigate(e, href)}
                  className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors duration-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 transition-colors duration-200 group-hover:bg-zinc-950 group-hover:text-white dark:bg-zinc-900 dark:text-zinc-300 dark:group-hover:bg-white dark:group-hover:text-zinc-950">
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-zinc-950 dark:text-white">{title}</span>
                    <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{text}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Minimal Mobile Navigation Menu */}
        <nav
          aria-label="Mobile"
          data-open={open === 'mobile' ? 'true' : 'false'}
          className="rf-overlay-collapse absolute inset-x-0 top-full z-50 mt-2 px-3 lg:hidden"
        >
          <div className="rf-overlay-inner mx-auto flex w-full max-w-md flex-col gap-1 rounded-2xl bg-white/95 p-2.5 shadow-2xl shadow-black/15 backdrop-blur-xl dark:bg-zinc-950/95 dark:shadow-black/60">
            {navItems.map(({ label, to, icon: Icon }) =>
              to.includes('#') ? (
                <a
                  key={label}
                  href={to}
                  onClick={(e) => handleSmartNavigate(e, to)}
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  <Icon className="text-zinc-500 dark:text-zinc-400" />
                  {label}
                </a>
              ) : (
                <Link
                  key={label}
                  to={to}
                  onClick={close}
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  <Icon className="text-zinc-500 dark:text-zinc-400" />
                  {label}
                </Link>
              ),
            )}
            <Link
              to="/auth?tab=student-login"
              onClick={close}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              <UsersIcon className="text-zinc-500 dark:text-zinc-400" />
              Sign in
            </Link>
            <div className="mt-1 pt-1">
              <Link
                to="/auth?tab=student-register"
                onClick={close}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-950 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Create account
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}