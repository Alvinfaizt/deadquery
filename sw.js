/* DeadQuery service worker: app shell offline + runtime cache CDN */
const CACHE = 'deadquery-v21';
const APP_SHELL = [
  './',
  './index.html',
  './privacy.html',
  './style.css',
  './config.js',
  './script.js',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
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
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // API online (Supabase) selalu lewat jaringan, tidak pernah dari cache.
  if (url.hostname.endsWith('.supabase.co')) return;

  // Navigasi: jaringan dulu, fallback ke app shell saat offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Aset sendiri: jaringan dulu agar HTML/CSS/JS tidak campur versi lama.
  // CDN (sql.js, font): cache dulu, perbarui di latar.
  const ownAsset = url.origin === self.location.origin;
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req)
        .then(res => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return ownAsset ? network : (cached || network);
    })
  );
});
