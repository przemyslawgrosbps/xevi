'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle2, XCircle, ThumbsUp, ThumbsDown } from 'lucide-react'

export default function ClientResponse({ quoteId }: { quoteId: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'accepted' | 'rejected'>('idle')

  async function respond(response: 'accepted' | 'rejected') {
    setStatus('loading')
    const supabase = createClient()
    await supabase
      .from('quotes')
      .update({ status: response, responded_at: new Date().toISOString() })
      .eq('id', quoteId)
    setStatus(response)
  }

  if (status === 'accepted') {
    return (
      <div className="bg-white border border-emerald-200 rounded-[24px] p-6 text-center shadow-sm animate-slide-up">
        <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-emerald-600" />
        </div>
        <p className="font-bold text-emerald-800 text-lg">Wycena zaakceptowana!</p>
        <p className="text-sm text-emerald-600 mt-2 leading-relaxed">
          Dziękujemy za zaufanie! Wykonawca skontaktuje się z Tobą wkrótce.
        </p>
      </div>
    )
  }

  if (status === 'rejected') {
    return (
      <div className="bg-white border border-slate-200 rounded-[24px] p-6 text-center shadow-sm animate-slide-up">
        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-7 h-7 text-slate-500" />
        </div>
        <p className="font-bold text-slate-700 text-lg">Wycena odrzucona</p>
        <p className="text-sm text-slate-500 mt-2">Jeśli zmieniłeś zdanie, skontaktuj się z wykonawcą.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-6">
      <div className="text-center mb-6">
        <h2 className="font-bold text-slate-900 text-lg">Twoja decyzja</h2>
        <p className="text-sm text-slate-500 mt-1">Czy akceptujesz przedstawioną wycenę?</p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => respond('rejected')}
          disabled={status === 'loading'}
          className="flex-1 flex items-center justify-center gap-2.5 border-2 border-slate-200 text-slate-700 font-semibold rounded-[16px] py-4 text-sm hover:border-red-200 hover:text-red-600 hover:bg-red-50 disabled:opacity-50 transition-all cursor-pointer"
        >
          <ThumbsDown className="w-4 h-4" />
          Odrzucam
        </button>
        <button
          onClick={() => respond('accepted')}
          disabled={status === 'loading'}
          className="flex-1 flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-[16px] py-4 text-sm shadow-sm hover:shadow-md disabled:opacity-50 transition-all cursor-pointer"
        >
          {status === 'loading' ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <ThumbsUp className="w-4 h-4" />
          )}
          Akceptuję
        </button>
      </div>
      <p className="text-center text-xs text-slate-400 mt-4">
        Twoja odpowiedź zostanie natychmiast przekazana wykonawcy
      </p>
    </div>
  )
}
