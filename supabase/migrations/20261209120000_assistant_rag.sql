-- Rumbo: knowledge base for the normative assistant (RAG), 2026-12-09.
--
-- The program documents (Guía del Dirigente, Cartografía Nómada, Proyecto
-- Educativo, perfil del Jefe de Comunidad) are split into chunks, embedded
-- with Voyage `voyage-4` (1024 dimensions, multilingual) and searched with a
-- hybrid of vector similarity and Spanish full-text search.
--
-- Only the `assistant` Edge Function reads this table, with the service role.
-- Clients have no access: no RLS policy grants anything to anon/authenticated.
-- No personal data of nomads or leaders is ever stored here.

create extension if not exists vector with schema extensions;

create table if not exists public.knowledge_chunk (
  id           bigint generated always as identity primary key,
  -- Stable document key, e.g. 'guia-dirigente', 'cartografia-nomada'.
  source       text not null,
  source_title text not null,
  -- Printed page number, used for citations.
  page         integer not null check (page > 0),
  -- Position of the chunk in its document.
  chunk_index  integer not null check (chunk_index >= 0),
  content      text not null check (char_length(content) > 0),
  embedding    extensions.vector(1024) not null,
  fts          tsvector generated always as (to_tsvector('spanish', content)) stored,
  created_at   timestamptz not null default now(),
  unique (source, chunk_index)
);

create index if not exists knowledge_chunk_embedding_idx
  on public.knowledge_chunk using hnsw (embedding extensions.vector_cosine_ops);
create index if not exists knowledge_chunk_fts_idx
  on public.knowledge_chunk using gin (fts);

alter table public.knowledge_chunk enable row level security;
revoke all on public.knowledge_chunk from anon, authenticated;

-- The two functions below live in `public` because the Edge Function calls
-- them through the Data API (RPC), which does not expose `private`. They are
-- SECURITY INVOKER and only service_role may execute them.

-- Hybrid search with reciprocal rank fusion: vector neighbours and keyword
-- matches each produce a ranking; a chunk ranked well by either comes first.
create or replace function public.match_knowledge(
  query_embedding extensions.vector(1024),
  query_text      text,
  match_count     integer default 8
)
returns table (
  id           bigint,
  source       text,
  source_title text,
  page         integer,
  content      text,
  score        double precision
)
language sql
stable
set search_path = ''
as $$
  with semantic as (
    select c.id, row_number() over (order by c.embedding operator(extensions.<=>) query_embedding) as rank
    from public.knowledge_chunk c
    order by c.embedding operator(extensions.<=>) query_embedding
    limit match_count * 3
  ),
  keyword as (
    select c.id,
           row_number() over (order by ts_rank_cd(c.fts, websearch_to_tsquery('spanish', query_text)) desc) as rank
    from public.knowledge_chunk c
    where c.fts @@ websearch_to_tsquery('spanish', query_text)
    order by ts_rank_cd(c.fts, websearch_to_tsquery('spanish', query_text)) desc
    limit match_count * 3
  ),
  fused as (
    select coalesce(s.id, k.id) as id,
           coalesce(1.0 / (60 + s.rank), 0) + coalesce(1.0 / (60 + k.rank), 0) as score
    from semantic s
    full outer join keyword k on k.id = s.id
  )
  select c.id, c.source, c.source_title, c.page, c.content, f.score
  from fused f
  join public.knowledge_chunk c on c.id = f.id
  order by f.score desc
  limit match_count;
$$;

revoke execute on function public.match_knowledge(extensions.vector, text, integer)
  from public, anon, authenticated;
grant execute on function public.match_knowledge(extensions.vector, text, integer) to service_role;

-- Per-leader daily quota, so a pilot cannot run up the API bill. Only the
-- count per day is stored, never the questions.
create table if not exists public.assistant_usage (
  leader_id uuid not null references public.leader (id) on delete cascade,
  day       date not null default (now() at time zone 'America/Bogota')::date,
  count     integer not null default 0 check (count >= 0),
  primary key (leader_id, day)
);
alter table public.assistant_usage enable row level security;
revoke all on public.assistant_usage from anon, authenticated;

create or replace function public.assistant_take_quota(p_leader_id uuid, p_daily_limit integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  used integer;
begin
  insert into public.assistant_usage as u (leader_id, day, count)
  values (p_leader_id, (now() at time zone 'America/Bogota')::date, 1)
  on conflict (leader_id, day) do update set count = u.count + 1
  returning u.count into used;
  return used <= p_daily_limit;
end;
$$;
revoke execute on function public.assistant_take_quota(uuid, integer) from public, anon, authenticated;
grant execute on function public.assistant_take_quota(uuid, integer) to service_role;
