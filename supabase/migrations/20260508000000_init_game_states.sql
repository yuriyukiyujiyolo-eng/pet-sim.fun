-- Game state — one JSONB row per signed-in user.
create table if not exists public.game_states (
  user_id    uuid        primary key references auth.users(id) on delete cascade,
  state      jsonb       not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-bump updated_at on every UPDATE.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_game_states_updated_at on public.game_states;
create trigger touch_game_states_updated_at
  before update on public.game_states
  for each row execute function public.touch_updated_at();

-- RLS — each user only sees & writes their own row.
alter table public.game_states enable row level security;

drop policy if exists "users see own state"   on public.game_states;
drop policy if exists "users insert own state" on public.game_states;
drop policy if exists "users update own state" on public.game_states;

create policy "users see own state"
  on public.game_states for select
  using (auth.uid() = user_id);

create policy "users insert own state"
  on public.game_states for insert
  with check (auth.uid() = user_id);

create policy "users update own state"
  on public.game_states for update
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);
