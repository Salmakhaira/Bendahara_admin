'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { tgl } from '@/lib/format'
import { linkWa } from '@/lib/wa'
import { useSesi } from '../Sesi'

const PERAN = { pemilik: 'Pemilik', bendahara: 'Bendahara' }

// Daftar pengurus kas + undangan. Hanya pemilik yang bisa mengundang dan mengeluarkan.
export default function PengurusAdmin() {
  const { kas, u, email: emailSaya, peran } = useSesi()
  const pemilik = peran === 'pemilik'
  const [daftar, setDaftar] = useState([])
  const [undangan, setUndangan] = useState([])
  const [email, setEmail] = useState('')
  const [peranBaru, setPeranBaru] = useState('bendahara')
  const [pesan, setPesan] = useState(null)
  const [sibuk, setSibuk] = useState(false)
  const info = (jenis, teks) => setPesan({ jenis, teks })

  const muat = useCallback(async () => {
    const [p, un] = await Promise.all([
      supabase.rpc('daftar_pengurus', { p_kas: kas.id }),
      supabase.from('undangan').select('*').eq('kas_id', kas.id).order('dibuat_pada', { ascending: false }),
    ])
    if (p.error) return info('err', 'Daftar pengurus belum bisa dimuat: ' + p.error.message)
    setDaftar(p.data ?? [])
    setUndangan(un.data ?? [])
  }, [kas.id])
  useEffect(() => { muat() }, [muat])

  const tautanDaftar = (e) => `${window.location.origin}/daftar?email=${encodeURIComponent(e)}`
  const pesanUndangan = (e) =>
    `Halo, saya mengundang Anda menjadi pengurus *${kas.nama_kas}* di Kasflow.\n\n` +
    `Buat akun dengan email ${e} di tautan ini, lalu Anda langsung bisa ikut mencatat:\n${tautanDaftar(e)}\n\n` +
    `Sudah punya akun Kasflow? Cukup masuk dengan email tersebut.`

  async function undang(e) {
    e.preventDefault()
    const surel = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(surel)) return info('err', 'Alamat email belum benar.')
    if (daftar.some((d) => d.email?.toLowerCase() === surel)) return info('err', 'Email itu sudah menjadi pengurus.')
    setSibuk(true)
    const { error } = await supabase.rpc('undang_pengurus', { p_kas: kas.id, p_email: surel, p_peran: peranBaru })
    setSibuk(false)
    if (error) return info('err', 'Gagal mengundang: ' + error.message)
    setEmail('')
    info('ok', `Undangan untuk ${surel} dibuat. Kirim tautannya lewat WhatsApp dari daftar di bawah.`)
    muat()
  }

  async function batalkan(un) {
    const { error } = await supabase.from('undangan').delete().eq('id', un.id)
    if (error) return info('err', 'Gagal membatalkan: ' + error.message)
    info('ok', `Undangan untuk ${un.email} dibatalkan.`); muat()
  }

  async function keluarkan(p) {
    if (!window.confirm(`Keluarkan ${p.email} dari pengurus ${kas.nama_kas}? Ia tidak bisa mencatat lagi, tetapi catatan yang sudah dibuatnya tetap ada.`)) return
    const { data, error } = await supabase.from('pengurus_kas').delete().eq('kas_id', kas.id).eq('user_id', p.user_id).select()
    if (error || !data?.length) return info('err', 'Gagal mengeluarkan' + (error ? ': ' + error.message : '.'))
    info('ok', `${p.email} tidak lagi menjadi pengurus.`); muat()
  }

  return (
    <main className="wrap sempit">
      <div className="alat"><h1>Pengurus</h1><Link className="btn kecil garis" href={u('/bendahara/kelola')}>‹ Kelola</Link></div>
      <p className="pengantar">Pengurus bisa mencatat transaksi, mengelola program dan anggota, serta mengubah pengaturan. Hanya pemilik yang bisa mengundang dan mengeluarkan pengurus.</p>
      {pesan && <div className={'notif ' + pesan.jenis} role={pesan.jenis === 'err' ? 'alert' : 'status'}>{pesan.teks}</div>}

      <div className="tumpuk">
        <section aria-label="Daftar pengurus">
          <div className="buku">
            {daftar.map((p) => (
              <div key={p.user_id} className="ang tetap">
                <div className="ang-nama"><strong>{p.email}{p.email === emailSaya ? ' (Anda)' : ''}</strong><small>Sejak {tgl(String(p.dibuat_pada).slice(0, 10))}</small></div>
                <span className="ang-status"><span className={'chip ' + (p.peran === 'pemilik' ? 'lunas' : 'sebagian')}>{PERAN[p.peran]}</span></span>
                {pemilik && p.email !== emailSaya && <button type="button" className="btn kecil bahaya" onClick={() => keluarkan(p)}>Keluarkan</button>}
              </div>
            ))}
          </div>
        </section>

        {pemilik && (
          <form className="panel form" onSubmit={undang}>
            <h2>Undang pengurus</h2>
            <label className="f">Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@contoh.com" autoComplete="off" />
            </label>
            <fieldset className="segmen">
              <legend>Peran</legend>
              <label className={peranBaru === 'bendahara' ? 'pilih masuk' : 'pilih'}>
                <input type="radio" name="peran" checked={peranBaru === 'bendahara'} onChange={() => setPeranBaru('bendahara')} />Bendahara
              </label>
              <label className={peranBaru === 'pemilik' ? 'pilih masuk' : 'pilih'}>
                <input type="radio" name="peran" checked={peranBaru === 'pemilik'} onChange={() => setPeranBaru('pemilik')} />Pemilik
              </label>
            </fieldset>
            <button className="btn" disabled={sibuk}>{sibuk ? 'Mengundang...' : 'Buat undangan'}</button>
          </form>
        )}

        {undangan.length > 0 && (
          <section aria-label="Undangan belum diterima">
            <h2 className="sub">Menunggu diterima</h2>
            <div className="buku jarak">
              {undangan.map((un) => (
                <div key={un.id} className="ang tetap">
                  <div className="ang-nama"><strong>{un.email}</strong><small>{PERAN[un.peran]} · diundang {tgl(String(un.dibuat_pada).slice(0, 10))}</small></div>
                  <a className="btn kecil garis" href={typeof window !== 'undefined' ? linkWa(pesanUndangan(un.email)) : '#'} target="_blank" rel="noreferrer">Kirim lewat WhatsApp</a>
                  {pemilik && <button type="button" className="btn kecil bahaya" onClick={() => batalkan(un)}>Batalkan</button>}
                </div>
              ))}
            </div>
            <p className="redup jarak"><small>Undangan diterima otomatis saat orang itu masuk dengan email yang sama (setelah emailnya dikonfirmasi).</small></p>
          </section>
        )}
      </div>
    </main>
  )
}
