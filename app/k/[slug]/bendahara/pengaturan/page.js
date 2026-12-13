'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { ambilKas } from '@/lib/pengaturan'
import { NAMA_KAS_BAWAAN } from '@/lib/merek'
import SalinTombol from '@/app/components/SalinTombol'
import { useSesi } from '../Sesi'

const AWAL = { nama_kas: NAMA_KAS_BAWAAN, bank: '', no_rekening: '', atas_nama: '', info: '', pengurus: '' }

export default function PengaturanAdmin() {
  const { kas, u, muatUlangKas } = useSesi()
  const [f, setF] = useState(AWAL)
  const [privat, setPrivat] = useState(!!kas.privat)
  const [adaKode, setAdaKode] = useState(false)
  const [kodeBaru, setKodeBaru] = useState('')
  const [pesan, setPesan] = useState(null)
  const [pesanPrivat, setPesanPrivat] = useState(null)
  const [sibuk, setSibuk] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    ambilKas(kas.id).then(({ data, error }) => {
      if (error) return setPesan({ jenis: 'err', teks: 'Pengaturan belum bisa dimuat. Coba muat ulang halaman.' })
      if (data) {
        setF({ ...AWAL, ...Object.fromEntries(Object.keys(AWAL).map((k) => [k, data[k] ?? ''])) })
        setPrivat(!!data.privat)
      }
    })
    supabase.rpc('punya_kode_akses', { p_kas: kas.id }).then(({ data }) => setAdaKode(data === true))
  }, [kas.id])

  async function simpan(e) {
    e.preventDefault()
    setSibuk(true)
    const v = (s) => (String(s).trim() || null)
    const { error } = await supabase.from('kas').update({
      nama_kas: v(f.nama_kas) ?? NAMA_KAS_BAWAAN, bank: v(f.bank), no_rekening: v(f.no_rekening), atas_nama: v(f.atas_nama),
      info: v(f.info), pengurus: v(f.pengurus),
    }).eq('id', kas.id)
    setSibuk(false)
    if (error) return setPesan({ jenis: 'err', teks: 'Gagal menyimpan: ' + error.message })
    setPesan({ jenis: 'ok', teks: 'Pengaturan disimpan. Anggota akan melihatnya di halaman Info.' })
    muatUlangKas()
  }

  async function buatKode() {
    if (adaKode && !window.confirm('Buat kode akses baru? Kode lama langsung tidak berlaku, jadi anggota perlu memasukkan kode baru.')) return
    const { data, error } = await supabase.rpc('atur_kode_akses', { p_kas: kas.id })
    if (error) return setPesanPrivat({ jenis: 'err', teks: 'Gagal membuat kode: ' + error.message })
    setKodeBaru(data); setAdaKode(true)
    setPesanPrivat({ jenis: 'ok', teks: 'Kode akses baru dibuat. Catat atau bagikan sekarang: kode ini hanya ditampilkan sekali.' })
  }

  async function ubahPrivat(nilai) {
    if (nilai && !adaKode) {
      const { data, error } = await supabase.rpc('atur_kode_akses', { p_kas: kas.id })
      if (error) return setPesanPrivat({ jenis: 'err', teks: 'Gagal membuat kode: ' + error.message })
      setKodeBaru(data); setAdaKode(true)
    }
    const { error } = await supabase.from('kas').update({ privat: nilai }).eq('id', kas.id)
    if (error) return setPesanPrivat({ jenis: 'err', teks: 'Gagal mengubah: ' + error.message })
    setPrivat(nilai)
    setPesanPrivat({ jenis: 'ok', teks: nilai ? 'Kas sekarang privat. Hanya pengurus dan pemegang kode akses yang bisa melihatnya.' : 'Kas sekarang terbuka untuk siapa pun yang punya tautannya.' })
    muatUlangKas()
  }

  const alamat = typeof window !== 'undefined' ? window.location.origin + u('/') : u('/')

  return (
    <main className="wrap sempit">
      <div className="alat"><h1>Pengaturan</h1><Link className="btn kecil garis" href={u('/bendahara/kelola')}>‹ Kelola</Link></div>
      <div className="tumpuk">
        <form className="panel form" onSubmit={simpan}>
          <h2>Kas dan rekening</h2>
          <label className="f">Nama kas<input value={f.nama_kas} onChange={set('nama_kas')} maxLength={80} /></label>
          <div className="grid2">
            <label className="f">Bank / e-wallet<input value={f.bank} onChange={set('bank')} placeholder="BCA, DANA, ..." /></label>
            <label className="f">Nomor rekening<input inputMode="numeric" value={f.no_rekening} onChange={set('no_rekening')} /></label>
          </div>
          <label className="f">Atas nama<input value={f.atas_nama} onChange={set('atas_nama')} /></label>
          <label className="f">Info pembayaran tambahan<textarea rows={3} value={f.info} onChange={set('info')} placeholder="Contoh: iuran Rp 20.000 per bulan, atau sumbangan sukarela" /></label>
          <label className="f">Pengurus <small>boleh kosong</small><textarea rows={3} value={f.pengurus} onChange={set('pengurus')} placeholder="Ketua: ...&#10;Bendahara: ..." /></label>
          <div className="form-aksi"><button className="btn" disabled={sibuk}>{sibuk ? 'Menyimpan...' : 'Simpan'}</button></div>
          {pesan && <div className={'notif ' + pesan.jenis} role={pesan.jenis === 'err' ? 'alert' : 'status'}>{pesan.teks}</div>}
        </form>

        <section className="panel">
          <h2>Alamat kas</h2>
          <p className="redup">Bagikan alamat ini ke anggota.</p>
          <div className="rekening"><div><strong className="alamat-kas">{alamat}</strong></div><SalinTombol teks={alamat} label="Salin alamat" /></div>
        </section>

        <section className="panel">
          <h2>Siapa yang bisa melihat kas ini</h2>
          <fieldset className="segmen">
            <legend className="sr">Visibilitas kas</legend>
            <label className={!privat ? 'pilih masuk' : 'pilih'}>
              <input type="radio" name="privat" checked={!privat} onChange={() => ubahPrivat(false)} />
              Terbuka
            </label>
            <label className={privat ? 'pilih keluar' : 'pilih'}>
              <input type="radio" name="privat" checked={privat} onChange={() => ubahPrivat(true)} />
              Privat
            </label>
          </fieldset>
          <p className="redup">
            {privat
              ? 'Anggota perlu memasukkan kode akses satu kali di perangkatnya. Pengurus selalu bisa melihat dari menu bendahara.'
              : 'Siapa pun yang memegang alamat kas bisa melihat saldo dan catatan. Kas tetap tidak muncul di Google.'}
          </p>
          {privat && (
            <div className="tumpuk">
              {kodeBaru ? (
                <div className="rekening"><div><small>Kode akses</small><strong>{kodeBaru}</strong></div><SalinTombol teks={kodeBaru} label="Salin kode" /></div>
              ) : (
                <p className="redup">{adaKode ? 'Kode akses sudah dibuat. Demi keamanan, kode lama tidak bisa ditampilkan lagi.' : 'Belum ada kode akses.'}</p>
              )}
              <button type="button" className="btn garis" onClick={buatKode}>{adaKode ? 'Buat kode baru' : 'Buat kode akses'}</button>
            </div>
          )}
          {pesanPrivat && <div className={'notif ' + pesanPrivat.jenis} role={pesanPrivat.jenis === 'err' ? 'alert' : 'status'}>{pesanPrivat.teks}</div>}
        </section>
      </div>
    </main>
  )
}
