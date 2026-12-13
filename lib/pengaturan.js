import { supabase } from './supabase.js'

// Data satu kas (nama, rekening, info, pengurus, privat). Dulu tabel `pengaturan`.
export const ambilKas = (kasId, db = supabase) => db.from('kas').select('*').eq('id', kasId).maybeSingle()

export const adaInfoBayar = (p) => !!(p && (p.no_rekening || p.bank || p.info))
