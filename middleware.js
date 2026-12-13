import { NextResponse } from 'next/server'

// Alamat lama (sebelum Kasflow punya banyak kas) dialihkan ke kas utama, supaya tautan
// yang sudah dibagikan di grup tetap jalan. Isi KAS_LAMA dengan alamat kas hasil migrasi,
// mis. KAS_LAMA=keluarga-besar -> /catatan dialihkan ke /k/keluarga-besar/catatan.
const LAMA = /^\/(catatan|program|laporan|riwayat|info|export|bendahara)(\/.*)?$/

export function middleware(req) {
  const kas = process.env.KAS_LAMA
  const { pathname, search } = req.nextUrl
  if (!kas || !LAMA.test(pathname)) return NextResponse.next()
  const url = req.nextUrl.clone()
  url.pathname = `/k/${kas}${pathname}`
  url.search = search
  return NextResponse.redirect(url, 308)
}

export const config = {
  matcher: ['/catatan/:path*', '/program/:path*', '/laporan/:path*', '/riwayat/:path*', '/info/:path*', '/export/:path*', '/bendahara/:path*'],
}
