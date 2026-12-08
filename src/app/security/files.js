/* Archivos subidos (v25): solo los tipos pedidos y con tamaño máximo.
   Se revisa la extensión, el tipo que informa el navegador y los primeros bytes del archivo
   (un .exe renombrado a .pdf no pasa). Supabase Storage repite estos límites en el servidor (supabase/schema.sql). */
const MB = 1024 * 1024;
const SIG = {
  pdf: [[0x25, 0x50, 0x44, 0x46]], // %PDF
  jpg: [[0xff, 0xd8, 0xff]],
  png: [[0x89, 0x50, 0x4e, 0x47]],
  webp: [[0x52, 0x49, 0x46, 0x46]], // RIFF....WEBP (se revisa abajo)
};
const TYPES = {
  pdf: { ext: ['pdf'], mime: ['application/pdf'] },
  jpg: { ext: ['jpg', 'jpeg'], mime: ['image/jpeg'] },
  png: { ext: ['png'], mime: ['image/png'] },
  webp: { ext: ['webp'], mime: ['image/webp'] },
};
/* Qué acepta cada campo: documentos (cédula, escrituras) y fotos de arriendos. */
export const RULES = {
  doc: { kinds: ['pdf', 'jpg', 'png', 'webp'], max: 5 * MB, label: 'PDF, JPG, PNG o WebP de hasta 5 MB' },
  photo: { kinds: ['jpg', 'png', 'webp'], max: 8 * MB, label: 'fotos JPG, PNG o WebP de hasta 8 MB' },
};

async function sniff(file) {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const starts = (sig) => sig.every((v, i) => b[i] === v);
  for (const [k, list] of Object.entries(SIG)) {
    if (list.some(starts)) {
      if (k === 'webp' && String.fromCharCode(...b.slice(8, 12)) !== 'WEBP') continue;
      return k;
    }
  }
  return '';
}

/* Devuelve '' si el archivo sirve, o el motivo para mostrarlo. */
export async function checkFile(file, rule = RULES.doc) {
  if (!file) return 'No se eligió ningún archivo.';
  if (file.size === 0) return 'El archivo está vacío.';
  if (file.size > rule.max) return `«${file.name}» pesa ${(file.size / MB).toFixed(1)} MB. Solo se aceptan ${rule.label}.`;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const kind = await sniff(file);
  const t = kind && TYPES[kind];
  const ok = t && rule.kinds.includes(kind) && t.ext.includes(ext) && (!file.type || t.mime.includes(file.type));
  return ok ? '' : `«${file.name}» no es un archivo válido. Solo se aceptan ${rule.label}.`;
}

const ruleFor = (input) => (input.dataset.up || !/image\/\*|image\/(jpeg|png|webp)/.test(input.accept) || /pdf/.test(input.accept) ? RULES.doc : RULES.photo);

export function installFileGuard() {
  /* Fase de captura: se detiene el cambio, se revisan los archivos y, si todos sirven, se vuelve a lanzar el evento. */
  window.addEventListener('change', async (e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'file') return;
    if (input.dataset.checked === '1') { delete input.dataset.checked; return; }
    e.stopImmediatePropagation();
    const rule = ruleFor(input);
    const files = [...(input.files || [])];
    for (const f of files) {
      const why = await checkFile(f, rule);
      if (why) { window.toast?.(why, 'error'); input.value = ''; return; }
    }
    input.dataset.checked = '1';
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, true);
}
