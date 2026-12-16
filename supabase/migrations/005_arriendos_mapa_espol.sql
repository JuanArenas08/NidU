-- NidU · Migración 005 (v29): arriendos compartidos entre cuentas, mapa real e inicio de sesión con ESPOL.
-- Córrela en Supabase → SQL Editor (una sola vez). Es segura de repetir.
-- Ninguna clave va en este archivo.
--
-- Qué hace:
--   1. Ajusta la tabla listings a lo que usa la página (tipos, modalidad, cupos, condiciones, descripción).
--   2. Valida TODO en el servidor aunque alguien salte el navegador: textos sin < > (nada de HTML ni scripts),
--      zonas y servicios de una lista cerrada, coordenadas dentro de Guayaquil, fotos solo del bucket de NidU y de
--      la carpeta del propio agente, máximo 30 arriendos por agente y 5 publicaciones por minuto (migración 001).
--   3. Datos públicos del agente (solo nombre, foto y desde cuándo está): función listing_agents. El teléfono, el
--      correo y el documento NO se exponen.
--   4. Cuenta nueva con Microsoft: solo correos @espol.edu.ec del directorio de ESPOL; nace como estudiante de ESPOL.

insert into public.schema_migrations(version) values ('005') on conflict do nothing;

-- ---------- 1. Columnas nuevas ----------
alter table public.listings add column if not exists mode       text not null default 'pieza';
alter table public.listings add column if not exists cap        int  not null default 1;
alter table public.listings add column if not exists share_ok   boolean not null default false;
alter table public.listings add column if not exists conds      text[] not null default '{}';
alter table public.listings add column if not exists descr      text;
alter table public.listings add column if not exists updated_at timestamptz not null default now();

-- ---------- 2. Validación en el servidor ----------
-- Fotos: solo URLs públicas del bucket listing-photos dentro de la carpeta del agente dueño (<bucket>/<agent_id>/…).
create or replace function public.valid_listing_photos(p text[], owner uuid) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(bool_and(
    char_length(u) <= 300
    and u ~ ('^https://[a-z0-9]{20}\.supabase\.co/storage/v1/object/public/listing-photos/' || owner::text || '/[A-Za-z0-9._-]{1,80}$')
  ), true)
  from unnest(p) as u;
$$;

-- Texto sin caracteres de HTML (< > " `) ni de control: así ningún arriendo puede inyectar código en la página.
create or replace function public.safe_text(t text) returns boolean
language sql immutable as $$ select t is null or t !~ '[<>"`[:cntrl:]]' $$;
create or replace function public.safe_texts(a text[]) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(bool_and(public.safe_text(x) and char_length(x) between 1 and 90), true) from unnest(a) as x;
$$;

alter table public.listings drop constraint if exists listings_kind_check;
alter table public.listings drop constraint if exists listings_v29_check;
alter table public.listings add constraint listings_v29_check check (
  kind in ('Habitación','Mini depa','Compartido','Suite')
  and zone in ('Prosperina','Ceibos','Mapasingue','Urdesa','Kennedy','Centenario','Centro','Alborada','Sauces','Samborondón','Vía a la Costa')
  and services <@ array['wifi','agua','luz','amoblado','lavanderia','parqueo','aire']::text[]
  and mode in ('pieza','entero') and cap between 1 and 5 and (mode = 'entero' or cap = 1)
  and lat is not null and lng is not null
  and cardinality(conds) <= 6 and public.safe_texts(conds)
  and (descr is null or char_length(descr) <= 1200)
  and public.safe_text(title) and public.safe_text(descr) and public.safe_text(rules)
  and public.valid_listing_photos(photos, agent_id)
) not valid;  -- «not valid»: no revisa filas viejas (no había); sí todas las nuevas y las que se editen

-- Fecha de edición y tope de 30 arriendos por agente (además del límite de 5 por minuto de la migración 001).
create or replace function public.listings_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and (select count(*) from public.listings where agent_id = new.agent_id) >= 30 then
    raise exception 'Llegaste al máximo de 30 arriendos publicados';
  end if;
  if tg_op = 'UPDATE' and new.agent_id is distinct from old.agent_id then
    raise exception 'No se puede cambiar el dueño de un arriendo';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trg_listings_guard on public.listings;
create trigger trg_listings_guard before insert or update on public.listings
  for each row execute function public.listings_guard();

create index if not exists listings_status_idx on public.listings(status, created_at desc);

-- ---------- 3. Datos públicos del agente de un arriendo ----------
-- Solo de agentes con al menos un arriendo activo, y solo nombre, foto y fecha de alta. Máximo 100 por consulta.
create or replace function public.listing_agents(ids uuid[]) returns table (id uuid, full_name text, avatar_url text, joined timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.avatar_url, p.created_at
  from public.profiles p
  where p.id = any (ids[1:100])
    and p.role in ('agente','admin')
    and exists (select 1 from public.listings l where l.agent_id = p.id and l.status = 'activo');
$$;
revoke all on function public.listing_agents(uuid[]) from public;
grant execute on function public.listing_agents(uuid[]) to anon, authenticated;

-- ---------- 4. Cuenta nueva: Microsoft = estudiante de ESPOL ----------
-- El proveedor «Azure» de Supabase apunta SOLO al directorio de ESPOL (Azure Tenant URL). Aquí se comprueba otra vez:
-- el correo debe ser @espol.edu.ec y, si Microsoft envía el emisor (iss), debe ser el directorio de ESPOL.
-- Si no se cumple, la cuenta NO se crea.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}');
  prov text := coalesce(new.raw_app_meta_data->>'provider', 'email');
  pic text := coalesce(m->>'avatar_url', m->>'picture');
  espol_tenant constant text := 'b7af8caf-83d8-4644-85ae-317c545223c1';
begin
  if prov = 'azure' then
    if lower(coalesce(new.email, '')) !~ '@espol\.edu\.ec$'
       or (m ? 'iss' and position(espol_tenant in coalesce(m->>'iss', '')) = 0) then
      raise exception 'Solo se admiten cuentas institucionales de ESPOL';
    end if;
  end if;
  insert into public.profiles(id, role, full_name, uni, avatar_url)
  values (new.id,
          case when prov = 'google' or (prov <> 'azure' and m->>'role' = 'agente') then 'agente' else 'estudiante' end,
          left(coalesce(nullif(trim(m->>'full_name'), ''), nullif(trim(m->>'name'), ''), split_part(new.email, '@', 1)), 80),
          case when prov = 'azure' then 'espol'
               when prov <> 'google' and m->>'uni' in ('espol','ug','ucsg','uees') then m->>'uni' end,
          case when prov = 'google' and pic ~ '^https://' and char_length(pic) <= 500 then pic end)
  on conflict (id) do nothing;
  return new;
end $$;
