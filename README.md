# NidU — prototipo web

**NidU** es un prototipo funcional de una plataforma que ayuda a los
**estudiantes foráneos de Guayaquil** (ESPOL, UG, UCSG, UEES) a encontrar y
comparar **arriendos cerca de su universidad**, según su presupuesto, la
seguridad de la zona y las rutas de transporte. Del otro lado, los **agentes
inmobiliarios** publican y administran sus arriendos y llegan directo a esos
estudiantes.

> Proyecto académico de *Emprendimiento e Innovación* (ESPOL, 2026-PAO2) —
> Grupo *Los desubicados*. Es un **prototipo**: ya tiene cuentas reales (Supabase),
> mapa real (OpenStreetMap) y arriendos reales publicados por agentes; los arriendos
> marcados «Ejemplo», los chats, los SMS y los pagos siguen **simulados**.

> **v35:** varias tarjetas (principal, editar, eliminar), corrección al abrir el acuerdo, teléfono marcado como registrado, «Buscan roomie» como fila del menú y botón de simular centrado. También corrige el menú de la cuenta, que se deformaba en celular desde la v31.1.
>
> **v34:** tarjeta para agentes y requisitos para publicar, aviso de mayúsculas, ayudas en iconos, mapa y comparación mejorados. Datos de la cuenta de prueba: `supabase/seeds/agente_prueba.sql`.
>
> **v33:** ventanas animadas, botón de Google ordenado, comparación de viaje más clara y «Volver» regresa a la lista de universidades.
>
> **v32:** volver a mensajes, botón de Google reubicado, requisitos para arrendar, etiquetas sin cortes y mapa con menos detalle al alejar.
>
> **v31.2:** las opciones rápidas van en una fila deslizable con «Filtros» debajo.
>
> **v31.1:** corregido el espacio sobrante en móvil.
>
> **v31:** sección «Buscan roomie» con lista, detalle y accesos desde el menú, el perfil y Explorar.
>
> **v30:** recargo del 5% tras 2 meses de atraso, aviso y confirmación de pago, y fechas en los avisos simulados.
>
> **v29.1:** arreglos en móvil de la lista de mensajes, las sugerencias del chat y los filtros.

---

## Cómo probarlo

Necesitas **Node.js 20 o superior**. En la carpeta del proyecto:

```bash
npm install      # solo la primera vez
npm run dev      # abre la web en http://localhost:5173
```

Para generar la versión lista para subir (GitHub Pages u otro hosting):

```bash
npm run build    # crea la carpeta dist/
npm run preview  # revisa dist/ en el navegador
```

La carpeta `dist/` ya no se abre con doble clic: los navegadores bloquean los
módulos de JavaScript desde `file://`. Usa `npm run preview` o súbela a un hosting.

### Formas de entrar

- **Probar como estudiante / agente** (botones en la pantalla de inicio de
  sesión): entras en **modo prueba**. Puedes navegar y explorar todo, pero al
  intentar una función (contactar, agendar, publicar…) aparece un aviso para
  iniciar sesión o crear cuenta.
- **Estudiante de ESPOL:** «Entrar con mi cuenta ESPOL» → portal de ESPOL (Microsoft)
  → vuelves validado y completas presupuesto, teléfono y Términos una sola vez.
  Requiere configurar Azure (ver «Entrar con ESPOL»).
- **Estudiante con correo y contraseña de NidU** (otras universidades, o si ESPOL
  bloquea la app): correo institucional + una contraseña solo para NidU → confirmas
  el correo → código SMS de demostración → presupuesto y teléfono.
- **Agente (flujo completo):** crea una cuenta con una contraseña segura, sube
  los documentos, verifica por SMS y completa el pago de suscripción (todo de
  demostración; no se cobra nada).

---

## Qué puede hacer

**Estudiante**
- Explorar arriendos en el **mapa real de Guayaquil** (OpenStreetMap) con filtros, orden y comparación de hasta 3; los publicados por agentes reales aparecen junto a los de ejemplo.
- Ver el detalle: costo real al mes, seguridad de la zona (índice NidU +
  opiniones de estudiantes), rutas de bus de ida y regreso, reseñas y el perfil
  del agente.
- Contactar al agente (bandeja **Mis mensajes**) y **agendar visitas**.
- **Arriendo compartido**: invitar amigos o dejar cupo abierto, con contrato,
  firma y pago por cada roommate.
- Calificar la **seguridad de las zonas** con sus opiniones.
- Perfil con su calificación, historial, reseñas y datos de contacto.
- Regla: un estudiante solo puede tener **un arriendo activo** a la vez.
- **Requisitos para arrendar:** tarjeta, teléfono y foto de perfil. Para publicar, los agentes necesitan además suscripción activa.
- **Buscan roomie:** lista de cupos con detalle, estudiantes y arrendador, desde el menú, el perfil y Explorar.
- **Atrasos:** con 2 meses sin pagar hay aviso al estudiante y al arrendador y un recargo del 5% (simulado; los correos de recordatorio no lo calculan).

**Agente**
- Panel con métricas (vistas, interesados, tasa de contacto).
- Publicar arriendos (fotos, precio comparado con la zona, pin en el mapa real); con cuenta real se guardan en la base de datos y los ven todos los estudiantes.
- Administrar arriendos (disponibles / pausados / arrendados) e inquilinos.
- Responder mensajes y **vincular** a un estudiante con su arriendo.
- Perfil visible para los estudiantes.

---

## Estructura del proyecto

```
NidU-web/
├─ index.html              Estructura de la app y sprite de íconos (SVG)
├─ package.json            Dependencias y comandos (dev, build, preview)
├─ vite.config.js          Configuración de Vite (React + Tailwind)
├─ README.md               Este archivo
├─ SEGURIDAD.md            Informe de seguridad: hallazgos, arreglos y pruebas
├─ .env.example            Ejemplo de variables (el .env real no se sube)
├─ scripts/check-secrets.mjs  Revisa que no haya claves en el código (corre en cada publicación)
├─ supabase/               migrations/ (base de datos y reglas), functions/ (borrar cuenta, pagos, webhook, push), config.toml y guía
├─ .github/workflows/      deploy.yml (publicar) y backup.yml (respaldo diario cifrado + prueba de restauración)
├─ scripts/restore-check.sh  Restaura un respaldo y comprueba tablas y filas
├─ public/                 Se copia tal cual a dist/ (app sin compilar)
│  ├─ config.js            Configuración pública: dirección del sitio, analítica y Supabase (sin secretos)
│  ├─ boot/theme.js        Arranque: HTTPS, CSP, host oficial, antiiframe y tema
│  ├─ 404.html, robots.txt, sitemap.xml, manifest.webmanifest, favicons, og-image.png
│  ├─ _headers             Cabeceras de seguridad para Netlify o Cloudflare Pages
│  ├─ css/styles.css       Estilos de la app: tema, componentes y responsive
│  ├─ js/
│  │  ├─ data.js           Datos de ejemplo, estado global (S) y helpers base
│  │  ├─ ui.js             Mapa, enrutador y vistas (render*); expone window.NiduData
│  │  ├─ app.js            Manejo de eventos y arranque de la app
│  │  └─ enhance.js        Tema claro/oscuro, revelados y accesibilidad
│  └─ resources/           Logotipos y mapa de navegación
└─ src/landing/            Página de inicio en React
   ├─ main.jsx             Punto de entrada (monta la portada en #landingRoot)
   ├─ Landing.jsx          Orden de las secciones
   ├─ sections/            Hero, Story, Benefits, Commute, Agents, Closer
   ├─ components/          AnimatedIcon (íconos que se dibujan) e icons.js
   ├─ data.js              Lee los datos del prototipo (window.NiduData)
   ├─ motion.js            Curva y variantes de animación compartidas
   ├─ smoothScroll.js      Scroll suave (Lenis) solo en la portada
   └─ landing.css          Estilos de la portada (Tailwind solo lee esta carpeta y va en una capa)
└─ src/app/                La app en React (migración por etapas, ver abajo)
   ├─ main.jsx             Arranque: monta Explorar, el puente de iconos y las transiciones
   ├─ store.js             Avisa a React cuando cambia el estado global S (bump/useTick)
   ├─ legacy.js            Acceso a los datos y ayudantes de public/js
   ├─ transitions.js       View Transitions: crossfade con desenfoque y elemento compartido
   ├─ security/            Antibots, límite de intentos, antispam (guard.js), archivos (files.js) y errores sin detalles
   ├─ cloud/               Supabase: cliente, cuentas reales, ESPOL/Google y sincronización (account.js), arriendos compartidos (listings.js), pagos y push (extras.js), anti doble envío (once.js)
   ├─ net/network.js       Aviso sin conexión, tiempo máximo y reintento de peticiones, registro del service worker
   ├─ geo/nearMe.js        «Cerca de mí» (ubicación solo al tocarlo, no se guarda)
   ├─ geo/osmTiles.js      Mapa real: mosaicos de OpenStreetMap bajo los pines (respaldo sin conexión)
   ├─ share.js             «Copiar enlace» de un arriendo (#arriendo/ID)
   ├─ analytics.js         Analítica preparada: no mide nada hasta poner un ID y que la persona acepte
   ├─ IslandHost.jsx       Convierte los iconos y fondos del HTML antiguo en componentes React
   ├─ icons/               Iconos animados de Animate UI (registry/) y los propios (custom.jsx)
   ├─ backgrounds/         Fondo degradado animado de Animate UI con colores de NidU
   ├─ screens/explore/     Explorar: lista, chips de color, tarjetas, mapa y comparar
   ├─ screens/detail/      Detalle: galería, menú de secciones, bloques, precio y ruta
   ├─ screens/auth/        Inicio de sesión y registro
   ├─ screens/student/     Perfil, amigos, zonas, visitas y mensajes del estudiante
   ├─ screens/agent/       Panel del agente, su perfil y publicar o editar un arriendo
   ├─ screens/legal/       Quiénes somos, Privacidad, Términos y Créditos
   ├─ a11y/hints.js        Aviso de mayúsculas y texto de ayuda en botones de solo icono
   ├─ modal/               Entrada, salida y foco de las ventanas emergentes
   ├─ responsive.css       Ajustes de celular, tablet y pantallas táctiles (auditoría v18.1)
   ├─ mobileNav.js         Menú desplegable de la portada en celular y tablet
   ├─ account/             Menú de la cuenta, reactivar la suscripción (resub.js) y métodos de pago de estudiantes y agentes (payMethod.js)
   ├─ kit/                 Componentes de React Bits (reactbits/, incluye Accordion Gallery) y coss ui (coss/), estrellas (Rating.jsx) e islas para public/js
   ├─ feedback/            Avisos (Toast) y campana de notificaciones de Rare UI
   ├─ forms/               Tarjeta, vista previa animada, OTP, Delete Button y Rail TOC (StepRail) de Rare UI
   ├─ tutorial/            Tutorial del agente nuevo con el Step Player de Rare UI
   └─ app.css              Transiciones, tonos de acento y contraste
```

### Cambios de la v29 (mapa real, arriendos compartidos y cuenta ESPOL)
- **Mapa real de OpenStreetMap** (gratis, sin clave) en Explorar, detalle, publicar y portada. El plano de NidU ahora es un recorte real de Guayaquil (Web Mercator, 62 px/km): universidades, zonas y arriendos de ejemplo están en su lugar y la distancia a cada universidad es real. Sin internet vuelve el dibujo ilustrativo. Atribución «© colaboradores de OpenStreetMap» visible, también en celular. «Cerca de mí» usa la proyección exacta.
- **Arriendos compartidos entre cuentas:** lo que publica un agente con cuenta real (con fotos y su pin en el mapa) se guarda en Supabase y lo ven todos los estudiantes. Editar, pausar, eliminar y «Deshacer» también se guardan. Los arriendos de muestra llevan la etiqueta **«Ejemplo»**; los reales dicen «Publicado por un agente con cuenta real». Del agente solo se muestra el nombre.
- **Entrar con mi cuenta ESPOL** (como Canvas): Microsoft lleva al portal de ESPOL y el estudiante vuelve validado. El botón aparece solo cuando el proveedor «Azure» está activo en Supabase. La cuenta solo se crea si el correo es `@espol.edu.ec` del directorio de ESPOL.
- **Registro de estudiantes con contraseña:** ahora pide el nombre real (antes usaba uno de ejemplo) y avisa que no se use la contraseña de la universidad.
- Privacidad, Términos y Créditos actualizados (OpenStreetMap, Microsoft, anuncios públicos). Migración `005_arriendos_mapa_espol.sql`.

### Cambios de la v28.1 (cuentas reales de agente)
- **Entrar con Google ya no abre el panel directo:** aparece el **registro pendiente** con los pasos que falten (datos y teléfono, foto, cédula o RUC, plan y términos, método de pago). Al terminar se abre el panel con el mini tutorial. También aplica a cualquier cuenta real de agente a la que le falte algo.
- **Cédula o RUC en «Mi perfil»:** subir, **ver** (enlace firmado de 2 minutos, bucket privado `documents`) y **eliminar**. Sin documento la cuenta queda «Sin verificar» y los arriendos publicados con cupo se **pausan**; al verificar uno nuevo (simulado, ~7 s) vuelven a publicarse solos.
- **Teléfono del agente:** se agrega, cambia o elimina desde «Mi perfil», como el del estudiante.
- **Cuentas reales nuevas empiezan vacías** (sin avisos, mensajes ni ejemplos). Los ejemplos quedan solo en «Probar como…» y en `prueba.estudiante` / `prueba.agente`.
- La foto también se ve en el menú de la cuenta. La suscripción ya no aparece «Cancelada» en cuentas nuevas: se activa al poner el método de pago.

### Cambios de la v28 (arriendo compartido y pagos)
- **Modalidad del anuncio:** «Por cuarto» (1 persona) o «Casa/depa completo» con capacidad 1–5 y casilla «Permite roomies».
- **Solicitud con confirmación:** «Quiero arrendar» (con o sin visita) es una solicitud; el agente la **confirma por el chat** y el arriendo queda **reservado** para esa persona (nadie más lo pide a la vez). Luego envía el acuerdo. En la demo: «Simular: el agente confirmó» / «Simular: pidió arrendar sin visita».
- **Titular y roomies:** firma un **titular**; desde su perfil suma roomies (amigo o cupo «Busco roomie») hasta la capacidad, decide cuánto paga cada uno y **el agente aprueba** a cada roomie. Los cupos se ven en Explorar y en el perfil de quien no arrienda.
- **Pagos por persona:** integrantes con fecha de ingreso, monto, % y estado (al día, por pagar, atrasado). «Pagar mi parte», «Recordar pago». El agente recibe el total; si alguien no paga, cubre el titular.
- **Recordatorios:** 15 días antes, 3 días antes y el día del pago. Simulados («Avanzar…») y **reales por correo** (función `payment-reminders` + pg_cron + API de Brevo, migración 004).
- **Terminar:** el titular avisa con 15 días (termina en la próxima fecha de pago, o la siguiente si faltan menos de 15). Un roomie puede salir con 15 días de aviso **solo si está al día**. Mientras arriendas no puedes arrendar otro lugar.
- **Agente:** inquilinos con monto, % y estado; «Roomies por aprobar».
- **Foto de perfil obligatoria** (cuentas reales): JPG/PNG/WebP, ≤ 5 MB, mínimo 400×400, recorte cuadrado → WebP 512×512 en Supabase Storage. Se cambia tocando la foto del perfil.
- **Continuar con Google (agentes):** trae nombre y foto. Ver «Iniciar sesión con Google».
- **Teléfono:** se aceptan números de prueba; el SMS sigue simulado (en el código está cómo activarlo con Twilio).

### Cambios de la v27 (arrendar desde el chat)
- **Fechas reales:** inicio, tiempo, próximo pago, días de visita y novedades se calculan desde hoy (`fmtD`, `tenantDates` en `data.js`).
- **Opiniones verificadas:** solo se opina de un arriendo del historial cuyo contrato terminó y sin reseña previa; ya no existe la casilla «Confirmo que viví aquí». «Simular: terminó mi contrato» en el perfil (demostración). Las opiniones de zonas siguen abiertas.
- **Cuenta nueva:** antes de entrar al panel aparece «Revisa tu correo» (si Supabase pide confirmar). «Continuar con Microsoft» queda preparado y apagado (`config.js → microsoft`).
- **Arrendar por chat (estudiante):** contacto → visita opcional («Simular: ya pasó la visita») → «¿Quieres arrendar?» → solo, con un amigo o buscando roomie → el agente envía el **acuerdo** (tarjeta en el chat) → se elige el plazo y se paga primer mes + garantía.
- **Arrendar por chat (agente):** bandeja completa; propone visita, pregunta si arriendan y **envía el acuerdo** con fecha de inicio, plazo, precio, garantía y roomies.
- **Arrendar con un amigo / cupo abierto:** ya no firma nada; solo invita al amigo o avisa al agente.
- **Amigos:** buscar por nombre y enviar **solicitud** (aceptar o rechazar). Con cuenta real usa la migración `003_amigos.sql`.
- **Teléfono:** uno por cuenta; cambiar o eliminar pide un **código enviado al correo** (Supabase + Brevo; en modo prueba se muestra en pantalla).
- **Comparar:** un solo desplazamiento (antes había dos y la rueda no bajaba) y «Más detalles» lleva la vista a lo que abre. Aspectos de la opinión con botones 1–5 en vez de listas.

### Cambios de la v26.2
- **Portada:** cada universidad muestra una foto real de su campus (Wikimedia Commons, con crédito en Créditos) y su logo en una placa pequeña; los paneles cerrados quedan en gris y los logos conservan su color.
- **Comparar:** resumen con el más barato, el más cercano, el mejor valorado y el más seguro; encabezado y primera columna fijos; «×» para quitar cada arriendo; lo secundario dentro de «Más detalles»; en celular, tarjetas que se deslizan. «Lo mejor» se marca con color y con un visto. Ícono nuevo de dos columnas.
- **Notificaciones:** pestañas «Avisos» y «Novedades», grupos «Hoy» y «Antes», punto en los no leídos y «Marcar todo como leído».
- **Novedades:** versión y fecha, máximo 3 puntos con ícono de color y un botón para probar cada uno; contenido actualizado a la v26.

### Cambios de la v26.1
- Portada: sin la línea dorada junto al texto de cada universidad.
- Encabezado: en pantallas de menos de 1200 px la búsqueda es una lupa que abre el campo debajo (el texto ya no se corta).
- Detalle: el botón «Copiar enlace» ya muestra su ícono; tocar los íconos de servicios ya no los resalta ni selecciona.
- Panel del agente: en tablet, precio, estado y botones alineados entre filas; las cifras de las tarjetas quedan a la misma altura.

### Cambios de la v26 (base de datos real y robustez)
- **Cuentas reales con Supabase:** inicio de sesión de estudiantes y agentes con contraseña (hash bcrypt), registro con confirmación por correo, «¿Olvidaste tu contraseña?» con enlace que caduca, cierre automático tras 1 hora sin actividad. «Probar como…» sigue siendo local.
- **Datos de la cuenta en el servidor** (`user_state`): favoritos, amigos, presupuesto… se sincronizan; en el dispositivo ya no quedan método de pago, teléfono ni aceptación legal. Si no hay internet, se suben al volver.
- **Cada usuario solo ve lo suyo** (RLS probado con cuentas reales). **Borrar cuenta** elimina usuario, datos y archivos (función `delete-account`).
- **Sin internet:** service worker (`public/sw.js`), aviso de conexión, peticiones con tiempo máximo y reintento.
- **Anti doble envío:** `client_ref` único en la base de datos y botones bloqueados mientras se envía.
- **Límites de peticiones** en la base de datos y en las funciones (`hit_rate`).
- **«Cerca de mí»:** la ubicación se pide solo al tocarlo, una lectura aproximada que no se guarda. Cámara y micrófono bloqueados.
- **Enlaces profundos:** `#arriendo/ID` abre ese arriendo; botón «Copiar enlace» en el detalle.
- **Pagos con Stripe (modo prueba)** y **webhook** firmado e idempotente; **notificaciones push**; **respaldo diario cifrado** con prueba de restauración (`.github/workflows/backup.yml`).
- **Migraciones:** `supabase/migrations/001…`, `002…` y tabla `schema_migrations`; los datos guardados en el navegador también llevan versión.

### Cambios de la v25 (seguridad y Google)
Informe completo en [`SEGURIDAD.md`](SEGURIDAD.md).
- **Seguridad en el navegador:** HTTPS forzado, política de seguridad de contenido (CSP), host oficial, bloqueo de iframes, límite de intentos al iniciar sesión, campo trampa y tiempo mínimo contra bots, antispam en mensajes y opiniones, archivos subidos solo PDF/JPG/PNG/WebP con tamaño máximo, datos separados por cuenta y errores sin detalles internos.
- **Servidor listo (Supabase):** `supabase/schema.sql` con contraseñas con hash, reglas por usuario (RLS), validación de cada campo, rol admin, registro de actividad sospechosa y límites de archivos. Se activa en el paso de la base de datos.
- **Revisión:** sin claves en el código ni en el historial de git, 0 vulnerabilidades, se quitó `lucide-react`, sin mapas de código en producción.
- **Google:** títulos y descripciones por pantalla, datos estructurados (WebSite, Organization y Service), Open Graph, `sitemap.xml`, `robots.txt`, favicons y manifest.
- **Página 404** propia dentro de la app y `404.html` para GitHub Pages.
- **Términos:** nueva sección «6. Renovación y reembolsos».
- **Velocidad:** librerías en archivos aparte (mejor caché) y logos comprimidos sin pérdida (~90 KB menos).
- **Analítica preparada** sin enviar datos (ver «Activar la analítica»).

### Cambios de la v24.1
- **Explorar:**
  - La lista se puede estirar arrastrando su borde derecho (también con las flechas del teclado). Va de 440 px, el ancho de siempre, hasta la mitad de la ventana. Doble clic vuelve al ancho original y el ancho se recuerda (`SideResizer.jsx`).
  - Los íconos de favorito y comparar ya no se montan sobre el texto de la tarjeta.
  - «Zonas por estudiantes» se cambió por **«Más económico»**, que ordena de menor a mayor precio.
  - El orden («Más cercanos», «Menor precio»…) pasó a Filtros. Filtros ahora va por secciones separadas y con chips simples.
- **Arriendo compartido:**
  - Antes de empezar pide **teléfono guardado** (obligatorio) y método de pago. Si no hay método, se puede seguir y pagar por transferencia.
  - En el paso de pago aparece el último método usado, «Agregar otro método de pago» o «Transferencia bancaria».
  - Sin método registrado sale un aviso. No se puede continuar sin elegir una opción.
  - Con tarjeta se paga deslizando (Slide Commit). Al agregar el método desde el perfil se vuelve al pago.
  - Se quitó el formulario de tarjeta suelto.

### Cambios de la v24
- **Skeleton (coss ui) al cargar:** con conexión lenta, la página ya no queda en blanco mientras descarga la app (unos 900 KB). `public/boot/skeleton.js` dibuja al instante una vista previa con la forma de la pantalla que se abre (portada, explorar, detalle, acceso, perfil, panel del agente o páginas legales), en tema claro u oscuro, y se desvanece cuando la app está lista. Los logotipos de las universidades también muestran el Skeleton mientras cargan (`src/app/kit/coss/Skeleton.jsx`).
- **Detalle del arriendo, menú de secciones:** ya no se queda pegado arriba al bajar. Cada pestaña abre su apartado y lleva hasta él.
- **Detalle del arriendo, menos texto de golpe:**
  - «Lo esencial»: cuatro fichas con ilustraciones propias pequeñas (`DetailArt.jsx`): cuánto queda frente a tu presupuesto, minutos en bus a tu U, seguridad de la zona y opiniones.
  - Datos básicos en una línea, descripción corta y solo los servicios incluidos.
  - «Más detalles» plegable (Accordion de coss ui): costo del mes, seguridad, servicios y condiciones, cómo llegar y opiniones. Cada título ya muestra el dato clave (total, nivel, minutos, nota) y el contenido se carga al abrirlo.
- **Tarjeta de precio:** bordes en lugar de bloques oscuros, barra de comparación más fina con marcador visible en ambos temas, «Costo real estimado» resaltado en azul y acciones ordenadas (una principal, una secundaria y dos enlaces en fila).

### Cambios de la v23.2
- **Portada, «¿Tienes arriendos cerca de una universidad?»:** la tarjeta animada de la derecha (y la ilustración de Quiénes somos) se veía angosta. Las ilustraciones de beneficios usaban la misma clase `.lp-art` y le ponían 210 px de ancho; ahora usan `.lp-feat-svg`.

### Cambios de la v23.1
- **Atajo por universidad:** desde «Ver arriendos cerca de…» en los paneles de la portada, la ventana de entrada dice «Entra con tu cuenta de U. de Guayaquil» (por ejemplo) y tanto «Crear cuenta» como «Iniciar sesión» llevan directo al inicio de sesión de esa universidad. Los botones normales de «Iniciar sesión» y «Registrarse» siguen mostrando la lista de universidades.
- **«Lo que necesitas saber antes de mudarte»:** los íconos pequeños se cambiaron por ilustraciones propias (`src/landing/components/FeatArt.jsx`), en el estilo de la galleta de cookies: medidor de precio, mapa con escudo, recibo del mes, casa con dos llaves y teléfono con aviso. Cada una se anima una vez al aparecer.

### Cambios de la v23
- **Portada, «Tu universidad»:** los tres pasos generales («Elige tu universidad», «Compara el precio», «Mira cómo llegar») se cambiaron por el **Accordion Gallery** de React Bits (con GSAP). Cada universidad tiene su panel con su logotipo y sus propios datos: arriendos a menos de 4 km, desde cuánto, precio promedio y minutos en bus, más el botón «Ver arriendos cerca de…». En celular, el acordeón va en vertical.
- **Logotipos:** `public/resources/unis/` (PNG sin fondo, sacados de los archivos originales) sobre una placa blanca, así se ven igual en tema claro y oscuro.
- El enlace «Cómo funciona» del menú ahora dice «Universidades». Se quitó `sections/Story.jsx`.

### Cambios de la v22
- **Celular, barra superior:** «Modo prueba» queda como un ícono de ojo (al tocarlo explica qué es) y la universidad se lee completa. En PC sigue la pastilla con texto.
- **Aviso con «Deshacer»** (Swipe Toast de React Bits con el ícono animado de los avisos de Rare UI): al publicar un arriendo aparece «¡Arriendo publicado!» con «Deshacer», que lo retira y devuelve el formulario con todo lo escrito. Se descarta deslizándolo hacia abajo.
- **Presupuesto animado** (`src/app/kit/BudgetPicker.jsx`, ilustración propia): la casita de NidU con monedas que suben o bajan con el monto y una casita por cada arriendo cercano que se enciende si entra en tu presupuesto. En el registro del estudiante y en «Tu presupuesto mensual».
- **Eliminar cuenta:** solo «Mantén presionado para eliminar», con una ilustración propia animada (la casita triste con un signo de pregunta, `src/app/kit/ByeArt.jsx`).
- **Amigos:** Kevin Mora (sin arriendo) reemplaza a Mateo en los amigos de ejemplo. Invitar a alguien que ya arrienda muestra un aviso en lugar de la ventana.
- **Perfil:** «Reportar un error» en rojo suave.
- **Portada:** las barras de «Recupera horas de tu semana» ya no se quedan vacías. Antes cada barra esperaba verse en pantalla con ancho cero; ahora el gráfico completo se activa una vez, también si ya pasó de largo.

### Cambios de la v21
- **Componentes nuevos** (código copiado de sus repositorios y adaptado, en `src/app/kit/`):
  - **Hold Button** (React Bits): eliminar la cuenta se confirma manteniendo presionado.
  - **Alert Dialog** (coss ui): confirmar antes de eliminar un arriendo (nuevo botón en «Mis arriendos»; un arriendo con inquilino no se puede eliminar).
  - **Peek Rating** (React Bits): todas las estrellas, de solo lectura y para calificar (opiniones y zonas).
  - **Slide Commit** (React Bits): deslizar para pagar el plan al crear la cuenta de agente, al reactivarlo y el arriendo del estudiante.
  - **Rotating Text** (React Bits): la frase que rota en la portada, en una pastilla azul (claro) o dorada (oscuro).
  - **Status Mark** (React Bits): solo al confirmar un pago y al guardar un método de pago.
  - **Accordion** (coss ui): apartados plegables en Quiénes somos, Privacidad, Términos y Créditos (con «Abrir todos») y en los ajustes del perfil.
- **Método de pago del estudiante:** no se pide al registrarse; se agrega en el perfil junto al teléfono (crédito, o débito de ahorros o corriente, con la misma tarjeta animada del agente). Sin método registrado no se puede pagar: el paso de pago lleva al perfil para agregarlo y luego vuelve al pago. Se quitaron la transferencia y el comprobante.
- **Explorar sin cuenta:** «Explorar arriendos» abre una ventana con «Crear cuenta» e «Iniciar sesión».
- **Legal:** Privacidad (Pagos), Términos (5. Pagos y suscripción) y Créditos (React Bits y coss ui) actualizados.

### Cambios de la v20.1
- **Registro de agente en celular y tablet:** la fila de pasos (que se encimaba) se cambió por la barra de progreso **Progress de coss ui** (MIT, sobre Base UI): «Paso 1 · Tus datos» a la izquierda, «1 de 5» a la derecha y la barra debajo. En PC sigue el riel del panel azul. Código en `src/app/forms/progress/` y crédito en «Créditos y licencias».

### Cambios de la v20
- **Portada:** en «Cómo funciona» las universidades se pueden tocar; cambia el número de arriendos cercanos y «Ver los más cercanos» abre la app con esa universidad, ordenada por cercanía. «Datos de ejemplo» va en su propia línea (ya no tapa el texto en celular).
- **Portada, sección de agentes:** la etiqueta «Publicado» va sobre el título y ya no lo tapa en celular.
- **Panel del agente en celular:** la fila de pestañas mide lo que su contenido (antes se estiraba hasta media pantalla) y la pestaña activa queda siempre a la vista. El saludo, la verificación y «Publicar arriendo» solo salen en «Panel»; las demás pestañas muestran su título.
- **Menú de la cuenta:** tarjeta compacta al estilo de Apple o Microsoft: encabezado que lleva al perfil, cuatro accesos en cuadrícula, dos ajustes y lo legal como enlaces pequeños al pie.
- **Tarjeta de arriendo en celular:** «Nuevo» y «Fotos revisadas» con fondo sólido en ambos temas (en celular, «Fotos revisadas» queda como icono con su texto para lectores de pantalla) y el texto deja espacio a favorito y comparar.
- **Reactivar suscripción (como Netflix):** ya no es un solo clic. Eliges el método de pago registrado o uno nuevo, aceptas otra vez la renovación automática y, si es nuevo, ingresas la tarjeta. Solo se recuerdan la marca, los últimos 4 dígitos y el vencimiento. La suscripción del perfil muestra el método de pago.
- **Avisos:** con una hoja inferior abierta en celular, los avisos salen arriba para no tapar sus botones.
- **Legal:** Política de privacidad (Pagos) y Términos (Suscripción) explican qué se recuerda de la tarjeta y cómo se reactiva. Versión del 8 de diciembre de 2026.

### Cambios de la v19.1

- El mapa de la portada no aparecía cuando el navegador o GitHub Pages guardaban una copia vieja de
  `public/js/ui.js`. Ahora los scripts clásicos y `styles.css` se piden con `?v=versión` (plugin
  `nidu-bust-legacy` en `vite.config.js`), así cada versión descarga sus propios archivos.

### Cambios de la v19

- Portada: el buscador se reemplaza por una frase que rota (Animate UI: «cerca de tu campus», «a tu
  presupuesto»…) y dos llamados a la acción: «Explorar arriendos» (con brillo) y «Soy agente».
- Avisos con el Toast de Rare UI (éxito, advertencia, error, información y «cargando» que cambia a
  éxito en el mismo lugar). Reemplazan al aviso antiguo y a la ventana de progreso al publicar o subir.
- Campana de notificaciones de Rare UI: se balancea cuando llegan avisos y cuenta los no leídos.
- Novedades de NidU: la notificación de cambios abre un resumen corto, distinto para estudiante y agente.
- Páginas legales: el índice lateral usa el Bounce Sidebar de Rare UI y la pestaña activa se distingue
  en tema oscuro.
- Inicio de sesión y registro: se quitó la ilustración de la ciudad (tapaba la guía de pasos) y el pie
  quedó centrado, con los enlaces arriba y los derechos abajo.
- Publicar: los botones del mapa (acercar, alejar, centrar) ya no envían el formulario.

### Cambios de la v18.1 (revisión de diseño adaptable)

Auditoría automática de todas las pantallas y ventanas en 360, 390, 768, 1024 y 1366 px
(desbordes, textos que se salen, objetivos táctiles y contraste), más revisión visual. Cambios:

- Portada: botón de menú en celular y tablet con los enlaces y «Iniciar sesión» (antes no había
  forma de iniciar sesión desde el celular).
- Ventanas emergentes: en celular salen desde abajo como hoja, con los botones fijos al final y a
  todo el ancho; en PC el pie de botones también queda fijo al desplazarse.
- Las estrellas al opinar de un arriendo o una zona ahora se pintan al elegir (antes quedaban vacías).
- Detalle en tablet horizontal (1024 px): la tarjeta de precio ya no se sale de la pantalla.
- Barra superior: sin desborde en tablet; «Iniciar sesión» pasa al menú de la cuenta.
- Zonas: el nombre de la zona ya no se sale de la tarjeta.
- Publicar en celular: el botón «Publicar arriendo» queda fijo abajo; tipos en dos columnas.
- Pantallas táctiles: botones, íconos, pestañas y enlaces de al menos 40–44 px.
- Contraste AA en la cifra dorada de «Recupera horas de tu semana».

### Cambios de la v18

- Etapa 4 de la migración a React: panel del agente, publicar, páginas legales y ventanas
  emergentes (detalle en «Migración a React»). Se retiró el código antiguo de esas pantallas.

### Cambios de la v17

- Etapa 3 de la migración a React: perfil, amigos, zonas, visitas y mensajes (detalle en
  «Migración a React»).

### Cambios de la v16.1

- Aviso y ventana de «Cookies y preferencias» rediseñados, con galleta ilustrada animada (SVG propio) y
  botones alineados (en celular se apilan).
- El logo se anima solo al cargar o recargar (la clase `logo-intro` de `<html>` se quita sola), sin salto
  al pasar el cursor; el nombre «NidU» se escribe de izquierda a derecha con un cursor.
- La escena «Tus arriendos» de la portada va más rápida.

### Cambios de la v16

- Registro de agente en 5 etapas (datos, contraseña, identidad, plan, pago) con la guía Rail TOC de
  Rare UI; Enter avanza y cada etapa se valida antes de seguir.
- Tutorial de una sola vez para agentes nuevos («cómo publicar tu primer arriendo»), con el Step
  Player de Rare UI: se puede saltar, pausar o avanzar con botones o flechas; Escape lo cierra.
- «Quiénes somos» pasa a página propia (como Privacidad), con el equipo de la ESPOL.
- Logo animado al cargar el inicio, intro más rápida y menú superior con fundido (sin saltos).
- Menú de secciones del detalle sin temblor y siempre lleva a la sección correcta.
- Explorar sin espacio extra al final; «Eliminar cuenta» con el Delete Button en ambos perfiles.

### Cambios de la v15

- Scroll del mouse arreglado: Lenis se destruye fuera de la portada (pausado bloqueaba la rueda) y los
  mapas pequeños dejan pasar la rueda (Ctrl + rueda acerca). Escape cierra ventanas o vuelve atrás.
- Registro: identidad obligatoria con opción de quitar el archivo, ver/ocultar contraseña y código SMS
  con el OTP de Rare UI (`src/app/forms`). Pago: tarjeta de 16 dígitos con Luhn, MM/AA automático y no
  vencido, CVV de 3–4, nombre en mayúsculas, teclado numérico y Ahorros/Corriente en débito.
- Portada: más espaciado, panel de tiempo de viaje con promedios de varias ciudades y universidades,
  ilustraciones animadas propias en Agentes y nueva sección «Quiénes somos».
- v15.1: botón «Quitar» con el Delete Button de Rare UI; la tarjeta solo exige 16 dígitos (sin Luhn) y
  detecta la marca (Visa, Mastercard, American Express, Diners, Discover, JCB).
- Los iconos del HTML antiguo usan la etiqueta `<nidu-ic>` (no `span`) y cada pieza animada está aislada.

### Migración a React (por etapas)

1. **Hecho (v13):** Explorar en React, iconos animados en toda la app, transiciones
   entre pantallas y pestañas, foto compartida al abrir un arriendo, chips de color,
   fondo animado en el acceso y contraste revisado en claro y oscuro.
2. **Hecho (v14):** Detalle del arriendo en React, con menú de secciones fijo (indicador que se
   desliza), bloques que entran con desenfoque, galería arreglada (carrusel en celular) y ruta en
   el mapa. **v14.1:** inicio de sesión y registro en React (selector de rol con indicador
   deslizante, pasos con desenfoque, fondo animado). Los formularios internos (correo, datos,
   pago) aún salen de `public/js` con los mismos ids y se migran en la etapa 4.
3. **Hecho (v17):** perfil del estudiante, amigos, zonas, visitas y mensajes en React, con estilo de
   panel (indicadores con número animado, tarjetas que entran con desenfoque y salen al quitarlas).
   Zonas con filtro por etiqueta y barra de puntaje; visitas con la fecha como calendario; mensajes
   como bandeja de dos paneles (en celular, un panel a la vez) con respuesta en línea, Enter para
   enviar, preguntas rápidas y «escribiendo…». Los modales (agregar amigo, invitar, vincularse,
   opinar de una zona, reprogramar) siguen en `public/js` hasta la etapa 4.
4. **Hecho (v18):** panel del agente (menú con indicador deslizante, saludo según la hora, indicadores
   con número animado, gráfico de vistas que crece con colores del tema, filas de arriendos que en
   celular se vuelven tarjetas, perfil y suscripción), publicar y editar (vista previa fija, quitar
   fotos, aviso de precio animado, mapa), y las páginas legales y «Quiénes somos» (pestañas con
   indicador e índice lateral con el riel de Rare UI que sigue la lectura). Las ventanas emergentes
   entran y salen con desenfoque, atrapan el foco con Tab y lo devuelven al cerrar. Las funciones
   antiguas que pintaban estas pantallas y las de la etapa 3 se retiraron de `public/js/ui.js`
   (quedan vacías con una nota que apunta al archivo de React). Siguen en `public/js` la lógica de
   datos, las acciones (`data-act`) y el contenido de las ventanas emergentes.

Mientras dura la migración, las pantallas antiguas siguen funcionando: React reemplaza
`renderExplore`/`paintResults`/`paintCmp` y reutiliza los ayudantes de `public/js`.

---

## Tecnologías

- **App** (explorar, detalle, agente, perfil…): HTML, CSS y JavaScript puro en
  `public/`, sin compilar.
- **Página de inicio**: **React 19** + **Motion** (animaciones), con el contador
  animado de **Animate UI**, íconos de **Lucide** animados, tipografía **Inter**
  y utilidades de **Tailwind CSS 4**. La compila **Vite**.
- Los scripts de la app se cargan primero (`data.js` → `ui.js` → `app.js` →
  `enhance.js`); después React monta la portada y llama a `renderLanding()` para
  dibujar el mapa del hero. La portada lee los datos desde `window.NiduData`, así
  que muestra las mismas cifras que la app.
- Referencia visual: páginas de producto de Apple (secciones a lo ancho que
  alternan claro y oscuro, titulares grandes, botones en píldora), con los
  colores de NidU.

### Tema claro / oscuro

Un botón (sol/luna) en la barra superior cambia entre tema **claro** (por
defecto) y **oscuro** en toda la aplicación. La elección se recuerda en
`localStorage` y se aplica antes de pintar la página para que no haya parpadeo.
Los colores se manejan con variables CSS, así que el modo oscuro solo
redefine esos *tokens* sin duplicar estilos.

## Cómo está organizado el código

- **Estado único `S`** (en `data.js`): guarda el usuario, los filtros, los
  arriendos seleccionados, etc. Lo importante se persiste en `localStorage`.
- **Enrutador por hash** (en `ui.js`): la URL (`#explorar`, `#arriendo`,
  `#agente`…) decide qué pantalla se dibuja, mediante una tabla
  *vista → función `render*`*.
- **Eventos delegados** (en `app.js`): un solo manejador lee el atributo
  `data-act` de cada botón, así el HTML que se genera no necesita volver a
  enlazar eventos.

- **Mejora progresiva** (en `enhance.js`): el tema, las animaciones de
  revelado al hacer *scroll* y los contadores son extras que
  se activan si el navegador los soporta; si fallan, el contenido sigue visible
  y usable.
- **Pop-up de progreso** (`progressPop` en `ui.js`): al realizar acciones reales
  —subir un documento o fotos, crear una cuenta (sobre todo de agente) o
  publicar un arriendo— aparece un pequeño pop-up con una barra que avanza por
  pasos y termina en "éxito" o "error". Da sensación de avance aunque el
  prototipo no tarde de verdad.

**Para agregar una pantalla nueva:** añade su `<section>` en `index.html`, su
función `render*` en `ui.js`, y regístrala en la lista `VIEWS` y en la tabla del
enrutador. Para una acción nueva, añade un `data-act` al botón y su caso en
`app.js`.

---

## Puesta en marcha del servidor (Supabase)
Ya hecho: proyecto creado, `001_base.sql` y `002_cuentas_pagos_push.sql` aplicadas, URL y clave publicable en `public/config.js`.

**1. Correo con Brevo (gratis, 300 correos al día).** El correo de fábrica de Supabase solo llega a los miembros de tu organización, y Resend sin dominio propio solo te envía a ti.
brevo.com → *Senders* → agrega y confirma tu Gmail → *SMTP & API* → genera una *SMTP key*. En Supabase: **Authentication → Emails → SMTP Settings** → host `smtp-relay.brevo.com`, puerto `587`, usuario = *Login* de Brevo, contraseña = *SMTP key*, remitente = tu Gmail, nombre `NidU`.
En **Templates → Magic Link** agrega `<p>Tu código es: <b>{{ .Token }}</b></p>` (lo usa el cambio de teléfono). En **Rate Limits**, *Emails sent per hour* = 30.

**1b. Migración de amigos:** pega `supabase/migrations/003_amigos.sql` en SQL Editor → Run.

**2. Funciones del servidor** (en tu computadora, dentro de la carpeta del proyecto):
```bash
npx supabase login
npx supabase link --project-ref aeaosdmwtszudsroxndd
npx supabase functions deploy delete-account
npx supabase functions deploy push-test
npx supabase functions deploy create-checkout
npx supabase functions deploy stripe-webhook --no-verify-jwt
```

**3. Notificaciones push:** `npx web-push generate-vapid-keys`. Pega la **Public Key** en `public/config.js` (`push.vapidPublicKey`) y guarda ambas como secretos:
`npx supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=...` (la privada nunca va en el código).

**4. Stripe (modo prueba):** crea la cuenta en stripe.com sin activar pagos reales. En **Developers → API keys** copia la *Secret key* de prueba (`sk_test_…`) y en **Developers → Webhooks** agrega el destino
`https://aeaosdmwtszudsroxndd.supabase.co/functions/v1/stripe-webhook` con los eventos `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded` y `checkout.session.async_payment_failed`; copia su *Signing secret* (`whsec_…`). Luego:
`npx supabase secrets set STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_...` y en `public/config.js` pon `payments: { stripe: true }`. Tarjeta de prueba: 4242 4242 4242 4242.

**5. Respaldos:** en GitHub → Settings → Secrets and variables → Actions crea `SUPABASE_DB_URL` (Supabase → Connect → *Session pooler*, con tu contraseña) y `BACKUP_PASSPHRASE` (una frase larga que guardes). Prueba en Actions → «Respaldo de la base de datos» → Run workflow. Para restaurar: descarga el archivo, descífralo con `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in nidu-FECHA.dump.enc -out nidu.dump` y usa `pg_restore` (ver `scripts/restore-check.sh`).

**6. Contraseñas:** Authentication → Sign In / Providers → Email → *Minimum password length* 8 y *Password requirements*: minúsculas, mayúsculas, números y símbolos.

**7. Migración 004 y recordatorios por correo (v28):**
1. Supabase → **Database → Extensions**: activa `pg_cron` y `pg_net`.
2. SQL Editor → pega `supabase/migrations/004_fotos_google_recordatorios.sql` → Run.
3. Inventa una frase larga (`openssl rand -hex 32`) y en SQL Editor corre una vez: `select vault.create_secret('<la frase>', 'nidu_cron_secret');`
4. Brevo → **SMTP & API → API Keys** → *Generate a new API key* (es distinta de la SMTP key). Luego:
   `npx supabase secrets set BREVO_API_KEY=... BREVO_SENDER=tu-gmail@gmail.com CRON_SECRET=<la misma frase>`
5. `npx supabase functions deploy payment-reminders --no-verify-jwt`
Corre todos los días a las 08:00 (Ecuador). Para probar sin esperar: Integrations → Cron → `nidu-payment-reminders` → *Run*. El reloj «Simular» del prototipo no afecta al servidor.
Sobre Brevo: los avisos de «IP compartida», DKIM y DMARC son normales sin dominio propio; con un dominio se configuran sus registros DNS y llegan menos a Spam.

**8. Migración 005 (v29): arriendos compartidos y cuenta ESPOL.** SQL Editor → pega `supabase/migrations/005_arriendos_mapa_espol.sql` → Run. Sin ella, los arriendos que publiques se quedan solo en tu navegador y aparece un aviso de error.

**Nuevas migraciones:** cada cambio de la base de datos va en un archivo nuevo `supabase/migrations/00N_nombre.sql` que se pega en SQL Editor (no hace falta guardar las consultas ahí: el repositorio es la copia).

## Iniciar sesión con Google (agentes, activo)
1. console.cloud.google.com → proyecto nuevo `NidU` → **APIs & Services → OAuth consent screen**: *External*, nombre NidU, tu correo; alcances `email`, `profile`, `openid`; publícala (o agrega usuarios de prueba).
2. **Credentials → Create credentials → OAuth client ID** → *Web application*. *Authorized JavaScript origins*: `https://juanarenas08.github.io`. *Authorized redirect URIs*: `https://aeaosdmwtszudsroxndd.supabase.co/auth/v1/callback`.
3. Supabase → **Authentication → Sign In / Providers → Google**: activar y pegar *Client ID* y *Client secret* (el secret solo va aquí). En **URL Configuration** deja `https://juanarenas08.github.io/NidU/` en *Site URL* y en *Redirect URLs*.
4. `public/config.js` → `google: true` (ya está). El botón aparece en «Soy agente» (entrar y crear cuenta). La cuenta nace como **agente** con el nombre y la foto de Google (migración 004). Si Google aún no está configurado, el botón muestra un error de Supabase.

## Entrar con ESPOL (Microsoft, v29)
ESPOL usa Microsoft: al poner el correo `@espol.edu.ec`, Microsoft lleva al portal propio de ESPOL (`sts.espol.edu.ec`). NidU hace lo mismo que Canvas.
1. portal.azure.com con una cuenta **personal** de Microsoft (no la de ESPOL, para no registrar nada en el directorio de la universidad) → **App registrations → New registration**: nombre `NidU`; *Supported account types*: **Accounts in any organizational directory (Multitenant)**; *Redirect URI* (Web) = `https://aeaosdmwtszudsroxndd.supabase.co/auth/v1/callback`.
2. En la app: **Certificates & secrets → New client secret** (copia el *Value*; **solo** va en Supabase) y anota el *Application (client) ID*.
3. Supabase → **Authentication → Sign In / Providers → Azure**: activar, pegar Client ID y Secret, y en *Azure Tenant URL*: `https://login.microsoftonline.com/b7af8caf-83d8-4644-85ae-317c545223c1` (el directorio de ESPOL: así solo entran cuentas de ESPOL).
4. Corre la migración 005 (paso 8). `public/config.js` ya trae `microsoft: { uni: 'espol', … }` (datos públicos). El botón «Entrar con mi cuenta ESPOL» aparece solo cuando el proveedor está activo; para quitarlo, `microsoft: null`.
Ojo: si ESPOL exige que su TI apruebe apps externas, Microsoft mostrará «Need admin approval». Entonces el estudiante entra con correo y contraseña de NidU, que sigue disponible debajo del botón.

## Seguridad
- Qué hay y cómo se probó: [`SEGURIDAD.md`](SEGURIDAD.md).
- En GitHub: **Settings → Pages → Enforce HTTPS** activado.
- Antes de publicar: `node scripts/check-secrets.mjs` (GitHub Actions ya lo corre y no publica si encuentra una clave).
- Nunca subas un `.env` ni la clave `service_role` de Supabase.

## Activar la analítica
En `public/config.js` pon `analytics: { provider: 'ga4', id: 'G-XXXXXXXXXX' }` (Google Analytics 4) o
`{ provider: 'goatcounter', id: 'tu-cuenta' }`. Solo mide pantallas vistas y solo si la persona acepta «Analítica».

## Google: Search Console y Perfil de Empresa
**Search Console (que aparezca en Google):**
1. Entra a search.google.com/search-console → Agregar propiedad → **Prefijo de URL** → `https://juanarenas08.github.io/NidU/`.
2. Verifica con **Etiqueta HTML**: copia la línea `<meta name="google-site-verification" ...>` y pégala en `index.html`, debajo de `<meta name="robots">`. Publica y pulsa Verificar.
3. En **Sitemaps** envía `sitemap.xml`.
4. Revisa los datos estructurados en search.google.com/test/rich-results con la dirección del sitio.

**Perfil de Empresa (ficha de Google Maps):** Google solo lo da a negocios que atienden en persona o van donde el
cliente. NidU funciona en línea, así que se crea como **negocio de área de servicio** (sin dirección pública,
área: Guayaquil) cuando exista como emprendimiento real: business.google.com → nombre «NidU», categoría
«Agencia de alquiler de viviendas», teléfono, sitio web y verificación (video o código). Mientras sea prototipo,
basta con Search Console y los datos estructurados que ya tiene la página.

## Limitaciones (es un prototipo)

**Ya es real:**
- Backend y base de datos en **Supabase**: cuentas, perfil, foto, cédula o RUC (privada),
  estado de cada cuenta y **arriendos publicados por agentes reales** (con fotos), con reglas
  RLS para que cada persona solo cambie lo suyo.
- Inicio de sesión con **correo y contraseña**, **Google** (agentes) y **cuenta ESPOL**
  (Microsoft, cuando se configura Azure).
- **Mapa real** de OpenStreetMap y distancias reales a cada universidad.
- **Recordatorios de pago por correo** automáticos (cron + Brevo).

**Sigue simulado o de ejemplo:**
- Arriendos marcados «Ejemplo», sus agentes y reseñas.
- Chats, solicitudes, visitas e inquilinos (viven en el navegador de cada cuenta). Siguiente paso:
  tablas con RLS y avisos en vivo (Supabase Realtime).
- Verificación de la cédula o RUC (se aprueba sola a los ~7 s).
- SMS (necesita un proveedor de pago como Twilio) y el inicio de sesión de UG, UCSG y UEES.
- Pagos (Stripe solo en modo prueba; en Ecuador habría que evaluar pasarelas locales).
- Rutas de bus (curva aproximada, no el recorrido real) y mosaicos del mapa servidos por
  OpenStreetMap, pensados para poco tráfico: con muchos usuarios habría que usar un proveedor
  de mosaicos o un servidor propio.

---

## Privacidad, legal y accesibilidad

El prototipo incluye prácticas de cumplimiento para no inducir a error:

- **Vistas legales:** Política de privacidad (`#privacidad`), Términos
  (`#terminos`) y Créditos y licencias (`#creditos`), enlazadas desde el pie, el
  menú y los formularios de registro.
- **Consentimiento:** banner de cookies que no activa analítica ni rastreo sin
  permiso (Aceptar / Rechazar / Preferencias), casilla obligatoria de aceptación
  de términos al crear cuenta y casilla **separada** y opcional para marketing.
  Se guarda un registro de quién aceptó, cuándo y con qué versión.
- **Tus datos:** en el perfil (estudiante y agente) puedes **ver, descargar
  (JSON) y eliminar** tu cuenta y tus datos.
- **Suscripción del agente:** precio, mes gratis y renovación automática
  informados con claridad, y **cancelación de un clic** (sin patrones oscuros).
- **Accesibilidad:** textos alternativos en imágenes, navegación por teclado
  (enlace para saltar al contenido, foco atrapado en modales, cierre con `Esc`).
- **Honestidad:** las ilustraciones y algunos textos se marcan como generados
  con IA / de ejemplo; no se usan logos de terceros.

Los textos legales son un borrador honesto para un prototipo y **no constituyen
asesoría legal**; conviene que un profesional confirme plazos y cláusulas.

**Al modificar la web**, revisa que Privacidad, Términos y, sobre todo, Créditos y
licencias sigan al día (tipografías, librerías, logotipos, datos que se piden).
El correo de contacto vive en `CONTACT_MAIL` y la fecha visible se deriva de
`LEGAL_VERSION`, ambos en `js/data.js`.

---

*NidU · Grupo Los desubicados · ESPOL — Emprendimiento e Innovación 2026-PAO2.*
