\set ON_ERROR_STOP on
set client_min_messages = warning;
\set QUIET on
-- ====== 0. akun uji ======
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'lama@contoh.test', now()),
  ('00000000-0000-0000-0000-00000000000b', 'budi@contoh.test', now()),
  ('00000000-0000-0000-0000-00000000000c', 'asing@contoh.test', now()),
  ('00000000-0000-0000-0000-00000000000d', 'sari@contoh.test', null);

-- ====== 1. skema lama + data lama ======
\i schema-lama-siap.sql
insert into pengaturan (id, nama_kas, bank, no_rekening) values (1, 'Kas Keluarga Contoh', 'Bank Contoh', '123')
  on conflict (id) do update set nama_kas = excluded.nama_kas, bank = excluded.bank, no_rekening = excluded.no_rekening;
insert into anggota (id, nama) values ('10000000-0000-0000-0000-000000000001', 'Andi'), ('10000000-0000-0000-0000-000000000002', 'Sari');
insert into program (id, nama, target) values ('20000000-0000-0000-0000-000000000001', 'Renovasi', 1000000);
insert into transaksi (tanggal, tipe, jumlah, dari, alasan, anggota_id, program_id) values
  ('2026-10-01', 'masuk', 100000, 'Andi', 'Sumbangan', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001'),
  ('2026-10-05', 'masuk', 50000, 'Sari', 'Sumbangan', '10000000-0000-0000-0000-000000000002', null),
  ('2026-10-09', 'keluar', 30000, null, 'Beli semen', null, '20000000-0000-0000-0000-000000000001');
update transaksi set bukti_path = 'lama-tanpa-folder.jpg' where alasan = 'Beli semen';
insert into storage.objects (bucket_id, name) values ('bukti', 'lama-tanpa-folder.jpg');
select count(*) as log_lama from transaksi_log \gset

-- ====== 2. skema baru + migrasi ======
\i schema-baru.sql
\i migrasi-siap.sql
-- jalankan ulang keduanya: harus aman (idempoten)
\i schema-baru.sql
\i migrasi-siap.sql

create or replace function uji_gagal(q text) returns boolean language plpgsql as $$
begin execute q; return false; exception when others then return true; end $$;
grant execute on function uji_gagal(text) to anon, authenticated;

do $$
declare k uuid := (select id from kas where slug = 'keluarga');
begin
  assert k is not null, 'kas keluarga terbentuk';
  assert (select nama_kas from kas where id = k) = 'Kas Keluarga Contoh', 'nama kas diambil dari pengaturan';
  assert (select count(*) from transaksi where kas_id = k) = 3, 'semua transaksi pindah';
  assert (select count(*) from anggota where kas_id = k) = 2, 'anggota pindah';
  assert (select count(*) from program where kas_id = k) = 1, 'program pindah';
  assert not exists (select 1 from transaksi_log where kas_id is null), 'log lama punya kas';
  assert (select peran from pengurus_kas where kas_id = k and user_id = '00000000-0000-0000-0000-00000000000a') = 'pemilik', 'bendahara lama jadi pemilik';
  assert (select is_nullable from information_schema.columns where table_name='transaksi' and column_name='kas_id') = 'NO', 'kas_id wajib';
end $$;
select (select count(*) from transaksi_log) = :log_lama as log_tetap \gset
\if :log_tetap
\else
  \echo 'GAGAL: migrasi menambah riwayat'
  \quit 1
\endif

-- ====== 3. Budi membuat kas kedua ======
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', false);
set role authenticated;
select id as masjid from buat_kas('masjid-contoh', 'Kas Masjid Contoh') \gset
insert into program (kas_id, nama) values (:'masjid', 'Renovasi');           -- nama sama boleh di kas lain
insert into anggota (kas_id, nama) values (:'masjid', 'Andi');
insert into transaksi (kas_id, tipe, jumlah, dari, alasan) values (:'masjid', 'masuk', 70000, 'Jamaah', 'Infaq');
do $$
declare k uuid := (select id from kas where slug = 'keluarga'); m uuid := (select id from kas where slug = 'masjid-contoh');
begin
  assert uji_gagal(format('insert into transaksi (kas_id, tipe, jumlah, alasan) values (%L, ''masuk'', 1, ''x'')', k)), 'Budi tidak bisa menulis ke kas keluarga';
  assert (select count(*) from transaksi where kas_id = k) = 3, 'Budi bisa melihat kas publik keluarga';
  update transaksi set jumlah = 1 where kas_id = k;
  assert (select count(*) from transaksi where kas_id = k and jumlah = 1) = 0, 'Budi tidak bisa mengubah transaksi keluarga';
  delete from transaksi where kas_id = k;
  assert (select count(*) from transaksi where kas_id = k) = 3, 'Budi tidak bisa menghapus transaksi keluarga';
  update kas set nama_kas = 'dibajak' where id = k;
  assert (select nama_kas from kas where id = k) <> 'dibajak', 'Budi tidak bisa mengubah pengaturan kas keluarga';
  assert uji_gagal(format('insert into transaksi (kas_id, tipe, jumlah, alasan, program_id) values (%L, ''masuk'', 1, ''x'', ''20000000-0000-0000-0000-000000000001'')', m)),
    'transaksi tidak boleh menunjuk program kas lain';
  assert uji_gagal(format('update transaksi set kas_id = %L where kas_id = %L', k, m)), 'tidak bisa memindahkan transaksi ke kas orang lain';
  assert uji_gagal('select * from kas_rahasia'), 'kas_rahasia tidak bisa dibaca lewat API';
  assert uji_gagal('select hash_kode(gen_random_uuid(), ''x'')'), 'hash_kode tidak bisa dipanggil langsung';
  assert uji_gagal(format('insert into pengurus_kas (kas_id, user_id, peran) values (%L, auth.uid(), ''pemilik'')', k)), 'tidak bisa mengangkat diri jadi pengurus';
  assert uji_gagal('select buat_kas(''Bukan Slug!'', ''x'')'), 'alamat kas harus huruf kecil/angka/strip';
  assert uji_gagal('select buat_kas(''masjid-contoh'', ''x'')'), 'alamat kas tidak boleh dobel';
  assert (select saldo from ringkasan where kas_id = m) = 70000, 'ringkasan per kas';
  assert (select count(*) from transaksi_log where kas_id = m) = 1, 'riwayat kas baru tercatat dengan kas_id';
end $$;
insert into storage.objects (bucket_id, name) values ('bukti', :'masjid' || '/a.jpg');
select uji_gagal(format('insert into storage.objects (bucket_id, name) values (''bukti'', %L)', (select id from kas where slug='keluarga') || '/b.jpg')) as upload_ditolak \gset
\if :upload_ditolak
\else
  \echo 'GAGAL: Budi bisa mengunggah ke folder kas keluarga'
  \quit 1
\endif
delete from storage.objects where name = 'lama-tanpa-folder.jpg';
reset role;
do $$ begin assert exists (select 1 from storage.objects where name = 'lama-tanpa-folder.jpg'), 'Budi tidak bisa menghapus bukti lama kas keluarga'; end $$;

-- ====== 4. mode privat ======
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', false);
set role authenticated;
update kas set privat = true where slug = 'masjid-contoh';
select atur_kode_akses(:'masjid') as kode \gset
reset role;

select set_config('request.jwt.claims', '', false);
set role anon;
do $$
declare m uuid := (select id from info_kas('masjid-contoh'));
begin
  assert m is not null and (select privat from info_kas('masjid-contoh')), 'info_kas menemukan kas privat';
  assert (select count(*) from transaksi where kas_id = m) = 0, 'anon tanpa kode tidak melihat transaksi privat';
  assert (select count(*) from kas where id = m) = 0, 'anon tanpa kode tidak melihat detail kas privat';
  assert (select count(*) from transaksi_log where kas_id = m) = 0, 'anon tanpa kode tidak melihat riwayat privat';
  assert (select count(*) from ringkasan where kas_id = m) = 0, 'anon tanpa kode tidak melihat saldo privat';
  assert (select count(*) from transaksi where kas_id = (select id from info_kas('keluarga'))) = 3, 'anon tetap melihat kas publik';
  assert not cek_kode_akses('masjid-contoh', 'SALAH12345'), 'kode salah ditolak';
  assert uji_gagal('select atur_kode_akses(gen_random_uuid())'), 'anon tidak bisa mengatur kode';
  assert uji_gagal('select buat_kas(''anon-kas'', ''x'')'), 'anon tidak bisa membuat kas';
end $$;
select cek_kode_akses('masjid-contoh', lower(:'kode')) as kode_benar \gset
select set_config('request.headers', json_build_object('x-kode-akses', 'SALAH12345')::text, false);
select count(*) = 0 as salah_kosong from transaksi where kas_id = :'masjid' \gset
select set_config('request.headers', json_build_object('x-kode-akses', :'kode')::text, false);
select count(*) = 1 as benar_terlihat from transaksi where kas_id = :'masjid' \gset
select count(*) = 1 as kas_terlihat from kas where id = :'masjid' \gset
select uji_gagal(format('insert into transaksi (kas_id, tipe, jumlah, alasan) values (%L, ''masuk'', 1, ''x'')', :'masjid')) as kode_tidak_bisa_menulis \gset
select set_config('request.headers', '{}', false);
reset role;
\if :kode_benar \else \echo 'GAGAL: kode benar ditolak (huruf kecil)' \quit 1 \endif
\if :salah_kosong \else \echo 'GAGAL: kode salah bisa melihat' \quit 1 \endif
\if :benar_terlihat \else \echo 'GAGAL: kode benar tidak bisa melihat transaksi' \quit 1 \endif
\if :kas_terlihat \else \echo 'GAGAL: kode benar tidak bisa melihat kas' \quit 1 \endif
\if :kode_tidak_bisa_menulis \else \echo 'GAGAL: kode akses bisa menulis' \quit 1 \endif

-- ====== 5. undangan pengurus ======
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', false);
set role authenticated;
select undang_pengurus(:'masjid', ' Sari@Contoh.test ') is not null as diundang \gset
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000d","role":"authenticated"}', false);
set role authenticated;
select terima_undangan() = 0 as belum_verifikasi \gset
reset role;
update auth.users set email_confirmed_at = now() where email = 'sari@contoh.test';
set role authenticated;
select terima_undangan() = 1 as diterima \gset
select is_pengurus(:'masjid') as sari_pengurus \gset
select count(*) = 1 as sari_lihat_privat from transaksi where kas_id = :'masjid' \gset
insert into transaksi (kas_id, tipe, jumlah, alasan) values (:'masjid', 'keluar', 5000, 'Air minum');
select uji_gagal(format('select undang_pengurus(%L, ''x@contoh.test'')', :'masjid')) as bendahara_tak_bisa_undang \gset
select uji_gagal(format('delete from kas where id = %L returning 1', :'masjid')) or exists (select 1 from kas where id = :'masjid') as bendahara_tak_bisa_hapus_kas \gset
select count(*) = 2 as pengurus_dua from daftar_pengurus(:'masjid') \gset
reset role;
\if :diundang \else \echo 'GAGAL: undangan' \quit 1 \endif
\if :belum_verifikasi \else \echo 'GAGAL: email belum terverifikasi bisa menerima undangan' \quit 1 \endif
\if :diterima \else \echo 'GAGAL: undangan tidak diterima' \quit 1 \endif
\if :sari_pengurus \else \echo 'GAGAL: Sari bukan pengurus' \quit 1 \endif
\if :sari_lihat_privat \else \echo 'GAGAL: pengurus tidak melihat kas privat' \quit 1 \endif
\if :bendahara_tak_bisa_undang \else \echo 'GAGAL: bendahara bisa mengundang' \quit 1 \endif
\if :bendahara_tak_bisa_hapus_kas \else \echo 'GAGAL: bendahara bisa menghapus kas' \quit 1 \endif
\if :pengurus_dua \else \echo 'GAGAL: daftar pengurus' \quit 1 \endif

-- orang asing tidak bisa melihat daftar pengurus/undangan kas lain
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', false);
set role authenticated;
select count(*) = 0 as asing_tak_lihat_pengurus from daftar_pengurus(:'masjid') \gset
select count(*) = 0 as asing_tak_lihat_pengurus2 from pengurus_kas where kas_id = :'masjid' \gset
reset role;
\if :asing_tak_lihat_pengurus \else \echo 'GAGAL: orang asing melihat daftar pengurus' \quit 1 \endif
\if :asing_tak_lihat_pengurus2 \else \echo 'GAGAL: orang asing melihat pengurus_kas' \quit 1 \endif

-- pemilik mengeluarkan Sari; tidak bisa mengeluarkan diri sendiri
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', false);
set role authenticated;
delete from pengurus_kas where kas_id = :'masjid' and user_id = auth.uid();
delete from pengurus_kas where kas_id = :'masjid' and user_id = '00000000-0000-0000-0000-00000000000d';
select count(*) = 1 as tinggal_pemilik from pengurus_kas where kas_id = :'masjid' \gset
reset role;
\if :tinggal_pemilik \else \echo 'GAGAL: keluarkan pengurus' \quit 1 \endif

\echo 'SEMUA UJI LULUS'
