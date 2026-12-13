// Hanya untuk komponen server (halaman anggota, ekspor CSV).
import { cache } from 'react'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { supabase, klienDenganKode } from './supabase.js'
import { POLA_SLUG, alamatKas } from './alamat.js'

// Cookie berisi kode akses kas privat yang pernah dimasukkan di perangkat ini.
export const namaCookieAkses = (kasId) => 'kf_akses_' + String(kasId).replace(/-/g, '')

// Muat kas dari alamatnya. Hasilnya di-cache per permintaan, jadi layout dan halaman
// tidak memanggil database dua kali.
// Mengembalikan null jika kas tidak ada.
//   info  : { id, slug, nama_kas, privat }  (selalu ada, juga untuk kas privat)
//   kas   : baris lengkap tabel kas (null jika privat dan belum memasukkan kode)
//   db    : klien Supabase untuk membaca data kas ini (membawa kode akses bila ada)
//   boleh : boleh melihat isi kas
//   u     : pembuat alamat, mis. u('/catatan') -> /k/<slug>/catatan
export const muatKas = cache(async (slugMentah) => {
  const slug = String(slugMentah ?? '').toLowerCase()
  if (!POLA_SLUG.test(slug)) return null
  const { data, error } = await supabase.rpc('info_kas', { p_slug: slug })
  if (error) throw new Error('Kas belum bisa dimuat.')
  const info = Array.isArray(data) ? data[0] : data
  if (!info) return null

  let db = supabase
  let boleh = !info.privat
  if (info.privat) {
    const kode = cookies().get(namaCookieAkses(info.id))?.value
    if (kode) {
      const cek = await supabase.rpc('cek_kode_akses', { p_slug: slug, p_kode: kode })
      if (cek.data === true) {
        boleh = true
        db = klienDenganKode(kode)
      }
    }
  }
  const kas = boleh ? (await db.from('kas').select('*').eq('id', info.id).maybeSingle()).data : null
  return { info, kas, db, boleh, slug, u: (path = '') => alamatKas(slug, path) }
})

// Untuk halaman: kas wajib ada (404 jika tidak).
export async function kasHalaman(slug) {
  const k = await muatKas(slug)
  if (!k) notFound()
  return k
}
