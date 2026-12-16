/* Documento de identidad del agente: cédula o RUC (v28.1).
   - Se sube al registrarse (o en el registro pendiente si entró con Google) y desde «Mi perfil».
   - El agente puede VERLO y ELIMINARLO. Al eliminarlo: la cuenta queda «Sin verificar» y sus arriendos publicados
     con cupo se PAUSAN (se ocultan del mapa); los ocupados siguen igual. Al subir otro, pasa a «En revisión» y,
     cuando queda verificado, esos arriendos vuelven a publicarse solos.
   - Cuenta real: Supabase Storage, bucket PRIVADO «documents» (migración 001): carpeta = id del usuario; solo el
     dueño (y un admin) puede leerlo, y se abre con un enlace firmado que caduca en 2 minutos.
     «Probar como…»: el archivo queda solo en memoria (no se sube a ningún lado).
   - Verificación: SIMULADA (~7 s). FUTURO: revisión real por un admin (panel con is_admin()) o un servicio de
     verificación de identidad (por ejemplo, comparar la cédula con la foto de perfil), con aviso en Privacidad. */
/* global S, L, store, toast, modal, mhead, closeModal, esc, ic, go */
import { bump } from '../store.js';
import { session } from '../cloud/account.js';
import { checkFile, RULES } from '../security/files.js';

const VERIFY_MS = 7000;
let demoUrl = null;      // archivo del modo prueba (solo en memoria)
let pendingFile = null;  // archivo elegido al registrarse, antes de que exista la cuenta
let busy = false;

const own = () => L.filter((l) => (S.user?.name === 'Carlos Ríos' ? (l.ag === 'carlos' || l.mine) : l.ag === 'me'));
const extOf = (f) => ((f.name.split('.').pop() || 'pdf').toLowerCase().replace('jpeg', 'jpg'));
const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export const docLabel = (d) => (d ? `${d.name} · ${kb(d.size || 0)}` : '');

function refresh() { store(); bump(); if (location.hash === '#agente') window.renderAgent?.(); window.dispatchEvent(new Event('nidu:doc')); }

/* Verificación simulada: al terminar, los arriendos pausados por falta de documento vuelven a publicarse */
function verifyLater() {
  setTimeout(() => {
    if (!S.doc || S.verif !== 'rev' || S.user?.role !== 'agente') return;
    S.verif = 'ok';
    const back = own().filter((l) => l.docPaused);
    back.forEach((l) => { l.st = true; l.docPaused = false; window.niduListingSaved?.(l, 'status'); });
    S.notifAgent.unshift({ t: 'Identidad verificada (simulación)', s: back.length ? `Tus ${back.length} arriendo${back.length > 1 ? 's' : ''} pausado${back.length > 1 ? 's' : ''} volvieron a publicarse` : 'Tus anuncios muestran la insignia de identidad revisada', h: 'ahora', k: 'verif' });
    toast('Documento verificado (simulación)');
    refresh();
  }, VERIFY_MS);
}

export async function uploadDoc(file) {
  const why = await checkFile(file, RULES.doc);
  if (why) { toast(why, 'error'); return false; }
  if (busy) return false;
  busy = true;
  const { sb, uid } = session();
  try {
    if (sb && uid) {
      const path = `${uid}/cedula-${Date.now()}.${extOf(file)}`;
      const up = await sb.storage.from('documents').upload(path, file, { contentType: file.type || undefined, upsert: false });
      if (up.error) throw up.error;
      if (S.doc?.path) await sb.storage.from('documents').remove([S.doc.path]); // solo se guarda uno
      S.doc = { name: file.name.slice(0, 80), size: file.size, type: file.type, at: new Date().toISOString(), path };
    } else {
      if (demoUrl) URL.revokeObjectURL(demoUrl);
      demoUrl = URL.createObjectURL(file);
      S.doc = { name: file.name.slice(0, 80), size: file.size, type: file.type, at: new Date().toISOString(), demo: true };
    }
  } catch (_) {
    busy = false; toast('No pudimos subir el documento. Revisa tu conexión e inténtalo de nuevo.', 'error'); return false;
  }
  busy = false;
  S.verif = 'rev';
  toast('Documento subido: en revisión');
  refresh(); verifyLater();
  return true;
}

export async function viewDoc() {
  const d = S.doc; if (!d) return;
  const { sb, uid } = session();
  if (d.path && sb && uid) {
    const w = window.open('', '_blank', 'noopener');
    const { data, error } = await sb.storage.from('documents').createSignedUrl(d.path, 120);
    if (error || !data?.signedUrl) { w?.close(); toast('No pudimos abrir el documento. Inténtalo de nuevo.', 'error'); return; }
    if (w) w.location = data.signedUrl; else location.assign(data.signedUrl);
    return;
  }
  if (demoUrl) { window.open(demoUrl, '_blank', 'noopener'); return; }
  toast('En modo prueba el archivo no se guarda: vuelve a subirlo para verlo', 'info');
}

function confirmDelete() {
  const pub = own().filter((l) => l.st && !l.rented);
  modal(`${mhead('Eliminar tu documento')}<div class="mb">
    <p>Se borrará <b>${esc(S.doc.name)}</b> y tu cuenta quedará <b>sin verificar</b>.</p>
    ${pub.length ? `<p class="mini">${pub.length > 1 ? `Tus <b>${pub.length} arriendos publicados con cupo</b> se pausarán` : 'Tu <b>arriendo publicado con cupo</b> se pausará'} (no aparecerán en el mapa) hasta que subas otro documento y quede verificado. Los arriendos ocupados no cambian.</p>` : '<p class="mini">No tienes arriendos publicados, así que nada se pausa.</p>'}
  </div><div class="mf"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button type="button" class="btn danger" data-doc="delGo">Eliminar documento</button></div>`);
}

async function deleteDoc() {
  const d = S.doc; if (!d) return;
  const { sb, uid } = session();
  if (d.path && sb && uid) {
    const { error } = await sb.storage.from('documents').remove([d.path]);
    if (error) { toast('No pudimos eliminar el documento. Inténtalo de nuevo.', 'error'); return; }
  }
  if (demoUrl) { URL.revokeObjectURL(demoUrl); demoUrl = null; }
  S.doc = null; S.verif = 'pend';
  const paused = own().filter((l) => l.st && !l.rented);
  paused.forEach((l) => { l.st = false; l.docPaused = true; window.niduListingSaved?.(l, 'status'); });
  S.notifAgent.unshift({ t: 'Documento eliminado', s: paused.length ? `Pausamos ${paused.length} arriendo${paused.length > 1 ? 's' : ''} hasta que subas otro documento` : 'Tu cuenta quedó sin verificar', h: 'ahora', k: 'verif' });
  closeModal(); toast('Documento eliminado. Tu cuenta quedó sin verificar');
  refresh();
}

export function installAgentDocs() {
  window.niduDocs = { upload: uploadDoc, view: viewDoc };
  /* «Probar como» agente: documento de ejemplo ya verificado */
  const demoDoc = () => { if (S.preview && S.user?.role === 'agente' && !S.doc) S.doc = { name: 'cedula-ejemplo.pdf', size: 182000, at: new Date().toISOString(), demo: true }; };
  window.addEventListener('hashchange', demoDoc);

  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-doc]');
    if (b) {
      const k = b.dataset.doc;
      if (k === 'view') viewDoc();
      if (k === 'del') confirmDelete();
      if (k === 'delGo') deleteDoc();
      return;
    }
    /* Sin documento no se puede volver a publicar un arriendo pausado */
    const t = e.target.closest?.('[data-act="toggleL"]');
    if (t && S.user?.role === 'agente' && !S.preview && !S.doc) {
      const l = L.find((x) => x.id === +t.dataset.id);
      if (l && !l.st) { e.preventDefault(); e.stopImmediatePropagation(); toast('Sube tu cédula o RUC en «Mi perfil» para volver a publicar tus arriendos', 'info'); }
    }
  }, true);

  /* Subir desde el perfil o el registro pendiente: <input type="file" data-doc-file> (ya revisado por fileGuard) */
  document.addEventListener('change', (e) => {
    const inp = e.target;
    if (inp?.matches?.('input[type=file][data-doc-file]') && inp.files?.[0]) { uploadDoc(inp.files[0]).finally(() => { inp.value = ''; }); }
    /* Registro con correo: se recuerda el archivo para subirlo cuando exista la cuenta */
    if (inp?.matches?.('input[type=file][data-up="ced"]') && inp.files?.[0]) pendingFile = inp.files[0];
  });

  window.addEventListener('nidu:signedin', () => {
    const { uid } = session();
    if (uid && pendingFile && !S.doc && S.user?.role === 'agente') { const f = pendingFile; pendingFile = null; uploadDoc(f); }
  });
}
