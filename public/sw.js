// Service worker: menyimpan aplikasi di perangkat agar tetap bisa dibuka tanpa internet.
// NAIKKAN nomor VERSION setiap kali ada perubahan file, supaya perangkat siswa mendapat versi baru.
const VERSION = 'v1';
const CACHE = `mpi-tg-${VERSION}`;

const ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/css/style.css',
  '/js/app.js',
  '/js/ui.js',
  '/js/guru.js',
  '/js/activities.js',
  '/js/content.js',
  '/js/store.js',
  '/js/speech.js',
  '/js/sfx.js',
  '/js/util.js',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Strategi: tampilkan dari cache dulu (cepat & offline), sambil memperbarui cache dari internet.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  const key = req.mode === 'navigate' ? '/' : req;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(key, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => {
          if (res.ok && !res.redirected) cache.put(key, res.clone());
          return res;
        })
        .catch(() => cached);
      if (cached) {
        e.waitUntil(network);
        return cached;
      }
      return network;
    })
  );
});
