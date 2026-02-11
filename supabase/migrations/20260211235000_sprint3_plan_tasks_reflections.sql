create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  title text not null,
  week_number int not null check (week_number between 1 and 4),
  expected_outcome text not null,
  validation_signal text not null,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reflections (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  startup_id uuid not null references public.startups(id) on delete cascade,
  reflection_text text not null,
  validation_impact text not null check (validation_impact in ('Positive', 'Neutral', 'Negative')),
  score_adjustment_recommendation int not null check (score_adjustment_recommendation between -2 and 2),
  reasoning text not null,
  created_at timestamptz not null default now()
);

drop trigger if exists tasks_touch_updated_at on public.tasks;
create trigger tasks_touch_updated_at
before update on public.tasks
for each row execute procedure public.touch_updated_at();

alter table public.tasks enable row level security;
alter table public.reflections enable row level security;

drop policy if exists tasks_owner_all on public.tasks;
create policy tasks_owner_all
on public.tasks
for all
using (
  exists (
    select 1
    from public.startups s
    where s.id = tasks.startup_id and s.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.startups s
    where s.id = tasks.startup_id and s.user_id = auth.uid()
  )
);

drop policy if exists reflections_owner_all on public.reflections;
create policy reflections_owner_all
on public.reflections
for all
using (
  exists (
    select 1
    from public.startups s
    where s.id = reflections.startup_id and s.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.startups s
    where s.id = reflections.startup_id and s.user_id = auth.uid()
  )
);

create index if not exists idx_tasks_startup_week_status_sort
  on public.tasks(startup_id, week_number, status, sort_order);
create index if not exists idx_tasks_startup_created_at
  on public.tasks(startup_id, created_at desc);
create index if not exists idx_reflections_startup_created_at
  on public.reflections(startup_id, created_at desc);
create index if not exists idx_reflections_task_id
  on public.reflections(task_id);
