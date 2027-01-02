const CACHE_NAME = 'life-championship-2027-beta-v27';
const APP_SHELL = ['./', './index.html', './design-system-beta.css', './motion-system-beta.js', './manifest.webmanifest', './icon.svg', './icon-maskable.svg', './apple-touch-icon.png', './smart-food-catalog.js', './smart-nutrition-v2.js', './smart-nutrition-v3.js', './smart-nutrition-v4.js', './smart-nutrition-v5.js', './smart-nutrition-v6.js', './smart-nutrition-v7.js', './smart-nutrition-v8.js', './smart-nutrition-egypt-data.js', './smart-nutrition-v9.js', './privacy.html', './terms.html'];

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
    // Prefer the newest deployed page; use the cache only when offline.
    event.respondWith(fromNetwork().catch(() =>
      cachedPromise.then(cached => cached || caches.match('./index.html'))
    ));
    return;
  }

  event.respondWith(cachedPromise.then(cached => cached || fromNetwork()));
});

self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (e) {
    try { payload = { body: event.data ? event.data.text() : '' }; } catch (_) {}
  }
  const data = payload.data || payload;
  const title = data.title || 'LIFE REMINDERS';
  const options = {
    body: data.body || 'عندك تذكير جديد',
    icon: './icon.svg',
    badge: './icon.svg',
    tag: data.tag || 'life-reminder',
    renotify: true,
    data: { url: './' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const client of list) {
      if ('focus' in client) return client.focus();
    }
    return clients.openWindow('./');
  }));
});
