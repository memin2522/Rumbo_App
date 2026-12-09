import { useLiveQuery } from '@/lib/db/useLiveQuery';
import { localProgressionRepository } from './localProgressionRepository';
import { computePhase, latestLevels } from './phase';
import type { ProgressionRepository } from './repository';

export const progressionRepository: ProgressionRepository = localProgressionRepository;

async function loadNomadProgress(nomadId: string) {
  const [records, badges] = await Promise.all([
    progressionRepository.listRecords(nomadId),
    progressionRepository.listBadges(nomadId),
  ]);
  return { records, badges };
}

/** Records and badges of one nomad, newest first. */
export function useNomadProgress(nomadId: string) {
  return useLiveQuery(
    ['progression_record', 'applied_strategy', 'badge_progress', 'leader', 'outbox'],
    loadNomadProgress,
    nomadId,
  );
}

async function loadCommunityProgress() {
  const [badges, lastRecords] = await Promise.all([
    progressionRepository.listAllBadgeLevels(),
    progressionRepository.lastRecordDates(),
  ]);
  const byNomad = new Map<string, typeof badges>();
  for (const badge of badges) {
    const list = byNomad.get(badge.nomadId) ?? [];
    list.push(badge);
    byNomad.set(badge.nomadId, list);
  }
  const phases = new Map(
    [...byNomad].map(([nomadId, list]) => [nomadId, computePhase(latestLevels(list))]),
  );
  return { phases, lastRecords };
}

/** Phase and last record date of every nomad, for the community list. */
export function useCommunityProgress() {
  return useLiveQuery(['progression_record', 'badge_progress'], loadCommunityProgress);
}

export {
  computePhase,
  latestLevels,
  nextPhaseProgress,
  PHASES,
} from './phase';
export type { Phase, PhaseCode, PhaseProgress } from './phase';
export type { ProgressionRepository } from './repository';
export type {
  BadgeAward,
  BadgeLevel,
  NewBadgeAward,
  NewProgressionRecord,
  ProgressionRecord,
} from './types';
