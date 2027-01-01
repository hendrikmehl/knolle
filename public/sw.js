// Seite: erst Netz, dann Speicher. Alles andere: sofort aus dem Speicher; was keine Prüfsumme im Namen hat, wird im Hintergrund erneuert.
const SPEICHER = 'knolle-1'
self.addEventListener('install', (e) => e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(['./', './icons.webp', './manifest.webmanifest'])).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== SPEICHER).map((x) => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  const merke = (r) => { if (r.ok) { const k = r.clone(); caches.open(SPEICHER).then((c) => c.put(e.request, k)) } return r }
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).then(merke).catch(() => caches.match(e.request).then((r) => r || caches.match('./')))
    : caches.match(e.request).then((r) => {
      if (r && !u.pathname.includes('/assets/')) e.waitUntil(fetch(e.request).then(merke).catch(() => {}))
      return r || fetch(e.request).then(merke)
    }))
})
