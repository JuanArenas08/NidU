/* Foto de perfil (v28).
   - Obligatoria en cuentas reales (estudiante y agente): si falta, al entrar aparece un aviso que no se puede cerrar.
     En el modo de demostración es opcional (se cambia desde el perfil, tocando la foto).
   - Reglas: JPG, PNG o WebP, máximo 5 MB, mínimo 400×400 px. Se recorta en cuadrado (zoom y arrastre) y se guarda
     como WebP de 512×512 (pesa ~30–60 KB).
   - Cuenta real: Supabase Storage, bucket «avatars», carpeta = id del usuario (migración 004, RLS por carpeta);
     la URL pública queda en profiles.avatar_url. Demostración: se guarda como imagen en el navegador.
   - Agentes que entran con Google: la foto de Google se usa automáticamente (handle_new_user, migración 004).
   FUTURO (no activo): validar que la foto tenga UN rostro real, de frente y sin filtros. Opciones: un servicio de
   detección facial (AWS Rekognition DetectFaces, Azure Face, Google Cloud Vision) llamado desde una Edge Function
   ANTES de publicar la foto; o un modelo en el navegador (MediaPipe Face Detector) como primer filtro. Con eso también
   se podría comparar con la cédula para verificar identidad (requiere consentimiento explícito y aviso en Privacidad). */
/* global S, modal, mhead, closeModal, toast, store, ic */
import { session } from '../cloud/account.js';
import { bump } from '../store.js';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX = 5 * 1024 * 1024; const MIN = 400; const OUT = 512; const VIEW = 260;
let st = null; // { img, scale, min, x, y }

function draw() {
  const c = document.getElementById('avCv'); if (!c || !st) return;
  const g = c.getContext('2d'); const d = c.width;
  g.clearRect(0, 0, d, d);
  g.drawImage(st.img, st.x, st.y, st.img.width * st.scale, st.img.height * st.scale);
}
const clamp = () => {
  const d = VIEW * 2; const w = st.img.width * st.scale; const h = st.img.height * st.scale;
  st.x = Math.min(0, Math.max(d - w, st.x)); st.y = Math.min(0, Math.max(d - h, st.y));
};
function zoomTo(z) {
  const d = VIEW * 2; const prev = st.scale; st.scale = st.min * z;
  st.x = d / 2 - (d / 2 - st.x) * (st.scale / prev); st.y = d / 2 - (d / 2 - st.y) * (st.scale / prev);
  clamp(); draw();
}

function view(required) {
  return `${required ? `<div class="mh"><h3 id="mtitle">Sube tu foto de perfil</h3></div>` : mhead('Foto de perfil')}<div class="mb av-mb">
    <p class="mini">${required ? 'Es obligatoria: ayuda a que agentes y estudiantes sepan con quién hablan. ' : ''}Usa una foto tuya, de frente y con buena luz. JPG, PNG o WebP, hasta 5 MB y mínimo 400×400 px.</p>
    <label class="av-drop" id="avDrop"><input type="file" id="avFile" accept="image/jpeg,image/png,image/webp" hidden>
      ${ic('i-camera')}<b>Elegir foto</b><small>o arrástrala aquí</small></label>
    <div class="av-crop" id="avCrop" hidden>
      <canvas id="avCv" width="${VIEW * 2}" height="${VIEW * 2}" aria-label="Vista previa: arrastra para encuadrar"></canvas>
      <label class="av-zoom">${ic('i-search', 'xs')}<span class="sr">Zoom</span><input type="range" id="avZoom" min="1" max="3" step="0.01" value="1"></label>
      <button type="button" class="linkbtn" id="avOther">Elegir otra foto</button>
    </div>
    <p class="av-err" id="avErr" role="alert" hidden></p>
  </div><div class="mf">${required ? '' : '<button type="button" class="btn ghost" data-act="close">Cancelar</button>'}<button type="button" class="btn pri" id="avSave" disabled>Guardar foto</button></div>`;
}

function err(t) { const e = document.getElementById('avErr'); if (e) { e.textContent = t; e.hidden = !t; } }

function load(file) {
  err('');
  if (!file) return;
  if (!TYPES.includes(file.type)) { err('Formato no válido. Usa JPG, PNG o WebP.'); return; }
  if (file.size > MAX) { err('La foto pesa más de 5 MB. Elige una más liviana.'); return; }
  const url = URL.createObjectURL(file); const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    if (img.width < MIN || img.height < MIN) { err(`La foto es muy pequeña (${img.width}×${img.height}). Mínimo ${MIN}×${MIN} px.`); return; }
    const d = VIEW * 2; const min = d / Math.min(img.width, img.height);
    st = { img, scale: min, min, x: (d - img.width * min) / 2, y: (d - img.height * min) / 2 };
    document.getElementById('avDrop').hidden = true; document.getElementById('avCrop').hidden = false;
    document.getElementById('avZoom').value = 1; document.getElementById('avSave').disabled = false;
    draw();
  };
  img.onerror = () => { URL.revokeObjectURL(url); err('No pudimos abrir esa imagen. Prueba con otra.'); };
  img.src = url;
}

function wire(required) {
  const f = document.getElementById('avFile'); const drop = document.getElementById('avDrop'); const cv = document.getElementById('avCv');
  f.addEventListener('change', () => load(f.files[0]));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('on'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('on'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('on'); load(e.dataTransfer.files[0]); });
  document.getElementById('avZoom').addEventListener('input', (e) => zoomTo(+e.target.value));
  document.getElementById('avOther').addEventListener('click', () => { f.value = ''; f.click(); });
  let drag = null;
  cv.addEventListener('pointerdown', (e) => { if (!st) return; cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return; const k = cv.width / cv.clientWidth;
    st.x += (e.clientX - drag.x) * k; st.y += (e.clientY - drag.y) * k; drag = { x: e.clientX, y: e.clientY }; clamp(); draw();
  });
  ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { drag = null; }));
  document.getElementById('avSave').addEventListener('click', (e) => save(e.currentTarget, required));
}

/* Recorte final: 512×512 WebP */
function output() {
  const c = document.createElement('canvas'); c.width = OUT; c.height = OUT;
  const k = OUT / (VIEW * 2);
  c.getContext('2d').drawImage(st.img, st.x * k, st.y * k, st.img.width * st.scale * k, st.img.height * st.scale * k);
  return c;
}

async function save(btn, required) {
  if (!st) return;
  btn.disabled = true; btn.textContent = 'Guardando…';
  const c = output();
  const { sb, uid } = session();
  try {
    if (sb && uid) {
      const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.86));
      const path = `${uid}/avatar.webp`;
      const up = await sb.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/webp', cacheControl: '3600' });
      if (up.error) throw up.error;
      const url = `${sb.storage.from('avatars').getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
      const r = await sb.from('profiles').update({ avatar_url: url }).eq('id', uid);
      if (r.error) throw r.error;
      S.user.avatar = url;
    } else {
      S.user.avatar = c.toDataURL('image/webp', 0.82);
    }
  } catch (_) {
    btn.disabled = false; btn.textContent = 'Guardar foto';
    err('No pudimos subir la foto. Revisa tu conexión e inténtalo de nuevo.'); return;
  }
  st = null; lock(false); store(); bump(); window.render?.(); window.dispatchEvent(new Event('nidu:avatar'));
  closeModal(); toast('Foto de perfil actualizada');
}

const lock = (on) => { const ov = document.getElementById('ov'); if (ov) ov.dataset.lock = on ? '1' : ''; };
const locked = () => { const ov = document.getElementById('ov'); return ov?.dataset.lock === '1' && ov.classList.contains('on'); };

export function avatarModal(required = false) {
  st = null;
  modal(view(required));
  lock(required); // obligatoria: no se cierra con Esc ni tocando afuera
  wire(required);
}

export function installAvatar() {
  window.niduAvatarModal = avatarModal;
  const origClose = window.closeModal;
  window.closeModal = (...a) => (locked() ? undefined : origClose(...a)); // la foto obligatoria no se cierra
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-avatar-edit]')) avatarModal(false); });
  /* Bloquea el cierre del aviso obligatorio */
  const block = (e) => {
    if (!locked()) return;
    if (e.type === 'keydown' && e.key !== 'Escape') return;
    if (e.type === 'click' && !(e.target.id === 'ov' || e.target.closest?.('[data-act="close"]'))) return;
    e.preventDefault(); e.stopImmediatePropagation();
  };
  document.addEventListener('keydown', block, true);
  document.addEventListener('click', block, true);
  /* Cuenta real sin foto: se pide al entrar */
  window.addEventListener('nidu:signedin', () => {
    const { uid } = session();
    if (window.niduOnboard?.needed()) return; // la foto se pide dentro del registro pendiente
    if (uid && S.user && !S.user.avatar) setTimeout(() => { if (!document.getElementById('ov')?.classList.contains('on')) avatarModal(true); }, 900);
  });
}
