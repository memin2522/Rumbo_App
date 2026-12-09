import type { SQLiteDatabase } from 'expo-sqlite';

import { enqueue, type NomadPatch } from '@/features/sync/outbox';
import { getDb, write } from '@/lib/db/database';
import { newId } from '@/lib/ids';
import type { NomadRepository } from './repository';
import type { Nomad, NomadStatus } from './types';

interface NomadRow {
  id: string;
  community_id: string;
  first_name: string;
  last_name: string;
  status: NomadStatus;
  retired_at: string | null;
  created_at: string;
  updated_at: string;
  pending: number;
}

const SELECT = `
  select n.*, exists (select 1 from outbox o where o.nomad_id = n.id) as pending
  from nomad n`;

function toNomad(row: NomadRow): Nomad {
  return {
    id: row.id,
    communityId: row.community_id,
    firstName: row.first_name,
    lastName: row.last_name,
    status: row.status,
    retiredAt: row.retired_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    pendingSync: row.pending === 1,
  };
}

const TABLES = ['nomad', 'outbox'] as const;

async function patchNomad(id: string, patch: NomadPatch) {
  await write(TABLES, async (txn: SQLiteDatabase) => {
    const current = await txn.getFirstAsync<{ updated_at: string }>(
      'select updated_at from nomad where id = ?',
      id,
    );
    if (!current) throw new Error('Nomad not found');
    const columns = Object.keys(patch) as (keyof NomadPatch)[];
    await txn.runAsync(
      `update nomad set ${columns.map((c) => `${c} = ?`).join(', ')} where id = ?`,
      ...columns.map((c) => patch[c] ?? null),
      id,
    );
    await enqueue(txn, {
      kind: 'nomad.update',
      entityId: id,
      nomadId: id,
      payload: { patch, baseUpdatedAt: current.updated_at },
    });
  });
}

export const localNomadRepository: NomadRepository = {
  async list() {
    const db = await getDb();
    const rows = await db.getAllAsync<NomadRow>(
      `${SELECT} order by n.last_name collate nocase, n.first_name collate nocase`,
    );
    return rows.map(toNomad);
  },

  async getById(id) {
    const db = await getDb();
    const row = await db.getFirstAsync<NomadRow>(`${SELECT} where n.id = ?`, id);
    return row ? toNomad(row) : null;
  },

  async create(communityId, input) {
    const now = new Date().toISOString();
    const nomad: Nomad = {
      id: newId(),
      communityId,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      status: 'active',
      retiredAt: null,
      createdAt: now,
      updatedAt: now,
      pendingSync: true,
    };
    await write(TABLES, async (txn) => {
      await txn.runAsync(
        `insert into nomad (id, community_id, first_name, last_name, status, retired_at, created_at, updated_at)
         values (?, ?, ?, ?, 'active', null, ?, ?)`,
        nomad.id,
        communityId,
        nomad.firstName,
        nomad.lastName,
        now,
        now,
      );
      await enqueue(txn, {
        kind: 'nomad.insert',
        entityId: nomad.id,
        nomadId: nomad.id,
        payload: {
          id: nomad.id,
          community_id: communityId,
          first_name: nomad.firstName,
          last_name: nomad.lastName,
          status: 'active',
          retired_at: null,
        },
      });
    });
    return nomad;
  },

  update(id, input) {
    return patchNomad(id, {
      first_name: input.firstName.trim(),
      last_name: input.lastName.trim(),
    });
  },

  retire(id) {
    return patchNomad(id, { status: 'retired', retired_at: new Date().toISOString() });
  },

  reactivate(id) {
    return patchNomad(id, { status: 'active', retired_at: null });
  },

  async remove(id) {
    // Local cascade removes the progression too, as the server does.
    await write([...TABLES, 'progression_record', 'applied_strategy', 'badge_progress'], async (txn) => {
      await txn.runAsync('delete from nomad where id = ?', id);
      await enqueue(txn, { kind: 'nomad.delete', entityId: id, nomadId: id, payload: {} });
    });
  },
};
