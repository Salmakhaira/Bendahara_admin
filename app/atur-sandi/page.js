'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import Kepala from '@/app/components/Kepala'

// Halaman tujuan tautan "lupa kata sandi" dari email. Supabase membuka sesi pemulihan dari
// tautan itu, lalu bendahara membuat kata sandi baru di sini.
export default function AturSandi() {
  const [status, setStatus] = useState('memeriksa') // memeriksa | siap | tidak-berlaku | selesai
  const [sandi, setSandi] = useState('')
  const [ulang, setUlang] = useState('')
  const [pesan, setPesan] = useState('')
  const [sibuk, setSibuk] = useState(false)

  useEffect(() => {
    let aktif = true
    const { data } = supabase.auth.onAuthStateChange((event, sesi) => {
      if (!aktif) return
      if (event === 'PASSWORD_RECOVERY' || sesi) setStatus((s) => (s === 'selesai' ? s : 'siap'))
    })
    // Tautan kedaluwarsa / sudah dipakai: Supabase menaruh pesan galat di alamat.
    const galat = /error_description=|error_code=/.test(window.location.hash + window.location.search)
    supabase.auth.getSession().then(({ data: d }) => {
      if (!aktif) return
      if (d.session) setStatus((s) => (s === 'selesai' ? s : 'siap'))
      else if (galat) setStatus('tidak-berlaku')
    })
    // Tanpa sesi setelah beberapa detik: tautan tidak berlaku atau halaman dibuka langsung.
    const t = setTimeout(() => aktif && setStatus((s) => (s === 'memeriksa' ? 'tidak-berlaku' : s)), 4000)
    return () => { aktif = false; clearTimeout(t); data.subscription.unsubscribe() }
  }, [])

  async function simpan(e) {
    e.preventDefault()
    if (sandi.length < 8) return setPesan('Kata sandi minimal 8 karakter.')
    if (sandi !== ulang) return setPesan('Kedua kata sandi tidak sama. Ketik ulang.')
    setSibuk(true); setPesan('')
    const { error } = await supabase.auth.updateUser({ password: sandi })
    setSibuk(false)
    if (error) {
      return setPesan(/different|same/i.test(error.message)
        ? 'Kata sandi baru harus berbeda dari yang lama.'
        : 'Kata sandi belum bisa disimpan. Minta tautan baru lalu coba lagi.')
    }
    setStatus('selesai')
  }

  return (
    <>
      <Kepala mode={false}><span /></Kepala>
      <main className="wrap tengah">
        {status === 'memeriksa' && <div className="panel masuk-kartu"><p>Memeriksa tautan...</p></div>}

        {status === 'tidak-berlaku' && (
          <div className="panel masuk-kartu">
            <h1>Tautan tidak berlaku</h1>
            <p>Tautan ini sudah kedaluwarsa atau sudah pernah dipakai. Minta tautan baru, lalu buka tautan terbaru dari email Anda.</p>
            <p className="jarak"><Link className="btn blok" href="/lupa-sandi">Minta tautan baru</Link></p>
          </div>
        )}

        {status === 'siap' && (
          <form className="panel masuk-kartu" onSubmit={simpan}>
            <h1>Buat kata sandi baru</h1>
            <p className="redup">Pakai kata sandi yang mudah Anda ingat tetapi sulit ditebak orang lain.</p>
            <label className="f">Kata sandi baru <small>minimal 8 karakter</small>
              <input type="password" value={sandi} onChange={(e) => setSandi(e.target.value)} autoComplete="new-password" minLength={8} required />
            </label>
            <label className="f">Ulangi kata sandi baru
              <input type="password" value={ulang} onChange={(e) => setUlang(e.target.value)} autoComplete="new-password" minLength={8} required />
            </label>
            <button className="btn blok" disabled={sibuk}>{sibuk ? 'Menyimpan...' : 'Simpan kata sandi'}</button>
            {pesan && <div className="notif err" role="alert">{pesan}</div>}
          </form>
        )}

        {status === 'selesai' && (
          <div className="panel masuk-kartu">
            <h1>Kata sandi sudah diganti</h1>
            <p>Anda sudah masuk dengan kata sandi baru.</p>
            <p className="jarak"><Link className="btn blok" href="/kas-saya">Buka kas saya</Link></p>
          </div>
        )}
      </main>
    </>
  )
}
