import { createClient } from '@/lib/supabase/server'
import NewQuoteForm from './NewQuoteForm'

export default async function NewQuotePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: company } = await supabase
    .from('companies')
    .select('id, name, phone, address')
    .eq('owner_id', user!.id)
    .single()

  const { data: clients } = await supabase
    .from('clients')
    .select('id, name, phone, email, address')
    .eq('company_id', company!.id)
    .order('name')

  const { data: templates } = await supabase
    .from('service_templates')
    .select('*')
    .eq('company_id', company!.id)
    .order('description')

  return (
    <NewQuoteForm
      companyId={company!.id}
      clients={clients ?? []}
      templates={templates ?? []}
    />
  )
}
