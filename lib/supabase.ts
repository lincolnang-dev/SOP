import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!

// Server-side client — uses service role key, bypasses RLS
export const supabase = createClient(
  url,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export type ContactStatus = 'not_contacted' | 'contacted' | 'responded'
export type CheckinOutcome = 'no_response' | 'back_on_track' | 'dropped_out'

export interface GradeQueueItem {
  id: string
  student_name: string
  student_id: string
  activity_name: string
  course_id: string
  detected_at: string
}

export interface InactiveUser {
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

export interface Checkin {
  id: string
  user_id: string
  user_name: string
  contacted_at: string
  outcome: CheckinOutcome | null
  notes: string | null
  contacted_by: string
}

export interface PushSubscription {
  id: string
  subscription: object
  created_at: string
}
