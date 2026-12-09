-- Rumbo: fixes reported by the Supabase database linter (2026-12-08).
-- Applied to the live database on 2026-12-08.

-- 1. current_community_id() is SECURITY DEFINER and lived in the API-exposed
--    `public` schema, so it was callable at /rest/v1/rpc/current_community_id
--    (lint 0029). Move it to a schema the Data API does not expose.
--    Policies reference the function by OID, so they keep working unchanged.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.current_community_id() set schema private;

revoke execute on function private.current_community_id() from public, anon;
grant execute on function private.current_community_id() to authenticated;

-- 2. Cover the foreign keys that had no index (lint 0001).
create index if not exists badge_progress_growth_area_id_idx
  on public.badge_progress (growth_area_id);
create index if not exists badge_progress_performance_level_id_idx
  on public.badge_progress (performance_level_id);
create index if not exists badge_progress_awarded_by_idx
  on public.badge_progress (awarded_by);
create index if not exists nomad_created_by_idx
  on public.nomad (created_by);
create index if not exists nomad_updated_by_idx
  on public.nomad (updated_by);
create index if not exists progression_record_performance_level_id_idx
  on public.progression_record (performance_level_id);
create index if not exists progression_record_recorded_by_idx
  on public.progression_record (recorded_by);

-- 3. Leaked password protection (HaveIBeenPwned) is an Auth setting, not SQL:
--    Dashboard > Authentication > Password security.
