import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('inactive_users')
    .select('*')
    .order('days_inactive', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PATCH(req: NextRequest) {
  const { user_id, contact_status } = await req.json()
  const { data, error } = await supabase
    .from('inactive_users')
    .update({ contact_status, updated_at: new Date().toISOString() })
    .eq('user_id', user_id)
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
