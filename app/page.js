import Link from 'next/link'
import Kepala from './components/Kepala'
import Logo from './components/Logo'
import { APLIKASI, SLOGAN } from '@/lib/merek'

export const metadata = {
  title: `${APLIKASI} — pencatatan kas untuk bendahara organisasi`,
  // halaman ini boleh muncul di mesin pencari (halaman kas tetap tidak)
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
}

const UNTUK = ['Masjid dan musala', 'RT / RW', 'Arisan', 'Komunitas dan klub', 'Panitia acara', 'Keluarga besar']

const FITUR = [
  ['Catat cepat dari HP', 'Formulir singkat: jenis, jumlah, dari siapa, untuk apa. Foto bukti transfer otomatis dikecilkan.'],
  ['Anggota memantau tanpa login', 'Bagikan satu alamat. Anggota melihat saldo, catatan, dan program kapan saja.'],
  ['Program dan target dana', 'Pisahkan dana renovasi, santunan, atau acara. Terlihat berapa terkumpul dan ke mana disalurkan.'],
  ['Laporan bulanan siap cetak', 'Saldo awal, uang masuk, uang keluar, saldo akhir. Cetak atau simpan sebagai PDF untuk rapat.'],
  ['Riwayat yang tidak bisa dihapus', 'Setiap tambah, ubah, dan hapus tercatat otomatis. Anggota bisa ikut memeriksa.'],
  ['Impor dari Excel', 'Pindahkan buku kas lama dari Excel atau CSV, lengkap dengan pengecekan data dobel.'],
  ['Bagikan ke WhatsApp', 'Ringkasan saldo, ucapan terima kasih, dan ajakan berdonasi siap kirim ke grup.'],
  ['Lebih dari satu bendahara', 'Undang wakil bendahara lewat email. Pemilik kas tetap memegang kendali.'],
  ['Kas privat dengan kode akses', 'Kas tertentu hanya untuk pengurus dan anggota yang memegang kode.'],
]

const LANGKAH = [
  ['Buat akun dan kas', 'Daftar dengan email, beri nama kas, dan pilih alamatnya. Kurang dari satu menit.'],
  ['Catat uang masuk dan keluar', 'Dari HP atau laptop. Data lama di Excel bisa diimpor sekaligus.'],
  ['Bagikan alamat kas', 'Kirim alamat kas ke grup. Anggota langsung bisa memantau, tanpa membuat akun.'],
]

const TANYA = [
  ['Apakah anggota perlu membuat akun?', 'Tidak. Hanya bendahara yang membuat akun. Anggota cukup membuka alamat kas, atau memasukkan kode akses jika kas dibuat privat.'],
  ['Siapa yang bisa mengubah catatan?', 'Hanya pengurus kas itu (pemilik dan bendahara yang diundang). Aturan ini dijaga langsung di database, bukan sekadar disembunyikan di tampilan.'],
  ['Apakah kas saya muncul di Google?', 'Tidak. Halaman kas ditandai agar tidak diindeks mesin pencari. Untuk perlindungan lebih, jadikan kas privat dengan kode akses.'],
  ['Bisa untuk iuran wajib, bukan hanya sumbangan?', 'Bisa. Kasflow mencatat semua uang masuk dan keluar. Gunakan Program untuk memisahkan tujuan dana, dan kategori untuk jenis pemasukan.'],
  ['Satu akun bisa mengelola beberapa kas?', 'Bisa, hingga 10 kas sebagai pemilik, misalnya kas masjid dan kas RT dengan alamat masing-masing.'],
]

// Contoh tampilan dengan angka rekaan (bukan data organisasi mana pun).
function ContohLayar() {
  return (
    <div className="contoh-layar" aria-label="Contoh tampilan kas (data rekaan)">
      <span className="contoh-label">Contoh</span>
      <div className="saldo">
        <p className="saldo-label">Uang kas sekarang</p>
        <strong className="saldo-angka">Rp 12.450.000</strong>
        <div className="batang-wrap">
          <div className="batang"><span className="sisa" style={{ width: '64%' }} /><span className="pakai" style={{ width: '36%' }} /></div>
          <p className="batang-ket">Terpakai 36% dari total uang masuk</p>
        </div>
      </div>
      <div className="buku">
        <div className="tx masuk"><span className="ikon" aria-hidden="true">↑</span><div className="tx-kanan"><div className="tx-jumlah">+ Rp 500.000</div><time>12 Des</time></div><div className="tx-isi"><h3>Infaq Jumat</h3><p className="tx-pihak">Dari <b>Jamaah</b> ke <b>Kas</b></p></div></div>
        <div className="tx keluar"><span className="ikon" aria-hidden="true">↓</span><div className="tx-kanan"><div className="tx-jumlah">− Rp 175.000</div><time>10 Des</time></div><div className="tx-isi"><h3>Beli air minum</h3><p className="tx-pihak">Dari <b>Kas</b> ke <b>Toko</b></p></div></div>
      </div>
    </div>
  )
}

export default function Landing() {
  return (
    <>
      <Kepala mode={false}>
        <Link href="/masuk">Masuk</Link>
        <Link href="/daftar" className="btn kecil"><span className="hide-hp">Buat kas gratis</span><span className="hanya-hp">Daftar</span></Link>
      </Kepala>
      <main className="landing">
        <section className="hero">
          <div className="hero-teks">
            <h1>Kas organisasi yang rapi, dan terbuka untuk semua anggota.</h1>
            <p className="hero-sub">{APLIKASI} memudahkan bendahara mencatat uang masuk dan keluar, dan memudahkan anggota memantau arus kas, tanpa grup WhatsApp yang penuh foto struk.</p>
            <div className="hero-aksi">
              <Link className="btn besar" href="/daftar">Buat kas gratis</Link>
              <Link className="btn garis besar" href="#cara">Lihat cara kerjanya</Link>
            </div>
            <ul className="untuk" aria-label="Cocok untuk">
              {UNTUK.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
          <ContohLayar />
        </section>

        <section id="fitur" className="bagian">
          <h2>Semua yang dibutuhkan bendahara</h2>
          <p className="bagian-sub">Dibuat untuk bendahara sukarelawan: tanpa istilah akuntansi, huruf besar, dan nyaman di HP.</p>
          <div className="kisi-fitur">
            {FITUR.map(([judul, isi]) => (
              <article key={judul} className="kartu-fitur"><h3>{judul}</h3><p>{isi}</p></article>
            ))}
          </div>
        </section>

        <section id="cara" className="bagian">
          <h2>Cara kerjanya</h2>
          <ol className="langkah-kerja">
            {LANGKAH.map(([judul, isi], i) => (
              <li key={judul}><span className="nomor" aria-hidden="true">{i + 1}</span><div><h3>{judul}</h3><p>{isi}</p></div></li>
            ))}
          </ol>
        </section>

        <section className="bagian aman">
          <div>
            <h2>Transparan, tapi tetap aman</h2>
            <p>Anggota hanya bisa melihat. Hanya pengurus kas yang bisa mengubah catatan, dan aturan itu dijaga langsung di database. Setiap perubahan masuk ke riwayat yang tidak bisa dihapus, jadi kepercayaan tidak bergantung pada satu orang.</p>
          </div>
        </section>

        <section id="tanya" className="bagian">
          <h2>Tanya jawab</h2>
          <div className="tanya">
            {TANYA.map(([t, j]) => (
              <details key={t} className="panel"><summary>{t}</summary><p>{j}</p></details>
            ))}
          </div>
        </section>

        <section className="bagian ajakan">
          <Logo ukuran={56} />
          <h2>Mulai rapikan kas organisasi Anda</h2>
          <p>{SLOGAN}</p>
          <Link className="btn besar" href="/daftar">Buat kas gratis</Link>
        </section>
      </main>
    </>
  )
}
