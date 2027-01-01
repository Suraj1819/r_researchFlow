import { useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, X, Share, PlusSquare } from 'lucide-react';
import { getInstallSnapshot, subscribeInstall, installResearchFlow } from '../../lib/pwa';

const DISMISS_KEY = 'rf-pwa-install-dismissed';

function readDismissed() {
  try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
}

export default function PwaInstall() {
  const state = useSyncExternalStore(subscribeInstall, getInstallSnapshot);
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);
  const [instructions, setInstructions] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // Never overlay forms, authentication, workspaces, or project editing.
  const allowed = ['/', '/app/dashboard', '/faculty/dashboard', '/admin/dashboard'].includes(pathname);
  if (!import.meta.env.PROD || !allowed || dismissed || (state !== 'prompt' && state !== 'apple')) return null;

  function dismiss() {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch { /* storage may be blocked */ }
  }

  async function handleInstall() {
    if (state === 'apple') {
      setInstructions(value => !value);
      return;
    }
    setFailed(false);
    setBusy(true);
    try {
      const outcome = await installResearchFlow();
      if (outcome === 'accepted' || outcome === 'dismissed') dismiss();
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside aria-label="Install ResearchFlow"
      className="fixed left-3 z-40 w-[min(19rem,calc(100vw-1.5rem))] rounded-[24px] border border-zinc-200 bg-white p-3 text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:left-5"
      style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      <div className="flex items-center gap-2.5">
        <img src="/pwa/icon-192.png" alt="" width="42" height="42" className="h-[42px] w-[42px] shrink-0 rounded-xl border border-zinc-100 bg-white object-contain" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">Install ResearchFlow</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Open from your home screen.</p>
        </div>
        <button type="button" onClick={dismiss} aria-label="Dismiss install option"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 dark:text-zinc-400">
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <button type="button" disabled={busy} onClick={handleInstall}
        aria-expanded={state === 'apple' ? instructions : undefined}
        className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:opacity-60 dark:bg-violet-500">
        <Download size={16} aria-hidden="true" /> {busy ? 'Opening…' : state === 'apple' && instructions ? 'Hide steps' : 'Install app'}
      </button>
      {instructions && <div className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
        <p className="flex items-center gap-2"><Share size={15} className="shrink-0" aria-hidden="true" /> Open Share in your browser.</p>
        <p className="flex items-center gap-2"><PlusSquare size={15} className="shrink-0" aria-hidden="true" /> Choose Add to Home Screen, then Add.</p>
        <p>Use Safari if the option is missing.</p>
      </div>}
      {failed && <p role="status" className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">Use the browser menu to install ResearchFlow.</p>}
    </aside>
  );
}
