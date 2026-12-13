import { muatKas } from '@/lib/kas-server'
import { DESKRIPSI } from '@/lib/merek'

// Manifest PWA per kas: ikon di layar utama HP membuka kas ini, dengan nama kas ini.
export async function GET(_req, { params }) {
  const k = await muatKas(params.slug)
  if (!k) return new Response('Tidak ditemukan', { status: 404 })
  const nama = k.info.nama_kas
  return Response.json({
    name: nama,
    short_name: nama.length > 14 ? nama.replace(/^kas\s+/i, '').slice(0, 14) : nama,
    description: DESKRIPSI,
    start_url: k.u('/'),
    scope: k.u('/'),
    display: 'standalone',
    background_color: '#f5f6fa',
    theme_color: '#ffffff',
    lang: 'id',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, { headers: { 'Content-Type': 'application/manifest+json' } })
}
