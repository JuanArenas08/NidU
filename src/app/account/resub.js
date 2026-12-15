/* Reactivar la suscripción del agente (v20), al estilo de Netflix: no basta un clic.
   Paso 1: resumen del plan, elegir el método de pago registrado o uno nuevo, y aceptar la renovación.
   Paso 2 (solo si es nuevo): datos de la tarjeta. Paso final: resumen y deslizar para pagar (Slide Commit de React Bits).
   Reemplaza window.reSubModal de public/js/ui.js; el formato de la tarjeta lo pone src/app/forms/card.js. */
import { stripeOn, checkout } from '../cloud/extras.js';
/* global S, PLAN_PRICE, PLAN_FREE_DAYS, inDays, fmtDate, modal, mhead, closeModal, ic, esc, store, renderAgent, toast, vfld */

const pmLabel = (pm) => `${esc(pm.brand)} terminada en ${esc(pm.last4)}`;

function stepOne(sel = S.payMethod ? 'saved' : 'new') {
  const rd = fmtDate(inDays(PLAN_FREE_DAYS));
  const pm = S.payMethod;
  const opt = (k, title, sub, icon) => `<label class="rs-opt ${sel === k ? 'on' : ''}">
      <input type="radio" name="rsPm" value="${k}" ${sel === k ? 'checked' : ''}>
      <span class="rs-ic">${ic(icon, 'sm')}</span><span class="rs-t"><b>${title}</b><small>${sub}</small></span><span class="rs-dot" aria-hidden="true"></span></label>`;
  modal(`${mhead('Reactivar tu Plan Agente')}<div class="mb rs">
    <div class="paysum"><div><b>Plan Agente</b><small>Arriendos ilimitados · perfil de agente</small></div><div class="pk">$${PLAN_PRICE}<small>/mes</small></div></div>
    <fieldset class="rs-pm"><legend>¿Con qué quieres pagar?</legend>
      ${pm ? opt('saved', pmLabel(pm), `Registrada${pm.exp ? ` · vence ${esc(pm.exp)}` : ''}${pm.demo ? ' · de ejemplo' : ''}`, 'i-lock') : ''}
      ${opt('new', 'Agregar un método de pago nuevo', 'Tarjeta de crédito o débito', 'i-plus')}
    </fieldset>
    <div class="consent" id="rsBox"><label class="chk"><input type="checkbox" id="rsAuto" aria-describedby="rsAutoErr" aria-required="true"><span>Entiendo que mi suscripción se renovará automáticamente por <b>$${PLAN_PRICE}.00 al mes</b> desde el ${rd} y que puedo cancelarla en cualquier momento.</span></label><div class="cerr" id="rsAutoErr" role="alert">Marca esta casilla para continuar.</div></div>
    <p class="mini">Prototipo: no se cobra nada de verdad.</p>
  </div><div class="mf"><button class="btn sec" data-act="close">Ahora no</button><button class="btn pri" id="rsGo">Continuar</button></div>`);
  const mo = document.getElementById('modal');
  mo.querySelectorAll('input[name=rsPm]').forEach((r) => r.addEventListener('change', () => {
    mo.querySelectorAll('.rs-opt').forEach((o) => o.classList.toggle('on', o.contains(r) && r.checked));
  }));
  document.getElementById('rsAuto').addEventListener('change', (e) => document.getElementById('rsBox').classList.toggle('e', !e.target.checked));
  document.getElementById('rsGo').addEventListener('click', () => {
    const auto = document.getElementById('rsAuto');
    if (!auto.checked) { document.getElementById('rsBox').classList.add('e'); toast('Marca la casilla de renovación automática para continuar'); auto.focus(); return; }
    const choice = mo.querySelector('input[name=rsPm]:checked')?.value || 'new';
    if (choice === 'saved') confirmPay(S.payMethod);
    else stepTwo();
  });
}

function stepTwo() {
  modal(`${mhead('Nuevo método de pago')}<form class="mb rs" id="rsForm" novalidate>
    <div class="fld"><label for="rsNum">Número de tarjeta</label><input class="inp" id="rsNum" data-card="num" type="text" inputmode="numeric" autocomplete="cc-number" maxlength="19" placeholder="4242 4242 4242 4242"><div class="errtxt">Escribe los 16 dígitos de la tarjeta.</div></div>
    <div class="row2"><div class="fld"><label for="rsExp">Vencimiento</label><input class="inp" id="rsExp" data-card="exp" type="text" inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM/AA"><div class="errtxt">Fecha MM/AA que no esté vencida.</div></div>
    <div class="fld"><label for="rsCvv">CVV</label><input class="inp" id="rsCvv" data-card="cvv" type="text" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="123"><div class="errtxt">3 o 4 dígitos.</div></div></div>
    <div class="fld"><label for="rsName">Nombre en la tarjeta</label><input class="inp" id="rsName" data-card="name" type="text" autocomplete="cc-name" autocapitalize="characters" spellcheck="false" placeholder="COMO APARECE EN LA TARJETA"><div class="errtxt">Escribe el nombre y apellido.</div></div>
    <div class="scam">${ic('i-shield', 'sm')}<div><b>No ingreses datos reales.</b> Cualquier número de 16 dígitos sirve para la demostración. Solo se recuerdan la marca y los últimos 4 dígitos.</div></div>
    <button type="submit" hidden></button>
  </form><div class="mf"><button class="btn sec" id="rsBack">Volver</button><button class="btn pri" id="rsPay">Continuar</button></div>`);
  const C = window.NiduCard;
  const submit = (e) => {
    e?.preventDefault();
    const chk = { '#rsNum': C.validNumber, '#rsExp': C.validExpiry, '#rsCvv': C.validCvv, '#rsName': C.validName };
    const ok = Object.entries(chk).map(([id, fn]) => vfld(id, fn(document.querySelector(id).value))).every(Boolean);
    if (!ok) { toast('Revisa los datos de la tarjeta marcados'); return; }
    const n = document.getElementById('rsNum').value.replace(/\D/g, '');
    confirmPay({ brand: C.brandOf(n) || 'Tarjeta', last4: n.slice(-4), exp: document.getElementById('rsExp').value, kind: 'credito' });
  };
  document.getElementById('rsForm').addEventListener('submit', submit);
  document.getElementById('rsPay').addEventListener('click', submit);
  document.getElementById('rsBack').addEventListener('click', () => stepOne('new'));
  document.getElementById('rsNum').focus();
}

/* Resumen y Slide Commit: el plan se reactiva solo al deslizar hasta el final. */
function confirmPay(pm) {
  const rd = fmtDate(inDays(PLAN_FREE_DAYS));
  modal(`${mhead('Confirma tu suscripción')}<div class="mb rs">
    <div class="tenant"><div class="tgrid"><div><small>Plan</small><b>Plan Agente</b></div><div><small>Precio</small><b>$${PLAN_PRICE}.00 al mes</b></div>
    <div><small>Primer cobro</small><b>${stripeOn() ? 'Hoy' : rd}</b></div><div><small>Método de pago</small><b>${stripeOn() ? 'Tarjeta, en la página segura de Stripe' : `${esc(pm.brand)} •••• ${esc(pm.last4)}`}</b></div></div></div>
    ${stripeOn() ? `<button type="button" class="btn pri rs-stripe" id="rsStripe">Pagar $${PLAN_PRICE}.00 con Stripe</button>
    <p class="mini">Modo prueba de Stripe: usa la tarjeta 4242 4242 4242 4242, cualquier fecha futura y cualquier CVC. No se cobra dinero real.</p>`
    : `<div class="rs-slide"><div data-island="slide" data-act-target="rsCommit" data-label="Desliza para reactivar" data-done="Plan reactivado"></div><button type="button" hidden tabindex="-1" data-act="rsCommit" id="rsCommit">Reactivar</button></div>
    <p class="mini">Prototipo: no se cobra nada de verdad.</p>`}
  </div><div class="mf"><button class="btn ghost" id="rsBack2">Volver</button></div>`);
  document.getElementById('rsBack2').addEventListener('click', () => (stripeOn() ? closeModal() : stepOne(pm === S.payMethod ? 'saved' : 'new')));
  document.getElementById('rsCommit')?.addEventListener('click', () => activate(pm));
  document.getElementById('rsStripe')?.addEventListener('click', () => checkout('suscripcion'));
}

function activate(pm) {
  S.payMethod = pm; S.subscribed = true; S.subUntil = null; S.subRenew = inDays(PLAN_FREE_DAYS).toISOString();
  store();
  closeModal();
  toast(`Suscripción reactivada. Se cobrará con ${pm.brand} •••• ${pm.last4}`);
  if (location.hash === '#agente') renderAgent();
}

/* Con Stripe la tarjeta se escribe en su página: se va directo al resumen. */
export function installResub() { window.reSubModal = () => (stripeOn() ? confirmPay(S.payMethod || {}) : stepOne()); }
