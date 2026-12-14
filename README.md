# Kasflow

**Pencatatan kas untuk bendahara, terbuka untuk semua anggota.**

Kasflow membantu bendahara organisasi (masjid, RT/RW, arisan, komunitas, kepanitiaan, keluarga besar, dll.)
mencatat uang masuk dan keluar dengan cepat, dan membantu anggota memantau saldo dan arus kas tanpa perlu login.

Satu pemasangan Kasflow menampung **banyak kas**. Bendahara mendaftar sendiri, membuat kas organisasinya,
dan membagikan alamat kas ke anggota. Anggota hanya bisa melihat; hanya **pengurus** kas itu yang bisa mengubah.

| Alamat | Untuk | Isi |
|---|---|---|
| `/` | Umum | Landing page Kasflow |
| `/daftar`, `/masuk` | Bendahara | Buat akun, masuk |
| `/lupa-sandi`, `/atur-sandi` | Bendahara | Minta tautan dan buat kata sandi baru |
| `/privasi`, `/syarat` | Umum | Kebijakan Privasi dan Syarat Penggunaan (kontak dari `NEXT_PUBLIC_KONTAK_EMAIL`) |
| `/kas-saya` | Bendahara | Daftar kas yang dikelola, buat kas baru, terima undangan |
| `/k/<alamat>` | Anggota | Saldo, program, catatan, laporan bulanan (bisa dicetak), riwayat, info |
| `/k/<alamat>/bendahara` | Pengurus | Catat, ubah, hapus, program, anggota, impor Excel, pengaturan, pengurus |

## Peran

- **Pemilik**: pembuat kas. Bisa semuanya, termasuk mengundang dan mengeluarkan pengurus.
- **Bendahara**: diundang pemilik lewat email (Kelola > Pengurus). Bisa mencatat, mengelola program/anggota, dan mengubah pengaturan.
- **Anggota**: tanpa akun. Membuka alamat kas. Untuk **kas privat**, memasukkan kode akses sekali di perangkatnya.

## Pasang dari awal

1. **Supabase**: buat proyek. Di *Authentication > Sign In / Providers > Email*:
   - nyalakan **Allow new users to sign up** (bendahara mendaftar sendiri);
   - nyalakan **Confirm email** (wajib: undangan pengurus hanya diterima untuk email yang sudah dikonfirmasi).
2. *Authentication > URL Configuration*: isi **Site URL** dengan alamat situs (mis. `https://kasflow.vercel.app`)
   dan tambahkan `https://<alamat situs>/kas-saya` serta `https://<alamat situs>/atur-sandi` (tautan lupa kata sandi) di **Redirect URLs**.
3. Jalankan seluruh isi `schema.sql` di *SQL Editor*.
4. Salin `.env.example` menjadi `.env.local`, isi URL dan anon key (*Project Settings > API*).
5. `npm install && npm run dev`
6. Deploy: push ke GitHub, import di Vercel, isi environment variable yang sama.

## Pindah dari versi satu kas (Kas Keluarga / Kasflow lama)

Versi lama menyimpan satu kas di halaman depan (`/`). Di versi ini halaman depan menjadi landing page,
dan kas lama pindah ke `/k/<alamat>`. Urutannya penting: **database dulu, baru kode**.

1. **Cadangkan**: Kelola > Unduh cadangan (CSV) di situs lama.
2. Supabase: atur pendaftaran dan URL seperti langkah 1–2 di atas.
3. *SQL Editor*: jalankan `schema.sql` yang baru. Data lama tidak hilang; situs lama masih berjalan.
4. Buka `migrasi-kasflow.sql`, ganti `slug_kas` (alamat kas, mis. `keluarga-besar`) dan `email_bend`
   (email akun bendahara lama), lalu jalankan. Semua catatan, anggota, program, riwayat, dan pengaturan
   dipindahkan ke kas itu; akun bendahara lama menjadi **pemilik**.
5. Vercel > Settings > Environment Variables: tambahkan `KAS_LAMA` = alamat kas tadi (mis. `keluarga-besar`).
   Tautan lama seperti `/catatan` atau `/bendahara` otomatis dialihkan ke `/k/keluarga-besar/...`.
6. Deploy kode versi ini.
7. Bagikan alamat baru (`/k/keluarga-besar`) ke grup. Ikon di layar utama HP perlu dipasang ulang dari alamat baru.

Tabel lama `admins` dan `pengaturan` dibiarkan (tidak dipakai lagi) supaya mudah kembali jika perlu.

## Kas privat

Kelola > Pengaturan > **Privat**. Kasflow membuat kode akses 10 karakter (hanya ditampilkan sekali; yang
disimpan hanya hash-nya). Anggota memasukkan kode di halaman kas, lalu kode tersimpan di perangkatnya.
"Buat kode baru" langsung membatalkan kode lama. Pemeriksaan kode dilakukan di database (RLS), bukan di tampilan.

Catatan: foto bukti transfer disimpan di bucket publik dengan alamat acak yang panjang. Alamat foto
tidak bisa ditebak, tetapi siapa pun yang sudah memegang alamat foto tetap bisa membukanya.

## Pakai domain sendiri

1. Beli domain (Niagahoster, Rumahweb, Cloudflare, dll.). Subdomain dari domain yang sudah ada juga bisa.
2. **Vercel > Project > Settings > Domains > Add**, lalu buat record DNS yang ditampilkan Vercel
   (`CNAME` untuk subdomain, `A` untuk domain utama). HTTPS dibuat otomatis.
3. Ubah domain `*.vercel.app` menjadi **Redirect to** domain baru (308).
4. Environment variable `NEXT_PUBLIC_SITE_URL` = `https://domain-anda`, lalu **Redeploy**. Dipakai untuk tautan di pesan WhatsApp dan gambar pratinjau.
5. Supabase > Authentication > URL Configuration: ganti Site URL dan Redirect URLs ke domain baru.

Landing page boleh diindeks mesin pencari; halaman kas (`/k/...`) tidak.

## Fitur

- **Program**: tujuan pengumpulan dana (renovasi, santunan, acara), boleh dengan target. Terlihat terkumpul, disalurkan, dan sisa.
- **Anggota** (menu bawah di HP, menu atas di laptop): Beranda, Program, Catatan, Laporan (per bulan, bisa dicetak/PDF), Info, Riwayat.
- **Bendahara**: Ringkasan, Program, Catat (Jumlah di atas, pilih nama dan program), Catatan (ubah/hapus), Kelola (Anggota, Pengaturan, Pengurus, Impor Excel/CSV, Riwayat, Unduh cadangan).
- **WhatsApp**: bagikan ringkasan saldo, catatan baru, ajakan berdonasi, dan undangan pengurus.
- **PWA**: di HP, buka alamat kas lalu "Tambahkan ke layar utama"; ikon membuka kas itu langsung.

## Perawatan

- **Tes otomatis**: `npm test` (20 tes: pembaca impor, filter, ringkasan program, riwayat, pesan WhatsApp, alamat, nama kas). Tidak butuh Supabase.
- **Uji aturan keamanan database**: `bash tests/db/jalankan.sh` menguji migrasi, isolasi antar-kas, kas privat, undangan, dan peran di Postgres lokal (dengan tiruan lingkungan Supabase). Petunjuk menyiapkan Postgres ada di bagian atas skrip.
- **Supabase paket gratis dijeda bila lama tidak aktif.** `vercel.json` menjadwalkan panggilan harian ke `/api/ping`.
- **Cadangan**: Kelola > Unduh cadangan menghasilkan CSV yang bisa diimpor kembali.

## Keamanan

- Semua hak akses dijaga di **database** (Row Level Security). Setiap baris data punya `kas_id`; pengurus hanya bisa mengubah kas miliknya, dan transaksi tidak bisa menunjuk program/anggota kas lain.
- Anon key yang terlihat di browser hanya bisa membaca kas yang terbuka (atau kas privat dengan kode yang benar).
- Undangan pengurus hanya diterima oleh akun dengan email yang sama dan sudah dikonfirmasi.
- Foto bukti: hanya gambar, maks 5 MB, disimpan per folder kas; hanya pengurus kas itu yang bisa mengunggah/menghapus.
