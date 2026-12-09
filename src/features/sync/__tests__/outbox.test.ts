import { DatabaseSync } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import { enqueue, peekOutbox, type OutboxOp } from '../outbox';

// Minimal async adapter over Node's built-in SQLite with the expo-sqlite
// methods the outbox uses.
function openTestDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`create table outbox (
    seq integer primary key autoincrement, kind text not null, entity_id text not null,
    nomad_id text not null, payload text not null, created_at text not null,
    attempts integer not null default 0, last_error text)`);
  type Param = string | number | null;
  const adapter = {
    runAsync: async (sql: string, ...params: Param[]) => db.prepare(sql).run(...params),
    getFirstAsync: async (sql: string, ...params: Param[]) => db.prepare(sql).get(...params) ?? null,
    getAllAsync: async (sql: string, ...params: Param[]) => db.prepare(sql).all(...params),
  };
  return adapter as unknown as SQLiteDatabase;
}

async function all(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<{ kind: string; payload: string }>('select kind, payload from outbox order by seq');
  return rows.map((r) => ({ kind: r.kind, payload: JSON.parse(r.payload) }));
}

const fields = { first_name: 'Ana', last_name: 'Ruiz', status: 'active' as const, retired_at: null };
const insert: OutboxOp = {
  kind: 'nomad.insert',
  entityId: 'n1',
  nomadId: 'n1',
  payload: { id: 'n1', community_id: 'c1', ...fields },
};
const update = (patch: object, base = '2026-01-01T00:00:00Z'): OutboxOp => ({
  kind: 'nomad.update',
  entityId: 'n1',
  nomadId: 'n1',
  payload: { patch, baseUpdatedAt: base },
});
const record: OutboxOp = {
  kind: 'record.insert',
  entityId: 'r1',
  nomadId: 'n1',
  payload: {
    id: 'r1',
    nomad_id: 'n1',
    competency_id: 11,
    performance_level_id: 1,
    observed_behavior: 'x',
    other_strategy: null,
    recorded_at: '2026-01-02T00:00:00Z',
    leader_action_ids: [],
  },
};

describe('outbox coalescing', () => {
  it('folds edits into a pending insert', async () => {
    const db = openTestDb();
    await enqueue(db, insert);
    await enqueue(db, update({ first_name: 'Ana María' }));
    expect(await all(db)).toEqual([
      { kind: 'nomad.insert', payload: { ...insert.payload, first_name: 'Ana María' } },
    ]);
  });

  it('merges consecutive edits and keeps the first base version', async () => {
    const db = openTestDb();
    await enqueue(db, update({ first_name: 'A' }, 'base-1'));
    await enqueue(db, update({ last_name: 'B' }, 'base-2'));
    expect(await all(db)).toEqual([
      { kind: 'nomad.update', payload: { patch: { first_name: 'A', last_name: 'B' }, baseUpdatedAt: 'base-1' } },
    ]);
  });

  it('sends nothing when a nomad is created and deleted offline', async () => {
    const db = openTestDb();
    await enqueue(db, insert);
    await enqueue(db, record);
    await enqueue(db, { kind: 'nomad.delete', entityId: 'n1', nomadId: 'n1', payload: {} });
    expect(await all(db)).toEqual([]);
  });

  it('replaces queued changes with the delete for a synced nomad', async () => {
    const db = openTestDb();
    await enqueue(db, update({ first_name: 'A' }));
    await enqueue(db, record);
    await enqueue(db, { kind: 'nomad.delete', entityId: 'n1', nomadId: 'n1', payload: {} });
    expect(await all(db)).toEqual([{ kind: 'nomad.delete', payload: {} }]);
  });

  it('keeps records in order', async () => {
    const db = openTestDb();
    await enqueue(db, insert);
    await enqueue(db, record);
    expect((await peekOutbox(db))?.kind).toBe('nomad.insert');
    expect((await all(db)).map((r) => r.kind)).toEqual(['nomad.insert', 'record.insert']);
  });
});
