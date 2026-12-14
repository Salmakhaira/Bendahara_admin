import { situsUntukMetadata } from '../lib/situs'

// Hanya halaman umum. Halaman kas (/k/...) sengaja tidak dicantumkan.
export default function sitemap() {
  const situs = situsUntukMetadata()
  return [
    { url: `${situs}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${situs}/daftar`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${situs}/privasi`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${situs}/syarat`, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
