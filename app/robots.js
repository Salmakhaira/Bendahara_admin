import { situsUntukMetadata } from '../lib/situs'

// Mesin pencari boleh membaca halaman umum Kasflow, tetapi tidak halaman kas organisasi.
export default function robots() {
  const situs = situsUntukMetadata()
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/k/', '/kas-saya', '/atur-sandi', '/api/'] },
    sitemap: `${situs}/sitemap.xml`,
    host: situs,
  }
}
