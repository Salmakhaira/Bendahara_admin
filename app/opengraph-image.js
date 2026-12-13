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
          <svg width="112" height="112" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="16" fill="#2848c9" />
            <path d="M13 40c7 0 9-9 16-9s9-9 16-9h6" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M44 15l8 7-8 7" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 50h38" stroke="#7fe0a6" strokeWidth="5" strokeLinecap="round" />
          </svg>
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
