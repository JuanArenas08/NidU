/* OTP Input de Rare UI (https://rareui.com/components/otpinput), adaptado a NidU:
   clases propias en lugar de Tailwind y colores de la marca. Lógica y animaciones sin cambios.
   Copyright (c) 2026 Swami Malode. Licencia MIT + Commons Clause License Condition v1.0 + Attribution:
   se puede usar dentro de NidU, no se revende ni redistribuye; se acredita con un enlace visible a
   https://rareui.com en Créditos y licencias. Este aviso no debe quitarse. */
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const PATTERNS = { numbers: /^[0-9]$/, letters: /^[a-zA-Z]$/, both: /^[a-zA-Z0-9]$/ };
const SUCCESS = 'var(--good)';
const PX = 52;
const RADIUS = 14;
const ROLL_SPRING = { type: 'spring', stiffness: 500, damping: 34 };
const CARET_SPRING = { type: 'spring', stiffness: 500, damping: 40 };
const BLINK = { duration: 1.1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: 'linear' };
const ROLL = { initial: { y: '110%' }, exit: (cleared) => ({ y: cleared ? '110%' : '-110%' }) };
const SHAKE = [0, -5, 4, -2, 0];

const toSlots = (code, length) => Array.from({ length }, (_, i) => code[i] ?? '');

export default function OtpInput({
  length = 6, defaultValue = '', onChange, onComplete, type = 'numbers', status = 'idle',
  mask = false, disabled, autoFocus, className = '', ...props
}) {
  const [slots, setSlots] = useState(() => toSlots(defaultValue, length));
  const [cleared, setCleared] = useState(false);
  const [focused, setFocused] = useState(null);
  const [caretX, setCaretX] = useState(0);
  const inputs = useRef([]);
  const cells = useRef([]);
  const editingAt = useRef(null); /* la casilla a la que la persona se movió a propósito */
  const reduceMotion = useReducedMotion();
  const numeric = type === 'numbers';
  const caretVisible = focused !== null && !slots[focused];

  const commit = (next) => {
    setSlots(next);
    const code = next.join('');
    onChange?.(code);
    if (next.every(Boolean)) onComplete?.(code);
  };
  const setCharAt = (index, char) => { setCleared(!char); commit(slots.map((s, i) => (i === index ? char : s))); };
  const focusAt = (index) => {
    const input = inputs.current[Math.min(Math.max(index, 0), length - 1)];
    input?.focus();
    input?.select();
  };
  const fill = (index, chars) => {
    const room = Math.min(chars.length, length - index);
    const next = [...slots];
    chars.slice(0, room).forEach((c, i) => { next[index + i] = c; });
    setCleared(false);
    commit(next);
    editingAt.current = null;
    focusAt(index + room);
  };
  const handleChange = (index, raw) => {
    const chars = raw.split('').filter((c) => PATTERNS[type].test(c));
    if (!chars.length) return;
    const typed = chars.length === 1 ? chars[0] : chars.length === 2 && chars[0] === slots[index] ? chars[1] : null;
    if (typed === null) { fill(index, chars); return; } /* pegado o autocompletado del SMS */
    if (slots.every(Boolean) && editingAt.current !== index) return;
    setCharAt(index, typed);
    editingAt.current = null;
    focusAt(index + 1);
  };
  const handleKeyDown = (index, e) => {
    const actions = {
      ArrowLeft: () => { editingAt.current = Math.max(index - 1, 0); focusAt(index - 1); },
      ArrowRight: () => { editingAt.current = Math.min(index + 1, length - 1); focusAt(index + 1); },
      Backspace: () => {
        if (slots[index]) setCharAt(index, '');
        else if (index > 0) { setCharAt(index - 1, ''); focusAt(index - 1); }
      },
    };
    const action = actions[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  };
  const handlePaste = (index, e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').split('').filter((c) => PATTERNS[type].test(c));
    if (pasted.length) fill(index, pasted);
  };
  /* un clic después del primer hueco cae en el hueco: el código queda seguido */
  const handlePointerDown = (index, e) => {
    const firstEmpty = slots.findIndex((s) => !s);
    const target = firstEmpty === -1 ? index : Math.min(index, firstEmpty);
    editingAt.current = target;
    if (target === index) return;
    e.preventDefault();
    focusAt(target);
  };

  return (
    <div data-slot="otp-input" data-status={status} className={`otp ${className}`.trim()} {...props}>
      <motion.div className="otp-row" data-slot="otp-input-row"
        onFocus={(e) => {
          const index = inputs.current.indexOf(e.target);
          const cell = cells.current[index];
          setFocused(index);
          if (cell) setCaretX(cell.offsetLeft + cell.offsetWidth / 2);
        }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(null); }}
        animate={{ x: status === 'error' && !reduceMotion ? SHAKE : 0 }} transition={{ duration: 0.32, ease: 'easeOut' }}>
        {slots.map((slot, index) => (
          <div key={index} ref={(el) => { cells.current[index] = el; }} className="otp-cell" data-filled={Boolean(slot)}>
            <input ref={(el) => { inputs.current[index] = el; }} className={`otp-slot is-${status}`} data-filled={Boolean(slot)}
              value={slot} onChange={(e) => handleChange(index, e.target.value)} onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={(e) => handlePaste(index, e)} onPointerDown={(e) => handlePointerDown(index, e)} onFocus={(e) => e.target.select()}
              type={mask ? 'password' : 'text'} inputMode={numeric ? 'numeric' : 'text'} autoComplete={index === 0 ? 'one-time-code' : 'off'}
              autoFocus={autoFocus && index === 0} disabled={disabled} aria-label={`Dígito ${index + 1} de ${length}`} />
            <AnimatePresence>
              {status === 'success' && (
                <motion.svg aria-hidden className="otp-ring" viewBox={`0 0 ${PX} ${PX}`} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <motion.rect x={1} y={1} width={PX - 2} height={PX - 2} rx={RADIUS - 1} fill="none" stroke={SUCCESS} strokeWidth={2}
                    initial={reduceMotion ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: 'easeOut', delay: 0.15 + index * 0.05 }} />
                </motion.svg>
              )}
            </AnimatePresence>
            <span className="otp-char-box">
              <AnimatePresence initial={false} custom={cleared}>
                {slot && (
                  <motion.span key={slot} custom={cleared} variants={ROLL} initial={reduceMotion ? false : 'initial'} animate={{ y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : 'exit'} transition={reduceMotion ? { duration: 0 } : ROLL_SPRING} className="otp-char">
                    {mask ? '•' : slot}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </div>
        ))}
        {caretVisible && (
          <motion.span aria-hidden className="otp-caret" initial={false}
            animate={{ x: caretX - 1, y: '-50%', opacity: [1, 1, 0, 0] }}
            transition={{ x: reduceMotion ? { duration: 0 } : CARET_SPRING, opacity: BLINK }} />
        )}
      </motion.div>
    </div>
  );
}
