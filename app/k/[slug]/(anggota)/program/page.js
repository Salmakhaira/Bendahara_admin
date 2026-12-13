import Link from 'next/link'
import { ambilProgram, ambilTrxProgram, hitungProgram } from '@/lib/program'
import { kasHalaman } from '@/lib/kas-server'
import KartuProgram from '@/app/components/KartuProgram'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Program' }

export default async function Program({ params }) {
  const { kas, db, u } = await kasHalaman(params.slug)
  const [pr, trx] = await Promise.all([ambilProgram(kas.id, db), ambilTrxProgram(kas.id, null, db)])
  const daftar = pr.error ? [] : (pr.data ?? []).map((p) => ({ ...p, h: hitungProgram(p, trx.data ?? []) }))
  const aktif = daftar.filter((p) => p.status === 'aktif')
  const selesai = daftar.filter((p) => p.status === 'selesai')

  return (
    <>
      <main className="wrap sempit">
        <h1>Program</h1>
        <p className="pengantar">
          Program adalah tujuan pengumpulan dana, misalnya kegiatan, santunan, atau pembangunan.
          Di sini terlihat berapa yang terkumpul dan ke mana uangnya disalurkan.
        </p>
        {pr.error && <div className="notif err" role="alert">Program belum bisa dimuat. Bendahara perlu menjalankan schema.sql terbaru.</div>}
        {!pr.error && daftar.length === 0 && <p className="kosong">Belum ada program.</p>}

        {aktif.length > 0 && (
          <section className="tumpuk" aria-label="Program berjalan">
            <h2 className="sub">Sedang berjalan</h2>
            {aktif.map((p) => <KartuProgram key={p.id} p={p} h={p.h} href={u('/program/' + p.id)} />)}
          </section>
        )}
        {selesai.length > 0 && (
          <section className="tumpuk" aria-label="Program selesai">
            <h2 className="sub">Sudah selesai</h2>
            {selesai.map((p) => <KartuProgram key={p.id} p={p} h={p.h} href={u('/program/' + p.id)} />)}
          </section>
        )}
        <p className="jarak"><Link href={u('/info')}>Cara berdonasi</Link></p>
      </main>
    </>
  )
}
