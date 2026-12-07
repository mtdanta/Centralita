/* Centralita — service worker: funciona sin conexión */
const CACHE = 'centralita-v6.24.2';
const SHELL = ['./', './index.html', './lock.js', './theme.js', './qr.js', './styles.css', './parse.js', './app.js', './md.js', './google.js', './ms.js', './push.js', './web/cvbuild.js', './icons/badge-96.png', './manifest.webmanifest', './icons/icon-192.png', './icons/favicon.svg'];
// «reload»: al instalar una versión, baja los archivos del servidor (no una copia vieja del navegador)
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
const SHELL_PATHS = new Set(SHELL.map(u => new URL(u, self.location).pathname));
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// «Compartir → Centralita» desde otra app: el texto pasa a la app en la dirección; un PDF o una foto se deja guardado
// en el teléfono para que la app lo recoja como billete
async function shareIn(req) {
  const fd = await req.formData(); const qs = new URLSearchParams();
  for (const k of ['title', 'text', 'url']) { const v = fd.get(k); if (v && typeof v === 'string') qs.set(k, v); }
  const files = fd.getAll('file').filter(f => f && typeof f !== 'string' && f.size);
  if (files.length) {
    const list = []; for (const f of files.slice(0, 6)) list.push({ name: f.name || 'billete', type: f.type || '', data: await f.arrayBuffer() });
    await new Promise(res => { const r = indexedDB.open('centralita-share', 1); r.onupgradeneeded = () => r.result.createObjectStore('s');
      r.onsuccess = () => { const d = r.result; const tx = d.transaction('s', 'readwrite'); tx.objectStore('s').put({ at: Date.now(), files: list }, 'last'); tx.oncomplete = () => { d.close(); res(); }; tx.onerror = () => res(); };
      r.onerror = () => res(); });
    qs.set('sharefile', String(list.length));
  }
  return Response.redirect(new URL('./?' + qs.toString() + '#hoy', self.registration.scope).href, 303);
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method === 'POST' && new URL(req.url).searchParams.has('compartir')) { e.respondWith(shareIn(req).catch(err => Response.redirect(new URL('./?sharefail=' + encodeURIComponent(String(err && err.message || err).slice(0, 80)) + '#hoy', self.registration.scope).href, 303))); return; }
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // La app se abre al instante desde lo guardado en el teléfono. Las versiones nuevas llegan aparte:
    // el navegador comprueba este archivo, instala la nueva en segundo plano y la app ofrece «Actualizar».
    const shell = req.mode === 'navigate' || SHELL_PATHS.has(url.pathname);
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await c.match('./index.html') : null);
      if (hit) {
        // lo que no es de la app en sí (imágenes de la web…): se usa lo guardado y se refresca para la próxima vez
        if (!shell) e.waitUntil(fetch(req).then(r => r.ok ? c.put(req, r) : null).catch(() => null));
        return hit;
      }
      try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
      catch (err) { return (req.mode === 'navigate' && await c.match('./index.html')) || Response.error(); }
    }));
  } else if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com') || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })));
  }
});

/* Avisos push: llegan cifrados desde el Worker y se muestran aunque la app esté cerrada.
   Botones: correo → «Marcar leído» / «Responder»; tarea → «Hecha» / «En 10 min»; evento → «En 10 min».
   (Android y ordenador. En iPhone los avisos no admiten botones: al tocarlo se abre la app.) */
try { importScripts('./push.js'); } catch (e) { /* sin cifrado: no habrá «En 10 min» */ }
const actionsFor = d => d.kind === 'task' ? [{ action: 'done', title: 'Hecha' }, ...(d.dev ? [{ action: 'snooze', title: 'En 10 min' }] : [])]
  : d.kind === 'event' && d.dev ? [{ action: 'snooze', title: 'Recuérdamelo en 10 min' }]
  : d.mid ? [{ action: 'read', title: 'Marcar leído' }, { action: 'reply', title: 'Responder' }] : [];
const show = d => self.registration.showNotification(d.title || 'Centralita', { body: d.body || '', icon: './icons/icon-192.png', badge: './icons/badge-96.png', data: { url: d.url || './', d }, tag: d.tag || (d.title || '') + (d.body || ''), renotify: d.tag === 'mail-varios' || !!d.snz, actions: actionsFor(d) });
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Centralita', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(showOnce(d));
});
// el mismo correo puede avisarse dos veces (la app y el script de Gmail): si ya está a la vista, no se sustituye
// (así no desaparecen sus botones ni vuelve a sonar)
async function showOnce(d) {
  if (d.tag && /^mail-(?!varios)/.test(d.tag)) {
    try { const ya = await self.registration.getNotifications({ tag: d.tag }); if (ya.length) return; } catch (e) { /* sin lista */ }
  }
  // ya avisado antes (y quitado o leído): no vuelve a sonar. Chrome obliga a enseñar algo por cada push,
  // así que se muestra en silencio y se retira enseguida
  const k = self.CentralitaPush && self.CentralitaPush.seenKey(d);
  if (k && !(await self.CentralitaPush.firstTime(k, /^mail-/.test(d.tag) ? 3 * 864e5 : 12 * 3600e3))) {
    const tag = 'dup-' + Date.now();
    await self.registration.showNotification(d.title || 'Centralita', { body: d.body || '', icon: './icons/icon-192.png', badge: './icons/badge-96.png', tag, silent: true });
    setTimeout(() => self.registration.getNotifications({ tag }).then(ns => ns.forEach(n => n.close())).catch(() => null), 1200);
    return;
  }
  return show(d);
}
// cola para la app: lo que pulsas con la app cerrada («Hecha») se aplica en cuanto la abres
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('centralita-sw', 1); r.onupgradeneeded = () => r.result.createObjectStore('q', { autoIncrement: true }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const queuePut = async x => { const db = await idb(); await new Promise((res, rej) => { const t = db.transaction('q', 'readwrite'); t.objectStore('q').add(x); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
const tell = async msg => { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); cs.forEach(c => c.postMessage(msg)); return cs.length; };
const openUrl = url => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } return self.clients.openWindow(url); });
async function snooze(d) {
  const sub = await self.registration.pushManager.getSubscription(); if (!sub || !self.CentralitaPush) return;
  const P = self.CentralitaPush; const s = { keys: { p256dh: P.b64u.enc(sub.getKey('p256dh')), auth: P.b64u.enc(sub.getKey('auth')) } };
  const body = P.b64u.enc(await P.encrypt(s, Object.assign({}, d, { snz: 1, body: (d.body || '').replace(/^(Recordatorio · )?/, 'Recordatorio · ') })));
  await fetch(d.w + '/snooze', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ dev: d.dev, sig: d.dsig, at: Date.now() + 600000, body }) });
}
self.addEventListener('notificationclick', e => {
  const n = e.notification; n.close();
  const url = (n.data && n.data.url) || './'; const d = (n.data && n.data.d) || {};
  if (e.action === 'read' && d.mid) {
    e.waitUntil(Promise.all([
      self.registration.getNotifications({ tag: n.tag }).then(ns => ns.forEach(x => x.close())).catch(() => null),
      d.w && d.ack ? fetch(d.w + '/ack', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ mid: d.mid, ack: d.ack }) }).catch(() => null) : null,
      tell({ t: 'read', mid: d.mid })
    ]));
  } else if (e.action === 'reply' && d.mid) e.waitUntil(openUrl(url.replace(/#.*$/, '') + '#correo/' + encodeURIComponent(d.mid)));
  else if (e.action === 'done' && d.id) e.waitUntil(self.registration.getNotifications({ tag: n.tag }).then(ns => ns.forEach(x => x.close())).catch(() => null).then(() => queuePut({ t: 'done', id: d.id, at: Date.now() })).then(() => tell({ t: 'q' })));
  else if (e.action === 'snooze') e.waitUntil(snooze(d).catch(() => null));
  // tocar el aviso (sin botón): abre directamente esa tarea, ese evento o ese correo
  else {
    const base = url.replace(/#.*$/, '');
    const dest = d.mid ? base + '#correo/' + encodeURIComponent(d.mid) : d.kind === 'task' && d.id ? base + '#tarea/' + encodeURIComponent(d.id) : d.kind === 'event' && d.id ? base + '#evento/' + encodeURIComponent(d.id) : url;
    // además del enlace, se deja apuntado el destino: si el sistema abre la app sin él (iPhone, app en segundo plano)
    // o hay que desbloquear antes, la app va ahí en cuanto se abre
    const hash = (dest.match(/#.*$/) || [''])[0];
    e.waitUntil((hash && hash !== '#hoy' ? queuePut({ t: 'go', hash, at: Date.now() }).then(() => tell({ t: 'q' })).catch(() => null) : Promise.resolve()).then(() => openUrl(dest)));
  }
});
