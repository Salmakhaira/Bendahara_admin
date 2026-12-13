'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { APLIKASI, SLOGAN } from '../../lib/merek'

// Kaki halaman untuk halaman anggota. Tidak tampil di halaman bendahara dan saat dicetak.
export default function Kaki() {
  const path = usePathname() ?? ''
  if (path.startsWith('/bendahara')) return null
  return (
    <footer className="kaki tanpa-cetak">
      <div className="kaki-in">
        <div className="kaki-merek">
          <span className="logo" aria-hidden="true">Rp</span>
          <div>
            <strong>{APLIKASI}</strong>
            <p>{SLOGAN} Hanya bendahara yang bisa mengubah catatan, dan setiap perubahan tercatat.</p>
          </div>
        </div>
        <nav className="kaki-tautan" aria-label="Tautan lain">
          <Link href="/program">Program</Link>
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
