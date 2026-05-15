'use client'
import { useEffect, useState } from 'react'

interface PacingEntry {
  user_id: string
  name: string
  email: string
  completion_percentage: number
  days_enrolled: number
  units_per_day: number
  expected_percentage: number
  hit_milestone: boolean
  status: 'ahead' | 'on_track' | 'behind' | 'at_33'
}

interface PacingData {
  pacing: PacingEntry[]
  milestoneCount: number
  total: number
}

const statusStyle: Record<string, string> = {
  ahead: 'bg-green-100 text-green-700',
  on_track: 'bg-blue-100 text-blue-700',
  at_33: 'bg-indigo-100 text-indigo-700',
  behind: 'bg-red-100 text-red-700',
}

const statusLabel: Record<string, string> = {
  ahead: 'Ahead',
  on_track: 'On Track',
  at_33: 'At 33%',
  behind: 'Behind',
}

export default function PacingPage() {
  const [data, setData] = useState<PacingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'pacing' | 'leaderboard'>('pacing')

  useEffect(() => {
    fetch('/api/pacing')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false) })
  }, [])

  const leaderboard = data
    ? [...data.pacing].sort((a, b) => b.completion_percentage - a.completion_percentage)
    : []

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Pacing & Leaderboard</h2>
      <p className="text-gray-400 text-sm mb-6">2-week course · 33% milestone by day 4–5</p>

      {!loading && data && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 mb-6 flex items-center gap-6">
          <div>
            <p className="text-xs text-indigo-500 uppercase tracking-wide font-medium">33% Milestone</p>
            <p className="text-3xl font-bold text-indigo-700">{data.milestoneCount} / {data.total}</p>
          </div>
          <div className="flex-1">
            <div className="w-full bg-indigo-100 rounded-full h-2.5">
              <div
                className="bg-indigo-600 h-2.5 rounded-full"
                style={{ width: `${data.total > 0 ? (data.milestoneCount / data.total) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab('pacing')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === 'pacing' ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
        >
          Pacing Table
        </button>
        <button
          onClick={() => setTab('leaderboard')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === 'leaderboard' ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
        >
          Leaderboard
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : tab === 'pacing' ? (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Student</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Progress</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Expected</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Speed</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.pacing.map((p) => (
                <tr key={p.user_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{p.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-100 rounded-full h-1.5">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${p.completion_percentage}%` }} />
                      </div>
                      <span className="text-gray-700">{p.completion_percentage}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{p.expected_percentage}%</td>
                  <td className="px-6 py-4 text-gray-500">{p.units_per_day}% / day</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusStyle[p.status]}`}>
                      {statusLabel[p.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Rank</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Student</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Completion</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Speed</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Milestone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leaderboard.map((p, i) => (
                <tr key={p.user_id} className={`hover:bg-gray-50 ${i < 3 ? 'font-semibold' : ''}`}>
                  <td className="px-6 py-4">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </td>
                  <td className="px-6 py-4">{p.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-100 rounded-full h-1.5">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${p.completion_percentage}%` }} />
                      </div>
                      <span>{p.completion_percentage}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{p.units_per_day}% / day</td>
                  <td className="px-6 py-4">{p.hit_milestone ? '✅' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
