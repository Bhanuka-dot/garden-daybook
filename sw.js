/* Offline cache for Garden Daybook. Bump VERSION on every release so devices pick up the new files. */
const VERSION = 'daybook-v13';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './theme/matte.css',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './workhub/',
  './workhub/index.html',
  './attendance/',
  './attendance/index.html',
  './attendance/logic.js',
  './vendor/exceljs.min.js',
  './vendor/fonts/poppins-latin-400-normal.woff2',
  './vendor/fonts/poppins-latin-500-normal.woff2',
  './vendor/fonts/poppins-latin-600-normal.woff2',
  './vendor/fonts/poppins-latin-700-normal.woff2',
  './pr/',
  './pr/index.html',
  './pr/spend.js',
  './dochub/',
  './dochub/index.html',
  './dochub/seeds.js',
  './dochub/core.js',
  './dochub/mail.js',
  './dochub/training.js',
  './dochub/reviews.js',
  './dochub/photo.js',
  './dochub/photolog.js',
  './dochub/action.js',
  './vendor/jspdf.umd.min.js',
  './vendor/jszip.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Cache first, so it opens instantly with no signal. Refresh the copy in the background when online. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
