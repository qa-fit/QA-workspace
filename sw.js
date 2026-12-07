// Service worker kecil: menyimpan "cangkang" aplikasi (halaman pembuka & ikon) supaya bisa dipasang seperti aplikasi.
// Data QA tetap selalu diambil langsung dari Apps Script (tidak disimpan di HP).
const CACHE = 'qa-workspace-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './ikon/icon-192.png', './ikon/icon-512.png', './ikon/apple-touch-icon-180.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;            // Apps Script & Google: langsung ke internet
  e.respondWith(fetch(e.request).then(r => { const salin = r.clone(); caches.open(CACHE).then(c => c.put(e.request, salin)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
