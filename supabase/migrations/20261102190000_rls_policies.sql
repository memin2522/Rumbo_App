-- Rumbo: Row Level Security.
--
-- Reconstructed on 2026-12-08 from the live database.
-- Every policy filters by the community of the signed-in leader. A signed-in
-- user with no row in public.leader sees nothing. Without an explicit
-- policy, access is denied. Groups, communities, leaders and the catalog are
-- managed by the administrator (service role, not subject to RLS).

-- Community of the signed-in leader. SECURITY DEFINER so policies can read
-- public.leader without recursing into its own policy.
create or replace function public.current_community_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select l.community_id
  from public.leader l
  where l.id = auth.uid();
$$;

revoke execute on function public.current_community_id() from public, anon;
grant execute on function public.current_community_id() to authenticated;

alter table public.scout_group enable row level security;
alter table public.community enable row level security;
alter table public.leader enable row level security;
alter table public.nomad enable row level security;
alter table public.growth_area enable row level security;
alter table public.educational_priority enable row level security;
alter table public.competency enable row level security;
alter table public.performance_level enable row level security;
alter table public.leader_action enable row level security;
alter table public.progression_record enable row level security;
alter table public.applied_strategy enable row level security;
alter table public.badge_progress enable row level security;

-- ---------------------------------------------------------------------------
-- Organization: read-only, own group / community
-- ---------------------------------------------------------------------------

create policy "Leaders read their own group"
  on public.scout_group for select to authenticated
  using (id = (
    select c.group_id from public.community c
    where c.id = (select public.current_community_id())
  ));

create policy "Leaders read their own community"
  on public.community for select to authenticated
  using (id = (select public.current_community_id()));

create policy "Leaders read leaders of their community"
  on public.leader for select to authenticated
  using (community_id = (select public.current_community_id()));

-- ---------------------------------------------------------------------------
-- Nomads: full CRUD within the leader's community; cannot be moved out
-- ---------------------------------------------------------------------------

create policy "Leaders read nomads of their community"
  on public.nomad for select to authenticated
  using (community_id = (select public.current_community_id()));

create policy "Leaders create nomads in their community"
  on public.nomad for insert to authenticated
  with check (community_id = (select public.current_community_id()));

create policy "Leaders update nomads of their community"
  on public.nomad for update to authenticated
  using (community_id = (select public.current_community_id()))
  with check (community_id = (select public.current_community_id()));

create policy "Leaders delete nomads of their community"
  on public.nomad for delete to authenticated
  using (community_id = (select public.current_community_id()));

-- ---------------------------------------------------------------------------
-- Catalog: readable by every signed-in user
-- ---------------------------------------------------------------------------

create policy "Authenticated read growth areas"
  on public.growth_area for select to authenticated using (true);

create policy "Authenticated read educational priorities"
  on public.educational_priority for select to authenticated using (true);

create policy "Authenticated read competencies"
  on public.competency for select to authenticated using (true);

create policy "Authenticated read performance levels"
  on public.performance_level for select to authenticated using (true);

create policy "Authenticated read leader actions"
  on public.leader_action for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Progression: read and insert only, with the signed-in leader as author.
-- No update or delete policies: rows are removed only by the cascade when a
-- nomad is deleted.
-- ---------------------------------------------------------------------------

create policy "Leaders read progression of their community"
  on public.progression_record for select to authenticated
  using (exists (
    select 1 from public.nomad n
    where n.id = progression_record.nomad_id
      and n.community_id = (select public.current_community_id())
  ));

create policy "Leaders record progression in their community"
  on public.progression_record for insert to authenticated
  with check (
    recorded_by = (select auth.uid())
    and exists (
      select 1 from public.nomad n
      where n.id = progression_record.nomad_id
        and n.community_id = (select public.current_community_id())
    )
  );

create policy "Leaders read strategies of their community"
  on public.applied_strategy for select to authenticated
  using (exists (
    select 1
    from public.progression_record pr
    join public.nomad n on n.id = pr.nomad_id
    where pr.id = applied_strategy.progression_record_id
      and n.community_id = (select public.current_community_id())
  ));

create policy "Authors attach strategies to their records"
  on public.applied_strategy for insert to authenticated
  with check (exists (
    select 1
    from public.progression_record pr
    join public.nomad n on n.id = pr.nomad_id
    where pr.id = applied_strategy.progression_record_id
      and pr.recorded_by = (select auth.uid())
      and n.community_id = (select public.current_community_id())
  ));

create policy "Leaders read badges of their community"
  on public.badge_progress for select to authenticated
  using (exists (
    select 1 from public.nomad n
    where n.id = badge_progress.nomad_id
      and n.community_id = (select public.current_community_id())
  ));

create policy "Leaders award badges in their community"
  on public.badge_progress for insert to authenticated
  with check (
    awarded_by = (select auth.uid())
    and exists (
      select 1 from public.nomad n
      where n.id = badge_progress.nomad_id
        and n.community_id = (select public.current_community_id())
    )
  );
