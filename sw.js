// Offline support. Pages, code: newest first, saved copy when offline. Pictures, fonts: saved copy first, refreshed behind.
const CACHE = 'kitchen-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), art = /\/(images|fonts)\//.test(u.pathname);
    // exact match for pictures: ignoreSearch has to scan the whole cache and is slow
    const hit = await c.match(e.request, { ignoreSearch: !art });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit && art) { e.waitUntil(net.catch(() => {})); return hit; }
    try { return await net; } catch (err) { if (hit) return hit; throw err; }
  })());
});
