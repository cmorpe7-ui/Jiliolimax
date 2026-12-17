// Cache public art only. Never cache sessions, account responses, or game state.
const cacheName = 'rp-art-v1';
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (
    url.origin !== self.location.origin ||
    event.request.method !== 'GET' ||
    !url.pathname.includes('/games/assets/') ||
    !/\.(webp|png|wav)$/.test(url.pathname)
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(event.request);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok && response.status === 200) await cache.put(event.request, response.clone());
      return response;
    })(),
  );
});
