import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { FileText, CheckCircle, TrendingUp, Plus, ArrowRight, Clock } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: company } = await supabase
    .from('companies')
    .select('id, name')
    .eq('owner_id', user!.id)
    .single()

  const now = new Date()
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const { data: quotes } = await supabase
    .from('quotes')
    .select('id, status, total_amount, created_at, clients(name)')
    .eq('company_id', company!.id)
    .order('created_at', { ascending: false })

  const thisMonth = quotes?.filter(q => q.created_at >= firstOfMonth) ?? []
  const accepted = quotes?.filter(q => q.status === 'accepted') ?? []
  const pending = quotes?.filter(q => q.status === 'sent') ?? []
  const revenue = accepted.reduce((sum, q) => sum + Number(q.total_amount), 0)
  const recentQuotes = quotes?.slice(0, 5) ?? []

  const STATUS_MAP: Record<string, { label: string; color: string }> = {
    draft:    { label: 'Szkic',         color: 'bg-slate-100 text-slate-600' },
    sent:     { label: 'Wysłana',       color: 'bg-blue-100 text-blue-700' },
    accepted: { label: 'Zaakceptowana', color: 'bg-emerald-100 text-emerald-700' },
    rejected: { label: 'Odrzucona',     color: 'bg-red-100 text-red-700' },
    expired:  { label: 'Wygasła',       color: 'bg-orange-100 text-orange-700' },
  }

  const firstName = company?.name?.split(' ')[0] ?? 'Fachowcu'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cześć, {firstName} 👋</h1>
          <p className="text-slate-500 mt-1">Oto podsumowanie Twojej działalności</p>
        </div>
        <Link href="/dashboard/quotes/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-[14px] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:block">Nowa wycena</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-xs font-medium text-slate-400">ten miesiąc</span>
          </div>
          <p className="text-3xl font-bold text-slate-900">{thisMonth.length}</p>
          <p className="text-sm text-slate-500 mt-0.5 font-medium">Wycen</p>
        </div>

        <div className="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-xs font-medium text-slate-400">łącznie</span>
          </div>
          <p className="text-3xl font-bold text-emerald-600">{accepted.length}</p>
          <p className="text-sm text-slate-500 mt-0.5 font-medium">Zaakceptowanych</p>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white rounded-[20px] border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-orange-500" />
            </div>
            <span className="text-xs font-medium text-slate-400">zaakceptowane</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{revenue.toLocaleString('pl-PL')} zł</p>
          <p className="text-sm text-slate-500 mt-0.5 font-medium">Przychód</p>
        </div>
      </div>

      {/* Pending alert */}
      {pending.length > 0 && (
        <div className="flex items-center gap-4 bg-amber-50 border border-amber-200 rounded-[20px] px-5 py-4">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-amber-900 text-sm">
              {pending.length} {pending.length === 1 ? 'wycena czeka' : 'wyceny czekają'} na odpowiedź
            </p>
            <p className="text-xs text-amber-700 mt-0.5">Klienci jeszcze nie odpowiedzieli</p>
          </div>
          <Link href="/dashboard/quotes?status=sent"
            className="flex items-center gap-1 text-amber-700 font-semibold text-sm hover:text-amber-900 transition-colors flex-shrink-0">
            Zobacz <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Recent quotes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-slate-900">Ostatnie wyceny</h2>
          <Link href="/dashboard/quotes" className="text-sm text-blue-600 font-semibold hover:text-blue-700 flex items-center gap-1">
            Wszystkie <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!recentQuotes.length ? (
          <div className="bg-white rounded-[20px] border border-slate-100 border-dashed p-12 text-center">
            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-7 h-7 text-slate-400" />
            </div>
            <p className="font-semibold text-slate-700">Brak wycen</p>
            <p className="text-sm text-slate-400 mt-1 mb-5">Stwórz pierwszą wycenę dla klienta</p>
            <Link href="/dashboard/quotes/new"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-[14px] transition-all">
              <Plus className="w-4 h-4" /> Nowa wycena
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recentQuotes.map((quote) => {
              const s = STATUS_MAP[quote.status] ?? STATUS_MAP.draft
              return (
                <Link key={quote.id} href={`/dashboard/quotes/${quote.id}`}
                  className="flex items-center justify-between bg-white rounded-[16px] border border-slate-100 px-5 py-4 hover:border-slate-200 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {(quote.clients as unknown as { name: string } | null)?.name ?? 'Nieznany klient'}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(quote.created_at).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="font-bold text-slate-900 text-sm">
                      {Number(quote.total_amount).toLocaleString('pl-PL')} zł
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.color}`}>{s.label}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
