import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FolderKanban,
  HelpCircle,
  LayoutGrid,
  LogIn,
  UserPlus,
  Workflow,
} from 'lucide-react';

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';
const linkClass = `group inline-flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-800 dark:text-slate-300 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-200 motion-reduce:transition-none ${focus}`;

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
];

function BrandMark() {
  return (
    <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FooterNav({ title, items }) {
  return (
    <nav aria-label={title} className="min-w-0">
      <h2 className="px-2.5 text-sm font-semibold text-slate-950 dark:text-white">{title}</h2>
      <ul className="mt-2 space-y-1">
        {items.map(({ href, to, label, icon: Icon }) => {
          const content = (
            <>
              <Icon size={16} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-indigo-600 dark:text-indigo-300" />
              {label}
            </>
          );

          return (
            <li key={label}>
              {href ? <a href={href} className={linkClass}>{content}</a> : <Link to={to} className={linkClass}>{content}</Link>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-950 dark:border-white/10 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900 sm:rounded-[32px]">
          <div className="grid gap-7 p-4 sm:grid-cols-2 sm:p-7 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-9 lg:p-8">
            <div className="min-w-0 border-b border-slate-100 pb-6 dark:border-white/10 sm:col-span-2 lg:col-span-1 lg:border-b-0 lg:pb-0">
              <Link to="/" className={`inline-flex items-center gap-3 rounded-xl ${focus}`}>
                <BrandMark />
                <span className="text-lg font-semibold tracking-tight">ResearchFlow</span>
              </Link>

              <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
                Manage academic projects, organise team submissions and track faculty feedback in one workspace.
              </p>

              <Link
                to="/auth?tab=student-register"
                className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 motion-reduce:transition-none ${focus}`}
              >
                <UserPlus size={16} aria-hidden="true" />
                Create an account
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <FooterNav title="Explore" items={exploreLinks} />
            <FooterNav title="Your workspace" items={workspaceLinks} />
          </div>

          <div className="border-t border-slate-100 px-4 py-4 dark:border-white/10 sm:px-7 lg:px-8">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} ResearchFlow
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
