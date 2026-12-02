/* Centralita — conexión con Google (Calendar, Gmail, Tasks y Drive para sincronizar) */
(function (g) {
  'use strict';
  const SCOPES = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/gmail.modify',
    'https://www.googleapis.com/auth/tasks',
    'https://www.googleapis.com/auth/drive.appdata'
  ].join(' ');
  const TK = 'centralita.gtoken';
  const ST = 'centralita.gstate';
  const redirectUri = () => location.origin + location.pathname;
  const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

  const LS = window.CStore || { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v), remove: k => localStorage.removeItem(k) };
  let tok = null;
  try { tok = JSON.parse(LS.get(TK) || 'null'); } catch (e) { tok = null; }
  const valid = () => !!(tok && tok.access && tok.exp > Date.now() + 60000);

  /** Lleva a Google para iniciar sesión (o renovar en silencio con silent=true) */
  function signIn({ clientId, silent, hint }) {
    const state = Math.random().toString(36).slice(2);
    sessionStorage.setItem(ST, JSON.stringify({ state, back: location.hash || '#hoy', silent: !!silent }));
    const p = new URLSearchParams({
      client_id: clientId, redirect_uri: redirectUri(), response_type: 'token', scope: SCOPES,
      include_granted_scopes: 'true', state, prompt: silent ? 'none' : 'consent'
    });
    if (hint) p.set('login_hint', hint);
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + p.toString();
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
    if (p.get('state') !== saved.state) return { ok: false, error: 'state', back, silent: saved.silent };
    if (p.get('error')) return { ok: false, error: p.get('error'), back, silent: saved.silent };
    tok = { access: p.get('access_token'), exp: Date.now() + (+p.get('expires_in') || 3600) * 1000, scope: p.get('scope') || '' };
    LS.set(TK, JSON.stringify(tok));
    return { ok: true, back, silent: saved.silent };
  }
  function signOut() {
    if (tok && tok.access) fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(tok.access), { method: 'POST' }).catch(() => {});
    tok = null; LS.remove(TK);
  }
  const has = s => !!(tok && tok.scope && tok.scope.includes(s));

  async function api(path, opts = {}) {
    if (!valid()) throw { code: 'auth' };
    const url = path.startsWith('http') ? path : 'https://www.googleapis.com/' + path;
    const headers = Object.assign({ Authorization: 'Bearer ' + tok.access }, opts.body && typeof opts.body === 'string' && !opts.raw ? { 'Content-Type': 'application/json' } : {}, opts.headers || {});
    let r;
    try { r = await fetch(url, Object.assign({}, opts, { headers })); } catch (e) { throw { code: 'offline' }; }
    if (r.status === 401) { tok.exp = 0; LS.set(TK, JSON.stringify(tok)); throw { code: 'auth' }; }
    if (!r.ok) { let msg = ''; try { msg = (await r.json()).error.message; } catch (e) { msg = r.statusText; } throw { code: r.status, msg }; }
    if (r.status === 204) return null;
    const ct = r.headers.get('content-type') || '';
    return ct.includes('json') ? r.json() : r.text();
  }
  const J = o => JSON.stringify(o);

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
    async write(id, data) { return api('upload/drive/v3/files/' + id + '?uploadType=media&fields=id', { method: 'PATCH', body: J(data), headers: { 'Content-Type': 'application/json' } }); }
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
      color: cal.color, recurring: !!e.recurringEventId, link: e.htmlLink || '',
      src: 'g', taskId: (e.extendedProperties && e.extendedProperties.private && e.extendedProperties.private.centralitaTask) || null
    };
  }
  const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  function body(ev) {
    const b = { summary: ev.title, location: ev.place || '', description: ev.notes || '' };
    if (ev.allDay || !ev.start) {
      const d = new Date(ev.date + 'T00:00:00'); d.setDate(d.getDate() + 1);
      const nx = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      b.start = { date: ev.date }; b.end = { date: nx };
    } else {
      b.start = { dateTime: `${ev.date}T${ev.start}:00`, timeZone: tz() };
      b.end = { dateTime: `${ev.date}T${ev.end || ev.start}:00`, timeZone: tz() };
    }
    if (ev.weekly && ev.days && ev.days.length) b.recurrence = ['RRULE:FREQ=WEEKLY;BYDAY=' + ev.days.map(d => BYDAY[d]).join(',') + (ev.until ? ';UNTIL=' + ev.until.replace(/-/g, '') + 'T235959Z' : '')];
    if (ev.yearly) b.recurrence = ['RRULE:FREQ=YEARLY'];
    if (ev.taskId) b.extendedProperties = { private: { centralitaTask: ev.taskId } };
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
        return { id: m.id, thread: m.threadId, subject: header(m, 'Subject') || '(sin asunto)', from: from.replace(/<[^>]+>/, '').replace(/"/g, '').trim() || from, fromAddr: (from.match(/<([^>]+)>/) || [, from])[1], date: +m.internalDate, snippet: m.snippet || '', unread: (m.labelIds || []).includes('UNREAD') };
      });
    },
    modify: (id, add, remove) => api(`gmail/v1/users/me/messages/${id}/modify`, { method: 'POST', body: J({ addLabelIds: add || [], removeLabelIds: remove || [] }) })
  };

  /* ---- Disponibilidad (libre/ocupado) ---- */
  async function freeBusy(ids, fromDs, toDs) {
    const r = await api('calendar/v3/freeBusy', { method: 'POST', body: J({ timeMin: new Date(fromDs + 'T00:00:00').toISOString(), timeMax: new Date(toDs + 'T23:59:59').toISOString(), timeZone: tz(), items: ids.map(id => ({ id })) }) });
    return r.calendars || {};
  }

  g.CentralitaGoogle = { freeBusy, signIn, signOut, handleRedirect, valid, has, api, drive, cal, tasks, gmail, redirectUri, token: () => tok };
})(window);
