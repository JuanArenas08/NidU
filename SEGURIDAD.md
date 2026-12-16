# Informe de seguridad de NidU

## v26 (2026-12-15): base de datos real

| # | Revisión | Resultado | Arreglo o estado | Prueba |
|---|---|---|---|---|
| 1 | Conexión inestable | Peticiones sin tiempo máximo; sin conexión la app no abría | Tiempo máximo de 12 s, un reintento en lecturas, aviso de conexión, service worker, cambios pendientes se suben al volver | ✓ abre y navega sin internet; 0,3 s con red lenta |
| 2 | Permisos de cámara, micrófono y ubicación | No se usaban | Cámara y micrófono bloqueados (`Permissions-Policy`); ubicación solo al tocar «Cerca de mí», sin guardar | ✓ |
| 3 | Fugas de memoria | Ninguna | — | ✓ 17 vueltas por todas las pantallas: memoria, nodos y escuchadores estables |
| 4 | Claves en el frontend | Solo la clave publicable (pública a propósito) | Revisión automática ampliada a `sb_secret_`, `whsec_`, funciones, SQL y workflows | ✓ 153 archivos |
| 5 | Eliminar cuenta y sus datos | Solo se borraba del navegador | Función `delete-account`: archivos + usuario; la base de datos borra en cascada | ✓ en PostgreSQL; ✓ sin función publicada no borra nada |
| 6 | Batería | Animación de scroll permanente en la portada | Se apaga con «Ahorro de datos» y movimiento reducido; ubicación de una sola lectura; temporizador de inactividad que se reinicia como mucho cada 30 s | ✓ |
| 7 | Políticas RLS | Correctas | Permisos mínimos por tabla (sin acceso automático) | ✓ 13 casos en PostgreSQL + cuentas reales |
| 8 | Notificaciones push | No existían | Suscripción solo al tocar el botón, envío desde el servidor, suscripciones vencidas se borran | Pendiente de publicar la función y las claves VAPID |
| 9 | Sesiones | Sin servidor | Token de 1 h con rotación, PKCE en enlaces, cierre tras 1 h sin actividad, cierre local al terminar la sesión | ✓ recargar restaura; cerrar sesión borra el token |
| 10 | Inyección SQL y XSS | Ninguna | — | ✓ Supabase y su firewall rechazan inyecciones; código en títulos y nombres no se ejecuta |
| 11 | Navegación | Correcta | — | ✓ 17 pantallas × 2 roles, atrás y adelante |
| 12 | Datos sensibles en el dispositivo | Método de pago, teléfono y aceptación quedaban en el navegador | Con cuenta real solo queda nombre, correo, rol y universidad | ✓ |
| 13 | Un usuario ve datos de otro | No | — | ✓ con cuentas reales: no ve perfiles ni datos ajenos, no escribe a nombre de otro, no se hace admin, un estudiante no publica |
| 14 | Enlaces profundos | Solo pantallas | `#arriendo/ID` y «Copiar enlace»; sin sesión pide entrar | ✓ |
| 15 | Doble envío | Posible | `client_ref` único + botones bloqueados + doble clic ignorado en acciones de envío y pago | ✓ el mismo arriendo enviado 2 veces queda 1 |
| 16 | Límites de peticiones | Solo en inserciones | `hit_rate` para funciones (borrar cuenta 3/h, pago 5/10 min, prueba push 3/h) | ✓ |
| 17 | Actualización y migración de datos | No había | Migraciones numeradas + `schema_migrations`; datos del navegador con versión (`migrateSnap`) | ✓ se corrieron dos veces sin errores |
| 18 | Pagos y webhooks | Simulados | Stripe Checkout (precio del servidor), webhook con firma verificada e idempotente | Revisado el tipado; prueba real pendiente de claves de Stripe |
| 19 | Compatibilidad | — | Navegadores de 2023 en adelante (Chrome/Edge 111, Safari 16.4, Firefox 113). Push en iPhone solo con la web instalada en la pantalla de inicio | Probado en Chromium; probar en tu celular |
| 20 | Copias de seguridad | No había | Respaldo diario cifrado (AES-256) en GitHub Actions + prueba de restauración en cada respaldo | ✓ cifrar, descifrar y restaurar en local |

## v25 (2026-12-08)

Alcance: la web publicada en GitHub Pages (`juanarenas08.github.io/NidU/`), su código, sus dependencias, el
historial de git del repositorio `JuanArenas08/NidU` y la base de datos preparada para Supabase (`supabase/`).
Estado: prototipo sin servidor. Lo que depende del servidor queda **listo** en `supabase/schema.sql` y se activa
en el paso de la base de datos.

## Hallazgos y arreglos

| # | Hallazgo | Riesgo | Arreglo | Prueba |
|---|---|---|---|---|
| 1 | Cualquier dirección con `#` desconocido dejaba la pantalla en blanco y lanzaba un error | Medio | Página 404 propia (`#noencontrado`) y `404.html` para rutas que no existen | ✓ |
| 2 | Sin límite de intentos al iniciar sesión | Alto | 5 intentos fallidos → bloqueo 1 min que se duplica hasta 15 min (`security/guard.js`); en el servidor, límites de Supabase Auth | ✓ bloquea aun con datos correctos |
| 3 | Formularios sin protección contra bots | Medio | Campo trampa invisible y tiempo mínimo de llenado; CAPTCHA Turnstile listo para Supabase | ✓ |
| 4 | Mensajes, opiniones y reportes sin filtro de spam | Medio | Sin enlaces, sin texto repetido, máx. 1200 caracteres y 5 envíos por minuto; el servidor repite la regla (10/min) | ✓ navegador y base de datos |
| 5 | Datos de cuentas mezclados en el mismo navegador | Alto | Datos guardados por cuenta (`nidu:u:<correo>`) y limpieza al cerrar sesión; en Supabase, RLS en todas las tablas | ✓ otra cuenta no ve favoritos ajenos |
| 6 | Errores con detalles internos | Bajo | Aviso amable sin trazas en producción y pantalla de error para fallos de React | ✓ |
| 7 | Sin cabeceras de seguridad | Medio | CSP por meta en GitHub Pages (solo scripts propios, sin plugins, sin formularios a otros sitios), referrer estricto, bloqueo de iframes; `public/_headers` listo con HSTS, X-Frame-Options, nosniff si se usa Netlify o Cloudflare | ✓ la app funciona completa con la CSP |
| 8 | HTTPS no forzado desde el código | Medio | Redirección de http a https en el sitio publicado y `upgrade-insecure-requests`; activar «Enforce HTTPS» en GitHub | ✓ |
| 9 | Copias en otros dominios | Bajo | Una copia en otro `*.github.io` se redirige al sitio oficial; en Supabase, solo se aceptan las URL permitidas | ✓ |
| 10 | Archivos subidos sin control (aceptaba `image/*` de cualquier peso) | Alto | Solo PDF, JPG, PNG o WebP; se revisan la extensión, el tipo y los primeros bytes; máx. 5 MB documentos y 8 MB fotos; buckets de Supabase con el mismo límite y carpeta por usuario | ✓ `.exe` renombrado y PDF de 6 MB rechazados |
| 11 | XSS | — | Se revisaron los 11 lugares con HTML directo: todo lo que escribe el usuario pasa por `esc()` o React | ✓ títulos, nombres y dirección con `<img onerror>` no se ejecutan |
| 12 | Claves en el código | — | No se encontró ninguna. `scripts/check-secrets.mjs` revisa en cada publicación (GitHub Actions) | ✓ 131 archivos |
| 13 | Claves en el historial de git | — | Se revisaron los 29 commits del repositorio: ninguna clave, `.env` ni archivo de credenciales | ✓ nada que revocar |
| 14 | `.env` podía subirse por error | Bajo | `.gitignore` con `.env` y `.env.*`; `.env.example` explica que nada secreto va con `VITE_` | ✓ |
| 15 | Dependencias | — | `npm audit`: 0 vulnerabilidades. Actualizados lenis y vite. Quitado `lucide-react` (no se usaba). `motion` se queda en 14 porque Animate UI lo pide | ✓ |
| 16 | Modo depuración en producción | — | Sin mapas de código (`sourcemap: false`), sin `console.log` y errores sin detalle | ✓ |
| 17 | Fotos externas de ejemplo (picsum.photos) en Accordion Gallery | Bajo | Quitadas: la CSP las bloquearía y no se usaban | ✓ |
| 18 | Archivos expuestos | Bajo | En `dist/` solo hay archivos de la web. `resources/nidu-mapa-navegacion.html` es público pero no tiene datos sensibles (está fuera de Google por `robots.txt`) | ✓ |
| 19 | Contraseñas, sesiones, CSRF, consultas, validación en servidor, admin | Alto al tener servidor | Listo en Supabase: bcrypt, sesiones con token (sin cookies, sin CSRF), RLS por usuario, CHECK en cada campo, rol admin que nadie se puede dar solo, registro de actividad sospechosa, enlaces de recuperación de 15 min | ✓ 15 pruebas en PostgreSQL 16 |

## Lo que queda para el paso de la base de datos
1. Crear el proyecto de Supabase, correr `supabase/schema.sql` y ajustar Auth según `supabase/README.md`.
2. Conectar la web (supabase-js) y mover el inicio de sesión simulado al real.
3. Activar CAPTCHA Turnstile y nombrar al primer admin.

## v29: arriendos compartidos, mapa real y cuenta ESPOL
| Riesgo | Protección |
|---|---|
| Un agente inyecta HTML o scripts en su anuncio (XSS) para atacar a quien lo vea | Servidor: `listings` rechaza `< > " \`` y caracteres de control en título, descripción y condiciones (`safe_text`). Navegador: todo lo que llega se limpia otra vez, tipo/zona/baño/servicios solo de listas cerradas, números en rango, filas inválidas se descartan. Probado con `<img onerror>` y `<script>`: no se ejecuta. |
| Fotos o enlaces maliciosos en un anuncio | `valid_listing_photos`: solo URLs del bucket `listing-photos` y de la carpeta del propio agente. El navegador vuelve a filtrar (`javascript:` y otros dominios se descartan). Las fotos se redibujan en canvas (WebP ≤1600 px, sin GPS ni metadatos). |
| Editar o borrar el anuncio de otro | RLS (`p_listings_write`): solo el dueño; el trigger impide cambiar el dueño. Solo cuentas con rol agente publican. |
| Spam de anuncios | 5 por minuto (migración 001) y máximo 30 por agente. Lectura limitada a 300 filas. |
| Exponer datos de agentes | `listing_agents` devuelve solo nombre, foto y fecha de alta, y solo de agentes con anuncios activos. Teléfono, correo y documento no salen. |
| Alguien de otra organización entra como estudiante de ESPOL | Proveedor Azure fijado al directorio de ESPOL; `handle_new_user` rechaza correos que no sean `@espol.edu.ec` o emisores de otro directorio. El *Client secret* vive solo en Supabase. NidU nunca ve la contraseña de ESPOL. |
| Mensaje de error manipulado en la dirección al volver de Microsoft | Se muestra un texto fijo; lo que trae la URL nunca se pinta en la página. |
| Mapa de terceros | Solo imágenes de `tile.openstreetmap.org` (CSP `img-src`); no se envían datos de la cuenta. Hasta 120 mosaicos por vista; sin conexión, dibujo local. |
| Contraseña de la universidad escrita en NidU | El formulario de correo y contraseña avisa que se use una contraseña distinta, solo para NidU. |

## v28: fotos, Google y recordatorios
| Riesgo | Protección |
|---|---|
| Subir archivos peligrosos o enormes como foto | Navegador: solo JPG/PNG/WebP ≤ 5 MB y ≥ 400×400; se redibuja en canvas y se sube un WebP 512×512 nuevo (sin metadatos EXIF ni GPS). Servidor: bucket `avatars` con límite 5 MB y tipos permitidos. |
| Cambiar la foto de otra persona | RLS en `storage.objects`: solo se escribe en la carpeta con tu id (`avatars/<uid>/`). |
| URL de foto maliciosa | `profiles.avatar_url` solo acepta `https://` y ≤ 500 caracteres; se muestra con `<img>` escapada. CSP: imágenes solo de NidU, Supabase y `*.googleusercontent.com`. |
| Alguien llama a la función de recordatorios | `payment-reminders` exige el encabezado `x-cron-secret` (comparación en tiempo constante) guardado en Vault y en los secretos de funciones; nada en el repositorio. |
| Correos repetidos o masivos | `reminder_log` (clave única por persona, fecha y tipo) y tope de 300 por día. |
| Cuenta de Google tomando un rol indebido | Google crea siempre **agente**, nunca admin (`protect_role`). El *Client secret* vive solo en Supabase. |
| Ver la cédula o RUC de otro agente | Bucket privado `documents`: solo el dueño (carpeta = su id) y un admin pueden leerlo; se abre con un enlace firmado que caduca en 2 minutos. |
| Agente sin identidad publica | Sin documento la cuenta queda «Sin verificar», sus arriendos con cupo se pausan y no se pueden reactivar hasta subir otro. |
| Dos personas arriendan lo mismo | El agente confirma la solicitud y el arriendo queda reservado para esa persona. En producción: restricción única en la base de datos (un arriendo activo por anuncio/cuarto). |

## Si una clave se filtra
1. Generarla de nuevo donde se creó (Supabase: Project Settings → API → Roll).
2. Cambiarla en el lugar donde se usa (nunca en el repositorio).
3. Si llegó a GitHub, borrarla del código no basta: el historial la conserva. Por eso se cambia la clave primero.
