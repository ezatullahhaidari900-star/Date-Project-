create table if not exists public.date_responses (
  id uuid primary key default gen_random_uuid(),
  answer text not null check (answer in ('yes', 'no')),
  selected_date date,
  selected_time text,
  selected_food text,
  created_at timestamptz not null default now()
);

alter table public.date_responses enable row level security;

revoke all on public.date_responses from anon;
grant insert on public.date_responses to anon;

drop policy if exists "Anyone can submit an answer" on public.date_responses;

create policy "Anyone can submit an answer"
on public.date_responses
for insert
to anon
with check (true);
