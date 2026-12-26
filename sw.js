const CACHE = 'schuldenfrei-v10';
// Texterkennung für Belege (ca. 5 MB): eigener Cache, damit sie nicht bei jedem Update neu lädt.
// Nur hochzählen, wenn sich Dateien in ocr/ ändern.
const OCR = 'schuldenfrei-ocr-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== OCR).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Netzwerk zuerst (für Updates), bei Offline aus dem Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const path = new URL(e.request.url).pathname;
  // Kalenderdateien direkt laden, damit das Handy sie an den Kalender übergibt
  if (path.endsWith('.ics')) return;
  if (path.includes('/ocr/')) {
    e.respondWith(caches.open(OCR).then(ca => ca.match(e.request).then(hit => hit ||
      fetch(e.request).then(r => { if (r.ok) ca.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(
    fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
