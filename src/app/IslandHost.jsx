/* Puente para las pantallas que todavía no están en React (se migran por etapas):
   - <nidu-ic class="aico" data-ai="i-…"> que genera ic() en public/js/ui.js → icono animado de Animate UI.
   - <div data-island="…"> → fondo degradado de Animate UI, código SMS de Rare UI o vista previa de la tarjeta.
   Usa portales de React: el HTML antiguo puede rehacerse con innerHTML y el puente se sincroniza solo. */
import { Component, useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './icons/Icon.jsx';
import GradientBackground from './backgrounds/GradientBackground.jsx';
import OtpIsland from './forms/OtpIsland.jsx';
import CardPreview from './forms/CardPreview.jsx';
import UploadDelete from './forms/UploadDelete.jsx';
import TeamArt from '../landing/components/TeamArt.jsx';
import BellIsland from './feedback/Bell.jsx';
import ByeArt from './kit/ByeArt.jsx';
import BudgetPicker from './kit/BudgetPicker.jsx';
import { HoldIsland, RateIsland, SlideIsland, StarsIsland, StatusIsland } from './kit/islands.jsx';

const SEL = '.aico[data-ai], [data-island]';
const ISLANDS = { gradient: GradientBackground, otp: OtpIsland, cardpreview: CardPreview, delbtn: UploadDelete, teamart: TeamArt, bell: BellIsland,
  hold: HoldIsland, slide: SlideIsland, rate: RateIsland, status: StatusIsland, stars: StarsIsland, byeart: ByeArt, budget: BudgetPicker };

const keys = new WeakMap();
let seq = 0;
function keyOf(el) {
  let k = keys.get(el);
  if (!k) {
    k = `i${++seq}`;
    keys.set(el, k);
    /* Si el nodo vino clonado con un icono ya pintado, se limpia para no duplicarlo. */
    el.querySelectorAll(':scope > :not(.ico-fb)').forEach((n) => n.remove());
  }
  return k;
}

function HostedIcon({ el }) {
  /* "on" oculta el icono estático de respaldo (.ico-fb) una vez montado el animado: sin parpadeo. */
  useLayoutEffect(() => {
    el.classList.add('on');
    return () => el.classList.remove('on');
  }, [el]);
  const cls = [...el.classList].filter((c) => c !== 'aico' && c !== 'on').join(' ');
  return <Icon name={el.dataset.ai} cls={cls} />;
}

function Island({ el }) {
  const C = ISLANDS[el.dataset.island];
  return C ? <C el={el} /> : null;
}

/* Aísla cada icono o isla: si el HTML antiguo cambia algo por debajo, solo se pierde esa pieza. */
class Guard extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.warn('[NidU] pieza animada omitida:', err?.message); }
  render() { return this.state.failed ? null : this.props.children; }
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

export default function IslandHost() {
  const [els, setEls] = useState([]);
  useEffect(() => {
    const scan = () => {
      const next = [...document.querySelectorAll(SEL)];
      setEls((prev) => (same(prev, next) ? prev : next));
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return els.map((el) => createPortal(<Guard>{el.dataset.ai ? <HostedIcon el={el} /> : <Island el={el} />}</Guard>, el, keyOf(el)));
}
