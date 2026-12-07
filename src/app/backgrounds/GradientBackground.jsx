/* Fondo degradado animado de Animate UI (registry/backgrounds/gradient), con los colores de NidU
   en lugar de su azul/morado/rosa. Se pausa fuera de pantalla, con la pestaña oculta o con movimiento reducido. */
import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { usePageVisible } from '@animate-ui/react/utils/use-page-visible';
import { ReducedMotionConfig, useShouldReduceMotion } from '@animate-ui/react/utils/motion';

const STATIC = '0% 50%';

function Content({ className = '', transition = { duration: 15, ease: 'easeInOut', repeat: Infinity }, ...props }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const pageVisible = usePageVisible();
  const reduce = useShouldReduceMotion();
  const playing = inView && pageVisible && !reduce;
  return (
    <motion.div ref={ref} data-slot="gradient-background" className={`nidu-gradient ${className}`.trim()}
      animate={{ backgroundPosition: playing ? [STATIC, '100% 50%', STATIC] : STATIC }}
      transition={playing ? transition : { duration: 0 }} {...props} />
  );
}

export default function GradientBackground(props) {
  return <ReducedMotionConfig><Content {...props} /></ReducedMotionConfig>;
}
