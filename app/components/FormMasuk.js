'use client'
import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// Formulir masuk bendahara (email + kata sandi). Dipakai di /masuk dan di halaman bendahara sebuah kas.
export default function FormMasuk({ judul = 'Masuk bendahara', ket = 'Untuk mencatat dan mengelola kas organisasi Anda.' }) {
  const [pesan, setPesan] = useState('')
  const [sibuk, setSibuk] = useState(false)

  async function masuk(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    setSibuk(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get('email')).trim(), password: String(f.get('password')),
    })
    setSibuk(false)
    if (!error) return setPesan('')
    setPesan(/confirm/i.test(error.message)
      ? 'Email ini belum dikonfirmasi. Buka email dari Kasflow lalu ketuk tautan konfirmasinya.'
      : 'Email atau kata sandi salah. Periksa lagi lalu coba masuk kembali.')
  }

  return (
    <form className="panel masuk-kartu" onSubmit={masuk}>
      <h1>{judul}</h1>
      <p className="redup">{ket}</p>
      <label className="f">Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="f">Kata sandi
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="btn blok" disabled={sibuk}>{sibuk ? 'Memeriksa...' : 'Masuk'}</button>
      {pesan && <div className="notif err" role="alert">{pesan}</div>}
      <p className="redup jarak"><small><Link href="/lupa-sandi">Lupa kata sandi?</Link></small></p>
      <p className="redup"><small>Belum punya akun? <Link href="/daftar">Buat kas gratis</Link></small></p>
    </form>
  )
}
