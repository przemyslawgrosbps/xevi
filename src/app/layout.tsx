import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Xevi — Wyceny dla fachowców',
  description: 'Generator profesjonalnych wycen dla hydraulików, elektryków i ekip remontowych.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className={`${jakarta.variable} h-full`}>
      <body className="min-h-full font-[family-name:var(--font-jakarta)] antialiased">{children}</body>
    </html>
  )
}
