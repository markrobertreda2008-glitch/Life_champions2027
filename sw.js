const CACHE_NAME = 'life-championship-2027-beta-v1';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-maskable.svg', './apple-touch-icon.png', './privacy.html', './terms.html'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const staticCdn = url.href.startsWith('https://www.gstatic.com/firebasejs/') ||
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== self.location.origin && !staticCdn) return;

  const isPage = request.mode === 'navigate';
  const cachedPromise = caches.open(CACHE_NAME)
    .then(cache => cache.match(request, { ignoreSearch: isPage }));
  const fromNetwork = () => fetch(request, isPage ? { cache: 'no-cache' } : undefined).then(async response => {
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(isPage ? url.origin + url.pathname : request, response.clone());
    }
    return response;
  });

  if (isPage) {
    // Show the saved page at once, refresh it in the background for next time.
    const update = fromNetwork();
    event.waitUntil(update.catch(() => {}));
    event.respondWith(cachedPromise.then(cached =>
      cached || update.catch(() => caches.match('./index.html'))));
    return;
  }

  event.respondWith(cachedPromise.then(cached => cached || fromNetwork()));
});
