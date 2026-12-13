'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { alamatKas } from '@/lib/alamat'
import Kepala from '@/app/components/Kepala'
import FormMasuk from '@/app/components/FormMasuk'
import { SesiContext } from './Sesi'

// Gerbang untuk semua halaman /k/<slug>/bendahara/*:
// masuk -> terima undangan (jika ada) -> pastikan akun ini pengurus kas ini -> tampilkan halaman + menu bendahara
export default function BendaharaLayout({ children }) {
  const { slug } = useParams()
  const u = useCallback((p) => alamatKas(slug, p), [slug])
  const [sesi, setSesi] = useState(undefined) // undefined = memuat, null = belum masuk
  const [akses, setAkses] = useState(undefined) // undefined = memeriksa; { kas, peran } atau { tolak: '...' }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesi(data.session ?? null))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSesi(s ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const muatUlangKas = useCallback(async () => {
    const { data: info } = await supabase.rpc('info_kas', { p_slug: slug })
    const ringkas = Array.isArray(info) ? info[0] : info
    if (!ringkas) return setAkses({ tolak: 'tidak-ada' })
    const [{ data: kas }, { data: saya }] = await Promise.all([
      supabase.from('kas').select('*').eq('id', ringkas.id).maybeSingle(),
      supabase.from('pengurus_kas').select('peran').eq('kas_id', ringkas.id).eq('user_id', (await supabase.auth.getUser()).data.user?.id).maybeSingle(),
    ])
    setAkses(saya && kas ? { kas, peran: saya.peran } : { tolak: 'bukan-pengurus', nama: ringkas.nama_kas })
  }, [slug])

  useEffect(() => {
    if (!sesi) return setAkses(undefined)
    setAkses(undefined)
    // undangan untuk email ini langsung diterima, lalu periksa hak akses
    supabase.rpc('terima_undangan').then(() => muatUlangKas())
  }, [sesi, muatUlangKas])

  if (sesi === undefined || (sesi && akses === undefined)) {
    return <><Kepala slug={slug} mode={false}><Link href={u('/')}>Halaman anggota</Link></Kepala><main className="wrap sempit"><p>Memuat...</p></main></>
  }

  if (!sesi) return (
    <>
      <Kepala slug={slug} mode={false}><Link href={u('/')}>Kembali ke halaman anggota</Link></Kepala>
      <main className="wrap tengah"><FormMasuk ket="Halaman ini khusus untuk pengurus kas ini." /></main>
    </>
  )

  if (akses.tolak) return (
    <>
      <Kepala slug={slug} mode={false}><Link href="/kas-saya">Kas saya</Link></Kepala>
      <main className="wrap tengah">
        <div className="panel masuk-kartu">
          <h1>{akses.tolak === 'tidak-ada' ? 'Kas tidak ditemukan' : 'Akun ini bukan pengurus kas ini'}</h1>
          <div className="notif err" role="alert">
            {akses.tolak === 'tidak-ada'
              ? 'Periksa lagi alamatnya.'
              : <>Akun <b>{sesi.user.email}</b> belum menjadi pengurus <b>{akses.nama}</b>. Minta pemilik kas mengundang email ini dari menu Kelola &gt; Pengurus.</>}
          </div>
          <Link className="btn blok" href="/kas-saya">Lihat kas saya</Link>
          <button className="btn garis blok" onClick={() => supabase.auth.signOut()}>Keluar akun</button>
        </div>
      </main>
    </>
  )

  return (
    <SesiContext.Provider value={{ email: sesi.user.email, kas: akses.kas, peran: akses.peran, u, muatUlangKas }}>
      <Kepala slug={slug} mode="admin" nama={akses.kas.nama_kas}>
        <Link href={u('/')} className="hide-sempit">Lihat sebagai anggota</Link>
        <button className="btn kecil terang" onClick={() => supabase.auth.signOut()}>Keluar</button>
      </Kepala>
      {children}
    </SesiContext.Provider>
  )
}
