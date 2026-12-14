import Dokumen from '../components/Dokumen'
import { APLIKASI } from '@/lib/merek'

export const metadata = {
  title: `Kebijakan Privasi — ${APLIKASI}`,
  description: `Data apa yang disimpan ${APLIKASI}, siapa yang bisa melihatnya, dan bagaimana menghapusnya.`,
  robots: { index: true, follow: true },
}

export default function Privasi() {
  return (
    <Dokumen judul="Kebijakan Privasi">
      <p>{APLIKASI} adalah aplikasi pencatatan kas untuk organisasi. Halaman ini menjelaskan data apa yang disimpan, siapa yang bisa melihatnya, dan bagaimana data itu dihapus.</p>

      <h2>Data yang disimpan</h2>
      <ul>
        <li><b>Akun pengurus</b>: alamat email dan kata sandi (disimpan dalam bentuk terenkripsi oleh penyedia autentikasi, tidak bisa dibaca siapa pun).</li>
        <li><b>Data kas</b> yang diisi pengurus: nama kas, nomor rekening dan informasi pembayaran, catatan uang masuk dan keluar (jumlah, tanggal, keterangan, nama pemberi atau penerima), daftar anggota, program, dan foto bukti transfer.</li>
        <li><b>Riwayat perubahan</b>: setiap penambahan, perubahan, dan penghapusan catatan disimpan otomatis supaya anggota bisa memeriksanya.</li>
        <li><b>Di perangkat Anda</b>: sesi masuk pengurus, dan kode akses kas privat yang pernah dimasukkan anggota. Keduanya hanya dipakai agar Anda tidak perlu masuk atau memasukkan kode berulang kali.</li>
      </ul>
      <p>{APLIKASI} tidak memasang iklan, tidak memakai pelacak analitik, dan tidak menjual data kepada siapa pun.</p>

      <h2>Siapa yang bisa melihat data kas</h2>
      <ul>
        <li><b>Kas biasa</b>: siapa pun yang memegang alamat kas bisa melihat saldo, catatan, dan laporannya. Halaman kas tidak dimunculkan di mesin pencari.</li>
        <li><b>Kas privat</b>: hanya pengurus dan orang yang memegang kode akses.</li>
        <li><b>Mengubah data</b>: hanya pengurus kas itu (pemilik dan bendahara yang diundang). Aturan ini dijaga di database.</li>
        <li><b>Foto bukti transfer</b> disimpan dengan alamat acak yang panjang. Alamatnya tidak bisa ditebak, tetapi siapa pun yang sudah memegang alamat foto tetap bisa membukanya.</li>
      </ul>

      <h2>Tanggung jawab pengurus kas</h2>
      <p>Pengurus kas menentukan data apa yang dicatat, termasuk nama anggota dan pemberi sumbangan. Catat seperlunya saja. Bila mencatat nama anggota di kas yang terbuka untuk umum, pastikan anggota mengetahui dan setuju, atau jadikan kas privat.</p>

      <h2>Tempat penyimpanan</h2>
      <p>Data disimpan di layanan pihak ketiga yang dipakai untuk menjalankan aplikasi ini: Supabase (database, akun, dan foto bukti) dan Vercel (server situs). Kedua layanan itu hanya memproses data untuk menjalankan {APLIKASI}.</p>

      <h2>Mengubah, mengunduh, dan menghapus data</h2>
      <ul>
        <li>Pengurus dapat mengubah atau menghapus catatan, anggota, dan program kapan saja dari halaman bendahara.</li>
        <li>Seluruh catatan kas dapat diunduh sebagai berkas CSV.</li>
        <li>Untuk menghapus seluruh kas beserta isinya, atau menghapus akun, hubungi pengelola melalui kontak di bawah. Riwayat perubahan ikut terhapus bersama kasnya.</li>
      </ul>

      <h2>Perubahan kebijakan</h2>
      <p>Kebijakan ini dapat diperbarui. Tanggal berlaku di atas selalu menunjukkan versi terbaru.</p>
    </Dokumen>
  )
}
