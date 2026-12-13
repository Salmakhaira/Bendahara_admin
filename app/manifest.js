import { APLIKASI, DESKRIPSI } from '../lib/merek'

export default function manifest() {
  return {
    name: APLIKASI,
    short_name: APLIKASI,
    description: DESKRIPSI,
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f6fa',
    theme_color: '#ffffff',
    lang: 'id',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
