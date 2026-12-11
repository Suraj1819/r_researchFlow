import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function BrandMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24m-26 6.5 13 6.5 13-6.5" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const authAction = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors enabled:hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900';
export const authLink = 'rounded-md font-semibold text-indigo-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300';

export default function ResearchFlowAuthFrame({ children }) {
  return (
    <main className="grid min-h-svh place-items-center bg-slate-50 px-4 py-6 text-slate-950 dark:bg-slate-950 dark:text-white sm:py-10">
      <div className="w-full max-w-[30rem]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" aria-label="ResearchFlow home" className="inline-flex items-center gap-2.5 rounded-xl text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
            <BrandMark />
            ResearchFlow
          </Link>
          <Link to="/" className={`inline-flex min-h-10 items-center gap-1.5 px-2 text-sm ${authLink}`}>
            <ArrowLeft size={15} aria-hidden="true" /> Home
          </Link>
        </div>
        <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:rounded-[36px] sm:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}

export function AuthHeading({ icon: Icon, title, children }) {
  return (
    <div className="mb-6">
      <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
        <Icon size={21} aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      {children && <p className="mt-2 break-words text-sm leading-6 text-slate-600 dark:text-slate-300">{children}</p>}
    </div>
  );
}
