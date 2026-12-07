/* Galería: mosaico de 5 en PC y carrusel deslizable de fotos iguales en celular.
   La primera foto es el "elemento compartido" con la tarjeta de Explorar (ver transitions.js). */
import { G } from '../../legacy.js';

const SAMPLE = [['cuarto', 'Habitación'], ['bano', 'Baño'], ['cocina', 'Cocina'], ['fachada', 'Fachada'], ['cuarto', 'Área de estudio']];

export default function Gallery({ l }) {
  const imgs = l.imgs?.length ? l.imgs.slice(0, 5) : null;
  const tiles = imgs
    ? imgs.map((src, i) => ({ key: `f${i}`, cap: `Foto ${i + 1}`, data: { 'data-i': i }, html: `<img src="${src}" alt="Foto ${i + 1} de ${l.t.replace(/"/g, '&quot;')}">` }))
    : SAMPLE.map(([k, cap], i) => {
      const label = k === 'bano' ? `Baño ${l.bath.toLowerCase()}` : cap;
      return { key: `s${i}`, cap: label, data: { 'data-k': k }, html: G.room(k, i === 4 ? l.pal + 2 : l.pal) };
    });
  return (
    <figure className="dgal">
      <div className="gal">
        {tiles.map((t, i) => (
          <div key={t.key} role="button" tabIndex={0} data-act="zoomImg" data-c={t.cap} {...t.data}
            aria-label={`Ampliar ${t.cap}`} className={i === 0 ? 'gal-main' : ''}>
            <div className="gal-img" dangerouslySetInnerHTML={{ __html: t.html }} />
            {!imgs && <span className="cap">{t.cap}</span>}
          </div>
        ))}
      </div>
      {!imgs && <figcaption className="dgal-note">Ilustraciones de ejemplo generadas con IA. No son fotos reales de este arriendo.</figcaption>}
    </figure>
  );
}
