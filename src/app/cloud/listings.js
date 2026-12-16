/* Arriendos compartidos entre cuentas (v29).
   - Lo que publica un agente con cuenta real se guarda en Supabase (tabla listings) y lo ven todos los estudiantes,
     junto a los arriendos de ejemplo del prototipo (esos llevan la etiqueta «Ejemplo»).
   - Seguridad:
     · La base de datos decide quién puede escribir (RLS: solo el agente dueño) y valida cada campo (migración 005).
     · Aquí, además, TODO lo que llega de la base se limpia antes de mostrarse: textos sin < > " ` (no se puede
       inyectar HTML ni scripts aunque alguien escriba directo a la API), listas cerradas para tipo, zona, baño y
       servicios, números dentro de rango y fotos solo del bucket de NidU.
     · Del agente solo se muestra su nombre (función listing_agents); teléfono, correo y documento no salen.
   - Lo que sigue siendo de ejemplo (solo en el navegador): chats, visitas, solicitudes, reseñas e inquilinos.
     FUTURO: pasar chats y solicitudes a tablas con RLS (messages ya existe en la migración 001) y avisos en vivo
     con Supabase Realtime.
   - «Probar como…» nunca toca la base de datos. */
/* global S, L, REV, AGENTS, TYPES, SVC, ZAVG, geoXY, geoLL, toast, initials */
import { client, cloudOn, friendly } from './client.js';
import { session } from './account.js';
import { bump } from '../store.js';

const BASE = 100000; // id en la página = 100000 + id en la base (no choca con los de ejemplo)
const COLS = 'id, agent_id, title, kind, zone, price, m2, bath, services, conds, descr, mode, cap, share_ok, lat, lng, photos, status, created_at';
const url = window.NIDU_CONFIG?.supabase?.url || '';
const PHOTO_RE = new RegExp(`^${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/storage/v1/object/public/listing-photos/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$`);
const COLORS = ['#07275C', '#0469E6', '#7C5CC4', '#2F8F6B', '#B8572B'];
const MAX_PX = 1600;  // lado mayor de cada foto subida
const MAX_PHOTOS = 8;

/* ---------- limpiar lo que llega del servidor ---------- */
const clean = (v, max) => String(v ?? '').replace(/[<>"`\u0000-\u001f\u007f]/g, '').replace(/'/g, '’').trim().slice(0, max);
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || lo)));
const monthYear = (iso) => { const d = new Date(iso); return Number.isNaN(+d) ? '—' : d.toLocaleDateString('es-EC', { month: 'long', year: 'numeric' }); };

function toApp(r, me, agents) {
  const type = Object.keys(TYPES).includes(r.kind) ? r.kind : null;
  const zone = Object.keys(ZAVG).includes(r.zone) ? r.zone : null;
  const price = int(r.price, 40, 3000);
  const lat = Number(r.lat); const lng = Number(r.lng);
  if (!type || !zone || price == null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const { x, y } = geoXY(lat, lng);
  if (!(x >= 0 && x <= 1000 && y >= 0 && y <= 680)) return null; // fuera del mapa de Guayaquil
  const own = !!me && r.agent_id === me;
  const key = own ? 'me' : `u:${r.agent_id}`;
  if (!own) {
    const a = agents.get(r.agent_id);
    if (!a) return null; // sin agente público (cuenta borrada o sin arriendos activos)
    const n = clean(a.full_name, 80) || 'Agente';
    AGENTS[key] = {
      n, ini: (initials(n) || 'A').toUpperCase(), col: COLORS[r.agent_id.charCodeAt(0) % COLORS.length], v: false, r: 0, rv: 0,
      ph: '—', email: '', agency: 'Agente en NidU', lic: 'Verificación de documento simulada en el prototipo',
      joined: monthYear(a.joined), bio: 'Agente con cuenta real en NidU.', real: true,
    };
  }
  const photos = (Array.isArray(r.photos) ? r.photos : []).filter((p) => typeof p === 'string' && PHOTO_RE.test(p)).slice(0, MAX_PHOTOS);
  const mode = r.mode === 'entero' ? 'entero' : 'pieza';
  const cid = int(r.id, 1, 1e12);
  if (cid == null) return null;
  return {
    id: BASE + cid, cid, cloud: true, ag: key, mine: own,
    t: clean(r.title, 90) || 'Arriendo', type, zone, x: Math.round(x), y: Math.round(y), lat, lng,
    price, m2: int(r.m2, 6, 400) || 10, bath: r.bath === 'Compartido' ? 'Compartido' : 'Privado',
    sv: (Array.isArray(r.services) ? r.services : []).filter((k) => Object.prototype.hasOwnProperty.call(SVC, k)),
    cond: (Array.isArray(r.conds) ? r.conds : []).map((c) => clean(c, 90)).filter(Boolean).slice(0, 6),
    desc: clean(r.descr, 1200) || 'Arriendo publicado en NidU.',
    mode, cap: mode === 'pieza' ? 1 : (int(r.cap, 1, 5) || 1), shareOk: mode === 'entero' && !!r.share_ok,
    img: photos[0], imgs: photos, pal: cid % 5, views: 0, contacts: 0,
    st: r.status === 'activo', isNew: Date.now() - new Date(r.created_at) < 7 * 864e5, vph: false,
  };
}

/* ---------- leer ---------- */
let loading = null;
export async function loadListings() {
  if (loading) return loading;
  loading = (async () => {
    const sb = await client();
    if (!sb) return;
    const me = session().uid;
    const { data, error } = await sb.from('listings').select(COLS).order('created_at', { ascending: false }).limit(300);
    if (error || !Array.isArray(data)) return;
    const ids = [...new Set(data.map((r) => r.agent_id).filter((a) => a && a !== me))].slice(0, 100);
    const agents = new Map();
    if (ids.length) {
      const r = await sb.rpc('listing_agents', { ids });
      (r.data || []).forEach((a) => agents.set(a.id, a));
    }
    const list = data.map((r) => toApp(r, me, agents)).filter(Boolean);
    for (let i = L.length - 1; i >= 0; i -= 1) if (L[i].cloud) L.splice(i, 1);
    L.unshift(...list);
    list.forEach((l) => { if (!REV[l.id]) REV[l.id] = []; });
    bump(); window.render?.();
  })().finally(() => { loading = null; });
  return loading;
}

/* ---------- fotos: se comprimen en el navegador (WebP, máx. 1600 px) y se suben a la carpeta del agente ---------- */
function toWebp(src) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, MAX_PX / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); // redibujar también quita los metadatos (ubicación GPS de la foto)
      c.toBlob((b) => (b ? ok(b) : fail(new Error('foto'))), 'image/webp', 0.82);
    };
    img.onerror = () => fail(new Error('foto'));
    img.src = src;
  });
}
async function uploadPhotos(sb, uid, imgs) {
  const out = [];
  for (const [i, s] of (imgs || []).slice(0, MAX_PHOTOS).entries()) {
    if (PHOTO_RE.test(s)) { out.push(s); continue; } // ya estaba subida
    if (!/^blob:/.test(s)) continue;                   // ilustraciones de ejemplo: no se suben
    const blob = await toWebp(s);
    const path = `${uid}/${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}.webp`;
    const { error } = await sb.storage.from('listing-photos').upload(path, blob, { contentType: 'image/webp', upsert: false });
    if (error) throw error;
    out.push(sb.storage.from('listing-photos').getPublicUrl(path).data.publicUrl);
  }
  return out;
}
async function removePhotos(sb, uid, urls) {
  const paths = (urls || []).filter((u) => PHOTO_RE.test(u)).map((u) => u.split('/listing-photos/')[1]).filter((p) => p.startsWith(`${uid}/`));
  if (paths.length) await sb.storage.from('listing-photos').remove(paths);
}

/* ---------- escribir ---------- */
const rowOf = (l, photos) => {
  const { lat, lng } = geoLL(l.x, l.y);
  return {
    title: clean(l.t, 90), kind: l.type, zone: l.zone, price: clamp(l.price, 40, 3000), m2: clamp(l.m2, 6, 400),
    bath: l.bath === 'Compartido' ? 'Compartido' : 'Privado', services: (l.sv || []).filter((k) => SVC[k]),
    conds: (l.cond || []).map((c) => clean(c, 90)).filter(Boolean).slice(0, 6), descr: clean(l.desc, 1200) || null,
    mode: l.mode === 'entero' ? 'entero' : 'pieza', cap: l.mode === 'entero' ? clamp(l.cap, 1, 5) : 1,
    share_ok: l.mode === 'entero' && !!l.shareOk, lat: +lat.toFixed(6), lng: +lng.toFixed(6),
    status: l.st ? 'activo' : 'pausado', ...(photos ? { photos } : {}),
  };
};
function rekey(l, cid) {
  const old = l.id; l.id = BASE + cid; l.cid = cid; l.cloud = true;
  if (REV[old]) { REV[l.id] = REV[old]; delete REV[old]; }
  (S.notifStudent || []).forEach((n) => { if (n.id === old) n.id = l.id; });
}
const fail = (e, what) => { toast(`${what}: ${friendly(e)}`, 'error'); };

async function saved(l, kind, P) {
  const { sb, uid } = session();
  if (!sb || !uid || S.preview || !l) return; // «Probar como…» y visitantes: solo en el navegador
  try {
    if (kind === 'new') {
      const photos = await uploadPhotos(sb, uid, P?.imgs);
      const { data, error } = await sb.from('listings').insert(rowOf(l, photos)).select('id').maybeSingle();
      if (error) throw error;
      if (!data) { toast('Publicaste muchos arriendos seguidos. Espera un minuto e inténtalo de nuevo.', 'error'); return; }
      rekey(l, data.id); l.imgs = photos; l.img = photos[0];
      toast('Tu arriendo ya lo ven todos los estudiantes', 'info');
    } else if (kind === 'edit' && l.cid) {
      const before = (l.imgs || []).slice();
      const photos = await uploadPhotos(sb, uid, P?.imgs);
      const { error } = await sb.from('listings').update(rowOf(l, photos)).eq('id', l.cid);
      if (error) throw error;
      l.imgs = photos; l.img = photos[0];
      await removePhotos(sb, uid, before.filter((u) => !photos.includes(u)));
    } else if (kind === 'status' && l.cid) {
      const { error } = await sb.from('listings').update({ status: l.st ? 'activo' : 'pausado' }).eq('id', l.cid);
      if (error) throw error;
    } else if ((kind === 'delete' || kind === 'undo') && l.cid) {
      const { error } = await sb.from('listings').delete().eq('id', l.cid);
      if (error) throw error;
      await removePhotos(sb, uid, l.imgs);
    }
    bump(); window.render?.();
  } catch (e) {
    fail(e, kind === 'new' ? 'No se pudo publicar en el servidor' : 'No se pudo guardar el cambio en el servidor');
  }
}

export function installCloudListings() {
  if (!cloudOn) return;
  window.niduListingSaved = (l, kind, P) => { saved(l, kind, P); };
  loadListings();
  /* Al entrar o salir de una cuenta cambia qué arriendos son «míos» (y los pausados propios) */
  window.addEventListener('nidu:signedin', () => loadListings());
  window.addEventListener('nidu:signedout', () => loadListings());
  /* Al volver a la pestaña después de un rato, traer lo nuevo (como mucho cada 5 minutos) */
  let last = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - last > 5 * 60_000) { last = Date.now(); loadListings(); }
  });
}
