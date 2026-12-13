'use client'
import { createContext, useContext } from 'react'

// Sesi bendahara di dalam satu kas:
//   email : email akun yang masuk
//   kas   : baris tabel kas (id, slug, nama_kas, privat, ...)
//   peran : 'pemilik' | 'bendahara'
//   u     : pembuat alamat kas, mis. u('/bendahara/catat')
//   muatUlangKas : ambil ulang data kas (setelah Pengaturan disimpan)
export const SesiContext = createContext({ email: '', kas: null, peran: null, u: (p) => p, muatUlangKas: () => {} })
export const useSesi = () => useContext(SesiContext)
