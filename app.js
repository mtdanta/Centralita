/* Centralita — etapa 3 */
(() => {
'use strict';
const { parse, pad, ds, addMinutes } = window.CentralitaParse;
const MD = window.CentralitaMD;
const G = window.CentralitaGoogle;
const MS = window.CentralitaMS;
const VERSION = '5.0.0';
const REPO = 'https://github.com/mtdanta/Centralita/blob/main/';

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md1 = t => MD.inline(t);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fromDs = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const T = () => ds(new Date());
const addDays = (s, n) => { const d = fromDs(s); return ds(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
const wd = s => fromDs(s).getDay();
const mondayOf = s => addDays(s, -((wd(s) + 6) % 7));
const fmt = (s, o) => fromDs(s).toLocaleDateString('es-ES', o);
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const daysBetween = (a, b) => Math.round((fromDs(b) - fromDs(a)) / 864e5);
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'ahora mismo' : m < 60 ? `hace ${m} min` : `hace ${Math.round(m / 60)} h`; };
const toMin = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
const fromMin = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const COLORS = ['#2747d0', '#0f8a5f', '#c2410c', '#7c3aed', '#be185d', '#0e7490', '#a16207', '#64748b'];
const TINT = c => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#2747d0') + '22';
const safeUrl = u => /^https?:\/\//i.test(u) ? u : 'https://' + String(u || '').replace(/^[a-z]+:/i, '');
const host = u => { try { return new URL(safeUrl(u)).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };

const I = {
  hoy: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  tareas: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  fechas: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  notas: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  mas: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  mas1: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  izq: '<path d="M15 6l-6 6 6 6"/>', der: '<path d="M9 6l6 6-6 6"/>',
  repe: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.6-4.5M4 13a8 8 0 0 0 14.6 4.5"/><path d="M5 3v4h4M19 21v-4h-4"/>',
  lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  abrir: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  archivo: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  plantilla: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  corazon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  listas: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7M8 14l1.5 1.5L12 13M14 8h3M14 14h3"/>',
  habitos: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.6 1 2.6 2 3 0-3 .5-5.5.5-8z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  clases: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c3 2 7 2 10 0v-5"/>',
  candidaturas: '<path d="M4 20V6l8-3 8 3v14"/><path d="M9 20v-5h6v5M9 9h.01M15 9h.01"/>',
  resumen: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  plan: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>'
};
const ic = (n, w = 20) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- datos ---------- */
const KEY = 'centralita.v1';
const COLS = ['tasks', 'events', 'dates', 'notes', 'projects', 'links', 'templates', 'habits', 'lists', 'focus', 'students', 'lessons', 'apps'];
const PANELS = { agenda: 'Agenda de hoy', tareas: 'Tareas para hoy', habitos: 'Hábitos de hoy', enfoque: 'Enfoque', correo: 'Correo sin atender', pareja: 'Los dos', fechas: 'Fechas importantes', proyectos: 'Proyectos', notas: 'Bandeja de ideas', accesos: 'Accesos rápidos', semana: 'Próximos 7 días' };
const NEW_PANELS_ON = ['correo', 'proyectos', 'pareja', 'habitos'];
const freshGoogle = () => ({ clientId: '', email: '', cals: [], blocks: true, tasksMirror: true, mail: true, tasksList: '' });
const fresh = () => ({
  v: 4, tasks: [], events: [], dates: [], notes: [], tomb: {}, habits: [], focus: [],
  students: [], lessons: [], apps: [],
  lists: [{ id: 'li1', name: 'Papers por leer', kind: 'lectura', items: [] }, { id: 'li2', name: 'Pelis para ver juntos', items: [] }],
  projects: [
    { id: 'p1', name: 'TFG', color: '#2747d0', desc: '', links: [] }, { id: 'p2', name: 'Máster', color: '#7c3aed', desc: '', links: [] },
    { id: 'p3', name: 'Clases', color: '#c2410c', desc: '', links: [] }, { id: 'p4', name: 'Personal', color: '#0f8a5f', desc: '', links: [] }
  ],
  links: [
    { id: 'l1', name: 'Enseñanza Virtual', url: 'https://ev.us.es' }, { id: 'l2', name: 'arXiv', url: 'https://arxiv.org' },
    { id: 'l3', name: 'zbMATH', url: 'https://zbmath.org' }, { id: 'l4', name: 'Lichess', url: 'https://lichess.org' }
  ],
  templates: [
    { id: 't1', name: 'Reseña zbMATH', title: 'Reseña zbMATH: ', project: null, est: 180, prio: 1, subtasks: ['Leer el artículo', 'Escribir el borrador', 'Revisar y pulir', 'Enviar la reseña'] },
    { id: 't2', name: 'Solicitud de máster', title: 'Solicitud de máster: ', project: 'p2', est: null, prio: 1, subtasks: ['Carta de motivación', 'CV actualizado', 'Cartas de recomendación', 'Expediente académico', 'Enviar la solicitud'] }
  ],
  settings: {
    name: '', theme: 'auto', accent: '#2747d0', density: 'normal', target: '', mailKind: 'unread',
    work: { start: '09:00', end: '21:00', gap: 10 }, focusLen: { work: 25, brk: 5 }, notify: false, lastPlan: '', lastReview: '', reviewSkip: '', lastClose: '', hiddenViews: [],
    panels: Object.keys(PANELS).map(id => ({ id, on: id !== 'semana' })),
    google: freshGoogle(), ms: { clientId: '', accounts: [] }, pareja: { name: '', email: '', sharedCal: '' }
  }
});
function upgrade(d) {
  const out = Object.assign(fresh(), d);
  const ds0 = d.settings || {};
  out.settings = Object.assign(fresh().settings, ds0);
  out.settings.google = Object.assign(freshGoogle(), ds0.google || {});
  out.settings.ms = Object.assign({ clientId: '', accounts: [] }, ds0.ms || {});
  out.settings.pareja = Object.assign({ name: '', email: '', sharedCal: '' }, ds0.pareja || {});
  if (!ds0.target && ds0.google && ds0.google.target) out.settings.target = ds0.google.target === 'local' ? 'local' : 'g|' + ds0.google.target;
  if (!ds0.mailKind && ds0.google && ds0.google.mailQuery) out.settings.mailKind = ds0.google.mailQuery.includes('unread') ? 'unread' : ds0.google.mailQuery.includes('starred') ? 'starred' : 'all';
  delete out.settings.google.target; delete out.settings.google.mailQuery;
  for (const id of Object.keys(PANELS)) if (!out.settings.panels.some(p => p.id === id)) out.settings.panels.push({ id, on: NEW_PANELS_ON.includes(id) });
  out.settings.panels = out.settings.panels.filter(p => PANELS[p.id]);
  if (!d.templates) out.templates = fresh().templates;
  out.tomb = d.tomb || {};
  out.projects.forEach(p => { p.desc = p.desc || ''; p.links = p.links || []; });
  out.settings.work = Object.assign({ start: '09:00', end: '21:00', gap: 10 }, ds0.work || {});
  out.settings.focusLen = Object.assign({ work: 25, brk: 5 }, ds0.focusLen || {});
  if (!d.lists) out.lists = fresh().lists;
  out.habits = d.habits || []; out.focus = d.focus || []; out.students = d.students || []; out.lessons = d.lessons || []; out.apps = d.apps || [];
  out.settings.hiddenViews = ds0.hiddenViews || [];
  out.lists.forEach(l => { if (!l.kind && /paper|lectura|leer/i.test(l.name)) l.kind = 'lectura'; });
  out.v = 4;
  return out;
}
let db = load();
function load() { try { const raw = localStorage.getItem(KEY); return raw ? upgrade(JSON.parse(raw)) : fresh(); } catch (e) { return fresh(); } }
const gs = () => db.settings.google;
const ms = () => db.settings.ms;
const pj = () => db.settings.pareja;

/* Marcas de cambio para sincronizar entre dispositivos */
let snap = new Map();
const strip = x => { const { u, ...r } = x; return JSON.stringify(r); };
function rebuildSnap() { snap = new Map(); for (const c of COLS) for (const x of db[c]) snap.set(c + ':' + x.id, strip(x)); snap.set('settings', strip(db.settings)); }
function stamp() {
  const now = Date.now(); const seen = new Set(); let changed = false;
  for (const c of COLS) for (const x of db[c]) {
    const k = c + ':' + x.id; seen.add(k); const s = strip(x);
    if (snap.get(k) !== s) { x.u = now; snap.set(k, s); delete db.tomb[x.id]; changed = true; }
  }
  for (const k of [...snap.keys()]) if (k !== 'settings' && !seen.has(k)) { db.tomb[k.slice(k.indexOf(':') + 1)] = now; snap.delete(k); changed = true; }
  const ss = strip(db.settings);
  if (snap.get('settings') !== ss) { db.settings.u = now; snap.set('settings', ss); changed = true; }
  return changed;
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('No se ha podido guardar en este dispositivo'); } }
let saveT = null;
function save(quiet) { const changed = stamp(); clearTimeout(saveT); saveT = setTimeout(persist, 120); if (changed && !quiet) schedulePush(); }
function commit() { save(); render(); }
rebuildSnap();

const proj = id => db.projects.find(p => p.id === id);
const byId = (col, id) => db[col].find(x => x.id === id);

/* ---------- cuentas y calendarios ---------- */
const GKEY = 'centralita.gcache';
const GC = { events: new Map(), ranges: {}, mail: [], mailAt: 0, lastSync: 0, status: '', err: '', msErr: {} };
const evKey = e => (e.src || 'g') + '|' + e.cal + '|' + e.gid;
try {
  const c = JSON.parse(localStorage.getItem(GKEY) || '{}');
  (c.events || []).forEach(e => { e.src = e.src || 'g'; GC.events.set(evKey(e), e); });
  GC.mail = (c.mail || []).map(m => Object.assign({ src: 'g' }, m)); GC.mailAt = c.mailAt || 0; GC.lastSync = c.lastSync || 0;
} catch (e) { /* vacía */ }
let gcT = null;
function saveGC() { clearTimeout(gcT); gcT = setTimeout(() => { try { localStorage.setItem(GKEY, JSON.stringify({ events: [...GC.events.values()], mail: GC.mail, mailAt: GC.mailAt, lastSync: GC.lastSync })); } catch (e) { /* lleno */ } }, 300); }
const gConnected = () => !!(gs().clientId && gs().email);
const gOnline = () => gConnected() && G.valid();
const msAcc = id => ms().accounts.find(a => a.id === id);
const msLive = () => ms().clientId ? ms().accounts.filter(a => MS.hasToken(a.id)) : [];
const msApi = id => MS.client(ms().clientId, id);
const anyOnline = () => gOnline() || msLive().length > 0;
const srcLabel = src => src === 'g' ? 'Google' : (msAcc(src.slice(3)) || {}).email || 'Outlook';
function allCals() {
  const out = [];
  if (gConnected()) gs().cals.forEach(c => out.push(Object.assign({ src: 'g' }, c)));
  ms().accounts.forEach(a => (a.cals || []).forEach(c => out.push(Object.assign({ src: 'ms:' + a.id, acct: a.email }, c))));
  return out;
}
const calOf = (src, id) => allCals().find(c => c.src === src && c.id === id);
const calOn = e => { const c = calOf(e.src || 'g', e.cal); return c ? c.on !== false : true; };
const writableTargets = () => allCals().filter(c => c.writable).map(c => ({ v: c.src + '|' + c.id, name: c.name + (c.src !== 'g' ? ' · ' + (c.acct || 'Outlook') : ''), color: c.color, src: c.src, id: c.id, primary: c.primary }));
function targetCal() {
  const t = db.settings.target; const ws = writableTargets();
  if (t === 'local') return null;
  if (t && ws.some(x => x.v === t)) return t;
  const g = ws.find(x => x.src === 'g' && x.primary) || ws.find(x => x.primary) || ws[0];
  return g ? g.v : null;
}
const splitTarget = v => { const i = v.indexOf('|'); return { src: v.slice(0, i), cal: v.slice(i + 1) }; };
const calApi = src => src === 'g' ? G.cal : msApi(src.slice(3)).cal;
const srcOnline = src => src === 'g' ? gOnline() : MS.hasToken(src.slice(3));
function putItem(raw, src, calId) {
  const c = calOf(src, calId) || { id: calId, name: '', color: COLORS[0] };
  const it = calApi(src).toItem(raw, c); it.src = src; GC.events.set(evKey(it), it); return it;
}

/* ---------- consultas ---------- */
function eventsOn(d) {
  return db.events.filter(e => e.repeat === 'weekly'
    ? (e.days || []).includes(wd(d)) && (!e.date || e.date <= d) && (!e.until || d <= e.until) && !(e.skip || []).includes(d)
    : e.date === d);
}
function extEventsOn(d) {
  const out = [];
  for (const e of GC.events.values()) {
    if (e.taskId || !calOn(e)) continue;
    if (e.src === 'g' && !gConnected()) continue;
    if (e.allDay ? (e.date <= d && d < e.endDate) : e.date === d) out.push(e);
  }
  return out;
}
function agendaOn(d) {
  const items = eventsOn(d).map(e => ({ k: 'event', id: e.id, title: e.title, start: e.allDay ? '' : e.start || '', end: e.allDay ? '' : e.end || '', color: e.color || (e.repeat === 'weekly' ? '#64748b' : COLORS[0]), sub: [e.place, e.repeat === 'weekly' ? 'horario fijo' : ''].filter(Boolean).join(' · ') }));
  for (const e of extEventsOn(d)) items.push({ k: 'ext', id: evKey(e), title: e.title, start: e.start, end: e.end, color: e.color, sub: [e.place, e.calName].filter(Boolean).join(' · '), allDay: e.allDay, src: e.src, cal: e.cal });
  for (const t of db.tasks) if (t.plan === d && t.time) {
    const p = proj(t.project);
    items.push({ k: 'task', id: t.id, title: t.title, start: t.time, end: addMinutes(t.time, t.est || 60), color: p ? p.color : COLORS[1], sub: 'bloque de trabajo' + (p ? ' · ' + p.name : ''), done: t.done });
  }
  return items.sort((a, b) => (a.start || '00').localeCompare(b.start || '00'));
}
const isToday = t => !t.done && ((t.plan && t.plan <= T()) || (t.due && t.due <= T()));
const isOverdue = t => !t.done && ((t.due && t.due < T()) || (!t.due && t.plan && t.plan < T()));
const taskSort = (a, b) => (a.plan || a.due || '9999').localeCompare(b.plan || b.due || '9999') || (b.prio || 0) - (a.prio || 0) || (a.time || '99').localeCompare(b.time || '99') || (a.created || 0) - (b.created || 0);
function nextOcc(x) {
  if (!x.yearly) return x.date;
  const t = T(); const [, m, d] = x.date.split('-'); const y = +t.slice(0, 4);
  let n = `${y}-${m}-${d}`; if (n < t) n = `${y + 1}-${m}-${d}`; return n;
}
function upcomingDates(days, filter) {
  const t = T();
  return db.dates.filter(filter || (() => true)).map(x => ({ ...x, next: nextOcc(x) })).concat(filter ? [] : appDeadlines()).filter(x => x.next >= t && (!days || daysBetween(t, x.next) <= days)).sort((a, b) => a.next.localeCompare(b.next));
}
function dueLabel(d) {
  const n = daysBetween(T(), d);
  if (n === 0) return 'hoy'; if (n === 1) return 'mañana'; if (n === -1) return 'ayer';
  if (n < 0) return `hace ${-n} días`; if (n < 7) return fmt(d, { weekday: 'long' });
  return fmt(d, { day: 'numeric', month: 'short' });
}
const inDays = n => n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`;
const minLabel = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) : ''}` : `${m} min`;
const projStats = id => { const ts = db.tasks.filter(t => t.project === id); const done = ts.filter(t => t.done).length; const next = ts.filter(t => !t.done && t.due).sort((a, b) => a.due.localeCompare(b.due))[0]; return { total: ts.length, done, open: ts.length - done, next }; };

/* ---------- navegación ---------- */
const VIEWS = [['hoy', 'Hoy'], ['agenda', 'Agenda'], ['tareas', 'Tareas'], ['correo', 'Correo'], ['habitos', 'Hábitos'], ['listas', 'Listas'], ['clases', 'Clases'], ['candidaturas', 'Máster'], ['fechas', 'Fechas'], ['notas', 'Notas'], ['web', 'Web'], ['resumen', 'Resumen']];
const ui = { tag: null, pview: 'lista', liHide: false, view: 'hoy', pid: null, week: mondayOf(T()), agMode: 'semana', tf: 'hoy', tp: null, webEdit: false, open: new Set(), mailSrc: 'all' };
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('p-') && proj(h.slice(2))) { ui.view = 'proyecto'; ui.pid = h.slice(2); }
  else ui.view = [...VIEWS.map(v => v[0]), 'ajustes', 'escritorio'].includes(h) ? h : 'hoy';
  render(); $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0);
}
function renderNav() {
  const cur = ui.view === 'proyecto' ? 'tareas' : ui.view;
  $('#sidenav').innerHTML = VIEWS.filter(([id]) => !db.settings.hiddenViews.includes(id) || id === cur).map(([id, n]) => `<a class="nav ${cur === id ? 'on' : ''}" href="#${id}" aria-label="${n}">${ic(id)}${n}</a>`).join('')
    + `<span class="spacer"></span><a class="nav ${cur === 'ajustes' ? 'on' : ''}" href="#ajustes" aria-label="Ajustes">${ic('ajustes')}Ajustes</a>`;
  const more = !['hoy', 'agenda', 'tareas', 'correo'].includes(cur);
  $('#bottomnav').innerHTML = [['hoy', 'Hoy'], ['agenda', 'Agenda'], ['tareas', 'Tareas'], ['correo', 'Correo']]
    .map(([id, n]) => `<a class="nav ${cur === id ? 'on' : ''}" href="#${id}">${ic(id, 22)}${n}</a>`).join('')
    + `<button class="nav ${more ? 'on' : ''}" data-a="more">${ic('mas', 22)}Más</button>`;
}
function syncChip() {
  const msDead = ms().clientId && ms().accounts.some(a => !MS.hasToken(a.id));
  if (gConnected() && !G.valid()) return `<button class="btn sm warn" data-a="gConnect">${ic('sync', 16)}Reconectar Google</button>`;
  if (msDead) return `<a class="btn sm warn" href="#ajustes">${ic('sync', 16)}Reconectar Outlook</a>`;
  if (!anyOnline()) return '';
  const label = GC.status === 'busy' ? 'Sincronizando…' : GC.err ? 'Error al sincronizar' : GC.lastSync ? 'Sincronizado ' + ago(GC.lastSync) : 'Conectado';
  return `<button class="btn sm ghost syncchip ${GC.err ? 'err' : ''}" data-a="syncNow" title="${esc(GC.err || 'Sincronizar ahora')}">${ic('sync', 16)}${esc(label)}</button>`;
}
function topbar(title, sub) {
  return `<div class="top"><div class="grow">${sub ? `<div class="muted small">${esc(sub)}</div>` : ''}<h1>${esc(title)}</h1></div>${syncChip()}
  ${focusChip()}<button class="iconbtn" data-a="search" aria-label="Buscar o ejecutar comando (Ctrl+K)">${ic('buscar')}</button>
  <button class="btn pri" data-a="new">${ic('mas1', 18)}Nuevo</button></div>`;
}
function capture(ph) {
  return `<form class="capture" data-f="capture" autocomplete="off"><label class="sr" for="cap">Captura rápida</label>
  <input id="cap" name="q" placeholder="${esc(ph || 'Escribe lo que sea: «reunión con Ramón el jueves a las 5»')}" enterkeyhint="done">${micBtn('cap')}
  <button class="btn pri" type="submit">Añadir</button></form><div class="preview" id="preview" aria-live="polite"></div>`;
}

/* ---------- render ---------- */
function render() {
  renderNav();
  const v = { hoy: vHoy, agenda: vAgenda, tareas: vTareas, correo: vCorreo, fechas: vFechas, notas: vNotas, web: vWeb, ajustes: vAjustes, proyecto: vProyecto, habitos: vHabitos, listas: vListas, clases: vClases, candidaturas: vCandidaturas, resumen: vResumen, escritorio: vEscritorio }[ui.view];
  document.body.classList.toggle('deskmode', ui.view === 'escritorio'); if (ui.view === 'escritorio') wakeOn(); else if (!FS) wakeOff();
  const ae = document.activeElement; const focusId = ae && ae.id;
  const val = focusId && ae.value !== undefined ? ae.value : null;
  $('#main').innerHTML = v();
  if (['cap', 'nt'].includes(focusId) && $('#' + focusId)) { const c = $('#' + focusId); c.value = val; c.focus(); if (focusId === 'cap') preview(); }
  MD.typeset($('#main'));
  ensureVisibleRange(); badge();
}

function taskRow(t, opts = {}) {
  const p = proj(t.project); const od = isOverdue(t); const meta = [];
  if (p && !opts.noProject) meta.push(`<span class="tag"><i class="dot" style="background:${esc(p.color)}"></i>${esc(p.name)}</span>`);
  if (t.due) meta.push(`<span class="${t.due < T() && !t.done ? 'od' : ''}">vence ${esc(dueLabel(t.due))}</span>`);
  if (t.plan && t.plan !== t.due && !opts.hidePlan) meta.push(`<span class="${od && !t.due ? 'od' : ''}">${t.plan === T() ? 'para hoy' : 'hacer ' + esc(dueLabel(t.plan))}</span>`);
  if (t.time) meta.push(`<span>${esc(t.time)}</span>`);
  if (t.est) meta.push(`<span>${esc(minLabel(t.est))}</span>`);
  if (t.repeat) meta.push(`<span title="Se repite">${ic('repe', 13)}</span>`);
  if (t.notes) meta.push(`<span title="Tiene notas">${ic('notas', 13)}</span>`);
  if (t.prio === 2) meta.push('<span class="od">urgente</span>'); else if (t.prio === 1) meta.push('<span>importante</span>');
  if (t.status === 'doing' && !t.done) meta.push('<span class="doing">en curso</span>');
  if (t.first === T() && !t.done) meta.push('<span class="first">empieza por aquí</span>');
  if (t.resume && !t.done) meta.push(`<span class="small" title="Siguiente paso">↪ ${md1(t.resume.length > 50 ? t.resume.slice(0, 50) + '…' : t.resume)}</span>`);
  if (t.spent) meta.push(`<span title="Tiempo de enfoque">${ic('play', 11)} ${esc(minLabel(t.spent))}</span>`);
  (t.tags || []).forEach(g => meta.push(`<span class="tagchip">@${esc(g)}</span>`));
  const subs = t.subtasks || []; const open = ui.open.has(t.id);
  const sd = subs.filter(s => s.d).length;
  let html = `<li class="task ${t.done ? 'done' : ''} ${t.prio === 2 ? 'p2' : ''}" ${opts.drag ? `draggable="true" data-drag="${esc(t.id)}"` : ''}>
    <button class="chk" data-a="toggle" data-id="${esc(t.id)}" aria-label="${t.done ? 'Marcar como pendiente' : 'Completar'}">${ic('check')}</button>
    <button class="tt" data-a="editTask" data-id="${esc(t.id)}"><b>${md1(t.title)}</b>${meta.length ? `<span class="meta">${meta.join('')}</span>` : ''}</button>
    ${subs.length ? `<button class="subbtn ${open ? 'open' : ''}" data-a="subOpen" data-id="${esc(t.id)}" aria-expanded="${open}" aria-label="Subtareas: ${sd} de ${subs.length} hechas">${ic('lista', 14)}${sd}/${subs.length}${ic(open ? 'up' : 'down', 14)}</button>` : ''}
    ${opts.play && !t.done ? `<button class="mini play" data-a="fPlay" data-id="${esc(t.id)}" aria-label="Enfocarme en esta tarea">${ic('play', 14)}</button>` : ''}
    ${opts.quick ? `<button class="btn sm ghost" data-a="planToday" data-id="${esc(t.id)}">Hoy</button>` : ''}</li>`;
  if (subs.length && open) {
    html += `<li class="subwrap"><ul class="sublist">${subs.map((s, i) => `<li><label><input type="checkbox" data-ch="subChk" data-id="${esc(t.id)}" data-i="${i}" ${s.d ? 'checked' : ''}><span class="${s.d ? 'md-done' : ''}">${md1(s.t)}</span></label><button class="mini" data-a="subDel" data-id="${esc(t.id)}" data-i="${i}" aria-label="Quitar subtarea">${ic('x', 14)}</button></li>`).join('')}</ul>
      <form class="inline-add" data-f="subAdd" data-id="${esc(t.id)}"><input name="t" placeholder="Añadir otro paso" aria-label="Añadir subtarea"></form></li>`;
  }
  return html;
}
function taskGroups(list, opts = {}) {
  let body = '';
  const groups = [['Atrasadas', t => isOverdue(t)], ['Hoy', t => !isOverdue(t) && isToday(t)], ['Próximas', t => !isToday(t) && (t.plan || t.due)], ['Sin fecha', t => !t.plan && !t.due]];
  for (const [g, f] of groups) {
    const xs = list.filter(t => !t.done).filter(f).sort(taskSort); if (!xs.length) continue;
    body += `<div class="sec ${g === 'Atrasadas' ? 'od' : ''}">${g} · ${xs.length}</div><ul class="tasks">${xs.map(t => taskRow(t, opts)).join('')}</ul>`;
  }
  return body;
}

/* Hoy */
function vHoy() {
  const h = new Date().getHours();
  const hello = (h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches') + (db.settings.name ? ', ' + db.settings.name : '');
  const F = { habitos: pHabitos, enfoque: pEnfoque, agenda: pAgenda, tareas: pTareas, correo: pCorreo, pareja: pPareja, fechas: pFechas, proyectos: pProyectos, notas: pNotas, accesos: pAccesos, semana: pSemana };
  const panels = db.settings.panels.filter(p => p.on && F[p.id]).map(p => F[p.id]()).join('');
  return topbar(hello, cap(fmt(T(), { weekday: 'long', day: 'numeric', month: 'long' })))
    + `<div>${capture()}</div>${hoyBanners()}<div class="panels">${panels || '<div class="card"><p class="empty">No tienes paneles activos. Actívalos en <a href="#ajustes">Ajustes</a>.</p></div>'}</div>`;
}
const actFor = k => ({ event: 'editEvent', ext: 'editExt', task: 'editTask' }[k]);
function agendaList(d, withNow) {
  const items = agendaOn(d); const now = nowHM();
  if (!items.length) return '<p class="empty">Nada con hora. Escribe arriba «… a las 5» para añadir.</p>';
  let out = ''; let nowShown = !withNow;
  for (const it of items) {
    if (!nowShown && it.start && it.start > now) { out += `<li class="now"><time style="padding:0;color:inherit">${now}</time><i></i>ahora</li>`; nowShown = true; }
    const past = withNow && it.end && it.end < now;
    out += `<li class="${past ? 'past' : ''}"><time>${esc(it.start || 'Todo el día')}</time><button class="blk" data-a="${actFor(it.k)}" data-id="${esc(it.id)}" style="background:${esc(TINT(it.color))};box-shadow:inset 3px 0 0 ${esc(it.color)}">
      <b style="${it.done ? 'text-decoration:line-through' : ''}">${md1(it.title)}</b><span>${esc([it.end ? 'hasta ' + it.end : '', it.sub].filter(Boolean).join(' · '))}</span></button></li>`;
  }
  if (!nowShown) out += `<li class="now"><time style="padding:0;color:inherit">${now}</time><i></i>ahora</li>`;
  return `<ol class="tl">${out}</ol>`;
}
function pAgenda() {
  const tm = agendaOn(addDays(T(), 1)).length;
  return `<section class="card"><div class="card-h"><h2>Agenda de hoy</h2><a href="#agenda">Ver semana</a></div>${agendaList(T(), true)}
  ${tm ? `<p class="small muted" style="margin:0">Mañana: ${tm} ${tm === 1 ? 'cosa' : 'cosas'} en la agenda</p>` : ''}</section>`;
}
function pTareas() {
  const list = db.tasks.filter(isToday).sort(taskSort);
  const od = list.filter(isOverdue), rest = list.filter(t => !isOverdue(t));
  const done = db.tasks.filter(t => t.done && t.doneAt === T());
  return `<section class="card"><div class="card-h"><h2>Tareas para hoy</h2><a href="#tareas">${done.length} de ${list.length + done.length} hechas</a></div>
    ${od.length ? `<div class="sec od">Atrasadas</div><ul class="tasks">${od.map(t => taskRow(t, { play: true })).join('')}</ul>` : ''}
    ${rest.length ? `<ul class="tasks">${rest.map(t => taskRow(t, { hidePlan: true, play: true })).join('')}</ul>` : ''}
    ${!list.length && !done.length ? '<p class="empty">Nada pendiente para hoy.</p>' : ''}
    ${done.length ? `<ul class="tasks">${done.map(t => taskRow(t, { hidePlan: true })).join('')}</ul>` : ''}
    <form class="inline-add" data-f="addToday"><input name="t" placeholder="Añadir tarea para hoy" aria-label="Añadir tarea para hoy"></form></section>`;
}
const mailLink = m => m.link || `https://mail.google.com/mail/?authuser=${encodeURIComponent(gs().email || '')}#all/${encodeURIComponent(m.thread)}`;
const mailKey = m => m.src + '|' + m.id;
const mailSources = () => [...(gConnected() && gs().mail ? [['g', 'Gmail']] : []), ...ms().accounts.filter(a => a.mail !== false).map(a => ['ms:' + a.id, a.email || 'Outlook'])];
function mailRow(m, compact) {
  const d = new Date(m.date); const isT = ds(d) === T();
  const when = isT ? pad(d.getHours()) + ':' + pad(d.getMinutes()) : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  const k = esc(mailKey(m)); const multi = mailSources().length > 1;
  const tag = m.src === 'g' ? 'Gmail' : ((srcLabel(m.src).split('@')[1] || 'Outlook'));
  return `<div class="mail ${m.unread ? 'unread' : ''}"><div class="mail-h"><b>${esc(m.from)}</b>${multi ? `<span class="srcchip">${esc(tag)}</span>` : ''}<span class="small muted">${esc(when)}</span></div>
    <div class="mail-s">${esc(m.subject)}</div>${compact ? '' : `<div class="small muted mail-snip">${esc(m.snippet)}</div>`}
    <div class="acts"><button class="btn sm" data-a="mailTask" data-id="${k}">→ Tarea</button><button class="btn sm" data-a="mailArchive" data-id="${k}">${ic('archivo', 15)}Archivar</button>
    ${m.unread ? `<button class="btn sm" data-a="mailRead" data-id="${k}">Leído</button>` : ''}<a class="btn sm ghost" href="${esc(mailLink(m))}" target="_blank" rel="noopener">${ic('abrir', 15)}Abrir</a></div></div>`;
}
function pCorreo() {
  if (!mailSources().length) return `<section class="card"><div class="card-h"><h2>Correo sin atender</h2></div><p class="empty">Conecta Google u Outlook en <a href="#ajustes">Ajustes</a> para ver aquí tu correo.</p></section>`;
  const ms4 = GC.mail.slice(0, 4);
  return `<section class="card"><div class="card-h"><h2>Correo sin atender</h2><a href="#correo">${GC.mail.length ? GC.mail.length + ' en total' : 'Abrir'}</a></div>
    ${ms4.length ? ms4.map(m => mailRow(m, true)).join('') : `<p class="empty">${GC.mailAt ? 'Bandeja al día.' : 'Cargando correo…'}</p>`}</section>`;
}
function sharedEvents(days) {
  const p = pj(); if (!p.sharedCal) return [];
  const end = addDays(T(), days);
  return [...GC.events.values()].filter(e => e.src === 'g' && e.cal === p.sharedCal && e.date >= T() && e.date <= end).sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')));
}
function pPareja() {
  const p = pj();
  if (!p.name && !p.sharedCal) return `<section class="card"><div class="card-h"><h2>${ic('corazon', 18)} Los dos</h2></div><p class="empty">Configura vuestro calendario compartido en <a href="#ajustes">Ajustes → Los dos</a>.</p></section>`;
  const evs = sharedEvents(21).slice(0, 3); const dts = upcomingDates(120, x => x.pareja).slice(0, 3);
  return `<section class="card pareja"><div class="card-h"><h2>${ic('corazon', 18)} ${esc(p.name ? 'Tú y ' + p.name : 'Los dos')}</h2><button class="link" data-a="huecos">Buscar un hueco</button></div>
    ${evs.length ? `<div class="dates">${evs.map(e => `<button class="drow" data-a="editExt" data-id="${esc(evKey(e))}"><span class="dnum">${esc(fmt(e.date, { weekday: 'short', day: 'numeric' }))}</span><span class="grow">${md1(e.title)}</span><span class="small muted">${esc(e.start || 'todo el día')}</span></button>`).join('')}</div>` : `<p class="empty">${p.sharedCal ? 'Sin planes juntos en las próximas tres semanas.' : 'Elige vuestro calendario compartido en Ajustes.'}</p>`}
    ${dts.length ? `<div class="sec">Fechas vuestras</div><div class="dates">${dts.map(dateRow).join('')}</div>` : ''}</section>`;
}
function pFechas() {
  const list = upcomingDates(60).slice(0, 5);
  const soon = db.tasks.filter(t => !t.done && t.due && t.due >= T() && daysBetween(T(), t.due) <= 14 && t.prio > 0).sort(taskSort).slice(0, 3);
  return `<section class="card"><div class="card-h"><h2>Fechas importantes</h2><a href="#fechas">Ver todas</a></div>
  ${list.length || soon.length ? `<div class="dates">${list.map(dateRow).join('')}${soon.map(t => `<button class="drow" data-a="editTask" data-id="${esc(t.id)}"><span class="dnum">${esc(fmt(t.due, { day: 'numeric', month: 'short' }))}</span><span class="grow">${md1(t.title)}</span><span class="small muted">${esc(inDays(daysBetween(T(), t.due)))}</span></button>`).join('')}</div>`
    : '<p class="empty">Sin fechas en los próximos dos meses. Prueba «cumple de Ana el 5 de mayo».</p>'}</section>`;
}
function dateRow(x) {
  const n = daysBetween(T(), x.next);
  const age = x.yearly && x.year ? ` · ${+x.next.slice(0, 4) - x.year} años` : '';
  const hot = n <= (x.remind ?? 7);
  const wa = x.phone && n <= 0 ? `<button class="btn sm wa" data-a="wa" data-id="${esc(x.id)}">${ic('chat', 15)}Felicitar</button>` : '';
  return `<div class="drw"><button class="drow" data-a="editDate" data-id="${esc(x.id)}"><span class="dnum">${esc(fmt(x.next, { day: 'numeric', month: 'short' }))}</span><span class="grow">${x.pareja ? `<span class="heart">${ic('corazon', 13)}</span>` : ''}${md1(x.title)}<span class="small muted">${esc(age)}</span></span><span class="small ${hot ? '' : 'muted'}" style="${hot ? 'color:var(--accent);font-weight:600' : ''}">${esc(inDays(n))}</span></button>${wa}</div>`;
}
function bar(done, total, color) { const p = total ? Math.round(done / total * 100) : 0; return `<div class="bar" role="img" aria-label="${p}% hecho"><i style="width:${p}%;background:${esc(color)}"></i></div>`; }
function pProyectos() {
  const ps = db.projects.map(p => ({ p, s: projStats(p.id) })).filter(x => x.s.total);
  return `<section class="card"><div class="card-h"><h2>Proyectos</h2><a href="#tareas">Todos</a></div>
    ${ps.length ? ps.map(({ p, s }) => `<a class="prow" href="#p-${esc(p.id)}"><span class="prow-h"><i class="dot" style="background:${esc(p.color)}"></i><b>${esc(p.name)}</b><span class="small muted">${s.done}/${s.total}</span></span>${bar(s.done, s.total, p.color)}${s.next ? `<span class="small muted">Próximo: ${md1(s.next.title)} · ${esc(dueLabel(s.next.due))}</span>` : ''}</a>`).join('')
      : '<p class="empty">Cuando añadas tareas a un proyecto (#tfg), verás aquí su progreso.</p>'}</section>`;
}
function noteCard(n, opts = {}) {
  const p = proj(n.project);
  return `<article class="card note"><div class="md">${MD.render(n.text, { checkAttr: i => `data-ch="noteChk" data-id="${esc(n.id)}" data-n="${i}"` })}</div>
    <div class="small muted">${esc(fmt(ds(new Date(n.created)), { day: 'numeric', month: 'short' }))}${p && !opts.noProject ? ` · <a href="#p-${esc(p.id)}">${esc(p.name)}</a>` : ''}</div>
    <div class="acts"><button class="btn sm" data-a="noteTask" data-id="${esc(n.id)}">→ Tarea</button><button class="btn sm" data-a="noteEvent" data-id="${esc(n.id)}">→ Evento</button><button class="btn sm" data-a="noteEdit" data-id="${esc(n.id)}">Editar</button><button class="btn sm danger" data-a="noteDel" data-id="${esc(n.id)}">Borrar</button></div></article>`;
}
function pNotas() {
  const ns = db.notes.slice(-3).reverse();
  return `<section class="card"><div class="card-h"><h2>Bandeja de ideas</h2><a href="#notas">${db.notes.length} en total</a></div>
  ${ns.length ? ns.map(n => `<div class="md small mini-note">${MD.render(n.text.length > 160 ? n.text.slice(0, 160) + '…' : n.text)}</div>`).join('') : '<p class="empty">Vacía. Apunta ideas al vuelo y ordénalas luego.</p>'}
  <form class="inline-add" data-f="addNote"><input name="t" placeholder="Apuntar una idea" aria-label="Apuntar una idea"></form></section>`;
}
function linkTile(l, i, edit) {
  const h = host(l.url);
  return `<div class="wtile">
    <a class="wlink" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">
      <span class="wico"><b>${esc((l.name || '?').charAt(0).toUpperCase())}</b>${h ? `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&amp;sz=64" alt="" loading="lazy" onload="this.previousElementSibling.style.visibility='hidden'" onerror="this.remove()">` : ''}</span>
      <span class="wname">${esc(l.name)}</span><span class="wdom">${esc(h)}</span></a>
    ${edit ? `<div class="wtools"><button class="mini" data-a="linkUp" data-i="${i}" aria-label="Mover antes">${ic('izq', 16)}</button><button class="mini" data-a="editLink" data-id="${esc(l.id)}" aria-label="Editar ${esc(l.name)}">${ic('lapiz', 16)}</button><button class="mini" data-a="linkDown" data-i="${i}" aria-label="Mover después">${ic('der', 16)}</button></div>` : ''}</div>`;
}
function pAccesos() {
  return `<section class="card"><div class="card-h"><h2>Accesos rápidos</h2><a href="#web">Organizar</a></div><div class="webgrid compact">${db.links.map((l, i) => linkTile(l, i, false)).join('') || '<p class="empty">Añade tus webs en la sección Web.</p>'}</div></section>`;
}
function pSemana() {
  let rows = '';
  for (let i = 1; i <= 7; i++) {
    const d = addDays(T(), i); const a = agendaOn(d).length; const ts = db.tasks.filter(t => !t.done && (t.due === d || (t.plan === d && !t.time))).length;
    rows += `<button class="drow" data-a="gotoWeek" data-d="${d}"><span class="dnum" style="text-transform:capitalize">${esc(fmt(d, { weekday: 'short' }))} ${fromDs(d).getDate()}</span><span class="grow small muted">${a ? a + ' en agenda' : ''}${a && ts ? ' · ' : ''}${ts ? ts + ' tareas' : ''}${!a && !ts ? 'libre' : ''}</span></button>`;
  }
  return `<section class="card"><div class="card-h"><h2>Próximos 7 días</h2><a href="#agenda">Agenda</a></div><div class="dates">${rows}</div></section>`;
}

/* Agenda */
function vAgenda() {
  const ws = ui.week; const we = addDays(ws, 6);
  const title = ui.agMode === 'semana'
    ? `${fromDs(ws).getDate()} ${fmt(ws, { month: 'short' })} – ${fromDs(we).getDate()} ${fmt(we, { month: 'short', year: 'numeric' })}`
    : cap(fmt(ws, { month: 'long', year: 'numeric' }));
  const tb = `<div class="toolbar"><button class="iconbtn" data-a="prev" aria-label="Anterior">${ic('izq')}</button><button class="iconbtn" data-a="next" aria-label="Siguiente">${ic('der')}</button>
    <button class="btn sm" data-a="thisWeek">Hoy</button><h2>${esc(title)}</h2>
    <div class="seg"><button class="${ui.agMode === 'semana' ? 'on' : ''}" data-a="agMode" data-m="semana">Semana</button><button class="${ui.agMode === 'mes' ? 'on' : ''}" data-a="agMode" data-m="mes">Mes</button></div>
    <button class="btn sm" data-a="organize">${ic('plan', 15)}Organizar hoy</button><button class="btn sm" data-a="fixed">Horario fijo</button>${pj().sharedCal || pj().email ? `<button class="btn sm" data-a="huecos">${ic('corazon', 15)}Hueco juntos</button>` : ''}</div>`;
  const body = ui.agMode === 'semana' ? weekGrid(ws) : monthGrid(ws);
  const queue = db.tasks.filter(t => !t.done && !t.plan).sort(taskSort);
  return topbar('Agenda') + tb + `<div class="agwrap"><div class="swipe ${ui.slide || ''}" id="agswipe">${body}</div>
    <aside class="card queue"><div class="card-h"><h2>Por planificar</h2><span class="small muted">${queue.length}</span></div>
    <p class="small muted" style="margin:0">Arrastra una tarea a un día, o pulsa «Hoy».</p>
    ${queue.length ? `<ul class="tasks">${queue.slice(0, 30).map(t => taskRow(t, { drag: true, quick: true })).join('')}</ul>` : '<p class="empty">Todo planificado.</p>'}</aside></div>`;
}
function weekGrid(ws) {
  let html = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i);
    const items = agendaOn(d).map(it => `<button class="ev" data-a="${actFor(it.k)}" data-id="${esc(it.id)}" style="background:${esc(TINT(it.color))};box-shadow:inset 3px 0 0 ${esc(it.color)}"><span>${esc(it.start ? it.start + (it.end ? '–' + it.end : '') : 'Todo el día')}</span><b style="${it.done ? 'text-decoration:line-through' : ''}">${md1(it.title)}</b></button>`).join('');
    const tasks = db.tasks.filter(t => (t.due === d && !(t.plan === d && t.time)) || (t.plan === d && !t.time && t.due !== d)).sort(taskSort)
      .map(t => `<div class="ev task ${t.done ? 'done' : ''}"><button class="chk" style="width:18px;height:18px" data-a="toggle" data-id="${esc(t.id)}" aria-label="Completar">${ic('check')}</button><button class="tt" style="padding:0" data-a="editTask" data-id="${esc(t.id)}"><b style="font-size:12px">${md1(t.title)}</b></button></div>`).join('');
    const stars = [...db.dates, ...appDeadlines()].filter(x => nextOcc(x) === d || (!x.yearly && x.date === d)).map(x => `<button class="ev star" data-a="editDate" data-id="${esc(x.id)}">${ic(x.pareja ? 'corazon' : 'fechas', 12)} ${md1(x.title)}</button>`).join('');
    html += `<section class="day ${d === T() ? 'today' : ''}" data-drop="${d}"><div class="dh"><b>${fromDs(d).getDate()}</b><span>${esc(fmt(d, { weekday: 'long' }))}</span></div>${stars}${items}${tasks}
      <button class="addday" data-a="newEvent" data-d="${d}" aria-label="Añadir el ${esc(fmt(d, { weekday: 'long', day: 'numeric' }))}">+</button></section>`;
  }
  return `<div class="week">${html}</div>`;
}
function monthGrid(ref) {
  const r = fromDs(ref); const first = ds(new Date(r.getFullYear(), r.getMonth(), 1));
  const start = mondayOf(first); let html = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(d => `<div class="mh">${d}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i); const it = agendaOn(d); const tk = db.tasks.filter(t => !t.done && t.due === d);
    const st = [...db.dates, ...appDeadlines()].filter(x => nextOcc(x) === d || (!x.yearly && x.date === d));
    const lines = [...st.map(x => `<span style="background:${TINT('#be185d')}">★ ${md1(x.title)}</span>`), ...it.slice(0, 3).map(x => `<span style="background:${esc(TINT(x.color))}">${esc(x.start ? x.start + ' ' : '')}${md1(x.title)}</span>`), ...tk.slice(0, 2).map(t => `<span>☐ ${md1(t.title)}</span>`)];
    const n = st.length + it.length + tk.length;
    html += `<button class="mday ${d.slice(0, 7) !== first.slice(0, 7) ? 'out' : ''} ${d === T() ? 'today' : ''}" data-a="gotoWeek" data-d="${d}" data-drop="${d}"><b>${fromDs(d).getDate()}</b>${lines.join('')}${n ? `<em class="cnt">${n}</em>` : ''}</button>`;
  }
  return `<div class="month">${html}</div>`;
}
function visibleRange() {
  if (ui.view === 'agenda') {
    if (ui.agMode === 'semana') return [ui.week, addDays(ui.week, 6)];
    const r = fromDs(ui.week); const st = mondayOf(ds(new Date(r.getFullYear(), r.getMonth(), 1))); return [st, addDays(st, 41)];
  }
  return [T(), addDays(T(), 21)];
}

/* Tareas */
function vTareas() {
  const open = db.tasks.filter(t => !t.done); const t7 = addDays(T(), 7);
  const F = {
    hoy: ['Hoy', t => isToday(t)],
    prox: ['Próximos 7 días', t => !t.done && ((t.plan || t.due) && (t.plan || t.due) <= t7)],
    todas: ['Todas', t => !t.done],
    sin: ['Sin fecha', t => !t.done && !t.plan && !t.due],
    hechas: ['Hechas', t => t.done]
  };
  const flt = Object.entries(F).map(([k, [n, f]]) => `<button class="flt ${ui.tf === k && !ui.tp && !ui.tag ? 'on' : ''}" data-a="tf" data-k="${k}"><span>${n}</span><em>${db.tasks.filter(f).length}</em></button>`).join('')
    + `<div class="flt-sep">Proyectos</div>` + db.projects.map(p => `<button class="flt ${ui.tp === p.id ? 'on' : ''}" data-a="tp" data-id="${esc(p.id)}"><i class="dot" style="background:${esc(p.color)}"></i><span>${esc(p.name)}</span><em>${open.filter(t => t.project === p.id).length}</em></button>`).join('')
    + `<button class="flt" data-a="newProject"><span class="muted">+ Proyecto</span></button>`
    + (allTags().length ? `<div class="flt-sep">Etiquetas</div>` + allTags().map(([g, n]) => `<button class="flt ${ui.tag === g ? 'on' : ''}" data-a="tag" data-k="${esc(g)}"><span>@${esc(g)}</span><em>${n}</em></button>`).join('') : '');
  let list, heading;
  if (ui.tag && !ui.tp) { heading = '@' + ui.tag; list = db.tasks.filter(t => !t.done && (t.tags || []).includes(ui.tag)); }
  else if (ui.tp) { const p = proj(ui.tp); heading = p ? p.name : 'Proyecto'; list = db.tasks.filter(t => t.project === ui.tp && !t.done); }
  else { heading = F[ui.tf][0]; list = db.tasks.filter(F[ui.tf][1]); }
  let body = '';
  if (ui.tf === 'hechas' && !ui.tp && !ui.tag) { list.sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '')); body = list.length ? `<ul class="tasks">${list.slice(0, 100).map(t => taskRow(t)).join('')}</ul>` : '<p class="empty">Aún no has completado tareas.</p>'; }
  else body = taskGroups(list, { noProject: !!ui.tp }) || '<p class="empty">Nada por aquí. Añade una tarea arriba.</p>';
  return topbar('Tareas') + `<div class="split"><nav class="filters" aria-label="Filtros">${flt}</nav>
    <section class="card"><div class="card-h"><h2>${esc(heading)}</h2>${ui.tp ? `<a href="#p-${esc(ui.tp)}">Abrir página del proyecto</a>` : ''}</div>
    <form class="inline-add" data-f="addTask"><input name="t" placeholder="Nueva tarea: «leer Hatcher 1.2 el viernes 2h»" aria-label="Nueva tarea"></form>${body}</section></div>`;
}

/* Página de proyecto */
function vProyecto() {
  const p = proj(ui.pid); if (!p) return topbar('Proyecto') + '<p class="empty">Este proyecto ya no existe.</p>';
  const s = projStats(p.id);
  const done = db.tasks.filter(t => t.project === p.id && t.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''));
  const notes = db.notes.filter(n => n.project === p.id).slice().reverse();
  return topbar(p.name, 'Proyecto') + `<div class="proj">
    <section class="card proj-head" style="box-shadow:inset 0 4px 0 ${esc(p.color)},var(--shadow)">
      <div class="card-h"><h2>Progreso</h2><button class="link" data-a="editProject" data-id="${esc(p.id)}">Editar proyecto</button></div>
      <div class="big-num">${s.done}<span class="muted"> / ${s.total} tareas</span></div>${bar(s.done, s.total, p.color)}
      ${s.next ? `<p class="small" style="margin:0">Próxima fecha límite: <b>${md1(s.next.title)}</b> · ${esc(dueLabel(s.next.due))}</p>` : '<p class="small muted" style="margin:0">Sin fechas límite pendientes.</p>'}
    </section>
    <section class="card"><div class="card-h"><h2>Descripción</h2><button class="link" data-a="editDesc" data-id="${esc(p.id)}">Editar</button></div>
      ${p.desc ? `<div class="md">${MD.render(p.desc, { checkAttr: i => `data-ch="descChk" data-id="${esc(p.id)}" data-n="${i}"` })}</div>` : `<p class="empty">Objetivo, ideas, pasos… Admite formato y fórmulas: ${md1('$K^0(X)$')}.</p>`}
    </section>
    <section class="card proj-tasks"><div class="card-h"><h2>Tareas</h2><div class="seg"><button class="${ui.pview !== 'tablero' ? 'on' : ''}" data-a="pview" data-k="lista">Lista</button><button class="${ui.pview === 'tablero' ? 'on' : ''}" data-a="pview" data-k="tablero">Tablero</button></div><button class="link" data-a="tplFor" data-id="${esc(p.id)}">Usar plantilla</button></div>
      ${(() => { const fr = focusRange(addDays(T(), -6), T()); const m = fr.proj[p.id] || 0; const all = db.tasks.filter(t => t.project === p.id).reduce((a, t) => a + (t.spent || 0), 0); return all ? `<p class="small muted" style="margin:0">${ic('play', 12)} ${esc(minLabel(m))} de enfoque esta semana · ${esc(minLabel(all))} en total</p>` : ''; })()}
      <form class="inline-add" data-f="addTaskProj"><input name="t" placeholder="Nueva tarea en ${esc(p.name)}" aria-label="Nueva tarea en ${esc(p.name)}"></form>
      ${ui.pview === 'tablero' ? kanban(p.id) : (taskGroups(db.tasks.filter(t => t.project === p.id), { noProject: true, play: true }) || '<p class="empty">Sin tareas pendientes.</p>')}
      ${done.length && ui.pview !== 'tablero' ? `<details><summary class="small muted">Hechas (${done.length})</summary><ul class="tasks">${done.slice(0, 50).map(t => taskRow(t, { noProject: true })).join('')}</ul></details>` : ''}
    </section>
    <section class="card"><div class="card-h"><h2>Enlaces</h2></div>
      ${(p.links || []).map((l, i) => `<div class="srow"><a class="grow" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.name || host(l.url))}</a><button class="mini" data-a="projLinkDel" data-id="${esc(p.id)}" data-i="${i}" aria-label="Quitar">${ic('x', 16)}</button></div>`).join('') || '<p class="empty">Documentos, carpetas, páginas de Notion…</p>'}
      <form class="inline-add" data-f="projLink"><input name="t" placeholder="Pega un enlace (y opcionalmente un nombre delante)" aria-label="Añadir enlace"></form>
    </section>
    <section class="card proj-notes"><div class="card-h"><h2>Notas del proyecto</h2></div>
      <form class="inline-add" data-f="addNoteProj"><input name="t" placeholder="Apuntar una idea para ${esc(p.name)}" aria-label="Nota del proyecto"></form>
      <div class="notes">${notes.map(n => noteCard(n, { noProject: true })).join('') || '<p class="empty">Sin notas todavía.</p>'}</div>
    </section></div>`;
}

/* Correo */
function vCorreo() {
  const srcs = mailSources();
  if (!srcs.length) return topbar('Correo') + `<section class="card"><h2>Tu correo, aquí</h2>
    <p class="muted" style="margin:0">Conecta Gmail u Outlook para ver los correos sin atender, archivarlos o convertirlos en tareas sin salir de la Centralita.</p>
    <div class="foot"><a class="btn pri" href="#ajustes">Ir a Ajustes</a></div></section>`;
  const k = db.settings.mailKind;
  const list = GC.mail.filter(m => ui.mailSrc === 'all' || m.src === ui.mailSrc);
  return topbar('Correo') + `<div class="toolbar"><div class="seg">${[['unread', 'Sin leer'], ['all', 'Bandeja'], ['starred', 'Destacados']].map(([v, n]) => `<button class="${k === v ? 'on' : ''}" data-a="mailKind" data-k="${v}">${n}</button>`).join('')}</div>
    ${srcs.length > 1 ? `<div class="seg"><button class="${ui.mailSrc === 'all' ? 'on' : ''}" data-a="mailSrc" data-k="all">Todas</button>${srcs.map(([v, n]) => `<button class="${ui.mailSrc === v ? 'on' : ''}" data-a="mailSrc" data-k="${esc(v)}">${esc(n)}</button>`).join('')}</div>` : ''}
    <span class="grow"></span><span class="small muted">${GC.mailAt ? 'Actualizado ' + esc(ago(GC.mailAt)) : ''}</span><button class="btn sm" data-a="mailRefresh">${ic('sync', 16)}Actualizar</button></div>
    <section class="card">${gConnected() && !G.valid() ? `<p class="small muted" style="margin:0">La sesión de Google ha caducado. <button class="link" data-a="gConnect">Reconectar</button></p>` : ''}
    ${list.length ? list.map(m => mailRow(m)).join('') : `<p class="empty">${GC.mailAt ? 'Nada por aquí. Bandeja al día.' : 'Cargando…'}</p>`}</section>`;
}

/* Fechas */
function vFechas() {
  const list = upcomingDates(); let body = '', month = '';
  for (const x of list) {
    const m = x.next.slice(0, 7);
    if (m !== month) { month = m; body += `<div class="sec">${esc(cap(fmt(x.next, { month: 'long', year: 'numeric' })))}</div>`; }
    body += dateRow(x);
  }
  const past = db.dates.filter(x => !x.yearly && x.date < T());
  return topbar('Fechas importantes') + `<div class="panels"><section class="card" style="grid-column:1/-1">
    <div class="card-h"><h2>Próximas</h2><button class="btn sm" data-a="newDate">${ic('mas1', 16)}Añadir fecha</button></div>
    ${body ? `<div class="dates">${body}</div>` : '<p class="empty">Cumpleaños, aniversarios, plazos… Escribe «aniversario el 20 de diciembre» en la captura rápida.</p>'}
    ${past.length ? `<details><summary class="small muted">Pasadas (${past.length})</summary><div class="dates">${past.map(x => dateRow({ ...x, next: x.date })).join('')}</div></details>` : ''}</section></div>`;
}

/* Notas */
function vNotas() {
  const ns = db.notes.slice().reverse();
  return topbar('Bandeja de ideas') + `<form class="card" data-f="noteBig"><label class="sr" for="nt">Nueva nota</label><textarea id="nt" name="t" placeholder="Apunta lo que sea. Admite formato: **negrita**, - listas, - [ ] casillas, # títulos y fórmulas $\\int_X \\omega$."></textarea>
    <div class="foot"><select name="project" aria-label="Proyecto" style="height:40px;border:1px solid var(--line);border-radius:10px;background:var(--bg);padding:0 8px"><option value="">Sin proyecto</option>${db.projects.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select>
    <span class="small muted grow">Ctrl + Intro para guardar</span><button class="btn pri" type="submit">Guardar</button></div></form>
    <div class="notes">${ns.map(n => noteCard(n)).join('') || '<p class="empty">La bandeja está vacía.</p>'}</div>`;
}

/* Web */
function vWeb() {
  return topbar('Web') + `<section class="card"><div class="card-h"><h2>Tus accesos</h2>
      <button class="btn sm ${ui.webEdit ? 'pri' : ''}" data-a="webEdit">${ui.webEdit ? 'Hecho' : 'Organizar'}</button><button class="btn sm" data-a="newLink">${ic('mas1', 16)}Añadir</button></div>
    ${ui.webEdit ? '<p class="small muted" style="margin:0">Usa las flechas para ordenar y el lápiz para editar o eliminar.</p>' : ''}
    <div class="webgrid ${ui.webEdit ? 'editing' : ''}">${db.links.map((l, i) => linkTile(l, i, ui.webEdit)).join('') || '<p class="empty">Añade tus webs favoritas.</p>'}</div></section>`;
}

/* Ajustes */
let installEvt = null;
const selStyle = 'height:38px;border:1px solid var(--line);border-radius:9px;background:var(--bg);padding:0 8px;max-width:240px';
function uriRow() { return `<div class="srow"><code class="grow">${esc(G.redirectUri())}</code><button class="btn sm" data-a="copyUri">Copiar</button></div>`; }
function googleCard() {
  const g = gs();
  if (!g.clientId) return `<section class="card"><h2>Google</h2>
    <p class="small muted" style="margin:0">Google Calendar (y con él el calendario de Samsung y el de los dos), Gmail, Google Tasks y la sincronización entre dispositivos. Primero registra la app en Google Cloud: <a href="${REPO}GUIA-GOOGLE.md" target="_blank" rel="noopener">sigue la guía</a> (unos 15 minutos).</p>
    <div class="srow"><span class="grow small">Dirección para «URI de redireccionamiento»:</span></div>${uriRow()}
    <form class="srow" data-f="clientId"><input type="text" name="c" placeholder="Pega tu ID de cliente (…apps.googleusercontent.com)" aria-label="ID de cliente de Google"><button class="btn sm pri" type="submit">Guardar</button></form></section>`;
  if (!g.email || !G.valid()) return `<section class="card"><h2>Google</h2>
    <p class="small muted" style="margin:0">${g.email ? `Sesión caducada para ${esc(g.email)}.` : 'ID de cliente guardado. Ya puedes conectar tu cuenta.'} Google avisará de que la app no está verificada: es normal, porque es tu propia app. Pulsa «Configuración avanzada» → «Ir a Centralita».</p>
    <div class="foot"><button class="btn pri" data-a="gConnect">Conectar con Google</button><span class="grow"></span><button class="btn sm ghost" data-a="gForget">Cambiar ID de cliente</button></div></section>`;
  return `<section class="card"><div class="card-h"><h2>Google</h2><span class="small muted">${esc(g.email)}</span></div>
    <div class="foot"><button class="btn sm" data-a="syncNow">${ic('sync', 16)}Sincronizar ahora</button><span class="grow"></span><button class="btn sm ghost danger" data-a="gOut">Desconectar</button></div>
    <p class="small muted" style="margin:0">${GC.lastSync ? 'Última sincronización: ' + esc(ago(GC.lastSync)) : 'Aún sin sincronizar'}${GC.err ? ` · <span style="color:var(--danger)">${esc(GC.err)}</span>` : ''}</p>
    <div class="sec">Calendarios que se muestran</div>
    ${g.cals.map(c => `<label class="srow check"><input type="checkbox" data-ch="calOn" data-src="g" data-id="${esc(c.id)}" ${c.on !== false ? 'checked' : ''}><i class="dot" style="background:${esc(c.color)};width:12px;height:12px"></i><span class="grow">${esc(c.name)}</span>${c.primary ? '<span class="small muted">principal</span>' : ''}</label>`).join('') || '<p class="empty">Cargando calendarios…</p>'}
    <label class="srow check"><input type="checkbox" data-ch="gopt" data-k="blocks" ${g.blocks ? 'checked' : ''}><span class="grow">Copiar los bloques de trabajo a Google Calendar <span class="small muted">(salen en Samsung y en el widget)</span></span></label>
    <label class="srow check"><input type="checkbox" data-ch="gopt" data-k="tasksMirror" ${g.tasksMirror ? 'checked' : ''}><span class="grow">Copiar las tareas con fecha a Google Tasks <span class="small muted">(para el widget)</span></span></label>
    <label class="srow check"><input type="checkbox" data-ch="gopt" data-k="mail" ${g.mail ? 'checked' : ''}><span class="grow">Mostrar mi Gmail</span></label>
    <p class="small muted" style="margin:0">Tus datos de la Centralita se guardan en una carpeta oculta de tu Google Drive para sincronizarse entre el móvil, la tablet y el ordenador.</p></section>`;
}
function msCard() {
  const m = ms();
  if (!m.clientId) return `<section class="card"><h2>Outlook</h2>
    <p class="small muted" style="margin:0">Correo, calendario y tareas de To Do de tus cuentas de Microsoft (la personal y, si la Universidad lo permite, la de la US). Primero registra la app en Microsoft: <a href="${REPO}GUIA-MICROSOFT.md" target="_blank" rel="noopener">sigue la guía</a>.</p>
    <div class="srow"><span class="grow small">Dirección para «URI de redireccionamiento» (tipo «Aplicación de página única»):</span></div>${uriRow()}
    <form class="srow" data-f="msClientId"><input type="text" name="c" placeholder="Pega el Id. de aplicación (cliente)" aria-label="Id. de aplicación de Microsoft"><button class="btn sm pri" type="submit">Guardar</button></form></section>`;
  return `<section class="card"><div class="card-h"><h2>Outlook</h2><button class="link" data-a="msForget">Cambiar Id. de aplicación</button></div>
    ${m.accounts.map(a => {
      const live = MS.hasToken(a.id); const err = GC.msErr[a.id];
      return `<div class="acct"><div class="srow"><span class="grow"><b>${esc(a.email || a.name || 'Cuenta de Microsoft')}</b>${err ? `<br><span class="small" style="color:var(--danger)">${esc(err)}</span>` : ''}</span>
        ${live ? '' : `<button class="btn sm warn" data-a="msConnect" data-id="${esc(a.email)}">Conectar en este dispositivo</button>`}<button class="btn sm ghost danger" data-a="msRemove" data-id="${esc(a.id)}">Quitar</button></div>
        ${(a.cals || []).map(c => `<label class="srow check"><input type="checkbox" data-ch="calOn" data-src="ms:${esc(a.id)}" data-id="${esc(c.id)}" ${c.on !== false ? 'checked' : ''}><i class="dot" style="background:${esc(c.color)};width:12px;height:12px"></i><span class="grow">${esc(c.name)}</span>${c.primary ? '<span class="small muted">principal</span>' : ''}</label>`).join('')}
        <label class="srow check"><input type="checkbox" data-ch="msMail" data-id="${esc(a.id)}" ${a.mail !== false ? 'checked' : ''}><span class="grow">Mostrar su correo</span></label>
        ${live ? `<div class="foot"><button class="btn sm" data-a="msTodo" data-id="${esc(a.id)}">${ic('tareas', 15)}Importar tareas de To Do</button></div>` : ''}</div>`;
    }).join('') || '<p class="small muted" style="margin:0">Aún no hay cuentas conectadas.</p>'}
    <div class="foot"><button class="btn pri" data-a="msConnect">${ic('mas1', 16)}Añadir cuenta de Microsoft</button></div>
    <p class="small muted" style="margin:0">Si con la cuenta de la US aparece «Se necesita aprobación del administrador», la Universidad no permite conectar apps externas. Mira la guía para la alternativa.</p></section>`;
}
function targetCard() {
  const ws = writableTargets(); if (!ws.length) return '';
  const cur = targetCal() || 'local';
  return `<section class="card"><h2>Eventos nuevos</h2><div class="srow"><label class="grow" for="tgt">Guardar los eventos nuevos en</label><select id="tgt" data-ch="target" style="${selStyle}">
    <option value="local" ${cur === 'local' ? 'selected' : ''}>Solo en Centralita</option>${ws.map(c => `<option value="${esc(c.v)}" ${cur === c.v ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    <p class="small muted" style="margin:0">Al crear un evento siempre puedes elegir otro calendario.</p></section>`;
}
function parejaCard() {
  const p = pj(); const gcals = gConnected() ? gs().cals.filter(c => c.writable) : [];
  return `<section class="card"><h2>${ic('corazon', 18)} Los dos</h2>
    <form data-f="pareja">
      <label class="srow"><span class="grow">Su nombre</span><input type="text" name="name" value="${esc(p.name)}" placeholder="Para el panel" style="max-width:200px"></label>
      <label class="srow"><span class="grow">Calendario compartido</span><select name="sharedCal" style="${selStyle}"><option value="">${gcals.length ? 'Elige uno' : 'Conecta Google primero'}</option>${gcals.map(c => `<option value="${esc(c.id)}" ${p.sharedCal === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      <label class="srow"><span class="grow">Su Gmail <span class="small muted">(para ver cuándo está libre)</span></span><input type="text" name="email" value="${esc(p.email)}" placeholder="nombre@gmail.com" inputmode="email" style="max-width:220px"></label>
      <div class="foot"><button class="btn sm pri" type="submit">Guardar</button>${p.email && gOnline() ? '<button type="button" class="btn sm" data-a="fbTest">Comprobar su disponibilidad</button>' : ''}</div>
    </form>
    <p class="small muted" style="margin:0">Para buscar huecos libres de los dos, ella tiene que compartir contigo su calendario con el permiso «Ver solo libre/ocupado». <a href="${REPO}GUIA-GOOGLE.md#8-ver-cuándo-está-libre-tu-novia" target="_blank" rel="noopener">Cómo se hace</a>.</p></section>`;
}
function vAjustes() {
  const s = db.settings;
  const fixed = db.events.filter(e => e.repeat === 'weekly');
  return topbar('Ajustes') + `<div class="settings">
  ${jornadaCard()}${googleCard()}${msCard()}${targetCard()}${parejaCard()}
  <section class="card"><h2>Tú</h2><form class="srow" data-f="name"><label for="nm" class="grow">Tu nombre</label><input type="text" id="nm" name="n" value="${esc(s.name)}" placeholder="Para el saludo" style="max-width:200px"></form></section>
  <section class="card"><h2>Apariencia</h2>
    <div class="srow"><span class="grow">Tema</span><div class="seg">${[['light', 'Claro'], ['dark', 'Oscuro'], ['auto', 'Auto']].map(([k, n]) => `<button class="${s.theme === k ? 'on' : ''}" data-a="theme" data-k="${k}">${n}</button>`).join('')}</div></div>
    <div class="srow"><span class="grow">Color</span><div class="chips">${COLORS.slice(0, 6).map(c => `<button class="swatch" style="background:${c};${s.accent === c ? 'border-color:var(--ink)' : ''}" data-a="accent" data-c="${c}" aria-label="Color ${c}"></button>`).join('')}<input type="color" value="${esc(s.accent)}" data-ch="accent" aria-label="Otro color" style="width:34px;height:34px;border:0;background:none;padding:0"></div></div>
    <div class="srow"><span class="grow">Densidad</span><div class="seg">${[['normal', 'Aireada'], ['compact', 'Compacta']].map(([k, n]) => `<button class="${s.density === k ? 'on' : ''}" data-a="density" data-k="${k}">${n}</button>`).join('')}</div></div></section>
  <section class="card"><h2>Secciones</h2><p class="small muted" style="margin:0">Elige qué secciones salen en la barra lateral. Las ocultas siguen en «Más».</p>
    <div class="chips">${VIEWS.filter(([id]) => id !== 'hoy').map(([id, n]) => `<button class="chip ${db.settings.hiddenViews.includes(id) ? '' : 'on'}" data-a="toggleView" data-k="${id}" aria-pressed="${!db.settings.hiddenViews.includes(id)}">${n}</button>`).join('')}</div></section>
  <section class="card"><h2>Pantalla de inicio</h2><p class="small muted" style="margin:0">Elige qué paneles ves en Hoy y en qué orden.</p>
    ${s.panels.map((p, i) => `<div class="srow"><label class="check grow"><input type="checkbox" data-ch="panel" data-id="${p.id}" ${p.on ? 'checked' : ''}>${esc(PANELS[p.id])}</label>
      <button class="mini" data-a="panelUp" data-i="${i}" aria-label="Subir">${ic('up')}</button><button class="mini" data-a="panelDown" data-i="${i}" aria-label="Bajar">${ic('down')}</button></div>`).join('')}</section>
  <section class="card"><div class="card-h"><h2>Proyectos</h2><button class="link" data-a="newProject">+ Añadir</button></div>
    ${db.projects.map(p => `<div class="srow"><i class="dot" style="background:${esc(p.color)};width:12px;height:12px"></i><a class="grow" href="#p-${esc(p.id)}">${esc(p.name)}</a><button class="btn sm" data-a="editProject" data-id="${esc(p.id)}">Editar</button></div>`).join('') || '<p class="empty">Sin proyectos.</p>'}</section>
  <section class="card"><div class="card-h"><h2>Plantillas</h2><button class="link" data-a="newTpl">+ Añadir</button></div>
    ${db.templates.map(t => `<div class="srow"><span class="grow">${esc(t.name)} <span class="small muted">${t.subtasks.length} subtareas</span></span><button class="btn sm" data-a="editTpl" data-id="${esc(t.id)}">Editar</button></div>`).join('') || '<p class="empty">Crea plantillas desde cualquier tarea con «Guardar como plantilla».</p>'}</section>
  <section class="card"><div class="card-h"><h2>Horario fijo</h2><button class="link" data-a="newFixed">+ Añadir</button></div>
    ${fixed.map(e => `<div class="srow"><span class="grow">${esc(e.title)} <span class="small muted">${esc((e.days || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(', '))} · ${esc(e.start || '')}–${esc(e.end || '')}${e.until ? ' · hasta el ' + esc(fmt(e.until, { day: 'numeric', month: 'short' })) : ''}${e.until && e.until < T() ? ' (terminado)' : ''}</span></span><button class="btn sm" data-a="editEvent" data-id="${esc(e.id)}">Editar</button></div>`).join('') || '<p class="empty">Añade tus clases y rutinas semanales.</p>'}</section>
  <section class="card"><h2>Copia de seguridad</h2>
    <div class="foot"><button class="btn" data-a="export">Descargar copia</button><label class="btn" for="imp">Restaurar copia</label><input id="imp" type="file" accept="application/json,.json" data-ch="import" class="sr"></div>
    <div class="foot"><button class="btn danger" data-a="wipe">Borrar todo</button></div></section>
  <section class="card"><h2>Instalar la app</h2>
    ${installEvt ? '<button class="btn pri" data-a="install">Instalar Centralita</button>' : ''}
    <p class="small muted" style="margin:0"><b>Android (Chrome):</b> menú ⋮ → «Instalar aplicación».<br><b>iPhone (Safari):</b> botón Compartir → «Añadir a pantalla de inicio».<br><b>Ordenador (Chrome/Edge):</b> icono de instalar en la barra de direcciones.</p>
    <p class="small muted" style="margin:0">Versión ${VERSION}</p></section>
  </div>`;
}

/* ---------- editores ---------- */
const sheet = $('#sheet'), panel = $('#panel');
let sheetCtx = null, lastFocus = null;
function openSheet(html, ctx) {
  lastFocus = document.activeElement; sheetCtx = ctx || {};
  sheet.classList.remove('search'); panel.innerHTML = html; sheet.hidden = false;
  const f = panel.querySelector('[autofocus]') || panel.querySelector('input,textarea,select,button');
  if (f) setTimeout(() => f.focus(), 30);
  MD.typeset(panel);
}
function closeSheet() { sheet.classList.remove('search'); sheet.hidden = true; panel.innerHTML = ''; sheetCtx = null; if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); }
const sheetFoot = (del, extra) => `<div class="foot">${del ? '<button type="button" class="btn danger" data-a="sheetDel">Eliminar</button>' : ''}${extra || ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div>`;
const opt = (v, cur, label) => `<option value="${esc(v)}" ${String(cur ?? '') === String(v) ? 'selected' : ''}>${esc(label)}</option>`;

function editTask(id, preset = {}) {
  const t = id ? byId('tasks', id) : Object.assign({ title: '', prio: 0 }, preset);
  if (!t) return;
  openSheet(`<form data-f="task"><h2>${id ? 'Tarea' : 'Nueva tarea'}</h2>${t.resume ? `<p class="resume">${ic('der', 14)} <b>Lo dejaste en:</b> ${md1(t.resume)}</p>` : ''}
    <label class="f">Título<input class="big" name="title" id="ttitle" value="${esc(t.title)}" required autofocus autocomplete="off"></label>
    <div class="md tprev" id="tprev" ${MD.hasMath(t.title) ? '' : 'hidden'}>${md1(t.title)}</div>
    <div class="row"><label class="f">Proyecto<select name="project">${opt('', t.project, 'Sin proyecto')}${db.projects.map(p => opt(p.id, t.project, p.name)).join('')}</select></label>
      <label class="f">Prioridad<select name="prio">${opt(0, t.prio, 'Normal')}${opt(1, t.prio, 'Importante')}${opt(2, t.prio, 'Urgente')}</select></label></div>
    <div class="row"><label class="f">Fecha límite<input type="date" name="due" value="${esc(t.due || '')}"></label>
      <label class="f">¿Qué día la haces?<input type="date" name="plan" value="${esc(t.plan || '')}"></label></div>
    <div class="row"><label class="f">Bloque a las<input type="time" name="time" value="${esc(t.time || '')}"></label>
      <label class="f">Duración estimada<select name="est">${opt('', t.est, '—')}${[15, 30, 45, 60, 90, 120, 180, 240].map(m => opt(m, t.est, minLabel(m))).join('')}</select></label>
      <label class="f">Repetir<select name="repeat">${opt('', t.repeat, 'No')}${opt('daily', t.repeat, 'Cada día')}${opt('weekly', t.repeat, 'Cada semana')}${opt('monthly', t.repeat, 'Cada mes')}</select></label></div>
    <div class="row"><label class="f">Etiquetas<input name="tags" value="${esc((t.tags || []).map(g => '@' + g).join(' '))}" placeholder="@lectura @reunión" autocomplete="off"></label>
      <label class="check" style="align-self:end;min-height:44px"><input type="checkbox" name="doing" ${t.status === 'doing' ? 'checked' : ''}>En curso</label></div>
    <fieldset class="subset"><legend>Subtareas</legend>
      <p class="small muted" style="margin:0">Divide la tarea en pasos pequeños. Luego puedes marcarlos desde la lista, sin abrir la tarea. Intro añade otro paso.</p>
      <div class="subs" id="subs">${(t.subtasks || []).map(subRow).join('')}</div>
      <button type="button" class="btn sm" data-a="addSub" style="align-self:flex-start">${ic('mas1', 15)}Añadir paso</button></fieldset>
    <label class="f">Notas<textarea name="notes" id="tnotes" placeholder="Admite formato y fórmulas ($…$)">${esc(t.notes || '')}</textarea></label>
    <div class="md small preview-md" id="nprev" ${t.notes ? '' : 'hidden'}>${MD.render(t.notes || '')}</div>
    ${t.spent ? `<p class="small muted" style="margin:0">${ic('play', 12)} Has dedicado ${esc(minLabel(t.spent))} a esta tarea en modo enfoque.</p>` : ''}
    ${sheetFoot(!!id, '<button type="button" class="btn ghost" data-a="saveTpl">Guardar como plantilla</button>' + (id && !t.done ? `<button type="button" class="btn ghost" data-a="fPlay" data-id="${esc(id)}">${ic('play', 15)}Enfocarme</button>` : ''))}</form>`, { kind: 'task', id, fromNote: preset.fromNote });
}
const subRow = s => `<div class="sub"><input type="checkbox" ${s && s.d ? 'checked' : ''} aria-label="Hecho"><input type="text" value="${esc(s ? s.t : '')}" placeholder="Paso" aria-label="Subtarea" class="subtxt"><button type="button" class="mini" data-a="delSub" aria-label="Quitar">${ic('x')}</button></div>`;

function calSelect(cur) {
  const ws = writableTargets(); if (!ws.length) return '';
  return `<label class="f">Calendario<select name="cal">${opt('local', cur, 'Solo en Centralita')}${ws.map(c => opt(c.v, cur, c.name)).join('')}</select></label>`;
}
function editEvent(id, preset = {}, ext) {
  const e = ext ? Object.assign({ repeat: 'none', days: [] }, ext) : id ? byId('events', id) : Object.assign({ title: '', date: T(), start: '', end: '', repeat: 'none', days: [], color: COLORS[0] }, preset);
  if (!e) return;
  const weekly = e.repeat === 'weekly';
  const curCal = ext ? ext.src + '|' + ext.cal : id ? 'local' : (preset.cal || targetCal() || 'local');
  openSheet(`<form data-f="event"><h2>${ext ? 'Evento de ' + esc(ext.src === 'g' ? 'Google' : 'Outlook') : id ? 'Evento' : weekly ? 'Nuevo horario fijo' : 'Nuevo evento'}</h2>
    <label class="f">Título<input class="big" name="title" value="${esc(e.title)}" required autofocus></label>
    ${ext && ext.recurring ? '<p class="small muted" style="margin:0">Este evento se repite: los cambios afectan solo a este día.</p>' : `<div class="seg" role="radiogroup"><label class="chip" style="border:0"><input type="radio" name="repeat" value="none" ${!weekly ? 'checked' : ''}>Una vez</label><label class="chip" style="border:0"><input type="radio" name="repeat" value="weekly" ${weekly ? 'checked' : ''}>Cada semana</label></div>`}
    <label class="f" data-show="none" ${weekly ? 'hidden' : ''}>Fecha<input type="date" name="date" value="${esc(e.date || T())}"></label>
    <div class="f" data-show="weekly" ${weekly ? '' : 'hidden'}>Días<div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" ${(e.days || []).includes(d) ? 'checked' : ''}>${DOW[d]}</label>`).join('')}</div></div>
    <div class="row" data-show="weekly" ${weekly ? '' : 'hidden'}><label class="f">Desde<input type="date" name="from" value="${esc(e.date || T())}"></label><label class="f">Hasta <span class="small muted">(opcional)</span><input type="date" name="until" value="${esc(e.until || '')}"></label></div>
    <p class="small muted" data-show="weekly" ${weekly ? '' : 'hidden'} style="margin:0">Por ejemplo, hasta el final del cuatrimestre. Si lo dejas vacío, se repite siempre.</p>
    <div class="row"><label class="f">Empieza<input type="time" name="start" value="${esc(e.start || '')}"></label><label class="f">Termina<input type="time" name="end" value="${esc(e.end || '')}"></label></div>
    <label class="check"><input type="checkbox" name="allDay" ${e.allDay ? 'checked' : ''}>Todo el día</label>
    ${calSelect(curCal)}
    <label class="f">Lugar<input name="place" value="${esc(e.place || '')}"></label>
    <div class="f" data-cal-local ${curCal !== 'local' ? 'hidden' : ''}>Color<div class="chips">${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${e.color === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    <label class="f">Notas<textarea name="notes">${esc(e.notes || '')}</textarea></label>
    ${ext && ext.link ? `<a class="small" href="${esc(ext.link)}" target="_blank" rel="noopener">Abrir en ${ext.src === 'g' ? 'Google Calendar' : 'Outlook'}</a>` : ''}
    ${sheetFoot(!!(id || ext))}</form>`, { kind: ext ? 'ext' : 'event', id, ext, fromNote: preset.fromNote });
}
function editDate(id, preset = {}) {
  if (id && String(id).startsWith('app-')) { editApp(id.slice(4)); return; }
  const x = id ? byId('dates', id) : Object.assign({ title: '', date: T(), yearly: false, remind: 7 }, preset);
  if (!x) return;
  const canShare = !!(pj().sharedCal && gOnline());
  openSheet(`<form data-f="date"><h2>${id ? 'Fecha importante' : 'Nueva fecha'}</h2>
    <label class="f">Qué es<input class="big" name="title" value="${esc(x.title)}" placeholder="Cumpleaños de…, aniversario, plazo…" required autofocus></label>
    <div class="row"><label class="f">Fecha<input type="date" name="date" value="${esc(x.date)}" required></label>
      <label class="f">Destacar desde<select name="remind">${[0, 1, 3, 7, 14, 30].map(n => opt(n, x.remind ?? 7, n === 0 ? 'El mismo día' : `${n} días antes`)).join('')}</select></label></div>
    <label class="check"><input type="checkbox" name="yearly" ${x.yearly ? 'checked' : ''}>Se repite cada año</label>
    <label class="check"><input type="checkbox" name="pareja" ${x.pareja ? 'checked' : ''}>${ic('corazon', 16)} Es una fecha de los dos</label>
    ${canShare ? `<label class="check"><input type="checkbox" name="share" ${x.gEvent ? 'checked' : ''}>Añadirla también a vuestro calendario compartido</label>` : ''}
    <label class="f">Teléfono <span class="small muted">(opcional: para felicitar por WhatsApp con un toque)</span><input name="phone" value="${esc(x.phone || '')}" inputmode="tel" placeholder="+34 600 000 000"></label>
    <label class="f">Año de nacimiento o inicio (opcional, para contar años)<input type="number" name="year" min="1900" max="2100" value="${esc(x.year || '')}"></label>
    ${sheetFoot(!!id)}</form>`, { kind: 'date', id });
}
function editLink(id) {
  const l = id ? byId('links', id) : { name: '', url: '' };
  openSheet(`<form data-f="link"><h2>${id ? 'Acceso' : 'Nuevo acceso'}</h2>
    <label class="f">Nombre<input name="name" value="${esc(l.name)}" required autofocus></label>
    <label class="f">Dirección<input name="url" value="${esc(l.url)}" placeholder="https://…" inputmode="url" required></label>${sheetFoot(!!id)}</form>`, { kind: 'link', id });
}
function editProject(id) {
  const p = id ? proj(id) : { name: '', color: COLORS[db.projects.length % COLORS.length] };
  openSheet(`<form data-f="project"><h2>${id ? 'Proyecto' : 'Nuevo proyecto'}</h2>
    <label class="f">Nombre<input name="name" value="${esc(p.name)}" required autofocus></label>
    <div class="f">Color<div class="chips">${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${p.color === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    ${id ? '<p class="small muted" style="margin:0">Si lo eliminas, sus tareas y notas se quedan sin proyecto.</p>' : ''}${sheetFoot(!!id)}</form>`, { kind: 'project', id });
}
function editDesc(id) {
  const p = proj(id); if (!p) return;
  openSheet(`<form data-f="desc"><h2>Descripción de ${esc(p.name)}</h2><textarea name="text" autofocus style="min-height:220px" placeholder="# Objetivo&#10;- Paso 1&#10;- [ ] Algo pendiente&#10;Fórmula: $\\tilde K(S^n)$">${esc(p.desc || '')}</textarea>${sheetFoot(false)}</form>`, { kind: 'desc', id });
}
function editNote(id) {
  const n = byId('notes', id); if (!n) return;
  openSheet(`<form data-f="note"><h2>Nota</h2><textarea name="text" autofocus style="min-height:180px">${esc(n.text)}</textarea>
    <label class="f">Proyecto<select name="project">${opt('', n.project, 'Sin proyecto')}${db.projects.map(p => opt(p.id, n.project, p.name)).join('')}</select></label>${sheetFoot(true)}</form>`, { kind: 'note', id });
}
function editTpl(id) {
  const t = id ? byId('templates', id) : { name: '', title: '', project: null, est: null, prio: 0, subtasks: [] };
  if (!t) return;
  openSheet(`<form data-f="tpl"><h2>${id ? 'Plantilla' : 'Nueva plantilla'}</h2>
    <label class="f">Nombre de la plantilla<input name="name" value="${esc(t.name)}" required autofocus></label>
    <label class="f">Título de la tarea<input name="title" value="${esc(t.title)}"></label>
    <div class="row"><label class="f">Proyecto<select name="project">${opt('', t.project, 'Sin proyecto')}${db.projects.map(p => opt(p.id, t.project, p.name)).join('')}</select></label>
      <label class="f">Duración<select name="est">${opt('', t.est, '—')}${[15, 30, 45, 60, 90, 120, 180, 240].map(m => opt(m, t.est, minLabel(m))).join('')}</select></label>
      <label class="f">Prioridad<select name="prio">${opt(0, t.prio, 'Normal')}${opt(1, t.prio, 'Importante')}${opt(2, t.prio, 'Urgente')}</select></label></div>
    <label class="f">Subtareas (una por línea)<textarea name="subs" style="min-height:140px">${esc(t.subtasks.join('\n'))}</textarea></label>${sheetFoot(!!id)}</form>`, { kind: 'tpl', id });
}
function useTpl(id, project) {
  const t = byId('templates', id); if (!t) return;
  editTask(null, { title: t.title, project: project || t.project, est: t.est, prio: t.prio, subtasks: t.subtasks.map(s => ({ t: s, d: false })) });
  setTimeout(() => { const i = panel.querySelector('[name=title]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 60);
}
function tplChooser(project) {
  openSheet(`<h2>Usar plantilla</h2><div class="row">${db.templates.map(t => `<button class="btn" data-a="useTpl" data-id="${esc(t.id)}" data-p="${esc(project || '')}">${ic('plantilla', 18)}${esc(t.name)}</button>`).join('') || '<p class="empty">No tienes plantillas.</p>'}</div>
    <div class="foot"><button class="btn sm" data-a="newTpl">+ Nueva plantilla</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
function newChooser() {
  openSheet(`<h2>Añadir</h2><div class="row">
    <button class="btn" data-a="newTask">${ic('tareas', 18)}Tarea</button><button class="btn" data-a="newEvent" data-d="${T()}">${ic('agenda', 18)}Evento</button>
    <button class="btn" data-a="newFixed">${ic('repe', 18)}Horario fijo</button><button class="btn" data-a="newDate">${ic('fechas', 18)}Fecha</button>
    <button class="btn" data-a="newNote">${ic('notas', 18)}Nota</button><button class="btn" data-a="newLink">${ic('web', 18)}Acceso web</button>
    <button class="btn" data-a="newProject">${ic('carpeta', 18)}Proyecto</button>${pj().sharedCal || pj().email ? `<button class="btn" data-a="huecos">${ic('corazon', 18)}Plan juntos</button>` : ''}</div>
    ${db.templates.length ? `<div class="sec">Desde plantilla</div><div class="row">${db.templates.map(t => `<button class="btn" data-a="useTpl" data-id="${esc(t.id)}">${ic('plantilla', 18)}${esc(t.name)}</button>`).join('')}</div>` : ''}
    <p class="small muted" style="margin:0">Truco: en Hoy escribe directamente «cena el viernes a las 9» o «entregar reseña mañana !».</p>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
function moreMenu() {
  openSheet(`<h2>Más</h2><div class="row">
    ${VIEWS.filter(([id]) => !['hoy', 'agenda', 'tareas', 'correo'].includes(id)).map(([id, n]) => `<a class="btn" href="#${id}" data-a="close">${ic(I[id] ? id : 'lista', 18)}${n}</a>`).join('')}
    <a class="btn" href="#ajustes" data-a="close">${ic('ajustes', 18)}Ajustes</a><button class="btn" data-a="desk">${ic('reloj', 18)}Modo escritorio</button>
    <button class="btn" data-a="search">${ic('buscar', 18)}Buscar</button></div>
    ${db.projects.length ? `<div class="sec">Proyectos</div><div class="row">${db.projects.map(p => `<a class="btn" href="#p-${esc(p.id)}" data-a="close"><i class="dot" style="background:${esc(p.color)}"></i>${esc(p.name)}</a>`).join('')}</div>` : ''}
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
function fixedList() {
  const fixed = db.events.filter(e => e.repeat === 'weekly');
  openSheet(`<h2>Horario fijo</h2><p class="small muted" style="margin:0">Clases, clases particulares, rutinas… Se pintan solas cada semana.</p>
    ${fixed.map(e => `<div class="srow"><span class="grow">${esc(e.title)} <span class="small muted">${esc((e.days || []).map(d => DOW[d]).join(', '))} · ${esc(e.start || '')}–${esc(e.end || '')}${e.until ? ' · hasta el ' + esc(fmt(e.until, { day: 'numeric', month: 'short' })) : ''}${e.until && e.until < T() ? ' (terminado)' : ''}</span></span><button class="btn sm" data-a="editEvent" data-id="${esc(e.id)}">Editar</button></div>`).join('') || '<p class="empty">Aún no tienes horario fijo.</p>'}
    <div class="foot"><button class="btn" data-a="newFixed">+ Añadir</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}

/* ---------- huecos libres de los dos ---------- */
function huecosSheet() {
  const p = pj();
  openSheet(`<form data-f="huecos"><h2>${ic('corazon', 18)} Buscar un hueco juntos</h2>
    <p class="small muted" style="margin:0">Mira tu agenda${p.email ? ' y la disponibilidad de ' + esc(p.name || 'tu novia') : ''} y te propone huecos libres.</p>
    <div class="row"><label class="f">Cuándo<select name="days"><option value="7">Próximos 7 días</option><option value="14">Próximas 2 semanas</option><option value="30">Próximo mes</option></select></label>
      <label class="f">Franja<select name="win"><option value="tarde">Tardes (17–23 h)</option><option value="finde">Fines de semana (10–23 h)</option><option value="todo">Cualquier día (9–23 h)</option></select></label>
      <label class="f">Duración<select name="dur"><option value="60">1 hora</option><option value="120" selected>2 horas</option><option value="180">3 horas</option><option value="300">Media jornada</option></select></label></div>
    <div class="foot"><span class="grow"></span><button type="button" class="btn" data-a="close">Cerrar</button><button class="btn pri" type="submit">Buscar</button></div>
    <div id="huecosRes" class="results" aria-live="polite"></div></form>`, { kind: 'huecos' });
}
async function findHuecos(f) {
  const days = +f.elements.days.value, win = f.elements.win.value, dur = +f.elements.dur.value;
  const out = $('#huecosRes'); out.innerHTML = '<p class="empty">Buscando…</p>';
  const from = T(), to = addDays(T(), days - 1);
  if (anyOnline()) { try { await fetchRange(from, to, true); } catch (e) { /* sigue con lo que haya */ } }
  const busy = {}; const add = (d, s, e) => { (busy[d] = busy[d] || []).push([s, e]); };
  for (let i = 0; i < days; i++) { const d = addDays(from, i); for (const it of agendaOn(d)) if (it.start && it.end && !it.done) add(d, toMin(it.start), toMin(it.end)); }
  let note = '';
  const p = pj();
  if (p.email && gOnline()) {
    try {
      const r = await G.freeBusy([p.email], from, to); const c = r[p.email] || {};
      if (c.errors && c.errors.length) note = `No puedo ver la disponibilidad de ${p.name || 'tu novia'}: tiene que compartir su calendario contigo («Ver solo libre/ocupado»). Te enseño solo tus huecos.`;
      else (c.busy || []).forEach(b => {
        const s = new Date(b.start), e = new Date(b.end);
        for (let d = ds(s); d <= ds(e) && d <= to; d = addDays(d, 1)) {
          const sm = d === ds(s) ? s.getHours() * 60 + s.getMinutes() : 0; const em = d === ds(e) ? e.getHours() * 60 + e.getMinutes() : 1440;
          add(d, sm, em);
        }
      });
    } catch (e) { note = 'No he podido consultar su disponibilidad (' + gErr(e) + '). Te enseño solo tus huecos.'; }
  } else if (p.email) note = 'Conecta Google para tener en cuenta su disponibilidad. Te enseño solo tus huecos.';
  else note = 'Añade su Gmail en Ajustes → Los dos para tener en cuenta también su disponibilidad.';
  if (!$('#huecosRes')) return;
  const slots = [];
  const nowM = new Date().getHours() * 60 + new Date().getMinutes();
  for (let i = 0; i < days && slots.length < 15; i++) {
    const d = addDays(from, i); const w = wd(d); const weekend = w === 0 || w === 6;
    if (win === 'finde' && !weekend) continue;
    let ws = win === 'tarde' ? 17 * 60 : win === 'finde' ? 10 * 60 : 9 * 60; const we = 23 * 60;
    if (d === from) ws = Math.max(ws, Math.ceil((nowM + 15) / 30) * 30);
    const bs = (busy[d] || []).map(([s, e]) => [Math.max(s, ws), Math.min(e, we)]).filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]);
    let cur = ws;
    for (const [s, e] of bs) { if (s - cur >= dur) slots.push([d, cur, s]); cur = Math.max(cur, e); }
    if (we - cur >= dur) slots.push([d, cur, we]);
  }
  out.innerHTML = (note ? `<p class="small muted">${esc(note)}</p>` : '') + (slots.length ? slots.slice(0, 15).map(([d, s, e]) => `<button type="button" class="res" data-a="huecoPick" data-d="${d}" data-s="${s}" data-dur="${dur}"><em>${esc(cap(fmt(d, { weekday: 'short', day: 'numeric' })))}</em><span>${fromMin(s)}–${fromMin(e)} <span class="small muted">· ${esc(minLabel(e - s))} libres</span></span></button>`).join('') : '<p class="empty">No hay huecos con esas condiciones. Prueba con menos duración o más días.</p>');
}

async function saveForm(f) {
  const fd = new FormData(f); const g = k => String(fd.get(k) ?? '').trim();
  const c = sheetCtx || {};
  if (c.kind === 'huecos') { findHuecos(f); return; }
  if (c.kind === 'task') {
    const subs = $$('.sub', f).map(r => ({ t: r.querySelector('input[type=text]').value.trim(), d: r.querySelector('input[type=checkbox]').checked })).filter(s => s.t);
    const data = { title: g('title') || 'Sin título', project: g('project') || null, prio: +g('prio') || 0, due: g('due') || null, plan: g('plan') || null, time: g('time') || null, est: +g('est') || null, repeat: g('repeat') || null, subtasks: subs, notes: g('notes'), tags: [...new Set(String(fd.get('tags') || '').split(/[\s,]+/).map(x => x.replace(/^@/, '').trim().toLowerCase()).filter(Boolean))], status: fd.get('doing') ? 'doing' : null };
    if (data.time && !data.plan) data.plan = data.due || T();
    if (c.id) Object.assign(byId('tasks', c.id), data);
    else db.tasks.push(Object.assign({ id: uid(), created: Date.now(), done: false }, data));
  } else if (c.kind === 'event' || c.kind === 'ext') {
    const repeat = g('repeat') === 'weekly' ? 'weekly' : 'none';
    const data = { title: g('title') || 'Sin título', repeat, until: repeat === 'weekly' ? (g('until') || null) : null, date: repeat === 'none' ? (g('date') || T()) : (g('from') || (c.id && byId('events', c.id) && byId('events', c.id).date) || T()), days: fd.getAll('days').map(Number), start: g('start') || null, end: g('end') || null, allDay: !!fd.get('allDay'), place: g('place'), color: g('color') || COLORS[0], notes: g('notes') };
    if (data.start && !data.end) data.end = addMinutes(data.start, 60);
    if (!data.start) data.allDay = true;
    if (repeat === 'weekly' && !data.days.length) { toast('Elige al menos un día'); return; }
    if (data.until && data.until < data.date) { toast('La fecha «Hasta» es anterior a «Desde»'); return; }
    const target = f.elements.cal ? f.elements.cal.value : (c.kind === 'ext' ? c.ext.src + '|' + c.ext.cal : 'local');
    const ext = c.ext;
    const dropExt = async () => { await calApi(ext.src).remove(ext.cal, ext.gid); GC.events.delete(evKey(ext)); };
    if (target === 'local') {
      if (ext) { closeSheet(); await gTry(async () => { await dropExt(); db.events.push(Object.assign({ id: uid(), created: Date.now() }, data)); saveGC(); }, 'Movido a la Centralita'); commit(); return; }
      if (c.id) Object.assign(byId('events', c.id), data); else db.events.push(Object.assign({ id: uid(), created: Date.now() }, data));
    } else {
      const { src, cal } = splitTarget(target);
      const ev = Object.assign({}, data, { weekly: repeat === 'weekly' });
      if (repeat === 'weekly') ev.date = nextWeekday(data.date > T() ? data.date : T(), data.days);
      closeSheet();
      await gTry(async () => {
        if (ext && ext.src === src && ext.cal === cal) { const r = await calApi(src).update(cal, ext.gid, ev); putItem(r, src, cal); }
        else {
          const r = await calApi(src).create(cal, ev); putItem(r, src, cal);
          if (ext) await dropExt();
          if (c.kind === 'event' && c.id) db.events = db.events.filter(e => e.id !== c.id);
          if (repeat === 'weekly') GC.ranges = {};
        }
        saveGC();
      }, 'Guardado en ' + (src === 'g' ? 'Google Calendar' : 'Outlook'));
      if (c.fromNote) db.notes = db.notes.filter(n => n.id !== c.fromNote);
      commit(); return;
    }
  } else if (c.kind === 'date') {
    const data = { title: g('title'), date: g('date'), yearly: !!fd.get('yearly'), remind: +g('remind'), year: +g('year') || null, pareja: !!fd.get('pareja'), phone: g('phone') };
    let x;
    if (c.id) { x = byId('dates', c.id); Object.assign(x, data); } else { x = Object.assign({ id: uid() }, data); db.dates.push(x); }
    if (f.elements.share) {
      const want = f.elements.share.checked; const cal = pj().sharedCal;
      const ev = { title: x.title, date: x.date, allDay: true, yearly: x.yearly, notes: 'Fecha de los dos · Centralita' };
      closeSheet();
      await gTry(async () => {
        if (want && !x.gEvent) { const r = await G.cal.create(cal, ev); x.gEvent = { cal, id: r.id }; putItem(r, 'g', cal); }
        else if (want && x.gEvent) { const r = await G.cal.update(x.gEvent.cal, x.gEvent.id, ev); putItem(r, 'g', x.gEvent.cal); }
        else if (!want && x.gEvent) { await G.cal.remove(x.gEvent.cal, x.gEvent.id); x.gEvent = null; }
        saveGC();
      }, want ? 'Guardado también en vuestro calendario' : 'Guardado');
      commit(); return;
    }
  } else if (c.kind === 'link') {
    const data = { name: g('name'), url: safeUrl(g('url')) };
    if (c.id) Object.assign(byId('links', c.id), data); else db.links.push(Object.assign({ id: uid() }, data));
  } else if (c.kind === 'project') {
    const data = { name: g('name'), color: g('color') || COLORS[0] };
    if (c.id) Object.assign(proj(c.id), data); else db.projects.push(Object.assign({ id: uid(), desc: '', links: [] }, data));
  } else if (c.kind === 'desc') {
    proj(c.id).desc = String(fd.get('text') || '');
  } else if (c.kind === 'note') {
    const n = byId('notes', c.id); n.text = String(fd.get('text') || '').trim(); n.project = g('project') || null;
  } else if (c.kind === 'tpl') {
    const data = { name: g('name'), title: String(fd.get('title') || ''), project: g('project') || null, est: +g('est') || null, prio: +g('prio') || 0, subtasks: String(fd.get('subs') || '').split('\n').map(s => s.trim()).filter(Boolean) };
    if (c.id) Object.assign(byId('templates', c.id), data); else db.templates.push(Object.assign({ id: uid() }, data));
  }
  if (c.fromNote) db.notes = db.notes.filter(n => n.id !== c.fromNote);
  closeSheet(); commit(); toast('Guardado');
}
function nextWeekday(from, days) { for (let i = 0; i < 7; i++) { const d = addDays(from, i); if (days.includes(wd(d))) return d; } return from; }

/* ---------- borrar con deshacer ---------- */
const PENDING = 'centralita.gpending';
const pending = () => { try { return JSON.parse(localStorage.getItem(PENDING) || '[]'); } catch (e) { return []; } };
const addPending = x => { const p = pending(); p.push(x); localStorage.setItem(PENDING, JSON.stringify(p)); };
let undo = null;
function remove(col, id) {
  const i = db[col].findIndex(x => x.id === id); if (i < 0) return;
  const [item] = db[col].splice(i, 1);
  let extra = null;
  if (col === 'projects') {
    extra = { tasks: db.tasks.filter(t => t.project === id).map(t => t.id), notes: db.notes.filter(n => n.project === id).map(n => n.id) };
    db.tasks.forEach(t => { if (t.project === id) t.project = null; }); db.notes.forEach(n => { if (n.project === id) n.project = null; });
    if (ui.tp === id) ui.tp = null; if (ui.pid === id) location.hash = '#tareas';
  }
  if (col === 'tasks') {
    if (item.gEvent && item.gEvent.id) addPending({ t: 'event', cal: item.gEvent.cal, id: item.gEvent.id });
    if (item.gTask && item.gTask.id) addPending({ t: 'task', id: item.gTask.id });
  }
  if (col === 'dates' && item.gEvent && item.gEvent.id) addPending({ t: 'event', cal: item.gEvent.cal, id: item.gEvent.id });
  undo = { col, item, i, extra };
  commit(); toast('Eliminado', 'Deshacer', doUndo);
}
function doUndo() {
  if (!undo) return;
  db[undo.col].splice(undo.i, 0, undo.item);
  if (undo.extra) { undo.extra.tasks.forEach(tid => { const t = byId('tasks', tid); if (t) t.project = undo.item.id; }); undo.extra.notes.forEach(nid => { const n = byId('notes', nid); if (n) n.project = undo.item.id; }); }
  if (undo.col === 'tasks') { undo.item.gEvent = null; undo.item.gTask = null; }
  if (undo.col === 'dates') undo.item.gEvent = null;
  undo = null; commit(); hideToast();
}
let toastT = null, toastFn = null;
function toast(msg, action, fn) {
  const el = $('#toast'); toastFn = fn || null;
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button data-a="toastAct">${esc(action)}</button>` : ''}`;
  el.hidden = false; clearTimeout(toastT); toastT = setTimeout(hideToast, action ? 6000 : 2400);
}
function hideToast() { $('#toast').hidden = true; toastFn = null; }

/* ---------- acciones de tareas ---------- */
function completeTask(t, quiet) {
  t.done = !t.done; t.doneAt = t.done ? T() : null;
  if (t.done && t.repeat) {
    const step = d => t.repeat === 'daily' ? addDays(d, 1) : t.repeat === 'weekly' ? addDays(d, 7) : (() => { const x = fromDs(d); return ds(new Date(x.getFullYear(), x.getMonth() + 1, x.getDate())); })();
    const n = Object.assign({}, t, { id: uid(), created: Date.now(), done: false, doneAt: null, gEvent: null, gTask: null, subtasks: (t.subtasks || []).map(s => ({ t: s.t, d: false })) });
    if (t.due) n.due = step(t.due); if (t.plan) n.plan = step(t.plan); if (!t.due && !t.plan) n.plan = step(T());
    db.tasks.push(n); t.repeat = null;
    if (!quiet) toast('Hecha. La siguiente: ' + dueLabel(n.plan || n.due));
  } else if (t.done && !quiet) toast('¡Hecha!');
}
function toggleTask(id) { const t = byId('tasks', id); if (!t) return; completeTask(t); commit(); }

/* ---------- captura ---------- */
function describe(p) {
  const bits = [];
  const k = { task: 'Tarea', event: 'Evento', note: 'Nota', date: 'Fecha importante' }[p.kind];
  bits.push(`<span class="pill k">${k}</span>`);
  if (p.kind !== 'note') {
    if (p.date) bits.push(`<span class="pill">${p.kind === 'task' ? 'vence ' : ''}${esc(fmt(p.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</span>`);
    if (p.time) bits.push(`<span class="pill">${esc(p.time)}${p.end ? '–' + esc(p.end) : ''}</span>`);
    if (p.kind === 'event' && targetCal()) { const c = writableTargets().find(x => x.v === targetCal()); if (c) bits.push(`<span class="pill">en ${esc(c.name)}</span>`); }
    if (p.minutes && p.kind === 'task') bits.push(`<span class="pill">${esc(minLabel(p.minutes))}</span>`);
    if (p.prio === 2) bits.push('<span class="pill" style="color:var(--danger)">urgente</span>'); else if (p.prio === 1) bits.push('<span class="pill">importante</span>');
    if (p.projectName) bits.push(`<span class="pill">${p.project ? '' : 'nuevo proyecto: '}${esc(p.projectName)}</span>`);
    (p.tags || []).forEach(g => bits.push(`<span class="pill">@${esc(g)}</span>`));
    if (p.yearly) bits.push('<span class="pill">cada año</span>');
  }
  bits.push(`<span class="md">${md1(p.title || '…')}</span>`);
  return bits.join('');
}
function preview() {
  const el = $('#preview'), c = $('#cap'); if (!el || !c) return;
  const v = c.value.trim();
  el.innerHTML = v ? describe(parse(v, new Date(), db.projects)) : '';
  MD.typeset(el);
}
async function addFromText(text) {
  const p = parse(text, new Date(), db.projects);
  if (!p.title) return;
  if (p.projectName && !p.project) { const np = { id: uid(), name: p.projectName, color: COLORS[db.projects.length % COLORS.length], desc: '', links: [] }; db.projects.push(np); p.project = np.id; }
  if (p.kind === 'note') { db.notes.push({ id: uid(), text: cap(p.title), created: Date.now(), project: p.project || null }); commit(); toast('Añadido a la bandeja'); return; }
  if (p.kind === 'event') {
    const ev = { title: p.title, date: p.date, start: p.time, end: p.end, allDay: !p.time, repeat: 'none', days: [], color: p.project ? proj(p.project).color : COLORS[0], place: '', notes: '' };
    const t = targetCal();
    if (t && srcOnline(splitTarget(t).src)) { const { src, cal } = splitTarget(t); await gTry(async () => { const r = await calApi(src).create(cal, ev); putItem(r, src, cal); saveGC(); }, 'Añadido a ' + (src === 'g' ? 'Google Calendar' : 'Outlook'), () => { db.events.push(Object.assign({ id: uid(), created: Date.now() }, ev)); }); commit(); return; }
    db.events.push(Object.assign({ id: uid(), created: Date.now() }, ev)); commit(); toast(t ? 'Añadido (sin conexión: se guarda solo aquí)' : 'Añadido a la agenda'); return;
  }
  if (p.kind === 'date') db.dates.push({ id: uid(), title: p.title, date: p.date, yearly: p.yearly, remind: 7, year: p._year || null });
  else db.tasks.push({ id: uid(), created: Date.now(), done: false, title: p.title, due: p.date, plan: null, time: null, est: p.minutes, prio: p.prio, project: p.project, repeat: null, subtasks: [], notes: '', tags: p.tags || [] });
  commit(); toast('Añadido a ' + (p.kind === 'date' ? 'fechas importantes' : 'tareas'));
}

/* ---------- búsqueda y comandos ---------- */
let cmdList = [];
function commands() {
  const go = h => () => { closeSheet(); location.hash = h; };
  return [
    ['Nueva tarea', () => editTask(null, {})], ['Nuevo evento', () => editEvent(null, { date: T() })], ['Nueva fecha importante', () => editDate(null)],
    ['Nuevo horario fijo', () => editEvent(null, { repeat: 'weekly', days: [wd(T())] })], ['Nueva nota', go('#notas')], ['Nuevo proyecto', () => editProject(null)],
    ['Buscar un hueco juntos', () => huecosSheet()], ['Planificar mi día', () => openPlan(1)], ['Organizar hoy en mi agenda', () => openPlan(3)], ['Revisión semanal', () => openReview()], ['Modo enfoque', () => focusChooser()], ['Nueva lista', () => editList(null)], ['Cerrar el día', () => openClose()], ['Modo escritorio', () => { closeSheet(); location.hash = '#escritorio'; }], ['Nuevo alumno', () => editStudent(null)], ['Nueva candidatura', () => editApp(null)], ['Nueva rutina', () => { closeSheet(); location.hash = '#habitos'; }], ...db.students.filter(s => !s.archived).map(s => ['Registrar clase con ' + s.name, () => editLesson(s.id, null)]),
    ...VIEWS.map(([id, n]) => ['Ir a ' + n, go('#' + id)]), ['Ir a Ajustes', go('#ajustes')],
    ['Tema oscuro', () => { db.settings.theme = 'dark'; applySettings(); commit(); closeSheet(); }], ['Tema claro', () => { db.settings.theme = 'light'; applySettings(); commit(); closeSheet(); }],
    ['Sincronizar', () => { closeSheet(); syncAll(true); }], ['Descargar copia de seguridad', () => { closeSheet(); exportData(); }],
    ...db.templates.map(t => ['Plantilla: ' + t.name, () => useTpl(t.id)]),
    ...db.projects.map(p => ['Proyecto: ' + p.name, go('#p-' + p.id)])
  ];
}
function openSearch() {
  openSheet(`<h2>Buscar o hacer algo</h2><input id="q" placeholder="«nueva tarea», «tfg», «ir a agenda», un correo…" autofocus autocomplete="off" style="height:46px;border:1px solid var(--line);border-radius:11px;padding:0 12px;font-size:16px;background:var(--bg);color:var(--ink);width:100%">
    <div class="results" id="results"></div><div class="foot"><span class="grow small muted">Ctrl + K desde cualquier sitio</span><button class="btn" data-a="close">Cerrar</button></div>`);
  sheet.classList.add('search'); runSearch('');
}
function runSearch(q) {
  const nq = norm(q.trim()); const out = [];
  const all = commands();
  cmdList = nq ? all.filter(([n]) => norm(n).includes(nq)).slice(0, 6) : all.slice(0, 7);
  cmdList.forEach((c, i) => out.push(['Acción', c[0], 'cmd', String(i)]));
  if (nq) {
    const m = s => norm(s).includes(nq);
    db.tasks.filter(t => m(t.title) || m(t.notes) || (t.subtasks || []).some(s => m(s.t)) || (t.tags || []).some(g => m('@' + g))).slice(0, 8).forEach(t => out.push([t.done ? 'Hecha' : 'Tarea', t.title, 'editTask', t.id]));
    db.events.filter(e => m(e.title) || m(e.place)).slice(0, 6).forEach(e => out.push(['Evento', e.title + (e.date && e.repeat !== 'weekly' ? ' · ' + fmt(e.date, { day: 'numeric', month: 'short' }) : ''), 'editEvent', e.id]));
    [...GC.events.values()].filter(e => !e.taskId && (m(e.title) || m(e.place))).slice(0, 6).forEach(e => out.push([e.src === 'g' ? 'Google' : 'Outlook', e.title + ' · ' + fmt(e.date, { day: 'numeric', month: 'short' }), 'editExt', evKey(e)]));
    db.dates.filter(x => m(x.title)).slice(0, 5).forEach(x => out.push(['Fecha', x.title, 'editDate', x.id]));
    db.notes.filter(n => m(n.text)).slice(0, 5).forEach(n => out.push(['Nota', n.text.slice(0, 80), 'noteEdit', n.id]));
    GC.mail.filter(x => m(x.subject) || m(x.from)).slice(0, 5).forEach(x => out.push(['Correo', x.from + ': ' + x.subject, 'mailOpen', mailKey(x)]));
    db.links.filter(l => m(l.name) || m(l.url)).slice(0, 5).forEach(l => out.push(['Web', l.name, 'openLink', l.id]));
  }
  $('#results').innerHTML = out.map(([k, t, a, id]) => `<button class="res" data-a="${a}" data-id="${esc(id)}"><em>${k}</em><span>${esc(t)}</span></button>`).join('') || (q ? '<p class="empty">Sin resultados.</p>' : '');
}

/* ---------- copia de seguridad ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `centralita-${T()}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.tasks) || !d.settings) throw 0;
      const keep = { google: gs(), ms: ms() }; db = upgrade(d);
      if (keep.google.clientId && !gs().clientId) db.settings.google = keep.google;
      if (keep.ms.clientId && !ms().clientId) db.settings.ms = keep.ms;
      applySettings(); commit(); toast('Copia restaurada');
    } catch (e) { toast('Ese archivo no es una copia válida'); }
  };
  r.readAsText(file);
}

/* ---------- sincronización ---------- */
let syncing = false, syncQueued = false, pushT = null;
function schedulePush() { if (!gOnline()) return; clearTimeout(pushT); pushT = setTimeout(() => syncAll(false, true), 4000); }
function gErr(e) {
  if (e && e.code === 'auth') return 'La sesión ha caducado';
  if (e && e.code === 'offline') return 'Sin conexión';
  if (e && e.code === 403) return 'Permiso denegado. Revisa que las APIs estén activadas (mira la guía).';
  return (e && (e.msg || e.code)) ? String(e.msg || e.code) : 'Error';
}
async function gTry(fn, okMsg, fallback) {
  try { await fn(); if (okMsg) toast(okMsg); return true; }
  catch (e) { if (fallback) fallback(); toast(gErr(e) + (fallback ? ' · guardado solo aquí' : '')); if (e && e.code === 'auth') render(); return false; }
}
function merge(a, b) {
  const out = upgrade(a);
  const tomb = Object.assign({}, b.tomb || {});
  for (const [k, v] of Object.entries(a.tomb || {})) tomb[k] = Math.max(tomb[k] || 0, v);
  for (const col of COLS) {
    const m = new Map();
    (b[col] || []).forEach(x => m.set(x.id, x));
    (a[col] || []).forEach(x => { const y = m.get(x.id); if (!y || (x.u || 0) >= (y.u || 0)) m.set(x.id, x); });
    const order = new Map((a[col] || []).map((x, i) => [x.id, i]));
    out[col] = [...m.values()].filter(x => !(tomb[x.id] && tomb[x.id] >= (x.u || 0)))
      .sort((x, y) => (x.ord ?? order.get(x.id) ?? 1e9) - (y.ord ?? order.get(y.id) ?? 1e9));
  }
  if (b.settings && (b.settings.u || 0) > (a.settings.u || 0)) out.settings = upgrade({ settings: b.settings }).settings;
  const cut = Date.now() - 90 * 864e5;
  for (const k of Object.keys(tomb)) if (tomb[k] < cut) delete tomb[k];
  out.tomb = tomb;
  return out;
}
async function refreshCalendars() {
  const list = await G.cal.list();
  const old = new Map(gs().cals.map(c => [c.id, c]));
  gs().cals = list.map(c => Object.assign(c, { on: old.has(c.id) ? old.get(c.id).on !== false : !/holiday|festivos|#contacts|addressbook/i.test(c.id) }));
}
async function refreshMsCalendars(a) {
  const list = await msApi(a.id).cal.list();
  const old = new Map((a.cals || []).map(c => [c.id, c]));
  a.cals = list.map(c => Object.assign(c, { on: old.has(c.id) ? old.get(c.id).on !== false : !/festiv|holiday|cumpleaños|birthday/i.test(c.name) }));
}
async function pushBlocks() {
  const g = gs();
  const t0 = targetCal(); const target = t0 && splitTarget(t0).src === 'g' ? splitTarget(t0).cal : (gs().cals.find(c => c.primary && c.writable) || {}).id;
  for (const x of pending().filter(x => x.t === 'event')) await G.cal.remove(x.cal, x.id);
  localStorage.setItem(PENDING, JSON.stringify(pending().filter(x => x.t !== 'event')));
  if (!g.blocks || !target) return;
  for (const t of db.tasks) {
    const want = !!(t.plan && t.time && !t.done);
    const sig = want ? [t.title, t.plan, t.time, t.est || 60, t.notes || ''].join('|') : '';
    if (want && (!t.gEvent || !t.gEvent.id || t.gEvent.sig !== sig)) {
      const ev = { title: t.title, date: t.plan, start: t.time, end: addMinutes(t.time, t.est || 60), notes: (t.notes ? t.notes + '\n\n' : '') + 'Bloque de trabajo de la Centralita', taskId: t.id };
      if (t.gEvent && t.gEvent.id) {
        try { await G.cal.update(t.gEvent.cal, t.gEvent.id, ev); t.gEvent = Object.assign({}, t.gEvent, { sig }); continue; }
        catch (e) { if (e.code !== 404 && e.code !== 410) throw e; }
      }
      const r = await G.cal.create(target, ev); t.gEvent = { cal: target, id: r.id, sig };
    } else if (!want && t.gEvent && t.gEvent.id) {
      await G.cal.remove(t.gEvent.cal, t.gEvent.id); t.gEvent = null;
    }
  }
}
async function mirrorTasks() {
  const g = gs();
  if (!g.tasksMirror) return;
  if (!g.tasksList) g.tasksList = await G.tasks.ensureList();
  let remote;
  try { remote = await G.tasks.all(g.tasksList); }
  catch (e) { if (e.code !== 404) throw e; g.tasksList = await G.tasks.ensureList(); remote = await G.tasks.all(g.tasksList); }
  for (const x of pending().filter(x => x.t === 'task')) await G.tasks.remove(g.tasksList, x.id);
  localStorage.setItem(PENDING, JSON.stringify(pending().filter(x => x.t !== 'task')));
  const byG = new Map(remote.map(r => [r.id, r]));
  const list = db.tasks.slice();
  for (const t of list) {
    const date = t.due || t.plan;
    if (t.gTask && t.gTask.id) {
      const r = byG.get(t.gTask.id);
      if (!r || r.deleted) { t.gTask = { id: null, off: true }; continue; }
      if (r.status === 'completed' && !t.done) completeTask(t, true);
      const sig = [t.title, date || '', t.done ? 1 : 0].join('|');
      if (sig !== t.gTask.sig) { await G.tasks.update(g.tasksList, t.gTask.id, { title: t.title, due: date ? date + 'T00:00:00.000Z' : null, status: t.done ? 'completed' : 'needsAction' }); t.gTask = Object.assign({}, t.gTask, { sig }); }
    } else if (!t.gTask && !t.done && date) {
      const r = await G.tasks.create(g.tasksList, { title: t.title, due: date + 'T00:00:00.000Z', notes: t.notes || '' });
      t.gTask = { id: r.id, sig: [t.title, date, 0].join('|') };
    }
  }
  for (const t of db.tasks) if (!list.includes(t) && !t.done && (t.due || t.plan) && !t.gTask) {
    const date = t.due || t.plan; const r = await G.tasks.create(g.tasksList, { title: t.title, due: date + 'T00:00:00.000Z' }); t.gTask = { id: r.id, sig: [t.title, date, 0].join('|') };
  }
}
const GQ = { unread: 'in:inbox is:unread', all: 'in:inbox', starred: 'is:starred' };
async function refreshMail(force) {
  if (!force && Date.now() - GC.mailAt < 90000) return;
  const k = db.settings.mailKind || 'unread';
  const jobs = [];
  if (gOnline() && gs().mail) jobs.push(G.gmail.inbox(GQ[k], 25).then(l => l.map(m => Object.assign(m, { src: 'g' }))));
  for (const a of msLive()) if (a.mail !== false) jobs.push(msApi(a.id).mail.inbox(k, 25).catch(e => { GC.msErr[a.id] = gErr(e); return []; }));
  if (!jobs.length) return;
  const res = await Promise.all(jobs);
  GC.mail = res.flat().sort((a, b) => b.date - a.date); GC.mailAt = Date.now(); saveGC();
}
async function fetchRange(from, to, force) {
  if (!anyOnline()) return;
  const key = from + '|' + to;
  if (!force && GC.ranges[key] && Date.now() - GC.ranges[key] < 5 * 60000) return;
  GC.ranges[key] = Date.now();
  const jobs = [];
  if (gOnline()) gs().cals.filter(c => c.on !== false).forEach(c => jobs.push(G.cal.events(c, from, to).then(evs => ({ src: 'g', c, evs }))));
  for (const a of msLive()) (a.cals || []).filter(c => c.on !== false).forEach(c => jobs.push(msApi(a.id).cal.events(c, from, to).then(evs => ({ src: 'ms:' + a.id, c, evs })).catch(e => { GC.msErr[a.id] = gErr(e); return null; })));
  try {
    const res = (await Promise.all(jobs)).filter(Boolean);
    for (const { src, c, evs } of res) {
      for (const [k, e] of GC.events) if (e.src === src && e.cal === c.id && e.date <= to && (e.endDate || e.date) >= from) GC.events.delete(k);
      evs.forEach(e => { e.src = src; GC.events.set(evKey(e), e); });
    }
    const cut = addDays(T(), -60);
    for (const [k, e] of GC.events) if ((e.endDate || e.date) < cut) GC.events.delete(k);
    saveGC(); if (sheet.hidden) render();
  } catch (e) { delete GC.ranges[key]; if (e.code === 'auth') render(); }
}
function ensureVisibleRange() { if (!anyOnline()) return; const [a, b] = visibleRange(); fetchRange(a, b); }

async function syncAll(manual, light) {
  if (syncing) { syncQueued = true; return; }
  const gOk = gOnline(); const accs = msLive();
  if (!gOk && !accs.length) {
    if (manual) { if (gConnected() && !G.valid()) G.signIn({ clientId: gs().clientId, hint: gs().email }); else location.hash = '#ajustes'; }
    return;
  }
  syncing = true; GC.status = 'busy'; GC.err = ''; if (manual) toast('Sincronizando…');
  try {
    if (gOk) {
      const f = await G.drive.find();
      if (f) { const remote = await G.drive.read(f.id); if (remote && remote.settings) { db = merge(db, remote); rebuildSnap(); persist(); applySettings(); } }
      if (!light) await refreshCalendars();
      await pushBlocks();
      await mirrorTasks();
      save(true); persist();
      if (f) await G.drive.write(f.id, db); else await G.drive.create(db);
    }
    for (const a of accs) { try { if (!light) await refreshMsCalendars(a); delete GC.msErr[a.id]; } catch (e) { GC.msErr[a.id] = gErr(e); } }
    if (!gOk) save(true);
    if (!light) GC.ranges = {};
    await refreshMail(!light);
    GC.lastSync = Date.now(); saveGC();
    if (manual) toast('Sincronizado');
  } catch (e) {
    GC.err = gErr(e); if (manual || e.code !== 'offline') toast(GC.err);
  } finally {
    syncing = false; GC.status = '';
    if (sheet.hidden) render();
    if (syncQueued) { syncQueued = false; setTimeout(() => syncAll(false, true), 800); }
  }
}
async function afterConnect() {
  try {
    const p = await G.gmail.profile().catch(() => null);
    if (p && p.emailAddress) gs().email = p.emailAddress;
    if (!gs().email) gs().email = 'tu cuenta de Google';
    await refreshCalendars();
    save(); render();
  } catch (e) { toast(gErr(e)); }
  syncAll(true);
}
async function afterMsConnect(acc) {
  let a = msAcc(acc.id);
  if (!a) { a = { id: acc.id, email: acc.email, name: acc.name, cals: [], mail: true }; ms().accounts.push(a); }
  else { a.email = acc.email || a.email; a.name = acc.name || a.name; }
  try { await refreshMsCalendars(a); delete GC.msErr[a.id]; } catch (e) { GC.msErr[a.id] = gErr(e); }
  save(); render(); toast('Cuenta de Microsoft conectada: ' + (a.email || a.name));
  syncAll(false);
}
async function importTodo(accId) {
  const a = msAcc(accId); if (!a) return;
  toast('Importando tareas de To Do…');
  try {
    const list = await msApi(accId).todo.open();
    let n = 0;
    for (const t of list) {
      if (db.tasks.some(x => x.msTodo === t.id)) continue;
      db.tasks.push({ id: uid(), created: Date.now(), done: false, title: t.title, due: t.due, plan: null, time: null, est: null, prio: t.prio, project: null, repeat: null, subtasks: [], notes: (t.notes ? t.notes + '\n\n' : '') + '(De To Do: ' + t.list + ')', msTodo: t.id });
      n++;
    }
    commit(); toast(n === 1 ? '1 tarea importada de To Do' : n ? `${n} tareas importadas de To Do` : 'No hay tareas nuevas en To Do');
  } catch (e) { toast(gErr(e)); }
}

/* ---------- ajustes visuales ---------- */
function applySettings() {
  const s = db.settings, r = document.documentElement;
  r.dataset.theme = s.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : s.theme;
  r.style.setProperty('--accent', s.accent); r.dataset.density = s.density;
  const m = $('meta[name=theme-color]'); if (m) m.content = r.dataset.theme === 'dark' ? '#0b0e13' : '#151a2b';
}
const move = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return false; [arr[i], arr[j]] = [arr[j], arr[i]]; return true; };
const reord = arr => arr.forEach((x, i) => { x.ord = i; });
function toggleMdCheck(text, n) {
  let k = -1;
  return text.replace(/^(\s*[-*]\s+\[)( |x|X)(\])/gm, (m, a, b, c) => { k++; return k === n ? a + (b === ' ' ? 'x' : ' ') + c : m; });
}
function addSubRow() { $('#subs').insertAdjacentHTML('beforeend', subRow(null)); const ins = $$('#subs .subtxt'); ins[ins.length - 1].focus(); }

/* =========================================================
   ETAPA 4 · que te organice casi solo
   ========================================================= */
const PLUS_FORMS = new Set(['habitAdd', 'habit', 'liAdd', 'listNew', 'listEdit', 'work', 'pl2add']);
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const W = () => db.settings.work;
const allTags = () => { const m = new Map(); db.tasks.filter(t => !t.done).forEach(t => (t.tags || []).forEach(g => m.set(g, (m.get(g) || 0) + 1))); return [...m].sort((a, b) => b[1] - a[1]); };

/* ---------- planificador ---------- */
function freeSlots(d) {
  let ws = toMin(W().start), we = toMin(W().end);
  if (d === T()) ws = Math.max(ws, Math.ceil((nowMin() + 5) / 15) * 15);
  const busy = agendaOn(d).filter(i => i.start && i.end && !i.done).map(i => [toMin(i.start), toMin(i.end)]).sort((a, b) => a[0] - b[0]);
  const out = []; let cur = ws;
  for (const [s, e] of busy) { if (s > cur) out.push([cur, Math.min(s, we)]); cur = Math.max(cur, e); if (cur >= we) break; }
  if (we > cur) out.push([cur, we]);
  return out.filter(([s, e]) => e - s >= 15);
}
const freeMinutes = d => freeSlots(d).reduce((a, [s, e]) => a + e - s, 0);
function planCandidates(d) {
  const lim = addDays(d, 3);
  return db.tasks.filter(t => !t.done && !t.time && (t.plan === d || isToday(t) || (t.due && t.due <= lim))).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (b.prio || 0) - (a.prio || 0));
}
function autoPlan(d, tasks) {
  const slots = freeSlots(d).map(x => [...x]); const gap = +W().gap || 10; const out = [];
  for (const t of tasks) {
    const dur = estReal(t); const s = slots.find(([a, b]) => b - a >= dur);
    if (!s) continue;
    out.push({ t, start: s[0], end: s[0] + dur }); s[0] += dur + gap;
  }
  return out;
}

/* ---------- planificar el día (3 pasos) ---------- */
let planState = null;
function openPlan(step) { planState = { step: step || 1, picks: null, prop: null }; if (step === 3) planState.picks = new Set(db.tasks.filter(t => !t.done && !t.time && t.plan === T()).map(t => t.id)); renderPlan(); }
function renderPlan() {
  const s = planState; const t0 = T();
  const steps = ['Lo atrasado', 'Qué haces hoy', 'Colocarlo en tu día'];
  const head = `<h2>${ic('plan', 18)} Planifica tu día</h2><div class="steps">${steps.map((n, i) => `<span class="${s.step === i + 1 ? 'on' : s.step > i + 1 ? 'done' : ''}">${i + 1}. ${n}</span>`).join('')}</div>`;
  let body = '', foot = '';
  if (s.step === 1) {
    const od = db.tasks.filter(t => isOverdue(t)).sort(taskSort);
    body = od.length ? `<p class="small muted" style="margin:0">Decide qué hacer con lo que se quedó atrás.</p><div class="plist">${od.map(t => `<div class="prow2"><span class="grow">${md1(t.title)}<span class="small muted"> · ${esc(t.due ? 'vencía ' + dueLabel(t.due) : 'era para ' + dueLabel(t.plan))}</span></span>
      <div class="acts"><button class="btn sm" data-a="pl1" data-id="${esc(t.id)}" data-v="hoy">Hoy</button><button class="btn sm" data-a="pl1" data-id="${esc(t.id)}" data-v="man">Mañana</button><button class="btn sm" data-a="pl1" data-id="${esc(t.id)}" data-v="sin">Sin fecha</button><button class="btn sm" data-a="pl1" data-id="${esc(t.id)}" data-v="hecha">${ic('check', 14)}Hecha</button></div></div>`).join('')}</div>` : '<p class="empty">Nada atrasado. Muy bien.</p>';
    foot = `<button class="btn pri" data-a="plNext">Siguiente</button>`;
  } else if (s.step === 2) {
    const cands = planCandidates(t0);
    if (!s.picks) s.picks = new Set(cands.filter(t => t.plan === t0 || (t.due && t.due <= t0)).map(t => t.id));
    const picked = cands.filter(t => s.picks.has(t.id)); const mins = picked.reduce((a, t) => a + estReal(t), 0); const free = freeMinutes(t0);
    body = `<p class="small muted" style="margin:0">Marca lo que vas a hacer hoy. Las tareas sin duración cuentan como 1 h.</p>
      <div class="plist">${cands.map(t => `<label class="prow2 check"><input type="checkbox" data-ch="plPick" data-id="${esc(t.id)}" ${s.picks.has(t.id) ? 'checked' : ''}><span class="grow">${md1(t.title)}<span class="small muted"> · ${esc([t.due ? 'vence ' + dueLabel(t.due) : '', minLabel(t.est || 60), t.prio === 2 ? 'urgente' : ''].filter(Boolean).join(' · '))}</span></span></label>`).join('') || '<p class="empty">No hay tareas pendientes para estos días.</p>'}</div>
      <form class="inline-add" data-f="pl2add"><input name="t" placeholder="Añadir otra tarea para hoy (p. ej. «repasar apuntes 45 min»)" aria-label="Añadir tarea para hoy"></form>
      <div class="meter ${mins > free ? 'over' : ''}"><span>Has elegido <b>${esc(minLabel(mins))}</b> · tienes <b>${esc(minLabel(free))}</b> libres hoy</span>${bar(Math.min(mins, free), free || 1, mins > free ? 'var(--danger)' : 'var(--accent)')}</div>
      ${mins > free ? '<p class="small" style="margin:0;color:var(--danger)">Es más de lo que cabe. Quita algo o déjalo para mañana.</p>' : ''}`;
    foot = `<button class="btn" data-a="plBack">Atrás</button><button class="btn pri" data-a="plNext">Siguiente</button>`;
  } else {
    const chosen = db.tasks.filter(t => s.picks && s.picks.has(t.id) && !t.done && !t.time).sort((a, b) => (b.prio || 0) - (a.prio || 0) || (a.due || '9999').localeCompare(b.due || '9999'));
    s.prop = autoPlan(t0, chosen);
    const left = chosen.filter(t => !s.prop.some(p => p.t === t));
    body = `${calib(undefined) !== 1 ? `<p class="small" style="margin:0">${ic('reloj', 13)} Duraciones ajustadas a tu ritmo real (×${String(calib(undefined)).replace('.', ',')}).</p>` : ''}<p class="small muted" style="margin:0">Así encajan en tus huecos libres (entre las ${esc(W().start)} y las ${esc(W().end)}). Quita las que no quieras colocar.</p>
      <div class="plist">${s.prop.map((p, i) => `<label class="prow2 check"><input type="checkbox" data-pl3="${i}" checked><b class="ptime">${fromMin(p.start)}–${fromMin(p.end)}</b><span class="grow">${md1(p.t.title)}</span></label>`).join('') || '<p class="empty">No hay huecos libres suficientes hoy.</p>'}</div>
      ${left.length ? `<p class="small muted" style="margin:0">No caben: ${left.map(t => md1(t.title)).join(', ')}. Se quedan en tu lista de hoy.</p>` : ''}`;
    foot = `<button class="btn" data-a="plBack">Atrás</button><button class="btn" data-a="plDone">Terminar sin horas</button><button class="btn pri" data-a="plApply">Colocar en mi agenda</button>`;
  }
  openSheet(`${head}${body}<div class="foot"><span class="grow"></span>${foot}</div>`, { kind: 'plan' });
}
function plFinish(msg) { db.settings.lastPlan = T(); planState = null; closeSheet(); commit(); toast(msg || 'Día planificado'); }

/* ---------- revisión semanal ---------- */
let revState = null;
function openReview() { revState = { step: 1 }; renderReview(); }
function focusRange(from, to) {
  const out = { total: 0, proj: {}, task: {} };
  db.focus.filter(f => f.id >= from && f.id <= to).forEach(f => { out.total += f.total || 0; Object.entries(f.m || {}).forEach(([k, v]) => { out.task[k] = (out.task[k] || 0) + v; const t = byId('tasks', k); const p = t && t.project ? t.project : '_'; out.proj[p] = (out.proj[p] || 0) + v; }); });
  return out;
}
function renderReview() {
  const s = revState; const t0 = T(); const from = addDays(t0, -6);
  const steps = ['Tu semana', 'Bandeja', 'Sin fecha', 'La que viene'];
  const head = `<h2>${ic('repe', 18)} Revisión semanal</h2><div class="steps">${steps.map((n, i) => `<span class="${s.step === i + 1 ? 'on' : s.step > i + 1 ? 'done' : ''}">${i + 1}. ${n}</span>`).join('')}</div>`;
  let body = '';
  if (s.step === 1) {
    const done = db.tasks.filter(t => t.done && t.doneAt && t.doneAt >= from);
    const fr = focusRange(from, t0); const maxP = Math.max(1, ...Object.values(fr.proj));
    const hs = db.habits.map(h => { let sch = 0, ok = 0; for (let i = 0; i < 7; i++) { const d = addDays(from, i); if ((h.days || [0, 1, 2, 3, 4, 5, 6]).includes(wd(d))) { sch++; if (h.log && h.log[d]) ok++; } } return { h, sch, ok }; });
    body = `<div class="statrow"><div class="stat"><b>${done.length}</b><span>tareas hechas</span></div><div class="stat"><b>${esc(minLabel(fr.total || 0))}</b><span>de enfoque</span></div><div class="stat"><b>${db.notes.length}</b><span>ideas en la bandeja</span></div></div>
      ${Object.keys(fr.proj).length ? `<div class="sec">Tiempo por proyecto</div>${Object.entries(fr.proj).sort((a, b) => b[1] - a[1]).map(([pid, m]) => { const p = proj(pid); return `<div class="hbar"><span>${esc(p ? p.name : 'Sin proyecto')}</span>${bar(m, maxP, p ? p.color : 'var(--faint)')}<em>${esc(minLabel(m))}</em></div>`; }).join('')}` : '<p class="small muted" style="margin:0">Esta semana no has usado el modo enfoque. Pruébalo: registra cuánto le dedicas a cada cosa.</p>'}
      ${hs.length ? `<div class="sec">Hábitos</div>${hs.map(x => `<div class="hbar"><span>${esc(x.h.title)}</span>${bar(x.ok, x.sch || 1, x.h.color || 'var(--accent)')}<em>${x.ok}/${x.sch}</em></div>`).join('')}` : ''}
      ${done.length ? `<div class="sec">Lo que has terminado</div><ul class="donelist">${done.slice(0, 10).map(t => `<li>${md1(t.title)}</li>`).join('')}</ul>` : ''}`;
  } else if (s.step === 2) {
    body = db.notes.length ? `<p class="small muted" style="margin:0">Vacía la bandeja: convierte cada idea en tarea o bórrala.</p><div class="plist">${db.notes.slice().reverse().map(n => `<div class="prow2"><span class="grow md small">${MD.render(n.text.length > 140 ? n.text.slice(0, 140) + '…' : n.text)}</span><div class="acts"><button class="btn sm" data-a="rvNoteTask" data-id="${esc(n.id)}">→ Tarea</button><button class="btn sm danger" data-a="rvNoteDel" data-id="${esc(n.id)}">Borrar</button></div></div>`).join('')}</div>` : '<p class="empty">La bandeja está vacía.</p>';
  } else if (s.step === 3) {
    const sin = db.tasks.filter(t => !t.done && !t.plan && !t.due);
    body = sin.length ? `<p class="small muted" style="margin:0">Dale un día a lo que no tiene fecha (o déjalo para algún día).</p><div class="plist">${sin.map(t => `<div class="prow2"><span class="grow">${md1(t.title)}</span><div class="acts">${[['Mañana', addDays(t0, 1)], ['Esta semana', nextWeekday(addDays(t0, 1), [5])], ['Próxima semana', addDays(mondayOf(t0), 7)]].map(([n, d]) => `<button class="btn sm" data-a="rvPlan" data-id="${esc(t.id)}" data-d="${d}">${n}</button>`).join('')}</div></div>`).join('')}</div>` : '<p class="empty">Todo tiene fecha.</p>';
  } else {
    let rows = '';
    for (let i = 1; i <= 7; i++) {
      const d = addDays(t0, i); const a = agendaOn(d); const due = db.tasks.filter(t => !t.done && (t.due === d || t.plan === d)); const st = db.dates.filter(x => nextOcc(x) === d);
      rows += `<div class="prow2"><b class="ptime" style="text-transform:capitalize">${esc(fmt(d, { weekday: 'short', day: 'numeric' }))}</b><span class="grow small">${[...st.map(x => '★ ' + esc(x.title)), ...a.slice(0, 3).map(x => esc((x.start ? x.start + ' ' : '') + x.title)), due.length ? `${due.length} tareas` : ''].filter(Boolean).join(' · ') || '<span class="muted">libre</span>'}</span><span class="small muted">${esc(minLabel(freeMinutes(d)))} libres</span></div>`;
    }
    let free = 0, need = 0; for (let i = 1; i <= 7; i++) free += freeMinutes(addDays(t0, i));
    db.tasks.filter(t => !t.done && ((t.plan && t.plan > t0 && t.plan <= addDays(t0, 7)) || (t.due && t.due > t0 && t.due <= addDays(t0, 7)))).forEach(t => { need += estReal(t); });
    const over = need > free;
    body = `<div class="meter ${over ? 'over' : ''}"><span>Comprometido: <b>${esc(minLabel(need))}</b> · Libre en tu jornada: <b>${esc(minLabel(free))}</b></span>${bar(Math.min(need, free), free || 1, over ? 'var(--danger)' : 'var(--accent)')}</div>
      <p class="small" style="margin:0">${over ? `Te faltan ${esc(minLabel(need - free))}. Antes de empezar, decide qué aplazas o recortas.` : 'Cabe todo, con margen. Protege algún rato de descanso.'}</p>
      <p class="small muted" style="margin:0">Un vistazo a los próximos siete días.</p><div class="plist">${rows}</div>`;
  }
  const foot = `${s.step > 1 ? '<button class="btn" data-a="rvBack">Atrás</button>' : ''}${s.step < 4 ? '<button class="btn pri" data-a="rvNext">Siguiente</button>' : '<button class="btn pri" data-a="rvDone">Terminar revisión</button>'}`;
  openSheet(`${head}${body}<div class="foot"><span class="grow"></span>${foot}</div>`, { kind: 'review' });
}

/* ---------- modo enfoque ---------- */
const FKEY = 'centralita.focus';
let FS = null; try { FS = JSON.parse(localStorage.getItem(FKEY) || 'null'); } catch (e) { FS = null; }
const saveFS = () => { try { if (FS) localStorage.setItem(FKEY, JSON.stringify(FS)); else localStorage.removeItem(FKEY); } catch (e) { /* nada */ } };
const fLeft = () => !FS ? 0 : FS.paused != null ? FS.paused : Math.max(0, FS.end - Date.now());
function focusStart(taskId) {
  wakeOn();
  const len = (+db.settings.focusLen.work || 25) * 60000;
  FS = { taskId, phase: 'work', end: Date.now() + len, paused: null, seg: Date.now(), rounds: 0, open: true }; saveFS(); render();
  closeSheet(); renderFocus(); tickFocus();
  if ('Notification' in window && Notification.permission === 'default' && db.settings.notify) Notification.requestPermission().catch(() => {});
}
function logFocus(taskId, minutes) {
  minutes = Math.round(minutes); if (minutes < 1) return;
  let f = byId('focus', T()); if (!f) { f = { id: T(), m: {}, total: 0 }; db.focus.push(f); }
  f.m = Object.assign({}, f.m); f.m[taskId || '_'] = (f.m[taskId || '_'] || 0) + minutes; f.total = (f.total || 0) + minutes;
  const t = byId('tasks', taskId); if (t) t.spent = (t.spent || 0) + minutes;
  save();
}
function closeSeg() { if (FS && FS.phase === 'work' && FS.seg) { logFocus(FS.taskId, (Date.now() - FS.seg) / 60000); FS.seg = null; } }
function beep() {
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.25, 0.5].forEach(t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(0.2, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + t + 0.2); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.22); }); } catch (e) { /* sin audio */ }
}
function notify(title, body) { try { if (db.settings.notify && 'Notification' in window && Notification.permission === 'granted') new Notification(title, { body, icon: 'icons/icon-192.png', tag: 'centralita' }); } catch (e) { /* nada */ } }
function phaseEnd() {
  if (!FS) return;
  beep();
  if (FS.phase === 'work') {
    closeSeg(); FS.rounds = (FS.rounds || 0) + 1;
    FS.phase = 'break'; FS.end = Date.now() + (+db.settings.focusLen.brk || 5) * 60000; FS.paused = null;
    notify('Descanso', 'Buen trabajo. Tómate ' + (db.settings.focusLen.brk || 5) + ' minutos.');
  } else { FS.phase = 'idle'; FS.paused = 0; notify('Descanso terminado', '¿Otra ronda?'); }
  saveFS(); renderFocus(); render();
}
let fTick = null;
function tickFocus() {
  clearInterval(fTick);
  if (!FS) return;
  fTick = setInterval(() => {
    if (!FS) { clearInterval(fTick); return; }
    if (FS.paused == null && FS.phase !== 'idle' && Date.now() >= FS.end) phaseEnd();
    const el = $('#ftime'); if (el) el.textContent = mmss(fLeft());
    const chip = $('#fchip'); if (chip) chip.textContent = mmss(fLeft());
    const ring = $('#fring'); if (ring) { const tot = (FS.phase === 'break' ? db.settings.focusLen.brk : db.settings.focusLen.work) * 60000; ring.style.setProperty('--p', String(1 - fLeft() / tot)); }
  }, 1000);
}
const mmss = ms => { const s = Math.round(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
function renderFocus() {
  const el = $('#focus'); if (!el) return;
  if (!FS || !FS.open) { el.hidden = true; el.innerHTML = ''; return; }
  const t = byId('tasks', FS.taskId); const tot = (FS.phase === 'break' ? db.settings.focusLen.brk : db.settings.focusLen.work) * 60000;
  const label = FS.phase === 'work' ? 'Concentración' : FS.phase === 'break' ? 'Descanso' : 'Descanso terminado';
  const spent = t ? (t.spent || 0) : 0;
  el.innerHTML = `<div class="fbox ${FS.phase}"><div class="fhead"><span>${esc(label)} · ronda ${(FS.rounds || 0) + (FS.phase === 'work' ? 1 : 0)}</span><button class="iconbtn" data-a="fMin" aria-label="Minimizar">${ic('down')}</button></div>
    <h2 class="ftitle md">${t ? md1(t.title) : 'Tiempo de enfoque'}</h2>${t && t.resume ? `<p class="small" style="margin:0;color:#c8cee0">↪ ${md1(t.resume)}</p>` : ''}
    <div class="fring" id="fring" style="--p:${1 - fLeft() / tot}"><div id="ftime">${mmss(fLeft())}</div></div>
    ${t && (t.subtasks || []).length ? `<ul class="sublist fsubs">${t.subtasks.map((s, i) => `<li><label><input type="checkbox" data-ch="subChk" data-id="${esc(t.id)}" data-i="${i}" ${s.d ? 'checked' : ''}><span class="${s.d ? 'md-done' : ''}">${md1(s.t)}</span></label></li>`).join('')}</ul>` : ''}
    <div class="fbtns">${FS.phase === 'idle' ? '<button class="btn pri" data-a="fAgain">Otra ronda</button>' : `<button class="btn" data-a="fPause">${FS.paused != null ? 'Reanudar' : 'Pausa'}</button><button class="btn" data-a="fPlus">+5 min</button>${FS.phase === 'break' ? '<button class="btn" data-a="fSkip">Saltar descanso</button>' : ''}`}
      ${t && !t.done ? '<button class="btn pri" data-a="fDone">Tarea hecha</button>' : ''}<button class="btn ghost" data-a="fStop">Terminar</button></div>
    <p class="small muted" style="margin:0">${spent ? 'Llevas ' + esc(minLabel(spent)) + ' en esta tarea' : 'Cada minuto de concentración se suma al tiempo de la tarea y su proyecto'}</p></div>`;
  el.hidden = false; MD.typeset(el);
}
function focusChip() { return FS ? `<button class="btn sm fchipb ${FS.phase}" data-a="fOpen" title="Modo enfoque">${ic('play', 14)}<span id="fchip">${mmss(fLeft())}</span></button>` : ''; }
function focusChooser() {
  const ts = db.tasks.filter(t => !t.done && (isToday(t) || t.plan === T())).sort(taskSort).concat(db.tasks.filter(t => !t.done && !isToday(t)).sort(taskSort)).slice(0, 12);
  openSheet(`<h2>${ic('play', 18)} ¿En qué te enfocas?</h2><div class="results">${ts.map(t => `<button class="res" data-a="fStart" data-id="${esc(t.id)}"><em>${isToday(t) ? 'Hoy' : esc(t.due ? dueLabel(t.due) : '')}</em><span class="md">${md1(t.title)}</span></button>`).join('')}<button class="res" data-a="fStart" data-id=""><em></em><span>Sin tarea concreta</span></button></div>
    <div class="foot"><span class="grow small muted">${esc(db.settings.focusLen.work)} min de trabajo · ${esc(db.settings.focusLen.brk)} de descanso</span><button class="btn" data-a="close">Cerrar</button></div>`);
}

/* ---------- hábitos ---------- */
const hDays = h => h.days && h.days.length ? h.days : [0, 1, 2, 3, 4, 5, 6];
function streak(h) {
  let d = T(), n = 0;
  if (!(h.log || {})[d]) d = addDays(d, -1);
  for (let i = 0; i < 400; i++) {
    if (hDays(h).includes(wd(d))) { if ((h.log || {})[d]) n++; else break; }
    d = addDays(d, -1);
  }
  return n;
}
function pct30(h) { let s = 0, ok = 0; for (let i = 0; i < 30; i++) { const d = addDays(T(), -i); if (hDays(h).includes(wd(d))) { s++; if ((h.log || {})[d]) ok++; } } return s ? Math.round(ok / s * 100) : 0; }
function pHabitos() {
  const hs = db.habits.filter(h => hDays(h).includes(wd(T())));
  return `<section class="card"><div class="card-h"><h2>Hábitos de hoy</h2><a href="#habitos">${db.habits.length ? 'Ver todos' : 'Crear'}</a></div>
    ${hs.length ? `<div class="hchips">${hs.map(h => { const on = (h.log || {})[T()]; return `<button class="hchip ${on ? 'on' : ''}" data-a="${(h.steps || []).length ? 'openRoutine' : 'hLog'}" data-id="${esc(h.id)}" data-d="${T()}" style="--hc:${esc(h.color || '#0f8a5f')}" aria-pressed="${!!on}">${on ? ic('check', 15) : ''}<span>${esc(h.title)}${(h.steps || []).length && !on ? ` · ${((h.steps_log || {})[T()] || []).length}/${h.steps.length}` : ''}</span><em>${streak(h) ? streak(h) + ' d' : ''}</em></button>`; }).join('')}</div>` : `<p class="empty">${db.habits.length ? 'Hoy no toca ningún hábito.' : 'Estudiar cada día, ajedrez, música, deporte… Crea tus hábitos y sigue tus rachas.'}</p>`}</section>`;
}
function vHabitos() {
  const days = [...Array(14)].map((_, i) => addDays(T(), i - 13));
  return topbar('Hábitos') + `<section class="card"><div class="card-h"><h2>Tus hábitos</h2></div>
    ${db.habits.map(h => `<div class="habit"><button class="hname" data-a="editHabit" data-id="${esc(h.id)}"><i class="dot" style="background:${esc(h.color || '#0f8a5f')}"></i><b>${esc(h.title)}</b><span class="small muted">${streak(h)} días de racha · ${pct30(h)} % en 30 días${hDays(h).length < 7 ? ' · ' + esc(hDays(h).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(', ')) : ''}</span></button>
      <div class="hgrid">${days.map(d => { const sch = hDays(h).includes(wd(d)); const on = (h.log || {})[d]; return `<button class="hcell ${on ? 'on' : ''} ${sch ? '' : 'off'} ${d === T() ? 'today' : ''}" data-a="hLog" data-id="${esc(h.id)}" data-d="${d}" style="--hc:${esc(h.color || '#0f8a5f')}" aria-label="${esc(fmt(d, { weekday: 'long', day: 'numeric' }))}${on ? ', hecho' : ''}" title="${esc(fmt(d, { weekday: 'short', day: 'numeric' }))}"><span>${DOW[wd(d)].charAt(0)}</span></button>`; }).join('')}</div></div>`).join('') || '<p class="empty">Aún no tienes hábitos.</p>'}
    <form class="habit-add" data-f="habitAdd"><input name="t" placeholder="Nuevo hábito: estudiar 1 h, practicar guitarra…" aria-label="Nuevo hábito"><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" checked>${DOW[d]}</label>`).join('')}</div><button class="btn pri" type="submit">Añadir</button><button type="button" class="btn" data-a="newRoutine">${ic('lista', 16)}Nueva rutina</button></form></section>`;
}
function editHabit(id) {
  const h = byId('habits', id); if (!h) return;
  openSheet(`<form data-f="habit"><h2>Hábito</h2><label class="f">Nombre<input name="title" value="${esc(h.title)}" required autofocus></label>
    <div class="f">Días<div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" ${hDays(h).includes(d) ? 'checked' : ''}>${DOW[d]}</label>`).join('')}</div></div>
    <div class="f">Color<div class="chips">${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${(h.color || '#0f8a5f') === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    <label class="f">Pasos de la rutina <span class="small muted">(opcional, uno por línea: se marcan cada día y al completarlos cuenta el hábito)</span><textarea name="steps" placeholder="Hacer la cama&#10;Repasar la agenda">${esc((h.steps || []).join('\n'))}</textarea></label>
    <p class="small muted" style="margin:0">Mejor racha: ${bestStreak(h)} días · ${Object.keys(h.log || {}).length} días hechos en total.</p>
    <div class="foot"><button type="button" class="btn danger" data-a="habitDel">Eliminar</button><span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'habit', id });
}
function bestStreak(h) { const ds0 = Object.keys(h.log || {}).sort(); let best = 0, cur = 0, prev = null; for (const d of ds0) { if (prev) { let gap = addDays(prev, 1); while (gap < d && !hDays(h).includes(wd(gap))) gap = addDays(gap, 1); cur = gap === d ? cur + 1 : 1; } else cur = 1; best = Math.max(best, cur); prev = d; } return best; }

/* ---------- listas ---------- */
function vListas() {
  return topbar('Listas') + `<div class="toolbar"><span class="small muted grow">Papers por leer, libros, pelis para ver juntos, regalos, la compra…</span><label class="check small"><input type="checkbox" data-ch="liHide" ${ui.liHide ? 'checked' : ''}>Ocultar lo hecho</label><button class="btn sm pri" data-a="listNew">${ic('mas1', 16)}Nueva lista</button></div>
    <div class="notes">${db.lists.map(l => { const items = (l.items || []).filter(x => !(ui.liHide && x.d)); const done = (l.items || []).filter(x => x.d).length; return `<section class="card lcard"><div class="card-h"><h2>${esc(l.name)}</h2><span class="small muted">${done}/${(l.items || []).length}</span><button class="mini" data-a="listEdit" data-id="${esc(l.id)}" aria-label="Editar lista ${esc(l.name)}">${ic('lapiz', 15)}</button></div>
      <ul class="sublist">${items.map(x => `<li><label><input type="checkbox" data-ch="liChk" data-id="${esc(l.id)}" data-i="${esc(x.id)}" ${x.d ? 'checked' : ''}><span class="${x.d ? 'md-done' : ''} md">${MD.inline(x.t)}</span></label>${l.kind === 'lectura' ? `<button class="rst rst-${esc(x.st || 'pendiente')}" data-a="readCycle" data-id="${esc(l.id)}" data-i="${esc(x.id)}" title="Toca para cambiar">${esc((ST_READ.find(s => s[0] === (x.st || 'pendiente')) || ST_READ[0])[1])}</button>` : ''}${x.url ? `<a class="mini" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener" aria-label="Abrir">${ic('abrir', 14)}</a>` : ''}<button class="mini" data-a="liDel" data-id="${esc(l.id)}" data-i="${esc(x.id)}" aria-label="Quitar">${ic('x', 14)}</button></li>`).join('')}</ul>
      ${!items.length ? '<p class="empty" style="padding:0">Vacía.</p>' : ''}<form class="inline-add" data-f="liAdd" data-id="${esc(l.id)}"><input name="t" placeholder="Añadir a ${esc(l.name)}" aria-label="Añadir a ${esc(l.name)}"></form></section>`; }).join('') || '<p class="empty">Crea tu primera lista.</p>'}</div>`;
}
function editList(id) {
  const l = id ? byId('lists', id) : { name: '' };
  openSheet(`<form data-f="listEdit"><h2>${id ? 'Lista' : 'Nueva lista'}</h2><label class="f">Nombre<input name="name" value="${esc(l.name)}" required autofocus placeholder="Papers por leer"></label>
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="listDel">Eliminar lista</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'list', id });
}

/* ---------- tablero (kanban) ---------- */
function kanban(pid) {
  const ts = db.tasks.filter(t => t.project === pid);
  const lim = addDays(T(), -14);
  const cols = [['todo', 'Por hacer', ts.filter(t => !t.done && t.status !== 'doing').sort(taskSort)], ['doing', 'En curso', ts.filter(t => !t.done && t.status === 'doing').sort(taskSort)], ['done', 'Hecho', ts.filter(t => t.done && (!t.doneAt || t.doneAt >= lim))]];
  return `<div class="kanban">${cols.map(([k, n, xs], ci) => `<div class="kcol" data-kdrop="${k}"><div class="khead"><b>${n}</b><span class="small muted">${xs.length}</span></div>
    ${xs.map(t => `<div class="kcard ${t.done ? 'done' : ''}" draggable="true" data-kdrag="${esc(t.id)}"><button class="tt" data-a="editTask" data-id="${esc(t.id)}" style="padding:0"><b>${md1(t.title)}</b>${t.due ? `<span class="meta"><span class="${t.due < T() && !t.done ? 'od' : ''}">vence ${esc(dueLabel(t.due))}</span></span>` : ''}</button>
      <div class="kbtns">${ci > 0 ? `<button class="mini" data-a="kMove" data-id="${esc(t.id)}" data-k="${cols[ci - 1][0]}" aria-label="Mover a ${cols[ci - 1][1]}">${ic('izq', 14)}</button>` : '<span></span>'}${(t.subtasks || []).length ? `<span class="small muted">${t.subtasks.filter(s => s.d).length}/${t.subtasks.length}</span>` : ''}${ci < 2 ? `<button class="mini" data-a="kMove" data-id="${esc(t.id)}" data-k="${cols[ci + 1][0]}" aria-label="Mover a ${cols[ci + 1][1]}">${ic('der', 14)}</button>` : '<span></span>'}</div></div>`).join('')}</div>`).join('')}</div>`;
}
function kMove(id, k) {
  const t = byId('tasks', id); if (!t) return;
  if (k === 'done') { if (!t.done) completeTask(t, true); t.status = null; }
  else { if (t.done) completeTask(t, true); t.status = k === 'doing' ? 'doing' : null; }
  commit();
}

/* ---------- avisos con la app abierta ---------- */
const notified = new Set();
setInterval(() => {
  if (!db.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const n = nowMin();
  for (const it of agendaOn(T())) {
    if (!it.start) continue; const s = toMin(it.start); const k = T() + it.id;
    if (s - n <= 10 && s - n >= 0 && !notified.has(k)) { notified.add(k); notify(it.title, `Empieza a las ${it.start}${it.sub ? ' · ' + it.sub : ''}`); }
  }
}, 30000);

/* ---------- banners de Hoy ---------- */
function hoyBanners() {
  const out = []; const h = new Date().getHours();
  if (db.settings.lastPlan !== T() && h >= 5 && h < 16) out.push(`<div class="banner"><span class="grow"><b>Planifica tu día</b> <span class="muted">· 2 minutos: lo atrasado, qué haces hoy y cuándo.</span></span><button class="btn sm pri" data-a="plan">Empezar</button><button class="mini" data-a="planSkip" aria-label="Hoy no">${ic('x', 14)}</button></div>`);
  if (db.settings.lastClose !== T() && h >= 19) out.push(`<div class="banner"><span class="grow"><b>Cierra tu jornada</b> <span class="muted">· recoloca lo pendiente y elige con qué empiezas mañana.</span></span><button class="btn sm pri" data-a="closeDay">Cerrar el día</button><button class="mini" data-a="closeSkip" aria-label="Hoy no">${ic('x', 14)}</button></div>`);
  const w = wd(T()); const lr = db.settings.lastReview;
  if ((w === 0 || w === 1 || w === 5) && (!lr || daysBetween(lr, T()) >= 6) && db.settings.reviewSkip !== T()) out.push(`<div class="banner"><span class="grow"><b>Revisión semanal</b> <span class="muted">· repasa la semana y prepara la siguiente.</span></span><button class="btn sm pri" data-a="review">Empezar</button><button class="mini" data-a="reviewSkip" aria-label="Ahora no">${ic('x', 14)}</button></div>`);
  return out.join('');
}
function pEnfoque() {
  const f = byId('focus', T()); const fr = focusRange(addDays(T(), -6), T());
  const top = f ? Object.entries(f.m || {}).sort((a, b) => b[1] - a[1]).slice(0, 3) : [];
  return `<section class="card"><div class="card-h"><h2>Enfoque</h2><button class="link" data-a="focusPick">Empezar</button></div>
    <div class="statrow"><div class="stat"><b>${esc(minLabel(f ? f.total : 0))}</b><span>hoy</span></div><div class="stat"><b>${esc(minLabel(fr.total || 0))}</b><span>esta semana</span></div></div>
    ${top.length ? top.map(([k, m]) => { const t = byId('tasks', k); return `<div class="hbar"><span class="md">${t ? md1(t.title) : 'Sin tarea'}</span><em>${esc(minLabel(m))}</em></div>`; }).join('') : '<p class="empty" style="padding:0">Pulsa ▶ en una tarea para trabajar con temporizador.</p>'}</section>`;
}
function jornadaCard() {
  const w = W(), f = db.settings.focusLen;
  return `<section class="card"><h2>${ic('plan', 18)} Tu jornada</h2><form data-f="work">
    <div class="srow"><span class="grow">Horas en las que planificar</span><input type="time" name="start" value="${esc(w.start)}" style="height:38px;border:1px solid var(--line);border-radius:9px;background:var(--bg);padding:0 6px"> – <input type="time" name="end" value="${esc(w.end)}" style="height:38px;border:1px solid var(--line);border-radius:9px;background:var(--bg);padding:0 6px"></div>
    <div class="srow"><span class="grow">Descanso entre bloques</span><select name="gap" style="${selStyle}">${[0, 5, 10, 15, 30].map(n => opt(n, w.gap, n ? n + ' min' : 'Ninguno')).join('')}</select></div>
    <div class="srow"><span class="grow">Modo enfoque</span><select name="work" style="${selStyle}">${[15, 25, 30, 45, 50, 60, 90].map(n => opt(n, f.work, n + ' min de trabajo')).join('')}</select><select name="brk" style="${selStyle}">${[3, 5, 10, 15].map(n => opt(n, f.brk, n + ' de descanso')).join('')}</select></div>
    <label class="srow check"><input type="checkbox" name="notify" ${db.settings.notify ? 'checked' : ''}><span class="grow">Avisos 10 minutos antes de cada cosa <span class="small muted">(con la app abierta)</span></span></label>
    <div class="foot"><button class="btn sm pri" type="submit">Guardar</button></div></form></section>`;
}

/* ---------- eventos de la etapa 4 ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  const A = {
    plan: () => openPlan(1), planSkip: () => { db.settings.lastPlan = T(); commit(); },
    review: openReview, reviewSkip: () => { db.settings.reviewSkip = T(); commit(); },
    organize: () => openPlan(3),
    pl1: () => { const t = byId('tasks', id); if (!t) return; const v = b.dataset.v; if (v === 'hecha') completeTask(t, true); else if (v === 'hoy') { t.plan = T(); if (t.due && t.due < T()) t.due = T(); } else if (v === 'man') { t.plan = addDays(T(), 1); if (t.due && t.due < T()) t.due = addDays(T(), 1); } else { t.plan = null; if (t.due && t.due < T()) t.due = null; } save(); renderPlan(); },
    plNext: () => {
      if (planState.step === 2) { const cands = planCandidates(T()); for (const t of cands) { if (planState.picks.has(t.id)) t.plan = T(); else if (t.plan === T()) t.plan = addDays(T(), 1); } save(); }
      planState.step++; renderPlan();
    },
    plBack: () => { planState.step--; renderPlan(); },
    plDone: () => plFinish(),
    plApply: () => {
      const keep = $$('[data-pl3]', panel).filter(x => x.checked).map(x => planState.prop[+x.dataset.pl3]);
      keep.forEach(p => { p.t.plan = T(); p.t.time = fromMin(p.start); if (!p.t.est) p.t.est = p.end - p.start; });
      plFinish(keep.length ? `${keep.length} bloques colocados en tu agenda` : 'Día planificado');
    },
    rvNext: () => { revState.step++; renderReview(); }, rvBack: () => { revState.step--; renderReview(); },
    rvDone: () => { db.settings.lastReview = T(); revState = null; closeSheet(); commit(); toast('Revisión hecha. ¡A por la semana!'); },
    rvNoteTask: () => { const n = byId('notes', id); if (!n) return; const p = parse(n.text, new Date(), db.projects); db.tasks.push({ id: uid(), created: Date.now(), done: false, title: (p.title || n.text).slice(0, 120), due: p.date, plan: null, time: null, est: p.minutes, prio: p.prio, project: n.project || p.project, repeat: null, subtasks: [], notes: n.text.length > 80 ? n.text : '', tags: p.tags || [] }); db.notes = db.notes.filter(x => x.id !== id); save(); renderReview(); },
    rvNoteDel: () => { db.notes = db.notes.filter(x => x.id !== id); save(); renderReview(); },
    rvPlan: () => { const t = byId('tasks', id); if (t) { t.plan = b.dataset.d; save(); renderReview(); } },
    focusPick: focusChooser,
    fStart: () => focusStart(id || null),
    fPlay: () => focusStart(id),
    fOpen: () => { if (FS) { FS.open = true; saveFS(); renderFocus(); } },
    fMin: () => { if (FS) { FS.open = false; saveFS(); renderFocus(); render(); } },
    fPause: () => { if (!FS) return; if (FS.paused != null) { FS.end = Date.now() + FS.paused; FS.paused = null; if (FS.phase === 'work') FS.seg = Date.now(); } else { FS.paused = fLeft(); closeSeg(); } saveFS(); renderFocus(); },
    fPlus: () => { if (!FS) return; if (FS.paused != null) FS.paused += 300000; else FS.end += 300000; saveFS(); renderFocus(); },
    fSkip: () => { if (!FS) return; FS.phase = 'idle'; FS.paused = 0; saveFS(); renderFocus(); },
    fAgain: () => { if (!FS) return; const r = FS.rounds; FS = { taskId: FS.taskId, phase: 'work', end: Date.now() + db.settings.focusLen.work * 60000, paused: null, seg: Date.now(), rounds: r, open: true }; saveFS(); renderFocus(); },
    fDone: () => { if (!FS) return; closeSeg(); const t = byId('tasks', FS.taskId); if (t && !t.done) completeTask(t); FS = null; saveFS(); renderFocus(); commit(); },
    fStop: () => {
      if (!FS) return; closeSeg(); const tot = byId('focus', T()); const tid = FS.taskId; FS = null; saveFS(); renderFocus(); commit();
      const t = byId('tasks', tid);
      if (t && !t.done) openSheet(`<form data-f="resume" data-id="${esc(tid)}"><h2>¿Dónde lo dejas?</h2><p class="small muted" style="margin:0">Hoy llevas ${esc(minLabel(tot ? tot.total : 0))} de enfoque. Apunta en una línea el siguiente paso: la próxima vez empezarás sin perder tiempo.</p>
        <label class="f">Siguiente paso<input name="resume" value="${esc(t.resume || '')}" autofocus placeholder="Seguir por la Prop. 1.12, falta el caso no compacto"></label>
        <div class="foot"><span class="grow"></span><button type="button" class="btn" data-a="close">Saltar</button><button class="btn pri" type="submit">Guardar</button></div></form>`);
      else toast('Sesión terminada · hoy llevas ' + minLabel(tot ? tot.total : 0));
    },
    hLog: () => { const h = byId('habits', id); if (!h) return; const d = b.dataset.d; h.log = Object.assign({}, h.log); if (h.log[d]) delete h.log[d]; else h.log[d] = 1; commit(); if (h.log[d] && d === T()) { const s = streak(h); if (s > 1) toast(`${h.title}: ${s} días seguidos`); } },
    editHabit: () => editHabit(id),
    habitDel: () => { const c = sheetCtx; closeSheet(); remove('habits', c.id); },
    listNew: () => editList(null), listEdit: () => editList(id),
    listDel: () => { const c = sheetCtx; closeSheet(); remove('lists', c.id); },
    liDel: () => { const l = byId('lists', id); if (l) { l.items = l.items.filter(x => x.id !== b.dataset.i); commit(); } },
    kMove: () => kMove(id, b.dataset.k),
    pview: () => { ui.pview = b.dataset.k; render(); },
    tag: () => { ui.tag = b.dataset.k; ui.tp = null; render(); }
  };
  if (A[a]) A[a]();
});
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.f; if (!PLUS_FORMS.has(k)) return;
  e.preventDefault();
  const v = ((f.elements.t || {}).value || '').trim();
  const fd = new FormData(f);
  if (k === 'habitAdd') { if (v) { db.habits.push({ id: uid(), title: v, days: fd.getAll('days').map(Number), log: {}, color: COLORS[db.habits.length % COLORS.length] }); commit(); setTimeout(() => { const i = $('[data-f=habitAdd] input'); if (i) i.focus(); }, 0); } }
  else if (k === 'habit') { const h = byId('habits', sheetCtx.id); if (h) { h.title = String(fd.get('title') || '').trim() || h.title; h.days = fd.getAll('days').map(Number); h.color = fd.get('color') || h.color; h.steps = String(fd.get('steps') || '').split('\n').map(x => x.trim()).filter(Boolean); } closeSheet(); commit(); }
  else if (k === 'liAdd') { const l = byId('lists', f.dataset.id); if (v && l) { const url = (v.match(/https?:\/\/\S+/) || [])[0]; const arx = url && url.match(/arxiv\.org\/(?:abs|pdf)\/([\w.\/-]+?)(?:v\d+)?(?:\.pdf)?$/i); const t = (url ? v.replace(url, '').trim() : v) || (arx ? 'arXiv:' + arx[1] : host(url)); l.items = (l.items || []).concat([Object.assign({ id: uid(), t, d: false }, url ? { url } : {}, l.kind === 'lectura' ? { st: 'pendiente' } : {})]); commit(); setTimeout(() => { const i = $(`[data-f=liAdd][data-id="${CSS.escape(l.id)}"] input`); if (i) i.focus(); }, 0); } }
  else if (k === 'listEdit') { const name = String(fd.get('name') || '').trim(); if (!name) return; const c = sheetCtx; if (c.id) byId('lists', c.id).name = name; else db.lists.push({ id: uid(), name, items: [] }); closeSheet(); commit(); }
  else if (k === 'work') { const w = W(); w.start = fd.get('start') || w.start; w.end = fd.get('end') || w.end; w.gap = +fd.get('gap'); db.settings.focusLen = { work: +fd.get('work'), brk: +fd.get('brk') }; db.settings.notify = !!fd.get('notify'); if (db.settings.notify && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().then(() => render()).catch(() => {}); commit(); toast('Guardado'); }
  else if (k === 'pl2add') { if (v) { const p = parse(v, new Date(), db.projects); const t = { id: uid(), created: Date.now(), done: false, title: p.title || v, due: p.date, plan: T(), time: null, est: p.minutes, prio: p.prio, project: p.project, repeat: null, subtasks: [], notes: '', tags: p.tags || [] }; db.tasks.push(t); planState.picks.add(t.id); save(); renderPlan(); setTimeout(() => { const i = $('[data-f=pl2add] input'); if (i) i.focus(); }, 0); } }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ch === 'plPick' && planState) { if (t.checked) planState.picks.add(t.dataset.id); else planState.picks.delete(t.dataset.id); renderPlan(); }
  if (t.dataset.ch === 'liChk') { const l = byId('lists', t.dataset.id); const x = l && l.items.find(x => x.id === t.dataset.i); if (x) { x.d = t.checked; commit(); } }
  if (t.dataset.ch === 'liHide') { ui.liHide = t.checked; render(); }
});
document.addEventListener('dragstart', e => { const el = e.target.closest && e.target.closest('[data-kdrag]'); if (el) e.dataTransfer.setData('text/kanban', el.dataset.kdrag); });
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('[data-kdrop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('[data-kdrop]'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('[data-kdrop]'); if (!d) return; const id = e.dataTransfer.getData('text/kanban'); if (id) { e.preventDefault(); kMove(id, d.dataset.kdrop); } });
if (FS) { renderFocus(); tickFocus(); }



/* =========================================================
   ETAPA 5 · más allá de organizar
   ========================================================= */
const PLUS5_FORMS = new Set(['student', 'lesson', 'topicAdd', 'app', 'appDoc', 'appLetter', 'resume', 'closeFirst', 'routine']);
const EUR = n => (Math.round(n * 100) / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
const ST_TOPIC = { visto: ['Visto', '#64748b'], flojo: ['Flojo', '#c2410c'], dominado: ['Dominado', '#0f8a5f'] };
const ST_APP = [['idea', 'Idea'], ['preparando', 'Preparando'], ['enviada', 'Enviada'], ['entrevista', 'Entrevista'], ['admitido', 'Admitido'], ['rechazado', 'No admitido']];
const ST_LETTER = [['pedir', 'Por pedir'], ['pedida', 'Pedida'], ['enviada', 'Enviada']];
const ST_READ = [['pendiente', 'Pendiente'], ['leyendo', 'Leyendo'], ['leido', 'Leído']];

/* ---------- calibración de duraciones ---------- */
function calib(projectId) {
  const done = db.tasks.filter(t => t.done && t.est && t.spent >= 10 && (projectId === undefined || t.project === projectId));
  if (done.length < 3) return projectId !== undefined ? calib(undefined) : 1;
  const r = done.reduce((a, t) => a + t.spent, 0) / done.reduce((a, t) => a + t.est, 0);
  return Math.min(3, Math.max(0.5, Math.round(r * 10) / 10));
}
const estReal = t => Math.round((t.est || 60) * (t.est ? calib(t.project || undefined) : 1) / 5) * 5;

/* ---------- captura desde fuera (compartir, Atajos, Siri) ---------- */
function handleIncoming() {
  const q = new URLSearchParams(location.search);
  const cap = q.get('capture') || q.get('c');
  const shared = [q.get('title'), q.get('text'), q.get('url')].filter(Boolean).join('\n').trim();
  if (!cap && !shared) return;
  history.replaceState(null, '', location.pathname + (location.hash || '#hoy'));
  if (cap) { addFromText(cap); return; }
  const url = (shared.match(/https?:\/\/\S+/) || [])[0];
  const arx = url && url.match(/arxiv\.org\/(?:abs|pdf)\/([\w.\/-]+?)(?:v\d+)?(?:\.pdf)?$/i);
  openSheet(`<h2>Compartido con la Centralita</h2><div class="md preview-md">${MD.render(shared)}</div>
    <div class="row"><button class="btn" data-a="inNote">${ic('notas', 18)}A la bandeja</button><button class="btn" data-a="inTask">${ic('tareas', 18)}Como tarea</button>
    ${arx ? `<button class="btn" data-a="inPaper">${ic('listas', 18)}A papers por leer</button>` : ''}${url ? `<button class="btn" data-a="inLink">${ic('web', 18)}Como acceso web</button>` : ''}</div>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cancelar</button></div>`, { kind: 'incoming', text: shared, url, arx: arx ? arx[1] : null });
}

/* ---------- dictado por voz ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
function dictate(targetId) {
  if (!SR) { toast('Tu navegador no permite dictar aquí. Usa el micrófono del teclado.'); return; }
  if (rec) { rec.stop(); return; }
  const input = $('#' + targetId); if (!input) return;
  rec = new SR(); rec.lang = 'es-ES'; rec.interimResults = true; rec.continuous = false;
  const base = input.value ? input.value + ' ' : '';
  const btn = $(`[data-a=mic][data-t="${targetId}"]`); if (btn) btn.classList.add('rec');
  rec.onresult = ev => { let txt = ''; for (const r of ev.results) txt += r[0].transcript; input.value = base + txt; input.dispatchEvent(new Event('input', { bubbles: true })); };
  rec.onerror = ev => { if (ev.error === 'not-allowed') toast('Permite el micrófono para dictar'); };
  rec.onend = () => { rec = null; const b = $(`[data-a=mic][data-t="${targetId}"]`); if (b) b.classList.remove('rec'); input.focus(); };
  try { rec.start(); } catch (e) { rec = null; }
}
const micBtn = id => SR ? `<button type="button" class="iconbtn mic" data-a="mic" data-t="${id}" aria-label="Dictar por voz">${ic('mic')}</button>` : '';

/* ---------- cumpleaños por WhatsApp ---------- */
function waLink(x) {
  const ph = String(x.phone || '').replace(/[^\d+]/g, '').replace(/^\+/, '');
  const name = (x.title.match(/(?:cumple(?:años)?\s+(?:de\s+)?)(.+)/i) || [, ''])[1].trim();
  const msg = x.pareja ? '¡Feliz aniversario! ❤' : `¡Feliz cumpleaños${name ? ', ' + name.split(' ')[0] : ''}! Que pases un gran día 🎉`;
  return `https://wa.me/${ph}?text=${encodeURIComponent(msg)}`;
}

/* ---------- clases particulares ---------- */
const studentLessons = id => db.lessons.filter(l => l.student === id).sort((a, b) => b.date.localeCompare(a.date));
function monthKey(d) { return d.slice(0, 7); }
function vClases() {
  const mk = monthKey(T());
  const month = db.lessons.filter(l => monthKey(l.date) === mk);
  const hours = month.reduce((a, l) => a + (l.dur || 60), 0);
  const unpaid = db.lessons.filter(l => !l.paid);
  const owed = unpaid.reduce((a, l) => { const s = byId('students', l.student); return a + (s && s.rate ? s.rate * (l.dur || 60) / 60 : 0); }, 0);
  return topbar('Clases particulares') + `<div class="statrow"><div class="stat"><b>${month.length}</b><span>clases este mes</span></div><div class="stat"><b>${esc(minLabel(hours))}</b><span>horas este mes</span></div><div class="stat"><b>${esc(EUR(owed))}</b><span>pendiente de cobro</span></div><div class="stat"><b>${db.students.filter(s => !s.archived).length}</b><span>alumnos</span></div></div>
    <div class="notes">${db.students.filter(s => !s.archived).map(s => {
      const ls = studentLessons(s.id); const last = ls[0]; const debt = ls.filter(l => !l.paid);
      const topics = s.topics || [];
      return `<section class="card stu"><div class="card-h"><h2>${esc(s.name)}</h2><span class="small muted">${esc(s.level || '')}</span><button class="mini" data-a="editStudent" data-id="${esc(s.id)}" aria-label="Editar ${esc(s.name)}">${ic('lapiz', 15)}</button></div>
        ${s.when ? `<p class="small muted" style="margin:0">${ic('agenda', 13)} ${esc(s.when)}</p>` : ''}
        ${last ? `<div class="small"><b>Última clase</b> · ${esc(dueLabel(last.date))}: ${md1(last.topics || '—')}</div>${last.next ? `<div class="small next">${ic('der', 13)} <b>Próxima:</b> ${md1(last.next)}</div>` : ''}` : '<p class="small muted" style="margin:0">Aún no hay clases registradas.</p>'}
        ${topics.length ? `<div class="topics">${topics.map((t, i) => `<button class="topic" data-a="topicCycle" data-id="${esc(s.id)}" data-i="${i}" style="--tc:${ST_TOPIC[t.st || 'visto'][1]}" title="Toca para cambiar el estado">${md1(t.t)}<em>${ST_TOPIC[t.st || 'visto'][0]}</em></button>`).join('')}</div>` : ''}
        <form class="inline-add" data-f="topicAdd" data-id="${esc(s.id)}"><input name="t" placeholder="Añadir tema (derivadas, $\\int$ por partes…)" aria-label="Añadir tema a ${esc(s.name)}"></form>
        <div class="foot"><button class="btn sm pri" data-a="newLesson" data-id="${esc(s.id)}">${ic('mas1', 15)}Registrar clase</button>${debt.length ? `<button class="btn sm" data-a="payAll" data-id="${esc(s.id)}">Cobrar ${debt.length} ${debt.length === 1 ? 'clase' : 'clases'}${s.rate ? ' · ' + esc(EUR(debt.reduce((a, l) => a + s.rate * (l.dur || 60) / 60, 0))) : ''}</button>` : ''}<button class="btn sm ghost" data-a="stuHistory" data-id="${esc(s.id)}">Historial</button></div></section>`;
    }).join('') || '<section class="card"><p class="empty">Añade tu primer alumno para llevar su seguimiento: temas, clases y pagos.</p></section>'}</div>
    <div class="foot"><button class="btn pri" data-a="newStudent">${ic('mas1', 16)}Nuevo alumno</button>${db.students.some(s => s.archived) ? `<span class="small muted">${db.students.filter(s => s.archived).length} archivados</span>` : ''}</div>`;
}
function editStudent(id) {
  const s = id ? byId('students', id) : { name: '', level: '', when: '', rate: '', phone: '', notes: '' };
  openSheet(`<form data-f="student"><h2>${id ? 'Alumno' : 'Nuevo alumno'}</h2>
    <label class="f">Nombre<input name="name" value="${esc(s.name)}" required autofocus></label>
    <div class="row"><label class="f">Curso o nivel<input name="level" value="${esc(s.level || '')}" placeholder="2º Bachillerato"></label><label class="f">Precio por hora (€)<input name="rate" type="number" step="0.5" min="0" value="${esc(s.rate || '')}"></label></div>
    <div class="row"><label class="f">Cuándo<input name="when" value="${esc(s.when || '')}" placeholder="Martes y jueves, 18:00"></label><label class="f">Teléfono<input name="phone" value="${esc(s.phone || '')}" inputmode="tel"></label></div>
    <label class="f">Notas (dificultades, objetivos, exámenes…)<textarea name="notes">${esc(s.notes || '')}</textarea></label>
    <div class="foot">${id ? `<button type="button" class="btn ghost" data-a="stuArchive">${s.archived ? 'Recuperar' : 'Archivar'}</button>` : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'student', id });
}
function editLesson(studentId, lessonId) {
  const s = byId('students', studentId); const l = lessonId ? byId('lessons', lessonId) : { date: T(), dur: 60, topics: '', next: '', paid: false };
  const prev = studentLessons(studentId)[0];
  openSheet(`<form data-f="lesson"><h2>Clase con ${esc(s ? s.name : '')}</h2>
    ${!lessonId && prev && prev.next ? `<p class="small next" style="margin:0">${ic('der', 13)} La última vez quedó pendiente: ${md1(prev.next)}</p>` : ''}
    <div class="row"><label class="f">Fecha<input type="date" name="date" value="${esc(l.date)}"></label><label class="f">Duración<select name="dur">${[30, 45, 60, 90, 120].map(m => opt(m, l.dur, minLabel(m))).join('')}</select></label></div>
    <label class="f">Qué habéis visto<textarea name="topics" placeholder="Límites, regla de L'Hôpital…">${esc(l.topics || '')}</textarea></label>
    <label class="f">Para la próxima clase<input name="next" value="${esc(l.next || '')}" placeholder="Repasar ejercicios 3 y 4"></label>
    <label class="check"><input type="checkbox" name="paid" ${l.paid ? 'checked' : ''}>Pagada</label>
    <div class="foot">${lessonId ? '<button type="button" class="btn danger" data-a="lessonDel">Eliminar</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'lesson', student: studentId, id: lessonId });
}
function stuHistory(id) {
  const s = byId('students', id); const ls = studentLessons(id);
  openSheet(`<h2>Historial de ${esc(s.name)}</h2>${s.notes ? `<div class="md small preview-md">${MD.render(s.notes)}</div>` : ''}
    <div class="results">${ls.map(l => `<button class="res" data-a="editLesson" data-id="${esc(l.id)}" data-s="${esc(id)}"><em>${esc(fmt(l.date, { day: 'numeric', month: 'short' }))}</em><span>${md1(l.topics || '—')} <span class="small muted">· ${esc(minLabel(l.dur || 60))}${l.paid ? '' : ' · <b style="color:var(--danger)">sin cobrar</b>'}</span></span></button>`).join('') || '<p class="empty">Sin clases todavía.</p>'}</div>
    <div class="foot"><span class="grow small muted">${ls.length} clases · ${esc(minLabel(ls.reduce((a, l) => a + (l.dur || 60), 0)))}</span><button class="btn" data-a="close">Cerrar</button></div>`);
}

/* ---------- candidaturas de máster / PhD ---------- */
const appDeadlines = () => db.apps.filter(a => a.deadline && !['admitido', 'rechazado'].includes(a.status)).map(a => ({ id: 'app-' + a.id, title: 'Plazo: ' + a.uni + (a.program ? ' · ' + a.program : ''), date: a.deadline, next: a.deadline, remind: 21, app: a.id }));
function vCandidaturas() {
  const cols = ST_APP.map(([k, n]) => [k, n, db.apps.filter(a => (a.status || 'idea') === k).sort((x, y) => (x.deadline || '9999').localeCompare(y.deadline || '9999'))]).filter(([k, , xs]) => xs.length || ['idea', 'preparando', 'enviada'].includes(k));
  return topbar('Candidaturas', 'Máster y doctorado') + `<div class="toolbar"><span class="small muted grow">Cada programa con su plazo, documentos y cartas de recomendación. Los plazos salen solos en Fechas importantes.</span><button class="btn sm pri" data-a="newApp">${ic('mas1', 16)}Nueva candidatura</button></div>
    <div class="kanban apps">${cols.map(([k, n, xs]) => `<div class="kcol"><div class="khead"><b>${n}</b><span class="small muted">${xs.length}</span></div>${xs.map(a => {
      const docs = a.docs || [], lets = a.letters || []; const dd = docs.filter(d => d.d).length; const ll = lets.filter(l => l.st === 'enviada').length;
      const left = a.deadline ? daysBetween(T(), a.deadline) : null;
      return `<button class="kcard appcard" data-a="openApp" data-id="${esc(a.id)}"><b>${esc(a.uni)}</b>${a.program ? `<span class="small muted">${esc(a.program)}</span>` : ''}
        ${a.deadline ? `<span class="small ${left !== null && left < 14 && !['enviada', 'admitido', 'rechazado', 'entrevista'].includes(a.status) ? 'od' : 'muted'}">${ic('fechas', 12)} ${esc(fmt(a.deadline, { day: 'numeric', month: 'short', year: 'numeric' }))}${left !== null && left >= 0 ? ' · ' + esc(inDays(left)) : ''}</span>` : ''}
        <span class="meta">${docs.length ? `<span>${dd}/${docs.length} documentos</span>` : ''}${lets.length ? `<span>${ll}/${lets.length} cartas</span>` : ''}</span>
        ${docs.length ? bar(dd, docs.length, 'var(--accent)') : ''}</button>`;
    }).join('') || '<p class="empty small">—</p>'}</div>`).join('')}</div>`;
}
const DEFAULT_DOCS = ['CV actualizado', 'Carta de motivación', 'Expediente académico', 'Certificado de idioma', 'Pasaporte o DNI'];
function editApp(id) {
  const a = id ? byId('apps', id) : { uni: '', program: '', deadline: '', status: 'idea', url: '', notes: '', docs: DEFAULT_DOCS.map(t => ({ t, d: false })), letters: [] };
  openSheet(`<form data-f="app"><h2>${id ? esc(a.uni) : 'Nueva candidatura'}</h2>
    <div class="row"><label class="f">Universidad<input name="uni" value="${esc(a.uni)}" required autofocus placeholder="Universidad de Copenhague"></label><label class="f">Programa<input name="program" value="${esc(a.program || '')}" placeholder="MSc Mathematics"></label></div>
    <div class="row"><label class="f">Plazo<input type="date" name="deadline" value="${esc(a.deadline || '')}"></label><label class="f">Estado<select name="status">${ST_APP.map(([k, n]) => opt(k, a.status || 'idea', n)).join('')}</select></label></div>
    <label class="f">Web del programa<input name="url" value="${esc(a.url || '')}" inputmode="url" placeholder="https://…"></label>
    <fieldset class="subset"><legend>Documentos</legend><div class="subs">${(a.docs || []).map((d, i) => `<label class="check"><input type="checkbox" name="doc" value="${i}" ${d.d ? 'checked' : ''}>${esc(d.t)}</label>`).join('')}</div>
      <div class="inline-add"><input name="newdoc" placeholder="Añadir documento (y pulsa Guardar)"></div></fieldset>
    <fieldset class="subset"><legend>Cartas de recomendación</legend>${(a.letters || []).map((l, i) => `<div class="srow"><span class="grow">${esc(l.who)}</span><select name="letter${i}" style="${selStyle}">${ST_LETTER.map(([k, n]) => opt(k, l.st, n)).join('')}</select></div>`).join('') || '<p class="small muted" style="margin:0">Las cartas dependen de otras personas: pídelas con tiempo.</p>'}
      <div class="inline-add"><input name="newletter" placeholder="Quién te escribe una carta (p. ej. Ramón Flores)"></div></fieldset>
    <label class="f">Notas<textarea name="notes">${esc(a.notes || '')}</textarea></label>
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="appDel">Eliminar</button>' : ''}${id && a.deadline ? '<button type="button" class="btn ghost" data-a="appPlan">Crear hitos hacia atrás</button>' : ''}${a.url ? `<a class="btn ghost" href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener">${ic('abrir', 15)}Web</a>` : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cerrar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'app', id });
}
function appBackPlan(id) {
  const a = byId('apps', id); if (!a || !a.deadline) return;
  const pid = (db.projects.find(p => /m[aá]ster|phd|doctorado/i.test(p.name)) || {}).id || null;
  const steps = [[-42, `Pedir cartas de recomendación (${a.uni})`], [-28, `Borrador de la carta de motivación (${a.uni})`], [-21, `Recordar a quien escribe las cartas (${a.uni})`], [-14, `Revisar todos los documentos (${a.uni})`], [-4, `Enviar la solicitud (${a.uni})`]];
  let n = 0;
  for (const [off, title] of steps) {
    const due = addDays(a.deadline, off); if (due < T() && off < -4) continue;
    if (db.tasks.some(t => t.title === title && !t.done)) continue;
    db.tasks.push({ id: uid(), created: Date.now(), done: false, title, due: due < T() ? T() : due, plan: null, time: null, est: off === -28 ? 180 : 30, prio: off >= -14 ? 2 : 1, project: pid, repeat: null, subtasks: [], notes: '', tags: ['candidaturas'], app: a.id });
    n++;
  }
  closeSheet(); commit(); toast(n ? `${n} hitos creados antes del plazo` : 'Los hitos ya estaban creados');
}

/* ---------- rutinas (hábitos con pasos) ---------- */
function openRoutine(id) {
  const h = byId('habits', id); if (!h) return;
  const done = (h.steps_log || {})[T()] || [];
  openSheet(`<h2>${esc(h.title)}</h2><ul class="sublist">${h.steps.map((s, i) => `<li><label><input type="checkbox" data-ch="rStep" data-id="${esc(h.id)}" data-i="${i}" ${done.includes(i) ? 'checked' : ''}><span class="${done.includes(i) ? 'md-done' : ''}">${md1(s)}</span></label></li>`).join('')}</ul>
    <div class="foot"><span class="grow small muted">${done.length}/${h.steps.length} · racha de ${streak(h)} días</span><button class="btn" data-a="close">Cerrar</button></div>`, { kind: 'routineRun', id });
}

/* ---------- cierre del día ---------- */
function openClose() {
  const t0 = T(); const pend = db.tasks.filter(t => !t.done && isToday(t)).sort(taskSort);
  const doneT = db.tasks.filter(t => t.done && t.doneAt === t0);
  const f = byId('focus', t0);
  const tomorrow = db.tasks.filter(t => !t.done && (t.plan === addDays(t0, 1) || t.due === addDays(t0, 1) || isToday(t))).sort(taskSort);
  openSheet(`<h2>${ic('luna', 18)} Cierra tu jornada</h2>
    <div class="statrow"><div class="stat"><b>${doneT.length}</b><span>tareas hechas hoy</span></div><div class="stat"><b>${esc(minLabel(f ? f.total : 0))}</b><span>de enfoque</span></div></div>
    ${pend.length ? `<div class="sec">Lo que queda de hoy</div><div class="plist">${pend.map(t => `<div class="prow2"><span class="grow">${md1(t.title)}</span><div class="acts"><button class="btn sm" data-a="clMove" data-id="${esc(t.id)}" data-v="man">Mañana</button><button class="btn sm" data-a="clMove" data-id="${esc(t.id)}" data-v="sin">Sin fecha</button><button class="btn sm" data-a="clMove" data-id="${esc(t.id)}" data-v="hecha">${ic('check', 14)}Hecha</button></div></div>`).join('')}</div>` : '<p class="small muted" style="margin:0">No queda nada pendiente de hoy.</p>'}
    <form data-f="closeFirst" class="f">¿Con qué empiezas mañana?<select name="first"><option value="">Ya lo decidiré</option>${tomorrow.map(t => `<option value="${esc(t.id)}" ${t.first === addDays(t0, 1) ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select>
    <div class="foot"><span class="grow"></span><button type="button" class="btn" data-a="close">Ahora no</button><button class="btn pri" type="submit">Cerrar la jornada</button></div></form>`, { kind: 'close' });
}

/* ---------- estadísticas ---------- */
function vResumen() {
  const ref = ui.statMonth || monthKey(T());
  const [y, m] = ref.split('-').map(Number); const first = ref + '-01'; const last = ds(new Date(y, m, 0));
  const inM = d => d && d >= first && d <= last;
  const done = db.tasks.filter(t => t.done && inM(t.doneAt));
  const fr = focusRange(first, last); const maxP = Math.max(1, ...Object.values(fr.proj));
  const lessons = db.lessons.filter(l => inM(l.date));
  const income = lessons.reduce((a, l) => { const s = byId('students', l.student); return a + (s && s.rate ? s.rate * (l.dur || 60) / 60 : 0); }, 0);
  const days = new Date(y, m, 0).getDate();
  const hab = db.habits.map(h => { let s = 0, ok = 0; for (let i = 1; i <= days; i++) { const d = `${ref}-${pad(i)}`; if (d > T()) break; if (hDays(h).includes(wd(d))) { s++; if ((h.log || {})[d]) ok++; } } return { h, s, ok }; });
  // mapa de calor: 18 semanas
  const start = addDays(mondayOf(T()), -7 * 17); const act = {};
  db.tasks.forEach(t => { if (t.done && t.doneAt) act[t.doneAt] = (act[t.doneAt] || 0) + 15; });
  db.focus.forEach(f => { act[f.id] = (act[f.id] || 0) + (f.total || 0); });
  db.lessons.forEach(l => { act[l.date] = (act[l.date] || 0) + (l.dur || 60); });
  const maxA = Math.max(60, ...Object.values(act));
  let heat = '';
  for (let w = 0; w < 18; w++) for (let d = 0; d < 7; d++) { const day = addDays(start, w * 7 + d); const v = day > T() ? -1 : (act[day] || 0); heat += `<i class="hm" style="--a:${v < 0 ? 0 : Math.min(1, v / maxA)};${v < 0 ? 'opacity:.25' : ''}" title="${esc(fmt(day, { day: 'numeric', month: 'short' }))}: ${v > 0 ? esc(minLabel(Math.round(v))) : 'nada'}"></i>`; }
  const k = calib(undefined);
  return topbar('Resumen', cap(fromDs(first).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }))) + `
    <div class="toolbar"><button class="iconbtn" data-a="statPrev" aria-label="Mes anterior">${ic('izq')}</button><button class="iconbtn" data-a="statNext" aria-label="Mes siguiente">${ic('der')}</button><span class="grow"></span></div>
    <div class="statrow"><div class="stat"><b>${done.length}</b><span>tareas hechas</span></div><div class="stat"><b>${esc(minLabel(fr.total || 0))}</b><span>de enfoque</span></div><div class="stat"><b>${lessons.length}</b><span>clases dadas</span></div>${income ? `<div class="stat"><b>${esc(EUR(income))}</b><span>de clases</span></div>` : ''}</div>
    <div class="panels">
      <section class="card"><h2>Actividad</h2><div class="heat">${heat}</div><p class="small muted" style="margin:0">Últimas 18 semanas: tareas, enfoque y clases. Más intenso = más trabajo ese día.</p></section>
      <section class="card"><h2>Tiempo por proyecto</h2>${Object.keys(fr.proj).length ? Object.entries(fr.proj).sort((a, b) => b[1] - a[1]).map(([pid, mm]) => { const p = proj(pid); return `<div class="hbar"><span>${esc(p ? p.name : 'Sin proyecto')}</span>${bar(mm, maxP, p ? p.color : 'var(--faint)')}<em>${esc(minLabel(mm))}</em></div>`; }).join('') : '<p class="empty">Usa el modo enfoque para ver aquí a qué dedicas tu tiempo.</p>'}</section>
      <section class="card"><h2>Hábitos</h2>${hab.length ? hab.map(x => `<div class="hbar"><span>${esc(x.h.title)}</span>${bar(x.ok, x.s || 1, x.h.color || 'var(--accent)')}<em>${x.s ? Math.round(x.ok / x.s * 100) : 0} %</em></div>`).join('') : '<p class="empty">Sin hábitos.</p>'}</section>
      <section class="card"><h2>Tus estimaciones</h2><p style="margin:0">${k === 1 ? 'Aún no hay datos suficientes: estima la duración de tus tareas y usa el modo enfoque.' : `Tus tareas te llevan de media <b>×${String(k).replace('.', ',')}</b> lo que estimas. El planificador ya lo tiene en cuenta al colocarlas.`}</p>
        ${db.projects.filter(p => calib(p.id) !== k && db.tasks.filter(t => t.project === p.id && t.done && t.est && t.spent >= 10).length >= 3).map(p => `<div class="hbar"><span>${esc(p.name)}</span><span></span><em>×${String(calib(p.id)).replace('.', ',')}</em></div>`).join('')}</section>
    </div>`;
}

/* ---------- modo escritorio (tablet como panel) ---------- */
let wake = null;
async function wakeOn() { try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { wake = null; } }
function wakeOff() { try { if (wake) wake.release(); } catch (e) { /* nada */ } wake = null; }
function vEscritorio() {
  const now = new Date(); const items = agendaOn(T()).filter(i => i.start && i.end > nowHM());
  const next = items[0]; const tasks = db.tasks.filter(isToday).sort(taskSort).slice(0, 4);
  const hs = db.habits.filter(h => hDays(h).includes(wd(T())));
  return `<div class="desk"><button class="iconbtn deskx" data-a="deskExit" aria-label="Salir del modo escritorio">${ic('x')}</button>
    <div class="dclock">${pad(now.getHours())}:${pad(now.getMinutes())}</div><div class="ddate">${esc(cap(fmt(T(), { weekday: 'long', day: 'numeric', month: 'long' })))}</div>
    ${FS ? `<button class="dfocus" data-a="fOpen">${ic('play', 18)} ${esc(FS.phase === 'break' ? 'Descanso' : 'Enfoque')} · <span id="fchip">${mmss(fLeft())}</span></button>` : ''}
    <div class="dgrid">
      <div class="dcard"><span class="dlab">Siguiente</span>${next ? `<b class="md">${md1(next.title)}</b><span>${esc(next.start)}${next.start > nowHM() ? ' · en ' + esc(minLabel(toMin(next.start) - nowMin())) : ' · ahora'}</span>` : '<b>Nada más hoy</b>'}</div>
      <div class="dcard"><span class="dlab">Tareas de hoy</span>${tasks.map(t => `<button class="dtask" data-a="toggle" data-id="${esc(t.id)}">${ic('check', 14)} <span class="md">${md1(t.title)}</span></button>`).join('') || '<b>Todo hecho</b>'}</div>
      ${hs.length ? `<div class="dcard"><span class="dlab">Hábitos</span><div class="hchips">${hs.map(h => `<button class="hchip ${(h.log || {})[T()] ? 'on' : ''}" data-a="hLog" data-id="${esc(h.id)}" data-d="${T()}" style="--hc:${esc(h.color || '#0f8a5f')}">${esc(h.title)}</button>`).join('')}</div></div>` : ''}
    </div></div>`;
}

/* ---------- contador en el icono ---------- */
function badge() { try { const n = db.tasks.filter(isToday).length; if ('setAppBadge' in navigator) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) { /* nada */ } }

/* ---------- eventos de la etapa 5 ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  const A = {
    mic: () => dictate(b.dataset.t),
    inNote: () => { const c = sheetCtx; db.notes.push({ id: uid(), text: c.text, created: Date.now(), project: null }); closeSheet(); commit(); toast('Guardado en la bandeja'); },
    inTask: () => { const c = sheetCtx; const first = c.text.split('\n')[0].slice(0, 120); closeSheet(); editTask(null, { title: first, notes: c.text }); },
    inPaper: () => { const c = sheetCtx; let l = db.lists.find(x => x.kind === 'lectura') || db.lists[0]; if (!l) { l = { id: uid(), name: 'Papers por leer', kind: 'lectura', items: [] }; db.lists.push(l); } l.items = (l.items || []).concat([{ id: uid(), t: (c.text.split('\n')[0] || c.url).slice(0, 160), url: c.url, st: 'pendiente', d: false }]); closeSheet(); commit(); toast('Añadido a ' + l.name); },
    inLink: () => { const c = sheetCtx; db.links.push({ id: uid(), name: (c.text.split('\n')[0] || host(c.url)).slice(0, 40), url: c.url }); closeSheet(); commit(); toast('Acceso añadido'); },
    wa: () => { const x = byId('dates', id); if (x) window.open(waLink(x), '_blank', 'noopener'); },
    newStudent: () => editStudent(null), editStudent: () => editStudent(id),
    stuArchive: () => { const s = byId('students', sheetCtx.id); s.archived = !s.archived; closeSheet(); commit(); },
    newLesson: () => editLesson(id, null), editLesson: () => editLesson(b.dataset.s, id),
    lessonDel: () => { const c = sheetCtx; closeSheet(); remove('lessons', c.id); },
    stuHistory: () => stuHistory(id),
    payAll: () => { db.lessons.forEach(l => { if (l.student === id) l.paid = true; }); commit(); toast('Clases marcadas como cobradas'); },
    topicCycle: () => { const s = byId('students', id); const t = s.topics[+b.dataset.i]; const order = ['visto', 'flojo', 'dominado']; t.st = order[(order.indexOf(t.st || 'visto') + 1) % 3]; commit(); },
    newApp: () => editApp(null), openApp: () => editApp(id),
    appDel: () => { const c = sheetCtx; closeSheet(); remove('apps', c.id); },
    appPlan: () => appBackPlan(sheetCtx.id),
    openRoutine: () => openRoutine(id),
    closeDay: openClose, closeSkip: () => { db.settings.lastClose = T(); commit(); },
    clMove: () => { const t = byId('tasks', id); if (!t) return; const v = b.dataset.v; if (v === 'hecha') completeTask(t, true); else if (v === 'man') { t.plan = addDays(T(), 1); if (t.due && t.due <= T()) t.due = addDays(T(), 1); } else { t.plan = null; if (t.due && t.due <= T()) t.due = null; } save(); openClose(); },
    statPrev: () => { const [y, m] = (ui.statMonth || monthKey(T())).split('-').map(Number); ui.statMonth = monthKey(ds(new Date(y, m - 2, 1))); render(); },
    statNext: () => { const [y, m] = (ui.statMonth || monthKey(T())).split('-').map(Number); ui.statMonth = monthKey(ds(new Date(y, m, 1))); render(); },
    desk: () => { closeSheet(); location.hash = '#escritorio'; },
    deskExit: () => { wakeOff(); location.hash = '#hoy'; },
    readCycle: () => { const l = byId('lists', id); const x = l && l.items.find(x => x.id === b.dataset.i); if (!x) return; const order = ST_READ.map(s => s[0]); x.st = order[(order.indexOf(x.st || 'pendiente') + 1) % 3]; x.d = x.st === 'leido'; commit(); },
    newRoutine: () => { const h = { id: uid(), title: 'Rutina de mañana', days: [], log: {}, color: COLORS[db.habits.length % COLORS.length], steps: ['Hacer la cama', 'Desayunar', 'Mirar la agenda del día'] }; db.habits.push(h); commit(); editHabit(h.id); },
    toggleView: () => { const hv = db.settings.hiddenViews; const k = b.dataset.k; db.settings.hiddenViews = hv.includes(k) ? hv.filter(x => x !== k) : hv.concat([k]); commit(); }
  };
  if (A[a]) A[a]();
});
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.f; if (!PLUS5_FORMS.has(k)) return;
  e.preventDefault();
  const fd = new FormData(f); const g = n => String(fd.get(n) ?? '').trim(); const c = sheetCtx || {};
  if (k === 'student') { const data = { name: g('name'), level: g('level'), when: g('when'), rate: +g('rate') || 0, phone: g('phone'), notes: g('notes') }; if (c.id) Object.assign(byId('students', c.id), data); else db.students.push(Object.assign({ id: uid(), topics: [] }, data)); closeSheet(); commit(); }
  else if (k === 'lesson') { const data = { student: c.student, date: g('date') || T(), dur: +g('dur') || 60, topics: g('topics'), next: g('next'), paid: !!fd.get('paid') }; if (c.id) Object.assign(byId('lessons', c.id), data); else db.lessons.push(Object.assign({ id: uid() }, data)); closeSheet(); commit(); toast('Clase registrada'); }
  else if (k === 'topicAdd') { const s = byId('students', f.dataset.id); const v = g('t'); if (s && v) { s.topics = (s.topics || []).concat([{ t: v, st: 'visto' }]); commit(); setTimeout(() => { const i = $(`[data-f=topicAdd][data-id="${CSS.escape(s.id)}"] input`); if (i) i.focus(); }, 0); } }
  else if (k === 'app') {
    const a = c.id ? byId('apps', c.id) : { id: uid(), docs: DEFAULT_DOCS.map(t => ({ t, d: false })), letters: [] };
    const checked = fd.getAll('doc').map(Number);
    a.docs = (a.docs || []).map((d, i) => ({ t: d.t, d: checked.includes(i) }));
    if (g('newdoc')) a.docs.push({ t: g('newdoc'), d: false });
    a.letters = (a.letters || []).map((l, i) => ({ who: l.who, st: g('letter' + i) || l.st }));
    if (g('newletter')) a.letters.push({ who: g('newletter'), st: 'pedir' });
    Object.assign(a, { uni: g('uni'), program: g('program'), deadline: g('deadline') || null, status: g('status') || 'idea', url: g('url'), notes: g('notes') });
    if (!c.id) db.apps.push(a);
    const reopen = g('newdoc') || g('newletter');
    commit(); if (reopen) editApp(a.id); else { closeSheet(); toast('Guardado'); }
  }
  else if (k === 'resume') { const t = byId('tasks', f.dataset.id); if (t) t.resume = g('resume') || null; closeSheet(); commit(); toast(t && t.resume ? 'Apuntado: lo verás al volver a esta tarea' : 'Sesión terminada'); }
  else if (k === 'closeFirst') {
    const fid = g('first'); db.tasks.forEach(t => { if (t.first) t.first = null; });
    if (fid) { const t = byId('tasks', fid); if (t) { t.first = addDays(T(), 1); t.plan = addDays(T(), 1); } }
    db.settings.lastClose = T(); closeSheet(); commit(); toast('Jornada cerrada. Hasta mañana');
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ch === 'rStep') {
    const h = byId('habits', t.dataset.id); if (!h) return; const d = T();
    h.steps_log = Object.assign({}, h.steps_log); const cur = new Set(h.steps_log[d] || []);
    if (t.checked) cur.add(+t.dataset.i); else cur.delete(+t.dataset.i);
    h.steps_log[d] = [...cur]; h.log = Object.assign({}, h.log);
    if (cur.size === h.steps.length) { h.log[d] = 1; toast(`${h.title} completada`); } else delete h.log[d];
    for (const k of Object.keys(h.steps_log)) if (k < addDays(d, -30)) delete h.steps_log[k];
    commit(); openRoutine(h.id);
  }
});
setInterval(() => { if (ui.view === 'escritorio' && sheet.hidden) render(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && ui.view === 'escritorio') wakeOn(); });
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* nada */ }


/* ---------- deslizar la agenda ---------- */
function agShift(dir) {
  ui.slide = dir > 0 ? 'from-right' : 'from-left';
  if (ui.agMode === 'semana') ui.week = addDays(ui.week, 7 * dir);
  else { const d = fromDs(ui.week); ui.week = ds(new Date(d.getFullYear(), d.getMonth() + dir, 1)); }
  render(); ui.slide = '';
}
let swX = null, swY = null, swT = 0;
document.addEventListener('touchstart', e => {
  if (ui.view !== 'agenda' || !e.target.closest('#agswipe') || e.touches.length !== 1) { swX = null; return; }
  swX = e.touches[0].clientX; swY = e.touches[0].clientY; swT = Date.now();
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (swX == null) return;
  const dx = e.touches[0].clientX - swX, dy = e.touches[0].clientY - swY;
  const el = $('#agswipe'); if (el && Math.abs(dx) > Math.abs(dy) * 1.3) el.style.transform = `translateX(${dx * 0.35}px)`;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (swX == null) return;
  const t = e.changedTouches[0]; const dx = t.clientX - swX, dy = t.clientY - swY;
  const el = $('#agswipe'); if (el) el.style.transform = '';
  swX = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - swT < 800) agShift(dx < 0 ? 1 : -1);
});
let wheelAcc = 0, wheelT = null, wheelLock = 0;
document.addEventListener('wheel', e => {
  if (ui.view !== 'agenda' || !e.target.closest('#agswipe') || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  if (Date.now() < wheelLock) return;
  wheelAcc += e.deltaX; clearTimeout(wheelT); wheelT = setTimeout(() => { wheelAcc = 0; }, 200);
  if (Math.abs(wheelAcc) > 120) { agShift(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; wheelLock = Date.now() + 600; }
}, { passive: false });
document.addEventListener('keydown', e => {
  if (ui.view !== 'agenda' || !sheet.hidden || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
  if (e.key === 'ArrowRight') agShift(1); else if (e.key === 'ArrowLeft') agShift(-1);
});

/* ---------- eventos ---------- */
let wipeArmed = false;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (e.target === sheet) { closeSheet(); return; }
  if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  const mail = () => GC.mail.find(m => mailKey(m) === id);
  const acts = {
    close: () => { if (b.tagName !== 'A') e.preventDefault(); closeSheet(); },
    more: moreMenu, search: () => { if (!sheet.hidden) closeSheet(); openSearch(); }, new: newChooser,
    cmd: () => { const c = cmdList[+id]; if (c) c[1](); },
    toggle: () => toggleTask(id),
    editTask: () => editTask(id), editEvent: () => editEvent(id), editDate: () => editDate(id), editLink: () => editLink(id), editProject: () => editProject(id),
    editExt: () => { const g = GC.events.get(id); if (g) editEvent(null, {}, g); },
    editDesc: () => editDesc(id), editTpl: () => editTpl(id), newTpl: () => editTpl(null),
    useTpl: () => useTpl(id, b.dataset.p || null), tplFor: () => tplChooser(id),
    saveTpl: () => {
      const f = b.closest('form'); const fd = new FormData(f);
      const subs = $$('.sub input[type=text]', f).map(i => i.value.trim()).filter(Boolean);
      db.templates.push({ id: uid(), name: String(fd.get('title') || 'Plantilla').trim(), title: String(fd.get('title') || ''), project: fd.get('project') || null, est: +fd.get('est') || null, prio: +fd.get('prio') || 0, subtasks: subs });
      save(); toast('Plantilla guardada');
    },
    newTask: () => editTask(null, { plan: ui.view === 'hoy' ? T() : null, project: ui.tp || (ui.view === 'proyecto' ? ui.pid : null) }),
    newEvent: () => editEvent(null, { date: b.dataset.d || T() }),
    newFixed: () => editEvent(null, { repeat: 'weekly', days: [wd(T())] }),
    newDate: () => editDate(null), newLink: () => editLink(null), newProject: () => editProject(null),
    newNote: () => { closeSheet(); location.hash = '#notas'; setTimeout(() => $('#nt') && $('#nt').focus(), 50); },
    planToday: () => { const t = byId('tasks', id); if (t) { t.plan = T(); commit(); toast('Planificada para hoy'); } },
    addSub: addSubRow,
    delSub: () => b.closest('.sub').remove(),
    subOpen: () => { if (ui.open.has(id)) ui.open.delete(id); else ui.open.add(id); render(); },
    subDel: () => { const t = byId('tasks', id); if (t) { t.subtasks.splice(+b.dataset.i, 1); commit(); } },
    sheetDel: async () => {
      const c = sheetCtx; closeSheet();
      if (c.kind === 'ext') { await gTry(async () => { await calApi(c.ext.src).remove(c.ext.cal, c.ext.gid); GC.events.delete(evKey(c.ext)); saveGC(); }, 'Eliminado de ' + (c.ext.src === 'g' ? 'Google Calendar' : 'Outlook')); render(); return; }
      remove({ task: 'tasks', event: 'events', date: 'dates', link: 'links', project: 'projects', note: 'notes', tpl: 'templates' }[c.kind], c.id);
    },
    toastAct: () => { const f = toastFn; hideToast(); if (f) f(); },
    prev: () => agShift(-1),
    next: () => agShift(1),
    thisWeek: () => { ui.week = ui.agMode === 'semana' ? mondayOf(T()) : T().slice(0, 8) + '01'; render(); },
    agMode: () => { ui.agMode = b.dataset.m; ui.week = ui.agMode === 'semana' ? mondayOf(ui.week) : ui.week.slice(0, 8) + '01'; render(); },
    gotoWeek: () => { ui.agMode = 'semana'; ui.week = mondayOf(b.dataset.d); if (ui.view !== 'agenda') location.hash = '#agenda'; else render(); },
    fixed: fixedList,
    huecos: huecosSheet,
    huecoPick: () => { const s = +b.dataset.s, dur = +b.dataset.dur; const sc = pj().sharedCal; editEvent(null, { title: 'Plan juntos', date: b.dataset.d, start: fromMin(s), end: fromMin(Math.min(s + dur, 1439)), cal: sc && gConnected() ? 'g|' + sc : undefined }); },
    fbTest: async () => {
      const p = pj(); toast('Comprobando…');
      try { const r = await G.freeBusy([p.email], T(), addDays(T(), 7)); const c = r[p.email] || {}; toast(c.errors && c.errors.length ? 'Aún no tienes acceso a su disponibilidad' : `Perfecto: ves su disponibilidad (${(c.busy || []).length} ratos ocupados esta semana)`); }
      catch (er) { toast(gErr(er)); }
    },
    tf: () => { ui.tf = b.dataset.k; ui.tp = null; ui.tag = null; render(); }, tp: () => { ui.tp = id; ui.tag = null; render(); },
    noteTask: () => { const n = byId('notes', id); const p = parse(n.text, new Date(), db.projects); editTask(null, { title: (p.title || n.text).slice(0, 120), due: p.date, prio: p.prio, est: p.minutes, project: n.project, notes: n.text.length > 80 ? n.text : '', fromNote: id }); },
    noteEvent: () => { const n = byId('notes', id); const p = parse(n.text, new Date(), db.projects); editEvent(null, { title: (p.title || n.text).slice(0, 120), date: p.date || T(), start: p.time, end: p.end, notes: n.text.length > 80 ? n.text : '', fromNote: id }); },
    noteEdit: () => editNote(id), noteDel: () => remove('notes', id),
    openLink: () => { const l = byId('links', id); if (l) window.open(safeUrl(l.url), '_blank', 'noopener'); },
    webEdit: () => { ui.webEdit = !ui.webEdit; render(); },
    linkUp: () => { if (move(db.links, +b.dataset.i, -1)) { reord(db.links); commit(); } }, linkDown: () => { if (move(db.links, +b.dataset.i, 1)) { reord(db.links); commit(); } },
    panelUp: () => { move(db.settings.panels, +b.dataset.i, -1); commit(); }, panelDown: () => { move(db.settings.panels, +b.dataset.i, 1); commit(); },
    projLinkDel: () => { const p = proj(id); p.links = p.links.filter((_, i) => i !== +b.dataset.i); commit(); },
    theme: () => { db.settings.theme = b.dataset.k; applySettings(); commit(); },
    accent: () => { db.settings.accent = b.dataset.c; applySettings(); commit(); },
    density: () => { db.settings.density = b.dataset.k; applySettings(); commit(); },
    export: exportData,
    wipe: () => {
      if (!wipeArmed) { wipeArmed = true; b.textContent = 'Pulsa otra vez para borrarlo todo'; setTimeout(() => { wipeArmed = false; if (b.isConnected) b.textContent = 'Borrar todo'; }, 4000); return; }
      wipeArmed = false; const keep = { google: gs(), ms: ms(), pareja: pj() }; db = fresh(); Object.assign(db.settings, keep); applySettings(); commit(); toast('Todo borrado');
    },
    install: async () => { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); } },
    copyUri: () => { navigator.clipboard && navigator.clipboard.writeText(G.redirectUri()).then(() => toast('Copiado'), () => toast(G.redirectUri())); },
    gConnect: () => { if (!gs().clientId) { location.hash = '#ajustes'; return; } G.signIn({ clientId: gs().clientId, hint: gs().email && gs().email.includes('@') ? gs().email : undefined }); },
    gForget: () => { gs().clientId = ''; gs().email = ''; G.signOut(); commit(); },
    gOut: () => { G.signOut(); gs().email = ''; for (const [k, ev] of GC.events) if (ev.src === 'g') GC.events.delete(k); GC.mail = GC.mail.filter(m => m.src !== 'g'); saveGC(); commit(); toast('Google desconectado'); },
    msConnect: () => { if (!ms().clientId) { location.hash = '#ajustes'; return; } MS.signIn({ clientId: ms().clientId, hint: id || undefined }); },
    msForget: () => { ms().accounts.forEach(x => MS.forget(x.id)); ms().clientId = ''; ms().accounts = []; commit(); },
    msRemove: () => { MS.forget(id); ms().accounts = ms().accounts.filter(x => x.id !== id); for (const [k, ev] of GC.events) if (ev.src === 'ms:' + id) GC.events.delete(k); GC.mail = GC.mail.filter(m => m.src !== 'ms:' + id); saveGC(); if ((db.settings.target || '').startsWith('ms:' + id)) db.settings.target = ''; commit(); toast('Cuenta quitada'); },
    msTodo: () => importTodo(id),
    syncNow: () => syncAll(true),
    mailKind: () => { db.settings.mailKind = b.dataset.k; save(); GC.mail = []; GC.mailAt = 0; render(); refreshMail(true).then(render, er => toast(gErr(er))); },
    mailSrc: () => { ui.mailSrc = b.dataset.k; render(); },
    mailRefresh: () => { refreshMail(true).then(() => { render(); toast('Correo actualizado'); }, er => toast(gErr(er))); },
    mailArchive: () => {
      const m = mail(); if (!m) return; GC.mail = GC.mail.filter(x => x !== m); render(); saveGC();
      const p = m.src === 'g' ? G.gmail.modify(m.id, [], ['INBOX']) : msApi(m.src.slice(3)).mail.archive(m.id);
      p.then(() => toast('Archivado'), er => { toast(gErr(er)); GC.mail.push(m); GC.mail.sort((x, y) => y.date - x.date); render(); });
    },
    mailRead: () => {
      const m = mail(); if (!m) return; m.unread = false; if (db.settings.mailKind === 'unread') GC.mail = GC.mail.filter(x => x !== m); render(); saveGC();
      (m.src === 'g' ? G.gmail.modify(m.id, [], ['UNREAD']) : msApi(m.src.slice(3)).mail.read(m.id)).catch(er => toast(gErr(er)));
    },
    mailTask: () => { const m = mail(); if (!m) return; editTask(null, { title: m.subject, notes: `De: ${m.from}\n[Abrir el correo](${mailLink(m)})`, plan: T() }); },
    mailOpen: () => { const m = mail(); if (m) window.open(mailLink(m), '_blank', 'noopener'); }
  };
  if (acts[a]) acts[a]();
});
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.f; if (!k) return;
  e.preventDefault();
  const v = ((f.elements.t || f.elements.q || {}).value || '').trim();
  const refocus = sel => setTimeout(() => { const i = $(sel); if (i) i.focus(); }, 0);
  const quickTask = extra => { const p = parse(v, new Date(), db.projects); db.tasks.push(Object.assign({ id: uid(), created: Date.now(), done: false, title: p.title || v, due: p.date, plan: null, time: null, est: p.minutes, prio: p.prio, project: p.project, repeat: null, subtasks: [], notes: '', tags: p.tags || [] }, extra(p))); };
  if (k === 'capture') { if (v) { f.reset(); addFromText(v); preview(); } }
  else if (k === 'addToday') { if (v) { quickTask(p => ({ due: p.date && p.date !== T() ? p.date : null, plan: T() })); commit(); refocus('[data-f=addToday] input'); } }
  else if (k === 'addTask') { if (v) { quickTask(p => ({ plan: ui.tf === 'hoy' && !ui.tp ? T() : null, project: p.project || ui.tp || null })); commit(); refocus('[data-f=addTask] input'); } }
  else if (k === 'addTaskProj') { if (v) { quickTask(p => ({ project: p.project || ui.pid })); commit(); refocus('[data-f=addTaskProj] input'); } }
  else if (k === 'subAdd') { const t = byId('tasks', f.dataset.id); if (v && t) { t.subtasks = (t.subtasks || []).concat([{ t: v, d: false }]); commit(); refocus(`[data-f=subAdd][data-id="${CSS.escape(t.id)}"] input`); } }
  else if (k === 'addNote' || k === 'noteBig') { if (v) { db.notes.push({ id: uid(), text: v, created: Date.now(), project: (f.elements.project && f.elements.project.value) || null }); commit(); toast('Apuntado'); } }
  else if (k === 'addNoteProj') { if (v) { db.notes.push({ id: uid(), text: v, created: Date.now(), project: ui.pid }); commit(); refocus('[data-f=addNoteProj] input'); } }
  else if (k === 'projLink') { if (v) { const m = v.match(/^(.*?)\s*(https?:\/\/\S+)$/i) || v.match(/^(.*?)\s*(\S+\.\S+)$/); const p = proj(ui.pid); p.links = (p.links || []).concat([{ name: m ? m[1].trim() : '', url: safeUrl(m ? m[2] : v) }]); commit(); refocus('[data-f=projLink] input'); } }
  else if (k === 'name') { db.settings.name = (f.elements.n.value || '').trim(); commit(); toast('Guardado'); }
  else if (k === 'clientId') { const c = (f.elements.c.value || '').trim(); if (!/\.apps\.googleusercontent\.com$/.test(c)) { toast('Eso no parece un ID de cliente de Google'); return; } gs().clientId = c; commit(); toast('Guardado. Ahora pulsa «Conectar con Google»'); }
  else if (k === 'msClientId') { const c = (f.elements.c.value || '').trim(); if (!/^[0-9a-f-]{36}$/i.test(c)) { toast('Eso no parece un Id. de aplicación (son 36 caracteres con guiones)'); return; } ms().clientId = c; commit(); toast('Guardado. Ahora pulsa «Añadir cuenta de Microsoft»'); }
  else if (k === 'pareja') { const p = pj(); p.name = f.elements.name.value.trim(); p.email = f.elements.email.value.trim(); p.sharedCal = f.elements.sharedCal.value; commit(); toast('Guardado'); }
  else if (!PLUS_FORMS.has(k) && !PLUS5_FORMS.has(k)) saveForm(f);
});
let prevT = null;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'cap') preview();
  if (t.id === 'q') runSearch(t.value);
  if (t.id === 'ttitle') { const p = $('#tprev'); p.hidden = !MD.hasMath(t.value); p.innerHTML = md1(t.value); clearTimeout(prevT); prevT = setTimeout(() => MD.typeset(p), 250); }
  if (t.id === 'tnotes') { const p = $('#nprev'); p.hidden = !t.value.trim(); clearTimeout(prevT); prevT = setTimeout(() => { p.innerHTML = MD.render(t.value); MD.typeset(p); }, 300); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'repeat' && t.type === 'radio') { $$('[data-show]', panel).forEach(el => { el.hidden = el.dataset.show !== t.value; }); }
  if (t.name === 'cal' && t.tagName === 'SELECT') { const el = $('[data-cal-local]', panel); if (el) el.hidden = t.value !== 'local'; }
  if (t.dataset.ch === 'panel') { const p = db.settings.panels.find(p => p.id === t.dataset.id); p.on = t.checked; commit(); }
  if (t.dataset.ch === 'accent') { db.settings.accent = t.value; applySettings(); commit(); }
  if (t.dataset.ch === 'import' && t.files[0]) importData(t.files[0]);
  if (t.dataset.ch === 'calOn') { const real = t.dataset.src === 'g' ? gs().cals.find(x => x.id === t.dataset.id) : ((msAcc(t.dataset.src.slice(3)) || {}).cals || []).find(x => x.id === t.dataset.id); if (real) real.on = t.checked; GC.ranges = {}; commit(); }
  if (t.dataset.ch === 'target') { db.settings.target = t.value; commit(); }
  if (t.dataset.ch === 'gopt') { gs()[t.dataset.k] = t.checked; commit(); if (t.checked) syncAll(false); }
  if (t.dataset.ch === 'msMail') { const a = msAcc(t.dataset.id); if (a) { a.mail = t.checked; commit(); refreshMail(true).then(render); } }
  if (t.dataset.ch === 'noteChk') { const n = byId('notes', t.dataset.id); if (n) { n.text = toggleMdCheck(n.text, +t.dataset.n); commit(); } }
  if (t.dataset.ch === 'descChk') { const p = proj(t.dataset.id); if (p) { p.desc = toggleMdCheck(p.desc, +t.dataset.n); commit(); } }
  if (t.dataset.ch === 'subChk') {
    const k = byId('tasks', t.dataset.id); if (!k) return;
    k.subtasks[+t.dataset.i].d = t.checked; commit();
    if (t.checked && !k.done && k.subtasks.every(s => s.d)) toast('Todos los pasos hechos', 'Completar tarea', () => toggleTask(k.id));
  }
  if (t.id === 'nm') { db.settings.name = t.value.trim(); save(); }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!sheet.hidden) closeSheet(); openSearch(); }
  else if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.id === 'nt') e.target.form.requestSubmit();
  else if (e.key === 'Enter' && e.target.id === 'q') { e.preventDefault(); const r = $('#results .res'); if (r) r.click(); }
  else if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('subtxt')) { e.preventDefault(); if (e.target.value.trim()) addSubRow(); }
});

/* arrastrar tareas a un día */
document.addEventListener('dragstart', e => { const el = e.target.closest && e.target.closest('[data-drag]'); if (el) { e.dataTransfer.setData('text/plain', el.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', e => {
  const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault();
  const t = byId('tasks', e.dataTransfer.getData('text/plain'));
  if (t) { t.plan = d.dataset.drop; commit(); toast('Planificada: ' + dueLabel(t.plan)); }
});

window.addEventListener('hashchange', route);
window.addEventListener('storage', e => { if (e.key === KEY) { db = load(); rebuildSnap(); applySettings(); render(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (db.settings.theme === 'auto') applySettings(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (ui.view === 'ajustes') render(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (sheet.hidden) render();
  if (anyOnline() && Date.now() - GC.lastSync > 2 * 60000) syncAll(false);
});
window.addEventListener('online', () => { if (anyOnline()) syncAll(false); });
setInterval(() => { if (ui.view === 'hoy' && sheet.hidden && !['INPUT', 'TEXTAREA'].includes(document.activeElement && document.activeElement.tagName)) render(); }, 60000);
setInterval(() => { if (!document.hidden && anyOnline()) syncAll(false, true); }, 5 * 60000);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- arranque ---------- */
(async () => {
  applySettings();
  const back = G.handleRedirect();
  const msBack = ms().clientId ? await MS.handleRedirect(ms().clientId) : null;
  route();
  handleIncoming();
  if (msBack) {
    if (msBack.ok) afterMsConnect(msBack.account);
    else if (!msBack.silent) toast(/AADSTS65001|AADSTS90094|admin/i.test(msBack.error || '') ? 'Esa cuenta necesita aprobación del administrador (la Universidad no deja conectar apps externas)' : 'No se pudo conectar con Microsoft: ' + msBack.error);
    return;
  }
  if (back) {
    if (back.ok && back.silent && gs().email) syncAll(false);
    else if (back.ok) { toast('Conectado con Google'); afterConnect(); }
    else if (!back.silent) toast(back.error === 'access_denied' ? 'Has cancelado la conexión con Google' : 'No se pudo conectar con Google (' + back.error + ')');
  } else if (gConnected() && !G.valid() && navigator.onLine && !sessionStorage.getItem('centralita.silent')) {
    sessionStorage.setItem('centralita.silent', '1');
    G.signIn({ clientId: gs().clientId, silent: true, hint: gs().email.includes('@') ? gs().email : undefined });
    return;
  } else if (anyOnline()) syncAll(false);
  const params = new URLSearchParams(location.search);
  if (params.get('accion') === 'enfoque') { history.replaceState(null, '', location.pathname + '#hoy'); setTimeout(focusChooser, 150); }
  if (params.get('accion') === 'nuevo') { history.replaceState(null, '', location.pathname + '#hoy'); setTimeout(() => $('#cap') && $('#cap').focus(), 100); }
})();
})();
