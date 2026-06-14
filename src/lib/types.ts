export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'

export interface Company {
  id: string
  owner_id: string
  name: string
  industry: string | null
  logo_url: string | null
  address: string | null
  phone: string | null
  default_payment_terms: string | null
}

export interface Client {
  id: string
  company_id?: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
}

export interface QuoteItem {
  id?: string
  quote_id?: string
  description: string
  quantity: number
  unit: string
  unit_price: number
  position: number
}

export interface Quote {
  id: string
  company_id: string
  client_id: string
  status: QuoteStatus
  public_token: string
  valid_until: string | null
  notes: string | null
  total_amount: number
  created_at: string
  sent_at: string | null
  responded_at: string | null
  clients?: Client
  quote_items?: QuoteItem[]
}

export interface ServiceTemplate {
  id: string
  company_id: string
  description: string
  default_unit_price: number
  unit: string
}
