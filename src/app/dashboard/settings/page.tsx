import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import CompanySettingsForm from './CompanySettingsForm'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('owner_id', user!.id)
    .single()

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-900">Ustawienia</h1>

      <CompanySettingsForm company={company} />

      <Link
        href="/dashboard/settings/services"
        className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 px-4 py-4 hover:border-gray-200 transition-colors"
      >
        <div>
          <p className="font-semibold text-gray-900">Cennik usług</p>
          <p className="text-sm text-gray-400 mt-0.5">Zarządzaj typowymi pozycjami do wycen</p>
        </div>
        <span className="text-gray-300">→</span>
      </Link>
    </div>
  )
}
