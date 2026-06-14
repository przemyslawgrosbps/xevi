import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ClientResponse from './ClientResponse'
import { Zap, Phone, MapPin, Calendar, CheckCircle2, XCircle, Clock } from 'lucide-react'

export default async function PublicQuotePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const supabase = await createClient()

  const { data: quote } = await supabase
    .from('quotes')
    .select('*, clients(*), quote_items(*), companies(name, phone, address, industry, logo_url)')
    .eq('public_token', token)
    .single()

  if (!quote) notFound()

  const items = (quote.quote_items ?? []).sort((a: { position: number }, b: { position: number }) => a.position - b.position)
  const company = quote.companies
  const client = quote.clients
  const isExpired = quote.valid_until && new Date(quote.valid_until) < new Date()
  const canRespond = quote.status === 'sent' && !isExpired

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" fill="currentColor" />
            </div>
            <span className="text-sm font-bold text-slate-600">Xevi</span>
          </div>
          <div className="text-xs text-slate-400 font-medium">Wycena online</div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4 animate-fade-in">

        {/* Company header card */}
        <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 px-6 py-8">
            <div className="flex items-start justify-between">
              <div>
                {company?.logo_url ? (
                  <img src={company.logo_url} alt={company.name} className="h-12 w-auto object-contain mb-3 brightness-0 invert" />
                ) : (
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-3">
                    <span className="text-white font-bold text-xl">{company?.name?.[0]}</span>
                  </div>
                )}
                <h1 className="text-white text-xl font-bold">{company?.name}</h1>
                {company?.industry && <p className="text-blue-200 text-sm mt-0.5">{company.industry}</p>}
              </div>
              <div className="text-right">
                {quote.status === 'accepted' && (
                  <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Zaakceptowana
                  </span>
                )}
                {quote.status === 'rejected' && (
                  <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                    <XCircle className="w-3.5 h-3.5" /> Odrzucona
                  </span>
                )}
                {quote.status === 'sent' && !isExpired && (
                  <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                    <Clock className="w-3.5 h-3.5" /> Oczekuje
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5">
              {company?.phone && (
                <div className="flex items-center gap-2 text-blue-100 text-sm">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{company.phone}</span>
                </div>
              )}
              {company?.address && (
                <div className="flex items-center gap-2 text-blue-100 text-sm">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{company.address}</span>
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-4 flex items-center justify-between bg-slate-50/50">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Dla klienta</p>
              <p className="font-bold text-slate-900 mt-0.5">{client?.name}</p>
              {client?.phone && <p className="text-sm text-slate-500">{client.phone}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Data</p>
              <p className="font-semibold text-slate-700 text-sm mt-0.5">
                {new Date(quote.created_at).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              {quote.valid_until && (
                <p className={`text-xs mt-0.5 font-medium ${isExpired ? 'text-red-500' : 'text-slate-400'}`}>
                  Ważna do: {new Date(quote.valid_until).toLocaleDateString('pl-PL')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-6">
          <h2 className="font-bold text-slate-900 text-lg mb-5">Zakres prac</h2>
          <div className="space-y-0">
            {items.map((item: { id: string; description: string; quantity: number; unit: string; unit_price: number }, i: number) => (
              <div key={item.id} className={`flex justify-between items-start gap-4 py-4 ${i < items.length - 1 ? 'border-b border-slate-50' : ''}`}>
                <div className="flex gap-4 flex-1 min-w-0">
                  <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 font-bold text-xs">{i + 1}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.description}</p>
                    <p className="text-sm text-slate-400 mt-0.5">
                      {item.quantity} {item.unit} × {Number(item.unit_price).toLocaleString('pl-PL')} zł
                    </p>
                  </div>
                </div>
                <p className="font-bold text-slate-900 text-right whitespace-nowrap">
                  {(item.quantity * item.unit_price).toLocaleString('pl-PL')} zł
                </p>
              </div>
            ))}
          </div>

          <div className="mt-2 pt-5 border-t border-slate-100">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-500">Razem do zapłaty</p>
                {quote.notes && <p className="text-xs text-slate-400 mt-0.5">Szczegóły poniżej</p>}
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-slate-900">
                  {Number(quote.total_amount).toLocaleString('pl-PL')} zł
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {quote.notes && (
          <div className="bg-amber-50 border border-amber-100 rounded-[20px] p-5">
            <h3 className="font-bold text-amber-900 text-sm mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Uwagi od wykonawcy
            </h3>
            <p className="text-sm text-amber-800 whitespace-pre-wrap leading-relaxed">{quote.notes}</p>
          </div>
        )}

        {/* Status / Response */}
        {quote.status === 'accepted' && (
          <div className="bg-white border border-emerald-200 rounded-[24px] p-6 text-center shadow-sm">
            <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <p className="font-bold text-emerald-800 text-lg">Wycena zaakceptowana</p>
            <p className="text-sm text-emerald-600 mt-2 leading-relaxed">
              Dziękujemy za zaufanie! Wykonawca skontaktuje się z Tobą wkrótce, aby ustalić termin.
            </p>
          </div>
        )}

        {quote.status === 'rejected' && (
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 text-center shadow-sm">
            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-7 h-7 text-slate-500" />
            </div>
            <p className="font-bold text-slate-700 text-lg">Wycena odrzucona</p>
            <p className="text-sm text-slate-500 mt-2">Jeśli zmieniłeś zdanie, skontaktuj się bezpośrednio z wykonawcą.</p>
          </div>
        )}

        {isExpired && quote.status === 'sent' && (
          <div className="bg-orange-50 border border-orange-200 rounded-[24px] p-6 text-center shadow-sm">
            <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Clock className="w-7 h-7 text-orange-500" />
            </div>
            <p className="font-bold text-orange-800 text-lg">Wycena wygasła</p>
            <p className="text-sm text-orange-600 mt-2">Skontaktuj się z wykonawcą, aby otrzymać aktualną wycenę.</p>
          </div>
        )}

        {canRespond && <ClientResponse quoteId={quote.id} />}

        <div className="text-center pb-6">
          <p className="text-xs text-slate-300 font-medium">Wycena przygotowana przez</p>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <div className="w-4 h-4 bg-blue-600 rounded flex items-center justify-center">
              <Zap className="w-2.5 h-2.5 text-white" fill="currentColor" />
            </div>
            <span className="text-xs font-bold text-slate-400">Xevi</span>
          </div>
        </div>
      </div>
    </div>
  )
}
