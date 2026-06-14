import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Quote, QuoteStatus } from '@/lib/types'
import { Plus, FileText, ArrowRight } from 'lucide-react'

const STATUS_MAP: Record<QuoteStatus, { label: string; color: string }> = {
  draft:    { label: 'Szkic',         color: 'bg-slate-100 text-slate-600' },
  sent:     { label: 'Wysłana',       color: 'bg-blue-100 text-blue-700' },
  accepted: { label: 'Zaakceptowana', color: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Odrzucona',     color: 'bg-red-100 text-red-700' },
  expired:  { label: 'Wygasła',       color: 'bg-orange-100 text-orange-700' },
}

const FILTERS = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'draft', label: 'Szkice' },
  { value: 'sent', label: 'Wysłane' },
  { value: 'accepted', label: 'Zaakceptowane' },
  { value: 'rejected', label: 'Odrzucone' },
]

export default async function QuotesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: company } = await supabase
    .from('companies').select('id').eq('owner_id', user!.id).single()

  let query = supabase
    .from('quotes').select('*, clients(name)').eq('company_id', company!.id).order('created_at', { ascending: false })

  if (status && status !== 'all') query = query.eq('status', status)

  const { data: quotes } = await query

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Wyceny</h1>
          <p className="text-slate-500 text-sm mt-0.5">{quotes?.length ?? 0} wycen łącznie</p>
        </div>
        <Link href="/dashboard/quotes/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-[14px] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:block">Nowa wycena</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-0.5 -mx-1 px-1">
        {FILTERS.map(f => (
          <Link key={f.value}
            href={f.value === 'all' ? '/dashboard/quotes' : `/dashboard/quotes?status=${f.value}`}
            className={`text-sm px-4 py-2 rounded-full whitespace-nowrap font-semibold transition-all ${
              (f.value === 'all' && !status) || status === f.value
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}>
            {f.label}
          </Link>
        ))}
      </div>

      {!quotes?.length ? (
        <div className="bg-white rounded-[24px] border border-slate-100 border-dashed p-14 text-center shadow-sm">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText className="w-7 h-7 text-slate-400" />
          </div>
          <p className="font-bold text-slate-700">Brak wycen</p>
          <p className="text-sm text-slate-400 mt-1 mb-5">Stwórz pierwszą wycenę dla klienta</p>
          <Link href="/dashboard/quotes/new"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-[14px] transition-all">
            <Plus className="w-4 h-4" /> Nowa wycena
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {quotes.map((quote: Quote & { clients: { name: string } }) => {
            const s = STATUS_MAP[quote.status as QuoteStatus] ?? STATUS_MAP.draft
            return (
              <Link key={quote.id} href={`/dashboard/quotes/${quote.id}`}
                className="flex items-center justify-between bg-white rounded-[16px] border border-slate-100 px-5 py-4 hover:border-slate-200 hover:shadow-sm transition-all group">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">{quote.clients?.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(quote.created_at).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <p className="font-bold text-slate-900 text-sm">
                    {Number(quote.total_amount).toLocaleString('pl-PL')} zł
                  </p>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.color}`}>{s.label}</span>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors hidden sm:block" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
