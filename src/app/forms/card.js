/* Tarjeta de pago: formato mientras se escribe, reglas de validación y aviso en vivo por campo.
   Los campos llevan data-card="num|exp|cvv|name" (public/js/ui.js, paymentBody). submitPay usa estas
   mismas reglas a través de window.NiduCard, así hay una sola fuente. */

const digits = (v) => v.replace(/\D/g, '');

/* Algoritmo de Luhn (disponible; el prototipo no lo exige). */
export function luhn(num) {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i -= 1) {
    let d = +num[i];
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

/* Solo se exigen 16 dígitos: en el prototipo no se comprueba si la tarjeta existe. */
export const validNumber = (v) => digits(v).length === 16;

export function parseExpiry(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v.trim());
  return m ? { mm: +m[1], yy: 2000 + +m[2] } : null;
}

/* Mes entre 01 y 12, no anterior al mes actual y como mucho 20 años adelante. */
export function validExpiry(v) {
  const e = parseExpiry(v);
  if (!e || e.mm < 1 || e.mm > 12) return false;
  const now = new Date();
  const current = now.getFullYear() * 12 + now.getMonth();
  const expiry = e.yy * 12 + (e.mm - 1);
  return expiry >= current && expiry <= current + 12 * 20;
}

export const validCvv = (v) => /^\d{3,4}$/.test(v.trim());
export const validName = (v) => /^[A-ZÁÉÍÓÚÑÜ]{2,}(?: [A-ZÁÉÍÓÚÑÜ]{2,})+$/.test(v.trim().replace(/\s+/g, ' '));
/* Marca por los primeros dígitos (rangos públicos de cada red), aunque el número no sea real. */
const BRANDS = [
  [/^4/, 'VISA'], [/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/, 'Mastercard'], [/^3[47]/, 'American Express'],
  [/^3(0[0-5]|[68])/, 'Diners Club'], [/^(6011|65|64[4-9])/, 'Discover'], [/^35(2[89]|[3-8])/, 'JCB'],
];
export const brandOf = (num) => (BRANDS.find(([re]) => re.test(num)) || [null, ''])[1];

const FORMAT = {
  num: (v) => digits(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '),
  exp: (v, deleting) => {
    let d = digits(v).slice(0, 4);
    if (d.length === 1 && +d > 1) d = `0${d}`; /* "4" → "04/" */
    if (d.length >= 3) return `${d.slice(0, 2)}/${d.slice(2)}`;
    if (d.length === 2 && !deleting) return `${d}/`; /* la barra aparece sola tras el mes */
    return d;
  },
  cvv: (v) => digits(v).slice(0, 4),
  name: (v) => v.toUpperCase().replace(/[^A-ZÁÉÍÓÚÑÜ ]/g, '').replace(/\s{2,}/g, ' ').slice(0, 26),
};
const VALID = { num: validNumber, exp: validExpiry, cvv: validCvv, name: validName };

function mark(input, state) {
  const fld = input.closest('.fld');
  if (!fld) return;
  fld.classList.toggle('ok', state === 'ok');
  fld.classList.toggle('e', state === 'bad');
  input.classList.toggle('err', state === 'bad');
  input.setAttribute('aria-invalid', String(state === 'bad'));
}

export function installCardFields() {
  window.NiduCard = { validNumber, validExpiry, validCvv, validName, brandOf };

  document.addEventListener('input', (e) => {
    const input = e.target;
    const kind = input?.dataset?.card;
    if (!kind) return;
    const deleting = e.inputType?.startsWith('delete');
    const next = FORMAT[kind](input.value, deleting);
    if (next !== input.value) input.value = next;
    if (VALID[kind](next)) mark(input, 'ok');
    else mark(input, input.closest('.fld')?.classList.contains('e') ? 'bad' : 'idle');
  });

  /* Al salir del campo se marca el error, no mientras la persona aún escribe. */
  document.addEventListener('focusout', (e) => {
    const input = e.target;
    const kind = input?.dataset?.card;
    if (!kind || !input.value) return;
    mark(input, VALID[kind](input.value) ? 'ok' : 'bad');
  });
}
