'use client'
import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import Kepala from '@/app/components/Kepala'

// Minta tautan atur ulang kata sandi lewat email.
// Pesan hasilnya sama untuk email terdaftar maupun tidak, supaya orang lain tidak bisa
// memeriksa email siapa saja yang punya akun.
export default function LupaSandi() {
  const [email, setEmail] = useState('')
  const [terkirim, setTerkirim] = useState(false)
  const [pesan, setPesan] = useState('')
  const [sibuk, setSibuk] = useState(false)

  async function kirim(e) {
    e.preventDefault()
    setSibuk(true); setPesan('')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: window.location.origin + '/atur-sandi',
    })
    setSibuk(false)
    if (error && /rate|too many|security purposes/i.test(error.message)) {
      return setPesan('Terlalu banyak permintaan. Tunggu beberapa menit lalu coba lagi.')
    }
    setTerkirim(true)
  }

  return (
    <>
      <Kepala mode={false}><Link href="/masuk" className="btn kecil terang">Masuk</Link></Kepala>
      <main className="wrap tengah">
        {terkirim ? (
          <div className="panel masuk-kartu">
            <h1>Cek email Anda</h1>
            <p>Jika <b>{email}</b> terdaftar, kami sudah mengirim tautan untuk membuat kata sandi baru. Ketuk tautan itu dari perangkat ini.</p>
            <p className="redup"><small>Tidak ada di kotak masuk? Periksa folder Spam atau Promosi. Tautan hanya berlaku sebentar.</small></p>
            <p className="jarak"><Link href="/masuk">Kembali ke halaman masuk</Link></p>
          </div>
        ) : (
          <form className="panel masuk-kartu" onSubmit={kirim}>
            <h1>Lupa kata sandi</h1>
            <p className="redup">Masukkan email akun bendahara Anda. Kami kirim tautan untuk membuat kata sandi baru.</p>
            <label className="f">Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
            </label>
            <button className="btn blok" disabled={sibuk}>{sibuk ? 'Mengirim...' : 'Kirim tautan'}</button>
            {pesan && <div className="notif err" role="alert">{pesan}</div>}
            <p className="redup jarak"><small>Ingat kata sandinya? <Link href="/masuk">Masuk</Link></small></p>
          </form>
        )}
      </main>
    </>
  )
}
