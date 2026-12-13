import Link from 'next/link'
import { kasHalaman } from '@/lib/kas-server'
import { rp, bulanLabel } from '@/lib/format'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Laporan' }

export default async function Laporan({ params }) {
  const { kas, db, u } = await kasHalaman(params.slug)
  const { data, error } = await db.from('ringkasan_bulanan').select('*').eq('kas_id', kas.id).order('bulan', { ascending: true })

  // saldo akhir tiap bulan = akumulasi dari bulan-bulan sebelumnya
  let berjalan = 0
  const bulan = (data ?? []).map((b) => {
    berjalan += b.masuk - b.keluar
    return { ...b, akhir: berjalan, kunci: String(b.bulan).slice(0, 7) }
  }).reverse()

  return (
    <>
      <main className="wrap laporan-wrap">
        <h1>Laporan</h1>
        <p className="pengantar">
          Rekap tiap bulan. Bisa dicetak atau disimpan sebagai PDF.
        </p>

        {error && <div className="notif err" role="alert">Laporan belum bisa dimuat. Coba muat ulang halaman.</div>}
        {!error && bulan.length === 0 && <p className="kosong">Belum ada catatan, jadi belum ada laporan.</p>}

        <div className="buku">
          {bulan.map((b) => (
            <article key={b.kunci} className="lap-baris">
              <div className="lap-judul">
                <h2>{bulanLabel(b.kunci)}</h2>
                <small>{b.jumlah_catatan} catatan</small>
              </div>
              <dl className="lap-angka">
                <div><dt>Masuk</dt><dd className="m">{rp(b.masuk)}</dd></div>
                <div><dt>Keluar</dt><dd className="k">{rp(b.keluar)}</dd></div>
                <div><dt>Saldo akhir</dt><dd>{rp(b.akhir)}</dd></div>
              </dl>
              <Link className="btn kecil lap-aksi" href={u(`/laporan/${b.kunci}`)}>Buka laporan</Link>
            </article>
          ))}
        </div>

        <h2 className="sub">Transparansi</h2>
        <p>
          Semua penambahan, perubahan, dan penghapusan catatan tercatat otomatis dan tidak bisa dihapus.{' '}
          <Link href={u('/riwayat')}>Lihat riwayat perubahan</Link>.
        </p>
      </main>
    </>
  )
}
