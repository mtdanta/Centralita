/* Centralita · Worker de avisos (Cloudflare Workers, plan gratuito)
   - GET  /vapid     → clave pública VAPID (para suscribirse)
   - POST /schedule  → guarda los avisos ya cifrados de un dispositivo   (requiere TOKEN)
   - POST /test      → envía un aviso de prueba al momento              (requiere TOKEN)
   - Cron (cada minuto) → envía los avisos que tocan.
   Variables: VAPID_PUBLIC, VAPID_PRIVATE (JWK), TOKEN, SUBJECT (opcional, mailto:…), ORIGIN (opcional)
   Enlace KV: KV
   El Worker nunca ve el contenido: los avisos llegan cifrados desde la app. */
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
export async function sendPush(env, endpoint, body64) {
  const jwt = await vapidJWT(env, new URL(endpoint).origin);
  return fetch(endpoint, { method: 'POST', headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high', Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC}` }, body: b64uDec(body64) });
}
export async function run(env, now = Date.now()) {
  const raw = await env.KV.get('all'); if (!raw) return 0;
  const all = JSON.parse(raw); let sent = 0, changed = false;
  for (const [dev, d] of Object.entries(all)) {
    const due = (d.items || []).filter(i => i.at <= now + 30000); if (!due.length) continue;
    changed = true; let gone = false;
    for (const it of due) {
      if (now - it.at > 3600000) continue; // demasiado antiguo
      const r = await sendPush(env, d.endpoint, it.body);
      if (r.status === 404 || r.status === 410) { gone = true; break; } sent++;
    }
    if (gone) delete all[dev]; else d.items = d.items.filter(i => i.at > now + 30000);
  }
  if (changed) await env.KV.put('all', JSON.stringify(all));
  return sent;
}
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN || '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    if (url.pathname === '/vapid') return json({ publicKey: env.VAPID_PUBLIC });
    const want = String(env.TOKEN || '').trim();
    if (!want) return json({ error: 'No autorizado: el Worker no tiene el secreto TOKEN (Settings → Variables and Secrets, nombre exactamente TOKEN)' }, 401);
    if (want.length < 16) return json({ error: 'No autorizado: el TOKEN del Worker es demasiado corto; usa el que genera la app' }, 401);
    if ((req.headers.get('Authorization') || '').replace(/^Bearer\s+/, '').trim() !== want) return json({ error: 'No autorizado: la clave de la app no coincide con el TOKEN del Worker' }, 401);
    if (req.method === 'POST' && url.pathname === '/schedule') {
      const b = await req.json(); if (!b.device || !b.endpoint) return json({ error: 'Faltan datos' }, 400);
      const all = JSON.parse(await env.KV.get('all') || '{}');
      if (!b.items || !b.items.length) delete all[b.device]; else all[b.device] = { endpoint: b.endpoint, items: b.items.slice(0, 400) };
      await env.KV.put('all', JSON.stringify(all)); return json({ ok: true, n: (b.items || []).length });
    }
    if (req.method === 'POST' && url.pathname === '/test') { const b = await req.json(); const r = await sendPush(env, b.endpoint, b.body); return json({ ok: r.ok, status: r.status }, r.ok ? 200 : 502); }
    return json({ error: 'No encontrado' }, 404);
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(run(env)); }
};
