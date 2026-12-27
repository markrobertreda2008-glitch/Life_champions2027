// FCM push support uses the existing root service worker so PWA caching keeps working.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = event.notification?.data?.url || './';
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {\n        if ('navigate' in client) await client.navigate(new URL(target, self.location.href).href);\n        await client.focus();\n        return;\n      }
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
const CACHE_NAME = 'life-championship-2027-v10';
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
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
        return response;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
