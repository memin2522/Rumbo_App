-- Rumbo: initial schema.
--
-- Reconstructed on 2026-12-08 from the live database, where it was applied
-- through the SQL editor (no migration history existed). It reproduces the
-- live tables, constraints, indexes, functions and triggers.

-- ---------------------------------------------------------------------------
-- Organization
-- ---------------------------------------------------------------------------

create table public.scout_group (
  id              uuid primary key default gen_random_uuid(),
  number          integer not null unique check (number > 0),
  name            text not null check (char_length(trim(name)) > 0),
  -- FK to leader is added below: leader is created after this table.
  group_leader_id uuid unique
);

create table public.community (
  id       uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.scout_group (id) on delete restrict,
  name     text not null check (char_length(trim(name)) > 0)
);

-- A leader is an app user: its id is the Supabase Auth user id.
create table public.leader (
  id           uuid primary key references auth.users (id) on delete cascade,
  community_id uuid not null references public.community (id) on delete restrict,
  full_name    text not null check (char_length(trim(full_name)) > 0),
  position     text,
  created_at   timestamptz not null default now()
);

alter table public.scout_group
  add constraint scout_group_group_leader_id_fkey
  foreign key (group_leader_id) references public.leader (id) on delete set null;

create index community_group_id_idx on public.community (group_id);
create index leader_community_id_idx on public.leader (community_id);

-- ---------------------------------------------------------------------------
-- Nomads (minimal data only, Ley 1581 de 2012)
-- ---------------------------------------------------------------------------

create table public.nomad (
  id           uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.community (id) on delete restrict,
  first_name   text not null check (char_length(trim(first_name)) > 0),
  last_name    text not null check (char_length(trim(last_name)) > 0),
  status       text not null default 'active' check (status = any (array['active', 'retired'])),
  retired_at   timestamptz,
  created_at   timestamptz not null default now(),
  created_by   uuid not null references public.leader (id) on delete restrict,
  updated_at   timestamptz not null default now(),
  updated_by   uuid not null references public.leader (id) on delete restrict,
  constraint nomad_retired_consistency check ((status = 'retired') = (retired_at is not null))
);

create index nomad_community_id_idx on public.nomad (community_id);

-- ---------------------------------------------------------------------------
-- Normative catalog (read-only from the app; loaded by seed.sql)
-- ---------------------------------------------------------------------------

create table public.growth_area (
  id            smallint primary key,
  code          text not null unique,
  name          text not null unique,
  symbolic_name text not null unique,
  sort_order    smallint not null unique
);

create table public.educational_priority (
  id             smallint primary key,
  growth_area_id smallint not null references public.growth_area (id) on delete restrict,
  name           text not null,
  sort_order     smallint not null,
  unique (growth_area_id, sort_order)
);

create table public.competency (
  id                      smallint primary key,
  educational_priority_id smallint not null references public.educational_priority (id) on delete restrict,
  description             text not null
);

-- id doubles as the level ordinal (1 = N1, 2 = N2, 3 = N3).
create table public.performance_level (
  id         smallint primary key check (id >= 1 and id <= 3),
  code       text not null unique check (code = any (array['N1', 'N2', 'N3'])),
  name       text not null unique,
  adult_role text not null unique
);

create table public.leader_action (
  id                   smallint primary key,
  performance_level_id smallint not null references public.performance_level (id) on delete restrict,
  description          text not null
);

create index educational_priority_growth_area_id_idx on public.educational_priority (growth_area_id);
create index competency_educational_priority_id_idx on public.competency (educational_priority_id);
create index leader_action_performance_level_id_idx on public.leader_action (performance_level_id);

-- ---------------------------------------------------------------------------
-- Progression (append-only: corrections are new rows)
-- ---------------------------------------------------------------------------

create table public.progression_record (
  id                   uuid primary key default gen_random_uuid(),
  nomad_id             uuid not null references public.nomad (id) on delete cascade,
  competency_id        smallint not null references public.competency (id) on delete restrict,
  performance_level_id smallint not null references public.performance_level (id) on delete restrict,
  observed_behavior    text not null check (
    char_length(trim(observed_behavior)) >= 1 and char_length(trim(observed_behavior)) <= 1000
  ),
  other_strategy       text check (
    other_strategy is null
    or (char_length(trim(other_strategy)) >= 1 and char_length(trim(other_strategy)) <= 500)
  ),
  recorded_at          timestamptz not null default now(),
  recorded_by          uuid not null default auth.uid() references public.leader (id) on delete restrict
);

create table public.applied_strategy (
  progression_record_id uuid not null references public.progression_record (id) on delete cascade,
  leader_action_id      smallint not null references public.leader_action (id) on delete restrict,
  primary key (progression_record_id, leader_action_id)
);

create table public.badge_progress (
  id                   uuid primary key default gen_random_uuid(),
  nomad_id             uuid not null references public.nomad (id) on delete cascade,
  growth_area_id       smallint not null references public.growth_area (id) on delete restrict,
  performance_level_id smallint not null references public.performance_level (id) on delete restrict,
  awarded_at           timestamptz not null default now(),
  awarded_by           uuid not null default auth.uid() references public.leader (id) on delete restrict
);

create index progression_record_nomad_id_idx on public.progression_record (nomad_id);
create index progression_record_competency_id_idx on public.progression_record (competency_id);
create index applied_strategy_leader_action_id_idx on public.applied_strategy (leader_action_id);
create index badge_progress_nomad_id_idx on public.badge_progress (nomad_id);

-- ---------------------------------------------------------------------------
-- Integrity triggers
-- ---------------------------------------------------------------------------

-- Audit fields: the author always comes from the session; the client cannot
-- forge it or alter creation data.
create or replace function public.set_audit_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(auth.uid(), new.created_by);
    new.created_at := coalesce(new.created_at, now());
  else
    new.created_at := old.created_at;
    new.created_by := old.created_by;
  end if;
  new.updated_by := coalesce(auth.uid(), new.updated_by, new.created_by);
  new.updated_at := now();
  return new;
end;
$$;

create trigger nomad_set_audit_fields
  before insert or update on public.nomad
  for each row execute function public.set_audit_fields();

-- The group leader must belong to a community of the group they lead.
create or replace function public.check_group_leader_membership()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.group_leader_id is not null and not exists (
    select 1
    from public.leader l
    join public.community c on c.id = l.community_id
    where l.id = new.group_leader_id
      and c.group_id = new.id
  ) then
    raise exception 'Group leader % must belong to a community of group %',
      new.group_leader_id, new.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger scout_group_check_group_leader
  before insert or update of group_leader_id on public.scout_group
  for each row execute function public.check_group_leader_membership();

-- A group leader cannot move to a community outside the group they lead.
create or replace function public.check_leader_community_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.community_id is distinct from old.community_id and exists (
    select 1
    from public.scout_group g
    where g.group_leader_id = new.id
      and g.id <> (select c.group_id from public.community c where c.id = new.community_id)
  ) then
    raise exception 'Leader % leads a group and cannot move to a community outside it',
      new.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger leader_check_community_change
  before update of community_id on public.leader
  for each row execute function public.check_leader_community_change();
