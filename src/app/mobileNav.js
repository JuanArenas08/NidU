/* Menú de la portada en celular y tablet: los enlaces del menú superior y «Iniciar sesión» se
   ocultan en pantallas angostas, así que un botón de menú los muestra en un panel desplegable. */
export function installLandingMenu() {
  const btn = document.querySelector('.lmenu-btn');
  const panel = document.getElementById('lmenu');
  if (!btn || !panel) return;
  const set = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    btn.classList.toggle('on', open);
    if (open) panel.querySelector('a, button')?.focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => set(panel.hidden));
  panel.addEventListener('click', (e) => { if (e.target.closest('a, button')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); set(false); btn.focus(); } }, true);
  document.addEventListener('click', (e) => { if (!panel.hidden && !e.target.closest('.lnav')) set(false); });
  addEventListener('hashchange', () => set(false));
  matchMedia('(min-width: 1001px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}
