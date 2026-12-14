// Offline: keep the shell, refresh the index from the network, keep pages, pictures and fonts once seen.
const V = 'archive-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'art.js', 'plates.js', 'fonts/Marhey.woff2', 'fonts/ReadexPro.woff2', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
  if (/\.json$/.test(u.pathname) && !/\/items\//.test(u.pathname)) e.respondWith(net().catch(() => caches.match(e.request)));
  else e.respondWith(caches.match(e.request).then(r => r || net()));
});
