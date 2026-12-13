// Alamat halaman sebuah kas: /k/<slug>/...
export const POLA_SLUG = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/

export const alamatKas = (slug, path = '') => `/k/${slug}${path === '/' ? '' : path}`

// Slug dari alamat halaman (dipakai komponen di browser), mis. /k/masjid/catatan -> masjid
export const slugDariPath = (path = '') => {
  const m = /^\/k\/([a-z0-9-]+)/.exec(path)
  return m ? m[1] : null
}

// Ubah nama organisasi menjadi saran alamat: "Kas Masjid Al-Ikhlas" -> "kas-masjid-al-ikhlas"
export const saranSlug = (nama = '') =>
  nama.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '')
