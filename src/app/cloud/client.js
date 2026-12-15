import { fetchWithTimeout } from '../net/network.js';

/* Conexión con Supabase (v26). Solo usa la dirección del proyecto y la clave publicable de public/config.js:
   son públicas a propósito; lo que protege los datos son las reglas RLS de supabase/migrations.
   La librería se descarga solo si hay configuración (la portada no la necesita para mostrarse). */
const cfg = (window.NIDU_CONFIG && window.NIDU_CONFIG.supabase) || {};
export const cloudOn = !!(cfg.url && cfg.anonKey);

let sb = null;
let loading = null;
export function client() {
  if (!cloudOn) return Promise.resolve(null);
  if (sb) return Promise.resolve(sb);
  loading ||= import('@supabase/supabase-js').then(({ createClient }) => {
    sb = createClient(cfg.url, cfg.anonKey, {
      auth: {
        persistSession: true,     // la sesión sobrevive a recargar la página…
        autoRefreshToken: true,   // …con un token que dura 1 hora y se renueva solo (rotación de tokens)
        detectSessionInUrl: true, // enlaces de confirmación y de recuperación de contraseña
        flowType: 'pkce',         // el código del enlace no sirve sin el navegador que lo pidió
        storageKey: 'nidu-auth',
      },
      global: { fetch: fetchWithTimeout }, // tiempo máximo y un reintento en lecturas (red inestable)
    });
    return sb;
  });
  return loading;
}

/* Mensajes de error del servidor en palabras simples (nunca el texto técnico). */
export function friendly(err) {
  const m = String(err?.message || err || '').toLowerCase();
  if (!navigator.onLine || m.includes('failed to fetch') || m.includes('network')) return 'Sin conexión. Revisa tu internet e inténtalo de nuevo.';
  if (m.includes('invalid login')) return 'Correo o contraseña incorrectos.';
  if (m.includes('email not confirmed')) return 'Confirma tu correo: te enviamos un enlace a tu bandeja de entrada.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Ese correo ya tiene una cuenta. Inicia sesión.';
  if (m.includes('password')) return 'La contraseña no cumple los requisitos de seguridad.';
  if (m.includes('rate limit') || m.includes('too many') || m.includes('demasiados')) return 'Demasiados intentos seguidos. Espera unos minutos.';
  return 'No pudimos completar la acción. Inténtalo de nuevo en un momento.';
}
