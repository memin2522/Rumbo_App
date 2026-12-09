import { CATALOG_TABLES } from '@/lib/db/schema';
import { useLiveQuery } from '@/lib/db/useLiveQuery';
import { localCatalogRepository } from './localCatalogRepository';
import type { CatalogRepository } from './repository';

export const catalogRepository: CatalogRepository = localCatalogRepository;

const getCatalog = () => catalogRepository.getCatalog();

/** The catalog, kept current by sync. Empty until the first sync completes. */
export function useCatalog() {
  return useLiveQuery(CATALOG_TABLES, getCatalog);
}

export type { CatalogRepository } from './repository';
export type {
  Catalog,
  Competency,
  CompetencyGuide,
  EducationalPriority,
  GrowthArea,
  LeaderAction,
  LearningOpportunity,
  PerformanceLevel,
  PerformanceLevelCode,
} from './types';
