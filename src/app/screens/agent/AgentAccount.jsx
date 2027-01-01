/* «Tu cuenta» del agente (v28.1): teléfono y documento de identidad.
   - Teléfono: mismo comportamiento que el del estudiante (account/phone.js): agregar con SMS (simulado);
     cambiar o eliminar pide un código enviado al correo.
   - Documento (cédula o RUC): ver, eliminar o subir otro (account/agentDocs.js). Al eliminarlo, los arriendos
     publicados con cupo se pausan hasta que haya otro documento verificado. */
import { motion } from 'motion/react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { rise } from '../student/shared.jsx';
import { maskPhone } from '../../account/phone.js';
import { docLabel } from '../../account/agentDocs.js';

const STATE = { ok: ['good', 'Verificado (simulación)'], rev: ['blue', 'En revisión'] };

export default function AgentAccount() {
  useTick();
  const S = G.S;
  if (S.user?.role !== 'agente') return null;
  const phone = S.user.phone || '';
  const d = S.doc;
  const [cls, txt] = STATE[S.verif] || ['mid', 'Sin verificar'];
  const paused = G.L.filter((l) => l.docPaused).length;
  return (
    <motion.section className="blk ag-acct" {...rise(2)} aria-labelledby="agAcct">
      <h3 id="agAcct">Tu cuenta</h3>

      {phone ? (
        <div className="ph-box">
          <span className="ph-ic"><Icon name="i-phone" cls="sm" /></span>
          <div className="sx-grow"><small>Teléfono (para llamadas)</small><b>{maskPhone(phone)}</b><span className="ph-ok">✓ Registrado</span></div>
          <div className="ph-acts">
            <button type="button" className="btn ghost sm" data-ph-change>Cambiar</button>
            <button type="button" className="btn ghost sm ph-del" data-ph-del>Eliminar</button>
          </div>
        </div>
      ) : (
        <div className="ag-phone-add">
          <div className="fld">
            <label htmlFor="spPhone">Número de teléfono (para llamadas)</label>
            <input className="inp" id="spPhone" type="tel" inputMode="numeric" data-phone placeholder="0991234567" autoComplete="tel" />
            <div className="errtxt">El teléfono debe tener exactamente 10 dígitos (solo números).</div>
          </div>
          <button type="button" className="btn pri sm" data-act="savePhone">Guardar teléfono</button>
        </div>
      )}

      <div className="slab"><span>Método de pago</span></div>
      <div className="ph-box">
        <span className="ph-ic"><Icon name="i-lock" cls="sm" /></span>
        <div className="sx-grow"><small>{S.payMethod ? 'Tarjeta guardada' : 'Obligatorio para publicar'}</small><b>{S.payMethod ? window.pmText(S.payMethod) : 'Sin tarjeta'}</b></div>
        <button type="button" className="btn ghost sm" data-act="payMethodAdd">{S.payMethod ? 'Cambiar' : 'Agregar'}</button>
      </div>

      <div className="slab"><span>Cédula o RUC</span></div>
      {d ? (
        <div className="doc-row">
          <span className="ph-ic"><Icon name="i-shield" cls="sm" /></span>
          <div className="sx-grow"><b>{docLabel(d)}</b><small>Subido el {G.fmtD(new Date(d.at))}</small></div>
          <span className={`badge ${cls}`}>{txt}</span>
          <div className="ph-acts">
            <button type="button" className="btn ghost sm" data-doc="view"><Icon name="i-eye" cls="xs" />Ver</button>
            <button type="button" className="btn ghost sm ph-del" data-doc="del"><Icon name="i-trash" cls="xs" />Eliminar</button>
          </div>
        </div>
      ) : (
        <>
          <label className="upl doc-up" tabIndex={0} role="button" aria-label="Subir cédula o RUC">
            <Icon name="i-upload" cls="sm" /><span>Subir cédula o RUC (foto o PDF, hasta 5 MB)</span>
            <input type="file" data-doc-file accept="application/pdf,image/jpeg,image/png,image/webp" hidden />
          </label>
          <p className="mini">
            Tu cuenta está <b>sin verificar</b>.{paused ? ` Tienes ${paused} arriendo${paused > 1 ? 's' : ''} pausado${paused > 1 ? 's' : ''} hasta que subas tu documento.` : ' Súbelo para mostrar la insignia de identidad revisada.'}
          </p>
        </>
      )}
      <p className="mini">Solo tú (y un administrador de NidU) puede ver tu documento.</p>
    </motion.section>
  );
}
