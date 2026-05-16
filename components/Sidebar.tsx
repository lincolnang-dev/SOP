'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  { href: '/', label: 'Overview', icon: '🏠' },
  { href: '/grading', label: 'Grading Queue', icon: '📋' },
  { href: '/inactivity', label: 'Inactivity', icon: '⚠️' },
  { href: '/pacing', label: 'Pacing & Leaderboard', icon: '📈' },
  { href: '/checkins', label: 'Check-ins', icon: '✅' },
]

export default function Sidebar() {
  const path = usePathname()
  return (
    <aside className="w-56 min-h-screen bg-gray-900 text-white flex flex-col py-8 px-4 gap-1 shrink-0">
      <div className="mb-8 px-2">
        <p className="text-xs text-gray-400 uppercase tracking-widest">Pearl Talent</p>
        <h1 className="text-lg font-bold leading-tight">AI School</h1>
      </div>
      {nav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            path === item.href
              ? 'bg-indigo-600 text-white'
              : 'text-gray-300 hover:bg-gray-800 hover:text-white'
          }`}
        >
          <span>{item.icon}</span>
          {item.label}
        </Link>
      ))}
    </aside>
  )
}
