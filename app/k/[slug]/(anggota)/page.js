import Link from 'next/link'
import { urutan } from '@/lib/query'
import { ambilProgram, ambilTrxProgram, ambilRingkasan, hitungProgram, petaNama } from '@/lib/program'
import { kasHalaman } from '@/lib/kas-server'
import { namaKas } from '@/lib/merek'
import Kartu from '@/app/components/Kartu'
import Saldo from '@/app/components/Saldo'
import KartuProgram from '@/app/components/KartuProgram'

export const dynamic = 'force-dynamic'

export default async function Beranda({ params }) {
  const { kas, db, u } = await kasHalaman(params.slug)
  const [ringkas, terbaru, prog, trx] = await Promise.all([
    ambilRingkasan(kas.id, db),
    urutan(db.from('transaksi').select('*').eq('kas_id', kas.id)).limit(8),
    ambilProgram(kas.id, db),
    ambilTrxProgram(kas.id, null, db),
  ])

  if (ringkas.error || terbaru.error) {
    return (
      <>
        <main className="wrap sempit">
          <h1>Data belum bisa dimuat</h1>
          <div className="notif err" role="alert">
            Muat ulang halaman beberapa saat lagi. Jika terus terjadi, hubungi bendahara.
          </div>
        </main>
      </>
    )
  }

  // Program bersifat tambahan: jika tabelnya belum ada, halaman tetap jalan.
  const aktif = prog.error ? [] : (prog.data ?? []).filter((p) => p.status === 'aktif').map((p) => ({ ...p, h: hitungProgram(p, trx.data ?? []) }))
  const namaProgram = petaNama(prog.data ?? [])
  const baris = terbaru.data ?? []

  return (
    <>
      <main className="wrap beranda-wrap">
        <h1 className="sr">{namaKas(kas)}</h1>
        <div className="beranda">
          <div className="b-saldo"><Saldo r={ringkas.data} /></div>

          <section className="b-catatan" aria-label="Catatan terbaru">
            <h2>Uang masuk dan keluar terbaru</h2>
            {baris.length > 0 ? (
              <div className="buku jarak">{baris.map((t) => <Kartu key={t.id} t={t} program={namaProgram[t.program_id]} />)}</div>
            ) : (
              <p className="kosong jarak">Belum ada catatan.</p>
            )}
            <Link className="btn blok besar" href={u('/catatan')}>Lihat semua catatan</Link>
          </section>

          {aktif.length > 0 && (
            <section className="b-program" aria-label="Program berjalan">
              <div className="judul-baris">
                <h2>Program sumbangan</h2>
                <Link href={u('/program')}>Semua program</Link>
              </div>
              <div className="tumpuk jarak">
                {aktif.slice(0, 3).map((p) => <KartuProgram key={p.id} p={p} h={p.h} href={u('/program/' + p.id)} />)}
              </div>
            </section>
          )}

          <p className="jaminan b-jaminan">
            Hanya bendahara yang bisa mengubah catatan. Setiap perubahan tercatat di{' '}
            <Link href={u('/riwayat')}>riwayat perubahan</Link>.
          </p>
        </div>
      </main>
    </>
  )
}
