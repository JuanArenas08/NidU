/* Método de pago del estudiante (v21). No se pide al registrarse: se agrega desde el perfil (junto al teléfono)
   o cuando va a pagar un arriendo y aún no tiene uno. Sin método registrado no puede pagar.
   Acepta tarjeta de crédito o de débito (cuenta de ahorros o corriente), con la misma tarjeta animada del registro
   de agente (isla cardpreview) y el formato de src/app/forms/card.js. Solo se guardan marca, últimos 4 dígitos,
   vencimiento y tipo. Al guardar se confirma con un Status Mark (React Bits). */
/* global S, modal, mhead, closeModal, ic, esc, store, toast, vfld, go, payMethodFrom, pmText, wizLink, renderWiz, wizStep,
   flowG, flowStep, flowPay, renderSharedFlow, sharedNext, sharedReady */

function form() {
  modal(`${mhead('Método de pago')}<form class="mb pmform" id="pmForm" novalidate>
    <p class="pm-lead">${S.user?.role === 'agente' ? 'Se usará para tu Plan Agente.' : 'Lo usarás para pagar tu arriendo dentro de NidU.'} Puedes cambiarlo cuando quieras.</p>
    <div data-island="cardpreview" class="cardpv-host"></div>
    <div class="seg" style="margin:4px 0 0" role="group" aria-label="Tipo de tarjeta"><button type="button" class="on" aria-pressed="true" data-act="payKind" data-k="credito">Crédito</button><button type="button" aria-pressed="false" data-act="payKind" data-k="debito">Débito</button></div>
    <div class="payacct" id="payAcct" aria-hidden="true"><div><div class="slab"><span>Tipo de cuenta</span></div><div class="seg" role="group" aria-label="Tipo de cuenta"><button type="button" class="on" aria-pressed="true" tabindex="-1" data-act="payAcct" data-k="ahorros">Ahorros</button><button type="button" aria-pressed="false" tabindex="-1" data-act="payAcct" data-k="corriente">Corriente</button></div></div></div>
    <div style="height:14px"></div>
    <div class="fld"><label for="pmNum">Número de tarjeta</label><input class="inp" id="pmNum" data-card="num" type="text" inputmode="numeric" autocomplete="cc-number" maxlength="19" placeholder="4242 4242 4242 4242"><div class="errtxt">Escribe los 16 dígitos de la tarjeta.</div></div>
    <div class="row2"><div class="fld"><label for="pmExp">Vencimiento</label><input class="inp" id="pmExp" data-card="exp" type="text" inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM/AA"><div class="errtxt">Fecha MM/AA que no esté vencida.</div></div>
    <div class="fld"><label for="pmCvv">CVV</label><input class="inp" id="pmCvv" data-card="cvv" type="text" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="123"><div class="errtxt">3 o 4 dígitos.</div></div></div>
    <div class="fld"><label for="pmName">Nombre en la tarjeta</label><input class="inp" id="pmName" data-card="name" type="text" autocomplete="cc-name" autocapitalize="characters" spellcheck="false" placeholder="COMO APARECE EN LA TARJETA"><div class="errtxt">Escribe el nombre y apellido.</div></div>
    <div class="scam">${ic('i-shield', 'sm')}<div><b>Prototipo de NidU: no ingreses datos reales.</b> Cualquier número de 16 dígitos sirve. Solo se recuerdan la marca, los últimos 4 dígitos y el vencimiento.</div></div>
    <button type="submit" hidden></button>
  </form><div class="mf"><button class="btn ghost" data-act="close">Cancelar</button><button class="btn pri" id="pmSave">${ic('i-lock', 'sm')}Guardar método de pago</button></div>`);
  const save = (e) => {
    e?.preventDefault();
    const C = window.NiduCard;
    const chk = { '#pmNum': C.validNumber, '#pmExp': C.validExpiry, '#pmCvv': C.validCvv, '#pmName': C.validName };
    const ok = Object.entries(chk).map(([id, fn]) => vfld(id, fn(document.querySelector(id).value))).every(Boolean);
    if (!ok) { toast('Revisa los datos de la tarjeta marcados'); return; }
    const card = payMethodFrom();
    S.payMethods = [card, ...cards().filter((c) => key(c) !== key(card))];
    S.payMethod = card;
    store();
    window.renderStudentProfile?.();
    saved();
  };
  document.getElementById('pmForm').addEventListener('submit', save);
  document.getElementById('pmSave').addEventListener('click', save);
}

/* Tarjetas guardadas: la principal es S.payMethod */
const key = (c) => `${c.brand}-${c.last4}`;
function cards() {
  const all = S.payMethods || [];
  return S.payMethod && !all.some((c) => key(c) === key(S.payMethod)) ? [S.payMethod, ...all] : all;
}
function commit(next, main) {
  S.payMethods = next;
  S.payMethod = next.find((c) => main && key(c) === key(main)) || next[0] || null;
  store(); window.render?.();
}
function list() {
  const rows = cards().map((c, i) => {
    const main = S.payMethod && key(c) === key(S.payMethod);
    return `<li><span class="pml-brand">${esc(c.brand)}</span>
      <div><b>•••• ${esc(c.last4)}${main ? ' <em>Principal</em>' : ''}</b><small>${c.kind === 'debito' ? 'Débito' : 'Crédito'}, vence ${esc(c.exp)}</small></div>
      <div class="pml-acts">${main ? '' : `<button type="button" class="btn ghost sm" data-pm="main" data-i="${i}">Hacer principal</button>`}<button type="button" class="btn sec sm" data-pm="edit" data-i="${i}">Editar</button><button type="button" class="btn ghost sm" data-pm="del" data-i="${i}">Eliminar</button></div></li>`;
  }).join('');
  modal(`${mhead('Métodos de pago')}<div class="mb"><button type="button" class="btn pri sm pml-add" data-pm="add">${ic('i-plus', 'sm')}Agregar método de pago</button>
    <ul class="pml">${rows || '<li>No tienes tarjetas guardadas.</li>'}</ul></div>`);
}
function edit(i) {
  const c = cards()[i];
  modal(`${mhead(`Editar ${esc(c.brand)} •••• ${esc(c.last4)}`)}<div class="mb">
    <div class="fld"><label for="pmeExp">Vencimiento</label><input class="inp" id="pmeExp" data-card="exp" inputmode="numeric" maxlength="5" value="${esc(c.exp)}"><div class="errtxt">Usa el formato MM/AA con una fecha vigente.</div></div>
    <div class="fld"><label for="pmeKind">Tipo</label><select class="inp" id="pmeKind"><option value="credito">Crédito</option><option value="debito"${c.kind === 'debito' ? ' selected' : ''}>Débito</option></select></div></div>
    <div class="mf"><button type="button" class="btn ghost" data-pm="list">Volver</button><button type="button" class="btn pri" data-pm="save" data-i="${i}">Guardar cambios</button></div>`);
}
document.addEventListener('click', (e) => {
  const t = e.target.closest?.('[data-pm]');
  if (!t) return;
  const a = t.dataset.pm; const i = +t.dataset.i; const all = [...cards()];
  if (a === 'add') form();
  if (a === 'list') list();
  if (a === 'edit') edit(i);
  if (a === 'main') { commit(all, all[i]); list(); }
  if (a === 'del') {
    if (!t.dataset.sure) { t.dataset.sure = '1'; t.textContent = '¿Seguro?'; return; }
    const main = S.payMethod;
    all.splice(i, 1); commit(all, main); list();
  }
  if (a === 'save') {
    const exp = document.getElementById('pmeExp').value;
    if (!vfld('#pmeExp', window.NiduCard.validExpiry(exp))) return;
    const main = S.payMethod;
    all[i] = { ...all[i], exp, kind: document.getElementById('pmeKind').value };
    commit(all, main); list(); toast('Tarjeta actualizada');
  }
});

function saved() {
  /* Al terminar, vuelve a donde se pidió el método: pago del arriendo, pago compartido o requisitos del compartido. */
  const inFlow = flowG && flowStep === 2 && !flowG.members.find((m) => m.me)?.paid;
  if (inFlow || sharedNext) {
    modal(`${mhead('Método de pago')}<div class="mb paydone"><div data-island="status" data-status="done" data-label="Método de pago guardado"></div><p>${esc(pmText(S.payMethod))}. Ya puedes continuar con el arriendo compartido.</p></div>
      <div class="mf"><button class="btn ghost" data-act="close">Más tarde</button><button class="btn pri" id="pmCont">Continuar</button></div>`);
    document.getElementById('pmCont').addEventListener('click', () => {
      if (inFlow) { flowPay = 'saved'; renderSharedFlow(); } else { const n = sharedNext; sharedReady(n); }
    });
    return;
  }
  const pending = wizLink && wizLink.status !== 'done';
  modal(`${mhead('Método de pago')}<div class="mb paydone"><div data-island="status" data-status="done" data-label="Método de pago guardado"></div><p>${esc(pmText(S.payMethod))}. ${pending ? 'Ya puedes continuar con el pago de tu arriendo.' : 'Lo usarás cuando pagues tu arriendo.'}</p></div>
    <div class="mf">${pending ? '<button class="btn ghost" data-act="close">Más tarde</button><button class="btn pri" id="pmCont">Continuar con el pago</button>' : '<button class="btn pri" data-act="close">Listo</button>'}</div>`);
  document.getElementById('pmCont')?.addEventListener('click', () => { wizStep = 2; renderWiz(); });
}

/* from = 'wiz' (pago del arriendo) o 'flow' (arriendo compartido): se abre en el perfil y luego se vuelve al pago. */
export function payMethodModal(from) {
  if ((from === 'wiz' || from === 'flow') && location.hash !== '#perfil') {
    closeModal();
    go('perfil');
    setTimeout(form, 450);
    return;
  }
  if (!from && S.payMethod) list(); else form();
}

export function installPayMethod() { window.payMethodModal = payMethodModal; }
