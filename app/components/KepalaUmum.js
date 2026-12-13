import Kepala from './Kepala'
import { ambilPengaturan } from '../../lib/pengaturan'
import { namaKas } from '../../lib/merek'

// Bilah atas halaman anggota: menampilkan nama kas organisasi dari Pengaturan.
// Jika pengaturan gagal dimuat, tampil nama bawaan.
export default async function KepalaUmum() {
  const { data } = await ambilPengaturan()
  return <Kepala nama={namaKas(data)} />
}
