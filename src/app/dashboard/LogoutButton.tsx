'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut } from 'lucide-react'

export default function LogoutButton() {
  const router = useRouter()
  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }
  return (
    <button onClick={handleLogout} title="Wyloguj się"
      className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors cursor-pointer p-2 rounded-lg hover:bg-slate-100">
      <LogOut className="w-4 h-4" />
      <span className="hidden sm:block">Wyloguj</span>
    </button>
  )
}
