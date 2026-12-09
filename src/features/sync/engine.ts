import type { SQLiteDatabase } from 'expo-sqlite';

import { getDb, getMeta, setMeta, write } from '@/lib/db/database';
import { CATALOG_TABLES } from '@/lib/db/schema';
import { supabase } from '@/lib/supabase';
import { completeEntry, peekOutbox, type OutboxEntry } from './outbox';

// Sync = push the outbox in order, then pull what changed on the server.
//
// Conflict model:
//   - progression records and badges are append-only with client ids: they
//     never conflict, and a retried push is a no-op on the server;
//   - nomad edits are field patches checked against the server version they
//     were based on. A concurrent edit is applied anyway (last write wins per
//     field) and reported to the leader as a sync issue;
//   - a deletion wins over any pending local change to the same nomad.

const PAGE_SIZE = 500;
// Rows are pulled by server timestamp. The overlap re-reads a short window,
// so a row whose transaction committed late is not skipped.
const PULL_OVERLAP_MS = 2 * 60 * 1000;
const CATALOG_MAX_AGE_MS = 12 * 60 * 60 * 1000;

/** The server could not be reached or asked us to try later: keep the change. */
export class TransientSyncError extends Error {}

interface PostgrestLikeError {
  code?: string;
  message?: string;
}

function isTransient(error: PostgrestLikeError, status: number | undefined): boolean {
  if (status === undefined || status === 0) return true; // network failure
  if (status === 401 || status === 408 || status === 429 || status >= 500) return true;
  return (error.code ?? '').startsWith('PGRST3'); // JWT problems
}

function fail(error: PostgrestLikeError, status: number | undefined): never {
  if (isTransient(error, status)) throw new TransientSyncError(error.message ?? 'transient');
  throw Object.assign(new Error(error.message ?? 'rejected'), { code: error.code });
}

async function logIssue(txn: SQLiteDatabase, kind: string, entityId: string | null, message: string) {
  await txn.runAsync(
    'insert into sync_issue (kind, entity_id, message, created_at) values (?, ?, ?, ?)',
    kind,
    entityId,
    message,
    new Date().toISOString(),
  );
}

async function nomadLabel(db: SQLiteDatabase, nomadId: string): Promise<string> {
  const row = await db.getFirstAsync<{ first_name: string; last_name: string }>(
    'select first_name, last_name from nomad where id = ?',
    nomadId,
  );
  return row ? `${row.first_name} ${row.last_name}` : 'un Nómada';
}

// ---------------------------------------------------------------------------
// Push

type PushResult = { serverUpdatedAt?: string };

async function pushNomadUpdate(
  entry: Extract<OutboxEntry, { kind: 'nomad.update' }>,
): Promise<PushResult> {
  const { patch, baseUpdatedAt } = entry.payload;
  const guarded = await supabase
    .from('nomad')
    .update(patch)
    .eq('id', entry.entityId)
    .eq('updated_at', baseUpdatedAt)
    .select('updated_at');
  if (guarded.error) fail(guarded.error, guarded.status);
  if (guarded.data.length === 1) return { serverUpdatedAt: guarded.data[0].updated_at as string };

  // The row changed (or vanished) since this edit was made.
  const current = await supabase
    .from('nomad')
    .select('updated_at')
    .eq('id', entry.entityId)
    .maybeSingle();
  if (current.error) fail(current.error, current.status);
  if (!current.data) {
    // Deleted elsewhere: the deletion wins; the tombstone pull removes it.
    const db = await getDb();
    const label = await nomadLabel(db, entry.entityId);
    await write(['sync_issue'], (txn) =>
      logIssue(
        txn,
        'deleted_elsewhere',
        entry.entityId,
        `Otro dirigente eliminó a ${label}; tu edición no se aplicó.`,
      ),
    );
    return {};
  }
  const forced = await supabase
    .from('nomad')
    .update(patch)
    .eq('id', entry.entityId)
    .select('updated_at')
    .single();
  if (forced.error) fail(forced.error, forced.status);
  const db = await getDb();
  const label = await nomadLabel(db, entry.entityId);
  await write(['sync_issue'], (txn) =>
    logIssue(
      txn,
      'concurrent_edit',
      entry.entityId,
      `Otro dirigente también editó a ${label}. Se guardó tu versión; revisa sus datos.`,
    ),
  );
  return { serverUpdatedAt: forced.data.updated_at as string };
}

async function pushEntry(entry: OutboxEntry): Promise<PushResult> {
  switch (entry.kind) {
    case 'nomad.insert': {
      // Upsert: if an edit was merged into this insert after a first attempt
      // reached the server, the second attempt still lands.
      const { data, error, status } = await supabase
        .from('nomad')
        .upsert(entry.payload, { onConflict: 'id' })
        .select('updated_at')
        .single();
      if (error) fail(error, status);
      return { serverUpdatedAt: data.updated_at as string };
    }
    case 'nomad.update':
      return pushNomadUpdate(entry);
    case 'nomad.delete': {
      const { error, status } = await supabase.from('nomad').delete().eq('id', entry.entityId);
      if (error) fail(error, status);
      return {};
    }
    case 'record.insert': {
      const p = entry.payload;
      const { error, status } = await supabase.rpc('record_progression', {
        p_id: p.id,
        p_nomad_id: p.nomad_id,
        p_competency_id: p.competency_id,
        p_performance_level_id: p.performance_level_id,
        p_observed_behavior: p.observed_behavior,
        p_other_strategy: p.other_strategy,
        p_recorded_at: p.recorded_at,
        p_leader_action_ids: p.leader_action_ids,
      });
      if (error) fail(error, status);
      return {};
    }
    case 'badge.insert': {
      const { error, status } = await supabase.from('badge_progress').insert(entry.payload);
      // 23505: a previous attempt already stored it.
      if (error && error.code !== '23505') fail(error, status);
      return {};
    }
  }
}

const REJECTED_MESSAGES: Record<OutboxEntry['kind'], string> = {
  'nomad.insert': 'El servidor rechazó la inscripción de {nomad}.',
  'nomad.update': 'El servidor rechazó la edición de {nomad}; se restauraron sus datos.',
  'nomad.delete': 'El servidor no permitió eliminar a {nomad}.',
  'record.insert': 'El servidor rechazó un registro de progresión de {nomad}.',
  'badge.insert': 'El servidor rechazó una insignia de {nomad}.',
};

/** A change the server will never accept: drop it, undo it locally, tell the leader. */
async function rejectEntry(entry: OutboxEntry, error: unknown) {
  const db = await getDb();
  const label = await nomadLabel(db, entry.nomadId);
  const code = (error as PostgrestLikeError).code ?? '';
  const message = REJECTED_MESSAGES[entry.kind].replace('{nomad}', label);
  await write(
    ['outbox', 'sync_issue', 'nomad', 'progression_record', 'applied_strategy', 'badge_progress'],
    async (txn) => {
      await txn.runAsync('delete from outbox where seq = ?', entry.seq);
      if (entry.kind === 'record.insert') {
        await txn.runAsync('delete from progression_record where id = ?', entry.entityId);
      } else if (entry.kind === 'badge.insert') {
        await txn.runAsync('delete from badge_progress where id = ?', entry.entityId);
      } else if (entry.kind === 'nomad.insert') {
        await txn.runAsync('delete from outbox where nomad_id = ?', entry.nomadId);
        await txn.runAsync('delete from nomad where id = ?', entry.entityId);
      }
      await logIssue(txn, `rejected:${code}`, entry.entityId, message);
    },
  );
  // An edit or delete the server refused: restore the server's version.
  if (entry.kind === 'nomad.update' || entry.kind === 'nomad.delete') {
    await refetchNomad(entry.entityId);
  }
}

async function push(): Promise<number> {
  const db = await getDb();
  let pushed = 0;
  for (;;) {
    const entry = await peekOutbox(db);
    if (!entry) return pushed;
    try {
      const { serverUpdatedAt } = await pushEntry(entry);
      await write(['outbox', 'nomad'], async (txn) => {
        await completeEntry(txn, entry, serverUpdatedAt);
        // The server version becomes the base of the next local edit.
        if (serverUpdatedAt) {
          await txn.runAsync(
            'update nomad set updated_at = ? where id = ?',
            serverUpdatedAt,
            entry.entityId,
          );
        }
      });
      pushed++;
    } catch (error) {
      if (error instanceof TransientSyncError) {
        await write(['outbox'], (txn) =>
          txn
            .runAsync(
              'update outbox set attempts = attempts + 1, last_error = ? where seq = ?',
              error.message,
              entry.seq,
            )
            .then(() => undefined),
        );
        throw error;
      }
      await rejectEntry(entry, error);
    }
  }
}

// ---------------------------------------------------------------------------
// Pull

interface NomadRow {
  id: string;
  community_id: string;
  first_name: string;
  last_name: string;
  status: string;
  retired_at: string | null;
  created_at: string;
  updated_at: string;
  synced_at: string;
}

interface RecordRow {
  id: string;
  nomad_id: string;
  competency_id: number;
  performance_level_id: number;
  observed_behavior: string;
  other_strategy: string | null;
  recorded_at: string;
  recorded_by: string;
  synced_at: string;
  applied_strategy: { leader_action_id: number }[];
}

interface BadgeRow {
  id: string;
  nomad_id: string;
  growth_area_id: number;
  performance_level_id: number;
  awarded_at: string;
  awarded_by: string;
  synced_at: string;
}

interface LeaderRow {
  id: string;
  community_id: string;
  full_name: string;
  synced_at: string;
}

// Upsert unless a local change to the same nomad is still queued: the queued
// change is newer than what the server has, and it will come back on the
// next pull after it is pushed.
async function applyNomads(txn: SQLiteDatabase, rows: NomadRow[]) {
  for (const r of rows) {
    await txn.runAsync(
      `insert into nomad (id, community_id, first_name, last_name, status, retired_at, created_at, updated_at)
       select ?, ?, ?, ?, ?, ?, ?, ?
        where not exists (select 1 from outbox where entity_id = ? and kind like 'nomad.%')
       on conflict (id) do update set
         community_id = excluded.community_id, first_name = excluded.first_name,
         last_name = excluded.last_name, status = excluded.status,
         retired_at = excluded.retired_at, created_at = excluded.created_at,
         updated_at = excluded.updated_at`,
      r.id,
      r.community_id,
      r.first_name,
      r.last_name,
      r.status,
      r.retired_at,
      r.created_at,
      r.updated_at,
      r.id,
    );
  }
}

async function applyRecords(txn: SQLiteDatabase, rows: RecordRow[]) {
  for (const r of rows) {
    const result = await txn.runAsync(
      `insert into progression_record
         (id, nomad_id, competency_id, performance_level_id, observed_behavior, other_strategy, recorded_at, recorded_by)
       select ?, ?, ?, ?, ?, ?, ?, ?
        where exists (select 1 from nomad where id = ?)
       on conflict (id) do update set
         competency_id = excluded.competency_id,
         performance_level_id = excluded.performance_level_id,
         observed_behavior = excluded.observed_behavior,
         other_strategy = excluded.other_strategy,
         recorded_at = excluded.recorded_at, recorded_by = excluded.recorded_by`,
      r.id,
      r.nomad_id,
      r.competency_id,
      r.performance_level_id,
      r.observed_behavior,
      r.other_strategy,
      r.recorded_at,
      r.recorded_by,
      r.nomad_id,
    );
    if (result.changes === 0) continue;
    await txn.runAsync('delete from applied_strategy where progression_record_id = ?', r.id);
    for (const s of r.applied_strategy) {
      await txn.runAsync(
        'insert into applied_strategy (progression_record_id, leader_action_id) values (?, ?)',
        r.id,
        s.leader_action_id,
      );
    }
  }
}

async function applyBadges(txn: SQLiteDatabase, rows: BadgeRow[]) {
  for (const r of rows) {
    await txn.runAsync(
      `insert into badge_progress (id, nomad_id, growth_area_id, performance_level_id, awarded_at, awarded_by)
       select ?, ?, ?, ?, ?, ?
        where exists (select 1 from nomad where id = ?)
       on conflict (id) do update set
         growth_area_id = excluded.growth_area_id,
         performance_level_id = excluded.performance_level_id,
         awarded_at = excluded.awarded_at, awarded_by = excluded.awarded_by`,
      r.id,
      r.nomad_id,
      r.growth_area_id,
      r.performance_level_id,
      r.awarded_at,
      r.awarded_by,
      r.nomad_id,
    );
  }
}

async function applyLeaders(txn: SQLiteDatabase, rows: LeaderRow[]) {
  for (const r of rows) {
    await txn.runAsync(
      `insert into leader (id, community_id, full_name) values (?, ?, ?)
       on conflict (id) do update set community_id = excluded.community_id, full_name = excluded.full_name`,
      r.id,
      r.community_id,
      r.full_name,
    );
  }
}

async function applyTombstones(txn: SQLiteDatabase, rows: { row_id: string }[]) {
  for (const r of rows) {
    const pending = await txn.getFirstAsync(
      "select 1 from outbox where nomad_id = ? and kind <> 'nomad.delete'",
      r.row_id,
    );
    if (pending) {
      const label = await nomadLabel(txn, r.row_id);
      await logIssue(
        txn,
        'deleted_elsewhere',
        r.row_id,
        `Otro dirigente eliminó a ${label}; sus cambios pendientes en este dispositivo se descartaron.`,
      );
    }
    await txn.runAsync('delete from outbox where nomad_id = ?', r.row_id);
    await txn.runAsync('delete from nomad where id = ?', r.row_id);
  }
}

function sinceCursor(cursor: string | null): string {
  if (!cursor) return '1970-01-01T00:00:00Z';
  return new Date(Date.parse(cursor) - PULL_OVERLAP_MS).toISOString();
}

async function pullIncremental<T extends object>(options: {
  table: string;
  select: string;
  cursorColumn: string;
  apply: (txn: SQLiteDatabase, rows: T[]) => Promise<void>;
  touches: Parameters<typeof write>[0];
}): Promise<number> {
  const cursorKey = `cursor:${options.table}`;
  const since = sinceCursor(await getMeta(cursorKey));
  let total = 0;
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error, status } = await supabase
      .from(options.table)
      .select(options.select)
      .gt(options.cursorColumn, since)
      .order(options.cursorColumn)
      .range(from, from + PAGE_SIZE - 1);
    if (error) fail(error, status);
    const rows = data as unknown as T[];
    if (rows.length === 0) break;
    const last = (rows[rows.length - 1] as Record<string, unknown>)[options.cursorColumn] as string;
    await write([...options.touches, 'meta'], async (txn) => {
      await options.apply(txn, rows);
      const previous = await txn.getFirstAsync<{ value: string }>(
        'select value from meta where key = ?',
        cursorKey,
      );
      if (!previous || Date.parse(last) > Date.parse(previous.value)) {
        await setMeta(txn, cursorKey, last);
      }
    });
    total += rows.length;
    if (rows.length < PAGE_SIZE) break;
  }
  return total;
}

// Server not migrated yet (content tables or columns missing): the app keeps
// working without the Cartografía content instead of failing the whole sync.
const MISSING_SCHEMA = new Set(['42P01', '42703', 'PGRST204', 'PGRST205']);

async function fetchContent() {
  const [intros, guides, opportunities] = await Promise.all([
    supabase.from('growth_area').select('id, intro'),
    supabase.from('competency_guide').select('competency_id, title, tagline, source_page'),
    supabase
      .from('learning_opportunity')
      .select('id, competency_id, performance_level_id, sort_order, description'),
  ]);
  for (const result of [intros, guides, opportunities]) {
    if (result.error) {
      if (MISSING_SCHEMA.has(result.error.code ?? '')) return null;
      fail(result.error, result.status);
    }
  }
  return {
    intros: (intros.data ?? []) as { id: number; intro: string | null }[],
    guides: (guides.data ?? []) as Record<string, unknown>[],
    opportunities: (opportunities.data ?? []) as Record<string, unknown>[],
  };
}

async function replaceRows(txn: SQLiteDatabase, table: string, rows: Record<string, unknown>[]) {
  await txn.runAsync(`delete from ${table}`);
  for (const row of rows) {
    const columns = Object.keys(row);
    await txn.runAsync(
      `insert into ${table} (${columns.join(', ')}) values (${columns.map(() => '?').join(', ')})`,
      ...columns.map((c) => row[c] as string | number | null),
    );
  }
}

async function pullCatalog(force: boolean) {
  const syncedAt = await getMeta('catalog_synced_at');
  const db = await getDb();
  // The content tables arrived in a later version: fill them right away.
  const content = await db.getFirstAsync<{ n: number }>('select count(*) as n from competency_guide');
  const fresh = syncedAt !== null && Date.now() - Date.parse(syncedAt) < CATALOG_MAX_AGE_MS;
  if (!force && fresh && (content?.n ?? 0) > 0) return;
  const [areas, priorities, competencies, levels, actions, programContent] = await Promise.all([
    supabase.from('growth_area').select('id, code, name, symbolic_name, sort_order'),
    supabase.from('educational_priority').select('id, growth_area_id, name, sort_order'),
    supabase.from('competency').select('id, educational_priority_id, description'),
    supabase.from('performance_level').select('id, code, name, adult_role'),
    supabase.from('leader_action').select('id, performance_level_id, description'),
    fetchContent(),
  ]);
  for (const result of [areas, priorities, competencies, levels, actions]) {
    if (result.error) fail(result.error, result.status);
  }
  await write([...CATALOG_TABLES, 'meta'], async (txn) => {
    await replaceRows(txn, 'growth_area', areas.data ?? []);
    await replaceRows(txn, 'educational_priority', priorities.data ?? []);
    await replaceRows(txn, 'competency', competencies.data ?? []);
    await replaceRows(txn, 'performance_level', levels.data ?? []);
    await replaceRows(txn, 'leader_action', actions.data ?? []);
    if (programContent) {
      for (const { id, intro } of programContent.intros) {
        await txn.runAsync('update growth_area set intro = ? where id = ?', intro, id);
      }
      await replaceRows(txn, 'competency_guide', programContent.guides);
      await replaceRows(txn, 'learning_opportunity', programContent.opportunities);
    }
    await setMeta(txn, 'catalog_synced_at', new Date().toISOString());
  });
}

async function pull(): Promise<number> {
  await pullCatalog(false);
  let total = 0;
  total += await pullIncremental<LeaderRow>({
    table: 'leader',
    select: 'id, community_id, full_name, synced_at',
    cursorColumn: 'synced_at',
    apply: applyLeaders,
    touches: ['leader'],
  });
  total += await pullIncremental<NomadRow>({
    table: 'nomad',
    select: 'id, community_id, first_name, last_name, status, retired_at, created_at, updated_at, synced_at',
    cursorColumn: 'synced_at',
    apply: applyNomads,
    touches: ['nomad'],
  });
  total += await pullIncremental<{ row_id: string; deleted_at: string }>({
    table: 'deleted_row',
    select: 'row_id, deleted_at',
    cursorColumn: 'deleted_at',
    apply: applyTombstones,
    touches: ['nomad', 'outbox', 'sync_issue', 'progression_record', 'applied_strategy', 'badge_progress'],
  });
  total += await pullIncremental<RecordRow>({
    table: 'progression_record',
    select:
      'id, nomad_id, competency_id, performance_level_id, observed_behavior, other_strategy, ' +
      'recorded_at, recorded_by, synced_at, applied_strategy(leader_action_id)',
    cursorColumn: 'synced_at',
    apply: applyRecords,
    touches: ['progression_record', 'applied_strategy'],
  });
  total += await pullIncremental<BadgeRow>({
    table: 'badge_progress',
    select: 'id, nomad_id, growth_area_id, performance_level_id, awarded_at, awarded_by, synced_at',
    cursorColumn: 'synced_at',
    apply: applyBadges,
    touches: ['badge_progress'],
  });
  return total;
}

/** Brings one nomad back to the server's version (after a rejected change). */
async function refetchNomad(id: string) {
  const { data, error, status } = await supabase
    .from('nomad')
    .select('id, community_id, first_name, last_name, status, retired_at, created_at, updated_at, synced_at')
    .eq('id', id)
    .maybeSingle();
  if (error) fail(error, status);
  await write(['nomad'], async (txn) => {
    if (data) await applyNomads(txn, [data as NomadRow]);
    else await txn.runAsync('delete from nomad where id = ?', id);
  });
}

// ---------------------------------------------------------------------------

export interface SyncResult {
  pushed: number;
  pulled: number;
}

let running: Promise<SyncResult> | null = null;
let again = false;

/**
 * Runs one sync. Calls made while a sync is running are coalesced into a
 * single follow-up run, so callers can request a sync freely.
 */
export function sync(): Promise<SyncResult> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    let result: SyncResult = { pushed: 0, pulled: 0 };
    do {
      again = false;
      const pushed = await push();
      const pulled = await pull();
      await write(['meta'], (txn) => setMeta(txn, 'last_sync_at', new Date().toISOString()));
      result = { pushed: result.pushed + pushed, pulled: result.pulled + pulled };
    } while (again);
    return result;
  })().finally(() => {
    running = null;
  });
  return running;
}

/** Downloads the catalog now, ignoring its age (first sign-in). */
export function refreshCatalog() {
  return pullCatalog(true);
}
