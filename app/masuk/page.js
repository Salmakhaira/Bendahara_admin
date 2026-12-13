'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Kepala from '@/app/components/Kepala'
import FormMasuk from '@/app/components/FormMasuk'

export default function Masuk() {
  const router = useRouter()
  useEffect(() => {
    const ke = () => router.replace('/kas-saya')
    supabase.auth.getSession().then(({ data }) => data.session && ke())
    const { data } = supabase.auth.onAuthStateChange((_e, s) => s && ke())
    return () => data.subscription.unsubscribe()
  }, [router])
  return (
    <>
      <Kepala mode={false}><span /></Kepala>
      <main className="wrap tengah"><FormMasuk /></main>
    </>
  )
}
