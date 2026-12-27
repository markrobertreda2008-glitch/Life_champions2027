// FCM push support uses the existing root service worker so PWA caching keeps working.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = event.notification?.data?.url || './';
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) { await client.focus(); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: "AIzaSyCSzea0-OOY77WOnspq7HmVyBQTDq9Tre8",
  authDomain: "life-chmapions-2027.firebaseapp.com",
  projectId: "life-chmapions-2027",
  storageBucket: "life-chmapions-2027.firebasestorage.app",
  messagingSenderId: "421199521121",
  appId: "1:421199521121:web:582f4c992ebaea3b791120",
  measurementId: "G-DJZB27S5D5"
});
const lifeMessaging = firebase.messaging();
lifeMessaging.onBackgroundMessage(payload => {
  const data = payload?.data || {};
  const title = data.title || 'LIFE CHAMPIONSHIP 2027';
  const options = {
    body: data.body || 'حان وقت متابعة يومك في البطولة.',
    icon: './icon.svg',
    badge: './icon.svg',
    data: { url: data.url || './' },
    tag: data.tag || 'life-championship-reminder'
  };
  return self.registration.showNotification(title, options);
});
const CACHE_NAME = 'life-championship-2027-v15';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './apple-touch-icon.png', './privacy.html', './terms.html'];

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
