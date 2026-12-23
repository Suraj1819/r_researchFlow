import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../lib/ThemeContext';
import { cn } from '../../lib/utils';

const solid = (d) =>
  function SolidIcon({ size = 15, className }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn('shrink-0', className)}>
        <path fillRule="evenodd" clipRule="evenodd" d={d} />
      </svg>
    );
  };

const GridIcon = solid('M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z');
const FlowIcon = solid('M3 3h7v7H7.5v4.5H14V14h7v7h-7v-4.5H5.5V10H3z');
const HelpIcon = solid('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4.5c-2 0-3.5 1.3-3.5 3.2h2c0-.8.6-1.3 1.5-1.3s1.5.5 1.5 1.3c0 1.400-2.500 1.700-2.500 4.100h2c0-1.600 2.500-2 2.500-4.200 0-1.900-1.500-3.100-3.500-3.100ZM11 15.500v2h2v-2Z');
const BulbIcon = solid('M12 2a7 7 0 0 0-4 12.700c.600.500 1 1.100 1.200 1.800h5.600c.200-.700.600-1.300 1.200-1.800A7 7 0 0 0 12 2ZM9 18h6v2H9zM10 21h4v1.500h-4z');
const FolderIcon = solid('M4 4h5.500l2 2.500H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z');
const UsersIcon = solid('M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM2 20c0-3.500 3-6 7-6s7 2.500 7 6v1H2zM17 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 8c3 0 5 2 5 4.500V19h-4.500c-.200-2.200-1.200-4-2.700-5.300.700-.500 1.400-.700 2.200-.700Z');
const DocIcon = solid('M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 10v2h8v-2Zm0 4v2h5v-2Z');
const ReviewIcon = solid('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.500 6.500L18 10l-7.500 7.500L6 13l1.500-1.500 3 3z');
const CalendarIcon = solid('M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zM5 10v9h14v-9z');
const InboxIcon = solid('M5 3h14l3 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6zm1.500 2-2 8H9a3 3 0 0 0 6 0h4.500l-2-8z');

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
  'relative z-10 inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500';
const idle = 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white';
const activeText = 'text-indigo-700 dark:text-indigo-200';
const roundButton =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800';
const panel = 'mx-auto mt-2 rounded-3xl border border-zinc-200 bg-white p-3 shadow-xl dark:border-zinc-800 dark:bg-[#0e0e11]';

// Plain anchors for #sections so the browser scrolls to them
function NavLink({ to, children, linkRef, ...props }) {
  return to.includes('#') ? (
    <a href={to} ref={linkRef} {...props}>{children}</a>
  ) : (
    <Link to={to} ref={linkRef} {...props}>{children}</Link>
  );
}

function FeatureList({ onSelect }) {
  return (
    <div className="grid gap-1 sm:grid-cols-2">
      {features.map(({ icon: Icon, title, text, href }) => (
        <a key={title} href={href} onClick={onSelect} className="group flex items-center gap-3 rounded-full p-2 pr-4 hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300">
            <Icon size={17} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-zinc-900 dark:text-white">{title}</span>
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">{text}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

export default function PublicHeader() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(null); // 'features' | 'mobile' | null
  const [hover, setHover] = useState(null);
  const [activeBox, setActiveBox] = useState(null);
  const headerRef = useRef(null);
  const itemRefs = useRef({});
  const dark = theme === 'dark';
  const close = () => setOpen(null);

  const activeKey =
    open === 'features' ? 'Features' : navItems.find(({ to }) => to === location.pathname || to === `${location.pathname}${location.hash}`)?.label;

  useEffect(() => setOpen(null), [location.pathname, location.hash, location.search]);

  useLayoutEffect(() => {
    const measure = () => {
      const el = itemRefs.current[activeKey];
      setActiveBox(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeKey]);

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

  const track = (key) => ({
    ref: (el) => {
      itemRefs.current[key] = el;
    },
    onMouseEnter: (e) => setHover({ left: e.currentTarget.offsetLeft, width: e.currentTarget.offsetWidth }),
    className: cn(pillItem, activeKey === key ? activeText : idle),
  });

  const pill = (box, color) => (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none absolute left-0 top-0 h-9 rounded-full transition-all duration-200 motion-reduce:transition-none', color)}
      style={{ width: box?.width ?? 0, transform: `translateX(${box?.left ?? 0}px)`, opacity: box ? 1 : 0 }}
    />
  );

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full px-2 py-2 sm:px-4">
      <div className="mx-auto flex min-h-14 max-w-7xl items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-1 shadow-sm dark:border-zinc-800 dark:bg-[#0e0e11] sm:gap-3 sm:px-3">
        <Link to="/" onClick={close} aria-label="ResearchFlow home" className="flex min-w-0 items-center gap-2.5">
          <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
            <rect width="48" height="48" rx="24" fill="#4f46e5" />
            <path d="M24 11 37 17.5 24 24 11 17.5Z" fill="#fff" />
            <path d="m11 24 13 6.5L37 24M11 30.5 24 37l13-6.5" fill="none" stroke="#c7d2fe" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="min-w-0 leading-4">
            <span className="block truncate text-sm font-bold text-zinc-950 dark:text-white">ResearchFlow</span>
            <span className="hidden text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:block">Research and project workspace</span>
          </span>
        </Link>

        <span aria-hidden="true" className="hidden h-7 w-px bg-zinc-200 dark:bg-zinc-800 lg:block" />

        <nav aria-label="Primary" onMouseLeave={() => setHover(null)} className="relative hidden items-center gap-1 lg:flex">
          {pill(activeBox, 'bg-indigo-50 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/15 dark:ring-indigo-400/25')}
          {pill(hover, 'bg-zinc-500/10')}
          <button type="button" aria-expanded={open === 'features'} onClick={() => setOpen(open === 'features' ? null : 'features')} {...track('Features')}>
            <GridIcon />
            Features
            <ChevronDown size={14} className={cn('transition-transform', open === 'features' && 'rotate-180')} />
          </button>
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink key={label} to={to} onClick={close} {...track(label)} ref={undefined} linkRef={track(label).ref}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <button type="button" onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} className={roundButton}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link to="/auth?tab=student-login" className={cn(pillItem, idle, 'hidden hover:bg-zinc-100 dark:hover:bg-zinc-800 sm:inline-flex')}>
            Sign in
          </Link>
          <Link to="/auth?tab=student-register" className={cn(pillItem, 'hidden bg-indigo-600 text-white hover:bg-indigo-700 sm:inline-flex')}>
            Get started
            <ArrowRight size={14} />
          </Link>
          <button type="button" onClick={() => setOpen(open === 'mobile' ? null : 'mobile')} aria-expanded={open === 'mobile'} aria-label="Menu" className={cn(roundButton, 'lg:hidden')}>
            {open === 'mobile' ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {open === 'features' && (
        <div className={cn(panel, 'hidden max-w-3xl lg:block')}>
          <FeatureList onSelect={close} />
        </div>
      )}

      {open === 'mobile' && (
        <nav aria-label="Mobile" className={cn(panel, 'max-h-[75dvh] max-w-7xl overflow-y-auto lg:hidden')}>
          <FeatureList onSelect={close} />
          <div className="mt-2 flex flex-col gap-1 border-t border-zinc-100 pt-2 dark:border-zinc-800">
            {navItems.map(({ label, to, icon: Icon }) => (
              <NavLink key={label} to={to} onClick={close} className={cn(pillItem, idle)}>
                <Icon />
                {label}
              </NavLink>
            ))}
            <Link to="/auth?tab=student-login" onClick={close} className={cn(pillItem, idle)}>
              <UsersIcon />
              Sign in
            </Link>
            <Link to="/auth?tab=student-register" onClick={close} className={cn(pillItem, 'justify-center bg-indigo-600 text-white')}>
              Create account
              <ArrowRight size={14} />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}