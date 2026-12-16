/* Eliminar un arriendo con el Alert Dialog de coss ui: pide confirmar antes de borrar y explica qué pasa.
   Un arriendo con inquilino no se puede eliminar (primero termina el contrato). */
import { useState } from 'react';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { bump } from '../../store.js';
import {
  AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup,
  AlertDialogTitle, AlertDialogTrigger,
} from '../../kit/coss/AlertDialog.jsx';
import '../../kit/kit.css';

function remove(l) {
  const L = G.L;
  const i = L.findIndex((x) => x.id === l.id);
  if (i < 0) return;
  L.splice(i, 1);
  window.niduListingSaved?.(l, 'delete'); // v29: también se borra de la base de datos (y sus fotos)
  G.S.fav.delete(l.id);
  G.S.cmp?.delete?.(l.id);
  G.store();
  G.toast(`«${l.t}» se eliminó de NidU`);
  bump();
}

export default function DeleteListing({ l }) {
  const [open, setOpen] = useState(false);
  if (l.rented) return null;
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger className="iconbtn ag-del" aria-label={`Eliminar ${l.t}`} title="Eliminar arriendo">
        <Icon name="i-trash" cls="sm" />
      </AlertDialogTrigger>
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar este arriendo?</AlertDialogTitle>
          <AlertDialogDescription>
            «{l.t}» dejará de verse en el mapa y en las búsquedas, y los estudiantes que lo guardaron ya no lo encontrarán.
            Si solo quieres ocultarlo por un tiempo, usa «Pausado». Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose className="btn ghost">Cancelar</AlertDialogClose>
          <button type="button" className="btn danger" onClick={() => { setOpen(false); setTimeout(() => remove(l), 200); }}>
            <Icon name="i-trash" cls="sm" />Eliminar arriendo
          </button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
