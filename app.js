/* Centralita — etapa 1 */
(() => {
'use strict';
const { parse, pad, ds, addMinutes } = window.CentralitaParse;
const VERSION = '1.0.0';

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fromDs = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ds(new Date());
const addDays = (s, n) => { const d = fromDs(s); return ds(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
const wd = s => fromDs(s).getDay();
const mondayOf = s => addDays(s, -((wd(s) + 6) % 7));
const fmt = (s, o) => fromDs(s).toLocaleDateString('es-ES', o);
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const daysBetween = (a, b) => Math.round((fromDs(b) - fromDs(a)) / 864e5);
const DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const COLORS = ['#2747d0', '#0f8a5f', '#c2410c', '#7c3aed', '#be185d', '#0e7490', '#a16207', '#64748b'];
const TINT = c => c + '22';

const I = {
  hoy: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  tareas: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  fechas: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  notas: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  mas: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  mas1: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  izq: '<path d="M15 6l-6 6 6 6"/>',
  der: '<path d="M9 6l6 6-6 6"/>',
  repe: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>'
};
const ic = (n, w = 20) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- datos ---------- */
const KEY = 'centralita.v1';
const PANELS = { agenda: 'Agenda de hoy', tareas: 'Tareas para hoy', fechas: 'Fechas importantes', notas: 'Bandeja de ideas', accesos: 'Accesos rápidos', semana: 'Próximos 7 días' };
const fresh = () => ({
  v: 1, tasks: [], events: [], dates: [], notes: [],
  projects: [
    { id: 'p1', name: 'TFG', color: '#2747d0' }, { id: 'p2', name: 'Máster', color: '#7c3aed' },
    { id: 'p3', name: 'Clases', color: '#c2410c' }, { id: 'p4', name: 'Personal', color: '#0f8a5f' }
  ],
  links: [
    { id: 'l1', name: 'Enseñanza Virtual', url: 'https://ev.us.es' }, { id: 'l2', name: 'arXiv', url: 'https://arxiv.org' },
    { id: 'l3', name: 'zbMATH', url: 'https://zbmath.org' }, { id: 'l4', name: 'Lichess', url: 'https://lichess.org' }
  ],
  settings: { name: '', theme: 'auto', accent: '#2747d0', density: 'normal', panels: Object.keys(PANELS).map(id => ({ id, on: id !== 'semana' })) }
});
let db = load();
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = Object.assign(fresh(), JSON.parse(raw));
    d.settings = Object.assign(fresh().settings, d.settings);
    for (const id of Object.keys(PANELS)) if (!d.settings.panels.some(p => p.id === id)) d.settings.panels.push({ id, on: false });
    return d;
  } catch (e) { return fresh(); }
}
let saveT = null;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('No se ha podido guardar en este dispositivo'); } }, 150);
}
function commit() { save(); render(); }
const proj = id => db.projects.find(p => p.id === id);
const byId = (col, id) => db[col].find(x => x.id === id);

/* ---------- consultas ---------- */
function eventsOn(d) {
  return db.events.filter(e => e.repeat === 'weekly'
    ? (e.days || []).includes(wd(d)) && (!e.date || e.date <= d) && (!e.until || d <= e.until) && !(e.skip || []).includes(d)
    : e.date === d);
}
function agendaOn(d) {
  const items = eventsOn(d).map(e => ({ k: 'event', id: e.id, title: e.title, start: e.allDay ? '' : e.start || '', end: e.allDay ? '' : e.end || '', color: e.color || (e.repeat === 'weekly' ? '#64748b' : COLORS[0]), sub: [e.place, e.repeat === 'weekly' ? 'horario fijo' : ''].filter(Boolean).join(' · ') }));
  for (const t of db.tasks) if (t.plan === d && t.time) {
    const p = proj(t.project);
    items.push({ k: 'task', id: t.id, title: t.title, start: t.time, end: addMinutes(t.time, t.est || 60), color: p ? p.color : COLORS[1], sub: 'bloque de trabajo' + (p ? ' · ' + p.name : ''), done: t.done });
  }
  return items.sort((a, b) => (a.start || '00').localeCompare(b.start || '00'));
}
const T = () => today();
const isToday = t => !t.done && ((t.plan && t.plan <= T()) || (t.due && t.due <= T()));
const isOverdue = t => !t.done && ((t.due && t.due < T()) || (!t.due && t.plan && t.plan < T()));
const taskSort = (a, b) => ((a.plan || a.due || '9999') .localeCompare(b.plan || b.due || '9999')) || (b.prio || 0) - (a.prio || 0) || (a.time || '99').localeCompare(b.time || '99') || a.created - b.created;
function nextOcc(x) {
  if (!x.yearly) return x.date;
  const t = T(); const [, m, d] = x.date.split('-');
  let y = +t.slice(0, 4); let n = `${y}-${m}-${d}`;
  if (n < t) n = `${y + 1}-${m}-${d}`;
  return n;
}
function upcomingDates(days) {
  const t = T();
  return db.dates.map(x => ({ ...x, next: nextOcc(x) })).filter(x => x.next >= t && (!days || daysBetween(t, x.next) <= days)).sort((a, b) => a.next.localeCompare(b.next));
}
function dueLabel(d) {
  const n = daysBetween(T(), d);
  if (n === 0) return 'hoy'; if (n === 1) return 'mañana'; if (n === -1) return 'ayer';
  if (n < 0) return `hace ${-n} días`; if (n < 7) return fmt(d, { weekday: 'long' });
  return fmt(d, { day: 'numeric', month: 'short' });
}
const inDays = n => n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`;
const minLabel = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) : ''}` : `${m} min`;

/* ---------- navegación ---------- */
const VIEWS = [['hoy', 'Hoy'], ['agenda', 'Agenda'], ['tareas', 'Tareas'], ['fechas', 'Fechas'], ['notas', 'Notas'], ['web', 'Web']];
const ui = { view: 'hoy', week: mondayOf(today()), agMode: 'semana', tf: 'hoy', tp: null };
function route() {
  const h = location.hash.slice(1);
  ui.view = [...VIEWS.map(v => v[0]), 'ajustes'].includes(h) ? h : 'hoy';
  render(); $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0);
}
function renderNav() {
  const side = VIEWS.map(([id, n]) => `<a class="nav ${ui.view === id ? 'on' : ''}" href="#${id}" aria-label="${n}">${ic(id)}${n}</a>`).join('')
    + `<span class="spacer"></span><a class="nav ${ui.view === 'ajustes' ? 'on' : ''}" href="#ajustes" aria-label="Ajustes">${ic('ajustes')}Ajustes</a>`;
  $('#sidenav').innerHTML = side;
  const more = ['fechas', 'web', 'ajustes'].includes(ui.view);
  $('#bottomnav').innerHTML = [['hoy', 'Hoy'], ['agenda', 'Agenda'], ['tareas', 'Tareas'], ['notas', 'Notas']]
    .map(([id, n]) => `<a class="nav ${ui.view === id ? 'on' : ''}" href="#${id}">${ic(id, 22)}${n}</a>`).join('')
    + `<button class="nav ${more ? 'on' : ''}" data-a="more">${ic('mas', 22)}Más</button>`;
}
function topbar(title, sub) {
  return `<div class="top"><div class="grow">${sub ? `<div class="muted small">${esc(sub)}</div>` : ''}<h1>${esc(title)}</h1></div>
  <button class="iconbtn" data-a="search" aria-label="Buscar (Ctrl+K)">${ic('buscar')}</button>
  <button class="btn pri" data-a="new">${ic('mas1', 18)}Nuevo</button></div>`;
}
function capture(ph) {
  return `<form class="capture" data-f="capture" autocomplete="off"><label class="sr" for="cap">Captura rápida</label>
  <input id="cap" name="q" placeholder="${esc(ph || 'Escribe lo que sea: «reunión con Ramón el jueves a las 5»')}" enterkeyhint="done">
  <button class="btn pri" type="submit">Añadir</button></form><div class="preview" id="preview" aria-live="polite"></div>`;
}

/* ---------- render ---------- */
function render() {
  renderNav();
  const v = { hoy: vHoy, agenda: vAgenda, tareas: vTareas, fechas: vFechas, notas: vNotas, web: vWeb, ajustes: vAjustes }[ui.view];
  const focusId = document.activeElement && document.activeElement.id;
  const val = focusId === 'cap' ? $('#cap').value : null;
  $('#main').innerHTML = v();
  if (focusId === 'cap' && $('#cap')) { const c = $('#cap'); c.value = val; c.focus(); preview(); }
}

function taskRow(t, opts = {}) {
  const p = proj(t.project);
  const od = isOverdue(t);
  const meta = [];
  if (p && !opts.noProject) meta.push(`<span class="tag"><i class="dot" style="background:${esc(p.color)}"></i>${esc(p.name)}</span>`);
  if (t.due) meta.push(`<span class="${t.due < T() && !t.done ? 'od' : ''}">vence ${esc(dueLabel(t.due))}</span>`);
  if (t.plan && t.plan !== t.due && !opts.hidePlan) meta.push(`<span class="${od && !t.due ? 'od' : ''}">${t.plan === T() ? 'para hoy' : 'hacer ' + esc(dueLabel(t.plan))}</span>`);
  if (t.time) meta.push(`<span>${esc(t.time)}</span>`);
  if (t.est) meta.push(`<span>${esc(minLabel(t.est))}</span>`);
  if (t.subtasks && t.subtasks.length) meta.push(`<span>${t.subtasks.filter(s => s.d).length}/${t.subtasks.length}</span>`);
  if (t.repeat) meta.push(`<span title="Se repite">${ic('repe', 13)}</span>`);
  if (t.prio === 2) meta.push('<span class="od">urgente</span>'); else if (t.prio === 1) meta.push('<span>importante</span>');
  return `<li class="task ${t.done ? 'done' : ''} ${t.prio === 2 ? 'p2' : ''}" ${opts.drag ? `draggable="true" data-drag="${esc(t.id)}"` : ''}>
    <button class="chk" data-a="toggle" data-id="${esc(t.id)}" aria-label="${t.done ? 'Marcar como pendiente' : 'Completar'}">${ic('check')}</button>
    <button class="tt" data-a="editTask" data-id="${esc(t.id)}"><b>${esc(t.title)}</b>${meta.length ? `<span class="meta">${meta.join('')}</span>` : ''}</button>
    ${opts.quick ? `<button class="btn sm ghost" data-a="planToday" data-id="${esc(t.id)}">Hoy</button>` : ''}</li>`;
}

/* Hoy */
function vHoy() {
  const t = T(); const h = new Date().getHours();
  const hello = (h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches') + (db.settings.name ? ', ' + db.settings.name : '');
  const panels = db.settings.panels.filter(p => p.on).map(p => ({ agenda: pAgenda, tareas: pTareas, fechas: pFechas, notas: pNotas, accesos: pAccesos, semana: pSemana }[p.id])).filter(Boolean).map(f => f()).join('');
  return topbar(hello, cap(fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })))
    + `<div>${capture()}</div><div class="panels">${panels || '<div class="card"><p class="empty">No tienes paneles activos. Actívalos en <a href="#ajustes">Ajustes</a>.</p></div>'}</div>`;
}
function agendaList(d, withNow) {
  const items = agendaOn(d); const now = nowHM();
  if (!items.length) return '<p class="empty">Nada con hora. Escribe arriba «… a las 5» para añadir.</p>';
  let out = ''; let nowShown = !withNow;
  for (const it of items) {
    if (!nowShown && it.start && it.start > now) { out += `<li class="now"><time style="padding:0;color:inherit">${now}</time><i></i>ahora</li>`; nowShown = true; }
    const past = withNow && it.end && it.end < now;
    out += `<li class="${past ? 'past' : ''}"><time>${esc(it.start || 'Todo el día')}</time><button class="blk" data-a="${it.k === 'event' ? 'editEvent' : 'editTask'}" data-id="${esc(it.id)}" style="background:${esc(TINT(it.color))};box-shadow:inset 3px 0 0 ${esc(it.color)}">
      <b style="${it.done ? 'text-decoration:line-through' : ''}">${esc(it.title)}</b><span>${esc([it.end ? 'hasta ' + it.end : '', it.sub].filter(Boolean).join(' · '))}</span></button></li>`;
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
    ${od.length ? `<div class="sec od">Atrasadas</div><ul class="tasks">${od.map(t => taskRow(t)).join('')}</ul>` : ''}
    ${rest.length ? `<ul class="tasks">${rest.map(t => taskRow(t, { hidePlan: true })).join('')}</ul>` : ''}
    ${!list.length && !done.length ? '<p class="empty">Nada pendiente para hoy.</p>' : ''}
    ${done.length ? `<ul class="tasks">${done.map(t => taskRow(t, { hidePlan: true })).join('')}</ul>` : ''}
    <form class="inline-add" data-f="addToday"><input name="t" placeholder="Añadir tarea para hoy" aria-label="Añadir tarea para hoy"></form></section>`;
}
function pFechas() {
  const list = upcomingDates(60).slice(0, 5);
  const soon = db.tasks.filter(t => !t.done && t.due && t.due >= T() && daysBetween(T(), t.due) <= 14 && t.prio > 0).sort(taskSort).slice(0, 3);
  return `<section class="card"><div class="card-h"><h2>Fechas importantes</h2><a href="#fechas">Ver todas</a></div>
  ${list.length || soon.length ? `<div class="dates">${list.map(dateRow).join('')}${soon.map(t => `<button class="drow" data-a="editTask" data-id="${esc(t.id)}"><span class="dnum">${esc(fmt(t.due, { day: 'numeric', month: 'short' }))}</span><span class="grow">${esc(t.title)}</span><span class="small muted">${esc(inDays(daysBetween(T(), t.due)))}</span></button>`).join('')}</div>`
    : '<p class="empty">Sin fechas en los próximos dos meses. Prueba «cumple de Ana el 5 de mayo».</p>'}</section>`;
}
function dateRow(x) {
  const n = daysBetween(T(), x.next);
  const age = x.yearly && x.year ? ` · ${+x.next.slice(0, 4) - x.year} años` : '';
  return `<button class="drow" data-a="editDate" data-id="${esc(x.id)}"><span class="dnum">${esc(fmt(x.next, { day: 'numeric', month: 'short' }))}</span><span class="grow">${esc(x.title)}<span class="small muted">${esc(age)}</span></span><span class="small ${n <= (x.remind ?? 7) ? '' : 'muted'}" style="${n <= (x.remind ?? 7) ? 'color:var(--accent);font-weight:600' : ''}">${esc(inDays(n))}</span></button>`;
}
function pNotas() {
  const ns = db.notes.slice(-3).reverse();
  return `<section class="card"><div class="card-h"><h2>Bandeja de ideas</h2><a href="#notas">${db.notes.length} en total</a></div>
  ${ns.length ? ns.map(n => `<div class="small" style="border-bottom:1px solid var(--line);padding-bottom:8px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(n.text.length > 140 ? n.text.slice(0, 140) + '…' : n.text)}</div>`).join('') : '<p class="empty">Vacía. Apunta ideas al vuelo y ordénalas luego.</p>'}
  <form class="inline-add" data-f="addNote"><input name="t" placeholder="Apuntar una idea" aria-label="Apuntar una idea"></form></section>`;
}
function linkTile(l) {
  return `<a class="lnk" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener"><i>${esc((l.name || '?').charAt(0).toUpperCase())}</i>${esc(l.name)}</a>`;
}
function pAccesos() {
  return `<section class="card"><div class="card-h"><h2>Accesos rápidos</h2><a href="#web">Editar</a></div><div class="links">${db.links.map(linkTile).join('') || '<p class="empty">Añade tus webs en la sección Web.</p>'}</div></section>`;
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
    <button class="btn sm" data-a="fixed">Horario fijo</button></div>`;
  const body = ui.agMode === 'semana' ? weekGrid(ws) : monthGrid(ws);
  const queue = db.tasks.filter(t => !t.done && !t.plan).sort(taskSort);
  return topbar('Agenda') + tb + `<div class="agwrap"><div>${body}</div>
    <aside class="card queue"><div class="card-h"><h2>Por planificar</h2><span class="small muted">${queue.length}</span></div>
    <p class="small muted" style="margin:0">Arrastra una tarea a un día, o pulsa «Hoy».</p>
    ${queue.length ? `<ul class="tasks">${queue.slice(0, 30).map(t => taskRow(t, { drag: true, quick: true })).join('')}</ul>` : '<p class="empty">Todo planificado.</p>'}</aside></div>`;
}
function weekGrid(ws) {
  let html = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i);
    const items = agendaOn(d).map(it => `<button class="ev" data-a="${it.k === 'event' ? 'editEvent' : 'editTask'}" data-id="${esc(it.id)}" style="background:${esc(TINT(it.color))};box-shadow:inset 3px 0 0 ${esc(it.color)}"><span>${esc(it.start ? it.start + (it.end ? '–' + it.end : '') : 'Todo el día')}</span><b style="${it.done ? 'text-decoration:line-through' : ''}">${esc(it.title)}</b></button>`).join('');
    const tasks = db.tasks.filter(t => (t.due === d && !(t.plan === d && t.time)) || (t.plan === d && !t.time && t.due !== d)).sort(taskSort)
      .map(t => `<div class="ev task ${t.done ? 'done' : ''}"><button class="chk" style="width:18px;height:18px" data-a="toggle" data-id="${esc(t.id)}" aria-label="Completar">${ic('check')}</button><button class="tt" style="padding:0" data-a="editTask" data-id="${esc(t.id)}"><b style="font-size:12px">${esc(t.title)}</b></button></div>`).join('');
    const stars = db.dates.filter(x => nextOcc(x) === d || (!x.yearly && x.date === d)).map(x => `<button class="ev star" data-a="editDate" data-id="${esc(x.id)}">${ic('fechas', 12)} ${esc(x.title)}</button>`).join('');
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
    const st = db.dates.filter(x => nextOcc(x) === d || (!x.yearly && x.date === d));
    const lines = [...st.map(x => `<span style="background:${TINT('#be185d')}">★ ${esc(x.title)}</span>`), ...it.slice(0, 3).map(x => `<span style="background:${esc(TINT(x.color))}">${esc(x.start ? x.start + ' ' : '')}${esc(x.title)}</span>`), ...tk.slice(0, 2).map(t => `<span>☐ ${esc(t.title)}</span>`)];
    const n = st.length + it.length + tk.length;
    html += `<button class="mday ${d.slice(0, 7) !== first.slice(0, 7) ? 'out' : ''} ${d === T() ? 'today' : ''}" data-a="gotoWeek" data-d="${d}" data-drop="${d}"><b>${fromDs(d).getDate()}</b>${lines.join('')}${n ? `<em class="cnt">${n}</em>` : ''}</button>`;
  }
  return `<div class="month">${html}</div>`;
}

/* Tareas */
function vTareas() {
  const open = db.tasks.filter(t => !t.done);
  const t7 = addDays(T(), 7);
  const F = {
    hoy: ['Hoy', t => isToday(t)],
    prox: ['Próximos 7 días', t => !t.done && ((t.plan || t.due) && (t.plan || t.due) <= t7)],
    todas: ['Todas', t => !t.done],
    sin: ['Sin fecha', t => !t.done && !t.plan && !t.due],
    hechas: ['Hechas', t => t.done]
  };
  const flt = Object.entries(F).map(([k, [n, f]]) => `<button class="flt ${ui.tf === k && !ui.tp ? 'on' : ''}" data-a="tf" data-k="${k}"><span>${n}</span><em>${db.tasks.filter(f).length}</em></button>`).join('')
    + `<div class="flt-sep">Proyectos</div>` + db.projects.map(p => `<button class="flt ${ui.tp === p.id ? 'on' : ''}" data-a="tp" data-id="${esc(p.id)}"><i class="dot" style="background:${esc(p.color)}"></i><span>${esc(p.name)}</span><em>${open.filter(t => t.project === p.id).length}</em></button>`).join('')
    + `<button class="flt" data-a="newProject"><span class="muted">+ Proyecto</span></button>`;
  let list, heading;
  if (ui.tp) { const p = proj(ui.tp); heading = p ? p.name : 'Proyecto'; list = db.tasks.filter(t => t.project === ui.tp && !t.done); }
  else { heading = F[ui.tf][0]; list = db.tasks.filter(F[ui.tf][1]); }
  list.sort(ui.tf === 'hechas' && !ui.tp ? (a, b) => (b.doneAt || '').localeCompare(a.doneAt || '') : taskSort);
  let body = '';
  if (ui.tf === 'hechas' && !ui.tp) body = list.length ? `<ul class="tasks">${list.slice(0, 100).map(t => taskRow(t)).join('')}</ul>` : '<p class="empty">Aún no has completado tareas.</p>';
  else {
    const groups = [['Atrasadas', t => isOverdue(t)], ['Hoy', t => !isOverdue(t) && isToday(t)], ['Próximas', t => !isToday(t) && (t.plan || t.due)], ['Sin fecha', t => !t.plan && !t.due]];
    for (const [g, f] of groups) {
      const xs = list.filter(f); if (!xs.length) continue;
      body += `<div class="sec ${g === 'Atrasadas' ? 'od' : ''}">${g} · ${xs.length}</div><ul class="tasks">${xs.map(t => taskRow(t, { noProject: !!ui.tp })).join('')}</ul>`;
    }
    if (!body) body = '<p class="empty">Nada por aquí. Añade una tarea arriba.</p>';
  }
  return topbar('Tareas') + `<div class="split"><nav class="filters" aria-label="Filtros">${flt}</nav>
    <section class="card"><div class="card-h"><h2>${esc(heading)}</h2>${ui.tp ? `<button class="link" data-a="editProject" data-id="${esc(ui.tp)}">Editar proyecto</button>` : ''}</div>
    <form class="inline-add" data-f="addTask"><input name="t" placeholder="Nueva tarea: «leer Hatcher 1.2 el viernes 2h»" aria-label="Nueva tarea"></form>${body}</section></div>`;
}

/* Fechas */
function vFechas() {
  const list = upcomingDates();
  let body = '', month = '';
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
  return topbar('Bandeja de ideas') + `<form class="card" data-f="noteBig"><label class="sr" for="nt">Nueva nota</label><textarea id="nt" name="t" placeholder="Apunta lo que sea. Luego lo conviertes en tarea o evento."></textarea>
    <div class="foot"><span class="small muted grow">Ctrl + Intro para guardar</span><button class="btn pri" type="submit">Guardar</button></div></form>
    <div class="notes">${ns.map(n => `<article class="card note"><p>${esc(n.text)}</p><div class="small muted">${esc(fmt(ds(new Date(n.created)), { day: 'numeric', month: 'short' }))}</div>
      <div class="acts"><button class="btn sm" data-a="noteTask" data-id="${esc(n.id)}">→ Tarea</button><button class="btn sm" data-a="noteEvent" data-id="${esc(n.id)}">→ Evento</button><button class="btn sm" data-a="noteEdit" data-id="${esc(n.id)}">Editar</button><button class="btn sm danger" data-a="noteDel" data-id="${esc(n.id)}">Borrar</button></div></article>`).join('') || '<p class="empty">La bandeja está vacía.</p>'}</div>`;
}

/* Web */
const safeUrl = u => /^https?:\/\//i.test(u) ? u : 'https://' + String(u).replace(/^[a-z]+:/i, '');
function vWeb() {
  return topbar('Web') + `<section class="card"><div class="card-h"><h2>Tus accesos</h2><button class="btn sm" data-a="newLink">${ic('mas1', 16)}Añadir</button></div>
    <div class="links">${db.links.map(linkTile).join('')}</div></section>
    <section class="card"><h2>Ordenar y editar</h2>${db.links.map((l, i) => `<div class="srow"><span class="grow">${esc(l.name)} <span class="small muted">${esc(l.url)}</span></span>
      <button class="mini" data-a="linkUp" data-i="${i}" aria-label="Subir">${ic('up')}</button><button class="mini" data-a="linkDown" data-i="${i}" aria-label="Bajar">${ic('down')}</button><button class="btn sm" data-a="editLink" data-id="${esc(l.id)}">Editar</button></div>`).join('') || '<p class="empty">Sin accesos.</p>'}</section>`;
}

/* Ajustes */
let installEvt = null;
function vAjustes() {
  const s = db.settings;
  const fixed = db.events.filter(e => e.repeat === 'weekly');
  return topbar('Ajustes') + `<div class="settings">
  <section class="card"><h2>Tú</h2><form class="srow" data-f="name"><label for="nm" class="grow">Tu nombre</label><input type="text" id="nm" name="n" value="${esc(s.name)}" placeholder="Para el saludo" style="max-width:200px"></form></section>
  <section class="card"><h2>Apariencia</h2>
    <div class="srow"><span class="grow">Tema</span><div class="seg">${[['light', 'Claro'], ['dark', 'Oscuro'], ['auto', 'Auto']].map(([k, n]) => `<button class="${s.theme === k ? 'on' : ''}" data-a="theme" data-k="${k}">${n}</button>`).join('')}</div></div>
    <div class="srow"><span class="grow">Color principal</span><div class="chips">${COLORS.slice(0, 6).map(c => `<button class="swatch" style="background:${c};${s.accent === c ? 'border-color:var(--ink)' : ''}" data-a="accent" data-c="${c}" aria-label="Color ${c}"></button>`).join('')}<input type="color" value="${esc(s.accent)}" data-ch="accent" aria-label="Otro color" style="width:34px;height:34px;border:0;background:none;padding:0"></div></div>
    <div class="srow"><span class="grow">Densidad</span><div class="seg">${[['normal', 'Aireada'], ['compact', 'Compacta']].map(([k, n]) => `<button class="${s.density === k ? 'on' : ''}" data-a="density" data-k="${k}">${n}</button>`).join('')}</div></div></section>
  <section class="card"><h2>Pantalla de inicio</h2><p class="small muted" style="margin:0">Elige qué paneles ves en Hoy y en qué orden.</p>
    ${s.panels.map((p, i) => `<div class="srow"><label class="check grow"><input type="checkbox" data-ch="panel" data-id="${p.id}" ${p.on ? 'checked' : ''}>${esc(PANELS[p.id])}</label>
      <button class="mini" data-a="panelUp" data-i="${i}" aria-label="Subir">${ic('up')}</button><button class="mini" data-a="panelDown" data-i="${i}" aria-label="Bajar">${ic('down')}</button></div>`).join('')}</section>
  <section class="card"><div class="card-h"><h2>Proyectos</h2><button class="link" data-a="newProject">+ Añadir</button></div>
    ${db.projects.map(p => `<div class="srow"><i class="dot" style="background:${esc(p.color)};width:12px;height:12px"></i><span class="grow">${esc(p.name)}</span><button class="btn sm" data-a="editProject" data-id="${esc(p.id)}">Editar</button></div>`).join('') || '<p class="empty">Sin proyectos.</p>'}</section>
  <section class="card"><div class="card-h"><h2>Horario fijo</h2><button class="link" data-a="newFixed">+ Añadir</button></div>
    ${fixed.map(e => `<div class="srow"><span class="grow">${esc(e.title)} <span class="small muted">${esc((e.days || []).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(', '))} · ${esc(e.start || '')}–${esc(e.end || '')}</span></span><button class="btn sm" data-a="editEvent" data-id="${esc(e.id)}">Editar</button></div>`).join('') || '<p class="empty">Añade tus clases y rutinas semanales.</p>'}</section>
  <section class="card"><h2>Cuentas</h2>
    <div class="srow"><span class="grow">Google <span class="small muted">Calendar, Gmail, Tasks</span></span><span class="small muted">Etapa 2</span></div>
    <div class="srow"><span class="grow">Outlook <span class="small muted">personal y US</span></span><span class="small muted">Etapa 3</span></div>
    <p class="small muted" style="margin:0">Mientras tanto, tus datos se guardan solo en este dispositivo. Haz copias de seguridad.</p></section>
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
  panel.innerHTML = html; sheet.hidden = false;
  const f = panel.querySelector('[autofocus]') || panel.querySelector('input,textarea,select,button');
  if (f) setTimeout(() => f.focus(), 30);
}
function closeSheet() { sheet.classList.remove('search'); sheet.hidden = true; panel.innerHTML = ''; sheetCtx = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
const sheetFoot = (del) => `<div class="foot">${del ? '<button type="button" class="btn danger" data-a="sheetDel">Eliminar</button>' : ''}<span class="grow"></span><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri" type="submit">Guardar</button></div>`;
const opt = (v, cur, label) => `<option value="${esc(v)}" ${String(cur ?? '') === String(v) ? 'selected' : ''}>${esc(label)}</option>`;

function editTask(id, preset = {}) {
  const t = id ? byId('tasks', id) : Object.assign({ title: '', prio: 0 }, preset);
  if (!t) return;
  openSheet(`<form data-f="task"><h2>${id ? 'Tarea' : 'Nueva tarea'}</h2>
    <label class="f">Título<input class="big" name="title" value="${esc(t.title)}" required autofocus></label>
    <div class="row"><label class="f">Proyecto<select name="project">${opt('', t.project, 'Sin proyecto')}${db.projects.map(p => opt(p.id, t.project, p.name)).join('')}</select></label>
      <label class="f">Prioridad<select name="prio">${opt(0, t.prio, 'Normal')}${opt(1, t.prio, 'Importante')}${opt(2, t.prio, 'Urgente')}</select></label></div>
    <div class="row"><label class="f">Fecha límite<input type="date" name="due" value="${esc(t.due || '')}"></label>
      <label class="f">¿Qué día la haces?<input type="date" name="plan" value="${esc(t.plan || '')}"></label></div>
    <div class="row"><label class="f">Bloque a las<input type="time" name="time" value="${esc(t.time || '')}"></label>
      <label class="f">Duración estimada<select name="est">${opt('', t.est, '—')}${[15, 30, 45, 60, 90, 120, 180, 240].map(m => opt(m, t.est, minLabel(m))).join('')}</select></label>
      <label class="f">Repetir<select name="repeat">${opt('', t.repeat, 'No')}${opt('daily', t.repeat, 'Cada día')}${opt('weekly', t.repeat, 'Cada semana')}${opt('monthly', t.repeat, 'Cada mes')}</select></label></div>
    <div class="f">Subtareas<div class="subs" id="subs">${(t.subtasks || []).map(subRow).join('')}</div><button type="button" class="btn sm" data-a="addSub" style="align-self:flex-start">+ Subtarea</button></div>
    <label class="f">Notas<textarea name="notes">${esc(t.notes || '')}</textarea></label>
    ${sheetFoot(!!id)}</form>`, { kind: 'task', id, fromNote: preset.fromNote });
}
const subRow = s => `<div class="sub"><input type="checkbox" ${s && s.d ? 'checked' : ''} aria-label="Hecha"><input type="text" value="${esc(s ? s.t : '')}" placeholder="Subtarea" aria-label="Subtarea"><button type="button" class="mini" data-a="delSub" aria-label="Quitar">${ic('x')}</button></div>`;

function editEvent(id, preset = {}) {
  const e = id ? byId('events', id) : Object.assign({ title: '', date: T(), start: '', end: '', repeat: 'none', days: [], color: COLORS[0] }, preset);
  if (!e) return;
  const weekly = e.repeat === 'weekly';
  openSheet(`<form data-f="event"><h2>${id ? 'Evento' : weekly ? 'Nuevo horario fijo' : 'Nuevo evento'}</h2>
    <label class="f">Título<input class="big" name="title" value="${esc(e.title)}" required autofocus></label>
    <div class="seg" role="radiogroup"><label class="chip" style="border:0"><input type="radio" name="repeat" value="none" ${!weekly ? 'checked' : ''}>Una vez</label><label class="chip" style="border:0"><input type="radio" name="repeat" value="weekly" ${weekly ? 'checked' : ''}>Cada semana</label></div>
    <label class="f" data-show="none" ${weekly ? 'hidden' : ''}>Fecha<input type="date" name="date" value="${esc(e.date || T())}"></label>
    <div class="f" data-show="weekly" ${weekly ? '' : 'hidden'}>Días<div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" ${(e.days || []).includes(d) ? 'checked' : ''}>${DOW[d]}</label>`).join('')}</div></div>
    <div class="row"><label class="f">Empieza<input type="time" name="start" value="${esc(e.start || '')}"></label><label class="f">Termina<input type="time" name="end" value="${esc(e.end || '')}"></label></div>
    <label class="check"><input type="checkbox" name="allDay" ${e.allDay ? 'checked' : ''}>Todo el día</label>
    <label class="f">Lugar<input name="place" value="${esc(e.place || '')}"></label>
    <div class="f">Color<div class="chips">${COLORS.map(c => `<label class="swatch" style="background:${c}"><input type="radio" name="color" value="${c}" ${e.color === c ? 'checked' : ''} aria-label="Color"></label>`).join('')}</div></div>
    <label class="f">Notas<textarea name="notes">${esc(e.notes || '')}</textarea></label>
    ${sheetFoot(!!id)}</form>`, { kind: 'event', id, fromNote: preset.fromNote });
}
function editDate(id, preset = {}) {
  const x = id ? byId('dates', id) : Object.assign({ title: '', date: T(), yearly: false, remind: 7 }, preset);
  if (!x) return;
  openSheet(`<form data-f="date"><h2>${id ? 'Fecha importante' : 'Nueva fecha'}</h2>
    <label class="f">Qué es<input class="big" name="title" value="${esc(x.title)}" placeholder="Cumpleaños de…, aniversario, plazo…" required autofocus></label>
    <div class="row"><label class="f">Fecha<input type="date" name="date" value="${esc(x.date)}" required></label>
      <label class="f">Destacar desde<select name="remind">${[0, 1, 3, 7, 14, 30].map(n => opt(n, x.remind ?? 7, n === 0 ? 'El mismo día' : `${n} días antes`)).join('')}</select></label></div>
    <label class="check"><input type="checkbox" name="yearly" ${x.yearly ? 'checked' : ''}>Se repite cada año</label>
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
    ${id ? '<p class="small muted" style="margin:0">Si lo eliminas, sus tareas se quedan sin proyecto.</p>' : ''}${sheetFoot(!!id)}</form>`, { kind: 'project', id });
}
function editNote(id) {
  const n = byId('notes', id); if (!n) return;
  openSheet(`<form data-f="note"><h2>Nota</h2><textarea name="text" autofocus style="min-height:160px">${esc(n.text)}</textarea>${sheetFoot(true)}</form>`, { kind: 'note', id });
}
function newChooser() {
  openSheet(`<h2>Añadir</h2><div class="row">
    <button class="btn" data-a="newTask">${ic('tareas', 18)}Tarea</button><button class="btn" data-a="newEvent" data-d="${T()}">${ic('agenda', 18)}Evento</button>
    <button class="btn" data-a="newFixed">${ic('repe', 18)}Horario fijo</button><button class="btn" data-a="newDate">${ic('fechas', 18)}Fecha</button>
    <button class="btn" data-a="newNote">${ic('notas', 18)}Nota</button><button class="btn" data-a="newLink">${ic('web', 18)}Acceso web</button></div>
    <p class="small muted" style="margin:0">Truco: en Hoy escribe directamente «cena el viernes a las 9» o «entregar reseña mañana !».</p>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
function moreMenu() {
  openSheet(`<h2>Más</h2><div class="row">
    <a class="btn" href="#fechas" data-a="close">${ic('fechas', 18)}Fechas</a><a class="btn" href="#web" data-a="close">${ic('web', 18)}Web</a>
    <a class="btn" href="#ajustes" data-a="close">${ic('ajustes', 18)}Ajustes</a><button class="btn" data-a="search">${ic('buscar', 18)}Buscar</button></div>
    <div class="foot"><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}
function fixedList() {
  const fixed = db.events.filter(e => e.repeat === 'weekly');
  openSheet(`<h2>Horario fijo</h2><p class="small muted" style="margin:0">Clases, clases particulares, rutinas… Se pintan solas cada semana.</p>
    ${fixed.map(e => `<div class="srow"><span class="grow">${esc(e.title)} <span class="small muted">${esc((e.days || []).map(d => DOW[d]).join(', '))} · ${esc(e.start || '')}–${esc(e.end || '')}</span></span><button class="btn sm" data-a="editEvent" data-id="${esc(e.id)}">Editar</button></div>`).join('') || '<p class="empty">Aún no tienes horario fijo.</p>'}
    <div class="foot"><button class="btn" data-a="newFixed">+ Añadir</button><span class="grow"></span><button class="btn" data-a="close">Cerrar</button></div>`);
}

function saveForm(f) {
  const fd = new FormData(f); const g = k => String(fd.get(k) ?? '').trim();
  const c = sheetCtx || {};
  if (c.kind === 'task') {
    const subs = $$('.sub', f).map(r => ({ t: r.querySelector('input[type=text]').value.trim(), d: r.querySelector('input[type=checkbox]').checked })).filter(s => s.t);
    const data = { title: g('title') || 'Sin título', project: g('project') || null, prio: +g('prio') || 0, due: g('due') || null, plan: g('plan') || null, time: g('time') || null, est: +g('est') || null, repeat: g('repeat') || null, subtasks: subs, notes: g('notes') };
    if (data.time && !data.plan) data.plan = data.due || T();
    if (c.id) Object.assign(byId('tasks', c.id), data);
    else db.tasks.push(Object.assign({ id: uid(), created: Date.now(), done: false }, data));
  } else if (c.kind === 'event') {
    const repeat = g('repeat') === 'weekly' ? 'weekly' : 'none';
    const data = { title: g('title') || 'Sin título', repeat, date: repeat === 'none' ? (g('date') || T()) : (c.id && byId('events', c.id).date) || T(), days: fd.getAll('days').map(Number), start: g('start') || null, end: g('end') || null, allDay: !!fd.get('allDay'), place: g('place'), color: g('color') || COLORS[0], notes: g('notes') };
    if (data.start && !data.end) data.end = addMinutes(data.start, 60);
    if (repeat === 'weekly' && !data.days.length) { toast('Elige al menos un día'); return; }
    if (c.id) Object.assign(byId('events', c.id), data);
    else db.events.push(Object.assign({ id: uid(), created: Date.now() }, data));
  } else if (c.kind === 'date') {
    const data = { title: g('title'), date: g('date'), yearly: !!fd.get('yearly'), remind: +g('remind'), year: +g('year') || null };
    if (c.id) Object.assign(byId('dates', c.id), data); else db.dates.push(Object.assign({ id: uid() }, data));
  } else if (c.kind === 'link') {
    const data = { name: g('name'), url: safeUrl(g('url')) };
    if (c.id) Object.assign(byId('links', c.id), data); else db.links.push(Object.assign({ id: uid() }, data));
  } else if (c.kind === 'project') {
    const data = { name: g('name'), color: g('color') || COLORS[0] };
    if (c.id) Object.assign(proj(c.id), data); else db.projects.push(Object.assign({ id: uid() }, data));
  } else if (c.kind === 'note') {
    byId('notes', c.id).text = g('text');
  }
  if (c.fromNote) db.notes = db.notes.filter(n => n.id !== c.fromNote);
  closeSheet(); commit(); toast('Guardado');
}

/* ---------- borrar con deshacer ---------- */
let undo = null;
function remove(col, id) {
  const i = db[col].findIndex(x => x.id === id); if (i < 0) return;
  const [item] = db[col].splice(i, 1);
  let extra = null;
  if (col === 'projects') { extra = db.tasks.filter(t => t.project === id).map(t => t.id); db.tasks.forEach(t => { if (t.project === id) t.project = null; }); if (ui.tp === id) ui.tp = null; }
  undo = { col, item, i, extra };
  commit(); toast('Eliminado', 'Deshacer');
}
function doUndo() {
  if (!undo) return;
  db[undo.col].splice(undo.i, 0, undo.item);
  if (undo.extra) undo.extra.forEach(tid => { const t = byId('tasks', tid); if (t) t.project = undo.item.id; });
  undo = null; commit(); hideToast();
}
let toastT = null;
function toast(msg, action) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button data-a="undo">${esc(action)}</button>` : ''}`;
  el.hidden = false; clearTimeout(toastT); toastT = setTimeout(hideToast, action ? 6000 : 2200);
}
function hideToast() { $('#toast').hidden = true; }

/* ---------- acciones de tareas ---------- */
function toggleTask(id) {
  const t = byId('tasks', id); if (!t) return;
  t.done = !t.done; t.doneAt = t.done ? T() : null;
  if (t.done && t.repeat) {
    const step = d => t.repeat === 'daily' ? addDays(d, 1) : t.repeat === 'weekly' ? addDays(d, 7) : (() => { const x = fromDs(d); return ds(new Date(x.getFullYear(), x.getMonth() + 1, x.getDate())); })();
    const n = Object.assign({}, t, { id: uid(), created: Date.now(), done: false, doneAt: null, subtasks: (t.subtasks || []).map(s => ({ t: s.t, d: false })) });
    if (t.due) n.due = step(t.due); if (t.plan) n.plan = step(t.plan); if (!t.due && !t.plan) n.plan = step(T());
    db.tasks.push(n); t.repeat = null;
    toast('Hecha. La siguiente: ' + dueLabel(n.plan || n.due));
  } else if (t.done) toast('¡Hecha!');
  commit();
}

/* ---------- captura ---------- */
function describe(p) {
  const bits = [];
  const k = { task: 'Tarea', event: 'Evento', note: 'Nota', date: 'Fecha importante' }[p.kind];
  bits.push(`<span class="pill k">${k}</span>`);
  if (p.kind !== 'note') {
    if (p.date) bits.push(`<span class="pill">${p.kind === 'task' ? 'vence ' : ''}${esc(fmt(p.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</span>`);
    if (p.time) bits.push(`<span class="pill">${esc(p.time)}${p.end ? '–' + esc(p.end) : ''}</span>`);
    if (p.minutes && p.kind === 'task') bits.push(`<span class="pill">${esc(minLabel(p.minutes))}</span>`);
    if (p.prio === 2) bits.push('<span class="pill" style="color:var(--danger)">urgente</span>'); else if (p.prio === 1) bits.push('<span class="pill">importante</span>');
    if (p.projectName) bits.push(`<span class="pill">${p.project ? '' : 'nuevo proyecto: '}${esc(p.projectName)}</span>`);
    if (p.yearly) bits.push('<span class="pill">cada año</span>');
  }
  bits.push(`<span>${esc(p.title || '…')}</span>`);
  return bits.join('');
}
function preview() {
  const el = $('#preview'), c = $('#cap'); if (!el || !c) return;
  const v = c.value.trim();
  el.innerHTML = v ? describe(parse(v, new Date(), db.projects)) : '';
}
function addFromText(text) {
  const p = parse(text, new Date(), db.projects);
  if (!p.title) return;
  if (p.projectName && !p.project) { const np = { id: uid(), name: p.projectName, color: COLORS[db.projects.length % COLORS.length] }; db.projects.push(np); p.project = np.id; }
  if (p.kind === 'note') db.notes.push({ id: uid(), text: cap(p.title), created: Date.now() });
  else if (p.kind === 'event') db.events.push({ id: uid(), created: Date.now(), title: p.title, date: p.date, start: p.time, end: p.end, allDay: !p.time, repeat: 'none', days: [], color: p.project ? proj(p.project).color : COLORS[0], place: '', notes: '' });
  else if (p.kind === 'date') db.dates.push({ id: uid(), title: p.title, date: p.date, yearly: p.yearly, remind: 7, year: p._year || null });
  else db.tasks.push({ id: uid(), created: Date.now(), done: false, title: p.title, due: p.date, plan: null, time: null, est: p.minutes, prio: p.prio, project: p.project, repeat: null, subtasks: [], notes: '' });
  const where = { note: 'la bandeja', event: 'la agenda', date: 'fechas importantes', task: 'tareas' }[p.kind];
  commit(); toast('Añadido a ' + where);
}

/* ---------- búsqueda ---------- */
function openSearch() {
  openSheet(`<h2>Buscar</h2><input class="f" id="q" placeholder="Tareas, eventos, notas, fechas, webs…" autofocus style="height:46px;border:1px solid var(--line);border-radius:11px;padding:0 12px;font-size:16px;background:var(--bg);color:var(--ink);width:100%">
    <div class="results" id="results"></div><div class="foot"><span class="grow small muted">Ctrl + K desde cualquier sitio</span><button class="btn" data-a="close">Cerrar</button></div>`);
  sheet.classList.add('search');
}
function runSearch(q) {
  q = q.trim().toLowerCase(); const out = [];
  if (q) {
    const m = s => String(s || '').toLowerCase().includes(q);
    db.tasks.filter(t => m(t.title) || m(t.notes)).slice(0, 8).forEach(t => out.push(['Tarea', t.title, 'editTask', t.id]));
    db.events.filter(e => m(e.title) || m(e.place)).slice(0, 8).forEach(e => out.push(['Evento', e.title + (e.date && e.repeat !== 'weekly' ? ' · ' + fmt(e.date, { day: 'numeric', month: 'short' }) : ''), 'editEvent', e.id]));
    db.dates.filter(x => m(x.title)).slice(0, 5).forEach(x => out.push(['Fecha', x.title, 'editDate', x.id]));
    db.notes.filter(n => m(n.text)).slice(0, 5).forEach(n => out.push(['Nota', n.text.slice(0, 80), 'noteEdit', n.id]));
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
      db = Object.assign(fresh(), d); applySettings(); commit(); toast('Copia restaurada');
    } catch (e) { toast('Ese archivo no es una copia válida'); }
  };
  r.readAsText(file);
}

/* ---------- ajustes visuales ---------- */
function applySettings() {
  const s = db.settings, r = document.documentElement;
  r.dataset.theme = s.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : s.theme;
  r.style.setProperty('--accent', s.accent); r.dataset.density = s.density;
  const m = $('meta[name=theme-color]'); if (m) m.content = r.dataset.theme === 'dark' ? '#0b0e13' : '#151a2b';
}
const move = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; };

/* ---------- eventos ---------- */
let wipeArmed = false;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (e.target === sheet) { closeSheet(); return; }
  if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  const acts = {
    close: () => { if (b.tagName !== 'A') e.preventDefault(); closeSheet(); },
    more: moreMenu, search: () => { if (!sheet.hidden) closeSheet(); openSearch(); }, new: newChooser,
    toggle: () => toggleTask(id),
    editTask: () => editTask(id), editEvent: () => editEvent(id), editDate: () => editDate(id), editLink: () => editLink(id), editProject: () => editProject(id),
    newTask: () => editTask(null, { plan: ui.view === 'hoy' ? T() : null, project: ui.tp }),
    newEvent: () => editEvent(null, { date: b.dataset.d || T() }),
    newFixed: () => editEvent(null, { repeat: 'weekly', days: [wd(T())] }),
    newDate: () => editDate(null), newLink: () => editLink(null), newProject: () => editProject(null),
    newNote: () => { closeSheet(); location.hash = '#notas'; setTimeout(() => $('#nt') && $('#nt').focus(), 50); },
    planToday: () => { const t = byId('tasks', id); if (t) { t.plan = T(); commit(); toast('Planificada para hoy'); } },
    addSub: () => $('#subs').insertAdjacentHTML('beforeend', subRow(null)),
    delSub: () => b.closest('.sub').remove(),
    sheetDel: () => { const c = sheetCtx; closeSheet(); remove({ task: 'tasks', event: 'events', date: 'dates', link: 'links', project: 'projects', note: 'notes' }[c.kind], c.id); },
    undo: doUndo,
    prev: () => { ui.week = ui.agMode === 'semana' ? addDays(ui.week, -7) : (() => { const d = fromDs(ui.week); return ds(new Date(d.getFullYear(), d.getMonth() - 1, 1)); })(); render(); },
    next: () => { ui.week = ui.agMode === 'semana' ? addDays(ui.week, 7) : (() => { const d = fromDs(ui.week); return ds(new Date(d.getFullYear(), d.getMonth() + 1, 1)); })(); render(); },
    thisWeek: () => { ui.week = ui.agMode === 'semana' ? mondayOf(T()) : T().slice(0, 8) + '01'; render(); },
    agMode: () => { ui.agMode = b.dataset.m; ui.week = ui.agMode === 'semana' ? mondayOf(ui.week) : ui.week.slice(0, 8) + '01'; render(); },
    gotoWeek: () => { ui.agMode = 'semana'; ui.week = mondayOf(b.dataset.d); if (ui.view !== 'agenda') location.hash = '#agenda'; else render(); },
    fixed: fixedList,
    tf: () => { ui.tf = b.dataset.k; ui.tp = null; render(); }, tp: () => { ui.tp = id; render(); },
    noteTask: () => { const n = byId('notes', id); const p = parse(n.text, new Date(), db.projects); editTask(null, { title: p.title || n.text, due: p.date, prio: p.prio, est: p.minutes, notes: n.text.length > 80 ? n.text : '', fromNote: id }); },
    noteEvent: () => { const n = byId('notes', id); const p = parse(n.text, new Date(), db.projects); editEvent(null, { title: p.title || n.text, date: p.date || T(), start: p.time, end: p.end, notes: n.text.length > 80 ? n.text : '', fromNote: id }); },
    noteEdit: () => editNote(id), noteDel: () => remove('notes', id),
    openLink: () => { const l = byId('links', id); if (l) window.open(safeUrl(l.url), '_blank', 'noopener'); },
    linkUp: () => { move(db.links, +b.dataset.i, -1); commit(); }, linkDown: () => { move(db.links, +b.dataset.i, 1); commit(); },
    panelUp: () => { move(db.settings.panels, +b.dataset.i, -1); commit(); }, panelDown: () => { move(db.settings.panels, +b.dataset.i, 1); commit(); },
    theme: () => { db.settings.theme = b.dataset.k; applySettings(); commit(); },
    accent: () => { db.settings.accent = b.dataset.c; applySettings(); commit(); },
    density: () => { db.settings.density = b.dataset.k; applySettings(); commit(); },
    export: exportData,
    wipe: () => {
      if (!wipeArmed) { wipeArmed = true; b.textContent = 'Pulsa otra vez para borrarlo todo'; setTimeout(() => { wipeArmed = false; if (b.isConnected) b.textContent = 'Borrar todo'; }, 4000); return; }
      wipeArmed = false; db = fresh(); applySettings(); commit(); toast('Todo borrado');
    },
    install: async () => { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); } }
  };
  if (acts[a]) acts[a]();
});
document.addEventListener('submit', e => {
  const f = e.target; const k = f.dataset.f; if (!k) return;
  e.preventDefault();
  const v = (f.elements.t || f.elements.q || {}).value || '';
  if (k === 'capture') { if (v.trim()) { addFromText(v); f.reset(); preview(); } }
  else if (k === 'addToday') { if (v.trim()) { const p = parse(v, new Date(), db.projects); db.tasks.push({ id: uid(), created: Date.now(), done: false, title: p.title || v.trim(), due: p.date && p.date !== T() ? p.date : null, plan: T(), time: null, est: p.minutes, prio: p.prio, project: p.project, repeat: null, subtasks: [], notes: '' }); commit(); setTimeout(() => { const i = $('[data-f=addToday] input'); if (i) i.focus(); }, 0); } }
  else if (k === 'addTask') { if (v.trim()) { const p = parse(v, new Date(), db.projects); db.tasks.push({ id: uid(), created: Date.now(), done: false, title: p.title || v.trim(), due: p.date, plan: ui.tf === 'hoy' && !ui.tp ? T() : null, time: null, est: p.minutes, prio: p.prio, project: p.project || ui.tp || null, repeat: null, subtasks: [], notes: '' }); commit(); setTimeout(() => { const i = $('[data-f=addTask] input'); if (i) i.focus(); }, 0); } }
  else if (k === 'addNote' || k === 'noteBig') { if (v.trim()) { db.notes.push({ id: uid(), text: v.trim(), created: Date.now() }); commit(); toast('Apuntado'); } }
  else if (k === 'name') { db.settings.name = (f.elements.n.value || '').trim(); commit(); toast('Guardado'); }
  else saveForm(f);
});
document.addEventListener('input', e => {
  if (e.target.id === 'cap') preview();
  if (e.target.id === 'q') runSearch(e.target.value);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'repeat' && t.type === 'radio') { $$('[data-show]', panel).forEach(el => { el.hidden = el.dataset.show !== t.value; }); }
  if (t.dataset.ch === 'panel') { const p = db.settings.panels.find(p => p.id === t.dataset.id); p.on = t.checked; commit(); }
  if (t.dataset.ch === 'accent') { db.settings.accent = t.value; applySettings(); commit(); }
  if (t.dataset.ch === 'import' && t.files[0]) importData(t.files[0]);
  if (t.id === 'nm') { db.settings.name = t.value.trim(); save(); }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!sheet.hidden) closeSheet(); openSearch(); }
  else if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.id === 'nt') e.target.form.requestSubmit();
  else if (e.key === 'Enter' && e.target.id === 'q') { const r = $('#results .res'); if (r) r.click(); }
});

/* arrastrar tareas a un día */
document.addEventListener('dragstart', e => { const el = e.target.closest('[data-drag]'); if (el) { e.dataTransfer.setData('text/plain', el.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest('[data-drop]'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', e => {
  const d = e.target.closest('[data-drop]'); if (!d) return; e.preventDefault();
  const t = byId('tasks', e.dataTransfer.getData('text/plain'));
  if (t) { t.plan = d.dataset.drop; commit(); toast('Planificada: ' + dueLabel(t.plan)); }
});

window.addEventListener('hashchange', route);
window.addEventListener('storage', e => { if (e.key === KEY) { db = load(); applySettings(); render(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (db.settings.theme === 'auto') applySettings(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (ui.view === 'ajustes') render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && sheet.hidden) render(); });
setInterval(() => { if (ui.view === 'hoy' && sheet.hidden && document.activeElement?.tagName !== 'INPUT') render(); }, 60000);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

applySettings();
route();
const params = new URLSearchParams(location.search);
if (params.get('accion') === 'nuevo') { history.replaceState(null, '', location.pathname + '#hoy'); setTimeout(() => $('#cap') && $('#cap').focus(), 100); }
})();
