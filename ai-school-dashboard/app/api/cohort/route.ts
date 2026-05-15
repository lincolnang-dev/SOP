import { NextResponse } from 'next/server'
import { getCourseUsers } from '@/lib/talentlms'

const COURSE_DURATION_DAYS = 14
const INACTIVITY_DAYS = 3

function daysSince(dateStr: string): number {
  if (!dateStr) return 999
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24))
}

export async function GET() {
  try {
    const users = await getCourseUsers()
    const learners = users.filter((u) => u.role === 'learner')

    const activeThisWeek = learners.filter((u) => daysSince(u.enrolled_on) < INACTIVITY_DAYS).length
    const onPace = learners.filter((u) => {
      const daysEnrolled = daysSince(u.enrolled_on)
      const expected = Math.min(100, (daysEnrolled / COURSE_DURATION_DAYS) * 100)
      return u.completion_percentage >= expected - 10
    }).length

    const avgScore =
      learners.length > 0
        ? Math.round(learners.reduce((acc, u) => acc + u.completion_percentage, 0) / learners.length)
        : 0

    const hit33 = learners.filter((u) => u.completion_percentage >= 33).length

    return NextResponse.json({
      total_enrolled: learners.length,
      active_this_week: activeThisWeek,
      pct_active: learners.length > 0 ? Math.round((activeThisWeek / learners.length) * 100) : 0,
      on_pace: onPace,
      pct_on_pace: learners.length > 0 ? Math.round((onPace / learners.length) * 100) : 0,
      avg_completion: avgScore,
      hit_33_milestone: hit33,
      pct_hit_33: learners.length > 0 ? Math.round((hit33 / learners.length) * 100) : 0,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch cohort data' }, { status: 500 })
  }
}
