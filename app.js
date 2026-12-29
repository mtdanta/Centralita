/* Centralita — etapa 3 */
(() => {
'use strict';
const { parse, pad, ds, addMinutes } = window.CentralitaParse;
const MD = window.CentralitaMD;
const G = window.CentralitaGoogle;
const MS = window.CentralitaMS;
const VERSION = '6.34.1';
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
  pin: '<path d="M9 4h6l-1 6 4 4H6l4-4-1-6z"/><path d="M12 14v7"/>',
  campana: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  ojoNo: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.7 8.6 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  grip: '<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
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
  ampliar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>',
  reducir: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6"/>',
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
  diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  pegar: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h4"/>',
  camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  carrera: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 7 5-3 5 3-1.5-7"/>',
  personas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.8.1 4.8 1.8 5.5 4.9"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  billete: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 5v2M14 11v2M14 17v2"/>',
  luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  clases: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c3 2 7 2 10 0v-5"/>',
  candidaturas: '<path d="M4 20V6l8-3 8 3v14"/><path d="M9 20v-5h6v5M9 9h.01M15 9h.01"/>',
  resumen: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  plan: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>'
};
const ic = (n, w = 20) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- datos ---------- */
const LS = window.CStore || { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v), remove: k => localStorage.removeItem(k) };
const KEY = 'centralita.v1';
const COLS = ['tasks', 'events', 'dates', 'notes', 'projects', 'links', 'templates', 'habits', 'lists', 'focus', 'students', 'lessons', 'apps', 'merits', 'people', 'confs', 'groups', 'questions', 'iq', 'cvdoc', 'tickets'];
const PANELS = { agenda: 'Agenda de hoy', tareas: 'Tareas para hoy', habitos: 'Hábitos de hoy', enfoque: 'Enfoque', correo: 'Correo sin atender', pareja: 'Los dos', fechas: 'Fechas importantes', proyectos: 'Proyectos', notas: 'Bandeja de ideas', accesos: 'Accesos rápidos', semana: 'Próximos 7 días', paseo: 'Pregunta para el paseo' };
const NEW_PANELS_ON = ['correo', 'proyectos', 'pareja', 'habitos', 'paseo'];
const freshGoogle = () => ({ clientId: '', email: '', extra: [], cals: [], blocks: false, tasksMirror: false, mail: true, tasksList: '' });
const fresh = () => ({
  v: 4, tasks: [], events: [], dates: [], notes: [], tickets: [], tomb: {}, habits: [], focus: [],
  students: [], lessons: [], apps: [], merits: [], people: [], confs: [], groups: [], questions: [], iq: [], cvdoc: [],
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
    panels: Object.keys(PANELS).map(id => ({ id, on: !['semana', 'proyectos', 'notas', 'accesos', 'enfoque', 'pareja'].includes(id) })),
    google: freshGoogle(), ms: { clientId: '', accounts: [] }, pareja: { name: '', email: '', sharedCal: '' }
  }
});
function upgrade(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('formato');
  d = Object.assign({}, d);
  // defensivo: cualquier colección rara (null, objetos sin id…) se limpia en vez de romper la app
  for (const c of COLS) if (c in d) d[c] = Array.isArray(d[c]) ? d[c].filter(x => x && typeof x === 'object' && x.id != null) : undefined;
  for (const c of COLS) if (d[c] === undefined) delete d[c];
  if (d.settings && (typeof d.settings !== 'object' || Array.isArray(d.settings))) delete d.settings;
  if (d.settings && !Array.isArray(d.settings.panels)) { d.settings = Object.assign({}, d.settings); delete d.settings.panels; }
  if (d.tomb && typeof d.tomb !== 'object') delete d.tomb;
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
  for (const c of ['merits', 'people', 'confs', 'groups', 'questions', 'iq', 'cvdoc']) out[c] = d[c] || [];
  out.settings.hiddenViews = ds0.hiddenViews || [];
  out.lists.forEach(l => { if (!out.settings.m628 && !l.kind) { if (/paper|lectura|leer/i.test(l.name)) l.kind = 'lectura'; else if (!out.settings.m628 && /peli|serie/i.test(l.name)) l.kind = 'pelis'; else if (!out.settings.m628 && /compra|s[uú]per/i.test(l.name)) l.kind = 'compra'; else if (!out.settings.m628 && /regalo/i.test(l.name)) l.kind = 'regalos'; } }); out.settings.m628 = 1;
  out.settingsU = d.settingsU || {};
  if (d.isNew) out.isNew = true;
  out.v = 4;
  return out;
}
var loadBroken = '';
let db = load();
// «nuevo»: dispositivo recién instalado; sus ajustes por defecto pierden ante los de cualquier otro dispositivo al sincronizar
// Si los datos no se pueden leer NO se arranca vacío encima: se guarda el original aparte y se bloquea el guardado
function load() {
  let raw = null;
  try {
    raw = LS.get(KEY);
    if (!raw && window.CStore && CStore.unreadable && CStore.unreadable(KEY)) { loadBroken = 'cifrado'; return fresh(); }
    return raw ? upgrade(JSON.parse(raw)) : Object.assign(fresh(), { isNew: true });
  } catch (e) {
    try { if (raw && !LS.get(KEY + '.corrupt')) LS.set(KEY + '.corrupt', raw); } catch (e2) { /* sin sitio */ }
    loadBroken = 'formato'; return fresh();
  }
}
const gs = () => db.settings.google;
const ms = () => db.settings.ms;
const pj = () => db.settings.pareja;

/* Marcas de cambio para sincronizar entre dispositivos */
let snap = new Map();
const strip = x => { const { u, ...r } = x; return JSON.stringify(r); };
/* Ajustes: cada ajuste lleva su propia marca de tiempo, para que al sincronizar gane el que se cambió más tarde y no el dispositivo más reciente */
const SET_SPLIT = ['google', 'ms', 'pareja', 'work', 'focusLen', 'push', 'arxiv'];
const SET_LOCAL = ['u', 'lastOpen'];
function setPaths(st) {
  const out = {};
  for (const [k, v] of Object.entries(st || {})) {
    if (SET_LOCAL.includes(k)) continue;
    if (SET_SPLIT.includes(k) && v && typeof v === 'object' && !Array.isArray(v)) for (const [k2, v2] of Object.entries(v)) out[k + '.' + k2] = JSON.stringify(v2);
    else out[k] = JSON.stringify(v);
  }
  return out;
}
function setGet(st, path) { const [a, b2] = path.split('.'); return b2 === undefined ? st[a] : (st[a] || {})[b2]; }
function setPut(st, path, v) { const [a, b2] = path.split('.'); if (b2 === undefined) st[a] = v; else { st[a] = st[a] && typeof st[a] === 'object' ? st[a] : {}; st[a][b2] = v; } }
// reloj «lógico»: nunca marca un cambio con una hora anterior a la última vista, aunque otro dispositivo tenga el reloj adelantado
let hlcMax = 0;
function seeClock() { let m = 0; for (const c of COLS) for (const x of db[c]) if (x.u > m) m = x.u; for (const v of Object.values(db.settingsU || {})) if (v > m) m = v; for (const v of Object.values(db.tomb || {})) if (v > m) m = v; hlcMax = Math.max(hlcMax, Math.min(m, Date.now() + 366 * 864e5)); }
function rebuildSnap() { seeClock(); snap = new Map(); for (const c of COLS) for (const x of db[c]) snap.set(c + ':' + x.id, strip(x)); for (const [k, v] of Object.entries(setPaths(db.settings))) snap.set('S:' + k, v); }
function stamp() {
  const now = Math.max(Date.now(), hlcMax + 1); const seen = new Set(); let changed = false;
  for (const c of COLS) for (const x of db[c]) {
    const k = c + ':' + x.id; seen.add(k); const s = strip(x);
    if (snap.get(k) !== s) { x.u = now; snap.set(k, s); delete db.tomb[x.id]; changed = true; }
  }
  for (const k of [...snap.keys()]) if (!k.startsWith('S:') && !seen.has(k)) { db.tomb[k.slice(k.indexOf(':') + 1)] = now; snap.delete(k); changed = true; }
  db.settingsU = db.settingsU || {};
  const blankV = v => v == null || v === '""' || v === '[]' || v === 'null' || v === '{}';
  for (const [k, v] of Object.entries(setPaths(db.settings))) if (snap.get('S:' + k) !== v) {
    // un ajuste que aparece por primera vez vacío es un valor por defecto, no un cambio tuyo: no lleva marca y no pisa lo de otros dispositivos
    if (!snap.has('S:' + k) && blankV(v) && db.settingsU[k] == null) { snap.set('S:' + k, v); continue; }
    db.settingsU[k] = now; snap.set('S:' + k, v); changed = true;
  }
  if (changed) hlcMax = now;
  return changed;
}
function persist() { if (loadBroken) return; try { LS.set(KEY, JSON.stringify(db)); try { localStorage.setItem('centralita.look', JSON.stringify(lookNow())); } catch (e) { /* nada */ } } catch (e) { toast('No se ha podido guardar en este dispositivo'); } }
let saveT = null;
function save(quiet) { const changed = stamp(); clearTimeout(saveT); saveT = setTimeout(persist, 120); if (changed && !quiet) schedulePush(); }
function commit() { save(); render(); if (typeof lsSoon === 'function' && db.lists.some(l => l.sh && !l.sh.gone && lsDirty(l))) lsSoon(); clearTimeout(commit.pt); commit.pt = setTimeout(() => { if (typeof pushSchedule === 'function') pushSchedule(false, true); notifSweep(); }, 1500); }
rebuildSnap();
try {
  if (!localStorage.getItem('centralita.fix-olfw')) {
    db.settingsU = db.settingsU || {};
    if (Array.isArray(db.settings.olfw) && db.settings.olfw.length) db.settingsU.olfw = Math.max(Date.now(), hlcMax + 1);
    else { delete db.settings.olfw; delete db.settingsU.olfw; }
    rebuildSnap(); if (!db.isNew) persist(); localStorage.setItem('centralita.fix-olfw', '1');
  }
} catch (e) { /* nada */ }

const proj = id => db.projects.find(p => p.id === id);
const byId = (col, id) => db[col].find(x => x.id === id);

/* ---------- cuentas y calendarios ---------- */
const GKEY = 'centralita.gcache';
const GC = { events: new Map(), ranges: {}, mail: [], mailAt: 0, lastSync: 0, status: '', err: '', msErr: {} };
const evKey = e => (e.src || 'g') + '|' + e.cal + '|' + e.gid;
try {
  const c = JSON.parse(LS.get(GKEY) || '{}');
  (c.events || []).forEach(e => { e.src = e.src || 'g'; GC.events.set(evKey(e), e); });
  GC.mail = (c.mail || []).map(m => Object.assign({ src: 'g' }, m)); GC.mailAt = c.mailAt || 0; GC.lastSync = c.lastSync || 0;
} catch (e) { /* vacía */ }
let gcT = null;
function saveGC() { clearTimeout(gcT); gcT = setTimeout(() => { try { LS.set(GKEY, JSON.stringify({ events: [...GC.events.values()], mail: GC.mail, mailAt: GC.mailAt, lastSync: GC.lastSync })); } catch (e) { /* lleno */ } }, 300); }
const gConnected = () => !!(gs().clientId && gs().email);
const gOnline = () => gConnected() && G.valid();
const msAcc = id => ms().accounts.find(a => a.id === id);
const msLive = () => ms().clientId ? ms().accounts.filter(a => MS.hasToken(a.id)) : [];
const msApi = id => MS.client(ms().clientId, id);
const gxs = () => gs().extra || [];
const gxLive = () => gs().clientId ? gxs().filter(a => G.valid(a.email)) : [];
const gxSrc = src => src && src.startsWith('gx:') ? src.slice(3) : null;
const gmailFor = src => src === 'g' ? G.gmail : G.client(gxSrc(src)).gmail;
const anyOnline = () => gOnline() || msLive().length > 0 || gxLive().length > 0;
const srcLabel = src => src === 'g' ? 'Google' : gxSrc(src) || (msAcc(src.slice(3)) || {}).email || 'Outlook';
function allCals() {
  const out = [];
  if (gConnected()) gs().cals.forEach(c => out.push(Object.assign({ src: 'g' }, c)));
  if (gs().clientId) gxs().forEach(a => (a.cals || []).forEach(c => out.push(Object.assign({ src: 'gx:' + a.email, acct: a.email }, c))));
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
const calApi = src => src === 'g' ? G.cal : gxSrc(src) ? G.client(gxSrc(src)).cal : msApi(src.slice(3)).cal;
const srcOnline = src => src === 'g' ? gOnline() : gxSrc(src) ? G.valid(gxSrc(src)) : MS.hasToken(src.slice(3));
/* Avisos: cada evento o tarea con hora puede tener el suyo (minutos antes; -1 = sin aviso).
   Sin elegir, vale el general de Ajustes (10 min). Los de Google/Outlook se guardan aparte, por evento. */
const leadDef = () => db.settings.lead == null ? 10 : db.settings.lead;
const rmdMap = () => (db.settings.rmd = db.settings.rmd || {});
function remOf(it) {
  let v;
  if (it.k === 'task') v = (byId('tasks', it.id) || {}).remind;
  else if (it.k === 'event') v = (byId('events', it.id) || {}).remind;
  else if (it.k === 'ext') v = rmdMap()[it.id];
  else if (it.k === 'tk') { v = (byId('tickets', it.id) || {}).remind; if (v == null || v === '') return 60; } // un tren: aviso una hora antes
  return v == null || v === '' ? leadDef() : +v;
}
const REM_OPTS = [[-1, 'Sin aviso'], [0, 'Al empezar'], [5, '5 min antes'], [10, '10 min antes'], [15, '15 min antes'], [30, '30 min antes'], [60, '1 h antes'], [120, '2 h antes'], [1440, '1 día antes']];
const remLabel = m => m < 0 ? 'Sin aviso' : m === 0 ? 'al empezar' : m >= 1440 ? '1 día antes' : m >= 60 ? (m / 60) + ' h antes' : m + ' min';
const remSelect = cur => `<label class="f">Aviso<select name="remind"><option value="" ${cur == null || cur === '' ? 'selected' : ''}>Como siempre (${esc(remLabel(leadDef()))})</option>${REM_OPTS.map(([v, n]) => `<option value="${v}" ${cur !== '' && cur != null && +cur === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
function putItem(raw, src, calId) {
  const c = calOf(src, calId) || { id: calId, name: '', color: COLORS[0] };
  const it = calApi(src).toItem(raw, c); it.src = src; GC.events.set(evKey(it), it); return it;
}


/* ---------- Calendarios por enlace (.ics): solo lectura, a través de tu Worker ---------- */
// El enlace de un calendario privado funciona como una contraseña: va en tus ajustes (cifrados si cifras Drive)
// y los eventos descargados se guardan en este dispositivo (cifrados si tienes PIN).
const ICSK = 'centralita.icscache';
const icsSubs = () => (Array.isArray(db.settings.ics) ? db.settings.ics : []);
const icsSub = id => icsSubs().find(x => x.id === id);
let ICS = (() => { try { return JSON.parse(LS.get(ICSK) || '{}'); } catch (e) { return {}; } })();
const icsSave = () => { try { LS.set(ICSK, JSON.stringify(ICS)); } catch (e) { /* sin sitio */ } };
// lectura completa de un .ics: repeticiones (RRULE), excepciones (EXDATE) y cambios sueltos (RECURRENCE-ID)
function icsRaw(txt) {
  const lines = txt.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const un = v => v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
  const dt = v => {
    const m = String(v).trim().match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/); if (!m) return null;
    if (!m[4]) return { d: `${m[1]}-${m[2]}-${m[3]}` };
    const x = m[7] ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    return { d: ds(x), t: pad(x.getHours()) + ':' + pad(x.getMinutes()) };
  };
  const dur = v => { const m = String(v).match(/^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/); return m ? ((+m[1] || 0) * 7 * 1440) + ((+m[2] || 0) * 1440) + ((+m[3] || 0) * 60) + (+m[4] || 0) : 0; };
  const out = []; let cur = null, depth = 0; let calName = '';
  for (const ln of lines) {
    if (ln === 'BEGIN:VEVENT') { cur = { ex: [] }; depth = 0; continue; }
    if (ln === 'END:VEVENT') { if (cur) out.push(cur); cur = null; continue; }
    if (!cur) { if (ln.startsWith('X-WR-CALNAME:')) calName = un(ln.slice(13)).trim(); continue; }
    if (ln.startsWith('BEGIN:')) { depth++; continue; } if (ln.startsWith('END:')) { depth--; continue; } if (depth > 0) continue;
    const i = ln.indexOf(':'); if (i < 0) continue;
    const key = ln.slice(0, i).split(';')[0].toUpperCase(); const val = ln.slice(i + 1);
    if (key === 'UID') cur.uid = val.trim();
    else if (key === 'SUMMARY') cur.title = un(val).trim();
    else if (key === 'DESCRIPTION') cur.notes = un(val).trim().slice(0, 4000);
    else if (key === 'LOCATION') cur.place = un(val).trim().slice(0, 300);
    else if (key === 'URL') cur.url = val.trim();
    else if (key === 'DTSTART') cur.s = dt(val);
    else if (key === 'DTEND') cur.e = dt(val);
    else if (key === 'DURATION') cur.dur = dur(val);
    else if (key === 'RRULE') cur.rr = val.trim();
    else if (key === 'EXDATE') val.split(',').forEach(v => { const x = dt(v); if (x) cur.ex.push(x.d); });
    else if (key === 'RECURRENCE-ID') { const x = dt(val); if (x) cur.rid = x.d; }
    else if (key === 'STATUS') cur.status = val.trim().toUpperCase();
    else if (key === 'TRANSP') cur.transp = val.trim().toUpperCase();
  }
  const evs = out.filter(e => e.s && e.status !== 'CANCELLED').map(e => {
    const allDay = !e.s.t;
    let len = 0; // minutos (con hora) o días (todo el día)
    if (allDay) len = e.e && e.e.d ? Math.max(1, daysBetween(e.s.d, e.e.d)) : Math.max(1, Math.round((e.dur || 1440) / 1440));
    else if (e.e && e.e.t) len = Math.max(0, daysBetween(e.s.d, e.e.d) * 1440 + toMin(e.e.t) - toMin(e.s.t)); else len = e.dur || 60;
    return { uid: e.uid || (e.title + e.s.d), title: (e.title || '(sin título)').slice(0, 300), d: e.s.d, t: e.s.t || '', allDay, len, rr: e.rr || '', ex: e.ex, rid: e.rid || '', place: e.place || '', notes: e.notes || '', url: e.url || '', free: e.transp === 'TRANSPARENT' };
  });
  return { name: calName, evs };
}
const DOWK = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
// fechas en las que cae un evento, entre from y to (incluidas)
function icsDates(e, from, to) {
  if (!e.rr) return e.d >= addDays(from, -(e.allDay ? e.len : 1)) && e.d <= to ? [e.d] : [];
  const R = {}; e.rr.split(';').forEach(p => { const [k, v] = p.split('='); if (k) R[k.toUpperCase()] = (v || '').toUpperCase(); });
  const iv = Math.max(1, +R.INTERVAL || 1), cnt = +R.COUNT || 0;
  const until = R.UNTIL ? (R.UNTIL.slice(0, 4) + '-' + R.UNTIL.slice(4, 6) + '-' + R.UNTIL.slice(6, 8)) : '9999-12-31';
  const end = until < to ? until : to; const ex = new Set(e.ex); const out = []; let n = 0;
  const push = d => { if (d < e.d) return true; n++; if (cnt && n > cnt) return false; if (d > end) return false; if (d >= addDays(from, -(e.allDay ? e.len : 1)) && !ex.has(d)) out.push(d); return true; };
  const byday = (R.BYDAY || '').split(',').filter(Boolean);
  const f = R.FREQ; let guard = 0;
  if (f === 'DAILY') { for (let d = e.d; guard++ < 3000; d = addDays(d, iv)) if (!push(d)) break; }
  else if (f === 'WEEKLY') {
    const days = byday.length ? byday.map(x => DOWK[x.slice(-2)]).filter(x => x != null).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)) : [wd(e.d)];
    let wk = addDays(e.d, -((wd(e.d) + 6) % 7));
    outer: for (; guard++ < 1500; wk = addDays(wk, 7 * iv)) { for (const x of days) { const d = addDays(wk, (x + 6) % 7); if (!push(d)) break outer; } if (wk > end) break; }
  } else if (f === 'MONTHLY' || f === 'YEARLY') {
    const [y0, m0, d0] = e.d.split('-').map(Number); const step = f === 'YEARLY' ? 12 * iv : iv;
    const bmd = R.BYMONTHDAY ? R.BYMONTHDAY.split(',').map(Number) : null;
    for (let k = 0; guard++ < 600; k += step) {
      const y = y0 + Math.floor((m0 - 1 + k) / 12), m = (m0 - 1 + k) % 12; const last = new Date(y, m + 1, 0).getDate();
      let ds_ = [];
      if (byday.length && f === 'MONTHLY') {
        for (const b of byday) { const mm = b.match(/^([+-]?\d+)?([A-Z]{2})$/); if (!mm) continue; const want = DOWK[mm[2]]; const all = []; for (let dd = 1; dd <= last; dd++) if (new Date(y, m, dd).getDay() === want) all.push(dd); const o = +mm[1] || 0; const pick = o > 0 ? [all[o - 1]] : o < 0 ? [all[all.length + o]] : all; pick.filter(Boolean).forEach(dd => ds_.push(dd)); }
      } else ds_ = (bmd || [d0]).map(x => x < 0 ? last + 1 + x : x).filter(x => x >= 1 && x <= last);
      let stop = false; for (const dd of ds_.sort((a, b) => a - b)) { if (!push(`${y}-${pad(m + 1)}-${pad(dd)}`)) { stop = true; break; } } if (stop || `${y}-${pad(m + 1)}-01` > end) break;
    }
  } else return e.d >= from && e.d <= to ? [e.d] : [];
  return out;
}
// eventos de los calendarios por enlace, por día (se recalcula al cambiar algo)
let icsMemo = null;
function icsByDay() {
  const key = icsSubs().map(x => x.id + (x.on !== false) + x.color + x.uso + x.name).join() + '|' + T() + '|' + Object.values(ICS).map(c => c.t).join();
  if (icsMemo && icsMemo.key === key) return icsMemo.map;
  const map = {}; const from = addDays(T(), -62), to = addDays(T(), 400);
  for (const sub of icsSubs()) {
    if (sub.on === false) continue; const c = ICS[sub.id]; if (!c || !c.evs) continue;
    const moved = new Set(c.evs.filter(e => e.rid).map(e => e.uid + '|' + e.rid));
    for (const e of c.evs) for (const d0 of icsDates(e, from, to)) {
      if (!e.rid && moved.has(e.uid + '|' + d0)) continue;
      const span = e.allDay ? e.len : Math.max(1, Math.ceil((toMin(e.t || '00:00') + e.len) / 1440));
      const endT = e.allDay ? '' : (() => { const m = (toMin(e.t) + e.len) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); })();
      const endD = e.allDay ? addDays(d0, e.len) : addDays(d0, Math.floor((toMin(e.t) + e.len) / 1440));
      const ev = { src: 'ics:' + sub.id, cal: sub.id, gid: e.uid + '@' + d0, title: e.title, date: d0, start: e.t, end: endT, endDate: e.allDay ? endD : (endD > d0 ? endD : ''), allDay: e.allDay, place: e.place, notes: e.notes, url: e.url, color: sub.color || COLORS[7], calName: sub.name, free: e.free || sub.uso !== 'mio', pareja: sub.uso === 'pareja', ics: true };
      for (let i = 0; i < span; i++) { const d = addDays(d0, i); (map[d] = map[d] || []).push(ev); }
    }
  }
  icsMemo = { key, map }; return map;
}
const icsOn = d => (icsByDay()[d] || []).filter((e, i, a) => a.indexOf(e) === i);
const icsFind = key => { for (const list of Object.values(icsByDay())) for (const e of list) if (evKey(e) === key) return e; return null; };
async function icsFetch(sub) {
  if (!pushBase() || !pushCfg().token) throw new Error('Necesitas tu Worker (Ajustes → Avisos con la app cerrada)');
  let r;
  try { r = await fetch(pushBase() + '/ics', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + pushCfg().token }, body: JSON.stringify({ url: sub.url }) }); }
  catch (e) { throw new Error('No llego a tu Worker'); }
  if (!r.ok) { let m = ''; try { m = (await r.json()).error || ''; } catch (e) { /* sin cuerpo */ } throw new Error(r.status === 404 ? 'Tu Worker no tiene esta función: pega su código nuevo' : m || 'HTTP ' + r.status); }
  return icsRaw(await r.text());
}
async function icsRefresh(force) {
  let changed = false;
  for (const sub of icsSubs()) {
    const c = ICS[sub.id] || {}; if (!force && c.t && Date.now() - c.t < 3 * 3600e3 && c.url === sub.url) continue;
    try { const r = await icsFetch(sub); ICS[sub.id] = { t: Date.now(), url: sub.url, n: r.evs.length, evs: r.evs, err: '' }; }
    catch (e) { ICS[sub.id] = Object.assign({}, c, { t: Date.now(), url: sub.url, err: e.message }); }
    changed = true;
  }
  for (const id of Object.keys(ICS)) if (!icsSub(id)) { delete ICS[id]; changed = true; }
  if (changed) { icsSave(); icsMemo = null; if (sheet.hidden) render(); }
}
function icsCard() {
  const subs = icsSubs(); const ok = pushBase() && pushCfg().token;
  return `<section class="card icscard"><div class="card-h"><h2>Calendarios por enlace</h2>${ok ? '<button class="link" data-a="icsNew">+ Añadir</button>' : ''}</div>
    <p class="small muted" style="margin:0">Calendarios de otros a partir de su enlace .ics: horarios de la universidad, festivos, el calendario de iCloud de ${esc(pj().name || 'tu pareja')}… Se ven en tu agenda (solo lectura) y se actualizan cada pocas horas.</p>
    ${ok ? '' : '<p class="small" style="margin:0">Funcionan a través de tu Worker: configúralo antes en <a href="#ajustes/avisos">Avisos con la app cerrada</a>.</p>'}
    ${subs.map(x => { const c = ICS[x.id] || {}; return `<div class="icsrow"><i class="dot" style="background:${esc(x.color || COLORS[7])}"></i><div class="grow"><b>${esc(x.name)}</b>
      <span class="small ${c.err ? 'od' : 'muted'}">${c.err ? '⚠ ' + esc(c.err) : c.t ? `${c.n || 0} ${c.n === 1 ? 'evento' : 'eventos'} · ${ago(c.t)}` : 'Sin descargar todavía'} · ${x.uso === 'pareja' ? 'de ' + esc(pj().name || 'tu pareja') : x.uso === 'info' ? 'solo informativo' : 'cuenta como ocupado'}${x.on === false ? ' · oculto' : ''}</span></div>
      <button class="btn sm" data-a="icsEdit" data-id="${esc(x.id)}">Editar</button></div>`; }).join('')}
    ${subs.length ? `<div class="foot"><button class="btn sm" data-a="icsRefresh">${ic('sync', 15)}Actualizar ahora</button></div>` : ''}</section>`;
}
function icsForm(id) {
  const x = id ? icsSub(id) : { name: '', url: '', color: COLORS[5], uso: 'mio', on: true, notify: false };
  openSheet(`<form data-f="icsSave"><h2>${id ? 'Calendario por enlace' : 'Añadir calendario por enlace'}</h2>
    <label class="f">Nombre<input name="name" value="${esc(x.name)}" placeholder="Horario de la facultad" maxlength="60" autocomplete="off"></label>
    <label class="f">Enlace del calendario<input name="url" value="${esc(x.url)}" type="url" inputmode="url" placeholder="webcal://… o https://….ics" autocomplete="off" spellcheck="false" required></label>
    <details class="icshelp"><summary class="small">¿Dónde está el enlace?</summary><ul class="small">
      <li><b>Google Calendar</b> (ordenador): ⚙ Configuración → el calendario → <i>Dirección secreta en formato iCal</i>.</li>
      <li><b>iCloud</b> (iPhone): app Calendario → Calendarios → ⓘ junto al calendario → activa <i>Calendario público</i> → <i>Compartir enlace</i>.</li>
      <li><b>Outlook</b>: Configuración → Calendario → Calendarios compartidos → <i>Publicar un calendario</i> → enlace ICS.</li>
      <li><b>Universidad, festivos…</b>: busca «suscribirse», «iCal» o «.ics».</li></ul></details>
    <p class="small muted" style="margin:0">🔒 Un enlace privado funciona como una contraseña: quien lo tenga ve ese calendario. Se guarda con tus ajustes${db.settings.driveEnc ? ' (cifrados en Drive)' : ''} y se descarga a través de tu Worker.</p>
    <div class="f">Color<div class="chips">${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${x.color === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    <label class="f">Cómo cuenta<select name="uso"><option value="mio" ${x.uso === 'mio' ? 'selected' : ''}>Es mío: ocupa mi tiempo</option><option value="pareja" ${x.uso === 'pareja' ? 'selected' : ''}>Es de ${esc(pj().name || 'mi pareja')}: solo para «Hueco juntos»</option><option value="info" ${x.uso === 'info' ? 'selected' : ''}>Solo para verlo (festivos…)</option></select></label>
    <label class="check"><input type="checkbox" name="on" ${x.on !== false ? 'checked' : ''}>Mostrar en la agenda</label>
    <label class="check"><input type="checkbox" name="notify" ${x.notify ? 'checked' : ''}>Avisarme de sus eventos</label>
    <p class="small" id="icsMsg" aria-live="polite" style="margin:0"></p>
    <div class="foot">${id ? '<button type="button" class="btn ghost danger" data-a="icsDel">Quitar</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">${id ? 'Guardar' : 'Probar y añadir'}</button></div></form>`, { kind: 'ics', id });
}
async function icsSubmit(f) {
  const c = sheetCtx; const g = n => String(new FormData(f).get(n) || '').trim();
  let url = g('url').replace(/^webcals?:\/\//i, 'https://'); const msg = $('#icsMsg');
  try { const u = new URL(url); if (u.protocol !== 'https:') throw 0; } catch (e) { msg.className = 'small od'; msg.textContent = 'Pega el enlace completo, que empiece por https:// o webcal://'; return; }
  const data = { name: g('name').slice(0, 60), url, color: g('color') || COLORS[5], uso: g('uso') || 'mio', on: !!new FormData(f).get('on'), notify: !!new FormData(f).get('notify') };
  const old = c.id ? icsSub(c.id) : null;
  if (!old || old.url !== url) {
    msg.className = 'small muted'; msg.textContent = 'Descargando…'; f.querySelector('[type=submit]').disabled = true;
    try {
      const r = await icsFetch(data); if (!data.name) data.name = (r.name || new URL(url).hostname).slice(0, 60);
      const id = c.id || uid(); ICS[id] = { t: Date.now(), url, n: r.evs.length, evs: r.evs, err: '' }; icsSave();
      data.id = id;
    } catch (e) { msg.className = 'small od'; msg.textContent = e.message; f.querySelector('[type=submit]').disabled = false; return; }
  }
  if (!data.name) data.name = 'Calendario';
  const list = icsSubs().slice();
  if (old) Object.assign(list[list.indexOf(old)], data); else list.push(Object.assign({ id: data.id || uid() }, data));
  db.settings.ics = list; icsMemo = null; closeSheet(); commit();
  const n = (ICS[(old || list[list.length - 1]).id] || {}).n || 0; toast(old ? 'Guardado' : `Añadido: ${n} ${n === 1 ? 'evento' : 'eventos'}`);
}
function icsView(e) {
  const sub = icsSub(e.cal) || {};
  const when = cap(fmt(e.date, { weekday: 'long', day: 'numeric', month: 'long' })) + (e.allDay ? (e.endDate && daysBetween(e.date, e.endDate) > 1 ? ' – ' + fmt(addDays(e.endDate, -1), { day: 'numeric', month: 'long' }) : ' · todo el día') : ' · ' + e.start + (e.end ? '–' + e.end : ''));
  const link = /^https:\/\//.test(e.url || '') ? e.url : '';
  openSheet(`<h2>${esc(e.title)}</h2><p class="small" style="margin:0"><i class="dot" style="background:${esc(e.color)}"></i> ${esc(sub.name || 'Calendario por enlace')} · <span class="muted">solo lectura</span></p>
    <p style="margin:0">${esc(when)}</p>${e.place ? `<p class="small" style="margin:0">${ic('mapa', 14)} ${esc(e.place)}</p>` : ''}
    ${e.notes ? `<pre class="icsnotes">${esc(e.notes).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')}</pre>` : ''}
    <div class="foot">${link ? `<a class="btn sm" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${ic('abrir', 15)}Abrir</a>` : ''}<button class="btn sm" data-a="icsCopy" data-id="${esc(evKey(e))}">${ic('agenda', 15)}Copiar a mi calendario</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`, { kind: 'icsView' });
}

/* ---------- consultas ---------- */
// un evento de una sola fecha que termina antes de empezar (23:00 → 02:00) acaba al día siguiente
const crossEnd = e => !e.allDay && e.repeat !== 'weekly' && !e.endDate && e.start && e.end && e.end <= e.start ? addDays(e.date, 1) : null;
const evEnd = e => e.endDate || crossEnd(e);
function eventsOn(d) {
  return db.events.filter(e => { if (e.repeat === 'weekly') return (e.days || []).includes(wd(d)) && (!e.date || e.date <= d) && (!e.until || d <= e.until) && !(e.skip || []).includes(d);
    const ed = evEnd(e); if (e.allDay && ed) return e.date <= d && d <= ed; // «Termina el» de un evento tuyo de todo el día incluye ese día
    return e.date === d || (ed && e.date < d && (d < ed || (d === ed && e.end > '00:00'))); });
}
function extEventsOn(d) {
  const out = [];
  for (const e of GC.events.values()) {
    if (e.taskId || !calOn(e)) continue;
    if (e.src === 'g' && !gConnected()) continue;
    if (e.allDay ? (e.date <= d && d < e.endDate) : (e.date === d || (e.endDate && e.date < d && (d < e.endDate || (d === e.endDate && e.end > '00:00'))))) out.push(e);
  }
  for (const e of icsOn(d)) out.push(e);
  return out;
}
function agendaOn(d) {
  const span = (e, base) => {
    const eEnd = e.allDay ? e.endDate : evEnd(e);
    const multi = !e.allDay && eEnd && eEnd > e.date && e.repeat !== 'weekly';
    if (e.allDay) { const many = e.endDate && daysBetween(e.date, e.endDate) > (e.src ? 1 : 0); /* Google: el fin no cuenta; los tuyos: sí */ const free = !many && (e.free || !e.src); /* un «todo el día» de un solo día (cumpleaños, recordatorio) no ocupa la agenda; uno de varios días (congreso, viaje) sí */ return Object.assign(base, { start: '', end: '', bs: free ? null : 0, be: free ? null : 1440 }); }
    if (!multi) return Object.assign(base, { bs: base.start ? toMin(base.start) : null, be: base.end ? toMin(base.end) : null });
    if (d === e.date) return Object.assign(base, { end: '', sub: [(daysBetween(e.date, eEnd) === 1 ? 'hasta mañana a las ' : 'hasta el ' + fmt(eEnd, { weekday: 'short', day: 'numeric' }) + ' a las ') + e.end, base.sub].filter(Boolean).join(' · '), bs: toMin(e.start), be: 1440 });
    if (d === eEnd) return Object.assign(base, { start: '', end: '', sub: ['continúa · termina a las ' + e.end, base.sub].filter(Boolean).join(' · '), bs: 0, be: toMin(e.end) });
    return Object.assign(base, { start: '', end: '', sub: ['continúa · todo el día', base.sub].filter(Boolean).join(' · '), bs: 0, be: 1440 });
  };
  const items = eventsOn(d).map(e => span(e, { k: 'event', id: e.id, title: e.title, start: e.allDay ? '' : e.start || '', end: e.allDay ? '' : e.end || '', color: e.color || (e.repeat === 'weekly' ? '#64748b' : COLORS[0]), sub: [e.place, e.repeat === 'weekly' ? 'horario fijo' : ''].filter(Boolean).join(' · ') }));
  for (const e of extEventsOn(d)) items.push(span(e, { k: 'ext', id: evKey(e), title: e.title, start: e.start, end: e.end, color: e.color, sub: [e.place, e.calName].filter(Boolean).join(' · '), allDay: e.allDay, src: e.src, cal: e.cal, free: !!(e.ics && e.free), pareja: !!e.pareja, ics: !!e.ics }));
  for (const t of db.tasks) if (t.plan === d && t.time) {
    const p = proj(t.project);
    const em = toMin(t.time) + (t.est || 60); const late = em > 1440;
    const endT = late ? pad(Math.floor((em - 1440) / 60)) + ':' + pad((em - 1440) % 60) : addMinutes(t.time, t.est || 60);
    items.push({ k: 'task', id: t.id, title: t.title, start: t.time, end: late ? '' : endT, bs: toMin(t.time), be: Math.min(1440, em), color: p ? p.color : COLORS[1], sub: [late ? 'hasta mañana a las ' + endT : '', (t.repeat ? 'tarea que se repite' : 'tarea') + (p ? ' · ' + p.name : '')].filter(Boolean).join(' · '), done: t.done });
  }
  tkAgenda(d, items);
  return items.sort((a, b) => (a.start || '00').localeCompare(b.start || '00'));
}
const isToday = t => !t.done && ((t.plan && t.plan <= T()) || (t.due && t.due <= T()));
const isOverdue = t => !t.done && ((t.due && t.due < T()) || (!t.due && t.plan && t.plan < T()));
const taskSort = (a, b) => (a.plan || a.due || '9999').localeCompare(b.plan || b.due || '9999') || (b.prio || 0) - (a.prio || 0) || (a.time || '99').localeCompare(b.time || '99') || (a.created || 0) - (b.created || 0);
function nextOcc(x) {
  if (!x.yearly) return x.date;
  const t = T(); const [, m, d] = x.date.split('-'); const y = +t.slice(0, 4);
  // el 29 de febrero se celebra el 28 en los años no bisiestos
  const at = yy => { const last = new Date(yy, +m, 0).getDate(); return `${yy}-${m}-${String(Math.min(+d, last)).padStart(2, '0')}`; };
  let n = at(y); if (n < t) n = at(y + 1); return n;
}
function upcomingDates(days, filter) {
  const t = T();
  return db.dates.filter(filter || (() => true)).map(x => ({ ...x, next: nextOcc(x) })).concat(filter ? [] : extraDates()).filter(x => x.next >= t && (!days || daysBetween(t, x.next) <= days)).sort((a, b) => a.next.localeCompare(b.next));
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
const VIEWS = [['hoy', 'Hoy'], ['agenda', 'Agenda'], ['tareas', 'Tareas'], ['correo', 'Correo'], ['habitos', 'Hábitos'], ['listas', 'Listas'], ['clases', 'Clases'], ['candidaturas', 'Máster'], ['carrera', 'Carrera'], ['personas', 'Personas'], ['fechas', 'Fechas'], ['notas', 'Notas'], ['web', 'Web'], ['resumen', 'Resumen']];
const ui = { tag: null, pview: 'lista', liHide: false, view: 'hoy', pid: null, week: mondayOf(T()), agMode: 'semana', tf: 'hoy', tp: null, webEdit: false, open: new Set(), mailSrc: 'all' };
// la vista que usaste por última vez en la agenda y en tareas se recuerda
try { const m = db.settings.agLast; if (['dia', 'tres', 'mes', 'ano'].includes(m)) { ui.agMode = m; ui.day = T(); ui.week = m === 'tres' ? T() : m === 'mes' ? T().slice(0, 8) + '01' : m === 'ano' ? T().slice(0, 4) + '-01-01' : mondayOf(T()); } ui.tv = db.settings.tv || ''; } catch (e) { /* nada */ }
function route() {
  const pv = ui.view; const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('p-') && proj(h.slice(2))) { ui.view = 'proyecto'; ui.pid = h.slice(2); }
  else if (h.startsWith('ajustes/')) { ui.view = 'ajustes'; ui.ajSec = h.slice(8); }
  else if ((h.startsWith('tarea/') || h.startsWith('evento/') || h.startsWith('correo/')) && ui.lastGo && ui.lastGo.h === h && Date.now() - ui.lastGo.t < 15000 && !sheet.hidden) { ui.view = h.startsWith('correo/') ? 'correo' : 'hoy'; history.replaceState(null, '', '#' + ui.view); }
  else if (h.startsWith('tarea/') || h.startsWith('evento/')) { ui.lastGo = { h, t: Date.now() }; const k = h.startsWith('tarea/') ? 'task' : 'event'; const id = h.slice(h.indexOf('/') + 1); ui.view = 'hoy'; history.replaceState(null, '', '#hoy'); setTimeout(() => notifItem(k, id), 300); }
  else if (h.startsWith('correo/')) { ui.lastGo = { h, t: Date.now() }; ui.view = 'correo'; const mid = h.slice(7); history.replaceState(null, '', '#correo'); setTimeout(() => openMailById(mid), 300); }
  else { ui.view = [...VIEWS.map(v => v[0]), 'ajustes', 'escritorio'].includes(h) ? h : 'hoy'; if (h === 'ajustes') ui.ajSec = ''; }
  if (pv && pv !== ui.view && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { try { const vt = document.startViewTransition(() => render()); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => {})); } catch (e) { render(); } } else render();
  $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0);
}
// la barra lateral se compacta sola (y, si hace falta, solo iconos) para que todo quepa sin desplazarse
function fitSide() {
  // la barra lateral mide exactamente lo que se ve de la pantalla (algunos navegadores de tablet calculan mal 100dvh)
  const h = Math.round((window.visualViewport && visualViewport.height) || innerHeight);
  document.documentElement.style.setProperty('--app-h', h + 'px');
  const sd = $('.side'); if (!sd || !sd.offsetParent && getComputedStyle(sd).display === 'none') return;
  sd.classList.remove('fit1', 'fit2', 'fit3');
  for (const x of sd.querySelectorAll('.nav.ovf')) x.classList.remove('ovf');
  const more = sd.querySelector('.navmore'); if (more) more.hidden = true;
  const over = () => sd.scrollHeight > sd.clientHeight + 1;
  for (const c of ['fit1', 'fit2', 'fit3']) { if (!over()) return; sd.classList.remove('fit1', 'fit2'); sd.classList.add(c); }
  // ni con iconos pequeños cabe: las últimas secciones pasan a «Más» y Ajustes se queda siempre a la vista
  if (!over() || !more) return;
  more.hidden = false;
  const items = [...sd.querySelectorAll('.nav:not(.navset):not(.navmore)')];
  for (let i = items.length - 1; i > 2 && over(); i--) if (!items[i].classList.contains('on')) items[i].classList.add('ovf');
}
addEventListener('resize', () => { clearTimeout(ui.fitT); ui.fitT = setTimeout(fitSide, 100); });
if (window.visualViewport) visualViewport.addEventListener('resize', () => { clearTimeout(ui.fitT); ui.fitT = setTimeout(fitSide, 100); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitSide());
addEventListener('orientationchange', () => setTimeout(fitSide, 300));
// orden de las secciones (el tuyo) y las que van en la barra de abajo del móvil (máx. 4; «Más» siempre)
const BOTTOM0 = ['hoy', 'agenda', 'tareas', 'correo'];
function navViews() {
  const ord = Array.isArray(db.settings.navOrder) ? db.settings.navOrder : [];
  const by = new Map(VIEWS.map(v => [v[0], v]));
  return ord.filter(id => by.has(id)).map(id => by.get(id)).concat(VIEWS.filter(v => !ord.includes(v[0])));
}
const bottomIds = () => (Array.isArray(db.settings.bottomNav) ? db.settings.bottomNav : BOTTOM0).filter(id => VIEWS.some(v => v[0] === id) && (id === 'hoy' || !db.settings.hiddenViews.includes(id))).slice(0, 4);
function renderNav() {
  const cur = ui.view === 'proyecto' ? 'tareas' : ui.view;
  $('#sidenav').innerHTML = navViews().filter(([id]) => !db.settings.hiddenViews.includes(id) || id === cur).map(([id, n]) => `<a class="nav ${cur === id ? 'on' : ''}" href="#${id}" aria-label="${n}" title="${n}">${ic(id)}<span>${n}</span></a>`).join('')
    + `<button class="nav navmore" data-a="more" hidden aria-label="Más secciones" title="Más">${ic('mas')}<span>Más</span></button><span class="spacer"></span><a class="nav navset ${cur === 'ajustes' ? 'on' : ''}" href="#ajustes" aria-label="Ajustes" title="Ajustes">${ic('ajustes')}<span>Ajustes</span></a>`;
  fitSide();
  const bot = bottomIds(); const more = !bot.includes(cur);
  $('#bottomnav').innerHTML = navViews().filter(([id]) => bot.includes(id))
    .map(([id, n]) => `<a class="nav ${cur === id ? 'on' : ''}" href="#${id}">${ic(I[id] ? id : 'lista', 22)}${n}</a>`).join('')
    + `<button class="nav ${more ? 'on' : ''}" data-a="more">${ic('mas', 22)}Más</button>`;
}
function syncChip() {
  const msDead = ms().clientId && ms().accounts.some(a => !MS.hasToken(a.id));
  if (gConnected() && !G.valid()) return `<button class="btn sm warn" data-a="gConnect">${ic('sync', 16)}Reconectar Google</button>`;
  if (msDead) return `<a class="btn sm warn" href="#ajustes/cuentas">${ic('sync', 16)}Reconectar Outlook</a>`;
  if (!anyOnline()) return '';
  const label = GC.status === 'busy' ? 'Sincronizando…' : GC.err ? 'Error al sincronizar' : GC.lastSync ? 'Sincronizado ' + ago(GC.lastSync) : 'Conectado';
  return `<button class="btn sm ghost syncchip ${GC.err ? 'err' : ''}" data-a="syncNow" title="${esc(GC.err || 'Sincronizar ahora')}">${ic('sync', 16)}${esc(label)}</button>`;
}
function topbar(title, sub) {
  return `<div class="top"><div class="grow">${sub ? `<div class="muted small">${esc(sub)}</div>` : ''}<h1>${esc(title)}</h1></div>${syncChip()}
  ${focusChip()}<button class="iconbtn" data-a="search" aria-label="Buscar o ejecutar comando (Ctrl+K)">${ic('buscar')}</button>
  <button class="btn pri newbtn" data-a="new" aria-label="Nuevo">${ic('mas1', 18)}<span>Nuevo</span></button></div>`;
}
function capture(ph) {
  return `<form class="capture" data-f="capture" autocomplete="off"><label class="sr" for="cap">Captura rápida</label>
  <input id="cap" name="q" placeholder="${esc(ph || (matchMedia('(max-width:420px)').matches ? 'Apunta algo…' : matchMedia('(max-width:640px)').matches ? '«cena el viernes a las 9»' : 'Escribe lo que sea: «reunión con Ramón el jueves a las 5»'))}" enterkeyhint="done">${micBtn('cap')}${navigator.clipboard && navigator.clipboard.readText ? `<button type="button" class="iconbtn mic" data-a="clipPaste" aria-label="Pegar lo que has copiado" title="Pegar lo que has copiado">${ic('pegar', 18)}</button>` : ''}
  <button class="btn pri" type="submit">Añadir</button></form><div class="ghost" id="ghost"></div><div class="preview" id="preview" aria-live="polite"></div>`;
}

/* ---------- render ---------- */
function encRow() {
  if (GC.needKey || (db.settings.driveEnc && !syncKey())) return `<div class="srow" style="align-items:flex-start">${ic('lock', 18)}<span class="grow small"><b>Tu copia en Drive está cifrada</b> y este dispositivo aún no tiene la clave. Abre «Vincular otro dispositivo» en uno que ya funcione y escanea el código, o escribe la clave de recuperación.</span><button class="btn sm pri" data-a="encEnter">Escribir la clave</button></div>`;
  if (db.settings.driveEnc) return `<div class="srow">${ic('lock', 18)}<span class="grow small"><b>Copia en Drive cifrada.</b> Solo tus dispositivos pueden leerla; Google no.</span><button class="btn sm" data-a="encShow">Ver clave</button><button class="btn sm ghost" data-a="encOff">Desactivar</button></div>`;
  return `<div class="srow">${ic('lock', 18)}<span class="grow small">La copia en Drive se guarda sin cifrar (solo la ve tu cuenta de Google).</span><button class="btn sm" data-a="encOn">Cifrarla</button></div>`;
}
function keySheet(k, intro, foot) {
  openSheet(`<h2>Clave de recuperación</h2>${intro}
    <div class="keybox" aria-label="Clave">${esc(keyFmt(k))}</div>
    <p class="small muted" style="margin:0">Guárdala fuera de la app (en papel o en tu gestor de contraseñas). Solo la necesitas si pierdes todos tus dispositivos o si uno no puede escanear el código de vincular. Sin ella, la copia de Drive no se puede abrir.</p>
    <div class="foot"><button class="btn" data-a="encCopy" data-k="${esc(k)}">Copiar</button><span class="grow"></span>${foot}</div>`);
}
async function encEnable() {
  const k = ui.encNew; if (!k) return;
  LS.set(SKEY, k); db.settings.driveEnc = true; ui.encNew = ''; closeSheet(); commit();
  if (gOnline()) await syncAll(true); toast('Copia de Drive cifrada. Para los otros dispositivos, usa «Vincular otro dispositivo».');
}
function brokenBanner() {
  return `<div class="banner bad" role="alert"><b>No he podido leer tus datos de este dispositivo${loadBroken === 'cifrado' ? ' (no se han podido descifrar)' : ''}.</b> Para no estropear nada, no se guarda ningún cambio hasta que elijas qué hacer. Tus datos originales siguen guardados.
    <div class="chips" style="margin-top:8px">${gOnline() ? '<button class="btn sm pri" data-a="brokenDrive">Recuperar desde Google Drive</button>' : ''}${loadBroken === 'formato' ? '<button class="btn sm" data-a="brokenSave">Descargar los datos dañados</button>' : ''}<button class="btn sm" data-a="tmOpen">Máquina del tiempo</button><button class="btn sm ghost" data-a="brokenFresh">Empezar de cero aquí</button></div></div>`;
}
// Bloques de cada pantalla: se pliegan tocando su título (en este dispositivo) y se pueden ocultar («Personalizar esta pantalla», en todos)
const FOLDK = 'centralita.folds';
const foldsGet = () => { try { return JSON.parse(localStorage.getItem(FOLDK) || '{}'); } catch (e) { return {}; } };
const foldsSet = o => { try { localStorage.setItem(FOLDK, JSON.stringify(o)); } catch (e) { /* sin sitio */ } };
const cardKey = (view, title) => view + ':' + title.toLowerCase().replace(/\(\s*\d+\s*\)|\d+/g, '').replace(/[^\p{L}\s]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
function decorateCards() {
  const main = $('#main'); if (!main || ['ajustes', 'escritorio'].includes(ui.view)) return;
  const view = ui.view === 'proyecto' ? 'p-' + (ui.pid || '') : ui.view === 'carrera' ? 'carrera-' + (ui.ctab || 'meritos') : ui.view;
  const folds = foldsGet(), hidden = db.settings.hiddenCards || {}; const editing = ui.editCards === view;
  let n = 0, nh = 0; const seen = new Set();
  for (const sec of main.querySelectorAll('section.card')) {
    if (sec.closest('.sheet') || sec.parentElement.closest('section.card')) continue;
    let head = sec.querySelector(':scope > .card-h'); let h2 = head ? head.querySelector('h2') : sec.querySelector(':scope > h2');
    if (!h2) continue;
    const title = (h2.textContent || '').trim(); if (!title) continue;
    let key = cardKey(view, title); if (seen.has(key)) continue; seen.add(key); n++;
    if (!head) { head = document.createElement('div'); head.className = 'card-h'; h2.replaceWith(head); head.appendChild(h2); }
    sec.dataset.ck = key;
    const fb = document.createElement('button'); fb.type = 'button'; fb.className = 'foldbtn'; fb.dataset.a = 'fold'; fb.dataset.k = key;
    fb.setAttribute('aria-expanded', String(!folds[key])); fb.setAttribute('aria-label', (folds[key] ? 'Desplegar' : 'Plegar') + ' «' + title + '»'); fb.innerHTML = ic('down', 16);
    head.appendChild(fb);
    if (!h2.querySelector('a,button,input')) { h2.dataset.a = 'fold'; h2.dataset.k = key; h2.classList.add('foldable'); }
    if (folds[key]) sec.classList.add('folded');
    if (hidden[key]) { nh++; sec.classList.add(editing ? 'cardoff' : 'cardhide'); }
    if (editing) {
      const eb = document.createElement('button'); eb.type = 'button'; eb.className = 'cardeye'; eb.dataset.a = 'cardHide'; eb.dataset.k = key;
      eb.setAttribute('aria-pressed', String(!hidden[key])); eb.setAttribute('aria-label', (hidden[key] ? 'Mostrar' : 'Ocultar') + ' «' + title + '»');
      eb.innerHTML = ic(hidden[key] ? 'ojoNo' : 'ojo', 16) + `<span>${hidden[key] ? 'Oculto' : 'Visible'}</span>`;
      head.insertBefore(eb, fb);
    }
  }
  if ((n < 2 && !nh) || view === 'hoy') return; // en Hoy ya está «Elegir qué sale en Hoy»
  if (editing) main.insertAdjacentHTML('afterbegin', `<div class="banner editbar"><span class="grow"><b>Personalizando esta pantalla.</b> Toca el ojo para ocultar o mostrar cada bloque; los ocultos se ven atenuados solo mientras editas.</span><button class="btn sm pri" data-a="cardsEdit">Listo</button></div>`);
  else main.insertAdjacentHTML('beforeend', `<p class="custlink"><button class="link" data-a="cardsEdit">${ic('lapiz', 14)} Personalizar esta pantalla${nh ? ` <span class="muted">(${nh} ${nh === 1 ? 'bloque oculto' : 'bloques ocultos'})</span>` : ''}</button></p>`);
}
function render() {
  renderNav();
  const v = { hoy: vHoy, agenda: vAgenda, tareas: vTareas, correo: vCorreo, fechas: vFechas, notas: vNotas, web: vWeb, ajustes: vAjustes, proyecto: vProyecto, habitos: vHabitos, listas: vListas, clases: vClases, candidaturas: vCandidaturas, resumen: vResumen, escritorio: vEscritorio, carrera: vCarrera, personas: vPersonas }[ui.view];
  document.body.classList.toggle('deskmode', ui.view === 'escritorio'); if (ui.view === 'escritorio') wakeOn(); else if (!FS) wakeOff();
  const ae = document.activeElement; const focusId = ae && ae.id;
  const val = focusId && ae.value !== undefined ? ae.value : null;
  $('#main').innerHTML = (loadBroken ? brokenBanner() : '') + v();
  if (sheetCtx && sheetCtx.kind === 'listFull') lfRefresh();
  appBadge();
  if (ui.ajq && $('#ajq')) ajFilter();
  if (['cap', 'nt'].includes(focusId) && $('#' + focusId)) { const c = $('#' + focusId); c.value = val; c.focus(); if (focusId === 'cap') preview(); }
  decorateCards();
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
  if (t.repeat) meta.push(`<span title="${esc(t.repeat === 'days' ? 'Los ' + (t.rdays || []).map(d => DOW[d]).join(', ') : REPEAT_L[t.repeat] || 'Se repite')}">${ic('repe', 13)}</span>`);
  if (t.notes) meta.push(`<span title="Tiene notas">${ic('notas', 13)}</span>`);
  if (t.prio === 2) meta.push('<span class="od">urgente</span>'); else if (t.prio === 1) meta.push('<span>importante</span>');
  if (t.status === 'doing' && !t.done) meta.push('<span class="doing">en curso</span>');
  if (t.first === T() && !t.done) meta.push('<span class="first">empieza por aquí</span>');
  if (t.resume && !t.done) meta.push(`<span class="small" title="Siguiente paso">↪ ${md1(t.resume.length > 50 ? t.resume.slice(0, 50) + '…' : t.resume)}</span>`);
  if (t.spent) meta.push(`<span title="Tiempo de enfoque">${ic('play', 11)} ${esc(minLabel(t.spent))}</span>`);
  (t.tags || []).forEach(g => meta.push(`<span class="tagchip">@${esc(g)}</span>`));
  const subs = t.subtasks || []; const open = ui.open.has(t.id);
  const sd = subs.filter(s => s.d).length;
  let html = `<li class="task ${t.done ? 'done' : ''} ${t.prio === 2 ? 'p2' : ''}" ${opts.drag ? `draggable="true" data-drag="${esc(t.id)}"` : ''}>${opts.drag ? `<span class="grip" aria-hidden="true">${ic('grip', 16)}</span>` : ''}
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
function taskByProject(list) {
  const xs = list.filter(t => !t.done); let body = '';
  for (const p of [...db.projects, null]) { const ts = xs.filter(t => (t.project || null) === (p ? p.id : null) || (p === null && t.project && !proj(t.project))).sort(taskSort); if (!ts.length) continue;
    body += `<div class="sec tvp"><i class="dot" style="background:${esc(p ? p.color : 'var(--faint)')}"></i>${esc(p ? p.name : 'Sin proyecto')} · ${ts.length}</div><ul class="tasks">${ts.map(t => taskRow(t, { noProject: true })).join('')}</ul>`; }
  return body;
}
// Matriz urgente/importante: importante = prioridad «Importante» o «Urgente»; urgente = «Urgente», atrasada o vence hoy o mañana
function taskMatrix(list) {
  const xs = list.filter(t => !t.done); const tm = addDays(T(), 1);
  const urg = t => t.prio === 2 || isOverdue(t) || (t.due && t.due <= tm); const imp = t => (t.prio || 0) >= 1;
  const Q = [['Hazlo ya', 'Urgente e importante', t => urg(t) && imp(t), 'var(--danger)'], ['Planifícalo', 'Importante, sin prisa', t => !urg(t) && imp(t), 'var(--accent-ink)'], ['Rápido', 'Urgente, poco importante', t => urg(t) && !imp(t), '#d97706'], ['Después', 'Ni urgente ni importante', t => !urg(t) && !imp(t), 'var(--faint)']];
  return `<div class="matrix">${Q.map(([n, d, f, c]) => { const ts = xs.filter(f).sort(taskSort); return `<div class="mq" style="--qc:${c}"><div class="mqh"><b>${n}</b><span class="small muted">${d} · ${ts.length}</span></div>${ts.length ? `<ul class="tasks">${ts.slice(0, 40).map(t => taskRow(t)).join('')}</ul>` : '<p class="small muted" style="margin:0">Nada aquí.</p>'}</div>`; }).join('')}</div><p class="small muted" style="margin:0">Cambia la prioridad de una tarea (Normal, Importante, Urgente) para moverla de cuadro.</p>`;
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
  const F = { paseo: pPaseo, habitos: pHabitos, enfoque: pEnfoque, agenda: pAgenda, tareas: pTareas, correo: pCorreo, pareja: pPareja, fechas: pFechas, proyectos: pProyectos, notas: pNotas, accesos: pAccesos, semana: pSemana };
  const st = lookNow().hoy || '';
  const hoySeg = `<div class="hoystyle"><span class="small muted">Estilo de Hoy</span><div class="seg">${[['', 'Tarjetas'], ['minimal', 'Minimal'], ['linea', 'Línea del día']].map(([k, n]) => `<button class="${st === k ? 'on' : ''}" data-a="look" data-k="hoy" data-v="${k}">${n}</button>`).join('')}</div></div>`;
  if (st === 'minimal' || st === 'linea') return topbar(hello, cap(fmt(T(), { weekday: 'long', day: 'numeric', month: 'long' }))) + `<div>${capture()}</div>${clipChip()}${tkHoy()}` + (st === 'minimal' ? hoyMinimal() : hoyLinea()) + hoyPinned() + hoySeg;
  const panels = db.settings.panels.filter(p => p.on && F[p.id]).map(p => F[p.id]()).join('');
  return topbar(hello, cap(fmt(T(), { weekday: 'long', day: 'numeric', month: 'long' })))
    + `<div>${capture()}</div>${goalLine()}${clipChip()}${tkHoy()}${hoyBanners()}${hoyPinned()}<div class="panels">${panels || '<div class="card"><p class="empty">No tienes paneles activos. Actívalos en <a href="#ajustes">Ajustes</a>.</p></div>'}</div><a class="hoymore" href="#ajustes/dia">Elegir qué sale en Hoy</a>${hoySeg}`;
}
// Hoy «Minimal»: lo que pasa ahora, lo siguiente y tres tareas
function hoyMinimal() {
  const items = agendaOn(T()).filter(i => i.bs != null && i.be != null && !(i.bs === 0 && i.be === 1440) && !i.done); const m = toMin(nowHM());
  const now = items.find(i => i.bs <= m && m < i.be); const next = items.filter(i => i.bs > m).sort((a, b) => a.bs - b.bs)[0];
  const big = (lbl, it, extra) => `<button class="hmbig" data-a="${actFor(it.k)}" data-id="${esc(it.id)}" style="--ic:${esc(it.color)}"><span class="hmlbl">${lbl}</span><b>${md1(it.title)}</b><span class="small muted">${esc(extra)}</span></button>`;
  const ts = db.tasks.filter(isToday).sort(taskSort); const done = db.tasks.filter(t => t.done && t.doneAt === T()).length;
  const rest = items.filter(i => i !== now && i !== next && i.bs > m).length; const tm = agendaOn(addDays(T(), 1)).length;
  return `<section class="card hmin">${now ? big('Ahora', now, now.end ? 'hasta las ' + now.end : '') : ''}${next ? big(now ? 'Después' : 'Lo siguiente', next, 'a las ' + next.start + (next.bs - m < 90 ? ' · en ' + minLabel(next.bs - m) : '')) : ''}
    ${!now && !next ? `<div class="hmbig hmfree"><span class="hmlbl">Agenda</span><b>Nada más con hora hoy</b><span class="small muted">Tienes el resto del día libre.</span></div>` : ''}
    ${rest ? `<a class="small" href="#agenda">y ${rest} ${rest === 1 ? 'cosa más' : 'cosas más'} en la agenda ›</a>` : ''}</section>
    <section class="card"><div class="card-h"><h2>Para hoy</h2><a href="#tareas">${done} de ${ts.length + done} hechas</a></div>
    ${ts.length ? `<ul class="tasks">${ts.slice(0, 3).map(t => taskRow(t, { hidePlan: true, play: true })).join('')}</ul>${ts.length > 3 ? `<a class="small" href="#tareas">+${ts.length - 3} más ›</a>` : ''}` : '<p class="empty" style="padding:0">Nada pendiente. 🎉</p>'}
    <button class="tmline" data-a="stories" data-d="${addDays(T(), 1)}">${ic('luna', 14)}<span class="grow">Mañana: ${tm ? tm + (tm === 1 ? ' cosa' : ' cosas') + ' en la agenda' : 'nada con hora'}</span><span class="small">Ver mañana ›</span></button></section>`;
}
// Hoy «Línea del día»: todo el día en una sola línea de tiempo, y debajo lo que no tiene hora
function hoyLinea() {
  const loose = db.tasks.filter(t => isToday(t) && !t.time).sort(taskSort); const tm = agendaOn(addDays(T(), 1)).length;
  const hab = db.habits.filter(h => hDays(h).includes(wd(T())));
  return `<section class="card hlin"><div class="card-h"><h2>Tu día</h2><a href="#agenda">Agenda ›</a></div>${agendaList(T(), true)}
    ${loose.length ? `<div class="sec">Sin hora · ${loose.length}</div><ul class="tasks">${loose.map(t => taskRow(t, { hidePlan: true, play: true })).join('')}</ul>` : ''}
    ${hab.length ? `<div class="sec">Hábitos</div>${hChips(hab)}` : ''}
    <button class="tmline" data-a="stories" data-d="${addDays(T(), 1)}">${ic('luna', 14)}<span class="grow">Mañana: ${tm ? tm + (tm === 1 ? ' cosa' : ' cosas') + ' en la agenda' : 'nada con hora'}</span><span class="small">Ver mañana ›</span></button></section>`;
}
const actFor = k => ({ event: 'editEvent', ext: 'editExt', task: 'editTask', tk: 'tkOpen' }[k]);
function agendaList(d, withNow) {
  const items = agendaOn(d); const now = nowHM();
  if (!items.length) return '<p class="empty">Nada con hora. Escribe arriba «… a las 5» para añadir.</p>';
  let out = ''; let nowShown = !withNow;
  for (const it of items) {
    if (!nowShown && it.start && it.start > now) { out += `<li class="now"><time style="padding:0;color:inherit">${now}</time><i></i>ahora</li>`; nowShown = true; }
    const past = withNow && !it.done && it.be != null && it.be < 1440 && it.be <= toMin(now) && !(it.bs === 0 && it.be === 1440) || (withNow && it.done);
    const lbl = it.start || (it.bs === 0 && it.be != null && it.be < 1440 ? 'Desde ayer' : 'Todo el día');
    out += `<li class="${past ? 'past' : ''}"><time>${esc(lbl)}</time><button class="blk" data-a="${actFor(it.k)}" data-id="${esc(it.id)}" style="background:${esc(TINT(it.color))};box-shadow:inset 3px 0 0 ${esc(it.color)}">
      <b style="${it.done ? 'text-decoration:line-through' : ''}">${it.k === 'tk' ? ic('billete', 14) + ' ' : ''}${md1(it.title)}</b><span>${esc([it.end ? 'hasta ' + it.end : '', it.sub].filter(Boolean).join(' · '))}</span></button>${it.tk && it.k !== 'tk' ? `<button class="tkbtn" data-a="tkOpen" data-id="${esc(it.tk)}" aria-label="Abrir billete">${ic('billete', 18)}</button>` : ''}</li>`;
  }
  if (!nowShown) out += `<li class="now"><time style="padding:0;color:inherit">${now}</time><i></i>ahora</li>`;
  return `<ol class="tl">${out}</ol>`;
}
function pAgenda() {
  const tm = agendaOn(addDays(T(), 1)).length;
  return `<section class="card"><div class="card-h"><h2>Agenda de hoy</h2><a href="#agenda">Ver semana</a></div>${agendaList(T(), true)}
  <button class="tmline" data-a="stories" data-d="${addDays(T(), 1)}">${ic('luna', 14)}<span class="grow">Mañana: ${tm ? tm + (tm === 1 ? ' cosa' : ' cosas') + ' en la agenda' : 'nada con hora'}</span><span class="small">Ver mañana ›</span></button></section>`;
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
const MOBILE_OS = /Android|iPhone|iPad/i.test(navigator.userAgent);
const mailWeb = m => m.ol ? 'https://outlook.live.com/mail/0/' : m.link || `https://mail.google.com/mail/?authuser=${encodeURIComponent(gxSrc(m.src) || gs().email || '')}#all/${encodeURIComponent(m.thread)}`;
// En Android, los enlaces de correo abren la app (Gmail u Outlook) si está instalada; si no, la web
const andIntent = (hostPath, scheme, pkg, fallback) => `intent://${hostPath}#Intent;scheme=${scheme};package=${pkg};S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
const mailLink = m => {
  const web = mailWeb(m);
  if (!/Android/i.test(navigator.userAgent)) return m.ol && (/iPhone|iPad/i.test(navigator.userAgent) || db.settings.olDesk === 'app') ? 'ms-outlook://' : web;
  if (m.ol || (m.src || '').startsWith('ms:')) return andIntent('emails', 'ms-outlook', 'com.microsoft.office.outlook', web);
  return andIntent('mail.google.com/mail/', 'https', 'com.google.android.gm', web);
};
const appLink = u => !/^https?:/.test(u); // ms-outlook://, intent://… : se abren en el sitio, sin pestaña nueva
const mailA = m => `href="${esc(mailLink(m))}" ${MOBILE_OS || appLink(mailLink(m)) ? '' : 'target="_blank" rel="noopener"'}`;
const mailKey = m => m.src + '|' + m.id;
/* Outlook sin conectar: el correo de Outlook se reenvía a una dirección «+» de un Gmail conectado
   (p. ej. tu.gmail+outlook1@gmail.com). Gmail entrega las direcciones «+» en el mismo buzón y la app
   separa esos correos en su propia pestaña, sin mezclarlos con el resto. */
const olNextTag = list => { let n = 1; while (list.some(o => o.tag === 'outlook' + n)) n++; return 'outlook' + n; };
function olfw() {
  const l = Array.isArray(db.settings.olfw) ? db.settings.olfw : [];
  // dos cuentas no pueden compartir dirección: si pasa (p. ej. añadidas en dos dispositivos a la vez), la repetida recibe otra
  const seen = new Set();
  let fixed = false;
  for (const o of l) { if (seen.has(o.tag)) { o.tag = olNextTag(l); o.moved = true; fixed = true; } seen.add(o.tag); }
  if (fixed) setTimeout(() => commit(), 0);
  return l;
}
function olAlias(o) { const base = o.via === 'g' ? gs().email : gxSrc(o.via) || gs().email; if (!base || !base.includes('@')) return ''; const [u, d] = base.split('@'); return `${u.split('+')[0]}+${o.tag}@${d}`; }
const olLive = () => olfw().filter(o => olAlias(o) && (o.via === 'g' ? gOnline() : gxLive().some(a => 'gx:' + a.email === o.via)));
const olOf = m => m && m.ol ? olfw().find(o => o.tag === m.ol) : null;
const mailSources = () => [...(gConnected() && gs().mail ? [['g', gxs().length ? gs().email : 'Gmail']] : []), ...(gs().clientId ? gxs().filter(a => a.mail !== false).map(a => ['gx:' + a.email, a.email]) : []), ...olfw().filter(olAlias).map(o => ['ol:' + o.tag, o.name || o.addr]), ...ms().accounts.filter(a => a.mail !== false).map(a => ['ms:' + a.id, a.email || 'Outlook'])];
function mailRow(m, compact) {
  const d = new Date(m.date); const isT = ds(d) === T();
  const when = isT ? pad(d.getHours()) + ':' + pad(d.getMinutes()) : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  const k = esc(mailKey(m)); const multi = mailSources().length > 1;
  const tag = olOf(m) ? (olOf(m).name || 'Outlook') : m.src === 'g' ? (gxs().length ? gs().email : 'Gmail') : gxSrc(m.src) || ((srcLabel(m.src).split('@')[1] || 'Outlook'));
  return `<div class="mail ${m.unread ? 'unread' : ''}"><button class="mail-open" data-a="mailView" data-id="${k}" aria-label="Leer: ${esc(m.subject)}"><div class="mail-h"><b>${esc(m.from)}</b>${multi ? `<span class="srcchip">${esc(tag)}</span>` : ''}<span class="small muted">${esc(when)}</span></div>
    <div class="mail-s">${esc(m.subject)}</div>${compact ? '' : `<div class="small muted mail-snip">${esc(m.snippet)}</div>`}</button>
    <div class="acts"><button class="btn sm" data-a="mailTask" data-id="${k}">→ Tarea</button><button class="btn sm" data-a="mailArchive" data-id="${k}">${ic('archivo', 15)}Archivar</button>
    ${m.unread ? `<button class="btn sm" data-a="mailRead" data-id="${k}">Leído</button>` : ''}<a class="btn sm ghost" ${mailA(m)}>${ic('abrir', 15)}Abrir</a></div></div>`;
}
function pCorreo() {
  if (!mailSources().length) return '';
  const un = GC.mail.filter(m => m.unread); const ms4 = un.slice(0, 4);
  return `<section class="card"><div class="card-h"><h2>Correo sin atender</h2><a href="#correo">${un.length ? un.length + (un.length === 1 ? ' sin leer' : ' sin leer') : 'Abrir'}</a></div>
    ${ms4.length ? ms4.map(m => mailRow(m, true)).join('') : `<p class="empty">${GC.mailAt ? 'Nada sin leer. Bandeja al día.' : 'Cargando correo…'}</p>`}</section>`;
}
function sharedEvents(days) {
  const p = pj(); if (!p.sharedCal) return [];
  const end = addDays(T(), days);
  return [...GC.events.values()].filter(e => e.src === 'g' && e.cal === p.sharedCal && e.date >= T() && e.date <= end).sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')));
}
function pPareja() {
  if (!pj().sharedCal && !pj().email && !db.dates.some(x => x.pareja)) return '';
  const p = pj();
  if (!p.name && !p.sharedCal) return `<section class="card"><div class="card-h"><h2>${ic('corazon', 18)} Los dos</h2></div><p class="empty">Configura vuestro calendario compartido en <a href="#ajustes/cuentas">Ajustes → Los dos</a>.</p></section>`;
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
  return `<div class="drw"><button class="drow" data-a="editDate" data-id="${esc(x.id)}"><span class="dnum">${esc(fmt(x.next, { day: 'numeric', month: 'short' }))}</span><span class="grow">${x.pareja ? `<span class="heart">${ic('corazon', 13)}</span>` : ''}${md1(x.title)}<span class="small muted">${esc(age)}</span></span><span class="small ${hot ? '' : 'muted'}" style="${hot ? 'color:var(--accent-ink);font-weight:600' : ''}">${esc(inDays(n))}</span></button>${wa}</div>`;
}
function bar(done, total, color) { const p = total ? Math.round(done / total * 100) : 0; return `<div class="bar" role="img" aria-label="${p}% hecho"><i style="width:${p}%;background:${esc(color)}"></i></div>`; }
function pProyectos() {
  const ps = db.projects.map(p => ({ p, s: projStats(p.id) })).filter(x => x.s.total);
  return `<section class="card"><div class="card-h"><h2>Proyectos</h2><a href="#tareas">Todos</a></div>
    ${ps.length ? ps.map(({ p, s }) => `<a class="prow" href="#p-${esc(p.id)}"><span class="prow-h"><i class="dot" style="background:${esc(p.color)}"></i><b>${esc(p.name)}</b><span class="small muted">${s.done * 2 < s.total ? s.done + ' de ' + s.total + ' hechas' : s.done === s.total ? 'todo hecho' : 'quedan ' + (s.total - s.done)}</span></span>${bar(s.done, s.total, p.color)}${s.next ? `<span class="small muted">Próximo: ${md1(s.next.title)} · ${esc(dueLabel(s.next.due))}</span>` : ''}</a>`).join('')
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
      <span class="wico"><b>${esc((l.name || '?').charAt(0).toUpperCase())}</b>${h ? `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&amp;sz=64" alt="" loading="lazy" class="wfav">` : ''}</span>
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
  const w3 = addDays(ws, 2);
  const title = ui.agMode === 'dia' ? cap(fmt(ui.day || T(), { weekday: 'long', day: 'numeric', month: 'long' })) : ui.agMode === 'semana'
    ? `${fromDs(ws).getDate()} ${fmt(ws, { month: 'short' })} – ${fromDs(we).getDate()} ${fmt(we, { month: 'short', year: 'numeric' })}`
    : ui.agMode === 'tres' ? `${fromDs(ws).getDate()} ${fmt(ws, { month: 'short' })} – ${fromDs(w3).getDate()} ${fmt(w3, { month: 'short', year: 'numeric' })}`
    : ui.agMode === 'ano' ? ws.slice(0, 4) : cap(fmt(ws, { month: 'long', year: 'numeric' }));
  const tb = `<div class="toolbar"><button class="iconbtn" data-a="prev" aria-label="Anterior">${ic('izq')}</button><button class="iconbtn" data-a="next" aria-label="Siguiente">${ic('der')}</button>
    <button class="btn sm" data-a="thisWeek">Hoy</button><h2>${esc(title)}</h2>
    <div class="seg agseg">${[['dia', 'Día'], ['tres', '3 días'], ['semana', 'Semana'], ['mes', 'Mes'], ['ano', 'Año']].map(([m, n]) => `<button class="${ui.agMode === m ? 'on' : ''}" data-a="agMode" data-m="${m}">${n}</button>`).join('')}</div>
    <span class="agextra"><button class="btn sm" data-a="organize">${ic('plan', 15)}Organizar hoy</button><button class="btn sm" data-a="fixed">${ic('repe', 15)}Horario fijo</button>${(pj().sharedCal || icsSubs().some(x => x.uso === 'pareja')) ? `<button class="btn sm" data-a="huecos">${ic('corazon', 15)}Hueco juntos</button>` : ''}</span><button class="iconbtn agmore" data-a="agMore" aria-label="Más opciones de la agenda">${ic('mas')}</button></div>`;
  const body = ui.agMode === 'dia' ? dayGrid(ui.day || T()) : ui.agMode === 'semana' ? weekGrid(ws) : ui.agMode === 'tres' ? weekGrid(ws, 3) : ui.agMode === 'ano' ? yearGrid(ws.slice(0, 4)) : monthGrid(ws);
  const queue = db.tasks.filter(t => !t.done && !t.plan).sort(taskSort);
  return topbar('Agenda') + tb + `<div class="agwrap"><div class="swipe ${ui.slide || ''}" id="agswipe">${body}</div>
    <aside class="card queue"><div class="card-h"><h2>Por planificar</h2><span class="small muted">${queue.length}</span></div>
    <p class="small muted" style="margin:0">Arrastra una tarea a un día, o pulsa «Hoy».</p>
    ${queue.length ? `<ul class="tasks">${queue.slice(0, 30).map(t => taskRow(t, { drag: true, quick: true })).join('')}</ul>` : '<p class="empty">Todo planificado.</p>'}</aside></div>`;
}
function weekGrid(ws, n = 7) {
  let html = '';
  for (let i = 0; i < n; i++) {
    const d = addDays(ws, i);
    const items = agendaOn(d).map(it => `<button class="ev" data-a="${actFor(it.k)}" data-id="${esc(it.id)}" style="background:${esc(TINT(it.color))};box-shadow:inset 3px 0 0 ${esc(it.color)}"><span>${esc(it.start ? it.start + (it.end ? '–' + it.end : '') : 'Todo el día')}</span><b style="${it.done ? 'text-decoration:line-through' : ''}">${md1(it.title)}</b></button>`).join('');
    const tasks = db.tasks.filter(t => (t.due === d && !(t.plan === d && t.time)) || (t.plan === d && !t.time && t.due !== d)).sort(taskSort)
      .map(t => `<div class="ev task ${t.done ? 'done' : ''}"><button class="chk" style="width:18px;height:18px" data-a="toggle" data-id="${esc(t.id)}" aria-label="Completar">${ic('check')}</button><button class="tt" style="padding:0" data-a="editTask" data-id="${esc(t.id)}"><b style="font-size:12px">${md1(t.title)}</b></button></div>`).join('');
    const stars = [...db.dates, ...extraDates()].filter(x => nextOcc(x) === d || (!x.yearly && x.date === d)).map(x => `<button class="ev star" data-a="editDate" data-id="${esc(x.id)}">${ic(x.pareja ? 'corazon' : 'fechas', 12)} ${md1(x.title)}</button>`).join('');
    html += `<section class="day ${d === T() ? 'today' : ''}" data-drop="${d}"><button class="dh" data-a="gotoDay" data-d="${d}" title="Ver el día por horas"><b>${fromDs(d).getDate()}</b><span>${esc(fmt(d, { weekday: 'long' }))}</span></button>${stars}${items}${tasks}
      <button class="addday" data-a="newEvent" data-d="${d}" aria-label="Añadir el ${esc(fmt(d, { weekday: 'long', day: 'numeric' }))}">+</button></section>`;
  }
  return `<div class="week ${n === 3 ? 'n3' : ''}">${html}</div>`;
}
// Año: doce meses en pequeño, cada día con el color de lo cargado que está; toca un día para abrirlo
function yearGrid(y) {
  const load = d => { const a = agendaOn(d).filter(i => !i.free && !i.done).length; const t = db.tasks.filter(x => !x.done && (x.plan || x.due) === d).length; return a + t; };
  let html = '';
  for (let m = 0; m < 12; m++) {
    const first = `${y}-${pad(m + 1)}-01`; const n = new Date(+y, m + 1, 0).getDate(); const off = (wd(first) + 6) % 7;
    let cells = '<i></i>'.repeat(off);
    for (let k = 1; k <= n; k++) { const d = `${y}-${pad(m + 1)}-${pad(k)}`; const c = load(d); const lv = c === 0 ? 0 : c <= 1 ? 1 : c <= 3 ? 2 : c <= 5 ? 3 : 4;
      cells += `<button class="yd l${lv}${d === T() ? ' today' : ''}${d < T() ? ' past' : ''}" data-a="gotoDay" data-d="${d}" title="${esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}${c ? ' · ' + c + (c === 1 ? ' cosa' : ' cosas') : ''}" aria-label="${esc(fmt(d, { day: 'numeric', month: 'long' }))}${c ? ', ' + c : ''}">${k}</button>`; }
    html += `<section class="ym"><button class="ymh" data-a="gotoMonth" data-d="${first}">${esc(cap(fmt(first, { month: 'long' })))}</button><div class="ydw">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="ygrid">${cells}</div></section>`;
  }
  return `<div class="year">${html}</div><div class="ylegend small muted">Menos <i class="yd l0"></i><i class="yd l1"></i><i class="yd l2"></i><i class="yd l3"></i><i class="yd l4"></i> Más · toca un día para abrirlo</div>`;
}
/* Vista de día: rejilla por horas, con los huecos libres marcados y el aviso de cada cosa */
const HPX = 56; // píxeles por hora
function dayGrid(d) {
  const items = agendaOn(d);
  const full = i => i.bs === 0 && i.be === 1440;
  const timed = items.filter(i => i.bs != null && i.be != null && !full(i)).map(i => Object.assign({}, i, { be: Math.max(i.be, i.bs + 20) }));
  const allDay = items.filter(i => !timed.some(x => x.id === i.id && x.k === i.k));
  const stars = [...db.dates, ...extraDates()].filter(x => nextOcc(x) === d || (!x.yearly && x.date === d));
  const loose = db.tasks.filter(t => !t.time && ((t.plan === d) || (t.due === d && !t.plan) || (d === T() && isToday(t) && !t.time))).filter((t, i, a) => a.indexOf(t) === i).sort(taskSort);
  const w = W(); const h0 = Math.max(0, Math.min(Math.floor(toMin(w.start) / 60) - 1, ...timed.map(i => Math.floor(i.bs / 60)), 7));
  const h1 = Math.min(24, Math.max(Math.ceil(toMin(w.end) / 60) + 1, ...timed.map(i => Math.ceil(i.be / 60)), 22));
  const y = m => (m - h0 * 60) * HPX / 60;
  // columnas para lo que se solapa
  timed.sort((a, b) => a.bs - b.bs || b.be - a.be);
  let group = [], gEnd = -1; const groups = [];
  for (const it of timed) { if (it.bs >= gEnd && group.length) { groups.push(group); group = []; } group.push(it); gEnd = Math.max(gEnd, it.be); }
  if (group.length) groups.push(group);
  for (const g of groups) { const cols = []; for (const it of g) { let c = cols.findIndex(end => end <= it.bs); if (c < 0) { c = cols.length; cols.push(0); } cols[c] = it.be; it.col = c; } g.forEach(it => { it.ncol = cols.length; }); }
  const free = freeSlots(d).filter(([s0, e0]) => e0 - s0 >= 30);
  const hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  let hours = ''; for (let h = h0; h < h1; h++) hours += `<div class="dg-h" style="top:${y(h * 60)}px"><span>${pad(h)}:00</span></div>`;
  const blocks = timed.map(it => {
    const m = it.start ? remOf(it) : -1; const short = it.be - it.bs < 45;
    // cuántas líneas de título caben en el bloque (dejando una para la hora), para que el texto no se salga
    const hpx = Math.max(22, y(it.be) - y(it.bs) - 2); const ln = Math.max(1, Math.floor((hpx - 8 - 15) / 16.5));
    return `<button class="dg-ev ${it.k === 'task' ? 'task' : ''} ${it.done ? 'done' : ''} ${short ? 'short' : ''}" data-a="${actFor(it.k)}" data-id="${esc(it.id)}" style="--ln:${ln};top:${y(it.bs)}px;height:${hpx}px;left:calc(${it.col} * (100% / ${it.ncol}));width:calc(100% / ${it.ncol} - 4px);--c:${esc(it.color || COLORS[0])}">
      <b>${md1(it.title)}</b><span>${esc(it.start ? it.start + (it.end ? '–' + it.end : '') : 'continúa')}${it.sub && !short ? ' · ' + esc(it.sub) : ''}</span>${it.start ? `<i class="dg-bell ${m < 0 ? 'off' : ''}" title="${esc(m < 0 ? 'Sin aviso' : 'Aviso ' + remLabel(m))}">${ic('campana', 12)}${m < 0 ? '' : esc(m >= 60 ? remLabel(m).replace(' antes', '') : m + "'")}</i>` : ''}</button>`;
  }).join('');
  const frees = free.map(([s0, e0]) => `<button class="dg-free" data-a="slotNew" data-d="${d}" data-t="${hm(s0)}" data-e="${hm(e0)}" data-drop="${d}" data-time="${hm(s0)}" style="top:${y(s0)}px;height:${y(e0) - y(s0) - 2}px"><span>Libre · ${esc(minLabel(e0 - s0))}</span><em>${esc(hm(s0))}–${esc(hm(e0))}</em></button>`).join('');
  const now = d === T() && nowMin() >= h0 * 60 && nowMin() < h1 * 60 ? `<div class="dg-now" style="top:${y(nowMin())}px"></div>` : '';
  const totalFree = free.reduce((a, [s0, e0]) => a + e0 - s0, 0);
  const top = [...stars.map(x => `<button class="ev star" data-a="editDate" data-id="${esc(x.id)}">${ic(x.pareja ? 'corazon' : 'fechas', 12)} ${md1(x.title)}</button>`),
    ...allDay.map(it => `<button class="ev" data-a="${actFor(it.k)}" data-id="${esc(it.id)}" style="background:${esc(TINT(it.color))};box-shadow:inset 3px 0 0 ${esc(it.color)}"><span>todo el día</span> ${md1(it.title)}${it.sub ? ` <span class="muted">· ${esc(it.sub)}</span>` : ''}</button>`),
    ...loose.map(t => `<div class="ev task ${t.done ? 'done' : ''}" data-drag="${esc(t.id)}" draggable="true"><button class="chk" style="width:18px;height:18px" data-a="toggle" data-id="${esc(t.id)}" aria-label="Completar">${ic('check')}</button><button class="tt" style="padding:0" data-a="editTask" data-id="${esc(t.id)}">${md1(t.title)}</button>${t.est ? `<span class="small muted">${esc(minLabel(t.est))}</span>` : ''}</div>`)].join('');
  return `<div class="dayview" data-drop="${d}">
    <div class="dg-sum"><span>${timed.length ? timed.length + (timed.length === 1 ? ' cosa con hora' : ' cosas con hora') : 'Nada con hora'}</span><span class="dg-freesum">${totalFree ? 'Libre: ' + esc(minLabel(totalFree)) + ' en tu horario' : d < T() ? '' : 'Sin huecos en tu horario'}</span><span class="small muted">Toca un hueco para llenarlo o arrastra una tarea sobre él</span></div>
    ${top ? `<div class="dg-top">${top}</div>` : ''}
     <div class="dg" data-drop="${d}" data-hgrid="${d}" data-h0="${h0}" style="height:${y(h1 * 60)}px">${hours}<div class="dg-work" style="top:${y(toMin(w.start))}px;height:${y(toMin(w.end)) - y(toMin(w.start))}px"></div><div class="dg-col">${frees}${blocks}</div>${now}</div></div>`;
}
// Vista mes: etiquetas con el color de cada evento (fondo suave y un filo fino del color) y los de varios días
// como una barra que cruza los días, arriba y siempre en el mismo carril. En el móvil, debajo, la lista de los próximos días.
function monthGrid(ref) {
  const r = fromDs(ref); const first = ds(new Date(r.getFullYear(), r.getMonth(), 1)); const ym = first.slice(0, 7);
  const start = mondayOf(first); const dim = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
  const nw = Math.ceil((daysBetween(start, first) + dim) / 7); const mobile = matchMedia('(max-width:900px)').matches; const maxL = mobile ? 3 : 5;
  const sel = ui.mSel && ui.mSel.slice(0, 7) === ym ? ui.mSel : (T().slice(0, 7) === ym ? T() : first);
  // tocar un día lo elige y enseña debajo ese día y los siguientes (en el móvil, la tablet y el ordenador); la semana, con su botón
  // lo de cada día; los que siguen del día anterior (empiezan a las 00:00, mismo evento) se unen en una barra
  const all = []; const runs = new Map(); const spans = [];
  for (let i = 0; i < nw * 7; i++) {
    const d = addDays(start, i); const items = agendaOn(d).filter(x => !x.done || x.k !== 'task');
    const singles = [];
    for (const it of items) {
      const key = (it.k === 'tk' ? 'tk' : it.k) + ':' + it.id;
      const run = runs.get(key);
      if (run && run.e === i - 1 && it.bs === 0 && it.k !== 'task') { run.e = i; run.lastBe = it.be; continue; }
      if ((it.k === 'event' || it.k === 'ext') && (it.bs === 0 && it.be === 1440 && !it.start || (it.be === 1440 && it.bs > 0))) { const nr = { key, s: i, e: i, it, firstBs: it.bs }; runs.set(key, nr); spans.push(nr); continue; }
      singles.push(it);
    }
    const stars = [...db.dates, ...extraDates()].filter(x => nextOcc(x) === d || (!x.yearly && x.date === d)).map(x => ({ k: 'star', id: x.id, title: '★ ' + x.title, color: '#be185d', start: '' }));
    const due = db.tasks.filter(t => !t.done && t.due === d && t.plan !== d).map(t => ({ k: 'task', id: t.id, title: '☐ ' + t.title, color: (proj(t.project) || {}).color || '#64748b', start: '' }));
    all.push({ d, i, singles: [...stars, ...singles, ...due] });
  }
  // una «barra» de un solo día (todo el día, o un evento que cruza la medianoche pero dura menos de 24 h) vuelve a ser etiqueta
  const bars = spans.filter(sp => sp.e > sp.s && !(sp.e === sp.s + 1 && sp.firstBs > 0 && sp.lastBe != null && sp.lastBe <= sp.firstBs));
  for (const sp of spans) if (!bars.includes(sp)) { all[sp.s].singles.unshift(sp.it); }
  const seg = (c, n, L, cls, t, color, act, id, title) => `<span class="${cls}" style="grid-column:${c} / span ${n};grid-row:${L + 2};--c:${esc(/^#[0-9a-f]{6}$/i.test(color || '') ? color : '#2747d0')}" title="${esc(title || t)}">${md1(t)}</span>`;
  let html = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(d => `<div class="mh">${d}</div>`).join('');
  html = `<div class="mhead">${html}</div>`;
  for (let w = 0; w < nw; w++) {
    const a = w * 7, b = a + 6; const used = Array.from({ length: 7 }, () => []); const out = [];
    bars.filter(sp => sp.s <= b && sp.e >= a).sort((x, y) => x.s - y.s || (y.e - y.s) - (x.e - x.s)).forEach(sp => {
      const s0 = Math.max(sp.s, a), e0 = Math.min(sp.e, b); let L = 0; while (used.slice(s0 - a, e0 - a + 1).some(u => u[L])) L++;
      for (let i = s0; i <= e0; i++) used[i - a][L] = { bar: true };
      out.push({ L, c: s0 - a + 1, n: e0 - s0 + 1, bar: true, first: s0 === sp.s, last: e0 === sp.e, it: sp.it });
    });
    for (let i = a; i <= b; i++) for (const it of all[i].singles) { let L = 0; while (used[i - a][L]) L++; used[i - a][L] = { bar: false }; out.push({ L, c: i - a + 1, n: 1, it }); }
    const more = Array(7).fill(0); let segs = '';
    for (const o of out) {
      const fits = o.L < maxL - 1 || (o.L === maxL - 1 && [...Array(o.n).keys()].every(k => used[o.c - 1 + k].length <= maxL));
      if (!fits) { for (let k = 0; k < o.n; k++) more[o.c - 1 + k]++; continue; }
      const cls = o.bar ? 'mbar' + (o.first ? ' f' : '') + (o.last ? ' l' : '') + (o.c === 1 && !o.first ? ' cl' : '') + (o.c + o.n - 1 === 7 && !o.last ? ' cr' : '') : 'mch';
      segs += seg(o.c, o.n, o.L, cls, o.bar && !o.first && o.c !== 1 ? '' : o.it.title, o.it.color, '', '', o.it.title);
    }
    more.forEach((m, k) => { if (m) segs += `<span class="mmore" style="grid-column:${k + 1};grid-row:${maxL + 1}">+${m}</span>`; });
    let cells = '';
    for (let i = a; i <= b; i++) {
      const d = all[i].d; const n = agendaOn(d).length;
      cells += `<button class="mday ${d.slice(0, 7) !== ym ? 'out' : ''} ${d === T() ? 'today' : ''} ${d === sel ? 'sel' : ''} ${i - a >= 5 ? 'we' : ''}" style="grid-column:${i - a + 1}" data-a="mSel" data-d="${d}" data-drop="${d}" aria-label="${esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }) + (d === T() ? ', hoy' : '') + ', ' + (n ? n + (n === 1 ? ' cosa' : ' cosas') : 'libre'))}"><b>${fromDs(d).getDate()}</b></button>`;
    }
    html += `<div class="mwk ${sel >= all[a].d && sel <= all[b].d ? 'cur' : ''}" style="grid-template-rows:24px repeat(${maxL}, ${mobile ? 16 : 19}px) minmax(0,1fr)">${cells}${segs}</div>`;
  }
  let list = `<div class="mlhead"><b>${esc(cap(fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' })))}</b><span class="grow"></span><button class="btn sm" data-a="gotoDay" data-d="${sel}">Ver el día</button><button class="btn sm" data-a="gotoWeek" data-d="${sel}">Ver la semana</button></div>`;
  {
    for (let k = 0; k < 7; k++) {
      const d = addDays(sel, k); if (d.slice(0, 7) !== ym && k > 0) break;
      const its = agendaOn(d).filter(x => !x.done || x.k !== 'task');
      const due = db.tasks.filter(t => !t.done && t.due === d && t.plan !== d);
      const rows = its.map(it => `<button class="mli" style="--c:${esc(/^#[0-9a-f]{6}$/i.test(it.color || '') ? it.color : '#2747d0')}" data-a="${actFor(it.k)}" data-id="${esc(it.id)}"><span class="mlt">${esc(it.start || (it.bs === 0 && it.be != null && it.be < 1440 ? 'hasta ' + pad(Math.floor(it.be / 60)) + ':' + pad(it.be % 60) : 'Todo el día'))}</span><span class="mln">${md1(it.title)}</span></button>`).join('')
        + due.map(t => `<button class="mli" style="--c:#64748b" data-a="editTask" data-id="${esc(t.id)}"><span class="mlt">Tarea</span><span class="mln">${md1(t.title)}</span></button>`).join('');
      list += `<div class="mlday${d === T() ? ' today' : ''}"><div class="mld"><span>${esc(fmt(d, { weekday: 'short' }).replace('.', ''))}</span><b>${fromDs(d).getDate()}</b>${rows ? `<button class="mladd" data-a="newEvent" data-d="${d}" aria-label="Añadir el ${esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}">${ic('mas1', 16)}</button>` : ''}</div><div class="mlis">${rows || `<button class="mfree" data-a="newEvent" data-d="${d}">Libre · añadir</button>`}</div></div>`;
    }
  }
  return `<div class="month2">${html}</div>${list ? `<div class="mlist">${list}</div>` : ''}`;
}
function visibleRange() {
  if (ui.view === 'agenda') {
    if (ui.agMode === 'dia') return [ui.day || T(), ui.day || T()];
    if (ui.agMode === 'semana') return [ui.week, addDays(ui.week, 6)];
    if (ui.agMode === 'tres') return [ui.week, addDays(ui.week, 2)];
    if (ui.agMode === 'ano') return [ui.week.slice(0, 4) + '-01-01', ui.week.slice(0, 4) + '-12-31'];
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
  else if (ui.tv === 'proyecto' && !ui.tp) body = taskByProject(list) || '<p class="empty">Nada por aquí. Añade una tarea arriba.</p>';
  else if (ui.tv === 'matriz') body = taskMatrix(list);
  else body = taskGroups(list, { noProject: !!ui.tp }) || '<p class="empty">Nada por aquí. Añade una tarea arriba.</p>';
  const tvSeg = ui.tf === 'hechas' && !ui.tp && !ui.tag ? '' : `<div class="seg tvseg">${[['', 'Lista'], ...(ui.tp ? [] : [['proyecto', 'Por proyecto']]), ['matriz', 'Matriz']].map(([k, n]) => `<button class="${(ui.tv || '') === k ? 'on' : ''}" data-a="tv" data-k="${k}">${n}</button>`).join('')}</div>`;
  return topbar('Tareas') + `<div class="split"><nav class="filters" aria-label="Filtros">${flt}</nav>
    <section class="card"><div class="card-h"><h2>${esc(heading)}</h2>${tvSeg}${ui.tp ? `<a href="#p-${esc(ui.tp)}">Abrir página del proyecto</a>` : ''}</div>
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
  const list = GC.mail.filter(m => ui.mailSrc === 'all' || (ui.mailSrc.startsWith('ol:') ? m.ol === ui.mailSrc.slice(3) : m.src === ui.mailSrc && !m.ol));
  const olTab = ui.mailSrc && ui.mailSrc.startsWith('ol:') ? olfw().find(o => 'ol:' + o.tag === ui.mailSrc) : null;
  return topbar('Correo') + `<div class="toolbar"><div class="seg">${[['unread', 'Sin leer'], ['all', 'Bandeja'], ['starred', 'Destacados']].map(([v, n]) => `<button class="${k === v ? 'on' : ''}" data-a="mailKind" data-k="${v}">${n}</button>`).join('')}</div>
    ${srcs.length > 1 ? `<div class="seg"><button class="${ui.mailSrc === 'all' ? 'on' : ''}" data-a="mailSrc" data-k="all">Todas</button>${srcs.map(([v, n]) => `<button class="${ui.mailSrc === v ? 'on' : ''}" data-a="mailSrc" data-k="${esc(v)}">${esc(n)}</button>`).join('')}</div>` : ''}
    <span class="grow"></span><span class="small muted">${GC.mailAt ? 'Actualizado ' + esc(ago(GC.mailAt)) : ''}</span><button class="btn sm" data-a="mailAllRead">${ic('check', 16)}${ui.allReadArm ? (ui.mailSrc === 'all' ? '¿Seguro? Todas las cuentas' : '¿Seguro? Pulsa otra vez') : 'Marcar todo como leído'}</button><button class="btn sm" data-a="mailRefresh">${ic('sync', 16)}Actualizar</button></div>
    ${olfw().length ? `<div class="olbar">${(olTab ? [olTab] : olfw()).map(o => `<a class="btn sm" href="${esc(outlookHref())}" ${MOBILE_OS || appLink(outlookHref()) ? '' : 'target="_blank" rel="noopener"'}>${ic('abrir', 15)}Abrir ${esc(o.name || 'Outlook')}</a>`).join('')}<span class="small muted">${olTab ? 'Aquí ves lo que te llega a ' + esc(olTab.addr) + '. Para responder como esa dirección, ábrelo en Outlook.' : ''}</span></div>` : ''}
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
  return topbar('Notas', 'Bandeja de ideas') + `<form class="card" data-f="noteBig"><label class="sr" for="nt">Nueva nota</label><textarea id="nt" name="t" placeholder="Apunta lo que sea. Admite formato: **negrita**, - listas, - [ ] casillas, # títulos y fórmulas $\\int_X \\omega$."></textarea>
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
    <div class="foot"><button class="btn sm" data-a="syncNow">${ic('sync', 16)}Sincronizar ahora</button><button class="btn sm pri" data-a="linkDevice">Vincular otro dispositivo</button><span class="grow"></span><button class="btn sm ghost danger" data-a="gOut">Desconectar</button></div>
    <p class="small muted" style="margin:0">${GC.lastSync ? 'Última sincronización: ' + esc(ago(GC.lastSync)) : 'Aún sin sincronizar'}${GC.err ? ` · <span style="color:var(--danger)">${esc(GC.err)}</span>` : ''}</p>
    ${encRow()}
    <div class="sec">Calendarios que se muestran</div>
    ${g.cals.map(c => `<label class="srow check"><input type="checkbox" data-ch="calOn" data-src="g" data-id="${esc(c.id)}" ${c.on !== false ? 'checked' : ''}><i class="dot" style="background:${esc(c.color)};width:12px;height:12px"></i><span class="grow">${esc(c.name)}</span>${c.primary ? '<span class="small muted">principal</span>' : ''}</label>`).join('') || '<p class="empty">Cargando calendarios…</p>'}
    <label class="srow check"><input type="checkbox" data-ch="gopt" data-k="blocks" ${g.blocks ? 'checked' : ''}><span class="grow">Copiar los bloques de trabajo a Google Calendar <span class="small muted">(salen en Samsung y en el widget)</span></span></label>
    <label class="srow check"><input type="checkbox" data-ch="gopt" data-k="tasksMirror" ${g.tasksMirror ? 'checked' : ''}><span class="grow">Copiar las tareas con fecha a Google Tasks <span class="small muted">(para el widget)</span></span></label>
    <label class="srow check"><input type="checkbox" data-ch="gopt" data-k="mail" ${g.mail ? 'checked' : ''}><span class="grow">Mostrar mi Gmail</span></label>
    <p class="small muted" style="margin:0">Tus datos de la Centralita se guardan en una carpeta oculta de tu Google Drive para sincronizarse entre el móvil, la tablet y el ordenador.</p>
    <div class="sec">Otras cuentas de Google</div>
    ${gxs().map(a => { const live = G.valid(a.email); return `<div class="acct"><div class="srow"><span class="grow"><b>${esc(a.email)}</b></span>${live ? '' : `<button class="btn sm warn" data-a="gxConnect" data-id="${esc(a.email)}">Conectar en este dispositivo</button>`}<button class="btn sm ghost danger" data-a="gxRemove" data-id="${esc(a.email)}">Quitar</button></div>
      ${(a.cals || []).map(c => `<label class="srow check"><input type="checkbox" data-ch="calOn" data-src="gx:${esc(a.email)}" data-id="${esc(c.id)}" ${c.on !== false ? 'checked' : ''}><i class="dot" style="background:${esc(c.color)};width:12px;height:12px"></i><span class="grow">${esc(c.name)}</span></label>`).join('')}
      <label class="srow check"><input type="checkbox" data-ch="gxMail" data-id="${esc(a.email)}" ${a.mail !== false ? 'checked' : ''}><span class="grow">Mostrar su correo</span></label></div>`; }).join('') || '<p class="small muted" style="margin:0">Puedes añadir más cuentas de Gmail para ver su correo y sus calendarios. La sincronización y las copias se quedan en tu cuenta principal.</p>'}
    <div class="foot"><button class="btn" data-a="gxAdd">${ic('mas1', 16)}Añadir otra cuenta de Google</button></div></section>`;
}
const OUTLOOK_WEB = 'https://outlook.live.com/mail/0/';
// en Android abre la app de Outlook (si no está instalada, la web); en iPhone, su esquema propio
const outlookHref = () => /Android/i.test(navigator.userAgent) ? andIntent('emails', 'ms-outlook', 'com.microsoft.office.outlook', OUTLOOK_WEB)
  : /iPhone|iPad/i.test(navigator.userAgent) ? 'ms-outlook://' : db.settings.olDesk === 'app' ? 'ms-outlook://' : OUTLOOK_WEB;
function olCard() {
  const accs = [...(gConnected() ? [['g', gs().email || 'Gmail']] : []), ...gxs().map(a => ['gx:' + a.email, a.email])];
  return `<section class="card"><h2>Outlook por reenvío</h2>
    <p class="small muted" style="margin:0">Sin registrar nada en Microsoft: Outlook reenvía tu correo a una dirección especial de tu Gmail y la Centralita lo enseña en su propia pestaña, sin mezclarlo con lo demás. Puedes leerlo, archivarlo y convertirlo en tareas; para responder como tu dirección de Outlook, se abre Outlook.</p>
    ${olfw().map(o => `<div class="olrow"><div class="srow"><span class="grow"><b>${esc(o.name || 'Outlook')}</b> · ${esc(o.addr)}</span><button class="mini" data-a="olDel" data-k="${esc(o.tag)}" aria-label="Quitar ${esc(o.addr)}">${ic('x', 14)}</button></div>
      ${o.moved ? `<p class="small" style="margin:0;color:var(--danger)">Esta cuenta tenía la misma dirección que otra. Su dirección nueva es la de abajo: ponla en el reenvío de esta cuenta de Outlook.</p>` : ''}${olAlias(o) ? `<div class="srow"><span class="small grow">En Outlook, reenvía a: <code>${esc(olAlias(o))}</code></span><button class="btn sm" data-a="olCopy" data-k="${esc(olAlias(o))}">Copiar</button><button class="btn sm ghost" data-a="olHow" data-k="${esc(o.tag)}">Cómo</button></div>` : '<p class="small muted" style="margin:0">Conecta antes la cuenta de Google que lo va a recibir.</p>'}</div>`).join('')}
    ${olfw().length ? `<label class="srow"><span class="grow">En el ordenador, «Abrir Outlook» abre <span class="small muted">(la app solo si tienes instalado el Outlook nuevo de Windows; en el móvil siempre se intenta la app)</span></span><select data-ch="olDesk" aria-label="Qué abre Outlook en el ordenador"><option value="web" ${db.settings.olDesk !== 'app' ? 'selected' : ''}>La web</option><option value="app" ${db.settings.olDesk === 'app' ? 'selected' : ''}>La app de Outlook</option></select></label>` : ''}
    ${accs.length ? `<form data-f="olAdd" class="stack"><div class="row"><label class="f">Tu dirección de Outlook<input name="addr" type="email" required placeholder="nombre@outlook.com"></label><label class="f">Nombre corto<input name="name" placeholder="Outlook personal" maxlength="24"></label></div>
      ${accs.length > 1 ? `<label class="f">Lo recibe la cuenta de Google<select name="via">${accs.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select></label>` : `<input type="hidden" name="via" value="${esc(accs[0][0])}">`}
      <div class="foot"><span class="grow"></span><button class="btn sm pri" type="submit">${ic('mas1', 15)}Añadir</button></div></form>` : '<p class="small muted" style="margin:0">Primero conecta Google (arriba).</p>'}</section>`;
}
function olHow(o) {
  openSheet(`<h2>Reenviar ${esc(o.addr)}</h2>
    <ol class="steps"><li>Abre <a href="https://outlook.live.com/mail/0/options/mail/forwarding" target="_blank" rel="noopener">Outlook → Configuración → Correo → Reenvío</a> e inicia sesión con <b>${esc(o.addr)}</b>.</li>
    <li>Activa <b>Habilitar reenvío</b> y pega esta dirección:<div class="srow"><code class="grow">${esc(olAlias(o))}</code><button class="btn sm" data-a="olCopy" data-k="${esc(olAlias(o))}">Copiar</button></div></li>
    <li>Marca <b>Conservar una copia de los mensajes reenviados</b>, para que todo siga también en tu Outlook.</li>
    <li>Pulsa <b>Guardar</b>. Los correos nuevos aparecerán en la pestaña <b>${esc(o.name || 'Outlook')}</b> del Correo de la Centralita.</li></ol>
    <p class="small muted" style="margin:0">Esa dirección con «+» es tu mismo Gmail: Gmail entrega todo lo que llega a «tu.nombre+loquesea» en tu buzón, y la app lo reconoce por esa marca. Si Outlook pide verificarla, el código te llegará también a esa pestaña.</p>
    <div class="foot"><span class="grow"></span><button class="btn pri" data-a="close">Hecho</button></div>`);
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
      <input type="hidden" name="email" value="${esc(p.email)}">
      <div class="foot"><button class="btn sm pri" type="submit">Guardar</button></div>
    </form>
    <p class="small muted" style="margin:0">«Buscar un hueco juntos» mira tu agenda, el calendario compartido y, si lo añades, su calendario por enlace (Ajustes → Calendarios por enlace, «Es de ${esc(p.name || 'tu pareja')}»). No hacen falta permisos de Google.</p></section>`;
}
const AJ_GROUPS = [
  ['cuentas', 'Cuentas y sincronización', 'Google, Outlook, los dos, dónde se guardan los eventos', 'sync'],
  ['dia', 'Tu día', 'Tu nombre, jornada, horario fijo, pantalla de inicio, secciones', 'hoy'],
  ['organizar', 'Organización', 'Proyectos, plantillas, estudio', 'carpeta'],
  ['avisos', 'Avisos y captura', 'Notificaciones, qué te aviso, Worker, correo', 'campana'],
  ['privacidad', 'Privacidad y seguridad', 'PIN, contraseña, huella', 'lock'],
  ['aspecto', 'Apariencia', 'Tema, color, densidad', 'luna'],
  ['datos', 'Datos y app', 'Importar, copia de seguridad, instalar, acerca de', 'archivo']];
/* ---------- registro de errores (solo en este dispositivo; nunca se envía a ningún sitio) ---------- */
const ERRLOG = (() => { try { return JSON.parse(localStorage.getItem('centralita.errlog') || '[]'); } catch (e) { return []; } })();
function logErr(m, where) {
  m = String(m || '').slice(0, 300);
  if (!m || /Transition was (skipped|aborted)|ResizeObserver loop|AbortError|The user aborted|Load failed|Script error\.?$/i.test(m)) return;
  const last = ERRLOG[ERRLOG.length - 1]; if (last && last.m === m && Date.now() - last.t < 60000) return;
  ERRLOG.push({ t: Date.now(), v: VERSION, v_: ui.view || '', m, w: String(where || '').slice(0, 200) }); while (ERRLOG.length > 30) ERRLOG.shift();
  try { localStorage.setItem('centralita.errlog', JSON.stringify(ERRLOG)); } catch (e) { /* sin sitio */ }
  if (!ui.errToast) { ui.errToast = true; toast('Algo no ha ido bien. Lo he anotado (Ajustes → Diagnóstico).'); }
}
window.addEventListener('error', e => logErr(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
window.addEventListener('unhandledrejection', e => { const r = e.reason; if (r && (r.code === 'offline' || r.code === 'auth')) return; logErr(r && (r.message || r.msg || r.code) || r, r && r.stack && r.stack.split('\n')[1]); });
async function diagSheet() {
  let est = null; try { est = await navigator.storage.estimate(); } catch (e) { /* sin API */ }
  const mb = x => (x / 1048576).toFixed(1) + ' MB';
  const rep = [`Centralita ${VERSION}`, navigator.userAgent, `Pantalla ${innerWidth}×${innerHeight}`, `Datos: ${COLS.map(c => c + ' ' + db[c].length).join(', ')}`,
    `Tamaño: ${mb((LS.get(KEY) || '').length * 2)}${est ? ` · almacenamiento ${mb(est.usage || 0)} de ${mb(est.quota || 0)}` : ''}`,
    `Google: ${gConnected() ? (G.valid() ? 'conectado' : 'sesión caducada') : 'no'} · Outlook: ${ms().accounts.length} · bloqueo: ${window.CLock && CLock.cfg && CLock.cfg() ? 'sí' : 'no'} · cifrado Drive: ${db.settings.driveEnc ? 'sí' : 'no'}`,
    `Última sincronización: ${GC.lastSync ? new Date(GC.lastSync).toLocaleString('es-ES') : 'nunca'}${GC.err ? ' · ' + GC.err : ''}`, '',
    ...(ERRLOG.length ? ERRLOG.slice().reverse().map(x => `${new Date(x.t).toLocaleString('es-ES')} [${x.v} ${x.v_}] ${x.m}${x.w ? ' @ ' + x.w : ''}`) : ['Sin errores anotados'])].join('\n');
  ui.diagRep = rep;
  openSheet(`<h2>Diagnóstico</h2><p class="small muted" style="margin:0">Información técnica de este dispositivo. No incluye tus tareas ni notas, y no se envía a ningún sitio: si algo falla, copia el informe y pásaselo a quien te ayude.</p>
    <pre class="diag">${esc(rep)}</pre>
    <div class="foot"><button class="btn" data-a="diagClear">Borrar registro</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button><button class="btn pri" data-a="diagCopy">Copiar informe</button></div>`);
}
const CHANGELOG = [
  ['6.32.2', 'Seguridad más ajustada', ['La app solo admite las versiones exactas de las dos librerías externas que usa (fórmulas y lector de fotos)', 'Con el bloqueo activado, también se cifra la lista de lo que falta por borrar en Google', 'La conexión con Google usa un código de comprobación más difícil de adivinar']],
  ['6.34.1', 'Lista en grande en el móvil', ['Con el teclado abierto, la caja de añadir se queda justo encima del teclado en vez de esconderse debajo', 'Los botones de arriba ya no se deforman con nombres largos, y el título largo ocupa como mucho dos líneas']],
  ['6.34', 'Compartir listas sin códigos', ['Si tenéis el calendario compartido elegido (Ajustes → Cuentas), «Compartir con mi pareja» la pone ahí y a tu pareja le aparece sola en Listas: «Añadir a mis listas» y listo. Sin Worker ni invitaciones que copiar', 'Lo que apunta o tacha uno le llega al otro; si los dos cambiáis algo a la vez, se juntan los cambios', 'La lista vive en un evento escondido del calendario compartido (el 1 de enero de 2000): si lo borras, deja de estar compartida', 'Botón de compartir también en la lista en grande']],
  ['6.33.1', 'Botones de las listas', ['En el móvil, «Volver a la lista», «Quitar lo comprado» y «Empezar de nuevo» ya parecen botones (con el color de la lista), y los de abrir y editar se ven mejor']],
  ['6.33', 'Listas más cómodas', ['Toca el nombre de una lista (o ⤢) y se abre en grande, a pantalla completa, con la caja de añadir siempre abajo: escribe, Intro, y sigue escribiendo', 'Pega varias cosas a la vez (una por línea, con guiones o números) y se añaden todas', 'Fija una lista en Hoy, con su casilla de añadir, o arriba del todo en Listas: con la chincheta de la lista en grande o en su lápiz']],
  ['6.32', 'Traer el CV de tu web', ['Carrera → CV → «Traer de mi web»: si el CV se ha cambiado fuera de la Centralita, te enseña qué es nuevo, qué cambia y qué se quita, y lo deja aquí igual que en la web (se puede deshacer)', 'Si tu web tiene secciones hechas a mano, publicar solo actualiza los PDF del CV y no toca esas secciones']],
  ['6.31.2', 'Mes más limpio', ['Los títulos de la vista mes ya no se cortan de golpe: en el ordenador acaban en «…» y en el móvil se difuminan dentro de su color', 'Las barras de varios días ya no chocan con los bordes del calendario: si siguen en la otra semana, lo indican con el borde recto y un margen']],
  ['6.31.1', 'Más sencillo', ['Fuera la barra de carga de las semanas (holgada, justa, pasada) y «Mi tiempo» / «Qué cuenta como ocupado»: buscar huecos juntos vuelve a funcionar como antes']],
  ['6.31', 'Más aspectos y más vistas', ['Ajustes → Apariencia: modo claro, oscuro, como el sistema o según la hora (claro de 8 a 20)', 'Estilos claros (Normal, Papel, Pastel, Contraste) y oscuros (Normal, Pizarra, Cacao, Noche pura), más colores', 'Letra (Inter, la del móvil, Libro, Redonda, Mono), tamaño del texto, esquinas rectas, suaves o redondas, y tarjetas con sombra, planas o tintadas', '«Solo en este dispositivo»: por ejemplo, oscuro en la tablet y claro en el móvil', 'Hoy en tres estilos: Tarjetas, Minimal (ahora, lo siguiente y tres tareas) y Línea del día', 'Agenda: vistas de 3 días y de Año (cada día con el color de lo cargado que está); recuerda la última que usaste', 'Tareas: verlas en lista, por proyecto o en una matriz urgente/importante']],
  ['6.30', 'Listas compartidas', ['En el lápiz de una lista, «Compartir con mi pareja»: te da una invitación para mandarla por WhatsApp; en su Centralita, Listas → «Unirme» y pegarla (si la copia, la app también se la ofrece al abrir)', 'Lo que apunta o tacha cualquiera de los dos le llega al otro en unos segundos; si los dos cambiáis algo a la vez, se juntan los cambios', 'Va cifrada de punta a punta: tu servicio de avisos guarda un bloque que no puede leer', 'Hace falta actualizar el código del Worker de quien comparte (versión 6.29)']],
  ['6.29', 'Listas nuevas', ['Cada lista es una tarjeta con su icono y su color, una barra de progreso y casillas redondas; lo hecho se pliega al final', 'Tipos de lista: compra (cantidades como «2 leche», lo comprado baja al carro y se reutiliza), checklist para repetir («Empezar de nuevo»), lectura, pelis y series (por ver, viendo, vista) y regalos (para quién y precio: «libro para mamá 20 €»)', 'Toca un elemento para editarlo, ponerle enlace o moverlo a otra lista']],
  ['6.28.1', 'Qué cuenta como ocupado', ['Cada evento tiene «Mi tiempo»: me ocupa, lo hace tu pareja o no me ocupa (solo un recordatorio). En los que se repiten vale para toda la serie', 'Lo que hace tu pareja sale con «de …» y no cuenta para organizar tu día ni para la carga de la semana, pero sí para «Buscar un hueco juntos»', 'Calendario a calendario, en «Buscar un hueco juntos» o en Ajustes → Google: «Qué cuenta como ocupado»', 'Los eventos que en Google Calendar están como «Disponible» ya no te ocupan']],
  ['6.27.1', 'Billetes compartidos sin repetir', ['Al guardar un billete en el calendario compartido podía crearse el evento dos veces (si subir el PDF tardaba): ya no', 'Los repetidos que ya hubiera se quitan solos en la siguiente sincronización', 'Un billete sin hora va pegado a su evento de todo el día, en vez de salir dos veces']],
  ['6.27', 'Añadir desde el mes y huecos juntos', ['En la lista de debajo del mes, cada día con cosas tiene un + bajo la fecha para añadir algo ese día; los días libres siguen con «Libre · añadir»', '«Buscar un hueco juntos» usa lo que ya tiene Centralita: tu agenda, el calendario compartido y, si lo añades, el calendario de tu pareja por enlace. Ya no pide permisos de Google', 'El botón «Horario fijo» de la agenda queda alineado con los demás']],
  ['6.26.1', 'Mes en la tablet', ['En la tablet y el ordenador, tocar un día del mes ya no te cambia a la semana: lo marca y enseña debajo ese día y los siguientes', 'Arriba de esa lista, «Ver el día» y «Ver la semana» por si quieres ir a ellos']],
  ['6.26', 'Vista mes nueva', ['Cada día enseña sus eventos como etiquetas con el color de su calendario (fondo suave y un filo fino del color)', 'Lo que dura varios días (un viaje, la semana de exámenes…) es una barra que une los días, arriba y en color pleno; si cruza de semana, sigue en la siguiente', 'En el móvil, al tocar un día, debajo del mes salen ese día y los siguientes con sus horas y los nombres enteros; en el ordenador, tocar un día sigue llevando a su semana', 'Arreglo: los eventos de todo el día con «Termina el» no salían el último día']],
  ['6.25.1', 'Hoy más limpio', ['La tarjeta «Los dos» ya no sale en Hoy: el calendario compartido ya está en tu agenda. «Buscar un hueco juntos» sigue en el buscador y en el «⋯» de Agenda, y la tarjeta se puede volver a poner en «Elegir qué sale en Hoy»']],
  ['6.25', 'Billetes compartidos', ['Al crear o editar un billete eliges el calendario: «Solo en Centralita», el tuyo o el compartido con tu pareja', 'En el compartido, tu pareja lo recibe en su Centralita con el PDF: en Hoy, en la agenda y en Billetes, y sin internet', 'El PDF viaja cifrado por tu servicio de avisos; la clave solo va en el evento del calendario, que solo veis vosotros', 'Si cambias la hora o el PDF, se le actualiza; si lo borras o lo vuelves «solo tuyo», desaparece de su lado', 'Para mandar el PDF hay que actualizar una vez el código del servicio de avisos (Ajustes → Avisos con la app cerrada → Comprobar)']],
  ['6.24.4', 'Ampliar el billete', ['Botón de lupa en el billete (o toca la imagen) para verlo a pantalla completa y ampliarlo: con + y −, pellizcando o con doble toque, y moviéndolo con el dedo; «Ajustar» lo deja como estaba']],
  ['6.24.3', 'Billete en tema oscuro', ['El billete abierto se veía mal con el tema oscuro (botones oscuros sobre fondo blanco): ahora todo va en claro, como un papel', 'Al editar un billete desde su vista, la hoja de edición vuelve a verse normal']],
  ['6.24.2', 'Añadir más fiable', ['Elegir el PDF o la foto de un billete funciona también en los móviles que no avisaban de lo elegido', 'Leer un PDF ya no se puede quedar colgado: si tarda, se guarda igual y se prepara al abrirlo; y se puede cancelar', 'La zona para marcar una tarea ya no invade la tarea de al lado']],
  ['6.24.1', 'Varios billetes', ['Si un billete tiene varios archivos o páginas (ida y vuelta, dos pasajeros…), se ven uno por pantalla: desliza a izquierda o derecha, toca su pestaña arriba o usa las flechas', 'En Hoy pone cuántos archivos lleva']],
  ['6.24', 'Billetes', ['Nuevo en «Añadir»: Billete. Eliges el PDF o la foto (o lo compartes desde Renfe o el correo: Compartir → Centralita) y se rellenan solos el tipo, el día y la hora', 'Sale en la agenda ese día y, si ya tienes el evento del tren, va pegado a él con un botón de billete', 'Ese día lo tienes arriba en Hoy (y la tarde de antes); y si abres la app poco antes de salir, se abre solo', 'Se ve a pantalla completa, en blanco y grande para el lector, y la pantalla no se apaga mientras lo enseñas', 'Funciona sin internet: se guarda en el dispositivo (cifrado si tienes el bloqueo) y en tu Drive para el móvil, la tablet y el PC', 'El aviso del tren es una hora antes y, al tocarlo, abre el billete', 'Todos en Más → Billetes, y el buscador los encuentra']],
  ['6.23.1', 'Avisos sin repetir y huella más fiable', ['Un correo del que te avisan dos (la app y el script de Gmail) ya no vuelve a salir después de quitarlo o marcarlo leído', 'Recargar la app (deslizando hacia abajo o con «Actualizar») ya no pide el PIN; bloquearla a mano o por tiempo, sí', 'Huella: si el sistema la rechaza al instante (la app aún no tenía el foco, el teclado abierto…), se vuelve a pedir sola una vez; y si eliges pedirla nada más abrir, espera a que la app esté delante']],
  ['6.23', 'Consejos del comité', ['Hoy, más despejado en el móvil: los rituales (planificar, cerrar el día, revisión…) ya no se apilan; sale uno y el resto como atajos en una línea', '«Mañana: …» en la agenda de hoy se puede pulsar y abre «Ver mañana»', 'Clases: 30 min antes, aviso en Hoy con lo pendiente del alumno; al terminar, «¿Qué tal la clase?» para registrarla', 'Agendar la próxima clase respeta el «Cuándo» del alumno (p. ej. «martes y jueves, 18:00»)', 'El buscador (Ctrl+K) encuentra también alumnos, personas, listas, candidaturas, congresos, secciones y ajustes', '«Añadir» más corto: lo de siempre arriba y el resto en «Más opciones»; nuevo atajo «Clase»', 'Correo: en el móvil desliza a la izquierda para archivar y a la derecha para marcar leído; en el ordenador, J/K, E, R y T', 'Agenda en el móvil: «Organizar hoy» y «Horario fijo» pasan al botón «⋯» para que la cabecera ocupe menos', 'Arranque más rápido: los archivos de la app se descargan a la vez', 'iPhone: sin zoom al escribir y el aviso de abajo ya no tapa la barra', 'Foco visible en tema oscuro, casillas más fáciles de pulsar, «Deshacer» dura más y el modo enfoque se cierra con Esc', 'Arreglos: «1 tarea» en singular, el diagnóstico muestra bien el bloqueo, y abrir una página sin conexión ya no se queda en «Cargando…»']],
  ['6.22.1', 'Agenda de hoy y mañana', ['Los eventos que cruzan la medianoche salen también al día siguiente («Desde ayer · termina a las 01:30»)', 'Lo que termina mañana ya no sale atenuado como si hubiera pasado', 'Las tareas que acaban pasadas las 00:00 dicen «hasta mañana a las…»', '«Ver mañana»: horas en columna, «hasta las 02:00» en vez de «Todo el día», y los títulos largos ya no echan el botón fuera de la pantalla']],
  ['6.22', 'A tu manera', ['Ajustes → Apariencia → Secciones: ordénalas, oculta las que no uses y elige con ★ cuáles van en la barra de abajo del móvil (hasta 4)', 'Toca el título de cualquier bloque para plegarlo; se recuerda en cada dispositivo', '«Personalizar esta pantalla», al final de cada sección: oculta los bloques que no quieras ver']],
  ['6.21.1', 'Vista previa del CV en el móvil', ['La vista previa del CV se ve como un PDF: la hoja entera a escala, sin textos montados']],
  ['6.21', 'Abre más rápido', ['La app se abre al instante desde lo guardado en el móvil, sin esperar a internet', 'Las versiones nuevas se descargan en segundo plano y te sale «Hay una versión nueva · Actualizar»']],
  ['6.20.5', 'Desmarcar tareas', ['Al desmarcar una tarea hecha ya no vuelve a marcarse sola (pasaba con las que están en Google Tasks)', 'Si la completas o la reabres en Google Tasks, también se refleja aquí']],
  ['6.20.4', 'Tildes en los correos', ['Los correos mal etiquetados ya no salen con «Ã¡» o «�» en vez de tildes y eñes', 'Las vistas previas ya no muestran «&#39;», «&quot;» o «&amp;»', 'Asuntos que llegaban codificados (=?UTF-8?…?=) se ven normales']],
  ['6.20.3', 'Atrás cierra', ['El botón o gesto de «atrás» del móvil cierra el panel abierto (si tienes cambios sin guardar, te avisa: atrás otra vez para descartarlos)', 'Fechas y horas centradas en su campo']],
  ['6.20.1', 'iPhone: formularios', ['Los campos de fecha y hora ya no se montan unos encima de otros en iPhone']],
  ['6.20', 'Calendarios por enlace', ['Añade calendarios de otros con su enlace .ics (universidad, festivos, el de iCloud de tu pareja…): Ajustes → Cuentas → Calendarios por enlace', 'Se ven en la agenda con su color, solo lectura; repeticiones, excepciones y cambios de hora incluidos. Puedes copiar un evento a tu calendario', 'Eliges cómo cuenta cada uno: tuyo (ocupa tu tiempo), de tu pareja (solo para «Hueco juntos») o solo para verlo', 'Seguro: se descargan a través de tu Worker (solo https, sin direcciones internas, con límite de tamaño) y se guardan cifrados si tienes PIN', 'Los avisos se quitan solos al marcar el correo como leído (en la app, desde otro dispositivo o en Gmail) o la tarea como hecha']],
  ['6.19.3', 'Avisos que te llevan', ['Al tocar un aviso con la app cerrada o bloqueada, te lleva a esa tarea, evento o correo en cuanto desbloqueas (también en iPhone)']],
  ['6.19.2', 'Móvil: textos de botones', ['En «Añadir», las plantillas, los menús y los pies de los formularios, los textos largos pasan a dos líneas en vez de salirse del botón', 'Formularios más ordenados en el móvil: campos alineados y Cancelar/Guardar juntos']],
  ['6.19.1', 'Elegir PIN o huella', ['Al abrir ya no salta la huella sola: eliges tú, el PIN o el botón de la huella', 'Si prefieres que la pida nada más abrir, actívalo en Ajustes → Privacidad']],
  ['6.19', 'Tocar un aviso te lleva a lo suyo', ['Al tocar un aviso se abre directamente esa tarea, ese evento o ese correo', 'En la tarea: «Hecha», «Recuérdamelo en 10 min» y «Ver o cambiar»; en el evento, lo mismo sin «Hecha». En iPhone, que no admite botones en los avisos, es la forma de hacerlo', 'Los botones de los avisos siguen igual en Android y en el ordenador']],
  ['6.18.3', 'Avisos de correo', ['Si un correo se avisa dos veces (la app y el script de Gmail), ya no se sustituye el primero: no desaparecen sus botones ni vuelve a sonar']],
  ['6.18.2', 'Avisos al momento', ['Lo que apuntas se manda al Worker en segundos (antes podía tardar hasta 2 minutos y perderse si cerrabas la app enseguida)', '«Comprobar» detecta si el Worker no está enviando los avisos (falta el Cron)']],
  ['6.18.1', 'Botones en los avisos (arreglo)', ['Los avisos que ya estaban programados se reprograman para llevar sus botones', 'Con la app abierta ya no sale un segundo aviso sin botones que tapaba el del Worker']],
  ['6.18', 'Botones en los avisos', ['Correo: «Marcar leído» y «Responder» desde la notificación', 'Tareas: «Hecha» y «En 10 min»; eventos: «Recuérdamelo en 10 min»', 'Funciona en Android y en el ordenador (el iPhone no admite botones en los avisos). Necesita el código nuevo del Worker y, para marcar leídos, volver a pegar el script de Gmail']],
  ['6.17.1', 'Móvil', ['Los avisos de la app (correo nuevo, versión nueva…) ya no salen estrechos ni cortados', 'Novedades y los demás paneles se abren por arriba', 'Modo escritorio y menú «Más» ajustados al móvil', 'Novedades, en orden: lo último arriba']],
  ['6.17', 'Avisos más fiables', ['Cada dispositivo programa los avisos de todos los demás: lo que apuntas en el ordenador te avisa también en el móvil aunque no lo abras (necesita actualizar el código del Worker)', 'En Ajustes → Avisos ves cuántos avisos hay programados y cuál es el próximo, y el botón Comprobar te dice qué le falta al Worker', 'Si los avisos fallan, te lo dice un aviso en Hoy', 'Si estás con la app abierta, el aviso no sale repetido', 'Móvil: los textos largos ya no se salen de los bloques (alumnos, temas, cabeceras) y en la vista de día los títulos usan varias líneas en vez de cortarse']],
  ['6.16.2', 'iPhone', ['Arreglada la parte de arriba en iPhone: el contenido ya no se mezcla con la hora y la batería']],
  ['6.16.1', 'Vincular trae los reenvíos de Outlook', ['Al vincular un dispositivo nuevo llegan también tus cuentas de Outlook por reenvío (antes, si habías usado la app antes de vincular, se quedaban vacías)']],
  ['6.16', 'Agendar clases', ['Desde cada alumno puedes agendar la próxima clase: se propone el mismo día y hora que la última', 'Al registrar una clase puedes agendar la siguiente en el mismo formulario, con lo pendiente en las notas', 'La tarjeta del alumno muestra su próxima clase y arriba ves las de los próximos 7 días', 'Si registras una clase que estaba agendada, se rellenan solas la fecha y la duración']],
  ['6.15', 'Compartir mejorado', ['Al compartir desde otra app puedes editar el título antes de guardar, y entiende fechas («mañana a las 10») como la captura', 'Los enlaces de arXiv traen solos el título y los autores', 'El enlace y el texto compartido quedan en las notas']],
  ['6.14', 'Ajustes por secciones', ['Ajustes ahora es una lista de secciones; al tocar una ves solo sus apartados. El buscador sigue encontrando cualquier ajuste']],
  ['6.13.2', 'PIN una sola vez', ['Al renovar la sesión de Google o de Outlook ya no se vuelve a pedir el PIN o la huella']],
  ['6.13.1', 'Colores en Google Calendar', ['Los eventos que guardas en Google Calendar pueden tener color (los 11 de Google) y se ven con él en la app']],
  ['6.13', 'Importar calendarios', ['Importar archivos .ics y .csv (Ajustes → Datos y app): tareas, plazos, eventos y decisiones, con vista previa y sin repetir lo ya importado']],
  ['6.12.6', 'Enlaces en el CV', ['Las direcciones escritas tal cual (https://… o www.…) se convierten en enlace en el PDF del CV y en la web']],
  ['6.12', 'Avisos de todo', ['Avisos de correo nuevo con la app cerrada (script de Gmail + tu Worker), también de lo reenviado desde Outlook', 'Resumen de la mañana con tus tareas y eventos del día', 'Elige qué te avisa: correo, eventos, tareas, resumen, fechas, hábitos', 'Icono correcto en la barra de notificaciones de Android', 'En el móvil, «Abrir Outlook» abre la app de Outlook', 'Dictado: pide el permiso del micrófono y explica cómo desbloquearlo']],
  ['6.11', 'Día por horas y avisos', ['Agenda: vista de Día por horas (toca la cabecera de un día en la semana para abrirla)', 'Huecos libres marcados; toca uno para meter una tarea o un evento, o arrastra una tarea encima', 'Aviso a medida en cada evento y tarea con hora, y aviso por defecto en Ajustes → Avisos', 'Dictado por voz más fiable en Android y mensajes claros si el micro falla']],
  ['6.10', 'Outlook sin Azure', ['Ver tus cuentas de Outlook en su propia pestaña del Correo, por reenvío y sin registrar nada en Microsoft (Ajustes → Cuentas → Outlook por reenvío)', 'Botón para abrir Outlook y responder desde tu dirección']],
  ['6.9', 'Tablet, web y alumnos', ['En la tablet, la barra lateral siempre cabe en la pantalla (Ajustes siempre a la vista)', 'Arrastrar tareas con el dedo es inmediato y ya no se confunde con cambiar de día', 'Vista previa del CV y de la web aunque no hayas conectado la web', 'Alumnos: cambiar el estado de cada tema (visto, flojo, dominado), renombrarlo o borrarlo; ver y recuperar archivados; borrar alumnos (con deshacer)']],
  ['6.8.1', 'Icono', ['Número en el icono con lo que te queda para hoy, con opción para quitarlo (Ajustes → Avisos)']],
  ['6.8', 'Más profesional', ['Ajustes ordenado por apartados y con buscador', 'Aviso cuando hay una versión nueva, con sus novedades', 'Deshacer recuerda los últimos 20 borrados (también con Ctrl+Z)', 'Atajos de teclado: pulsa ? para verlos', 'Registro de errores y diagnóstico en Ajustes → Acerca de', 'Bloqueo con contraseña además de PIN', 'Revisión de accesibilidad y rendimiento con muchos datos']],
  ['6.7', 'Copia de Drive cifrada', ['Opcional: la copia que va a Google Drive se cifra con una clave que solo tienen tus dispositivos', 'La clave viaja en el código de «Vincular otro dispositivo»']],
  ['6.6', 'Revisión de los críticos', ['Datos a salvo aunque algo falle', 'Vincular ya no borra ajustes', 'Eventos de varios días y que cruzan la medianoche', 'Las sesiones de Google y Outlook se renuevan solas', 'Enlaces externos siempre piden confirmación']],
  ['6.5', 'Notificaciones', ['Aviso de correo nuevo', 'La app no aparece en buscadores']],
  ['6.4', 'Dispositivos unidos', ['Vincular por código QR']],
  ['6.3', 'Correo y cuentas', ['Lector de correo, marcar todo leído, varias cuentas de Google y Outlook']],
  ['6.2', 'Seguridad', ['Bloqueo con PIN o huella y datos cifrados en el dispositivo']],
  ['6.1', 'CV vivo', ['Tu CV y tu web se publican desde la app']]
];
function newsSheet() {
  const vk = v => v.split('.').map(n => String(+n).padStart(4, '0')).join('.');
  openSheet(`<h2>Novedades</h2>${CHANGELOG.slice().sort((a, b) => vk(b[0]).localeCompare(vk(a[0]))).map(([v, t, items], i) => `<details class="news" ${i === 0 ? 'open' : ''}><summary><b>${esc(v)}</b> · ${esc(t)}</summary><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}
    <div class="foot"><span class="grow"></span><button class="btn pri" data-a="close">Cerrar</button></div>`);
}
function keysSheet() {
  const k = (keys, what) => `<div class="srow"><span class="grow">${what}</span><span>${keys.map(x => `<kbd>${esc(x)}</kbd>`).join(' ')}</span></div>`;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform); const C = mac ? '⌘' : 'Ctrl';
  openSheet(`<h2>Atajos de teclado</h2>
    ${k(['Q'], 'Apuntar algo (también N)')}${k([C, 'K'], 'Buscar en todo')}${k([C, 'Z'], 'Deshacer el último borrado')}${k([C, 'Intro'], 'Guardar una nota larga')}${k(['Esc'], 'Cerrar la hoja')}${k(['←', '→'], 'Día anterior / siguiente en Agenda')}
    <div class="sec">Correo</div>${k(['J', 'K'], 'Siguiente / anterior')}${k(['E'], 'Archivar')}${k(['R'], 'Marcar leído')}${k(['T'], 'Convertir en tarea')}${k(['Intro'], 'Leer')}
    <div class="sec">Ir a…</div>${k(['G', 'H'], 'Hoy')}${k(['G', 'A'], 'Agenda')}${k(['G', 'T'], 'Tareas')}${k(['G', 'C'], 'Correo')}${k(['G', 'F'], 'Fechas')}${k(['G', 'N'], 'Notas')}${k(['G', 'S'], 'Ajustes')}${k(['?'], 'Esta ayuda')}
    <div class="foot"><span class="grow"></span><button class="btn pri" data-a="close">Cerrar</button></div>`);
}
// versión nueva: aviso al abrir tras actualizar, y si se actualiza con la app abierta
(() => {
  const seen = localStorage.getItem('centralita.seenv');
  if (seen && seen !== VERSION) setTimeout(() => toast('Centralita se ha actualizado a la ' + VERSION, 'Novedades', newsSheet), 1500);
  localStorage.setItem('centralita.seenv', VERSION);
  if (!('serviceWorker' in navigator)) return;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || ui.reloading) return;
    const go = () => { ui.reloading = true; location.reload(); };
    if (sheet.hidden && !typing() && document.hidden) go(); else toast('Hay una versión nueva de Centralita', 'Actualizar', go);
  });
  // una app que lleva días abierta también se entera de las versiones nuevas
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - (ui.swCheck || 0) > 3600e3) { ui.swCheck = Date.now(); navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); } });
})();
// Ajustes en dos niveles: lista de secciones → cada sección con sus apartados (buscar enseña todo lo que coincida)
const ajSecOk = () => AJ_GROUPS.some(g => g[0] === ui.ajSec) || ui.ajSec === 'todo' ? ui.ajSec : '';
function ajIndex() {
  const sec = ajSecOk(); const g = AJ_GROUPS.find(x => x[0] === sec);
  if (sec === 'todo' && !ui.ajq) return `<div class="ajtop"><a class="ajback" href="#ajustes">${ic('izq', 16)}Ajustes</a><h2 class="ajtitle">Todos los ajustes</h2></div>`;
  if (sec && !ui.ajq) return `<div class="ajtop"><a class="ajback" href="#ajustes">${ic('izq', 16)}Ajustes</a><h2 class="ajtitle">${ic(g[3], 20)}${esc(g[1])}</h2></div>`;
  return `<div class="ajtop"><input type="search" id="ajq" placeholder="Buscar en Ajustes…" aria-label="Buscar en Ajustes" autocomplete="off" value="${esc(ui.ajq || '')}"></div>
    ${ui.ajq ? '' : `<nav class="ajlist" aria-label="Secciones de Ajustes">${AJ_GROUPS.map(([id, n, d, i]) => `<a class="ajitem" href="#ajustes/${id}"><span class="ajic">${ic(i, 20)}</span><span class="grow"><b>${esc(n)}</b><span class="small muted">${esc(d)}</span></span>${ic('up', 16)}</a>`).join('')}</nav><a class="small ajall" href="#ajustes/todo">Ver todos los ajustes en una página</a>`}`;
}
const ajGroup = (id, title, html) => !html.trim() ? '' : ui.ajq || ajSecOk() === 'todo' ? `<div class="sgroup" id="aj-${id}"><h2 class="sgh"><a href="#ajustes/${id}">${title}</a></h2><div class="settings">${html}</div></div>` : ajSecOk() === id ? `<div class="sgroup" id="aj-${id}"><div class="settings">${html}</div></div>` : '';
function ajFilter() {
  const q = norm(($('#ajq') || {}).value || ''); ui.ajq = ($('#ajq') || {}).value || '';
  let any = false;
  for (const g of document.querySelectorAll('.sgroup')) {
    let vis = 0;
    for (const c of g.querySelectorAll(':scope > .settings > .card')) { const ok = !q || norm(c.textContent).includes(q) || norm(g.querySelector('.sgh').textContent).includes(q); c.hidden = !ok; if (ok) vis++; }
    g.hidden = !vis; if (vis) any = true;
  }
  const none = $('#ajNone'); if (none) none.hidden = any;
}
function aboutCard() {
  return `<section class="card"><h2>Acerca de</h2>
    <div class="srow"><span class="grow">Centralita <b>${VERSION}</b></span><span class="small muted">${navigator.onLine ? 'en línea' : 'sin conexión'}</span></div>
    <div class="foot" style="flex-wrap:wrap"><button class="btn sm" data-a="news">Novedades</button><button class="btn sm" data-a="keys">Atajos de teclado</button><button class="btn sm" data-a="diag">Diagnóstico${ERRLOG.length ? ` <span class="badge">${ERRLOG.length}</span>` : ''}</button><a class="btn sm ghost" href="${REPO}" target="_blank" rel="noopener">Código y guías</a></div>
    <p class="small muted" style="margin:0">Hecha a medida para ti. Sin servidores propios: tus datos viven en tus dispositivos y en tu propia cuenta de Google.</p></section>`;
}
function vAjustes() {
  const s = db.settings;
  const fixed = db.events.filter(e => e.repeat === 'weekly');
  return topbar('Ajustes') + `<div class="ajwrap">
  ${ajIndex()}
  ${ajGroup('cuentas', 'Cuentas y sincronización', googleCard() + olCard() + msCard() + icsCard() + targetCard() + parejaCard())}
  ${ajGroup('dia', 'Tu día', `<section class="card"><h2>Tú</h2><form class="srow" data-f="name"><label for="nm" class="grow">Tu nombre</label><input type="text" id="nm" name="n" value="${esc(s.name)}" placeholder="Para el saludo" style="max-width:200px"></form></section>` + jornadaCard() + `<section class="card"><div class="card-h"><h2>Horario fijo</h2><button class="link" data-a="newFixed">+ Añadir</button></div>
    ${fixed.map(e => `<div class="srow"><span class="grow">${esc(e.title)} <span class="small muted">${esc((e.days || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(', '))} · ${esc(e.start || '')}–${esc(e.end || '')}${e.until ? ' · hasta el ' + esc(fmt(e.until, { day: 'numeric', month: 'short' })) : ''}${e.until && e.until < T() ? ' (terminado)' : ''}</span></span><button class="btn sm" data-a="editEvent" data-id="${esc(e.id)}">Editar</button></div>`).join('') || '<p class="empty">Añade tus clases y rutinas semanales.</p>'}</section><section class="card"><h2>Pantalla de inicio</h2><p class="small muted" style="margin:0">Elige qué paneles ves en Hoy y en qué orden.</p>
    ${s.panels.map((p, i) => `<div class="srow"><label class="check grow"><input type="checkbox" data-ch="panel" data-id="${p.id}" ${p.on ? 'checked' : ''}>${esc(PANELS[p.id])}</label>
      <button class="mini" data-a="panelUp" data-i="${i}" aria-label="Subir">${ic('up')}</button><button class="mini" data-a="panelDown" data-i="${i}" aria-label="Bajar">${ic('down')}</button></div>`).join('')}</section>`)}
  ${ajGroup('organizar', 'Organización', `<section class="card"><div class="card-h"><h2>Proyectos</h2><button class="link" data-a="newProject">+ Añadir</button></div>
    ${db.projects.map(p => `<div class="srow"><i class="dot" style="background:${esc(p.color)};width:12px;height:12px"></i><a class="grow" href="#p-${esc(p.id)}">${esc(p.name)}</a><button class="btn sm" data-a="editProject" data-id="${esc(p.id)}">Editar</button></div>`).join('') || '<p class="empty">Sin proyectos.</p>'}</section><section class="card"><div class="card-h"><h2>Plantillas</h2><button class="link" data-a="newTpl">+ Añadir</button></div>
    ${db.templates.map(t => `<div class="srow"><span class="grow">${esc(t.name)} <span class="small muted">${t.subtasks.length} subtareas</span></span><button class="btn sm" data-a="editTpl" data-id="${esc(t.id)}">Editar</button></div>`).join('') || '<p class="empty">Crea plantillas desde cualquier tarea con «Guardar como plantilla».</p>'}</section>` + studyCard())}
  ${ajGroup('avisos', 'Avisos y captura', `<section class="card"><h2>Avisos</h2>${leadRow()}${notifRow()}${badgeRow()}</section>` + pushKindsCard() + pushCard() + inboxCard())}
  ${ajGroup('privacidad', 'Privacidad y seguridad', lockCard())}
  ${ajGroup('aspecto', 'Apariencia', lookCard() + seccionesCard())}
  ${ajGroup('datos', 'Datos y app', `<section class="card"><h2>Importar calendario o lista</h2><p class="small muted" style="margin:0">Archivos <b>.ics</b> (calendarios: Google, Outlook, Apple…) o <b>.csv</b> (hojas de cálculo con columnas como Fecha, Título, Tipo, Notas). Antes de añadir nada te enseño qué va a entrar.</p>
    <div class="foot"><label class="btn pri" for="impCal">${ic('mas1', 15)}Elegir archivo</label><input id="impCal" type="file" accept=".ics,.csv,text/calendar,text/csv,text/plain" data-ch="impCal" class="sr"></div></section>
    <section class="card"><h2>Copia de seguridad</h2>
    <div class="foot"><button class="btn" data-a="export">Descargar copia</button><label class="btn" for="imp">Restaurar copia</label><input id="imp" type="file" accept="application/json,.json" data-ch="import" class="sr"></div>
    <div class="foot"><button class="btn danger" data-a="wipe">Borrar todo</button></div></section><section class="card"><h2>Instalar la app</h2>
    ${installEvt ? '<button class="btn pri" data-a="install">Instalar Centralita</button>' : ''}
    <p class="small muted" style="margin:0"><b>Android (Chrome):</b> menú ⋮ → «Instalar aplicación».<br><b>iPhone (Safari):</b> botón Compartir → «Añadir a pantalla de inicio».<br><b>Ordenador (Chrome/Edge):</b> icono de instalar en la barra de direcciones.</p>
</section>` + aboutCard())}
  <p class="empty" id="ajNone" hidden>Nada coincide con esa búsqueda.</p>
  </div>`;
}

/* ---------- editores ---------- */
const sheet = $('#sheet'), panel = $('#panel');
let sheetCtx = null, lastFocus = null, sheetCtxPreset = null;
function sheetDirty(f) { return [...f.elements].some(el => (el.type === 'checkbox' || el.type === 'radio') ? el.checked !== el.defaultChecked : el.tagName === 'SELECT' ? [...el.options].some(o => o.selected !== o.defaultSelected) : ('defaultValue' in el && el.value !== el.defaultValue)); }
// «Atrás» (botón o gesto del móvil) cierra el panel abierto: cada panel deja una entrada en el historial
let sheetHist = 0, ignorePop = false;
function openSheet(html, ctx) {
  const wasOpen = !sheet.hidden;
  if (sheet.classList.contains('tkfull')) { sheet.classList.remove('tkfull'); tkCleanup(); } // del billete a otra hoja (editarlo…): vuelve el aspecto normal
  if (!wasOpen) {
    if (history.state && history.state.csheet && !sheetHist) sheetHist = history.state.csheet; // se cerró uno y se abre otro: reutiliza su entrada
    else if (!sheetHist) { sheetHist = Date.now(); try { history.pushState({ csheet: sheetHist }, ''); } catch (e) { sheetHist = 0; } }
  }
  lastFocus = document.activeElement; sheetCtx = ctx || {};
  sheet.classList.remove('search', 'lfull'); panel.innerHTML = html; sheet.hidden = false; bgInert(true);
  { const h = panel.querySelector('h2'); if (h) { h.id = 'sheetTitle'; panel.setAttribute('aria-labelledby', 'sheetTitle'); panel.removeAttribute('aria-label'); } else { panel.removeAttribute('aria-labelledby'); panel.setAttribute('aria-label', 'Buscar'); } } // el fondo no recibe foco mientras hay una hoja abierta
  // el foco va al primer control, pero sin desplazar: el panel siempre se abre por arriba (antes, en «Novedades» saltaba al botón Cerrar del final)
  let f = panel.querySelector('[autofocus]') || panel.querySelector('input,textarea,select,summary,button');
  if (f && !f.matches('input,textarea,select')) { panel.tabIndex = -1; f = panel; }
  panel.scrollTop = 0;
  if (f) setTimeout(() => { f.focus({ preventScroll: true }); panel.scrollTop = 0; if (f.matches('input,textarea,select')) f.scrollIntoView({ block: 'nearest' }); }, 30);
  MD.typeset(panel);
}
const bgInert = on => { for (const el of document.body.children) if (el !== sheet && el.id !== 'toast' && el.tagName !== 'SCRIPT') el.inert = on; };
function closeSheet(fromBack) {
  if (sheet.classList.contains('tkfull')) tkCleanup();
  bgInert(false); sheet.classList.remove('search', 'wide', 'tkfull', 'lfull'); sheet.hidden = true; panel.innerHTML = ''; sheetCtx = null; if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  const id = sheetHist; sheetHist = 0;
  // cerrado con un botón: se quita su entrada del historial (salvo que enseguida se abra otro panel, que la aprovecha)
  if (!fromBack && id) setTimeout(() => { if (!sheet.hidden) return; if (history.state && history.state.csheet === id) { ignorePop = true; history.back(); } }, 0);
}
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop = false; return; }
  const zm = document.getElementById('tkzoom'); if (zm && zm._close) { zm._close(true); return; } // «atrás» con el billete ampliado: solo se cierra lo ampliado
  if (sheet.hidden) return;
  const f = panel.querySelector('form');
  if (f && sheetDirty(f) && !ui.backTwice) {
    ui.backTwice = true; setTimeout(() => { ui.backTwice = false; }, 2500);
    toast('Tienes cambios sin guardar: vuelve atrás otra vez para descartarlos');
    try { sheetHist = sheetHist || Date.now(); history.pushState({ csheet: sheetHist }, ''); } catch (e) { /* sin historial */ }
    return;
  }
  ui.backTwice = false; sheetHist = 0; closeSheet(true);
});
const sheetFoot = (del, extra) => `<div class="foot">${del ? '<button type="button" class="btn danger" data-a="sheetDel">Eliminar</button>' : ''}${extra || ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div>`;
const opt = (v, cur, label) => `<option value="${esc(v)}" ${String(cur ?? '') === String(v) ? 'selected' : ''}>${esc(label)}</option>`;

function editTask(id, preset = {}) {
  const t = id ? byId('tasks', id) : Object.assign({ title: '', prio: 0 }, preset);
  if (!t) return;
  openSheet(`<form data-f="task"><h2>${id ? 'Tarea' : 'Nueva tarea'}</h2>${t.resume ? `<p class="resume">${ic('der', 14)} <b>Lo dejaste en:</b> ${md1(t.resume)}</p>` : ''}${t.woop && t.woop.p ? `<p class="resume woopl"><b>Tu plan:</b> ${md1(t.woop.p)} <button type="button" class="link" data-a="woopEdit" data-id="${esc(t.id)}">editar</button></p>` : ''}
    <label class="f">Título<input class="big" name="title" id="ttitle" value="${esc(t.title)}" required autofocus autocomplete="off"></label>
    <div class="md tprev" id="tprev" ${MD.hasMath(t.title) ? '' : 'hidden'}>${md1(t.title)}</div>
    <div class="row"><label class="f">Proyecto<select name="project">${opt('', t.project, 'Sin proyecto')}${db.projects.map(p => opt(p.id, t.project, p.name)).join('')}</select></label>
      <label class="f">Prioridad<select name="prio">${opt(0, t.prio, 'Normal')}${opt(1, t.prio, 'Importante')}${opt(2, t.prio, 'Urgente')}</select></label></div>
    <div class="row"><label class="f">Vence el <span class="small muted">(fecha límite)</span><input type="date" name="due" value="${esc(t.due || '')}"></label>
      <label class="f">La haces el<input type="date" name="plan" value="${esc(t.plan || '')}"></label></div>
    <details class="more" ${t.time || t.est || t.repeat || (t.tags || []).length || t.status === 'doing' ? 'open' : ''}><summary>Hora, duración, repetición y etiquetas</summary>
    <div class="row"><label class="f">Hora<input type="time" name="time" value="${esc(t.time || '')}"></label>
      <label class="f">Duración estimada<select name="est">${opt('', t.est, '—')}${[15, 30, 45, 60, 90, 120, 180, 240].map(m => opt(m, t.est, minLabel(m))).join('')}</select></label>
      ${remSelect(t.remind)}
      <label class="f">Repetir<select name="repeat">${opt('', t.repeat, 'No')}${opt('daily', t.repeat, 'Cada día')}${opt('weekdays', t.repeat, 'Días laborables (lun–vie)')}${opt('weekly', t.repeat, 'Cada semana')}${t.repeat === 'days' ? opt('days', t.repeat, 'Los ' + (t.rdays || []).map(d => DOW[d]).join(', ')) : ''}${opt('monthly', t.repeat, 'Cada mes')}${opt('yearly', t.repeat, 'Cada año')}</select></label></div>
    <div class="row"><label class="f">Etiquetas<input name="tags" value="${esc((t.tags || []).map(g => '@' + g).join(' '))}" placeholder="@lectura @reunión" autocomplete="off"></label>
      <label class="check" style="align-self:end;min-height:44px"><input type="checkbox" name="doing" ${t.status === 'doing' ? 'checked' : ''}>En curso</label></div>
    </details>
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
    <div class="row" data-show="none" ${weekly ? 'hidden' : ''}><label class="f">Fecha<input type="date" name="date" value="${esc(e.date || T())}"></label><label class="f">Termina el <span class="small muted">(si dura varios días)</span><input type="date" name="endDate" value="${esc((() => { const en = e.allDay && ext ? addDays(e.endDate || e.date, -1) : (e.endDate || ''); return en && en > (e.date || T()) ? en : ''; })())}"></label></div>
    <div class="f" data-show="weekly" ${weekly ? '' : 'hidden'}>Días<div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" ${(e.days || []).includes(d) ? 'checked' : ''}>${DOW[d]}</label>`).join('')}</div></div>
    <div class="row" data-show="weekly" ${weekly ? '' : 'hidden'}><label class="f">Desde<input type="date" name="from" value="${esc(e.date || T())}"></label><label class="f">Hasta <span class="small muted">(opcional)</span><input type="date" name="until" value="${esc(e.until || '')}"></label></div>
    <p class="small muted" data-show="weekly" ${weekly ? '' : 'hidden'} style="margin:0">Por ejemplo, hasta el final del cuatrimestre. Si lo dejas vacío, se repite siempre.</p>
    <div class="row"><label class="f">Empieza<input type="time" name="start" value="${esc(e.start || '')}"></label><label class="f">Termina<input type="time" name="end" value="${esc(e.end || '')}"></label>${remSelect(ext ? rmdMap()[evKey(ext)] : e.remind)}</div>
    <label class="check"><input type="checkbox" name="allDay" ${e.allDay ? 'checked' : ''}>Todo el día</label>
    ${calSelect(curCal)}
    <label class="f">Lugar<input name="place" value="${esc(e.place || '')}"></label>
    <div class="f" data-cal-g ${/^gx?[:|]|^g\|/.test(curCal) ? '' : 'hidden'}>Color en Google Calendar<div class="chips"><label class="swatch swauto" title="El del calendario"><input type="radio" name="gcolor" value="" ${!(ext && ext.colorId) ? 'checked' : ''} aria-label="Color del calendario"></label>${Object.entries(G.GCOL || {}).map(([k, c]) => `<label class="swatch" style="background:${c}"><input type="radio" name="gcolor" value="${k}" ${ext && String(ext.colorId) === k ? 'checked' : ''} aria-label="Color ${k}"></label>`).join('')}</div></div>
    <p class="small muted" data-cal-ms ${/^ms:/.test(curCal) ? '' : 'hidden'} style="margin:0">En Outlook, el color lo pone el calendario (o sus categorías, que se eligen en Outlook).</p>
    <div class="f" data-cal-local ${curCal !== 'local' ? 'hidden' : ''}>Color<div class="chips">${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${e.color === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    <label class="f">Notas<textarea name="notes">${esc(e.notes || '')}</textarea></label>
    ${ext && ext.link ? `<a class="small" href="${esc(ext.link)}" target="_blank" rel="noopener">Abrir en ${ext.src === 'g' ? 'Google Calendar' : 'Outlook'}</a>` : ''}
    ${sheetFoot(!!(id || ext))}</form>`, { kind: ext ? 'ext' : 'event', id, ext, fromNote: preset.fromNote });
}
function editDate(id, preset = {}) {
  if (id && String(id).startsWith('app-')) { editApp(id.slice(4)); return; }
  if (id && String(id).startsWith('conf-')) { editConf(id.slice(5)); return; }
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
  const stu = db.students.filter(s => !s.archived);
  openSheet(`<h2>Añadir</h2><div class="row">
    <button class="btn" data-a="newTask">${ic('tareas', 18)}Tarea</button><button class="btn" data-a="newEvent" data-d="${T()}">${ic('agenda', 18)}Evento</button>
    <button class="btn" data-a="newNote">${ic('notas', 18)}Nota</button><button class="btn" data-a="newDate">${ic('fechas', 18)}Fecha</button><button class="btn" data-a="newTicket">${ic('billete', 18)}Billete</button>${stu.length ? `<button class="btn" data-a="newClassPick">${ic('clases', 18)}Clase</button>` : ''}</div>
    <details class="moreadd"><summary>Más opciones</summary><div class="row">
    <button class="btn" data-a="newFixed">${ic('repe', 18)}Horario fijo</button><button class="btn" data-a="newLink">${ic('web', 18)}Acceso web</button>
    <button class="btn" data-a="newProject">${ic('carpeta', 18)}Proyecto</button><button class="btn" data-a="photo">${ic('camara', 18)}Desde una foto</button><button class="btn" data-a="newPerson">${ic('personas', 18)}Persona</button>${(pj().sharedCal || icsSubs().some(x => x.uso === 'pareja')) ? `<button class="btn" data-a="huecos">${ic('corazon', 18)}Plan juntos</button>` : ''}</div></details>
    ${db.templates.length ? `<div class="sec">Desde plantilla</div><div class="row">${db.templates.map(t => `<button class="btn" data-a="useTpl" data-id="${esc(t.id)}">${ic('plantilla', 18)}${esc(t.name)}</button>`).join('')}</div>` : ''}
    <p class="small muted" style="margin:0">Truco: en Hoy escribe directamente «cena el viernes a las 9» o «entregar reseña mañana !».</p>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
function seccionesCard() {
  const bot = bottomIds(); const list = navViews(); const hv = db.settings.hiddenViews;
  const hc = Object.keys(db.settings.hiddenCards || {}); const byView = {};
  for (const k of hc) { const v = k.slice(0, k.indexOf(':')); byView[v] = (byView[v] || 0) + 1; }
  const nf = Object.keys(foldsGet()).length;
  return `<section class="card seccard"><div class="card-h"><h2>Secciones</h2><button class="link" data-a="secReset">Restaurar</button></div>
    <p class="small muted" style="margin:0">Ordénalas con las flechas, oculta las que no uses y marca con ★ las que quieres a mano en la barra de abajo del móvil (hasta 4; el resto, en «Más»).</p>
    <ol class="seclist">${list.map(([id, n], i) => { const on = !hv.includes(id); const st = bot.includes(id); return `<li class="${on ? '' : 'off'}">
      <span class="secic">${ic(I[id] ? id : 'lista', 18)}</span><span class="grow">${esc(n)}</span>
      <button class="mini star ${st ? 'on' : ''}" data-a="secStar" data-k="${id}" aria-pressed="${st}" aria-label="${st ? 'Quitar de' : 'Poner en'} la barra de abajo: ${esc(n)}" ${!st && (bot.length >= 4 || !on) ? 'disabled' : ''}>★</button>
      <button class="mini eye" data-a="secVis" data-k="${id}" aria-pressed="${on}" aria-label="${on ? 'Ocultar' : 'Mostrar'} ${esc(n)}" ${id === 'hoy' ? 'disabled' : ''}>${ic(on ? 'ojo' : 'ojoNo', 16)}</button>
      <button class="mini" data-a="secMove" data-k="${id}" data-d="-1" aria-label="Subir ${esc(n)}" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button><button class="mini" data-a="secMove" data-k="${id}" data-d="1" aria-label="Bajar ${esc(n)}" ${i === list.length - 1 ? 'disabled' : ''}>${ic('down')}</button></li>`; }).join('')}</ol>
    <p class="small muted" style="margin:0">Ajustes siempre está a mano, aunque ocultes todo lo demás.</p>
    <div class="srow"><span class="grow">Bloques ocultos ${hc.length ? '<span class="small muted">· ' + Object.entries(byView).map(([v, c]) => esc((VIEWS.find(x => x[0] === v) || [v, v])[1]) + ' (' + c + ')').join(', ') + '</span>' : '<span class="small muted">· ninguno</span>'}</span>${hc.length ? '<button class="btn sm" data-a="cardsShowAll">Mostrar todo</button>' : ''}</div>
    <div class="srow"><span class="grow">Bloques plegados en este dispositivo <span class="small muted">· ${nf || 'ninguno'}</span></span>${nf ? '<button class="btn sm" data-a="foldsOpenAll">Desplegar todo</button>' : ''}</div>
    <p class="small muted" style="margin:0">Para plegar un bloque, toca su título. Para ocultar bloques, abre la sección y pulsa «Personalizar esta pantalla», al final.</p></section>`;
}
function moreMenu() {
  openSheet(`<h2>Más</h2><div class="row moregrid">
    ${navViews().filter(([id]) => !bottomIds().includes(id) && !db.settings.hiddenViews.includes(id)).map(([id, n]) => `<a class="btn" href="#${id}" data-a="close">${ic(I[id] ? id : 'lista', 18)}${n}</a>`).join('')}
    <button class="btn" data-a="tkList">${ic('billete', 18)}Billetes</button><a class="btn" href="#ajustes" data-a="close">${ic('ajustes', 18)}Ajustes</a>${matchMedia('(max-width:900px)').matches ? '' : `<button class="btn" data-a="desk">${ic('reloj', 18)}Modo escritorio</button>`}
    <button class="btn" data-a="search">${ic('buscar', 18)}Buscar</button></div>
    ${(() => { const h = navViews().filter(([id]) => db.settings.hiddenViews.includes(id) && !bottomIds().includes(id)); return h.length ? `<div class="sec">Secciones ocultas</div><div class="row moregrid">${h.map(([id, n]) => `<a class="btn ghost" href="#${id}" data-a="close">${ic(I[id] ? id : 'lista', 18)}${n}</a>`).join('')}</div>` : ''; })()}
    ${(() => { const secs = new Set(VIEWS.map(v => norm(v[1]))); const ps = db.projects.filter(p => !secs.has(norm(p.name).trim())); return ps.length ? `<div class="sec">Proyectos</div><div class="row moregrid">${ps.map(p => `<a class="btn" href="#p-${esc(p.id)}" data-a="close"><i class="dot" style="background:${esc(p.color)}"></i>${esc(p.name)}</a>`).join('')}</div>` : ''; })()}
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
    <p class="small muted" style="margin:0">Mira tu agenda${p.sharedCal ? ', el calendario compartido' : ''}${icsSubs().some(x => x.uso === 'pareja') ? ' y el calendario de ' + esc(p.name || 'tu pareja') : ''} y te propone huecos en los que estáis libres.</p>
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
  for (let i = 0; i < days; i++) { const d = addDays(from, i); for (const it of agendaOn(d)) if (it.bs != null && it.be != null && !it.done && (!it.free || it.pareja)) add(d, it.bs, it.be); }
  // todo sale de lo que ya ve Centralita: tu agenda, el calendario compartido y, si lo añadiste, su calendario por enlace
  const p = pj(); const who = p.name || 'tu pareja';
  const herIcs = icsSubs().some(x => x.uso === 'pareja');
  const sharedName = p.sharedCal && gConnected() ? ((gs().cals.find(c => c.id === p.sharedCal) || {}).name || 'el compartido') : '';
  let note = 'Miro tu agenda' + (sharedName ? `, «${sharedName}»` : '') + (herIcs ? ` y el calendario de ${who}` : '') + '.';
  if (!herIcs) note += ` Para tener en cuenta también sus clases o su trabajo, añade su calendario por enlace (Ajustes → Calendarios por enlace, «Es de ${who}»).`;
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
  if (c.kind === 'ics') { icsSubmit(f); return; }
  if (c.kind === 'task') {
    const subs = $$('.sub', f).map(r => ({ t: r.querySelector('input[type=text]').value.trim(), d: r.querySelector('input[type=checkbox]').checked })).filter(s => s.t);
    const data = { title: g('title') || 'Sin título', project: g('project') || null, prio: +g('prio') || 0, due: g('due') || null, plan: g('plan') || null, time: g('time') || null, est: +g('est') || null, repeat: g('repeat') || null, subtasks: subs, notes: g('notes'), tags: [...new Set(String(fd.get('tags') || '').split(/[\s,]+/).map(x => x.replace(/^@/, '').trim().toLowerCase()).filter(Boolean))], status: fd.get('doing') ? 'doing' : null };
    if (data.time && !data.plan) data.plan = data.due || T();
    if (f.elements.remind) data.remind = g('remind') === '' ? null : +g('remind');
    if (c.id) Object.assign(byId('tasks', c.id), data);
    else db.tasks.push(Object.assign({ id: uid(), created: Date.now(), done: false }, data));
  } else if (c.kind === 'event' || c.kind === 'ext') {
    const repeat = g('repeat') === 'weekly' ? 'weekly' : 'none';
    const data = { title: g('title') || 'Sin título', repeat, until: repeat === 'weekly' ? (g('until') || null) : null, date: repeat === 'none' ? (g('date') || T()) : (g('from') || (c.id && byId('events', c.id) && byId('events', c.id).date) || T()), days: fd.getAll('days').map(Number), start: g('start') || null, end: g('end') || null, allDay: !!fd.get('allDay'), place: g('place'), color: g('color') || COLORS[0], notes: g('notes') };
    if (data.start && !data.end) data.end = addMinutes(data.start, 60);
    if (!data.start) data.allDay = true;
    data.endDate = repeat === 'none' && g('endDate') && g('endDate') > data.date ? g('endDate') : null;
    if (repeat === 'none' && g('endDate') && g('endDate') < data.date) { toast('«Termina el» es anterior a la fecha de inicio'); return; }
    if (c.ext && data.notes === (c.ext.notes || '')) data.keepNotes = true;
    const remV = f.elements.remind ? (g('remind') === '' ? null : +g('remind')) : undefined;
    const setRem = key => { if (remV === undefined) return; if (remV == null) delete rmdMap()[key]; else rmdMap()[key] = remV; };
    if (remV !== undefined) data.remind = remV;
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
      if (src === 'g' || src.startsWith('gx:')) { const gc = (f.querySelector('[name=gcolor]:checked') || {}).value || ''; if (!(ext && ext.src === src && (ext.colorId || '') === gc)) ev.colorId = gc; }
      if (repeat === 'weekly') ev.date = nextWeekday(data.date > T() ? data.date : T(), data.days);
      const isUpdate = ext && ext.src === src && ext.cal === cal;
      const btn = f.querySelector('button[type=submit]'); if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }
      // si falla: un evento nuevo se guarda aquí y se reintenta al sincronizar; una edición deja el formulario abierto para no perder lo escrito
      const ok = await gTry(async () => {
        delete ev.remind;
        if (ext && ext.src === src && ext.cal === cal) { const r = await calApi(src).update(cal, ext.gid, ev); setRem(evKey(putItem(r, src, cal))); }
        else {
          const r = await calApi(src).create(cal, ev); setRem(evKey(putItem(r, src, cal)));
          if (ext) await dropExt();
          if (c.kind === 'event' && c.id) db.events = db.events.filter(e => e.id !== c.id);
          if (repeat === 'weekly') GC.ranges = {};
        }
        saveGC();
      }, 'Guardado en ' + (src.startsWith('ms:') ? 'Outlook' : 'Google Calendar'), isUpdate ? null : () => { if (!(c.kind === 'event' && c.id)) db.events.push(Object.assign({ id: uid(), created: Date.now(), pendingCal: target }, data)); else Object.assign(byId('events', c.id), data, { pendingCal: target }); });
      if (!ok && isUpdate) { if (btn) { btn.disabled = false; btn.textContent = 'Reintentar'; } return; }
      closeSheet();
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
const pending = () => { try { return JSON.parse(LS.get(PENDING) || '[]'); } catch (e) { return []; } };
const addPending = x => { const p = pending(); p.push(x); LS.set(PENDING, JSON.stringify(p)); };
const undos = []; // los últimos 20 borrados se pueden deshacer, uno tras otro
function remove(col, id) {
  const i = db[col].findIndex(x => x.id === id); if (i < 0) return;
  const [item] = db[col].splice(i, 1);
  let extra = null;
  if (col === 'projects') {
    extra = { tasks: db.tasks.filter(t => t.project === id).map(t => t.id), notes: db.notes.filter(n => n.project === id).map(n => n.id) };
    db.tasks.forEach(t => { if (t.project === id) t.project = null; }); db.notes.forEach(n => { if (n.project === id) n.project = null; });
    if (ui.tp === id) ui.tp = null; if (ui.pid === id) location.hash = '#tareas';
  }
  if (col === 'students') { extra = { lessons: db.lessons.filter(l => l.student === id) }; db.lessons = db.lessons.filter(l => l.student !== id); }
  if (col === 'tasks') {
    if (item.gEvent && item.gEvent.id) addPending({ t: 'event', cal: item.gEvent.cal, id: item.gEvent.id });
    if (item.gTask && item.gTask.id) addPending({ t: 'task', id: item.gTask.id });
  }
  if (col === 'dates' && item.gEvent && item.gEvent.id) addPending({ t: 'event', cal: item.gEvent.cal, id: item.gEvent.id });
  undos.push({ col, item, i, extra }); if (undos.length > 20) undos.shift();
  commit(); toast('Eliminado' + (undos.length > 1 ? ` (${undos.length} para deshacer)` : ''), 'Deshacer', doUndo);
}
function doUndo() {
  const undo = undos.pop(); if (!undo) { toast('Nada que deshacer'); return; }
  if (db[undo.col].some(x => x.id === undo.item.id)) { doUndo(); return; }
  db[undo.col].splice(undo.i, 0, undo.item);
  if (undo.extra && undo.extra.lessons) { for (const l of undo.extra.lessons) if (!db.lessons.some(x => x.id === l.id)) db.lessons.push(l); }
  else if (undo.extra) { undo.extra.tasks.forEach(tid => { const t = byId('tasks', tid); if (t) t.project = undo.item.id; }); undo.extra.notes.forEach(nid => { const n = byId('notes', nid); if (n) n.project = undo.item.id; }); }
  if (undo.col === 'tasks') { undo.item.gEvent = null; undo.item.gTask = null; }
  if (undo.col === 'dates') undo.item.gEvent = null;
  commit();
  const nm = undo.item.title || undo.item.name || undo.item.text || '';
  if (undos.length) toast('Recuperado' + (nm ? ': ' + String(nm).slice(0, 40) : ''), 'Deshacer otro', doUndo); else { hideToast(); if (nm) toast('Recuperado: ' + String(nm).slice(0, 40)); }
}
let toastT = null, toastFn = null;
function toast(msg, action, fn) {
  const el = $('#toast'); toastFn = fn || null;
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button data-a="toastAct">${esc(action)}</button>` : ''}`;
  el.hidden = false; clearTimeout(toastT); toastT = setTimeout(hideToast, action ? 10000 : 2600);
  // si el dedo o el ratón están encima (o tiene el foco), no se va
  el.onpointerenter = el.onfocusin = () => clearTimeout(toastT); el.onpointerleave = el.onfocusout = () => { clearTimeout(toastT); toastT = setTimeout(hideToast, 3000); };
}
function hideToast() { $('#toast').hidden = true; toastFn = null; }

/* ---------- acciones de tareas ---------- */
const REPEAT_L = { daily: 'Cada día', weekdays: 'Días laborables', weekly: 'Cada semana', days: 'Ciertos días', monthly: 'Cada mes', yearly: 'Cada año' };
function nextRepeat(t, d) {
  const x = fromDs(d);
  switch (t.repeat) {
    case 'daily': return addDays(d, 1);
    case 'weekdays': { let y = addDays(d, 1); while ([0, 6].includes(wd(y))) y = addDays(y, 1); return y; }
    case 'days': { const ds0 = (t.rdays && t.rdays.length) ? t.rdays : [wd(d)]; let y = addDays(d, 1); for (let i = 0; i < 7 && !ds0.includes(wd(y)); i++) y = addDays(y, 1); return y; }
    case 'monthly': { const day = t.rday || x.getDate(); const last = new Date(x.getFullYear(), x.getMonth() + 2, 0).getDate(); return ds(new Date(x.getFullYear(), x.getMonth() + 1, Math.min(day, last))); }
    case 'yearly': { if (!t.rday) t.rday = x.getDate(); const last = new Date(x.getFullYear() + 1, x.getMonth() + 1, 0).getDate(); return ds(new Date(x.getFullYear() + 1, x.getMonth(), Math.min(t.rday, last))); } // el 29-feb cae el 28 en años no bisiestos
    default: return addDays(d, 7);
  }
}
function completeTask(t, quiet) {
  t.done = !t.done; t.doneAt = t.done ? T() : null; if (t.done) dismissNotif('ag-' + t.id);
  if (t.done && t.repeat) {
    // la siguiente cae siempre en el futuro, aunque esta llevara días atrasada
    const adv = d => { if (!d) return d; let y = nextRepeat(t, d); for (let i = 0; i < 1000 && y <= T(); i++) y = nextRepeat(t, y); return y; };
    if (t.repeat === 'monthly' && !t.rday) t.rday = fromDs(t.plan || t.due || T()).getDate();
    const n = Object.assign({}, t, { id: uid(), created: Date.now(), done: false, doneAt: null, gEvent: null, gTask: null, prev: t.id, next: null, post: 0, subtasks: (t.subtasks || []).map(s => ({ t: s.t, d: false })) });
    if (t.due) n.due = adv(t.due); if (t.plan) n.plan = adv(t.plan); if (!t.due && !t.plan) n.plan = adv(T());
    if (n.due && n.plan && n.plan > n.due) n.plan = n.due;
    db.tasks.push(n); t.repeatWas = { repeat: t.repeat, rdays: t.rdays || null }; t.repeat = null; t.next = n.id;
    if (!quiet) toast('Hecha. La siguiente: ' + dueLabel(n.plan || n.due));
  } else if (!t.done && t.repeatWas) {
    // desmarcar: se quita la siguiente que se había creado y vuelve la repetición
    const n = t.next && byId('tasks', t.next);
    if (n && !n.done) { db.tasks = db.tasks.filter(x => x.id !== n.id); db.tomb[n.id] = Date.now(); if (n.gEvent && n.gEvent.id) addPending({ t: 'event', cal: n.gEvent.cal, id: n.gEvent.id }); if (n.gTask && n.gTask.id) addPending({ t: 'task', id: n.gTask.id }); }
    t.repeat = t.repeatWas.repeat; t.rdays = t.repeatWas.rdays; delete t.repeatWas; t.next = null;
  } else if (t.done && !quiet) toast('¡Hecha!');
}
function toggleTask(id) { const t = byId('tasks', id); if (!t) return; completeTask(t); commit(); }

/* ---------- captura ---------- */
function describe(p) {
  const bits = [];
  const k = { task: 'Tarea', event: 'Evento', note: 'Nota', date: 'Fecha importante' }[p.kind];
  bits.push(`<span class="pill k">${k}</span>`);
  if (p.badDate) bits.push(`<span class="pill" style="color:var(--danger)">«${esc(p.badDate)}» no existe</span>`);
  if (p.kind !== 'note') {
    if (p.date) bits.push(`<span class="pill">${p.kind === 'task' ? 'vence ' : ''}${esc(fmt(p.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</span>`);
    if (p.time) bits.push(p.alt ? `<button type="button" class="pill flip" data-a="capFlip" title="Cambiar entre mañana y tarde">${esc(p.time)}${p.end ? '–' + esc(p.end) : ''} <span class="muted">· ¿o ${esc(p.alt)}?</span></button>` : `<span class="pill">${esc(p.time)}${p.end ? '–' + esc(p.end) : ''}</span>`);
    if (p.repeat) bits.push(`<span class="pill">${ic('repe', 12)} ${esc(p.repeat === 'days' ? 'los ' + (p.rdays || []).map(d => DOW[d]).join(', ') : (REPEAT_L[p.repeat] || '').toLowerCase())}</span>`);
    if (p.kind === 'event' && targetCal()) { const c = writableTargets().find(x => x.v === targetCal()); if (c) bits.push(`<span class="pill">en ${esc(c.name)}</span>`); }
    if (p.kind === 'task' && p.time && !p.repeat) bits.push('<span class="pill">se puede marcar como hecha</span>');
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
  if (!v) ui.capAlt = false;
  el.innerHTML = v ? describe(capParse(v)) : '';
  MD.typeset(el);
}
function capParse(text) {
  const p = parse(text, new Date(), db.projects);
  if (ui.capAlt && p.alt) { const dur = p.end && p.time ? toMin(p.end) - toMin(p.time) : 60; p.time = p.alt; p.end = p.end ? addMinutes(p.alt, dur > 0 ? dur : 60) : null; }
  return p;
}
async function addFromText(text, extra) {
  extra = extra || '';
  const p = capParse(text); ui.capAlt = false;
  if (!p.title) return false;
  let newProj = null;
  if (p.projectName && !p.project) { newProj = { id: uid(), name: p.projectName, color: COLORS[db.projects.length % COLORS.length], desc: '', links: [] }; db.projects.push(newProj); p.project = newProj.id; }
  if (newProj) setTimeout(() => toast(`Proyecto nuevo: «${newProj.name}»`, 'Deshacer', () => { db.tasks.forEach(t => { if (t.project === newProj.id) t.project = null; }); db.notes.forEach(n => { if (n.project === newProj.id) n.project = null; }); remove('projects', newProj.id); }), 1600);
  if (p.kind === 'event' && p.repeat && !['weekly', 'days', 'daily', 'weekdays'].includes(p.repeat)) p.kind = 'task';
  if (p.kind === 'note') { db.notes.push({ id: uid(), text: cap(p.title) + (extra ? '\n' + extra : ''), created: Date.now(), project: p.project || null }); commit(); toast('Añadido a la bandeja'); return; }
  if (p.kind === 'event') {
    const ev = { title: p.title, date: p.date, start: p.time, end: p.end, allDay: !p.time, repeat: 'none', days: [], color: p.project ? proj(p.project).color : COLORS[0], place: '', notes: extra };
    if (p.repeat) { ev.repeat = 'weekly'; ev.days = p.repeat === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : p.repeat === 'weekdays' ? [1, 2, 3, 4, 5] : (p.rdays && p.rdays.length ? p.rdays : [wd(p.date)]); ev.allDay = false; ev.color = '#64748b'; }
    const t = p.repeat ? null : targetCal();
    if (t && srcOnline(splitTarget(t).src)) { const { src, cal } = splitTarget(t); await gTry(async () => { const r = await calApi(src).create(cal, ev); putItem(r, src, cal); saveGC(); }, 'Añadido a ' + (src === 'g' ? 'Google Calendar' : 'Outlook'), () => { db.events.push(Object.assign({ id: uid(), created: Date.now() }, ev)); }); commit(); return; }
    db.events.push(Object.assign({ id: uid(), created: Date.now() }, ev)); commit(); toast(t ? 'Añadido (sin conexión: se guarda solo aquí)' : 'Añadido a la agenda'); return;
  }
  if (p.kind === 'date') db.dates.push({ id: uid(), title: p.title, date: p.date, yearly: p.yearly, remind: 7, year: p._year || null });
  else db.tasks.push({ id: uid(), created: Date.now(), done: false, title: p.title, due: p.time || p.repeat ? null : p.date, plan: p.time || p.repeat ? (p.date || T()) : null, time: p.time || null, est: p.minutes || (p.time && p.end ? toMin(p.end) - toMin(p.time) : null), prio: p.prio, project: p.project, repeat: p.repeat || null, rdays: p.rdays || null, rday: p.repeat === 'monthly' && p.date ? fromDs(p.date).getDate() : null, subtasks: [], notes: extra, tags: p.tags || [] });
  commit(); toast('Añadido a ' + (p.kind === 'date' ? 'fechas importantes' : 'tareas') + (p.repeat ? ' · se repite' : ''));
  return true;
}

/* ---------- búsqueda y comandos ---------- */
let cmdList = [];
function commands() {
  const go = h => () => { closeSheet(); location.hash = h; };
  return [
    ['Nueva tarea', () => editTask(null, {})], ['Nuevo evento', () => editEvent(null, { date: T() })], ['Nueva fecha importante', () => editDate(null)],
    ['Nuevo horario fijo', () => editEvent(null, { repeat: 'weekly', days: [wd(T())] })], ['Nueva nota', go('#notas')], ['Nuevo proyecto', () => editProject(null)],
    ['Buscar un hueco juntos', () => huecosSheet()], ['Planificar mi día', () => openPlan(1)], ['Organizar hoy en mi agenda', () => openPlan(3)], ['Revisión semanal', () => openReview()], ['Modo enfoque', () => focusChooser()], ['Nueva lista', () => editList(null)], ['Cerrar el día', () => openClose()], ['Modo escritorio', () => { closeSheet(); location.hash = '#escritorio'; }], ['Vincular otro dispositivo', () => gOnline() ? linkSheet() : toast('Conecta antes Google en Ajustes')], ['Nuevo alumno', () => editStudent(null)], ['Abrir mi CV', () => { closeSheet(); ui.ctab = 'meritos'; location.hash = '#carrera'; }], ['Publicar mi CV en la web', () => ghCfg().token ? ghPublish() : ghConnectSheet()], ['Descargar CV en español (.tex)', () => cvData() && dl('cv-es.tex', CVBuild.tex(cvData(), 'es'), 'application/x-tex')], ['Descargar CV en inglés (.tex)', () => cvData() && dl('cv-en.tex', CVBuild.tex(cvData(), 'en'), 'application/x-tex')], ['Nueva persona', () => editPerson(null)], ['Nuevo congreso', () => editConf(null)], ['Nuevo grupo de investigación', () => editGroup(null)], ['Practicar entrevista', () => { seedIQ(); iqPractice(db.iq[Math.floor(Math.random() * db.iq.length)].id); }], ['Vigía de arXiv', () => { closeSheet(); ui.ctab = 'arxiv'; location.hash = '#carrera'; }], ['Preguntas abiertas', () => { closeSheet(); ui.ctab = 'preguntas'; location.hash = '#carrera'; }], ['Ver mañana', () => { closeSheet(); openStories(); }], ['Nuevo comienzo', () => openFresh()], ['Máquina del tiempo', () => openTM()], ['Leer una foto', () => { closeSheet(); photoPick(); }], ['Pegar lo copiado', () => { closeSheet(); clipCheck(true); }], ...db.people.map(p => ['Ficha de ' + p.name, () => openPerson(p.id)]), ['Nueva candidatura', () => editApp(null)], ['Nueva rutina', () => { closeSheet(); location.hash = '#habitos'; }], ...db.students.filter(s => !s.archived).map(s => ['Registrar clase con ' + s.name, () => editLesson(s.id, null)]),
    ...VIEWS.map(([id, n]) => ['Ir a ' + n, go('#' + id)]), ['Ir a Ajustes', go('#ajustes')],
    ['Tema oscuro', () => { setLook('theme', 'dark'); closeSheet(); }], ['Tema claro', () => { setLook('theme', 'light'); closeSheet(); }],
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
    db.projects.filter(p0 => m(p0.name)).slice(0, 3).forEach(p0 => out.push(['Proyecto', p0.name + ` · ${db.tasks.filter(t => t.project === p0.id && !t.done).length} pendientes`, 'openProject', p0.id]));
    db.tasks.filter(t => m(t.title) || m(t.notes) || (t.subtasks || []).some(s => m(s.t)) || (t.tags || []).some(g => m('@' + g)) || (proj(t.project) && m(proj(t.project).name))).slice(0, 8).forEach(t => out.push([t.done ? 'Hecha' : 'Tarea', t.title, 'editTask', t.id]));
    db.events.filter(e => m(e.title) || m(e.place)).slice(0, 6).forEach(e => out.push(['Evento', e.title + (e.date && e.repeat !== 'weekly' ? ' · ' + fmt(e.date, { day: 'numeric', month: 'short' }) : ''), 'editEvent', e.id]));
    [...GC.events.values()].filter(e => !e.taskId && (m(e.title) || m(e.place))).slice(0, 6).forEach(e => out.push([e.src === 'g' ? 'Google' : 'Outlook', e.title + ' · ' + fmt(e.date, { day: 'numeric', month: 'short' }), 'editExt', evKey(e)]));
    db.dates.filter(x => m(x.title)).slice(0, 5).forEach(x => out.push(['Fecha', x.title, 'editDate', x.id]));
    db.notes.filter(n => m(n.text)).slice(0, 5).forEach(n => out.push(['Nota', n.text.slice(0, 80), 'noteEdit', n.id]));
    GC.mail.filter(x => m(x.subject) || m(x.from)).slice(0, 5).forEach(x => out.push(['Correo', x.from + ': ' + x.subject, 'mailOpen', mailKey(x)]));
    db.links.filter(l => m(l.name) || m(l.url)).slice(0, 5).forEach(l => out.push(['Web', l.name, 'openLink', l.id]));
    (db.tickets || []).filter(x => m(x.title) || m(x.notes)).slice(0, 4).forEach(x => out.push(['Billete', x.title + ' · ' + tkWhen(x), 'tkOpen', x.id]));
    db.students.filter(x => m(x.name)).slice(0, 4).forEach(x => out.push(['Alumno', x.name + (x.archived ? ' · archivado' : ''), 'editStudent', x.id]));
    db.people.filter(x => m(x.name) || m(x.org)).slice(0, 4).forEach(x => out.push(['Persona', x.name + (x.org ? ' · ' + x.org : ''), 'openPerson', x.id]));
    db.lists.filter(l => m(l.name) || (l.items || []).some(i => m(i.t))).slice(0, 4).forEach(l => out.push(['Lista', l.name, 'goHash', '#listas']));
    (db.apps || []).filter(x => m(x.uni) || m(x.program)).slice(0, 4).forEach(x => out.push(['Candidatura', [x.uni, x.program].filter(Boolean).join(' · '), 'openApp', x.id]));
    (db.confs || []).filter(x => m(x.name) || m(x.place)).slice(0, 3).forEach(x => out.push(['Congreso', x.name, 'editConf', x.id]));
    VIEWS.filter(([, n]) => m(n)).forEach(([v, n]) => out.push(['Sección', 'Ir a ' + n, 'goHash', '#' + v]));
    AJ_GROUPS.filter(([, n, d]) => m(n) || m(d)).slice(0, 3).forEach(([id, n]) => out.push(['Ajustes', n, 'goHash', '#ajustes/' + id]));
    if (nq.length > 2 && out.filter(x => x[2] !== 'cmd').length < 3) out.push(['Ajustes', `Buscar «${q.trim()}» en Ajustes`, 'ajSearch', q.trim()]);
  }
  if (q.trim().length > 2 && out.filter(x => x[2] !== 'cmd' && x[2] !== 'ajSearch').length < 3) { const p0 = parse(q.trim(), new Date(), db.projects); if (p0.title) out.push(['Crear', `${{ task: 'Tarea', event: 'Evento', note: 'Nota', date: 'Fecha' }[p0.kind]}: ${p0.title}${p0.date ? ' · ' + fmt(p0.date, { weekday: 'short', day: 'numeric', month: 'short' }) : ''}${p0.time ? ' ' + p0.time : ''}`, 'createFromSearch', q.trim()]); }
  $('#results').innerHTML = out.map(([k, t, a, id]) => `<button class="res" data-a="${a}" data-id="${esc(id)}"><em>${k}</em><span>${esc(t)}</span></button>`).join('') || (q ? '<p class="empty">Sin resultados.</p>' : '');
}

/* ---------- copia de seguridad ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `centralita-${T()}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/* ---------- Importar .ics / .csv ----------
   Cada fila se convierte en: tarea (con su fecha), plazo (tarea con fecha límite y aviso unos días antes),
   evento (en tu calendario de la Centralita) o decisión (tarea). Lo ya importado no se repite. */
function icsParse(txt) {
  const lines = txt.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const un = v => v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
  const out = []; let cur = null, inAlarm = false;
  const dt = (v, p) => {
    const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/); if (!m) return null;
    if (!m[4]) return { d: `${m[1]}-${m[2]}-${m[3]}` };
    let x = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    if (m[7]) x = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    return { d: ds(x), t: pad(x.getHours()) + ':' + pad(x.getMinutes()) };
  };
  for (const ln of lines) {
    if (ln === 'BEGIN:VEVENT' || ln === 'BEGIN:VTODO') { cur = { kind: ln.slice(6) }; continue; }
    if (ln === 'END:VEVENT' || ln === 'END:VTODO') { if (cur) out.push(cur); cur = null; continue; }
    if (!cur) continue;
    if (ln === 'BEGIN:VALARM') { inAlarm = true; continue; } if (ln === 'END:VALARM') { inAlarm = false; continue; }
    const i = ln.indexOf(':'); if (i < 0) continue;
    const [key, ...params] = ln.slice(0, i).split(';'); const val = ln.slice(i + 1);
    if (inAlarm) { if (key === 'TRIGGER') { const m = val.match(/^-P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/); if (m) cur.alarmMin = ((+m[1] || 0) * 7 * 1440) + ((+m[2] || 0) * 1440) + ((+m[3] || 0) * 60) + (+m[4] || 0); } continue; }
    if (key === 'UID') cur.uid = val;
    else if (key === 'SUMMARY') cur.title = un(val);
    else if (key === 'DESCRIPTION') cur.notes = un(val).trim();
    else if (key === 'LOCATION') cur.place = un(val);
    else if (key === 'CATEGORIES') cur.cat = un(val).split(',')[0].trim();
    else if (key === 'DTSTART') cur.start = dt(val, params);
    else if (key === 'DTEND') cur.end = dt(val, params);
    else if (key === 'DUE') cur.due = dt(val, params);
    else if (key === 'RRULE') cur.rrule = val;
    else if (key === 'STATUS') cur.status = val;
  }
  return out.map(e => {
    const st = e.start || e.due; if (!st || !e.title) return null;
    let endDate = '';
    if (e.end && e.end.d) endDate = e.end.t ? e.end.d : addDays(e.end.d, -1); // en .ics el fin de un día completo es el día siguiente
    return { uid: e.uid || '', title: e.title, date: st.d, time: st.t || '', endDate: endDate > st.d ? endDate : '', endTime: e.end && e.end.t && e.end.d === st.d ? e.end.t : '', notes: e.notes || '', place: e.place || '', type: e.kind === 'VTODO' ? 'Tarea' : (e.cat || ''), done: /COMPLETED/i.test(e.status || ''), alarmMin: e.alarmMin, weekly: /FREQ=WEEKLY/.test(e.rrule || '') };
  }).filter(Boolean);
}
function csvParse(txt) {
  txt = txt.replace(/^\uFEFF/, '');
  const first = txt.split(/\r?\n/)[0]; const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : first.includes('\t') && !first.includes(',') ? '\t' : ',';
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; continue; }
    if (c === '"') q = true; else if (c === sep) { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some(x => x.trim())) rows.push(row); row = []; } else f += c;
  }
  if (f || row.length) { row.push(f); if (row.some(x => x.trim())) rows.push(row); }
  if (rows.length < 2) return [];
  const H = rows[0].map(h => norm(h).replace(/[^a-z ]/g, '').trim());
  const col = (...names) => H.findIndex(h => names.some(n => h === n || h.startsWith(n)));
  const cD = col('fecha inicio', 'fecha', 'date', 'start', 'dia', 'inicio'), cE = col('fecha fin', 'end', 'fin', 'hasta'), cT = col('titulo', 'title', 'asunto', 'subject', 'tarea', 'nombre', 'evento', 'summary');
  const cK = col('tipo', 'type', 'categoria', 'category'), cN = col('notas', 'notes', 'descripcion', 'description', 'detalles'), cS = col('estado', 'status', 'hecho', 'done'), cH = col('hora', 'time', 'hora inicio'), cHE = col('hora fin', 'end time'), cL = col('lugar', 'location', 'sitio');
  const fixD = v => { v = String(v || '').trim(); let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`; m = v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (m) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${pad(+m[2])}-${pad(+m[1])}`; return ''; };
  const fixT = v => { const m = String(v || '').match(/(\d{1,2})[:.h](\d{2})/); return m ? pad(+m[1]) + ':' + m[2] : ''; };
  // la fecha va en la columna de fecha de inicio (si «fecha fin» se coló como «fecha», se corrige)
  const dCol = cD === cE ? H.findIndex((h, i) => i !== cE && h.startsWith('fecha')) : cD;
  return rows.slice(1).map((r, i) => {
    const g = c => c >= 0 ? String(r[c] || '').trim() : '';
    const date = fixD(g(dCol)); const title = g(cT); if (!date || !title) return null;
    const end = fixD(g(cE));
    return { uid: 'csv:' + date + ':' + title, title, date, time: fixT(g(cH)), endTime: fixT(g(cHE)), endDate: end > date ? end : '', notes: g(cN), place: g(cL), type: g(cK), done: /hech|done|complet|termin|s[ií]$/i.test(g(cS)) };
  }).filter(Boolean);
}
// clasificación: Tarea / Plazo / Evento / Decisión (por la columna Tipo, la categoría o el emoji del título)
function calKind(x) {
  const t = norm(x.type + ' ' + x.title.slice(0, 2));
  if (/plazo|deadline|limite/.test(t) || /^⏰/.test(x.title)) return 'plazo';
  if (/decision/.test(t) || /^❓/.test(x.title)) return 'decision';
  if (/tarea|task|todo|pendiente/.test(t) || /^✅/.test(x.title)) return 'tarea';
  if (/evento|event|cita|reunion|clase/.test(t) || /^📍/.test(x.title)) return 'evento';
  return x.time ? 'evento' : 'tarea';
}
const calTitle = s0 => s0.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '').trim();
const calNotes = (n, type) => String(n || '').replace(new RegExp('^(?:' + (norm(type) ? type.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '|' : '') + 'tarea|plazo|evento|decisi[oó]n)\\.\\s*', 'i'), '').trim();
const KIND_N = { tarea: ['Tareas', 'con su día'], plazo: ['Plazos', 'tarea con fecha límite que aparece unos días antes'], evento: ['Eventos', 'en tu calendario'], decision: ['Decisiones', 'tarea para ese día'] };
function calImportPreview(name, txt) {
  const isIcs = /BEGIN:VCALENDAR/.test(txt) || /\.ics$/i.test(name);
  let items = isIcs ? icsParse(txt) : csvParse(txt);
  if (!items.length) { toast(isIcs ? 'No he encontrado eventos en ese archivo' : 'No he entendido ese CSV: necesita al menos columnas de fecha y título'); return; }
  const seen = new Set([...db.tasks, ...db.events].map(x => x.importId).filter(Boolean));
  items = items.map(x => Object.assign(x, { k: calKind(x), title: calTitle(x.title), notes: calNotes(x.notes, x.type) }));
  const fresh = items.filter(x => !seen.has(x.uid)), dup = items.length - fresh.length;
  ui.calImp = fresh;
  const by = {}; for (const x of fresh) (by[x.k] = by[x.k] || []).push(x);
  openSheet(`<h2>Importar «${esc(name)}»</h2>
    <p class="small muted" style="margin:0">${fresh.length} ${fresh.length === 1 ? 'cosa nueva' : 'cosas nuevas'}${dup ? ` · ${dup} ya ${dup === 1 ? 'estaba importada' : 'estaban importadas'} (no se repiten)` : ''}. Revisa y quita lo que no quieras.</p>
    ${Object.entries(KIND_N).filter(([k]) => by[k]).map(([k, [n, h]]) => `<div class="sec">${n} <span class="small muted">· ${h}</span></div>${by[k].map(x => { const i = fresh.indexOf(x); return `<label class="srow check"><input type="checkbox" data-imp="${i}" checked><span class="grow">${esc(x.title)}${x.notes ? ` <span class="small muted">· ${esc(x.notes.slice(0, 80))}</span>` : ''}</span><span class="small muted" style="white-space:nowrap">${esc(fmt(x.date, { day: 'numeric', month: 'short' }))}${x.endDate ? '–' + esc(fmt(x.endDate, { day: 'numeric', month: 'short' })) : ''}${x.time ? ' ' + x.time : ''}</span></label>`; }).join('')}`).join('')}
    ${by.plazo ? `<label class="f">Los plazos aparecen como tarea<select id="impLead">${[[0, 'el mismo día'], [1, '1 día antes'], [3, '3 días antes'], [7, '1 semana antes'], [14, '2 semanas antes']].map(([v, n]) => `<option value="${v}" ${v === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cancelar</button><button class="btn pri" data-a="calImpGo" ${fresh.length ? '' : 'disabled'}>Importar</button></div>`);
}
function calImportGo() {
  const list = ui.calImp || []; const lead = $('#impLead') ? +$('#impLead').value : 3;
  const keep = new Set([...panel.querySelectorAll('[data-imp]')].filter(c => c.checked).map(c => +c.dataset.imp));
  const n = { tarea: 0, plazo: 0, evento: 0, decision: 0 };
  list.forEach((x, i) => {
    if (!keep.has(i)) return; n[x.k]++;
    const base = { id: uid(), created: Date.now(), importId: x.uid };
    if (x.k === 'evento') db.events.push(Object.assign(base, { title: x.title, date: x.date, endDate: x.endDate || null, start: x.time || '', end: x.endTime || (x.time ? addMinutes(x.time, 60) : ''), allDay: !x.time, place: x.place, notes: x.notes, repeat: x.weekly ? 'weekly' : 'none', days: x.weekly ? [wd(x.date)] : [] }));
    else {
      const t = Object.assign(base, { title: x.title, notes: x.notes, done: !!x.done, tags: [], prio: x.k === 'plazo' ? 2 : 0 });
      if (x.k === 'plazo') { t.due = x.date; t.plan = addDays(x.date, -(x.alarmMin != null && x.alarmMin >= 1440 && !$('#impLead') ? Math.round(x.alarmMin / 1440) : lead)); if (t.plan < T() && x.date >= T()) t.plan = T(); }
      else { t.plan = x.date; if (x.time) t.time = x.time; }
      if (x.k === 'decision') t.tags = ['decisión'];
      db.tasks.push(t);
    }
  });
  closeSheet(); commit();
  toast('Importado: ' + Object.entries(n).filter(([, v]) => v).map(([k, v]) => v + ' ' + KIND_N[k][0].toLowerCase()).join(', '));
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    let d;
    try { d = JSON.parse(r.result); if (!d || !Array.isArray(d.tasks) || !d.settings) throw 0; d = upgrade(d); } catch (e) { toast('Ese archivo no es una copia válida'); return; }
    ui.importD = d;
    const cnt = x => COLS.reduce((a, c) => a + (x[c] || []).length, 0);
    const when = Math.max(0, ...COLS.flatMap(c => (d[c] || []).map(x => x.u || 0)));
    openSheet(`<h2>Restaurar copia</h2>
      <p class="small" style="margin:0">La copia tiene <b>${d.tasks.length} tareas</b>, ${d.events.length} eventos y ${d.notes.length} notas (${cnt(d)} cosas en total)${when ? ', con cambios hasta el ' + esc(fmt(ds(new Date(when)), { day: 'numeric', month: 'long', year: 'numeric' })) : ''}. Ahora tienes ${cnt(db)}.</p>
      <p class="small muted" style="margin:0"><b>Fusionar</b> añade lo que falte sin borrar nada. <b>Reemplazar</b> deja todo exactamente como en la copia (lo demás se borra también en tus otros dispositivos). Antes de nada se guarda una foto en la máquina del tiempo.</p>
      <div class="foot"><button class="btn" data-a="close">Cancelar</button><span class="grow"></span><button class="btn" data-a="importGo" data-k="replace">Reemplazar</button><button class="btn pri" data-a="importGo" data-k="merge">Fusionar</button></div>`);
  };
  r.readAsText(file);
}
async function importGo(mode) {
  const d = ui.importD; if (!d) return; ui.importD = null; closeSheet();
  try { const p = await tmPack(db); await tmTx('readwrite', s => s.put(Object.assign({ d: T() + ' antes de restaurar ' + new Date().toTimeString().slice(0, 5), at: Date.now(), n: COLS.reduce((a, c) => a + (db[c] || []).length, 0) }, p))); } catch (e) { /* sin IndexedDB */ }
  if (mode === 'merge') {
    for (const c of COLS) { const have = new Set((db[c] || []).map(x => x.id)); for (const x of d[c] || []) if (!have.has(x.id) && !db.tomb[x.id]) db[c].push(x); }
    commit(); toast('Copia fusionada'); return;
  }
  const keep = { google: gs(), ms: ms() }; const tomb = db.tomb; db = d; db.tomb = Object.assign({}, tomb, d.tomb || {});
  if (keep.google.clientId && !gs().clientId) db.settings.google = keep.google;
  if (keep.ms.clientId && !ms().clientId) db.settings.ms = keep.ms;
  applySettings(); commit(); toast('Copia restaurada');
  r.readAsText(file);
}

/* ---------- sincronización ---------- */
let syncing = false, syncQueued = false, pushT = null;
function schedulePush() { if (!gOnline()) return; clearTimeout(pushT); pushT = setTimeout(() => { pushT = null; syncAll(false, true); }, 4000); }
function gErr(e) {
  if (e && e.code === 'auth') return 'La sesión ha caducado';
  if (e && e.code === 'offline') return 'Sin conexión';
  if (e && e.code === 'needkey') return 'La copia de Drive está cifrada: falta la clave en este dispositivo';
  if (e && e.code === 'badkey') return 'La clave de cifrado no coincide con la de la copia de Drive';
  const m = String((e && e.msg) || '');
  if (/insufficient authentication scopes|insufficientPermissions|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(m)) return 'Falta un permiso: vuelve a conectar la cuenta y marca todas las casillas';
  if (/time range is empty|end time.*before/i.test(m)) return 'La hora de fin es anterior a la de inicio';
  if (/has not been used|is disabled|accessNotConfigured/i.test(m)) return 'Esa API no está activada en Google Cloud (mira la guía)';
  if (e && e.code === 403) return 'Permiso denegado (' + (m || 'revisa los permisos de la cuenta') + ')';
  if (e && e.code === 404) return 'No se encuentra (puede que se haya borrado en otro sitio)';
  if (e && e.code === 429) return 'Demasiadas peticiones seguidas: prueba en un momento';
  if (e && e.code >= 500) return 'El servicio no responde ahora mismo: prueba en un momento';
  return m || (e && e.code ? 'Error ' + e.code : 'Error');
}
async function gTry(fn, okMsg, fallback) {
  try { await fn(); if (okMsg) toast(okMsg); return true; }
  catch (e) { if (fallback) fallback(); toast(gErr(e) + (fallback ? ' · guardado solo aquí' : '')); if (e && e.code === 'auth') render(); return false; }
}
function merge(a, b) {
  const out = upgrade(a);
  const tomb = Object.assign({}, b.tomb || {});
  for (const [k, v] of Object.entries(a.tomb || {})) tomb[k] = Math.max(tomb[k] || 0, v);
  // ajustes, uno a uno (si una copia antigua no tiene marcas por ajuste, cuenta su marca general)
  if (b.settings) {
    const ua = a.settingsU || {}, ub = b.settingsU || {}; const ga = (a.settings && a.settings.u) || (a.isNew ? -1 : 0), gb = b.settings.u || (b.isNew ? -1 : 0);
    const pa = setPaths(a.settings), pb = setPaths(b.settings); const outU = Object.assign({}, ua);
    for (const k of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
      const ta = ua[k] != null ? ua[k] : (k in pa ? ga : 0), tb = ub[k] != null ? ub[k] : (k in pb ? gb : 0);
      // empate (ajustes de antes de las marcas): mejor un valor rellenado que uno vacío
      const blank = v => v == null || v === '""' || v === '[]' || v === 'null' || v === '{}';
      if (k in pb && (tb > ta || ((tb === ta || ua[k] == null) && blank(pa[k]) && !blank(pb[k])))) { setPut(out.settings, k, JSON.parse(pb[k])); outU[k] = tb; } else if (ta) outU[k] = ta;
    }
    out.settingsU = outU;
    delete out.isNew;
  }
  for (const col of COLS) {
    const m = new Map();
    (b[col] || []).forEach(x => m.set(x.id, x));
    (a[col] || []).forEach(x => { const y = m.get(x.id); if (!y || (x.u || 0) >= (y.u || 0)) m.set(x.id, x); });
    const order = new Map((a[col] || []).map((x, i) => [x.id, i]));
    out[col] = [...m.values()].filter(x => !(tomb[x.id] && tomb[x.id] >= (x.u || 0)))
      .sort((x, y) => (x.ord ?? order.get(x.id) ?? 1e9) - (y.ord ?? order.get(y.id) ?? 1e9));
  }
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
async function refreshGxCalendars(a) {
  const list = await G.client(a.email).cal.list();
  const old = new Map((a.cals || []).map(c => [c.id, c]));
  a.cals = list.map(c => Object.assign(c, { on: old.has(c.id) ? old.get(c.id).on !== false : !/holiday|festivos|#contacts|addressbook/i.test(c.id) }));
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
  LS.set(PENDING, JSON.stringify(pending().filter(x => x.t !== 'event')));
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
  LS.set(PENDING, JSON.stringify(pending().filter(x => x.t !== 'task')));
  const byG = new Map(remote.map(r => [r.id, r]));
  const list = db.tasks.slice();
  for (const t of list) {
    const date = t.due || t.plan;
    if (t.gTask && t.gTask.id) {
      const r = byG.get(t.gTask.id);
      if (!r || r.deleted) { t.gTask = { id: null, off: true }; continue; }
      // ¿cambió aquí desde la última sincronización? Entonces manda lo de aquí (antes, al desmarcar una tarea,
      // Google aún la tenía completada y la volvía a marcar como hecha)
      const lastDone = String((t.gTask.sig || '').split('|').pop()); const doneHere = lastDone !== '' && lastDone !== (t.done ? '1' : '0');
      if (!doneHere && r.status === 'completed' && !t.done) completeTask(t, true);
      else if (!doneHere && r.status === 'needsAction' && t.done && lastDone === '1') completeTask(t, true);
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
  // lo reenviado desde Outlook va aparte: se excluye de la bandeja de Gmail y se pide por separado
  const notOl = via => olfw().filter(o => o.via === via && olAlias(o)).map(o => ' -deliveredto:' + olAlias(o)).join('');
  if (gOnline() && gs().mail) jobs.push(G.gmail.inbox(GQ[k] + notOl('g'), 25).then(l => l.map(m => Object.assign(m, { src: 'g' }))));
  for (const a of gxLive()) if (a.mail !== false) jobs.push(G.client(a.email).gmail.inbox(GQ[k] + notOl('gx:' + a.email), 25).then(l => l.map(m => Object.assign(m, { src: 'gx:' + a.email }))).catch(() => []));
  for (const o of olLive()) jobs.push(gmailFor(o.via).inbox(GQ[k] + ' deliveredto:' + olAlias(o), 25).then(l => l.map(m => Object.assign(m, { src: o.via, ol: o.tag }))).catch(() => []));
  for (const a of msLive()) if (a.mail !== false) jobs.push(msApi(a.id).mail.inbox(k, 25).catch(e => { GC.msErr[a.id] = gErr(e); return []; }));
  if (!jobs.length) return;
  const res = await Promise.all(jobs);
  GC.mail = res.flat().sort((a, b) => b.date - a.date); GC.mailAt = Date.now(); saveGC();
  setTimeout(notifSweep, 500);
  return mailNotifyCheck();
}
async function fetchRange(from, to, force) {
  if (!anyOnline()) return;
  const key = from + '|' + to;
  if (!force && GC.ranges[key] && Date.now() - GC.ranges[key] < 5 * 60000) return;
  GC.ranges[key] = Date.now();
  const jobs = [];
  if (gOnline()) gs().cals.filter(c => c.on !== false).forEach(c => jobs.push(G.cal.events(c, from, to).then(evs => ({ src: 'g', c, evs }))));
  for (const a of gxLive()) (a.cals || []).filter(c => c.on !== false).forEach(c => jobs.push(G.client(a.email).cal.events(c, from, to).then(evs => ({ src: 'gx:' + a.email, c, evs })).catch(() => null)));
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

/* ---------- cifrado de la copia en Drive ----------
   Una clave aleatoria (160 bits) que solo está en tus dispositivos. Drive guarda {centralitaEnc, kid, iv, ct}:
   AES-256-GCM sobre el JSON. Sin la clave, ni Google ni nadie con acceso a tu Drive puede leerlo. */
const SKEY = 'centralita.synckey';
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const keyNorm = k => String(k || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
const keyFmt = k => keyNorm(k).match(/.{1,4}/g).join('-');
const keyOk = k => keyNorm(k).length === 32 && [...keyNorm(k)].every(c => B32.includes(c));
const syncKey = () => { const k = LS.get(SKEY); return k && keyOk(k) ? keyNorm(k) : ''; };
function newSyncKey() { const b = crypto.getRandomValues(new Uint8Array(20)); let bits = '', out = ''; for (const x of b) bits += x.toString(2).padStart(8, '0'); for (let i = 0; i < 160; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)]; return out; }
async function sha(t) { return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))); }
async function aesKey(k) { return crypto.subtle.importKey('raw', await sha('centralita-drive-v1|' + keyNorm(k)), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function keyId(k) { return [...(await sha('kid|' + keyNorm(k))).slice(0, 4)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function encryptDb(obj, k) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(k), new TextEncoder().encode(JSON.stringify(obj))));
  return { centralitaEnc: 1, kid: await keyId(k), iv: b64(iv), ct: b64(ct) };
}
async function decryptDb(r, k) {
  if (r.kid !== await keyId(k)) throw { code: 'badkey' };
  try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(r.iv) }, await aesKey(k), unb64(r.ct)))); }
  catch (e) { throw { code: 'badkey' }; }
}
// lectura y escritura de Drive pasando siempre por aquí
async function driveRead(id) {
  const r = await G.drive.read(id);
  if (r && r.centralitaEnc) {
    const k = syncKey(); if (!k) { GC.needKey = true; throw { code: 'needkey' }; }
    const d = await decryptDb(r, k); GC.needKey = false; return d;
  }
  GC.needKey = false;
  // otro dispositivo desactivó el cifrado a propósito: este también olvida la clave
  if (r && r.settings && r.settings.driveEnc === false && r.settingsU && r.settingsU.driveEnc && syncKey()) LS.remove(SKEY);
  return r;
}
async function drivePack() {
  if (!db.settings.driveEnc) return db;
  const k = syncKey(); if (!k) { GC.needKey = true; throw { code: 'needkey' }; } // nunca se sube en claro algo que debía ir cifrado
  return encryptDb(db, k);
}

async function syncAll(manual, light) {
  if (loadBroken) return;
  if (syncing) { syncQueued = true; return; }
  const gOk = gOnline(); const accs = msLive();
  if (!gOk && !accs.length && !gxLive().length) {
    if (manual) { if (gConnected() && !G.valid()) G.signIn({ clientId: gs().clientId, hint: gs().email }); else location.hash = '#ajustes/cuentas'; }
    return;
  }
  syncing = true; GC.status = 'busy'; GC.err = ''; if (manual) toast('Sincronizando…');
  const sig0 = light && !manual ? JSON.stringify(db) + GC.mail.map(m => m.id + m.unread).join() : null;
  try {
    if (gOk) {
      const f = await G.drive.find();
      if (f) { const remote = await driveRead(f.id); if (remote && remote.settings) { db = merge(db, remote); rebuildSnap(); persist(); applySettings(); } }
      if (!light) await refreshCalendars();
      await pushBlocks();
      await mirrorTasks();
      save(true); persist();
      if (f) {
        // otro dispositivo pudo escribir mientras tanto: si la copia cambió, se vuelve a mezclar antes de escribir
        const f2 = await G.drive.find();
        if (f2 && f2.modifiedTime !== f.modifiedTime) { const r2 = await driveRead(f2.id); if (r2 && r2.settings) { db = merge(db, r2); rebuildSnap(); save(true); persist(); applySettings(); } }
        await G.drive.write((f2 || f).id, await drivePack());
      } else await G.drive.create(await drivePack());
      if (!db.settings.driveEnc && syncKey()) LS.remove(SKEY); // cifrado desactivado y ya subido en claro: fuera la clave
      tkSync().catch(() => null); // billetes: los archivos, aparte (no frenan la sincronización)
    }
    for (const a of accs) { try { if (!light) await refreshMsCalendars(a); delete GC.msErr[a.id]; } catch (e) { GC.msErr[a.id] = gErr(e); } }
    for (const a of gxLive()) { try { if (!light) await refreshGxCalendars(a); } catch (e) { /* sin conexión */ } }
    for (const e of db.events.filter(x => x.pendingCal)) {
      const { src, cal } = splitTarget(e.pendingCal); if (!srcOnline(src)) continue;
      try { const { id, created, pendingCal, u, ...ev } = e; const r = await calApi(src).create(cal, Object.assign(ev, { weekly: e.repeat === 'weekly' })); putItem(r, src, cal); db.events = db.events.filter(x => x.id !== e.id); save(true); } catch (er) { /* se reintenta en la próxima */ }
    }
    if (!gOk) save(true);
    if (!light) GC.ranges = {};
    await refreshMail(!light);
    GC.lastSync = Date.now(); saveGC();
    if (manual) toast('Sincronizado');
  } catch (e) {
    GC.err = gErr(e); if (manual || e.code !== 'offline') toast(GC.err);
  } finally {
    syncing = false; GC.status = '';
    const same = sig0 !== null && sig0 === JSON.stringify(db) + GC.mail.map(m => m.id + m.unread).join();
    if (sheet.hidden && !same) render();
    // con lo recién sincronizado, reprograma los avisos de todos tus dispositivos
    if (!same) { clearTimeout(syncAll.pt); syncAll.pt = setTimeout(() => pushSchedule(), 3000); }
    if (syncQueued) { syncQueued = false; setTimeout(() => syncAll(false, true), 800); }
  }
}
async function afterConnect() {
  const miss = G.missing ? G.missing() : [];
  if (miss.length) setTimeout(() => toast('Google no ha dado permiso para: ' + miss.join(', ') + '. Vuelve a conectar y marca todas las casillas.', 'Reconectar', () => G.signIn({ clientId: gs().clientId, hint: gs().email })), 2600);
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
const PAL_L = [['', 'Normal', '#f4f5f8', '#ffffff', '#151a2b'], ['papel', 'Papel', '#f5f0e6', '#fffdf8', '#2a2419'], ['pastel', 'Pastel', 'pastel', '#ffffff', '#151a2b'], ['contraste', 'Contraste', '#ffffff', '#ffffff', '#000000']];
const PAL_D = [['', 'Normal', '#0f1218', '#181c25', '#e8ebf2'], ['pizarra', 'Pizarra', '#1d232c', '#262e39', '#e6ebf2'], ['cacao', 'Cacao', '#1a1613', '#24201b', '#efe8de'], ['noche', 'Noche pura', '#000000', '#0d0d0f', '#ededf0']];
function lookCard() {
  const L = lookNow(); const loc = !!lookLocal();
  const seg = (k, opts) => `<div class="seg segwrap">${opts.map(([v, n, st]) => `<button class="${(L[k] || '') === v ? 'on' : ''}" data-a="look" data-k="${k}" data-v="${v}" ${st ? `style="${st}"` : ''}>${n}</button>`).join('')}</div>`;
  const pals = (k, list) => `<div class="palrow">${list.map(([v, n, bg, card, ink]) => `<button class="paltile ${(L[k] || '') === v ? 'on' : ''}" data-a="look" data-k="${k}" data-v="${v}" aria-pressed="${(L[k] || '') === v}"><span class="palprev" style="background:${bg === 'pastel' ? `color-mix(in srgb,${esc(L.accent)} 12%,#f7f7fb)` : bg}"><i style="background:${card};color:${ink}">Aa</i><b style="background:${esc(L.accent)}"></b></span>${n}</button>`).join('')}</div>`;
  return `<section class="card"><h2>Apariencia</h2>
    <div class="srow"><span class="grow">Estilo de Hoy</span>${seg('hoy', [['', 'Tarjetas'], ['minimal', 'Minimal'], ['linea', 'Línea del día']])}</div>
    <div class="srow"><span class="grow">Modo</span>${seg('theme', [['light', 'Claro'], ['dark', 'Oscuro'], ['auto', 'Como el sistema'], ['hora', 'Según la hora']])}</div>
    <p class="small muted" style="margin:-6px 0 0">${L.theme === 'hora' ? 'Claro de 8:00 a 20:00 y oscuro el resto.' : L.theme === 'auto' ? 'Sigue el modo claro u oscuro del móvil.' : ''}</p>
    <div class="f">Estilo claro${pals('pLight', PAL_L)}</div>
    <div class="f">Estilo oscuro${pals('pDark', PAL_D)}</div>
    <div class="srow"><span class="grow">Color</span><div class="chips">${COLORS.slice(0, 6).concat(['#db2777', '#059669', '#ea580c', '#4f46e5']).map(c => `<button class="swatch" style="background:${c};${L.accent === c ? 'border-color:var(--ink)' : ''}" data-a="accent" data-c="${c}" aria-label="Color ${c}"></button>`).join('')}<input type="color" value="${esc(L.accent)}" data-ch="accent" aria-label="Otro color" style="width:34px;height:34px;border:0;background:none;padding:0"></div></div>
    <div class="f">Letra${seg('font', [['', 'Inter'], ['sistema', 'La del móvil', 'font-family:system-ui'], ['libro', 'Libro', 'font-family:Literata,Georgia,serif'], ['redonda', 'Redonda', 'font-family:Nunito,ui-rounded,sans-serif'], ['mono', 'Mono', 'font-family:\'JetBrains Mono\',ui-monospace,monospace']])}</div>
    <div class="srow"><span class="grow">Tamaño del texto</span>${seg('size', [['s', 'A−'], ['', 'A'], ['l', 'A+'], ['xl', 'A++']])}</div>
    <div class="srow"><span class="grow">Esquinas</span>${seg('shape', [['recta', 'Rectas'], ['', 'Suaves'], ['redonda', 'Redondas']])}</div>
    <div class="srow"><span class="grow">Tarjetas</span>${seg('cards', [['', 'Con sombra'], ['plana', 'Planas'], ['tinta', 'Tintadas']])}</div>
    <div class="srow"><span class="grow">Densidad</span>${seg('density', [['normal', 'Aireada'], ['compact', 'Compacta']])}</div>
    <label class="srow check"><input type="checkbox" data-a="lookLocalT" ${loc ? 'checked' : ''}><span class="grow">Solo en este dispositivo <span class="small muted">(${loc ? 'este dispositivo tiene su propio aspecto' : 'ahora el aspecto es igual en todos tus dispositivos'})</span></span></label></section>`;
}
// Aspecto: se guarda en los ajustes (igual en todos tus dispositivos) o, si eliges «solo en este dispositivo», aquí
const LOOK_DEF = { hoy: '', theme: 'auto', pLight: '', pDark: '', accent: '#2747d0', density: 'normal', font: '', size: '', shape: '', cards: '' };
const LOOKK = 'centralita.looklocal';
function lookLocal() { try { return JSON.parse(localStorage.getItem(LOOKK) || 'null'); } catch (e) { return null; } }
function lookNow() { const s = db.settings, o = {}; for (const k of Object.keys(LOOK_DEF)) o[k] = s[k] != null && s[k] !== undefined ? s[k] : LOOK_DEF[k]; return Object.assign(o, lookLocal() || {}); }
function lookMode(L) { if (L.theme === 'hora') { const h = new Date().getHours(); return h >= 8 && h < 20 ? 'light' : 'dark'; } return L.theme === 'auto' || !L.theme ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : L.theme; }
function setLook(k, v) { const loc = lookLocal(); if (loc) { loc[k] = v; localStorage.setItem(LOOKK, JSON.stringify(loc)); } else db.settings[k] = v; applySettings(); commit(); }
const FONT_CSS = { libro: 'Literata:opsz,wght@7..72,400;7..72,600;7..72,700', redonda: 'Nunito:wght@400;600;700;800', mono: 'JetBrains+Mono:wght@400;600;700' };
function applySettings() {
  const L = lookNow(), r = document.documentElement; const mode = lookMode(L);
  r.dataset.theme = mode; const pal = mode === 'dark' ? L.pDark : L.pLight;
  if (pal) r.dataset.palette = pal; else delete r.dataset.palette;
  r.style.setProperty('--accent', L.accent); r.dataset.density = L.density;
  for (const k of ['font', 'size', 'shape', 'cards']) { if (L[k]) r.dataset[k] = L[k]; else delete r.dataset[k]; }
  if (FONT_CSS[L.font] && !document.getElementById('font-' + L.font)) { const ln = document.createElement('link'); ln.id = 'font-' + L.font; ln.rel = 'stylesheet'; ln.href = 'https://fonts.googleapis.com/css2?family=' + FONT_CSS[L.font] + '&display=swap'; document.head.appendChild(ln); }
  const m = $('meta[name=theme-color]'); if (m) m.content = (getComputedStyle(r).getPropertyValue('--side') || '').trim() || (mode === 'dark' ? '#0b0e13' : '#151a2b');
  try { localStorage.setItem('centralita.look', JSON.stringify(L)); } catch (e) { /* nada */ }
}
setInterval(() => { if (lookNow().theme === 'hora') { const was = document.documentElement.dataset.theme; applySettings(); if (was !== document.documentElement.dataset.theme) render(); } }, 5 * 60000);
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
const PLUS_FORMS = new Set(['habitAdd', 'habit', 'liAdd', 'listNew', 'listEdit', 'liItem', 'lsJoin', 'work', 'pl2add']);
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const W = () => db.settings.work;
const allTags = () => { const m = new Map(); db.tasks.filter(t => !t.done).forEach(t => (t.tags || []).forEach(g => m.set(g, (m.get(g) || 0) + 1))); return [...m].sort((a, b) => b[1] - a[1]); };

/* ---------- planificador ---------- */
function freeSlots(d) {
  let ws = toMin(W().start), we = toMin(W().end);
  if (d === T()) ws = Math.max(ws, Math.ceil((nowMin() + 5) / 15) * 15);
  const busy = agendaOn(d).filter(i => i.bs != null && i.be != null && !i.done && !i.free).map(i => [i.bs, i.be]).sort((a, b) => a[0] - b[0]);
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
function notify(title, body, tag, hash, d) {
  try {
    if (!db.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    const url = location.origin + location.pathname + (hash || '#hoy');
    // botones (solo los que funcionan con la app abierta, sin pasar por el Worker)
    const actions = d && d.kind === 'task' ? [{ action: 'done', title: 'Hecha' }] : d && d.mid ? [{ action: 'read', title: 'Marcar leído' }, { action: 'reply', title: 'Responder' }] : [];
    const opt = { body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: tag || 'centralita', data: { url, d: Object.assign({ url }, d || {}) }, actions };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(async r => { if (/^mail-(?!varios)/.test(opt.tag)) { try { if ((await r.getNotifications({ tag: opt.tag })).length) return; } catch (e) { /* sin lista */ } }
      // si ya se avisó de esto (por el script de Gmail, o antes desde aquí) y lo quitaste o lo leíste, no se repite
      const P = window.CentralitaPush, k = P && P.seenKey(Object.assign({ tag: opt.tag, title, body }, d || {})); if (k && !(await P.firstTime(k, /^mail-/.test(opt.tag) ? 3 * 864e5 : 12 * 3600e3))) return;
      return r.showNotification(title, opt); }).catch(() => { try { new Notification(title, opt); } catch (e) { /* nada */ } });
    else new Notification(title, opt);
  } catch (e) { /* nada */ }
}
/* Quitar avisos que ya no hacen falta: correo leído, tarea hecha */
function dismissNotif(tag) {
  if (!navigator.serviceWorker || !tag) return;
  navigator.serviceWorker.ready.then(r => r.getNotifications({ tag })).then(ns => ns.forEach(n => n.close())).catch(() => {});
}
// repaso general (al actualizar el correo o al guardar): solo quita lo que la app sabe con datos más nuevos que el aviso
function notifSweep() {
  if (!navigator.serviceWorker) return;
  navigator.serviceWorker.ready.then(r => r.getNotifications()).then(ns => {
    const unread = new Set(GC.mail.filter(m => m.unread).map(m => m.id));
    for (const n of ns) {
      const tag = n.tag || ''; const fresh = GC.mailAt && GC.mailAt > (n.timestamp || 0);
      if (tag === 'mail-varios') { if (fresh && !unread.size) n.close(); }
      else if (tag.startsWith('mail-') && tag !== 'mail-test') { if (fresh && !unread.has(tag.slice(5))) n.close(); }
      else if (tag.startsWith('ag-')) { const t = byId('tasks', tag.slice(3)); if (t && t.done) n.close(); }
    }
  }).catch(() => {});
}

/* Botones de los avisos: lo que pulsas en una notificación */
async function openMailById(mid) {
  let m = GC.mail.find(x => x.id === mid);
  if (!m && anyOnline()) { try { await refreshMail(true); } catch (e) { /* con lo que haya */ } m = GC.mail.find(x => x.id === mid); }
  if (!m && gOnline()) m = { id: mid, src: 'g', subject: 'Correo', from: '', date: Date.now(), unread: true };
  if (m) mailView(m); else toast('No encuentro ese correo: ¿está conectada tu cuenta de Google?');
}
// lo que abre un aviso al tocarlo: la tarea o el evento, con lo que sueles querer hacer en ese momento
function findAg(id) { for (let i = -1; i < 32; i++) { const d = addDays(T(), i); const it = agendaOn(d).find(x => x.id === id); if (it) return Object.assign({ d }, it); } return null; }
function notifItem(kind, id) {
  const t = kind === 'task' ? byId('tasks', id) : null;
  const it = findAg(id) || (t ? { k: 'task', id, title: t.title, d: t.plan || t.due, start: t.time } : null);
  if (!it) { toast(kind === 'task' ? 'Esa tarea ya no está' : 'Ese evento ya no está'); return; }
  if (it.tk) { tkView(it.tk); return; } // el aviso del tren abre directamente el billete
  const when = [it.d ? cap(fmt(it.d, { weekday: 'long', day: 'numeric', month: 'short' })) : '', it.start ? 'a las ' + it.start : ''].filter(Boolean).join(' ');
  const canLater = !!(pushSub() && pushBase() && window.CentralitaPush);
  openSheet(`<h2>${md1(it.title)}</h2><p class="small muted" style="margin:0">${esc(when)}${it.sub ? ' · ' + esc(it.sub) : ''}</p>
    ${t && t.notes ? `<div class="md small">${MD.render(t.notes.slice(0, 600))}</div>` : ''}
    <div class="row nqbtns">${t ? (t.done ? '<span class="small muted">Ya está hecha</span>' : `<button class="btn pri" data-a="nqDone" data-id="${esc(id)}">${ic('check', 16)}Hecha</button>`) : ''}
    ${canLater ? `<button class="btn" data-a="nqLater" data-k="${kind}" data-id="${esc(id)}">${ic('campana', 16)}Recuérdamelo en 10 min</button>` : ''}
    <button class="btn" data-a="nqOpen" data-k="${it.k}" data-id="${esc(id)}">${ic('lapiz', 16)}Ver o cambiar</button></div>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`, { kind: 'nq' });
}
// «Recuérdamelo en 10 min» desde la app: el Worker vuelve a mandar el aviso a este dispositivo
async function remindLater(kind, id) {
  const s = pushSub(); const it = findAg(id) || {}; const t = byId('tasks', id);
  const title = it.title || (t && t.title) || 'Recordatorio';
  try {
    const dsig = await sigOf(pushCfg().token.trim(), 'dev:' + s.device);
    const url = location.origin + location.pathname + '#hoy';
    const body = CentralitaPush.b64u.enc(await CentralitaPush.encrypt(s, { title, body: 'Recordatorio' + (it.start ? ' · a las ' + it.start : ''), tag: 'ag-' + id, kind, id, dev: s.device, dsig, w: pushBase(), url, snz: 1 }));
    const r = await fetch(pushBase() + '/snooze', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ dev: s.device, sig: dsig, at: Date.now() + 600000, body }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    toast('Te lo recuerdo en 10 minutos');
  } catch (e) { toast('No se pudo programar: ' + (e.message || e)); }
}
async function swQueue() {
  let db0; try { db0 = await new Promise((res, rej) => { const r = indexedDB.open('centralita-sw', 1); r.onupgradeneeded = () => r.result.createObjectStore('q', { autoIncrement: true }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); } catch (e) { return; }
  const items = await new Promise(res => { const t = db0.transaction('q', 'readwrite'); const st = t.objectStore('q'); const g = st.getAll(); g.onsuccess = () => { st.clear(); res(g.result || []); }; g.onerror = () => res([]); });
  let n = 0;
  // destino de un aviso que tocaste (se aplica al abrir, también si había que desbloquear)
  const go = items.filter(x => x.t === 'go' && Date.now() - x.at < 5 * 60000).pop();
  if (go && !(ui.lastGo && '#' + ui.lastGo.h === go.hash && Date.now() - ui.lastGo.t < 15000 && !sheet.hidden)) location.hash = go.hash;
  for (const x of items) if (x.t === 'done') { const t = byId('tasks', x.id); if (t && !t.done) { completeTask(t, true); n++; } }
  if (n) { commit(); toast(n === 1 ? 'Tarea marcada como hecha desde el aviso' : n + ' tareas marcadas como hechas desde los avisos'); }
}
function mailReadFromNotif(mid) {
  const m = GC.mail.find(x => x.id === mid); const src = m ? m.src : 'g';
  dismissNotif('mail-' + mid);
  if (m) { m.unread = false; if (db.settings.mailKind === 'unread') GC.mail = GC.mail.filter(x => x !== m); saveGC(); render(); }
  if (src.startsWith('ms:')) msApi(src.slice(3)).mail.read(mid).catch(() => null);
  else if (src === 'g' ? gOnline() : true) gmailFor(src).modify(mid, [], ['UNREAD']).catch(() => null);
}
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const m = e.data || {}; if (m.t === 'q') swQueue(); else if (m.t === 'read' && m.mid) mailReadFromNotif(m.mid); });
setTimeout(swQueue, 1500);
setTimeout(() => icsRefresh(false).catch(() => null), 4000); setInterval(() => icsRefresh(false).catch(() => null), 3600e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) swQueue(); });

/* Avisos de correo nuevo (con la app abierta o en segundo plano) */
const MSEEN = 'centralita.mailseen';
function mailNotifyCheck() {
  let seen = null; try { seen = JSON.parse(localStorage.getItem(MSEEN) || 'null'); } catch (e) { seen = null; }
  const keys = GC.mail.filter(m => m.unread).map(mailKey);
  if (seen === null) { localStorage.setItem(MSEEN, JSON.stringify(keys)); return 0; }
  const set = new Set(seen); const fresh = GC.mail.filter(m => m.unread && !set.has(mailKey(m)) && m.date > Date.now() - 12 * 3600e3);
  localStorage.setItem(MSEEN, JSON.stringify([...new Set(seen.concat(keys))].slice(-600)));
  if (!fresh.length || db.settings.mailNotify === false) return 0;
  if (document.hidden) {
    // misma etiqueta que el aviso del script de Gmail: si llegan los dos, se queda uno solo
    if (fresh.length === 1) notify(fresh[0].from || 'Correo nuevo', fresh[0].subject, 'mail-' + fresh[0].id, '#correo', { mid: fresh[0].id, msrc: fresh[0].src });
    else notify(`${fresh.length} correos nuevos`, fresh.slice(0, 3).map(m => `${m.from}: ${m.subject}`).join('\n'), 'mail-varios', '#correo');
  } else toast(fresh.length === 1 ? `Correo nuevo de ${fresh[0].from}` : `${fresh.length} correos nuevos`, 'Ver', () => { location.hash = '#correo'; });
  return fresh.length;
}
// con la app en segundo plano, mira el correo cada 45 s (con la app cerrada, lo hace el script de Gmail cada minuto)
setInterval(() => { if (document.hidden && db.settings.notify && db.settings.mailNotify !== false && anyOnline()) refreshMail(true).catch(() => null); }, 45000);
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
  if (!FS || !FS.open) { if (!el.hidden) { el.hidden = true; el.innerHTML = ''; if (sheet.hidden) bgInert(false); } return; }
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
  const wasHidden = el.hidden; el.hidden = false; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Modo enfoque'); MD.typeset(el);
  if (wasHidden) { for (const c of document.body.children) if (c !== el && c.id !== 'toast' && c.tagName !== 'SCRIPT' && c !== sheet) c.inert = true; const b = el.querySelector('[data-a=fMin]'); if (b) setTimeout(() => b.focus({ preventScroll: true }), 30); }
}
function focusChip() { return FS ? `<button class="btn sm fchipb ${FS.phase}" data-a="fOpen" title="Modo enfoque">${ic('play', 14)}<span id="fchip">${mmss(fLeft())}</span></button>` : ''; }
function focusChooser() {
  const ts = db.tasks.filter(t => !t.done && (isToday(t) || t.plan === T())).sort(taskSort).concat(db.tasks.filter(t => !t.done && !isToday(t)).sort(taskSort)).slice(0, 12);
  openSheet(`<h2>${ic('play', 18)} ¿En qué te enfocas?</h2><div class="results">${ts.map(t => `<button class="res" data-a="fStart" data-id="${esc(t.id)}"><em>${isToday(t) ? 'Hoy' : esc(t.due ? dueLabel(t.due) : '')}</em><span class="md">${md1(t.title)}</span></button>`).join('')}<button class="res" data-a="fStart" data-id=""><em></em><span>Sin tarea concreta</span></button></div>
    <div class="foot"><span class="grow small muted">${esc(db.settings.focusLen.work)} min de trabajo · ${esc(db.settings.focusLen.brk)} de descanso</span><button class="btn" data-a="close">Cerrar</button></div>`);
}

/* ---------- hábitos ---------- */
const hDays = h => h.days && h.days.length ? h.days : [0, 1, 2, 3, 4, 5, 6];
function streak(h) { return streakInfo(h).n; }
function streakOld(h) {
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
  return `<section class="card"><div class="card-h"><h2>Hábitos de hoy</h2><a href="#habitos">${db.habits.length ? 'Ver todos' : 'Crear'}</a></div>${gentleHabits()}
    ${hs.length ? hChips(hs) : `<p class="empty">${db.habits.length ? 'Hoy no toca ningún hábito.' : 'Estudiar cada día, ajedrez, música, deporte… Crea tus hábitos y sigue tus rachas.'}</p>`}</section>`;
}
function hChips(hs) {
  return `<div class="hchips">${hs.map(h => { const on = (h.log || {})[T()]; return `<button class="hchip ${on ? 'on' : ''}" data-a="${(h.steps || []).length ? 'openRoutine' : 'hLog'}" data-id="${esc(h.id)}" data-d="${T()}" style="--hc:${esc(h.color || '#0f8a5f')}" aria-pressed="${!!on}">${on ? ic('check', 15) : ''}<span>${esc(h.title)}${(h.steps || []).length && !on ? ` · ${((h.steps_log || {})[T()] || []).length}/${h.steps.length}` : ''}</span><em>${streak(h) ? streak(h) + ' d' : ''}</em></button>`; }).join('')}</div>`;
}
function vHabitos() {
  const days = [...Array(14)].map((_, i) => addDays(T(), i - 13));
  return topbar('Hábitos') + `<section class="card"><div class="card-h"><h2>Tus hábitos</h2></div>
    ${db.habits.map(h => `<div class="habit"><button class="hname" data-a="editHabit" data-id="${esc(h.id)}"><i class="dot" style="background:${esc(h.color || '#0f8a5f')}"></i><b>${esc(h.title)}</b><span class="small muted">${streak(h)} días de racha${streakInfo(h).tokens ? ' · ' + streakInfo(h).tokens + (streakInfo(h).tokens === 1 ? ' comodín' : ' comodines') : ''} · ${pct30(h)} % en 30 días${hDays(h).length < 7 ? ' · ' + esc(hDays(h).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(', ')) : ''}</span></button>
      <div class="hgrid">${days.map(d => { const sch = hDays(h).includes(wd(d)); const on = (h.log || {})[d]; return `<button class="hcell ${on ? 'on' : ''} ${sch ? '' : 'off'} ${d === T() ? 'today' : ''}" data-a="hLog" data-id="${esc(h.id)}" data-d="${d}" style="--hc:${esc(h.color || '#0f8a5f')}" aria-label="${esc(fmt(d, { weekday: 'long', day: 'numeric' }))}${on ? ', hecho' : ''}" title="${esc(fmt(d, { weekday: 'short', day: 'numeric' }))}"><span>${DOW[wd(d)].charAt(0)}</span></button>`; }).join('')}</div></div>`).join('') || '<p class="empty">Aún no tienes hábitos.</p>'}
    <form class="habit-add" data-f="habitAdd"><input name="t" placeholder="Nuevo hábito: estudiar 1 h, practicar guitarra…" aria-label="Nuevo hábito"><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" checked>${DOW[d]}</label>`).join('')}</div><button class="btn pri" type="submit">Añadir</button><button type="button" class="btn" data-a="newRoutine">${ic('lista', 16)}Nueva rutina</button></form></section>`;
}
function editHabit(id) {
  const h = byId('habits', id); if (!h) return;
  openSheet(`<form data-f="habit"><h2>Hábito</h2><label class="f">Nombre<input name="title" value="${esc(h.title)}" required autofocus></label>
    <div class="f">Días<div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" ${hDays(h).includes(d) ? 'checked' : ''}>${DOW[d]}</label>`).join('')}</div></div>
    <div class="f">Color<div class="chips">${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${(h.color || '#0f8a5f') === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    <label class="f">Versión mínima <span class="small muted">(para los días malos: «leer 1 página», «5 minutos»)</span><input name="min" value="${esc(h.min || '')}"></label>
    <p class="small muted" style="margin:0">Rachas elásticas: cada 7 días hechos ganas un comodín (máximo 3) que cubre un día suelto. Nunca falles dos veces seguidas.</p>
    <label class="f">Pasos de la rutina <span class="small muted">(opcional, uno por línea: se marcan cada día y al completarlos cuenta el hábito)</span><textarea name="steps" placeholder="Hacer la cama&#10;Repasar la agenda">${esc((h.steps || []).join('\n'))}</textarea></label>
    <p class="small muted" style="margin:0">Mejor racha: ${bestStreak(h)} días · ${Object.keys(h.log || {}).length} días hechos en total.</p>
    <div class="foot"><button type="button" class="btn danger" data-a="habitDel">Eliminar</button><span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'habit', id });
}
function bestStreak(h) { const ds0 = Object.keys(h.log || {}).sort(); let best = 0, cur = 0, prev = null; for (const d of ds0) { if (prev) { let gap = addDays(prev, 1); while (gap < d && !hDays(h).includes(wd(gap))) gap = addDays(gap, 1); cur = gap === d ? cur + 1 : 1; } else cur = 1; best = Math.max(best, cur); prev = d; } return best; }

/* ---------- listas ---------- */
// tipos de lista: cada uno con su icono, su color y su forma de tratar los elementos
const LKINDS = {
  '': { n: 'Normal', e: '📝', c: '#64748b', d: 'Casillas y ya está', ph: 'Añadir…' },
  compra: { n: 'Compra', e: '🛒', c: '#0f8a5f', d: 'Cantidades («2 leche»); lo comprado baja al carro y se reutiliza', ph: 'Añadir: 2 leche, pan…' },
  check: { n: 'Checklist', e: '🧳', c: '#0e7490', d: 'Para repetir (la maleta, antes de un examen): «Empezar de nuevo» lo desmarca todo', ph: 'Añadir paso…' },
  lectura: { n: 'Lectura', e: '📚', c: '#a16207', d: 'Pendiente → leyendo → leído; pega un enlace de arXiv y lo reconoce', ph: 'Título o enlace…' },
  pelis: { n: 'Pelis y series', e: '🎬', c: '#7c3aed', d: 'Por ver → viendo → vista', ph: 'Título…' },
  regalos: { n: 'Regalos', e: '🎁', c: '#be185d', d: 'Para quién y precio («libro para mamá 20 €»)', ph: 'Idea: libro para mamá 20 €' }
};
const LST = { lectura: [['pendiente', 'Pendiente'], ['leyendo', 'Leyendo'], ['leido', 'Leído']], pelis: [['pendiente', 'Por ver'], ['leyendo', 'Viendo'], ['leido', 'Vista']] };
const LEMOJI = ['📝', '🛒', '🧳', '📚', '🎬', '📺', '🎁', '🎵', '✈️', '🍳', '🏠', '💡', '🎓', '🧪', '🏃', '❤️'];
const lk = l => LKINDS[l.kind || ''] || LKINDS[''];
const lColor = l => l.color || lk(l).c;
const lEmoji = l => l.emoji || lk(l).e;
// «2 leche», «leche x2», «500 g de harina» → cantidad aparte
function liParse(kind, v) {
  const o = {};
  if (kind === 'compra') { let m = v.match(/^(\d+(?:[.,]\d+)?\s*(?:kg|g|l|ml|uds?|paquetes?|latas?|botellas?)?)\s+(?:de\s+)?(.+)$/i); if (m) { o.q = m[1].trim(); v = m[2]; } else if ((m = v.match(/^(.+?)\s*[x×]\s*(\d+)$/i))) { o.q = m[2]; v = m[1]; } }
  if (kind === 'regalos') { let m = v.match(/\s*(\d+(?:[.,]\d+)?)\s*(?:€|eur(?:os)?)\s*/i); if (m) { o.precio = m[1].replace('.', ',') + ' €'; v = v.replace(m[0], ' ').trim(); } if ((m = v.match(/\s+para\s+(.+)$/i))) { o.para = m[1].trim(); v = v.slice(0, m.index).trim(); } }
  o.t = v.trim(); return o;
}
function liRow(l, x) {
  const st = LST[l.kind]; const sc = st && (st.find(s => s[0] === (x.st || 'pendiente')) || st[0]);
  const meta = [x.para ? 'para ' + x.para : '', x.precio || ''].filter(Boolean).join(' · ');
  return `<li class="${x.d ? 'done' : ''}"><input type="checkbox" class="lchk" data-ch="liChk" data-id="${esc(l.id)}" data-i="${esc(x.id)}" ${x.d ? 'checked' : ''} aria-label="${x.d ? 'Desmarcar' : 'Marcar'} ${esc(x.t)}">
    <button class="lit" data-a="liItem" data-id="${esc(l.id)}" data-i="${esc(x.id)}">${x.q ? `<b class="lq">${esc(x.q)}</b>` : ''}<span class="md">${MD.inline(x.t)}</span>${meta ? `<span class="lmeta">${esc(meta)}</span>` : ''}</button>
    ${sc ? `<button class="rst rst-${esc(sc[0])}" data-a="readCycle" data-id="${esc(l.id)}" data-i="${esc(x.id)}" title="Toca para cambiar">${esc(sc[1])}</button>` : ''}${x.url ? `<a class="mini" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener" aria-label="Abrir enlace">${ic('abrir', 14)}</a>` : ''}<button class="mini lx" data-a="liDel" data-id="${esc(l.id)}" data-i="${esc(x.id)}" aria-label="Quitar ${esc(x.t)}">${ic('x', 14)}</button></li>`;
}
function vListas() {
  return topbar('Listas') + `<div class="toolbar"><span class="small muted grow">La compra, la maleta, papers, pelis, regalos…</span><button class="btn sm" data-a="lsJoinA">${ic('personas', 16)}Unirme</button><button class="btn sm pri" data-a="listNew">${ic('mas1', 16)}Nueva lista</button></div>
    ${lsInvCards()}<div class="notes lists2">${db.lists.slice().sort((a, b) => !!(b.pin && b.pin.top) - !!(a.pin && a.pin.top)).map(l => {
      const all = l.items || []; const done = all.filter(x => x.d); const keep = l.kind === 'check';
      const open = keep ? all : all.filter(x => !x.d); const pct = all.length ? Math.round(100 * done.length / all.length) : 0;
      const acts = l.kind === 'compra' && done.length ? `<button class="btn sm ghost" data-a="liUncheck" data-id="${esc(l.id)}">Volver a la lista</button><button class="btn sm ghost" data-a="liClear" data-id="${esc(l.id)}">Quitar lo comprado</button>`
        : keep && done.length ? `<button class="btn sm ghost" data-a="liUncheck" data-id="${esc(l.id)}">${ic('repe', 14)}Empezar de nuevo</button>` : '';
      return `<section class="card lcard2${l.pin && l.pin.top ? ' pinned' : ''}" style="--lc:${esc(lColor(l))}"><div class="lhead"><button class="lopen" data-a="listOpen" data-id="${esc(l.id)}" aria-label="Abrir ${esc(l.name)} en grande"><span class="lemo" aria-hidden="true">${esc(lEmoji(l))}</span><div class="grow"><h2>${esc(l.name)}${l.pin && (l.pin.top || l.pin.hoy) ? ` <span class="lpinb" title="Fijada">${ic('pin', 13)}</span>` : ''}</h2><span class="small muted">${all.length ? `${done.length} de ${all.length}` : 'Vacía'}${l.kind ? ' · ' + esc(lk(l).n) : ''}${l.sh && !l.sh.gone ? ` · <span class="lsh" title="Compartida y cifrada">${ic('personas', 13)}compartida</span>` : ''}${l.sh && l.sh.err ? ` · <span class="od" title="${esc(l.sh.err)}">sin sincronizar</span>` : ''}</span></div></button><button class="mini" data-a="listOpen" data-id="${esc(l.id)}" aria-label="Abrir en grande">${ic('der', 16)}</button><button class="mini" data-a="listEdit" data-id="${esc(l.id)}" aria-label="Editar lista ${esc(l.name)}">${ic('lapiz', 15)}</button></div>
        ${all.length ? `<div class="lbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Hecho"><i style="width:${pct}%"></i></div>` : ''}
        <ul class="litems">${open.map(x => liRow(l, x)).join('')}</ul>
        <form class="ladd" data-f="liAdd" data-id="${esc(l.id)}"><span class="lplus" aria-hidden="true">${ic('mas1', 16)}</span><input name="t" placeholder="${esc(lk(l).ph)}" aria-label="Añadir a ${esc(l.name)}" enterkeyhint="done"></form>
        ${!keep && done.length ? `<details class="ldone" ${ui.open.has('ld' + l.id) ? 'open' : ''} data-lid="${esc(l.id)}"><summary>${l.kind === 'compra' ? 'En el carro' : done.length === 1 ? '1 hecha' : done.length + ' hechas'}${l.kind === 'compra' ? ' · ' + done.length : ''}</summary><ul class="litems">${done.map(x => liRow(l, x)).join('')}</ul></details>` : ''}
        ${acts ? `<div class="lacts">${acts}</div>` : ''}</section>`; }).join('') || '<p class="empty">Crea tu primera lista: la compra, la maleta, pelis para ver juntos…</p>'}</div>`;
}
// añadir uno o varios (una línea = un elemento; pegar una lista entera también vale)
function liAddLines(l, raw) {
  const lines = String(raw).split(/\r?\n/).map(x => x.replace(/^\s*(?:[-*•·]|\d+[.)]|\[ ?\])\s+/, '').trim()).filter(Boolean);
  for (const v of lines) { const url = (v.match(/https?:\/\/\S+/) || [])[0]; const arx = url && url.match(/arxiv\.org\/(?:abs|pdf)\/([\w.\/-]+?)(?:v\d+)?(?:\.pdf)?$/i); const t = (url ? v.replace(url, '').trim() : v) || (arx ? 'arXiv:' + arx[1] : host(url));
    l.items = (l.items || []).concat([Object.assign({ id: uid(), d: false }, liParse(l.kind, t), url ? { url } : {}, LST[l.kind] ? { st: 'pendiente' } : {})]); }
  if (lines.length > 1) toast(`Añadidos ${lines.length} a «${l.name}»`);
}
// Lista en grande: a pantalla completa, con la caja de añadir abajo y siempre a mano
function listFullHtml(l) {
  const all = l.items || []; const done = all.filter(x => x.d); const keep = l.kind === 'check'; const open = keep ? all : all.filter(x => !x.d);
  const pct = all.length ? Math.round(100 * done.length / all.length) : 0; const pin = l.pin || {};
  const acts = l.kind === 'compra' && done.length ? `<button class="btn sm ghost" data-a="liUncheck" data-id="${esc(l.id)}">Volver a la lista</button><button class="btn sm ghost" data-a="liClear" data-id="${esc(l.id)}">Quitar lo comprado</button>`
    : keep && done.length ? `<button class="btn sm ghost" data-a="liUncheck" data-id="${esc(l.id)}">${ic('repe', 14)}Empezar de nuevo</button>` : '';
  return `<div class="lfwrap" style="--lc:${esc(lColor(l))}">
    <div class="lfhead"><button class="iconbtn" data-a="close" aria-label="Cerrar">${ic('izq')}</button><span class="lemo" aria-hidden="true">${esc(lEmoji(l))}</span><div class="grow"><h2>${esc(l.name)}</h2><span class="small muted">${all.length ? `${done.length} de ${all.length}` : 'Vacía'}${l.kind ? ' · ' + esc(lk(l).n) : ''}${l.sh && !l.sh.gone ? ' · compartida' : ''}</span></div>
      <details class="lfpin"><summary class="iconbtn ${pin.hoy || pin.top ? 'on' : ''}" aria-label="Fijar">${ic('pin')}</summary><div class="lfpinm"><b class="small">Fijar en…</b>
        <label class="srow check"><input type="checkbox" data-ch="lPin" data-id="${esc(l.id)}" data-k="hoy" ${pin.hoy ? 'checked' : ''}><span class="grow">Hoy <span class="small muted">(arriba, con su casilla de añadir)</span></span></label>
        <label class="srow check"><input type="checkbox" data-ch="lPin" data-id="${esc(l.id)}" data-k="top" ${pin.top ? 'checked' : ''}><span class="grow">Arriba en Listas</span></label></div></details>
      ${l.sh && !l.sh.gone ? '' : `<button class="iconbtn" data-a="lsShareQuick" data-id="${esc(l.id)}" aria-label="Compartir con mi pareja" title="Compartir con mi pareja">${ic('personas')}</button>`}<button class="iconbtn" data-a="listEditFull" data-id="${esc(l.id)}" aria-label="Editar lista">${ic('lapiz')}</button></div>
    ${all.length ? `<div class="lbar"><i style="width:${pct}%"></i></div>` : ''}
    <div class="lfbody">${open.length ? `<ul class="litems lbig">${open.map(x => liRow(l, x)).join('')}</ul>` : `<p class="empty">${all.length ? 'Todo hecho. 🎉' : 'Vacía: escribe abajo. Puedes pegar varias cosas a la vez, una por línea.'}</p>`}
      ${!keep && done.length ? `<details class="ldone" ${ui.open.has('ld' + l.id) ? 'open' : ''} data-lid="${esc(l.id)}"><summary>${l.kind === 'compra' ? 'En el carro · ' + done.length : done.length === 1 ? '1 hecha' : done.length + ' hechas'}</summary><ul class="litems lbig">${done.map(x => liRow(l, x)).join('')}</ul></details>` : ''}
      ${acts ? `<div class="lacts">${acts}</div>` : ''}</div>
    <form class="ladd lfadd" data-f="liAdd" data-id="${esc(l.id)}"><textarea name="t" rows="1" placeholder="${esc(lk(l).ph)}" aria-label="Añadir a ${esc(l.name)}" enterkeyhint="send" autofocus></textarea><button class="btn pri sm" type="submit" aria-label="Añadir">${ic('mas1', 18)}</button></form></div>`;
}
function listOpen(id) {
  const l = byId('lists', id); if (!l) return;
  openSheet(listFullHtml(l), { kind: 'listFull', id }); sheet.classList.add('lfull');
  if (l.sh && !l.sh.gone && typeof lsSync === 'function') lsSync(l).then(ch => { if (ch) { save(); render(); } }).catch(() => {});
}
function lfRefresh() {
  if (!sheetCtx || sheetCtx.kind !== 'listFull' || sheet.hidden) return; const l = byId('lists', sheetCtx.id); if (!l) { closeSheet(); return; }
  const ta = panel.querySelector('.lfadd textarea'); const val = ta ? ta.value : ''; const foc = document.activeElement === ta;
  const body = panel.querySelector('.lfbody'); const sc = body ? body.scrollTop : 0; const pinOpen = !!panel.querySelector('.lfpin[open]');
  panel.innerHTML = listFullHtml(l);
  const ta2 = panel.querySelector('.lfadd textarea'); if (ta2) { ta2.value = val; if (val) { ta2.style.height = 'auto'; ta2.style.height = Math.min(ta2.scrollHeight, 160) + 'px'; } if (foc) ta2.focus(); }
  const b2 = panel.querySelector('.lfbody'); if (b2) b2.scrollTop = sc; if (pinOpen) { const d = panel.querySelector('.lfpin'); if (d) d.open = true; }
}
// Listas fijadas en Hoy: compactas, con lo pendiente y su casilla de añadir
function hoyPinned() {
  const ls = db.lists.filter(l => l.pin && l.pin.hoy); if (!ls.length) return '';
  return `<div class="hoypins">${ls.map(l => { const all = l.items || []; const open = l.kind === 'check' ? all.filter(x => !x.d) : all.filter(x => !x.d); const show = open.slice(0, 6);
    return `<section class="card lcard2 lpinned" style="--lc:${esc(lColor(l))}"><div class="lhead"><button class="lopen" data-a="listOpen" data-id="${esc(l.id)}"><span class="lemo" aria-hidden="true">${esc(lEmoji(l))}</span><div class="grow"><h2>${esc(l.name)}</h2><span class="small muted">${open.length ? open.length + ' pendiente' + (open.length === 1 ? '' : 's') : 'Todo hecho'}</span></div></button><button class="mini" data-a="listOpen" data-id="${esc(l.id)}" aria-label="Abrir en grande">${ic('der', 16)}</button></div>
      ${show.length ? `<ul class="litems">${show.map(x => liRow(l, x)).join('')}</ul>` : ''}${open.length > show.length ? `<button class="lmore small" data-a="listOpen" data-id="${esc(l.id)}">y ${open.length - show.length} más ›</button>` : ''}
      <form class="ladd" data-f="liAdd" data-id="${esc(l.id)}"><span class="lplus" aria-hidden="true">${ic('mas1', 16)}</span><input name="t" placeholder="${esc(lk(l).ph)}" aria-label="Añadir a ${esc(l.name)}" enterkeyhint="done"></form></section>`; }).join('')}</div>`;
}
function editList(id) {
  const l = id ? byId('lists', id) : { name: '', kind: '' };
  const kind = l.kind || '';
  openSheet(`<form data-f="listEdit"><h2>${id ? 'Lista' : 'Nueva lista'}</h2><label class="f">Nombre<input name="name" value="${esc(l.name)}" required autofocus placeholder="La compra"></label>
    <div class="f">Tipo<div class="lkinds">${Object.entries(LKINDS).map(([k, x]) => `<label class="lkind"><input type="radio" name="kind" value="${k}" ${k === kind ? 'checked' : ''}><span class="lemo" style="--lc:${x.c}">${x.e}</span><span><b>${esc(x.n)}</b><span class="small muted">${esc(x.d)}</span></span></label>`).join('')}</div></div>
    <div class="f">Icono <span class="small muted">(si no eliges, el del tipo)</span><div class="chips lemojis"><label class="chip"><input type="radio" name="emoji" value="" ${!l.emoji ? 'checked' : ''}>Del tipo</label>${LEMOJI.map(e => `<label class="chip"><input type="radio" name="emoji" value="${e}" ${l.emoji === e ? 'checked' : ''}>${e}</label>`).join('')}</div></div>
    <div class="f">Color<div class="chips"><label class="swatch swauto" title="El del tipo"><input type="radio" name="color" value="" ${!l.color ? 'checked' : ''} aria-label="Color del tipo"></label>${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${l.color === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    ${id ? `<div class="f">Fijar<label class="srow check"><input type="checkbox" name="pinHoy" ${l.pin && l.pin.hoy ? 'checked' : ''}><span class="grow">En Hoy</span></label><label class="srow check"><input type="checkbox" name="pinTop" ${l.pin && l.pin.top ? 'checked' : ''}><span class="grow">Arriba en Listas</span></label></div>` : ''}
    ${id ? `<div class="f">Compartir${l.sh && !l.sh.gone ? `<p class="small muted" style="margin:0">${l.sh.via === 'cal' ? `Compartida a través de «${esc(lsCalName(l.sh.cal))}». ${l.sh.own ? 'La compartes tú.' : 'Te la ha compartido tu pareja.'} Lo que cambie uno le llega al otro.` : l.sh.own ? 'La compartes tú, cifrada a través de tu servicio de avisos.' : 'Te la han compartido. Lo que cambies le llega a la otra persona.'}</p><div class="row" style="gap:8px">${l.sh.own && l.sh.via !== 'cal' ? '<button type="button" class="btn sm" data-a="lsInviteA">Enviar la invitación otra vez</button>' : ''}<button type="button" class="btn sm ghost danger" data-a="lsStopA">${l.sh.own ? 'Dejar de compartir' : 'Salir de la lista'}</button></div>`
      : `<p class="small muted" style="margin:0">${lsCalOk() ? `Se comparte a través de «${esc(lsCalName(pj().sharedCal))}», vuestro calendario compartido: a tu pareja le aparece sola en su Centralita para aceptarla, y los dos podréis apuntar y tachar.` : 'Tu pareja la verá en su Centralita y los dos podréis apuntar y tachar. Para hacerlo sin códigos, elige vuestro calendario compartido en Ajustes → Cuentas.'}</p><div><button type="button" class="btn sm" data-a="lsStartA">${ic('personas', 15)}Compartir con mi pareja</button></div>`}</div>` : ''}
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="listDel">Eliminar lista</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'list', id });
}
document.addEventListener('click', ev => { const d = document.querySelector('#panel .lfpin[open]'); if (d && !d.contains(ev.target)) d.open = false; }, true);
// con el teclado abierto, la lista en grande se ajusta al hueco que queda (la caja de añadir no se queda debajo del teclado)
if (window.visualViewport) { const vvSet = () => { const h = Math.round(visualViewport.height); document.documentElement.style.setProperty('--vvh', h + 'px'); if (sheet && sheet.classList.contains('lfull')) { const f = panel.querySelector('.lfadd textarea'); if (f && document.activeElement === f) { const b = panel.querySelector('.lfbody'); if (b) b.scrollTop = b.scrollHeight; } } };
  visualViewport.addEventListener('resize', vvSet); vvSet(); }
// en la lista en grande: Intro añade (Mayúsculas+Intro hace otra línea) y la caja crece con lo que escribes
document.addEventListener('keydown', ev => { const t = ev.target; if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && t && t.matches && t.matches('.lfadd textarea')) { ev.preventDefault(); if (t.value.trim()) t.form.requestSubmit(); } }, true);
document.addEventListener('input', ev => { const t = ev.target; if (t && t.matches && t.matches('.lfadd textarea')) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 160) + 'px'; } }, true);
// recordar si «N hechas» está abierto al volver a pintar
document.addEventListener('toggle', ev => { const d = ev.target; if (d && d.classList && d.classList.contains('ldone')) { if (d.open) ui.open.add('ld' + d.dataset.lid); else ui.open.delete('ld' + d.dataset.lid); } }, true);
function editLiItem(lid, iid) {
  const l = byId('lists', lid); const x = l && (l.items || []).find(y => y.id === iid); if (!x) return;
  openSheet(`<form data-f="liItem"><h2>${esc(lEmoji(l))} ${esc(l.name)}</h2><label class="f">Qué<input class="big" name="t" value="${esc(x.t)}" required autofocus></label>
    ${l.kind === 'compra' ? `<label class="f">Cantidad<input name="q" value="${esc(x.q || '')}" placeholder="2, 500 g, 1 paquete…"></label>` : ''}
    ${l.kind === 'regalos' ? `<div class="row"><label class="f">Para<input name="para" value="${esc(x.para || '')}"></label><label class="f">Precio<input name="precio" value="${esc(x.precio || '')}" placeholder="20 €"></label></div>` : ''}
    <label class="f">Enlace <span class="small muted">(opcional)</span><input name="url" type="url" value="${esc(x.url || '')}" placeholder="https://…"></label>
    <label class="f">Mover a<select name="to">${db.lists.map(o => `<option value="${esc(o.id)}" ${o.id === l.id ? 'selected' : ''}>${esc(lEmoji(o) + ' ' + o.name)}</option>`).join('')}</select></label>
    <div class="foot"><button type="button" class="btn danger" data-a="liItemDel">Quitar</button><span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'liItem', id: lid, i: iid });
}

/* ---------- listas compartidas (cifradas, a través del Worker de quien la comparte) ---------- */
// La lista viaja cifrada con una clave que solo está en la invitación: el Worker guarda un bloque que no puede leer.
// Cada uno guarda su copia; al sincronizar se mezclan elemento a elemento (gana el cambio más reciente) y lo borrado deja una marca.
const LSP = 'centralita-lista:';
function lsShared() { return db.lists.filter(l => l.sh && !l.sh.gone); }
function lsStrip(x) { return JSON.stringify(Object.assign({}, x, { u: undefined })); }
function lsMeta(l) { return JSON.stringify({ name: l.name, kind: l.kind || '', emoji: l.emoji || '', color: l.color || '' }); }
function lsDirty(l) { const b = l.sh.base || {}; const it = l.items || []; return lsMeta(l) !== l.sh.bm || it.length !== Object.keys(b).length || it.some(x => b[x.id] !== lsStrip(x)); }
async function lsCrypt(k) { return crypto.subtle.importKey('raw', unb64(k), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function lsSeal(k, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await lsCrypt(k), new TextEncoder().encode(JSON.stringify(obj)))); return b64(iv) + '.' + b64(ct); }
async function lsOpen(k, t) { const [iv, ct] = String(t).split('.'); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await lsCrypt(k), unb64(ct)))); }
const lsUrl = sh => sh.w + '/list/' + sh.id + '?s=' + sh.s;
async function lsFetch(sh, opt) { const r = await fetch(lsUrl(sh), Object.assign({ cache: 'no-store' }, opt || {})); let j = {}; try { j = await r.json(); } catch (e) { /* sin cuerpo */ } return { st: r.status, j }; }
// transporte: por el calendario compartido («Diario») o por el Worker (invitación con código)
const LSCH = 1000;
async function lsGet(sh) {
  if (sh.via === 'cal') {
    if (!sh.gid) return { st: 404 };
    try { const e = await calApi(sh.src).lget(sh.cal, sh.gid); if (!e) return { st: 404 }; const n = +e.sh.cln || 0; let txt = ''; for (let i = 0; i < n; i++) txt += e.sh['cl' + i] || '';
      return { st: 200, ver: e.etag, R: txt ? JSON.parse(txt) : null }; }
    catch (er) { if (er.code === 404 || er.code === 410) return { st: 404 }; throw new Error(er.code === 'auth' ? 'Vuelve a conectar Google' : er.code === 'offline' ? 'Sin conexión' : (er.msg || 'Google respondió ' + er.code)); }
  }
  const res = await lsFetch(sh);
  if (res.st === 200) return { st: 200, ver: res.j.ver, R: res.j.ct ? await lsOpen(sh.k, res.j.ct) : null };
  if (res.st === 404) return { st: 404 }; throw new Error(res.j.error || 'El servicio de avisos respondió ' + res.st);
}
async function lsPut(sh, ver, merged, l) {
  if (sh.via === 'cal') {
    const txt = JSON.stringify(merged); const n = Math.ceil(txt.length / LSCH); if (n > 60) throw new Error('La lista es demasiado larga para compartirla por el calendario');
    const props = { clapp: '1', clid: sh.id, cln: String(n) }; for (let i = 0; i < n; i++) props['cl' + i] = txt.slice(i * LSCH, (i + 1) * LSCH);
    try { const r = await calApi(sh.src).lput(sh.cal, sh.gid || null, props, sh.gid ? ver : null, `${lEmoji(l)} ${l.name} · lista de la Centralita`); sh.gid = r.gid; return { st: 200, ver: r.etag }; }
    catch (er) { if (er.code === 412) return { st: 409 }; if (er.code === 404 || er.code === 410) return { st: 404 }; throw new Error(er.code === 'auth' ? 'Vuelve a conectar Google' : (er.msg || 'Google respondió ' + er.code)); }
  }
  const put = await lsFetch(sh, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ver, ct: await lsSeal(sh.k, merged) }) });
  if (put.st === 409) return { st: 409, cur: { st: put.j.ct ? 200 : 404, ver: put.j.ver, R: put.j.ct ? await lsOpen(sh.k, put.j.ct) : null } };
  if (put.st !== 200) throw new Error(put.j.error || 'No se pudo guardar (' + put.st + ')'); return { st: 200, ver: put.j.ver };
}
const lsBusy = new Map();
function lsSync(l) {
  if (!l || !l.sh || l.sh.gone) return Promise.resolve(false);
  if (lsBusy.has(l.sh.id)) { lsBusy.get(l.sh.id).again = true; return lsBusy.get(l.sh.id).p; }
  const o = { again: false }; o.p = (async () => { let ch = false; try { do { o.again = false; ch = (await lsSync0(l)) || ch; } while (o.again); } finally { lsBusy.delete(l.sh.id); } return ch; })();
  lsBusy.set(l.sh.id, o); return o.p;
}
async function lsSync0(l) {
  const sh = l.sh; const now = Date.now(); const base = sh.base || {}; const tomb = Object.assign({}, sh.tomb || {});
  // 1) lo que ha cambiado aquí desde la última vez se marca con la hora de ahora
  const items = (l.items || []).map(x => base[x.id] === lsStrip(x) ? x : Object.assign({}, x, { u: now }));
  const here = new Set(items.map(x => x.id)); for (const id of Object.keys(base)) if (!here.has(id)) tomb[id] = Math.max(tomb[id] || 0, now);
  let mu = sh.mu || 0; if (lsMeta(l) !== sh.bm) mu = now;
  const mine = { meta: JSON.parse(lsMeta(l)), mu, items, tomb };
  let res = await lsGet(sh);
  if (res.st === 404 && (!sh.own || (sh.via === 'cal' && sh.gid))) { sh.gone = true; toast(`«${l.name}» ya no está compartida: te queda tu copia`); return true; }
  for (let tries = 0; tries < 4; tries++) {
    const ver = res.st === 200 ? res.ver : 0;
    const R = res.st === 200 && res.R ? res.R : { meta: mine.meta, mu: 0, items: [], tomb: {} };
    // 2) mezcla: por elemento gana la versión más reciente; una marca de borrado gana a lo anterior a ella
    const T2 = Object.assign({}, R.tomb || {}); for (const [id, t] of Object.entries(mine.tomb)) T2[id] = Math.max(T2[id] || 0, t);
    const rm = new Map((R.items || []).map(x => [x.id, x])); const out = [];
    for (const x of mine.items) { const y = rm.get(x.id); const w = y && (y.u || 0) > (x.u || 0) ? y : x; if (!(T2[x.id] && T2[x.id] >= (w.u || 0))) out.push(w); rm.delete(x.id); }
    for (const y of rm.values()) if (!(T2[y.id] && T2[y.id] >= (y.u || 0))) out.push(y);
    const cut = now - 60 * 864e5; for (const id of Object.keys(T2)) if (T2[id] < cut) delete T2[id];
    const useR = (R.mu || 0) > mine.mu; const meta = useR ? R.meta : mine.meta; const mu2 = Math.max(R.mu || 0, mine.mu);
    const merged = { meta, mu: mu2, items: out, tomb: T2 };
    const same = JSON.stringify({ m: R.meta, mu: R.mu || 0, i: R.items || [], t: R.tomb || {} }) === JSON.stringify({ m: meta, mu: mu2, i: out, t: T2 });
    if (!same || res.st === 404) {
      const put = await lsPut(sh, ver, merged, Object.assign({}, l, { name: meta.name || l.name, emoji: meta.emoji, kind: meta.kind }));
      if (put.st === 409) { res = put.cur || await lsGet(sh); continue; }
      if (put.st === 404) { sh.gone = true; toast(`«${l.name}» ya no está compartida: te queda tu copia`); return true; }
      sh.ver = put.ver;
    } else sh.ver = ver;
    // 3) se aplica aquí y se recuerda cómo quedó, para saber qué cambias después
    const before = JSON.stringify([l.items, lsMeta(l)]);
    l.items = out; Object.assign(l, { name: meta.name || l.name, kind: meta.kind || '', emoji: meta.emoji || '', color: meta.color || '' });
    if (!l.emoji) delete l.emoji; if (!l.color) delete l.color;
    sh.base = Object.fromEntries(out.map(x => [x.id, lsStrip(x)])); sh.bm = lsMeta(l); sh.mu = mu2; sh.tomb = T2; sh.at = now; delete sh.err;
    return before !== JSON.stringify([l.items, lsMeta(l)]);
  }
  throw new Error('La otra persona está cambiando la lista; prueba en un momento');
}
// invitaciones: listas que tu pareja ha puesto en el calendario compartido y aún no tienes
let lsScanAt = 0;
async function lsScan(force) {
  if (!lsCalOk() || (!force && Date.now() - lsScanAt < 3 * 60000)) return; lsScanAt = Date.now();
  let evs; try { evs = await calApi('g').lists(pj().sharedCal); } catch (e) { return; }
  const have = new Set(db.lists.filter(l => l.sh).map(l => l.sh.id)); const hide = db.settings.lsHide || []; const me = (gs().email || '').toLowerCase();
  const inv = [];
  for (const e of evs) { const id = e.sh.clid; if (!id || have.has(id) || hide.includes(id) || (e.creator && e.creator.toLowerCase() === me)) continue;
    let R = {}; try { const n = +e.sh.cln || 0; let t = ''; for (let i = 0; i < n; i++) t += e.sh['cl' + i] || ''; R = JSON.parse(t); } catch (er) { /* a medias */ }
    const m = R.meta || {}; inv.push({ gid: e.gid, id, name: m.name || 'Lista', emoji: m.emoji || '', kind: m.kind || '', color: m.color || '', n: (R.items || []).filter(x => !x.d).length }); }
  const old = new Set((ui.lsInv || []).map(x => x.id)); const fresh = inv.filter(x => !old.has(x.id));
  ui.lsInv = inv; if (fresh.length) { toast(fresh.length === 1 ? `Tu pareja te ha compartido «${fresh[0].name}»` : `Tu pareja te ha compartido ${fresh.length} listas`, 'Ver', () => { location.hash = '#listas'; }); render(); }
}
async function lsAccept(id) {
  const v = (ui.lsInv || []).find(x => x.id === id); if (!v) return;
  const l = { id: uid(), name: v.name, kind: v.kind, items: [], sh: { via: 'cal', src: 'g', cal: pj().sharedCal, gid: v.gid, id: v.id, own: false, ver: 0, base: {}, bm: '' } };
  if (v.emoji) l.emoji = v.emoji; if (v.color) l.color = v.color; l.sh.bm = lsMeta(l);
  try { await lsSync(l); } catch (e) { toast('No se pudo abrir: ' + e.message); return; }
  if (l.sh.gone) { ui.lsInv = ui.lsInv.filter(x => x !== v); render(); return; }
  db.lists.push(l); ui.lsInv = ui.lsInv.filter(x => x !== v); commit(); toast(`Ya tienes «${l.name}»`);
}
function lsInvCards() {
  return (ui.lsInv || []).map(v => `<section class="card lsinv" style="--lc:${esc(v.color || (LKINDS[v.kind] || LKINDS['']).c)}"><span class="lemo" aria-hidden="true">${esc(v.emoji || (LKINDS[v.kind] || LKINDS['']).e)}</span><div class="grow"><b>Tu pareja te comparte «${esc(v.name)}»</b><span class="small muted">${v.n ? v.n + ' pendiente' + (v.n === 1 ? '' : 's') + ' · ' : ''}a través de «${esc(lsCalName(pj().sharedCal))}»</span></div><div class="lsinvb"><button class="btn sm" data-a="lsNo" data-id="${esc(v.id)}">No, gracias</button><button class="btn sm pri" data-a="lsYes" data-id="${esc(v.id)}">${ic('mas1', 15)}Añadir a mis listas</button></div></section>`).join('');
}
let lsTimer = null;
function lsSoon(ms = 700) { clearTimeout(lsTimer); lsTimer = setTimeout(lsAll, ms); }
async function lsAll(force) {
  const ls = lsShared().filter(l => force || lsDirty(l) || Date.now() - (l.sh.at || 0) > 25000); if (!ls.length || !navigator.onLine) return;
  let ch = false;
  for (const l of ls) { try { ch = (await lsSync(l)) || ch; } catch (e) { if (l.sh.err !== e.message) { l.sh.err = e.message; ch = true; } } }
  if (ch) { save(); render(); } else if (ls.length) save();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (lsShared().length) lsSoon(300); lsScan(); });
setInterval(() => { if (document.hidden || !['listas', 'hoy'].includes(ui.view)) return; if (lsShared().length) lsAll(); lsScan(); }, 30000);
setTimeout(() => { if (lsShared().length) lsAll(true); lsScan(true); }, 2500);
const lsCode = l => LSP + b64(new TextEncoder().encode(JSON.stringify({ w: l.sh.w, id: l.sh.id, s: l.sh.s, k: l.sh.k, n: l.name }))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function lsParse(txt) {
  const m = String(txt || '').match(/centralita-lista:([A-Za-z0-9_-]{40,})/); if (!m) return null;
  try { let t = m[1].replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; const o = JSON.parse(new TextDecoder().decode(unb64(t))); return o.w && o.id && o.s && o.k ? o : null; } catch (e) { return null; }
}
const lsCalOk = () => !!(pj().sharedCal && gOnline());
const lsCalName = cal => ((gs().cals || []).find(c => c.id === cal) || {}).name || 'vuestro calendario compartido';
async function lsStart(l) {
  if (lsCalOk()) {
    l.sh = { via: 'cal', src: 'g', cal: pj().sharedCal, gid: '', id: uid() + uid(), own: true, ver: 0, base: {}, bm: '' };
    try { await lsSync(l); } catch (e) { delete l.sh; toast('No se pudo compartir: ' + e.message); return; }
    commit(); toast(`Compartida en «${lsCalName(l.sh.cal)}»: a tu pareja le aparecerá en su Centralita para aceptarla`); return;
  }
  const base = pushBase(); const tok = pushCfg().token;
  if (!base || !tok) { toast('Para compartir, elige vuestro calendario compartido en Ajustes → Cuentas (o configura el servicio de avisos)'); return; }
  const id = uid() + uid(); let r;
  try { r = await fetch(base + '/list/' + id, { method: 'POST', headers: { Authorization: 'Bearer ' + tok } }); } catch (e) { toast('No se pudo conectar con tu servicio de avisos'); return; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.s) { toast(r.status === 404 ? 'Actualiza el código de tu Worker (versión 6.29) para compartir listas' : (j.error || 'Error ' + r.status)); return; }
  l.sh = { w: base, id, s: j.s, k: b64(crypto.getRandomValues(new Uint8Array(32))), own: true, ver: 0, base: {}, bm: '' };
  try { await lsSync(l); } catch (e) { delete l.sh; toast('No se pudo compartir: ' + e.message); return; }
  commit(); lsInvite(l);
}
function lsInvite(l) {
  const code = lsCode(l);
  const msg = `Te comparto la lista «${l.name}» de Centralita.\nÁbrela en Centralita → Listas → «Unirme» y pega esto:\n\n${code}`;
  openSheet(`<h2>${esc(lEmoji(l))} Invitar a «${esc(l.name)}»</h2>
    <p class="small muted" style="margin:0">Mándaselo a tu pareja por WhatsApp. En su Centralita: Listas → «Unirme» y pegar. Lo que apunte cualquiera de los dos le sale al otro en unos segundos.</p>
    <textarea class="lscode" readonly aria-label="Invitación">${esc(msg)}</textarea>
    <p class="small muted" style="margin:0">La invitación lleva la clave de la lista: quien la tenga puede verla y cambiarla. No la pegues en sitios públicos.</p>
    <div class="foot"><span class="grow"></span>${navigator.share ? '<button class="btn" data-a="lsShareMsg">Compartir…</button>' : ''}<button class="btn pri" data-a="lsCopyMsg">Copiar</button></div>`, { kind: 'lsInvite', msg });
}
function lsJoinSheet(pre) {
  openSheet(`<form data-f="lsJoin"><h2>Unirme a una lista compartida</h2>
    <p class="small muted" style="margin:0">Pega aquí la invitación que te han mandado (empieza por «${LSP}»).</p>
    <label class="f">Invitación<textarea name="code" rows="4" required placeholder="${LSP}…">${esc(pre || '')}</textarea></label>
    <div class="foot">${navigator.clipboard && navigator.clipboard.readText ? '<button type="button" class="btn" data-a="lsPaste">Pegar</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Unirme</button></div></form>`, { kind: 'lsJoin' });
}
async function lsJoin(code) {
  const o = lsParse(code); if (!o) { toast('Eso no parece una invitación de lista'); return; }
  if (db.lists.some(l => l.sh && l.sh.id === o.id && !l.sh.gone)) { closeSheet(); location.hash = '#listas'; toast('Ya tienes esa lista'); return; }
  const l = { id: uid(), name: o.n || 'Lista compartida', items: [], sh: { w: String(o.w).replace(/\/+$/, ''), id: o.id, s: o.s, k: o.k, own: false, ver: 0, base: {}, bm: '' } };
  l.sh.bm = lsMeta(l); // al unirse, el nombre y el tipo los pone quien la comparte
  try { await lsSync(l); } catch (e) { toast('No se pudo abrir: ' + e.message); return; }
  if (l.sh.gone) return;
  db.lists.push(l); closeSheet(); commit(); location.hash = '#listas'; toast(`Ya tienes «${l.name}»`);
}
async function lsStop(l) {
  if (!l.sh) return; const sh = l.sh;
  if (sh.own) { try { if (sh.via === 'cal') { if (sh.gid) await calApi(sh.src).remove(sh.cal, sh.gid); } else await lsFetch(sh, { method: 'DELETE' }); } catch (e) { /* caduca sola */ } }
  if (!sh.own && sh.via === 'cal') { db.settings.lsHide = (db.settings.lsHide || []).concat([sh.id]); }
  delete l.sh; commit(); toast(sh.own ? 'Ya no está compartida: tu pareja se queda con su copia' : 'Has salido: te quedas con tu copia');
}

/* ---------- tablero (kanban) ---------- */
function kanban(pid) {
  const ts = db.tasks.filter(t => t.project === pid);
  const lim = addDays(T(), -14);
  const cols = [['todo', 'Por hacer', ts.filter(t => !t.done && t.status !== 'doing').sort(taskSort)], ['doing', 'En curso', ts.filter(t => !t.done && t.status === 'doing').sort(taskSort)], ['done', 'Hecho', ts.filter(t => t.done && (!t.doneAt || t.doneAt >= lim))]];
  return `<div class="kanban">${cols.map(([k, n, xs], ci) => `<div class="kcol" data-kdrop="${k}"><div class="khead"><b>${n}</b><span class="small muted">${xs.length}</span></div>
    ${xs.map(t => `<div class="kcard ${t.done ? 'done' : ''}" draggable="true" data-kdrag="${esc(t.id)}"><span class="grip" aria-hidden="true">${ic('grip', 16)}</span><button class="tt" data-a="editTask" data-id="${esc(t.id)}" style="padding:0"><b>${md1(t.title)}</b>${t.due ? `<span class="meta"><span class="${t.due < T() && !t.done ? 'od' : ''}">vence ${esc(dueLabel(t.due))}</span></span>` : ''}</button>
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
  // si este dispositivo recibe los avisos del Worker (y funcionan), esos ya llevan sus botones: no se duplican aquí
  const ps = pushSub() && pushStat(); if (ps && ps.ok && ps.multi !== undefined && Date.now() - ps.t < 6 * 3600e3) return;
  const now = Date.now();
  for (const d of [T(), addDays(T(), 1)]) for (const it of agendaOn(d)) {
    if (!it.start || it.done) continue; if (it.ics && !(icsSub(String(it.src).slice(4)) || {}).notify) continue; const m = remOf(it); if (m < 0) continue;
    const at = fromDs(d).getTime() + toMin(it.start) * 60000 - m * 60000; const k = d + it.id + '|' + m;
    if (now >= at && now - at < 15 * 60000 && !notified.has(k)) { notified.add(k); notify(it.title, `${m ? 'A las' : 'Ahora, a las'} ${it.start}${d !== T() ? ' (mañana)' : ''}${it.sub ? ' · ' + it.sub : ''}`, 'ag-' + it.id, '#hoy', { kind: it.k === 'task' ? 'task' : 'event', id: it.id }); }
  }
}, 30000);

/* ---------- banners de Hoy ---------- */
function hoyBanners() {
  const out = [], rit = []; const h = new Date().getHours();
  // los rituales (planificar, cerrar, revisión…) no se apilan: sale el primero entero y el resto como atajos en una línea
  const R = (html, key, label) => rit.push({ html: html.replace('class="banner"', 'class="banner rit"'), key, label });
  const ps = pushSub() && pushStat(); if (ps && !ps.ok) out.push(`<div class="banner warn"><span class="grow"><b>Los avisos con la app cerrada no están funcionando</b> <span class="muted">· ${esc(ps.err)}</span></span><button class="btn sm pri" data-a="pushCheck">Comprobar</button></div>`);
  out.push(...classBanners());
  if (db.settings.lastPlan !== T() && h >= 5 && h < 16) R(`<div class="banner"><span class="grow"><b>Planifica tu día</b> <span class="muted">· 2 minutos: lo atrasado, qué haces hoy y cuándo.</span></span><button class="btn sm pri" data-a="plan">Empezar</button><button class="mini" data-a="planSkip" aria-label="Hoy no">${ic('x', 14)}</button></div>`, 'plan', 'Planifica tu día');
  if (db.settings.lastClose !== T() && h >= 19) R(`<div class="banner"><span class="grow"><b>Cierra tu jornada</b> <span class="muted">· recoloca lo pendiente y elige con qué empiezas mañana.</span></span><button class="btn sm pri" data-a="closeDay">Cerrar el día</button><button class="mini" data-a="closeSkip" aria-label="Hoy no">${ic('x', 14)}</button></div>`, 'closeDay', 'Cerrar el día');
  for (const { it, p, mins } of briefs().slice(0, 1)) { const c = personCtx(p); const asks = (p.ask || []).filter(a => !a.d).length; out.push(`<div class="banner brief"><span class="grow"><b>${mins > 0 ? 'En ' + mins + ' min' : 'Ahora'}: ${esc(it.title)}</b> <span class="muted">· ${[asks ? asks + (asks === 1 ? ' cosa' : ' cosas') + ' para preguntarle' : '', c.tasks.length ? c.tasks.length + (c.tasks.length === 1 ? ' pendiente' : ' pendientes') + ' con ' + esc(p.name.split(' ')[0]) : ''].filter(Boolean).join(' · ') || 'repasa su ficha'}</span></span><button class="btn sm pri" data-a="openPerson" data-id="${esc(p.id)}">Ver ficha</button></div>`); }
  if (db.settings.lastClose === T() && h >= 19) R(`<div class="banner"><span class="grow"><b>Mañana, en un vistazo</b> <span class="muted">· tu día en tarjetas, 20 segundos.</span></span><button class="btn sm pri" data-a="stories">Ver mañana</button></div>`, 'stories', 'Ver mañana');
  const fr = db.settings.lastFresh !== T() ? freshReason() : ''; if (fr) R(`<div class="banner"><span class="grow"><b>Nuevo comienzo</b> <span class="muted">· ${esc(fr)}: buen momento para elegir una meta y soltar lo que sobra.</span></span><button class="btn sm pri" data-a="fresh">Empezar</button><button class="mini" data-a="freshSkip" aria-label="Ahora no">${ic('x', 14)}</button></div>`, 'fresh', 'Nuevo comienzo');
  const due = db.settings.pplSkip !== T() ? db.people.filter(followDue) : []; if (due.length) R(`<div class="banner"><span class="grow"><b>Hace tiempo que no hablas con ${esc(due[0].name)}</b>${due.length > 1 ? ` <span class="muted">y ${due.length - 1} más</span>` : ''} <span class="muted">· un correo corto mantiene viva la relación.</span></span><button class="btn sm pri" data-a="openPerson" data-id="${esc(due[0].id)}">Ver</button><button class="mini" data-a="pplSkip" aria-label="Hoy no">${ic('x', 14)}</button></div>`, 'ppl', 'Escribir a ' + due[0].name.split(' ')[0]);
  const w = wd(T()); const lr = db.settings.lastReview;
  if ((w === 0 || w === 1 || w === 5) && (!lr || daysBetween(lr, T()) >= 6) && db.settings.reviewSkip !== T()) R(`<div class="banner"><span class="grow"><b>Revisión semanal</b> <span class="muted">· repasa la semana y prepara la siguiente.</span></span><button class="btn sm pri" data-a="review">Empezar</button><button class="mini" data-a="reviewSkip" aria-label="Ahora no">${ic('x', 14)}</button></div>`, 'review', 'Revisión semanal');
  if (rit.length) out.push(rit[0].html);
  if (rit.length > 1) out.push(`<div class="ritrow"><span class="small muted">También:</span>${rit.slice(1).map(r => r.key === 'ppl' ? `<button class="chip" data-a="openPerson" data-id="${esc(due[0].id)}">${esc(r.label)}</button>` : `<button class="chip" data-a="${r.key}">${esc(r.label)}</button>`).join('')}</div>`);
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
    <div class="srow wrap"><span class="grow" style="min-width:9em">Planificar entre</span><input type="time" name="start" aria-label="Desde" value="${esc(w.start)}" style="height:38px;border:1px solid var(--line);border-radius:9px;background:var(--bg);padding:0 6px"> – <input type="time" name="end" aria-label="Hasta" value="${esc(w.end)}" style="height:38px;border:1px solid var(--line);border-radius:9px;background:var(--bg);padding:0 6px"></div>
    <div class="srow"><span class="grow">Descanso entre bloques</span><select name="gap" aria-label="Descanso entre bloques" style="${selStyle}">${[0, 5, 10, 15, 30].map(n => opt(n, w.gap, n ? n + ' min' : 'Ninguno')).join('')}</select></div>
    <div class="srow"><span class="grow">Modo enfoque</span><select name="work" aria-label="Minutos de trabajo en modo enfoque" style="${selStyle}">${[15, 25, 30, 45, 50, 60, 90].map(n => opt(n, f.work, n + ' min de trabajo')).join('')}</select><select name="brk" aria-label="Minutos de descanso en modo enfoque" style="${selStyle}">${[3, 5, 10, 15].map(n => opt(n, f.brk, n + ' de descanso')).join('')}</select></div>
    <label class="srow check"><input type="checkbox" name="notify" ${db.settings.notify ? 'checked' : ''}><span class="grow">Notificaciones antes de cada evento o tarea con hora <span class="small muted">(con la app abierta o en segundo plano; cuánto antes, en Ajustes → Avisos o en cada evento)</span></span></label>
    <label class="srow check"><input type="checkbox" name="mailNotify" ${db.settings.mailNotify !== false ? 'checked' : ''}><span class="grow">Avisarme también de los correos nuevos</span></label>
    <div class="foot"><button class="btn sm pri" type="submit">Guardar</button></div></form></section>`;
}

// Esc minimiza el modo enfoque
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.hidden && FS && FS.open) { const b = document.querySelector('#focus [data-a=fMin]'); if (b) { e.preventDefault(); b.click(); } } });
/* ---------- eventos de la etapa 4 ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  const A = {
    plan: () => openPlan(1), planSkip: () => { db.settings.lastPlan = T(); commit(); }, lesSkip: () => { db.settings.lesSkip = T() + id; commit(); },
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
    fPlay: () => recallOrFocus(id),
    fOpen: () => { if (FS) { FS.open = true; saveFS(); renderFocus(); } },
    fMin: () => { if (FS) { FS.open = false; saveFS(); renderFocus(); render(); } },
    agMore: () => openSheet(`<h2>Agenda</h2><div class="row moregrid"><button class="btn" data-a="organize">${ic('plan', 18)}Organizar hoy</button><button class="btn" data-a="fixed">${ic('repe', 18)}Horario fijo</button>${(pj().sharedCal || icsSubs().some(x => x.uso === 'pareja')) ? `<button class="btn" data-a="huecos">${ic('corazon', 18)}Hueco juntos</button>` : ''}</div><div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`),
    newClassPick: () => { const xs = db.students.filter(s => !s.archived); openSheet(`<h2>Clase</h2><div class="results">${xs.map(s => `<div class="srow"><span class="grow"><b>${esc(s.name)}</b>${s.when ? ` <span class="small muted">· ${esc(s.when)}</span>` : ''}</span><button class="btn sm pri" data-a="newLesson" data-id="${esc(s.id)}">Registrar</button><button class="btn sm" data-a="stuSched" data-id="${esc(s.id)}">Agendar</button></div>`).join('')}</div><div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`); },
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
        <div class="f">¿Lo explicarías en la pizarra sin mirar el libro?<div class="chips">${[[1, 'Nada'], [2, 'Poco'], [3, 'A medias'], [4, 'Casi'], [5, 'Sí']].map(([v, n]) => `<label class="chip"><input type="radio" name="jol" value="${v}">${n}</label>`).join('')}</div></div>
        <div class="foot"><span class="grow"></span><button type="button" class="btn" data-a="close">Saltar</button><button class="btn pri" type="submit">Guardar</button></div></form>`);
      else toast('Sesión terminada · hoy llevas ' + minLabel(tot ? tot.total : 0));
    },
    hLog: () => { const h = byId('habits', id); if (!h) return; const d = b.dataset.d; h.log = Object.assign({}, h.log); if (h.log[d]) delete h.log[d]; else h.log[d] = 1; commit(); if (h.log[d] && d === T()) { const s = streak(h); if (s > 1) toast(`${h.title}: ${s} días seguidos`); } },
    editHabit: () => editHabit(id),
    habitDel: () => { const c = sheetCtx; closeSheet(); remove('habits', c.id); },
    listNew: () => editList(null), listEdit: () => editList(id),
    listDel: () => { const c = sheetCtx; closeSheet(); const l = byId('lists', c.id); if (l && l.sh && l.sh.own && !l.sh.gone) { if (l.sh.via === 'cal') { if (l.sh.gid) calApi(l.sh.src).remove(l.sh.cal, l.sh.gid).catch(() => {}); } else lsFetch(l.sh, { method: 'DELETE' }).catch(() => {}); } if (l && l.sh && !l.sh.own && l.sh.via === 'cal') db.settings.lsHide = (db.settings.lsHide || []).concat([l.sh.id]); remove('lists', c.id); },
    liDel: () => { const l = byId('lists', id); if (l) { l.items = l.items.filter(x => x.id !== b.dataset.i); commit(); } },
    liItem: () => editLiItem(id, b.dataset.i),
    listOpen: () => listOpen(id),
    lsYes: () => lsAccept(id),
    lsShareQuick: () => { const l = byId('lists', id); if (l) lsStart(l); },
    lsNo: () => { db.settings.lsHide = (db.settings.lsHide || []).concat([id]); ui.lsInv = (ui.lsInv || []).filter(x => x.id !== id); commit(); },
    listEditFull: () => editList(id),
    lsJoinA: () => lsJoinSheet(''),
    lsStartA: () => { const l = byId('lists', sheetCtx.id); closeSheet(); if (l) lsStart(l); },
    lsInviteA: () => { const l = byId('lists', sheetCtx.id); closeSheet(); if (l && l.sh) lsInvite(l); },
    lsStopA: () => { const l = byId('lists', sheetCtx.id); closeSheet(); if (l) lsStop(l); },
    lsCopyMsg: () => { const m = sheetCtx.msg; (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(() => toast('Copiada: pégala en WhatsApp')).catch(() => { const t = $('#panel .lscode'); if (t) { t.select(); document.execCommand('copy'); toast('Copiada'); } }); },
    lsShareMsg: () => { navigator.share({ text: sheetCtx.msg }).catch(() => {}); },
    lsPaste: () => { navigator.clipboard.readText().then(t => { const a = $('#panel textarea[name=code]'); if (a) a.value = t; }).catch(() => toast('No se pudo leer el portapapeles')); },
    clipJoin: () => { const c = ui.clip; ui.clip = null; render(); lsJoin(c.text); },
    liItemDel: () => { const c = sheetCtx; closeSheet(); const l = byId('lists', c.id); if (l) { l.items = l.items.filter(x => x.id !== c.i); commit(); } },
    liUncheck: () => { const l = byId('lists', id); if (l) { (l.items || []).forEach(x => { x.d = false; if (LST[l.kind]) x.st = 'pendiente'; }); commit(); } },
    liClear: () => { const l = byId('lists', id); if (!l) return; const before = l.items.slice(); l.items = l.items.filter(x => !x.d); commit(); toast('Quitado lo comprado', 'Deshacer', () => { l.items = before; commit(); }); },
    kMove: () => kMove(id, b.dataset.k),
    pview: () => { ui.pview = b.dataset.k; render(); },
    tv: () => { ui.tv = b.dataset.k; db.settings.tv = ui.tv; save(); render(); },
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
  else if (k === 'habit') { const h = byId('habits', sheetCtx.id); if (h) { h.title = String(fd.get('title') || '').trim() || h.title; h.days = fd.getAll('days').map(Number); h.color = fd.get('color') || h.color; h.min = String(fd.get('min') || '').trim(); h.steps = String(fd.get('steps') || '').split('\n').map(x => x.trim()).filter(Boolean); } closeSheet(); commit(); }
  else if (k === 'liAdd') { const l = byId('lists', f.dataset.id); const raw = String(fd.get('t') || '');
    if (raw.trim() && l) { const inPanel = !!f.closest('#panel'); liAddLines(l, raw); commit(); setTimeout(() => { const i = $(`${inPanel ? '#panel ' : '#main '}[data-f=liAdd][data-id="${CSS.escape(l.id)}"] input, ${inPanel ? '#panel ' : '#main '}[data-f=liAdd][data-id="${CSS.escape(l.id)}"] textarea`); if (i) { i.value = ''; i.focus(); } }, 0); } }
  else if (k === 'listEdit') { const name = String(fd.get('name') || '').trim(); if (!name) return; const c = sheetCtx; const data = { name, kind: String(fd.get('kind') || ''), emoji: String(fd.get('emoji') || ''), color: String(fd.get('color') || '') };
    if (c.id) { const l = byId('lists', c.id); Object.assign(l, data); const pin = { hoy: !!fd.get('pinHoy'), top: !!fd.get('pinTop') }; if (pin.hoy || pin.top) l.pin = pin; else delete l.pin; if (LST[l.kind]) (l.items || []).forEach(x => { if (!x.st) x.st = x.d ? 'leido' : 'pendiente'; }); } else db.lists.push(Object.assign({ id: uid(), items: [] }, data)); closeSheet(); commit(); }
  else if (k === 'lsJoin') { lsJoin(String(fd.get('code') || '')); }
  else if (k === 'liItem') { const c = sheetCtx; const l = byId('lists', c.id); const x = l && l.items.find(y => y.id === c.i); if (!x) { closeSheet(); return; } const g = n => String(fd.get(n) || '').trim();
    x.t = g('t') || x.t; ['q', 'para', 'precio', 'url'].forEach(n => { if (f.elements[n]) { if (g(n)) x[n] = n === 'url' ? safeUrl(g(n)) : g(n); else delete x[n]; } });
    const to = byId('lists', g('to')); if (to && to !== l) { l.items = l.items.filter(y => y !== x); if (LST[to.kind] && !x.st) x.st = x.d ? 'leido' : 'pendiente'; to.items = (to.items || []).concat([x]); toast('Movido a ' + to.name); }
    closeSheet(); commit(); }
  else if (k === 'work') { const w = W(); w.start = fd.get('start') || w.start; w.end = fd.get('end') || w.end; w.gap = +fd.get('gap'); db.settings.focusLen = { work: +fd.get('work'), brk: +fd.get('brk') }; db.settings.notify = !!fd.get('notify'); db.settings.mailNotify = !!fd.get('mailNotify'); if (db.settings.notify && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().then(() => render()).catch(() => {}); commit(); toast('Guardado'); }
  else if (k === 'pl2add') { if (v) { const p = parse(v, new Date(), db.projects); const t = { id: uid(), created: Date.now(), done: false, title: p.title || v, due: p.date, plan: T(), time: null, est: p.minutes, prio: p.prio, project: p.project, repeat: null, subtasks: [], notes: '', tags: p.tags || [] }; db.tasks.push(t); planState.picks.add(t.id); save(); renderPlan(); setTimeout(() => { const i = $('[data-f=pl2add] input'); if (i) i.focus(); }, 0); } }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ch === 'plPick' && planState) { if (t.checked) planState.picks.add(t.dataset.id); else planState.picks.delete(t.dataset.id); renderPlan(); }
  if (t.dataset.ch === 'lPin') { const l = byId('lists', t.dataset.id); if (l) { const p = Object.assign({}, l.pin || {}); p[t.dataset.k] = t.checked; if (p.hoy || p.top) l.pin = p; else delete l.pin; commit(); toast(t.checked ? (t.dataset.k === 'hoy' ? 'Fijada en Hoy' : 'Fijada arriba en Listas') : 'Ya no está fijada ahí'); } return; }
  if (t.dataset.ch === 'liChk') { const l = byId('lists', t.dataset.id); const x = l && l.items.find(x => x.id === t.dataset.i); if (x) { x.d = t.checked; if (LST[l.kind]) x.st = t.checked ? 'leido' : 'pendiente'; const li = t.closest('li'); if (li && l.kind !== 'check') { li.classList.add('going'); setTimeout(commit, 260); } else commit(); } }
  if (t.dataset.ch === 'liHide') { ui.liHide = t.checked; render(); }
});
document.addEventListener('dragstart', e => { if (typeof TD !== 'undefined' && TD.el) { e.preventDefault(); return; } const el = e.target.closest && e.target.closest('[data-kdrag]'); if (el) e.dataTransfer.setData('text/kanban', el.dataset.kdrag); });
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
function linkUrl() {
  const p = { g: gs().clientId, e: gs().email, m: ms().clientId || '' };
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(p)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const k = db.settings.driveEnc && syncKey();
  return location.origin + location.pathname + '?vincular=' + b + (k ? '#k=' + k : '');
}
async function linkSheet() {
  const url = linkUrl(); let svg = '';
  try { await loadScript('qr.js'); const q = window.qrcode(0, 'M'); q.addData(url); q.make(); svg = q.createSvgTag({ cellSize: 6, margin: 3, scalable: true }); } catch (e) { svg = ''; }
  openSheet(`<h2>Vincular otro dispositivo</h2>
    <p class="small muted" style="margin:0">Escanea este código con la cámara del móvil o de la tablet. Se abrirá la Centralita ya preparada: solo tendrás que entrar con tu cuenta de Google (${esc(gs().email)}) y se traerá todo.</p>
    ${svg ? `<div class="qrbox">${svg}</div>` : ''}
    <p class="small muted" style="margin:0">¿Es un ordenador? Mándate el enlace (por correo o WhatsApp) y ábrelo allí.</p>
    <div class="foot">${navigator.share ? '<button class="btn" data-a="linkShare">Compartir enlace</button>' : ''}<button class="btn" data-a="linkCopy">Copiar enlace</button><span class="grow"></span><button class="btn pri" data-a="close">Hecho</button></div>
    <p class="small muted" style="margin:0">${db.settings.driveEnc && syncKey() ? '<b>Este código incluye la clave de cifrado</b>: no lo compartas ni le hagas captura. Aun así, quien lo tenga necesitaría además entrar en tu cuenta de Google.' : 'El código no contiene contraseñas ni llaves: solo el identificador público de tu app y tu correo. Quien lo escanee necesitaría además entrar en tu cuenta de Google.'}</p>`);
}
function handleLink(q) {
  const hk = (location.hash.match(/^#k=([0-9A-Za-z]+)/) || [])[1];
  if (hk && keyOk(hk)) ui.linkKey = keyNorm(hk);
  if (hk) history.replaceState(null, '', location.pathname + location.search + '#hoy'); // la clave no se queda en la barra ni en el historial
  let p = null; try { p = JSON.parse(decodeURIComponent(escape(atob(q.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { p = null; }
  history.replaceState(null, '', location.pathname + (location.hash || '#hoy'));
  if (!p || !/\.apps\.googleusercontent\.com$/.test(p.g || '')) { toast('El enlace de vinculación no es válido'); return; }
  if (gOnline() && gs().email && gs().clientId === p.g) { if (ui.linkKey) { LS.set(SKEY, ui.linkKey); ui.linkKey = ''; } toast('Este dispositivo ya está vinculado'); syncAll(true); return; }
  // nada se cambia hasta que confirmas; y si ya había otra configuración, se avisa
  ui.linkP = p;
  const other = gs().clientId && gs().clientId !== p.g;
  openSheet(`<h2>Vincular este dispositivo</h2><p class="small muted" style="margin:0">Entra con tu cuenta de Google y este dispositivo tendrá lo mismo que los demás: tareas, agenda, notas, hábitos, CV…</p>
    <p style="margin:0"><b>${esc(p.e || 'Tu cuenta de Google')}</b></p>
    ${other ? '<p class="small" style="margin:0;color:var(--danger)">Ojo: este dispositivo ya estaba conectado con otra configuración de Google. Si no has generado tú este enlace desde tu otro dispositivo, pulsa «Ahora no».</p>' : ''}
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Ahora no</button><button class="btn pri" data-a="linkGo" data-id="${esc(p.e || '')}">Conectar con Google</button></div>`);
}
/* ---------- Billetes: tren, vuelo, entradas… con fecha, a mano en Hoy y sin internet ----------
   Los datos (título, fecha, hora) van en db.tickets y se sincronizan como todo lo demás.
   Los archivos se guardan en este dispositivo (IndexedDB, cifrados si hay bloqueo) y en tu Drive (carpeta oculta de la app,
   cifrados con la clave de sincronización si la tienes activada), para tenerlos en todos tus dispositivos. */
const FDB = 'centralita-files';
function fOpen() { return new Promise((res, rej) => { const r = indexedDB.open(FDB, 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function fTx(mode, fn) { const d = await fOpen(); return new Promise((res, rej) => { const tx = d.transaction('f', mode); const rq = fn(tx.objectStore('f')); tx.oncomplete = () => { d.close(); res(rq ? rq.result : undefined); }; tx.onerror = tx.onabort = () => { d.close(); rej(tx.error); }; }); }
const fLock = () => !!(window.CStore && CStore.enabled);
const u8buf = u8 => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
async function fSeal(u8) { return fLock() ? CStore.sealBin(u8) : u8buf(u8); }
async function fUnseal(x, enc) { return enc ? CStore.openBin(x) : new Uint8Array(x); }
async function fPut(r) { // r: { id, name, mime, size, bytes: Uint8Array, pages: [Uint8Array] }
  const data = await fSeal(r.bytes); const pages = []; for (const p of r.pages || []) pages.push(await fSeal(p));
  await fTx('readwrite', s => s.put({ id: r.id, name: r.name, mime: r.mime, size: r.size, enc: fLock(), at: r.at || Date.now(), data, pages }));
}
async function fGet(id) {
  const r = await fTx('readonly', s => s.get(id)); if (!r) return null;
  const pages = []; for (const p of r.pages || []) pages.push(await fUnseal(p, r.enc));
  return { id: r.id, name: r.name, mime: r.mime, size: r.size, at: r.at, bytes: await fUnseal(r.data, r.enc), pages };
}
const fKeys = () => fTx('readonly', s => s.getAllKeys()).catch(() => []);
const fDel = id => fTx('readwrite', s => s.delete(id)).catch(() => null);
// al poner o quitar el bloqueo, los archivos se vuelven a guardar (cifrados o no)
async function filesDump() { const out = []; try { for (const id of await fKeys()) { const r = await fGet(id); if (r) out.push(r); } } catch (e) { /* sin IndexedDB */ } return out; }
async function filesRestore(all) { for (const r of all) { try { await fPut(r); } catch (e) { /* nada */ } } }

// PDF → imágenes al guardarlo: así se ve igual de rápido y sin internet, en cualquier móvil
let pdfjsP = null;
function pdfjs() {
  return pdfjsP || (pdfjsP = loadScript(new URL('vendor/pdfjs/pdf.min.js', location.href).href).then(() => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; return pdfjsLib; }).catch(e => { pdfjsP = null; throw e; }));
}
async function pdfRender(bytes) {
  const L = await pdfjs(); const doc = await L.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise;
  const pages = []; let text = '';
  for (let i = 1; i <= Math.min(doc.numPages, 6); i++) {
    const pg = await doc.getPage(i); const v1 = pg.getViewport({ scale: 1 }); const vp = pg.getViewport({ scale: Math.min(3, 1500 / v1.width) });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: ctx, viewport: vp }).promise;
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)); pages.push(new Uint8Array(await b.arrayBuffer()));
    if (i <= 2) { try { text += ' ' + (await pg.getTextContent()).items.map(x => x.str).join(' '); } catch (e) { /* sin texto */ } }
  }
  return { pages, text };
}
async function fileRec(file) {
  const bytes = new Uint8Array(await file.arrayBuffer()); const mime = file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : 'application/octet-stream');
  const r = { id: uid(), name: file.name || 'billete', mime, size: bytes.length, bytes, pages: [], text: '' };
  if (mime === 'application/pdf') { try { Object.assign(r, await withTimeout(pdfRender(bytes), 20000)); } catch (e) { /* sin internet o muy pesado: se prepara al abrirlo */ } }
  else if (mime.startsWith('image/')) r.pages = [bytes];
  return r;
}

// fecha, hora y tipo sacados del texto del PDF (o del nombre del archivo)
const MES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12, jan: 1, apr: 4, aug: 8, dec: 12 };
function tkGuess(text, name) {
  const t = String(text || ''), n = norm(t + ' ' + (name || ''));
  const found = []; let m;
  const re1 = /\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d{2}|\d{2})\b/g;
  while ((m = re1.exec(t))) found.push({ i: m.index, y: m[3].length === 2 ? 2000 + +m[3] : +m[3], mo: +m[2], d: +m[1] });
  const re2 = /\b(\d{1,2})\s*(?:de\s+)?(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic|jan|apr|aug|dec)[a-z]*\.?\s*(?:de\s+)?(20\d{2})?/gi;
  while ((m = re2.exec(norm(t)))) found.push({ i: m.index, y: m[3] ? +m[3] : +T().slice(0, 4), mo: MES[m[2].toLowerCase()], d: +m[1] });
  const ok = found.filter(f => f.mo >= 1 && f.mo <= 12 && f.d >= 1 && f.d <= 31).map(f => Object.assign(f, { s: f.y + '-' + pad(f.mo) + '-' + pad(f.d) })).sort((a, b) => a.i - b.i);
  const pick = ok.find(f => f.s >= T()) || ok[0];
  let start = '';
  const after = pick ? t.slice(pick.i) : t; const h = after.match(/\b([01]?\d|2[0-3])[:h.]([0-5]\d)\b(?!\s*(?:€|eur|kg|%))/i); if (h) start = pad(+h[1]) + ':' + h[2];
  const kind = /renfe|\bave\b|alvia|avant|iryo|ouigo|\btren\b|train|cercanias/.test(n) ? 'Tren' : /vuelo|flight|boarding|embarque|ryanair|vueling|iberia|easyjet|\bgate\b/.test(n) ? 'Vuelo' : /autobus|\balsa\b|\bbus\b|flixbus/.test(n) ? 'Autobús' : /hotel|booking|reserva|airbnb/.test(n) ? 'Reserva' : /entrada|concierto|teatro|museo|ticketmaster|cine/.test(n) ? 'Entrada' : '';
  const base = String(name || '').replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_-]+/g, ' ').trim();
  return { date: pick ? pick.s : '', start, title: kind || (base && !/^(img|image|scan|document|doc|file|billete|ticket)\s*\d*$/i.test(base) ? base.slice(0, 60) : 'Billete') };
}

// ¿Hay ya un evento para esto (el tren que te puso Renfe en el calendario)? Entonces el billete va pegado a él.
function tkHost(t, items) {
  const words = norm(t.title).split(/[^a-z0-9]+/).filter(w => w.length > 3);
  let best = null, bd = 1e9;
  for (const it of items) {
    if (it.k === 'task' || it.k === 'tk') continue;
    const same = words.some(w => norm(it.title).includes(w));
    if (!it.start || it.allDay) { if (!t.start && (same || norm(it.title) === norm(t.title))) { best = best || it; bd = Math.min(bd, 1); } continue; }
    const dm = t.start ? Math.abs(toMin(it.start) - toMin(t.start)) : (same ? 0 : 1e9);
    if ((dm <= 90 || (same && dm <= 240)) && dm < bd) { best = it; bd = dm; }
  }
  return best;
}
function tkAgenda(d, items) {
  for (const t of db.tickets || []) {
    if (t.date !== d) continue;
    const host = tkHost(t, items);
    if (host) { host.tk = t.id; continue; }
    const bs = t.start ? toMin(t.start) : null;
    items.push({ k: 'tk', id: t.id, tk: t.id, title: t.title, start: t.start || '', end: t.end || '', bs, be: bs == null ? null : t.end ? toMin(t.end) : bs + 60, color: '#0e7490', sub: 'billete' });
  }
}
const tkWhen = t => [t.date === T() ? 'Hoy' : t.date === addDays(T(), 1) ? 'Mañana' : cap(fmt(t.date, { weekday: 'short', day: 'numeric', month: 'short' })), t.start ? 'a las ' + t.start : ''].filter(Boolean).join(' ');
// Hoy: los de hoy (hasta un rato después de salir) y, por la tarde, los de mañana
function tkSoon() {
  const n = nowMin(), h = new Date().getHours();
  return (db.tickets || []).filter(t => (t.date === T() && (!t.start || n <= (t.end ? toMin(t.end) : toMin(t.start) + 60) + 30)) || (t.date === addDays(T(), 1) && h >= 17)).sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')));
}
function tkHoy() {
  const xs = tkSoon(); if (!xs.length) return '';
  return `<section class="card tkcard" aria-label="Billetes">${xs.map(t => `<div class="tkrow"><span class="tkic">${ic('billete', 22)}</span><span class="grow"><b>${esc(t.title)}</b><span class="small">${esc(tkWhen(t))}${(t.files || []).length > 1 ? ' · ' + t.files.length + ' archivos' : ''}${t.notes ? ' · ' + esc(t.notes.split('\n')[0].slice(0, 60)) : ''}</span></span><button class="btn pri" data-a="tkOpen" data-id="${esc(t.id)}">Abrir billete</button></div>`).join('')}</section>`;
}

// Ver el billete: a pantalla completa, en blanco y grande para el lector del revisor; la pantalla no se apaga
let tkUrls = [], tkWake = null;
function tkCleanup() { const z = document.getElementById('tkzoom'); if (z) { if (z._close) z._close(false); else z.remove(); } tkUrls.forEach(u => URL.revokeObjectURL(u)); tkUrls = []; if (tkWake) { tkWake.release().catch(() => null); tkWake = null; } }
async function tkView(id) {
  const t = byId('tickets', id); if (!t) { toast('Ese billete ya no está'); return; }
  openSheet(`<div class="tkv-h"><span class="grow"><b>${esc(t.title)}</b><span class="small muted">${esc(tkWhen(t))}${t.end ? ' · llega a las ' + esc(t.end) : ''}</span></span><button class="iconbtn" data-tkzoom aria-label="Ampliar el billete" title="Ampliar">${ic('ampliar')}</button>${t.imp ? '' : `<button class="iconbtn" data-a="tkEdit" data-id="${esc(id)}" aria-label="Editar">${ic('lapiz')}</button>`}<button class="iconbtn" data-a="close" aria-label="Cerrar">${ic('x')}</button></div>
    ${t.imp ? `<p class="small muted" style="margin:0">Compartido en «${esc(t.imp.calName || 'calendario compartido')}». Si se quita de ese calendario, desaparece de aquí.</p>` : t.gEvent && t.cal ? `<p class="small muted" style="margin:0">También en «${esc((tkCals().find(c => c.v === t.cal) || {}).name || 'tu calendario')}».${t.pubErr ? ' Aún sin poner: ' + esc(t.pubErr) : ''}</p>` : t.pubErr ? `<p class="small" style="margin:0;color:var(--danger)">No se pudo poner en el calendario: ${esc(t.pubErr)}</p>` : ''}
    ${t.notes ? `<p class="small tkv-n">${esc(t.notes)}</p>` : ''}<div class="tkv-b" id="tkvb"><p class="small muted">Abriendo…</p></div>`);
  sheet.classList.add('tkfull'); tkCleanup();
  try { if (navigator.wakeLock) tkWake = await navigator.wakeLock.request('screen'); } catch (e) { /* sin wake lock */ }
  const box = $('#tkvb'); let html = '', missing = 0; const slides = [], originals = [];
  const nf = (t.files || []).length;
  for (const f of t.files || []) {
    let r = null; try { r = await fGet(f.id); } catch (e) { r = null; }
    if (!r) { missing++; continue; }
    if (!r.pages.length && r.mime === 'application/pdf') { try { const x = await withTimeout(pdfRender(r.bytes), 20000); if (x.pages.length) { r.pages = x.pages; fPut(r).catch(() => null); } } catch (e) { /* sin internet: queda el botón del PDF original */ } }
    const base = cap(r.name.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 24)) || 'Billete';
    r.pages.forEach((p, i) => { const u = URL.createObjectURL(new Blob([p], { type: r.mime.startsWith('image/') ? r.mime : 'image/jpeg' })); tkUrls.push(u);
      slides.push({ u, alt: r.name, label: nf > 1 ? base + (r.pages.length > 1 ? ' · ' + (i + 1) : '') : 'Página ' + (i + 1) }); });
    const ou = URL.createObjectURL(new Blob([r.bytes], { type: r.mime })); tkUrls.push(ou);
    if (r.mime === 'application/pdf') originals.push(`<a class="btn sm" href="${ou}" target="_blank" rel="noopener" download="${esc(r.name)}">${ic('abrir', 15)}${nf > 1 ? 'PDF: ' + esc(base) : 'Abrir el PDF original'}</a>`);
  }
  // varios billetes (o páginas): uno por pantalla, deslizando a izquierda y derecha, con pestañas arriba y flechas
  if (slides.length > 1) html += `<div class="tkv-tabs" role="tablist" aria-label="Billetes">${slides.map((x, i) => `<button role="tab" class="chip${i ? '' : ' on'}" aria-selected="${i ? 'false' : 'true'}" data-tki="${i}">${esc(x.label)}</button>`).join('')}</div>`;
  if (slides.length) html += `<div class="tkv-car${slides.length > 1 ? ' many' : ''}" id="tkcar">${slides.map((x, i) => `<div class="tkv-sl" aria-label="${esc(x.label)}"><img src="${x.u}" alt="${esc(x.alt)}"${i ? ' loading="lazy"' : ''}></div>`).join('')}</div>`;
  if (slides.length > 1) html += `<div class="tkv-nav"><button class="iconbtn" data-tkgo="-1" aria-label="Anterior">${ic('izq')}</button><span id="tkpos">1 / ${slides.length}</span><button class="iconbtn" data-tkgo="1" aria-label="Siguiente">${ic('der')}</button></div>`;
  html += originals.length ? `<div class="tkv-orig">${originals.join('')}</div>` : '';
  if (missing) {
    if (t.imp && t.imp.w && navigator.onLine) { for (const f of t.files || []) { try { if (!(await fGet(f.id))) await tkFetchShared(t, f); } catch (e) { /* luego */ } } if (!sheet.hidden && $('#tkvb') && !ui.tkRetry) { ui.tkRetry = 1; setTimeout(() => { ui.tkRetry = 0; }, 3000); return tkView(id); } }
    html += `<p class="small muted">${missing === 1 ? 'Un archivo aún no ha llegado' : missing + ' archivos aún no han llegado'} a este dispositivo: se descargan solos al sincronizar con internet.</p>`;
  }
  if (!(t.files || []).length) html += '<p class="small muted">Este billete no tiene archivos. Toca el lápiz para añadirle el PDF o una foto.</p>';
  if (box && !sheet.hidden && document.contains(box)) { box.innerHTML = html; tkCarousel(); tkZoomWire(); }
}
// Ampliar: el billete que estás viendo a pantalla completa; con + y −, pellizcando o con doble toque, y moviéndolo con el dedo
function tkZoomWire() {
  const open = img => { if (img) tkZoom(img.src, img.alt); };
  const cur = () => { const car = $('#tkcar'); if (!car) return null; const i = car.classList.contains('many') ? Math.round(car.scrollLeft / Math.max(1, car.clientWidth)) : 0; const sl = car.children[i]; return sl && sl.querySelector('img'); };
  $$('[data-tkzoom]').forEach(b => { b.onclick = () => open(cur()); b.disabled = !cur(); });
  $$('#tkcar img').forEach(im => { im.style.cursor = 'zoom-in'; im.onclick = () => open(im); });
}
function tkZoom(src, alt) {
  const old = $('#tkzoom'); if (old) old.remove();
  const z = document.createElement('div'); z.id = 'tkzoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', 'Billete ampliado');
  z.innerHTML = `<div class="tkz-v" id="tkzv"><img src="${src}" alt="${esc(alt || 'Billete')}" draggable="false"></div>
    <div class="tkz-bar"><button class="iconbtn" data-z="-1" aria-label="Reducir">${ic('reducir')}</button><span id="tkzp">100 %</span><button class="iconbtn" data-z="1" aria-label="Ampliar">${ic('ampliar')}</button><button class="btn sm" data-z="0">Ajustar</button><button class="iconbtn" data-z="x" aria-label="Cerrar">${ic('x')}</button></div>`;
  document.body.appendChild(z);
  const v = z.querySelector('#tkzv'), img = v.querySelector('img'); let k = 1;
  const set = (nk, cx, cy) => {
    nk = Math.max(1, Math.min(6, nk)); const r = v.getBoundingClientRect();
    if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    // el punto del billete que está bajo el dedo (o en el centro) se queda en su sitio
    const a = img.getBoundingClientRect(); const fx = Math.max(0, Math.min(1, (cx - a.left) / (a.width || 1))), fy = Math.max(0, Math.min(1, (cy - a.top) / (a.height || 1)));
    k = nk; img.style.width = (k * 100) + '%'; z.classList.toggle('zoomed', k > 1);
    const b2 = img.getBoundingClientRect(); v.scrollLeft += b2.left + fx * b2.width - cx; v.scrollTop += b2.top + fy * b2.height - cy;
    const p = z.querySelector('#tkzp'); if (p) p.textContent = Math.round(k * 100) + ' %';
  };
  // «atrás» del móvil cierra solo lo ampliado, no el billete
  try { history.pushState({ csheet: sheetHist, tkz: 1 }, ''); } catch (e) { /* sin historial */ }
  const close = fromBack => { if (!z.isConnected) return; z.remove(); document.removeEventListener('keydown', onKey, true);
    if (!fromBack && history.state && history.state.tkz) { ignorePop = true; history.back(); }
    const b = $('[data-tkzoom]'); if (b) b.focus({ preventScroll: true }); };
  z._close = close;
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); } else if (e.key === '+' || e.key === '=') set(k * 1.5); else if (e.key === '-') set(k / 1.5); };
  document.addEventListener('keydown', onKey, true);
  z.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const a = b.dataset.z; if (a === 'x') close(false); else if (a === '0') set(1); else set(a === '1' ? k * 1.5 : k / 1.5); });
  // doble toque: amplía ahí mismo (o vuelve a ajustar)
  let last = 0; v.addEventListener('click', e => { const n = Date.now(); if (n - last < 320) { set(k > 1.2 ? 1 : 2.5, e.clientX, e.clientY); last = 0; } else last = n; });
  // pellizcar
  let pin = null; const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  v.addEventListener('touchstart', e => { if (e.touches.length === 2) pin = { d: dist(e.touches), k, x: (e.touches[0].clientX + e.touches[1].clientX) / 2, y: (e.touches[0].clientY + e.touches[1].clientY) / 2 }; }, { passive: true });
  v.addEventListener('touchmove', e => { if (pin && e.touches.length === 2) { e.preventDefault(); set(pin.k * dist(e.touches) / pin.d, pin.x, pin.y); } }, { passive: false });
  v.addEventListener('touchend', e => { if (e.touches.length < 2) pin = null; }, { passive: true });
  // rueda con Ctrl en el ordenador
  v.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); set(k * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, { passive: false });
  setTimeout(() => { const b = z.querySelector('[data-z="1"]'); if (b) b.focus({ preventScroll: true }); }, 30);
}
function tkCarousel() {
  const car = $('#tkcar'); if (!car || !car.classList.contains('many')) return;
  const tabs = $$('.tkv-tabs [data-tki]'); const n = car.children.length;
  const cur = () => Math.round(car.scrollLeft / Math.max(1, car.clientWidth));
  const go = i => { i = Math.max(0, Math.min(n - 1, i)); car.scrollTo({ left: i * car.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const mark = () => { const i = cur(); tabs.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); }); const p = $('#tkpos'); if (p) p.textContent = (i + 1) + ' / ' + n; const t = tabs[i]; if (t) t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  car.addEventListener('scroll', () => { clearTimeout(car._t); car._t = setTimeout(mark, 60); }, { passive: true });
  tabs.forEach(b => b.addEventListener('click', () => go(+b.dataset.tki)));
  $$('[data-tkgo]').forEach(b => b.addEventListener('click', () => go(cur() + +b.dataset.tkgo)));
  car.tabIndex = 0; car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); } });
}

// Añadir: eliges el PDF o la foto, se lee la fecha y la hora si se puede, y lo revisas antes de guardar
// el selector de archivos va metido en la página (en algunos móviles, si no, no avisa de lo elegido)
function pickFiles(accept, multiple) {
  return new Promise(res => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept; inp.multiple = !!multiple; inp.hidden = true;
    const done = fs => { inp.remove(); res(fs); };
    inp.addEventListener('change', () => done([...(inp.files || [])]), { once: true });
    inp.addEventListener('cancel', () => done([]), { once: true });
    document.body.appendChild(inp); inp.click();
  });
}
// leer un PDF no puede quedarse colgado: si tarda, se guarda tal cual y se prepara al abrirlo
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('tiempo')), ms))]);
async function tkPick(id) {
  const fs = await pickFiles('application/pdf,.pdf,image/*', true);
  if (fs.length) tkImport(fs, id);
}
async function tkImport(files, id, given) {
  openSheet('<h2>Billete</h2><p class="small muted" id="tkread">Leyendo el archivo…</p><div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cancelar</button></div>');
  const recs = []; let text = ''; const errs = [];
  for (const [i, f] of files.slice(0, 6).entries()) {
    const st = $('#tkread'); if (st) st.textContent = files.length > 1 ? `Leyendo ${i + 1} de ${Math.min(6, files.length)}…` : 'Leyendo el archivo…';
    try { const r = await fileRec(f); await fPut(r); recs.push({ id: r.id, name: r.name, mime: r.mime, size: r.size }); text += ' ' + (r.text || ''); } catch (e) { errs.push(f.name || 'archivo'); }
  }
  if (!$('#tkread')) return; // lo cancelaste
  if (errs.length) toast('No se pudo guardar ' + errs.join(', '));
  if (!recs.length) { closeSheet(); return; }
  const t = id ? byId('tickets', id) : null;
  if (t) { t.files = (t.files || []).concat(recs); commit(); tkView(t.id); setTimeout(tkSyncSoon, 500); return; }
  const g = tkGuess(text, files[0] && files[0].name);
  tkEdit(null, { title: (given || '').trim() || g.title, date: g.date, start: g.start, files: recs });
}
// dónde va: solo aquí, o también en un calendario de Google (si es el compartido, tu pareja lo recibe con el PDF)
const tkCals = () => writableTargets().filter(c => c.src === 'g' || c.src.startsWith('gx:'));
function tkCalSelect(cur) {
  const cs = tkCals(); if (!cs.length) return '';
  const sh = pj().sharedCal, who = pj().name || 'tu pareja';
  const o = cs.map(c => opt(c.v, cur, c.name + (sh && c.id === sh ? ' · compartido con ' + who : ''))).join('');
  return `<label class="f">Calendario<select name="cal" data-tkcal>${opt('', cur, 'Solo en Centralita')}${o}</select></label><p class="small muted tkcalhint" id="tkcalhint" style="margin:-4px 0 0">${tkCalHint(cur)}</p>`;
}
function tkCalHint(v) {
  if (!v) return 'Solo lo verás tú, en tus dispositivos.';
  const c = tkCals().find(x => x.v === v); const shared = c && pj().sharedCal && c.id === pj().sharedCal;
  const w = pushBase() && pushCfg().token ? '' : ' Para mandar el PDF hace falta tu servicio de avisos (Ajustes → Avisos con la app cerrada); sin él, solo irá el evento.';
  return (shared ? `Irá a «${esc(c.name)}» y ${esc(pj().name || 'tu pareja')} lo tendrá también en su Centralita, con el PDF (cifrado), para verlo sin internet.` : `Irá a «${esc(c ? c.name : 'tu calendario')}». Quien vea ese calendario y use Centralita lo tendrá también, con el PDF cifrado.`) + w;
}
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-tkcal]')) { const h = $('#tkcalhint'); if (h) h.innerHTML = tkCalHint(e.target.value); } });
function tkEdit(id, draft) {
  const t = id ? byId('tickets', id) : null; const x = t || Object.assign({ title: 'Billete', date: '', start: '', end: '', notes: '', files: [] }, draft || {});
  ui.tkDraft = { files: (x.files || []).slice() };
  const host = x.date ? tkHost({ title: x.title, start: x.start }, agendaOn(x.date).filter(i => i.k !== 'tk')) : null;
  openSheet(`<h2>${t ? 'Editar billete' : 'Nuevo billete'}</h2><form data-f="ticket" data-id="${esc(id || '')}">
    <label class="f">Qué es<input name="title" value="${esc(x.title)}" required placeholder="Tren Sevilla → Zaragoza"></label>
    <label class="f">Día<input type="date" name="date" value="${esc(x.date)}" required></label><div class="row"><label class="f">Sale a las<input type="time" name="start" value="${esc(x.start)}"></label><label class="f">Llega a las<input type="time" name="end" value="${esc(x.end || '')}"></label></div>
    <label class="f">Notas<textarea name="notes" rows="2" placeholder="Coche 5, asiento 12A · localizador">${esc(x.notes || '')}</textarea></label>
    ${remSelect(t ? t.remind : '').replace(/Como siempre \([^)]*\)/, '1 h antes (lo normal para un viaje)')}
    ${tkCalSelect(t ? t.cal || '' : '')}
    <div class="tkfiles" id="tkfl">${tkFilesList()}</div>
    <p class="small muted" style="margin:0">${host ? `Irá pegado a «${esc(host.title)}» en la agenda.` : 'Saldrá en la agenda ese día y arriba en Hoy.'} Se guarda en este dispositivo para verlo sin internet${gConnected() ? ' y en tu Drive para tus otros dispositivos' : ''}.</p>
    <div class="foot">${t ? `<button type="button" class="btn danger" data-a="tkDel" data-id="${esc(id)}">Borrar</button>` : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri">Guardar</button></div></form>`);
}
const tkFilesList = () => `${(ui.tkDraft.files || []).map((f, i) => `<span class="chip">${ic(f.mime === 'application/pdf' ? 'archivo' : 'camara', 14)}${esc(f.name.slice(0, 28))}<button type="button" class="mini" data-a="tkRmFile" data-i="${i}" aria-label="Quitar ${esc(f.name)}">${ic('x', 12)}</button></span>`).join('')}<button type="button" class="btn sm" data-a="tkAddFile">${ic('mas1', 14)}${(ui.tkDraft.files || []).length ? 'Otro archivo' : 'Añadir PDF o foto'}</button>`;
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.f !== 'ticket') return; e.preventDefault();
  const fd = new FormData(f); const g = k => String(fd.get(k) || '').trim(); const id = f.dataset.id;
  const data = { title: g('title') || 'Billete', date: g('date'), start: g('start'), end: g('end'), notes: g('notes'), remind: g('remind'), files: ui.tkDraft.files || [] };
  if (f.querySelector('[name=cal]')) data.cal = g('cal');
  if (!data.date) { toast('Pon el día'); return; }
  let t = id ? byId('tickets', id) : null;
  if (t) Object.assign(t, data); else { t = Object.assign({ id: uid(), created: Date.now() }, data); db.tickets.push(t); }
  closeSheet(); commit(); toast(t.date === T() ? 'Guardado: lo tienes arriba en Hoy' : 'Guardado para el ' + fmt(t.date, { day: 'numeric', month: 'short' }));
  if ((t.cal || t.gEvent) && tkSig(t) !== t.pubSig) tkPublishNow(t);
  setTimeout(tkSyncSoon, 500);
});
// ---- compartir por calendario ----
const tkDev = (() => { let d = localStorage.getItem('centralita.tkdev'); if (!d) { d = uid(); localStorage.setItem('centralita.tkdev', d); } return d; })();
const tkSig = t => JSON.stringify([t.cal || '', t.title, t.date, t.start || '', t.end || '', t.notes || '', (t.files || []).map(f => f.id)]);
async function tkKey(b) { return crypto.subtle.importKey('raw', unb64(b), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function tkWorkerPut(f, key, ttl) {
  const r = await fGet(f.id); if (!r) throw new Error('el PDF no está en este dispositivo: guárdalo desde el que lo añadiste');
  const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await tkKey(key), r.bytes));
  const body = new Uint8Array(12 + ct.length); body.set(iv); body.set(ct, 12);
  let res; try { res = await fetch(pushBase() + '/file/' + encodeURIComponent(f.id) + '?ttl=' + ttl, { method: 'PUT', headers: { Authorization: 'Bearer ' + pushCfg().token.trim(), 'Content-Type': 'application/octet-stream' }, body }); }
  catch (e) { throw new Error('sin conexión con tu servicio de avisos'); }
  if (res.status === 404) throw new Error('actualiza el código de tu servicio de avisos (Cloudflare) para poder mandar el PDF');
  if (!res.ok) { let m = ''; try { m = (await res.json()).error; } catch (e) { /* sin texto */ } throw new Error(m || 'el servicio de avisos respondió ' + res.status); }
  return (await res.json()).s;
}
const tkWorkerDel = ids => Promise.all(ids.map(id => fetch(pushBase() + '/file/' + encodeURIComponent(id), { method: 'DELETE', headers: { Authorization: 'Bearer ' + pushCfg().token.trim() } }).catch(() => null)));
function tkDropEvent(ge) { for (const [k, e] of GC.events) if (e.gid === ge.id && e.cal === ge.cal) GC.events.delete(k); }
const tkPubBusy = new Map();
function tkPublish(t) {
  if (tkPubBusy.has(t.id)) return tkPubBusy.get(t.id).then(() => (tkSig(t) !== t.pubSig ? tkPublish(t) : null));
  const p = tkPublish0(t).finally(() => tkPubBusy.delete(t.id)); tkPubBusy.set(t.id, p); return p;
}
async function tkPublish0(t) {
  const prev = t.gEvent || null; const hasW = pushBase() && pushCfg().token;
  if (!t.cal) { // vuelve a ser solo tuyo: fuera el evento y el PDF del servicio de avisos
    if (prev) { await calApi(prev.src).remove(prev.cal, prev.id); tkDropEvent(prev); t.gEvent = null; }
    if (hasW && (t.wIds || []).length) await tkWorkerDel(t.wIds);
    t.wIds = []; (t.files || []).forEach(f => { delete f.w; }); t.key = null; t.pubSig = tkSig(t); return;
  }
  const { src, cal } = splitTarget(t.cal); const share = { ctkapp: '1', ctk: t.id, ctkn: (t.notes || '').slice(0, 900), ctke: t.end || '' };
  if (hasW) {
    if (!t.key) t.key = b64(crypto.getRandomValues(new Uint8Array(32)));
    const ttl = Math.max(86400, Math.round((Date.parse(t.date + 'T00:00:00') - Date.now()) / 1000) + 45 * 86400);
    for (const f of t.files || []) if (!f.w) f.w = { s: await tkWorkerPut(f, t.key, ttl) };
    const now = (t.files || []).map(f => f.id); const gone = (t.wIds || []).filter(id => !now.includes(id)); if (gone.length) await tkWorkerDel(gone); t.wIds = now;
    Object.assign(share, { ctkw: pushBase(), ctkk: t.key });
    for (let i = 0; i < 6; i++) { const f = (t.files || [])[i]; share['ctkf' + i] = f && f.w ? JSON.stringify({ i: f.id, n: f.name.slice(0, 80), m: f.mime, z: f.size, s: f.w.s }) : ''; }
  }
  const ev = { title: t.title, date: t.date, start: t.start || '', end: t.start ? (t.end || addMinutes(t.start, 60)) : '', allDay: !t.start, notes: (t.notes ? t.notes + '\n\n' : '') + '🎫 Billete en Centralita', share };
  let p = prev; if (p && (p.src !== src || p.cal !== cal)) { await calApi(p.src).remove(p.cal, p.id); tkDropEvent(p); p = null; }
  let r; try { r = p ? await calApi(src).update(cal, p.id, ev) : await calApi(src).create(cal, ev); }
  catch (e) { if (p && (e.code === 404 || e.code === 410)) r = await calApi(src).create(cal, ev); else throw e; }
  t.gEvent = { src, cal, id: r.id }; putItem(r, src, cal); t.pubSig = tkSig(t); t.pubDev = tkDev;
}
function tkPublishNow(t) {
  t.pubDev = tkDev; const calName = t.cal ? (tkCals().find(c => c.v === t.cal) || {}).name : '';
  tkPublish(t).then(() => { delete t.pubErr; commit(); if (t.cal) toast(pj().sharedCal && splitTarget(t.cal).cal === pj().sharedCal ? `En «${calName}»: ${pj().name || 'tu pareja'} lo recibirá en su Centralita` : `Puesto en «${calName}»`); })
    .catch(e => { t.pubErr = e.message || String(e); commit(); toast('No se pudo poner en el calendario: ' + t.pubErr, 'Reintentar', () => tkPublishNow(t)); });
}
// los que llegan por un calendario (de tu pareja): se descargan y se descifran aquí, para verlos sin internet
async function tkFetchShared(t, f) {
  const res = await fetch(t.imp.w + '/file/' + encodeURIComponent(f.id) + '?s=' + encodeURIComponent(f.w.s)); if (!res.ok) throw new Error('descarga ' + res.status);
  const all = new Uint8Array(await res.arrayBuffer()); const bytes = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, await tkKey(t.imp.k), all.slice(12)));
  const r = { id: f.id, name: f.name, mime: f.mime, size: bytes.length, bytes, pages: [] };
  if (r.mime === 'application/pdf') { try { r.pages = (await withTimeout(pdfRender(bytes), 20000)).pages; } catch (e) { /* se hará al abrirlo */ } } else if (r.mime.startsWith('image/')) r.pages = [bytes];
  await fPut(r);
}
let tkScanAt = 0;
async function tkScan(force) {
  if (!gOnline() || (!force && Date.now() - tkScanAt < 10 * 60000)) return; tkScanAt = Date.now();
  const from = addDays(T(), -30), seen = new Map(), scanned = new Set();
  const cals = gs().cals.filter(c => c.on !== false).map(c => ({ src: 'g', c })).concat(gxLive().flatMap(a => (a.cals || []).filter(c => c.on !== false).map(c => ({ src: 'gx:' + a.email, c }))));
  const dups = [];
  for (const { src, c } of cals) { try { for (const e of await calApi(src).tickets(c, from)) { e.src = src; if (!e.share.ctk) continue; const mine = byId('tickets', e.share.ctk); if (mine && !mine.imp && mine.gEvent && e.gid !== mine.gEvent.id) { dups.push(e); continue; } if (!seen.has(e.share.ctk)) seen.set(e.share.ctk, e); else dups.push(e); } scanned.add(src + '|' + c.id); } catch (e) { /* ese calendario, en la próxima */ } }
  let changed = false; const hide = db.settings.tkHide || [];
  for (const e of dups) { const t = byId('tickets', e.share.ctk); if (t && !t.imp && t.gEvent && e.gid !== t.gEvent.id) { try { await calApi(e.src).remove(e.cal, e.gid); tkDropEvent({ cal: e.cal, id: e.gid }); } catch (er) { /* en la próxima */ } } }
  for (const [ctk, e] of seen) {
    const mine = byId('tickets', ctk); if ((mine && !mine.imp) || hide.includes(ctk)) continue;
    if (e.share.ctkw && e.share.ctkw === pushBase()) continue; // es tuyo, de otro de tus dispositivos: llega por la sincronización
    const files = [0, 1, 2, 3, 4, 5].map(i => e.share['ctkf' + i]).filter(Boolean).map(x => { try { const o = JSON.parse(x); return { id: o.i, name: o.n, mime: o.m, size: o.z, w: { s: o.s } }; } catch (er) { return null; } }).filter(Boolean);
    const data = { title: e.title, date: e.date, start: e.allDay ? '' : e.start, end: e.allDay ? '' : ('ctke' in e.share ? e.share.ctke : e.end), notes: e.share.ctkn || '', files, imp: { src: e.src, cal: e.cal, calName: e.calName || '', gid: e.gid, w: e.share.ctkw || '', k: e.share.ctkk || '' } };
    if (!mine) { db.tickets.push(Object.assign({ id: ctk, created: Date.now() }, data)); changed = true; toast(`Billete compartido: ${e.title}`); }
    else if (JSON.stringify([mine.title, mine.date, mine.start, mine.end, mine.notes, mine.files.map(f => f.id), mine.imp]) !== JSON.stringify([data.title, data.date, data.start, data.end, data.notes, data.files.map(f => f.id), data.imp])) { Object.assign(mine, data); changed = true; }
  }
  // quitado del calendario por quien lo puso: fuera también aquí (solo si se pudo mirar ese calendario)
  for (const t of (db.tickets || []).filter(t => t.imp && t.date >= from)) if (scanned.has(t.imp.src + '|' + t.imp.cal) && !seen.has(t.id)) { db.tickets = db.tickets.filter(x => x !== t); changed = true; }
  if (changed) commit();
  const local = new Set(await fKeys());
  for (const t of (db.tickets || []).filter(t => t.imp && t.imp.w && t.imp.k)) for (const f of t.files || []) if (!local.has(f.id) && f.w) await tkFetchShared(t, f).catch(() => null);
}
function tkList() {
  const all = (db.tickets || []).slice().sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')));
  const next = all.filter(t => t.date >= T()), past = all.filter(t => t.date < T()).reverse();
  const row = t => `<div class="srow"><span class="grow"><b>${esc(t.title)}</b> <span class="small muted">· ${esc(tkWhen(t))}${t.imp ? ' · compartido' : t.gEvent ? ' · en el calendario' : ''}</span></span><button class="btn sm" data-a="tkOpen" data-id="${esc(t.id)}">Ver</button></div>`;
  openSheet(`<h2>Billetes</h2><div class="results">${next.map(row).join('') || '<p class="empty">No tienes billetes próximos.</p>'}</div>
    ${past.length ? `<details class="moreadd"><summary>Pasados (${past.length})</summary><div class="results">${past.slice(0, 40).map(row).join('')}</div></details>` : ''}
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button><button class="btn pri" data-a="newTicket">${ic('mas1', 16)}Añadir billete</button></div>`);
}
const TKA = {
  newTicket: () => tkPick(), tkList: () => tkList(), tkOpen: id => tkView(id), tkEdit: id => tkEdit(id),
  tkAddFile: async () => { const fs = await pickFiles('application/pdf,.pdf,image/*', true); if (!fs.length) return; const b0 = $('#tkfl'); if (b0) b0.insertAdjacentHTML('beforeend', '<span class="small muted" id="tkadding">Leyendo…</span>');
    for (const f of fs.slice(0, 6)) { try { const r = await fileRec(f); await fPut(r); ui.tkDraft.files.push({ id: r.id, name: r.name, mime: r.mime, size: r.size }); } catch (e) { toast('No se pudo guardar ' + f.name); } } const b = $('#tkfl'); if (b) b.innerHTML = tkFilesList(); },
  tkRmFile: (id, b) => { ui.tkDraft.files.splice(+b.dataset.i, 1); const x = $('#tkfl'); if (x) x.innerHTML = tkFilesList(); },
  tkDel: id => { if (ui.tkDelArm !== id) { ui.tkDelArm = id; toast('Pulsa «Borrar» otra vez para borrarlo'); setTimeout(() => { ui.tkDelArm = null; }, 3000); return; } ui.tkDelArm = null; const t = byId('tickets', id);
    if (t && t.imp) { db.settings.tkHide = (db.settings.tkHide || []).concat([id]).slice(-200); }
    else if (t && (t.gEvent || (t.wIds || []).length)) { const ge = t.gEvent, ids = t.wIds || []; (async () => { try { if (ge) { await calApi(ge.src).remove(ge.cal, ge.id); tkDropEvent(ge); } if (ids.length && pushBase()) await tkWorkerDel(ids); } catch (e) { toast('No se pudo quitar del calendario: bórralo allí'); } })(); }
    db.tickets = db.tickets.filter(t => t.id !== id); closeSheet(); commit(); toast('Billete borrado'); setTimeout(tkSyncSoon, 500); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !TKA[b.dataset.a]) return; e.preventDefault(); e.stopImmediatePropagation(); TKA[b.dataset.a](b.dataset.id, b); }, true);

// 6.25.1: la tarjeta «Los dos» sale de Hoy (el calendario compartido ya está en la agenda); se puede volver a poner en «Elegir qué sale en Hoy»
setTimeout(() => { if (db.settings.m6251) return; const p = db.settings.panels.find(x => x.id === 'pareja'); if (p) p.on = false; db.settings.m6251 = 1; commit(); }, 0);
// Se abre solo si entras en la app poco antes de salir (una vez por billete)
function tkAutoPop() {
  if (!sheet.hidden || document.hidden || document.getElementById('lock')) return;
  const n = nowMin(); let seen = {}; try { seen = JSON.parse(localStorage.getItem('centralita.tkpop') || '{}'); } catch (e) { seen = {}; }
  const t = (db.tickets || []).find(t => t.date === T() && t.start && n >= toMin(t.start) - 90 && n <= toMin(t.start) + 10 && !seen[t.id] && (t.files || []).length);
  if (!t) return;
  seen = Object.fromEntries(Object.entries(seen).filter(([, d]) => d >= addDays(T(), -3))); seen[t.id] = T(); localStorage.setItem('centralita.tkpop', JSON.stringify(seen));
  tkView(t.id);
}
setTimeout(tkAutoPop, 1500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(tkAutoPop, 600); });

// Drive: un archivo por cada PDF o foto en la carpeta oculta de la app («cf-<id>.json»)
let tkSyncing = false;
function tkSyncSoon() { if (gOnline()) tkSync().catch(() => null); }
async function tkPackFile(r) {
  const k = db.settings.driveEnc ? syncKey() : '';
  if (db.settings.driveEnc && !k) throw { code: 'needkey' };
  if (!k) return { centralitaFile: 1, name: r.name, mime: r.mime, b64: b64(r.bytes) };
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(k), r.bytes));
  return { centralitaFile: 1, kid: await keyId(k), name: r.name, mime: r.mime, iv: b64(iv), ct: b64(ct) };
}
async function tkUnpackFile(o) {
  if (o.b64) return unb64(o.b64);
  const k = syncKey(); if (!k || o.kid !== await keyId(k)) throw { code: 'badkey' };
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, await aesKey(k), unb64(o.ct)));
}
async function tkSync() {
  if (tkSyncing || !gOnline() || !window.indexedDB || !G.drive.list) return; tkSyncing = true;
  try {
    try { await tkScan(); } catch (e) { /* calendarios: en la próxima */ }
    for (const t of db.tickets || []) if (!t.imp && (t.cal || t.gEvent) && tkSig(t) !== t.pubSig && t.pubDev === tkDev) { try { await tkPublish(t); delete t.pubErr; commit(); } catch (e) { /* en la próxima */ } }
    const want = new Map(); for (const t of db.tickets || []) for (const f of t.files || []) want.set(f.id, f);
    const mineOnly = new Set(); for (const t of db.tickets || []) if (!t.imp) for (const f of t.files || []) mineOnly.add(f.id);
    if (!want.size && localStorage.getItem('centralita.tkdrive') !== '1') return;
    const remote = (await G.drive.list("name contains 'cf-'")).filter(f => /^cf-.+\.json$/.test(f.name)); const rmap = new Map(remote.map(f => [f.name.slice(3, -5), f.id]));
    const old = new Set(remote.filter(f => Date.now() - Date.parse(f.createdTime || 0) > 3 * 864e5).map(f => f.name.slice(3, -5)));
    const local = new Set(await fKeys());
    for (const [id, f] of want) {
      if (!mineOnly.has(id)) continue; // los de tu pareja no se suben a tu Drive: cada dispositivo los baja de su servicio
      if (local.has(id) && !rmap.has(id)) { const r = await fGet(id); if (r) { await G.drive.createNamed('cf-' + id + '.json', await tkPackFile(r)); localStorage.setItem('centralita.tkdrive', '1'); } }
      else if (!local.has(id) && rmap.has(id)) {
        try {
          const o = await G.drive.read(rmap.get(id)); const bytes = await tkUnpackFile(o); const r = { id, name: o.name || f.name, mime: o.mime || f.mime, size: bytes.length, bytes, pages: [] };
          if (r.mime === 'application/pdf') { try { r.pages = (await pdfRender(bytes)).pages; } catch (e) { /* se hará al abrirlo */ } } else if (r.mime.startsWith('image/')) r.pages = [bytes];
          await fPut(r); localStorage.setItem('centralita.tkdrive', '1');
        } catch (e) { /* otra clave o sin conexión: en la próxima */ }
      }
    }
    // lo que ya no está en ningún billete se borra (en Drive y aquí), salvo lo de un billete que estás creando ahora
    const keep = new Set(((ui.tkDraft && ui.tkDraft.files) || []).map(f => f.id));
    // (en Drive, solo pasados unos días: otro dispositivo puede haber subido el archivo antes de sincronizar el billete)
    for (const [id, fid] of rmap) if (!want.has(id) && !keep.has(id) && old.has(id)) { try { await G.drive.del(fid); } catch (e) { /* nada */ } }
    for (const id of local) if (!want.has(id) && !keep.has(id)) { const r = await fTx('readonly', s => s.get(id)).catch(() => null); if (r && Date.now() - (r.at || 0) > 864e5) await fDel(id); }
    if (!want.size) localStorage.removeItem('centralita.tkdrive');
  } finally { tkSyncing = false; }
}

function shareFiles() {
  return new Promise(res => { try { const r = indexedDB.open('centralita-share', 1); r.onupgradeneeded = () => r.result.createObjectStore('s');
    r.onsuccess = () => { const d = r.result; const tx = d.transaction('s', 'readwrite'); const st = tx.objectStore('s'); const g = st.get('last'); g.onsuccess = () => { st.delete('last'); }; tx.oncomplete = () => { d.close(); const v = g.result; res(v && Date.now() - v.at < 600000 ? v.files.map(f => new File([f.data], f.name, { type: f.type })) : []); }; tx.onerror = () => res([]); };
    r.onerror = () => res([]); } catch (e) { res([]); } });
}
function handleIncoming() {
  if (/^#lista=/.test(location.hash)) { const code = LSP + location.hash.slice(7); history.replaceState(null, '', location.pathname + '#listas'); setTimeout(() => lsJoinSheet(code), 300); return; }
  const q = new URLSearchParams(location.search);
  if (q.get('vincular')) { handleLink(q.get('vincular')); return; }
  // un PDF o una foto compartidos desde otra app (Renfe, el correo…): se guardan como billete
  if (q.get('sharefail')) { history.replaceState(null, '', location.pathname + '#hoy'); toast('No se pudo recibir el archivo compartido'); return; }
  if (q.get('sharefile')) { history.replaceState(null, '', location.pathname + '#hoy'); shareFiles().then(fs => { if (fs.length) tkImport(fs, null, q.get('title') || ''); else toast('No llegó el archivo'); }); return; }
  const cap = q.get('capture') || q.get('c');
  const shared = [q.get('title'), q.get('text'), q.get('url')].filter(Boolean).join('\n').trim();
  if (!cap && !shared) return;
  history.replaceState(null, '', location.pathname + (location.hash || '#hoy'));
  // un enlace externo no escribe nada por sí solo: deja el texto en la captura para que lo confirmes con Intro
  if (cap) { location.hash = '#hoy'; setTimeout(() => { const c = $('#cap'); if (c) { c.value = cap.slice(0, 500); c.focus(); preview(); toast('Revisa y pulsa Intro para añadirlo'); } }, 200); return; }
  shareSheet(shared, q.get('title'));
}
// lo que llega desde el menú «Compartir» de otra app: título editable (entiende fechas como la captura) y varios destinos
function shareSheet(shared, given) {
  const url = (shared.match(/https?:\/\/[^\s<>"]+/) || [])[0];
  const arx = url && url.match(/arxiv\.org\/(?:abs|pdf)\/([\w.\/-]+?)(?:v\d+)?(?:\.pdf)?$/i);
  const lines = shared.split('\n').map(x => x.replace(/https?:\/\/[^\s<>"]+/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const title = ((given || '').replace(/\s+/g, ' ').trim() || lines[0] || (url ? host(url) : '')).slice(0, 160);
  let rest = shared; if (title) rest = rest.replace(title, ''); rest = rest.trim();
  openSheet(`<h2>Compartido con la Centralita</h2>
    <label class="f">Título<input class="big" id="shT" value="${esc(title)}" autocomplete="off" enterkeyhint="done"></label>
    <div class="preview" id="shPrev" aria-live="polite"></div>
    <p class="small muted" style="margin:0">Si escribes una fecha en el título («mañana a las 10», «el viernes»), se guarda con ella. ${url ? 'El enlace va en las notas.' : ''}</p>
    ${rest ? `<details class="shrest"><summary class="small">Ver todo lo compartido</summary><div class="md preview-md">${MD.render(rest)}</div></details>` : ''}
    <div class="row shbtns"><button class="btn pri" data-a="inSmart">${ic('mas1', 18)}Añadir</button><button class="btn" data-a="inTask">${ic('tareas', 18)}Con detalles…</button><button class="btn" data-a="inNote">${ic('notas', 18)}A la bandeja</button>
    ${arx ? `<button class="btn" data-a="inPaper">${ic('listas', 18)}A papers por leer</button>` : ''}${url ? `<button class="btn" data-a="inLink">${ic('web', 18)}Como acceso web</button>` : ''}</div>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cancelar</button></div>`, { kind: 'incoming', text: shared, rest, url, arx: arx ? arx[1] : null, title });
  shPrev();
  if (arx) arxivMeta(arx[1]).then(m => {
    if (!m || !sheetCtx || sheetCtx.kind !== 'incoming') return;
    sheetCtx.authors = m.authors; const i = $('#shT');
    if (i && i.value.trim() === sheetCtx.title) { i.value = m.title; sheetCtx.title = m.title; shPrev(); }
  });
}
function shPrev() { const i = $('#shT'), el = $('#shPrev'); if (!i || !el) return; const v = i.value.trim(); el.innerHTML = v ? describe(capParse(v)) : ''; MD.typeset(el); }
async function arxivMeta(id) {
  try {
    const r = await fetch('https://export.arxiv.org/api/query?id_list=' + encodeURIComponent(id));
    if (!r.ok) return null;
    const e = new DOMParser().parseFromString(await r.text(), 'application/xml').getElementsByTagName('entry')[0]; if (!e) return null;
    const title = ((e.getElementsByTagName('title')[0] || {}).textContent || '').replace(/\s+/g, ' ').trim();
    const authors = [...e.getElementsByTagName('author')].map(a => ((a.getElementsByTagName('name')[0] || {}).textContent || '').trim()).filter(Boolean);
    return title && title !== 'Error' ? { title, authors } : null;
  } catch (e) { return null; }
}
const shTitle = () => { const i = $('#shT'); return ((i && i.value) || '').replace(/\s+/g, ' ').trim(); };
const shNotes = c => [c.rest, c.url && !String(c.rest || '').includes(c.url) ? c.url : ''].filter(Boolean).join('\n');

/* ---------- dictado por voz ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
const SR_ERR = {
  'not-allowed': 'El micrófono está bloqueado para la Centralita. Actívalo en los permisos del navegador (icono del candado junto a la dirección, o Ajustes del móvil → Apps → Chrome → Permisos → Micrófono).',
  'service-not-allowed': 'Este navegador no deja dictar aquí. En Android, revisa que «Dictado por voz de Google» esté instalado y activado; si no, usa el micrófono del teclado.',
  'audio-capture': 'No encuentro ningún micrófono. ¿Lo está usando otra app?',
  'network': 'El dictado necesita conexión a internet.',
  'no-speech': 'No te he oído. Toca el micro y habla cuando se ponga rojo.',
  'language-not-supported': 'El dictado en español no está disponible en este navegador.'
};
const ANDROID = /Android/i.test(navigator.userAgent);
// Hoja con los pasos para desbloquear el micrófono, según el navegador
function micHelp(why) {
  const samsung = /SamsungBrowser/i.test(navigator.userAgent), android = ANDROID;
  openSheet(`<h2>Permitir el micrófono</h2>${why ? `<p class="small" style="margin:0">${esc(why)}</p>` : ''}
    <ol class="steps">${android ? `
      <li><b>Permiso de la web.</b> En Chrome: menú ⋮ → <b>Configuración</b> → <b>Configuración de sitios</b> → <b>Micrófono</b>. Si <b>mtdanta.github.io</b> sale en «Bloqueados», tócalo y elige <b>Permitir</b>.${samsung ? ' (En Samsung Internet: menú ☰ → Ajustes → Sitios y descargas → Permisos de sitios → Micrófono.)' : ''}</li>
      <li><b>Permiso del navegador en Android.</b> Ajustes del móvil → <b>Aplicaciones</b> → <b>Chrome</b> → <b>Permisos</b> → <b>Micrófono</b> → «Permitir solo mientras se usa la app».</li>
      <li><b>Dictado de Google.</b> El dictado usa el servicio de voz de Google: comprueba que la app <b>Google</b> esté instalada y actualizada (Play Store).</li>
      <li>Cierra la Centralita del todo y vuelve a abrirla.</li>` : `
      <li>Pulsa el icono a la izquierda de la dirección (el candado o los ajustes) → <b>Micrófono</b> → <b>Permitir</b>, y recarga la página.</li>
      <li>Si sigue sin ir: en la configuración del sistema, comprueba que el navegador tenga permiso para usar el micrófono.</li>`}</ol>
    <p class="small muted" style="margin:0">Mientras tanto, siempre puedes dictar con el micrófono del teclado.</p>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button><button class="btn pri" data-a="micRetry" data-t="${esc(ui.micTarget || 'cap')}">Probar otra vez</button></div>`);
}
async function micAllowed() {
  // pedir el micrófono de forma explícita hace que salga la ventana de permiso (el dictado a veces no la muestra)
  try { const st = navigator.permissions && await navigator.permissions.query({ name: 'microphone' }); if (st && st.state === 'granted') return true; } catch (e) { /* no todos lo soportan */ }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return true;
  try { const m = await navigator.mediaDevices.getUserMedia({ audio: true }); m.getTracks().forEach(t => t.stop()); return true; }
  catch (e) { if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) { micHelp('El micrófono está bloqueado para la Centralita.'); return false; } if (e && e.name === 'NotFoundError') { toast('No encuentro ningún micrófono.'); return false; } return true; }
}
async function dictate(targetId) {
  if (!SR) { toast('Este navegador no permite dictar dentro de la app (pasa en Samsung Internet). Usa Chrome o el micrófono del teclado.'); return; }
  if (rec) { try { rec.stop(); } catch (e) { /* ya parado */ } return; }
  const input = $('#' + targetId); if (!input) return;
  ui.micTarget = targetId;
  if (!(await micAllowed())) return;
  const r = new SR(); rec = r; r.lang = 'es-ES'; r.interimResults = true; r.continuous = !ANDROID; r.maxAlternatives = 1;
  const base = input.value ? input.value.replace(/\s+$/, '') + ' ' : '';
  let got = false, err = '';
  const setBtn = on => { const b = $(`[data-a=mic][data-t="${targetId}"]`); if (b) { b.classList.toggle('rec', on); b.setAttribute('aria-label', on ? 'Parar el dictado' : 'Dictar por voz'); } };
  setBtn(true);
  r.onstart = () => toast('Te escucho… toca el micro otra vez para terminar');
  r.onresult = ev => {
    // en Android cada resultado ya trae la frase entera hasta ahora: usar solo el último evita «hola hola que hola que tal»
    let txt = '';
    if (ANDROID) txt = ev.results[ev.results.length - 1][0].transcript;
    else for (const x of ev.results) txt += x[0].transcript;
    got = true; input.value = base + txt.trim(); input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  r.onerror = ev => { err = ev.error; if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') micHelp(SR_ERR[ev.error]); else if (ev.error !== 'aborted') toast(SR_ERR[ev.error] || 'El dictado ha fallado (' + ev.error + '). Prueba con el micrófono del teclado.'); if (ev.error !== 'no-speech' && ev.error !== 'aborted') logErr('Dictado: ' + ev.error, ''); };
  r.onend = () => { if (rec === r) rec = null; setBtn(false); if (got && !err) hideToast(); input.focus(); };
  try { r.start(); } catch (e) { rec = null; setBtn(false); toast('No he podido encender el micrófono. Vuelve a intentarlo.'); }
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
// las clases agendadas son eventos normales (de la Centralita, Google u Outlook) que se llaman «Clase con <nombre>»
const clsName = s => 'Clase con ' + s.name;
function isClassOf(s, title) { const k = norm(clsName(s)), t = norm(title).trim(); if (!t.startsWith(k)) return false; const r = t.slice(k.length).trim(); return !r || !/^[a-z0-9]/.test(r); }
function stuClasses(s, from, to) {
  const out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    for (const e of eventsOn(d)) if (isClassOf(s, e.title)) out.push({ d, start: e.allDay ? '' : e.start || '', end: e.allDay ? '' : e.end || '', k: 'event', id: e.id });
    for (const e of extEventsOn(d)) if (isClassOf(s, e.title)) out.push({ d, start: e.allDay ? '' : e.start || '', end: e.allDay ? '' : e.end || '', k: 'ext', id: evKey(e) });
  }
  return out.sort((a, b) => (a.d + a.start).localeCompare(b.d + b.start));
}
const stuNext = s => stuClasses(s, T(), addDays(T(), 90)).find(c => c.d > T() || !c.end || c.end > nowHM());
// propuesta para la siguiente: mismo día de la semana y hora que la última agendada (o una semana después de la última clase)
function stuSlot(s, from) {
  const past = stuClasses(s, addDays(T(), -42), addDays(T(), 90)).filter(c => c.start).pop();
  const last = studentLessons(s.id)[0];
  let dur = past && past.end ? toMin(past.end) - toMin(past.start) : (last && last.dur) || 60; if (!(dur > 0)) dur = 60;
  const base = [from, past && past.d, last && last.date].filter(Boolean).sort().pop() || null;
  // si en el alumno pone cuándo da clase («martes y jueves, 18:00»), manda eso
  const w = whenOf(s.when);
  if (w.days.length) {
    let date = addDays([base, T()].filter(Boolean).sort().pop(), 1);
    for (let i = 0; i < 14 && !w.days.includes(wd(date)); i++) date = addDays(date, 1);
    return { date, start: w.time || (past ? past.start : ''), dur };
  }
  let date = base ? addDays(base, 7) : addDays(T(), 1);
  while (date <= T()) date = addDays(date, 7);
  return { date, start: past ? past.start : '', dur };
}
function whenOf(txt) {
  const t = norm(txt); const days = [];
  [['domingo', 0], ['lunes', 1], ['martes', 2], ['miercoles', 3], ['jueves', 4], ['viernes', 5], ['sabado', 6]].forEach(([n, i]) => { if (new RegExp('\\b' + n.slice(0, 3) + '[a-z]*').test(t)) days.push(i); });
  const m = t.match(/\b(\d{1,2})(?:[:.h](\d{2}))?\s*(?:h\b|horas?\b)?/); let time = '';
  if (m && (m[2] || /\d\s*(h|hora)/.test(m[0]) || /:|\./.test(m[0]))) { let H = +m[1]; if (H < 9 && /tarde|noche/.test(t)) H += 12; if (H <= 23) time = String(H).padStart(2, '0') + ':' + (m[2] || '00'); }
  const al = !time && t.match(/a las (\d{1,2})\b/); if (al) { let H = +al[1]; if (H < 12 && (/tarde|noche/.test(t) || H < 8)) H += 12; if (H <= 23) time = String(H).padStart(2, '0') + ':00'; }
  return { days, time };
}
const clsLabel = c => cap(fmt(c.d, { weekday: 'long', day: 'numeric', month: 'short' })) + (c.start ? ' · ' + c.start : '');
function stuSchedule(sid) {
  const s = byId('students', sid); if (!s) return;
  const sl = stuSlot(s); const last = studentLessons(sid)[0];
  editEvent(null, { title: clsName(s), date: sl.date, start: sl.start, end: sl.start ? addMinutes(sl.start, sl.dur) : '', color: COLORS[2], notes: last && last.next ? 'Pendiente: ' + last.next : '' });
}
async function addClassEvent(ev) {
  const t = targetCal();
  if (t && srcOnline(splitTarget(t).src)) { const { src, cal } = splitTarget(t); await gTry(async () => { const r = await calApi(src).create(cal, ev); putItem(r, src, cal); saveGC(); }, 'Próxima clase guardada en ' + (src.startsWith('ms:') ? 'Outlook' : 'Google Calendar'), () => { db.events.push(Object.assign({ id: uid(), created: Date.now(), pendingCal: t }, ev)); }); commit(); return; }
  db.events.push(Object.assign({ id: uid(), created: Date.now() }, ev)); commit(); toast('Próxima clase en la agenda');
}
function clsOpen(k, id) { if (k === 'ext') { const g = GC.events.get(id); if (g) editEvent(null, {}, g); } else editEvent(id); }
function vClases() {
  const mk = monthKey(T());
  const month = db.lessons.filter(l => monthKey(l.date) === mk);
  const hours = month.reduce((a, l) => a + (l.dur || 60), 0);
  const unpaid = db.lessons.filter(l => !l.paid);
  const owed = unpaid.reduce((a, l) => { const s = byId('students', l.student); return a + (s && s.rate ? s.rate * (l.dur || 60) / 60 : 0); }, 0);
  return topbar('Clases', 'Clases particulares') + `<div class="toolbar"><span class="grow"></span>${db.lessons.length ? `<button class="btn sm" data-a="portfolio">Portafolio docente</button>` : ''}</div><div class="statrow"><div class="stat"><b>${month.length}</b><span>clases este mes</span></div><div class="stat"><b>${esc(minLabel(hours))}</b><span>horas este mes</span></div><div class="stat"><b>${esc(EUR(owed))}</b><span>pendiente de cobro</span></div><div class="stat"><b>${db.students.filter(s => !s.archived).length}</b><span>alumnos</span></div></div>
    ${ui.stuArch ? '' : (() => { const up = db.students.filter(s => !s.archived).flatMap(s => stuClasses(s, T(), addDays(T(), 6)).filter(c => c.d > T() || !c.end || c.end > nowHM()).map(c => Object.assign(c, { s }))).sort((a, b) => (a.d + a.start).localeCompare(b.d + b.start)); return up.length ? `<section class="card clsweek"><div class="card-h"><h2>Próximos 7 días</h2></div><div class="dates">${up.map(c => `<button class="drow" data-a="clsOpen" data-k="${c.k}" data-id="${esc(c.id)}"><span class="dnum">${esc(fmt(c.d, { weekday: 'short', day: 'numeric' }))}</span><span class="grow">${esc(c.s.name)}</span><span class="small muted">${esc(c.start || 'sin hora')}</span></button>`).join('')}</div></section>` : ''; })()}
    ${ui.stuArch ? '<p class="small muted" style="margin:0 0 8px">Alumnos archivados: no salen en Hoy ni en los menús, pero conservan sus clases y temas.</p>' : ''}
    <div class="notes">${db.students.filter(s => ui.stuArch ? s.archived : !s.archived).map(s => {
      const ls = studentLessons(s.id); const last = ls[0]; const debt = ls.filter(l => !l.paid);
      const topics = s.topics || []; const nx = s.archived ? null : stuNext(s);
      if (s.archived) return `<section class="card stu"><div class="card-h"><h2>${esc(s.name)}</h2><span class="small muted">${esc(s.level || '')} · ${ls.length} ${ls.length === 1 ? 'clase' : 'clases'}</span></div>
        <div class="foot"><button class="btn sm pri" data-a="stuUnarch" data-id="${esc(s.id)}">Recuperar</button><button class="btn sm" data-a="editStudent" data-id="${esc(s.id)}">Ver ficha</button><span class="grow"></span><button class="btn sm ghost danger" data-a="stuDel" data-id="${esc(s.id)}">Borrar</button></div></section>`;
      return `<section class="card stu"><div class="card-h"><h2>${esc(s.name)}</h2><span class="small muted">${esc(s.level || '')}</span><button class="mini" data-a="editStudent" data-id="${esc(s.id)}" aria-label="Editar ${esc(s.name)}">${ic('lapiz', 15)}</button></div>
        ${s.when ? `<p class="small muted" style="margin:0">${ic('agenda', 13)} ${esc(s.when)}</p>` : ''}
        ${nx ? `<button class="clsnext" data-a="clsOpen" data-k="${nx.k}" data-id="${esc(nx.id)}">${ic('agenda', 15)}<span class="grow"><b>Próxima clase:</b> ${esc(clsLabel(nx))}</span><span class="small muted">${esc(inDays(daysBetween(T(), nx.d)))}</span></button>` : ''}
        ${last ? `<div class="small"><b>Última clase</b> · ${esc(dueLabel(last.date))}: ${md1(last.topics || '—')}</div>${last.next ? `<div class="small next">${ic('der', 13)} <b>Próxima:</b> ${md1(last.next)}</div>` : ''}` : '<p class="small muted" style="margin:0">Aún no hay clases registradas.</p>'}
        ${topics.length ? `<div class="topics">${topics.map((t, i) => `<button class="topic" data-a="topicCycle" data-id="${esc(s.id)}" data-i="${i}" style="--tc:${ST_TOPIC[t.st || 'visto'][1]}" title="Cambiar estado, nombre o borrar">${md1(t.t)}<em>${ST_TOPIC[t.st || 'visto'][0]}</em></button>`).join('')}</div><p class="small muted" style="margin:0">Toca un tema para cambiar su estado (visto, flojo, dominado) o borrarlo.</p>` : ''}
        <form class="inline-add" data-f="topicAdd" data-id="${esc(s.id)}"><input name="t" placeholder="Añadir tema (derivadas, $\\int$ por partes…)" aria-label="Añadir tema a ${esc(s.name)}"></form>
        <div class="foot"><button class="btn sm pri" data-a="newLesson" data-id="${esc(s.id)}">${ic('mas1', 15)}Registrar clase</button><button class="btn sm" data-a="stuSched" data-id="${esc(s.id)}">${ic('agenda', 15)}${nx ? 'Agendar otra' : 'Agendar clase'}</button>${debt.length ? `<button class="btn sm" data-a="payAll" data-id="${esc(s.id)}">Cobrar ${debt.length} ${debt.length === 1 ? 'clase' : 'clases'}${s.rate ? ' · ' + esc(EUR(debt.reduce((a, l) => a + s.rate * (l.dur || 60) / 60, 0))) : ''}</button>` : ''}<button class="btn sm ghost" data-a="stuHistory" data-id="${esc(s.id)}">Historial</button>${topics.length ? `<button class="btn sm ghost" data-a="sheetGen" data-id="${esc(s.id)}">Hoja de repaso</button>` : ''}</div></section>`;
    }).join('') || (ui.stuArch ? '<section class="card"><p class="empty">No hay alumnos archivados.</p></section>' : '<section class="card"><p class="empty">Añade tu primer alumno para llevar su seguimiento: temas, clases y pagos.</p></section>')}</div>
    <div class="foot">${ui.stuArch ? '' : `<button class="btn pri" data-a="newStudent">${ic('mas1', 16)}Nuevo alumno</button>`}${db.students.some(s => s.archived) || ui.stuArch ? `<button class="btn ghost" data-a="stuArchView">${ui.stuArch ? 'Volver a los alumnos activos' : `Ver archivados (${db.students.filter(s => s.archived).length})`}</button>` : ''}</div>`;
}
function topicSheet(sid, i) {
  const s = byId('students', sid); const t = s && (s.topics || [])[i]; if (!t) return;
  openSheet(`<h2>Tema de ${esc(s.name)}</h2>
    <label class="f">Nombre<input id="tpn" value="${esc(t.t)}"></label>
    <div class="f"><span>¿Cómo lo lleva?</span><div class="seg">${Object.entries(ST_TOPIC).map(([k, [n, c]]) => `<button type="button" class="${(t.st || 'visto') === k ? 'on' : ''}" data-a="topicSet" data-k="${k}" style="--tc:${c}">${n}</button>`).join('')}</div></div>
    <div class="foot"><button class="btn ghost danger" data-a="topicDel">Borrar tema</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`, { kind: 'topic', id: sid, i });
}
function editStudent(id) {
  const s = id ? byId('students', id) : { name: '', level: '', when: '', rate: '', phone: '', notes: '' };
  openSheet(`<form data-f="student"><h2>${id ? 'Alumno' : 'Nuevo alumno'}</h2>
    <label class="f">Nombre<input name="name" value="${esc(s.name)}" required autofocus></label>
    <div class="row"><label class="f">Curso o nivel<input name="level" value="${esc(s.level || '')}" placeholder="2º Bachillerato"></label><label class="f">Precio por hora (€)<input name="rate" type="number" step="0.5" min="0" value="${esc(s.rate || '')}"></label></div>
    <div class="row"><label class="f">Cuándo<input name="when" value="${esc(s.when || '')}" placeholder="Martes y jueves, 18:00"></label><label class="f">Teléfono<input name="phone" value="${esc(s.phone || '')}" inputmode="tel"></label></div>
    <label class="f">Notas (dificultades, objetivos, exámenes…)<textarea name="notes">${esc(s.notes || '')}</textarea></label>
    ${(s.topics || []).length ? `<fieldset class="subset"><legend>Temas</legend>${s.topics.map((t, i) => `<div class="srow"><input name="tn${i}" value="${esc(t.t)}" aria-label="Nombre del tema" class="grow"><select name="ts${i}" aria-label="Estado de ${esc(t.t)}">${Object.entries(ST_TOPIC).map(([k, [n]]) => `<option value="${k}" ${(t.st || 'visto') === k ? 'selected' : ''}>${n}</option>`).join('')}</select><label class="small" style="display:flex;gap:4px;align-items:center"><input type="checkbox" name="td${i}"> Borrar</label></div>`).join('')}</fieldset>` : ''}
    ${(s.topics || []).length ? `<fieldset class="subset"><legend>Ejercicios por tema <span class="small muted">(uno por línea, admite $LaTeX$; se usan para las hojas de repaso)</span></legend>${s.topics.map((t, i) => `<label class="f">${md1(t.t)}<textarea name="ex${i}" rows="2">${esc((t.ex || []).join('\n'))}</textarea></label>`).join('')}</fieldset>` : ''}
    <div class="foot">${id ? `<button type="button" class="btn ghost" data-a="stuArchive">${s.archived ? 'Recuperar' : 'Archivar'}</button><button type="button" class="btn ghost danger" data-a="stuDel" data-id="${esc(id)}">Borrar</button>` : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'student', id });
}
function editLesson(studentId, lessonId) {
  const s = byId('students', studentId);
  // si había una clase agendada (hoy o hace poco) sin registrar, se propone esa fecha y duración
  const done = new Set(studentLessons(studentId).map(x => x.date));
  const pend = !lessonId && s ? stuClasses(s, addDays(T(), -14), T()).filter(c => !done.has(c.d) && (c.d < T() || !c.start || c.start <= nowHM())).pop() : null;
  const pdur = pend && pend.start && pend.end ? toMin(pend.end) - toMin(pend.start) : 0;
  const l = lessonId ? byId('lessons', lessonId) : { date: pend ? pend.d : T(), dur: [30, 45, 60, 90, 120].includes(pdur) ? pdur : 60, topics: '', next: '', paid: false };
  const nx = !lessonId && s ? stuNext(s) : null, sl = !lessonId && s ? stuSlot(s, l.date) : null;
  const prev = studentLessons(studentId)[0];
  openSheet(`<form data-f="lesson"><h2>Clase con ${esc(s ? s.name : '')}</h2>
    ${!lessonId && prev && prev.next ? `<p class="small next" style="margin:0">${ic('der', 13)} La última vez quedó pendiente: ${md1(prev.next)}</p>` : ''}
    <div class="row"><label class="f">Fecha<input type="date" name="date" value="${esc(l.date)}"></label><label class="f">Duración<select name="dur">${[30, 45, 60, 90, 120].map(m => opt(m, l.dur, minLabel(m))).join('')}</select></label></div>
    <label class="f">Qué habéis visto<textarea name="topics" placeholder="Límites, regla de L'Hôpital…">${esc(l.topics || '')}</textarea></label>
    <label class="f">Para la próxima clase<input name="next" value="${esc(l.next || '')}" placeholder="Repasar ejercicios 3 y 4"></label>
    <label class="check"><input type="checkbox" name="paid" ${l.paid ? 'checked' : ''}>Pagada</label>
    ${sl ? `<fieldset class="subset nextcls"><legend>Próxima clase</legend>${nx && nx.d > l.date ? `<p class="small muted" style="margin:0">Ya tienes una agendada: ${esc(clsLabel(nx))}.</p>` : ''}
      <label class="check"><input type="checkbox" name="sched" ${nx && nx.d > l.date ? '' : 'checked'}>Agendarla ahora</label>
      <div class="row"><label class="f">Día<input type="date" name="ndate" value="${esc(sl.date)}"></label><label class="f">Hora<input type="time" name="ntime" value="${esc(sl.start)}"></label></div></fieldset>` : ''}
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
  return topbar('Máster', 'Candidaturas de máster, doctorado y becas') + `<div class="toolbar"><span class="small muted grow">Cada programa con su plazo, documentos y cartas de recomendación. Los plazos salen solos en Fechas importantes.</span><button class="btn sm pri" data-a="newApp">${ic('mas1', 16)}Nueva candidatura</button></div>
    <div class="kanban apps">${cols.map(([k, n, xs]) => `<div class="kcol"><div class="khead"><b>${n}</b><span class="small muted">${xs.length}</span></div>${xs.map(a => {
      const docs = a.docs || [], lets = a.letters || []; const dd = docs.filter(d => d.d).length; const ll = lets.filter(l => l.st === 'enviada').length;
      const left = a.deadline ? daysBetween(T(), a.deadline) : null;
      return `<button class="kcard appcard" data-a="openApp" data-id="${esc(a.id)}">${a.kind === 'beca' ? '<span class="pill">Beca</span>' : ''}<b>${esc(a.uni)}</b>${a.program ? `<span class="small muted">${esc(a.program)}</span>` : ''}
        ${a.deadline ? `<span class="small ${left !== null && left < 14 && !['enviada', 'admitido', 'rechazado', 'entrevista'].includes(a.status) ? 'od' : 'muted'}">${ic('fechas', 12)} ${esc(fmt(a.deadline, { day: 'numeric', month: 'short', year: 'numeric' }))}${left !== null && left >= 0 ? ' · ' + esc(inDays(left)) : ''}</span>` : ''}
        <span class="meta">${docs.length ? `<span>${dd * 2 < docs.length ? dd + ' de ' + docs.length + ' documentos listos' : dd === docs.length ? 'documentos listos' : 'quedan ' + (docs.length - dd) + ' documentos'}</span>` : ''}${lets.length ? `<span>${ll}/${lets.length} cartas</span>` : ''}</span>
        ${docs.length ? bar(dd, docs.length, 'var(--accent)') : ''}</button>`;
    }).join('') || '<p class="empty small">—</p>'}</div>`).join('')}</div>`;
}
const DEFAULT_DOCS = ['CV actualizado', 'Carta de motivación', 'Expediente académico', 'Certificado de idioma', 'Pasaporte o DNI'];
function editApp(id, preset = {}) {
  const a = id ? byId('apps', id) : Object.assign({ uni: '', program: '', deadline: '', status: 'idea', url: '', notes: '', docs: DEFAULT_DOCS.map(t => ({ t, d: false })), letters: [], kind: 'programa' }, preset);
  if (!id) sheetCtxPreset = preset;
  openSheet(`<form data-f="app"><h2>${id ? esc(a.uni) : 'Nueva candidatura'}</h2>
    <div class="row"><label class="f">Universidad<input name="uni" value="${esc(a.uni)}" required autofocus placeholder="Universidad de Copenhague"></label><label class="f">Programa<input name="program" value="${esc(a.program || '')}" placeholder="MSc Mathematics"></label></div>
    <div class="row"><label class="f">Plazo<input type="date" name="deadline" value="${esc(a.deadline || '')}"></label><label class="f">Estado<select name="status">${ST_APP.map(([k, n]) => opt(k, a.status || 'idea', n)).join('')}</select></label></div>
    <div class="row"><label class="f">Tipo<select name="kind">${opt('programa', a.kind || 'programa', 'Programa de máster o doctorado')}${opt('beca', a.kind, 'Beca o convocatoria')}</select></label><label class="check" style="align-self:end"><input type="checkbox" name="yearly" ${a.yearly ? 'checked' : ''}>Se repite cada año</label></div>
    <label class="f">Web del programa<input name="url" value="${esc(a.url || '')}" inputmode="url" placeholder="https://…"></label>
    <fieldset class="subset"><legend>Documentos</legend><div class="subs">${(a.docs || []).map((d, i) => `<label class="check"><input type="checkbox" name="doc" value="${i}" ${d.d ? 'checked' : ''}>${esc(d.t)}</label>`).join('')}</div>
      <div class="inline-add"><input name="newdoc" placeholder="Añadir documento (y pulsa Guardar)"></div></fieldset>
    <fieldset class="subset"><legend>Cartas de recomendación</legend>${(a.letters || []).map((l, i) => `<div class="srow"><span class="grow">${esc(l.who)}</span><select name="letter${i}" style="${selStyle}">${ST_LETTER.map(([k, n]) => opt(k, l.st, n)).join('')}</select></div>`).join('') || '<p class="small muted" style="margin:0">Las cartas dependen de otras personas: pídelas con tiempo.</p>'}
      <div class="inline-add"><input name="newletter" placeholder="Quién te escribe una carta (p. ej. Ramón Flores)"></div></fieldset>
    <label class="f">Notas<textarea name="notes">${esc(a.notes || '')}</textarea></label>
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="appDel">Eliminar</button>' : ''}${id && a.deadline ? '<button type="button" class="btn ghost" data-a="appPlan">Crear hitos hacia atrás</button>' : ''}${id && a.yearly && a.deadline && a.deadline < T() ? '<button type="button" class="btn ghost" data-a="appRepeat">Preparar la del año que viene</button>' : ''}${a.url ? `<a class="btn ghost" href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener">${ic('abrir', 15)}Web</a>` : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cerrar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'app', id });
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
      ${calCard()}<section class="card"><h2>Tus estimaciones</h2><p style="margin:0">${k === 1 ? 'Aún no hay datos suficientes: estima la duración de tus tareas y usa el modo enfoque.' : `Tus tareas te llevan de media <b>×${String(k).replace('.', ',')}</b> lo que estimas. El planificador ya lo tiene en cuenta al colocarlas.`}</p>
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
function badge() { appBadge(); }

/* ---------- eventos de la etapa 5 ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  const A = {
    mic: () => dictate(b.dataset.t),
    inSmart: async () => { const c = sheetCtx, t = shTitle(); if (!t) { toast('Escribe un título'); return; } closeSheet(); await addFromText(t, shNotes(c)); },
    inNote: () => { const c = sheetCtx, t = shTitle(); db.notes.push({ id: uid(), text: [t, shNotes(c)].filter(Boolean).join('\n'), created: Date.now(), project: null }); closeSheet(); commit(); toast('Guardado en la bandeja'); },
    inTask: () => { const c = sheetCtx, t = shTitle() || (c.url ? host(c.url) : 'Sin título'); closeSheet(); editTask(null, { title: t.slice(0, 160), notes: shNotes(c) }); },
    inPaper: () => { const c = sheetCtx; let l = db.lists.find(x => x.kind === 'lectura') || db.lists[0]; if (!l) { l = { id: uid(), name: 'Papers por leer', kind: 'lectura', items: [] }; db.lists.push(l); } const a = c.authors || []; const t = (shTitle() || c.url) + (a.length ? ' — ' + a.slice(0, 3).join(', ') + (a.length > 3 ? ' et al.' : '') : ''); l.items = (l.items || []).concat([{ id: uid(), t: t.slice(0, 220), url: c.url, st: 'pendiente', d: false }]); closeSheet(); commit(); toast('Añadido a ' + l.name); },
    inLink: () => { const c = sheetCtx; db.links.push({ id: uid(), name: (shTitle() || host(c.url)).slice(0, 40), url: c.url }); closeSheet(); commit(); toast('Acceso añadido'); },
    wa: () => { const x = byId('dates', id); if (x) window.open(waLink(x), '_blank', 'noopener'); },
    newStudent: () => editStudent(null), editStudent: () => editStudent(id),
    stuArchive: () => { const s = byId('students', sheetCtx.id); s.archived = !s.archived; closeSheet(); commit(); },
    newLesson: () => editLesson(id, null), stuSched: () => stuSchedule(id), clsOpen: () => clsOpen(b.dataset.k, id), editLesson: () => editLesson(b.dataset.s, id),
    lessonDel: () => { const c = sheetCtx; closeSheet(); remove('lessons', c.id); },
    stuHistory: () => stuHistory(id),
    payAll: () => { db.lessons.forEach(l => { if (l.student === id) l.paid = true; }); commit(); toast('Clases marcadas como cobradas'); },
    topicCycle: () => topicSheet(id, +b.dataset.i),
    topicSet: () => { const s = byId('students', sheetCtx.id); const t = s && s.topics[sheetCtx.i]; if (!t) return; const v = ($('#tpn') || {}).value; if (v && v.trim()) t.t = v.trim(); t.st = b.dataset.k; closeSheet(); commit(); },
    topicDel: () => { const s = byId('students', sheetCtx.id); if (!s) return; const i = sheetCtx.i; const [t] = s.topics.splice(i, 1); closeSheet(); commit(); toast('Tema borrado', 'Deshacer', () => { s.topics.splice(i, 0, t); commit(); }); },
    stuArchView: () => { ui.stuArch = !ui.stuArch; render(); },
    stuUnarch: () => { const s = byId('students', id); if (s) { s.archived = false; if (!db.students.some(x => x.archived)) ui.stuArch = false; commit(); toast(s.name + ' vuelve a tus alumnos'); } },
    stuDel: () => { const s = byId('students', id); if (!s) return; if (ui.stuDelOk !== id) { ui.stuDelOk = id; toast(`Pulsa «Borrar» otra vez para borrar a ${s.name} y sus ${studentLessons(id).length} clases`); setTimeout(() => { if (ui.stuDelOk === id) ui.stuDelOk = null; }, 4000); return; } ui.stuDelOk = null; if (!sheet.hidden) closeSheet(); remove('students', id); if (!db.students.some(x => x.archived)) ui.stuArch = false; },
    newApp: () => editApp(null), openApp: () => editApp(id),
    appDel: () => { const c = sheetCtx; closeSheet(); remove('apps', c.id); },
    appPlan: () => appBackPlan(sheetCtx.id),
    openRoutine: () => openRoutine(id),
    closeDay: openClose, closeSkip: () => { db.settings.lastClose = T(); commit(); },
    clMove: () => { const t = byId('tasks', id); if (!t) return; const v = b.dataset.v; if (v === 'hecha') completeTask(t, true); else if (v === 'man') { t.plan = addDays(T(), 1); if (t.due && t.due <= T()) t.due = addDays(T(), 1); t.post = (t.post || 0) + 1; if (t.post >= 3 && !t.woop) { save(); openWoop(t.id); return; } } else { t.plan = null; if (t.due && t.due <= T()) t.due = null; } save(); openClose(); },
    statPrev: () => { const [y, m] = (ui.statMonth || monthKey(T())).split('-').map(Number); ui.statMonth = monthKey(ds(new Date(y, m - 2, 1))); render(); },
    statNext: () => { const [y, m] = (ui.statMonth || monthKey(T())).split('-').map(Number); ui.statMonth = monthKey(ds(new Date(y, m, 1))); render(); },
    desk: () => { closeSheet(); location.hash = '#escritorio'; },
    deskExit: () => { wakeOff(); location.hash = '#hoy'; },
    readCycle: () => { const l = byId('lists', id); const x = l && l.items.find(x => x.id === b.dataset.i); if (!x) return; const order = (LST[l.kind] || ST_READ).map(s => s[0]); x.st = order[(order.indexOf(x.st || 'pendiente') + 1) % 3]; x.d = x.st === 'leido'; commit(); },
    newRoutine: () => { const h = { id: uid(), title: 'Rutina de mañana', days: [], log: {}, color: COLORS[db.habits.length % COLORS.length], steps: ['Hacer la cama', 'Desayunar', 'Mirar la agenda del día'] }; db.habits.push(h); commit(); editHabit(h.id); },
    fold: () => { const k = b.dataset.k; const f = foldsGet(); if (f[k]) delete f[k]; else f[k] = 1; foldsSet(f); const sec = $(`#main section.card[data-ck="${CSS.escape(k)}"]`); if (sec) { sec.classList.toggle('folded', !!f[k]); const fb = sec.querySelector('.foldbtn'); if (fb) { fb.setAttribute('aria-expanded', String(!f[k])); fb.setAttribute('aria-label', (f[k] ? 'Desplegar' : 'Plegar') + fb.getAttribute('aria-label').replace(/^(Plegar|Desplegar)/, '')); } } },
    cardHide: () => { const k = b.dataset.k; const h = Object.assign({}, db.settings.hiddenCards); if (h[k]) delete h[k]; else h[k] = 1; db.settings.hiddenCards = h; commit(); setTimeout(() => { const x = $(`[data-a=cardHide][data-k="${CSS.escape(k)}"]`); if (x) x.focus(); }, 30); },
    cardsEdit: () => { const view = ui.view === 'proyecto' ? 'p-' + (ui.pid || '') : ui.view === 'carrera' ? 'carrera-' + (ui.ctab || 'meritos') : ui.view; ui.editCards = ui.editCards === view ? null : view; render(); if (ui.editCards) window.scrollTo({ top: 0, behavior: 'smooth' }); },
    secMove: () => { const ids = navViews().map(v => v[0]); const i = ids.indexOf(b.dataset.k), j = i + +b.dataset.d; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; db.settings.navOrder = ids; commit(); setTimeout(() => { const x = $(`[data-a=secMove][data-k="${b.dataset.k}"][data-d="${b.dataset.d}"]`); if (x && !x.disabled) x.focus(); }, 30); },
    secStar: () => { const k = b.dataset.k; const cur = bottomIds(); db.settings.bottomNav = cur.includes(k) ? cur.filter(x => x !== k) : cur.concat([k]).slice(0, 4); commit(); },
    secVis: () => { const k = b.dataset.k; if (k === 'hoy') return; const hv = db.settings.hiddenViews; db.settings.hiddenViews = hv.includes(k) ? hv.filter(x => x !== k) : hv.concat([k]); if (db.settings.hiddenViews.includes(k)) db.settings.bottomNav = bottomIds().filter(x => x !== k); commit(); },
    secReset: () => { db.settings.navOrder = []; db.settings.bottomNav = BOTTOM0.slice(); db.settings.hiddenViews = []; commit(); toast('Secciones como al principio'); },
    cardsShowAll: () => { db.settings.hiddenCards = {}; commit(); toast('Todos los bloques visibles'); },
    foldsOpenAll: () => { foldsSet({}); render(); toast('Todo desplegado'); },
    toggleView: () => { const hv = db.settings.hiddenViews; const k = b.dataset.k; db.settings.hiddenViews = hv.includes(k) ? hv.filter(x => x !== k) : hv.concat([k]); commit(); }
  };
  if (A[a]) A[a]();
});
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.f; if (!PLUS5_FORMS.has(k)) return;
  e.preventDefault();
  const fd = new FormData(f); const g = n => String(fd.get(n) ?? '').trim(); const c = sheetCtx || {};
  if (k === 'student') { const data = { name: g('name'), level: g('level'), when: g('when'), rate: +g('rate') || 0, phone: g('phone'), notes: g('notes') }; if (c.id) { const s0 = byId('students', c.id); Object.assign(s0, data); (s0.topics || []).forEach((t, i) => { if (fd.has('ex' + i)) t.ex = String(fd.get('ex' + i)).split('\n').map(x => x.trim()).filter(Boolean); if (fd.has('tn' + i) && String(fd.get('tn' + i)).trim()) t.t = String(fd.get('tn' + i)).trim(); if (fd.has('ts' + i)) t.st = String(fd.get('ts' + i)); }); s0.topics = (s0.topics || []).filter((t, i) => !fd.get('td' + i)); } else db.students.push(Object.assign({ id: uid(), topics: [] }, data)); closeSheet(); commit(); }
  else if (k === 'lesson') { const data = { student: c.student, date: g('date') || T(), dur: +g('dur') || 60, topics: g('topics'), next: g('next'), paid: !!fd.get('paid') }; if (c.id) Object.assign(byId('lessons', c.id), data); else db.lessons.push(Object.assign({ id: uid() }, data)); closeSheet(); commit(); toast('Clase registrada');
    const st = byId('students', c.student);
    if (!c.id && st && fd.get('sched') && g('ndate')) { const t0 = g('ntime'); const ev = { title: clsName(st), date: g('ndate'), start: t0 || null, end: t0 ? addMinutes(t0, data.dur) : null, allDay: !t0, repeat: 'none', days: [], color: COLORS[2], place: '', notes: data.next ? 'Pendiente: ' + data.next : '' }; setTimeout(() => addClassEvent(ev), 900); } }
  else if (k === 'topicAdd') { const s = byId('students', f.dataset.id); const v = g('t'); if (s && v) { s.topics = (s.topics || []).concat([{ t: v, st: 'visto' }]); commit(); setTimeout(() => { const i = $(`[data-f=topicAdd][data-id="${CSS.escape(s.id)}"] input`); if (i) i.focus(); }, 0); } }
  else if (k === 'app') {
    const a = c.id ? byId('apps', c.id) : { id: uid(), docs: DEFAULT_DOCS.map(t => ({ t, d: false })), letters: [] };
    const checked = fd.getAll('doc').map(Number);
    a.docs = (a.docs || []).map((d, i) => ({ t: d.t, d: checked.includes(i) }));
    if (g('newdoc')) a.docs.push({ t: g('newdoc'), d: false });
    a.letters = (a.letters || []).map((l, i) => ({ who: l.who, st: g('letter' + i) || l.st }));
    if (g('newletter')) a.letters.push({ who: g('newletter'), st: 'pedir' });
    Object.assign(a, { uni: g('uni'), program: g('program'), deadline: g('deadline') || null, status: g('status') || 'idea', url: g('url'), notes: g('notes'), kind: g('kind') || 'programa', yearly: !!fd.get('yearly') });
    if (!c.id && sheetCtxPreset) { if (sheetCtxPreset.call) a.call = sheetCtxPreset.call; if (sheetCtxPreset.group) a.group = sheetCtxPreset.group; sheetCtxPreset = null; }
    if (!c.id) db.apps.push(a);
    const reopen = g('newdoc') || g('newletter');
    commit(); if (reopen) editApp(a.id); else { closeSheet(); toast('Guardado'); }
  }
  else if (k === 'resume') { const t = byId('tasks', f.dataset.id); if (t) { t.resume = g('resume') || null; if (g('jol')) t.jol = (t.jol || []).concat([{ d: T(), v: +g('jol') }]).slice(-30); } closeSheet(); commit(); toast(t && t.resume ? 'Apuntado: lo verás al volver a esta tarea' : 'Sesión terminada'); }
  else if (k === 'closeFirst') {
    const fid = g('first'); db.tasks.forEach(t => { if (t.first) t.first = null; });
    if (fid) { const t = byId('tasks', fid); if (t) { t.first = addDays(T(), 1); t.plan = addDays(T(), 1); } }
    db.settings.lastClose = T(); closeSheet(); commit(); toast('Jornada cerrada. Hasta mañana'); setTimeout(() => openStories(), 400);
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


/* =====================================================================
   ETAPA 6 · Carrera, estudio con ciencia, personas y magia
   ===================================================================== */
const PLUS6_FORMS = new Set(['lockOn', 'lockPin', 'cvEntry', 'cvSec', 'cvHead', 'ghConnect', 'person', 'pAsk', 'conf', 'group', 'qAdd', 'q', 'qAns', 'iqAdd', 'arxivCfg', 'recall', 'woop', 'fresh', 'pushCfg', 'inboxCfg']);
const dl = (name, text, type = 'text/plain') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
const copyText = async t => { try { await navigator.clipboard.writeText(t); toast('Copiado'); } catch (e) { toast('No se pudo copiar'); } };
const texEsc = s => String(s || '').replace(/\\/g, '\\textbackslash{}').replace(/([&%$#_{}])/g, '\\$1').replace(/~/g, '\\textasciitilde{}').replace(/\^/g, '\\textasciicircum{}');
const texEscM = s => String(s || '').split(/(\$[^$]+\$)/).map((p, i) => i % 2 ? p : texEsc(p)).join('');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const loadScript = (src, integrity) => new Promise((res, rej) => { if ([...document.scripts].some(s => s.src === src)) return res(); const s = document.createElement('script'); s.src = src; if (integrity) { s.integrity = integrity; s.crossOrigin = 'anonymous'; } s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); });
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const stars = n => '★'.repeat(n || 0) + '☆'.repeat(5 - (n || 0));
const avg = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
const n1 = x => String(Math.round(x * 10) / 10).replace('.', ',');

/* ---------- Carrera: vista con pestañas ---------- */
const CTABS = [['meritos', 'CV'], ['becas', 'Becas'], ['red', 'Red'], ['congresos', 'Congresos'], ['grupos', 'Grupos'], ['preguntas', 'Preguntas'], ['entrevistas', 'Entrevistas'], ['arxiv', 'arXiv']];
function vCarrera() {
  const tab = CTABS.some(x => x[0] === ui.ctab) ? ui.ctab : 'meritos';
  const body = { meritos: cCV, becas: cBecas, red: cRed, congresos: cCongresos, grupos: cGrupos, preguntas: cPreguntas, entrevistas: cEntrevistas, arxiv: cArxiv }[tab]();
  return topbar('Carrera', 'Investigación, méritos y contactos') + `<div class="ctabs" role="tablist">${CTABS.map(([k, n]) => `<button class="ctab ${k === tab ? 'on' : ''}" role="tab" aria-selected="${k === tab}" data-a="ctab" data-k="${k}">${n}</button>`).join('')}</div>${body}`;
}

/* ---- CV vivo: una sola fuente para el CV (LaTeX) y tu web ---- */
const WEB_T = [['', 'No sale en la web'], ['research', 'Investigación'], ['publications', 'Publicaciones'], ['talks', 'Charlas'], ['outreach', 'Docencia y divulgación'], ['service', 'Méritos y distinciones']];
const SEC_KIND = [['entries', 'Entradas'], ['pubs', 'Publicaciones'], ['refs', 'Referencias']];
const BLANK_CV = () => ({ v: 1, header: { name: db.settings.name || '', email: '', linkedin: '', web: '', orcid: '', city: { es: '', en: '' } }, pdf: { en: 'CV.pdf', es: 'CV ES.pdf' }, pages: { en: 'index.html', es: 'es/index.html' },
  sections: [['education', 'Formación', 'Education'], ['honors', 'Becas y distinciones', 'Honors and Distinctions'], ['research', 'Experiencia investigadora', 'Research Experience', { sep: true, web: 'research' }], ['pubs', 'Publicaciones', 'Publications', { kind: 'pubs', web: 'publications', webReverse: true }], ['talks', 'Charlas', 'Talks', { italicTitle: true, web: 'talks', webReverse: true }], ['service', 'Servicio académico', 'Academic Service'], ['skills', 'Competencias', 'Skills'], ['refs', 'Referencias', 'References', { kind: 'refs' }]]
    .map(([id, es, en, o]) => Object.assign({ id, title: { es, en }, kind: 'entries', entries: [] }, o || {})) });
const cvDoc = () => (db.cvdoc[0] || null);
const cvData = () => (cvDoc() || {}).cv;
const L2 = (o, l) => (o && typeof o === 'object' ? o[l] || '' : o || '');
const cvSec = id => (cvData().sections || []).find(s => s.id === id);
function cvSave() { const d = cvDoc(); d.cv = JSON.parse(JSON.stringify(d.cv)); d.edited = Date.now(); }
function cvMigrateMerits(cv) {
  const map = { pub: 'pubs', charla: 'talks', estancia: 'research', beca: 'honors', congreso: 'engagement', resena: 'service', docencia: 'outreach', divulgacion: 'outreach', otro: 'honors' };
  for (const m of db.merits || []) {
    let s = cv.sections.find(x => x.id === map[m.type]);
    if (!s) { s = { id: map[m.type], title: { es: m.type, en: m.type }, kind: 'entries', entries: [] }; cv.sections.push(s); }
    if (s.entries.some(e => e.fromMerit === m.id)) continue;
    s.entries.push(s.kind === 'pubs' ? { id: uid(), fromMerit: m.id, authors: { es: m.who || '', en: m.who || '' }, title: { es: m.title, en: m.titleEn || m.title }, meta: { es: m.place || '', en: m.place || '' } }
      : { id: uid(), fromMerit: m.id, start: (m.date || '').slice(0, 7), end: m.end ? m.end.slice(0, 7) : '', title: { es: m.title, en: m.titleEn || m.title }, sub: { es: m.place || '', en: m.place || '' }, desc: { es: m.notes || '', en: '' } });
  }
}
async function cvStart(fromWeb) {
  let cv = BLANK_CV();
  if (fromWeb) { try { cv = await (await fetch('./web/cv-inicial.json')).json(); } catch (e) { toast('No se pudo cargar el CV de la web'); return; } }
  cvMigrateMerits(cv);
  db.cvdoc = [{ id: 'main', cv, edited: Date.now() }]; commit(); toast(fromWeb ? 'Tu CV actual ya está en la Centralita' : 'CV creado');
}
function cvDateLabel(e, l) { const d = CVBuild.dateText(e, l, false); return d.main ? d.main.replace('\u0001', ' – ') + (d.note ? ` (${d.note})` : '') : ''; }
function cCV() {
  if (!window.CVBuild) return '<section class="card"><p class="empty">Cargando…</p></section>';
  const cv = cvData();
  if (!cv) return `<section class="card"><h2>Tu CV, siempre al día</h2><p class="small muted" style="margin:0">Apunta aquí cada mérito una sola vez. La Centralita genera tu CV en LaTeX, en español y en inglés, con tu formato, y actualiza tu web académica cuando publicas.</p>
    <div class="foot"><button class="btn pri" data-a="cvStartWeb">Importar el CV de mi web</button><button class="btn" data-a="cvStartBlank">Empezar en blanco</button></div></section>`;
  const l = ui.cvl || 'es'; const gh = ghCfg();
  return `<div class="toolbar"><div class="seg"><button class="${l === 'es' ? 'on' : ''}" data-a="cvLang" data-k="es">Español</button><button class="${l === 'en' ? 'on' : ''}" data-a="cvLang" data-k="en">English</button></div><span class="grow"></span>
      <button class="btn sm" data-a="cvHead">${ic('ajustes', 15)}Datos personales</button><button class="btn sm" data-a="cvTexDl" data-k="${l}">Descargar .tex</button><button class="btn sm" data-a="aneca">Resumen ANECA</button>
      <button class="btn sm" data-a="cvPull">${ic('sync', 15)}Traer de mi web</button><button class="btn sm" data-a="ghPreview">${ic('ojo', 15)}Vista previa</button>${gh.token ? `<button class="btn sm pri" data-a="ghPublish">${ic('web', 15)}Publicar en mi web</button>` : `<button class="btn sm pri" data-a="ghConnect">${ic('web', 15)}Conectar mi web</button>`}</div>
    ${gh.token && cvDoc().edited > (gh.published || 0) ? `<p class="small next" style="margin:0 0 8px">Tienes cambios sin publicar en tu web.</p>` : gh.published ? `<p class="small muted" style="margin:0 0 8px">Publicado en tu web ${esc(ago(gh.published))}.</p>` : ''}
    ${cv.sections.map((s, si) => { const es = s.entries || []; return `<section class="card cvsec ${s.cv === false ? 'webonly' : ''}"><div class="card-h"><h2>${esc(L2(s.title, l))}</h2><span class="small muted">${s.cv === false ? 'solo en la web, no sale en el CV' : ''}${s.web ? ` · web: ${esc((WEB_T.find(w => w[0] === s.web) || [])[1] || s.web)}` : ''}</span><span class="grow"></span>
      <button class="mini" data-a="cvSecUp" data-id="${esc(s.id)}" aria-label="Subir sección" ${si ? '' : 'disabled'}>${ic('up', 14)}</button><button class="mini" data-a="cvSecEdit" data-id="${esc(s.id)}" aria-label="Editar sección">${ic('lapiz', 14)}</button></div>
      ${es.map((e, ei) => { const lx = ['title', 'sub', 'desc', 'authors'].some(f => String(L2(e[f], l)).trim()) ? l : (l === 'es' ? 'en' : 'es'); const t = s.kind === 'pubs' ? `${CVBuild.mdHtml(L2(e.authors, lx), true)}, <i>${CVBuild.mdHtml(L2(e.title, lx))}</i>` : CVBuild.mdHtml(L2(e.title, lx) || L2(e.webTitle, lx) || String(L2(e.desc, lx)).split('\n')[0].replace(/^[-•]\s+/, '').slice(0, 90)); const hasL = x => ['title', 'sub', 'desc', 'authors'].some(f => String(L2(e[f], x)).trim()); const tags = [e.cv === false ? 'solo web' : '', hasL('es') && !hasL('en') ? 'solo en español' : '', hasL('en') && !hasL('es') ? 'solo en inglés' : '', (e.web === undefined ? s.web : e.web) && s.cv !== false && e.cv !== false ? 'también en la web' : ''].filter(Boolean);
        return `<div class="cvrow"><button class="mrow" data-a="cvEntry" data-s="${esc(s.id)}" data-id="${esc(e.id)}"><em>${esc(cvDateLabel(e, l))}</em><span><span class="md">${t || '<span class="muted">(sin título)</span>'}</span>${tags.length ? `<span class="small muted"> · ${tags.join(' · ')}</span>` : ''}</span></button><button class="mini" data-a="cvEntryUp" data-s="${esc(s.id)}" data-id="${esc(e.id)}" aria-label="Subir" ${ei ? '' : 'disabled'}>${ic('up', 13)}</button><button class="mini" data-a="cvEntryDown" data-s="${esc(s.id)}" data-id="${esc(e.id)}" aria-label="Bajar" ${ei < es.length - 1 ? '' : 'disabled'}>${ic('down', 13)}</button></div>`; }).join('')}
      <button class="btn sm ghost" data-a="cvEntryNew" data-s="${esc(s.id)}">${ic('mas1', 14)}Añadir</button></section>`; }).join('')}
    <div class="foot"><button class="btn" data-a="cvSecNew">${ic('mas1', 15)}Nueva sección</button></div>`;
}
const bil = (name, label, o, opts = {}) => `<div class="f"><span>${label}${opts.hint ? ` <span class="small muted">${opts.hint}</span>` : ''}</span><div class="bil"><label><em>ES</em>${opts.area ? `<textarea name="${name}_es" rows="${opts.rows || 3}">${esc(L2(o, 'es'))}</textarea>` : `<input name="${name}_es" value="${esc(L2(o, 'es'))}">`}</label><label><em>EN</em>${opts.area ? `<textarea name="${name}_en" rows="${opts.rows || 3}">${esc(L2(o, 'en'))}</textarea>` : `<input name="${name}_en" value="${esc(L2(o, 'en'))}">`}</label></div></div>`;
function editCvEntry(secId, id, preset) {
  const s = cvSec(secId); if (!s) return; const e = id ? s.entries.find(x => x.id === id) : Object.assign({ title: { es: '', en: '' } }, preset || {});
  const pubs = s.kind === 'pubs', refs = s.kind === 'refs';
  const webSel = e.web === undefined ? '__inherit' : e.web;
  openSheet(`<form data-f="cvEntry" class="wide"><h2>${id ? 'Editar' : 'Nueva entrada'} · ${esc(L2(s.title, 'es'))}</h2>
    ${pubs ? `${bil('authors', 'Autores', e.authors, { hint: '(tu nombre entre **asteriscos** sale en negrita)' })}${bil('title', 'Título', e.title)}${bil('meta', 'Estado', e.meta, { hint: '(«Preprint (2026)», «Manuscrito en preparación (2026)»…)' })}<label class="f">arXiv <span class="small muted">(solo el número)</span><input name="arxiv" value="${esc(e.arxiv || '')}" placeholder="2609.15690"></label>`
      : `${!refs ? `<div class="row"><label class="f">Desde <span class="small muted">(2026 o 2026-08)</span><input name="start" value="${esc(e.start || '')}" placeholder="2026-08"></label><label class="f">Hasta<input name="end" value="${esc(e.end === 'now' ? '' : e.end || '')}" placeholder="2026-09"></label></div>
      <div class="row"><label class="check"><input type="checkbox" name="now" ${e.end === 'now' ? 'checked' : ''}>Hasta la actualidad</label><label class="check"><input type="checkbox" name="expected" ${e.expected ? 'checked' : ''}>Fecha prevista</label></div>` : ''}
      ${bil('title', refs ? 'Nombre' : 'Título', e.title, { hint: refs ? '' : '(puede ir vacío para un párrafo suelto)' })}${bil('sub', refs ? 'Puesto' : 'Lugar o institución', e.sub)}
      ${bil('desc', refs ? 'Contacto' : 'Descripción', e.desc, { area: true, rows: 5, hint: '(una línea por párrafo · **negrita**, *cursiva*, $fórmulas$ · «- » al principio para listas)' })}
      ${!refs ? `<label class="check"><input type="checkbox" name="cols2" ${e.cols2 ? 'checked' : ''}>Listas a dos columnas</label>` : ''}`}
    <div class="row"><label class="check"><input type="checkbox" name="cv" ${e.cv !== false ? 'checked' : ''}>Sale en el CV</label><label class="f">En la web<select name="web"><option value="__inherit" ${webSel === '__inherit' ? 'selected' : ''}>Como la sección (${esc((WEB_T.find(w => w[0] === (s.web || '')) || WEB_T[0])[1])})</option>${WEB_T.map(([k, n]) => `<option value="${k}" ${webSel === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <details class="webx" ${e.webTitle || e.webDesc || e.webSup || e.webSub ? 'open' : ''}><summary>Texto propio para la web <span class="small muted">(si lo dejas vacío, usa el del CV)</span></summary>
      ${bil('webTitle', 'Título en la web', e.webTitle)}${!pubs ? bil('webSub', 'Lugar en la web', e.webSub, { hint: '(«-» para no mostrarlo)' }) : ''}${bil('webDesc', pubs ? 'Resumen en la web' : 'Texto en la web', e.webDesc, { area: true, rows: 4 })}${!pubs ? bil('webSup', 'Línea final', e.webSup, { hint: '(«Supervised by…»)' }) : ''}
      <div class="row"><label class="f">Orden en la web <span class="small muted">(opcional, menor = antes)</span><input name="wo" type="number" value="${e.wo == null ? '' : esc(e.wo)}"></label>${!pubs ? `<label class="check" style="align-self:end"><input type="checkbox" name="webNoDesc" ${e.webNoDesc ? 'checked' : ''}>Sin texto en la web</label>` : ''}</div></details>
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="cvEntryDel">Eliminar</button>' : ''}${id ? `<label class="f" style="flex:none;margin:0"><select name="moveTo" aria-label="Mover a otra sección">${cvData().sections.map(x => opt(x.id, s.id, 'En: ' + L2(x.title, 'es'))).join('')}</select></label>` : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'cvEntry', sec: secId, id });
}
function editCvSection(id) {
  const s = id ? cvSec(id) : { title: { es: '', en: '' }, kind: 'entries', entries: [] };
  openSheet(`<form data-f="cvSec"><h2>${id ? 'Sección' : 'Nueva sección'}</h2>${bil('title', 'Título', s.title)}
    <div class="row"><label class="f">Tipo<select name="kind">${SEC_KIND.map(([k, n]) => opt(k, s.kind || 'entries', n)).join('')}</select></label><label class="f">En la web<select name="web">${WEB_T.map(([k, n]) => opt(k, s.web || '', n)).join('')}</select></label></div>
    <div class="row"><label class="check"><input type="checkbox" name="cv" ${s.cv !== false ? 'checked' : ''}>Sale en el CV</label><label class="check"><input type="checkbox" name="sep" ${s.sep ? 'checked' : ''}>Separador «· · ·» entre entradas</label></div>
    <div class="row"><label class="check"><input type="checkbox" name="italicTitle" ${s.italicTitle ? 'checked' : ''}>Títulos en cursiva</label><label class="check"><input type="checkbox" name="webReverse" ${s.webReverse ? 'checked' : ''}>En la web, en orden inverso</label></div>
    <div class="foot">${id && !s.entries.length ? '<button type="button" class="btn danger" data-a="cvSecDel">Eliminar</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'cvSec', id });
}
function editCvHead() {
  const cv = cvData(); const h = cv.header || {}; const one = v => L2(v, 'en') || L2(v, 'es');
  openSheet(`<form data-f="cvHead"><h2>Datos personales del CV</h2>
    <div class="row"><label class="f">Nombre<input name="name" value="${esc(one(h.name))}"></label><label class="f">LinkedIn <span class="small muted">(usuario)</span><input name="linkedin" value="${esc(one(h.linkedin))}"></label></div>
    <div class="row"><label class="f">Correo, tal como se ve<input name="email" value="${esc(one(h.email))}" placeholder="nombre[at]correo.com"></label><label class="f">Correo real <span class="small muted">(para el enlace)</span><input name="mail" value="${esc(one(h.mail))}" type="email"></label></div>
    <label class="f">Web, tal como se ve<input name="web" value="${esc(one(h.web))}"></label>
    ${bil('webUrl', 'Enlace de la web', h.webUrl, { hint: '(la versión en cada idioma)' })}
    ${bil('orcid', 'ORCID', h.orcid, { hint: '(déjalo vacío en un idioma para no mostrarlo)' })}
    ${bil('city', 'Ciudad', h.city)}
    <div class="sec">En tu web</div>
    ${bil('pdf', 'Nombre de los PDF', cv.pdf, { hint: '(se sustituyen al publicar)' })}
    <label class="check"><input type="checkbox" name="syncWeb" ${cv.syncWeb !== false ? 'checked' : ''}>Actualizar también las secciones de la web (investigación, publicaciones, charlas…)</label>
    <div class="foot"><span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`);
}
function anecaText() {
  const cv = cvData(); if (!cv) return '';
  return cv.sections.filter(s => s.cv !== false && s.kind !== 'refs').map(s => `${L2(s.title, 'es').toUpperCase()}\n` + (s.entries || []).filter(e => e.cv !== false).map(e => `- ${cvDateLabel(e, 'es') || '—'} · ${(s.kind === 'pubs' ? L2(e.authors, 'es') + ', ' + L2(e.title, 'es') + ', ' + L2(e.meta, 'es') : [L2(e.title, 'es'), L2(e.sub, 'es')].filter(Boolean).join(' · ') || String(L2(e.desc, 'es')).split('\n')[0]).replace(/\*\*|\*/g, '')}`).join('\n')).join('\n\n');
}
function cvAddEntry(secId, entry, sTitle) {
  const cv = cvData(); if (!cv) return false;
  let s = cvSec(secId); if (!s) { s = { id: secId, title: sTitle || { es: secId, en: secId }, kind: 'entries', entries: [] }; cv.sections.push(s); }
  s.entries.push(Object.assign({ id: uid() }, entry)); cvSave(); return true;
}

/* ---- publicar en tu web (GitHub) ---- */
const GHK = 'centralita.gh';
const ghCfg = () => { try { return JSON.parse(LS.get(GHK) || '{}'); } catch (e) { return {}; } };
const ghSet = o => LS.set(GHK, JSON.stringify(Object.assign(ghCfg(), o)));
const b64utf8 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 0x8000) o += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(o); };
const utf8b64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
async function gh(path, opt = {}, token) {
  const r = await fetch('https://api.github.com' + path, Object.assign({}, opt, { headers: Object.assign((token || ghCfg().token) ? { Authorization: 'Bearer ' + (token || ghCfg().token) } : {}, { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, opt.body ? { 'Content-Type': 'application/json' } : {}) }));
  if (r.status === 404 && opt.allow404) return null;
  if (!r.ok) { let m = ''; try { m = (await r.json()).message; } catch (e) { /* nada */ } const err = new Error(m || 'HTTP ' + r.status); err.status = r.status; throw err; }
  return r.status === 204 ? {} : r.json();
}
async function ghPut(repo, path, text, msg) {
  const cur = await gh(`/repos/${repo}/contents/${encodeURI(path)}`, { allow404: true });
  if (cur && cur.content && utf8b64(cur.content) === text) return false;
  await gh(`/repos/${repo}/contents/${encodeURI(path)}`, { method: 'PUT', body: JSON.stringify({ message: msg, content: b64utf8(text), sha: cur ? cur.sha : undefined }) });
  return true;
}
async function ghFiles() {
  const get = async p => (await fetch(p, { cache: 'no-cache' })).text();
  return { 'centralita/cvbuild.js': await get('./web/cvbuild.js'), 'centralita/build.mjs': await get('./web/build.mjs'), '.github/workflows/centralita-cv.yml': await get('./web/workflow/centralita-cv.yml') };
}
function ghConnectSheet(msg) {
  const c = ghCfg();
  openSheet(`<form data-f="ghConnect"><h2>Conectar tu web</h2><p class="small muted" style="margin:0">Se hace una sola vez y tarda unos 3 minutos. Después, publicar será pulsar un botón: no tendrás que volver a entrar en GitHub.</p>
    <ol class="steps small"><li>Abre <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">esta página de GitHub</a> (ya con tu sesión iniciada).</li>
      <li>Ponle de nombre <b>Centralita</b> y la caducidad más larga que te deje.</li>
      <li>En <b>Repository access</b> elige <b>Only select repositories</b> y marca tu web (<code>usuario.github.io</code>).</li>
      <li>En <b>Permissions → Repository permissions</b>, pon en <b>Read and write</b>: <b>Contents</b>, <b>Workflows</b> y <b>Pages</b>; y en <b>Read-only</b>: <b>Actions</b>.</li>
      <li>Pulsa <b>Generate token</b>, cópialo y pégalo aquí.</li></ol>
    ${msg ? `<p class="small od" style="margin:0">${esc(msg)}</p>` : ''}
    <label class="f">Token<input name="token" type="password" autocomplete="off" value="${esc(c.token || '')}" placeholder="github_pat_…" required></label>
    <label class="f">Repositorio de tu web <span class="small muted">(si lo dejas vacío, uso usuario.github.io)</span><input name="repo" value="${esc(c.repo || '')}" placeholder="usuario/usuario.github.io"></label>
    <p class="small muted" style="margin:0">El token se guarda solo en este dispositivo y solo da acceso al repositorio de tu web.</p>
    <div class="foot">${c.token ? '<button type="button" class="btn ghost" data-a="ghForget">Desconectar</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Conectar e instalar</button></div></form>`);
}
async function ghConnect(token, repo) {
  openSheet('<h2>Conectando con tu web…</h2><div class="spinner" aria-hidden="true"></div><p class="small muted" id="ghst">Comprobando el token</p>');
  const st = t => { const el = $('#ghst'); if (el) el.textContent = t; };
  try {
    const me = await gh('/user', {}, token);
    repo = repo || `${me.login}/${me.login}.github.io`; if (!repo.includes('/')) repo = me.login + '/' + repo;
    await gh(`/repos/${repo}`, {}, token);
    ghSet({ token, repo, login: me.login });
    st('Instalando el generador del CV en tu web');
    const files = await ghFiles();
    for (const [p, txt] of Object.entries(files)) { st('Subiendo ' + p); await ghPut(repo, p, txt, 'Centralita: instalar el generador del CV'); }
    closeSheet(); toast('Web conectada. Ya puedes publicar tu CV'); render();
  } catch (e) {
    ghConnectSheet(e.status === 401 ? 'GitHub no acepta ese token: revisa que lo has copiado entero.' : e.status === 403 ? 'Al token le faltan permisos (Contents, Workflows y Pages en lectura y escritura).' : e.status === 404 ? 'No encuentro ese repositorio o el token no tiene acceso a él.' : 'No se pudo conectar: ' + e.message);
  }
}
let ghPoll = null;
/* ---------- vista previa de lo que se va a subir a la web ---------- */
async function ghFile(repo, path) {
  const cur = await gh(`/repos/${repo}/contents/${encodeURI(path)}`, { allow404: true });
  return cur && cur.content ? utf8b64(cur.content) : null;
}
// el CV tal y como saldrá en el PDF (aproximado: el PDF definitivo lo genera LaTeX al publicar)
function cvPreviewHtml(cv, l) {
  const B = CVBuild, tx = (v) => (v && typeof v === 'object' ? (v[l] != null ? v[l] : v.es || v.en || '') : (v || ''));
  const md = t => B.mdHtml(t), h = cv.header || {}, H = k => tx(h[k]);
  const contact = [H('email'), H('linkedin') && 'LinkedIn: ' + H('linkedin'), H('web') && 'Web: ' + H('web'), H('orcid') && 'ORCID: ' + H('orcid'), H('city')].filter(Boolean).map(x => esc(x)).join('<br>');
  const has = e => ['title', 'sub', 'desc', 'authors'].some(f => String(tx(e[f])).trim());
  const date = e => { const d = B.dateText(e, l, false); return d.main ? esc(d.main).replace('\u0001', ' – ') + (d.note ? ` (${esc(d.note)})` : '') : ''; };
  const items = e => {
    const out = []; if (tx(e.title) || date(e)) out.push(`<div class="cvp-e"><b>${md(tx(e.title))}</b><i>${date(e)}</i></div>`);
    if (tx(e.sub)) out.push(`<div class="cvp-s"><i>${md(tx(e.sub))}</i></div>`);
    const li = [];
    for (const raw of String(tx(e.desc)).split('\n')) { const ln = raw.trim(); if (!ln) continue; if (/^[-•] /.test(ln)) li.push(`<li>${md(ln.slice(2))}</li>`); else { if (li.length) { out.push(`<ul class="${e.cols2 ? 'c2' : ''}">${li.join('')}</ul>`); li.length = 0; } out.push(`<p>${md(ln)}</p>`); } }
    if (li.length) out.push(`<ul class="${e.cols2 ? 'c2' : ''}">${li.join('')}</ul>`);
    return out.join('');
  };
  const secs = (cv.sections || []).filter(s => s.cv !== false).map(s => {
    const es = (s.entries || []).filter(e => e.cv !== false && has(e)); const t = tx(s.title); if (!es.length || !t) return '';
    let body;
    if (s.kind === 'pubs') body = `<ul class="pubs">${es.map(e => `<li>${md(tx(e.authors))}, <i>${md(tx(e.title))}</i>${tx(e.meta) ? ', ' + md(tx(e.meta)) : ''}.${e.arxiv ? ' arXiv:' + esc(e.arxiv) + '.' : ''}</li>`).join('')}</ul>`;
    else if (s.kind === 'refs') body = `<div class="refs" style="grid-template-columns:repeat(${es.length},1fr)">${es.map(e => `<div>${items(e)}</div>`).join('')}</div>`;
    else body = es.map(items).join(s.sep ? '<div class="sep">·&nbsp;&nbsp;·&nbsp;&nbsp;·</div>' : '');
    return `<h3>${md(t)}</h3>${body}`;
  }).join('');
  return `<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><style>
    body{margin:0;background:#e9e9e4;font:11pt/1.35 "Palatino Linotype","Book Antiqua",Palatino,"TeX Gyre Pagella",serif;color:#111}
    .pg{background:#fff;width:794px;box-sizing:border-box;margin:16px auto;padding:46px 58px;box-shadow:0 2px 14px rgba(0,0,0,.18)}
    header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:18px}
    header h1{font-size:25pt;margin:0;font-weight:700} header div{text-align:right;font-size:12pt}
    h3{font-variant:small-caps;color:#008B72;font-size:14.5pt;border-bottom:1px solid #008B72;margin:14px 0 6px;padding-bottom:1px}
    .cvp-e{display:flex;justify-content:space-between;gap:12px;margin-top:5px} .cvp-e i{white-space:nowrap}
    p{margin:2px 0} ul{margin:2px 0 2px 1.1em;padding:0} ul.c2{columns:2;font-size:10pt} .sep{text-align:center;margin:4px 0;color:#444}
    .pubs{list-style:none;margin-left:0} .refs{display:grid;gap:12px;font-size:9.5pt} a{color:#073528}
    .note{width:794px;margin:12px auto 0;font:12px system-ui,sans-serif;color:#555;text-align:center} body{min-width:826px}
  </style></head><body><p class="note">Vista previa aproximada. El PDF definitivo (con tu plantilla LaTeX) se genera al publicar.</p><div class="pg"><header><h1>${esc(H('name'))}</h1><div>${contact}</div></header>${secs}</div></body></html>`;
}
// el CV es una hoja A4: en pantallas estrechas se ve entera, reducida, en vez de apretarse
function prevDoc(i) {
  const p = ui.ghPrev && ui.ghPrev[i]; if (!p) return '';
  if (!p.l.startsWith('cv-')) return p.doc;
  const f = $('#panel .prevframe'); const w = f ? f.clientWidth : 900; const z = Math.min(1, Math.max(0.3, (w - 6) / 830));
  return z < 1 ? p.doc.replace('</head>', `<style>html{zoom:${z.toFixed(3)}}</style></head>`) : p.doc;
}
async function ghPreview() {
  const c = ghCfg(); const cv = cvData(); if (!cv) return;
  // sin conectar la web también se puede ver: el CV siempre, y la web si se sabe cuál es (es pública)
  c.repo = c.repo || cv.repo || '';
  openSheet('<h2>Vista previa</h2><div class="spinner" aria-hidden="true"></div><p class="small muted">Preparando cómo quedará tu web…</p>');
  sheet.classList.add('wide');
  try {
    const host = c.repo ? 'https://' + c.repo.split('/')[1] + '/' : '';
    const pages = []; const changes = [];
    for (const l of c.repo ? ['en', 'es'] : []) {
      const path = (cv.pages || {})[l] || (l === 'en' ? 'index.html' : 'es/index.html');
      let html0 = null; try { html0 = await ghFile(c.repo, path); } catch (e) { if (c.token) throw e; } if (html0 == null) continue;
      const secs = CVBuild.webSections(cv, l);
      const { html } = CVBuild.applyWeb(html0, secs);
      const sec = h => { const o = {}; for (const m of h.matchAll(/<section id="([^"]+)">([\s\S]*?)\n\s*<\/section>/g)) o[m[1]] = m[2].replace(/\s+/g, ' ').trim(); return o; };
      const a = sec(html0), b = sec(html); const diff = Object.keys(b).filter(k => a[k] !== b[k]);
      const h2 = k => ((html.match(new RegExp(`<section id="${k}">\\s*<h2>([\\s\\S]*?)</h2>`)) || [])[1] || k).replace(/<[^>]+>/g, '').trim();
      for (const k of diff) changes.push(h2(k) + (l === 'en' ? ' (inglés)' : ' (español)'));
      const base = host + path.replace(/[^/]*$/, '');
      // rutas relativas → absolutas; sin scripts; lo que cambia, resaltado
      let doc = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/(src|href)="(?!https?:|data:|#|mailto:|tel:)([^"]+)"/g, (m, at, u) => `${at}="${new URL(u, base).href}"`);
      for (const k of diff) doc = doc.replace(`<section id="${k}">`, `<section id="${k}" style="outline:3px dashed #e8a33d;outline-offset:8px;border-radius:4px">`);
      doc = doc.replace('</head>', '<style>a{pointer-events:none}</style></head>');
      pages.push({ l, doc });
    }
    const cvTab = l => ({ l: 'cv-' + l, doc: cvPreviewHtml(cv, l) });
    ui.ghPrev = [...pages, cvTab('en'), cvTab('es')]; ui.ghPrevI = 0;
    const tabs = ui.ghPrev.map((p, i) => `<button type="button" class="${i ? '' : 'on'}" data-a="ghPrevTab" data-k="${i}">${{ en: 'Web (inglés)', es: 'Web (español)', 'cv-en': 'CV (inglés)', 'cv-es': 'CV (español)' }[p.l]}</button>`).join('');
    openSheet(`<h2>Vista previa</h2>
      <p class="small" style="margin:0">${changes.length ? `Cambia${changes.length > 1 ? 'n' : ''} <b>${changes.length}</b> apartado${changes.length > 1 ? 's' : ''} de tu web (marcado${changes.length > 1 ? 's' : ''} en naranja): ${esc(changes.join(', '))}.` : pages.length ? 'Tu web se queda igual; solo se regeneran los PDF del CV.' : 'Así quedará tu CV. Cuando conectes tu web, aquí verás también cómo queda la página y qué apartados cambian.'}</p>
      <div class="seg" role="tablist">${tabs}</div>
      <iframe class="prevframe" title="Vista previa" sandbox referrerpolicy="no-referrer"></iframe>
      <div class="foot"><button class="btn" data-a="close">Cerrar</button><span class="grow"></span>${c.token ? `<button class="btn pri" data-a="ghPublishGo">${ic('web', 15)}Publicar así</button>` : `<button class="btn pri" data-a="ghConnect">${ic('web', 15)}Conectar mi web para publicar</button>`}</div>`);
    sheet.classList.add('wide');
    { const f = $('#panel .prevframe'); if (f) f.srcdoc = prevDoc(0); }
  } catch (e) { openSheet(`<h2>Vista previa</h2><p class="small">${esc(e.status === 401 ? 'El permiso de GitHub ha caducado: vuelve a conectar tu web.' : 'No se ha podido preparar: ' + (e.message || e))}</p><div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button><button class="btn pri" data-a="ghPublishGo">Publicar igualmente</button></div>`); }
}
/* ---------- traer el CV que hay en la web (por si se ha cambiado fuera de la app) ---------- */
const cvRepo = () => { const c = ghCfg(), cv = cvData() || {}; if (c.repo || cv.repo) return c.repo || cv.repo; const w = String(L2((cv.header || {}).web, 'es')).replace(/^https?:\/\//, '').replace(/\/.*$/, ''); const m = w.match(/^([\w-]+)\.github\.io$/i); return m ? `${m[1]}/${w}` : ''; };
const cvCanon = x => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).filter(q => v[q] !== '' && v[q] !== false && v[q] != null || q === 'cv' || q === 'web' || q === 'syncWeb').sort().map(q => [q, v[q]])) : v));
function cvDiff(a, b) {
  const flat = cv => { const o = new Map(); for (const s of cv.sections || []) { o.set('§' + s.id, { n: L2(s.title, 'es') || L2(s.title, 'en'), v: cvCanon(Object.assign({}, s, { entries: 0 })), ord: (s.entries || []).map(e => e.id) }); for (const e of s.entries || []) o.set(s.id + '/' + e.id, { n: `${L2(s.title, 'es') || L2(s.title, 'en')}: ${(L2(e.title, 'es') || L2(e.title, 'en') || String(L2(e.desc, 'es') || L2(e.desc, 'en')).split('\n')[0]).replace(/\*/g, '').slice(0, 80)}`, v: cvCanon(e) }); } return o; };
  const A = flat(a), B = flat(b), out = [];
  for (const [k, x] of B) if (!A.has(k)) out.push(['Nuevo', x.n]); else if (A.get(k).v !== x.v) out.push(['Cambia', x.n]);
    else if (x.ord && A.get(k).ord) { const a = A.get(k).ord.filter(i => x.ord.includes(i)), b = x.ord.filter(i => a.includes(i)); if (a.join() !== b.join()) out.push(['Cambia', x.n + ' (el orden)']); }
  for (const [k, x] of A) if (!B.has(k)) out.push(['Se quita', x.n]);
  if (cvCanon(Object.assign({}, a, { sections: 0 })) !== cvCanon(Object.assign({}, b, { sections: 0 }))) out.push(['Cambia', 'Datos personales y ajustes']);
  return out;
}
async function cvPull() {
  const repo = cvRepo(); if (!repo) return toast('No sé cuál es tu web: escríbela en Datos personales');
  openSheet(`<h2>${ic('sync', 18)} Traer de mi web</h2><div class="spinner" aria-hidden="true"></div><p class="small muted">Mirando el CV que hay en tu web…</p>`);
  try {
    const raw = await ghFile(repo, 'centralita/cv.json'); if (!raw) throw new Error('tu web todavía no tiene un CV de la Centralita');
    const cv = JSON.parse(raw); if (!cv || !Array.isArray(cv.sections)) throw new Error('el CV de la web no se puede leer');
    const d = cvDiff(cvData(), cv);
    if (!d.length) { closeSheet(); return toast('Ya son iguales: no hay nada que traer'); }
    ui.cvPulled = cv;
    const tag = { 'Nuevo': 'nuevo', 'Cambia': 'cambia', 'Se quita': 'quita' };
    openSheet(`<h2>${ic('sync', 18)} Traer de mi web</h2><p class="small muted" style="margin:0">El CV de tu web no es igual que el de aquí. Si lo traes, la Centralita se queda como la web. Esto es lo que cambia:</p>
      <ul class="cvdiff">${d.map(([t, n]) => `<li><span class="cvtag ${tag[t] || ''}">${t}</span><span>${esc(n)}</span></li>`).join('')}</ul>
      <p class="small muted" style="margin:0">Si aquí tenías cambios sin publicar en esos apartados, se pierden. Después puedes deshacerlo.</p>
      <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Dejarlo como está</button><button class="btn pri" data-a="cvPullGo">Traer</button></div>`);
  } catch (e) { openSheet(`<h2>${ic('sync', 18)} Traer de mi web</h2><p class="small" style="margin:0">${e.status === 401 ? 'El permiso de GitHub ha caducado: vuelve a conectar tu web.' : 'No se ha podido: ' + esc(e.message || String(e))}</p><div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`); }
}
function cvPullGo() {
  const cv = ui.cvPulled; if (!cv) return; const old = cvData(); ui.cvPulled = null;
  cvDoc().cv = cv; cvSave(); ghSet({ published: Date.now() }); closeSheet(); commit();
  toast('Tu CV ya está como en la web', 'Deshacer', () => { cvDoc().cv = old; cvSave(); commit(); });
}
async function ghPublish() {
  const c = ghCfg(); const cv = cvData(); if (!c.token || !cv) return;
  clearInterval(ghPoll);
  openSheet('<h2>Publicando tu CV…</h2><div class="spinner" aria-hidden="true"></div><p class="small muted" id="ghst">Enviando los datos a tu web</p>');
  const st = (t, done) => { const el = $('#ghst'); if (el) el.innerHTML = t; if (done) { const sp = $('#panel .spinner'); if (sp) sp.remove(); } };
  try {
    const t0 = new Date(Date.now() - 5000).toISOString();
    const files = await ghFiles();
    for (const [p, txt] of Object.entries(files)) await ghPut(c.repo, p, txt, 'Centralita: actualizar el generador del CV');
    const changed = await ghPut(c.repo, 'centralita/cv.json', JSON.stringify(cv, null, 1) + '\n', 'CV actualizado desde la Centralita');
    ghSet({ published: Date.now() }); render();
    if (!changed) { st(`Tu web ya tenía esta versión del CV. <a href="https://${esc(c.repo.split('/')[1])}" target="_blank" rel="noopener">Ver tu web</a>`, true); return; }
    st('Datos enviados. GitHub está generando los PDF y actualizando la web (1–3 minutos)…');
    let n = 0;
    ghPoll = setInterval(async () => {
      if (++n > 60) { clearInterval(ghPoll); st('Está tardando más de lo normal. Puedes cerrar: seguirá en segundo plano.', true); return; }
      try {
        const r = await gh(`/repos/${c.repo}/actions/workflows/centralita-cv.yml/runs?per_page=1&created=%3E%3D${encodeURIComponent(t0)}`, { allow404: true });
        const run = r && r.workflow_runs && r.workflow_runs[0]; if (!run) return;
        if (run.status !== 'completed') { st(`Generando los PDF y la web… <span class="small">(${run.status === 'queued' ? 'en cola' : 'en marcha'})</span>`); return; }
        clearInterval(ghPoll);
        if (run.conclusion === 'success') { st(`Listo: tu CV y tu web están actualizados. <a href="https://${esc(c.repo.split('/')[1])}" target="_blank" rel="noopener">Ver tu web</a> <span class="small muted">(puede tardar un minuto más en verse)</span>`, true); toast('CV publicado'); }
        else st(`Algo falló al generar el CV. <a href="${esc(run.html_url)}" target="_blank" rel="noopener">Ver el detalle</a>. Si una fórmula tiene un error de LaTeX, corrígela y vuelve a publicar.`, true);
      } catch (e) { /* sin permiso para ver el estado: no pasa nada */ }
    }, 6000);
  } catch (e) { st(e.status === 401 ? 'El token ha caducado o ya no es válido. Vuelve a conectar tu web.' : 'No se pudo publicar: ' + esc(e.message), true); }
}

/* ---- Radar de convocatorias (becas) ---- */
const CALLS = [
  ['fpu', 'FPU · Formación de Profesorado Universitario', 'Ministerio', 'Contrato predoctoral de cuatro años para el doctorado en España, con docencia. Cuenta mucho la nota media.', 'Doctorado'],
  ['fpi', 'FPI · Formación de Personal Investigador', 'Agencia Estatal de Investigación', 'Contrato predoctoral ligado al proyecto de un grupo: eliges director y proyecto.', 'Doctorado'],
  ['inphinit', 'Doctorado INPhINIT', 'Fundación «la Caixa»', 'Contratos de doctorado en centros de excelencia de España y Portugal.', 'Doctorado'],
  ['lcpos', 'Becas de posgrado en el extranjero', 'Fundación «la Caixa»', 'Máster o doctorado en universidades de fuera de España.', 'Máster'],
  ['fulbright', 'Becas Fulbright', 'Comisión Fulbright', 'Máster o doctorado en Estados Unidos.', 'Máster'],
  ['daad', 'Becas DAAD', 'DAAD', 'Posgrado e investigación en Alemania.', 'Máster'],
  ['mundus', 'Erasmus Mundus', 'Comisión Europea', 'Másteres conjuntos entre varias universidades europeas, con becas completas.', 'Máster'],
  ['colab', 'Becas de colaboración', 'Ministerio', 'Colaborar con un departamento en el último curso del grado o en el máster.', 'Grado'],
  ['jae', 'JAE Intro', 'CSIC', 'Becas de introducción a la investigación en institutos del CSIC.', 'Grado'],
  ['escuelas', 'Escuelas de verano e invierno', 'RSME, EMS, CIMPA…', 'Cursos intensivos; muchas tienen ayudas de viaje y alojamiento.', 'Congresos'],
  ['viaje', 'Ayudas de viaje para congresos', 'Universidad, RSME, EMS…', 'Para presentar tu trabajo o asistir a congresos.', 'Congresos']
];
const gsearch = q => 'https://www.google.com/search?q=' + encodeURIComponent(q);
function cBecas() {
  const mine = db.apps.filter(a => a.kind === 'beca').sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
  return `<div class="toolbar"><span class="small muted grow">Las convocatorias se repiten cada año, pero las fechas cambian: busca la vigente, pon su plazo y la Centralita te avisará y creará los hitos hacia atrás.</span><a class="btn sm" href="#candidaturas">${ic('candidaturas', 15)}Ver tablero</a></div>
    ${mine.length ? `<section class="card"><div class="card-h"><h2>Las que sigues</h2></div>${mine.map(a => { const left = a.deadline ? daysBetween(T(), a.deadline) : null; return `<button class="mrow" data-a="openApp" data-id="${esc(a.id)}"><em class="${left !== null && left >= 0 && left < 21 ? 'od' : ''}">${a.deadline ? esc(fmt(a.deadline, { day: 'numeric', month: 'short' })) : 'sin plazo'}</em><span><b>${esc(a.program || a.uni)}</b> <span class="small muted">· ${esc((ST_APP.find(s => s[0] === a.status) || ST_APP[0])[1])}${left !== null && left >= 0 ? ' · ' + esc(inDays(left)) : ''}</span></span></button>`; }).join('')}</section>` : ''}
    <div class="notes">${CALLS.map(([k, n, org, what, lvl]) => { const on = mine.some(a => a.call === k); return `<section class="card call"><div class="card-h"><h2>${esc(n)}</h2><span class="pill">${esc(lvl)}</span></div><p class="small muted" style="margin:0">${esc(org)}</p><p class="small" style="margin:0">${esc(what)}</p>
      <div class="foot"><a class="btn sm ghost" href="${esc(gsearch(n + ' ' + org + ' convocatoria ' + new Date().getFullYear()))}" target="_blank" rel="noopener">${ic('buscar', 14)}Buscar la convocatoria</a><span class="grow"></span>${on ? '<span class="small muted">Siguiendo</span>' : `<button class="btn sm pri" data-a="callFollow" data-k="${k}">Seguir</button>`}</div></section>`; }).join('')}</div>`;
}

/* ---- Personas y red académica ---- */
const P_KIND = [['academico', 'Académico'], ['alumno', 'Alumno'], ['familia', 'Familia'], ['amigo', 'Amistad'], ['trabajo', 'Trabajo'], ['otro', 'Otro']];
const pFirst = p => norm(p.name).split(/\s+/)[0] || '';
function mentions(p, s) {
  if (!s || !p.name) return false; const n = norm(s); const full = norm(p.name);
  if (n.includes(full)) return true; const f = pFirst(p);
  return f.length >= 3 && new RegExp('(^|[^a-z0-9])' + reEsc(f) + '([^a-z0-9]|$)').test(n);
}
const followDue = p => p.every > 0 && !!p.last && daysBetween(p.last, T()) > p.every * 30;
const lastLabel = p => p.last ? (p.last === T() ? 'hoy' : 'hace ' + daysBetween(p.last, T()) + ' días') : 'sin registrar';
function personRow(p) {
  const due = followDue(p); const asks = (p.ask || []).filter(a => !a.d).length;
  return `<button class="mrow" data-a="openPerson" data-id="${esc(p.id)}"><em class="${due ? 'od' : ''}">${esc(lastLabel(p))}</em><span><b>${esc(p.name)}</b>${p.org ? `<span class="small muted"> · ${esc(p.org)}</span>` : ''}${asks ? `<span class="small next"> · ${asks} para preguntar</span>` : ''}${due ? '<span class="small od"> · toca escribirle</span>' : ''}</span></button>`;
}
function cRed() {
  const xs = db.people.filter(p => p.kind === 'academico').sort((a, b) => (followDue(b) - followDue(a)) || (a.last || '').localeCompare(b.last || ''));
  return `<div class="toolbar"><span class="small muted grow">Las cartas, las invitaciones y los puestos salen de relaciones que se cuidan. Pon cada cuánto quieres saber de cada persona y te avisará.</span><button class="btn sm pri" data-a="newPerson" data-k="academico">${ic('mas1', 15)}Nuevo contacto</button><a class="btn sm" href="#personas">Todas las personas</a></div>
    <section class="card">${xs.map(personRow).join('') || '<p class="empty">Supervisores, coautores, gente que conociste en estancias y congresos… Apunta dónde os conocisteis y de qué hablasteis.</p>'}</section>`;
}
function vPersonas() {
  const q = norm(ui.pq || '');
  const xs = db.people.filter(p => !q || norm([p.name, p.org, p.topics, p.where].join(' ')).includes(q));
  return topbar('Personas') + `<div class="toolbar"><input class="grow" id="pq" placeholder="Buscar persona…" value="${esc(ui.pq || '')}" data-in="pq" aria-label="Buscar persona" style="height:40px;border:1px solid var(--line);border-radius:10px;padding:0 12px;background:var(--card);color:var(--ink)"><button class="btn sm pri" data-a="newPerson">${ic('mas1', 15)}Nueva persona</button></div>
    ${P_KIND.map(([k, n]) => [k, n, xs.filter(p => (p.kind || 'otro') === k)]).filter(x => x[2].length).map(([k, n, ps]) => `<section class="card"><div class="card-h"><h2>${esc(n)}</h2><span class="small muted">${ps.length}</span></div>${ps.sort((a, b) => a.name.localeCompare(b.name)).map(personRow).join('')}</section>`).join('') || '<section class="card"><p class="empty">Cada persona tiene su ficha: lo pendiente con ella, lo que querías preguntarle, vuestras citas y correos. Antes de veros, la Centralita te lo recuerda.</p></section>'}`;
}
function personCtx(p) {
  const tasks = db.tasks.filter(t => !t.done && (mentions(p, t.title) || mentions(p, t.notes || '')));
  const evs = []; for (let i = 0; i < 30; i++) { const d = addDays(T(), i); for (const it of agendaOn(d)) if (it.k !== 'task' && mentions(p, it.title)) evs.push(Object.assign({ d }, it)); }
  const mails = (GC.mail || []).filter(m => (p.email && (m.fromAddr || '').toLowerCase() === p.email.toLowerCase()) || mentions(p, m.from)).slice(0, 5);
  const notes = db.notes.filter(n => mentions(p, n.text)).slice(0, 4);
  const stu = db.students.find(s => norm(s.name) === norm(p.name));
  return { tasks, evs, mails, notes, stu };
}
function openPerson(id) {
  const p = byId('people', id); if (!p) return;
  const c = personCtx(p); const asks = p.ask || [];
  const lastLesson = c.stu ? studentLessons(c.stu.id)[0] : null;
  openSheet(`<h2>${esc(p.name)}</h2><p class="small muted" style="margin:0">${esc([(P_KIND.find(k => k[0] === p.kind) || [])[1], p.org, p.where ? 'os conocisteis en ' + p.where : ''].filter(Boolean).join(' · '))}</p>
    <div class="row">${p.email ? `<a class="btn sm" href="mailto:${esc(p.email)}">${ic('correo', 14)}Correo</a>` : ''}${p.phone ? `<a class="btn sm wa" href="https://wa.me/${esc(p.phone.replace(/[^\d]/g, ''))}" target="_blank" rel="noopener">${ic('chat', 14)}WhatsApp</a>` : ''}${p.url ? `<a class="btn sm" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener">${ic('abrir', 14)}Web</a>` : ''}<span class="grow"></span><button class="btn sm pri" data-a="pTalk" data-id="${esc(p.id)}">Hemos hablado hoy</button></div>
    <p class="small ${followDue(p) ? 'od' : 'muted'}" style="margin:0">Último contacto: ${esc(lastLabel(p))}${p.every ? ` · quieres saber de ${p.kind === 'familia' || p.kind === 'amigo' ? 'esta persona' : 'él o ella'} cada ${p.every === 1 ? 'mes' : p.every + ' meses'}` : ''}</p>
    ${p.topics ? `<p class="small" style="margin:0"><b>Temas:</b> ${md1(p.topics)}</p>` : ''}
    <div class="sec">Para preguntarle</div><ul class="sublist">${asks.map((a, i) => `<li><label><input type="checkbox" data-ch="pAskChk" data-id="${esc(p.id)}" data-i="${i}" ${a.d ? 'checked' : ''}><span class="${a.d ? 'md-done' : ''} md">${md1(a.t)}</span></label></li>`).join('')}</ul>
    <form class="inline-add" data-f="pAsk" data-id="${esc(p.id)}"><input name="t" placeholder="Algo que quieres preguntarle o contarle…" aria-label="Añadir pregunta"></form>
    ${c.evs.length ? `<div class="sec">Próximas citas</div><div class="results">${c.evs.slice(0, 5).map(e => `<div class="res"><em>${esc(dueLabel(e.d))}${e.start ? ' ' + esc(e.start) : ''}</em><span>${esc(e.title)}</span></div>`).join('')}</div>` : ''}
    ${c.tasks.length ? `<div class="sec">Pendiente con esta persona</div><div class="results">${c.tasks.slice(0, 8).map(t => `<button class="res" data-a="editTask" data-id="${esc(t.id)}"><em>${t.due ? esc(dueLabel(t.due)) : ''}</em><span class="md">${md1(t.title)}</span></button>`).join('')}</div>` : ''}
    ${lastLesson ? `<div class="sec">Clases</div><p class="small" style="margin:0">Última: ${esc(dueLabel(lastLesson.date))} · ${md1(lastLesson.topics || '—')}${lastLesson.next ? ` · <span class="next">próxima: ${md1(lastLesson.next)}</span>` : ''}</p>` : ''}
    ${c.mails.length ? `<div class="sec">Correos recientes</div><div class="results">${c.mails.map(m => `<a class="res" ${mailA(m)}><em>${esc(new Date(m.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }))}</em><span>${esc(m.subject)}</span></a>`).join('')}</div>` : ''}
    ${c.notes.length ? `<div class="sec">Notas donde aparece</div>${c.notes.map(n => `<p class="small md" style="margin:0">${md1(n.text.slice(0, 140))}</p>`).join('')}` : ''}
    ${p.notes ? `<div class="sec">Notas</div><div class="md small">${MD.render(p.notes)}</div>` : ''}
    <div class="foot"><button class="btn ghost" data-a="editPerson" data-id="${esc(p.id)}">${ic('lapiz', 15)}Editar</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`, { kind: 'personView', id });
}
function editPerson(id, preset = {}) {
  const p = id ? byId('people', id) : Object.assign({ name: '', kind: 'academico', org: '', where: '', topics: '', email: '', phone: '', url: '', every: 0, last: '', notes: '' }, preset);
  openSheet(`<form data-f="person"><h2>${id ? esc(p.name) : 'Nueva persona'}</h2>
    <div class="row"><label class="f">Nombre<input name="name" value="${esc(p.name)}" required autofocus></label><label class="f">Tipo<select name="kind">${P_KIND.map(([k, n]) => opt(k, p.kind, n)).join('')}</select></label></div>
    <div class="row"><label class="f">Institución o relación<input name="org" value="${esc(p.org || '')}" placeholder="Universidad de…, tutor del TFG…"></label><label class="f">Dónde os conocisteis<input name="where" value="${esc(p.where || '')}"></label></div>
    <label class="f">Temas que le interesan<input name="topics" value="${esc(p.topics || '')}"></label>
    <div class="row"><label class="f">Correo<input name="email" type="email" value="${esc(p.email || '')}"></label><label class="f">Teléfono<input name="phone" value="${esc(p.phone || '')}" inputmode="tel"></label></div>
    <div class="row"><label class="f">Web<input name="url" value="${esc(p.url || '')}" inputmode="url"></label><label class="f">Recordarme escribirle<select name="every">${[[0, 'Nunca'], [1, 'Cada mes'], [2, 'Cada 2 meses'], [3, 'Cada 3 meses'], [6, 'Cada 6 meses'], [12, 'Cada año']].map(([v, n]) => opt(v, p.every || 0, n)).join('')}</select></label></div>
    <label class="f">Último contacto<input type="date" name="last" value="${esc(p.last || '')}"></label>
    <label class="f">Notas<textarea name="notes">${esc(p.notes || '')}</textarea></label>
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="personDel">Eliminar</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'person', id });
}
// Clases: 30 min antes, la ficha del alumno a mano; al terminar, registrar la clase
function classBanners() {
  const out = []; const n = nowMin();
  for (const it of agendaOn(T())) {
    if (!it.start || it.k === 'task') continue;
    const s = db.students.find(s => !s.archived && isClassOf(s, it.title)); if (!s) continue;
    const st = toMin(it.start), en = it.end ? toMin(it.end) : st + 60; const last = studentLessons(s.id)[0];
    if (n >= st - 30 && n < en) {
      const pend = last && last.next ? 'pendiente: ' + last.next : last ? 'última clase: ' + (last.topics || dueLabel(last.date)) : 'primera clase';
      out.push(`<div class="banner brief"><span class="grow"><b>${n < st ? 'En ' + (st - n) + ' min' : 'Ahora'}: ${esc(it.title)}</b> <span class="muted">· ${esc(pend)}</span></span><button class="btn sm pri" data-a="editStudent" data-id="${esc(s.id)}">Ver alumno</button></div>`);
    } else if (n >= en && n < en + 240 && !(last && last.date === T()) && db.settings.lesSkip !== T() + s.id) {
      out.push(`<div class="banner brief"><span class="grow"><b>¿Qué tal la clase con ${esc(s.name.split(' ')[0])}?</b> <span class="muted">· apunta qué visteis y lo pendiente para la próxima.</span></span><button class="btn sm pri" data-a="newLesson" data-id="${esc(s.id)}">Registrar clase</button><button class="mini" data-a="lesSkip" data-id="${esc(s.id)}" aria-label="Ahora no">${ic('x', 14)}</button></div>`);
    }
  }
  return out;
}
function briefs() {
  const n = nowMin(); const out = [];
  for (const it of agendaOn(T())) {
    if (!it.start || it.k === 'task') continue; const mins = toMin(it.start) - n;
    if (mins < -10 || mins > 90) continue;
    const p = db.people.find(p => mentions(p, it.title)); if (p) out.push({ it, p, mins });
  }
  return out;
}

/* ---- Congresos ---- */
const confDates = () => db.confs.filter(c => c.start).map(c => ({ id: 'conf-' + c.id, title: 'Congreso: ' + c.name, date: c.start, next: c.start, remind: 14, conf: c.id }));
const extraDates = () => appDeadlines().concat(confDates());
function cCongresos() {
  const xs = db.confs.slice().sort((a, b) => (b.start || '').localeCompare(a.start || ''));
  const up = xs.filter(c => !c.end || c.end >= T()).reverse(), past = xs.filter(c => c.end && c.end < T());
  const card = c => { const left = c.start ? daysBetween(T(), c.start) : null; const tot = (c.exp || []).reduce((a, e) => a + (+e.eur || 0), 0);
    return `<button class="kcard appcard" data-a="editConf" data-id="${esc(c.id)}"><b>${esc(c.name)}</b><span class="small muted">${esc([c.place, c.start ? fmt(c.start, { day: 'numeric', month: 'short', year: 'numeric' }) : ''].filter(Boolean).join(' · '))}${left !== null && left >= 0 ? ' · ' + esc(inDays(left)) : ''}</span>
      <span class="meta">${c.talk ? '<span>con charla</span>' : ''}${(c.people || '').trim() ? `<span>${c.people.trim().split('\n').length} personas</span>` : ''}${tot ? `<span>${esc(EUR(tot))} en gastos</span>` : ''}</span></button>`; };
  return `<div class="toolbar"><span class="small muted grow">Un congreso preparado vale por cinco: a quién quieres conocer, qué preguntarles, tu presentación en 30 segundos y los gastos para justificar la ayuda.</span><button class="btn sm pri" data-a="newConf">${ic('mas1', 15)}Nuevo congreso</button></div>
    <div class="notes">${up.map(card).join('') || '<section class="card"><p class="empty">Sin congresos próximos.</p></section>'}</div>${past.length ? `<div class="sec">Pasados</div><div class="notes">${past.map(card).join('')}</div>` : ''}`;
}
function editConf(id) {
  const c = id ? byId('confs', id) : { name: '', place: '', start: '', end: '', url: '', talk: '', people: '', questions: '', pitch30: '', pitch2: '', grant: '', exp: [], notes: '' };
  openSheet(`<form data-f="conf"><h2>${id ? esc(c.name) : 'Nuevo congreso'}</h2>
    <div class="row"><label class="f">Nombre<input name="name" value="${esc(c.name)}" required autofocus></label><label class="f">Lugar<input name="place" value="${esc(c.place || '')}"></label></div>
    <div class="row"><label class="f">Empieza<input type="date" name="start" value="${esc(c.start || '')}"></label><label class="f">Termina<input type="date" name="end" value="${esc(c.end || '')}"></label></div>
    <label class="f">Web<input name="url" value="${esc(c.url || '')}" inputmode="url"></label>
    <label class="f">Tu charla o póster <span class="small muted">(si presentas)</span><input name="talk" value="${esc(c.talk || '')}"></label>
    <label class="f">Con quién quieres hablar <span class="small muted">(una persona por línea: «Nombre — por qué»)</span><textarea name="people">${esc(c.people || '')}</textarea></label>
    <label class="f">Preguntas preparadas para sus charlas<textarea name="questions">${esc(c.questions || '')}</textarea></label>
    <label class="f">Tu presentación en 30 segundos<textarea name="pitch30" placeholder="Soy… estudio… me interesa…">${esc(c.pitch30 || '')}</textarea></label>
    <label class="f">Y en 2 minutos<textarea name="pitch2">${esc(c.pitch2 || '')}</textarea></label>
    <label class="f">Ayuda o beca de viaje<input name="grant" value="${esc(c.grant || '')}" placeholder="Quién la da, plazo para justificar…"></label>
    <fieldset class="subset"><legend>Gastos</legend>${(c.exp || []).map((e, i) => `<div class="srow"><input name="ec${i}" value="${esc(e.c)}" aria-label="Concepto" class="grow"><input name="ee${i}" value="${esc(e.eur)}" type="number" step="0.01" aria-label="Importe" style="width:90px"><label class="check"><input type="checkbox" name="ej${i}" ${e.j ? 'checked' : ''}>Justificante</label></div>`).join('')}
      <div class="srow"><input name="newc" placeholder="Nuevo gasto: tren, hotel, inscripción…" class="grow"><input name="newe" type="number" step="0.01" placeholder="€" style="width:90px" aria-label="Importe"></div>
      ${(c.exp || []).length ? `<p class="small muted" style="margin:0">Total: ${esc(EUR((c.exp || []).reduce((a, e) => a + (+e.eur || 0), 0)))} · ${(c.exp || []).filter(e => !e.j).length} sin justificante</p>` : ''}</fieldset>
    <label class="f">Notas<textarea name="notes">${esc(c.notes || '')}</textarea></label>
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="confDel">Eliminar</button>' : ''}${id && (c.people || '').trim() ? '<button type="button" class="btn ghost" data-a="confPeople">Contactos a la red</button>' : ''}${id ? '<button type="button" class="btn ghost" data-a="confMerit">Añadir a méritos</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cerrar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'conf', id });
}

/* ---- Grupos y directores ---- */
function cGrupos() {
  const xs = db.groups.slice().sort((a, b) => (b.fit || 0) - (a.fit || 0));
  return `<div class="toolbar"><span class="small muted grow">En el doctorado pesa más el director que la universidad. Apunta grupos, quién está, cómo se financian y cuánto encajan contigo.</span><button class="btn sm pri" data-a="newGroup">${ic('mas1', 15)}Nuevo grupo</button></div>
    <div class="notes">${xs.map(g => `<button class="kcard appcard" data-a="editGroup" data-id="${esc(g.id)}"><b>${esc(g.uni)}${g.name ? ' · ' + esc(g.name) : ''}</b><span class="small" style="color:var(--accent-ink)">${stars(g.fit)}</span>${g.people ? `<span class="small muted">${esc(g.people)}</span>` : ''}${g.topics ? `<span class="small">${md1(g.topics)}</span>` : ''}${db.apps.some(a => a.group === g.id) ? '<span class="small next">Con candidatura</span>' : ''}</button>`).join('') || '<section class="card"><p class="empty">Ningún grupo todavía.</p></section>'}</div>`;
}
function editGroup(id) {
  const g = id ? byId('groups', id) : { uni: '', name: '', city: '', people: '', topics: '', funding: '', fit: 3, url: '', notes: '' };
  openSheet(`<form data-f="group"><h2>${id ? esc(g.uni) : 'Nuevo grupo'}</h2>
    <div class="row"><label class="f">Universidad o centro<input name="uni" value="${esc(g.uni)}" required autofocus></label><label class="f">Grupo<input name="name" value="${esc(g.name || '')}" placeholder="Topología algebraica"></label></div>
    <div class="row"><label class="f">Ciudad<input name="city" value="${esc(g.city || '')}"></label><label class="f">Encaje contigo<select name="fit">${[1, 2, 3, 4, 5].map(n => opt(n, g.fit || 3, stars(n))).join('')}</select></label></div>
    <label class="f">Personas (directores, doctorandos)<input name="people" value="${esc(g.people || '')}"></label>
    <label class="f">Temas<input name="topics" value="${esc(g.topics || '')}"></label>
    <label class="f">Financiación<input name="funding" value="${esc(g.funding || '')}" placeholder="Plazas propias, proyecto ERC, becas…"></label>
    <label class="f">Web<input name="url" value="${esc(g.url || '')}" inputmode="url"></label>
    <label class="f">Notas<textarea name="notes">${esc(g.notes || '')}</textarea></label>
    <div class="foot">${id ? '<button type="button" class="btn danger" data-a="groupDel">Eliminar</button><button type="button" class="btn ghost" data-a="groupApp">Crear candidatura</button>' : ''}${g.url ? `<a class="btn ghost" href="${esc(safeUrl(g.url))}" target="_blank" rel="noopener">${ic('abrir', 15)}Web</a>` : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'group', id });
}

/* ---- Preguntas abiertas (y pregunta para el paseo) ---- */
const Q_ST = [['abierta', 'Abierta', '#2747d0'], ['conocida', 'Ya se sabe', '#a16207'], ['resuelta', 'Resuelta', '#0f8a5f']];
function cPreguntas() {
  const f = ui.qf || 'abierta';
  const xs = db.questions.filter(q => f === 'todas' || (q.st || 'abierta') === f).sort((a, b) => (b.created || 0) - (a.created || 0));
  return `<div class="toolbar"><span class="small muted grow">Las preguntas que te surgen al leer son oro: de aquí salen temas de tesis y lo que preguntas en los congresos. Las abiertas te llegarán como «pregunta para el paseo».</span>
    <div class="seg">${[...Q_ST.map(s => [s[0], s[1]]), ['todas', 'Todas']].map(([k, n]) => `<button class="${f === k ? 'on' : ''}" data-a="qFilter" data-k="${k}">${n}</button>`).join('')}</div></div>
    <form class="capture" data-f="qAdd" autocomplete="off"><input id="qnew" name="t" placeholder="¿Por qué la periodicidad de Bott implica…? (admite $LaTeX$)" aria-label="Nueva pregunta">${micBtn('qnew')}<button class="btn pri" type="submit">Añadir</button></form>
    <section class="card">${xs.map(q => { const s = Q_ST.find(x => x[0] === (q.st || 'abierta')); return `<div class="qrow"><button class="qst" data-a="qCycle" data-id="${esc(q.id)}" style="--tc:${s[2]}" title="Toca para cambiar el estado">${s[1]}</button><button class="grow qtext md" data-a="editQ" data-id="${esc(q.id)}">${md1(q.t)}${(q.ans || []).length ? `<span class="small muted"> · ${q.ans.length} ${q.ans.length === 1 ? 'idea' : 'ideas'}</span>` : ''}${q.project && proj(q.project) ? `<span class="small muted"> · ${esc(proj(q.project).name)}</span>` : ''}</button></div>`; }).join('') || '<p class="empty">Nada por aquí.</p>'}</section>`;
}
function editQ(id) {
  const q = byId('questions', id); if (!q) return;
  openSheet(`<form data-f="q"><h2>Pregunta</h2>
    <label class="f">Pregunta<textarea name="t" required>${esc(q.t)}</textarea></label>
    <div class="row"><label class="f">Estado<select name="st">${Q_ST.map(([k, n]) => opt(k, q.st || 'abierta', n)).join('')}</select></label><label class="f">Proyecto<select name="project"><option value="">—</option>${db.projects.map(p => opt(p.id, q.project, p.name)).join('')}</select></label></div>
    <label class="f">Referencia <span class="small muted">(dónde está resuelta o qué leer)</span><input name="ref" value="${esc(q.ref || '')}"></label>
    ${(q.ans || []).length ? `<div class="sec">Tus ideas</div>${q.ans.map(a => `<p class="small md" style="margin:0"><b>${esc(fmt(a.d, { day: 'numeric', month: 'short' }))}</b> · ${md1(a.t)}</p>`).join('')}` : ''}
    <label class="f">Nueva idea<span class="row" style="align-items:center"><textarea name="ans" id="qans" class="grow"></textarea>${micBtn('qans')}</span></label>
    <div class="foot"><button type="button" class="btn danger" data-a="qDel">Eliminar</button><span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`, { kind: 'q', id });
}
function walkQ() { const open = db.questions.filter(q => (q.st || 'abierta') === 'abierta'); if (!open.length) return null; const day = Math.floor(fromDs(T()) / 864e5); return open[(day + (ui.qOff || 0)) % open.length]; }
function pPaseo() {
  const q = walkQ(); if (!q) return '';
  return `<section class="card"><div class="card-h"><h2>Pregunta para el paseo</h2>${q ? '<button class="link" data-a="qNext">Otra</button>' : ''}</div>
    ${q ? `<p class="md walkq">${md1(q.t)}</p><p class="small muted" style="margin:0">Léela antes de un trayecto, la comida o la ducha y déjala reposar. Plantar el problema antes del descanso es lo que hace que aparezcan ideas.</p><div class="foot"><button class="btn sm pri" data-a="qIdea" data-id="${esc(q.id)}">${ic('mic', 15)}Se me ha ocurrido algo</button></div>`
      : '<p class="empty">Apunta preguntas abiertas en <a href="#carrera" data-a="ctabGo" data-k="preguntas">Carrera → Preguntas</a> y cada día te propondré una para pensar mientras caminas.</p>'}</section>`;
}

/* ---- Ensayo de entrevistas ---- */
const IQ_SEED = ['Preséntate en dos minutos: quién eres y qué te interesa.', 'Explica tu proyecto de investigación más reciente a alguien de otra área.', 'Explica tu TFG: qué problema estudia y por qué es interesante.', '¿Por qué este programa y esta universidad?', '¿Con quién te gustaría trabajar aquí y por qué?', 'Esboza la demostración de un teorema central de tu área.', 'Cuenta una vez que te atascaste en un problema y cómo saliste.', 'Explica un concepto de tu área a un estudiante de bachillerato.', '¿Qué artículo has leído hace poco y qué aporta?', '¿Qué quieres hacer después del máster o del doctorado?', '¿Qué es lo que más te cuesta en matemáticas y qué haces para mejorarlo?', 'Why do you want to do a PhD? (en inglés)', 'Describe your research experience. (en inglés)', '¿Tienes alguna pregunta para nosotros?'];
function seedIQ() { if (!db.iq.length) { db.iq = IQ_SEED.map((q, i) => ({ id: 'iq' + (i + 1), q, att: [] })); save(true); } }
function cEntrevistas() {
  seedIQ();
  const xs = db.iq.slice().sort((a, b) => (a.att || []).length - (b.att || []).length);
  const tot = db.iq.reduce((a, q) => a + (q.att || []).length, 0);
  return `<div class="toolbar"><span class="small muted grow">En las admisiones la entrevista pesa mucho, y se entrena. Graba tu respuesta, escúchala y puntúate. Apunta a unos 2 minutos.</span><button class="btn sm pri" data-a="iqRandom">${ic('play', 15)}Practicar una al azar</button></div>
    <section class="card"><div class="card-h"><h2>Banco de preguntas</h2><span class="small muted">${tot} ensayos</span></div>
    ${xs.map(q => { const at = q.att || []; const last = at[at.length - 1]; return `<button class="mrow" data-a="iqPractice" data-id="${esc(q.id)}"><em>${at.length ? stars(last.s) : 'sin ensayar'}</em><span>${esc(q.q)}${at.length ? `<span class="small muted"> · ${at.length} ${at.length === 1 ? 'vez' : 'veces'} · media ${n1(avg(at.map(a => a.s)))}</span>` : ''}</span></button>`; }).join('')}
    <form class="inline-add" data-f="iqAdd"><input name="q" placeholder="Añadir una pregunta propia…" aria-label="Nueva pregunta de entrevista"></form></section>`;
}
let IQR = null;
function iqPractice(id) {
  const q = byId('iq', id); if (!q) return;
  if (IQR) iqStop(true);
  IQR = { id, start: null, secs: 0, url: null };
  openSheet(`<h2>Ensayo</h2><p class="iqq">${esc(q.q)}</p>
    <div class="iqtime" id="iqt">0:00</div>
    <div class="row" id="iqbtns"><button class="btn pri" data-a="iqRec">${ic('mic', 16)}${window.MediaRecorder ? 'Grabar respuesta' : 'Empezar cronómetro'}</button></div>
    <div id="iqafter"></div>
    <div class="foot"><span class="grow small muted">Piensa 10 segundos antes de empezar. Estructura: idea, ejemplo, por qué importa.</span><button class="btn" data-a="close">Cerrar</button></div>`, { kind: 'iq', id });
}
async function iqRec() {
  if (!IQR) return;
  if (IQR.start) { iqStop(); return; }
  IQR.start = Date.now(); IQR.chunks = [];
  if (window.MediaRecorder && navigator.mediaDevices) {
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); IQR.stream = st; IQR.rec = new MediaRecorder(st); IQR.rec.ondataavailable = e => IQR && IQR.chunks.push(e.data); IQR.rec.onstop = iqAfter; IQR.rec.start(); }
    catch (e) { toast(e && e.name === 'NotAllowedError' ? 'El micrófono está bloqueado para la Centralita (actívalo en los permisos del navegador). De momento, solo cronómetro.' : e && e.name === 'NotFoundError' ? 'No encuentro ningún micrófono: solo cronómetro.' : 'No he podido usar el micrófono (' + ((e && e.name) || 'error') + '): solo cronómetro.'); IQR.rec = null; }
  }
  $('#iqbtns').innerHTML = `<button class="btn danger" data-a="iqRec">Parar</button>`;
  IQR.tick = setInterval(() => { if (!IQR) return; IQR.secs = Math.round((Date.now() - IQR.start) / 1000); const el = $('#iqt'); if (el) { el.textContent = Math.floor(IQR.secs / 60) + ':' + pad(IQR.secs % 60); el.classList.toggle('od', IQR.secs > 150); } }, 250);
}
function iqStop(silent) {
  if (!IQR) return; clearInterval(IQR.tick);
  if (IQR.start) IQR.secs = Math.round((Date.now() - IQR.start) / 1000);
  const hasRec = IQR.rec && IQR.rec.state === 'recording';
  if (hasRec) IQR.rec.stop(); if (IQR.stream) IQR.stream.getTracks().forEach(t => t.stop());
  if (silent) { if (IQR.url) URL.revokeObjectURL(IQR.url); IQR = null; return; }
  if (!hasRec) iqAfter();
}
function iqAfter() {
  if (!IQR) return;
  if (IQR.chunks && IQR.chunks.length) IQR.url = URL.createObjectURL(new Blob(IQR.chunks, { type: IQR.chunks[0].type || 'audio/webm' }));
  const b = $('#iqbtns'); if (b) b.innerHTML = `<button class="btn" data-a="iqAgain">Repetir</button>`;
  const a = $('#iqafter'); if (a) a.innerHTML = `${IQR.url ? `<audio controls src="${IQR.url}" style="width:100%"></audio>` : ''}<p class="small" style="margin:0">Duración: ${Math.floor(IQR.secs / 60)}:${pad(IQR.secs % 60)}${IQR.secs > 150 ? ' · un poco larga' : IQR.secs < 45 ? ' · quizá corta' : ''}. ¿Qué tal ha salido?</p><div class="chips">${[1, 2, 3, 4, 5].map(n => `<button class="chip" data-a="iqScore" data-v="${n}">${stars(n)}</button>`).join('')}</div>`;
}

/* ---- Vigía de arXiv ---- */
const AXK = 'centralita.arxiv';
const axCache = () => { try { return JSON.parse(localStorage.getItem(AXK) || 'null') || { at: 0, items: [] }; } catch (e) { return { at: 0, items: [] }; } };
const axCfg = () => Object.assign({ cats: 'math.AT math.KT math.GT', authors: '', words: '', seen: [] }, db.settings.arxiv || {});
let axBusy = false, axErr = '';
async function axFetch() {
  if (axBusy) return; axBusy = true; axErr = ''; if (ui.view === 'carrera') render();
  const cfg = axCfg();
  const q = cfg.cats.split(/[\s,]+/).filter(Boolean).map(c => 'cat:' + c).join('+OR+') || 'cat:math.AT';
  try {
    const r = await fetch(`https://export.arxiv.org/api/query?search_query=${q}&sortBy=submittedDate&sortOrder=descending&max_results=60`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const x = new DOMParser().parseFromString(await r.text(), 'application/xml');
    const au = cfg.authors.split(',').map(s => norm(s.trim())).filter(Boolean), kw = cfg.words.split(',').map(s => norm(s.trim())).filter(Boolean);
    const items = [...x.getElementsByTagName('entry')].map(e => {
      const g = n => (e.getElementsByTagName(n)[0] || {}).textContent || '';
      const id = g('id').replace(/^https?:\/\/arxiv\.org\/abs\//, '').replace(/v\d+$/, '');
      const authors = [...e.getElementsByTagName('author')].map(a => (a.getElementsByTagName('name')[0] || {}).textContent || '');
      const title = g('title').replace(/\s+/g, ' ').trim(), summary = g('summary').replace(/\s+/g, ' ').trim();
      const cats = [...e.getElementsByTagName('category')].map(c => c.getAttribute('term'));
      const hay = norm(title + ' ' + summary);
      const match = authors.some(a => au.some(x => norm(a).includes(x))) ? 'autor' : kw.some(k => hay.includes(k)) ? 'tema' : '';
      return { id, title, authors, summary, cats, date: g('published').slice(0, 10), match };
    });
    localStorage.setItem(AXK, JSON.stringify({ at: Date.now(), items }));
  } catch (e) { axErr = 'arXiv no respondió (' + e.message + '). Prueba más tarde o abre la lista en arxiv.org.'; }
  axBusy = false; if (ui.view === 'carrera') render();
}
function cArxiv() {
  const cfg = axCfg(); const c = axCache(); const seen = new Set(cfg.seen);
  if (!axBusy && !axErr && Date.now() - c.at > 12 * 3600e3 && !ui.axTried) { ui.axTried = true; setTimeout(axFetch, 0); }
  const items = c.items.filter(i => !seen.has(i.id)).sort((a, b) => (!!b.match - !!a.match) || b.date.localeCompare(a.date));
  const only = ui.axOnly && (cfg.authors || cfg.words);
  const list = only ? items.filter(i => i.match) : items;
  return `<form class="card axcfg" data-f="arxivCfg"><div class="card-h"><h2>Vigía de arXiv</h2><span class="small muted">${c.at ? 'actualizado ' + esc(ago(c.at)) : ''}</span></div>
      <div class="row"><label class="f">Categorías<input name="cats" value="${esc(cfg.cats)}" placeholder="math.AT math.KT"></label><label class="f">Autores que sigues <span class="small muted">(separados por comas)</span><input name="authors" value="${esc(cfg.authors)}"></label></div>
      <label class="f">Palabras clave <span class="small muted">(separadas por comas)</span><input name="words" value="${esc(cfg.words)}" placeholder="K-theory, vector bundles, mapping class group"></label>
      <div class="foot"><label class="check"><input type="checkbox" data-ch="axOnly" ${ui.axOnly ? 'checked' : ''}>Solo coincidencias</label><span class="grow"></span><button class="btn sm" type="submit">Guardar filtros</button><button type="button" class="btn sm pri" data-a="axFetch" ${axBusy ? 'disabled' : ''}>${axBusy ? 'Buscando…' : 'Actualizar'}</button></div></form>
    ${axErr ? `<p class="small od">${esc(axErr)} <a href="https://arxiv.org/list/${esc(cfg.cats.split(/[\s,]+/)[0] || 'math.AT')}/new" target="_blank" rel="noopener">Abrir en arXiv</a></p>` : ''}
    <section class="card"><div class="card-h"><h2>Novedades</h2><span class="small muted">${list.length}</span></div>
    ${list.slice(0, 40).map(i => `<div class="axrow"><div class="grow"><a class="md axt" href="https://arxiv.org/abs/${esc(i.id)}" target="_blank" rel="noopener">${md1(i.title)}</a>
      <div class="small muted">${esc(i.authors.slice(0, 3).join(', '))}${i.authors.length > 3 ? ' et al.' : ''} · ${esc(i.date)} · ${esc(i.cats.slice(0, 2).join(', '))}${i.match ? ` · <b class="next">${i.match === 'autor' ? 'autor que sigues' : 'tu tema'}</b>` : ''}</div>
      <details><summary class="small">Resumen</summary><p class="small md">${md1(i.summary)}</p></details></div>
      <div class="axb"><button class="btn sm pri" data-a="axSave" data-id="${esc(i.id)}">Guardar</button><button class="btn sm ghost" data-a="axSkip" data-id="${esc(i.id)}">Descartar</button></div></div>`).join('') || `<p class="empty">${c.at ? 'Lo has repasado todo.' : 'Pulsa «Actualizar» para ver lo último de tus categorías.'}</p>`}</section>`;
}

/* ---------- Estudio: recuerda antes de mirar y calibrómetro ---------- */
function recallOrFocus(id) {
  const t = byId('tasks', id);
  if (!t || !t.resume || t.done || db.settings.recall === false || (FS && FS.taskId === id)) { focusStart(id); return; }
  openSheet(`<form data-f="recall" data-id="${esc(id)}"><h2>Antes de mirar…</h2><p class="small muted" style="margin:0">¿Por dónde ibas en <b class="md">${md1(t.title)}</b>? Escríbelo o díctalo de memoria. Intentar recordarlo ya te devuelve al problema y lo fija mejor.</p>
    <label class="f">Lo que recuerdas<span class="row" style="align-items:center"><textarea name="r" id="rcl" class="grow" autofocus></textarea>${micBtn('rcl')}</span></label>
    <div class="foot"><button type="button" class="btn ghost" data-a="recallSkip" data-id="${esc(id)}">Saltar</button><span class="grow"></span><button class="btn pri" type="submit">Comparar</button></div></form>`);
}
function calCard() {
  const rows = []; const by = {};
  for (const t of db.tasks) { if (!(t.jol || []).length || !(t.test || []).length) continue; const k = t.project || '_'; (by[k] = by[k] || { j: [], s: [] }); by[k].j.push(...t.jol.map(x => x.v)); by[k].s.push(...t.test.map(x => x.v)); }
  for (const [k, v] of Object.entries(by)) { const p = proj(k); rows.push({ name: p ? p.name : 'Sin proyecto', j: avg(v.j), s: avg(v.s) }); }
  return `<section class="card"><h2>Tu calibración</h2>${rows.length ? rows.map(r => { const d = r.j - r.s; return `<div class="hbar"><span>${esc(r.name)}</span><span class="small">te pones ${n1(r.j)} · recuerdas ${n1(r.s)}</span><em class="${d > 0.6 ? 'od' : ''}">${d > 0.6 ? 'sobreestimas' : d < -0.6 ? 'te infravaloras' : 'bien calibrado'}</em></div>`; }).join('') + '<p class="small muted" style="margin:0">La sensación de «lo tengo» engaña. Donde sobreestimas, repasa explicándolo en voz alta sin el libro.</p>'
    : '<p class="small muted" style="margin:0">Al terminar una sesión de enfoque, puntúa si lo demostrarías sin el libro. La próxima vez, antes de mirar tus notas, la Centralita te pondrá a prueba y comparará las dos notas.</p>'}</section>`;
}

/* ---------- Si… entonces… para lo que se aplaza ---------- */
function openWoop(id) {
  const t = byId('tasks', id); if (!t) return; const w = t.woop || {};
  const evs = []; for (const d of [T(), addDays(T(), 1)]) for (const it of agendaOn(d)) if (it.end && it.k !== 'task') evs.push({ d, it });
  openSheet(`<form data-f="woop" data-id="${esc(id)}"><h2>Esta tarea se resiste</h2><p class="small muted" style="margin:0">La has movido ${t.post || 3} veces. Un minuto para pensarla así (WOOP) duplica las opciones de hacerla de verdad.</p><p class="md" style="margin:0"><b>${md1(t.title)}</b></p>
    <label class="f">Deseo: ¿qué quieres conseguir?<input name="w" value="${esc(w.w || '')}"></label>
    <label class="f">Resultado: ¿cómo te sentirás al tenerla hecha?<input name="o" value="${esc(w.o || '')}"></label>
    <label class="f">Obstáculo: ¿qué te frena de verdad?<input name="ob" value="${esc(w.ob || '')}" placeholder="No sé por dónde empezar, me da pereza escribir a…"></label>
    <label class="f">Plan: si [obstáculo], entonces [acción concreta]<input name="p" value="${esc(w.p || '')}" required placeholder="Si me bloqueo, entonces escribo solo el primer párrafo"></label>
    <label class="f">¿Cuándo? Te lo recuerdo al terminar…<select name="at"><option value="">Sin recordatorio</option>${evs.map(({ d, it }) => opt(d + ' ' + it.end, w.atKey, `${d === T() ? 'Hoy' : 'Mañana'}: al acabar «${it.title}» (${it.end})`)).join('')}</select></label>
    <div class="foot"><button type="button" class="btn ghost" data-a="close">Ahora no</button><span class="grow"></span><button class="btn pri" type="submit">Guardar plan</button></div></form>`);
}
const SUBMIT_PREV = {};
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.f !== 'task' || !sheetCtx || !sheetCtx.id) return;
  const t = byId('tasks', sheetCtx.id); if (!t) return;
  SUBMIT_PREV[t.id] = { due: t.due, plan: t.plan };
  setTimeout(() => {
    const p = SUBMIT_PREV[t.id]; delete SUBMIT_PREV[t.id]; const now = byId('tasks', t.id); if (!now || now.done) return;
    const later = (a, b) => a && b && b > a;
    if (later(p.due, now.due) || later(p.plan, now.plan)) { now.post = (now.post || 0) + 1; save(); if (now.post >= 3 && !now.woop) openWoop(now.id); }
  }, 60);
}, true);

/* ---------- Racha elástica ---------- */
function streakInfo(h) {
  const log = h.log || {}; const keys = Object.keys(log).sort(); if (!keys.length) return { n: 0, tokens: 0, missedYesterday: false };
  let d = keys[0], n = 0, tokens = 0, done = 0, missedPrev = false, missedYesterday = false; const today = T();
  for (let i = 0; i < 800 && d <= today; i++) {
    if (hDays(h).includes(wd(d))) {
      if (log[d]) { n++; done++; if (done % 7 === 0) tokens = Math.min(3, tokens + 1); missedPrev = false; }
      else if (d !== today) { if (!missedPrev && tokens > 0) { tokens--; missedPrev = true; } else { n = 0; missedPrev = true; } missedYesterday = true; }
      if (log[d] && d !== today) missedYesterday = false;
    }
    d = addDays(d, 1);
  }
  return { n, tokens, missedYesterday };
}
function gentleHabits() {
  const xs = db.habits.filter(h => hDays(h).includes(wd(T())) && !(h.log || {})[T()] && streakInfo(h).missedYesterday && h.min);
  return xs.length ? `<p class="small gentle" style="margin:0">${xs.map(h => `Ayer no tocó <b>${esc(h.title)}</b>. Hoy vale con la versión mínima: ${esc(h.min)}.`).join(' ')}</p>` : '';
}

/* ---------- Nuevo comienzo ---------- */
function freshReason() {
  const d = fromDs(T()); const md = T().slice(5);
  if (db.settings.birthday && db.settings.birthday.slice(5) === md) return 'tu cumpleaños';
  if (md === '09-01' || md === '02-01') return 'empieza el cuatrimestre';
  if (d.getDate() === 1) return 'empieza ' + fmt(T(), { month: 'long' });
  if (ui.prevOpen && daysBetween(ui.prevOpen, T()) >= 5) return 'vuelves tras unos días';
  return '';
}
function openFresh() {
  const stale = db.tasks.filter(t => !t.done && t.created && Date.now() - t.created > 45 * 864e5 && (!t.due || daysBetween(t.due, T()) > 14)).slice(0, 25);
  openSheet(`<form data-f="fresh"><h2>Nuevo comienzo</h2><p class="small muted" style="margin:0">Las fechas que marcan un antes y un después son el mejor momento para retomar metas. Elige solo una.</p>
    <label class="f">Tu meta para esta etapa<input name="goal" value="${esc(db.settings.goal || '')}" autofocus placeholder="Terminar el capítulo 2 del TFG"></label>
    ${stale.length ? `<div class="sec">Cosas que llevan mucho tiempo esperando</div><p class="small muted" style="margin:0">Marca las que ya no tienen sentido y se quitarán.</p><div class="subs">${stale.map(t => `<label class="check"><input type="checkbox" name="drop" value="${esc(t.id)}"><span class="md">${md1(t.title)}</span></label>`).join('')}</div>` : ''}
    <div class="foot"><span class="grow"></span><button type="button" class="btn" data-a="close">Ahora no</button><button class="btn pri" type="submit">Empezar</button></div></form>`);
}
const goalLine = () => db.settings.goal ? `<button class="goal" data-a="fresh">${ic('diana', 15)}<span><b>Tu meta:</b> ${md1(db.settings.goal)}</span></button>` : '';

/* ---------- Hojas intercaladas y portafolio docente ---------- */
function interleave(s, n) {
  const W = { flojo: 3, visto: 2, dominado: 1 };
  const pools = (s.topics || []).map(t => ({ t: t.t, w: W[t.st || 'visto'], ex: (t.ex || []).slice().sort(() => Math.random() - 0.5) }));
  if (!pools.length) return [];
  const out = []; let last = null;
  for (let k = 0; k < n; k++) {
    const cand = pools.filter(p => p.t !== last || pools.length === 1); const tot = cand.reduce((a, p) => a + p.w, 0);
    let r = Math.random() * tot, pick = cand[0]; for (const p of cand) { r -= p.w; if (r <= 0) { pick = p; break; } }
    out.push({ topic: pick.t, ex: pick.ex.length ? pick.ex.shift() : null }); last = pick.t;
  }
  return out;
}
function sheetMath(t) {
  return esc(t).replace(/\$([^$]+)\$/g, (m, x) => { try { return window.katex ? katex.renderToString(x.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"), { throwOnError: false }) : m; } catch (e) { return m; } });
}
function sheetHtml(s, items) {
  const k = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Hoja de repaso · ${esc(s.name)}</title><link rel="stylesheet" href="${k}katex.min.css" integrity="sha384-nB0miv6/jRmo5UMMR1wu3Gz6NLsoTkbqJghGIsx//Rlm+ZU03BU6SQNC66uf4l5+" crossorigin="anonymous">
<style>body{font:16px/1.6 Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;color:#111}h1{font-size:22px;margin:0}.sub{color:#666;margin:4px 0 24px}ol li{margin:0 0 28px}.foot{margin-top:40px;font-size:12px;color:#888;border-top:1px solid #ddd;padding-top:8px}.tip{font:13px system-ui,sans-serif;color:#555;background:#f3f4f6;border-radius:8px;padding:8px 12px}@media print{.tip{display:none}}</style></head><body>
<p class="tip">Para guardarla en PDF o imprimirla, usa «Imprimir» en el menú del navegador.</p><h1>Hoja de repaso</h1><p class="sub">${esc(s.name)} · ${esc(fmt(T(), { day: 'numeric', month: 'long', year: 'numeric' }))}</p>
<ol>${items.map(i => `<li>${i.ex ? sheetMath(i.ex) : `Un ejercicio de <i>${esc(i.topic)}</i> (elígelo del libro o de clase).`}</li>`).join('')}</ol>
<p class="foot">Los ejercicios están mezclados a propósito: decidir qué técnica usar es parte del aprendizaje. Temas: ${esc([...new Set(items.map(i => i.topic))].join(', '))}.</p></body></html>`;
}
async function genSheet(id) {
  const s = byId('students', id); if (!s) return;
  if (!window.katex) { const tmp = document.createElement('div'); tmp.innerHTML = '<span class="md-math">$x$</span>'; await MD.typeset(tmp); }
  if (!(s.topics || []).length) { toast('Añade primero temas al alumno'); return; }
  const items = interleave(s, Math.max(6, Math.min(12, (s.topics || []).length * 3)));
  const w = window.open(URL.createObjectURL(new Blob([sheetHtml(s, items)], { type: 'text/html' })), '_blank');
  if (!w) toast('Permite las ventanas emergentes para ver la hoja');
}
function portfolioText() {
  const ls = db.lessons; const hrs = ls.reduce((a, l) => a + (l.dur || 60), 0) / 60;
  const first = ls.map(l => l.date).sort()[0];
  const levels = [...new Set(db.students.map(s => s.level).filter(Boolean))];
  const weak = {}; db.students.forEach(s => (s.topics || []).forEach(t => { if (t.st === 'flojo') weak[t.t] = (weak[t.t] || 0) + 1; }));
  const top = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
  return `PORTAFOLIO DOCENTE (borrador generado ${T()})

Experiencia
- Clases particulares de matemáticas${first ? ' desde ' + fmt(first, { month: 'long', year: 'numeric' }) : ''}: ${db.students.length} ${db.students.length === 1 ? 'alumno' : 'alumnos'}, unas ${Math.max(1, Math.round(hrs))} horas.
${levels.length ? '- Niveles: ' + levels.join(', ') + '.\n' : ''}${top.length ? '- Dificultades que más se repiten: ' + top.join(', ') + '.\n' : ''}
Cómo enseño (borrador para completar)
- Empiezo cada clase retomando lo que quedó pendiente la vez anterior.
- Llevo el seguimiento de cada tema por alumno (visto, flojo, dominado) y repaso los flojos mezclados con los demás.
- [Añade un ejemplo concreto de un alumno que mejoró y qué hiciste.]

TEACHING STATEMENT (draft)
I have tutored ${db.students.length} students in mathematics${first ? ' since ' + fromDs(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : ''} (about ${Math.round(hrs)} hours)${levels.length ? ', at levels ' + levels.join(', ') : ''}. I track each student's progress topic by topic and use interleaved, spaced review of the weakest topics. [Add a concrete example.]
`;
}

/* ---------- Portapapeles vivo ---------- */
const CLIPK = 'centralita.clip';
function clipAnalyze(txt) {
  if (lsParse(txt)) { const o = lsParse(txt); return { kind: 'lista', text: txt, label: 'una invitación a «' + (o.n || 'una lista') + '»' }; }
  const arx = txt.match(/arxiv\.org\/(?:abs|pdf)\/([\w.\/-]+?)(?:v\d+)?(?:\.pdf)?(?=$|[\s?#])/i) || txt.match(/\b(?:arXiv:\s?)?(\d{4}\.\d{4,5})(?:v\d+)?\b/i);
  const doi = txt.match(/\b10\.\d{4,9}\/[^\s"<>]+/);
  const url = txt.match(/https?:\/\/[^\s<>"]+/);
  if (arx) return { kind: 'paper', text: txt, url: 'https://arxiv.org/abs/' + arx[1], label: 'arXiv:' + arx[1] };
  if (doi) return { kind: 'paper', text: txt, url: 'https://doi.org/' + doi[0], label: 'DOI ' + doi[0] };
  if (url) return { kind: 'link', text: txt, url: url[0], label: host(url[0]) };
  const line = txt.split('\n').map(s => s.trim()).find(Boolean) || ''; const short = line.slice(0, 140);
  const p = parse(short, new Date(), db.projects);
  if (p.date || p.time) return { kind: 'item', text: short, label: short.length > 60 ? short.slice(0, 60) + '…' : short };
  return { kind: 'text', text: txt.slice(0, 2000), label: short.length > 60 ? short.slice(0, 60) + '…' : short };
}
async function clipCheck(gesture) {
  if (!navigator.clipboard || !navigator.clipboard.readText) { if (gesture) toast('Este navegador no deja leer el portapapeles'); return; }
  if (!gesture) { if (db.settings.clip === false || document.hidden) return; try { const st = await navigator.permissions.query({ name: 'clipboard-read' }); if (st.state !== 'granted') return; } catch (e) { return; } }
  let txt = ''; try { txt = (await navigator.clipboard.readText() || '').trim(); } catch (e) { if (gesture) toast('No se pudo leer el portapapeles'); return; }
  if (!txt) { if (gesture) toast('El portapapeles está vacío'); return; }
  let hh = 0; for (const ch of txt.slice(0, 300)) hh = (hh * 31 + ch.charCodeAt(0)) | 0; const h = 'h' + hh; // solo una huella, nunca el texto del portapapeles
  if (!gesture && localStorage.getItem(CLIPK) === h) return; localStorage.setItem(CLIPK, h);
  ui.clip = clipAnalyze(txt); if (ui.view === 'hoy' || gesture) { if (ui.view !== 'hoy') location.hash = '#hoy'; else render(); }
}
function clipChip() {
  const c = ui.clip; if (!c) return '';
  const acts = { lista: [['clipJoin', 'Unirme']], paper: [['clipPaper', 'A lecturas'], ['clipLink', 'Acceso']], link: [['clipLink', 'Acceso'], ['clipNote', 'Nota']], item: [['clipAdd', 'Añadir']], text: [['clipAdd', 'Tarea'], ['clipNote', 'Nota']] }[c.kind];
  return `<div class="clipchip">${ic('pegar', 16)}<span class="grow">Has copiado <b>${esc(c.label)}</b></span>${acts.map(([a, n], i) => `<button class="btn sm ${i ? '' : 'pri'}" data-a="${a}">${n}</button>`).join('')}<button class="mini" data-a="clipX" aria-label="Descartar">${ic('x', 14)}</button></div>`;
}

/* ---------- Barómetro de carga ---------- */
function weekLoad(ws) {
  const we = addDays(ws, 6), from = ws < T() ? T() : ws; let free = 0;
  for (let d = from; d <= we; d = addDays(d, 1)) free += freeMinutes(d);
  const ts = db.tasks.filter(t => { if (t.done) return false; const day = t.plan || t.due; if (!day) return false; return (day >= from && day <= we) || (ws <= T() && day < T()); });
  return { free, need: ts.reduce((a, t) => a + estReal(t), 0), ts };
}
function barometer() {
  const m0 = mondayOf(T());
  const ws = [...Array(8)].map((_, i) => addDays(m0, i * 7)).map(w => Object.assign({ w }, weekLoad(w)));
  if (!ws.some(x => x.need)) return '';
  return `<div class="barolab"><span>Carga de las próximas semanas <span class="small">(horas comprometidas frente a libres; toca una semana)</span></span><span><i style="background:color-mix(in srgb,var(--ok) 45%,transparent)"></i>holgada<i style="background:color-mix(in srgb,#d97706 55%,transparent)"></i>justa<i style="background:color-mix(in srgb,var(--danger) 60%,transparent)"></i>pasada</span></div><div class="baro" role="group" aria-label="Carga de las próximas 8 semanas">${ws.map(x => { const r = x.free ? x.need / x.free : (x.need ? 2 : 0); const lv = r < 0.6 ? 0 : r < 0.9 ? 1 : 2;
    return `<button class="bw l${lv}" data-a="baroWeek" data-d="${x.w}" style="--h:${Math.min(1, r)}" title="${esc(minLabel(x.need))} comprometidas · ${esc(minLabel(x.free))} libres"><i></i><span>${fromDs(x.w).getDate()} ${esc(fmt(x.w, { month: 'short' }).replace('.', ''))}</span></button>`; }).join('')}</div>`;
}
function baroWeek(ws) {
  const x = weekLoad(ws); const over = x.need > x.free * 0.9;
  openSheet(`<h2>Semana del ${esc(fmt(ws, { day: 'numeric', month: 'long' }))}</h2>
    <div class="meter ${over ? 'over' : ''}"><span>Comprometido: <b>${esc(minLabel(x.need))}</b> · Libre: <b>${esc(minLabel(x.free))}</b></span>${bar(Math.min(x.need, x.free), x.free || 1, over ? 'var(--danger)' : 'var(--accent)')}</div>
    <div class="results">${x.ts.sort(taskSort).map(t => `<button class="res" data-a="editTask" data-id="${esc(t.id)}"><em>${esc(dueLabel(t.plan || t.due))}</em><span class="md">${md1(t.title)} <span class="small muted">· ${esc(minLabel(estReal(t)))}</span></span></button>`).join('') || '<p class="empty">Nada con fecha esta semana.</p>'}</div>
    <div class="foot">${over ? `<button class="btn pri" data-a="baroSpread" data-d="${ws}">Repartir a semanas más tranquilas</button>` : ''}<span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
function baroSpread(ws) {
  const x = weekLoad(ws); let need = x.need, moved = 0; const we = addDays(ws, 6);
  const movable = x.ts.filter(t => t.plan && !(t.due && t.due <= addDays(we, 7)) && t.plan >= T()).sort((a, b) => (a.prio || 0) - (b.prio || 0));
  for (const t of movable) {
    if (need <= x.free * 0.85) break;
    for (let k = 1; k <= 4; k++) { const nw = addDays(ws, 7 * k); const l = weekLoad(nw); if (l.need + estReal(t) <= l.free * 0.85) { t.plan = addDays(nw, (wd(t.plan) + 6) % 7); need -= estReal(t); moved++; break; } }
  }
  closeSheet(); commit(); toast(moved ? `${moved} ${moved === 1 ? 'tarea movida' : 'tareas movidas'} a semanas con hueco` : 'No hay tareas que se puedan mover sin pisar un plazo');
}

/* ---------- Mañana en historias ---------- */
let STY = null;
function openStories(day) {
  day = day || addDays(T(), 1); const cards = [];
  const ag = agendaOn(day); const ts = db.tasks.filter(t => !t.done && (t.plan === day || t.due === day)).sort(taskSort);
  const hs = db.habits.filter(h => hDays(h).includes(wd(day)));
  cards.push(`<p class="sk">${day === addDays(T(), 1) ? 'Mañana' : 'Hoy'}</p><h2 class="sbig">${esc(cap(fmt(day, { weekday: 'long', day: 'numeric', month: 'long' })))}</h2><p>${[ag.length ? ag.length + ' en la agenda' : '', ts.length ? ts.length + (ts.length === 1 ? ' tarea' : ' tareas') : '', hs.length ? hs.length + (hs.length === 1 ? ' hábito' : ' hábitos') : ''].filter(Boolean).join(' · ') || 'Un día libre'}</p>`);
  const first = db.tasks.find(t => !t.done && t.first === day) || ts[0];
  if (first) cards.push(`<p class="sk">Empiezas con</p><h2 class="md">${md1(first.title)}</h2>${first.resume ? `<p class="md">↪ ${md1(first.resume)}</p>` : ''}${first.est ? `<p>${esc(minLabel(estReal(first)))}</p>` : ''}`);
  const agLbl = i => i.start || (i.bs === 0 && i.be != null && i.be < 1440 ? 'hasta ' + pad(Math.floor(i.be / 60)) + ':' + pad(i.be % 60) : 'Todo el día');
  if (ag.length) cards.push(`<p class="sk">Agenda</p>${ag.slice(0, 8).map(i => `<div class="sitem sag"><b>${esc(agLbl(i))}</b><span class="md grow" style="${i.done ? 'text-decoration:line-through;opacity:.6' : ''}">${md1(i.title)}</span></div>`).join('')}${ag.length > 8 ? `<p class="small" style="opacity:.7">y ${ag.length - 8} más</p>` : ''}`);
  if (ts.length) cards.push(`<p class="sk">Tareas</p>${ts.slice(0, 7).map(t => `<div class="sitem"><span class="md grow">${md1(t.title)}</span><button class="btn sm" data-a="storyLater" data-id="${esc(t.id)}">Otro día</button></div>`).join('')}`);
  const fd = upcomingDates(7); if (fd.length) cards.push(`<p class="sk">Esta semana</p>${fd.slice(0, 6).map(x => `<div class="sitem"><b>${esc(inDays(daysBetween(T(), x.next)))}</b><span>${esc(x.title)}</span></div>`).join('')}`);
  if (hs.length) cards.push(`<p class="sk">Hábitos</p>${hs.map(h => `<div class="sitem"><i class="dot" style="background:${esc(h.color || '#0f8a5f')}"></i><span>${esc(h.title)}</span><em>${streakInfo(h).n ? streakInfo(h).n + ' días' : ''}</em></div>`).join('')}`);
  const q = walkQ(); if (db.settings.goal || q) cards.push(`${db.settings.goal ? `<p class="sk">Tu meta</p><h2 class="md">${md1(db.settings.goal)}</h2>` : ''}${q ? `<p class="sk">Para pensar mientras caminas</p><p class="md">${md1(q.t)}</p>` : ''}`);
  cards.push(`<h2 class="sbig">Todo listo.</h2><p>${new Date().getHours() >= 19 ? 'Buenas noches.' : 'A por ello.'}</p><button class="btn pri" data-a="storyClose">Cerrar</button>`);
  STY = { i: 0, cards }; renderStory();
}
function renderStory() {
  let el = $('#stories'); if (!STY) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'stories'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Tu día en tarjetas'); document.body.appendChild(el); }
  el.innerHTML = `<div class="sbars">${STY.cards.map((_, i) => `<i class="${i < STY.i ? 'done' : i === STY.i ? 'on' : ''}"></i>`).join('')}</div><button class="iconbtn sx" data-a="storyClose" aria-label="Cerrar">${ic('x')}</button><div class="scard">${STY.cards[STY.i]}</div><p class="shint">Toca a la derecha para avanzar, a la izquierda para volver</p>`;
  MD.typeset(el);
}
document.addEventListener('click', e => {
  const el = $('#stories'); if (!el || !STY || !el.contains(e.target) || e.target.closest('[data-a]')) return;
  const right = e.clientX > window.innerWidth / 3;
  STY.i = Math.max(0, STY.i + (right ? 1 : -1)); if (STY.i >= STY.cards.length) STY = null; renderStory();
});
document.addEventListener('keydown', e => {
  if (!STY) return;
  if (e.key === 'Escape') { STY = null; renderStory(); } else if (e.key === 'ArrowRight' || e.key === ' ') { STY.i++; if (STY.i >= STY.cards.length) STY = null; renderStory(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { STY.i = Math.max(0, STY.i - 1); renderStory(); }
});

/* ---------- Texto fantasma ---------- */
function ghostFor(v) {
  const q = norm(v).trim(); if (q.length < 3) return '';
  const xs = [...db.tasks.map(t => Object.assign({ _k: 't' }, t)), ...db.events.map(e => Object.assign({ _k: 'e' }, e))].sort((a, b) => (b.created || 0) - (a.created || 0));
  const x = xs.find(x => x.title && norm(x.title).startsWith(q) && norm(x.title) !== q); if (!x) return '';
  let s = x.title;
  if (x._k === 't') { const p = proj(x.project); if (p) s += ' #' + p.name.toLowerCase().split(/\s+/)[0]; if (x.est) s += ' ' + x.est + ' min'; }
  else if (x.start) { if (x.repeat === 'weekly' && (x.days || []).length) { const nd = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(T(), i)).find(d => x.days.includes(wd(d))); if (nd) s += ' el ' + WEEKDAYS[wd(nd)]; } s += ' a las ' + x.start; }
  return s;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'ajq') return;
  const had = !!ui.ajq; ui.ajq = e.target.value;
  // al empezar o dejar de buscar se vuelve a pintar (lista de secciones ↔ resultados); el cursor sigue donde estaba
  if (had !== !!ui.ajq) { const pos = e.target.selectionStart; render(); const q = $('#ajq'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }
  ajFilter();
});
document.addEventListener('input', e => {
  if (e.target.id === 'pq') { ui.pq = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#pq'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } return; }
  if (e.target.id !== 'cap') return;
  const g = $('#ghost'); if (!g) return; ui.ghost = ghostFor(e.target.value);
  g.innerHTML = ui.ghost ? `<button type="button" class="ghostchip" data-a="ghostUse">${ic('der', 13)}<span class="md">${md1(ui.ghost)}</span><kbd>Tab</kbd></button>` : '';
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || e.target.id !== 'cap' || !ui.ghost || e.shiftKey) return;
  e.preventDefault(); ghostUse();
});
function ghostUse() { const c = $('#cap'); if (!c || !ui.ghost) return; c.value = ui.ghost + ' '; ui.ghost = ''; c.dispatchEvent(new Event('input', { bubbles: true })); c.focus(); }

/* ---------- Buzón de captura por correo ---------- */
let inboxBusy = false, inboxAt = 0;
const inboxAlias = () => gs().email ? gs().email.replace('@', '+centralita@') : '';
async function pullInbox() {
  if (inboxBusy || !gOnline() || gs().inbox === false || !gs().email || Date.now() - inboxAt < 60000) return;
  inboxBusy = true; inboxAt = Date.now(); let n = 0;
  try {
    const list = await G.gmail.inbox(`to:${inboxAlias()} ${(() => { const me = [gs().email, ...(gs().extra || []).map(x => x.email || x), ...ms().accounts.map(a => a.email)].filter(x => x && String(x).includes('@')); return me.length > 1 ? '{' + me.map(x => 'from:' + x).join(' ') + '}' : 'from:' + me[0]; })()} is:unread`, 10);
    for (const m of list) {
      const txt = (m.subject && m.subject !== '(sin asunto)' ? m.subject : m.snippet || '').trim();
      if (txt) { await addFromText(txt); n++; }
      await G.gmail.modify(m.id, [], ['UNREAD', 'INBOX']).catch(() => null);
    }
  } catch (e) { /* sin conexión */ }
  inboxBusy = false; if (n) toast(n === 1 ? '1 cosa recogida de tu buzón de correo' : `${n} cosas recogidas de tu buzón de correo`);
}

/* ---------- Máquina del tiempo ---------- */
const TMDB = 'centralita-tm';
function tmOpen() { return new Promise((res, rej) => { const r = indexedDB.open(TMDB, 1); r.onupgradeneeded = () => r.result.createObjectStore('snaps', { keyPath: 'd' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function tmTx(mode, fn) { const d = await tmOpen(); return new Promise((res, rej) => { const tx = d.transaction('snaps', mode); const out = fn(tx.objectStore('snaps')); tx.oncomplete = () => { d.close(); res(out && out.result !== undefined ? out.result : undefined); }; tx.onerror = () => { d.close(); rej(tx.error); }; }); }
const tmAll = () => tmTx('readonly', s => s.getAll());
async function tmPack(obj) { const s = JSON.stringify(obj); if (window.CStore && CStore.enabled) return { z: false, x: await CStore.sealText(s) }; if (window.CompressionStream) return { z: true, b: await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).blob() }; return { z: false, s }; }
async function tmUnpack(r) { if (r.x) return JSON.parse(await CStore.openText(r.x)); return JSON.parse(r.z ? await new Response(r.b.stream().pipeThrough(new DecompressionStream('gzip'))).text() : r.s); }
async function tmDaily() {
  if (!window.indexedDB || loadBroken) return;
  try {
    let all = await tmAll();
    if (!all.some(r => r.d === T())) { const p = await tmPack(db); await tmTx('readwrite', s => s.put(Object.assign({ d: T(), at: Date.now(), n: COLS.reduce((a, c) => a + (db[c] || []).length, 0) }, p))); all = await tmAll(); }
    const ds0 = all.map(r => r.d).sort().reverse(); const keep = new Set(ds0.slice(0, 30)); const seenM = new Set();
    for (const d of ds0) { const m = d.slice(0, 7); if (!seenM.has(m) && seenM.size < 12) { seenM.add(m); keep.add(d); } }
    for (const d of ds0) if (!keep.has(d)) await tmTx('readwrite', s => s.delete(d));
  } catch (e) { /* sin IndexedDB */ }
}
const itemLabel = x => x.title || x.name || x.uni || x.q || x.t || (x.text || '').slice(0, 60) || x.id;
async function openTM() {
  openSheet('<h2>Máquina del tiempo</h2><p class="small muted">Cargando copias…</p>');
  let all = []; try { all = (await tmAll()).sort((a, b) => b.d.localeCompare(a.d)); } catch (e) { /* nada */ }
  openSheet(`<h2>Máquina del tiempo</h2><p class="small muted" style="margin:0">Cada día se guarda una copia en este dispositivo (los últimos 30 días y una por mes durante un año). Puedes recuperar cosas borradas o volver a un día entero.</p>
    <div class="results">${all.map(r => `<button class="res" data-a="tmView" data-d="${r.d}"><em>${esc(r.d.length > 10 ? fmt(r.d.slice(0, 10), { day: 'numeric', month: 'short' }) + ' · ' + r.d.slice(11) : r.d === T() ? 'hoy' : fmt(r.d, { day: 'numeric', month: 'short', year: 'numeric' }))}</em><span>${r.n} elementos</span></button>`).join('') || '<p class="empty">Aún no hay copias: la primera se hace hoy.</p>'}</div>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
async function tmView(d) {
  const all = await tmAll(); const r = all.find(x => x.d === d); if (!r) return;
  const snap = await tmUnpack(r); ui.tmSnap = { d, snap }; ui.tmConfirm = false; tmRender();
}
function tmRender() {
  const { d, snap } = ui.tmSnap; const lost = [];
  for (const c of COLS) { const cur = new Set((db[c] || []).map(x => x.id)); for (const x of snap[c] || []) if (!cur.has(x.id)) lost.push([c, x]); }
  openSheet(`<h2>Copia del ${esc(fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }))}</h2>
    <p class="small muted" style="margin:0">${COLS.filter(c => (snap[c] || []).length || (db[c] || []).length).map(c => `${c}: ${(snap[c] || []).length} → ${(db[c] || []).length}`).join(' · ')}</p>
    <div class="sec">Ya no está ahora (${lost.length})</div><div class="results">${lost.slice(0, 50).map(([c, x]) => `<div class="res"><em>${esc(c)}</em><span class="grow md">${md1(String(itemLabel(x)))}</span><button class="btn sm" data-a="tmRestore" data-c="${c}" data-id="${esc(x.id)}">Recuperar</button></div>`).join('') || '<p class="empty">No falta nada respecto a ese día.</p>'}</div>
    <div class="foot"><button class="btn ghost" data-a="tmBack">Volver</button><span class="grow"></span><button class="btn ${ui.tmConfirm ? 'danger' : ''}" data-a="tmAllBack">${ui.tmConfirm ? 'Pulsa otra vez para confirmar' : 'Volver entero a este día'}</button></div>`);
}

/* ---------- Foto → evento ---------- */
function photoPick() { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment'); i.onchange = () => { if (i.files[0]) photoRead(i.files[0]); }; i.click(); }
async function photoRead(file) {
  openSheet('<h2>Leyendo la foto…</h2><p class="small muted">La primera vez se descarga el lector de texto (unos MB); después funciona más rápido.</p><div class="spinner" aria-hidden="true"></div>');
  let codes = [], text = '';
  try { if ('BarcodeDetector' in window) { const bd = new window.BarcodeDetector({ formats: ['qr_code'] }); codes = (await bd.detect(await createImageBitmap(file))).map(c => c.rawValue); } } catch (e) { /* sin QR */ }
  try { await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js', 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F'); const r = await window.Tesseract.recognize(file, 'spa'); text = (r.data.text || '').trim(); }
  catch (e) { if (!codes.length) { openSheet(`<h2>No he podido leer la foto</h2><p class="small muted">${esc(e.message || 'Sin conexión')}. Necesita conexión la primera vez.</p><div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`); return; } }
  ui.photo = { text, codes }; photoSheet();
}
function photoSheet() {
  const { text, codes } = ui.photo;
  const lines = text.split('\n').map(s => s.trim()).filter(s => s.length > 3).slice(0, 30);
  const sug = lines.map((l, i) => [l, i, parse(l, new Date(), db.projects)]).filter(([, , p]) => p.date || p.time).slice(0, 8);
  ui.photo.lines = lines;
  openSheet(`<h2>Lo que pone en la foto</h2>
    ${codes.length ? `<div class="sec">Código QR</div>${codes.map(c => `<p class="small" style="margin:0">${/^https?:/.test(c) ? `<a href="${esc(safeUrl(c))}" target="_blank" rel="noopener">${esc(c)}</a>` : esc(c)}</p>`).join('')}` : ''}
    ${sug.length ? `<div class="sec">Con fecha u hora</div><div class="results">${sug.map(([l, i, p]) => `<button class="res" data-a="photoAdd" data-i="${i}"><em>${esc(p.date ? dueLabel(p.date) : '')} ${esc(p.time || '')}</em><span>${esc(l)}</span></button>`).join('')}</div>` : ''}
    <label class="f">Texto reconocido <span class="small muted">(puedes corregirlo)</span><textarea id="phtxt" rows="6">${esc(text)}</textarea></label>
    <div class="foot"><button class="btn ghost" data-a="photoNote">Guardar como nota</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button><button class="btn pri" data-a="photoFirst">Añadir la primera línea</button></div>`);
}

/* ---------- Avisos con la app cerrada (Web Push vía Worker) ---------- */
const PUSHK = 'centralita.pushsub', PUSHSIG = 'centralita.pushsig';
const pushCfg = () => Object.assign({ url: '', token: '' }, db.settings.push || {});
const pushSub = () => { try { return JSON.parse(LS.get(PUSHK) || 'null'); } catch (e) { return null; } };
const pushBase = () => pushCfg().url.replace(/\/+$/, '');
async function pushOn() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast('Este navegador no admite avisos push. En iPhone: añade la app a la pantalla de inicio (iOS 16.4 o posterior)'); return; }
  if (!pushBase()) { toast('Primero pon la dirección de tu Worker'); return; }
  try {
    if (await Notification.requestPermission() !== 'granted') { toast('Sin permiso para notificaciones'); return; }
    const { publicKey } = await (await fetch(pushBase() + '/vapid')).json();
    const reg = await navigator.serviceWorker.ready;
    const old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe();
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: CentralitaPush.b64u.dec(publicKey) });
    LS.set(PUSHK, JSON.stringify(Object.assign(sub.toJSON(), { device: (pushSub() || {}).device || uid() })));
    localStorage.removeItem(PUSHSIG); await pushSchedule(true); render(); toast('Avisos activados en este dispositivo');
  } catch (e) { toast('No se pudo activar: ' + (e.message || e)); }
}
async function pushOff() {
  const s = pushSub(); if (s && pushBase()) await pushPost('/schedule', { device: s.device, endpoint: s.endpoint, items: [], off: true }).catch(() => null);
  try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* nada */ }
  LS.remove(PUSHK); localStorage.removeItem(PUSHSIG); render(); toast('Avisos desactivados en este dispositivo');
}
const pushPost = (path, body) => fetch(pushBase() + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + pushCfg().token }, body: JSON.stringify(body) }).then(async r => { if (!r.ok) { let m = ''; try { m = (await r.json()).error || ''; } catch (e) { /* sin cuerpo */ } throw new Error(m || (r.status === 404 ? 'No encuentro el Worker en esa dirección' : 'HTTP ' + r.status)); } return r.json(); }, e => { throw new Error('No llego al Worker: revisa la dirección (' + e.message + ')'); });
function pushItems() {
  const now = Date.now(); const out = [];
  const at = (d, hm) => { const [y, m, dd] = d.split('-').map(Number); const [h, mi] = hm.split(':').map(Number); return new Date(y, m - 1, dd, h, mi).getTime(); };
  // un mes por delante: así un aviso para algo dentro de semanas también suena aunque no abras la app
  for (let i = 0; i < 31; i++) {
    const d = addDays(T(), i);
    if (kindOn('digest')) { const g = digestFor(d, i); if (g) out.push(Object.assign({ at: at(d, db.settings.digestAt || '08:00'), hash: '#hoy' }, g)); }
    for (const it of agendaOn(d)) { if (!it.start || it.done || !kindOn(it.k === 'task' ? 'task' : 'cal')) continue; if (it.ics && !(icsSub(String(it.src).slice(4)) || {}).notify) continue; const m = remOf(it); if (m < 0) continue; out.push({ at: at(d, it.start) - m * 60000, tag: 'ag-' + it.id, kind: it.k === 'task' ? 'task' : 'event', id: it.id, title: it.title, body: (m < 720 ? (m ? 'A las ' : 'Ahora, a las ') : (i === 1 ? 'Mañana a las ' : cap(fmt(d, { weekday: 'long', day: 'numeric' })) + ' a las ')) + it.start + (it.sub ? ' · ' + it.sub : '') }); }
    if (kindOn('dates')) for (const x of db.dates) if (nextOcc(x) === d) out.push({ at: at(d, '09:00'), title: x.title, body: 'Hoy' });
    if (i < 2 && kindOn('habits')) for (const h of db.habits) if (hDays(h).includes(wd(d)) && !(h.log || {})[d]) out.push({ at: at(d, '21:00'), title: 'Te queda: ' + h.title, body: h.min ? 'Vale con la versión mínima: ' + h.min : 'Aún estás a tiempo' });
  }
  if (kindOn('plans')) for (const t of db.tasks) if (!t.done && t.woop && t.woop.at) out.push({ at: t.woop.at, title: 'Tu plan: ' + t.title.slice(0, 60), body: t.woop.p });
  return out.filter(i => i.at > now + 60000).sort((a, b) => a.at - b.at).slice(0, 380);
}
const PUSH_KINDS = [['mail', 'Correo nuevo', 'con la app cerrada, necesita el script de Gmail (abajo)'], ['cal', 'Eventos del calendario', 'cada uno con su aviso'], ['task', 'Tareas con hora', 'cada una con su aviso'], ['digest', 'Resumen de la mañana', 'tareas y eventos del día'], ['dates', 'Cumpleaños y fechas', 'a las 9:00'], ['habits', 'Hábitos pendientes', 'a las 21:00'], ['plans', 'Tus planes «si… entonces…»', '']];
const pushKinds = () => PUSH_KINDS.map(k => k[0]).filter(k => (db.settings.pushKinds || {})[k] !== false);
const kindOn = k => (db.settings.pushKinds || {})[k] !== false;
function digestFor(d, i) {
  const ts = db.tasks.filter(t => !t.done && (t.plan === d || (!t.plan && t.due === d)));
  const late = i === 0 ? db.tasks.filter(t => !t.done && t.due && t.due < d).length : 0;
  const evs = agendaOn(d).filter(it => it.k !== 'task' && !it.done && !(it.ics && it.free));
  if (!ts.length && !evs.length && !late) return null;
  const first = evs.filter(x => x.start).sort((a, b) => a.start.localeCompare(b.start))[0];
  const bits = [ts.length ? ts.length + (ts.length === 1 ? ' tarea' : ' tareas') : '', evs.length ? evs.length + (evs.length === 1 ? ' evento' : ' eventos') : '', late ? late + ' atrasada' + (late === 1 ? '' : 's') : ''].filter(Boolean).join(' · ');
  return { title: 'Hoy: ' + bits, body: first ? 'Lo primero, a las ' + first.start + ': ' + first.title : ts.length ? 'Empieza por: ' + ts.sort(taskSort)[0].title : 'Ánimo con el día' };
}
let pushBusy = false, pushAgain = false;
const PUSH_FMT = 2; // súbelo si cambia lo que lleva dentro cada aviso, para reprogramarlos todos
const PUSHST = 'centralita.pushstat';
const pushStat = () => { try { return JSON.parse(localStorage.getItem(PUSHST) || 'null'); } catch (e) { return null; } };
const pushCache = new Map();
// firma corta (igual que la del Worker): permite al aviso pedir «En 10 min» sin llevar la clave
async function sigOf(token, msg) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(token), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}
const devSig = new Map();
async function pushEnc(dev, i, url) {
  const k = dev.device + '|' + i.at + '|' + (i.tag || '') + '|' + i.title + '|' + i.body;
  let v = pushCache.get(k);
  if (!v) {
    if (!devSig.has(dev.device)) devSig.set(dev.device, await sigOf(pushCfg().token.trim(), 'dev:' + dev.device));
    const extra = i.kind ? { kind: i.kind, id: i.id, dev: dev.device, dsig: devSig.get(dev.device), w: pushBase() } : {};
    v = CentralitaPush.b64u.enc(await CentralitaPush.encrypt(dev, Object.assign({ title: i.title, body: i.body, tag: i.tag || '', url: i.hash ? url.replace('#hoy', i.hash) : url }, extra)));
    if (pushCache.size > 5000) pushCache.clear(); pushCache.set(k, v);
  }
  return v;
}
// Programa los avisos de TODOS tus dispositivos con lo que sabe este (cifrados para cada uno: el Worker no los lee).
// Así, si apuntas algo en el ordenador, el aviso suena también en el móvil aunque no lo abras.
async function pushSchedule(force, quick) {
  const s = pushSub(); if (!s || !pushBase() || !window.CentralitaPush) return;
  if (pushBusy) { pushAgain = true; return; }
  pushBusy = true;
  try {
    if (!quick && anyOnline()) { try { await fetchRange(T(), addDays(T(), 31)); } catch (e) { /* con lo que haya */ } }
    const items = pushItems(); seeClock();
    const q = (gOnline() ? 1 : 0) + gxLive().length + msLive().length;
    let devs = null;
    try { const r = await pushPost('/devices', {}); devs = r.devices || []; } catch (e) { if (!/404|No encontrado|encuentro/.test(e.message)) throw e; }
    const mine = { device: s.device, endpoint: s.endpoint, keys: s.keys };
    const all = devs ? [mine].concat(devs.filter(d => d.device !== s.device && d.endpoint !== s.endpoint)) : [mine];
    // sin la versión de los datos: si los avisos no cambian, no se reenvían (el plan gratuito de Cloudflare permite 1000 escrituras al día)
    const sig = JSON.stringify([PUSH_FMT, q, all.map(d => d.device).sort(), items.map(i => [i.at, i.title, i.body])]);
    if (!force && localStorage.getItem(PUSHSIG) === sig) { pushBusy = false; return; }
    const url = location.origin + location.pathname + '#hoy';
    const list = [];
    for (const d of all) list.push({ device: d.device, endpoint: d.endpoint, keys: d.keys, kinds: pushKinds(), items: await Promise.all(items.map(async i => ({ at: i.at, body: await pushEnc(d, i, url) }))) });
    const r = devs ? await pushPost('/schedule', { ver: hlcMax, q, list }) : await pushPost('/schedule', Object.assign({ ver: hlcMax, q }, list[0]));
    localStorage.setItem(PUSHSIG, sig);
    localStorage.setItem(PUSHST, JSON.stringify({ t: Date.now(), ok: true, n: items.length, devs: all.length, stale: (r.stale || []).length, multi: !!devs, next: items[0] ? items[0].at : 0 }));
  } catch (e) {
    localStorage.setItem(PUSHST, JSON.stringify({ t: Date.now(), ok: false, err: String(e.message || e).slice(0, 200) }));
  }
  pushBusy = false;
  // refresca la línea de estado (Ajustes) o el aviso de fallo (Hoy) solo si cambió algo y no estás escribiendo
  const ps1 = pushStat() || {}; const key = [ps1.ok, ps1.n, ps1.devs, ps1.multi, ps1.err].join('|');
  const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (key !== pushSchedule.key && sheet.hidden && !typing && (ui.view === 'ajustes' || ui.view === 'hoy')) render();
  pushSchedule.key = key;
  if (pushAgain) { pushAgain = false; setTimeout(() => pushSchedule(), 1500); }
}
async function pushCheck() {
  if (!pushBase()) { toast('Primero pon la dirección de tu Worker'); return; }
  let st;
  try { st = await (await fetch(pushBase() + '/estado')).json(); } catch (e) { openSheet(`<h2>Comprobar el Worker</h2><p>No llego a <code>${esc(pushBase())}</code>. Revisa la dirección.</p><div class="foot"><span class="grow"></span><button class="btn pri" data-a="close">Vale</button></div>`); return; }
  const row = (ok, t, fix) => `<div class="srow"><span>${ok ? '✅' : '❌'}</span><span class="grow">${t}${ok ? '' : `<br><span class="small muted">${fix}</span>`}</span></div>`;
  const old = !st.version || st.version < '6.25';
  await pushSchedule(true); const ps = pushStat();
  openSheet(`<h2>Comprobar el Worker</h2>
    ${row(st.TOKEN, 'Clave (TOKEN)', 'Settings → Variables and Secrets → añade el secreto <b>TOKEN</b>')}
    ${row(st.VAPID_PUBLIC && st.VAPID_PRIVATE, 'Claves de los avisos (VAPID)', 'Añade los secretos <b>VAPID_PUBLIC</b> y <b>VAPID_PRIVATE</b>')}
    ${row(st.KV, 'Almacén KV enlazado', 'Sin esto no se puede programar ningún aviso. Worker → <b>Bindings</b> → <b>Add binding</b> → <b>KV namespace</b>, Variable name <b>KV</b>')}
    ${row(!old, 'Código al día' + (st.version ? ' (' + esc(st.version) + ')' : ''), 'Worker → <b>Edit code</b>, pega el código nuevo de <a href="https://raw.githubusercontent.com/mtdanta/Centralita/main/worker/centralita-avisos.js" target="_blank" rel="noopener">este enlace</a> y pulsa <b>Deploy</b>. Hace falta para compartir billetes con el PDF por un calendario.')}
    ${st.atrasados == null ? '' : row(!st.atrasados, st.atrasados ? `El Worker no está enviando: ${st.atrasados} ${st.atrasados === 1 ? 'aviso atrasado' : 'avisos atrasados'} (hasta ${st.minutosDeRetraso} min)` : 'El Worker envía a su hora', 'Falta el Cron. Worker → <b>Settings</b> → <b>Trigger Events</b> → <b>Add</b> → <b>Cron Triggers</b>, escribe <b>* * * * *</b> y guarda.')}
    ${row(ps && ps.ok, ps && ps.ok ? `Avisos programados: ${ps.n} para ${ps.devs} ${ps.devs === 1 ? 'dispositivo' : 'dispositivos'}` : 'Programar los avisos', esc(ps && ps.err || ''))}
    <div class="foot"><span class="grow"></span><button class="btn" data-a="pushTest">Enviar prueba</button><button class="btn pri" data-a="close">Vale</button></div>`);
}
async function pushTest() {
  const s = pushSub(); if (!s) { toast('Activa antes los avisos en este dispositivo'); return; }
  try { await pushPost('/test', { endpoint: s.endpoint, body: CentralitaPush.b64u.enc(await CentralitaPush.encrypt(s, { title: 'Centralita', body: 'Los avisos funcionan. Este ha llegado desde tu Worker.', url: location.href })) }); toast('Enviado: debería llegarte en unos segundos'); }
  catch (e) { toast('Falló la prueba: ' + e.message); }
}
/* número en el icono de la app: lo que te queda para hoy (tareas de hoy y atrasadas sin hacer) */
function appBadge() {
  if (!('setAppBadge' in navigator)) return;
  const n = db.settings.badge === false || loadBroken ? 0 : db.tasks.filter(t => !t.done && isToday(t)).length;
  if (n === ui.badgeN) return; ui.badgeN = n;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}
function notifRow() {
  const P = 'Notification' in window ? Notification.permission : 'no';
  const st = !db.settings.notify ? 'desactivadas' : P === 'granted' ? 'activadas' : P === 'denied' ? 'bloqueadas por el navegador' : 'sin permiso todavía';
  return `<div class="srow"><span class="grow">Notificaciones en este dispositivo: <b>${st}</b>${P === 'denied' ? ' <span class="small muted">(permítelas en los ajustes del navegador para esta web)</span>' : ''}${pushSub() ? ' <span class="small muted">· también con la app cerrada</span>' : ' <span class="small muted">· con la app cerrada solo si configuras el Worker (abajo)</span>'}</span>${P !== 'granted' || !db.settings.notify ? `<button class="btn sm pri" data-a="notifOn" ${P === 'denied' || P === 'no' ? 'disabled' : ''}>Activar</button>` : ''}</div>`;
}
function leadRow() {
  return `<div class="srow"><span class="grow">Aviso por defecto antes de cada evento o tarea con hora</span><select data-ch="lead" aria-label="Aviso por defecto">${REM_OPTS.map(([v, n]) => `<option value="${v}" ${leadDef() === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;
}
function badgeRow() {
  return `<label class="srow check"><input type="checkbox" data-ch="set6" data-k="badge" ${db.settings.badge !== false ? 'checked' : ''}><span class="grow">Número en el icono de la app con lo que te queda para hoy <span class="small muted">${'setAppBadge' in navigator ? '(en Android, según el móvil, sale como número o como puntito)' : '(este navegador no lo permite; funciona con la app instalada en Chrome o Edge)'}</span></span></label>`;
}
function pushKindsCard() {
  return `<section class="card"><h2>Qué te aviso</h2>${PUSH_KINDS.map(([k, n, h]) => `<label class="srow check"><input type="checkbox" data-ch="pkind" data-k="${k}" ${kindOn(k) ? 'checked' : ''}><span class="grow">${n}${h ? ` <span class="small muted">(${h})</span>` : ''}</span>${k === 'digest' ? `<input type="time" data-ch="digestAt" value="${esc(db.settings.digestAt || '08:00')}" aria-label="Hora del resumen" style="width:auto">` : ''}</label>`).join('')}
    <div class="srow"><span class="grow"><b>Correo nuevo con la app cerrada</b> <span class="small muted">· un pequeño script en tu cuenta de Google mira tu Gmail cada minuto y avisa a tu Worker. Incluye lo que te llega de Outlook por reenvío.</span></span><button class="btn sm" data-a="mailScript" ${pushCfg().url && pushCfg().token ? '' : 'disabled title="Primero configura el Worker"'}>Configurar</button></div></section>`;
}
function mailScriptCode() {
  const c = pushCfg(); const names = {}; olfw().forEach(o => { names[o.tag] = o.name || o.addr; });
  const app = location.origin + location.pathname + '#correo';
  return `// Centralita · avisos de correo nuevo (pégalo en script.google.com)
// Mira tu bandeja cada minuto y, si hay correos nuevos sin leer, avisa a tu Worker.
// Solo lee remitente, asunto y destinatario: nunca el contenido. También marca como leídos
// los correos en los que pulses «Marcar leído» desde el aviso (por eso pide permiso para modificar).
const WORKER = ${JSON.stringify(pushBase())};
const TOKEN = ${JSON.stringify(c.token)};
const APP = ${JSON.stringify(app)};
const CUENTAS = ${JSON.stringify(names)}; // tus Outlook por reenvío

function instalar() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisar').timeBased().everyMinutes(1).create();
  PropertiesService.getScriptProperties().setProperty('vistos', JSON.stringify(ids_()));
  enviar_('Centralita', 'Listo: te avisaré de los correos nuevos.', 'mail-test');
}
function desinstalar() { ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t)); }

function revisar() {
  leidos_();
  const p = PropertiesService.getScriptProperties();
  const vistos = JSON.parse(p.getProperty('vistos') || '[]');
  const ids = ids_();
  const nuevos = ids.filter(i => vistos.indexOf(i) < 0);
  p.setProperty('vistos', JSON.stringify(ids.concat(vistos.filter(v => ids.indexOf(v) < 0)).slice(0, 300)));
  if (!nuevos.length) return;
  const info = nuevos.slice(0, 5).map(datos_);
  if (nuevos.length === 1) { const m = info[0]; enviar_(m.de + (m.cuenta ? ' · ' + m.cuenta : ''), m.asunto, 'mail-' + nuevos[0], nuevos[0]); }
  else enviar_(nuevos.length + ' correos nuevos', info.map(m => m.de + ': ' + m.asunto).join('\\n'), 'mail-varios');
}
function ids_() {
  const r = Gmail.Users.Messages.list('me', { labelIds: ['INBOX', 'UNREAD'], maxResults: 30 });
  return (r.messages || []).map(m => m.id);
}
function datos_(id) {
  const m = Gmail.Users.Messages.get('me', id, { format: 'metadata', metadataHeaders: ['From', 'Subject', 'Delivered-To'] });
  const h = n => ((m.payload.headers || []).find(x => x.name.toLowerCase() === n.toLowerCase()) || {}).value || '';
  const de = h('From').replace(/<.*>/, '').replace(/"/g, '').trim() || h('From');
  const tag = (h('Delivered-To').match(/\\+([a-z0-9]+)@/i) || [])[1];
  return { de: de, asunto: h('Subject') || '(sin asunto)', cuenta: tag && CUENTAS[tag] ? CUENTAS[tag] : '' };
}
// los que marcaste como leídos desde un aviso
function leidos_() {
  const r = UrlFetchApp.fetch(WORKER + '/readq', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + TOKEN }, payload: '{}' });
  if (r.getResponseCode() !== 200) return;
  (JSON.parse(r.getContentText()).ids || []).forEach(id => { try { Gmail.Users.Messages.modify({ removeLabelIds: ['UNREAD'] }, 'me', id); } catch (e) { /* ya no existe */ } });
}
function enviar_(titulo, texto, tag, mid) {
  UrlFetchApp.fetch(WORKER + '/notify', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + TOKEN }, payload: JSON.stringify({ kind: 'mail', title: titulo, body: texto, url: APP, tag: tag, mid: mid || '' }) });
}
`;
}
const MAIL_MANIFEST = JSON.stringify({ timeZone: 'Europe/Madrid', runtimeVersion: 'V8', exceptionLogging: 'STACKDRIVER',
  dependencies: { enabledAdvancedServices: [{ userSymbol: 'Gmail', serviceId: 'gmail', version: 'v1' }] },
  oauthScopes: ['https://www.googleapis.com/auth/gmail.metadata', 'https://www.googleapis.com/auth/gmail.modify', 'https://www.googleapis.com/auth/script.external_request', 'https://www.googleapis.com/auth/script.scriptapp'] }, null, 2);
function mailScriptSheet() {
  openSheet(`<h2>Avisos de correo nuevo</h2>
    <p class="small muted" style="margin:0">Se monta una vez (unos 5 minutos), en tu propia cuenta de Google y gratis. Mejor desde el ordenador.</p>
    <ol class="steps">
      <li>Abre <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com → Nuevo proyecto</a> con tu cuenta de Gmail. Ponle de nombre «Centralita avisos».</li>
      <li>En la rueda ⚙ <b>Configuración del proyecto</b>, marca <b>«Mostrar el archivo de manifiesto appsscript.json»</b>.</li>
      <li>Vuelve al <b>Editor</b> (icono &lt;&gt;), abre <b>appsscript.json</b>, borra todo y pega esto:<div class="srow"><button class="btn sm" data-a="msCopy" data-k="manifest">Copiar el manifiesto</button></div></li>
      <li>Abre <b>Código.gs</b>, borra todo y pega esto:<div class="srow"><button class="btn sm pri" data-a="msCopy" data-k="code">Copiar el código</button></div><p class="small muted" style="margin:4px 0 0">Lleva dentro la dirección de tu Worker y tu TOKEN: no lo compartas.</p></li>
      <li>Guarda (💾). Arriba, elige la función <b>instalar</b> y pulsa <b>Ejecutar</b>.</li>
      <li>Google pedirá permiso: <b>Revisar permisos</b> → tu cuenta → si sale «Google no ha verificado esta aplicación», pulsa <b>Configuración avanzada</b> → <b>Ir a Centralita avisos</b> → <b>Permitir</b>. Es tu propio script, por eso no está «verificado».</li>
      <li>En unos segundos te llegará «Listo: te avisaré de los correos nuevos». Desde ahí, cada correo nuevo te avisa en los dispositivos donde activaste los avisos.</li>
    </ol>
    <p class="small muted" style="margin:0">Si cambias el TOKEN, añades una cuenta de Outlook por reenvío o actualizas el código, vuelve a copiarlo, pégalo otra vez y ejecuta <b>instalar</b> de nuevo. Para pararlo: ejecuta <b>desinstalar</b> o borra el proyecto.</p>
    <div class="foot"><span class="grow"></span><button class="btn pri" data-a="close">Hecho</button></div>`);
}
function pushCard() {
  const c = pushCfg(); const s = pushSub();
  return `<section class="card"><h2>Avisos con la app cerrada</h2><p class="small muted" style="margin:0">Recordatorios que llegan aunque no abras la app, también en iPhone (instalada en la pantalla de inicio). Necesitan un pequeño servicio gratuito en Cloudflare que tú controlas: la <a href="${REPO}/blob/main/GUIA-AVISOS.md" target="_blank" rel="noopener">guía</a> lo explica paso a paso. El contenido viaja cifrado: el servicio no puede leerlo.</p>
    <form data-f="pushCfg"><div class="row"><label class="f">Dirección del Worker<input name="url" value="${esc(c.url)}" placeholder="https://centralita-avisos.tu-usuario.workers.dev" inputmode="url"></label><label class="f">Clave (TOKEN)<input name="token" value="${esc(c.token)}" type="password" autocomplete="off"></label></div>
    <div class="foot"><button class="btn sm" type="submit">Guardar</button><button type="button" class="btn sm ghost" data-a="vapidGen">Generar claves para el Worker</button><span class="grow"></span>${s ? '<span class="small" style="color:var(--ok)">Activos en este dispositivo</span><button type="button" class="btn sm" data-a="pushTest">Probar</button><button type="button" class="btn sm ghost" data-a="pushOff">Desactivar</button>' : '<button type="button" class="btn sm pri" data-a="pushOn">Activar en este dispositivo</button>'}</div></form>
    ${s ? pushStatRow() : ''}</section>`;
}
function pushStatRow() {
  const ps = pushStat();
  const st = !ps ? '<span class="muted">Aún no se ha enviado nada al Worker.</span>'
    : ps.ok ? `<span style="color:var(--ok)">✓</span> ${ps.n} ${ps.n === 1 ? 'aviso programado' : 'avisos programados'} para ${ps.devs} ${ps.devs === 1 ? 'dispositivo' : 'dispositivos'} <span class="muted">· ${ago(ps.t)}${ps.next ? ' · el próximo: ' + esc(new Date(ps.next).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })) : ''}</span>${ps.multi ? '' : ' <span class="small muted">· actualiza el código del Worker para que se programen también tus otros dispositivos</span>'}`
    : `<span style="color:var(--danger)">✗ No se pudieron programar los avisos:</span> ${esc(ps.err)} <span class="muted">· ${ago(ps.t)}</span>`;
  return `<div class="srow pushst"><span class="grow small">${st}</span><button type="button" class="btn sm" data-a="pushCheck">Comprobar</button></div>`;
}

/* ---------- tarjetas de Ajustes ---------- */
function lockCard() {
  if (!window.CLock) return '';
  const c = CLock.cfg();
  if (!c) return `<section class="card"><h2>Bloqueo de la app</h2><p class="small muted" style="margin:0">Pide un PIN (y, si quieres, tu huella o tu cara) para abrir la Centralita. Tus datos se guardan cifrados en este dispositivo: sin desbloquear son ilegibles.</p>
    <form data-f="lockOn" autocomplete="off"><div class="seg" role="group" aria-label="Tipo de clave"><button type="button" class="${ui.lockKind === 'pass' ? '' : 'on'}" data-a="lockKind" data-k="pin">PIN</button><button type="button" class="${ui.lockKind === 'pass' ? 'on' : ''}" data-a="lockKind" data-k="pass">Contraseña</button></div>
    <div class="row"><label class="f">${ui.lockKind === 'pass' ? 'Contraseña nueva <span class="small muted">(mínimo 10 caracteres)</span>' : 'PIN nuevo <span class="small muted">(mínimo 6 cifras)</span>'}<input name="p1" type="password" ${ui.lockKind === 'pass' ? '' : 'inputmode="numeric"'} minlength="${ui.lockKind === 'pass' ? 10 : 6}" required autocomplete="new-password"></label><label class="f">Repítela<input name="p2" type="password" ${ui.lockKind === 'pass' ? '' : 'inputmode="numeric"'} minlength="${ui.lockKind === 'pass' ? 10 : 6}" required autocomplete="new-password"></label></div>
    <p class="small muted" style="margin:0">${ui.lockKind === 'pass' ? 'Una contraseña larga protege también si alguien llegara a copiar los datos del dispositivo.' : 'Un PIN frena a quien coja tu móvil. Para protegerte también de quien copie los datos del dispositivo, usa contraseña o añade la huella después.'}</p>
    <p class="small" style="margin:0"><b>Importante:</b> si olvidas el PIN, los datos de este dispositivo no se pueden recuperar. Tu copia de Google Drive no se ve afectada.</p>
    <div class="foot"><span class="grow"></span><button class="btn pri" type="submit">Activar el bloqueo</button></div></form></section>`;
  return `<section class="card"><h2>Bloqueo de la app</h2><p class="small" style="margin:0;color:var(--ok)">Activado: tus datos están cifrados en este dispositivo.</p>
    <div class="srow"><span class="grow">Huella o cara</span>${c.bio ? '<span class="small" style="color:var(--ok)">Activada</span><button class="btn sm ghost" data-a="lockBioOff">Quitar</button>' : CLock.bioSupported() ? '<button class="btn sm" data-a="lockBio">Activar</button>' : '<span class="small muted">No disponible en este navegador</span>'}</div>
    ${c.bio ? `<label class="srow check"><input type="checkbox" data-ch="lockBioAuto" ${c.bioAuto ? 'checked' : ''}><span class="grow">Pedir la huella nada más abrir <span class="small muted">(si no, al abrir eliges tú: PIN o huella)</span></span></label>` : ''}
    <label class="f">Bloquear al volver tras<select data-ch="lockAuto">${[[1, '1 minuto'], [5, '5 minutos'], [15, '15 minutos'], [60, '1 hora'], [480, '8 horas']].map(([v, n]) => opt(v, c.auto || 5, n)).join('')}</select></label>
    <form data-f="lockPin" autocomplete="off"><div class="row"><label class="f">Cambiar ${localStorage.getItem('centralita.lockkind') === 'pass' ? 'contraseña' : 'PIN'} <span class="small muted">(PIN de 6+ cifras o contraseña de 10+)</span><input name="p1" type="password" minlength="6" placeholder="Nueva" autocomplete="new-password"></label><label class="f">Repítela<input name="p2" type="password" minlength="6" autocomplete="new-password"></label></div>
    <div class="foot"><button type="button" class="btn ghost" data-a="lockOff">${ui.lockOffArm ? 'Pulsa otra vez para quitar el bloqueo' : 'Quitar el bloqueo'}</button><span class="grow"></span><button type="button" class="btn" data-a="lockNow">Bloquear ahora</button><button class="btn pri" type="submit">Cambiar PIN</button></div></form></section>`;
}
function studyCard() {
  return `<section class="card"><h2>Estudio y ayudas</h2>
    <label class="check"><input type="checkbox" data-ch="set6" data-k="recall" ${db.settings.recall !== false ? 'checked' : ''}>Antes de retomar una tarea, intentar recordar dónde ibas</label>
    <label class="check"><input type="checkbox" data-ch="set6" data-k="clip" ${db.settings.clip !== false ? 'checked' : ''}>Ofrecer lo que acabas de copiar (portapapeles)</label>
    <label class="f">Tu cumpleaños <span class="small muted">(para el «nuevo comienzo»)</span><input type="date" data-ch="set6" data-k="birthday" value="${esc(db.settings.birthday || '')}"></label>
    <div class="foot"><button class="btn sm" data-a="tmOpen">${ic('reloj', 15)}Máquina del tiempo</button><button class="btn sm" data-a="fresh">Nuevo comienzo</button></div></section>
`;
}
function inboxCard() {
  return `    ${gConnected() ? `<section class="card"><h2>Captura por correo</h2><p class="small muted" style="margin:0">Lo que envíes a esta dirección entra solo como tarea o evento (el asunto se interpreta igual que la captura rápida). Ideal para compartir desde el iPhone o desde Siri: «envía un correo a Centralita…».</p>
      <p class="small muted" style="margin:0">Solo se aceptan correos enviados desde tus propias cuentas conectadas.</p><div class="srow"><code class="grow">${esc(inboxAlias())}</code><button class="btn sm" data-a="copyAlias">Copiar</button></div>
      <label class="check"><input type="checkbox" data-ch="set6g" data-k="inbox" ${gs().inbox !== false ? 'checked' : ''}>Recoger estos correos al sincronizar (se archivan después)</label></section>` : ''}`;
}

/* atajos: Q o N para apuntar algo, desde cualquier sección */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !sheet.hidden || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName) || document.activeElement.isContentEditable) return;
  if (ui.gKey && Date.now() - ui.gKey < 1200) {
    ui.gKey = 0; const to = { h: 'hoy', a: 'agenda', t: 'tareas', c: 'correo', f: 'fechas', n: 'notas', s: 'ajustes', w: 'web' }[e.key.toLowerCase()];
    if (to) { e.preventDefault(); location.hash = '#' + to; } return;
  }
  if (e.key === 'g') { ui.gKey = Date.now(); return; }
  if (e.key === '?') { e.preventDefault(); keysSheet(); return; }
  if (e.key === 'q' || e.key === 'n') { e.preventDefault(); if (ui.view !== 'hoy') location.hash = '#hoy'; setTimeout(() => { const c = $('#cap'); if (c) c.focus(); }, ui.view === 'hoy' ? 0 : 250); }
});

/* iconos de los accesos web: sin atributos en línea (los prohíbe la política de seguridad) */
document.addEventListener('load', e => { const t = e.target; if (t && t.classList && t.classList.contains('wfav') && t.previousElementSibling) t.previousElementSibling.style.visibility = 'hidden'; }, true);
document.addEventListener('error', e => { const t = e.target; if (t && t.classList && t.classList.contains('wfav')) t.remove(); }, true);

/* ---------- eventos de la etapa 6 ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  const A = {
    ctab: () => { ui.ctab = b.dataset.k; render(); },
    ctabGo: () => { ui.ctab = b.dataset.k; },
    cvPull: () => cvPull(), cvPullGo: () => cvPullGo(), cvStartWeb: () => cvStart(true), cvStartBlank: () => cvStart(false),
    cvLang: () => { ui.cvl = b.dataset.k; render(); },
    cvHead: () => editCvHead(), cvTexDl: () => { const l = b.dataset.k || 'es'; dl(`cv-${l}.tex`, CVBuild.tex(cvData(), l), 'application/x-tex'); toast('Descargado: compílalo con pdfLaTeX (por ejemplo en Overleaf)'); },
    cvEntry: () => editCvEntry(b.dataset.s, id), cvEntryNew: () => editCvEntry(b.dataset.s, null),
    cvEntryDel: () => { const c = sheetCtx; const sx = cvSec(c.sec); sx.entries = sx.entries.filter(e => e.id !== c.id); cvSave(); closeSheet(); commit(); toast('Entrada eliminada'); },
    cvEntryUp: () => { const sx = cvSec(b.dataset.s); const i = sx.entries.findIndex(e => e.id === id); if (i > 0) { [sx.entries[i - 1], sx.entries[i]] = [sx.entries[i], sx.entries[i - 1]]; cvSave(); commit(); } },
    cvEntryDown: () => { const sx = cvSec(b.dataset.s); const i = sx.entries.findIndex(e => e.id === id); if (i >= 0 && i < sx.entries.length - 1) { [sx.entries[i + 1], sx.entries[i]] = [sx.entries[i], sx.entries[i + 1]]; cvSave(); commit(); } },
    cvSecEdit: () => editCvSection(id), cvSecNew: () => editCvSection(null),
    cvSecUp: () => { const ss = cvData().sections; const i = ss.findIndex(x => x.id === id); if (i > 0) { [ss[i - 1], ss[i]] = [ss[i], ss[i - 1]]; cvSave(); commit(); } },
    cvSecDel: () => { const c = sheetCtx; cvData().sections = cvData().sections.filter(x => x.id !== c.id); cvSave(); closeSheet(); commit(); },
    ghConnect: () => ghConnectSheet(), ghPublish: () => ghPreview(), ghPublishGo: () => { sheet.classList.remove('wide'); ghPublish(); }, ghPreview: () => ghPreview(),
    ghPrevTab: () => { const i = +b.dataset.k; const f = $('#panel .prevframe'); if (f && ui.ghPrev) { f.srcdoc = prevDoc(i); panel.querySelectorAll('[data-a=ghPrevTab]').forEach((x, j) => x.classList.toggle('on', j === i)); } }, ghForget: () => { LS.remove(GHK); closeSheet(); render(); toast('Web desconectada en este dispositivo'); },
    aneca: () => { const t = anecaText(); openSheet(`<h2>Resumen por apartados</h2><p class="small muted" style="margin:0">Orientativo, con los apartados de la ANECA. Para solicitudes oficiales hará falta el CVN de la FECYT, pero tendrás todo a mano.</p><textarea readonly rows="14" id="anecat">${esc(t || 'Sin méritos todavía.')}</textarea><div class="foot"><button class="btn" data-a="anecaDl">Descargar .txt</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button><button class="btn pri" data-a="anecaCopy">Copiar</button></div>`); },
    anecaCopy: () => copyText(anecaText()), anecaDl: () => dl('meritos-aneca.txt', anecaText()),
    callFollow: () => { const c = CALLS.find(x => x[0] === b.dataset.k); if (c) editApp(null, { uni: c[2], program: c[1], kind: 'beca', yearly: true, call: c[0], notes: c[3], docs: [] }); },
    appRepeat: () => { const a0 = byId('apps', sheetCtx.id); if (!a0) return; const a = JSON.parse(JSON.stringify(a0)); a.id = uid(); a.status = 'idea'; a.deadline = a0.deadline ? ds(new Date(fromDs(a0.deadline).setFullYear(fromDs(a0.deadline).getFullYear() + 1))) : null; a.docs = (a.docs || []).map(d => ({ t: d.t, d: false })); a.letters = (a.letters || []).map(l => ({ who: l.who, st: 'pedir' })); delete a.u; db.apps.push(a); commit(); editApp(a.id); toast('Preparada la del año que viene: revisa el plazo'); },
    newPerson: () => editPerson(null, b.dataset.k ? { kind: b.dataset.k } : {}), openPerson: () => openPerson(id), editPerson: () => editPerson(id),
    personDel: () => { const c = sheetCtx; closeSheet(); remove('people', c.id); },
    pTalk: () => { const p = byId('people', id); p.last = T(); commit(); openPerson(id); toast('Apuntado'); },
    pplSkip: () => { db.settings.pplSkip = T(); commit(); },
    newConf: () => editConf(null), editConf: () => editConf(id), confDel: () => { const c = sheetCtx; closeSheet(); remove('confs', c.id); },
    confPeople: () => { const c = byId('confs', sheetCtx.id); let n = 0; for (const line of (c.people || '').split('\n')) { const [name, why] = line.split(/\s+[—–-]\s+/); if (!name || !name.trim() || db.people.some(p => norm(p.name) === norm(name.trim()))) continue; db.people.push({ id: uid(), name: name.trim(), kind: 'academico', org: '', where: c.name, topics: (why || '').trim(), every: 3, last: c.end || c.start || '', ask: [] }); n++; } commit(); toast(n ? `${n} contactos añadidos a tu red` : 'Ya estaban todos en tu red'); },
    confMerit: () => { const c = byId('confs', sheetCtx.id); if (!cvData()) return toast('Crea antes tu CV en Carrera → CV'); closeSheet(); const st = (c.start || T()).slice(0, 7); if (c.talk) editCvEntry('talks', null, { start: st, title: { es: c.talk, en: c.talk }, desc: { es: [c.name, c.place].filter(Boolean).join(', ') + '.', en: [c.name, c.place].filter(Boolean).join(', ') + '.' } }); else editCvEntry(cvSec('engagement') ? 'engagement' : cvData().sections[0].id, null, { start: st, title: { es: c.name, en: c.name }, sub: { es: c.place || '', en: c.place || '' } }); },
    newGroup: () => editGroup(null), editGroup: () => editGroup(id), groupDel: () => { const c = sheetCtx; closeSheet(); remove('groups', c.id); },
    groupApp: () => { const g = byId('groups', sheetCtx.id); closeSheet(); editApp(null, { uni: g.uni, program: g.name ? 'Doctorado · ' + g.name : 'Doctorado', url: g.url, group: g.id, notes: [g.people, g.topics].filter(Boolean).join('\n') }); },
    qFilter: () => { ui.qf = b.dataset.k; render(); }, editQ: () => editQ(id),
    qCycle: () => { const q = byId('questions', id); const o = Q_ST.map(s => s[0]); q.st = o[(o.indexOf(q.st || 'abierta') + 1) % 3]; commit(); },
    qDel: () => { const c = sheetCtx; closeSheet(); remove('questions', c.id); },
    qNext: () => { ui.qOff = (ui.qOff || 0) + 1; render(); },
    qIdea: () => { const q = byId('questions', id); openSheet(`<form data-f="qAns" data-id="${esc(id)}"><h2>¿Qué se te ha ocurrido?</h2><p class="md small" style="margin:0">${md1(q.t)}</p><label class="f">Tu idea<span class="row" style="align-items:center"><textarea name="t" id="qa" class="grow" autofocus></textarea>${micBtn('qa')}</span></label><div class="foot"><span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div></form>`); },
    iqRandom: () => { seedIQ(); const xs = db.iq.slice().sort((x, y) => ((x.att || []).length + (avg((x.att || []).map(a => a.s)) || 0)) - ((y.att || []).length + (avg((y.att || []).map(a => a.s)) || 0))); const pool = xs.slice(0, 4); iqPractice(pool[Math.floor(Math.random() * pool.length)].id); },
    iqPractice: () => iqPractice(id), iqRec: () => iqRec(), iqAgain: () => iqPractice(IQR ? IQR.id : sheetCtx.id),
    iqScore: () => { if (!IQR) return; const q = byId('iq', IQR.id); q.att = (q.att || []).concat([{ d: T(), s: +b.dataset.v, secs: IQR.secs }]); iqStop(true); closeSheet(); commit(); toast('Ensayo guardado'); },
    axFetch: () => axFetch(),
    axSave: () => { const it = axCache().items.find(x => x.id === id); if (!it) return; let l = db.lists.find(x => x.kind === 'lectura'); if (!l) { l = { id: uid(), name: 'Papers por leer', kind: 'lectura', items: [] }; db.lists.push(l); } const sur = (it.authors[0] || '').split(' ').slice(-1)[0]; l.items = (l.items || []).concat([{ id: uid(), t: it.title + (sur ? ` (${sur}${it.authors.length > 1 ? ' et al.' : ''})` : ''), url: 'https://arxiv.org/abs/' + it.id, st: 'pendiente', d: false }]); db.settings.arxiv = Object.assign(axCfg(), { seen: axCfg().seen.concat([id]).slice(-600) }); commit(); toast('Guardado en ' + l.name); },
    axSkip: () => { db.settings.arxiv = Object.assign(axCfg(), { seen: axCfg().seen.concat([id]).slice(-600) }); commit(); },
    recallSkip: () => focusStart(id),
    recallScore: () => { const t = byId('tasks', id); if (t) t.test = (t.test || []).concat([{ d: T(), v: +b.dataset.v }]).slice(-30); save(); focusStart(id); },
    fresh: () => openFresh(), freshSkip: () => { db.settings.lastFresh = T(); commit(); },
    woopEdit: () => openWoop(id),
    sheetGen: () => genSheet(id),
    portfolio: () => { const t = portfolioText(); openSheet(`<h2>Portafolio docente</h2><p class="small muted" style="margin:0">Borrador hecho con tus clases. Complétalo con ejemplos concretos: lo piden las solicitudes de doctorado y, más adelante, la ANECA.</p><textarea rows="16" id="portt">${esc(t)}</textarea><div class="foot"><button class="btn ghost" data-a="portMerit">Añadir a méritos</button><span class="grow"></span><button class="btn" data-a="portDl">Descargar</button><button class="btn pri" data-a="portCopy">Copiar</button></div>`); },
    portCopy: () => copyText(($('#portt') || {}).value || portfolioText()), portDl: () => dl('portafolio-docente.txt', ($('#portt') || {}).value || portfolioText()),
    portMerit: () => { if (!cvData()) return toast('Crea antes tu CV en Carrera → CV'); const ls = db.lessons; const y0 = (ls.map(l => l.date).sort()[0] || T()).slice(0, 4); const sx = cvSec('outreach'); const e0 = sx && sx.entries.find(e => /clases particulares|tutoring/i.test(L2(e.title, 'es') + L2(e.title, 'en'))); if (e0) { if (!e0.start || e0.start > y0) e0.start = y0; e0.end = 'now'; cvSave(); } else cvAddEntry('outreach', { start: y0, end: 'now', title: { es: 'Clases particulares de matemáticas', en: 'Private tutoring in mathematics' }, desc: { es: 'Estudiantes de secundaria y de universidad.', en: 'Secondary school and university students.' }, cv: false }, { es: 'Docencia y divulgación', en: 'Teaching and Outreach' }); closeSheet(); commit(); toast('Actualizado en tu CV (Docencia y divulgación)'); },
    portMeritOld: () => { const ls = db.lessons; const first = ls.map(l => l.date).sort()[0] || T(); const hrs = Math.round(ls.reduce((a, l) => a + (l.dur || 60), 0) / 60); const nS = db.students.length; const title = `Clases particulares de matemáticas (${nS} ${nS === 1 ? 'alumno' : 'alumnos'}, ${hrs <= 1 ? 'una hora' : 'unas ' + hrs + ' horas'})`; const m = db.merits.find(x => x.type === 'docencia' && x.auto); if (m) Object.assign(m, { title, date: first, end: T() }); else db.merits.push({ id: uid(), type: 'docencia', title, titleEn: `Private mathematics tutoring (${nS} ${nS === 1 ? 'student' : 'students'}, about ${hrs} ${hrs === 1 ? 'hour' : 'hours'})`, date: first, end: T(), place: '', who: '', url: '', notes: '', auto: true }); closeSheet(); commit(); toast('Añadido a tus méritos'); },
    clipPaste: () => clipCheck(true), clipX: () => { ui.clip = null; render(); },
    clipPaper: () => { const c = ui.clip; let l = db.lists.find(x => x.kind === 'lectura'); if (!l) { l = { id: uid(), name: 'Papers por leer', kind: 'lectura', items: [] }; db.lists.push(l); } l.items = (l.items || []).concat([{ id: uid(), t: c.label, url: c.url, st: 'pendiente', d: false }]); ui.clip = null; commit(); toast('Añadido a ' + l.name); },
    clipLink: () => { const c = ui.clip; db.links.push({ id: uid(), name: c.label.slice(0, 40), url: c.url }); ui.clip = null; commit(); toast('Acceso añadido'); },
    clipNote: () => { const c = ui.clip; db.notes.push({ id: uid(), text: c.text, created: Date.now(), project: null }); ui.clip = null; commit(); toast('Guardado en la bandeja'); },
    clipAdd: () => { const c = ui.clip; ui.clip = null; addFromText(c.text.split('\n')[0].slice(0, 200)); },
    baroWeek: () => baroWeek(b.dataset.d), baroSpread: () => baroSpread(b.dataset.d),
    stories: () => { closeSheet(); openStories(b.dataset.d); }, storyClose: () => { STY = null; renderStory(); },
    storyLater: () => { const t = byId('tasks', id); if (t) { t.plan = addDays(t.plan || t.due || T(), 1); if (t.due && t.due < t.plan) t.due = t.plan; save(); b.closest('.sitem').remove(); toast('Movida a otro día'); } },
    ghostUse: () => ghostUse(),
    copyAlias: () => copyText(inboxAlias()),
    tmOpen: () => openTM(), tmView: () => tmView(b.dataset.d), tmBack: () => openTM(),
    tmRestore: () => { const x = (ui.tmSnap.snap[b.dataset.c] || []).find(y => y.id === id); if (!x) return; const c = JSON.parse(JSON.stringify(x)); c.u = Date.now(); delete db.tomb[c.id]; db[b.dataset.c].push(c); commit(); tmRender(); toast('Recuperado'); },
    tmAllBack: () => { if (!ui.tmConfirm) { ui.tmConfirm = true; tmRender(); return; } if (loadBroken) { loadBroken = ''; db.isNew = true; } const s = ui.tmSnap.snap; const now = Date.now(); for (const c of COLS) { const keep = new Set((s[c] || []).map(x => x.id)); for (const x of db[c] || []) if (!keep.has(x.id)) db.tomb[x.id] = now; db[c] = JSON.parse(JSON.stringify(s[c] || [])).map(x => { delete db.tomb[x.id]; x.u = now; return x; }); } closeSheet(); commit(); toast('Has vuelto al ' + fmt(ui.tmSnap.d, { day: 'numeric', month: 'long' })); },
    photo: () => { closeSheet(); photoPick(); },
    photoAdd: () => { const l = ui.photo.lines[+b.dataset.i]; closeSheet(); addFromText(l); },
    photoFirst: () => { const t = ($('#phtxt') || {}).value || ''; const l = t.split('\n').map(s => s.trim()).find(Boolean); closeSheet(); if (l) addFromText(l); },
    photoNote: () => { const t = ($('#phtxt') || {}).value || ''; if (t.trim()) db.notes.push({ id: uid(), text: t.trim(), created: Date.now(), project: null }); closeSheet(); commit(); toast('Guardado en la bandeja'); },
    nqDone: () => { const t = byId('tasks', id); if (t && !t.done) { completeTask(t); commit(); } closeSheet(); },
    nqLater: () => { closeSheet(); remindLater(b.dataset.k, id); },
    nqOpen: () => { closeSheet(); if (b.dataset.k === 'task') editTask(id); else if (b.dataset.k === 'ext') { const g = GC.events.get(id); if (g) editEvent(null, {}, g); } else editEvent(id); },
    pushOn: () => pushOn(), pushOff: () => pushOff(), pushTest: () => pushTest(), pushCheck: () => pushCheck(),
    lockBio: async () => { try { await CLock.enrollBio(); render(); toast('Huella activada: la próxima vez podrás abrir con ella'); } catch (e) { toast(e.name === 'NotAllowedError' ? 'Cancelado' : e.message); } },
    lockBioOff: () => { CLock.removeBio(); render(); toast('Huella quitada: se abrirá con el PIN'); },
    lockNow: () => { CLock.lockNow(); },
    lockOff: async () => { if (!ui.lockOffArm) { ui.lockOffArm = true; render(); return; } ui.lockOffArm = false; const files = await filesDump(); await CLock.disable(); await filesRestore(files); render(); toast('Bloqueo quitado: los datos ya no están cifrados en el dispositivo'); },
    vapidGen: async () => { const k = await CentralitaPush.genVapid(); const tok = [...crypto.getRandomValues(new Uint8Array(18))].map(x => x.toString(16).padStart(2, '0')).join(''); openSheet(`<h2>Claves para tu Worker</h2><p class="small muted" style="margin:0">Cópialas en la configuración del Worker (Settings → Variables and Secrets) tal y como explica la guía. Guarda la privada solo allí: no la compartas.</p>
      <label class="f">VAPID_PUBLIC<textarea readonly rows="2">${esc(k.publicKey)}</textarea></label><label class="f">VAPID_PRIVATE<textarea readonly rows="4">${esc(k.privateJwk)}</textarea></label><label class="f">TOKEN <span class="small muted">(ponlo también aquí, en «Clave»)</span><textarea readonly rows="1">${tok}</textarea></label>
      <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`); }
  };
  if (A[a]) A[a]();
});
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.f; if (!PLUS6_FORMS.has(k)) return;
  e.preventDefault();
  const fd = new FormData(f); const g = n => String(fd.get(n) ?? '').trim(); const c = sheetCtx || {};
  const upsert = (col, data, extra = {}) => { if (c.id) Object.assign(byId(col, c.id), data); else db[col].push(Object.assign({ id: uid(), created: Date.now() }, extra, data)); };
  if (k === 'cvEntry') {
    const sx = cvSec(c.sec); if (!sx) return; const two = n => ({ es: g(n + '_es'), en: g(n + '_en') }); const any = o => o.es || o.en ? o : undefined;
    const e = c.id ? sx.entries.find(x => x.id === c.id) : { id: uid() };
    const isP = sx.kind === 'pubs';
    if (isP) Object.assign(e, { authors: two('authors'), title: two('title'), meta: two('meta'), arxiv: g('arxiv') });
    else Object.assign(e, { start: g('start'), end: fd.get('now') ? 'now' : g('end'), expected: !!fd.get('expected'), title: two('title'), sub: two('sub'), desc: two('desc'), cols2: !!fd.get('cols2') });
    for (const k2 of ['webTitle', 'webSub', 'webDesc', 'webSup']) { if (fd.has(k2 + '_es')) { const v = any(two(k2)); if (v) e[k2] = v; else delete e[k2]; } }
    e.cv = !!fd.get('cv'); if (e.cv) delete e.cv;
    const w = g('web'); if (w === '__inherit') delete e.web; else e.web = w;
    if (g('wo') !== '') e.wo = +g('wo'); else delete e.wo;
    if (fd.get('webNoDesc')) e.webNoDesc = true; else delete e.webNoDesc;
    if (!c.id) sx.entries.push(e);
    const mv = g('moveTo'); if (c.id && mv && mv !== sx.id && cvSec(mv)) { sx.entries = sx.entries.filter(x => x.id !== e.id); cvSec(mv).entries.push(e); }
    cvSave(); closeSheet(); commit(); toast('Guardado' + (ghCfg().token ? ' · recuerda publicar' : ''));
  }
  else if (k === 'cvSec') {
    const cv = cvData(); const cvOn = !!fd.get('cv');
    const data = { title: { es: g('title_es'), en: g('title_en') }, kind: g('kind'), web: g('web'), sep: !!fd.get('sep'), italicTitle: !!fd.get('italicTitle'), webReverse: !!fd.get('webReverse') };
    const sx = c.id ? cvSec(c.id) : Object.assign({ id: uid(), entries: [] }); Object.assign(sx, data); if (cvOn) delete sx.cv; else sx.cv = false;
    if (!c.id) cv.sections.push(sx);
    cvSave(); closeSheet(); commit();
  }
  else if (k === 'cvHead') {
    const cv = cvData(); cv.header = { name: g('name'), email: g('email'), mail: g('mail'), linkedin: g('linkedin'), web: g('web'), webUrl: { es: g('webUrl_es'), en: g('webUrl_en') }, orcid: { es: g('orcid_es'), en: g('orcid_en') }, city: { es: g('city_es'), en: g('city_en') } };
    cv.pdf = { es: g('pdf_es') || 'CV ES.pdf', en: g('pdf_en') || 'CV.pdf' }; cv.syncWeb = !!fd.get('syncWeb'); cvSave(); closeSheet(); commit(); toast('Guardado');
  }
  else if (k === 'ghConnect') { ghConnect(g('token'), g('repo')); }
  else if (k === 'person') { upsert('people', { name: g('name'), kind: g('kind'), org: g('org'), where: g('where'), topics: g('topics'), email: g('email'), phone: g('phone'), url: g('url'), every: +g('every') || 0, last: g('last'), notes: g('notes') }, { ask: [] }); closeSheet(); commit(); }
  else if (k === 'pAsk') { const p = byId('people', f.dataset.id); if (p && g('t')) { p.ask = (p.ask || []).concat([{ id: uid(), t: g('t'), d: false }]); save(); openPerson(p.id); setTimeout(() => { const i = $('[data-f=pAsk] input'); if (i) i.focus(); }, 0); } }
  else if (k === 'conf') {
    const old = c.id ? byId('confs', c.id) : null;
    const exp = ((old && old.exp) || []).map((e0, i) => ({ c: g('ec' + i), eur: +g('ee' + i) || 0, j: !!fd.get('ej' + i) })).filter(x => x.c);
    if (g('newc')) exp.push({ c: g('newc'), eur: +g('newe') || 0, j: false });
    const data = { name: g('name'), place: g('place'), start: g('start'), end: g('end'), url: g('url'), talk: g('talk'), people: g('people'), questions: g('questions'), pitch30: g('pitch30'), pitch2: g('pitch2'), grant: g('grant'), exp, notes: g('notes') };
    let id = c.id; if (id) Object.assign(old, data); else { id = uid(); db.confs.push(Object.assign({ id }, data)); }
    commit(); if (g('newc')) editConf(id); else { closeSheet(); toast('Guardado'); }
  }
  else if (k === 'group') { upsert('groups', { uni: g('uni'), name: g('name'), city: g('city'), people: g('people'), topics: g('topics'), funding: g('funding'), fit: +g('fit') || 3, url: g('url'), notes: g('notes') }); closeSheet(); commit(); }
  else if (k === 'qAdd') { if (g('t')) { db.questions.unshift({ id: uid(), t: g('t'), st: 'abierta', project: null, ref: '', ans: [], created: Date.now() }); f.reset(); commit(); setTimeout(() => { const i = $('#qnew'); if (i) i.focus(); }, 0); } }
  else if (k === 'q') { const q = byId('questions', c.id); Object.assign(q, { t: g('t'), st: g('st'), project: g('project') || null, ref: g('ref') }); if (g('ans')) q.ans = (q.ans || []).concat([{ d: T(), t: g('ans') }]); closeSheet(); commit(); }
  else if (k === 'qAns') { const q = byId('questions', f.dataset.id); if (q && g('t')) q.ans = (q.ans || []).concat([{ d: T(), t: g('t') }]); closeSheet(); commit(); toast('Idea guardada en la pregunta'); }
  else if (k === 'iqAdd') { if (g('q')) { seedIQ(); db.iq.push({ id: uid(), q: g('q'), att: [] }); commit(); } }
  else if (k === 'arxivCfg') { db.settings.arxiv = Object.assign(axCfg(), { cats: g('cats') || 'math.AT', authors: g('authors'), words: g('words') }); commit(); axFetch(); }
  else if (k === 'recall') {
    const t = byId('tasks', f.dataset.id); if (!t) return; const mine = g('r');
    openSheet(`<h2>¿Coincide?</h2><div class="cmp"><div><div class="sec">Lo que recordabas</div><p class="md">${mine ? md1(mine) : '<span class="muted">(nada)</span>'}</p></div><div><div class="sec">Lo que apuntaste</div><p class="md">${md1(t.resume)}</p></div></div>
      <p class="small" style="margin:0">¿Qué tal lo has recordado?</p><div class="chips">${[[1, 'Nada'], [2, 'Poco'], [3, 'A medias'], [4, 'Bastante'], [5, 'Perfecto']].map(([v, n]) => `<button class="chip" data-a="recallScore" data-id="${esc(t.id)}" data-v="${v}">${n}</button>`).join('')}</div>
      <div class="foot"><span class="grow small muted">Después empieza el temporizador.</span><button class="btn" data-a="recallSkip" data-id="${esc(t.id)}">Empezar sin puntuar</button></div>`);
  }
  else if (k === 'woop') {
    const t = byId('tasks', f.dataset.id); if (!t) return; const atKey = g('at');
    let at = null; if (atKey) { const [d, hm] = atKey.split(' '); const [y, m, dd] = d.split('-').map(Number); const [h, mi] = hm.split(':').map(Number); at = new Date(y, m - 1, dd, h, mi).getTime(); }
    t.woop = { w: g('w'), o: g('o'), ob: g('ob'), p: g('p'), at, atKey }; closeSheet(); commit(); toast(at ? 'Plan guardado: te lo recordaré en su momento' : 'Plan guardado');
  }
  else if (k === 'fresh') {
    db.settings.goal = g('goal'); db.settings.lastFresh = T();
    const drop = new Set(fd.getAll('drop')); const now = Date.now();
    if (drop.size) { db.tasks = db.tasks.filter(t => { if (drop.has(t.id)) { db.tomb[t.id] = now; return false; } return true; }); }
    closeSheet(); commit(); toast(drop.size ? `Meta guardada · ${drop.size} cosas soltadas` : 'Meta guardada');
  }
  else if (k === 'lockOn' || k === 'lockPin') {
    const p1 = String(fd.get('p1') || ''), p2 = String(fd.get('p2') || '');
    const digits = /^\d+$/.test(p1);
    if (digits ? p1.length < 6 : p1.length < 10) { toast(digits ? 'El PIN debe tener al menos 6 cifras' : 'La contraseña debe tener al menos 10 caracteres'); return; }
    if (/^(\d)\1+$/.test(p1) || '01234567890'.includes(p1) || '09876543210'.includes(p1)) { toast('Demasiado fácil de adivinar: prueba otra'); return; }
    if (p1 !== p2) { toast('No coinciden'); return; }
    localStorage.setItem('centralita.lockkind', digits ? 'pin' : 'pass');
    (async () => { try { if (k === 'lockOn') { const files = await filesDump(); await CLock.enable(p1); await filesRestore(files); try { indexedDB.deleteDatabase('centralita-tm'); } catch (e) { /* las copias antiguas no estaban cifradas */ } setTimeout(tmDaily, 500); toast('Bloqueo activado. Tus datos ya están cifrados'); } else { await CLock.changePin(p1); toast('PIN cambiado'); } f.reset(); render(); } catch (e) { toast('No se pudo: ' + e.message); } })();
  }
  else if (k === 'pushCfg') { db.settings.push = { url: g('url').replace(/\s+/g, ''), token: g('token').replace(/^Bearer\s+/i, '').replace(/\s+/g, '') }; commit(); toast('Guardado'); }
});
document.addEventListener('change', e => {
  const t = e.target; const ch = t.dataset.ch;
  if (ch === 'pAskChk') { const p = byId('people', t.dataset.id); if (p && p.ask[+t.dataset.i]) { p.ask[+t.dataset.i].d = t.checked; save(); openPerson(p.id); } }
  else if (ch === 'axOnly') { ui.axOnly = t.checked; render(); }
  else if (ch === 'pkind') { db.settings.pushKinds = Object.assign({}, db.settings.pushKinds, { [t.dataset.k]: t.checked }); commit(); localStorage.removeItem(PUSHSIG); pushSchedule(true); }
  else if (ch === 'digestAt') { db.settings.digestAt = t.value || '08:00'; commit(); pushSchedule(true); }
  else if (ch === 'olDesk') { db.settings.olDesk = t.value; commit(); if (t.value === 'app' && !MOBILE_OS) toast('Pruébalo con «Abrir Outlook» en Correo. Si no se abre nada, vuelve a poner «La web».'); }
  else if (ch === 'lead') { db.settings.lead = +t.value; commit(); toast('Aviso por defecto: ' + remLabel(+t.value)); }
  else if (ch === 'set6') { db.settings[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; commit(); }
  else if (ch === 'lockAuto') { CLock.setAuto(t.value); toast('Guardado'); }
  else if (ch === 'lockBioAuto') { CLock.setBioAuto(t.checked); toast(t.checked ? 'Se pedirá la huella al abrir' : 'Al abrir eliges: PIN o huella'); }
  else if (ch === 'set6g') { gs()[t.dataset.k] = t.checked; commit(); }
});

/* ---------- ritmo de fondo: avisos, copias, buzón, portapapeles ---------- */
const notified6 = new Set();
setInterval(() => {
  if (db.settings.notify && 'Notification' in window && Notification.permission === 'granted') {
    for (const { it, p, mins } of briefs()) { const k = 'b' + T() + it.id; if (mins <= 10 && mins >= 0 && !notified6.has(k)) { notified6.add(k); const asks = (p.ask || []).filter(a => !a.d).length; notify('Antes de ver a ' + p.name, asks ? `Tienes ${asks} ${asks === 1 ? 'cosa' : 'cosas'} para preguntarle` : 'Abre su ficha para repasar lo pendiente'); } }
    for (const t of db.tasks) if (t.woop && t.woop.at && !t.done && Math.abs(Date.now() - t.woop.at) < 60000 && !notified6.has('w' + t.id + t.woop.at)) { notified6.add('w' + t.id + t.woop.at); notify('Tu plan: ' + t.title.slice(0, 50), t.woop.p); }
  }
}, 30000);
setInterval(tmDaily, 3600e3); setInterval(() => pushSchedule(), 120000); setInterval(pullInbox, 300000);
document.addEventListener('visibilitychange', () => { if (document.hidden) pushSchedule(false, true); else { clipCheck(false); pullInbox(); } });

/* ---------- deslizar la agenda ---------- */
function agShift(dir) {
  ui.slide = dir > 0 ? 'from-right' : 'from-left';
  if (ui.agMode === 'dia') ui.day = addDays(ui.day || T(), dir);
  else if (ui.agMode === 'semana') ui.week = addDays(ui.week, 7 * dir);
  else if (ui.agMode === 'tres') ui.week = addDays(ui.week, 3 * dir);
  else if (ui.agMode === 'ano') ui.week = (+ui.week.slice(0, 4) + dir) + '-01-01';
  else { const d = fromDs(ui.week); ui.week = ds(new Date(d.getFullYear(), d.getMonth() + dir, 1)); }
  render(); ui.slide = '';
}
let swX = null, swY = null, swT = 0;
document.addEventListener('touchstart', e => {
  // sobre una tarea que se puede arrastrar, el gesto es arrastrarla, no cambiar de día
  if (ui.view !== 'agenda' || !e.target.closest('#agswipe') || e.target.closest('[data-drag],[data-kdrag]') || e.touches.length !== 1) { swX = null; return; }
  swX = e.touches[0].clientX; swY = e.touches[0].clientY; swT = Date.now();
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (swX == null || TD.on) return;
  const dx = e.touches[0].clientX - swX, dy = e.touches[0].clientY - swY;
  const el = $('#agswipe'); if (el && Math.abs(dx) > Math.abs(dy) * 1.3) el.style.transform = `translateX(${dx * 0.35}px)`;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (swX == null || TD.on) { swX = null; return; }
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
// Correo en el ordenador: J/K para moverse, E archivar, R leído, T a tareas, Intro abrir
document.addEventListener('keydown', e => {
  if (ui.view !== 'correo' || !sheet.hidden || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
  const rows = [...document.querySelectorAll('#main .mail')]; if (!rows.length) return;
  const cur = (document.activeElement && document.activeElement.closest('.mail')) || null; const i = rows.indexOf(cur); const k = e.key.toLowerCase();
  const go = j => { const r = rows[Math.max(0, Math.min(rows.length - 1, j))]; const b = r && r.querySelector('.mail-open'); if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); } };
  if (k === 'j') { e.preventDefault(); go(i + 1); return; }
  if (k === 'k') { e.preventDefault(); go(i < 0 ? 0 : i - 1); return; }
  if (!cur) return;
  const act = { e: 'mailArchive', r: 'mailRead', t: 'mailTask' }[k]; if (!act) return;
  const b = cur.querySelector(`[data-a=${act}]`); if (b) { e.preventDefault(); const next = i; b.click(); setTimeout(() => go(next), 60); }
});
// Correo en el móvil: desliza a la izquierda para archivar y a la derecha para marcar leído
{ let sw = null;
  document.addEventListener('touchstart', e => { const r = ui.view === 'correo' && e.touches.length === 1 && e.target.closest('#main .mail'); sw = r ? { r, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, lock: null } : null; }, { passive: true });
  document.addEventListener('touchmove', e => { if (!sw) return; const dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
    if (sw.lock == null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) sw.lock = Math.abs(dx) > Math.abs(dy) * 1.5;
    if (!sw.lock) return; sw.dx = dx; sw.r.style.transform = `translateX(${dx}px)`; sw.r.classList.toggle('swl', dx < -80); sw.r.classList.toggle('swr', dx > 80 && !!sw.r.querySelector('[data-a=mailRead]')); }, { passive: true });
  document.addEventListener('touchend', () => { if (!sw) return; const { r, dx, lock } = sw; sw = null; r.style.transform = ''; r.classList.remove('swl', 'swr'); if (!lock) return;
    const b = dx < -80 ? r.querySelector('[data-a=mailArchive]') : dx > 80 ? r.querySelector('[data-a=mailRead]') : null; if (b) b.click(); });
}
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
  const mail = () => GC.mail.find(m => mailKey(m) === id) || (ui.mailCur && mailKey(ui.mailCur) === id ? ui.mailCur : null);
  const acts = {
    close: () => { if (b.tagName !== 'A') e.preventDefault(); closeSheet(); },
    more: moreMenu, search: () => { if (!sheet.hidden) closeSheet(); openSearch(); }, new: newChooser,
    cmd: () => { const c = cmdList[+id]; if (c) c[1](); },
    toggle: () => toggleTask(id),
    editTask: () => editTask(id), editEvent: () => editEvent(id), editDate: () => editDate(id), editLink: () => editLink(id), editProject: () => editProject(id),
    editExt: () => { if (String(id).startsWith('ics:')) { const e = icsFind(id); if (e) icsView(e); return; } const g = GC.events.get(id); if (g) editEvent(null, {}, g); },
    icsNew: () => icsForm(null), icsEdit: () => icsForm(id), icsRefresh: () => { toast('Actualizando…'); icsRefresh(true).then(() => toast('Calendarios actualizados')); },
    icsDel: () => { const c = sheetCtx; db.settings.ics = icsSubs().filter(x => x.id !== c.id); delete ICS[c.id]; icsSave(); icsMemo = null; closeSheet(); commit(); toast('Calendario quitado'); },
    icsCopy: () => { const e = icsFind(id); if (!e) return; closeSheet(); editEvent(null, { title: e.title, date: e.date, start: e.allDay ? '' : e.start, end: e.allDay ? '' : e.end, place: e.place || '', notes: e.notes || '' }); },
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
    thisWeek: () => { ui.day = T(); ui.week = ui.agMode === 'mes' ? T().slice(0, 8) + '01' : ui.agMode === 'tres' ? T() : ui.agMode === 'ano' ? T().slice(0, 4) + '-01-01' : mondayOf(T()); render(); },
    gotoMonth: () => { ui.agMode = 'mes'; ui.week = b.dataset.d; render(); },
    agMode: () => { const was = ui.agMode; ui.agMode = b.dataset.m; db.settings.agLast = ui.agMode;
      const span = { dia: 0, tres: 2, semana: 6, mes: 41, ano: 365 }[was] || 6; const inView = was !== 'dia' && ui.week <= T() && T() <= addDays(ui.week, span);
      const ref = was === 'dia' ? (ui.day || T()) : inView ? T() : ui.week;
      if (ui.agMode === 'dia') ui.day = was === 'dia' ? ui.day : ref;
      else ui.week = ui.agMode === 'semana' ? mondayOf(ref) : ui.agMode === 'tres' ? ref : ui.agMode === 'ano' ? ref.slice(0, 4) + '-01-01' : ref.slice(0, 8) + '01';
      save(); render(); },
    gotoDay: () => { ui.agMode = 'dia'; ui.day = b.dataset.d; if (ui.view !== 'agenda') location.hash = '#agenda'; else render(); },
    slotNew: () => { const d = b.dataset.d, t = b.dataset.t, e = b.dataset.e; openSheet(`<h2>Hueco libre · ${esc(t)}–${esc(e)}</h2><p class="small muted" style="margin:0">${esc(cap(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })))} · ${esc(minLabel(toMin(e) - toMin(t)))} libres</p>
      ${(() => { const c = planCandidates(d).filter(x => !x.time).slice(0, 6); return c.length ? `<div class="sec">Meter aquí una tarea</div>${c.map(x => `<button class="srow linkrow" data-a="slotTask" data-id="${esc(x.id)}" data-d="${esc(d)}" data-t="${esc(t)}"><span class="grow">${md1(x.title)}</span><span class="small muted">${x.est ? minLabel(x.est) : ''}</span></button>`).join('')}` : ''; })()}
      <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cancelar</button><button class="btn pri" data-a="slotEvent" data-d="${esc(d)}" data-t="${esc(t)}" data-e="${esc(e)}">${ic('mas1', 15)}Nuevo evento aquí</button></div>`); },
    slotTask: () => { const t = byId('tasks', b.dataset.id); if (!t) return; t.plan = b.dataset.d; t.time = b.dataset.t; closeSheet(); commit(); toast('«' + t.title.slice(0, 40) + '» a las ' + t.time); },
    slotEvent: () => { const d = b.dataset.d, t = b.dataset.t, e = b.dataset.e; closeSheet(); editEvent(null, { date: d, start: t, end: toMin(e) - toMin(t) > 60 ? addMinutes(t, 60) : e }); },
    mSel: () => { ui.mSel = b.dataset.d; render(); },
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
    goHash: () => { closeSheet(); if (location.hash === id) render(); else location.hash = id; },
    ajSearch: () => { closeSheet(); ui.ajq = id; if (location.hash === '#ajustes') render(); else location.hash = '#ajustes'; },
    webEdit: () => { ui.webEdit = !ui.webEdit; render(); },
    linkUp: () => { if (move(db.links, +b.dataset.i, -1)) { reord(db.links); commit(); } }, linkDown: () => { if (move(db.links, +b.dataset.i, 1)) { reord(db.links); commit(); } },
    panelUp: () => { move(db.settings.panels, +b.dataset.i, -1); commit(); }, panelDown: () => { move(db.settings.panels, +b.dataset.i, 1); commit(); },
    projLinkDel: () => { const p = proj(id); p.links = p.links.filter((_, i) => i !== +b.dataset.i); commit(); },
    theme: () => setLook('theme', b.dataset.k),
    accent: () => setLook('accent', b.dataset.c),
    density: () => setLook('density', b.dataset.k),
    look: () => setLook(b.dataset.k, b.dataset.v),
    lookLocalT: () => { if (lookLocal()) localStorage.removeItem(LOOKK); else localStorage.setItem(LOOKK, JSON.stringify(lookNow())); applySettings(); commit(); },
    export: exportData,
    wipe: () => {
      if (!wipeArmed) { wipeArmed = true; b.textContent = 'Pulsa otra vez para borrarlo todo'; setTimeout(() => { wipeArmed = false; if (b.isConnected) b.textContent = 'Borrar todo'; }, 4000); return; }
      wipeArmed = false; const keep = { google: gs(), ms: ms(), pareja: pj() }; db = fresh(); Object.assign(db.settings, keep); applySettings(); commit(); toast('Todo borrado');
    },
    install: async () => { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); } },
    copyUri: () => { navigator.clipboard && navigator.clipboard.writeText(G.redirectUri()).then(() => toast('Copiado'), () => toast(G.redirectUri())); },
    gConnect: () => { if (!gs().clientId) { location.hash = '#ajustes/cuentas'; return; } G.signIn({ clientId: gs().clientId, hint: gs().email && gs().email.includes('@') ? gs().email : undefined }); },
    gForget: () => { gs().clientId = ''; gs().email = ''; G.signOut(); commit(); },
    gOut: () => { G.signOut(); gs().email = ''; for (const [k, ev] of GC.events) if (ev.src === 'g') GC.events.delete(k); GC.mail = GC.mail.filter(m => m.src !== 'g'); saveGC(); commit(); toast('Google desconectado'); },
    msConnect: () => { if (!ms().clientId) { location.hash = '#ajustes/cuentas'; return; } MS.signIn({ clientId: ms().clientId, hint: id || undefined }); },
    msForget: () => { ms().accounts.forEach(x => MS.forget(x.id)); ms().clientId = ''; ms().accounts = []; commit(); },
    msRemove: () => { MS.forget(id); ms().accounts = ms().accounts.filter(x => x.id !== id); for (const [k, ev] of GC.events) if (ev.src === 'ms:' + id) GC.events.delete(k); GC.mail = GC.mail.filter(m => m.src !== 'ms:' + id); saveGC(); if ((db.settings.target || '').startsWith('ms:' + id)) db.settings.target = ''; commit(); toast('Cuenta quitada'); },
    msTodo: () => importTodo(id),
    syncNow: () => syncAll(true),
    mailKind: () => { db.settings.mailKind = b.dataset.k; save(); GC.mail = []; GC.mailAt = 0; render(); refreshMail(true).then(render, er => toast(gErr(er))); },
    brokenDrive: async () => {
      try { const f = await G.drive.find(); const r = f && await driveRead(f.id); if (!r || !r.settings) { toast('No hay copia en Drive'); return; } db = upgrade(r); loadBroken = ''; rebuildSnap(); persist(); applySettings(); render(); toast('Datos recuperados desde Drive'); syncAll(false); } catch (e) { toast(gErr(e)); }
    },
    brokenSave: () => { const raw = LS.get(KEY + '.corrupt') || ''; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' })); a.download = 'centralita-datos-dañados.json'; a.click(); },
    brokenFresh: () => { if (!ui.brokenOk) { ui.brokenOk = true; toast('Pulsa otra vez para empezar de cero en este dispositivo'); return; } loadBroken = ''; db = Object.assign(fresh(), { isNew: true }); rebuildSnap(); persist(); render(); },
    importGo: () => importGo(b.dataset.k),
    calImpGo: () => calImportGo(),
    mailScript: () => mailScriptSheet(),
    msCopy: () => copyText(b.dataset.k === 'manifest' ? MAIL_MANIFEST : mailScriptCode()),
    micRetry: () => { closeSheet(); setTimeout(() => dictate(b.dataset.t), 150); },
    notifOn: async () => { db.settings.notify = true; if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission().catch(() => {}); commit(); if (Notification.permission === 'granted') notify('Centralita', 'Así te avisaré antes de cada cosa.'); },
    olCopy: () => copyText(b.dataset.k),
    olHow: () => { const o = olfw().find(x => x.tag === b.dataset.k); if (o) { if (o.moved) { delete o.moved; commit(); } olHow(o); } },
    olDel: () => { db.settings.olfw = olfw().filter(x => x.tag !== b.dataset.k); if (ui.mailSrc === 'ol:' + b.dataset.k) ui.mailSrc = 'all'; GC.mail = GC.mail.filter(m => m.ol !== b.dataset.k); commit(); refreshMail(true).then(render).catch(() => {}); toast('Quitado. Acuérdate de desactivar el reenvío en Outlook si ya no lo quieres.'); },
    lockKind: () => { ui.lockKind = b.dataset.k; render(); },
    news: () => newsSheet(), keys: () => keysSheet(), diag: () => diagSheet(),
    diagCopy: () => copyText(ui.diagRep || ''), diagClear: () => { ERRLOG.length = 0; localStorage.removeItem('centralita.errlog'); closeSheet(); render(); },
    ajGo: () => { const g = $('#aj-' + b.dataset.k); if (g) { g.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
    encOn: () => { ui.encNew = newSyncKey(); keySheet(ui.encNew, `<p class="small" style="margin:0">Desde ahora la copia que se guarda en Google Drive irá cifrada con esta clave, que <b>solo existe en tus dispositivos</b>. Tus otros dispositivos dejarán de sincronizar hasta que les pases la clave escaneando el código de «Vincular otro dispositivo» (o escribiéndola).</p>`, '<button class="btn" data-a="close">Cancelar</button><button class="btn pri" data-a="encGo">La he guardado: cifrar</button>'); },
    encGo: () => encEnable(),
    encShow: () => keySheet(syncKey(), '', '<button class="btn pri" data-a="close">Hecho</button>'),
    encCopy: () => copyText(keyFmt(b.dataset.k)),
    encOff: () => openSheet(`<h2>Desactivar el cifrado</h2><p class="small" style="margin:0">La copia de Drive volverá a guardarse sin cifrar y tus otros dispositivos olvidarán la clave al sincronizar. Tus datos no se tocan.</p><div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cancelar</button><button class="btn danger" data-a="encOffGo">Desactivar</button></div>`),
    encOffGo: async () => { db.settings.driveEnc = false; if (!gOnline()) LS.remove(SKEY); closeSheet(); commit(); if (gOnline()) await syncAll(true); },
    encEnter: () => openSheet(`<h2>Clave de cifrado</h2><form data-f="encKey" class="stack"><label class="f">Escribe la clave de recuperación<input name="k" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"></label><p class="small muted" style="margin:0">Está en «Ajustes → Google → Ver clave» de un dispositivo que ya funcione. Más fácil: escanea allí el código de «Vincular otro dispositivo».</p><div class="foot"><span class="grow"></span><button class="btn" type="button" data-a="close">Cancelar</button><button class="btn pri" type="submit">Usar esta clave</button></div></form>`),
    mailSrc: () => { ui.mailSrc = b.dataset.k; render(); },
    mailRefresh: () => { refreshMail(true).then(n => { render(); if (!n) toast('Correo actualizado'); }, er => toast(gErr(er))); },
    mailArchive: () => { { const m0 = mail() || ui.mailCur; if (m0) dismissNotif('mail-' + m0.id); }
      const m = mail(); if (!m) return; if (!sheet.hidden) closeSheet();
      const back = () => { if (!GC.mail.includes(m)) { GC.mail.push(m); GC.mail.sort((x, y) => y.date - x.date); } saveGC(); render(); };
      GC.mail = GC.mail.filter(x => x !== m); render(); saveGC();
      // se archiva de verdad a los 6 s, para poder deshacer
      const t = setTimeout(() => {
        const p = m.src.startsWith('ms:') ? msApi(m.src.slice(3)).mail.archive(m.id) : gmailFor(m.src).modify(m.id, [], ['INBOX']);
        p.catch(er => { toast('No se pudo archivar: ' + gErr(er)); back(); });
      }, 6000);
      toast('Archivado', 'Deshacer', () => { clearTimeout(t); back(); });
    },
    mailRead: () => {
      const m = mail(); if (!m) return; m.unread = false; dismissNotif('mail-' + m.id); if (db.settings.mailKind === 'unread') GC.mail = GC.mail.filter(x => x !== m); render(); saveGC();
      (m.src.startsWith('ms:') ? msApi(m.src.slice(3)).mail.read(m.id) : gmailFor(m.src).modify(m.id, [], ['UNREAD'])).catch(er => toast(gErr(er)));
    },
    mailTask: () => { const m = mail(); if (!m) return; editTask(null, { title: m.subject, notes: `De: ${m.from}\n[Abrir el correo](${mailWeb(m)})`, plan: T() }); },
    mailOpen: () => { const m = mail(); if (!m) return; if (MOBILE_OS || appLink(mailLink(m))) location.href = mailLink(m); else window.open(mailLink(m), '_blank', 'noopener'); },
    mailView: () => { const m = mail(); if (m) mailView(m); },
    mailUnread: () => { const m = mail() || ui.mailCur; if (!m) return; m.unread = true; if (!GC.mail.includes(m)) GC.mail.push(m); GC.mail.sort((x, y) => y.date - x.date); saveGC(); closeSheet(); render(); (m.src.startsWith('ms:') ? msApi(m.src.slice(3)).mail.unread(m.id) : gmailFor(m.src).modify(m.id, ['UNREAD'], [])).then(() => toast('Marcado como no leído'), er => toast(gErr(er))); },
    mailAllRead: () => { if (!ui.allReadArm) { ui.allReadArm = true; render(); setTimeout(() => { if (ui.allReadArm) { ui.allReadArm = false; render(); } }, 5000); return; } ui.allReadArm = false; markAllRead(); },
    openProject: () => { closeSheet(); location.hash = '#p-' + id; },
    createFromSearch: () => { closeSheet(); addFromText(id); },
    capFlip: () => { ui.capAlt = !ui.capAlt; preview(); const c = $('#cap'); if (c) c.focus(); },
    linkDevice: () => linkSheet(), linkCopy: () => copyText(linkUrl()),
    linkShare: () => navigator.share({ title: 'Centralita', text: 'Abre este enlace para vincular este dispositivo a tu Centralita', url: linkUrl() }).catch(() => null),
    linkGo: () => { const p = ui.linkP; if (!p) return; if (ui.linkKey) LS.set(SKEY, ui.linkKey); gs().clientId = p.g; if (p.m && !ms().clientId) ms().clientId = p.m; save(true); persist(); G.signIn({ clientId: p.g, hint: id && id.includes('@') ? id : undefined }); },
    gxAdd: () => { if (!gs().clientId) return; G.signIn({ clientId: gs().clientId, extra: true }); },
    gxConnect: () => G.signIn({ clientId: gs().clientId, extra: true, hint: id }),
    gxRemove: () => { G.signOut(id); gs().extra = gxs().filter(a => a.email !== id); for (const [k2, ev] of GC.events) if (ev.src === 'gx:' + id) GC.events.delete(k2); GC.mail = GC.mail.filter(m => m.src !== 'gx:' + id); if ((db.settings.target || '').startsWith('gx:' + id + '|')) db.settings.target = ''; saveGC(); commit(); toast('Cuenta quitada'); }
  };
  if (acts[a]) acts[a]();
});
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.f; if (!k) return;
  e.preventDefault();
  const v = ((f.elements.t || f.elements.q || {}).value || '').trim();
  const refocus = sel => setTimeout(() => { const i = $(sel); if (i) i.focus(); }, 0);
  const quickTask = extra => { const p = parse(v, new Date(), db.projects); db.tasks.push(Object.assign({ id: uid(), created: Date.now(), done: false, title: p.title || v, due: p.date, plan: null, time: null, est: p.minutes, prio: p.prio, project: p.project, repeat: null, subtasks: [], notes: '', tags: p.tags || [] }, extra(p))); };
  if (k === 'capture') { if (v) { if (!capParse(v).title) { toast('No he entendido qué apuntar. Añade un título, por ejemplo «cena con Laura el viernes a las 9».'); return; } f.reset(); addFromText(v); preview(); } }
  else if (k === 'addToday') { if (v) { quickTask(p => ({ due: p.date && p.date !== T() ? p.date : null, plan: T() })); commit(); refocus('[data-f=addToday] input'); } }
  else if (k === 'addTask') { if (v) { quickTask(p => ({ plan: ui.tf === 'hoy' && !ui.tp ? T() : null, project: p.project || ui.tp || null })); commit(); refocus('[data-f=addTask] input'); } }
  else if (k === 'addTaskProj') { if (v) { quickTask(p => ({ project: p.project || ui.pid })); commit(); refocus('[data-f=addTaskProj] input'); } }
  else if (k === 'subAdd') { const t = byId('tasks', f.dataset.id); if (v && t) { t.subtasks = (t.subtasks || []).concat([{ t: v, d: false }]); commit(); refocus(`[data-f=subAdd][data-id="${CSS.escape(t.id)}"] input`); } }
  else if (k === 'addNote' || k === 'noteBig') { if (v) { db.notes.push({ id: uid(), text: v, created: Date.now(), project: (f.elements.project && f.elements.project.value) || null }); commit(); toast('Apuntado'); } }
  else if (k === 'addNoteProj') { if (v) { db.notes.push({ id: uid(), text: v, created: Date.now(), project: ui.pid }); commit(); refocus('[data-f=addNoteProj] input'); } }
  else if (k === 'projLink') { if (v) { const m = v.match(/^(.*?)\s*(https?:\/\/\S+)$/i) || v.match(/^(.*?)\s*(\S+\.\S+)$/); const p = proj(ui.pid); p.links = (p.links || []).concat([{ name: m ? m[1].trim() : '', url: safeUrl(m ? m[2] : v) }]); commit(); refocus('[data-f=projLink] input'); } }
  else if (k === 'name') { db.settings.name = (f.elements.n.value || '').trim(); commit(); toast('Guardado'); }
  else if (k === 'olAdd') {
    const g = n => String((f.elements[n] || {}).value || '').trim();
    const addr = g('addr').toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(addr)) { toast('Revisa la dirección'); return; }
    if (olfw().some(o => o.addr === addr)) { toast('Esa dirección ya está'); return; }
    const tag = olNextTag(olfw());
    const o = { tag, addr, name: g('name') || (olfw().length ? 'Outlook ' + (olfw().length + 1) : 'Outlook'), via: g('via') || 'g' };
    db.settings.olfw = olfw().concat([o]); commit(); GC.mailAt = 0; refreshMail(true).then(() => { if (sheet.hidden) render(); }).catch(() => {}); olHow(o);
  }
  else if (k === 'encKey') {
    const v = f.elements.k.value; if (!keyOk(v)) { toast('La clave tiene 32 letras y números; revísala'); return; }
    const old = LS.get(SKEY); LS.set(SKEY, keyNorm(v)); closeSheet();
    (async () => { await syncAll(true); if (GC.err && /no coincide/.test(GC.err)) { if (old) LS.set(SKEY, old); else LS.remove(SKEY); toast('Esa clave no abre la copia de Drive'); } render(); })();
  }
  else if (k === 'clientId') { const c = (f.elements.c.value || '').trim(); if (!/\.apps\.googleusercontent\.com$/.test(c)) { toast('Eso no parece un ID de cliente de Google'); return; } gs().clientId = c; commit(); toast('Guardado. Ahora pulsa «Conectar con Google»'); }
  else if (k === 'msClientId') { const c = (f.elements.c.value || '').trim(); if (!/^[0-9a-f-]{36}$/i.test(c)) { toast('Eso no parece un Id. de aplicación (son 36 caracteres con guiones)'); return; } ms().clientId = c; commit(); toast('Guardado. Ahora pulsa «Añadir cuenta de Microsoft»'); }
  else if (k === 'pareja') { const p = pj(); p.name = f.elements.name.value.trim(); p.email = f.elements.email.value.trim(); p.sharedCal = f.elements.sharedCal.value; commit(); toast('Guardado'); }
  else if (!PLUS_FORMS.has(k) && !PLUS5_FORMS.has(k) && !PLUS6_FORMS.has(k)) saveForm(f);
});
let prevT = null;
document.addEventListener('input', e => {
  const t = e.target;
  // con muchos datos, la vista previa y la búsqueda esperan a que dejes de teclear un instante
  const big = db.tasks.length + db.notes.length > 1500;
  if (t.id === 'cap') { if (big) { clearTimeout(ui.capT); ui.capT = setTimeout(preview, 120); } else preview(); }
  if (t.id === 'shT') shPrev();
  if (t.id === 'q') { if (big) { clearTimeout(ui.qT); ui.qT = setTimeout(() => runSearch(t.value), 150); } else runSearch(t.value); }
  if (t.id === 'ttitle') { const p = $('#tprev'); p.hidden = !MD.hasMath(t.value); p.innerHTML = md1(t.value); clearTimeout(prevT); prevT = setTimeout(() => MD.typeset(p), 250); }
  if (t.id === 'tnotes') { const p = $('#nprev'); p.hidden = !t.value.trim(); clearTimeout(prevT); prevT = setTimeout(() => { p.innerHTML = MD.render(t.value); MD.typeset(p); }, 300); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'repeat' && t.type === 'radio') { $$('[data-show]', panel).forEach(el => { el.hidden = el.dataset.show !== t.value; }); }
  if (t.name === 'cal' && t.tagName === 'SELECT') { const sh = (sel, on) => { const el = $(sel, panel); if (el) el.hidden = !on; }; sh('[data-cal-local]', t.value === 'local'); sh('[data-cal-g]', /^gx?[:|]/.test(t.value)); sh('[data-cal-ms]', /^ms:/.test(t.value)); }
  if (t.dataset.ch === 'panel') { const p = db.settings.panels.find(p => p.id === t.dataset.id); p.on = t.checked; commit(); }
  if (t.dataset.ch === 'accent') setLook('accent', t.value);
  if (t.dataset.ch === 'import' && t.files[0]) importData(t.files[0]);
  if (t.dataset.ch === 'impCal' && t.files[0]) { const f0 = t.files[0]; t.value = ''; f0.text().then(txt => calImportPreview(f0.name, txt)).catch(() => toast('No he podido leer el archivo')); }
  if (t.dataset.ch === 'gxMail') { const a = gxs().find(x => x.email === t.dataset.id); if (a) a.mail = t.checked; GC.mailAt = 0; commit(); refreshMail(true).then(render); return; }
  if (t.dataset.ch === 'calOn') { const real = t.dataset.src === 'g' ? gs().cals.find(x => x.id === t.dataset.id) : gxSrc(t.dataset.src) ? ((gxs().find(a => a.email === gxSrc(t.dataset.src)) || {}).cals || []).find(x => x.id === t.dataset.id) : ((msAcc(t.dataset.src.slice(3)) || {}).cals || []).find(x => x.id === t.dataset.id); if (real) real.on = t.checked; GC.ranges = {}; commit(); }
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
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && sheet.hidden && !typing() && undos.length) { e.preventDefault(); doUndo(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!sheet.hidden) closeSheet(); openSearch(); }
  else if (e.key === 'Escape' && !sheet.hidden) { const f = panel.querySelector('form'); if (f && sheetDirty(f) && !ui.escTwice) { ui.escTwice = true; setTimeout(() => { ui.escTwice = false; }, 2500); toast('Tienes cambios sin guardar: pulsa Esc otra vez para descartarlos'); } else { ui.escTwice = false; closeSheet(); } }
  else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.id === 'nt') e.target.form.requestSubmit();
  else if (e.key === 'Enter' && e.target.id === 'shT') { e.preventDefault(); const b = $('[data-a=inSmart]'); if (b) b.click(); }
  else if (e.key === 'Enter' && e.target.id === 'q') { e.preventDefault(); const r = $('#results .res'); if (r) r.click(); }
  else if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('subtxt')) { e.preventDefault(); if (e.target.value.trim()) addSubRow(); }
});

/* Arrastrar con el dedo (móvil y tablet). El arrastre nativo de Android exige una pulsación larga y lenta;
   aquí basta con mantener el dedo quieto 0,2 s sobre la tarea y moverla. Si mueves antes, es un desplazamiento normal. */
const TD = { el: null, on: false, timer: 0 };
// soltar una tarea: en un día la planifica; en un hueco o en la rejilla de horas, además le pone hora
function planDrop(t, el, clientY) {
  t.plan = el.dataset.drop;
  let time = el.dataset.time || '';
  if (!time && el.dataset.hgrid && clientY != null) {
    const r = el.getBoundingClientRect(); const m = Math.round(((+el.dataset.h0) * 60 + (clientY - r.top) / HPX * 60) / 15) * 15;
    if (m >= 0 && m < 1440) time = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  }
  if (time) t.time = time;
  commit(); toast('Planificada: ' + dueLabel(t.plan) + (time ? ' a las ' + time : ''));
}
function tdTarget(x, y) { const h = document.elementFromPoint(x, y); return h && h.closest(TD.kind === 'k' ? '[data-kdrop]' : '[data-drop]'); }
function tdStart() {
  if (!TD.el) return; TD.on = true; if (navigator.vibrate) navigator.vibrate(12);
  const r = TD.el.getBoundingClientRect(); const g = TD.el.cloneNode(true);
  g.classList.add('dragghost'); g.removeAttribute('data-drag'); g.removeAttribute('data-kdrag'); g.setAttribute('aria-hidden', 'true');
  Object.assign(g.style, { width: r.width + 'px', left: r.left + 'px', top: r.top + 'px' });
  document.body.appendChild(g); TD.g = g; TD.dx = TD.x - r.left; TD.dy = TD.y - r.top;
  TD.el.classList.add('dragging'); document.body.classList.add('touchdrag');
}
function tdEnd(drop) {
  clearTimeout(TD.timer); cancelAnimationFrame(TD.raf);
  if (TD.on) {
    const d = drop && tdTarget(TD.lx, TD.ly);
    if (TD.g) TD.g.remove(); if (TD.over) TD.over.classList.remove('over');
    TD.el.classList.remove('dragging'); document.body.classList.remove('touchdrag'); ui.tdBlock = Date.now();
    if (d) {
      if (TD.kind === 'k') kMove(TD.id, d.dataset.kdrop);
      else { const t = byId('tasks', TD.id); if (t) planDrop(t, d, TD.ly); }
    }
  }
  Object.assign(TD, { el: null, on: false, g: null, over: null });
}
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 1) { tdEnd(false); return; }
  const el = e.target.closest && e.target.closest('[data-drag],[data-kdrag]');
  if (!el || e.target.closest('.chk,input,select,textarea,button:not(.tt)')) return;
  const p = e.touches[0];
  Object.assign(TD, { el, kind: el.dataset.kdrag ? 'k' : 'd', id: el.dataset.kdrag || el.dataset.drag, x: p.clientX, y: p.clientY, lx: p.clientX, ly: p.clientY, on: false });
  clearTimeout(TD.timer);
  // por el asa se coge al instante; por el resto de la fila, tras una pulsación corta
  if (e.target.closest('.grip')) tdStart(); else TD.timer = setTimeout(tdStart, 90);
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!TD.el) return; const p = e.touches[0];
  if (!TD.on) { const dx = Math.abs(p.clientX - TD.x), dy = Math.abs(p.clientY - TD.y); if (TD.kind !== 'k' && dx > 8 && dx > dy * 1.2) { clearTimeout(TD.timer); tdStart(); e.preventDefault(); } else if (Math.hypot(dx, dy) > 14) { clearTimeout(TD.timer); TD.el = null; } return; }
  e.preventDefault(); // mientras arrastras, la página no se desplaza
  TD.lx = p.clientX; TD.ly = p.clientY;
  TD.g.style.transform = `translate(${p.clientX - TD.x}px,${p.clientY - TD.y}px) rotate(1.5deg)`;
  const d = tdTarget(p.clientX, p.clientY); if (d !== TD.over) { if (TD.over) TD.over.classList.remove('over'); if (d) d.classList.add('over'); TD.over = d; }
  // cerca de los bordes, la página (o el tablero) se desplaza sola
  cancelAnimationFrame(TD.raf);
  const edge = () => {
    if (!TD.on) return; const m = 56; let moved = false;
    if (TD.ly < m) { scrollBy(0, -10); moved = true; } else if (TD.ly > innerHeight - m) { scrollBy(0, 10); moved = true; }
    const k = TD.kind === 'k' ? TD.el.closest('.kanban') : document.querySelector('#agswipe .week, #agswipe > div'); if (k && k.scrollWidth > k.clientWidth) { const r = k.getBoundingClientRect(); if (TD.lx < r.left + m) { k.scrollLeft -= 10; moved = true; } else if (TD.lx > r.right - m) { k.scrollLeft += 10; moved = true; } }
    if (moved) TD.raf = requestAnimationFrame(edge);
  };
  edge();
}, { passive: false });
document.addEventListener('touchend', () => tdEnd(true), { passive: true });
document.addEventListener('touchcancel', () => tdEnd(false), { passive: true });
document.addEventListener('contextmenu', e => { if (TD.el) e.preventDefault(); });
document.addEventListener('click', e => { if (Date.now() - (ui.tdBlock || 0) < 400) { e.preventDefault(); e.stopPropagation(); } }, true);

/* arrastrar tareas a un día */
document.addEventListener('dragstart', e => { if (TD.el) { e.preventDefault(); return; } const el = e.target.closest && e.target.closest('[data-drag]'); if (el) { e.dataTransfer.setData('text/plain', el.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', e => {
  const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault();
  const t = byId('tasks', e.dataTransfer.getData('text/plain'));
  if (t) planDrop(t, d, e.clientY);
});

window.addEventListener('hashchange', route);
const otherTab = k => { if (k !== KEY || loadBroken) return; let d; try { d = upgrade(JSON.parse(LS.get(KEY))); } catch (e) { return; } stamp(); const m = merge(db, d); db = m; rebuildSnap(); if (JSON.stringify(upgrade(d)) !== JSON.stringify(m)) { clearTimeout(saveT); saveT = setTimeout(persist, 120); } applySettings(); if (sheet.hidden) render(); };
window.addEventListener('storage', e => otherTab(e.key));
window.addEventListener('cstore-change', e => otherTab(e.detail.key));
window.addEventListener('cstore-error', e => { if (e.detail.key === KEY) toast(e.detail.quota ? 'Este dispositivo se ha quedado sin espacio: lo último NO se ha guardado. Libera espacio o desactiva el bloqueo.' : 'No se ha podido guardar en este dispositivo', 'Vale', () => {}); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (db.settings.theme === 'auto') applySettings(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (ui.view === 'ajustes') render(); });
/* Las sesiones de Google caducan cada hora y las de Outlook al día: se renuevan solas
   (sin pantallas) al volver a la app si no estás escribiendo nada. Máx. un intento cada 10 min por cuenta. */
function renewQuiet() {
  if (!navigator.onLine || !sheet.hidden || typing()) return false;
  const due = k => Date.now() - (+sessionStorage.getItem(k) || 0) > 600000;
  if (gConnected() && !G.valid() && due('centralita.silent')) {
    sessionStorage.setItem('centralita.silent', String(Date.now()));
    G.signIn({ clientId: gs().clientId, silent: true, hint: gs().email.includes('@') ? gs().email : undefined });
    return true;
  }
  const dead = ms().clientId && ms().accounts.find(a => !MS.hasToken(a.id) && a.email && due('centralita.mssilent.' + a.id));
  if (dead) { sessionStorage.setItem('centralita.mssilent.' + dead.id, String(Date.now())); MS.signIn({ clientId: ms().clientId, hint: dead.email, silent: true }); return true; }
  return false;
}
document.addEventListener('visibilitychange', () => {
  // al salir de la app, lo pendiente se sube ya (sin esperar los 4 s), para que los otros dispositivos lo tengan al abrirse
  if (document.hidden) { if (pushT && anyOnline()) { clearTimeout(pushT); pushT = null; syncAll(false, true); } return; }
  if (renewQuiet()) return;
  if (sheet.hidden) render();
  if (anyOnline() && Date.now() - GC.lastSync > 20000) syncAll(false, true);
});
window.addEventListener('online', () => { if (anyOnline()) syncAll(false); });
setInterval(() => { if (ui.view === 'hoy' && sheet.hidden && !['INPUT', 'TEXTAREA'].includes(document.activeElement && document.activeElement.tagName)) render(); }, 60000);
const typing = () => ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName);
setInterval(() => { if (!document.hidden && anyOnline() && sheet.hidden && !typing()) syncAll(false, true); }, 60000);
// en segundo plano (abierta pero sin mirarla) también se pone al día cada 3 minutos
setInterval(() => { if (document.hidden && anyOnline() && G.valid && G.valid()) syncAll(false, true); }, 180000);
window.addEventListener('pagehide', () => { if (pushT && anyOnline()) { clearTimeout(pushT); pushT = null; syncAll(false, true); } });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').then(r => setTimeout(() => r.update().catch(() => {}), 4000)).catch(() => {});

/* ---------- cuentas adicionales de Google ---------- */
function gxRefreshNext() {
  let tried = []; try { tried = JSON.parse(sessionStorage.getItem('centralita.gxtried') || '[]'); } catch (e) { tried = []; }
  const a = gxs().find(x => !G.valid(x.email) && !tried.includes(x.email));
  if (!a || !navigator.onLine || !gs().clientId) return false;
  tried.push(a.email); sessionStorage.setItem('centralita.gxtried', JSON.stringify(tried));
  G.signIn({ clientId: gs().clientId, silent: true, extra: true, hint: a.email }); return true;
}
async function gxAdded(token) {
  try {
    const email = await G.addExtra(token);
    if (email.toLowerCase() === (gs().email || '').toLowerCase()) { toast('Esa ya es tu cuenta principal'); render(); return; }
    let a = gxs().find(x => x.email === email); if (!a) { a = { email, mail: true, cals: [] }; gs().extra = gxs().concat([a]); }
    try { await refreshGxCalendars(a); } catch (e) { /* luego */ }
    GC.ranges = {}; GC.mailAt = 0; commit(); toast('Cuenta añadida: ' + email); syncAll(false);
  } catch (e) { toast('No se pudo añadir la cuenta'); }
}

/* ---------- leer un correo dentro de la app ---------- */
function cleanMailHtml(h) {
  return String(h)
    .replace(/<(script|iframe|object|embed|noscript|frameset)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(script|iframe|object|embed|form|frame|frameset|link|meta|base)\b[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/<img\b[^>]*\bsrc\s*=\s*["']?(https?:|\/\/)[^>]*>/gi, '')
    .replace(/(href|src)\s*=\s*(["']?)\s*(javascript|vbscript|data:text\/html)[^"'\s>]*\2/gi, '$1="#"');
}
const fileSize = n => n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
async function mailView(m) {
  ui.mailCur = m;
  openSheet(`<h2>${esc(m.subject)}</h2><div class="spinner" aria-hidden="true"></div>`, { kind: 'mail', key: mailKey(m) });
  let f;
  try { f = m.src.startsWith('ms:') ? await msApi(m.src.slice(3)).mail.get(m.id) : await gmailFor(m.src).get(m.id); }
  catch (e) { openSheet(`<h2>${esc(m.subject)}</h2><p class="small od">No se pudo abrir el correo: ${esc(gErr(e))}</p><div class="foot"><a class="btn" ${mailA(m)}>${ic('abrir', 15)}Abrir en ${m.src.startsWith('ms:') ? 'Outlook' : 'Gmail'}</a><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`); return; }
  const body = f.html ? cleanMailHtml(f.html) : `<pre>${esc(f.text || '(sin contenido)').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')}</pre>`;
  const blocked = /<img[^>]+src=["']?https?:/i.test(f.html || '');
  const doc = `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html{background:#fff}body{font:15px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1d2330;margin:14px;word-wrap:break-word;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%!important}pre{white-space:pre-wrap;font:15px/1.55 system-ui,sans-serif;margin:0}a{color:#2747d0}blockquote{margin:8px 0;padding-left:10px;border-left:3px solid #ddd;color:#555}</style></head><body>${body}</body></html>`;
  const when = new Date(f.date || m.date).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const k = esc(mailKey(m));
  openSheet(`<div class="mailview"><h2>${esc(f.subject)}</h2>
    <div class="mvh"><div class="grow"><b>${esc(f.from)}</b> <span class="small muted">&lt;${esc(f.fromAddr || '')}&gt;</span>${f.to ? `<div class="small muted">Para: ${esc(f.to)}</div>` : ''}${f.cc ? `<div class="small muted">Cc: ${esc(f.cc)}</div>` : ''}</div><span class="small muted">${esc(when)}</span></div>
    ${f.files.length ? `<div class="mvfiles">${f.files.map(x => `<span class="pill">${ic('archivo', 12)} ${esc(x.name)} · ${esc(fileSize(x.size))}</span>`).join('')}</div>` : ''}
    ${blocked ? `<p class="small muted" style="margin:0">Las imágenes externas no se cargan, para que el remitente no sepa cuándo lo abres. <a ${mailA(m)}>Verlo completo en ${m.src.startsWith('ms:') ? 'Outlook' : 'Gmail'}</a></p>` : ''}
    <iframe class="mailframe" title="Contenido del correo" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" srcdoc="${esc(doc)}"></iframe>
    <div class="foot">${olOf(m) ? `<a class="btn sm pri" href="${esc(outlookHref())}" ${MOBILE_OS || appLink(outlookHref()) ? '' : 'target="_blank" rel="noopener"'}>${ic('abrir', 15)}Responder en Outlook</a>` : `<a class="btn sm pri" ${mailA(m)}>${ic('abrir', 15)}Responder en ${m.src.startsWith('ms:') ? 'Outlook' : 'Gmail'}</a>`}<button class="btn sm" data-a="mailTask" data-id="${k}">→ Tarea</button><button class="btn sm" data-a="mailArchive" data-id="${k}">${ic('archivo', 15)}Archivar</button><button class="btn sm ghost" data-a="mailUnread" data-id="${k}">No leído</button><span class="grow"></span><button class="btn sm" data-a="close">Cerrar</button></div></div>`, { kind: 'mail', key: mailKey(m) });
  if (m.unread) { m.unread = false; dismissNotif('mail-' + m.id); if (db.settings.mailKind === 'unread') GC.mail = GC.mail.filter(x => x !== m); saveGC(); (m.src.startsWith('ms:') ? msApi(m.src.slice(3)).mail.read(m.id) : gmailFor(m.src).modify(m.id, [], ['UNREAD'])).catch(() => null); }
}
async function markAllRead() {
  const srcs = mailSources().map(x => x[0]).filter(s0 => ui.mailSrc === 'all' || s0 === ui.mailSrc);
  toast('Marcando como leído…'); let n = 0, bad = 0;
  for (const s0 of srcs) {
    try {
      if (s0.startsWith('ol:')) { const o = olfw().find(x => 'ol:' + x.tag === s0); if (o && olAlias(o)) { const gm = gmailFor(o.via); n += await gm.readMany(await gm.unreadIds('is:unread in:inbox deliveredto:' + olAlias(o))); } }
      else if (s0.startsWith('ms:')) { const c = msApi(s0.slice(3)).mail; n += await c.readMany(await c.unreadIds()); }
      else { const gm = gmailFor(s0); n += await gm.readMany(await gm.unreadIds('is:unread in:inbox')); }
    } catch (e) { bad++; }
  }
  const hit = m => m.ol ? srcs.includes('ol:' + m.ol) : srcs.includes(m.src);
  GC.mail.forEach(m => { if (hit(m)) { m.unread = false; dismissNotif('mail-' + m.id); } }); dismissNotif('mail-varios');
  if (db.settings.mailKind === 'unread') GC.mail = GC.mail.filter(m => !hit(m));
  saveGC(); render();
  toast(bad ? `Hecho en parte: ${n} marcados, ${bad} ${bad === 1 ? 'cuenta falló' : 'cuentas fallaron'}` : n ? `${n} ${n === 1 ? 'correo marcado' : 'correos marcados'} como leídos` : 'No había nada sin leer');
}

/* ---------- arranque ---------- */
(async () => {
  applySettings();
  const back = G.handleRedirect();
  const msBack = ms().clientId ? await MS.handleRedirect(ms().clientId) : null;
  ui.prevOpen = localStorage.getItem('centralita.lastopen') || db.settings.lastOpen || ''; localStorage.setItem('centralita.lastopen', T());
  route();
  handleIncoming();
  setTimeout(() => { tmDaily(); clipCheck(false); pullInbox(); pushSchedule(); }, 2500);
  if (msBack) {
    if (msBack.ok && msBack.silent) { sessionStorage.removeItem('centralita.mssilent.' + msBack.account.id); syncAll(false); }
    else if (msBack.ok) afterMsConnect(msBack.account);
    else if (!msBack.silent) toast(/AADSTS65001|AADSTS90094|admin/i.test(msBack.error || '') ? 'Esa cuenta necesita aprobación del administrador (la Universidad no deja conectar apps externas)' : 'No se pudo conectar con Microsoft: ' + msBack.error);
    return;
  }
  if (back) {
    if (back.ok && back.extra === true) { await gxAdded(back.token); return; }
    if (back.extra) { if (!back.ok && !back.silent) toast(back.error === 'access_denied' ? 'Has cancelado la conexión' : 'No se pudo conectar esa cuenta (' + back.error + ')'); if (gxRefreshNext()) return; if (anyOnline()) syncAll(false); return; }
    if (back.ok && back.silent && gs().email) { sessionStorage.removeItem('centralita.silent'); if (gxRefreshNext()) return; syncAll(false); }
    else if (back.ok) { toast('Conectado con Google'); afterConnect(); }
    else if (!back.silent) toast(back.error === 'access_denied' ? 'Has cancelado la conexión con Google' : 'No se pudo conectar con Google (' + back.error + ')');
  } else if (renewQuiet()) {
    return;
  } else { if (gxRefreshNext()) return; if (anyOnline()) syncAll(false); }
  const params = new URLSearchParams(location.search);
  if (params.get('accion') === 'enfoque') { history.replaceState(null, '', location.pathname + '#hoy'); setTimeout(focusChooser, 150); }
  if (params.get('accion') === 'nuevo') { history.replaceState(null, '', location.pathname + '#hoy'); setTimeout(() => $('#cap') && $('#cap').focus(), 100); }
})();
})();
