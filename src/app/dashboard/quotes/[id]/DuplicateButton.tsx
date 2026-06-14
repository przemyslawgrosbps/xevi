'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Props {
  quoteId: string
  companyId: string
}

export default function DuplicateButton({ quoteId, companyId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function duplicate() {
    setLoading(true)
    const supabase = createClient()

    const { data: original } = await supabase
      .from('quotes')
      .select('*, quote_items(*)')
      .eq('id', quoteId)
      .single()

    if (!original) { setLoading(false); return }

    const { data: newQuote } = await supabase
      .from('quotes')
      .insert({
        company_id: companyId,
        client_id: original.client_id,
        status: 'draft',
        total_amount: original.total_amount,
        notes: original.notes,
        valid_until: original.valid_until,
      })
      .select('id')
      .single()

    if (!newQuote) { setLoading(false); return }

    const items = (original.quote_items ?? []).map((item: {
      description: string; quantity: number; unit: string; unit_price: number; position: number
    }) => ({
      quote_id: newQuote.id,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unit_price,
      position: item.position,
    }))

    if (items.length) {
      await supabase.from('quote_items').insert(items)
    }

    router.push(`/dashboard/quotes/${newQuote.id}`)
  }

  return (
    <button
      onClick={duplicate}
      disabled={loading}
      className="w-full border border-gray-200 text-gray-600 font-medium rounded-xl py-3 text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors"
    >
      {loading ? 'Duplikuję...' : '📋 Duplikuj wycenę'}
    </button>
  )
}
