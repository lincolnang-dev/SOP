'use client'
import { useEffect, useState } from 'react'

type Outcome = 'no_response' | 'back_on_track' | 'dropped_out'

interface Checkin {
  id: string
  user_id: string
  user_name: string
  contacted_at: string
  outcome: Outcome | null
  notes: string | null
  contacted_by: string
}

const outcomeStyle: Record<Outcome, string> = {
  no_response: 'bg-gray-100 text-gray-600',
  back_on_track: 'bg-green-100 text-green-700',
  dropped_out: 'bg-red-100 text-red-700',
}

const outcomeLabel: Record<Outcome, string> = {
  no_response: 'No Response',
  back_on_track: 'Back on Track',
  dropped_out: 'Dropped Out',
}

export default function CheckinsPage() {
  const [checkins, setCheckins] = useState<Checkin[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ user_name: '', contacted_by: 'Lincoln', outcome: '', notes: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/checkins')
      .then((r) => r.json())
      .then((d) => { setCheckins(d); setLoading(false) })
  }, [])

  async function addCheckin() {
    if (!form.user_name.trim()) return
    setSaving(true)
    const res = await fetch('/api/checkins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, user_id: form.user_name.toLowerCase().replace(/\s+/g, '-') }),
    })
    const data = await res.json()
    setCheckins((prev) => [data, ...prev])
    setForm({ user_name: '', contacted_by: 'Lincoln', outcome: '', notes: '' })
    setShowForm(false)
    setSaving(false)
  }

  async function updateOutcome(id: string, outcome: Outcome) {
    await fetch('/api/checkins', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, outcome }),
    })
    setCheckins((prev) => prev.map((c) => (c.id === id ? { ...c, outcome } : c)))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-2xl font-bold">Check-in Log</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + Log Check-in
        </button>
      </div>
      <p className="text-gray-400 text-sm mb-6">Track outreach outcomes for inactive students</p>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 space-y-4">
          <h3 className="font-semibold text-sm">New Check-in</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Student Name</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                value={form.user_name}
                onChange={(e) => setForm({ ...form, user_name: e.target.value })}
                placeholder="e.g. Jane Doe"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Contacted By</label>
              <select
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                value={form.contacted_by}
                onChange={(e) => setForm({ ...form, contacted_by: e.target.value })}
              >
                <option>Lincoln</option>
                <option>Intern</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Initial Outcome</label>
            <select
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
            >
              <option value="">Pending</option>
              <option value="no_response">No Response</option>
              <option value="back_on_track">Back on Track</option>
              <option value="dropped_out">Dropped Out</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Notes</label>
            <textarea
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional notes..."
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={addCheckin}
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : checkins.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-400">
          No check-ins logged yet.
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Student</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Contacted By</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Date</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Outcome</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {checkins.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{c.user_name}</td>
                  <td className="px-6 py-4 text-gray-500">{c.contacted_by}</td>
                  <td className="px-6 py-4 text-gray-400">
                    {new Date(c.contacted_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={c.outcome ?? ''}
                      onChange={(e) => updateOutcome(c.id, e.target.value as Outcome)}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${c.outcome ? outcomeStyle[c.outcome] : 'bg-gray-100 text-gray-500'}`}
                    >
                      <option value="">Pending</option>
                      {(Object.keys(outcomeLabel) as Outcome[]).map((o) => (
                        <option key={o} value={o}>{outcomeLabel[o]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">{c.notes ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
