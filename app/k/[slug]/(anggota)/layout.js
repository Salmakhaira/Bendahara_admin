import { cookies } from 'next/headers'
import { muatKas, kasHalaman } from '@/lib/kas-server'
import { APLIKASI } from '@/lib/merek'
import Kepala from '@/app/components/Kepala'
import Gerbang from '@/app/components/Gerbang'

export async function generateMetadata({ params }) {
  const k = await muatKas(params.slug)
  const nama = k?.info.nama_kas ?? APLIKASI
  return {
    title: { default: nama, template: `%s — ${nama}` },
    manifest: `/k/${params.slug}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: nama, statusBarStyle: 'default' },
  }
}

// Semua halaman anggota sebuah kas. Kas privat meminta kode akses dulu.
export default async function LayoutAnggota({ params, children }) {
  const k = await kasHalaman(params.slug)
  return (
    <>
      {/* Kas privat sebelum kode dimasukkan: tanpa menu, karena isinya belum boleh dibuka. */}
      <Kepala slug={k.slug} nama={k.info.nama_kas} mode={k.boleh ? 'anggota' : false} />
      {k.boleh ? children : <Gerbang slug={k.slug} nama={k.info.nama_kas} salah={cookies().get('kf_kode_salah')?.value === '1'} />}
    </>
  )
}
