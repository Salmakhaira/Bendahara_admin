'use client'
import { linkWa } from '../../lib/wa'
import { situsUntukBagikan } from '../../lib/situs'

// Membuka WhatsApp dengan teks siap kirim. "{URL}" diganti alamat situs:
// domain sendiri (NEXT_PUBLIC_SITE_URL) bila diisi, kalau tidak alamat halaman ini.
export default function BagikanWa({ teks, label = 'Bagikan ke WhatsApp', kelas = 'btn kecil garis' }) {
  const buka = () => {
    const isi = teks.replaceAll('{URL}', situsUntukBagikan(window.location.origin))
    window.open(linkWa(isi), '_blank', 'noopener')
  }
  return (
    <button type="button" className={kelas} onClick={buka}>
      {label}
    </button>
  )
}
