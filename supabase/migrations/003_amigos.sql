-- =====================================================================
-- NidU · Migración 003: solicitudes de amistad entre estudiantes (v27).
-- Requiere 001 y 002. Se pega en SQL Editor > Run. Se puede volver a correr.
-- Privacidad: solo se busca por nombre (mínimo 3 letras, máximo 8 resultados) y solo se ve nombre y universidad.
-- Nadie ve el correo, el teléfono ni los datos de otra persona.
-- =====================================================================

create table if not exists public.friend_requests (
  id         bigint generated always as identity primary key,
  from_id    uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  to_id      uuid not null references public.profiles(id) on delete cascade,
  status     text not null default 'pendiente' check (status in ('pendiente','aceptada','rechazada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (from_id, to_id),
  check (from_id <> to_id)
);
alter table public.friend_requests enable row level security;

-- Ver: solo las solicitudes donde participas.
drop policy if exists p_fr_read on public.friend_requests;
create policy p_fr_read on public.friend_requests for select using (from_id = auth.uid() or to_id = auth.uid());
-- Enviar: solo a tu nombre.
drop policy if exists p_fr_send on public.friend_requests;
create policy p_fr_send on public.friend_requests for insert with check (from_id = auth.uid());
-- Responder: solo quien la recibe.
drop policy if exists p_fr_answer on public.friend_requests;
create policy p_fr_answer on public.friend_requests for update using (to_id = auth.uid()) with check (to_id = auth.uid());
-- Borrar (cancelar o eliminar amistad): cualquiera de los dos.
drop policy if exists p_fr_del on public.friend_requests;
create policy p_fr_del on public.friend_requests for delete using (from_id = auth.uid() or to_id = auth.uid());
grant select, insert, update, delete on public.friend_requests to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Quien recibe solo puede cambiar el estado (no el remitente ni el destinatario).
create or replace function public.fr_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.from_id <> old.from_id or new.to_id <> old.to_id then raise exception 'No permitido'; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trg_fr_guard on public.friend_requests;
create trigger trg_fr_guard before update on public.friend_requests for each row execute function public.fr_guard();
drop trigger if exists trg_rl_fr on public.friend_requests;
create trigger trg_rl_fr before insert on public.friend_requests for each row execute function public.rate_limit('10','from_id');

-- Buscar estudiantes por nombre (sin exponer correo ni teléfono).
create or replace function public.search_students(q text)
returns table (id uuid, full_name text, uni text)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.uni from public.profiles p
  where auth.uid() is not null and char_length(trim(q)) >= 3 and p.role = 'estudiante' and p.id <> auth.uid()
    and (p.full_name ilike trim(q) || '%' or p.full_name ilike '% ' || trim(q) || '%')
  order by p.full_name limit 8;
$$;
revoke all on function public.search_students(text) from public, anon;
grant execute on function public.search_students(text) to authenticated;

-- Mis solicitudes y amistades, con el nombre y la universidad de la otra persona.
create or replace function public.my_friends()
returns table (request_id bigint, other_id uuid, full_name text, uni text, status text, incoming boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select r.id, o.id, o.full_name, o.uni, r.status, r.to_id = auth.uid(), r.created_at
  from public.friend_requests r
  join public.profiles o on o.id = case when r.from_id = auth.uid() then r.to_id else r.from_id end
  where (r.from_id = auth.uid() or r.to_id = auth.uid()) and r.status <> 'rechazada'
  order by r.created_at desc;
$$;
revoke all on function public.my_friends() from public, anon;
grant execute on function public.my_friends() to authenticated;

insert into public.schema_migrations(version) values ('003_amigos') on conflict do nothing;
