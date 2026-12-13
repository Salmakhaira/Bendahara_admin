#!/usr/bin/env bash
# Uji migrasi + aturan keamanan (RLS) Kasflow di Postgres lokal (BUKAN Supabase live).
# Butuh psql dan server Postgres 15+ yang bisa dipakai tanpa kata sandi, mis.:
#   initdb -D /tmp/pg -U postgres -A trust && pg_ctl -D /tmp/pg -o "-p 55432" start
# Pemakaian: PGPORT=55432 bash tests/db/jalankan.sh
set -euo pipefail
cd "$(dirname "$0")"
REPO=../..
TMP=$(mktemp -d)
export PGHOST=${PGHOST:-localhost} PGPORT=${PGPORT:-55432} PGUSER=${PGUSER:-postgres}
export PGOPTIONS="-c client_min_messages=warning"
sed "s/GANTI-DENGAN-EMAIL-ANDA@gmail.com/lama@contoh.test/" schema-satu-kas.sql > "$TMP/schema-lama-siap.sql"
sed -e "s/'GANTI-alamat-kas'/'keluarga'/" -e "s/'GANTI-DENGAN-EMAIL-ANDA@gmail.com'/'lama@contoh.test'/" "$REPO/migrasi-kasflow.sql" > "$TMP/migrasi-siap.sql"
cp "$REPO/schema.sql" "$TMP/schema-baru.sql"
cp uji-rls.sql stub-supabase.sql "$TMP/"
cd "$TMP"
psql -q -c "drop database if exists kasflow_uji" -c "create database kasflow_uji"
psql -q -d kasflow_uji -v ON_ERROR_STOP=1 -f stub-supabase.sql
psql -q -d kasflow_uji -v ON_ERROR_STOP=1 -f uji-rls.sql | grep -E "LULUS|GAGAL" || { echo "Uji gagal"; exit 1; }
