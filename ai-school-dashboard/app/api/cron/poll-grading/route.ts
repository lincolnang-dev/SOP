import { NextRequest, NextResponse } from 'next/server'
import { getCourseUsers } from '@/lib/talentlms'
import { supabase } from '@/lib/supabase'
import { sendPushToAll } from '@/lib/push'

export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization')
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const users = await getCourseUsers()
    const courseId = process.env.TALENTLMS_COURSE_ID!

    // students with some progress (have submitted work) but not 100% complete
    const active = users.filter(
      (u) => u.completion_percentage > 0 && u.completion_percentage < 100 && u.role === 'learner'
    )

    const newSubmissions: string[] = []

    for (const user of active) {
      const key = `${user.id}-${user.completion_percentage}`
      const { data: existing } = await supabase
        .from('seen_submissions')
        .select('id')
        .eq('submission_key', key)
        .single()

      if (!existing) {
        await supabase.from('seen_submissions').insert({ submission_key: key })
        await supabase.from('grade_queue').insert({
          student_name: `${user.first_name} ${user.last_name}`,
          student_id: user.id,
          activity_name: `Progress update: ${user.completion_percentage}%`,
          course_id: courseId,
        })
        newSubmissions.push(`${user.first_name} ${user.last_name}`)
      }
    }

    if (newSubmissions.length > 0) {
      await sendPushToAll(
        '📋 New Submission in Grading Queue',
        newSubmissions.length === 1
          ? `${newSubmissions[0]} has submitted work for review.`
          : `${newSubmissions.length} students have submitted work for review.`,
        '/grading'
      )
    }

    return NextResponse.json({ checked: active.length, new: newSubmissions.length })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to poll grading queue' }, { status: 500 })
  }
}
