'use client'
import { useEffect, useState } from 'react'

interface CohortStats {
  total_enrolled: number
  active_this_week: number
  pct_active: number
  on_pace: number
  pct_on_pace: number
  avg_completion: number
  hit_33_milestone: number
  pct_hit_33: number
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function OverviewPage() {
  const [stats, setStats] = useState<CohortStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/cohort')
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false) })
      .catch(() => { setError('Failed to load cohort data'); setLoading(false) })
  }, [])

  if (loading) return <div className="text-gray-400 mt-12 text-center">Loading cohort data...</div>
  if (error || !stats) return <div className="text-red-500 mt-12 text-center">{error}</div>

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Cohort Overview</h2>
      <p className="text-gray-400 text-sm mb-8">AI School · Course 189 · Cohort 2</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Enrolled" value={stats.total_enrolled} />
        <StatCard label="Active This Week" value={`${stats.active_this_week} students`} sub={`${stats.pct_active}% of cohort`} />
        <StatCard label="On Pace" value={`${stats.on_pace} students`} sub={`${stats.pct_on_pace}% of cohort`} />
        <StatCard label="Avg Completion" value={`${stats.avg_completion}%`} />
      </div>

      <div className="bg-white border border-indigo-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-500">33% Milestone Reached</p>
            <p className="text-2xl font-bold text-indigo-700">
              {stats.hit_33_milestone} / {stats.total_enrolled} students
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Target: reached by day 4–5 of enrollment</p>
          </div>
          <span className="text-5xl font-black text-indigo-100">{stats.pct_hit_33}%</span>
        </div>
        <div className="w-full bg-indigo-100 rounded-full h-3">
          <div
            className="bg-indigo-600 h-3 rounded-full transition-all"
            style={{ width: `${stats.pct_hit_33}%` }}
          />
        </div>
      </div>
    </div>
  )
}
