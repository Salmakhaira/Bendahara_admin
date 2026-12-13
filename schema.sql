-- ============================================================
-- Kasflow — skema database (multi-organisasi)
-- Satu database menampung banyak kas. Setiap baris data punya `kas_id`,
-- dan aturan keamanan (RLS) memastikan:
--   * siapa pun boleh MELIHAT kas yang tidak privat;
--   * kas privat hanya bisa dilihat pengurusnya atau dengan kode akses;
--   * hanya pengurus kas itu (pemilik/bendahara) yang boleh MENGUBAH datanya.
--
-- Aman dijalankan berulang kali (idempoten). Untuk database lama (versi satu kas),
-- jalankan file ini dulu, lalu `migrasi-kasflow.sql`.
-- Jalankan seluruh isi file ini di Supabase > SQL Editor.
-- ============================================================

create extension if not exists pgcrypto with schema extensions;

-- 1. KAS (organisasi) ----------------------------------------
create table if not exists kas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  nama_kas text not null default 'Kas Organisasi' check (length(trim(nama_kas)) between 1 and 80),
  bank text,
  no_rekening text,
  atas_nama text,
  info text,
  pengurus text,
  privat boolean not null default false,
  dibuat_pada timestamptz not null default now()
);

-- Kode akses kas privat disimpan sebagai hash, di tabel yang tidak bisa dibaca lewat API.
create table if not exists kas_rahasia (
  kas_id uuid primary key references kas (id) on delete cascade,
  kode_hash text not null
);

-- Pengurus: akun yang boleh mengubah data satu kas.
-- pemilik  = pembuat kas; boleh mengundang/mengeluarkan pengurus dan menghapus kas.
-- bendahara = boleh mencatat dan mengubah pengaturan.
create table if not exists pengurus_kas (
  kas_id uuid not null references kas (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  peran text not null default 'bendahara' check (peran in ('pemilik', 'bendahara')),
  dibuat_pada timestamptz not null default now(),
  primary key (kas_id, user_id)
);
create index if not exists pengurus_kas_user_idx on pengurus_kas (user_id);

-- Undangan menjadi pengurus, berdasarkan email. Diterima otomatis saat orang itu masuk
-- dengan email yang sama (dan emailnya sudah terverifikasi).
create table if not exists undangan (
  id uuid primary key default gen_random_uuid(),
  kas_id uuid not null references kas (id) on delete cascade,
  email text not null check (email = lower(trim(email)) and email like '%@%'),
  peran text not null default 'bendahara' check (peran in ('pemilik', 'bendahara')),
  dibuat_oleh uuid references auth.users (id) on delete set null,
  dibuat_pada timestamptz not null default now(),
  unique (kas_id, email)
);

-- 2. FUNGSI HAK AKSES -----------------------------------------
create or replace function is_pengurus(k uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from pengurus_kas where kas_id = k and user_id = auth.uid());
$$;

create or replace function is_pemilik(k uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from pengurus_kas where kas_id = k and user_id = auth.uid() and peran = 'pemilik');
$$;

create or replace function hash_kode(k uuid, kode text) returns text
language sql immutable set search_path = public as $$
  select encode(extensions.digest(k::text || ':' || upper(trim(coalesce(kode, ''))), 'sha256'), 'hex');
$$;

-- Kode akses dikirim aplikasi lewat header HTTP `x-kode-akses`.
create or replace function kode_akses_header() returns text
language sql stable as $$
  select nullif(coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json ->> 'x-kode-akses', '');
$$;

-- Boleh melihat data kas `k`?
create or replace function boleh_lihat(k uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from kas where id = k and not privat)
      or is_pengurus(k)
      or (kode_akses_header() is not null and exists (
            select 1 from kas_rahasia r where r.kas_id = k and r.kode_hash = hash_kode(k, kode_akses_header())));
$$;

-- 3. DATA KAS: transaksi, anggota, program --------------------
create table if not exists anggota (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (length(trim(nama)) > 0),
  aktif boolean not null default true,
  catatan text,
  dibuat_pada timestamptz default now()
);
create table if not exists program (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (length(trim(nama)) > 0),
  deskripsi text,
  target bigint check (target is null or target > 0),
  status text not null default 'aktif' check (status in ('aktif', 'selesai')),
  dibuat_pada timestamptz default now()
);
create table if not exists transaksi (
  id uuid primary key default gen_random_uuid(),
  tanggal date not null default current_date,
  tipe text not null check (tipe in ('masuk','keluar')),
  jumlah bigint not null check (jumlah > 0),
  dari text,
  ke text,
  alasan text not null,
  bukti_path text,
  dibuat_pada timestamptz default now()
);
alter table transaksi add column if not exists kategori text;
alter table transaksi add column if not exists diubah_pada timestamptz;
alter table transaksi add column if not exists anggota_id uuid;
alter table transaksi add column if not exists program_id uuid;

-- kas_id di setiap tabel data (boleh kosong sementara untuk database lama; lihat migrasi-kasflow.sql)
alter table anggota   add column if not exists kas_id uuid references kas (id) on delete cascade;
alter table program   add column if not exists kas_id uuid references kas (id) on delete cascade;
alter table transaksi add column if not exists kas_id uuid references kas (id) on delete cascade;

-- Nama anggota/program unik di dalam satu kas (bukan di seluruh database)
drop index if exists anggota_nama_unik;
drop index if exists program_nama_unik;
create unique index if not exists anggota_kas_nama_unik on anggota (kas_id, lower(nama));
create unique index if not exists program_kas_nama_unik on program (kas_id, lower(nama));
create unique index if not exists anggota_id_kas_unik on anggota (id, kas_id);
create unique index if not exists program_id_kas_unik on program (id, kas_id);

-- Transaksi hanya boleh menunjuk anggota/program dari kas yang sama
alter table transaksi drop constraint if exists transaksi_anggota_id_fkey;
alter table transaksi drop constraint if exists transaksi_program_id_fkey;
alter table transaksi drop constraint if exists transaksi_anggota_kas_fkey;
alter table transaksi drop constraint if exists transaksi_program_kas_fkey;
alter table transaksi add constraint transaksi_anggota_kas_fkey
  foreign key (anggota_id, kas_id) references anggota (id, kas_id) on delete set null (anggota_id);
alter table transaksi add constraint transaksi_program_kas_fkey
  foreign key (program_id, kas_id) references program (id, kas_id) on delete set null (program_id);

create index if not exists transaksi_kas_tanggal_idx on transaksi (kas_id, tanggal desc, dibuat_pada desc);
create index if not exists transaksi_program_idx on transaksi (program_id);
drop index if exists transaksi_tanggal_idx;

-- 4. RIWAYAT PERUBAHAN (audit log) ---------------------------
create table if not exists transaksi_log (
  id bigint generated always as identity primary key,
  waktu timestamptz not null default now(),
  aksi text not null check (aksi in ('tambah','ubah','hapus')),
  transaksi_id uuid not null,
  data_lama jsonb,
  data_baru jsonb
);
alter table transaksi_log add column if not exists kas_id uuid references kas (id) on delete cascade;
create index if not exists transaksi_log_kas_idx on transaksi_log (kas_id, waktu desc);

create or replace function transaksi_cap_waktu() returns trigger
language plpgsql as $$
begin
  new.diubah_pada := now();
  return new;
end $$;

create or replace function transaksi_catat_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into transaksi_log (kas_id, aksi, transaksi_id, data_baru) values (new.kas_id, 'tambah', new.id, to_jsonb(new));
  elsif tg_op = 'UPDATE' then
    if to_jsonb(new) - 'diubah_pada' is distinct from to_jsonb(old) - 'diubah_pada' then
      insert into transaksi_log (kas_id, aksi, transaksi_id, data_lama, data_baru)
      values (new.kas_id, 'ubah', new.id, to_jsonb(old), to_jsonb(new));
    end if;
  elsif tg_op = 'DELETE' then
    insert into transaksi_log (kas_id, aksi, transaksi_id, data_lama) values (old.kas_id, 'hapus', old.id, to_jsonb(old));
  end if;
  return null;
end $$;

drop trigger if exists transaksi_cap_waktu_trg on transaksi;
create trigger transaksi_cap_waktu_trg before update on transaksi
  for each row execute function transaksi_cap_waktu();
drop trigger if exists transaksi_log_trg on transaksi;
create trigger transaksi_log_trg after insert or update or delete on transaksi
  for each row execute function transaksi_catat_log();

-- 5. KEAMANAN BARIS (RLS) ------------------------------------
alter table kas enable row level security;
alter table kas_rahasia enable row level security;   -- tanpa policy: tidak bisa dibaca/ditulis lewat API
revoke all on kas_rahasia from anon, authenticated;
alter table pengurus_kas enable row level security;
alter table undangan enable row level security;
alter table anggota enable row level security;
alter table program enable row level security;
alter table transaksi enable row level security;
alter table transaksi_log enable row level security;

do $$
declare r record;
begin
  -- buang semua policy lama di tabel-tabel ini (termasuk versi satu kas) lalu buat ulang
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public'
             and tablename in ('kas','kas_rahasia','pengurus_kas','undangan','anggota','program','transaksi','transaksi_log')
  loop
    execute format('drop policy %I on %I', r.policyname, r.tablename);
  end loop;
end $$;

create policy "lihat kas" on kas for select to anon, authenticated using (boleh_lihat(id));
create policy "pengurus ubah kas" on kas for update to authenticated using (is_pengurus(id)) with check (is_pengurus(id));
create policy "pemilik hapus kas" on kas for delete to authenticated using (is_pemilik(id));

create policy "lihat pengurus" on pengurus_kas for select to authenticated
  using (user_id = auth.uid() or is_pengurus(kas_id));
create policy "pemilik keluarkan pengurus" on pengurus_kas for delete to authenticated
  using (is_pemilik(kas_id) and user_id <> auth.uid());

create policy "pengurus lihat undangan" on undangan for select to authenticated using (is_pengurus(kas_id));
create policy "pemilik batalkan undangan" on undangan for delete to authenticated using (is_pemilik(kas_id));

create policy "lihat anggota" on anggota for select to anon, authenticated using (boleh_lihat(kas_id));
create policy "pengurus tambah anggota" on anggota for insert to authenticated with check (is_pengurus(kas_id));
create policy "pengurus ubah anggota" on anggota for update to authenticated using (is_pengurus(kas_id)) with check (is_pengurus(kas_id));
create policy "pengurus hapus anggota" on anggota for delete to authenticated using (is_pengurus(kas_id));

create policy "lihat program" on program for select to anon, authenticated using (boleh_lihat(kas_id));
create policy "pengurus tambah program" on program for insert to authenticated with check (is_pengurus(kas_id));
create policy "pengurus ubah program" on program for update to authenticated using (is_pengurus(kas_id)) with check (is_pengurus(kas_id));
create policy "pengurus hapus program" on program for delete to authenticated using (is_pengurus(kas_id));

create policy "lihat transaksi" on transaksi for select to anon, authenticated using (boleh_lihat(kas_id));
create policy "pengurus tambah transaksi" on transaksi for insert to authenticated with check (is_pengurus(kas_id));
create policy "pengurus ubah transaksi" on transaksi for update to authenticated using (is_pengurus(kas_id)) with check (is_pengurus(kas_id));
create policy "pengurus hapus transaksi" on transaksi for delete to authenticated using (is_pengurus(kas_id));

create policy "lihat log" on transaksi_log for select to anon, authenticated using (boleh_lihat(kas_id));

-- 6. RINGKASAN (per kas) -------------------------------------
drop view if exists ringkasan;
drop view if exists ringkasan_bulanan;

create view ringkasan with (security_invoker = true) as
select
  kas_id,
  coalesce(sum(jumlah) filter (where tipe = 'masuk'), 0)::bigint as total_masuk,
  coalesce(sum(jumlah) filter (where tipe = 'keluar'), 0)::bigint as total_keluar,
  coalesce(sum(case when tipe = 'masuk' then jumlah else -jumlah end), 0)::bigint as saldo
from transaksi
group by kas_id;

create view ringkasan_bulanan with (security_invoker = true) as
select
  kas_id,
  date_trunc('month', tanggal)::date as bulan,
  coalesce(sum(jumlah) filter (where tipe = 'masuk'), 0)::bigint as masuk,
  coalesce(sum(jumlah) filter (where tipe = 'keluar'), 0)::bigint as keluar,
  count(*)::int as jumlah_catatan
from transaksi
group by kas_id, 2;

-- 7. FUNGSI UNTUK APLIKASI (RPC) ------------------------------
-- Info dasar kas dari alamatnya (/k/slug). Kas privat tetap ditemukan (nama + tanda privat),
-- supaya pengunjung bisa diminta memasukkan kode akses.
create or replace function info_kas(p_slug text)
returns table (id uuid, slug text, nama_kas text, privat boolean)
language sql stable security definer set search_path = public as $$
  select k.id, k.slug, k.nama_kas, k.privat from kas k where k.slug = lower(trim(p_slug));
$$;

create or replace function cek_kode_akses(p_slug text, p_kode text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from kas k join kas_rahasia r on r.kas_id = k.id
    where k.slug = lower(trim(p_slug)) and r.kode_hash = hash_kode(k.id, p_kode));
$$;

-- Bendahara membuat kas baru; pembuatnya otomatis menjadi pemilik.
create or replace function buat_kas(p_slug text, p_nama text) returns kas
language plpgsql security definer set search_path = public as $$
declare baru kas;
begin
  if auth.uid() is null then raise exception 'Masuk dulu untuk membuat kas.'; end if;
  if (select count(*) from pengurus_kas where user_id = auth.uid() and peran = 'pemilik') >= 10 then
    raise exception 'Satu akun paling banyak memiliki 10 kas.';
  end if;
  if exists (select 1 from kas where slug = lower(trim(p_slug))) then
    raise exception 'Alamat itu sudah dipakai. Coba alamat lain.';
  end if;
  insert into kas (slug, nama_kas) values (lower(trim(p_slug)), trim(p_nama)) returning * into baru;
  insert into pengurus_kas (kas_id, user_id, peran) values (baru.id, auth.uid(), 'pemilik');
  return baru;
end $$;

-- Buat (atau ganti) kode akses kas privat. Mengembalikan kode baru; yang tersimpan hanya hash-nya.
create or replace function atur_kode_akses(p_kas uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  huruf constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  kode text := '';
  b bytea := extensions.gen_random_bytes(10);
begin
  if not is_pengurus(p_kas) then raise exception 'Hanya pengurus kas yang bisa mengatur kode akses.'; end if;
  for i in 0..9 loop
    kode := kode || substr(huruf, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  insert into kas_rahasia (kas_id, kode_hash) values (p_kas, hash_kode(p_kas, kode))
  on conflict (kas_id) do update set kode_hash = excluded.kode_hash;
  return kode;
end $$;

create or replace function punya_kode_akses(p_kas uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_pengurus(p_kas) and exists (select 1 from kas_rahasia where kas_id = p_kas);
$$;

-- Daftar pengurus beserta emailnya (email ada di auth.users, jadi lewat fungsi ini).
create or replace function daftar_pengurus(p_kas uuid)
returns table (user_id uuid, email text, peran text, dibuat_pada timestamptz)
language sql stable security definer set search_path = public as $$
  select p.user_id, u.email::text, p.peran, p.dibuat_pada
  from pengurus_kas p join auth.users u on u.id = p.user_id
  where p.kas_id = p_kas and is_pengurus(p_kas)
  order by p.dibuat_pada;
$$;

create or replace function undang_pengurus(p_kas uuid, p_email text, p_peran text default 'bendahara') returns undangan
language plpgsql security definer set search_path = public as $$
declare u undangan;
begin
  if not is_pemilik(p_kas) then raise exception 'Hanya pemilik kas yang bisa mengundang pengurus.'; end if;
  if (select count(*) from undangan where kas_id = p_kas) >= 20 then raise exception 'Terlalu banyak undangan yang belum diterima.'; end if;
  insert into undangan (kas_id, email, peran, dibuat_oleh)
  values (p_kas, lower(trim(p_email)), coalesce(p_peran, 'bendahara'), auth.uid())
  on conflict (kas_id, email) do update set peran = excluded.peran
  returning * into u;
  return u;
end $$;

-- Terima semua undangan untuk email akun yang sedang masuk (hanya jika email sudah terverifikasi).
create or replace function terima_undangan() returns integer
language plpgsql security definer set search_path = public as $$
declare surel text; n integer := 0;
begin
  select lower(email) into surel from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if surel is null then return 0; end if;
  insert into pengurus_kas (kas_id, user_id, peran)
  select kas_id, auth.uid(), peran from undangan where email = surel
  on conflict (kas_id, user_id) do nothing;
  get diagnostics n = row_count;
  delete from undangan where email = surel;
  return n;
end $$;

-- Hanya fungsi yang memang dipanggil aplikasi yang boleh dijalankan dari luar.
revoke execute on function hash_kode(uuid, text) from public, anon, authenticated;
revoke execute on function buat_kas(text, text) from public, anon;
revoke execute on function atur_kode_akses(uuid) from public, anon;
revoke execute on function undang_pengurus(uuid, text, text) from public, anon;
revoke execute on function terima_undangan() from public, anon;
grant execute on function buat_kas(text, text), atur_kode_akses(uuid), undang_pengurus(uuid, text, text), terima_undangan() to authenticated;
grant execute on function info_kas(text), cek_kode_akses(text, text) to anon, authenticated;

-- 8. BUKTI TRANSFER (storage) --------------------------------
-- File disimpan di folder `<kas_id>/...`. Bucket publik (alamat file acak dan panjang);
-- hanya pengurus kas itu yang bisa mengunggah/mengganti/menghapus. Maks 5 MB, hanya gambar.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bukti', 'bukti', true, 5242880, array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic'];

-- Kas pemilik sebuah file: dari nama folder, atau (untuk file lama tanpa folder) dari transaksinya.
create or replace function kas_dari_path(p_name text) returns uuid
language plpgsql stable security definer set search_path = public as $$
declare awal text := split_part(p_name, '/', 1);
begin
  if awal ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and position('/' in p_name) > 0 then
    return awal::uuid;
  end if;
  return (select kas_id from transaksi where bukti_path = p_name limit 1);
end $$;

drop policy if exists "bendahara upload bukti" on storage.objects;
drop policy if exists "bendahara lihat bukti"  on storage.objects;
drop policy if exists "bendahara ubah bukti"   on storage.objects;
drop policy if exists "bendahara hapus bukti"  on storage.objects;

create policy "bendahara upload bukti" on storage.objects for insert to authenticated
  with check (bucket_id = 'bukti' and is_pengurus(kas_dari_path(name)));
create policy "bendahara lihat bukti" on storage.objects for select to authenticated
  using (bucket_id = 'bukti' and is_pengurus(kas_dari_path(name)));
create policy "bendahara ubah bukti" on storage.objects for update to authenticated
  using (bucket_id = 'bukti' and is_pengurus(kas_dari_path(name)))
  with check (bucket_id = 'bukti' and is_pengurus(kas_dari_path(name)));
create policy "bendahara hapus bukti" on storage.objects for delete to authenticated
  using (bucket_id = 'bukti' and is_pengurus(kas_dari_path(name)));

-- 9. KAS_ID WAJIB --------------------------------------------
-- Di database baru (atau setelah migrasi) semua baris sudah punya kas, jadi kas_id dijadikan wajib.
-- Di database lama yang belum dimigrasi, langkah ini dilewati: jalankan migrasi-kasflow.sql.
do $$
begin
  if not exists (select 1 from transaksi where kas_id is null)
     and not exists (select 1 from anggota where kas_id is null)
     and not exists (select 1 from program where kas_id is null)
     and not exists (select 1 from transaksi_log where kas_id is null) then
    alter table anggota       alter column kas_id set not null;
    alter table program       alter column kas_id set not null;
    alter table transaksi     alter column kas_id set not null;
    alter table transaksi_log alter column kas_id set not null;
  end if;
end $$;
