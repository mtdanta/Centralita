/* Centralita — utilidades de fechas y captura en lenguaje natural (español) */
(function (g) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const mk = (y, m, d) => new Date(y, m, d);
  // fecha solo si existe (el 31 de febrero no existe: se ignora en vez de saltar a marzo)
  const real = (y, m, d) => { const x = new Date(y, m, d); return x.getMonth() === ((m % 12) + 12) % 12 && x.getDate() === d ? x : null; };
  const plus = (d, n) => mk(d.getFullYear(), d.getMonth(), d.getDate() + n);

  const DAYS = { domingo: 0, lunes: 1, martes: 2, 'miércoles': 3, miercoles: 3, jueves: 4, viernes: 5, 'sábado': 6, sabado: 6 };
  const MONTHS = { enero: 0, ene: 0, febrero: 1, feb: 1, marzo: 2, mar: 2, abril: 3, abr: 3, mayo: 4, may: 4, junio: 5, jun: 5, julio: 6, jul: 6, agosto: 7, ago: 7, septiembre: 8, setiembre: 8, sept: 8, sep: 8, octubre: 9, oct: 9, noviembre: 10, nov: 10, diciembre: 11, dic: 11 };
  const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, veinticinco: 25, treinta: 30 };
  const DAY_RE = 'lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado|domingo';
  const MONTH_RE = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');
  // Horas en cifras o en letras: «a las 5», «a las cinco y media», «a la una menos cuarto», «a las 17:30»
  const HOUR = '(\\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)';
  const MINW = 'cuarto|media|cinco|diez|veinte|veinticinco|\\d{1,2}';
  const MINP = '(?:[:.](\\d{2})|\\s+y\\s+(' + MINW + ')|\\s+menos\\s+(' + MINW + '))?';
  const PERIOD = '(?:\\s*h)?(?:\\s+(?:de\\s+la|por\\s+la)\\s+(mañana|tarde|noche|madrugada)|\\s*(am|pm|a\\.\\s?m\\.|p\\.\\s?m\\.))?';
  const MORNING = /\b(desayun\w*|gimnasio|gym|correr|despertar\w*|madrug\w*|amanecer)\b/i;
  const EVENING = /\b(cena\w*|cenar|copas?|peli\w*|cine|fiesta|concierto|teatro|bar|discoteca|botell\w*)\b/i;
  // Acciones: con hora siguen siendo tareas (se pueden marcar como hechas); las citas son eventos
  const ACTION = /^\s*(llamar|mandar|enviar|entregar|escribir|pagar|comprar|recoger|terminar|revisar|preparar|imprimir|devolver|contestar|responder|pedir|reservar|sacar|tomar|apuntar|subir|descargar|renovar|confirmar|avisar|recordar|hacer|limpiar|lavar|tender|regar)\b/i;
  const DAYN = { domingo: 0, lunes: 1, martes: 2, 'miércoles': 3, miercoles: 3, jueves: 4, viernes: 5, 'sábado': 6, sabado: 6 };
  const numOf = t => { t = String(t).toLowerCase(); return NUM[t] != null ? NUM[t] : +t; };
  const minOf = t => t === 'cuarto' ? 15 : t === 'media' ? 30 : numOf(t);

  /** Hora a partir de sus piezas. Devuelve {h, mi, sure}: sure = falso si «a las 9» podría ser de mañana o de tarde */
  function hourParts(hTok, mDig, yTok, menosTok, period, ampm) {
    let h = numOf(hTok), mi = 0;
    if (isNaN(h)) return null;
    if (mDig) mi = +mDig; else if (yTok) mi = minOf(yTok); else if (menosTok) { mi = 60 - minOf(menosTok); h = h - 1; if (h < 0) h = 23; }
    if (h > 23 || mi > 59 || mi < 0) return null;
    const per = (period || '').toLowerCase(); const ap = (ampm || '').toLowerCase().replace(/[\s.]/g, '');
    if (per === 'tarde' || per === 'noche' || ap === 'pm') { if (h < 12) h += 12; else if (per === 'noche' && h === 12) h = 0; return { h, mi, sure: true }; }
    if (per === 'mañana' || per === 'madrugada' || ap === 'am') { if (h === 12) h = 0; return { h, mi, sure: true }; }
    return { h, mi, sure: h > 12 || h === 0 || /^\d{2}$/.test(String(hTok)) && h >= 13 };
  }
  function toTime(h, mi, period) {
    const r = hourParts(h, mi, null, null, period); if (!r) return null;
    if (!period && r.h >= 1 && r.h <= 7) r.h += 12;
    return pad(r.h) + ':' + pad(r.mi);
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
      const p = projects.find(p => p.name.toLowerCase() === t) || (t.length >= 3 ? projects.find(p => p.name.toLowerCase().startsWith(t)) : null);
      out.project = p ? p.id : null;
      out.projectName = p ? p.name : m[1];
    }

    // Horas
    let hp = null, hpEnd = null;
    const rangeRe = new RegExp('\\s(?:de|desde)\\s+(?:la\\s+|las\\s+)?' + HOUR + MINP + '\\s*(?:a|hasta)\\s+(?:la\\s+|las\\s+)?' + HOUR + MINP + PERIOD + '(?=\\s)', 'i');
    m = s.match(rangeRe);
    // «de dos a tres capítulos» no es una hora: con palabras hace falta «las», minutos o «de la tarde»
    if (m && !/\blas?\b/i.test(m[0]) && !m[9] && !m[10] && !(m[2] || m[3] || m[4] || m[6] || m[7] || m[8])) {
      const next = (s.slice(m.index + m[0].length).match(/^\s*([a-záéíóúñü]+)/i) || [])[1] || '';
      if (!/\d/.test(m[1] + m[5]) || (next && !/^(en|el|la|los|las|con|para|y|hoy|mañana|pasado|del|de|por|este|esta|al|a|que|cada|todos|sobre|junto)$/i.test(next))) m = null;
    }
    if (m) cut(rangeRe);
    if (m) { hp = hourParts(m[1], m[2], m[3], m[4], m[9], m[10]); hpEnd = hourParts(m[5], m[6], m[7], m[8], m[9], m[10]); if (!hp || !hpEnd) { hp = hpEnd = null; } }
    if (!hp) {
      for (const re of [new RegExp('\\s(?:a|sobre|hacia)\\s+(?:la|las)\\s+' + HOUR + MINP + PERIOD + '(?=\\s)', 'i'), new RegExp('\\s(\\d{1,2}):(\\d{2})()()' + PERIOD + '(?=\\s)', 'i')]) {
        m = s.match(re); if (!m) continue;
        const r = hourParts(m[1], m[2], m[3], m[4], m[5], m[6]); if (r) { cut(re); hp = r; break; }
      }
    }
    if (!hp && cut(/\s(?:a\s+|al\s+)?(?:mediodía|mediodia)(?=\s)/i)) hp = { h: 12, mi: 0, sure: true };
    // «18h», «9h»: en España es una hora (las duraciones cortas como «2h» siguen siendo duración)
    if (!hp) { m = s.match(/\s(\d{1,2})\s?h(?=\s)/i); if (m && +m[1] >= 7 && +m[1] <= 23 && !/durante\s*$/i.test(s.slice(0, m.index))) { cut(/\s(\d{1,2})\s?h(?=\s)/i); hp = { h: +m[1], mi: 0, sure: true }; } }
    // «en 2 horas», «dentro de 30 minutos»: a esa hora de hoy
    if (!hp) {
      m = cut(/\s(?:en|dentro\s+de)\s+(\d+|un|una|media|dos|tres|cuatro|cinco|diez|quince|veinte|treinta)\s+(horas?|h|minutos?|min)(?=\s)/i);
      if (m) {
        const n = m[1].toLowerCase() === 'media' ? 0.5 : numOf(m[1]); const mins = /^m/i.test(m[2]) ? n : n * 60;
        const t = new Date(now.getTime() + mins * 60000); const r5 = Math.ceil(t.getMinutes() / 5) * 5;
        t.setMinutes(r5, 0, 0); hp = { h: t.getHours(), mi: t.getMinutes(), sure: true, day: ds(t) };
      }
    }
    // Duración: «2h», «1h30», «45 min», «durante 2 horas»
    m = cut(/\s(?:durante\s+)?(\d{1,2})\s*h\s*(\d{2})(?=\s)/i);
    if (m) out.minutes = +m[1] * 60 + +m[2];
    else {
      m = cut(/\s(?:durante\s+)?(\d+(?:[.,]\d+)?)\s*(h|horas?|min|minutos)(?=\s)/i);
      if (m) { const v = parseFloat(m[1].replace(',', '.')); out.minutes = Math.round(/^m/i.test(m[2]) ? v : v * 60); }
    }

    // Repetición: «cada día», «todos los lunes», «el lunes, miércoles y viernes», «cada mes el día 1»
    out.repeat = null; out.rdays = null;
    const DL = '(?:' + DAY_RE + ')';
    if (cut(/\s(?:cada\s+d[ií]a|todos\s+los\s+d[ií]as|a\s+diario|diariamente)(?=\s)/i)) out.repeat = 'daily';
    else if (cut(/\s(?:entre\s+semana|cada\s+d[ií]a\s+laborable|de\s+lunes\s+a\s+viernes|los\s+d[ií]as\s+laborables)(?=\s)/i)) out.repeat = 'weekdays';
    else if (cut(/\s(?:cada\s+semana|semanalmente|todas\s+las\s+semanas)(?=\s)/i)) out.repeat = 'weekly';
    else if ((m = cut(/\s(?:cada\s+mes|mensualmente|todos\s+los\s+meses)(?:\s+el\s+(?:d[ií]a\s+)?(\d{1,2}))?(?=\s)/i))) { out.repeat = 'monthly'; if (m[1]) out._mday = +m[1]; }
    else if (cut(/\s(?:cada\s+año|anualmente|todos\s+los\s+años)(?=\s)/i)) out.repeat = 'yearly';
    else {
      m = cut(new RegExp('\\s(?:cada|todos\\s+los|los|el|los\\s+d[ií]as)\\s+(' + DL + '(?:\\s*(?:,|y|e)\\s*(?:el\\s+)?' + DL + ')*)(?=\\s)', 'i'));
      if (m) {
        const days = [...new Set(m[1].toLowerCase().split(/\s*(?:,|\by\b|\be\b)\s*/).map(x => x.replace(/^el\s+/, '').trim()).filter(Boolean).map(x => DAYN[x]).filter(x => x != null))];
        const recurrent = /^\s(cada|todos|los)/i.test(m[0]) || days.length > 1;
        if (recurrent) { out.repeat = days.length > 1 ? 'days' : 'weekly'; out.rdays = days; }
        else s = s.slice(0, m.index) + m[0] + s.slice(m.index + 1); // «el lunes» suelto: lo resuelven las fechas
      }
    }

    // Fechas
    let date = null;
    if (cut(/\spasado\s+mañana(?=\s)/i)) date = plus(base, 2);
    else if (cut(/\smañana(?=\s)/i)) date = plus(base, 1);
    else if (cut(/\shoy(?=\s)/i)) date = base;
    else if (cut(/\santeayer(?=\s)/i)) date = plus(base, -2);
    else if (cut(/\sayer(?=\s)/i)) date = plus(base, -1);
    else if (cut(/\s(?:esta|esta\s+misma)\s+(?:mañana|tarde|noche)(?=\s)/i)) date = base;
    cut(/\s(?:por\s+la)\s+(?:mañana|tarde|noche)(?=\s)/i);
    if (!date) {
      // «el lunes 15 (de enero)»: manda el número del día
      m = cut(new RegExp('\\s(?:el\\s+)?(?:' + DAY_RE + ')\\s+(?:día\\s+|dia\\s+)?(\\d{1,2})(?:\\s+(?:de\\s+)?(' + MONTH_RE + '))?(?=\\s)', 'i'));
      if (m && +m[1] >= 1 && +m[1] <= 31) {
        const mo = m[2] ? MONTHS[m[2].toLowerCase()] : base.getMonth();
        date = real(base.getFullYear(), mo, +m[1]);
        if (!date || date < base) date = m[2] ? real(base.getFullYear() + 1, mo, +m[1]) : real(base.getFullYear(), base.getMonth() + 1, +m[1]);
      }
    }
    if (!date) {
      m = cut(/\s(?:la\s+)?(?:semana\s+que\s+viene|próxima\s+semana|proxima\s+semana)(?=\s)/i);
      if (m) date = plus(base, ((1 - base.getDay() + 7) % 7) || 7);
    }
    if (!date) {
      m = cut(/\s(?:el\s+)?(?:mes\s+que\s+viene|próximo\s+mes|proximo\s+mes)(?=\s)/i);
      if (m) date = mk(base.getFullYear(), base.getMonth() + 1, 1);
    }
    if (!date) {
      const reD = new RegExp('\\s(el\\s+|este\\s+)?(?:(?:próximo|proximo)\\s+)?(' + DAY_RE + ')(?:\\s+que\\s+viene|\\s+(?:próximo|proximo))?(?=\\s)', 'i');
      m = s.match(reD);
      // «Llamar a Domingo»: un día con mayúscula tras «a»/«con» es un nombre, no una fecha
      if (m && !m[1] && /^\s[A-ZÁÉÍÓÚ]/.test(m[0]) && /\s(a|con|de|para)\s*$/i.test(s.slice(0, m.index + 1))) m = null;
      if (m) { cut(reD); m = [m[0], m[2]]; }
      if (m) { const t = DAYS[m[1].toLowerCase()]; let diff = (t - base.getDay() + 7) % 7; if (diff === 0) diff = 7; date = plus(base, diff); }
    }
    if (!date) {
      m = cut(/\s(?:este\s+|el\s+)?(finde|fin de semana)(?=\s)/i);
      if (m) { let diff = (6 - base.getDay() + 7) % 7; if (diff === 0 && base.getDay() !== 6) diff = 7; date = plus(base, diff); }
    }
    if (!date) {
      m = cut(/\s(?:en|dentro\s+de)\s+(\d+|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince)\s+(días?|dias?|semanas?|mes(?:es)?)(?=\s)/i);
      if (m) {
        const n = NUM[m[1].toLowerCase()] || +m[1];
        const u = m[2].toLowerCase();
        if (n > (u.startsWith('sem') ? 520 : u.startsWith('mes') ? 120 : 3650)) date = null; else date = u.startsWith('sem') ? plus(base, 7 * n) : u.startsWith('mes') ? mk(base.getFullYear(), base.getMonth() + n, base.getDate()) : plus(base, n);
      }
    }
    if (!date) {
      const reM = new RegExp('\\s(?:el\\s+)?(?:día\\s+|dia\\s+)?(\\d{1,2})\\s+(?:de\\s+)?(' + MONTH_RE + ')\\.?(?:\\s+(?:de\\s+|del\\s+)?(\\d{4}))?(?=\\s)', 'i');
      m = s.match(reM);
      if (m) {
        const y = m[3] ? +m[3] : base.getFullYear(); const mo = MONTHS[m[2].toLowerCase()];
        date = real(y, mo, +m[1]);
        if (!m[3] && (!date || date < base)) date = real(y + 1, mo, +m[1]) || (+m[1] === 29 && mo === 1 ? real(y + (4 - y % 4), 1, 29) : null);
        if (m[3]) out._year = +m[3];
        if (date) cut(reM); else out.badDate = m[0].trim(); // una fecha que no existe se queda en el título y se avisa
      }
    }
    if (!date && !out.badDate) {
      // «3/4» suelto puede ser «tema 3/4»: hace falta «el» delante o el año
      const reS = /\s(el\s+|para\s+el\s+|hasta\s+el\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s)/i;
      m = s.match(reS);
      if (m && (m[1] || m[4])) {
        let y = m[4] ? +m[4] : base.getFullYear();
        if (y < 100) y += 2000;
        date = real(y, +m[3] - 1, +m[2]);
        if (!m[4] && (!date || date < base)) date = real(y + 1, +m[3] - 1, +m[2]);
        if (date) cut(reS);
      }
    }
    if (!date && !out.badDate) {
      m = cut(/\sel\s+(?:día\s+|dia\s+)?(\d{1,2})(?=\s)/i);
      if (m && +m[1] >= 1 && +m[1] <= 31) {
        date = real(base.getFullYear(), base.getMonth(), +m[1]);
        if (!date || date < base) date = real(base.getFullYear(), base.getMonth() + 1, +m[1]) || real(base.getFullYear(), base.getMonth() + 2, +m[1]);
      }
    }
    if (date) out.date = ds(date);
    if (hp && hp.day && !out.date) out.date = hp.day;

    // Hora definitiva: «a las 9» a las 10:30 de hoy es por la noche; «a las 5» casi siempre es de tarde
    const noPast = !!hpEnd; // en «de 9 a 1» manda el rango, no la hora actual
    const fix = (r, ref) => {
      let h = r.h;
      if (!r.sure) {
        if (h >= 1 && h <= 7 && !MORNING.test(s)) h += 12;
        else if (h >= 8 && h <= 11 && EVENING.test(s)) h += 12;
        else if (h >= 8 && h <= 11 && !noPast && !out.repeat && (!out.date || out.date === ds(base)) && h * 60 + r.mi <= now.getHours() * 60 + now.getMinutes() && !MORNING.test(s)) h += 12;
      }
      if (ref != null && h * 60 + r.mi <= ref && h < 12) h += 12;
      return h * 60 + r.mi;
    };
    if (hp) {
      const st = fix(hp); out.time = pad(Math.floor(st / 60)) + ':' + pad(st % 60);
      if (!out.date && !hp.day && !out.repeat && st <= now.getHours() * 60 + now.getMinutes()) out.date = ds(plus(base, 1)); // ya pasó: mañana
      if (!hp.sure && hp.h >= 1 && hp.h <= 11 && !hpEnd) { const alt = st >= 720 ? st - 720 : st + 720; out.alt = pad(Math.floor(alt / 60)) + ':' + pad(alt % 60); }
      if (hpEnd) {
        let st2 = st, en = hpEnd.sure ? hpEnd.h * 60 + hpEnd.mi : fix(hpEnd, st);
        if (en <= st2 && en + 720 < 1440 && !hpEnd.sure) en += 720;
        if (en < st2 && !hp.sure && st2 >= 720 && st2 - 720 < en) st2 -= 720; // «de 9 a 1»: de 9:00 a 13:00
        if (en <= st2) en = Math.min(st2 + 60, 1439);
        out.time = pad(Math.floor(st2 / 60)) + ':' + pad(st2 % 60); out.end = pad(Math.floor(en / 60)) + ':' + pad(en % 60);
      }
    }

    // Tipo
    const low = s.toLowerCase();
    if (!out.kind && /\b(cumple|cumpleaños|aniversario)\b/.test(low)) { out.kind = 'date'; out.yearly = true; }
    if (!out.kind) out.kind = out.time && !ACTION.test(s) ? 'event' : 'task';
    if (out.repeat && !out.date) {
      let d = base;
      if (out.repeat === 'weekdays') while (d.getDay() === 0 || d.getDay() === 6) d = plus(d, 1);
      if ((out.repeat === 'weekly' || out.repeat === 'days') && out.rdays && out.rdays.length) { for (let i = 0; i < 7; i++) { const x = plus(base, i); if (out.rdays.includes(x.getDay()) && !(i === 0 && out.time && out.time <= pad(now.getHours()) + ':' + pad(now.getMinutes()))) { d = x; break; } } }
      if (out.repeat === 'monthly' && out._mday) { d = mk(base.getFullYear(), base.getMonth(), out._mday); if (d < base) d = mk(base.getFullYear(), base.getMonth() + 1, out._mday); }
      out.date = ds(d);
    }
    if (out.kind === 'event') {
      if (!out.date) out.date = ds(base);
      if (out.time && !out.end) out.end = addMinutes(out.time, out.minutes || 60);
    }
    if (out.kind === 'date' && !out.date) out.date = ds(base);

    // Título
    let t = unmath(s)
      .replace(/^(el|la|a|para|de)\s+/i, '')
      .replace(/\s+(el|la|a|para|de|del|y|en|que)$/, '')
      .replace(/\s+(el|la|a|para|de|del|y|en|que)$/, '')
      .trim();
    t = t.replace(/\s*,\s*$/, '').replace(/\s+(y|e|,)$/i, '').trim();
    out.title = t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
    return out;
  }

  g.CentralitaParse = { parse, pad, ds, toTime, addMinutes };
})(typeof window !== 'undefined' ? window : globalThis);
