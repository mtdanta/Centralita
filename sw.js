/* Centralita — service worker: funciona sin conexión */
const CACHE = 'centralita-v6.12.7';
const SHELL = ['./', './index.html', './lock.js', './theme.js', './qr.js', './styles.css', './parse.js', './app.js', './md.js', './google.js', './ms.js', './push.js', './web/cvbuild.js', './icons/badge-96.png', './manifest.webmanifest', './icons/icon-192.png', './icons/favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // Red primero (para recibir actualizaciones), caché si no hay conexión
    // «no-cache»: pregunta siempre al servidor si hay versión nueva (sin esperar a que caduque la caché del navegador)
    e.respondWith(fetch(req.mode === 'navigate' ? req : new Request(req, { cache: 'no-cache' })).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com') || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })));
  }
});

/* Avisos push: llegan cifrados desde el Worker y se muestran aunque la app esté cerrada */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Centralita', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Centralita', { body: d.body || '', icon: './icons/icon-192.png', badge: './icons/badge-96.png', data: { url: d.url || './' }, tag: d.tag || (d.title || '') + (d.body || ''), renotify: d.tag === 'mail-varios' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } return self.clients.openWindow(url); }));
});
