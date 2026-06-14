'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, FileText, Users, Settings } from 'lucide-react'

const icons = { home: Home, 'file-text': FileText, users: Users, settings: Settings }

export default function NavLink({ href, label, icon }: { href: string; label: string; icon: keyof typeof icons }) {
  const pathname = usePathname()
  const isActive = href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)
  const Icon = icons[icon]

  return (
    <Link
      href={href}
      className={`flex items-center gap-2 py-4 px-3 border-b-2 text-sm font-semibold transition-all duration-150 ${
        isActive
          ? 'border-blue-600 text-blue-600'
          : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:block">{label}</span>
    </Link>
  )
}
