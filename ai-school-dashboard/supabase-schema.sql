-- Run this in your Supabase SQL Editor

create table if not exists grade_queue (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  student_id text not null,
  activity_name text not null,
  course_id text not null,
  detected_at timestamptz default now()
);

create table if not exists inactive_users (
  id uuid primary key default gen_random_uuid(),
  user_id text not null unique,
  user_name text not null,
  user_email text not null,
  last_active timestamptz,
  days_inactive integer not null default 0,
  contact_status text not null default 'not_contacted',
  is_at_risk boolean not null default false,
  updated_at timestamptz default now()
);

create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  user_name text not null,
  contacted_at timestamptz default now(),
  outcome text,
  notes text,
  contacted_by text not null default 'Lincoln'
);

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  subscription jsonb not null,
  created_at timestamptz default now()
);

create table if not exists seen_submissions (
  id uuid primary key default gen_random_uuid(),
  submission_key text not null unique,
  seen_at timestamptz default now()
);

-- Enable RLS on all tables (service role key bypasses this server-side)
alter table grade_queue enable row level security;
alter table inactive_users enable row level security;
alter table checkins enable row level security;
alter table push_subscriptions enable row level security;
alter table seen_submissions enable row level security;
