'use client'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useSesi } from '../Sesi'

const KARTU = [
  ['/bendahara/program', 'Program', 'Tujuan pengumpulan dana dan targetnya'],
  ['/bendahara/anggota', 'Daftar anggota', 'Untuk memilih nama penyumbang dengan cepat'],
  ['/bendahara/pengaturan', 'Pengaturan', 'Nama kas, rekening, alamat, kas privat'],
  ['/bendahara/pengurus', 'Pengurus', 'Undang bendahara lain untuk ikut mencatat'],
  ['/bendahara/impor', 'Impor catatan lama', 'Masukkan catatan dari file CSV/Excel'],
  ['/riwayat', 'Riwayat perubahan', 'Siapa mengubah apa dan kapan'],
  ['/', 'Lihat sebagai anggota', 'Tampilan yang dilihat anggota'],
]

export default function Kelola() {
  const { kas, u } = useSesi()
  return (
    <main className="wrap sempit">
      <h1>Kelola</h1>
      <div className="buku">
        {KARTU.map(([href, judul, ket]) => (
          <Link key={href} href={u(href)} className="lap-baris">
            <span className="lap-judul"><strong>{judul}</strong><small>{ket}</small></span>
            <span className="panah" aria-hidden="true">›</span>
          </Link>
        ))}
        <a className="lap-baris" href={u('/export')}><span className="lap-judul"><strong>Unduh cadangan (CSV)</strong><small>Semua catatan, bisa dibuka di Excel</small></span><span className="panah" aria-hidden="true">↓</span></a>
      </div>
      <Link className="btn garis blok jarak" href="/kas-saya">Kas saya (pindah kas atau buat kas baru)</Link>
      <button type="button" className="btn garis blok" onClick={() => supabase.auth.signOut()}>Keluar</button>
    </main>
  )
}
