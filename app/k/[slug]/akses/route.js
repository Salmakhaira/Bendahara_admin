import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { POLA_SLUG, alamatKas } from '@/lib/alamat'
import { namaCookieAkses } from '@/lib/kas-server'

// Menerima kode akses kas privat dari formulir Gerbang, memeriksanya, lalu menyimpannya di cookie.
export async function POST(req, { params }) {
  const slug = String(params.slug).toLowerCase()
  if (!POLA_SLUG.test(slug)) return new NextResponse('Tidak ditemukan', { status: 404 })
  const form = await req.formData()
  const kode = String(form.get('kode') ?? '').trim().toUpperCase().slice(0, 40)
  const asal = new URL(req.url)
  const ke = (path) => NextResponse.redirect(new URL(alamatKas(slug, path), asal.origin), 303)

  const [{ data: info }, { data: cocok }] = await Promise.all([
    supabase.rpc('info_kas', { p_slug: slug }),
    supabase.rpc('cek_kode_akses', { p_slug: slug, p_kode: kode }),
  ])
  const kas = Array.isArray(info) ? info[0] : info
  if (!kas) return new NextResponse('Tidak ditemukan', { status: 404 })
  if (cocok !== true) {
    const res = ke('/')
    res.cookies.set('kf_kode_salah', '1', { httpOnly: true, sameSite: 'lax', path: alamatKas(slug), maxAge: 15 })
    return res
  }

  const res = ke('/')
  res.cookies.set('kf_kode_salah', '', { path: alamatKas(slug), maxAge: 0 })
  res.cookies.set(namaCookieAkses(kas.id), kode, {
    httpOnly: true, sameSite: 'lax', secure: asal.protocol === 'https:',
    path: alamatKas(slug), maxAge: 60 * 60 * 24 * 180,
  })
  return res
}
