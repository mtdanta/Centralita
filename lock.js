/* Centralita · bloqueo y cifrado de los datos en el dispositivo.
   - Los datos sensibles se guardan cifrados (AES-GCM 256) con una clave aleatoria (DEK).
   - La DEK se guarda envuelta con una clave derivada de tu PIN (PBKDF2-SHA256, 600 000 iteraciones; las configuraciones antiguas guardan las suyas)
     y, si activas la huella, con otra clave que solo entrega tu huella/cara (WebAuthn PRF).
   - Sin desbloquear, lo guardado es ilegible. La app se carga solo después de desbloquear. */
(function (g) {
  'use strict';
  const CFG = 'centralita.lock', ENC = 'centralita.enc:', FAILS = 'centralita.lockfails';
  const SCRIPTS = ['parse.js', 'md.js', 'google.js', 'ms.js', 'push.js', 'web/cvbuild.js', 'app.js'];
  const ITER = 600000;
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  const isSecret = k => k === 'centralita.v1' || k === 'centralita.v1.corrupt' || k === 'centralita.gcache' || k === 'centralita.gh' || k.startsWith('centralita.gtoken') || k.startsWith('centralita.mstok.') || k === 'centralita.pushsub' || k === 'centralita.synckey' || k === 'centralita.icscache' || k === 'centralita.gpending';
  const cfg = () => { try { return JSON.parse(localStorage.getItem(CFG) || 'null'); } catch (e) { return null; } };
  let dek = null, rawDek = null; const mem = new Map(); const pending = new Map(); const bad = new Set(); let flushT = null;

  async function aesKey(raw, usages) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, usages || ['encrypt', 'decrypt']); }
  async function seal(key, bytes) { const iv = rnd(12); return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes)) }; }
  async function open(key, o) { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.ct))); }
  async function pinKey(pin, salt, iter) {
    const base = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: unb64(salt), iterations: iter || ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  /* ---------- almacén: igual que localStorage, pero cifrado si el bloqueo está activo ---------- */
  const store = {
    get enabled() { return !!cfg(); },
    get(k) { if (dek && isSecret(k)) return mem.has(k) ? mem.get(k) : null; return localStorage.getItem(k); },
    set(k, v) {
      v = String(v);
      if (dek && isSecret(k)) { mem.set(k, v); pending.set(k, v); localStorage.removeItem(k); clearTimeout(flushT); flushT = setTimeout(flush, 30); return; }
      localStorage.setItem(k, v);
    },
    remove(k) { if (dek && isSecret(k)) { mem.delete(k); pending.delete(k); localStorage.removeItem(ENC + k); } localStorage.removeItem(k); },
    keys() { const out = new Set(); for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); out.add(k.startsWith(ENC) ? k.slice(ENC.length) : k); } for (const k of mem.keys()) out.add(k); return [...out]; },
    /** cifra/descifra textos sueltos (copias de la máquina del tiempo) */
    unreadable: k => bad.has(k),
    async sealText(t) { return dek ? Object.assign({ e: 1 }, await seal(dek, te.encode(t))) : null; },
    async openText(o) { if (!dek) throw new Error('bloqueado'); return td.decode(await open(dek, o)); },
    /** cifra/descifra archivos (billetes): devuelve { iv, ct } en binario, o null sin bloqueo */
    async sealBin(u8) { if (!dek) return null; const iv = rnd(12); return { iv, ct: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, dek, u8) }; },
    async openBin(o) { if (!dek) throw new Error('bloqueado'); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.iv }, dek, o.ct)); }
  };
  async function flush() {
    const batch = [...pending.entries()]; pending.clear();
    for (const [k, v] of batch) {
      try { localStorage.setItem(ENC + k, JSON.stringify(await seal(dek, te.encode(v)))); localStorage.removeItem(k); }
      catch (e) {
        // sin sitio (o fallo al cifrar): se avisa a la app para que lo diga en pantalla, en vez de perderlo en silencio
        if (!pending.has(k)) pending.set(k, v);
        window.dispatchEvent(new CustomEvent('cstore-error', { detail: { key: k, quota: e && e.name === 'QuotaExceededError' } }));
      }
    }
  }
  // otra pestaña guardó algo cifrado: se descifra aquí también para no pisarlo con una copia vieja
  window.addEventListener('storage', async e => {
    if (!dek || !e.key || !e.key.startsWith(ENC) || e.newValue == null) return;
    const k = e.key.slice(ENC.length);
    try { mem.set(k, td.decode(await open(dek, JSON.parse(e.newValue)))); window.dispatchEvent(new CustomEvent('cstore-change', { detail: { key: k } })); } catch (er) { /* nada */ }
  });
  window.addEventListener('pagehide', () => { if (pending.size) flush(); });

  async function unlockWith(rawDek) {
    dek = await aesKey(rawDek);
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i); if (!k || !k.startsWith(ENC)) continue;
      try { mem.set(k.slice(ENC.length), td.decode(await open(dek, JSON.parse(localStorage.getItem(k))))); } catch (e) { bad.add(k.slice(ENC.length)); }
    }
    // lo que quede sin cifrar (de antes de activar el bloqueo) se cifra ahora
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && isSecret(k)) store.set(k, localStorage.getItem(k)); }
    await flush();
  }

  /* ---------- activar, cambiar y quitar ---------- */
  async function enable(pin) {
    const raw = rnd(32); const salt = b64(rnd(16));
    const c = { v: 1, salt, iter: ITER, pin: await seal(await pinKey(pin, salt), raw), bio: null, auto: 5 };
    localStorage.setItem(CFG, JSON.stringify(c));
    rawDek = raw; await unlockWith(raw);
  }
  async function changePin(pin) {
    const c = cfg(); const salt = b64(rnd(16)); c.salt = salt; c.iter = ITER; c.pin = await seal(await pinKey(pin, salt), rawDek); localStorage.setItem(CFG, JSON.stringify(c));
  }
  async function disable() {
    await flush();
    for (const [k, v] of mem) localStorage.setItem(k, v);
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith(ENC)) localStorage.removeItem(k); }
    localStorage.removeItem(CFG); localStorage.removeItem(FAILS); dek = null; mem.clear(); rawDek = null;
  }
  function setBioAuto(on) { const c = cfg(); if (c) { c.bioAuto = !!on; localStorage.setItem(CFG, JSON.stringify(c)); } }
  function setAuto(min) { const c = cfg(); if (c) { c.auto = +min; localStorage.setItem(CFG, JSON.stringify(c)); } }

  /* ---------- huella / cara (WebAuthn con la extensión PRF) ---------- */
  const bioSupported = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);
  async function enrollBio() {
    if (!bioSupported()) throw new Error('Este navegador no permite usar la huella aquí');
    const prfSalt = rnd(32);
    const cred = await navigator.credentials.create({ publicKey: {
      rp: { name: 'Centralita', id: location.hostname }, user: { id: rnd(16), name: 'centralita', displayName: 'Centralita' }, challenge: rnd(32),
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000, extensions: { prf: { eval: { first: prfSalt } } } } });
    const ext = cred.getClientExtensionResults ? cred.getClientExtensionResults() : {};
    if (!ext.prf || ext.prf.enabled === false) throw new Error('Tu dispositivo no permite desbloquear con huella en la app (le falta la función PRF). Sigue usando el PIN.');
    let out = ext.prf.results && ext.prf.results.first;
    const id = b64(cred.rawId);
    if (!out) out = await bioSecret(id, b64(prfSalt));
    const c = cfg(); c.bio = { id, salt: b64(prfSalt), dek: await seal(await aesKey(new Uint8Array(out).slice(0, 32)), rawDek) }; localStorage.setItem(CFG, JSON.stringify(c));
  }
  async function bioSecret(id, salt) {
    const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: unb64(id) }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: unb64(salt) } } } } });
    const r = a.getClientExtensionResults().prf; if (!r || !r.results || !r.results.first) throw new Error('La huella no devolvió la clave');
    return r.results.first;
  }
  function removeBio() { const c = cfg(); c.bio = null; localStorage.setItem(CFG, JSON.stringify(c)); }

  /* ---------- pantalla de bloqueo ---------- */
  const fails = () => { try { return JSON.parse(localStorage.getItem(FAILS) || '{"n":0,"until":0}'); } catch (e) { return { n: 0, until: 0 }; } };
  function lockScreen(onOk) {
    const c = cfg();
    const el = document.createElement('div'); el.id = 'lock'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Centralita bloqueada');
    el.innerHTML = `<div class="lockbox"><div class="logo">C</div><h1>Centralita</h1><p class="lmsg" id="lmsg">${c.bio ? 'Abre con tu PIN o con tu huella' : 'Introduce tu PIN para abrir tus datos'}</p>
      <form id="lform" autocomplete="off"><input id="lpin" type="password" ${localStorage.getItem('centralita.lockkind') === 'pass' ? '' : 'inputmode="numeric"'} autocomplete="off" aria-label="${localStorage.getItem('centralita.lockkind') === 'pass' ? 'Contraseña' : 'PIN'}" placeholder="${localStorage.getItem('centralita.lockkind') === 'pass' ? 'Contraseña' : 'PIN'}" ${c.bio && c.bioAuto ? '' : 'autofocus'}><button class="btn pri" type="submit">Abrir</button></form>
      ${c.bio ? '<button class="btn" id="lbio" type="button">Usar huella o cara</button>' : ''}
      <button class="link lforgot" id="lforgot" type="button">He olvidado el PIN</button></div>`;
    document.body.appendChild(el);
    const msg = (t, bad) => { const m = el.querySelector('#lmsg'); m.textContent = t; m.classList.toggle('bad', !!bad); if (bad) { el.querySelector('.lockbox').classList.remove('shake'); void el.offsetWidth; el.querySelector('.lockbox').classList.add('shake'); } };
    const done = async raw => { rawDek = raw; await unlockWith(raw); localStorage.removeItem(FAILS); el.remove(); onOk(); };
    el.querySelector('#lform').addEventListener('submit', async e => {
      e.preventDefault(); const f = fails(); if (Date.now() < f.until) { msg(`Demasiados intentos. Espera ${Math.ceil((f.until - Date.now()) / 1000)} s.`, true); return; }
      const pin = el.querySelector('#lpin').value; if (!pin) return;
      msg('Comprobando…');
      try { const raw = await open(await pinKey(pin, c.salt, c.iter), c.pin); await done(raw); }
      catch (err) { f.n++; if (f.n >= 5) f.until = Date.now() + 30000 * Math.pow(2, f.n - 5); localStorage.setItem(FAILS, JSON.stringify(f)); el.querySelector('#lpin').value = ''; msg(f.n >= 5 ? `PIN incorrecto. Espera ${Math.round(30 * Math.pow(2, f.n - 5))} s antes de volver a probar.` : 'PIN incorrecto', true); }
    });
    // Huella: el sistema a veces rechaza la petición al instante (la app aún no tiene el foco, el teclado del PIN abierto…).
    // Si el «no» llega enseguida, no es que tú la cancelaras: se reintenta una vez sola.
    let bioBusy = false;
    const tryBio = async auto => {
      if (bioBusy) return; bioBusy = true;
      const pinEl = el.querySelector('#lpin'); if (pinEl) pinEl.blur();
      for (let attempt = 0; attempt < 2; attempt++) {
        const t0 = Date.now(); let out = null;
        try { msg('Esperando a tu huella o cara…'); out = await bioSecret(c.bio.id, c.bio.salt); }
        catch (err) {
          const quick = Date.now() - t0 < 1500 && err && err.name === 'NotAllowedError';
          if (attempt === 0 && quick && document.visibilityState === 'visible') { await new Promise(r => setTimeout(r, 500)); continue; }
          bioBusy = false;
          msg(auto === true ? 'Toca «Usar huella o cara» o escribe tu PIN' : err && err.name === 'NotAllowedError' ? 'No se leyó la huella. Toca otra vez o usa el PIN.' : 'No se pudo con la huella. Usa el PIN.', auto !== true);
          return;
        }
        try { await done(await open(await aesKey(new Uint8Array(out).slice(0, 32)), c.bio.dek)); } catch (err) { bioBusy = false; msg('La huella no abrió los datos. Usa el PIN.', true); }
        return;
      }
    };
    // pedirla solo con la app delante y con el foco (si no, el sistema la rechaza sin enseñarla)
    const autoBio = () => {
      const go = () => setTimeout(() => tryBio(true), 350);
      if (document.visibilityState === 'visible' && document.hasFocus()) return go();
      const h = () => { if (document.visibilityState !== 'visible') return; window.removeEventListener('focus', h); document.removeEventListener('visibilitychange', h); go(); };
      window.addEventListener('focus', h); document.addEventListener('visibilitychange', h);
    };
    // la huella se pide solo si la tocas (o si elegiste «pedirla nada más abrir» en Ajustes); si no, eliges tú: PIN o huella
    const bioFirst = c.bio && c.bioAuto && !/iPhone|iPad|Macintosh/.test(navigator.userAgent);
    if (c.bio) { el.querySelector('#lbio').addEventListener('click', () => tryBio(false)); if (bioFirst) autoBio(); }
    let armed = false;
    el.querySelector('#lforgot').addEventListener('click', e => {
      if (!armed) { armed = true; e.target.textContent = 'Pulsa otra vez para borrar los datos de este dispositivo'; msg('Sin el PIN no se pueden leer los datos guardados aquí. Puedes borrarlos y recuperarlos desde tu copia de Google Drive al volver a conectar Google.', true); return; }
      for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && (k.startsWith(ENC) || isSecret(k))) localStorage.removeItem(k); }
      localStorage.removeItem(CFG); localStorage.removeItem(FAILS); try { indexedDB.deleteDatabase('centralita-tm'); indexedDB.deleteDatabase('centralita-files'); } catch (err) { /* nada */ } location.reload();
    });
    if (!bioFirst) setTimeout(() => { const i = el.querySelector('#lpin'); if (i) i.focus(); }, 50);
  }

  /* ---------- autobloqueo al volver tras un rato ---------- */
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    const c = cfg(); if (!c || !dek) return;
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > (c.auto || 5) * 60000) { locking = true; flush().then(() => location.reload()); }
  });
  let locking = false;
  const lockNow = () => { locking = true; return flush().then(() => location.reload()); };

  /* ---------- al ir a Google o Microsoft y volver, no volver a pedir el PIN ----------
     Antes de salir a iniciar sesión (o a renovarla), la clave queda un momento en la memoria de ESTA pestaña
     (sessionStorage: no se comparte ni sobrevive a cerrarla) y caduca a los 3 minutos. Al volver se usa una vez y se borra. */
  const HO = 'centralita.handoff';
  async function handoff() { if (!rawDek) return; try { await flush(); sessionStorage.setItem(HO, JSON.stringify({ k: b64(rawDek), exp: Date.now() + 180000 })); } catch (e) { /* nada */ } }
  // Recargar la página (deslizar hacia abajo, «Actualizar») no es bloquearla: se deja la clave para la recarga, 20 s,
  // solo en esta pestaña. Al cerrar la app, o al bloquear (a mano o por tiempo), no se deja nada.
  window.addEventListener('pagehide', e => {
    if (locking || !rawDek || e.persisted) return;
    try { const h = JSON.parse(sessionStorage.getItem(HO) || 'null'); if (h && h.exp > Date.now()) return; sessionStorage.setItem(HO, JSON.stringify({ k: b64(rawDek), exp: Date.now() + 20000 })); } catch (er) { /* nada */ }
  });
  async function takeHandoff() {
    let h = null; try { h = JSON.parse(sessionStorage.getItem(HO) || 'null'); } catch (e) { /* nada */ } sessionStorage.removeItem(HO);
    if (!h || !h.k || h.exp < Date.now()) return false;
    try { rawDek = unb64(h.k); await unlockWith(rawDek); return true; } catch (e) { rawDek = null; dek = null; return false; }
  }

  // todos a la vez: bajan en paralelo y, con async=false, se ejecutan en orden
  function boot() { for (const src of SCRIPTS) { const s = document.createElement('script'); s.src = src; s.async = false; document.body.appendChild(s); } }
  g.CStore = store;
  g.CLock = { enable, disable, changePin, enrollBio, removeBio, setAuto, setBioAuto, lockNow, bioSupported, cfg, handoff, get unlocked() { return !!dek; } };
  if (cfg()) takeHandoff().then(ok => ok ? boot() : lockScreen(boot)); else { sessionStorage.removeItem(HO); boot(); }
})(window);
