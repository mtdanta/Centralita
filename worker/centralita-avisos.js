/* Centralita · Worker de avisos (Cloudflare Workers, plan gratuito)
   - GET  /vapid     → clave pública VAPID (para suscribirse)
   - POST /schedule  → guarda los avisos ya cifrados, de uno o de todos tus dispositivos (requiere TOKEN)
   - POST /devices   → claves públicas de tus dispositivos, para que cualquiera de ellos
                       programe los avisos de todos (requiere TOKEN)
   - POST /test      → envía un aviso de prueba al momento              (requiere TOKEN)
   - POST /notify    → aviso inmediato a todos tus dispositivos, p. ej. «correo nuevo»
                       desde tu script de Google (requiere TOKEN). Este sí lo cifra el Worker.
   - POST /ack       → «Marcar leído» desde un aviso de correo (firmado; sin TOKEN). Lo apunta para el script de Gmail.
   - POST /snooze    → «Recuérdamelo en 10 min» desde un aviso (firmado por dispositivo; sin TOKEN)
   - POST /ics       → descarga un calendario por enlace (.ics) para la app, que no puede pedirlo directamente (requiere TOKEN)
   - POST /readq     → el script de Gmail recoge los correos que marcaste como leídos (requiere TOKEN)
   - PUT  /file/<id> → guarda un billete compartido, ya cifrado en la app (requiere TOKEN). Devuelve su firma de lectura.
   - GET  /file/<id>?s=<firma> → lo descarga quien tiene la firma (tu pareja, desde el evento del calendario compartido).
                       Llega cifrado: la clave solo está en ese evento, así que el Worker no puede leerlo.
   - DELETE /file/<id> → lo borra (requiere TOKEN). Además caduca solo unas semanas después del viaje.
   - POST /list/<id>  → firma de una lista compartida nueva (requiere TOKEN)
   - GET/PUT/DELETE /list/<id>?s=<firma> → leer y guardar esa lista (quien tenga la invitación). Llega cifrada
                       con una clave que solo está en la invitación: el Worker guarda un bloque que no puede leer.
   - Cron (cada minuto) → envía los avisos que tocan.
   Variables: VAPID_PUBLIC, VAPID_PRIVATE (JWK), TOKEN, SUBJECT (opcional, mailto:…), ORIGIN (opcional)
   Enlace KV: KV
   Los avisos programados llegan ya cifrados desde la app: el Worker no puede leerlos.
   Los de /notify (correo nuevo) los cifra el Worker al momento y no los guarda. */
const enc = new TextEncoder();
const b64uEnc = buf => { const a = new Uint8Array(buf); let s = ''; for (const x of a) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64uDec = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };

async function vapidJWT(env, aud) {
  const h = b64uEnc(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const p = b64uEnc(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.SUBJECT || 'mailto:centralita@example.com' })));
  const jwk = JSON.parse(env.VAPID_PRIVATE); delete jwk.key_ops;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(h + '.' + p));
  return h + '.' + p + '.' + b64uEnc(sig);
}
const cat = (...xs) => { const o = new Uint8Array(xs.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of xs) { o.set(x, p); p += x.length; } return o; };
const sigOf = async (token, msg) => [...await hmac(enc.encode(token), enc.encode(msg))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }
// RFC 8291 (aes128gcm), igual que en la app
async function encryptFor(keys, payload) {
  const ua = b64uDec(keys.p256dh), auth = b64uDec(keys.auth);
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
  const ikm = await hmac(await hmac(auth, secret), cat(enc.encode('WebPush: info\0'), ua, asPub, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16)); const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(JSON.stringify(payload)), new Uint8Array([2]))));
  return b64uEnc(cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct));
}
export async function sendPush(env, endpoint, body64) {
  const jwt = await vapidJWT(env, new URL(endpoint).origin);
  return fetch(endpoint, { method: 'POST', headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high', Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC}` }, body: b64uDec(body64) });
}
export async function run(env, now = Date.now()) {
  if (!env.KV) return 0;
  const raw = await env.KV.get('all'); if (!raw) return 0;
  const all = JSON.parse(raw); let sent = 0, changed = false;
  for (const [dev, d] of Object.entries(all)) {
    const due = (d.items || []).filter(i => i.at <= now + 30000); if (!due.length) continue;
    changed = true; let gone = false;
    for (const it of due) {
      if (now - it.at > 3600000) continue; // demasiado antiguo
      // un fallo con un dispositivo no frena los avisos de los demás
      let r; try { r = await sendPush(env, d.endpoint, it.body); } catch (e) { continue; }
      if (r.status === 404 || r.status === 410) { gone = true; break; } if (r.ok) sent++;
    }
    if (gone) delete all[dev]; else d.items = d.items.filter(i => i.at > now + 30000);
  }
  if (changed) await env.KV.put('all', JSON.stringify(all));
  return sent;
}
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN || '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    if (url.pathname === '/vapid') return json({ publicKey: env.VAPID_PUBLIC });
    // diagnóstico: dice qué ajustes ve el Worker (nunca sus valores)
    // avisos que ya deberían haber salido y siguen ahí: señal de que el Cron (cada minuto) no está funcionando
    if (url.pathname === '/estado') {
      let atrasados = 0, masAntiguo = 0, programados = 0;
      if (env.KV) { const all = JSON.parse(await env.KV.get('all') || '{}'); const now = Date.now(); for (const d of Object.values(all)) for (const i of d.items || []) { programados++; if (i.at < now - 120000) { atrasados++; masAntiguo = Math.max(masAntiguo, Math.round((now - i.at) / 60000)); } } }
      return json({ version: '6.29', archivos: true, listas: true, TOKEN: !!String(env.TOKEN || '').trim(), VAPID_PUBLIC: !!env.VAPID_PUBLIC, VAPID_PRIVATE: !!env.VAPID_PRIVATE, KV: !!env.KV, programados, atrasados, minutosDeRetraso: masAntiguo, nombres: Object.keys(env).sort() });
    }
    // botones de los avisos: llegan del propio móvil (sin la clave), con una firma que solo pudo hacer quien tiene el TOKEN
    if (req.method === 'POST' && (url.pathname === '/ack' || url.pathname === '/snooze')) {
      const tk = String(env.TOKEN || '').trim(); if (!tk || !env.KV) return json({ error: 'Worker sin configurar' }, 400);
      let b = {}; try { b = JSON.parse(await req.text()); } catch (e) { return json({ error: 'Formato' }, 400); }
      if (url.pathname === '/ack') {
        if (!b.mid || b.ack !== await sigOf(tk, 'read:' + b.mid)) return json({ error: 'Firma' }, 403);
        const q = JSON.parse(await env.KV.get('readq') || '[]'); if (!q.includes(b.mid)) q.push(String(b.mid));
        await env.KV.put('readq', JSON.stringify(q.slice(-200))); return json({ ok: true });
      }
      if (!b.dev || b.sig !== await sigOf(tk, 'dev:' + b.dev) || !b.body || String(b.body).length > 6000) return json({ error: 'Firma' }, 403);
      const all = JSON.parse(await env.KV.get('all') || '{}'); const d = all[b.dev]; if (!d) return json({ error: 'Dispositivo' }, 404);
      const at = Math.min(Math.max(+b.at || 0, Date.now() + 60000), Date.now() + 86400000);
      d.items = (d.items || []).concat([{ at, body: String(b.body), snz: 1 }]).sort((x, y) => x.at - y.at).slice(0, 400);
      await env.KV.put('all', JSON.stringify(all)); return json({ ok: true, at });
    }
    // billetes compartidos: descarga con firma (sin TOKEN)
    const fm = url.pathname.match(/^\/file\/([A-Za-z0-9_-]{6,64})$/);
    if (fm && req.method === 'GET') {
      const tk = String(env.TOKEN || '').trim(); if (!tk || !env.KV) return json({ error: 'Worker sin configurar' }, 400);
      if (url.searchParams.get('s') !== await sigOf(tk, 'file:' + fm[1])) return json({ error: 'Firma' }, 403);
      const buf = await env.KV.get('f:' + fm[1], 'arrayBuffer'); if (!buf) return json({ error: 'Ya no está' }, 404);
      return new Response(buf, { headers: { ...cors, 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' } });
    }
    // listas compartidas: con la firma de la invitación (sin TOKEN); versión para no pisar cambios del otro
    const lm = url.pathname.match(/^\/list\/([A-Za-z0-9_-]{6,64})$/);
    if (lm && url.searchParams.has('s') && ['GET', 'PUT', 'DELETE'].includes(req.method)) {
      const tk = String(env.TOKEN || '').trim(); if (!tk || !env.KV) return json({ error: 'Worker sin configurar' }, 400);
      if (url.searchParams.get('s') !== await sigOf(tk, 'list:' + lm[1])) return json({ error: 'Firma' }, 403);
      const key = 'l:' + lm[1]; const cur = JSON.parse(await env.KV.get(key) || 'null');
      if (req.method === 'GET') return cur ? json({ ver: cur.ver, ct: cur.ct }) : json({ error: 'Ya no está' }, 404);
      if (req.method === 'DELETE') { await env.KV.delete(key); return json({ ok: true }); }
      const txt = await req.text(); if (txt.length > 300000) return json({ error: 'La lista es demasiado grande' }, 413);
      let b; try { b = JSON.parse(txt); } catch (e) { return json({ error: 'Formato' }, 400); }
      if (typeof b.ct !== 'string' || !b.ct) return json({ error: 'Vacía' }, 400);
      const v = cur ? cur.ver : 0; if ((+b.ver || 0) !== v) return json({ conflict: true, ver: v, ct: cur ? cur.ct : '' }, 409);
      await env.KV.put(key, JSON.stringify({ ver: v + 1, ct: b.ct, t: Date.now() }), { expirationTtl: 400 * 86400 }); return json({ ok: true, ver: v + 1 });
    }
    const want = String(env.TOKEN || '').trim();
    if (!want) return json({ error: 'No autorizado: el Worker no tiene el secreto TOKEN (Settings → Variables and Secrets, nombre exactamente TOKEN)' }, 401);
    if (want.length < 16) return json({ error: 'No autorizado: el TOKEN del Worker es demasiado corto; usa el que genera la app' }, 401);
    if ((req.headers.get('Authorization') || '').replace(/^Bearer\s+/, '').trim() !== want) return json({ error: 'No autorizado: la clave de la app no coincide con el TOKEN del Worker' }, 401);
    if (!env.KV && ['/schedule', '/notify', '/devices', '/readq'].includes(url.pathname)) return json({ error: 'Al Worker le falta el KV: Settings → Bindings → Add → KV namespace, con nombre exactamente KV' }, 500);
    if (req.method === 'POST' && url.pathname === '/devices') {
      const all = JSON.parse(await env.KV.get('all') || '{}');
      return json({ devices: Object.entries(all).filter(([, d]) => d.keys && d.endpoint).map(([device, d]) => ({ device, endpoint: d.endpoint, keys: d.keys, ver: d.ver || 0 })) });
    }
    if (req.method === 'POST' && url.pathname === '/schedule') {
      const b = await req.json();
      const all = JSON.parse(await env.KV.get('all') || '{}'); let n = 0; const stale = [];
      // un dispositivo con datos más antiguos (aún sin sincronizar) no pisa lo que programó otro con datos más nuevos
      const put = (x, ver, q) => {
        if (!x.device || !x.endpoint) return;
        if (x.off) { delete all[x.device]; return; }
        const o = all[x.device] || {};
        if (ver && o.ver && (ver < o.ver || (ver === o.ver && (q || 0) < (o.q || 0))) && Date.now() - (o.t || 0) < 12 * 3600e3) { stale.push(x.device); return; }
        // los «recuérdamelo en 10 min» pendientes se conservan aunque la app reprograme
        const snz = (o.items || []).filter(i => i.snz && i.at > Date.now());
        all[x.device] = { endpoint: x.endpoint, keys: x.keys || o.keys, kinds: x.kinds || o.kinds || [], items: (x.items || []).concat(snz).sort((p, q) => p.at - q.at).slice(0, 400), ver: ver || o.ver || 0, q: q || 0, t: Date.now() }; n++;
      };
      if (Array.isArray(b.list)) b.list.forEach(x => put(x, b.ver, b.q)); else if (b.device && b.endpoint) put(b, b.ver, b.q); else return json({ error: 'Faltan datos' }, 400);
      await env.KV.put('all', JSON.stringify(all)); return json({ ok: true, n, stale });
    }
    // calendarios por enlace: solo https, sin direcciones internas, tamaño y tiempo limitados, y solo si parece un .ics
    if (req.method === 'POST' && url.pathname === '/ics') {
      const b = await req.json().catch(() => ({}));
      let u; try { u = new URL(String(b.url || '').trim().replace(/^webcals?:\/\//i, 'https://')); } catch (e) { return json({ error: 'El enlace no es válido' }, 400); }
      const bad = h => /^(localhost|.*\.(local|internal|lan|home|arpa))$/i.test(h) || /^[\d.]+$/.test(h) || h.includes(':') || h.includes('[');
      if (u.protocol !== 'https:' || bad(u.hostname) || u.username || u.password) return json({ error: 'Solo enlaces https a un servidor público' }, 400);
      let r;
      try { r = await fetch(u.toString(), { headers: { 'User-Agent': 'Centralita (calendario por enlace)', Accept: 'text/calendar, text/plain;q=0.8, */*;q=0.1' }, redirect: 'follow', signal: AbortSignal.timeout(15000) }); }
      catch (e) { return json({ error: 'No pude descargarlo (el servidor no responde)' }, 502); }
      try { const fin = new URL(r.url || u.toString()); if (fin.protocol !== 'https:' || bad(fin.hostname)) return json({ error: 'El enlace redirige a un sitio no permitido' }, 400); } catch (e) { /* sin URL final */ }
      if (!r.ok) return json({ error: r.status === 404 ? 'Ese calendario no existe (404). ¿Has copiado el enlace entero?' : r.status === 401 || r.status === 403 ? 'Ese calendario es privado: hace falta su enlace secreto o público' : 'El servidor del calendario respondió ' + r.status }, 502);
      const buf = await r.arrayBuffer(); if (buf.byteLength > 4e6) return json({ error: 'El calendario es demasiado grande (más de 4 MB)' }, 413);
      const text = new TextDecoder().decode(buf);
      if (!/BEGIN:VCALENDAR/.test(text)) return json({ error: 'Eso no parece un calendario .ics (quizá es la página web del calendario, no su enlace iCal)' }, 422);
      return new Response(text, { headers: { ...cors, 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    if (fm && req.method === 'PUT') {
      if (!env.KV) return json({ error: 'Al Worker le falta el KV' }, 500);
      const buf = await req.arrayBuffer(); if (!buf.byteLength) return json({ error: 'Vacío' }, 400); if (buf.byteLength > 20e6) return json({ error: 'El archivo pasa de 20 MB' }, 413);
      const ttl = Math.min(Math.max(+url.searchParams.get('ttl') || 0, 86400), 400 * 86400);
      await env.KV.put('f:' + fm[1], buf, { expirationTtl: ttl }); return json({ ok: true, s: await sigOf(want, 'file:' + fm[1]) });
    }
    if (lm && req.method === 'POST') return json({ ok: true, s: await sigOf(want, 'list:' + lm[1]) });
    if (fm && req.method === 'DELETE') { if (env.KV) await env.KV.delete('f:' + fm[1]); return json({ ok: true }); }
    if (req.method === 'POST' && url.pathname === '/readq') {
      const q = JSON.parse(await env.KV.get('readq') || '[]'); if (q.length) await env.KV.put('readq', '[]'); return json({ ids: q });
    }
    if (req.method === 'POST' && url.pathname === '/notify') {
      const b = await req.json(); const kind = b.kind || 'mail';
      const extra = b.mid ? { mid: String(b.mid), ack: await sigOf(want, 'read:' + b.mid), w: url.origin } : {};
      const all = JSON.parse(await env.KV.get('all') || '{}'); let sent = 0, gone = false;
      for (const [dev, d] of Object.entries(all)) {
        if (!d.keys || !d.endpoint || (d.kinds && d.kinds.length && !d.kinds.includes(kind))) continue;
        const r = await sendPush(env, d.endpoint, await encryptFor(d.keys, { title: String(b.title || 'Centralita').slice(0, 120), body: String(b.body || '').slice(0, 240), url: b.url || '', tag: b.tag || '', ...extra }));
        if (r.status === 404 || r.status === 410) { delete all[dev]; gone = true; } else if (r.ok) sent++;
      }
      if (gone) await env.KV.put('all', JSON.stringify(all));
      return json({ ok: true, sent });
    }
    if (req.method === 'POST' && url.pathname === '/test') { const b = await req.json(); const r = await sendPush(env, b.endpoint, b.body); return json({ ok: r.ok, status: r.status }, r.ok ? 200 : 502); }
    return json({ error: 'No encontrado' }, 404);
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(run(env)); }
};
