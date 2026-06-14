import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from './LogoutButton'
import NavLink from './NavLink'
import { Zap } from 'lucide-react'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: company } = await supabase
    .from('companies')
    .select('name, logo_url')
    .eq('owner_id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-[10px] flex items-center justify-center flex-shrink-0">
              <Zap className="w-4 h-4 text-white" fill="currentColor" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">Xevi</span>
          </div>
          <div className="flex items-center gap-4">
            {company?.logo_url && (
              <img src={company.logo_url} alt="Logo" className="h-7 w-auto object-contain rounded" />
            )}
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800 leading-none">{company?.name}</p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-100 sticky top-16 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex gap-1">
          <NavLink href="/dashboard" label="Przegląd" icon="home" />
          <NavLink href="/dashboard/quotes" label="Wyceny" icon="file-text" />
          <NavLink href="/dashboard/clients" label="Klienci" icon="users" />
          <NavLink href="/dashboard/settings" label="Ustawienia" icon="settings" />
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-7">
        {children}
      </main>
    </div>
  )
}
