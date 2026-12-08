/* Código por SMS dentro de la ventana "Verifica tu número" (public/js, smsVerify).
   Escribe el código en el campo oculto #smsCode, que sigue leyendo app.js (acción smsOk),
   y al completar los 6 dígitos muestra el éxito y verifica sola. */
import { useRef, useState } from 'react';
import OtpInput from './OtpInput.jsx';

export default function OtpIsland({ el }) {
  const [status, setStatus] = useState('idle');
  const timer = useRef(0);
  const target = () => document.getElementById(el.dataset.target);
  const write = (code) => { const t = target(); if (t) t.value = code; el.closest('.fld')?.classList.remove('e'); };
  return (
    <OtpInput length={6} autoFocus status={status} aria-labelledby={el.dataset.label}
      onChange={(code) => { clearTimeout(timer.current); write(code); setStatus('idle'); }}
      onComplete={(code) => {
        write(code);
        setStatus('success');
        timer.current = setTimeout(() => document.querySelector('#modal [data-act="smsOk"]')?.click(), 800);
      }} />
  );
}
