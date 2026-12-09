import { enqueue } from '@/features/sync/outbox';
import { getDb, write } from '@/lib/db/database';
import type { ProgressionRepository } from './repository';

interface RecordRow {
  id: string;
  nomad_id: string;
  competency_id: number;
  performance_level_id: number;
  observed_behavior: string;
  other_strategy: string | null;
  recorded_at: string;
  recorded_by: string;
  leader_name: string | null;
  action_ids: string | null;
  pending: number;
}

interface BadgeRow {
  id: string;
  nomad_id: string;
  growth_area_id: number;
  performance_level_id: number;
  awarded_at: string;
  awarded_by: string;
  leader_name: string | null;
  pending: number;
}

export const localProgressionRepository: ProgressionRepository = {
  async listRecords(nomadId) {
    const db = await getDb();
    const rows = await db.getAllAsync<RecordRow>(
      `select r.*, l.full_name as leader_name,
              (select group_concat(s.leader_action_id) from applied_strategy s
                where s.progression_record_id = r.id) as action_ids,
              exists (select 1 from outbox o where o.entity_id = r.id) as pending
         from progression_record r
         left join leader l on l.id = r.recorded_by
        where r.nomad_id = ?
        order by r.recorded_at desc`,
      nomadId,
    );
    return rows.map((r) => ({
      id: r.id,
      nomadId: r.nomad_id,
      competencyId: r.competency_id,
      performanceLevelId: r.performance_level_id,
      observedBehavior: r.observed_behavior,
      otherStrategy: r.other_strategy,
      leaderActionIds: r.action_ids ? r.action_ids.split(',').map(Number) : [],
      recordedAt: r.recorded_at,
      recordedBy: r.recorded_by,
      recordedByName: r.leader_name ?? '',
      pendingSync: r.pending === 1,
    }));
  },

  async createRecord(input, leaderId) {
    const recordedAt = new Date().toISOString();
    const observedBehavior = input.observedBehavior.trim();
    const otherStrategy = input.otherStrategy?.trim() || null;
    await write(['progression_record', 'applied_strategy', 'outbox'], async (txn) => {
      // A retry of the same form reuses the id: never a duplicate.
      const existing = await txn.getFirstAsync('select 1 from progression_record where id = ?', input.id);
      if (existing) return;
      await txn.runAsync(
        `insert into progression_record
           (id, nomad_id, competency_id, performance_level_id, observed_behavior, other_strategy, recorded_at, recorded_by)
         values (?, ?, ?, ?, ?, ?, ?, ?)`,
        input.id,
        input.nomadId,
        input.competencyId,
        input.performanceLevelId,
        observedBehavior,
        otherStrategy,
        recordedAt,
        leaderId,
      );
      for (const actionId of input.leaderActionIds) {
        await txn.runAsync(
          'insert or ignore into applied_strategy (progression_record_id, leader_action_id) values (?, ?)',
          input.id,
          actionId,
        );
      }
      await enqueue(txn, {
        kind: 'record.insert',
        entityId: input.id,
        nomadId: input.nomadId,
        payload: {
          id: input.id,
          nomad_id: input.nomadId,
          competency_id: input.competencyId,
          performance_level_id: input.performanceLevelId,
          observed_behavior: observedBehavior,
          other_strategy: otherStrategy,
          recorded_at: recordedAt,
          leader_action_ids: input.leaderActionIds,
        },
      });
    });
  },

  async listBadges(nomadId) {
    const db = await getDb();
    const rows = await db.getAllAsync<BadgeRow>(
      `select b.*, l.full_name as leader_name,
              exists (select 1 from outbox o where o.entity_id = b.id) as pending
         from badge_progress b
         left join leader l on l.id = b.awarded_by
        where b.nomad_id = ?
        order by b.awarded_at desc`,
      nomadId,
    );
    return rows.map((r) => ({
      id: r.id,
      nomadId: r.nomad_id,
      growthAreaId: r.growth_area_id,
      performanceLevelId: r.performance_level_id,
      awardedAt: r.awarded_at,
      awardedBy: r.awarded_by,
      awardedByName: r.leader_name ?? '',
      pendingSync: r.pending === 1,
    }));
  },

  async listAllBadgeLevels() {
    const db = await getDb();
    const rows = await db.getAllAsync<{
      nomad_id: string;
      growth_area_id: number;
      performance_level_id: number;
      awarded_at: string;
    }>('select nomad_id, growth_area_id, performance_level_id, awarded_at from badge_progress');
    return rows.map((r) => ({
      nomadId: r.nomad_id,
      growthAreaId: r.growth_area_id,
      performanceLevelId: r.performance_level_id,
      awardedAt: r.awarded_at,
    }));
  },

  async lastRecordDates() {
    const db = await getDb();
    const rows = await db.getAllAsync<{ nomad_id: string; last: string }>(
      'select nomad_id, max(recorded_at) as last from progression_record group by nomad_id',
    );
    return new Map(rows.map((r) => [r.nomad_id, r.last]));
  },

  async awardBadge(input, leaderId) {
    const awardedAt = new Date().toISOString();
    await write(['badge_progress', 'outbox'], async (txn) => {
      const existing = await txn.getFirstAsync('select 1 from badge_progress where id = ?', input.id);
      if (existing) return;
      await txn.runAsync(
        `insert into badge_progress (id, nomad_id, growth_area_id, performance_level_id, awarded_at, awarded_by)
         values (?, ?, ?, ?, ?, ?)`,
        input.id,
        input.nomadId,
        input.growthAreaId,
        input.performanceLevelId,
        awardedAt,
        leaderId,
      );
      await enqueue(txn, {
        kind: 'badge.insert',
        entityId: input.id,
        nomadId: input.nomadId,
        payload: {
          id: input.id,
          nomad_id: input.nomadId,
          growth_area_id: input.growthAreaId,
          performance_level_id: input.performanceLevelId,
          awarded_at: awardedAt,
        },
      });
    });
  },
};
