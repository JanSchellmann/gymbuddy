// Service Worker: hält alle App Dateien offline bereit
const VERSION = 'gymbuddy-v1.32.5';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./vendor/three3d.js",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

// cache: 'reload' holt die Dateien wirklich neu. GitHub Pages erlaubt 10 Minuten Zwischenspeichern (max-age=600);
// ohne diese Angabe landete kurz nach dem Hochladen die alte index.html im Speicher der neuen Version (bis 1.32.4)
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Fremde Adressen (z. B. Onlinesuche für Lebensmittel) nicht zwischenspeichern
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
