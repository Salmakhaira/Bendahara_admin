import Link from 'next/link'
import { MenuAtas, MenuBawah } from './Menu'
import { APLIKASI } from '../../lib/merek'

// Bilah atas + menu bawah (HP).
// mode: 'anggota' | 'admin' | false (tanpa menu, untuk halaman login)
// nama: nama kas dari Pengaturan (halaman anggota memakai KepalaUmum yang mengisinya).
// children: isi sisi kanan bilah atas.
export default function Kepala({ mode = 'anggota', nama, children }) {
  return (
    <>
      <header className="bar">
        <div className="bar-in">
          <Link href={mode === 'admin' ? '/bendahara' : '/'} className="merek">
            <span className="logo" aria-hidden="true">Rp</span>
            <span className="merek-nama">{nama || APLIKASI}</span>
            {mode === 'admin' && <span className="tag-admin">Bendahara</span>}
          </Link>
          {mode && <MenuAtas mode={mode} />}
          <div className="bar-kanan">
            {children ?? <Link href="/bendahara" className="btn kecil terang">Bendahara</Link>}
          </div>
        </div>
      </header>
      {mode && <MenuBawah mode={mode} />}
    </>
  )
}
