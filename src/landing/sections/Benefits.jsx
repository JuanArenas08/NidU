/* Beneficios: tile oscuro con una grilla compacta 2 + 3. Cada tarjeta lleva una ilustración propia (v24)
   que se anima una vez al aparecer, en lugar de los íconos pequeños. */
import { motion } from 'motion/react';
import { ArtAlerts, ArtCost, ArtPrice, ArtSafety, ArtShared } from '../components/FeatArt.jsx';
import { rise } from '../motion.js';

const FEATS = [
  { Art: ArtPrice, title: 'Precio justo, en dos lecturas', text: 'Comparamos cada arriendo con tu presupuesto y con lo que se cobra en su zona.', wide: true },
  { Art: ArtSafety, title: 'Seguridad por zona', text: 'Un índice estimado y las opiniones de otros estudiantes sobre cada sector.', wide: true },
  { Art: ArtCost, title: 'Costo real del mes', text: 'Arriendo, servicios y pasajes sumados en una sola cifra.' },
  { Art: ArtShared, title: 'Arriendo compartido', text: 'Invita a tus amigos y cada uno firma y paga su parte.' },
  { Art: ArtAlerts, title: 'Alertas de arriendos', text: 'Te avisamos cuando aparece algo nuevo cerca de tu campus.' },
];

export default function Benefits() {
  return (
    <section id="beneficios" className="lp-tile-dark lp-pad">
      <div className="lp-wrap">
        <motion.h2 {...rise()} className="lp-h2 max-w-[18ch]">Lo que necesitas saber antes de mudarte.</motion.h2>
        <motion.p {...rise(0.08)} className="lp-lead mt-4 max-w-[46ch]">
          Pensado para quien llega a Guayaquil desde otra ciudad y todavía no conoce sus barrios.
        </motion.p>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {FEATS.map((f, i) => (
            <motion.li key={f.title} {...rise(i * 0.06)} className={`lp-feat ${f.wide ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
              <div className={`lp-feat-art ${f.wide ? 'wide' : ''}`}><f.Art /></div>
              <h3 className="mt-5 text-[20px] font-semibold tracking-tight text-white">{f.title}</h3>
              <p className="mt-1.5 text-[15.5px] leading-snug text-white/70">{f.text}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
