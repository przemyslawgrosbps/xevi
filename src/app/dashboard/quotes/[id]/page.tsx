import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import QuoteActions from './QuoteActions'
import DuplicateButton from './DuplicateButton'
import { QuoteStatus } from '@/lib/types'

const STATUS_LABELS: Record<QuoteStatus, string> = {
  draft: 'Szkic',
  sent: 'Wysłana',
  accepted: 'Zaakceptowana',
  rejected: 'Odrzucona',
  expired: 'Wygasła',
}

const STATUS_COLORS: Record<QuoteStatus, string> = {
  draft: 'bg-gray-100 text-gray-600',
  sent: 'bg-blue-100 text-blue-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  expired: 'bg-orange-100 text-orange-700',
}

export default async function QuoteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ sent?: string }>
}) {
  const { id } = await params
  const { sent } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: company } = await supabase
    .from('companies')
    .select('id')
    .eq('owner_id', user!.id)
    .single()

  const { data: quote } = await supabase
    .from('quotes')
    .select('*, clients(*), quote_items(* )')
    .eq('id', id)
    .eq('company_id', company!.id)
    .single()

  if (!quote) notFound()

  const items = (quote.quote_items ?? []).sort((a: { position: number }, b: { position: number }) => a.position - b.position)
  const publicLink = `${process.env.NEXT_PUBLIC_SUPABASE_URL ? '' : 'http://localhost:3000'}/w/${quote.public_token}`

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/quotes" className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-xl font-bold text-gray-900 flex-1">Wycena</h1>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[quote.status as QuoteStatus]}`}>
          {STATUS_LABELS[quote.status as QuoteStatus]}
        </span>
      </div>

      {sent && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-800">
          ✓ Wycena wysłana! Link skopiowany do schowka.
        </div>
      )}

      {/* CLIENT */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-1">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Klient</p>
        <p className="font-semibold text-gray-900">{quote.clients?.name}</p>
        {quote.clients?.phone && <p className="text-sm text-gray-500">{quote.clients.phone}</p>}
        {quote.clients?.address && <p className="text-sm text-gray-500">{quote.clients.address}</p>}
      </div>

      {/* ITEMS */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-3">Pozycje</p>
        <div className="space-y-2">
          {items.map((item: { id: string; description: string; quantity: number; unit: string; unit_price: number }) => (
            <div key={item.id} className="flex justify-between items-start gap-2 py-2 border-b border-gray-50 last:border-0">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{item.description}</p>
                <p className="text-xs text-gray-400">{item.quantity} {item.unit} × {item.unit_price} zł</p>
              </div>
              <p className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                {(item.quantity * item.unit_price).toLocaleString('pl-PL')} zł
              </p>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-3 pt-3 border-t border-gray-100">
          <div className="text-right">
            <p className="text-xs text-gray-400">Suma</p>
            <p className="text-2xl font-bold text-gray-900">{Number(quote.total_amount).toLocaleString('pl-PL')} zł</p>
          </div>
        </div>
      </div>

      {quote.notes && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2">Notatki</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{quote.notes}</p>
        </div>
      )}

      {quote.valid_until && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 flex justify-between items-center">
          <p className="text-sm text-gray-500">Ważna do</p>
          <p className="text-sm font-medium text-gray-900">
            {new Date(quote.valid_until).toLocaleDateString('pl-PL')}
          </p>
        </div>
      )}

      <QuoteActions quote={quote} publicLink={publicLink} />
      <DuplicateButton quoteId={quote.id} companyId={company!.id} />
    </div>
  )
}
