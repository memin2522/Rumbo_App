import type { SQLiteDatabase } from 'expo-sqlite';

// Local changes waiting to be pushed to Supabase, in the order they were made.

export interface NomadFields {
  first_name: string;
  last_name: string;
  status: 'active' | 'retired';
  retired_at: string | null;
}

export type NomadPatch = Partial<NomadFields>;

export interface NomadInsertPayload extends NomadFields {
  id: string;
  community_id: string;
}

export interface NomadUpdatePayload {
  patch: NomadPatch;
  /** Server `updated_at` the edit was based on, to detect concurrent edits. */
  baseUpdatedAt: string;
}

export interface RecordInsertPayload {
  id: string;
  nomad_id: string;
  competency_id: number;
  performance_level_id: number;
  observed_behavior: string;
  other_strategy: string | null;
  recorded_at: string;
  leader_action_ids: number[];
}

export interface BadgeInsertPayload {
  id: string;
  nomad_id: string;
  growth_area_id: number;
  performance_level_id: number;
  awarded_at: string;
}

export type OutboxOp =
  | { kind: 'nomad.insert'; entityId: string; nomadId: string; payload: NomadInsertPayload }
  | { kind: 'nomad.update'; entityId: string; nomadId: string; payload: NomadUpdatePayload }
  | { kind: 'nomad.delete'; entityId: string; nomadId: string; payload: Record<string, never> }
  | { kind: 'record.insert'; entityId: string; nomadId: string; payload: RecordInsertPayload }
  | { kind: 'badge.insert'; entityId: string; nomadId: string; payload: BadgeInsertPayload };

export type OutboxEntry = OutboxOp & { seq: number; attempts: number };

interface OutboxRow {
  seq: number;
  kind: OutboxOp['kind'];
  entity_id: string;
  nomad_id: string;
  payload: string;
  attempts: number;
}

function toEntry(row: OutboxRow): OutboxEntry {
  return {
    seq: row.seq,
    kind: row.kind,
    entityId: row.entity_id,
    nomadId: row.nomad_id,
    attempts: row.attempts,
    payload: JSON.parse(row.payload),
  } as OutboxEntry;
}

async function append(txn: SQLiteDatabase, op: OutboxOp) {
  await txn.runAsync(
    'insert into outbox (kind, entity_id, nomad_id, payload, created_at) values (?, ?, ?, ?, ?)',
    op.kind,
    op.entityId,
    op.nomadId,
    JSON.stringify(op.payload),
    new Date().toISOString(),
  );
}

async function findPending(txn: SQLiteDatabase, entityId: string, kind: OutboxOp['kind']) {
  const row = await txn.getFirstAsync<OutboxRow>(
    'select * from outbox where entity_id = ? and kind = ? order by seq limit 1',
    entityId,
    kind,
  );
  return row ? toEntry(row) : null;
}

async function replacePayload(txn: SQLiteDatabase, seq: number, payload: unknown) {
  await txn.runAsync('update outbox set payload = ? where seq = ?', JSON.stringify(payload), seq);
}

/**
 * Queues a change. Changes that have not reached the server yet are merged,
 * so the queue stays short and the server sees the final intent:
 *   - edits to a nomad that is still queued for creation fold into the insert;
 *   - consecutive edits fold into one patch that keeps the first base version;
 *   - deleting a nomad drops its other queued changes (the server cascades),
 *     and if the nomad never reached the server, nothing is sent at all.
 */
export async function enqueue(txn: SQLiteDatabase, op: OutboxOp): Promise<void> {
  if (op.kind === 'nomad.update') {
    const insert = await findPending(txn, op.entityId, 'nomad.insert');
    if (insert && insert.kind === 'nomad.insert') {
      await replacePayload(txn, insert.seq, { ...insert.payload, ...op.payload.patch });
      return;
    }
    const update = await findPending(txn, op.entityId, 'nomad.update');
    if (update && update.kind === 'nomad.update') {
      await replacePayload(txn, update.seq, {
        patch: { ...update.payload.patch, ...op.payload.patch },
        baseUpdatedAt: update.payload.baseUpdatedAt,
      });
      return;
    }
  }

  if (op.kind === 'nomad.delete') {
    const insert = await findPending(txn, op.entityId, 'nomad.insert');
    await txn.runAsync('delete from outbox where nomad_id = ?', op.nomadId);
    if (insert) return;
  }

  await append(txn, op);
}

export async function peekOutbox(db: SQLiteDatabase): Promise<OutboxEntry | null> {
  const row = await db.getFirstAsync<OutboxRow>('select * from outbox order by seq limit 1');
  return row ? toEntry(row) : null;
}

export async function countOutbox(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ n: number }>('select count(*) as n from outbox');
  return row?.n ?? 0;
}

/**
 * Removes a pushed change. If the leader edited the same nomad while the push
 * was in flight, `enqueue` merged that edit into this entry: the entry is then
 * kept (to be sent again) and rebased on the server version just written.
 */
export async function completeEntry(
  txn: SQLiteDatabase,
  entry: OutboxEntry,
  serverUpdatedAt?: string,
): Promise<void> {
  const sent = JSON.stringify(entry.payload);
  const result = await txn.runAsync(
    'delete from outbox where seq = ? and payload = ?',
    entry.seq,
    sent,
  );
  if (result.changes > 0 || entry.kind !== 'nomad.update' || !serverUpdatedAt) return;
  const row = await txn.getFirstAsync<OutboxRow>('select * from outbox where seq = ?', entry.seq);
  if (!row) return;
  const current = toEntry(row);
  if (current.kind !== 'nomad.update') return;
  await replacePayload(txn, entry.seq, { ...current.payload, baseUpdatedAt: serverUpdatedAt });
}
