/* Centralita — Markdown sencillo con LaTeX (KaTeX) */
(function (g) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Protege las fórmulas para que el formato no las toque
  function protectMath(src) {
    const math = [];
    const put = s => { math.push(s); return '\u0000' + (math.length - 1) + '\u0000'; };
    src = src.replace(/\$\$([\s\S]+?)\$\$/g, m => put(m)).replace(/(^|[^\\$])\$([^\s$](?:[^$\n]*?[^\s$])?)\$/g, (m, a, b) => a + put('$' + b + '$'));
    return { src, math };
  }
  function inline(s) {
    // los enlaces se apartan con marcadores para que el autoenlazado no vuelva a tocar el HTML ya generado
    const links = []; const keep = h => { links.push(h); return '\u0001' + (links.length - 1) + '\u0001'; };
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (m, t, u) => keep(`<a href="${u}" target="_blank" rel="noopener">${t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/~~([^~]+)~~/g, '<del>$1</del>')}</a>`))
      .replace(/(^|[\s(])(https?:\/\/[^\s<)\u0001]+)/g, (m, a, u) => a + keep(`<a href="${u}" target="_blank" rel="noopener">${u}</a>`));
    return s
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
      .replace(/~~([^~]+)~~/g, '<del>$1</del>')
      .replace(/\u0001(\d+)\u0001/g, (m, i) => links[+i]);
  }
  /** Devuelve HTML seguro. lineAttr(i) permite hacer clicables las casillas. */
  function render(text, opts = {}) {
    const { src, math } = protectMath(String(text || ''));
    const lines = esc(src).split('\n');
    let html = '', list = null, cb = 0;
    const close = () => { if (list) { html += `</${list}>`; list = null; } };
    lines.forEach((ln, i) => {
      let m;
      if ((m = ln.match(/^(#{1,3})\s+(.*)$/))) { close(); const n = m[1].length + 2; html += `<h${n} class="md-h">${inline(m[2])}</h${n}>`; }
      else if ((m = ln.match(/^\s*[-*]\s+\[( |x|X)\]\s+(.*)$/))) {
        if (list !== 'ul') { close(); html += '<ul class="md-check">'; list = 'ul'; }
        const on = m[1] !== ' ';
        html += `<li><label><input type="checkbox" ${on ? 'checked' : ''} ${opts.checkAttr ? opts.checkAttr(cb++) : 'disabled'}><span${on ? ' class="md-done"' : ''}>${inline(m[2])}</span></label></li>`;
      }
      else if ((m = ln.match(/^\s*[-*]\s+(.*)$/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
      else if ((m = ln.match(/^\s*\d+[.)]\s+(.*)$/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
      else if ((m = ln.match(/^&gt;\s?(.*)$/))) { close(); html += `<blockquote>${inline(m[1])}</blockquote>`; }
      else if (!ln.trim()) { close(); html += '<div class="md-gap"></div>'; }
      else { close(); html += `<p>${inline(ln)}</p>`; }
    });
    close();
    return html.replace(/\u0000(\d+)\u0000/g, (m, k) => `<span class="md-math">${esc(math[+k])}</span>`);
  }
  /** Una sola línea: negrita, cursiva, código y fórmulas (para títulos) */
  function renderInline(text) {
    const { src, math } = protectMath(String(text || ''));
    return inline(esc(src)).replace(/<a [^>]*>([^<]*)<\/a>/g, '$1').replace(/\u0000(\d+)\u0000/g, (m, k) => `<span class="md-math">${esc(math[+k])}</span>`);
  }
  const hasMath = t => /\$[^$\s]/.test(String(t || ''));

  // Carga KaTeX solo cuando hace falta
  let katexP = null;
  function loadKatex() {
    if (katexP) return katexP;
    katexP = new Promise((res, rej) => {
      const base = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'katex.min.css'; css.integrity = 'sha384-nB0miv6/jRmo5UMMR1wu3Gz6NLsoTkbqJghGIsx//Rlm+ZU03BU6SQNC66uf4l5+'; css.crossOrigin = 'anonymous'; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = base + 'katex.min.js'; s.integrity = 'sha384-7zkQWkzuo3B5mTepMUcHkMB5jZaolc2xDwL6VFqjFALcbeS9Ggm/Yr2r3Dy4lfFg'; s.crossOrigin = 'anonymous'; s.onload = () => res(window.katex); s.onerror = rej; document.head.appendChild(s);
    }).catch(() => { katexP = null; return null; });
    return katexP;
  }
  /** Renderiza las fórmulas dentro de un elemento */
  async function typeset(root) {
    const spans = [...(root || document).querySelectorAll('.md-math:not([data-done])')];
    if (!spans.length) return;
    const k = await loadKatex(); if (!k) return;
    for (const sp of spans) {
      const raw = sp.textContent; const display = raw.startsWith('$$');
      const tex = display ? raw.slice(2, -2) : raw.slice(1, -1);
      try { k.render(tex, sp, { displayMode: display, throwOnError: false }); sp.dataset.done = '1'; } catch (e) { /* deja el texto */ }
    }
  }
  g.CentralitaMD = { render, inline: renderInline, typeset, hasMath };
})(window);
