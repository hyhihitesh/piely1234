create extension if not exists pgcrypto;

create table if not exists public.startups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  title text not null,
  idea_input text not null,
  stage text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.startup_sections (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  section_key text not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(startup_id, section_key)
);

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null unique references public.startups(id) on delete cascade,
  total_score int not null default 0,
  breakdown jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.score_history (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  source text not null,
  total_score int not null,
  breakdown jsonb not null,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists startups_touch_updated_at on public.startups;
create trigger startups_touch_updated_at
before update on public.startups
for each row execute procedure public.touch_updated_at();

drop trigger if exists startup_sections_touch_updated_at on public.startup_sections;
create trigger startup_sections_touch_updated_at
before update on public.startup_sections
for each row execute procedure public.touch_updated_at();

drop trigger if exists scores_touch_updated_at on public.scores;
create trigger scores_touch_updated_at
before update on public.scores
for each row execute procedure public.touch_updated_at();

alter table public.startups enable row level security;
alter table public.startup_sections enable row level security;
alter table public.scores enable row level security;
alter table public.score_history enable row level security;

drop policy if exists startups_owner_all on public.startups;
create policy startups_owner_all
on public.startups
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists startup_sections_owner_all on public.startup_sections;
create policy startup_sections_owner_all
on public.startup_sections
for all
using (
  exists (
    select 1 from public.startups s
    where s.id = startup_id and s.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.startups s
    where s.id = startup_id and s.user_id = auth.uid()
  )
);

drop policy if exists scores_owner_all on public.scores;
create policy scores_owner_all
on public.scores
for all
using (
  exists (
    select 1 from public.startups s
    where s.id = startup_id and s.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.startups s
    where s.id = startup_id and s.user_id = auth.uid()
  )
);

drop policy if exists score_history_owner_all on public.score_history;
create policy score_history_owner_all
on public.score_history
for all
using (
  exists (
    select 1 from public.startups s
    where s.id = startup_id and s.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.startups s
    where s.id = startup_id and s.user_id = auth.uid()
  )
);

create index if not exists idx_startups_user_id on public.startups(user_id);
create index if not exists idx_startup_sections_startup_id on public.startup_sections(startup_id);
create index if not exists idx_scores_startup_id on public.scores(startup_id);
create index if not exists idx_score_history_startup_id_created_at on public.score_history(startup_id, created_at desc);
