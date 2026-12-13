import './globals.css'
import { Atkinson_Hyperlegible } from 'next/font/google'
import { situsUntukMetadata } from '../lib/situs'
import Kaki from './components/Kaki'
import { APLIKASI, DESKRIPSI } from '../lib/merek'

// Font yang dirancang khusus agar mudah dibaca, termasuk oleh mata yang sudah lemah
const font = Atkinson_Hyperlegible({ subsets: ['latin'], weight: ['400', '700'], display: 'swap', fallback: ['system-ui', 'Arial', 'sans-serif'] })


export const metadata = {
  // alamat dasar untuk tautan pratinjau (WhatsApp, dll.); domain sendiri diatur lewat NEXT_PUBLIC_SITE_URL
  metadataBase: new URL(situsUntukMetadata()),
  title: { default: APLIKASI, template: '%s' },
  description: DESKRIPSI,
  applicationName: APLIKASI,
  // data kas organisasi: jangan dimunculkan di Google
  robots: { index: false, follow: false },
  icons: { icon: [{ url: '/logo.svg', type: 'image/svg+xml' }, { url: '/icon-192.png', sizes: '192x192' }], apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: APLIKASI, statusBarStyle: 'default' },
  openGraph: { type: 'website', siteName: APLIKASI, title: APLIKASI, description: DESKRIPSI, locale: 'id_ID' },
  formatDetection: { telephone: false },
}

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' }

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={font.className}>
        {children}
        <Kaki />
      </body>
    </html>
  )
}
