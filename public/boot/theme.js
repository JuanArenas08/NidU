/* Arranque (v25), antes de pintar:
   1. HTTPS: en el sitio publicado, si alguien entra por http:// se le pasa a https:// (GitHub Pages además lo fuerza
      con «Enforce HTTPS»).
   2. Política de seguridad de contenido (CSP): solo se ejecutan scripts de este mismo sitio, sin código en línea,
      sin plugins y sin enviar formularios a otros sitios. Se aplica en el sitio publicado (no en la vista previa).
   3. Host restringido: una copia en otro *.github.io se redirige al sitio oficial (NIDU_CONFIG.siteUrl).
   4. Antisecuestro de clics: el sitio publicado no se deja mostrar dentro de otra página (iframe).
   5. Tema claro u oscuro guardado, para no parpadear. */
(function () {
  var h = location.hostname, pub = /\.github\.io$/.test(h);
  if (pub && location.protocol === 'http:') { location.replace('https://' + location.host + location.pathname + location.search + location.hash); return; }
  var cfg = window.NIDU_CONFIG || {}, home;
  try { home = new URL(cfg.siteUrl); } catch (_) { home = null; }
  if (pub && home && h !== home.hostname) { location.replace(home.href + location.hash); return; }
  if (pub && window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (_) { document.documentElement.style.display = 'none'; } }
  if (pub) {
    var a = (window.NIDU_CONFIG && window.NIDU_CONFIG.analytics) || {};
    var extra = a.provider === 'ga4' ? ' https://www.googletagmanager.com https://*.google-analytics.com' : a.provider === 'goatcounter' ? ' https://gc.zgo.at https://*.goatcounter.com' : '';
    var sb = cfg.supabase && cfg.supabase.url ? ' ' + cfg.supabase.url + ' ' + cfg.supabase.url.replace(/^https/, 'wss') : '';
    var csp = "default-src 'self'; script-src 'self'" + extra + "; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
      + "font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://*.googleusercontent.com https://tile.openstreetmap.org" + extra + sb + "; connect-src 'self'" + extra + sb + "; "
      + "object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
    var m = document.createElement('meta'); m.httpEquiv = 'Content-Security-Policy'; m.content = csp;
    document.head.appendChild(m);
  }
  var e = document.documentElement; e.classList.add('js'); e.classList.add('ready');
  try { var t = localStorage.getItem('nidu-theme'); if (t !== 'dark' && t !== 'light') t = 'light'; e.setAttribute('data-theme', t); }
  catch (_) { e.setAttribute('data-theme', 'light'); }
})();
