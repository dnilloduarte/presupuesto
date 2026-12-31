// Service Worker — Presupuesto Familiar (versión web)
const CACHE_NAME = 'presupuesto-web-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME)
    .then(c => Promise.all(ASSETS.map(u => c.add(u).catch(() => null))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('presupuesto-web-') && k !== CACHE_NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req)
      .then(res => { if (res.ok) caches.open(CACHE_NAME).then(c => { c.put('./index.html', res.clone()); c.put(req, res.clone()); }); return res; })
      .catch(() => caches.match('./index.html').then(r => r || caches.match(req))
        .then(r => r || new Response('<h1>Sin conexión</h1><p>Abre la app con internet una vez.</p>',
                                     { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    if (res.ok) caches.open(CACHE_NAME).then(c => c.put(req, res.clone()));
    return res;
  })));
});
