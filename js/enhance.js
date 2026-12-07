/* NidU · mejoras de la landing: tema, revelado al hacer scroll y contadores.
   Todo es mejora progresiva: si este archivo no corre, la página sigue usable. */
(function () {
  'use strict';
  var root = document.documentElement;

  /* ---------- Tema claro / oscuro ---------- */
  function syncLogos() {
    var dark = root.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('.brand img.i').forEach(function (im) { im.src = dark ? 'resources/icon-w.png' : 'resources/icon.png'; });
    document.querySelectorAll('.brand img.w').forEach(function (im) { im.src = dark ? 'resources/word-w.png' : 'resources/word.png'; });
  }
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0A1326' : '#F4F7FC');
    try { localStorage.setItem('nidu-theme', t); } catch (e) {}
    syncLogos();
  }
  window.toggleTheme = function () {
    var cur = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  };

  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Contadores ---------- */
  function fmt(n, sep) {
    if (!sep) return String(n);
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    var sep = el.dataset.sep || '';
    var pre = el.dataset.prefix || '';
    var suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + fmt(target, sep) + suf; return; }
    var dur = 1100, t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = pre + fmt(Math.round(e * target), sep) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Revelado + disparo de contadores ---------- */
  function run() {
    if (!hasIO) {
      // Sin soporte: mostrar todo y fijar contadores en su valor final.
      document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('rv-in'); });
      document.querySelectorAll('[data-count]').forEach(function (el) {
        el.textContent = (el.dataset.prefix || '') + fmt(parseInt(el.dataset.count, 10) || 0, el.dataset.sep || '') + (el.dataset.suffix || '');
      });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var d = parseInt(el.dataset.reveal, 10) || 0;
        setTimeout(function () { el.classList.add('rv-in'); }, reduce ? 0 : d);
        if ('countGroup' in el.dataset) {
          el.querySelectorAll('[data-count]').forEach(countUp);
        } else if ('count' in el.dataset) {
          countUp(el);
        }
        io.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
    // contadores que no están dentro de un [data-reveal]
    document.querySelectorAll('[data-count-group]:not([data-reveal])').forEach(function (el) { io.observe(el); });
  }

  /* ---------- Accesibilidad: roles, nombres y etiquetas que las vistas generadas en JS no traen ---------- */
  var ACT_LABEL = { close: 'Cerrar', closePop: 'Cerrar ventana emergente', fav: 'Guardar en favoritos', cmp: 'Agregar a comparar', call: 'Ver teléfono del agente', bell: 'Notificaciones', menu: 'Menú de usuario', theme: 'Cambiar tema', pin: 'Ver arriendo' };
  var uid = 0, pending = false;
  function fixA11y() {
    pending = false;
    // 1) elementos con data-act que no son controles nativos: que se puedan enfocar y activar con teclado
    document.querySelectorAll('[data-act]').forEach(function (el) {
      var t = el.tagName;
      if (t === 'BUTTON' || t === 'A' || t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA' || t === 'LABEL') return;
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (el.classList.contains('pin') && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Ver arriendo de ' + (el.textContent || '').trim() + ' al mes');
    });
    // 2) botones solo con icono: darles nombre accesible
    document.querySelectorAll('button, a[href]').forEach(function (b) {
      if (b.hasAttribute('aria-label') || b.hasAttribute('aria-labelledby')) return;
      if ((b.textContent || '').trim()) return;
      var n = b.getAttribute('title') || ACT_LABEL[b.dataset.act] || '';
      if (n) b.setAttribute('aria-label', n);
    });
    // 3) etiquetas de formulario asociadas a su campo
    document.querySelectorAll('.fld > label:not([for])').forEach(function (lb) {
      var c = lb.parentNode.querySelector('input:not([type=hidden]), select, textarea');
      if (!c) return;
      if (!c.id) c.id = 'f-' + (++uid);
      lb.setAttribute('for', c.id);
    });
    // 4) imágenes sin alt: decorativas por defecto
    document.querySelectorAll('img:not([alt])').forEach(function (im) { im.setAttribute('alt', ''); });
    // 5) interruptores
    document.querySelectorAll('button.sw').forEach(function (b) { b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', b.classList.contains('on') ? 'true' : 'false'); });
    // 6) logotipos según el tema (también en las vistas legales)
    syncLogos();
  }
  function scheduleFix() { if (pending) return; pending = true; requestAnimationFrame(fixA11y); }
  function startA11y() {
    fixA11y();
    if ('MutationObserver' in window) new MutationObserver(scheduleFix).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    var hn = document.querySelector('.hero .nest');
    if (hn) hn.classList.add('anim');
    syncLogos();
    // La barra superior de la app se re-genera al navegar: re-sincronizar sus logos.
    var top = document.getElementById('appTop');
    if (top && 'MutationObserver' in window) {
      new MutationObserver(syncLogos).observe(top, { childList: true });
    }
    startA11y();
    run();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
