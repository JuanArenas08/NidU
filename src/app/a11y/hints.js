/* Indicador de mayúsculas en contraseñas y ayuda breve en los botones de solo icono */
const NAMES = [[/enlace|compartir/i, 'Copiar enlace'], [/favorit|guardar/i, 'Favorito'], [/compar/i, 'Comparar']];
const tip = (e) => {
  const b = e.target.closest?.('button[aria-label], a[aria-label]');
  if (!b || b.title || b.textContent.trim()) return;
  const l = b.getAttribute('aria-label');
  b.title = (NAMES.find(([r]) => r.test(l)) || [0, l])[1];
};
const caps = (e) => {
  const i = document.activeElement;
  if (!e.getModifierState || !i?.matches?.('input[type="password"], input[data-pw]')) return;
  i.dataset.pw = '1';
  let m = i.parentElement.querySelector(':scope > .caps');
  if (!m) {
    m = document.createElement('span');
    m.className = 'caps'; m.textContent = '⇪'; m.title = 'Mayúsculas activadas';
    m.setAttribute('role', 'img'); m.setAttribute('aria-label', m.title);
    i.parentElement.style.position ||= 'relative';
    i.after(m);
  }
  m.style.top = `${i.offsetTop + i.offsetHeight / 2}px`;
  m.hidden = !e.getModifierState('CapsLock');
};
document.addEventListener('pointerover', tip);
document.addEventListener('focusin', tip);
['keydown', 'keyup', 'mousedown'].forEach((t) => document.addEventListener(t, caps));
