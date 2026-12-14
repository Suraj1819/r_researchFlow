import { Link } from 'react-router-dom';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:focus-visible:outline-zinc-300';

export const authAction =
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-zinc-950 bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors enabled:hover:border-zinc-800 enabled:hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white dark:bg-white dark:text-zinc-950 dark:enabled:hover:border-zinc-200 dark:enabled:hover:bg-zinc-200 ${focusRing}`;

export const authLink =
  `rounded-md font-semibold text-zinc-800 underline-offset-4 hover:text-zinc-950 hover:underline dark:text-zinc-200 dark:hover:text-white ${focusRing}`;

export function BrandMark({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0 text-zinc-950 dark:text-zinc-100"
    >
      <rect width="48" height="48" rx="15" fill="currentColor" />
      <g className="fill-white dark:fill-zinc-950">
        <path d="M24 10.5 38 17.5 24 24.5 10 17.5l14-7Z" />
        <path d="m10 23 14 7 14-7v3.4l-14 7-14-7V23Z" opacity=".78" />
        <path d="m10 30.1 14 7 14-7v3.4l-14 7-14-7v-3.4Z" opacity=".58" />
      </g>
    </svg>
  );
}

function BackIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M10.7 4.3 3 12l7.7 7.7 2.1-2.1L8.7 13.5H21v-3H8.7l4.1-4.1-2.1-2.1Z" />
    </svg>
  );
}

export default function ResearchFlowAuthFrame({ children }) {
  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr] bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6">
          <Link
            to="/"
            className={`inline-flex min-w-0 items-center gap-2.5 rounded-xl ${focusRing}`}
            aria-label="ResearchFlow home"
          >
            <BrandMark size={36} />
            <span className="truncate text-base font-bold tracking-tight sm:text-lg">
              ResearchFlow
            </span>
          </Link>

          <Link
            to="/"
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 ${focusRing}`}
          >
            <BackIcon />
            Home
          </Link>
        </div>
      </header>

      <div className="grid min-w-0 place-items-center px-4 py-6 sm:px-6 sm:py-10">
        <div className="w-full min-w-0 max-w-[30rem] rounded-[22px] border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800 sm:rounded-[26px] sm:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}

export function AuthHeading({ icon: Icon, title, children }) {
  return (
    <div className="mb-6 border-b border-zinc-200 pb-5 dark:border-zinc-700">
      {Icon && (
        <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-100">
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
      <h1 className="break-words text-2xl font-bold tracking-tight sm:text-[1.75rem]">{title}</h1>
      {children && (
        <div className="mt-2 break-words text-sm leading-6 text-zinc-600 dark:text-zinc-300">
          {children}
        </div>
      )}
    </div>
  );
}
