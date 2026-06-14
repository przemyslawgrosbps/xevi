import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { QuoteStatus } from '@/lib/types'

const STATUS_COLORS: Record<QuoteStatus, string> = {
  draft: 'bg-gray-100 text-gray-500',
  sent: 'bg-blue-100 text-blue-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-600',
  expired: 'bg-orange-100 text-orange-600',
}

const STATUS_LABELS: Record<QuoteStatus, string> = {
  draft: 'Szkic',
  sent: 'Wysłana',
  accepted: 'Zaakceptowana',
  rejected: 'Odrzucona',
  expired: 'Wygasła',
}

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: company } = await supabase
    .from('companies')
    .select('id')
    .eq('owner_id', user!.id)
    .single()

  const { data: clients } = await supabase
    .from('clients')
    .select('*, quotes(id, status, total_amount, created_at)')
    .eq('company_id', company!.id)
    .order('name')

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Klienci</h1>

      {!clients?.length ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">👥</p>
          <p className="font-medium text-gray-600">Brak klientów</p>
          <p className="text-sm mt-1">Klienci pojawiają się po stworzeniu pierwszej wyceny</p>
          <Link
            href="/dashboard/quotes/new"
            className="inline-block mt-4 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
          >
            + Nowa wycena
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {clients.map((client) => {
            const quotes = client.quotes ?? []
            const accepted = quotes.filter((q: { status: QuoteStatus }) => q.status === 'accepted')
            const revenue = accepted.reduce((sum: number, q: { total_amount: number }) => sum + Number(q.total_amount), 0)
            const lastQuote = quotes.sort((a: { created_at: string }, b: { created_at: string }) =>
              b.created_at.localeCompare(a.created_at))[0]

            return (
              <div key={client.id} className="bg-white rounded-2xl border border-gray-100 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900">{client.name}</p>
                    <div className="flex gap-3 mt-0.5">
                      {client.phone && <p className="text-sm text-gray-400">{client.phone}</p>}
                      {client.address && <p className="text-sm text-gray-400">{client.address}</p>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-gray-900">{revenue.toLocaleString('pl-PL')} zł</p>
                    <p className="text-xs text-gray-400">{accepted.length} zaakceptowanych</p>
                  </div>
                </div>

                {quotes.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-50 space-y-1.5">
                    <p className="text-xs text-gray-400 font-medium">Historia wycen ({quotes.length})</p>
                    {quotes
                      .sort((a: { created_at: string }, b: { created_at: string }) => b.created_at.localeCompare(a.created_at))
                      .slice(0, 3)
                      .map((q: { id: string; status: QuoteStatus; total_amount: number; created_at: string }) => (
                        <Link
                          key={q.id}
                          href={`/dashboard/quotes/${q.id}`}
                          className="flex items-center justify-between hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[q.status]}`}>
                              {STATUS_LABELS[q.status]}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(q.created_at).toLocaleDateString('pl-PL')}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-700">
                            {Number(q.total_amount).toLocaleString('pl-PL')} zł
          </span>
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
