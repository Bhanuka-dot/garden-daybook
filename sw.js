/* Garden Daybook offline cache. Bump VERSION on every release so devices pick up the new files. */
const VERSION = 'daybook-v63';
const FILES = [
  './', './index.html', './manifest.webmanifest', './theme/matte.css', './theme/bento.css', './theme/home-bg.webp', './shared/core.js', './shared/motion.js', './shared/bento.js', './shared/quickadd.js', './theme/leaves.webp',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png',
  './workhub/', './workhub/index.html',
  './attendance/', './attendance/index.html', './attendance/logic.js',
  './pr/', './pr/index.html',
  './general/', './general/index.html', './general/storm/', './general/storm/index.html',
  './vendor/exceljs.min.js',
  './vendor/fonts/manrope-latin-300-normal.woff2', './vendor/fonts/manrope-latin-400-normal.woff2', './vendor/fonts/manrope-latin-500-normal.woff2', './vendor/fonts/manrope-latin-600-normal.woff2', './vendor/fonts/manrope-latin-700-normal.woff2', './vendor/fonts/manrope-latin-800-normal.woff2', './vendor/fonts/nunito-latin-900-normal.woff2'
];

/* Install: fetch every file fresh (skip the browser cache) so a release never mixes old and new files. */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return c.put(f, r); }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('daybook-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Cache first: opens instantly with no signal. Pages and links like /workhub/#add=... match their cached copy. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(cache =>
    cache.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
        return res;
      }).catch(() => req.mode === 'navigate' ? cache.match('./index.html') : Response.error());
    })));
});
