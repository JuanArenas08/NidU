/* Skeleton de arranque (v24): dibuja una vista previa con la forma de la pantalla que se va a abrir
   (según el #hash) mientras descarga la app. src/app/main.jsx agrega html.app-ready y se desvanece. */
(function () {
  var v = (location.hash || '#inicio').slice(1).split('?')[0] || 'inicio';
  var s = function (w, h, cls) { return '<div class="bs-sk ' + (cls ? cls.split(' ').map(function (c) { return 'bs-' + c; }).join(' ') : '') + '" style="width:' + w + ';height:' + h + 'px"></div>'; };
  var bar = function (extra) { return '<div class="bs-bar">' + s('40px', 40, '') + s('90px', 22, '') + (extra || '') + '<div class="bs-sp"></div>' + s('40px', 40, '') + s('40px', 40, 'c') + '</div>'; };
  var lines = function (n, w) { var o = ''; for (var i = 0; i < n; i++) o += s(i === n - 1 ? '60%' : (w || '100%'), 12, 'r'); return '<div class="bs-g" style="gap:10px">' + o + '</div>'; };
  var card = function (inner, st) { return '<div class="bs-card" style="' + (st || '') + '">' + inner + '</div>'; };
  var listItem = function () { return card('<div class="bs-row">' + s('96px', 80, '') + '<div class="bs-g" style="flex:1;gap:8px">' + s('70%', 16, 'r') + s('45%', 12, 'r') + s('30%', 20, 'r') + '</div></div>'); };
  var h = '';
  if (v === 'inicio' || v === 'como' || v === 'beneficios' || v === 'agentes' || v === 'cierre') {
    h = '<div class="bs-bar">' + s('120px', 30, '') + '<div class="bs-row bs-hide-m" style="margin-left:24px">' + s('90px', 12, 'r') + s('80px', 12, 'r') + s('90px', 12, 'r') + '</div><div class="bs-sp"></div>' + s('110px', 40, 'r') + '</div>'
      + '<div class="bs-wrap"><div class="bs-two bs-even" style="align-items:center;min-height:70vh"><div class="bs-g" style="gap:16px">' + s('75%', 44, '') + s('60%', 44, '') + s('50%', 40, 'r') + lines(2, '90%') + '<div class="bs-row" style="margin-top:8px">' + s('180px', 50, 'r') + s('210px', 50, 'r') + '</div></div>'
      + s('100%', 420, '') + '</div></div>';
  } else if (v === 'explorar') {
    h = bar('<div class="bs-hide-m" style="flex:1;max-width:520px;margin-left:16px">' + s('100%', 40, 'r') + '</div>')
      + '<div class="bs-two" style="grid-template-columns:1fr"><div>' + s('100%', 300, '') + '</div></div><div class="bs-wrap bs-g">' + s('55%', 28, '') + '<div class="bs-row">' + s('100px', 40, 'r') + s('160px', 40, 'r') + s('120px', 40, 'r') + '</div>' + listItem() + listItem() + listItem() + '</div>';
  } else if (v === 'arriendo') {
    h = bar() + '<div class="bs-wrap bs-g">' + '<div class="bs-gal">' + s('100%', 260, '') + s('100%', 260, 'hide-m') + s('100%', 260, 'hide-m') + '</div>'
      + '<div class="bs-two"><div class="bs-g">' + s('40%', 14, 'r') + s('70%', 34, '') + s('55%', 14, 'r') + '<div class="bs-row">' + s('calc(25% - 9px)', 76, '') + s('calc(25% - 9px)', 76, '') + s('calc(25% - 9px)', 76, '') + s('calc(25% - 9px)', 76, '') + '</div>' + card(lines(3)) + '</div>'
      + card('<div class="bs-g">' + s('45%', 40, '') + s('100%', 90, '') + s('100%', 90, '') + s('100%', 48, 'r') + s('100%', 48, 'r') + '</div>') + '</div></div>';
  } else if (v === 'registro' || v === 'ingresar') {
    h = '<div class="bs-two bs-even" style="min-height:100vh"><div class="bs-hide-m" style="padding:48px">' + s('120px', 30, '') + '<div class="bs-g" style="margin-top:120px;gap:14px">' + s('70%', 40, '') + s('55%', 40, '') + lines(3, '80%') + '</div></div>'
      + '<div style="padding:48px 20px;max-width:460px;margin:0 auto;width:100%" class="bs-g">' + s('100%', 50, 'r') + s('80%', 32, '') + lines(2) + s('100%', 70, '') + s('100%', 70, '') + s('100%', 70, '') + s('100%', 70, '') + '</div></div>';
  } else if (v === 'agente' || v === 'publicar') {
    h = bar() + '<div class="bs-two bs-side" style="max-width:1240px;margin:0 auto;padding:24px 16px"><div class="bs-g bs-hide-m">' + s('100%', 44, 'r') + s('100%', 44, 'r') + s('100%', 44, 'r') + s('100%', 44, 'r') + '</div><div class="bs-g">'
      + s('35%', 14, 'r') + s('55%', 34, '') + '<div class="bs-row">' + s('calc(25% - 9px)', 96, '') + s('calc(25% - 9px)', 96, '') + s('calc(25% - 9px)', 96, '') + s('calc(25% - 9px)', 96, '') + '</div>' + card(lines(4)) + card(lines(3)) + '</div></div>';
  } else if (v === 'privacidad' || v === 'terminos' || v === 'creditos' || v === 'nosotros') {
    h = bar() + '<div class="bs-wrap" style="max-width:860px"><div class="bs-g">' + s('30%', 14, 'r') + s('70%', 40, '') + lines(2) + s('100%', 180, '') + s('100%', 56, '') + s('100%', 56, '') + s('100%', 56, '') + '</div></div>';
  } else {
    h = bar() + '<div class="bs-wrap bs-g">' + card('<div class="bs-row">' + s('84px', 84, '') + '<div class="bs-g" style="flex:1">' + s('45%', 28, '') + s('30%', 14, 'r') + '</div></div>')
      + '<div class="bs-row">' + s('calc(25% - 9px)', 86, '') + s('calc(25% - 9px)', 86, '') + s('calc(25% - 9px)', 86, '') + s('calc(25% - 9px)', 86, '') + '</div><div class="bs-two">' + card(lines(5)) + card(lines(4)) + '</div></div>';
  }
  var el = document.createElement('div');
  el.id = 'bootSkel';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = h;
  document.body.prepend(el);
  /* Por si algo falla al cargar la app, nunca se queda tapando la página. */
  setTimeout(function () { document.documentElement.classList.add('app-ready'); }, 15000);
})();
