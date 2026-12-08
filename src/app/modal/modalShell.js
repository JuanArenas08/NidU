/* Ventanas emergentes (etapa 4): el contenido lo siguen armando las funciones de public/js, pero la
   caja ahora entra y sale con desenfoque de movimiento, la tecla Tab no se escapa de la ventana
   (foco atrapado) y al cerrar vuelve el foco al botón que la abrió. */
import './modal.css';

const OUT_MS = 190;

export function installModalShell() {
  const legacyModal = window.modal;
  const legacyClose = window.closeModal;
  const ov = document.getElementById('ov');
  const box = document.getElementById('modal');
  if (!legacyModal || !legacyClose || !ov || !box) return;
  let timer = 0;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.modal = (html, wide) => {
    if (timer) { clearTimeout(timer); timer = 0; ov.classList.remove('closing'); }
    legacyModal(html, wide);
    box.classList.remove('enter');
    void box.offsetWidth; /* reinicia la animación de entrada aunque ya estuviera abierta */
    box.classList.add('enter');
  };

  window.closeModal = () => {
    if (!ov.classList.contains('on') || timer) return;
    if (reduce()) { legacyClose(); return; }
    ov.classList.add('closing');
    timer = setTimeout(() => { timer = 0; ov.classList.remove('closing'); legacyClose(); }, OUT_MS);
  };

  /* Foco atrapado dentro de la ventana mientras está abierta. */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !ov.classList.contains('on')) return;
    const els = [...box.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!els.length) { e.preventDefault(); box.focus(); return; }
    const first = els[0];
    const last = els[els.length - 1];
    const inside = box.contains(document.activeElement);
    if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
  });
}
