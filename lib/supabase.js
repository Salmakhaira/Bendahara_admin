import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!url || !key) {
  throw new Error(
    'NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi. Salin .env.example menjadi .env.local lalu isi nilainya.'
  )
}

export const supabase = createClient(url, key, {
  // di server (halaman anggota) tidak perlu menyimpan sesi login
  auth: { persistSession: typeof window !== 'undefined' },
})

// Klien server untuk kas privat: kode akses dikirim lewat header dan diperiksa oleh RLS di database.
export const klienDenganKode = (kode) =>
  createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { 'x-kode-akses': kode } },
  })

export const buktiUrl = (p) => supabase.storage.from('bukti').getPublicUrl(p).data.publicUrl
