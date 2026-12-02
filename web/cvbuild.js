/* Centralita · motor del CV y de la web académica.
   Genera, a partir de los mismos datos (cv.json), el CV en LaTeX (español e inglés)
   y las secciones de tu web. Se usa igual en la app (navegador) y en GitHub (Node). */
(function (g) {
  const MON = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], es: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'] };
  const L10N = {
    en: { present: 'Present', presentWeb: 'present', expected: 'Expected' },
    es: { present: 'actualidad', presentWeb: 'actualidad', expected: 'previsto' }
  };
  const tx = (o, l) => (o && typeof o === 'object' ? (o[l] != null ? o[l] : '') : (o || ''));
  const oneDate = (s, l) => { if (!s) return ''; const [y, m] = String(s).split('-'); return m ? MON[l][+m - 1] + ' ' + y : y; };
  function dateText(e, l, web) {
    const over = tx(web ? e.webDate : null, l) || tx(e.dateTxt, l); if (over) return { main: over, note: '' };
    if (!e.start) return { main: '', note: '' };
    const a = oneDate(e.start, l);
    const b = e.end === 'now' ? (web ? L10N[l].presentWeb : L10N[l].present) : oneDate(e.end, l);
    return { main: b && b !== a ? a + '\u0001' + b : a, note: e.expected && !web ? L10N[l].expected : '' };
  }

  /* ---------- LaTeX ---------- */
  const texEsc = s => String(s).replace(/\\/g, '\u0000').replace(/([&%#_{}])/g, '\\$1').replace(/\$/g, '\\$').replace(/~/g, '\\textasciitilde{}').replace(/\^/g, '\\textasciicircum{}').replace(/\u0000/g, '\\textbackslash{}');
  /** Markdown ligero → LaTeX: **negrita**, *cursiva*, $matemáticas$ y [texto](url) */
  function mdTex(s) {
    if (!s) return '';
    return String(s).split(/(\$[^$]+\$)/).map((part, i) => {
      if (i % 2) return part;
      const links = []; part = part.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => { links.push([t, u]); return '\u0002' + (links.length - 1) + '\u0003'; });
      let o = texEsc(part).replace(/\*\*(.+?)\*\*/g, '\\textbf{$1}').replace(/\*(.+?)\*/g, '\\textit{$1}');
      o = o.replace(/"([^"]+)"/g, '``$1\'\'').replace(/\u2026/g, '\\ldots{}').replace(/\bLaTeX\b/g, '\\LaTeX{}');
      return o.replace(/\u0002(\d+)\u0003/g, (_, k) => `\\href{${links[k][1].replace(/[%#]/g, '\\$&')}}{${mdTex(links[k][0])}}`);
    }).join('');
  }
  function linesTex(desc, cols2) {
    const out = []; let list = [];
    const flush = () => {
      if (!list.length) return;
      const items = list.map(x => '\\item ' + mdTex(x)).join('\n');
      out.push(cols2 ? `\\begin{multicols}{2}\\small\\bfseries\n\\begin{itemize}[label=--,leftmargin=1.4em,nosep]\n${items}\n\\end{itemize}\n\\end{multicols}` : `\\begin{itemize}[label=\\textbullet,leftmargin=1.2em,nosep]\n${items}\n\\end{itemize}`);
      list = [];
    };
    for (const raw of String(desc || '').split('\n')) { const ln = raw.trim(); if (!ln) continue; if (/^[-•] /.test(ln)) list.push(ln.slice(2)); else { flush(); out.push(mdTex(ln) + '\\par'); } }
    flush(); return out.join('\n');
  }
  const showCv = (s, e) => s.cv !== false && e.cv !== false;
  function texEntry(s, e, l) {
    const d = dateText(e, l, false); const date = d.main ? texEsc(d.main).replace('\u0001', ' -- ') + (d.note ? ` (${d.note})` : '') : '';
    const t = tx(e.title, l); const title = t ? (s.italicTitle ? `\\textit{${mdTex(t)}}` : mdTex(t)) : '';
    const parts = [];
    if (title || date) parts.push(`\\cvtitle{${title}}{${date}}`);
    if (tx(e.sub, l)) parts.push(`\\cvsub{${mdTex(tx(e.sub, l))}}`);
    const body = linesTex(tx(e.desc, l), e.cols2); if (body) parts.push(body);
    return parts.join('\n');
  }
  function texPub(e, l) {
    const meta = tx(e.meta, l); const m = meta ? meta.charAt(0).toLowerCase() + meta.slice(1) : '';
    return `${mdTex(tx(e.authors, l) || e.authors || '')}, \\textit{${mdTex(tx(e.title, l))}}${m ? ', ' + mdTex(m) + '.' : '.'}${e.arxiv ? ' \\href{https://arxiv.org/abs/' + e.arxiv + '}{arXiv:' + texEsc(e.arxiv) + '}.' : ''}\\par`;
  }
  function texRefs(es, l) {
    const w = (0.96 / Math.max(1, es.length)).toFixed(3);
    return '\\noindent' + es.map(e => `\\begin{minipage}[t]{${w}\\textwidth}\\small\\raggedright\n\\textbf{${mdTex(tx(e.title, l))}}\\\\\n{\\itshape ${mdTex(tx(e.sub, l))}}\\\\\n${String(tx(e.desc, l)).split('\n').filter(Boolean).map(mdTex).join('\\\\\n')}\n\\end{minipage}`).join('\\hfill\n');
  }
  function tex(cv, l) {
    const h = cv.header || {};
    const contact = [h.email ? `{\\color{cvlink}${texEsc(h.email)}}` : '', h.linkedin ? `{\\color{cvlink}LinkedIn: \\href{https://www.linkedin.com/in/${h.linkedin}}{${texEsc(h.linkedin)}}}` : '', h.web ? `{\\color{cvlink}Web: \\href{https://${h.web}}{${texEsc(h.web)}}}` : '', h.orcid ? `{\\color{cvlink}ORCID: \\href{https://orcid.org/${h.orcid}}{${texEsc(h.orcid)}}}` : '', tx(h.city, l) ? texEsc(tx(h.city, l)) : ''].filter(Boolean);
    const out = [`% CV generado por la Centralita a partir de cv.json (${l}). No lo edites a mano: cambia los datos en la app y vuelve a publicar.`,
      '\\documentclass[11pt,a4paper]{article}', '\\usepackage[T1]{fontenc}', '\\usepackage[utf8]{inputenc}', '\\usepackage{textcomp}', '\\usepackage{mathpazo}',
      '\\usepackage[margin=2cm,top=1.45cm,bottom=1.6cm]{geometry}', '\\usepackage[dvipsnames]{xcolor}', '\\usepackage{enumitem}', '\\usepackage{multicol}', '\\usepackage[hidelinks]{hyperref}',
      '\\definecolor{cvlink}{RGB}{7,53,40}', '\\setlength{\\parindent}{0pt}', '\\setlength{\\multicolsep}{3pt}', '\\pagestyle{empty}', '\\frenchspacing', '\\hyphenpenalty=10000', '\\exhyphenpenalty=10000', '\\emergencystretch=3em',
      '\\newcommand{\\cvsection}[1]{\\par\\vspace{9pt}{\\Large\\bfseries\\scshape\\color{PineGreen}#1}\\par\\vspace{-4pt}{\\color{PineGreen}\\rule{\\textwidth}{0.5pt}}\\par\\vspace{4pt}}',
      '\\newenvironment{cvbody}{\\begin{list}{}{\\setlength{\\leftmargin}{0.95cm}\\setlength{\\topsep}{0pt}\\setlength{\\itemsep}{0pt}\\setlength{\\parsep}{1.5pt}}\\item[]}{\\end{list}}',
      '\\newcommand{\\cvtitle}[2]{\\textbf{#1}\\hfill{\\itshape #2}\\par}', '\\newcommand{\\cvsub}[1]{{\\itshape #1}\\par}',
      '\\newcommand{\\cvsep}{\\par\\vspace{3pt}{\\centering$\\cdot\\;\\cdot\\;\\cdot$\\par}\\vspace{3pt}}', '\\newcommand{\\cvgap}{\\par\\vspace{6pt}}',
      '\\begin{document}',
      `\\begin{minipage}[t]{0.58\\textwidth}\\vspace{0pt}{\\huge\\bfseries ${texEsc(h.name || '')}}\\end{minipage}\\hfill\\begin{minipage}[t]{0.38\\textwidth}\\vspace{0pt}\\raggedleft\\large\n${contact.join('\\\\\n')}\n\\end{minipage}\\hspace*{0.45cm}`, '\\par\\vspace{6pt}'];
    for (const s of cv.sections || []) {
      if (s.cv === false) continue;
      const es = (s.entries || []).filter(e => showCv(s, e)); if (!es.length) continue;
      out.push(`\\cvsection{${mdTex(tx(s.title, l))}}`);
      if (s.kind === 'refs') { out.push(texRefs(es, l)); continue; }
      out.push('\\begin{cvbody}');
      out.push(es.map(e => s.kind === 'pubs' ? texPub(e, l) : texEntry(s, e, l)).join(s.sep ? '\n\\cvsep\n' : '\n\\cvgap\n'));
      out.push('\\end{cvbody}');
    }
    out.push('\\end{document}', '');
    return out.join('\n');
  }

  /* ---------- web (HTML) ---------- */
  const hEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  /** Markdown ligero → HTML, dejando pasar sub/sup/i/b/br, enlaces y entidades como &infin; */
  function mdHtml(s, me) {
    if (!s) return '';
    let o = hEsc(String(s).trim());
    o = o.replace(/&lt;(\/?)(sub|sup|i|b|em|strong|br)&gt;/g, '<$1$2>').replace(/&lt;a href=&quot;((?:#|https?:\/\/)[^&\s]+)&quot;&gt;(.*?)&lt;\/a&gt;/g, (_, u, t) => `<a href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${t}</a>`);
    o = o.replace(/&amp;(\w+|#\d+);/g, '&$1;');
    o = o.replace(/\[([^\]]+)\]\(((?:#|https?:\/\/)[^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${t}</a>`);
    o = o.replace(/\*\*(.+?)\*\*/g, me ? '<span class="me">$1</span>' : '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
    o = o.replace(/\$([^$]+)\$/g, (_, m) => m.replace(/\\mathrm\{([^}]*)\}/g, '$1').replace(/_\{?([^}\s]+)\}?/g, '<sub><i>$1</i></sub>').replace(/\\infty/g, '&infin;'));
    return o.replace(/ -- /g, ' &ndash; ');
  }
  const LABEL = /^\*\*[^*]{1,40}:\*\*\s*/;
  const SUP = /^\*\*(Supervisor|Supervisora|Supervisores|Supervisors|Tutor|Tutora|Director|Directora|Advisor)s?:\*\*/i;
  function webEntry(s, e, l, I) {
    const d = dateText(e, l, true); const date = d.main ? hEsc(d.main).replace('\u0001', ' &ndash; ') : '';
    const t = tx(e.webTitle, l) || tx(e.title, l);
    const place = tx(e.webSub, l) === '-' ? '' : (tx(e.webSub, l) || tx(e.sub, l));
    let paras = [];
    if (tx(e.webDesc, l)) paras = String(tx(e.webDesc, l)).split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
    else if (!e.webNoDesc) paras = String(tx(e.desc, l)).split('\n').map(x => x.trim()).filter(x => x && !SUP.test(x) && !/^[-•] /.test(x)).map(x => x.replace(LABEL, ''));
    const sup = tx(e.webSup, l);
    const r = [`${I}<div class="entry">`, `${I}    <div class="entry-head">`, `${I}        <span class="entry-title">${s.italicTitle ? '<i>' + mdHtml(t) + '</i>' : mdHtml(t)}</span>`];
    if (date) r.push(`${I}        <span class="entry-date">${date}</span>`);
    r.push(`${I}    </div>`);
    if (place) r.push(`${I}    <div class="entry-place">${mdHtml(place)}</div>`);
    for (const p of paras) r.push(`${I}    <p>${mdHtml(p)}</p>`);
    if (sup) r.push(`${I}    <p class="supervisor">${mdHtml(sup)}</p>`);
    r.push(`${I}</div>`);
    return r.join('\n');
  }
  function webPub(e, l, I) {
    const meta = tx(e.meta, l); const r = [`${I}<li>`, `${I}    ${mdHtml(tx(e.authors, l) || e.authors || '', true)},`, `${I}    <span class="pub-title">${mdHtml(tx(e.title, l))}</span>.`];
    if (meta) r.push(`${I}    <span class="pub-meta">${mdHtml(meta)}.</span>`);
    if (e.arxiv) r.push(`${I}    <a href="https://arxiv.org/abs/${hEsc(e.arxiv)}" target="_blank" rel="noopener noreferrer">arXiv:${hEsc(e.arxiv)}</a>`);
    if (tx(e.webDesc, l)) r.push(`${I}    <br>`, `${I}    <span class="pub-meta">${mdHtml(String(tx(e.webDesc, l)).replace(/\s*\n\s*/g, ' '))}</span>`);
    r.push(`${I}</li>`);
    return r.join('\n');
  }
  /** Devuelve { idSeccionWeb: html } con lo que va dentro de cada sección de la web */
  function webSections(cv, l) {
    const by = {}; let k = 0;
    (cv.sections || []).forEach((s, si) => (s.entries || []).forEach((e, ei) => {
      const target = e.web === undefined ? s.web : e.web; if (!target) return;
      (by[target] = by[target] || []).push({ s, e, key: [e.wo == null ? 100 : e.wo, si, s.webReverse ? -ei : ei, k++] });
    }));
    const out = {};
    for (const [target, xs] of Object.entries(by)) {
      xs.sort((a, b) => { for (let i = 0; i < 4; i++) if (a.key[i] !== b.key[i]) return a.key[i] - b.key[i]; return 0; });
      const pubs = xs.filter(x => x.s.kind === 'pubs'), rest = xs.filter(x => x.s.kind !== 'pubs');
      const parts = [];
      if (pubs.length) parts.push(`        <ol class="pubs" reversed>\n${pubs.map(x => webPub(x.e, l, '            ')).join('\n')}\n        </ol>`);
      if (rest.length) parts.push(rest.map(x => webEntry(x.s, x.e, l, '        ')).join('\n\n'));
      out[target] = parts.join('\n\n');
    }
    return out;
  }
  /** Sustituye el contenido de cada <section id="…"> (tras su <h2>) por lo generado */
  function applyWeb(html, secs) {
    let changed = [];
    for (const [id, inner] of Object.entries(secs)) {
      const re = new RegExp(`(<section id="${id}">\\s*<h2>[\\s\\S]*?</h2>)([\\s\\S]*?)(\\n\\s*</section>)`);
      if (!re.test(html)) continue;
      html = html.replace(re, (_, a, __, c) => `${a}\n${inner}${c}`); changed.push(id);
    }
    return { html, changed };
  }
  const API = { tex, webSections, applyWeb, mdTex, mdHtml, dateText };
  g.CVBuild = API;
})(typeof window !== 'undefined' ? window : globalThis);
