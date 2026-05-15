import { NextResponse } from 'next/server'
import { getCourseUsers } from '@/lib/talentlms'

const COURSE_DURATION_DAYS = 14
const MILESTONE_PERCENT = 33

function daysSince(dateStr: string): number {
  if (!dateStr) return 0
  const date = new Date(dateStr)
  const now = new Date()
  return Math.max(0, Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)))
}

export async function GET() {
  try {
    const users = await getCourseUsers()
    const learners = users.filter((u) => u.role === 'learner')

    const pacing = learners.map((u) => {
      const daysEnrolled = daysSince(u.enrolled_on)
      const expectedPct = Math.min(100, (daysEnrolled / COURSE_DURATION_DAYS) * 100)
      const unitsPerDay = daysEnrolled > 0 ? u.completion_percentage / daysEnrolled : 0
      const hitMilestone = u.completion_percentage >= MILESTONE_PERCENT

      let status: 'ahead' | 'on_track' | 'behind' | 'at_33'
      if (u.completion_percentage >= MILESTONE_PERCENT && expectedPct < MILESTONE_PERCENT) {
        status = 'ahead'
      } else if (hitMilestone) {
        status = 'at_33'
      } else if (u.completion_percentage >= expectedPct - 10) {
        status = 'on_track'
      } else {
        status = 'behind'
      }

      return {
        user_id: u.id,
        name: `${u.first_name} ${u.last_name}`,
        email: u.email,
        completion_percentage: u.completion_percentage,
        days_enrolled: daysEnrolled,
        units_per_day: Math.round(unitsPerDay * 10) / 10,
        expected_percentage: Math.round(expectedPct),
        hit_milestone: hitMilestone,
        status,
      }
    })

    const milestoneCount = pacing.filter((p) => p.hit_milestone).length

    return NextResponse.json({ pacing, milestoneCount, total: learners.length })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch pacing data' }, { status: 500 })
  }
}
