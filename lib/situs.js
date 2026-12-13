// Alamat utama situs, mis. https://kas.namaorganisasi.id
// Diisi lewat NEXT_PUBLIC_SITE_URL (lihat README, bagian "Pakai domain sendiri").
// Dipakai untuk tautan di pesan WhatsApp dan pratinjau tautan (Open Graph),
// supaya anggota selalu menerima alamat domain sendiri, bukan alamat *.vercel.app.

// Rapikan masukan: tambahkan https:// bila lupa, buang garis miring di akhir.
// Mengembalikan '' jika kosong atau bukan alamat yang sah.
export function rapikanUrl(nilai) {
  const s = (nilai ?? '').trim()
  if (!s) return ''
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s)
    if (!u.hostname.includes('.') && u.hostname !== 'localhost') return ''
    return u.origin
  } catch {
    return ''
  }
}

export const SITUS = rapikanUrl(process.env.NEXT_PUBLIC_SITE_URL)

// Alamat untuk metadata: domain sendiri, lalu domain produksi Vercel, lalu lokal.
export const situsUntukMetadata = () =>
  SITUS || rapikanUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) || 'http://localhost:3000'

// Alamat untuk tautan yang dibagikan. `asal` = alamat halaman yang sedang dibuka (cadangan).
export const situsUntukBagikan = (asal = '') => SITUS || asal
