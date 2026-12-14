import Link from 'next/link'
import Kepala from './Kepala'
import { KONTAK_EMAIL, TANGGAL_KEBIJAKAN } from '@/lib/merek'

// Kerangka halaman teks (Kebijakan Privasi, Syarat Penggunaan).
export default function Dokumen({ judul, children }) {
  return (
    <>
      <Kepala mode={false}>
        <Link href="/masuk">Masuk</Link>
        <Link href="/daftar" className="btn kecil"><span className="hide-hp">Buat kas gratis</span><span className="hanya-hp">Daftar</span></Link>
      </Kepala>
      <main className="wrap sempit dokumen">
        <h1>{judul}</h1>
        <p className="redup">Berlaku sejak {TANGGAL_KEBIJAKAN}.</p>
        {children}
        <h2>Kontak</h2>
        {KONTAK_EMAIL
          ? <p>Pertanyaan, permintaan penghapusan data, atau laporan penyalahgunaan: <a href={'mailto:' + KONTAK_EMAIL}>{KONTAK_EMAIL}</a>.</p>
          : <p>Pertanyaan atau permintaan terkait data kas dapat disampaikan kepada pengurus (bendahara) kas yang bersangkutan.</p>}
      </main>
    </>
  )
}
