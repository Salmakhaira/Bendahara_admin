'use client'
import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { POLA_SLUG, alamatKas, saranSlug } from '@/lib/alamat'
import Kepala from '@/app/components/Kepala'
import FormMasuk from '@/app/components/FormMasuk'

const PERAN = { pemilik: 'Pemilik', bendahara: 'Bendahara' }

export default function Halaman() {
  return <Suspense fallback={null}><KasSaya /></Suspense>
}

// Daftar kas milik akun ini + membuat kas baru.
function KasSaya() {
  const router = useRouter()
  const sp = useSearchParams()
  const [sesi, setSesi] = useState(undefined)
  const [daftar, setDaftar] = useState(null)
  const [nama, setNama] = useState('')
  const [slug, setSlug] = useState('')
  const [slugDiubah, setSlugDiubah] = useState(false)
  const [pesan, setPesan] = useState(null)
  const [sibuk, setSibuk] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesi(data.session ?? null))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSesi(s ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const muat = useCallback(async (uid) => {
    await supabase.rpc('terima_undangan')
    const { data: peran } = await supabase.from('pengurus_kas').select('kas_id, peran').eq('user_id', uid)
    const ids = (peran ?? []).map((p) => p.kas_id)
    const { data: kas } = ids.length ? await supabase.from('kas').select('id, slug, nama_kas, privat').in('id', ids) : { data: [] }
    const petaPeran = Object.fromEntries((peran ?? []).map((p) => [p.kas_id, p.peran]))
    setDaftar((kas ?? []).map((k) => ({ ...k, peran: petaPeran[k.id] })).sort((a, b) => a.nama_kas.localeCompare(b.nama_kas, 'id')))
  }, [])

  useEffect(() => { if (sesi) muat(sesi.user.id) }, [sesi, muat])

  const ubahNama = (v) => { setNama(v); if (!slugDiubah) setSlug(saranSlug(v)) }

  async function buat(e) {
    e.preventDefault()
    const s = slug.trim().toLowerCase()
    if (!nama.trim()) return setPesan({ jenis: 'err', teks: 'Nama kas belum diisi.' })
    if (!POLA_SLUG.test(s)) return setPesan({ jenis: 'err', teks: 'Alamat 3–40 karakter: huruf kecil, angka, dan tanda strip, tidak diawali atau diakhiri strip.' })
    setSibuk(true); setPesan(null)
    const { error } = await supabase.rpc('buat_kas', { p_slug: s, p_nama: nama.trim() })
    setSibuk(false)
    if (error) return setPesan({ jenis: 'err', teks: error.message.replace(/^.*?: /, '') })
    router.push(alamatKas(s, '/bendahara'))
  }

  if (sesi === undefined) return <><Kepala mode={false}><span /></Kepala><main className="wrap sempit"><p>Memuat...</p></main></>
  if (!sesi) return <><Kepala mode={false}><span /></Kepala><main className="wrap tengah"><FormMasuk /></main></>

  return (
    <>
      <Kepala mode={false}>
        <button className="btn kecil terang" onClick={() => supabase.auth.signOut()}>Keluar</button>
      </Kepala>
      <main className="wrap sempit">
        <h1>Kas saya</h1>
        <p className="redup">Masuk sebagai {sesi.user.email}</p>
        {sp.get('baru') && <div className="notif ok" role="status">Akun Anda sudah jadi. Sekarang buat kas pertama.</div>}

        <div className="tumpuk">
          {daftar === null ? <p>Memuat...</p> : daftar.length > 0 && (
            <section aria-label="Kas yang Anda kelola">
              <div className="buku">
                {daftar.map((k) => (
                  <Link key={k.id} href={alamatKas(k.slug, '/bendahara')} className="lap-baris">
                    <span className="lap-judul"><strong>{k.nama_kas}</strong><small>/k/{k.slug} · {PERAN[k.peran]}{k.privat ? ' · privat' : ''}</small></span>
                    <span className="panah" aria-hidden="true">›</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <form className="panel form" onSubmit={buat}>
            <h2>{daftar?.length ? 'Buat kas lain' : 'Buat kas pertama'}</h2>
            <label className="f">Nama kas
              <input value={nama} onChange={(e) => ubahNama(e.target.value)} placeholder="Kas Masjid Al-Ikhlas" maxLength={80} required />
            </label>
            <label className="f">Alamat kas <small>bisa diubah</small>
              <span className="isian-alamat"><span className="redup">/k/</span>
                <input value={slug} onChange={(e) => { setSlug(e.target.value.toLowerCase()); setSlugDiubah(true) }} placeholder="kas-masjid-al-ikhlas" maxLength={40} required autoCapitalize="none" spellCheck={false} />
              </span>
            </label>
            <button className="btn" disabled={sibuk}>{sibuk ? 'Membuat...' : 'Buat kas'}</button>
            {pesan && <div className={'notif ' + pesan.jenis} role="alert">{pesan.teks}</div>}
          </form>
        </div>
      </main>
    </>
  )
}
