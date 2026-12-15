/* Enlaces profundos (v26): «Copiar enlace» de un arriendo → …/NidU/#arriendo/ID.
   Al abrirlo, public/js/ui.js (render) muestra ese arriendo; sin sesión, primero se pide entrar. */
/* global toast */
export function listingUrl(id) {
  const base = (window.NIDU_CONFIG && window.NIDU_CONFIG.siteUrl) || location.href.split('#')[0];
  return `${base}#arriendo/${id}`;
}
export function installShare() {
  window.addEventListener('click', async (e) => {
    const b = e.target.closest?.('[data-act="copyLink"]');
    if (!b) return;
    const url = listingUrl(b.dataset.id);
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: document.title, url }); return; }
      await navigator.clipboard.writeText(url);
      toast('Enlace copiado');
    } catch (err) {
      if (err && err.name === 'AbortError') return;      // se canceló el menú de compartir
      toast(`Copia este enlace: ${url}`, 'info');
    }
  });
}
