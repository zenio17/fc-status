// Only a static connection notice is stored. Never intercept API calls or forms.
const prefix = 'fc-status-offline-';
const cacheName = prefix + 'v1';
const fallback = new URL('offline.html', self.registration.scope).href;
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.add(new Request(fallback, {cache:'reload'}));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.mode !== 'navigate' ||
      !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(req, {cache:'no-store'}).catch(() =>
    caches.match(fallback, {cacheName})));
});
