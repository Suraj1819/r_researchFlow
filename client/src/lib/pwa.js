/* Capture the browser installation event before React mounts. */
let promptEvent = null;
let started = false;
const listeners = new Set();

const standaloneMedia = window.matchMedia('(display-mode: standalone)');
const isAppleMobile = () => /iPhone|iPad|iPod/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function getState() {
  if (standaloneMedia.matches || navigator.standalone === true) return 'installed';
  if (promptEvent) return 'prompt';
  if (isAppleMobile()) return 'apple';
  return 'hidden';
}

let snapshot = getState();
function publish() {
  snapshot = getState();
  listeners.forEach(listener => listener());
}

export function subscribeInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getInstallSnapshot() {
  return snapshot;
}

export async function installResearchFlow() {
  const event = promptEvent;
  if (!event) return 'unavailable';
  // prompt() must execute synchronously after the user's click.
  promptEvent = null;
  try {
    await event.prompt();
    const choice = await event.userChoice;
    return choice?.outcome || 'dismissed';
  } finally {
    publish();
  }
}

export function initializePwa() {
  if (started || !import.meta.env.PROD) return;
  started = true;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    publish();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    publish();
  });
  standaloneMedia.addEventListener?.('change', publish);
  publish();
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  // Fail open: PWA registration cannot interrupt authentication or rendering.
  const register = () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch(error => console.warn('ResearchFlow PWA registration:', error));
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
