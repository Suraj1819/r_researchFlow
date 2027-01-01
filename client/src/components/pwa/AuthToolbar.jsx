import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../lib/ThemeContext';

/** Uses the existing application ThemeProvider, not a second theme state. */
export default function AuthToolbar({ onBack, disabled = false }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const ThemeIcon = dark ? Sun : Moon;
  const title = dark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <div className="mb-4 flex min-w-0 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        {onBack && (
          <button type="button" aria-label="Back to sign in" title="Back to sign in"
            disabled={disabled} onClick={onBack}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
        )}
        <img src="/pwa/rf-circle-v5-64.png" alt="" width="32" height="32" className="h-8 w-8 shrink-0 rounded-full object-contain" />
        <span className="min-w-0 truncate text-sm font-semibold tracking-tight text-zinc-800 dark:text-zinc-100">ResearchFlow</span>
      </div>
      <button type="button" title={title} aria-label={title} aria-pressed={dark}
        disabled={disabled} onClick={toggleTheme}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-amber-300">
        <ThemeIcon size={19} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
