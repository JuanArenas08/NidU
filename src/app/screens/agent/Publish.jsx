/* Publicar o editar un arriendo (etapa 4). Formulario por bloques con vista previa fija a la derecha.
   Los campos conservan sus ids (#pT, #pP, …) porque submitPub() de public/js los lee al enviar; el
   mapa lo dibuja initMap() y el pin pubPin(). La vista previa y el aviso de precio los pinta React. */
import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { bump, useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { rise } from '../student/shared.jsx';

export const pubSession = { n: 0 };
const DEFAULT = () => ({ t: '', type: 'Habitación', zone: 'Prosperina', price: 170, m2: 14, bath: 'Privado', sv: new Set(['wifi', 'agua', 'luz']), x: 293, y: 276, imgs: [], g: '1 mes', c: '6 meses', r: 'Solo estudiantes' });
export const ensurePub = () => { if (!G.S.pub) G.S.pub = DEFAULT(); return G.S.pub; };

/* Lee los campos al escribir (lo mismo que hacía pubPrev) y redibuja la vista previa. */
export function syncPub() {
  const P = G.S.pub;
  if (!P) return;
  const v = (id) => document.getElementById(id)?.value;
  if (document.getElementById('pT')) {
    P.t = v('pT'); P.price = +v('pP') || 0; P.m2 = +v('pM') || 0; P.zone = v('pZ'); P.bath = v('pB'); P.r = v('pR');
  }
  bump();
}

function Preview({ P }) {
  const [u] = G.nearestUni(P.x, P.y);
  const fake = { id: 0, t: P.t || 'Título de tu arriendo', type: P.type, zone: P.zone, x: P.x, y: P.y, price: P.price, m2: P.m2, pal: 0, ag: 'carlos', sv: [...P.sv], img: P.imgs[0], isNew: true };
  const S = G.S;
  const old = S.uni; const b = S.budget;
  S.uni = u; S.budget = 180;
  const html = G.cardHTML(fake, { nofav: true }).replace('data-act="openL"', '');
  S.uni = old; S.budget = b;
  return <div id="pPrev" className="pub-prev" dangerouslySetInnerHTML={{ __html: html }} />;
}

function PriceHint({ P }) {
  if (!P.price) return null;
  const z = G.zfair(P.price, P.zone);
  return (
    <motion.div key={z.k} className={`hintbox ${z.k}`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} role="status">
      <Icon name={z.k === 'good' ? 'i-check' : 'i-tag'} cls="sm" />{z.l}
    </motion.div>
  );
}

function PubMap({ P }) {
  const ref = useRef(null);
  useEffect(() => {
    const m = G.initMap(ref.current, {
      ctl: true,
      onClick: (x, y) => {
        P.x = Math.round(x); P.y = Math.round(y);
        const z = G.nearestZone(P.x, P.y);
        P.zone = z;
        const sel = document.getElementById('pZ'); if (sel) sel.value = z;
        G.pubPin(); syncPub();
      },
      onCenter: () => m.center(P.x, P.y, 1.4),
    });
    requestAnimationFrame(() => m.center(P.x, P.y, 1.4));
    G.pubPin();
  }, [P]);
  return (
    <>
      <div className="map" id="pMap" ref={ref} />
      <div className="locinfo" id="pLoc" />
    </>
  );
}

function Photos({ P }) {
  const onFiles = (e) => {
    const files = [...e.target.files].slice(0, 8 - P.imgs.length);
    e.target.value = '';
    if (!files.length) return;
    G.progressPop('Subiendo fotos', [`Subiendo ${files.length} ${files.length > 1 ? 'fotos' : 'foto'}`, 'Optimizando imágenes'], {
      okText: 'Fotos cargadas', onDone: () => { files.forEach((f) => P.imgs.push(URL.createObjectURL(f))); bump(); },
    });
  };
  const remove = (i) => { P.imgs.splice(i, 1); bump(); };
  return (
    <>
      <div className="photos" id="phs">
        <button type="button" className="add" data-act="addPh" disabled={P.imgs.length >= 8}><Icon name="i-camera" />Agregar</button>
        {P.imgs.length
          ? P.imgs.map((s, i) => (
            <motion.div layout key={s} className="ph" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}>
              <img src={s} alt={`Foto ${i + 1} que subiste para el anuncio`} />
              <button type="button" className="ph-x" onClick={() => remove(i)} aria-label={`Quitar la foto ${i + 1}`}><Icon name="i-x" cls="xs" /></button>
            </motion.div>
          ))
          : ['cuarto', 'bano'].map((k) => <div key={k} className="ph ph-demo" aria-hidden="true" dangerouslySetInnerHTML={{ __html: G.room(k, 0) }} />)}
      </div>
      <input type="file" id="phIn" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onFiles} />
      <p className="sx-muted sx-small pub-note">Sube hasta 8 fotos reales. Si no subes ninguna, mostramos una ilustración de ejemplo generada con IA (no es una foto de tu inmueble).</p>
    </>
  );
}

function Form() {
  const S = G.S;
  const P = ensurePub();
  const edit = !!P.editId;
  const onZone = (e) => {
    const z = e.target.value; P.zone = z;
    const c = G.ZONEXY[z];
    if (c) { P.x = c[0]; P.y = c[1]; G.pubPin(); G.MAPS.pMap?.center(P.x, P.y, 1.5); }
    syncPub();
  };
  return (
    <form className="pubgrid" data-form="pub" noValidate>
      <div className="pub-main">
        <motion.section className="blk" {...rise(1)} aria-labelledby="pubPh"><h3 id="pubPh">Fotos <span className="ag-h3s">{P.imgs.length}/8</span></h3><Photos P={P} /></motion.section>

        <motion.section className="blk" {...rise(2)} aria-labelledby="pubInfo">
          <h3 id="pubInfo">Información básica</h3>
          <div className="fld"><label htmlFor="pT">Título del anuncio</label>
            <input className="inp" id="pT" placeholder="Ej. Habitación amoblada cerca de ESPOL" defaultValue={P.t} onInput={syncPub} maxLength={80} />
            <div className="errtxt">Escribe un título (mínimo 8 caracteres).</div></div>
          <div className="slab" style={{ marginTop: 4 }}><span>Tipo</span></div>
          <div className="typegrid" role="radiogroup" aria-label="Tipo de arriendo">
            {Object.entries(G.TYPES).map(([t, ic]) => (
              <button key={t} type="button" role="radio" aria-checked={P.type === t} className={P.type === t ? 'on' : ''} data-act="pType" data-t={t}><Icon name={ic} />{t}</button>
            ))}
          </div>
          <div className="row2" style={{ marginTop: 14 }}>
            <div className="fld"><label htmlFor="pP">Precio mensual (USD)</label><input className="inp" id="pP" type="number" inputMode="numeric" min="50" max="900" defaultValue={P.price} onInput={syncPub} /></div>
            <div className="fld"><label htmlFor="pM">Área (m²)</label><input className="inp" id="pM" type="number" inputMode="numeric" min="4" defaultValue={P.m2} onInput={syncPub} /></div>
          </div>
          <div id="pHint"><PriceHint P={P} /></div>
          <div className="row2" style={{ marginTop: 14 }}>
            <div className="fld"><label htmlFor="pZ">Zona</label>
              <select className="inp" id="pZ" defaultValue={P.zone} onChange={onZone}>{Object.keys(G.ZAVG).map((z) => <option key={z}>{z}</option>)}</select></div>
            <div className="fld"><label htmlFor="pB">Baño</label>
              <select className="inp" id="pB" defaultValue={P.bath} onChange={syncPub}><option>Privado</option><option>Compartido</option></select></div>
          </div>
        </motion.section>

        <motion.section className="blk" {...rise(3)} aria-labelledby="pubLoc">
          <h3 id="pubLoc">Ubicación <span className="ag-h3s">Toca el mapa para mover el pin</span></h3>
          <PubMap P={P} />
        </motion.section>

        <motion.section className="blk" {...rise(4)} aria-labelledby="pubSv">
          <h3 id="pubSv">Servicios incluidos</h3>
          <div className="chips">
            {Object.entries(G.SVC).map(([k, [n, ic]]) => (
              <button key={k} type="button" className={`chip ${P.sv.has(k) ? 'on' : ''}`} aria-pressed={P.sv.has(k)} data-act="pSv" data-s={k}><Icon name={ic} cls="sm" />{n}</button>
            ))}
          </div>
        </motion.section>

        <motion.section className="blk" {...rise(5)} aria-labelledby="pubCond">
          <h3 id="pubCond">Condiciones</h3>
          <div className="row2">
            <div className="fld"><label htmlFor="pG">Garantía</label><select className="inp" id="pG" defaultValue={P.g}><option>Sin garantía</option><option>1 mes</option><option>2 meses</option></select></div>
            <div className="fld"><label htmlFor="pC">Contrato mínimo</label><select className="inp" id="pC" defaultValue={P.c}><option>Mes a mes</option><option>6 meses</option><option>12 meses</option></select></div>
          </div>
          {/* v28: modalidad y capacidad. «Casa o depa completo» tiene un titular que puede sumar roomies si lo permites. */}
          <div className="row2">
            <div className="fld"><label htmlFor="pMode">Modalidad</label><select className="inp" id="pMode" defaultValue={P.mode || 'pieza'}><option value="pieza">Por cuarto (una persona)</option><option value="entero">Casa o depa completo</option></select></div>
            <div className="fld"><label htmlFor="pCap">Máximo de personas</label><select className="inp" id="pCap" defaultValue={String(P.cap || 1)}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
          </div>
          <label className="pub-share"><input type="checkbox" id="pShare" defaultChecked={P.shareOk ?? false} /> El titular puede sumar roomies (tú apruebas a cada uno)</label>
          <div className="fld"><label htmlFor="pR">Reglas de la casa</label><input className="inp" id="pR" defaultValue={P.r} onInput={syncPub} /></div>
          <div className="fld"><label htmlFor="pD">Descripción</label><textarea className="inp" id="pD" rows={3} placeholder="Cuenta qué hace especial a tu arriendo…" defaultValue={P.desc || ''} /></div>
        </motion.section>

        {!edit && (
          <motion.section className="blk" {...rise(6)} aria-labelledby="pubDoc">
            <h3 id="pubDoc">Documento del inmueble</h3>
            <p className="sx-muted pub-doctext">Para publicar un arriendo nuevo te pedimos el documento del inmueble (predio o contrato) que muestre que puedes arrendarlo. Solo se usa para esa revisión y se elimina después (mira los plazos en la <a href="#privacidad">Política de privacidad</a>).</p>
            <label className={`upl ${S.upl.doc ? 'done' : ''}`} id="upldoc" tabIndex={0} role="button" aria-label="Subir documento del inmueble">
              <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" data-up="doc" tabIndex={-1} />
              <Icon name="i-upload" cls="sm" /><span>{S.upl.doc ? '✓ Documento del inmueble cargado' : 'Documento del inmueble (predio o contrato) · obligatorio'}</span>
            </label>
            <div className="errtxt" id="docErr" role="alert">Sube el documento del inmueble para poder publicar.</div>
          </motion.section>
        )}
      </div>

      <aside className="preview">
        <motion.div className="blk" {...rise(2)}>
          <h3>Vista previa</h3>
          <p className="sx-muted sx-small pub-prevnote">Así lo verá un estudiante con presupuesto de $180</p>
          <Preview P={P} />
          <button className="btn pri block" type="submit" style={{ marginTop: 16 }}><Icon name="i-check" cls="sm" />{edit ? 'Guardar cambios' : 'Publicar arriendo'}</button>
          <button className="btn ghost block" type="button" data-act="go" data-v="agente" style={{ marginTop: 6 }}>Guardar borrador</button>
        </motion.div>
      </aside>
    </form>
  );
}

export default function Publish() {
  useTick();
  const P = ensurePub();
  return (
    <div className="sx">
      <div className="crumb"><button type="button" data-act="go" data-v="agente"><Icon name="i-back" cls="sm" />Volver al panel</button></div>
      <motion.header className="ahead sx-head" {...rise(0)}>
        <div><h1>{P.editId ? 'Editar arriendo' : 'Publicar un arriendo'}</h1><p>Los estudiantes verán tu anuncio en el mapa, comparado con su presupuesto.</p></div>
      </motion.header>
      <Form key={pubSession.n} />
    </div>
  );
}
