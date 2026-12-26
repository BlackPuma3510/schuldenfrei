// Bei jeder Änderung an der App hochzählen, siehe CLAUDE.md
const VERSION = 11;
const CACHE = 'schuldenfrei-v' + VERSION;
// Texterkennung für Belege (ca. 5 MB): eigener Cache, damit sie nicht bei jedem Update neu lädt.
// Nur hochzählen, wenn sich Dateien in ocr/ ändern.
const OCR = 'schuldenfrei-ocr-1';
const FILES = ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

// Eine neue Version wird erst installiert, wenn der Nutzer in der App zustimmt. Die App legt dafür den Cache OK an.
// Nur warten lassen reicht nicht: Browser aktivieren wartende Versionen, sobald die App einmal ganz geschlossen war.
// Versionen vor 11 kennen die Nachfrage nicht und werden direkt abgelöst.
const OK = 'schuldenfrei-ok';
self.addEventListener('install', e => e.waitUntil((async () => {
  const alt = (await caches.keys()).some(k => { const m = /^schuldenfrei-v(\d+)$/.exec(k); return m && +m[1] >= 11 && +m[1] !== VERSION; });
  if (alt && !(await caches.has(OK))) throw new Error('Nutzer hat dem Update noch nicht zugestimmt');
  const r = await fetch('index.html?v=' + VERSION, { cache: 'no-store' });
  // Direkt nach dem Veröffentlichen kann noch die alte Datei kommen. Dann abbrechen, der Browser versucht es später wieder.
  if (!r.ok || !(await r.clone().text()).includes(`<meta name="app-version" content="${VERSION}">`)) throw new Error('index.html passt nicht zur Version');
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await c.put('index.html', r);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE && k !== OCR) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const path = new URL(e.request.url).pathname;
  // Kalenderdateien direkt laden, damit das Handy sie an den Kalender übergibt.
  // Die Versionsliste muss immer frisch aus dem Netz kommen.
  if (path.endsWith('.ics') || path.endsWith('/versionen.json')) return;
  if (path.includes('/ocr/')) {
    e.respondWith(caches.open(OCR).then(ca => ca.match(e.request).then(hit => hit ||
      fetch(e.request).then(r => { if (r.ok) ca.put(e.request, r.clone()); return r; }))));
    return;
  }
  // Alles andere aus dem Cache der laufenden Version, damit sie sich nicht unbemerkt ändert
  const file = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(file, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
