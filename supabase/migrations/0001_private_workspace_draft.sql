-- DRAFT — NOT APPLIED. Design artifact for the v2 Private TA Workspace (ROADMAP).
-- Requires an approved identity provider and database before use.
-- Every table is owner-only through row-level security; there is no shared or
-- public read path, and no table holds student records or grades.

create table if not exists public.ta_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  status text not null check (status in ('backlog','assigned','in-progress','awaiting-review','completed')),
  priority text not null check (priority in ('low','medium','high','critical')),
  category text not null,
  due_date date,
  evidence text not null default '' check (char_length(evidence) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ta_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('ta','development')),
  category text not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  minutes integer not null check (minutes between 1 and 720),
  source text not null check (source in ('timer','manual')),
  note text not null default '' check (char_length(note) <= 500),
  check (ended_at > started_at)
);

create table if not exists public.ta_session_corrections (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.ta_sessions (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (char_length(reason) >= 3),
  previous jsonb not null,
  corrected_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  detail text not null default '',
  at timestamptz not null default now()
);

alter table public.ta_tasks enable row level security;
alter table public.ta_sessions enable row level security;
alter table public.ta_session_corrections enable row level security;
alter table public.audit_events enable row level security;

create policy "owner reads tasks"   on public.ta_tasks for select using (owner_id = auth.uid());
create policy "owner writes tasks"  on public.ta_tasks for all    using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner reads sessions"  on public.ta_sessions for select using (owner_id = auth.uid());
create policy "owner writes sessions" on public.ta_sessions for all    using (owner_id = auth.uid()) with check (owner_id = auth.uid());
-- Corrections and audit events are append-only for the owner.
create policy "owner reads corrections"   on public.ta_session_corrections for select using (owner_id = auth.uid());
create policy "owner appends corrections" on public.ta_session_corrections for insert with check (owner_id = auth.uid());
create policy "owner reads audit"   on public.audit_events for select using (owner_id = auth.uid());
create policy "owner appends audit" on public.audit_events for insert with check (owner_id = auth.uid());
