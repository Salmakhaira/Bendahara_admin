// Logo Kasflow: arus uang yang naik. Dipakai di bilah atas, kaki halaman, dan landing page.
export default function Logo({ ukuran = 36, className = 'logo' }) {
  return (
    <svg className={className} width={ukuran} height={ukuran} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="16" fill="#2848c9" />
      <path d="M13 40c7 0 9-9 16-9s9-9 16-9h6" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 15l8 7-8 7" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 50h38" stroke="#7fe0a6" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
