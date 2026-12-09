-- Rumbo: content of the Cartografía Nómada 2026 for the competency browser.
--
-- Read-only catalog, like the rest of the program content: every signed-in
-- leader can read it; only migrations and the seed write it.

alter table public.growth_area add column if not exists intro text;

-- Title and motivational line the Cartografía gives each competency.
create table if not exists public.competency_guide (
  competency_id smallint primary key references public.competency (id) on delete cascade,
  title         text not null,
  tagline       text,
  -- Page of the printed Cartografía Nómada 2026, to cite the source.
  source_page   smallint not null check (source_page > 0)
);

-- "Oportunidades de Aprendizaje sugeridas": two per competency and level.
create table if not exists public.learning_opportunity (
  id                   smallint primary key,
  competency_id        smallint not null references public.competency (id) on delete cascade,
  performance_level_id smallint not null references public.performance_level (id) on delete restrict,
  sort_order           smallint not null check (sort_order > 0),
  description          text not null check (char_length(trim(description)) > 0),
  unique (competency_id, performance_level_id, sort_order)
);
create index if not exists learning_opportunity_performance_level_id_idx
  on public.learning_opportunity (performance_level_id);

alter table public.competency_guide enable row level security;
alter table public.learning_opportunity enable row level security;

create policy "Authenticated read competency guides"
  on public.competency_guide for select to authenticated using (true);
create policy "Authenticated read learning opportunities"
  on public.learning_opportunity for select to authenticated using (true);
