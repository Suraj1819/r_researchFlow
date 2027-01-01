/* ResearchFlow: offline fallback only. No authenticated responses are cached. */
const PREFIX = 'researchflow-pwa-offline-';
const CACHE = PREFIX + 'v1';
const OFFLINE = new URL('/pwa/offline.html', self.location.origin).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(OFFLINE, {
      cache: 'reload',
      credentials: 'omit',
      redirect: 'error'
    });
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
      throw new Error('ResearchFlow offline page unavailable');
    }
    // A SPA fallback must not accidentally become the offline response.
    if (!(await response.clone().text()).includes('id="rf-offline"')) {
      throw new Error('ResearchFlow offline page was not served as a static file');
    }
    const cache = await caches.open(CACHE);
    await cache.put(OFFLINE, response);
    // This worker never caches live application code, so activation needs no reload.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never handle API requests, storage, service-worker scripts, or static assets.
  if (/^\/(api|auth\/v1|rest\/v1|storage\/v1|realtime\/v1|functions\/v1|assets|pwa)(?:\/|$)/i.test(url.pathname)
      || /\.[a-z0-9]{1,10}$/i.test(url.pathname)) return;
  event.respondWith((async () => {
    try {
      // Get the latest HTML on each full navigation. Never store it in Cache Storage.
      return await fetch(request, { cache: 'no-cache' });
    } catch {
      const cache = await caches.open(CACHE);
      return (await cache.match(OFFLINE))
        || new Response('You are offline. Reconnect and reload ResearchFlow.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
    }
  })());
});
