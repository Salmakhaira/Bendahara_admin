import './globals.css'
import { Atkinson_Hyperlegible } from 'next/font/google'
import { situsUntukMetadata } from '../lib/situs'
import Kaki from './components/Kaki'

// Font yang dirancang khusus agar mudah dibaca, termasuk oleh mata yang sudah lemah
const font = Atkinson_Hyperlegible({ subsets: ['latin'], weight: ['400', '700'], display: 'swap', fallback: ['system-ui', 'Arial', 'sans-serif'] })

const deskripsi = 'Catatan uang kas keluarga besar: saldo, program sumbangan, dan setiap uang masuk dan keluar.'

export const metadata = {
  // alamat dasar untuk tautan pratinjau (WhatsApp, dll.); domain sendiri diatur lewat NEXT_PUBLIC_SITE_URL
  metadataBase: new URL(situsUntukMetadata()),
  title: { default: 'Kas Keluarga', template: '%s' },
  description: deskripsi,
  applicationName: 'Kas Keluarga',
  // data keluarga: jangan dimunculkan di Google
  robots: { index: false, follow: false },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Kas Keluarga', statusBarStyle: 'default' },
  openGraph: { type: 'website', siteName: 'Kas Keluarga', title: 'Kas Keluarga', description: deskripsi, locale: 'id_ID' },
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
