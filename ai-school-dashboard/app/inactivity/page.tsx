'use client'
import { useEffect, useState } from 'react'

type ContactStatus = 'not_contacted' | 'contacted' | 'responded'

interface InactiveUser {
  id: string
  user_id: string
  user_name: string
  user_email: string
  last_active: string
  days_inactive: number
  contact_status: ContactStatus
  is_at_risk: boolean
  updated_at: string
}

const statusColors: Record<ContactStatus, string> = {
  not_contacted: 'bg-red-100 text-red-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  responded: 'bg-green-100 text-green-700',
}

const statusLabels: Record<ContactStatus, string> = {
  not_contacted: 'Not Contacted',
  contacted: 'Contacted',
  responded: 'Responded',
}

export default function InactivityPage() {
  const [users, setUsers] = useState<InactiveUser[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/inactivity')
      .then((r) => r.json())
      .then((d) => { setUsers(d); setLoading(false) })
  }, [])

  async function updateStatus(userId: string, status: ContactStatus) {
    setUpdating(userId)
    const res = await fetch('/api/inactivity', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, contact_status: status }),
    })
    const updated = await res.json()
    setUsers((prev) => prev.map((u) => (u.user_id === userId ? { ...u, contact_status: updated.contact_status } : u)))
    setUpdating(null)
  }

  const atRisk = users.filter((u) => u.is_at_risk)
  const regular = users.filter((u) => !u.is_at_risk)

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Inactivity Tracker</h2>
      <p className="text-gray-400 text-sm mb-8">Students inactive for 3+ days · Updated daily</p>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : users.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-400">
          No inactive students detected.
        </div>
      ) : (
        <div className="space-y-6">
          {atRisk.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-red-600 font-semibold text-sm">🚨 At-Risk ({atRisk.length})</span>
                <span className="text-xs text-gray-400">Inactive AND behind on pace</span>
              </div>
              <UserTable users={atRisk} updating={updating} onUpdate={updateStatus} highlight />
            </div>
          )}
          {regular.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-500 mb-3">⚠️ Inactive ({regular.length})</p>
              <UserTable users={regular} updating={updating} onUpdate={updateStatus} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function UserTable({
  users, updating, onUpdate, highlight
}: {
  users: InactiveUser[]
  updating: string | null
  onUpdate: (id: string, status: ContactStatus) => void
  highlight?: boolean
}) {
  return (
    <div className={`bg-white border rounded-xl overflow-hidden ${highlight ? 'border-red-200' : 'border-gray-200'}`}>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left px-6 py-3 text-gray-500 font-medium">Student</th>
            <th className="text-left px-6 py-3 text-gray-500 font-medium">Email</th>
            <th className="text-left px-6 py-3 text-gray-500 font-medium">Days Inactive</th>
            <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 font-medium">{u.user_name}</td>
              <td className="px-6 py-4 text-gray-500">{u.user_email}</td>
              <td className="px-6 py-4">
                <span className="font-semibold text-red-600">{u.days_inactive}d</span>
              </td>
              <td className="px-6 py-4">
                <select
                  disabled={updating === u.user_id}
                  value={u.contact_status}
                  onChange={(e) => onUpdate(u.user_id, e.target.value as ContactStatus)}
                  className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${statusColors[u.contact_status]}`}
                >
                  {(Object.keys(statusLabels) as ContactStatus[]).map((s) => (
                    <option key={s} value={s}>{statusLabels[s]}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
