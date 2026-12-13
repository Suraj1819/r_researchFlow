import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function FacultyWorkspaceStrip({ title, icon: Icon }) {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[22px] border border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center gap-2.5 sm:gap-3 sm:border-r sm:border-slate-200 sm:pr-4 sm:dark:border-white/10">
        <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
          <rect width="48" height="48" rx="14" fill="#4f46e5" />
          <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="white" />
          <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div>
          <p className="text-sm font-semibold text-slate-950 dark:text-white">ProjectHub</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">Faculty workspace</p>
        </div>
      </div>
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <li>
            <Link to="/faculty" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-medium text-slate-600 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-200">
              <Home size={14} aria-hidden="true" /> Faculty
            </Link>
          </li>
          <li aria-hidden="true"><ChevronRight size={14} className="text-slate-400" /></li>
          <li aria-current="page" className={cn('inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1.5 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200')}>
            <Icon size={15} aria-hidden="true" /> {title}
          </li>
        </ol>
      </nav>
    </header>
  );
}
