import Link from 'next/link'
import { MenuAtas, MenuBawah } from './Menu'
import Logo from './Logo'
import { APLIKASI } from '@/lib/merek'
import { alamatKas } from '@/lib/alamat'

// Bilah atas + menu bawah (HP).
// slug: alamat kas (tanpa slug = halaman umum Kasflow, tanpa menu kas)
// mode: 'anggota' | 'admin' | false (tanpa menu, untuk halaman login)
// nama: nama kas organisasi
// children: isi sisi kanan bilah atas.
export default function Kepala({ slug, mode = 'anggota', nama, children }) {
  const beranda = slug ? alamatKas(slug, mode === 'admin' ? '/bendahara' : '/') : '/'
  const adaMenu = slug && mode
  return (
    <>
      <header className="bar">
        <div className="bar-in">
          <Link href={beranda} className="merek">
            <Logo />
            <span className="merek-nama">{nama || APLIKASI}</span>
            {mode === 'admin' && <span className="tag-admin">Bendahara</span>}
          </Link>
          {adaMenu && <MenuAtas mode={mode} slug={slug} />}
          <div className="bar-kanan">
            {children ?? (slug
              ? <Link href={alamatKas(slug, '/bendahara')} className="btn kecil terang">Bendahara</Link>
              : <Link href="/masuk" className="btn kecil terang">Masuk</Link>)}
          </div>
        </div>
      </header>
      {adaMenu && <MenuBawah mode={mode} slug={slug} />}
    </>
  )
}
