/* Comparar arriendos (v26.2). Reemplaza cmpModal de public/js/ui.js.
   - Arriba, un resumen con el ganador de lo que más importa (precio, cercanía, opiniones, seguridad).
   - Tabla con la primera columna fija al desplazarse de lado; cada arriendo se quita con su «×».
     Un solo desplazamiento vertical (el del modal): antes había dos y la rueda del mouse no bajaba el modal.
   - Lo principal a la vista; lo secundario (zona, área, baño, servicios…) dentro de «Más detalles».
   - En celular: tarjetas que se deslizan de lado, una por arriendo, en vez de una tabla ancha.
   - «Lo mejor» se marca con color Y con un ícono de visto (no solo con color). */
/* global S, L, fair, zfair, cost, km, how, safety, rating, stars, SVC, agentOf, thumb, esc, ic, modal, mhead, closeModal, toast */
import './compare.css';

const MAIN = [
  { n: 'Precio', v: (l) => l.price, dir: 'min', f: (l) => `<b>$${l.price}</b>/mes` },
  { n: 'Para tu bolsillo', f: (l) => { const x = fair(l.price); return `<span class="badge ${x.k}">${x.s}</span>`; } },
  { n: 'Costo real', v: (l) => cost(l).tot, dir: 'min', f: (l) => `$${cost(l).tot}/mes`, hint: 'Arriendo + servicios + bus' },
  { n: 'Distancia', v: (l) => km(l), dir: 'min', f: (l) => `${km(l)} km · ${how(km(l))}` },
  { n: 'Seguridad (est.)', v: (l) => safety(l.zone).s, dir: 'max', f: (l) => { const s = safety(l.zone); return `<span class="sbadge ${s.k}">${s.s.toFixed(1)} · ${s.lab}</span>`; } },
  { n: 'Opiniones', v: (l) => rating(l)?.avg || 0, dir: 'max', f: (l) => { const r = rating(l); return r ? `${stars(r.avg)} ${r.avg} <small>(${r.n})</small>` : '<small>Sin opiniones</small>'; } },
];
const MORE = [
  { n: 'Para la zona', f: (l) => { const z = zfair(l.price, l.zone); return `<span class="badge ${z.k}">${z.s.replace(' de la zona', '')}</span>`; } },
  { n: 'Área', v: (l) => l.m2, dir: 'max', f: (l) => `${l.m2} m²` },
  { n: 'Baño', f: (l) => esc(l.bath) },
  { n: 'Servicios', v: (l) => l.sv.length, dir: 'max', f: (l) => l.sv.map((s) => SVC[s][0]).join(', ') },
  { n: 'Fotos revisadas (ejemplo)', v: (l) => (l.vph ? 1 : 0), dir: 'max', f: (l) => (l.vph ? 'Sí' : 'No') },
  { n: 'Agente', f: (l) => { const a = agentOf(l); return `${esc(a.n)}${a.v ? ` <span class="cmp-ver" title="Identidad revisada">${ic('i-shield', 'xs')}</span>` : ''}`; } },
];

/* true en la(s) celda(s) ganadoras de una fila; nada si todas empatan */
function winners(row, ls) {
  if (!row.v) return ls.map(() => false);
  const vals = ls.map(row.v);
  const b = row.dir === 'min' ? Math.min(...vals) : Math.max(...vals);
  return vals.every((x) => x === b) ? ls.map(() => false) : vals.map((x) => x === b);
}
const short = (t) => (t.length > 26 ? `${t.slice(0, 24).trim()}…` : t);

function summary(ls) {
  const picks = [
    ['i-tag', 'Más barato', MAIN[0]], ['i-bus', 'Más cerca', MAIN[3]], ['i-star', 'Mejor valorado', MAIN[5]], ['i-shield', 'Más seguro', MAIN[4]],
  ].map(([icon, label, row]) => {
    const w = winners(row, ls);
    const i = w.indexOf(true);
    return i >= 0 && w.filter(Boolean).length === 1 ? { icon, label, l: ls[i] } : null;
  }).filter(Boolean);
  if (!picks.length) return '';
  return `<ul class="cmp-sum" aria-label="Resumen">${picks.map((p) => `<li><span class="cmp-sum-ic">${ic(p.icon, 'sm')}</span><span><small>${p.label}</small><b>${esc(short(p.l.t))}</b></span></li>`).join('')}</ul>`;
}

const cell = (row, l, best) => `<td class="${best ? 'best' : ''}">${row.f(l)}${best ? `<span class="cmp-best" aria-label="Lo mejor de esta fila">${ic('i-check', 'xs')}</span>` : ''}</td>`;
const rowHTML = (row, ls) => { const w = winners(row, ls); return `<tr><th scope="row">${row.n}${row.hint ? `<small>${row.hint}</small>` : ''}</th>${ls.map((l, i) => cell(row, l, w[i])).join('')}</tr>`; };

function table(ls) {
  return `<div class="cmp-scroll"><table class="cmp-tbl">
    <thead><tr><td class="cmp-corner"></td>${ls.map((l) => `<th scope="col"><div class="cmp-head">
      <button type="button" class="cmp-x" data-act="cmp" data-id="${l.id}" aria-label="Quitar ${esc(l.t)} de la comparación">${ic('i-x', 'xs')}</button>
      <div class="cmp-th">${thumb(l)}</div><b>${esc(l.t)}</b><small>${esc(l.zone)}</small>
      <button type="button" class="btn pri sm" data-act="openL" data-id="${l.id}">Ver arriendo</button></div></th>`).join('')}</tr></thead>
    <tbody>${MAIN.map((r) => rowHTML(r, ls)).join('')}</tbody>
    <tbody class="cmp-more-body" hidden>${MORE.map((r) => rowHTML(r, ls)).join('')}</tbody>
  </table></div>`;
}

function cards(ls) {
  const all = [...MAIN, ...MORE];
  const w = all.map((r) => winners(r, ls));
  return `<div class="cmp-cards" role="list">${ls.map((l, i) => `<article class="cmp-card" role="listitem" aria-label="${esc(l.t)}">
    <button type="button" class="cmp-x" data-act="cmp" data-id="${l.id}" aria-label="Quitar ${esc(l.t)} de la comparación">${ic('i-x', 'xs')}</button>
    <div class="cmp-th">${thumb(l)}</div><b class="cmp-ct">${esc(l.t)}</b><small>${esc(l.zone)}</small>
    <dl>${all.map((r, j) => `<div class="${w[j][i] ? 'best' : ''}${j >= MAIN.length ? ' cmp-more-row' : ''}" ${j >= MAIN.length ? 'hidden' : ''}><dt>${r.n}</dt><dd>${r.f(l)}${w[j][i] ? `<span class="cmp-best" aria-label="Lo mejor">${ic('i-check', 'xs')}</span>` : ''}</dd></div>`).join('')}</dl>
    <button type="button" class="btn pri sm block" data-act="openL" data-id="${l.id}">Ver arriendo</button>
  </article>`).join('')}</div><p class="cmp-swipe">Desliza para ver los ${ls.length} arriendos</p>`;
}

export function compareModal() {
  const ls = [...S.cmp].map((id) => L.find((l) => l.id === id)).filter(Boolean);
  if (ls.length < 2) { closeModal(); if (ls.length) toast('Elige al menos 2 arriendos para comparar'); return; }
  const mobile = matchMedia('(max-width: 640px)').matches;
  modal(`${mhead(`Comparar ${ls.length} arriendos`)}<div class="mb cmpx" data-lenis-prevent>
    ${summary(ls)}
    ${mobile ? cards(ls) : table(ls)}
    <button type="button" class="cmp-more" aria-expanded="false">${ic('i-chev', 'xs')}<span>Más detalles</span></button>
    <p class="cmp-note">${ic('i-check', 'xs')} marca lo mejor de cada fila.</p>
  </div>`, true);
  const m = document.getElementById('modal');
  m.querySelector('.cmp-more').addEventListener('click', (e) => {
    const b = e.currentTarget; const on = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(on)); b.querySelector('span').textContent = on ? 'Menos detalles' : 'Más detalles';
    m.querySelectorAll('.cmp-more-body, .cmp-more-row').forEach((x) => { x.hidden = !on; });
    /* Llevar la vista a lo que se acaba de abrir (antes quedaba fuera de la vista y parecía que no pasaba nada) */
    if (on) requestAnimationFrame(() => m.querySelector('.cmp-more-body tr, .cmp-more-row:not([hidden])')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }));
  });
}

export function installCompare() {
  window.cmpModal = compareModal;
}
