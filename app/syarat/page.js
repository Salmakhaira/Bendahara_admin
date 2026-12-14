import Dokumen from '../components/Dokumen'
import { APLIKASI } from '@/lib/merek'

export const metadata = {
  title: `Syarat Penggunaan — ${APLIKASI}`,
  description: `Aturan memakai ${APLIKASI} untuk mencatat kas organisasi.`,
  robots: { index: true, follow: true },
}

export default function Syarat() {
  return (
    <Dokumen judul="Syarat Penggunaan">
      <p>Dengan membuat akun atau kas di {APLIKASI}, Anda setuju dengan syarat berikut.</p>

      <h2>Layanan</h2>
      <ul>
        <li>{APLIKASI} adalah alat pencatatan. {APLIKASI} tidak memegang, menyimpan, atau memindahkan uang, dan bukan layanan keuangan atau pembayaran.</li>
        <li>Layanan diberikan gratis dan apa adanya. Kapasitas layanan terbatas, dan fitur dapat berubah.</li>
      </ul>

      <h2>Kewajiban pengurus kas</h2>
      <ul>
        <li>Menjaga kerahasiaan kata sandi akun dan kode akses kas privat.</li>
        <li>Memastikan catatan yang dimasukkan benar. {APLIKASI} tidak memeriksa kebenaran catatan kas.</li>
        <li>Hanya mencatat data pribadi orang lain seperlunya, dengan sepengetahuan orang tersebut (lihat Kebijakan Privasi).</li>
        <li>Mengunduh cadangan (CSV) secara berkala untuk arsip organisasi.</li>
      </ul>

      <h2>Larangan</h2>
      <p>Dilarang memakai {APLIKASI} untuk penipuan, penggalangan dana yang menyesatkan, menyimpan data yang melanggar hukum, atau mengganggu layanan dan pengguna lain. Kas atau akun yang melanggar dapat dinonaktifkan atau dihapus.</p>

      <h2>Batas tanggung jawab</h2>
      <p>Pengelola {APLIKASI} berusaha menjaga layanan tetap berjalan dan data tetap aman, tetapi tidak bertanggung jawab atas kerugian akibat kesalahan pencatatan, penyalahgunaan akun oleh pengurus, gangguan layanan pihak ketiga, atau kehilangan data yang tidak dicadangkan.</p>

      <h2>Perubahan syarat</h2>
      <p>Syarat ini dapat diperbarui. Tanggal berlaku di atas selalu menunjukkan versi terbaru. Tetap memakai {APLIKASI} setelah perubahan berarti menyetujui syarat yang baru.</p>
    </Dokumen>
  )
}
