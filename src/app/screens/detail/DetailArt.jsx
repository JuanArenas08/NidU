/* Ilustraciones pequeñas del detalle (v24), en el estilo de las de la portada: formas simples con los colores
   de NidU. Reemplazan a los íconos de las fichas «Lo esencial». Tamaño fijo de 52 px para no saturar. */
const D = () => (
  <defs>
    <linearGradient id="da-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4C8DFF" /><stop offset="1" stopColor="#0469E6" /></linearGradient>
    <linearGradient id="da-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD66B" /><stop offset="1" stopColor="#F29A00" /></linearGradient>
    <linearGradient id="da-green" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4FD39A" /><stop offset="1" stopColor="#12A150" /></linearGradient>
    <linearGradient id="da-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF8A7E" /><stop offset="1" stopColor="#D9443A" /></linearGradient>
  </defs>
);
const svg = (label, children) => (
  <svg className="da" viewBox="0 0 52 52" role="img" aria-label={label}><D />{children}</svg>
);
const TONE = { good: 'url(#da-green)', mid: 'url(#da-gold)', bad: 'url(#da-red)' };

/* Precio frente a tu presupuesto: billetera con una moneda del color del veredicto */
export const ArtWallet = ({ k = 'good' }) => svg('Billetera', <>
  <rect x="6" y="15" width="36" height="26" rx="7" fill="url(#da-blue)" />
  <path d="M10 15 L32 8 a3 3 0 0 1 3.7 2 L37 15 Z" fill="#9CC2FF" />
  <rect x="30" y="23" width="14" height="10" rx="4" fill="#07275C" />
  <circle cx="36" cy="28" r="2" fill="#9CC2FF" />
  <circle cx="40" cy="40" r="8" fill={TONE[k]} stroke="#fff" strokeWidth="2" />
  <text x="40" y="43.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" fontFamily="inherit">$</text>
</>);

/* Bus a tu universidad */
export const ArtBus = () => svg('Bus', <>
  <rect x="7" y="10" width="38" height="28" rx="8" fill="url(#da-blue)" />
  <rect x="11" y="15" width="13" height="9" rx="2.5" fill="#CFE0FF" /><rect x="28" y="15" width="13" height="9" rx="2.5" fill="#CFE0FF" />
  <rect x="7" y="28" width="38" height="4" fill="#07275C" opacity=".35" />
  <circle cx="16" cy="40" r="4.5" fill="#07275C" /><circle cx="36" cy="40" r="4.5" fill="#07275C" />
  <circle cx="16" cy="40" r="1.8" fill="#9CC2FF" /><circle cx="36" cy="40" r="1.8" fill="#9CC2FF" />
  <rect x="38" y="6" width="9" height="6" rx="2" fill="url(#da-gold)" />
</>);

/* Caminando (arriendos muy cerca) */
export const ArtWalk = () => svg('Caminando', <>
  <circle cx="27" cy="10" r="5" fill="url(#da-gold)" />
  <path d="M26 17 L22 30 L28 34 L26 46" fill="none" stroke="url(#da-blue)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  <path d="M24 22 L16 28 M27 21 L35 27 M22 30 L16 44" fill="none" stroke="url(#da-blue)" strokeWidth="4.5" strokeLinecap="round" />
</>);

/* Seguridad de la zona: escudo del color del índice */
export const ArtShield = ({ k = 'mid' }) => svg('Escudo', <>
  <path d="M26 5 L43 11 V25 C43 36 35 43 26 47 C17 43 9 36 9 25 V11 Z" fill={TONE[k]} />
  <path d="M26 9 L39 14 V25 C39 33 33 39 26 42 Z" fill="#fff" opacity=".18" />
  <path d="M18 25 l6 6 l10 -11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
</>);

/* Opiniones: globo con estrella */
export const ArtReviews = () => svg('Opiniones', <>
  <path d="M8 12 a6 6 0 0 1 6-6 h24 a6 6 0 0 1 6 6 v16 a6 6 0 0 1-6 6 H22 l-9 8 v-8 h1 a6 6 0 0 1-6-6 Z" fill="url(#da-blue)" />
  <path d="M26 11 l2.9 5.9 6.5 .9 -4.7 4.6 1.1 6.5 -5.8 -3.1 -5.8 3.1 1.1 -6.5 -4.7 -4.6 6.5 -.9 Z" fill="url(#da-gold)" />
</>);
