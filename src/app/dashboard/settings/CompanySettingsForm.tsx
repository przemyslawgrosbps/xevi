'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Company } from '@/lib/types'
import { Upload, Check, Camera } from 'lucide-react'

export default function CompanySettingsForm({ company }: { company: Company }) {
  const [name, setName] = useState(company.name)
  const [phone, setPhone] = useState(company.phone ?? '')
  const [address, setAddress] = useState(company.address ?? '')
  const [paymentTerms, setPaymentTerms] = useState(company.default_payment_terms ?? '')
  const [logoUrl, setLogoUrl] = useState(company.logo_url ?? '')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [logoError, setLogoError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Plik jest za duży. Maksymalny rozmiar to 2 MB.')
      return
    }

    setLogoError('')
    setUploadingLogo(true)
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `logos/${company.id}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('company-assets')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      setLogoError('Błąd uploadu. Upewnij się że bucket "company-assets" istnieje w Supabase Storage.')
      setUploadingLogo(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('company-assets')
      .getPublicUrl(path)

    setLogoUrl(publicUrl)
    await supabase.from('companies').update({ logo_url: publicUrl }).eq('id', company.id)
    setUploadingLogo(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    await supabase
      .from('companies')
      .update({ name, phone, address, default_payment_terms: paymentTerms })
      .eq('id', company.id)
    setLoading(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="space-y-5">
      {/* Logo */}
      <div className="bg-white rounded-[20px] border border-slate-100 shadow-sm p-6">
        <h2 className="font-bold text-slate-900 mb-1">Logo firmy</h2>
        <p className="text-sm text-slate-400 mb-5">Widoczne na wycenach wysyłanych do klientów. Maks. 2 MB.</p>

        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
              ) : (
                <Camera className="w-7 h-7 text-slate-300" />
              )}
            </div>
            {uploadingLogo && (
              <div className="absolute inset-0 bg-white/80 rounded-2xl flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            )}
          </div>

          <div className="flex-1">
            <input
              type="file"
              ref={fileRef}
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploadingLogo}
              className="flex items-center gap-2 border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 hover:text-blue-600 font-semibold text-sm px-4 py-2.5 rounded-[12px] transition-all cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              {uploadingLogo ? 'Wysyłam...' : logoUrl ? 'Zmień logo' : 'Wgraj logo'}
            </button>
            {logoError && <p className="text-xs text-red-600 mt-2">{logoError}</p>}
            <p className="text-xs text-slate-400 mt-2">PNG, JPG, SVG lub WebP</p>
          </div>
        </div>
      </div>

      {/* Company data */}
      <form onSubmit={handleSave} className="bg-white rounded-[20px] border border-slate-100 shadow-sm p-6 space-y-5">
        <h2 className="font-bold text-slate-900">Dane firmy</h2>

        {[
          { label: 'Nazwa firmy', value: name, setter: setName, placeholder: 'Jan Kowalski — Hydraulik', required: true },
          { label: 'Telefon', value: phone, setter: setPhone, placeholder: '+48 600 000 000' },
          { label: 'Adres / miasto', value: address, setter: setAddress, placeholder: 'np. Warszawa, Mokotów' },
          { label: 'Warunki płatności', value: paymentTerms, setter: setPaymentTerms, placeholder: 'np. Płatność przy odbiorze' },
        ].map(f => (
          <div key={f.label}>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {f.label}{f.required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            <input
              type="text"
              value={f.value}
              onChange={e => f.setter(e.target.value)}
              placeholder={f.placeholder}
              required={f.required}
              className="w-full border border-slate-200 rounded-[14px] px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 bg-white hover:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 transition-all"
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-[14px] py-3.5 text-sm transition-all shadow-sm hover:shadow-md cursor-pointer"
        >
          {saved ? (
            <><Check className="w-4 h-4" /> Zapisano!</>
          ) : loading ? 'Zapisuję...' : 'Zapisz zmiany'}
        </button>
      </form>
    </div>
  )
}
