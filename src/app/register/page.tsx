'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Building2, Mail, Lock, ArrowRight, Zap } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { company_name: companyName } },
    })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/onboarding')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="hidden lg:flex lg:w-[45%] bg-blue-600 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-blue-600" fill="currentColor" />
            </div>
            <span className="text-white font-bold text-xl">Xevi</span>
          </div>
        </div>
        <div className="relative z-10 space-y-6">
          <h2 className="text-white text-4xl font-bold leading-tight">
            Dołącz do setek<br />fachowców.
          </h2>
          <p className="text-blue-100 text-lg">
            Rejestracja zajmuje 60 sekund. Pierwsza wycena — kolejne 2 minuty.
          </p>
        </div>
        <div className="relative z-10 text-blue-200 text-sm">© 2025 Xevi.</div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[400px] animate-fade-in">
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" fill="currentColor" />
            </div>
            <span className="font-bold text-lg text-slate-900">Xevi</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">Załóż konto</h1>
            <p className="text-slate-500 mt-1.5">Bezpłatnie. Bez karty kredytowej.</p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-[14px] px-4 py-3.5">
              <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nazwa firmy</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" required value={companyName} onChange={e => setCompanyName(e.target.value)}
                  placeholder="np. Jan Kowalski — Hydraulik"
                  className="w-full pl-11 pr-4 py-3 rounded-[14px] border border-slate-200 text-sm placeholder:text-slate-400 bg-white hover:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 transition-all" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="jan@firma.pl"
                  className="w-full pl-11 pr-4 py-3 rounded-[14px] border border-slate-200 text-sm placeholder:text-slate-400 bg-white hover:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 transition-all" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Hasło</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="min. 6 znaków"
                  className="w-full pl-11 pr-4 py-3 rounded-[14px] border border-slate-200 text-sm placeholder:text-slate-400 bg-white hover:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 transition-all" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-[14px] py-3.5 text-sm transition-all shadow-sm hover:shadow-md cursor-pointer">
              {loading ? 'Rejestruję...' : <><span>Załóż konto</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Masz już konto?{' '}
            <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-700">Zaloguj się</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
