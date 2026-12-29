/* Centralita — conexión con Google (Calendar, Gmail, Tasks y Drive para sincronizar) */
(function (g) {
  'use strict';

  /* ---- texto de los correos: tildes y eñes bien aunque el correo venga mal etiquetado ---- */
  // 1) si los bytes son UTF-8 válido, es UTF-8 (aunque diga «iso-8859-1»: así se evita «Ã¡» en vez de «á»)
  // 2) si no, la codificación que declara la parte o la página (<meta charset>), y si no hay, windows-1252 (la habitual en español)
  function bytesText(u, charset) {
    let hasHigh = false; for (let i = 0; i < u.length; i++) if (u[i] > 127) { hasHigh = true; break; }
    if (!hasHigh) return new TextDecoder('utf-8').decode(u);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { /* no es UTF-8 */ }
    let cs = (charset || '').toLowerCase();
    if (!cs || /utf-?8/.test(cs)) { const head = new TextDecoder('windows-1252').decode(u.subarray(0, 4096)); cs = ((head.match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1] || '').toLowerCase(); if (!cs || /utf-?8/.test(cs)) cs = 'windows-1252'; }
    try { return new TextDecoder(cs).decode(u); } catch (e) { return new TextDecoder('windows-1252').decode(u); }
  }
  // «&#39;», «&quot;», «&amp;»… de las vistas previas de Gmail, como texto normal
  const unEnt = t => /&(#\d+|#x[\da-f]+|[a-z]+);/i.test(t) ? (new DOMParser().parseFromString('<!doctype html><body>' + t.replace(/</g, '&lt;'), 'text/html').body.textContent || t) : t;
  // asuntos y nombres que llegan aún codificados (=?UTF-8?Q?…?=) o con tildes rotas (Ã¡)
  function fixText(t) {
    t = String(t || '');
    if (/=\?[\w-]+\?[QB]\?/i.test(t)) t = t.replace(/=\?([\w-]+)\?([QB])\?([^?]*)\?=\s*(?==\?)?/gi, (m, cs, e, x) => {
      try { const bytes = e.toUpperCase() === 'B' ? Uint8Array.from(atob(x), c => c.charCodeAt(0)) : Uint8Array.from(x.replace(/_/g, ' ').replace(/=([\da-f]{2})/gi, (q, h) => String.fromCharCode(parseInt(h, 16))), c => c.charCodeAt(0)); return bytesText(bytes, cs); } catch (err) { return m; }
    });
    if (/[ÃÂ][\u0080-¿]/.test(t)) { try { const u = Uint8Array.from(t, c => c.charCodeAt(0) & 255); const r = new TextDecoder('utf-8', { fatal: true }).decode(u); if (r.length < t.length) t = r; } catch (e) { /* no era eso */ } }
    return t;
  }

  const SCOPES = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/gmail.modify',
    'https://www.googleapis.com/auth/tasks',
    'https://www.googleapis.com/auth/drive.appdata'
  ].join(' ');
  // los 11 colores de evento de Google Calendar (colorId → color)
  const GCOL = { 1: '#7986cb', 2: '#33b679', 3: '#8e24aa', 4: '#e67c73', 5: '#f6bf26', 6: '#f4511e', 7: '#039be5', 8: '#616161', 9: '#3f51b5', 10: '#0b8043', 11: '#d50000' };
  const TK = 'centralita.gtoken';
  const ST = 'centralita.gstate';
  const redirectUri = () => location.origin + location.pathname;
  const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

  const LS = window.CStore || { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v), remove: k => localStorage.removeItem(k) };
  let tok = null;
  try { tok = JSON.parse(LS.get(TK) || 'null'); } catch (e) { tok = null; }
  /* Cuentas adicionales de Google: cada una con su propio token */
  const TKX = email => TK + '.x.' + String(email).toLowerCase();
  const tokFor = acct => { if (!acct) return tok; try { return JSON.parse(LS.get(TKX(acct)) || 'null'); } catch (e) { return null; } };
  const saveTok = (acct, t) => { if (!acct) { tok = t; LS.set(TK, JSON.stringify(t)); } else LS.set(TKX(acct), JSON.stringify(t)); };
  const validTok = t => !!(t && t.access && t.exp > Date.now() + 60000);
  const valid = acct => validTok(tokFor(acct));

  /** Lleva a Google para iniciar sesión (o renovar en silencio con silent=true) */
  function signIn({ clientId, silent, hint, extra }) {
    const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem(ST, JSON.stringify({ state, back: location.hash || '#hoy', silent: !!silent, extra: !!extra, hint: hint || '' }));
    const p = new URLSearchParams({
      client_id: clientId, redirect_uri: redirectUri(), response_type: 'token', scope: extra ? SCOPES_X : SCOPES,
      include_granted_scopes: 'true', state, prompt: silent ? 'none' : extra && !hint ? 'select_account consent' : hint ? '' : 'select_account'
    });
    if (hint) p.set('login_hint', hint);
    if (!p.get('prompt')) p.delete('prompt');
    const go = () => { location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + p.toString(); };
    if (window.CLock && CLock.handoff) CLock.handoff().then(go, go); else go();
  }
  /** Lee la respuesta de Google al volver. Devuelve {ok, error, back} o null si no había respuesta */
  function handleRedirect() {
    const h = location.hash.slice(1);
    if (!/(^|&)(access_token|error)=/.test(h)) return null;
    const p = new URLSearchParams(h);
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(ST) || '{}'); } catch (e) { saved = {}; }
    sessionStorage.removeItem(ST);
    const back = saved.back || '#hoy';
    history.replaceState(null, '', location.pathname + back);
    if (p.get('state') !== saved.state) return { ok: false, error: 'state', back, silent: saved.silent, extra: saved.extra };
    if (p.get('error')) return { ok: false, error: p.get('error'), back, silent: saved.silent, extra: saved.extra };
    const t = { access: p.get('access_token'), exp: Date.now() + (+p.get('expires_in') || 3600) * 1000, scope: p.get('scope') || '' };
    if (saved.extra) {
      if (saved.hint) { saveTok(saved.hint, t); return { ok: true, back, silent: saved.silent, extra: saved.hint }; }
      return { ok: true, back, silent: saved.silent, extra: true, token: t };
    }
    saveTok(null, t);
    return { ok: true, back, silent: saved.silent };
  }
  function signOut(acct, keepGrant) {
    const t = tokFor(acct);
    if (t && t.access && !keepGrant) fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(t.access), { method: 'POST' }).catch(() => {});
    if (acct) LS.remove(TKX(acct)); else { tok = null; LS.remove(TK); }
  }
  /** Guarda el token de una cuenta adicional recién conectada y devuelve su correo */
  async function addExtra(t) {
    const r = await fetch('https://www.googleapis.com/gmail/v1/users/me/profile', { headers: { Authorization: 'Bearer ' + t.access } });
    if (!r.ok) throw { code: r.status };
    const email = (await r.json()).emailAddress; saveTok(email, t); return email;
  }
  const has = s => !!(tok && tok.scope && tok.scope.includes(s));

  async function apiFor(acct, path, opts = {}) {
    const tok = tokFor(acct);
    if (!validTok(tok)) throw { code: 'auth' };
    const url = path.startsWith('http') ? path : 'https://www.googleapis.com/' + path;
    const headers = Object.assign({ Authorization: 'Bearer ' + tok.access }, opts.body && typeof opts.body === 'string' && !opts.raw ? { 'Content-Type': 'application/json' } : {}, opts.headers || {});
    let r;
    try { r = await fetch(url, Object.assign({}, opts, { headers })); } catch (e) { throw { code: 'offline' }; }
    if (r.status === 401) { tok.exp = 0; saveTok(acct, tok); throw { code: 'auth' }; }
    if (!r.ok) { let msg = ''; try { msg = (await r.json()).error.message; } catch (e) { msg = r.statusText; } throw { code: r.status, msg }; }
    if (r.status === 204) return null;
    const ct = r.headers.get('content-type') || '';
    return ct.includes('json') ? r.json() : r.text();
  }
  const J = o => JSON.stringify(o);
  const SCOPES_X = ['https://www.googleapis.com/auth/calendar', 'https://www.googleapis.com/auth/gmail.modify'].join(' ');

  function make(acct) {
  const api = (path, opts) => apiFor(acct, path, opts);
  /* ---- Drive: copia sincronizada en la carpeta oculta de la app ---- */
  const drive = {
    async find() {
      const r = await api("drive/v3/files?spaces=appDataFolder&fields=files(id,modifiedTime)&q=" + encodeURIComponent("name='centralita.json'"));
      return (r.files && r.files[0]) || null;
    },
    async read(id) { const t = await api('drive/v3/files/' + id + '?alt=media'); return typeof t === 'string' ? JSON.parse(t) : t; },
    async create(data) {
      const b = 'centralita' + Date.now();
      const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${J({ name: 'centralita.json', parents: ['appDataFolder'] })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${J(data)}\r\n--${b}--`;
      return api('upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', body, raw: true, headers: { 'Content-Type': 'multipart/related; boundary=' + b } });
    },
    async write(id, data) { return api('upload/drive/v3/files/' + id + '?uploadType=media&fields=id', { method: 'PATCH', body: J(data), headers: { 'Content-Type': 'application/json' } }); },
    // archivos sueltos (billetes) en la misma carpeta oculta
    async list(q) { const r = await api('drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=files(id,name,createdTime)&q=' + encodeURIComponent(q)); return (r && r.files) || []; },
    async createNamed(name, data) {
      const b = 'centralita' + Date.now();
      const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${J({ name, parents: ['appDataFolder'] })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${J(data)}\r\n--${b}--`;
      return api('upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', body, raw: true, headers: { 'Content-Type': 'multipart/related; boundary=' + b } });
    },
    async del(id) { return api('drive/v3/files/' + id, { method: 'DELETE' }); }
  };

  /* ---- Calendar ---- */
  const enc = encodeURIComponent;
  function toItem(e, cal) {
    const allDay = !!(e.start && e.start.date);
    const sd = allDay ? e.start.date : (e.start.dateTime || '').slice(0, 10);
    const ed = allDay ? e.end.date : (e.end.dateTime || '').slice(0, 10);
    const hm = s => { if (!s) return ''; const d = new Date(s); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    const localDate = s => { const d = new Date(s); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    return {
      gid: e.id, cal: cal.id, calName: cal.name, title: e.summary || '(sin título)', allDay,
      date: allDay ? sd : localDate(e.start.dateTime), endDate: allDay ? ed : localDate(e.end.dateTime || e.start.dateTime),
      start: allDay ? '' : hm(e.start.dateTime), end: allDay ? '' : hm(e.end.dateTime), place: e.location || '', notes: e.description || '',
      color: e.colorId && GCOL[e.colorId] ? GCOL[e.colorId] : cal.color, colorId: e.colorId || '', recurring: !!e.recurringEventId, rid: e.recurringEventId || '', link: e.htmlLink || '', free: e.transparency === 'transparent',
      src: 'g', taskId: (e.extendedProperties && e.extendedProperties.private && e.extendedProperties.private.centralitaTask) || null
    };
  }
  const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  function body(ev) {
    const colorB = ev.colorId !== undefined ? { colorId: ev.colorId || null } : {};
    const b = Object.assign({ summary: ev.title, location: ev.place || '', description: ev.notes || '' }, colorB);
    const plus1 = x => { const d = new Date(x + 'T00:00:00'); d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const endDay = ev.endDate && ev.endDate > ev.date ? ev.endDate : ev.date;
    if (ev.allDay || !ev.start) {
      b.start = { date: ev.date }; b.end = { date: plus1(endDay) };
    } else {
      // si termina antes de empezar el mismo día, es que cruza la medianoche
      const endD = endDay === ev.date && ev.end && ev.end <= ev.start ? plus1(ev.date) : endDay;
      b.start = { dateTime: `${ev.date}T${ev.start}:00`, timeZone: tz() };
      b.end = { dateTime: `${endD}T${ev.end || ev.start}:00`, timeZone: tz() };
    }
    if (ev.keepNotes) delete b.description;
    if (ev.weekly && ev.days && ev.days.length) b.recurrence = ['RRULE:FREQ=WEEKLY;BYDAY=' + ev.days.map(d => BYDAY[d]).join(',') + (ev.until ? ';UNTIL=' + ev.until.replace(/-/g, '') + 'T235959Z' : '')];
    if (ev.yearly) b.recurrence = ['RRULE:FREQ=YEARLY'];
    if (ev.taskId) b.extendedProperties = { private: { centralitaTask: ev.taskId } };
    // billete compartido: sus datos (y la clave para abrir el PDF) van ocultos en el evento, visibles solo para quien ve el calendario
    if (ev.share) b.extendedProperties = Object.assign(b.extendedProperties || {}, { shared: ev.share });
    if (ev.taskId) b.reminders = { useDefault: false, overrides: [{ method: 'popup', minutes: 10 }] };
    if (ev.yearly) b.reminders = { useDefault: false, overrides: [{ method: 'popup', minutes: 600 }] };
    return b;
  }
  const cal = {
    async list() {
      const r = await api('calendar/v3/users/me/calendarList?minAccessRole=reader');
      return (r.items || []).map(c => ({ id: c.id, name: c.summaryOverride || c.summary, color: c.backgroundColor || '#2747d0', primary: !!c.primary, writable: c.accessRole === 'owner' || c.accessRole === 'writer' }));
    },
    async events(c, fromDs, toDs) {
      const tMin = new Date(fromDs + 'T00:00:00').toISOString(), tMax = new Date(toDs + 'T23:59:59').toISOString();
      let out = [], page = '';
      do {
        const r = await api(`calendar/v3/calendars/${enc(c.id)}/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=${enc(tMin)}&timeMax=${enc(tMax)}${page ? '&pageToken=' + enc(page) : ''}`);
        out = out.concat((r.items || []).filter(e => e.status !== 'cancelled').map(e => toItem(e, c)));
        page = r.nextPageToken || '';
      } while (page && out.length < 1000);
      return out;
    },
    create: (calId, ev) => api(`calendar/v3/calendars/${enc(calId)}/events`, { method: 'POST', body: J(body(ev)) }),
    update: (calId, id, ev) => { const b = body(ev); delete b.recurrence; return api(`calendar/v3/calendars/${enc(calId)}/events/${enc(id)}`, { method: 'PATCH', body: J(b) }); },
    // eventos con billete (marcados por la app) de un calendario, desde un día
    async tickets(c, fromDs) {
      const r = await api(`calendar/v3/calendars/${enc(c.id)}/events?singleEvents=true&maxResults=100&sharedExtendedProperty=${enc('ctkapp=1')}&timeMin=${enc(new Date(fromDs + 'T00:00:00').toISOString())}`);
      return (r.items || []).filter(e => e.status !== 'cancelled').map(e => Object.assign(toItem(e, c), { share: (e.extendedProperties && e.extendedProperties.shared) || {} }));
    },
    // listas compartidas: viven en un evento oculto (1 ene 2000) del calendario compartido, troceadas en propiedades
    async lists(calId) {
      const r = await api(`calendar/v3/calendars/${enc(calId)}/events?maxResults=100&sharedExtendedProperty=${enc('clapp=1')}`);
      return (r.items || []).filter(e => e.status !== 'cancelled').map(e => ({ gid: e.id, etag: e.etag, creator: (e.creator || {}).email || '', sh: (e.extendedProperties && e.extendedProperties.shared) || {} }));
    },
    async lget(calId, id) {
      const e = await api(`calendar/v3/calendars/${enc(calId)}/events/${enc(id)}`);
      return !e || e.status === 'cancelled' ? null : { gid: e.id, etag: e.etag, sh: (e.extendedProperties && e.extendedProperties.shared) || {} };
    },
    async lput(calId, id, props, etag, title) {
      const b = { summary: title, description: 'Lista compartida de la Centralita. Si borras este evento, la lista deja de estar compartida.', start: { date: '2000-01-01' }, end: { date: '2000-01-02' }, transparency: 'transparent', reminders: { useDefault: false, overrides: [] }, extendedProperties: { shared: props } };
      const e = id ? await api(`calendar/v3/calendars/${enc(calId)}/events/${enc(id)}`, { method: 'PATCH', body: J(b), headers: etag ? { 'If-Match': etag } : {} })
        : await api(`calendar/v3/calendars/${enc(calId)}/events`, { method: 'POST', body: J(b) });
      return { gid: e.id, etag: e.etag };
    },
    remove: (calId, id) => api(`calendar/v3/calendars/${enc(calId)}/events/${enc(id)}`, { method: 'DELETE' }).catch(e => { if (e.code !== 404 && e.code !== 410) throw e; }),
    toItem
  };

  /* ---- Tasks (para el widget de Google Tasks) ---- */
  const tasks = {
    async ensureList() {
      const r = await api('tasks/v1/users/@me/lists?maxResults=100');
      const f = (r.items || []).find(l => l.title === 'Centralita');
      if (f) return f.id;
      return (await api('tasks/v1/users/@me/lists', { method: 'POST', body: J({ title: 'Centralita' }) })).id;
    },
    async all(list) {
      let out = [], page = '';
      do {
        const r = await api(`tasks/v1/lists/${enc(list)}/tasks?showCompleted=true&showHidden=true&maxResults=100${page ? '&pageToken=' + enc(page) : ''}`);
        out = out.concat(r.items || []); page = r.nextPageToken || '';
      } while (page && out.length < 1000);
      return out;
    },
    create: (list, t) => api(`tasks/v1/lists/${enc(list)}/tasks`, { method: 'POST', body: J(t) }),
    update: (list, id, t) => api(`tasks/v1/lists/${enc(list)}/tasks/${enc(id)}`, { method: 'PATCH', body: J(t) }),
    remove: (list, id) => api(`tasks/v1/lists/${enc(list)}/tasks/${enc(id)}`, { method: 'DELETE' }).catch(e => { if (e.code !== 404) throw e; })
  };

  /* ---- Gmail ---- */
  const header = (m, n) => { const h = (m.payload && m.payload.headers || []).find(h => h.name.toLowerCase() === n.toLowerCase()); return h ? h.value : ''; };
  const gmail = {
    profile: () => api('gmail/v1/users/me/profile'),
    async inbox(q, max) {
      const r = await api(`gmail/v1/users/me/messages?maxResults=${max || 20}&q=${enc(q)}`);
      const ids = (r.messages || []).map(m => m.id);
      const msgs = await Promise.all(ids.map(id => api(`gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`).catch(() => null)));
      return msgs.filter(Boolean).map(m => {
        const from = header(m, 'From');
        return { id: m.id, thread: m.threadId, subject: fixText(header(m, 'Subject')) || '(sin asunto)', from: fixText(from.replace(/<[^>]+>/, '').replace(/"/g, '').trim() || from), fromAddr: (from.match(/<([^>]+)>/) || [, from])[1], date: +m.internalDate, snippet: fixText(unEnt(m.snippet || '')), unread: (m.labelIds || []).includes('UNREAD') };
      });
    },
    modify: (id, add, remove) => api(`gmail/v1/users/me/messages/${id}/modify`, { method: 'POST', body: J({ addLabelIds: add || [], removeLabelIds: remove || [] }) }),
    /** Un correo completo: cabeceras, cuerpo (HTML o texto) y adjuntos */
    async get(id) {
      const m = await api(`gmail/v1/users/me/messages/${enc(id)}?format=full`);
      let html = '', text = ''; const files = [];
      const dec = (data, charset) => bytesText(Uint8Array.from(atob(data.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), charset);
      const walk = p => {
        if (!p) return; const ct = (header({ payload: p }, 'Content-Type') || p.mimeType || '').toLowerCase(); const cs = (ct.match(/charset="?([\w-]+)/) || [])[1];
        if (p.filename) files.push({ name: p.filename, size: (p.body && p.body.size) || 0 });
        else if (p.mimeType === 'text/html' && p.body && p.body.data && !html) html = dec(p.body.data, cs);
        else if (p.mimeType === 'text/plain' && p.body && p.body.data && !text) text = dec(p.body.data, cs);
        (p.parts || []).forEach(walk);
      };
      walk(m.payload);
      const from = header(m, 'From');
      return { id: m.id, thread: m.threadId, subject: fixText(header(m, 'Subject')) || '(sin asunto)', from: fixText(from.replace(/<[^>]+>/, '').replace(/"/g, '').trim() || from), fromAddr: (from.match(/<([^>]+)>/) || [, from])[1], to: header(m, 'To'), cc: header(m, 'Cc'), date: +m.internalDate, html, text, files, unread: (m.labelIds || []).includes('UNREAD') };
    },
    async unreadIds(q) {
      let ids = [], page = '';
      do { const r = await api(`gmail/v1/users/me/messages?maxResults=500&q=${enc(q || 'is:unread in:inbox')}${page ? '&pageToken=' + enc(page) : ''}`); ids = ids.concat((r.messages || []).map(m => m.id)); page = r.nextPageToken || ''; } while (page && ids.length < 5000);
      return ids;
    },
    async readMany(ids) { for (let i = 0; i < ids.length; i += 1000) await api('gmail/v1/users/me/messages/batchModify', { method: 'POST', body: J({ ids: ids.slice(i, i + 1000), removeLabelIds: ['UNREAD'] }) }); return ids.length; }
  };

  /* ---- Disponibilidad (libre/ocupado) ---- */
  async function freeBusy(ids, fromDs, toDs) {
    const r = await api('calendar/v3/freeBusy', { method: 'POST', body: J({ timeMin: new Date(fromDs + 'T00:00:00').toISOString(), timeMax: new Date(toDs + 'T23:59:59').toISOString(), timeZone: tz(), items: ids.map(id => ({ id })) }) });
    return r.calendars || {};
  }

  return { api, drive, cal, tasks, gmail, freeBusy };
  }
  const main = make(null);
  const clients = {};
  const client = acct => clients[acct] || (clients[acct] = Object.assign({ email: acct, valid: () => valid(acct) }, make(acct)));
  g.CentralitaText = { bytesText, fixText, unEnt };
  g.CentralitaGoogle = { freeBusy: main.freeBusy, signIn, signOut, handleRedirect, valid, has, api: main.api, drive: main.drive, cal: main.cal, tasks: main.tasks, gmail: main.gmail, redirectUri, token: () => tok, client, addExtra, GCOL,
    /** permisos que Google NO concedió (si en la pantalla de Google se desmarcó alguna casilla) */
    missing: () => { const t = tokFor(null); if (!t || !t.scope) return []; return SCOPES.split(' ').filter(x => !t.scope.split(' ').includes(x)).map(x => ({ calendar: 'Calendar', 'gmail.modify': 'Gmail', tasks: 'Tasks', 'drive.appdata': 'sincronización (Drive)' })[x.split('/').pop()] || x); } };
})(window);
