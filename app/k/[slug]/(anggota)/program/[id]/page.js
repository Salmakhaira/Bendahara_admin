import Link from 'next/link'
import { notFound } from 'next/navigation'
import { kasHalaman, muatKas } from '@/lib/kas-server'
import { rp } from '@/lib/format'
import { urutan } from '@/lib/query'
import { ambilTrxProgram, hitungProgram, penyumbang } from '@/lib/program'
import { adaInfoBayar } from '@/lib/pengaturan'
import { pesanAjakan } from '@/lib/wa'
import Kartu from '@/app/components/Kartu'
import InfoBayar from '@/app/components/InfoBayar'
import BagikanWa from '@/app/components/BagikanWa'

export const dynamic = 'force-dynamic'

const TAMPIL = 50 // catatan terbaru yang ditampilkan; angka ringkasan tetap dari semua catatan

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function generateMetadata({ params }) {
  if (!UUID.test(params.id)) return { title: 'Program' }
  const k = await muatKas(params.slug)
  if (!k?.boleh) return { title: 'Program' }
  const { data } = await k.db.from('program').select('nama').eq('id', params.id).eq('kas_id', k.info.id).maybeSingle()
  return { title: data?.nama ?? 'Program' }
}

export default async function DetailProgram({ params }) {
  if (!UUID.test(params.id)) notFound()
  const { kas, db, u } = await kasHalaman(params.slug)
  const { data: p, error } = await db.from('program').select('*').eq('id', params.id).eq('kas_id', kas.id).maybeSingle()
  if (error || !p) notFound()
  const [trx, semua] = await Promise.all([
    urutan(db.from('transaksi').select('*').eq('kas_id', kas.id).eq('program_id', p.id)).limit(TAMPIL),
    ambilTrxProgram(kas.id, p.id, db),
  ])
  const baris = trx.data ?? []
  const seluruh = semua.data ?? baris
  const h = hitungProgram(p, seluruh)
  const donatur = penyumbang(seluruh.filter((t) => t.tipe === 'masuk'))
  const png = kas
  const info = adaInfoBayar(png) && png.no_rekening ? `Transfer ke ${png.bank ?? 'rekening'} ${png.no_rekening}${png.atas_nama ? ' a.n. ' + png.atas_nama : ''}` : ''

  return (
    <>
      <main className="wrap">
        <p><Link href={u('/program')}>‹ Semua program</Link></p>
        <div className="tata">
          <aside className="samping">
            <section className="panel">
              <h1>{p.nama}</h1>
              {p.status === 'selesai' && <span className="chip lunas">Program selesai</span>}
              {p.deskripsi && <p className="teks-bebas">{p.deskripsi}</p>}
              {h.persen !== null && (
                <div className="batang iuran" role="img" aria-label={`Terkumpul ${h.persen} persen dari target`}>
                  <span className="sisa" style={{ width: h.persen + '%' }} />
                </div>
              )}
              <dl className="angka-program tegak">
                <div><dt>Terkumpul</dt><dd className="m">{rp(h.terkumpul)}</dd></div>
                {h.target && <div><dt>Target</dt><dd>{rp(h.target)} ({h.persen}%)</dd></div>}
                <div><dt>Disalurkan</dt><dd className="k">{rp(h.disalurkan)}</dd></div>
                <div><dt>Sisa dana program</dt><dd>{rp(Math.max(h.sisa, 0))}</dd></div>
                {h.sisa < 0 && (
                  <p className="petunjuk awas">
                    Penyaluran lebih besar dari dana terkumpul. Kekurangan {rp(-h.sisa)} ditutup dari kas umum.
                  </p>
                )}
                <div><dt>Jumlah penyumbang</dt><dd>{h.penyumbang} orang</dd></div>
              </dl>
            </section>
            {p.status === 'aktif' && (
              <BagikanWa kelas="btn garis blok" label="Ajak berdonasi lewat WhatsApp" teks={pesanAjakan({ namaKas: png?.nama_kas, program: p, h, info })} />
            )}
          </aside>

          <div className="utama tumpuk">
            {p.status === 'aktif' && <InfoBayar p={png} />}
            {donatur.length > 0 && (
              <section className="panel" aria-label="Penyumbang">
                <h2>Terima kasih kepada</h2>
                <ul className="donatur">
                  {donatur.map((d) => <li key={d.nama}><span>{d.nama}</span><b>{rp(d.total)}</b></li>)}
                </ul>
              </section>
            )}
            <section aria-label="Catatan program">
              <h2>Catatan program</h2>
              {baris.length > 0 && <div className="buku jarak">{baris.map((t) => <Kartu key={t.id} t={t} />)}</div>}
              {h.jumlahCatatan > baris.length && (
                <p className="hitung jarak">
                  Menampilkan {baris.length} catatan terbaru dari {h.jumlahCatatan}. Semua catatan ada di{' '}
                  <Link href={u('/catatan')}>Catatan</Link> dan <Link href={u('/laporan')}>Laporan</Link>.
                </p>
              )}
              {baris.length === 0 && <p className="kosong jarak">Belum ada catatan untuk program ini.</p>}
            </section>
          </div>
        </div>
      </main>
    </>
  )
}
