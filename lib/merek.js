// Nama aplikasi dan teks bawaan. Ganti di sini bila ingin memakai nama lain.
export const APLIKASI = 'Kasflow'
export const SLOGAN = 'Pencatatan kas untuk bendahara, terbuka untuk semua anggota.'
export const DESKRIPSI =
  'Kasflow memudahkan bendahara mencatat uang masuk dan keluar, dan memudahkan anggota organisasi memantau saldo, program, dan arus kas.'

// Email pengelola Kasflow untuk pertanyaan, permintaan hapus data, dan laporan penyalahgunaan.
// Diisi lewat NEXT_PUBLIC_KONTAK_EMAIL (lihat .env.example). Kosong = baris kontak tidak ditampilkan.
export const KONTAK_EMAIL = (process.env.NEXT_PUBLIC_KONTAK_EMAIL ?? '').trim()

// Tanggal berlaku Kebijakan Privasi dan Syarat Penggunaan (ubah bila isinya diubah).
export const TANGGAL_KEBIJAKAN = '14 Desember 2026'

// Nama kas bila bendahara belum mengisinya di Pengaturan.
export const NAMA_KAS_BAWAAN = 'Kas Organisasi'

// Pihak bawaan pada catatan ("Dari Budi ke Kas") bila kolom dari/ke kosong.
export const PIHAK_KAS = 'Kas'

export const namaKas = (p) => (p?.nama_kas ?? '').trim() || NAMA_KAS_BAWAAN
