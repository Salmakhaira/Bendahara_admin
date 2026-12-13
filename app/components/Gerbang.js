import { alamatKas } from '@/lib/alamat'

// Ditampilkan untuk kas privat sebelum kode akses dimasukkan.
export default function Gerbang({ slug, nama, salah = false }) {
  return (
    <main className="wrap tengah">
      <form className="panel masuk-kartu" method="post" action={alamatKas(slug, '/akses')}>
        <h1>{nama}</h1>
        <p className="redup">Kas ini privat. Masukkan kode akses dari bendahara untuk melihat saldo dan catatannya.</p>
        <label className="f">Kode akses
          <input name="kode" autoComplete="off" autoCapitalize="characters" spellCheck={false} required minLength={6} maxLength={40} />
        </label>
        <button className="btn blok">Buka kas</button>
        {salah && <div className="notif err" role="alert">Kode akses salah. Periksa lagi lalu coba sekali lagi.</div>}
        <p className="redup jarak"><small>Kode tersimpan di perangkat ini, jadi cukup dimasukkan sekali.</small></p>
      </form>
    </main>
  )
}
