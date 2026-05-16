import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('checkins')
    .select('*')
    .order('contacted_at', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { user_id, user_name, outcome, notes, contacted_by } = body
  const { data, error } = await supabase
    .from('checkins')
    .insert({ user_id, user_name, outcome, notes, contacted_by })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PATCH(req: NextRequest) {
  const { id, outcome, notes } = await req.json()
  const { data, error } = await supabase
    .from('checkins')
    .update({ outcome, notes })
    .eq('id', id)
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
