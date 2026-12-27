// Service worker Si PINTAR: menyimpan aplikasi di perangkat agar tetap bisa dibuka tanpa internet.
// NAIKKAN nomor VERSION setiap kali ada perubahan file, supaya perangkat siswa mendapat versi baru.
const VERSION = 'v6';
const CACHE = `sipintar-${VERSION}`;
const IMG_CACHE = 'sipintar-gambar-v1'; // foto hewan & uang: disimpan saat pertama kali dipakai

const ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/css/style.css',
  '/js/app.js',
  '/js/ui.js',
  '/js/guru.js',
  '/js/kelas.js',
  '/js/panduan.js',
  '/js/siswa.js',
  '/js/api.js',
  '/js/activities.js',
  '/js/visual.js',
  '/js/dnd.js',
  '/js/effects.js',
  '/js/mascot.js',
  '/js/store.js',
  '/js/speech.js',
  '/js/sfx.js',
  '/js/util.js',
  '/js/content/index.js',
  '/js/content/lib.js',
  '/js/content/sd.js',
  '/js/content/smp.js',
  '/js/content/sma.js',
  '/js/content/hewan.js',
  '/js/content/huruf.js',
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
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Data akun guru (API) tidak pernah disimpan di cache.
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  // Gambar: ambil dari cache bila ada, bila belum unduh lalu simpan.
  if (url.pathname.startsWith('/img/')) {
    e.respondWith(
      caches.open(IMG_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // Lainnya: tampilkan dari cache dulu (cepat & offline), sambil memperbarui cache dari internet.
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
