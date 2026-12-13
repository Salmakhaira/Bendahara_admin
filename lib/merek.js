// Nama aplikasi dan teks bawaan. Ganti di sini bila ingin memakai nama lain.
export const APLIKASI = 'Kasflow'
export const SLOGAN = 'Pencatatan kas untuk bendahara, terbuka untuk semua anggota.'
export const DESKRIPSI =
  'Kasflow memudahkan bendahara mencatat uang masuk dan keluar, dan memudahkan anggota organisasi memantau saldo, program, dan arus kas.'

// Nama kas bila bendahara belum mengisinya di Pengaturan.
export const NAMA_KAS_BAWAAN = 'Kas Organisasi'

// Pihak bawaan pada catatan ("Dari Budi ke Kas") bila kolom dari/ke kosong.
export const PIHAK_KAS = 'Kas'

export const namaKas = (p) => (p?.nama_kas ?? '').trim() || NAMA_KAS_BAWAAN
