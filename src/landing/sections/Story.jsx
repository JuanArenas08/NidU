/* Cómo funciona: sección fijada (sticky). Al bajar, el texto y la pantalla se quedan y cambia el paso. */
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import AnimatedIcon from '../components/AnimatedIcon.jsx';
import { EASE } from '../motion.js';
import { BUDGET, SAMPLE, nearCount, pickUni, SAMPLE_TRIP, UNIS, ZONE_AVG, fairForBudget, fairForZone, meterPct, roomSvg } from '../data.js';

const STEPS = [
  { icon: 'cap', title: 'Elige tu universidad', text: 'Dinos dónde estudias y cuánto puedes pagar. Tu campus queda como punto de partida.' },
  { icon: 'tag', title: 'Compara el precio', text: 'Cada arriendo se compara con tu presupuesto y con lo que se cobra en su zona.' },
  { icon: 'bus', title: 'Mira cómo llegar', text: 'Ruta en bus de ida y de regreso, con el tiempo de viaje y el aviso del último bus.' },
];

/* Paso 1 interactivo: al tocar una universidad cambia el número de arriendos cercanos y el botón
   abre la app con esa universidad como punto de partida, ordenada por los más cercanos. */
function SceneUni() {
  const [uni, setUni] = useState('espol');
  const n = nearCount(uni);
  const open = () => { pickUni(uni); };
  return (
    <div className="lp-scene-in">
      <b className="lp-scene-t" id="lpUniT">¿Dónde estudias?</b>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2" role="list" aria-labelledby="lpUniT">
        {Object.entries(UNIS).map(([k, u]) => (
          <li key={k}>
            <button type="button" className={`lp-uni ${k === uni ? 'on' : ''}`} aria-pressed={k === uni} onClick={() => setUni(k)}>
              <span className="truncate">{u.full}</span>
              {k === uni && <AnimatedIcon name="check" size={18} stroke={2.6} />}
            </button>
          </li>
        ))}
      </ul>
      <div className="lp-uni-res mt-auto">
        <p className="text-[15px] text-ink2" aria-live="polite">
          <b className="lp-num text-head"><CountingNumber number={n} inView /> arriendos</b> a menos de 4 km de {UNIS[uni].n}
        </p>
        <button type="button" className="lp-uni-go" data-act="go" data-v="explorar" onClick={open}>
          Ver los más cercanos<AnimatedIcon name="arrow" size={16} stroke={2.4} />
        </button>
      </div>
    </div>
  );
}

function Meter({ label, verdict, tone, price }) {
  return (
    <div>
      <div className="mb-2 flex justify-between gap-3 text-[14px] text-ink2"><span>{label}</span><b className={`tone-${tone}`}>{verdict}</b></div>
      <div className="lp-meter"><motion.i initial={{ left: '0%' }} animate={{ left: `${meterPct(price)}%` }} transition={{ duration: 1, ease: EASE, delay: 0.2 }} /></div>
    </div>
  );
}

function ScenePrice() {
  const f = fairForBudget(); const z = fairForZone();
  return (
    <div className="lp-scene-in">
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <div className="size-[72px] flex-none overflow-hidden rounded-2xl" dangerouslySetInnerHTML={{ __html: roomSvg('cuarto', 0) }} />
        <div>
          <b className="[display:block] text-[16px] leading-tight text-head">{SAMPLE.t}</b>
          <span className="lp-num mt-1 [display:block] text-[26px] text-head">$<CountingNumber number={SAMPLE.price} inView /><small className="text-[13px] font-normal text-ink3">/mes</small></span>
        </div>
      </div>
      <Meter label={`Para tu presupuesto ($${BUDGET})`} verdict={f.s} tone={f.k} price={SAMPLE.price} />
      <Meter label={`Para ${SAMPLE.zone} (promedio $${ZONE_AVG})`} verdict={z.s} tone={z.k} price={SAMPLE.price} />
    </div>
  );
}

function SceneRoute() {
  const stops = [['home', 'Tu arriendo', SAMPLE.zone], ['bus', SAMPLE_TRIP, 'Por la Vía Perimetral'], ['cap', 'ESPOL', 'Campus Gustavo Galindo']];
  return (
    <div className="lp-scene-in">
      <b className="lp-scene-t">Ruta a ESPOL</b>
      <ol className="lp-route">
        {stops.map(([icon, t, s], i) => (
          <motion.li key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 + i * 0.12 }}>
            <span className="lp-route-ico"><AnimatedIcon name={icon} size={20} /></span>
            <div><b className="[display:block] text-[15.5px] text-head">{t}</b><small className="text-[13px] text-ink3">{s}</small></div>
          </motion.li>
        ))}
      </ol>
      <p className="mt-auto flex items-center gap-2 text-[14px] text-ink2"><AnimatedIcon name="clock" size={18} />Te avisamos antes del último bus de regreso.</p>
    </div>
  );
}

const SCENES = [SceneUni, ScenePrice, SceneRoute];

export default function Story() {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length))));

  // Saltar a un paso: desplaza la página hasta el tramo de scroll de ese paso.
  const goTo = (i) => {
    const el = ref.current; if (!el) return;
    const span = el.offsetHeight - innerHeight;
    const y = el.getBoundingClientRect().top + scrollY + span * ((i + 0.5) / STEPS.length);
    window.__lenis ? window.__lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });
  };

  const Scene = SCENES[step];
  return (
    <section id="como" ref={ref} className="lp-tile-alt relative h-[260vh]">
      <div className="lp-pin">
        <div className="lp-wrap grid h-full items-center gap-6 md:grid-cols-[1fr_1.05fr] md:gap-14">
          <div>
            <h2 className="lp-h2">Del mapa al arriendo, en tres pasos.</h2>
            <ol className="mt-6 grid gap-1 md:mt-9">
              {STEPS.map((s, i) => (
                <li key={i}>
                  <button type="button" onClick={() => goTo(i)} aria-current={i === step ? 'step' : undefined}
                    className={`lp-step ${i === step ? 'on' : ''}`}>
                    <span className="lp-step-ico"><AnimatedIcon name={s.icon} size={22} /></span>
                    <span className="min-w-0">
                      <span className="[display:block] text-[clamp(18px,2vw,23px)] font-semibold tracking-tight text-head">{s.title}</span>
                      <AnimatePresence initial={false}>
                        {i === step && (
                          <motion.span key="t" className="[display:block] overflow-hidden text-[15.5px] leading-snug text-ink2"
                            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}>
                            <span className="[display:block] pt-1">{s.text}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="lp-progress mt-5" aria-hidden="true"><motion.i style={{ scaleX: scrollYProgress }} /></div>
          </div>

          <div className="lp-device" aria-hidden={step !== 0 ? 'true' : undefined}>
            <AnimatePresence mode="wait">
              <motion.div key={step} className="min-h-0 flex-1"
                initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }} transition={{ duration: 0.45, ease: EASE }}>
                <Scene />
              </motion.div>
            </AnimatePresence>
            <span className="lp-device-note">Datos de ejemplo</span>
          </div>
        </div>
      </div>
    </section>
  );
}
