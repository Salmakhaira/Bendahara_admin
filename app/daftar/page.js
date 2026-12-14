'use client'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Kepala from '@/app/components/Kepala'

export default function Halaman() {
  return <Suspense fallback={null}><Daftar /></Suspense>
}

// Pendaftaran bendahara: buat akun (email + kata sandi). Kas dibuat sesudahnya di /kas-saya.
function Daftar() {
  const router = useRouter()
  const sp = useSearchParams()
  const [email, setEmail] = useState(sp.get('email') ?? '')
  const [sandi, setSandi] = useState('')
  const [pesan, setPesan] = useState(null)
  const [sibuk, setSibuk] = useState(false)
  const [cekEmail, setCekEmail] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => data.session && router.replace('/kas-saya'))
  }, [router])

  async function daftar(e) {
    e.preventDefault()
    const surel = email.trim().toLowerCase()
    if (sandi.length < 8) return setPesan({ jenis: 'err', teks: 'Kata sandi minimal 8 karakter.' })
    setSibuk(true); setPesan(null)
    const { data, error } = await supabase.auth.signUp({
      email: surel, password: sandi,
      options: { emailRedirectTo: window.location.origin + '/kas-saya' },
    })
    setSibuk(false)
    if (error) {
      return setPesan({ jenis: 'err', teks: /registered|exists/i.test(error.message)
        ? 'Email ini sudah terdaftar. Silakan masuk.'
        : /signups? not allowed|disabled/i.test(error.message)
          ? 'Pendaftaran sedang ditutup. Hubungi pengelola Kasflow.'
          : 'Pendaftaran gagal: ' + error.message })
    }
    if (data.session) return router.replace('/kas-saya?baru=1')
    setCekEmail(true)
  }

  return (
    <>
      <Kepala mode={false}><Link href="/masuk" className="btn kecil terang">Masuk</Link></Kepala>
      <main className="wrap tengah">
        {cekEmail ? (
          <div className="panel masuk-kartu">
            <h1>Cek email Anda</h1>
            <p>Kami mengirim tautan konfirmasi ke <b>{email}</b>. Ketuk tautan itu, lalu Anda bisa langsung membuat kas.</p>
            <p className="redup"><small>Tidak ada di kotak masuk? Periksa folder Spam atau Promosi.</small></p>
          </div>
        ) : (
          <form className="panel masuk-kartu" onSubmit={daftar}>
            <h1>Buat kas gratis</h1>
            <p className="redup">Untuk bendahara. Anggota tidak perlu mendaftar: mereka cukup membuka alamat kas Anda.</p>
            <label className="f">Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
            </label>
            <label className="f">Kata sandi <small>minimal 8 karakter</small>
              <input type="password" value={sandi} onChange={(e) => setSandi(e.target.value)} autoComplete="new-password" minLength={8} required />
            </label>
            <button className="btn blok" disabled={sibuk}>{sibuk ? 'Mendaftarkan...' : 'Daftar'}</button>
            {pesan && <div className={'notif ' + pesan.jenis} role="alert">{pesan.teks}</div>}
            <p className="redup jarak"><small>Dengan mendaftar, Anda menyetujui <Link href="/syarat">Syarat Penggunaan</Link> dan <Link href="/privasi">Kebijakan Privasi</Link>.</small></p>
            <p className="redup"><small>Sudah punya akun? <Link href="/masuk">Masuk</Link></small></p>
          </form>
        )}
      </main>
    </>
  )
}
