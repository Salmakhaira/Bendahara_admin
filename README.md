# Kasflow

**Pencatatan kas untuk bendahara, terbuka untuk semua anggota.**

Kasflow membantu bendahara organisasi (komunitas, masjid, RT/RW, arisan, kepanitiaan, keluarga besar, dll.)
mencatat uang masuk dan keluar dengan cepat, dan membantu anggota memantau saldo dan arus kas tanpa perlu login.
**Anggota** hanya bisa melihat; **bendahara (admin)** satu-satunya yang bisa menambah, mengubah, dan menghapus.

Satu pemasangan = satu kas organisasi. Organisasi lain cukup memasang salinannya sendiri (langkah di bawah).
Nama kas yang tampil di bilah atas diambil dari **Kelola > Pengaturan > Nama kas**.

| Halaman | Untuk | Isi |
|---|---|---|
| `/` | Anggota | Saldo, program berjalan, catatan terbaru |
| `/catatan`, `/laporan` | Anggota | Semua catatan dengan filter, laporan bulanan yang bisa dicetak, unduh CSV |
| `/riwayat` | Anggota | Log otomatis setiap tambah/ubah/hapus (tidak bisa dihapus) |
| `/bendahara` | Bendahara | Login, catat, ubah, hapus, impor Excel, pengaturan |

## Pasang dari awal

1. **Supabase**: buat proyek. Di *Authentication > Users > Add user*, buat akun email + kata sandi Anda,
   lalu matikan *Allow new users to sign up*.
2. Buka `schema.sql`, **ganti email di baris paling bawah** dengan email akun tadi, lalu jalankan seluruh isinya
   di *SQL Editor*.
3. Salin `.env.example` menjadi `.env.local`, isi URL dan anon key (*Project Settings > API*).
4. `npm install && npm run dev`
5. Deploy: push ke GitHub, import di Vercel, isi 2 environment variable yang sama.
6. Opsional: pakai domain sendiri (lihat bagian berikut).

## Pakai domain sendiri

Situs tetap bisa dibuka di alamat `*.vercel.app`; domain sendiri (mis. `kas.namaorganisasi.id`) membuatnya lebih mudah diingat dan dipercaya.

1. **Beli domain** di registrar mana pun (Niagahoster, Rumahweb, Cloudflare, dll.). Subdomain dari domain yang sudah ada juga bisa.
2. **Vercel > Project > Settings > Domains > Add**, ketik domainnya. Vercel menampilkan catatan DNS yang perlu dibuat:
   - subdomain (`kas.namaorganisasi.id`): record `CNAME` ke nilai yang diberikan Vercel;
   - domain utama (`namaorganisasi.id`): record `A` ke IP yang diberikan Vercel.
   Buat record itu di panel DNS registrar, lalu tunggu sampai status di Vercel *Valid Configuration* (biasanya beberapa menit, paling lama 48 jam). Sertifikat HTTPS dibuat otomatis.
3. Agar alamat lama ikut pindah: di daftar Domains, ubah domain `*.vercel.app` menjadi **Redirect to** domain baru (308).
4. **Vercel > Settings > Environment Variables**: tambahkan `NEXT_PUBLIC_SITE_URL` = `https://kas.namaorganisasi.id` (Production), lalu **Redeploy**.
   Variabel ini dipakai untuk tautan di pesan WhatsApp dan gambar pratinjau tautan, jadi anggota selalu menerima alamat domain sendiri.
5. **Supabase > Authentication > URL Configuration**: isi *Site URL* dengan domain baru (login bendahara memakai email + kata sandi, jadi ini hanya untuk jaga-jaga).

Situs tetap tidak diindeks Google (`noindex`), juga di domain baru. Gambar pratinjau tautan (`app/opengraph-image.js`) sengaja tidak memuat saldo atau nama.


## Sudah memakai versi "Kas Keluarga"?

Tidak perlu mengubah database untuk pergantian nama ke Kasflow. Pastikan **Kelola > Pengaturan > Nama kas** sudah terisi (mis. "Kas Keluarga Besar ..."): nama itu yang tampil di bilah atas, laporan, dan pesan WhatsApp. Catatan tanpa pihak kini tertulis "Kas" (sebelumnya "Kas keluarga"); file cadangan lama tetap bisa diimpor.

## Sudah punya versi lebih lama lagi?

Data lama aman. Cukup jalankan `schema.sql` yang baru (sudah idempoten, boleh diulang), dengan email Anda di baris
paling bawah. Skema ini menambah: kolom `kategori`, tabel `admins`, riwayat perubahan, ringkasan bulanan, dan
kebijakan penyimpanan foto yang lebih ketat. Setelah itu Anda **tidak perlu lagi** mengubah data lewat Table Editor.

## Fitur

Kas ini **sukarela**: tidak ada iuran wajib atau tagihan. Uang masuk adalah sumbangan, uang keluar adalah penyaluran untuk hal-hal yang bermanfaat.

**Program** = tujuan sumbangan (misalnya "Santunan sakit", "Renovasi musala"). Target dana boleh kosong. Setiap transaksi boleh ditandai program, sehingga terlihat berapa yang terkumpul, berapa yang disalurkan, dan sisanya.

**Anggota** (menu bawah di HP, menu atas di laptop): Beranda (saldo, program berjalan, cara berdonasi; dua kolom di laptop), Program (daftar dan detail program, ucapan terima kasih kepada penyumbang), Catatan, Laporan (per bulan, bisa dicetak / simpan PDF, ada ringkasan per program), Info (rekening, pengurus, cara pasang di layar utama HP).

**Bendahara** (`/bendahara`): Ringkasan, Program (buat, ubah, tandai selesai), Catat (pilih nama dari daftar, pilih program), Catatan (ubah / hapus), Kelola (Daftar nama, Pengaturan, Impor Excel/CSV, Riwayat, Unduh cadangan).

**WhatsApp**: bagikan ringkasan saldo, catatan baru, dan ajakan berdonasi per program (tanpa menyebut nama siapa pun).

**PWA**: buka situs di HP lalu "Tambahkan ke layar utama".

### Setelah update
1. Jalankan ulang `schema.sql` di Supabase SQL Editor (aman diulang; menambah tabel `program` dan kolom `program_id`). Kolom iuran dari versi sebelumnya dibiarkan, tidak dipakai.
2. **Kelola > Program**: buat program pertama. **Kelola > Pengaturan**: isi rekening.
3. Catatan lama bisa diimpor lewat **Kelola > Impor**: unduh template Excel (.xlsx), isi, lalu unggah. Kolom: Tanggal, Bulan, Uang Masuk, Uang Keluar, Total, Keterangan (opsional: Dari, Untuk, Kategori, Program; nama program harus sudah dibuat). File CSV juga masih bisa dipakai.

### Catatan privasi
Nama penyumbang dan jumlahnya bisa dibaca siapa pun yang memegang tautan situs (sama seperti catatan kas). Jangan isi data sensitif di kolom catatan.

## Perawatan

- **Tes otomatis**: `npm install` lalu `npm test` (19 tes untuk pembaca impor, filter, ringkasan program, riwayat, pesan WhatsApp, alamat domain, dan nama kas). Tidak butuh koneksi Supabase.
- **Supabase paket gratis dijeda bila lama tidak aktif.** File `vercel.json` menjadwalkan panggilan harian ke `/api/ping` supaya project tetap aktif. Jika situs tiba-tiba kosong, buka dashboard Supabase dan tekan *Restore*.
- **Cadangan**: Kelola > Unduh cadangan menghasilkan CSV yang bisa diimpor kembali lewat Kelola > Impor.
- **Impor ratusan baris** muncul di Riwayat sebagai satu entri gabungan, bukan ratusan baris.

## Keamanan

- Hak ubah dijaga di **database** (Row Level Security + tabel `admins`), bukan hanya disembunyikan di tampilan.
  Anon key yang terlihat di browser hanya bisa *membaca*.
- Data tampil untuk siapa pun yang memegang tautannya (tanpa login) dan tidak diindeks Google.
  Bagikan tautan hanya di grup organisasi.
- Foto bukti: hanya gambar, maks 5 MB, otomatis dikecilkan di HP sebelum diunggah.
