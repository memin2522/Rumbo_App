// Local SQLite schema. The device is the source of truth for the UI; the sync
// engine (src/features/sync) reconciles it with Supabase.
//
// Each entry upgrades the database by one version (PRAGMA user_version).
// Never edit a released migration: append a new one.

export const MIGRATIONS: readonly string[] = [
  // v1: community data, catalog, outbox.
  `
  create table meta (
    key   text primary key not null,
    value text not null
  );

  create table growth_area (
    id            integer primary key not null,
    code          text not null,
    name          text not null,
    symbolic_name text not null,
    sort_order    integer not null
  );
  create table educational_priority (
    id             integer primary key not null,
    growth_area_id integer not null,
    name           text not null,
    sort_order     integer not null
  );
  create table competency (
    id                      integer primary key not null,
    educational_priority_id integer not null,
    description             text not null
  );
  create table performance_level (
    id         integer primary key not null,
    code       text not null,
    name       text not null,
    adult_role text not null
  );
  create table leader_action (
    id                   integer primary key not null,
    performance_level_id integer not null,
    description          text not null
  );

  create table leader (
    id           text primary key not null,
    community_id text not null,
    full_name    text not null
  );

  create table nomad (
    id           text primary key not null,
    community_id text not null,
    first_name   text not null,
    last_name    text not null,
    status       text not null,
    retired_at   text,
    created_at   text not null,
    updated_at   text not null
  );

  create table progression_record (
    id                   text primary key not null,
    nomad_id             text not null references nomad (id) on delete cascade,
    competency_id        integer not null,
    performance_level_id integer not null,
    observed_behavior    text not null,
    other_strategy       text,
    recorded_at          text not null,
    recorded_by          text not null
  );
  create index progression_record_nomad_idx on progression_record (nomad_id, recorded_at);

  create table applied_strategy (
    progression_record_id text not null references progression_record (id) on delete cascade,
    leader_action_id      integer not null,
    primary key (progression_record_id, leader_action_id)
  );

  create table badge_progress (
    id                   text primary key not null,
    nomad_id             text not null references nomad (id) on delete cascade,
    growth_area_id       integer not null,
    performance_level_id integer not null,
    awarded_at           text not null,
    awarded_by           text not null
  );
  create index badge_progress_nomad_idx on badge_progress (nomad_id, awarded_at);

  -- Local changes waiting to be pushed, in order. entity_id is the row the
  -- change is about; nomad_id groups everything that belongs to one nomad.
  create table outbox (
    seq        integer primary key autoincrement,
    kind       text not null,
    entity_id  text not null,
    nomad_id   text not null,
    payload    text not null,
    created_at text not null,
    attempts   integer not null default 0,
    last_error text
  );
  create index outbox_entity_idx on outbox (entity_id);
  create index outbox_nomad_idx on outbox (nomad_id);

  -- Changes the server rejected or that collided with another leader's
  -- change. Shown to the leader so nothing is lost silently.
  create table sync_issue (
    id         integer primary key autoincrement,
    kind       text not null,
    entity_id  text,
    message    text not null,
    created_at text not null
  );
  `,

  // v2: Cartografía Nómada content for the competency browser.
  `
  alter table growth_area add column intro text;

  create table competency_guide (
    competency_id integer primary key not null,
    title         text not null,
    tagline       text,
    source_page   integer not null
  );

  create table learning_opportunity (
    id                   integer primary key not null,
    competency_id        integer not null,
    performance_level_id integer not null,
    sort_order           integer not null,
    description          text not null
  );
  create index learning_opportunity_competency_idx on learning_opportunity (competency_id);
  `,
];

// Tables that hold the signed-in community's data. Wiped on sign-out or when
// another leader signs in on the same device.
export const COMMUNITY_TABLES = [
  'applied_strategy',
  'progression_record',
  'badge_progress',
  'nomad',
  'leader',
  'outbox',
  'sync_issue',
] as const;

export const CATALOG_TABLES = [
  'growth_area',
  'educational_priority',
  'competency',
  'performance_level',
  'leader_action',
  'competency_guide',
  'learning_opportunity',
] as const;

export type Table = (typeof COMMUNITY_TABLES)[number] | (typeof CATALOG_TABLES)[number] | 'meta';
