import { Link } from 'react-router-dom';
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

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500';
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

function BrandMark() {
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <rect width="48" height="48" rx="24" fill="#4f46e5" />
      <path d="M24 11 37 17.5 24 24 11 17.5Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24M11 30.5 24 37l13-6.5" fill="none" stroke="#c7d2fe" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FooterNav({ title, items }) {
  const itemClass = `group inline-flex items-center gap-2.5 rounded-full py-1 pl-1 pr-4 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white ${focus}`;

  return (
    <nav aria-label={title} className="min-w-0">
      <h2 className="text-sm font-bold text-zinc-950 dark:text-white">{title}</h2>
      <ul className="mt-3 space-y-1">
        {items.map(({ href, to, label, icon: Icon }) => {
          const content = (
            <>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300">
                <Icon size={15} strokeWidth={2} aria-hidden="true" />
              </span>
              {label}
            </>
          );

          return (
            <li key={label}>
              {href ? (
                <a href={href} className={itemClass}>{content}</a>
              ) : (
                <Link to={to} className={itemClass}>{content}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function PublicFooter() {
  return (
    <footer className="px-2 pb-3 pt-6 text-zinc-950 dark:text-white sm:px-4">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#0e0e11]">
        <div className="grid gap-8 p-5 sm:grid-cols-2 sm:p-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className={`inline-flex items-center gap-3 rounded-full ${focus}`}>
              <BrandMark />
              <span>
                <span className="block text-base font-bold leading-5">ResearchFlow</span>
                <span className={`block text-xs ${muted}`}>Research and project workspace</span>
              </span>
            </Link>
            <p className={`mt-4 max-w-sm text-sm leading-6 ${muted}`}>
              Manage academic projects, organise team submissions and track faculty feedback in one workspace.
            </p>
            <Link
              to="/auth?tab=student-register"
              className={`mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 ${focus}`}
            >
              Create an account
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <FooterNav title="Explore" items={exploreLinks} />
          <FooterNav title="Your workspace" items={workspaceLinks} />
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-zinc-100 px-5 py-3 dark:border-zinc-800 sm:px-8">
          <p className={`text-xs ${muted}`}>© {new Date().getFullYear()} ResearchFlow</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 ${focus}`}
          >
            Back to top
            <ArrowUp size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}