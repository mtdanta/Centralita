// Pinta el aspecto antes de que cargue la app (sin destello): modo, estilo, color, letra, tamaño, esquinas y tarjetas
try {
  const ls = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const L = ls('centralita.look') || ls('centralita.theme') || ((ls('centralita.v1') || {}).settings) || {};
  const r = document.documentElement; const h = new Date().getHours();
  const m = L.theme === 'hora' ? (h >= 8 && h < 20 ? 'light' : 'dark') : (L.theme === 'auto' || !L.theme) ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : L.theme;
  r.dataset.theme = m; const p = m === 'dark' ? L.pDark : L.pLight; if (p) r.dataset.palette = p;
  if (L.accent) r.style.setProperty('--accent', L.accent);
  for (const k of ['density', 'font', 'size', 'shape', 'cards']) if (L[k]) r.dataset[k] = L[k];
} catch (e) { /* nada */ }
