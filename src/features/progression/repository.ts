import type {
  BadgeAward,
  BadgeLevel,
  NewBadgeAward,
  NewProgressionRecord,
  ProgressionRecord,
} from './types';

// Inserts are local and queued for sync; the author is the signed-in leader.
export interface ProgressionRepository {
  listRecords(nomadId: string): Promise<ProgressionRecord[]>;
  createRecord(input: NewProgressionRecord, leaderId: string): Promise<void>;
  listBadges(nomadId: string): Promise<BadgeAward[]>;
  listAllBadgeLevels(): Promise<BadgeLevel[]>;
  lastRecordDates(): Promise<Map<string, string>>;
  awardBadge(input: NewBadgeAward, leaderId: string): Promise<void>;
}
