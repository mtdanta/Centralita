/* Centralita — utilidades de fechas y captura en lenguaje natural (español) */
(function (g) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const mk = (y, m, d) => new Date(y, m, d);
  const plus = (d, n) => mk(d.getFullYear(), d.getMonth(), d.getDate() + n);

  const DAYS = { domingo: 0, lunes: 1, martes: 2, 'miércoles': 3, miercoles: 3, jueves: 4, viernes: 5, 'sábado': 6, sabado: 6 };
  const MONTHS = { enero: 0, ene: 0, febrero: 1, feb: 1, marzo: 2, mar: 2, abril: 3, abr: 3, mayo: 4, may: 4, junio: 5, jun: 5, julio: 6, jul: 6, agosto: 7, ago: 7, septiembre: 8, setiembre: 8, sept: 8, sep: 8, octubre: 9, oct: 9, noviembre: 10, nov: 10, diciembre: 11, dic: 11 };
  const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
  const DAY_RE = 'lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado|domingo';
  const MONTH_RE = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');
  const PERIOD = '(?:\\s+de\\s+la\\s+(mañana|tarde|noche))?';

  function toTime(h, mi, period) {
    h = +h; mi = +(mi || 0);
    if (h > 23 || mi > 59) return null;
    if (period) {
      period = period.toLowerCase();
      if ((period === 'tarde' || period === 'noche') && h < 12) h += 12;
      if (period === 'mañana' && h === 12) h = 0;
    } else if (h >= 1 && h <= 7) {
      h += 12; // «a las 5» casi siempre es por la tarde
    }
    return pad(h) + ':' + pad(mi);
  }
  const addMinutes = (hm, min) => {
    const [h, m] = hm.split(':').map(Number);
    const t = Math.min(h * 60 + m + min, 23 * 60 + 59);
    return pad(Math.floor(t / 60)) + ':' + pad(t % 60);
  };

  function parse(input, now, projects) {
    now = now || new Date();
    projects = projects || [];
    const base = mk(now.getFullYear(), now.getMonth(), now.getDate());
    let s = ' ' + String(input || '').replace(/\s+/g, ' ').trim() + ' ';
    const maths = [];
    s = s.replace(/\$\$[^$]+\$\$|\$[^$]+\$/g, m => { maths.push(m); return ' \u0001' + (maths.length - 1) + '\u0001 '; });
    const unmath = t => t.replace(/\s?\u0001(\d+)\u0001\s?/g, (m, k, off, str) => (off > 0 && str[off - 1] !== ' ' ? ' ' : '') + maths[+k] + ' ').replace(/\s+/g, ' ').trim();
    const out = { tags: [], kind: null, title: '', date: null, time: null, end: null, minutes: null, prio: 0, project: null, projectName: null, yearly: false };
    const cut = re => { const m = s.match(re); if (m) s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); return m; };
    let m;

    m = cut(/^\s*(tarea|evento|nota|idea|fecha)\s*:\s*/i);
    if (m) out.kind = { tarea: 'task', evento: 'event', nota: 'note', idea: 'note', fecha: 'date' }[m[1].toLowerCase()];
    if (out.kind === 'note') { out.title = unmath(s); return out; }

    if (cut(/\s!{1,3}(?=\s)/) || cut(/\s(urgente)(?=\s)/i)) out.prio = 2;
    else if (cut(/\s(importante)(?=\s)/i)) out.prio = 1;

    out.tags = [];
    while ((m = cut(/\s@([\wáéíóúñü-]+)(?=\s)/i))) out.tags.push(m[1].toLowerCase());
    m = cut(/\s#([\wáéíóúñü-]+)(?=\s)/i);
    if (m) {
      const t = m[1].toLowerCase();
      const p = projects.find(p => p.name.toLowerCase() === t) || projects.find(p => p.name.toLowerCase().startsWith(t));
      out.project = p ? p.id : null;
      out.projectName = p ? p.name : m[1];
    }

    // Horas
    m = cut(new RegExp('\\s(?:de|desde)\\s+(?:las\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?\\s*(?:a|hasta)\\s+(?:las\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?\\s*h?' + PERIOD + '(?=\\s)', 'i'));
    if (m) { out.time = toTime(m[1], m[2], m[5]); out.end = toTime(m[3], m[4], m[5]); }
    if (!out.time) {
      m = cut(new RegExp('\\s(?:a|sobre)\\s+las?\\s+(\\d{1,2})(?:[:.](\\d{2}))?\\s*h?' + PERIOD + '(?=\\s)', 'i'))
        || cut(new RegExp('\\s(\\d{1,2}):(\\d{2})\\s*h?' + PERIOD + '(?=\\s)', 'i'));
      if (m) out.time = toTime(m[1], m[2], m[3]);
    }
    // Duración: «2h», «1h30», «45 min», «durante 2 horas»
    m = cut(/\s(?:durante\s+)?(\d{1,2})\s*h\s*(\d{2})(?=\s)/i);
    if (m) out.minutes = +m[1] * 60 + +m[2];
    else {
      m = cut(/\s(?:durante\s+)?(\d+(?:[.,]\d+)?)\s*(h|horas?|min|minutos)(?=\s)/i);
      if (m) { const v = parseFloat(m[1].replace(',', '.')); out.minutes = Math.round(/^m/i.test(m[2]) ? v : v * 60); }
    }

    // Fechas
    let date = null;
    if (cut(/\spasado\s+mañana(?=\s)/i)) date = plus(base, 2);
    else if (cut(/\smañana(?=\s)/i)) date = plus(base, 1);
    else if (cut(/\shoy(?=\s)/i)) date = base;
    else if (cut(/\santeayer(?=\s)/i)) date = plus(base, -2);
    else if (cut(/\sayer(?=\s)/i)) date = plus(base, -1);
    if (!date) {
      m = cut(new RegExp('\\s(?:el\\s+|este\\s+)?(?:(?:próximo|proximo)\\s+)?(' + DAY_RE + ')(?:\\s+que\\s+viene|\\s+(?:próximo|proximo))?(?=\\s)', 'i'));
      if (m) { const t = DAYS[m[1].toLowerCase()]; let diff = (t - base.getDay() + 7) % 7; if (diff === 0) diff = 7; date = plus(base, diff); }
    }
    if (!date) {
      m = cut(/\s(?:este\s+|el\s+)?(finde|fin de semana)(?=\s)/i);
      if (m) { let diff = (6 - base.getDay() + 7) % 7; if (diff === 0 && base.getDay() !== 6) diff = 7; date = plus(base, diff); }
    }
    if (!date) {
      m = cut(/\sen\s+(\d+|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+(días?|dias?|semanas?|mes(?:es)?)(?=\s)/i);
      if (m) {
        const n = NUM[m[1].toLowerCase()] || +m[1];
        const u = m[2].toLowerCase();
        date = u.startsWith('sem') ? plus(base, 7 * n) : u.startsWith('mes') ? mk(base.getFullYear(), base.getMonth() + n, base.getDate()) : plus(base, n);
      }
    }
    if (!date) {
      m = cut(new RegExp('\\s(?:el\\s+)?(?:día\\s+|dia\\s+)?(\\d{1,2})\\s+(?:de\\s+)?(' + MONTH_RE + ')\\.?(?:\\s+(?:de\\s+|del\\s+)?(\\d{4}))?(?=\\s)', 'i'));
      if (m) {
        const y = m[3] ? +m[3] : base.getFullYear();
        date = mk(y, MONTHS[m[2].toLowerCase()], +m[1]);
        if (!m[3] && date < base) date = mk(y + 1, date.getMonth(), date.getDate());
        if (m[3]) out._year = +m[3];
      }
    }
    if (!date) {
      m = cut(/\s(?:el\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s)/);
      if (m) {
        let y = m[3] ? +m[3] : base.getFullYear();
        if (y < 100) y += 2000;
        date = mk(y, +m[2] - 1, +m[1]);
        if (!m[3] && date < base) date = mk(y + 1, date.getMonth(), date.getDate());
      }
    }
    if (!date) {
      m = cut(/\sel\s+(?:día\s+|dia\s+)?(\d{1,2})(?=\s)/i);
      if (m && +m[1] >= 1 && +m[1] <= 31) {
        date = mk(base.getFullYear(), base.getMonth(), +m[1]);
        if (date < base) date = mk(base.getFullYear(), base.getMonth() + 1, +m[1]);
      }
    }
    if (date) out.date = ds(date);

    // Tipo
    const low = s.toLowerCase();
    if (!out.kind && /\b(cumple|cumpleaños|aniversario)\b/.test(low)) { out.kind = 'date'; out.yearly = true; }
    if (!out.kind) out.kind = out.time ? 'event' : 'task';
    if (out.kind === 'event') {
      if (!out.date) out.date = ds(base);
      if (out.time && !out.end) out.end = addMinutes(out.time, out.minutes || 60);
    }
    if (out.kind === 'date' && !out.date) out.date = ds(base);

    // Título
    let t = unmath(s)
      .replace(/^(el|la|a|para|de)\s+/i, '')
      .replace(/\s+(el|la|a|para|de|del|y|en|que)$/i, '')
      .replace(/\s+(el|la|a|para|de|del|y|en|que)$/i, '')
      .trim();
    out.title = t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
    return out;
  }

  g.CentralitaParse = { parse, pad, ds, toTime, addMinutes };
})(typeof window !== 'undefined' ? window : globalThis);
