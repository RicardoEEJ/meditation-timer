// Offline support: network-first, falling back to the cached copy.
// Online you always get the latest version; offline the app still opens.
// Bump CACHE when the list of files below changes.
const CACHE = 'stillness-v4';
const FILES = [
  './',
  './index.html',
  './simple.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './sounds/tibetan-bell.wav',
  './sounds/meditation-bowl.wav',
  './sounds/deep-bowl.wav',
  './sounds/closing-bell.wav',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then(hit => hit || (req.mode === 'navigate' ? caches.match('./') : undefined))
          .then(hit => hit || Response.error())
      )
  );
});
