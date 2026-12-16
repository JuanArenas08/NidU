/* Vista del agente sobre sus arriendos ocupados (v28).
   - Integrantes: titular y roomies, desde cuándo, cuánto paga cada uno (% del total) y su estado de pago.
   - «Roomies por aprobar»: cuando un titular suma a alguien, el agente lo aprueba o lo rechaza.
   - El agente recibe el total del mes; si un roomie no paga, responde el titular (Términos, sección 4).
   En producción esto saldría de una tabla `rentals`/`rental_members` con RLS (agente dueño del anuncio + integrantes);
   en este prototipo vive en memoria y en user_state. */
/* global S, L, modal, mhead, esc, ic, thumb, initials, toast, store, closeModal, fmtD, today0 */
import { bump } from '../store.js';

/* Ejemplo: en el mini depa de Ceibos (casa completa, hasta 2), la titular Doménica quiere sumar a Kevin */
function seed() {
  const l = L.find((x) => x.id === 2);
  if (!l || l.roomReq) return;
  l.mode = 'entero'; l.cap = 2; l.shareOk = true;
  (l.tenants || []).forEach((t, i) => { t.role ||= i ? 'roomie' : 'titular'; });
  l.roomReq = [{ n: 'Kevin Mora', amount: 100, by: 'Doménica Vera', u: 'ESPOL', from: 'Machala' }];
}

function payBadge(t) {
  if (t.pay === 'atrasado') return `<span class="badge bad">${t.lateDays ? `${t.lateDays} días de atraso` : 'Atrasado'}</span>`;
  if (/atrasado/.test(t.pay || '')) return `<span class="badge bad">${esc(t.pay[0].toUpperCase() + t.pay.slice(1))}</span>`;
  if (/por pagar/.test(t.pay || '')) return '<span class="badge mid">Por pagar</span>';
  return '<span class="badge good">Al día</span>';
}

function tenantModal(id) {
  const l = L.find((x) => x.id === id); if (!l) return;
  const ts = l.tenants || [];
  const tot = ts.reduce((a, t) => a + (t.amount || 0), 0) || l.price;
  const reqs = l.roomReq || [];
  const row = (t) => `<div class="tenant ${/atrasado/.test(t.pay || '') ? 'late' : ''}"><div class="th2"><div class="av" style="background:var(--navy)">${initials(t.n)}</div>
      <div style="flex:1"><b>${esc(t.n)}</b><small>${t.role === 'roomie' ? 'Roomie' : 'Titular'} · viene de ${esc(t.from || '—')}${t.u ? ` · estudia en ${esc(t.u)}` : ''}</small></div>${payBadge(t)}</div>
    <div class="tgrid"><div><small>Desde</small><b>${esc(t.since || '—')}</b></div><div><small>Paga</small><b>$${t.amount} (${Math.round((t.amount / tot) * 100)}%)</b></div>
      <div><small>Tiempo</small><b>${t.months || 0} ${t.months === 1 ? 'mes' : 'meses'}</b></div><div><small>Próximo pago</small><b>${esc(t.next || '—')}</b></div></div>
    ${/atrasado/.test(t.pay || '') ? `<button type="button" class="btn pri block sm" style="margin-top:12px" data-act="remind" data-id="${id}">${ic('i-bell', 'sm')}Enviar recordatorio de pago</button>` : ''}</div>`;
  modal(`${mhead(`Inquilino${ts.length > 1 ? 's' : ''}`)}<div class="mb">
    <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px"><div style="width:48px;height:48px;border-radius:12px;overflow:hidden;flex:none">${thumb(l)}</div>
      <div><b>${esc(l.t)}</b><div style="color:var(--ink3);font-size:13px">${esc(l.zone)} · recibes $${tot}/mes · ${l.mode === 'entero' ? `casa completa, hasta ${l.cap}` : 'por cuarto'}</div></div></div>
    ${ts.map(row).join('')}
    ${ts.length > 1 ? '<p class="mini">Cada integrante paga su parte en NidU. Si alguien no paga, el titular cubre la diferencia.</p>' : ''}
    ${reqs.length ? `<div class="slab"><span>Roomies por aprobar</span></div>${reqs.map((q, i) => `<div class="tenant"><div class="th2"><div class="av" style="background:var(--gold);color:var(--navy)">${initials(q.n)}</div>
        <div style="flex:1"><b>${esc(q.n)}</b><small>Lo suma ${esc(q.by)} · pagaría $${q.amount}${q.u ? ` · ${esc(q.u)}` : ''}</small></div></div>
        <div class="rt-acts"><button type="button" class="btn pri sm" data-rq="ok" data-id="${id}" data-i="${i}">Aprobar</button><button type="button" class="btn ghost sm" data-rq="no" data-id="${id}" data-i="${i}">Rechazar</button></div></div>`).join('')}` : ''}
  </div>`);
}

function answer(id, i, ok) {
  const l = L.find((x) => x.id === id); const q = l?.roomReq?.[i]; if (!q) return;
  l.roomReq.splice(i, 1);
  if (ok) {
    const tit = (l.tenants || []).find((t) => t.role !== 'roomie');
    if (tit) tit.amount = Math.max(1, tit.amount - q.amount);
    l.tenants.push({ n: q.n, role: 'roomie', from: q.from || '—', u: q.u, pay: 'por pagar', amount: q.amount, since: fmtD(today0()), months: 0, next: tit?.next || '—', mates: [] });
  }
  S.notifAgent.unshift({ t: ok ? 'Roomie aprobado' : 'Roomie rechazado', s: `${q.n} · ${l.t}. Avisamos a ${q.by.split(' ')[0]}`, id, h: 'ahora', k: 'link' });
  toast(ok ? `${q.n.split(' ')[0]} ya es roomie. Avisamos a ${q.by.split(' ')[0]}` : `Rechazaste a ${q.n.split(' ')[0]}`);
  store(); bump(); tenantModal(id);
}

export function installAgentRent() {
  seed();
  window.tenantModal = tenantModal;
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-rq]'); if (!b) return;
    answer(+b.dataset.id, +b.dataset.i, b.dataset.rq === 'ok');
  });
}
