'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Logo from './Logo'
import { APLIKASI, SLOGAN, KONTAK_EMAIL } from '@/lib/merek'
import { alamatKas, slugDariPath } from '@/lib/alamat'

// Kaki halaman. Di halaman kas: tautan kas itu. Di halaman umum: tautan Kasflow.
// Tidak tampil di halaman bendahara dan saat dicetak.
export default function Kaki() {
  const path = usePathname() ?? ''
  const slug = slugDariPath(path)
  if (slug && path.startsWith(alamatKas(slug, '/bendahara'))) return null
  const u = (p) => alamatKas(slug, p)
  return (
    <footer className="kaki tanpa-cetak">
      <div className="kaki-in">
        <div className="kaki-merek">
          <Logo />
          <div>
            <strong>{APLIKASI}</strong>
            <p>{SLOGAN} Hanya bendahara yang bisa mengubah catatan, dan setiap perubahan tercatat.</p>
          </div>
        </div>
        {slug ? (
          <nav className="kaki-tautan" aria-label="Tautan kas">
            <Link href={u('/program')}>Program</Link>
            <Link href={u('/laporan')}>Laporan bulanan</Link>
            <Link href={u('/riwayat')}>Riwayat perubahan</Link>
            <a href={u('/export')}>Unduh catatan (CSV)</a>
            <Link href={u('/info')}>Info &amp; cara pasang di HP</Link>
            <Link href="/">Tentang {APLIKASI}</Link>
            <Link href="/privasi">Kebijakan privasi</Link>
          </nav>
        ) : (
          <nav className="kaki-tautan" aria-label="Tautan Kasflow">
            <Link href="/#fitur">Fitur</Link>
            <Link href="/#cara">Cara kerja</Link>
            <Link href="/#tanya">Tanya jawab</Link>
            <Link href="/daftar">Buat kas gratis</Link>
            <Link href="/masuk">Masuk bendahara</Link>
            <Link href="/privasi">Kebijakan privasi</Link>
            <Link href="/syarat">Syarat penggunaan</Link>
            {KONTAK_EMAIL && <a href={'mailto:' + KONTAK_EMAIL}>Hubungi kami</a>}
          </nav>
        )}
      </div>
    </footer>
  )
}
