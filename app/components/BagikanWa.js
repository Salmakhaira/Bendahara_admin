'use client'
import { linkWa } from '@/lib/wa'
import { usePathname } from 'next/navigation'
import { situsUntukBagikan } from '@/lib/situs'
import { alamatKas, slugDariPath } from '@/lib/alamat'

// Membuka WhatsApp dengan teks siap kirim. "{URL}" diganti alamat kas ini, mis. https://domain/k/masjid:
// domain sendiri (NEXT_PUBLIC_SITE_URL) bila diisi, kalau tidak alamat situs yang sedang dibuka.
export default function BagikanWa({ teks, label = 'Bagikan ke WhatsApp', kelas = 'btn kecil garis' }) {
  const slug = slugDariPath(usePathname() ?? '')
  const buka = () => {
    const dasar = situsUntukBagikan(window.location.origin) + (slug ? alamatKas(slug) : '')
    const isi = teks.replaceAll('{URL}', dasar)
    window.open(linkWa(isi), '_blank', 'noopener')
  }
  return (
    <button type="button" className={kelas} onClick={buka}>
      {label}
    </button>
  )
}
