'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Props {
  quote: { id: string; status: string; public_token: string }
  publicLink: string
}

export default function QuoteActions({ quote, publicLink }: Props) {
  const router = useRouter()
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)

  async function copyLink() {
    await navigator.clipboard.writeText(publicLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function sendQuote() {
    setLoading(true)
    const supabase = createClient()
    await supabase
      .from('quotes')
      .update({ status: 'sent', sent_at: new Date().toISOString() })
      .eq('id', quote.id)
    await navigator.clipboard.writeText(publicLink).catch(() => {})
    router.refresh()
    setLoading(false)
  }

  const link = typeof window !== 'undefined'
    ? `${window.location.origin}/w/${quote.public_token}`
    : publicLink

  return (
    <div className="space-y-3">
      {quote.status === 'draft' && (
        <button
          onClick={sendQuote}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-xl py-3.5 text-sm transition-colors"
        >
          {loading ? 'Wysyłam...' : 'Wyślij klientowi'}
        </button>
      )}

      {(quote.status === 'sent' || quote.status === 'draft') && (
        <button
          onClick={copyLink}
          className="w-full border border-gray-200 text-gray-700 font-medium rounded-xl py-3.5 text-sm hover:bg-gray-50 transition-colors"
        >
          {copied ? '✓ Skopiowano!' : '🔗 Kopiuj link dla klienta'}
        </button>
      )}

      <div className="bg-gray-50 rounded-xl px-4 py-3">
        <p className="text-xs text-gray-400 mb-1">Link do wyceny</p>
        <p className="text-xs text-gray-600 break-all font-mono">{link}</p>
      </div>
    </div>
  )
}
