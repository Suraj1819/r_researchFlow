import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  ClipboardCheck,
  FolderKanban,
  HelpCircle,
  LayoutGrid,
  LogIn,
  UserPlus,
  Workflow,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
};

const focus =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500';
const muted = 'text-zinc-500 dark:text-zinc-400';

const exploreLinks = [
  { href: '/#features', label: 'Features', icon: LayoutGrid },
  { href: '/#modules', label: 'Modules', icon: FolderKanban },
  { href: '/#workflow', label: 'How it works', icon: Workflow },
  { href: '/#faq', label: 'FAQ', icon: HelpCircle },
  { to: '/ideas', label: 'Project ideas', icon: BookOpen },
];

const workspaceLinks = [
  { to: '/auth?tab=student-login', label: 'Student sign in', icon: LogIn },
  { to: '/auth?tab=faculty-login', label: 'Faculty sign in', icon: ClipboardCheck },
  { to: '/auth?tab=student-register', label: 'Register', icon: UserPlus },
];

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
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/5 dark:bg-white dark:ring-white/10',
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

function FooterNav({ title, items, onSmartNavigate }) {
  const itemClass = cn(
    'group inline-flex w-full items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium text-zinc-600 transition-colors duration-200 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white',
    focus,
  );

  return (
    <nav aria-label={title} className="min-w-0">
      <h2 className="px-1.5 text-sm font-bold tracking-tight text-zinc-950 dark:text-white">
        {title}
      </h2>
      <ul className="mt-3 space-y-1">
        {items.map(({ href, to, label, icon: Icon }) => {
          const content = (
            <>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 transition-colors duration-200 group-hover:bg-zinc-950 group-hover:text-white dark:bg-zinc-900 dark:text-zinc-300 dark:group-hover:bg-white dark:group-hover:text-zinc-950">
                <Icon size={15} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="truncate">{label}</span>
            </>
          );

          return (
            <li key={label}>
              {href ? (
                <a
                  href={href}
                  onClick={(e) => onSmartNavigate(e, href)}
                  className={itemClass}
                >
                  {content}
                </a>
              ) : (
                <Link to={to} className={itemClass}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function PublicFooter() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSmartNavigate = (e, to) => {
    if (!to) return;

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

  return (
    <footer className="w-full px-3 pb-4 pt-10 text-zinc-950 dark:text-white sm:px-6">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-white/90 shadow-xl shadow-black/5 backdrop-blur-xl dark:bg-zinc-950/90 dark:shadow-black/40">
        <div className="grid gap-8 p-5 sm:grid-cols-2 sm:p-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              onClick={(e) => handleSmartNavigate(e, '/')}
              className={cn('inline-flex items-center gap-2.5 rounded-full', focus)}
            >
              <BrandLogo />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold leading-4 tracking-tight text-zinc-950 dark:text-white">
                  {BRAND.name}
                </span>
                <span className={cn('mt-0.5 block text-[11px] font-medium leading-4', muted)}>
                  {BRAND.tagline}
                </span>
              </span>
            </Link>

            <p className={cn('mt-4 max-w-sm text-sm leading-6', muted)}>
              Manage academic projects, organise team submissions and track faculty feedback in one workspace.
            </p>

            <Link
              to="/auth?tab=student-register"
              className={cn(
                'mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200',
                focus,
              )}
            >
              Create an account
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <FooterNav
            title="Explore"
            items={exploreLinks}
            onSmartNavigate={handleSmartNavigate}
          />
          <FooterNav
            title="Your workspace"
            items={workspaceLinks}
            onSmartNavigate={handleSmartNavigate}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <p className={cn('text-xs font-medium', muted)}>
            © {new Date().getFullYear()} {BRAND.name}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-100/90 px-3.5 text-xs font-semibold text-zinc-700 transition-colors duration-200 hover:bg-zinc-200/80 hover:text-zinc-950 active:scale-95 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-white',
              focus,
            )}
          >
            Back to top
            <ArrowUp size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}