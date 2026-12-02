/* Centralita — cifrado de avisos push (RFC 8291, aes128gcm) y claves VAPID.
   El contenido se cifra aquí, en tu dispositivo: el Worker solo reenvía bytes que no puede leer. */
(function (g) {
  const te = new TextEncoder();
  const b64u = {
    enc: buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    dec: s => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); const o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  };
  const cat = (...xs) => { const o = new Uint8Array(xs.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of xs) { o.set(x, p); p += x.length; } return o; };
  async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }
  /** Cifra un mensaje para una suscripción {endpoint, keys:{p256dh, auth}} y devuelve el cuerpo binario */
  async function encrypt(sub, payload) {
    const ua = b64u.dec(sub.keys.p256dh), auth = b64u.dec(sub.keys.auth);
    const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
    const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
    const ikm = await hmac(await hmac(auth, secret), cat(te.encode('WebPush: info\0'), ua, asPub, new Uint8Array([1])));
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const prk = await hmac(salt, ikm);
    const cek = (await hmac(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
    const nonce = (await hmac(prk, cat(te.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
    const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
    const pt = cat(te.encode(typeof payload === 'string' ? payload : JSON.stringify(payload)), new Uint8Array([2]));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, pt));
    return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
  }
  /** Genera un par de claves VAPID: la pública (base64url) y la privada (JWK en texto) */
  async function genVapid() {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    return { publicKey: b64u.enc(await crypto.subtle.exportKey('raw', kp.publicKey)), privateJwk: JSON.stringify(await crypto.subtle.exportKey('jwk', kp.privateKey)) };
  }
  g.CentralitaPush = { encrypt, genVapid, b64u };
})(typeof window !== 'undefined' ? window : globalThis);
