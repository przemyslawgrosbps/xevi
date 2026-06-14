import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ServicesManager from './ServicesManager'

export default async function ServicesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: company } = await supabase
    .from('companies')
    .select('id')
    .eq('owner_id', user!.id)
    .single()

  const { data: templates } = await supabase
    .from('service_templates')
    .select('*')
    .eq('company_id', company!.id)
    .order('description')

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/settings" className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-xl font-bold text-gray-900">Cennik usług</h1>
      </div>
      <p className="text-sm text-gray-400">Zapisz typowe usługi żeby szybko dodawać je do wycen.</p>
      <ServicesManager companyId={company!.id} initialTemplates={templates ?? []} />
    </div>
  )
}
