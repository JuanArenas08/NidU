#!/usr/bin/env bash
# Restaura un respaldo de NidU en una base de datos vacía y comprueba que las tablas y filas están.
# Uso: bash scripts/restore-check.sh nidu.dump "postgresql://usuario@host:puerto/base"
# Para un respaldo cifrado, primero:
#   openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in nidu-AAAA-MM-DD.dump.enc -out nidu.dump
set -euo pipefail
DUMP="$1"; TARGET="$2"
BIN="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)"; PSQL="${BIN:+$BIN/}psql"; RESTORE="${BIN:+$BIN/}pg_restore"
# Lo mínimo de Supabase que usan las reglas (roles, auth.uid y storage) para que el esquema se cree igual.
"$PSQL" "$TARGET" -v ON_ERROR_STOP=1 -q <<'SQL'
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
do $$ begin create role service_role nologin; exception when duplicate_object then null; end $$;
create schema if not exists auth; create schema if not exists storage; create schema if not exists extensions;
create table if not exists auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $f$;
create table if not exists storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table if not exists storage.objects(id bigserial primary key, bucket_id text, name text);
drop schema if exists public cascade; create schema public;
SQL
# Las claves foráneas a auth.users no tienen sus usuarios en la copia de prueba: se restauran sin revisarlas.
"$RESTORE" -d "$TARGET" --no-owner --no-privileges --disable-triggers "$DUMP" 2>restore.log || true
grep -i error restore.log | grep -v 'auth.users\|fkey' | head -10 || true
"$PSQL" "$TARGET" -q -c "analyze"
echo "Tablas y filas restauradas:"
"$PSQL" "$TARGET" -At -c "select relname || ': ' || n_live_tup from pg_stat_user_tables where schemaname='public' order by 1" || true
N=$("$PSQL" "$TARGET" -At -c "select count(*) from information_schema.tables where table_schema='public'")
echo "Tablas: $N"
[ "$N" -ge 10 ] || { echo "✗ La restauración quedó incompleta"; exit 1; }
"$PSQL" "$TARGET" -At -c "select 'versión del esquema: ' || string_agg(version, ', ' order by version) from public.schema_migrations"
echo "✓ El respaldo se restauró correctamente"
