import { rp, tgl } from '../../lib/format'
import { buktiUrl } from '../../lib/supabase'
import { PIHAK_KAS } from '../../lib/merek'

// Satu baris catatan (seperti baris buku kas).
// `program` (opsional) = nama program tempat catatan ini ditandai.
// `aksi` (opsional) = tombol tambahan untuk halaman bendahara.
export default function Kartu({ t, aksi, program }) {
  const masuk = t.tipe === 'masuk'
  return (
    <article className={'tx ' + t.tipe}>
      <span className="ikon" aria-hidden="true">{masuk ? '↑' : '↓'}</span>

      <div className="tx-kanan">
        <div className="tx-jumlah">
          <span className="sr">{masuk ? 'Uang masuk ' : 'Uang keluar '}</span>
          {(masuk ? '+ ' : '− ') + rp(t.jumlah)}
        </div>
        <time dateTime={t.tanggal}>{tgl(t.tanggal)}</time>
      </div>

      <div className="tx-isi">
        <h3>{t.alasan}</h3>
        <p className="tx-pihak">
          Dari <b>{t.dari || PIHAK_KAS}</b> ke <b>{t.ke || PIHAK_KAS}</b>
        </p>
        {(t.kategori || program || t.bukti_path || t.diubah_pada) && (
          <div className="tx-meta">
            {program && <span className="lencana program">{program}</span>}
            {t.kategori && <span className="lencana">{t.kategori}</span>}
            {t.bukti_path && (
              <a href={buktiUrl(t.bukti_path)} target="_blank" rel="noreferrer">Lihat bukti transfer</a>
            )}
            {t.diubah_pada && <small>Sudah diperbarui bendahara</small>}
          </div>
        )}
      </div>

      {aksi && <div className="tx-aksi">{aksi}</div>}
    </article>
  )
}
