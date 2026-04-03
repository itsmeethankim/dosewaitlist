create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'doseai-waitlist',
  created_at timestamptz not null default now()
);

alter table public.waitlist_signups enable row level security;

create policy "Public can insert waitlist signups"
  on public.waitlist_signups
  for insert
  with check (true);
