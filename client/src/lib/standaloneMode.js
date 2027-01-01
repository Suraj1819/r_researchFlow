import { useSyncExternalStore } from 'react';

const modes = ['standalone', 'window-controls-overlay'];
const getSnapshot = () => typeof window !== 'undefined' && (
  window.navigator.standalone === true ||
  modes.some(mode => window.matchMedia('(display-mode: ' + mode + ')').matches)
);
function subscribe(listener) {
  if (typeof window === 'undefined') return () => {};
  const lists = modes.map(mode => window.matchMedia('(display-mode: ' + mode + ')'));
  lists.forEach(list => {
    if (list.addEventListener) list.addEventListener('change', listener);
    else list.addListener?.(listener);
  });
  return () => lists.forEach(list => {
    if (list.removeEventListener) list.removeEventListener('change', listener);
    else list.removeListener?.(listener);
  });
}

export function useStandaloneMode() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
