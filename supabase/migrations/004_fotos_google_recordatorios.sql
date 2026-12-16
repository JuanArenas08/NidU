-- NidU · Migración 004 (v28): foto de perfil, acceso con Google para agentes y recordatorios de pago por correo.
-- Córrela en Supabase → SQL Editor (una sola vez). Es segura de repetir.
-- ANTES: en Database → Extensions activa «pg_cron» y «pg_net».
-- DESPUÉS: crea el secreto del cron (paso 4 al final) y publica la función payment-reminders.
-- Ninguna clave va en este archivo: el secreto del cron vive en Vault y la clave de Brevo en los secretos de funciones.

insert into public.schema_migrations(version) values ('004') on conflict do nothing;

-- ---------- 1. Foto de perfil ----------
alter table public.profiles add column if not exists avatar_url text
  check (avatar_url is null or (char_length(avatar_url) <= 500 and avatar_url ~ '^https://'));

-- Bucket público de solo lectura: cada persona escribe SOLO en su carpeta (avatars/<su id>/…).
-- Límite 5 MB y solo imágenes JPG, PNG o WebP (el navegador además recorta a 512×512 WebP).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/webp','image/jpeg','image/png'];

drop policy if exists p_avatar_read on storage.objects;
create policy p_avatar_read on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists p_avatar_write on storage.objects;
create policy p_avatar_write on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists p_avatar_update on storage.objects;
create policy p_avatar_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists p_avatar_delete on storage.objects;
create policy p_avatar_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- 2. Cuenta nueva: Google = agente, con su nombre y foto ----------
-- El botón «Continuar con Google» solo existe en el acceso de agentes. Los estudiantes entran con el correo de su
-- universidad (y en el futuro con Microsoft). Por eso, una cuenta creada con Google nace como agente.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}');
  prov text := coalesce(new.raw_app_meta_data->>'provider', 'email');
  pic text := coalesce(m->>'avatar_url', m->>'picture');
begin
  insert into public.profiles(id, role, full_name, uni, avatar_url)
  values (new.id,
          case when prov = 'google' or m->>'role' = 'agente' then 'agente' else 'estudiante' end,
          left(coalesce(nullif(trim(m->>'full_name'), ''), nullif(trim(m->>'name'), ''), split_part(new.email, '@', 1)), 80),
          case when prov <> 'google' and m->>'uni' in ('espol','ug','ucsg','uees') then m->>'uni' end,
          case when pic ~ '^https://' and char_length(pic) <= 500 then pic end)
  on conflict (id) do nothing;
  return new;
end $$;

-- ---------- 3. Recordatorios de pago por correo ----------
-- Qué recordatorio ya se mandó (para no repetirlo). Solo lo usa el servidor: sin políticas = nadie más lo lee.
create table if not exists public.reminder_log (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  due_date date not null,
  kind     text not null check (kind in ('d15','d3','d0','late')),
  sent_at  timestamptz not null default now(),
  primary key (user_id, due_date, kind)
);
alter table public.reminder_log enable row level security;
-- La función payment-reminders corre con service_role: necesita leer user_state y anotar en reminder_log.
grant select on public.user_state to service_role;
grant select, insert on public.reminder_log to service_role;

-- Todos los días a las 08:00 de Ecuador (13:00 UTC) se llama a la función payment-reminders.
-- La función revisa los arriendos activos (user_state.data->'rent') y manda por Brevo los avisos de
-- 15 días antes, 3 días antes, el día del pago y de atraso.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('nidu-payment-reminders') where exists (select 1 from cron.job where jobname = 'nidu-payment-reminders');
select cron.schedule('nidu-payment-reminders', '0 13 * * *', $cron$
  select net.http_post(
    url := 'https://aeaosdmwtszudsroxndd.supabase.co/functions/v1/payment-reminders',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'nidu_cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000);
$cron$);

-- ---------- 4. Paso manual (NO lo guardes en el repositorio) ----------
-- Inventa una frase larga al azar (por ejemplo, la que da: openssl rand -hex 32) y corre UNA vez en el SQL Editor:
--   select vault.create_secret('<la frase>', 'nidu_cron_secret');
-- y guarda la MISMA frase como secreto de la función:
--   npx supabase secrets set CRON_SECRET=<la frase>
