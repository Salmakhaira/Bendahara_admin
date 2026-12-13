'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Kaki halaman untuk halaman keluarga. Tidak tampil di halaman bendahara dan saat dicetak.
export default function Kaki() {
  const path = usePathname() ?? ''
  if (path.startsWith('/bendahara')) return null
  return (
    <footer className="kaki tanpa-cetak">
      <div className="kaki-in">
        <div className="kaki-merek">
          <span className="logo" aria-hidden="true">Rp</span>
          <div>
            <strong>Kas Keluarga</strong>
            <p>Terbuka untuk seluruh keluarga. Hanya bendahara yang bisa mengubah catatan, dan setiap perubahan tercatat.</p>
          </div>
        </div>
        <nav className="kaki-tautan" aria-label="Tautan lain">
          <Link href="/program">Program sumbangan</Link>
          <Link href="/laporan">Laporan bulanan</Link>
          <Link href="/riwayat">Riwayat perubahan</Link>
          <a href="/export">Unduh catatan (CSV)</a>
          <Link href="/info">Info &amp; cara pasang di HP</Link>
          <Link href="/bendahara">Masuk bendahara</Link>
        </nav>
      </div>
    </footer>
  )
}
