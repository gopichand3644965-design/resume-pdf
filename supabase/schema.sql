-- Run this script once in your Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)
-- to create the table and policies used by FolioResume.

create table if not exists public.resumes (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.resumes enable row level security;

-- Allow anyone viewing the deployed portfolio to read the resume
drop policy if exists "Allow public read of default resume" on public.resumes;
create policy "Allow public read of default resume"
  on public.resumes
  for select
  using (id = 'default');

-- Allow inserting the default resume row (client edits are gated by the app access code)
drop policy if exists "Allow public insert of default resume" on public.resumes;
create policy "Allow public insert of default resume"
  on public.resumes
  for insert
  with check (id = 'default');

-- Allow updating the default resume row (client edits are gated by the app access code)
drop policy if exists "Allow public update of default resume" on public.resumes;
create policy "Allow public update of default resume"
  on public.resumes
  for update
  using (id = 'default')
  with check (id = 'default');
