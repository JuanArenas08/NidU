-- =====================================================================
-- NidU · Base de datos y seguridad del lado del servidor (Supabase / PostgreSQL)
-- Se pega completo en Supabase > SQL Editor > Run. Se puede volver a correr.
--
-- Qué cubre:
--   · Contraseñas con hash (bcrypt) y sesiones: las maneja Supabase Auth (auth.users). NidU nunca guarda claves.
--   · Cada usuario ve solo sus datos: Row Level Security (RLS) en TODAS las tablas.
--   · Validación en el servidor: restricciones CHECK (largo, rangos, formatos) aunque el navegador las salte.
--   · Consultas parametrizadas: supabase-js / PostgREST envía valores como parámetros; las funciones de abajo
--     no pegan texto del usuario dentro del SQL (los nombres van con %I y los valores con USING), así que no hay inyección SQL.
--   · Rutas de admin: rol 'admin' en profiles + función is_admin(); solo un admin ve reportes y el registro.
--   · Actividad sospechosa: tabla security_events + límite de envíos por minuto en mensajes, opiniones y reportes.
--   · Primer admin: después de crear tu cuenta, corre aquí:  update public.profiles set role = 'admin' where id = '<tu id>';
--   · Archivos: buckets con tipo y tamaño máximos (fotos 8 MB, documentos 5 MB) y carpeta por usuario.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Perfiles (1 por cuenta de auth.users) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        text not null default 'estudiante' check (role in ('estudiante','agente','admin')),
  full_name   text not null check (char_length(full_name) between 2 and 80),
  uni         text check (uni in ('espol','ug','ucsg','uees')),
  phone       text check (phone ~ '^09[0-9]{8}$'),
  budget      int  check (budget between 50 and 2000),
  origin      text check (char_length(origin) <= 60),
  marketing   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ¿La persona que hace la consulta es admin? (security definer para no chocar con el RLS de profiles)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Nadie puede ascenderse a sí mismo a admin ni cambiarse de rol desde el navegador.
-- Desde el SQL Editor de Supabase (sin sesión de usuario) sí se puede: así se nombra al primer admin.
create or replace function public.protect_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' and new.role = 'admin' and not public.is_admin() then
    new.role := 'estudiante';
  elsif tg_op = 'UPDATE' and new.role is distinct from old.role and not public.is_admin() then
    raise exception 'No puedes cambiar tu rol';
  end if;
  return new;
end $$;
drop trigger if exists trg_protect_role on public.profiles;
create trigger trg_protect_role before insert or update on public.profiles
  for each row execute function public.protect_role();

-- ---------- Arriendos ----------
create table if not exists public.listings (
  id          bigint generated always as identity primary key,
  agent_id    uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  title       text not null check (char_length(title) between 6 and 90),
  kind        text not null check (kind in ('Cuarto','Departamento','Compartido','Suite')),
  zone        text not null check (char_length(zone) between 2 and 40),
  price       int  not null check (price between 40 and 3000),
  m2          int  check (m2 between 6 and 400),
  bath        text check (bath in ('Privado','Compartido')),
  services    text[] not null default '{}' check (cardinality(services) <= 15),
  rules       text check (char_length(rules) <= 600),
  lat         double precision check (lat between -2.4 and -1.9),
  lng         double precision check (lng between -80.2 and -79.7),
  photos      text[] not null default '{}' check (cardinality(photos) <= 8),
  status      text not null default 'activo' check (status in ('activo','pausado','arrendado')),
  created_at  timestamptz not null default now()
);
create index if not exists listings_agent_idx on public.listings(agent_id);

-- ---------- Favoritos, visitas, mensajes, opiniones, reportes ----------
create table if not exists public.favorites (
  user_id    uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  listing_id bigint not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table if not exists public.visits (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  listing_id  bigint not null references public.listings(id) on delete cascade,
  starts_at   timestamptz not null check (starts_at > now() - interval '1 day'),
  status      text not null default 'pendiente' check (status in ('pendiente','confirmada','cancelada','hecha')),
  created_at  timestamptz not null default now()
);

create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  listing_id  bigint not null references public.listings(id) on delete cascade,
  sender_id   uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 1200)
                       check (body !~* '(https?://|www\.)'),          -- antispam: sin enlaces
  created_at  timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create table if not exists public.reviews (
  id          bigint generated always as identity primary key,
  listing_id  bigint not null references public.listings(id) on delete cascade,
  author_id   uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  stars       int  not null check (stars between 1 and 5),
  body        text check (char_length(body) <= 600 and body !~* '(https?://|www\.)'),
  created_at  timestamptz not null default now(),
  unique (listing_id, author_id)                                      -- una opinión por persona
);

create table if not exists public.reports (
  id          bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  listing_id  bigint references public.listings(id) on delete set null,
  reason      text not null check (char_length(reason) between 3 and 600),
  status      text not null default 'abierto' check (status in ('abierto','revisado','descartado')),
  created_at  timestamptz not null default now()
);

-- Método de pago: SOLO marca y últimos 4 dígitos. El número completo lo guarda la pasarela de pagos, nunca NidU.
create table if not exists public.payment_methods (
  user_id    uuid primary key references public.profiles(id) on delete cascade default auth.uid(),
  brand      text not null check (brand in ('VISA','Mastercard','Diners','Discover','Amex')),
  last4      text not null check (last4 ~ '^[0-9]{4}$'),
  exp        text not null check (exp ~ '^(0[1-9]|1[0-2])/[0-9]{2}$'),
  kind       text not null check (kind in ('credito','debito')),
  updated_at timestamptz not null default now()
);

-- ---------- Registro de actividad sospechosa (solo admin lo lee) ----------
create table if not exists public.security_events (
  id         bigint generated always as identity primary key,
  user_id    uuid,
  kind       text not null,          -- 'rate_limit', 'role_change', 'many_reports', ...
  detail     jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Límite de envíos: más de N filas del mismo usuario en 1 minuto → se bloquea y queda registrado.
create or replace function public.rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; who uuid := auth.uid(); lim int := tg_argv[0]::int;
begin
  execute format('select count(*) from public.%I where %I = $1 and created_at > now() - interval ''1 minute''',
                 tg_table_name, tg_argv[1]) into n using who;   -- nombres fijos del trigger, valor como parámetro
  if n >= lim then
    -- Se registra y la fila se descarta (return null). No se lanza error para que el registro no se deshaga;
    -- el navegador sabe que no se guardó porque la respuesta llega vacía.
    insert into public.security_events(user_id, kind, detail)
      values (who, 'rate_limit', jsonb_build_object('table', tg_table_name, 'count', n));
    return null;
  end if;
  return new;
end $$;
drop trigger if exists trg_rl_messages on public.messages;
create trigger trg_rl_messages before insert on public.messages for each row execute function public.rate_limit('10','sender_id');
drop trigger if exists trg_rl_reviews on public.reviews;
create trigger trg_rl_reviews before insert on public.reviews for each row execute function public.rate_limit('3','author_id');
drop trigger if exists trg_rl_reports on public.reports;
create trigger trg_rl_reports before insert on public.reports for each row execute function public.rate_limit('3','reporter_id');
drop trigger if exists trg_rl_listings on public.listings;
create trigger trg_rl_listings before insert on public.listings for each row execute function public.rate_limit('5','agent_id');

-- ---------- Permisos de la API (mínimos; RLS decide qué filas) ----------
-- Visitante sin sesión: solo leer arriendos y opiniones.
grant usage on schema public to anon, authenticated;
grant select on public.listings, public.reviews to anon;
-- Con sesión: lo necesario por tabla. security_events no se toca desde la web.
grant select, insert, update, delete on public.profiles, public.listings, public.favorites, public.visits,
  public.payment_methods to authenticated;
grant select, insert on public.messages, public.reports to authenticated;
grant select, insert, delete on public.reviews to authenticated;
grant update on public.reports to authenticated;
grant select on public.security_events to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles        enable row level security;
alter table public.listings        enable row level security;
alter table public.favorites       enable row level security;
alter table public.visits          enable row level security;
alter table public.messages        enable row level security;
alter table public.reviews         enable row level security;
alter table public.reports         enable row level security;
alter table public.payment_methods enable row level security;
alter table public.security_events enable row level security;

-- Perfiles: cada quien el suyo; el admin todos.
drop policy if exists p_profiles_self on public.profiles;
create policy p_profiles_self on public.profiles for all
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Arriendos: cualquiera ve los activos; el agente maneja solo los suyos.
drop policy if exists p_listings_read on public.listings;
create policy p_listings_read on public.listings for select
  using (status = 'activo' or agent_id = auth.uid() or public.is_admin());
drop policy if exists p_listings_write on public.listings;
create policy p_listings_write on public.listings for all
  using (agent_id = auth.uid() or public.is_admin())
  with check (agent_id = auth.uid() and exists (select 1 from public.profiles where id = auth.uid() and role in ('agente','admin')));

drop policy if exists p_fav on public.favorites;
create policy p_fav on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Visitas: el estudiante las suyas; el agente las de sus arriendos.
drop policy if exists p_visits on public.visits;
create policy p_visits on public.visits for all
  using (student_id = auth.uid() or exists (select 1 from public.listings l where l.id = listing_id and l.agent_id = auth.uid()))
  with check (student_id = auth.uid());

-- Mensajes: solo quien envía o recibe.
drop policy if exists p_msg_read on public.messages;
create policy p_msg_read on public.messages for select using (sender_id = auth.uid() or receiver_id = auth.uid());
drop policy if exists p_msg_send on public.messages;
create policy p_msg_send on public.messages for insert with check (sender_id = auth.uid());

-- Opiniones: públicas para leer; cada quien escribe/borra la suya.
drop policy if exists p_rev_read on public.reviews;
create policy p_rev_read on public.reviews for select using (true);
drop policy if exists p_rev_write on public.reviews;
create policy p_rev_write on public.reviews for insert with check (author_id = auth.uid());
drop policy if exists p_rev_del on public.reviews;
create policy p_rev_del on public.reviews for delete using (author_id = auth.uid() or public.is_admin());

-- Reportes: se crean con sesión; solo el admin los lee y cambia (ruta de admin).
drop policy if exists p_rep_new on public.reports;
create policy p_rep_new on public.reports for insert with check (reporter_id = auth.uid());
drop policy if exists p_rep_admin on public.reports;
create policy p_rep_admin on public.reports for select using (public.is_admin());
drop policy if exists p_rep_admin_upd on public.reports;
create policy p_rep_admin_upd on public.reports for update using (public.is_admin());

drop policy if exists p_pay on public.payment_methods;
create policy p_pay on public.payment_methods for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists p_sec_admin on public.security_events;
create policy p_sec_admin on public.security_events for select using (public.is_admin());
-- (sin política de insert: solo las funciones security definer escriben aquí)

-- ---------- Archivos (Supabase Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listing-photos', 'listing-photos', true,  8388608, array['image/jpeg','image/png','image/webp']),
  ('documents',      'documents',      false, 5242880, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Cada usuario sube solo dentro de su carpeta: <bucket>/<su id>/archivo
drop policy if exists s_photos_read on storage.objects;
create policy s_photos_read on storage.objects for select using (bucket_id = 'listing-photos');
drop policy if exists s_own_write on storage.objects;
create policy s_own_write on storage.objects for insert to authenticated
  with check (bucket_id in ('listing-photos','documents') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists s_own_delete on storage.objects;
create policy s_own_delete on storage.objects for delete to authenticated
  using (bucket_id in ('listing-photos','documents') and (storage.foldername(name))[1] = auth.uid()::text);
-- Documentos privados: solo su dueño y el admin (verificación de agentes).
drop policy if exists s_docs_read on storage.objects;
create policy s_docs_read on storage.objects for select to authenticated
  using (bucket_id = 'documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
