'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Client, QuoteItem, ServiceTemplate } from '@/lib/types'
import { Plus, Trash2, ChevronLeft, Send, Save, Layers } from 'lucide-react'

const UNITS = ['szt', 'godz', 'm2', 'm', 'mb', 'kg', 'kpl', 'usługa']

interface Props { companyId: string; clients: Client[]; templates: ServiceTemplate[] }

const emptyItem = (): QuoteItem => ({ description: '', quantity: 1, unit: 'szt', unit_price: 0, position: 0 })

export default function NewQuoteForm({ companyId, clients, templates }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [clientMode, setClientMode] = useState<'existing' | 'new'>(clients.length === 0 ? 'new' : 'existing')
  const [selectedClientId, setSelectedClientId] = useState('')
  const [newClient, setNewClient] = useState({ name: '', phone: '', email: '', address: '' })
  const [items, setItems] = useState<QuoteItem[]>([emptyItem()])
  const [notes, setNotes] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [showTemplates, setShowTemplates] = useState(false)

  const total = items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0)

  function updateItem(index: number, field: keyof QuoteItem, value: string | number) {
    setItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  function addFromTemplate(t: ServiceTemplate) {
    setItems(prev => [...prev, { description: t.description, quantity: 1, unit: t.unit, unit_price: t.default_unit_price, position: prev.length }])
    setShowTemplates(false)
  }

  async function handleSubmit(action: 'draft' | 'send') {
    setLoading(true); setError('')
    const supabase = createClient()
    let clientId = selectedClientId

    if (clientMode === 'new') {
      if (!newClient.name.trim()) { setError('Podaj imię i nazwisko klienta'); setLoading(false); return }
      const { data, error } = await supabase.from('clients').insert({ ...newClient, company_id: companyId }).select('id').single()
      if (error) { setError('Błąd podczas tworzenia klienta'); setLoading(false); return }
      clientId = data.id
    }

    if (!clientId) { setError('Wybierz lub dodaj klienta'); setLoading(false); return }
    const validItems = items.filter(i => i.description.trim())
    if (!validItems.length) { setError('Dodaj co najmniej jedną pozycję do wyceny'); setLoading(false); return }

    const { data: quote, error: qErr } = await supabase.from('quotes').insert({
      company_id: companyId, client_id: clientId,
      status: action === 'send' ? 'sent' : 'draft',
      total_amount: total, notes: notes || null, valid_until: validUntil || null,
      sent_at: action === 'send' ? new Date().toISOString() : null,
    }).select('id, public_token').single()

    if (qErr) { setError('Błąd podczas tworzenia wyceny'); setLoading(false); return }

    await supabase.from('quote_items').insert(
      validItems.map((item, i) => ({ quote_id: quote.id, description: item.description, quantity: item.quantity, unit: item.unit, unit_price: item.unit_price, position: i }))
    )

    if (action === 'send') {
      await navigator.clipboard.writeText(`${window.location.origin}/w/${quote.public_token}`).catch(() => {})
      router.push(`/dashboard/quotes/${quote.id}?sent=1`)
    } else {
      router.push(`/dashboard/quotes/${quote.id}`)
    }
  }

  const inputClass = "w-full border border-slate-200 rounded-[14px] px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 bg-white hover:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 transition-all"

  return (
    <div className="space-y-5 pb-10 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-900 transition-all cursor-pointer">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nowa wycena</h1>
          <p className="text-sm text-slate-400 mt-0.5">Wypełnij dane i wyślij klientowi</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-[14px] px-4 py-3.5">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* CLIENT */}
      <div className="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5 space-y-4">
        <h2 className="font-bold text-slate-900">Klient</h2>
        {clients.length > 0 && (
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
            {(['existing', 'new'] as const).map(m => (
              <button key={m} onClick={() => setClientMode(m)}
                className={`flex-1 text-sm py-2 rounded-lg font-semibold transition-all cursor-pointer ${clientMode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                {m === 'existing' ? 'Istniejący' : 'Nowy klient'}
              </button>
            ))}
          </div>
        )}

        {clientMode === 'existing' ? (
          <select value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)} className={inputClass}>
            <option value="">Wybierz klienta...</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}{c.phone ? ` · ${c.phone}` : ''}</option>)}
          </select>
        ) : (
          <div className="space-y-3">
            <input type="text" placeholder="Imię i nazwisko *" value={newClient.name} onChange={e => setNewClient(p => ({ ...p, name: e.target.value }))} className={inputClass} />
            <div className="grid grid-cols-2 gap-3">
              <input type="tel" placeholder="Telefon" value={newClient.phone} onChange={e => setNewClient(p => ({ ...p, phone: e.target.value }))} className={inputClass} />
              <input type="text" placeholder="Adres" value={newClient.address} onChange={e => setNewClient(p => ({ ...p, address: e.target.value }))} className={inputClass} />
            </div>
          </div>
        )}
      </div>

      {/* ITEMS */}
      <div className="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Pozycje wyceny</h2>
          {templates.length > 0 && (
            <button onClick={() => setShowTemplates(p => !p)}
              className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer">
              <Layers className="w-3.5 h-3.5" /> Z cennika
            </button>
          )}
        </div>

        {showTemplates && (
          <div className="border border-blue-100 bg-blue-50 rounded-[14px] divide-y divide-blue-100 overflow-hidden">
            {templates.map(t => (
              <button key={t.id} onClick={() => addFromTemplate(t)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-blue-100 transition-colors text-left cursor-pointer">
                <span className="font-medium text-slate-900">{t.description}</span>
                <span className="text-slate-500 text-xs ml-4 shrink-0">{t.default_unit_price} zł / {t.unit}</span>
              </button>
            ))}
          </div>
        )}

        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="border border-slate-100 rounded-[14px] p-4 space-y-3 bg-slate-50/50">
              <div className="flex gap-2">
                <input type="text" placeholder="Opis usługi lub materiału" value={item.description}
                  onChange={e => updateItem(index, 'description', e.target.value)}
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                {items.length > 1 && (
                  <button onClick={() => setItems(prev => prev.filter((_, i) => i !== index))}
                    className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex gap-2 items-center">
                <input type="number" min="0" step="0.01" placeholder="Ilość" value={item.quantity}
                  onChange={e => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                  className="w-20 border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                <select value={item.unit} onChange={e => updateItem(index, 'unit', e.target.value)}
                  className="w-24 border border-slate-200 rounded-xl px-2 py-2.5 text-sm bg-white focus:outline-none focus:border-blue-500 transition-all">
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                <input type="number" min="0" step="0.01" placeholder="Cena/jed." value={item.unit_price}
                  onChange={e => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                <span className="text-sm font-bold text-slate-900 min-w-[72px] text-right tabular-nums">
                  {(item.quantity * item.unit_price).toLocaleString('pl-PL')} zł
                </span>
              </div>
            </div>
          ))}
        </div>

        <button onClick={() => setItems(prev => [...prev, emptyItem()])}
          className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 border-2 border-dashed border-blue-200 rounded-[14px] py-3 hover:bg-blue-50 hover:border-blue-400 transition-all cursor-pointer">
          <Plus className="w-4 h-4" /> Dodaj pozycję
        </button>

        <div className="flex justify-between items-center pt-2 border-t border-slate-100 mt-2">
          <p className="text-sm text-slate-500 font-medium">Suma całkowita</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">{total.toLocaleString('pl-PL')} zł</p>
        </div>
      </div>

      {/* META */}
      <div className="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5 space-y-4">
        <h2 className="font-bold text-slate-900">Szczegóły</h2>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Ważna do</label>
          <input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Notatki dla klienta</label>
          <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="np. Cena zawiera materiały, płatność przy odbiorze..."
            className={`${inputClass} resize-none`} />
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex gap-3">
        <button onClick={() => handleSubmit('draft')} disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 border border-slate-200 text-slate-700 font-semibold rounded-[14px] py-3.5 text-sm hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 transition-all cursor-pointer">
          <Save className="w-4 h-4" /> Zapisz szkic
        </button>
        <button onClick={() => handleSubmit('send')} disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-[14px] py-3.5 text-sm shadow-sm hover:shadow-md transition-all cursor-pointer">
          {loading ? (
            <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> Wysyłam...</>
          ) : <><Send className="w-4 h-4" /> Wyślij klientowi</>}
        </button>
      </div>
    </div>
  )
}
