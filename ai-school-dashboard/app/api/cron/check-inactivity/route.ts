import { NextRequest, NextResponse } from 'next/server'
import { getCourseUsers } from '@/lib/talentlms'
import { supabase } from '@/lib/supabase'
import { sendPushToAll } from '@/lib/push'

const INACTIVITY_DAYS = 3
const PACING_BEHIND_THRESHOLD = 33 // percent
const COURSE_DURATION_DAYS = 14

function daysSince(dateStr: string): number {
  if (!dateStr) return 999
  const date = new Date(dateStr)
  const now = new Date()
  return Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
}

function expectedProgressByNow(enrolledOn: string): number {
  const daysEnrolled = daysSince(enrolledOn)
  return Math.min(100, (daysEnrolled / COURSE_DURATION_DAYS) * 100)
}

export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization')
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const users = await getCourseUsers()
    const learners = users.filter((u) => u.role === 'learner')

    const atRiskNames: string[] = []
    const inactiveNames: string[] = []

    for (const user of learners) {
      const daysInactive = daysSince(user.enrolled_on) // fallback; ideally last_accessed
      const isInactive = daysInactive >= INACTIVITY_DAYS
      const expected = expectedProgressByNow(user.enrolled_on)
      const isBehindPace =
        user.completion_percentage < PACING_BEHIND_THRESHOLD && expected > PACING_BEHIND_THRESHOLD
      const isAtRisk = isInactive && isBehindPace

      if (isInactive) {
        const { data: existing } = await supabase
          .from('inactive_users')
          .select('id, contact_status')
          .eq('user_id', user.id)
          .single()

        await supabase.from('inactive_users').upsert(
          {
            user_id: user.id,
            user_name: `${user.first_name} ${user.last_name}`,
            user_email: user.email,
            last_active: user.enrolled_on,
            days_inactive: daysInactive,
            contact_status: existing?.contact_status ?? 'not_contacted',
            is_at_risk: isAtRisk,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )

        if (!existing) {
          inactiveNames.push(`${user.first_name} ${user.last_name}`)
        }
        if (isAtRisk) {
          atRiskNames.push(`${user.first_name} ${user.last_name}`)
        }
      }
    }

    if (atRiskNames.length > 0) {
      await sendPushToAll(
        '🚨 At-Risk Students Detected',
        `${atRiskNames.length} student(s) are inactive AND behind on pace: ${atRiskNames.slice(0, 2).join(', ')}${atRiskNames.length > 2 ? '...' : ''}`,
        '/inactivity'
      )
    } else if (inactiveNames.length > 0) {
      await sendPushToAll(
        '⚠️ Inactive Students',
        `${inactiveNames.length} student(s) have been inactive for ${INACTIVITY_DAYS}+ days.`,
        '/inactivity'
      )
    }

    return NextResponse.json({ checked: learners.length, inactive: inactiveNames.length, atRisk: atRiskNames.length })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to check inactivity' }, { status: 500 })
  }
}
