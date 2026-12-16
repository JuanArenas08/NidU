/* Configuración pública de NidU (v25). Aquí NO van claves secretas: todo lo que está en el navegador es visible.
   Las claves privadas (pagos, correo, base de datos) van solo en un servidor, como variables de entorno.
   - siteUrl: dirección pública (sitemap, enlaces canónicos y datos estructurados).
   - analytics: vacío = no se mide nada. Para activar, pon el proveedor y el ID PÚBLICO de medición:
       { provider: 'ga4', id: 'G-XXXXXXXXXX' }   o   { provider: 'goatcounter', id: 'tu-cuenta' }
     Solo carga si la persona acepta «Analítica» en el aviso de cookies.
   - supabase (paso de la base de datos): url del proyecto y su clave «anon» o «publishable». Esa clave es pública
     a propósito: lo que protege los datos son las reglas RLS de supabase/schema.sql. La clave «service_role»
     o «secret» NUNCA va aquí ni en ningún archivo del repositorio. */
window.NIDU_CONFIG = {
  siteUrl: 'https://juanarenas08.github.io/NidU/',
  analytics: { provider: '', id: '' },
  supabase: {
    url: 'https://aeaosdmwtszudsroxndd.supabase.co',
    anonKey: 'sb_publishable_gGQbrZp6G1AR4QXvLvcoWg_BfqH5CYM', // clave publicable: pública a propósito
  },
  // Pagos con Stripe en modo prueba: true cuando las funciones create-checkout y stripe-webhook estén publicadas.
  payments: { stripe: false },
  // Notificaciones push: clave PÚBLICA VAPID (la privada va solo en los secretos de Supabase).
  push: { vapidPublicKey: '' },
  // «Continuar con Microsoft» (cuenta institucional). Preparado, apagado: ver README «Iniciar sesión con Microsoft».
  microsoft: false,
  // «Continuar con Google» para AGENTES (nombre y foto de Google). Ver README «Iniciar sesión con Google».
  google: true,
};
