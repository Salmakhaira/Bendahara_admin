import Link from 'next/link'
import { kasHalaman } from '@/lib/kas-server'
import InfoBayar from '@/app/components/InfoBayar'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Info' }

export default async function Info({ params }) {
  const { kas: pengaturan, u } = await kasHalaman(params.slug)

  return (
    <>
      <main className="wrap sempit">
        <h1>Info</h1>

        <div className="tumpuk">
          <InfoBayar p={pengaturan} kosong />

          {pengaturan?.pengurus && (
            <section className="panel">
              <h2>Pengurus</h2>
              <p className="teks-bebas">{pengaturan.pengurus}</p>
            </section>
          )}

          <section className="panel">
            <h2>Pasang di layar utama HP</h2>
            <p className="redup">Supaya bisa dibuka dengan satu ketukan, seperti aplikasi biasa.</p>
            <ol className="langkah">
              <li><b>Android (Chrome):</b> ketuk menu ⋮ di pojok kanan atas, lalu pilih <b>Tambahkan ke layar utama</b> atau <b>Instal aplikasi</b>.</li>
              <li><b>iPhone (Safari):</b> ketuk tombol <b>Bagikan</b> di bawah layar, lalu pilih <b>Tambah ke Layar Utama</b>.</li>
            </ol>
          </section>

          <section className="panel">
            <h2>Transparansi data</h2>
            <p>
              Semua anggota bisa melihat saldo dan setiap catatan, tetapi hanya bendahara yang bisa mengubahnya.
              Setiap perubahan tercatat otomatis.
            </p>
            <p className="aksi-baris">
              <Link className="btn kecil garis" href={u('/riwayat')}>Riwayat perubahan</Link>
              <a className="btn kecil garis" href={u('/export')}>Unduh semua catatan (CSV)</a>
            </p>
          </section>
        </div>
      </main>
    </>
  )
}
