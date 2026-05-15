'use client'
import { useEffect, useState } from 'react'

interface GradeItem {
  id: string
  student_name: string
  student_id: string
  activity_name: string
  course_id: string
  detected_at: string
}

export default function GradingPage() {
  const [items, setItems] = useState<GradeItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/grading')
      .then((r) => r.json())
      .then((d) => { setItems(d); setLoading(false) })
  }, [])

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Grading Queue</h2>
      <p className="text-gray-400 text-sm mb-8">New submissions detected from TalentLMS — updated every 15 min</p>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-400">
          No submissions detected yet.
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Student</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Activity</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Detected</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{item.student_name}</td>
                  <td className="px-6 py-4 text-gray-600">{item.activity_name}</td>
                  <td className="px-6 py-4 text-gray-400">
                    {new Date(item.detected_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <a
                      href="https://pearl-autograder.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline text-xs font-medium"
                    >
                      Open Autograder →
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
