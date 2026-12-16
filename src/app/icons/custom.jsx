/* Iconos animados que no existen en el registro de Animate UI.
   Trazos de Lucide (ISC) y animaciones con el núcleo de Animate UI (@animate-ui/react/icons),
   siguiendo sus principios: el objeto se mueve como en la vida real, amplitudes pequeñas, 0.6 s. */
import { motion } from 'motion/react';
import { getVariants, useAnimateIconContext, IconWrapper } from '@animate-ui/react/icons';

const SVG = {
  xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
};
const ease = 'easeInOut';

/* Fábrica: cada pieza es un motion.* con sus variantes; `group` mueve el svg completo. */
function makeIcon(name, animations, draw) {
  function IconComponent({ size, ...props }) {
    const { controls } = useAnimateIconContext();
    const variants = getVariants(animations);
    const v = (key) => ({ variants: variants[key], initial: 'initial', animate: controls });
    return (
      <motion.svg {...SVG} width={size} height={size} {...v('group')} {...props}>
        {draw(v)}
      </motion.svg>
    );
  }
  const Icon = (props) => <IconWrapper icon={IconComponent} {...props} />;
  Icon.displayName = name;
  return Icon;
}

/* Movimientos reutilizables */
const drive = { initial: { x: 0, y: 0 }, animate: { x: [0, 1.5, -0.5, 0], y: [0, -0.8, 0, 0], transition: { duration: 0.6, ease } } };
const hop = (d = 0) => ({ initial: { y: 0 }, animate: { y: [0, -1, 0], transition: { duration: 0.45, ease, delay: d } } });
const pop = (d = 0) => ({ initial: { scale: 1 }, animate: { scale: [1, 0.8, 1.08, 1], transition: { duration: 0.5, ease, delay: d } } });
const blink = (d = 0) => ({ initial: { opacity: 1 }, animate: { opacity: [1, 0.25, 1], transition: { duration: 0.4, ease, delay: d } } });
const drawIn = (d = 0) => ({ initial: { pathLength: 1, opacity: 1 }, animate: { pathLength: [0, 1], opacity: [0, 1], transition: { duration: 0.4, ease: 'easeOut', delay: d } } });
const ring = (s, d) => ({ initial: { scale: 1 }, animate: { scale: [1, s, 1], transition: { duration: 0.5, ease, delay: d } } });

export const Bus = makeIcon('Bus', {
  default: { group: drive, windowL: {}, windowR: {}, floor: {}, body: {}, wheelL: {}, bumper: {}, wheelR: {} },
}, (v) => (<>
  <motion.path d="M8 6v6" {...v('windowL')} />
  <motion.path d="M15 6v6" {...v('windowR')} />
  <motion.path d="M2 12h19.6" {...v('floor')} />
  <motion.path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" {...v('body')} />
  <motion.circle cx="7" cy="18" r="2" {...v('wheelL')} />
  <motion.path d="M9 18h5" {...v('bumper')} />
  <motion.circle cx="16" cy="18" r="2" {...v('wheelR')} />
</>));

export const Car = makeIcon('Car', {
  default: { group: drive, body: {}, wheelL: {}, axle: {}, wheelR: {} },
}, (v) => (<>
  <motion.path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" {...v('body')} />
  <motion.circle cx="7" cy="17" r="2" {...v('wheelL')} />
  <motion.path d="M9 17h6" {...v('axle')} />
  <motion.circle cx="17" cy="17" r="2" {...v('wheelR')} />
</>));

export const Footprints = makeIcon('Footprints', {
  default: { footL: hop(0), footR: hop(0.2) },
}, (v) => (<>
  <motion.g {...v('footL')}>
    <path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0" />
    <path d="M4 13h4" />
  </motion.g>
  <motion.g {...v('footR')}>
    <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0" />
    <path d="M16 17h4" />
  </motion.g>
</>));

export const Sofa = makeIcon('Sofa', {
  default: {
    back: { initial: { y: 0 }, animate: { y: [0, 0.8, 0], transition: { duration: 0.5, ease } } },
    seat: { initial: { scaleY: 1 }, animate: { scaleY: [1, 0.92, 1], transformOrigin: '50% 100%', transition: { duration: 0.5, ease } } },
    legL: {}, legR: {},
  },
}, (v) => (<>
  <motion.g {...v('back')}>
    <path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" />
    <path d="M12 4v9" />
  </motion.g>
  <motion.path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z" {...v('seat')} />
  <motion.path d="M4 18v2" {...v('legL')} />
  <motion.path d="M20 18v2" {...v('legR')} />
</>));

export const BedDouble = makeIcon('BedDouble', {
  default: {
    mattress: { initial: { scaleY: 1 }, animate: { scaleY: [1, 0.94, 1.02, 1], transformOrigin: '50% 100%', transition: { duration: 0.6, ease } } },
    headboard: { initial: { y: 0 }, animate: { y: [0, 0.8, 0], transition: { duration: 0.6, ease } } },
  },
}, (v) => (<>
  <motion.g {...v('mattress')}>
    <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" />
    <path d="M2 18h20" />
  </motion.g>
  <motion.g {...v('headboard')}>
    <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" />
    <path d="M12 4v6" />
  </motion.g>
</>));

export const Bath = makeIcon('Bath', {
  default: {
    shower: { initial: { opacity: 1 }, animate: { opacity: [1, 0.3, 1, 0.3, 1], transition: { duration: 0.8, ease } } },
    water: { initial: { y: 0 }, animate: { y: [0, -1.2, 0], transition: { duration: 0.6, ease } } },
    tub: {}, legL: {}, legR: {},
  },
}, (v) => (<>
  <motion.path d="M10 4 8 6" {...v('shower')} />
  <motion.path d="M17 19v2" {...v('legR')} />
  <motion.path d="M2 12h20" {...v('water')} />
  <motion.path d="M7 19v2" {...v('legL')} />
  <motion.path d="M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" {...v('tub')} />
</>));

export const Ruler = makeIcon('Ruler', {
  default: {
    group: { initial: { rotate: 0 }, animate: { rotate: [0, -6, 4, 0], transition: { duration: 0.6, ease } } },
    body: {}, t1: drawIn(0), t2: drawIn(0.1), t3: drawIn(0.2), t4: drawIn(0.3),
  },
}, (v) => (<>
  <motion.path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" {...v('body')} />
  <motion.path d="m8.5 6.5 2-2" {...v('t1')} />
  <motion.path d="m11.5 9.5 2-2" {...v('t2')} />
  <motion.path d="m14.5 12.5 2-2" {...v('t3')} />
  <motion.path d="m17.5 15.5 2-2" {...v('t4')} />
</>));

export const WashingMachine = makeIcon('WashingMachine', {
  default: {
    drum: { initial: { rotate: 0 }, animate: { rotate: [0, 360], transition: { duration: 1, ease } } },
    knob: {}, light: {}, body: {},
  },
}, (v) => (<>
  <motion.path d="M3 6h3" {...v('knob')} />
  <motion.path d="M17 6h.01" {...v('light')} />
  <motion.rect width="18" height="20" x="3" y="2" rx="2" {...v('body')} />
  <motion.g {...v('drum')}>
    <circle cx="12" cy="13" r="5" />
    <path d="M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5" />
  </motion.g>
</>));

export const LayoutGrid = makeIcon('LayoutGrid', {
  default: { r1: pop(0), r2: pop(0.08), r3: pop(0.16), r4: pop(0.24) },
}, (v) => (<>
  <motion.rect width="7" height="7" x="3" y="3" rx="1" {...v('r1')} />
  <motion.rect width="7" height="7" x="14" y="3" rx="1" {...v('r2')} />
  <motion.rect width="7" height="7" x="14" y="14" rx="1" {...v('r3')} />
  <motion.rect width="7" height="7" x="3" y="14" rx="1" {...v('r4')} />
</>));

export const MapIcon = makeIcon('Map', {
  default: {
    group: { initial: { scaleX: 1 }, animate: { scaleX: [1, 0.92, 1.04, 1], transition: { duration: 0.6, ease } } },
    sheet: {}, foldR: {}, foldL: {},
  },
}, (v) => (<>
  <motion.path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" {...v('sheet')} />
  <motion.path d="M15 5.764v15" {...v('foldR')} />
  <motion.path d="M9 3.236v15" {...v('foldL')} />
</>));

export const ArrowLeftRight = makeIcon('ArrowLeftRight', {
  default: {
    top: { initial: { x: 0 }, animate: { x: [0, -2, 0], transition: { duration: 0.6, ease } } },
    bottom: { initial: { x: 0 }, animate: { x: [0, 2, 0], transition: { duration: 0.6, ease } } },
  },
}, (v) => (<>
  <motion.g {...v('top')}>
    <path d="M8 3 4 7l4 4" />
    <path d="M4 7h16" />
  </motion.g>
  <motion.g {...v('bottom')}>
    <path d="m16 21 4-4-4-4" />
    <path d="M20 17H4" />
  </motion.g>
</>));

export const Target = makeIcon('Target', {
  default: { outer: ring(0.92, 0.2), middle: ring(0.85, 0.1), center: ring(1.8, 0) },
}, (v) => (<>
  <motion.circle cx="12" cy="12" r="10" {...v('outer')} />
  <motion.circle cx="12" cy="12" r="6" {...v('middle')} />
  <motion.circle cx="12" cy="12" r="2" {...v('center')} />
</>));

const WINDOWS = ['M8 6h.01', 'M12 6h.01', 'M16 6h.01', 'M8 10h.01', 'M12 10h.01', 'M16 10h.01', 'M8 14h.01', 'M12 14h.01', 'M16 14h.01'];
export const Building = makeIcon('Building', {
  default: { body: {}, door: {}, ...Object.fromEntries(WINDOWS.map((_, k) => [`w${k}`, blink(k * 0.05)])) },
}, (v) => (<>
  <motion.rect x="4" y="2" width="16" height="20" rx="2" {...v('body')} />
  <motion.path d="M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" {...v('door')} />
  {WINDOWS.map((d, k) => <motion.path key={d} d={d} {...v(`w${k}`)} />)}
</>));

/* v26.1: enlace (copiar el enlace de un arriendo): los eslabones se acercan */
export const LinkIcon = makeIcon('Link', {
  default: {
    a: { initial: { x: 0, y: 0 }, animate: { x: [0, 1, 0], y: [0, -1, 0], transition: { duration: 0.5, ease } } },
    b: { initial: { x: 0, y: 0 }, animate: { x: [0, -1, 0], y: [0, 1, 0], transition: { duration: 0.5, ease } } },
  },
}, (v) => (<>
  <motion.path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" {...v('a')} />
  <motion.path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" {...v('b')} />
</>));

/* v26.2: comparar (dos columnas): la línea del medio se desliza como al poner dos cosas lado a lado */
export const Columns = makeIcon('Columns', {
  default: {
    mid: { initial: { x: 0 }, animate: { x: [0, -2, 2, 0], transition: { duration: 0.6, ease } } },
  },
}, (v) => (<>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <motion.path d="M12 3v18" {...v('mid')} />
</>));
