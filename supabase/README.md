# NidU en Supabase (servidor y base de datos)

Todo lo de esta carpeta se usa en el siguiente paso (base de datos). La web sigue en GitHub Pages; Supabase pone el
servidor: inicio de sesión real, base de datos con reglas por usuario y archivos.

## 1. Crear el proyecto
1. Entra a supabase.com con tu GitHub y crea un proyecto (región: la más cercana, por ejemplo São Paulo o us-east).
2. Guarda la contraseña de la base de datos en tu gestor de contraseñas. No la pegues en el código.
3. En **SQL Editor** pega todo `schema.sql` y pulsa **Run**. Se puede correr otra vez sin romper nada.

## 2. Autenticación (Authentication → Sign In / Providers y → URL Configuration)
| Ajuste | Valor | Por qué |
|---|---|---|
| Email provider | Activado, **Confirm email** activado | Nadie entra con un correo que no es suyo |
| Contraseña mínima | 10 caracteres, con letras y números | Claves difíciles de adivinar |
| **Leaked password protection** | Activado (si tu plan lo incluye) | Rechaza claves que ya se filtraron en internet |
| Email OTP / enlace expira en | 900 s (15 min) | Los enlaces para recuperar la contraseña caducan rápido |
| Site URL | `https://juanarenas08.github.io/NidU/` | Host permitido |
| Redirect URLs | solo `https://juanarenas08.github.io/NidU/**` y `http://localhost:5173/**` | Nadie puede usar tus enlaces de correo para mandar a otro sitio |
| Rate limits (Authentication → Rate Limits) | dejar los de fábrica o bajarlos | Límite de intentos de inicio de sesión y de correos en el servidor |
| CAPTCHA (Attack Protection) | Cloudflare Turnstile (gratis) | Frena bots en registro e inicio de sesión |

Supabase guarda las contraseñas con **bcrypt** (hash con sal); NidU nunca las ve ni las guarda.

**Proveedores externos:** Google (agentes) y Azure (estudiantes de ESPOL, v29). En Azure, *Azure Tenant URL* =
`https://login.microsoftonline.com/b7af8caf-83d8-4644-85ae-317c545223c1` (solo cuentas del directorio de ESPOL). Los
*Client secret* van **solo** aquí. Pasos completos en el README principal («Entrar con ESPOL»).

**Datos de prueba (opcional):** `seeds/agente_prueba.sql` completa la cuenta de prueba del agente (teléfono, foto, suscripción y una tarjeta ficticia). No usarlo con cuentas reales.

**Migraciones:** `migrations/001` a `005`, en orden, en SQL Editor. La 005 (v29) agrega los arriendos compartidos
(validación de textos, fotos y zonas en el servidor, tope de 30 por agente, `listing_agents` con datos mínimos) y la
regla de cuentas de ESPOL en `handle_new_user`.

## 3. Claves
- **Project URL** y **anon / publishable key** → van en `public/config.js` (`supabase: { url, anonKey }`).
  Son públicas a propósito; lo que protege los datos son las reglas RLS.
- **service_role / secret key** → **nunca** en el navegador, en `config.js`, en `.env` subido ni en GitHub.
  Si algún día se filtra: Project Settings → API → **Roll** (genera otra y la vieja deja de servir).

## 4. Primer administrador
Crea tu cuenta en la web, copia tu id desde Authentication → Users y corre en SQL Editor:
```sql
update public.profiles set role = 'admin' where id = 'TU-ID';
```
El admin es el único que ve **reportes** (`reports`) y el **registro de actividad sospechosa** (`security_events`).

## 5. Sobre cookies y CSRF
supabase-js manda la sesión en la cabecera `Authorization` (no en una cookie), así que un sitio ajeno no puede
hacer peticiones a tu nombre: no aplica el ataque CSRF. La sesión dura poco (1 h) y se renueva sola.
Si más adelante NidU pasa a un servidor propio con cookies, deben ser `HttpOnly; Secure; SameSite=Lax` y con token CSRF.

## 6. Qué se probó (PostgreSQL 16 con las funciones de Supabase simuladas)
Agente publica ✓ · estudiante no puede publicar ✓ · precio y título fuera de rango rechazados ✓ · mensajes con
enlaces rechazados ✓ · un usuario no lee mensajes ajenos ✓ · no se puede enviar a nombre de otro ✓ · nadie se hace
admin solo ✓ · favoritos aislados ✓ · no se editan arriendos ajenos ✓ · el mensaje 11 en un minuto se descarta y
queda registrado ✓ · reportes y registro solo para admin ✓ · archivos solo en la carpeta propia ✓ · tarjeta solo con
últimos 4 dígitos ✓ · visitante sin sesión solo ve arriendos activos ✓ · intento de inyección SQL guardado como texto ✓.
