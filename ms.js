/* Centralita — conexión con Microsoft (Outlook: correo, calendario y To Do) */
(function (g) {
  'use strict';
  const AUTH = 'https://login.microsoftonline.com/common/oauth2/v2.0';
  const SCOPES = 'openid profile offline_access User.Read Mail.ReadWrite Calendars.ReadWrite Tasks.ReadWrite';
  const ST = 'centralita.msstate';
  const TK = id => 'centralita.mstok.' + id;
  const redirectUri = () => location.origin + location.pathname;
  const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = () => b64url(crypto.getRandomValues(new Uint8Array(16)));
  const form = o => new URLSearchParams(o);

  async function signIn({ clientId, hint, silent }) {
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const state = 'ms' + rand();
    sessionStorage.setItem(ST, JSON.stringify({ state, verifier, back: location.hash || '#hoy', silent: !!silent }));
    const p = new URLSearchParams({ client_id: clientId, response_type: 'code', redirect_uri: redirectUri(), response_mode: 'query', scope: SCOPES, state, code_challenge: challenge, code_challenge_method: 'S256', prompt: silent ? 'none' : hint ? 'login' : 'select_account' });
    if (hint && !silent) p.delete('prompt');
    if (hint) p.set('login_hint', hint);
    const go = () => { location.href = AUTH + '/authorize?' + p.toString(); };
    if (window.CLock && CLock.handoff) CLock.handoff().then(go, go); else go();
  }
  function decode(jwt) {
    try { return JSON.parse(decodeURIComponent(escape(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return {}; }
  }
  const LS = window.CStore || { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v), remove: k => localStorage.removeItem(k) };
  function store(id, j) { LS.set(TK(id), JSON.stringify({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 })); }
  /** Al volver de Microsoft: canjea el código por un token. null si la URL no es nuestra. */
  async function handleRedirect(clientId) {
    const q = new URLSearchParams(location.search);
    const state = q.get('state');
    if (!state || !state.startsWith('ms') || !(q.get('code') || q.get('error'))) return null;
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(ST) || '{}'); } catch (e) { saved = {}; }
    sessionStorage.removeItem(ST);
    history.replaceState(null, '', location.pathname + (saved.back || '#hoy'));
    if (state !== saved.state) return { ok: false, error: 'state', silent: saved.silent };
    if (q.get('error')) return { ok: false, error: q.get('error_description') || q.get('error'), code: q.get('error'), silent: saved.silent };
    let r, j;
    try {
      r = await fetch(AUTH + '/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form({ client_id: clientId, grant_type: 'authorization_code', code: q.get('code'), redirect_uri: redirectUri(), code_verifier: saved.verifier, scope: SCOPES }) });
      j = await r.json();
    } catch (e) { return { ok: false, error: 'Sin conexión' }; }
    if (!r.ok) return { ok: false, error: j.error_description || j.error };
    const c = decode(j.id_token || '');
    const id = String(c.oid || c.sub || rand()).replace(/[^\w-]/g, '');
    store(id, j);
    return { ok: true, silent: saved.silent, account: { id, email: c.preferred_username || c.email || '', name: c.name || '' } };
  }
  async function token(clientId, id) {
    let t = null;
    try { t = JSON.parse(LS.get(TK(id)) || 'null'); } catch (e) { t = null; }
    if (!t) throw { code: 'auth' };
    if (t.exp > Date.now() + 60000) return t.access;
    if (!t.refresh) throw { code: 'auth' };
    let r, j;
    try {
      r = await fetch(AUTH + '/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form({ client_id: clientId, grant_type: 'refresh_token', refresh_token: t.refresh, scope: SCOPES }) });
      j = await r.json();
    } catch (e) { throw { code: 'offline' }; }
    if (!r.ok) {
      // solo se olvida el permiso si Microsoft dice que ya no vale; un fallo puntual no te echa
      if (j && /invalid_grant|interaction_required|consent_required/.test(j.error || '')) { LS.remove(TK(id)); throw { code: 'auth' }; }
      throw { code: r.status >= 500 ? 'offline' : 'auth', msg: j && j.error_description };
    }
    store(id, j); return j.access_token;
  }
  const hasToken = id => !!LS.get(TK(id));
  const forget = id => LS.remove(TK(id));

  function client(clientId, acc) {
    async function api(path, opts = {}) {
      const tok = await token(clientId, acc);
      let r;
      try {
        r = await fetch(path.startsWith('http') ? path : 'https://graph.microsoft.com/v1.0/' + path, Object.assign({}, opts, { headers: Object.assign({ Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', Prefer: `outlook.timezone="${tz()}"` }, opts.headers || {}) }));
      } catch (e) { throw { code: 'offline' }; }
      if (r.status === 401) throw { code: 'auth' };
      if (!r.ok) { let msg = ''; try { msg = (await r.json()).error.message; } catch (e) { msg = r.statusText; } throw { code: r.status, msg }; }
      if (r.status === 204 || r.status === 202) return null;
      return r.json();
    }
    const J = o => JSON.stringify(o);
    const enc = encodeURIComponent;
    const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const NAMED = { lightBlue: '#4f9fe0', lightGreen: '#5cb85c', lightOrange: '#f0a24a', lightGray: '#9aa3b8', lightYellow: '#e6c13a', lightTeal: '#3fb8af', lightPink: '#e67fb0', lightBrown: '#a9785a', lightRed: '#e05a5a', maxColor: '#7c3aed', auto: '#0f6cbd' };
    const nextDay = d => { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    function body(ev) {
      const b = { subject: ev.title, body: { contentType: 'text', content: ev.notes || '' }, location: { displayName: ev.place || '' }, isAllDay: !!(ev.allDay || !ev.start) };
      const endDay = ev.endDate && ev.endDate > ev.date ? ev.endDate : ev.date;
      if (b.isAllDay) { b.start = { dateTime: ev.date + 'T00:00:00', timeZone: tz() }; b.end = { dateTime: nextDay(endDay) + 'T00:00:00', timeZone: tz() }; }
      else { const endD = endDay === ev.date && ev.end && ev.end <= ev.start ? nextDay(ev.date) : endDay; b.start = { dateTime: `${ev.date}T${ev.start}:00`, timeZone: tz() }; b.end = { dateTime: `${endD}T${ev.end || ev.start}:00`, timeZone: tz() }; }
      if (ev.keepNotes) delete b.body; // no machacar la descripción completa (enlaces de Teams, formato…)
      if (ev.weekly && ev.days && ev.days.length) b.recurrence = { pattern: { type: 'weekly', interval: 1, daysOfWeek: ev.days.map(d => DAYS[d]) }, range: ev.until ? { type: 'endDate', startDate: ev.date, endDate: ev.until } : { type: 'noEnd', startDate: ev.date } };
      return b;
    }
    function toItem(e, cal) {
      const sd = (e.start && e.start.dateTime) || '', ed = (e.end && e.end.dateTime) || sd;
      return {
        src: 'ms:' + acc, gid: e.id, cal: cal.id, calName: cal.name, title: e.subject || '(sin título)', allDay: !!e.isAllDay,
        date: sd.slice(0, 10), endDate: ed.slice(0, 10), start: e.isAllDay ? '' : sd.slice(11, 16), end: e.isAllDay ? '' : ed.slice(11, 16),
        place: (e.location && e.location.displayName) || '', notes: e.bodyPreview || '', color: cal.color, recurring: !!e.seriesMasterId, link: e.webLink || '', free: e.showAs === 'free'
      };
    }
    return {
      me: () => api('me?$select=displayName,mail,userPrincipalName'),
      cal: {
        async list() {
          const r = await api('me/calendars?$select=id,name,hexColor,color,canEdit,isDefaultCalendar&$top=50');
          return (r.value || []).map(c => ({ id: c.id, name: c.name, color: (c.hexColor && c.hexColor !== '' ? c.hexColor : NAMED[c.color] || '#0f6cbd'), writable: !!c.canEdit, primary: !!c.isDefaultCalendar }));
        },
        async events(c, from, to) {
          let url = `me/calendars/${enc(c.id)}/calendarView?startDateTime=${from}T00:00:00&endDateTime=${to}T23:59:59&$top=200&$select=id,subject,start,end,isAllDay,location,bodyPreview,webLink,seriesMasterId,isCancelled,showAs`;
          let out = [];
          while (url && out.length < 1000) { const r = await api(url); out = out.concat((r.value || []).filter(e => !e.isCancelled).map(e => toItem(e, c))); url = r['@odata.nextLink'] || ''; }
          return out;
        },
        create: (calId, ev) => api(`me/calendars/${enc(calId)}/events`, { method: 'POST', body: J(body(ev)) }),
        update: (calId, id, ev) => { const b = body(ev); delete b.recurrence; return api(`me/events/${enc(id)}`, { method: 'PATCH', body: J(b) }); },
        remove: (calId, id) => api(`me/events/${enc(id)}`, { method: 'DELETE' }).catch(e => { if (e.code !== 404) throw e; }),
        toItem
      },
      mail: {
        async inbox(kind, max) {
          const f = kind === 'unread' ? " and isRead eq false" : kind === 'starred' ? " and flag/flagStatus eq 'flagged'" : '';
          const r = await api(`me/mailFolders/inbox/messages?$top=${max || 20}&$select=id,subject,from,receivedDateTime,bodyPreview,isRead,webLink&$orderby=receivedDateTime desc&$filter=${enc('receivedDateTime ge 2000-01-01T00:00:00Z' + f)}`);
          return (r.value || []).map(m => ({ src: 'ms:' + acc, id: m.id, subject: m.subject || '(sin asunto)', from: (m.from && m.from.emailAddress && (m.from.emailAddress.name || m.from.emailAddress.address)) || '', fromAddr: (m.from && m.from.emailAddress && m.from.emailAddress.address) || '', date: Date.parse(m.receivedDateTime), snippet: m.bodyPreview || '', unread: !m.isRead, link: m.webLink || '' }));
        },
        archive: id => api(`me/messages/${enc(id)}/move`, { method: 'POST', body: J({ destinationId: 'archive' }) }),
        read: id => api(`me/messages/${enc(id)}`, { method: 'PATCH', body: J({ isRead: true }) }),
        unread: id => api(`me/messages/${enc(id)}`, { method: 'PATCH', body: J({ isRead: false }) }),
        /** Un correo completo, con el cuerpo en HTML y la lista de adjuntos */
        async get(id) {
          const m = await api(`me/messages/${enc(id)}?$select=id,subject,from,toRecipients,ccRecipients,receivedDateTime,body,hasAttachments,isRead,webLink`, { headers: { Prefer: 'outlook.body-content-type="html"' } });
          let files = [];
          if (m.hasAttachments) { try { files = ((await api(`me/messages/${enc(id)}/attachments?$select=name,size,isInline`)).value || []).filter(a => !a.isInline).map(a => ({ name: a.name, size: a.size })); } catch (e) { files = []; } }
          const who = r => (r || []).map(x => x.emailAddress && (x.emailAddress.name ? `${x.emailAddress.name} <${x.emailAddress.address}>` : x.emailAddress.address)).filter(Boolean).join(', ');
          const ea = (m.from && m.from.emailAddress) || {};
          return { src: 'ms:' + acc, id: m.id, subject: m.subject || '(sin asunto)', from: ea.name || ea.address || '', fromAddr: ea.address || '', to: who(m.toRecipients), cc: who(m.ccRecipients), date: Date.parse(m.receivedDateTime), html: m.body && m.body.contentType === 'html' ? m.body.content : '', text: m.body && m.body.contentType !== 'html' ? m.body.content : '', files, unread: !m.isRead, link: m.webLink || '' };
        },
        async unreadIds() {
          let url = `me/mailFolders/inbox/messages?$top=100&$select=id&$filter=${enc('isRead eq false')}`, ids = [];
          while (url && ids.length < 5000) { const r = await api(url); ids = ids.concat((r.value || []).map(m => m.id)); url = r['@odata.nextLink'] || ''; }
          return ids;
        },
        async readMany(ids) {
          for (let i = 0; i < ids.length; i += 20) await api('$batch', { method: 'POST', body: J({ requests: ids.slice(i, i + 20).map((id, k) => ({ id: String(k + 1), method: 'PATCH', url: `/me/messages/${id}`, headers: { 'Content-Type': 'application/json' }, body: { isRead: true } })) }) });
          return ids.length;
        }
      },
      todo: {
        async open() {
          const lists = (await api('me/todo/lists')).value || [];
          let out = [];
          for (const l of lists) {
            const r = await api(`me/todo/lists/${enc(l.id)}/tasks?$top=100&$filter=${enc("status ne 'completed'")}`);
            out = out.concat((r.value || []).map(t => ({ id: t.id, list: l.displayName, title: t.title, due: t.dueDateTime ? t.dueDateTime.dateTime.slice(0, 10) : null, prio: t.importance === 'high' ? 2 : 0, notes: (t.body && t.body.content) || '' })));
          }
          return out;
        }
      }
    };
  }
  g.CentralitaMS = { signIn, handleRedirect, hasToken, forget, client, redirectUri };
})(window);
