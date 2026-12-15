-- =====================================================================
-- NidU · Migración 002: cuentas reales, datos sincronizados, pagos, push y anti doble envío.
-- Requiere 001_base.sql. Se pega en SQL Editor > Run. Se puede volver a correr.
-- =====================================================================

-- ---------- Control de versiones del esquema ----------
create table if not exists public.schema_migrations (
  version    text primary key,
  applied_at timestamptz not null default now()
);
insert into public.schema_migrations(version) values ('001_base') on conflict do nothing;

-- ---------- Perfil automático al crear la cuenta ----------
-- Toma nombre, rol (solo estudiante o agente) y universidad de los datos del registro.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}');
begin
  insert into public.profiles(id, role, full_name, uni)
  values (new.id,
          case when m->>'role' = 'agente' then 'agente' else 'estudiante' end,
          left(coalesce(nullif(trim(m->>'full_name'), ''), split_part(new.email, '@', 1)), 80),
          case when m->>'uni' in ('espol','ug','ucsg','uees') then m->>'uni' end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Datos de la cuenta que hoy viven en el navegador ----------
-- Favoritos, amigos, presupuesto, preferencias… Un documento por persona, máximo 64 KB.
create table if not exists public.user_state (
  user_id    uuid primary key references public.profiles(id) on delete cascade default auth.uid(),
  data       jsonb not null default '{}' check (pg_column_size(data) < 65536),
  version    int not null default 1,          -- formato de los datos (migración en el navegador)
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
drop policy if exists p_state on public.user_state;
create policy p_state on public.user_state for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.user_state to authenticated;

-- ---------- Anti doble envío (idempotencia) ----------
-- El navegador manda un client_ref único por operación; si llega dos veces, la segunda se ignora.
alter table public.listings add column if not exists client_ref uuid unique;
alter table public.messages add column if not exists client_ref uuid unique;
alter table public.reports  add column if not exists client_ref uuid unique;
alter table public.visits   add column if not exists client_ref uuid unique;
alter table public.reviews  add column if not exists client_ref uuid unique;

-- ---------- Límite de peticiones para funciones del servidor ----------
create table if not exists public.rate_hits (
  key          text not null,
  window_start timestamptz not null,
  hits         int not null default 1,
  primary key (key, window_start)
);
alter table public.rate_hits enable row level security;   -- sin políticas: solo el servidor la usa
create or replace function public.hit_rate(p_key text, p_max int, p_seconds int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_seconds) * p_seconds); n int;
begin
  insert into public.rate_hits(key, window_start) values (p_key, w)
    on conflict (key, window_start) do update set hits = public.rate_hits.hits + 1
    returning hits into n;
  delete from public.rate_hits where window_start < now() - interval '1 day';
  if n > p_max then
    insert into public.security_events(user_id, kind, detail)
      values (auth.uid(), 'rate_limit', jsonb_build_object('key', p_key, 'hits', n));
    return false;
  end if;
  return true;
end $$;
revoke all on function public.hit_rate(text, int, int) from public, anon, authenticated;

-- ---------- Pagos (Stripe en modo prueba) ----------
-- Solo el servidor (funciones con la clave secreta) crea y actualiza pagos; cada quien ve los suyos.
create table if not exists public.payments (
  id                bigint generated always as identity primary key,
  user_id           uuid not null references public.profiles(id) on delete cascade,
  listing_id        bigint references public.listings(id) on delete set null,
  concept           text not null check (concept in ('deposito','suscripcion')),
  amount_cents      int  not null check (amount_cents between 100 and 500000),
  currency          text not null default 'usd' check (currency = 'usd'),
  status            text not null default 'pendiente' check (status in ('pendiente','pagado','fallido','reembolsado')),
  stripe_session_id text unique,
  client_ref        uuid unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
alter table public.payments enable row level security;
drop policy if exists p_pay_read on public.payments;
create policy p_pay_read on public.payments for select using (user_id = auth.uid() or public.is_admin());
grant select on public.payments to authenticated;

-- Cada aviso de Stripe se guarda una sola vez: si Stripe lo reenvía, no se procesa dos veces.
create table if not exists public.webhook_events (
  id          text primary key,
  type        text not null,
  received_at timestamptz not null default now()
);
alter table public.webhook_events enable row level security;  -- sin políticas: solo el servidor

-- ---------- Notificaciones push ----------
create table if not exists public.push_subscriptions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  endpoint   text not null unique check (endpoint ~ '^https://'),
  p256dh     text not null check (char_length(p256dh) between 40 and 200),
  auth       text not null check (char_length(auth) between 10 and 100),
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists p_push on public.push_subscriptions;
create policy p_push on public.push_subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.push_subscriptions to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------- Borrar la cuenta ----------
-- La borra la función del servidor «delete-account» (archivos + usuario). Al borrar el usuario de auth.users,
-- todo lo suyo se borra en cascada: perfil, datos, favoritos, visitas, mensajes, opiniones, pagos, suscripciones push.
-- Del registro de seguridad solo queda el id (ya sin nombre ni correo asociado).

insert into public.schema_migrations(version) values ('002_cuentas_pagos_push') on conflict do nothing;
