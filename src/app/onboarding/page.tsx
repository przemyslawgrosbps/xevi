'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const INDUSTRIES = [
  'Hydraulik',
  'Elektryk',
  'Glazurnik / kafelkarz',
  'Malarz',
  'Stolarz',
  'Murarz',
  'Dekarz',
  'Ślusarz',
  'Ekipa remontowa',
  'Inne',
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [industry, setIndustry] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')

  async function handleFinish() {
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error } = await supabase
      .from('companies')
      .update({ industry, address, phone })
      .eq('owner_id', user.id)

    if (error) {
      setError('Coś poszło nie tak, spróbuj ponownie')
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Xevi</h1>
          <p className="text-gray-500 mt-1">Krok {step} z 2 — skonfigurujmy Twoją firmę</p>
          <div className="flex gap-2 mt-4 justify-center">
            {[1, 2].map(s => (
              <div
                key={s}
                className={`h-1.5 w-12 rounded-full transition-colors ${s <= step ? 'bg-blue-600' : 'bg-gray-200'}`}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {error && (
            <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-gray-900">Czym się zajmujesz?</h2>
              <div className="grid grid-cols-2 gap-2">
                {INDUSTRIES.map(ind => (
                  <button
                    key={ind}
                    onClick={() => setIndustry(ind)}
                    className={`text-sm px-3 py-2.5 rounded-xl border text-left transition-colors ${
                      industry === ind
                        ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {ind}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={!industry}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-xl py-3 text-sm transition-colors mt-2"
              >
                Dalej
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-gray-900">Dane kontaktowe</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="+48 600 000 000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adres / miasto</label>
                <input
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="np. Warszawa, Mokotów"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 border border-gray-200 text-gray-700 font-medium rounded-xl py-3 text-sm hover:bg-gray-50 transition-colors"
                >
                  Wstecz
                </button>
                <button
                  onClick={handleFinish}
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-xl py-3 text-sm transition-colors"
                >
                  {loading ? 'Zapisuję...' : 'Gotowe!'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
