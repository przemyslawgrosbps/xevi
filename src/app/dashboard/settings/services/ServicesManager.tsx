'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ServiceTemplate } from '@/lib/types'

const UNITS = ['szt', 'godz', 'm2', 'm', 'mb', 'kg', 'kpl', 'usługa']

export default function ServicesManager({
  companyId,
  initialTemplates,
}: {
  companyId: string
  initialTemplates: ServiceTemplate[]
}) {
  const [templates, setTemplates] = useState(initialTemplates)
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [unit, setUnit] = useState('usługa')
  const [loading, setLoading] = useState(false)

  async function addTemplate() {
    if (!description.trim()) return
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('service_templates')
      .insert({
        company_id: companyId,
        description,
        default_unit_price: parseFloat(price) || 0,
        unit,
      })
      .select('*')
      .single()

    if (data) {
      setTemplates(prev => [...prev, data])
      setDescription('')
      setPrice('')
    }
    setLoading(false)
  }

  async function removeTemplate(id: string) {
    const supabase = createClient()
    await supabase.from('service_templates').delete().eq('id', id)
    setTemplates(prev => prev.filter(t => t.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
        <h2 className="font-semibold text-gray-900">Dodaj usługę</h2>
        <input
          type="text"
          placeholder="Nazwa usługi, np. Montaż WC"
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Cena"
            value={price}
            onChange={e => setPrice(e.target.value)}
            className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={unit}
            onChange={e => setUnit(e.target.value)}
            className="w-28 border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <button
          onClick={addTemplate}
          disabled={loading || !description.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-xl py-3 text-sm transition-colors"
        >
          + Dodaj do cennika
        </button>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <p className="text-3xl mb-2">📝</p>
          <p className="text-sm">Brak pozycji w cenniku</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50">
          {templates.map(t => (
            <div key={t.id} className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-gray-900">{t.description}</p>
                <p className="text-xs text-gray-400">{t.default_unit_price} zł / {t.unit}</p>
              </div>
              <button
                onClick={() => removeTemplate(t.id)}
                className="text-gray-300 hover:text-red-500 transition-colors text-sm px-2"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
