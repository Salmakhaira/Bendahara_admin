import { ImageResponse } from 'next/og'

// Gambar pratinjau saat tautan situs dibagikan (WhatsApp, Telegram, dll.).
// Sengaja TANPA angka saldo atau nama: gambar ini disimpan oleh aplikasi chat
// dan bisa terlihat oleh siapa pun yang menerima tautannya.
export const alt = 'Kasflow — pencatatan kas untuk bendahara, terbuka untuk anggota'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
// edge: berjalan sama di Vercel maupun di komputer Windows (versi Node punya bug path di Windows)
export const runtime = 'edge'

export default function Gambar() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '72px 80px', background: '#f5f6fa', color: '#172033', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 112, height: 112, borderRadius: 28, background: '#2848c9', color: '#fff', fontSize: 48, fontWeight: 700 }}>Rp</div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>Kasflow</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2 }}>Catat kas dengan mudah. Pantau arus uang bersama.</div>
          <div style={{ fontSize: 32, color: '#566178' }}>Saldo, program, dan setiap uang masuk dan keluar terbuka untuk semua anggota. Hanya bendahara yang bisa mengubah catatan.</div>
        </div>
        <div style={{ display: 'flex', height: 18, borderRadius: 9, overflow: 'hidden' }}>
          <div style={{ flex: 3, background: '#0f7a3d' }} />
          <div style={{ flex: 1, background: '#c0301e' }} />
        </div>
      </div>
    ),
    size
  )
}
