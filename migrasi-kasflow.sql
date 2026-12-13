-- ============================================================
-- Migrasi dari versi satu kas ("Kas Keluarga" / Kasflow lama) ke Kasflow multi-organisasi.
--
-- Langkah:
--   1. Jalankan schema.sql yang baru.
--   2. Ganti dua nilai di bawah (alamat kas dan email bendahara), lalu jalankan file ini.
-- Semua data lama (catatan, anggota, program, riwayat, pengaturan) dipindahkan ke satu kas
-- dengan alamat /k/<slug_kas>. Tidak ada data yang dihapus. Aman diulang.
-- ============================================================

do $$
declare
  slug_kas   constant text := 'GANTI-alamat-kas';             -- mis. 'keluarga-besar' -> /k/keluarga-besar
  email_bend constant text := 'GANTI-DENGAN-EMAIL-ANDA@gmail.com';
  k uuid;
  pemilik uuid;
begin
  if slug_kas like 'GANTI%' or email_bend like 'GANTI%' then
    raise exception 'Ganti dulu slug_kas dan email_bend di bagian atas file ini.';
  end if;

  select id into pemilik from auth.users where lower(email) = lower(email_bend);
  if pemilik is null then
    raise exception 'Akun % tidak ditemukan di Authentication > Users.', email_bend;
  end if;

  select id into k from kas where slug = lower(slug_kas);
  if k is null then
    -- ambil nama & info pembayaran dari tabel pengaturan lama (jika ada)
    if to_regclass('public.pengaturan') is not null then
      execute $q$
        insert into kas (slug, nama_kas, bank, no_rekening, atas_nama, info, pengurus)
        select $1, coalesce(nullif(trim(nama_kas), ''), 'Kas Organisasi'), bank, no_rekening, atas_nama, info, pengurus
        from pengaturan where id = 1
        returning id $q$ into k using lower(slug_kas);
    end if;
    if k is null then
      insert into kas (slug) values (lower(slug_kas)) returning id into k;
    end if;
  end if;

  insert into pengurus_kas (kas_id, user_id, peran) values (k, pemilik, 'pemilik')
  on conflict (kas_id, user_id) do update set peran = 'pemilik';

  -- bendahara lain dari tabel admins lama ikut menjadi pengurus
  if to_regclass('public.admins') is not null then
    execute 'insert into pengurus_kas (kas_id, user_id, peran) select $1, user_id, ''bendahara'' from admins
             on conflict do nothing' using k;
  end if;

  update anggota       set kas_id = k where kas_id is null;
  update program       set kas_id = k where kas_id is null;
  -- update ini sengaja tidak memicu riwayat (bukan perubahan oleh bendahara)
  alter table transaksi disable trigger transaksi_log_trg;
  alter table transaksi disable trigger transaksi_cap_waktu_trg;
  update transaksi     set kas_id = k where kas_id is null;
  alter table transaksi enable trigger transaksi_log_trg;
  alter table transaksi enable trigger transaksi_cap_waktu_trg;
  update transaksi_log set kas_id = k where kas_id is null;

  raise notice 'Selesai: data lama sekarang ada di /k/%', lower(slug_kas);
end $$;

-- Setelah semua data punya kas, kas_id wajib diisi.
alter table anggota       alter column kas_id set not null;
alter table program       alter column kas_id set not null;
alter table transaksi     alter column kas_id set not null;
alter table transaksi_log alter column kas_id set not null;
