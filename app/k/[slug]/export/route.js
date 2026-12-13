import { muatKas } from '@/lib/kas-server'
import { ambilProgram, petaNama } from '@/lib/program'
import { bacaFilter, terapkanFilter, urutan } from '@/lib/query'
import { PIHAK_KAS } from '@/lib/merek'

export const dynamic = 'force-dynamic'

// Cegah "CSV injection": sel yang diawali = + - @ akan dibaca Excel sebagai rumus
const sel = (v) => {
  let s = v === null || v === undefined ? '' : String(v)
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s // angka tidak perlu
  return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

export async function GET(req, { params }) {
  const k = await muatKas(params.slug)
  if (!k) return new Response('Kas tidak ditemukan', { status: 404 })
  if (!k.boleh) return new Response('Kas ini privat. Buka halamannya dan masukkan kode akses dulu.', { status: 403 })
  const { db, info } = k
  const filter = bacaFilter(Object.fromEntries(new URL(req.url).searchParams))

  const baris = []
  for (let dari = 0; dari < 20000; dari += 1000) {
    const { data, error } = await terapkanFilter(urutan(db.from('transaksi').select('*').eq('kas_id', info.id)), filter)
      .range(dari, dari + 999)
    if (error) return new Response('Gagal memuat data', { status: 500 })
    baris.push(...data)
    if (data.length < 1000) break
  }

  const prog = petaNama((await ambilProgram(info.id, db)).data ?? [])
  const kepala = ['Tanggal', 'Jenis', 'Kategori', 'Jumlah (Rp)', 'Dari', 'Untuk', 'Keperluan', 'Program']
  const isi = baris.map((t) =>
    [
      t.tanggal, t.tipe === 'masuk' ? 'Masuk' : 'Keluar', t.kategori,
      t.tipe === 'masuk' ? t.jumlah : -t.jumlah,
      t.dari || PIHAK_KAS, t.ke || PIHAK_KAS, t.alasan,
      prog[t.program_id] ?? '',
    ].map(sel).join(';')
  )

  // BOM + titik-koma agar langsung rapi di Excel versi Indonesia
  const csv = '﻿' + [kepala.join(';'), ...isi].join('\r\n')
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${k.slug}${filter.bulan ? '-' + filter.bulan : ''}-${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
