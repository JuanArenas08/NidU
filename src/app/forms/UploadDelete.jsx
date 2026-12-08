/* Botón de borrar de Rare UI para acciones que se confirman en el mismo botón:
   - quitar un archivo subido (data-k="ced") → acción uplClear;
   - eliminar la cuenta (data-act-target="delAcct2") → la acción de siempre en public/js/app.js.
   Al confirmar deja ver el visto un instante y luego ejecuta la acción. */
import DeleteButton from './DeleteButton.jsx';

export default function UploadDelete({ el }) {
  const { k, actTarget, label } = el.dataset;
  const selector = actTarget ? `[data-act="${actTarget}"]` : `[data-act="uplClear"][data-k="${k}"]`;
  const run = () => setTimeout(() => document.querySelector(selector)?.click(), 700);
  return <DeleteButton label={label || 'Quitar el archivo y elegir otro'} onConfirm={run} />;
}
