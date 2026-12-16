/* v26.1 · Lupa del encabezado en pantallas medianas y pequeñas: abre y cierra el campo de búsqueda.
   Escribir sigue funcionando como siempre (public/js: data-chg="q" filtra y lleva a Explorar). */
let open = false;
const top = () => document.querySelector('.top');
function set(v, focus = true) {
  open = v;
  const t = top();
  if (!t) return;
  t.classList.toggle('ts-open', v);
  t.querySelector('.tsbtn')?.setAttribute('aria-expanded', String(v));
  if (v && focus) requestAnimationFrame(() => t.querySelector('.tsearch input')?.focus());
}
export function installHeaderSearch() {
  window.addEventListener('click', (e) => {
    if (e.target.closest?.('[data-act="tsOpen"]')) { e.preventDefault(); e.stopImmediatePropagation(); set(!open); return; }
    if (open && !e.target.closest?.('.tsearch')) set(false, false);
  }, true);
  window.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') { set(false, false); top()?.querySelector('.tsbtn')?.focus(); }
  });
  /* El encabezado se vuelve a dibujar al cambiar de pantalla o al escribir: se conserva abierto mientras se busca. */
  new MutationObserver(() => {
    const t = top();
    if (open && t && !t.classList.contains('ts-open')) {
      const typing = !!document.querySelector('.tsearch input')?.value;
      set(typing, typing);
    }
  }).observe(document.body, { childList: true, subtree: true });
}
