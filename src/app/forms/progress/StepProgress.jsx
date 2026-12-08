/* Etapas del registro como barra de progreso (celular y tablet): «Paso 1 · Tus datos» a la izquierda,
   «1 de 5» a la derecha y la barra debajo. Usa el Progress de coss ui. */
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from './Progress.jsx';
import './progress.css';

export default function StepProgress({ steps, current, className = '' }) {
  const n = steps.length;
  return (
    <Progress className={`stepprog ${className}`.trim()} value={current + 1} max={n}
      getAriaValueText={() => `Paso ${current + 1} de ${n}: ${steps[current]}`}>
      <div className="stepprog-row">
        <ProgressLabel>Paso {current + 1} · {steps[current]}</ProgressLabel>
        <ProgressValue>{() => `${current + 1} de ${n}`}</ProgressValue>
      </div>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  );
}
