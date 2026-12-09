-- Rumbo: server-side support for the offline-first client (2026-12-09).
--
-- The app keeps a local SQLite copy of its community's data and syncs it:
--   * push: queued local changes are sent in order; every insert carries a
--     client-generated id, so a retried push never duplicates a row;
--   * pull: rows changed since the last pull are fetched by `synced_at`;
--   * deletes: a tombstone (id only, no personal data) tells other devices
--     to drop a nomad they still hold, which keeps Ley 1581 deletion real.

-- 1. Server-assigned change timestamp --------------------------------------
-- Client clocks are not trusted for sync: `recorded_at` / `awarded_at` keep
-- the moment of observation, while `synced_at` is when the server stored the
-- row. Pulls ask for `synced_at > cursor - overlap`, which tolerates rows
-- whose transaction committed after a later timestamp was handed out.

create or replace function private.touch_synced_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.synced_at := clock_timestamp();
  return new;
end;
$$;

alter table public.leader             add column if not exists synced_at timestamptz not null default now();
alter table public.nomad              add column if not exists synced_at timestamptz not null default now();
alter table public.progression_record add column if not exists synced_at timestamptz not null default now();
alter table public.badge_progress     add column if not exists synced_at timestamptz not null default now();

create trigger leader_touch_synced_at
  before insert or update on public.leader
  for each row execute function private.touch_synced_at();
create trigger nomad_touch_synced_at
  before insert or update on public.nomad
  for each row execute function private.touch_synced_at();
create trigger progression_record_touch_synced_at
  before insert or update on public.progression_record
  for each row execute function private.touch_synced_at();
create trigger badge_progress_touch_synced_at
  before insert or update on public.badge_progress
  for each row execute function private.touch_synced_at();

create index if not exists leader_synced_at_idx             on public.leader (community_id, synced_at);
create index if not exists nomad_synced_at_idx              on public.nomad (community_id, synced_at);
create index if not exists progression_record_synced_at_idx on public.progression_record (synced_at);
create index if not exists badge_progress_synced_at_idx     on public.badge_progress (synced_at);

-- 2. Tombstones ---------------------------------------------------------------
-- Only the id and the community are kept: enough to propagate the deletion,
-- nothing that identifies the person. Progression rows cascade with their
-- nomad on the server, and the client cascades them locally the same way.

create table if not exists public.deleted_row (
  table_name   text not null check (table_name = any (array['nomad'])),
  row_id       uuid not null,
  community_id uuid not null references public.community (id) on delete cascade,
  deleted_at   timestamptz not null default clock_timestamp(),
  primary key (table_name, row_id)
);
create index if not exists deleted_row_community_deleted_at_idx
  on public.deleted_row (community_id, deleted_at);

alter table public.deleted_row enable row level security;

create policy "Leaders read deletions of their community"
  on public.deleted_row for select to authenticated
  using (community_id = (select private.current_community_id()));

-- Written only by the trigger below (SECURITY DEFINER): clients have no
-- insert, update or delete policy on this table.
create or replace function private.record_nomad_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.deleted_row (table_name, row_id, community_id)
  values ('nomad', old.id, old.community_id)
  on conflict (table_name, row_id) do update set deleted_at = excluded.deleted_at;
  return old;
end;
$$;
revoke execute on function private.record_nomad_deletion() from public, anon, authenticated;

create trigger nomad_record_deletion
  after delete on public.nomad
  for each row execute function private.record_nomad_deletion();

-- 3. Atomic, idempotent progression record ------------------------------------
-- The record and its applied strategies are written in one transaction, so a
-- pull never sees a record without its strategies. SECURITY INVOKER: the
-- caller's RLS policies still decide what may be inserted. A retry of the same
-- id is a no-op.

create or replace function public.record_progression(
  p_id                   uuid,
  p_nomad_id             uuid,
  p_competency_id        smallint,
  p_performance_level_id smallint,
  p_observed_behavior    text,
  p_other_strategy       text,
  p_recorded_at          timestamptz,
  p_leader_action_ids    smallint[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.progression_record (
    id, nomad_id, competency_id, performance_level_id,
    observed_behavior, other_strategy, recorded_at
  )
  values (
    p_id, p_nomad_id, p_competency_id, p_performance_level_id,
    trim(p_observed_behavior), nullif(trim(coalesce(p_other_strategy, '')), ''),
    -- An observation cannot come from the future; clamp skewed device clocks.
    least(coalesce(p_recorded_at, now()), now())
  )
  on conflict (id) do nothing;

  insert into public.applied_strategy (progression_record_id, leader_action_id)
  select p_id, action_id
  from unnest(coalesce(p_leader_action_ids, '{}'::smallint[])) as action_id
  on conflict do nothing;
end;
$$;
revoke execute on function public.record_progression(
  uuid, uuid, smallint, smallint, text, text, timestamptz, smallint[]
) from public, anon;
grant execute on function public.record_progression(
  uuid, uuid, smallint, smallint, text, text, timestamptz, smallint[]
) to authenticated;
