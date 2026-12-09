import { getDb } from '@/lib/db/database';
import type { CatalogRepository } from './repository';
import type { Catalog, PerformanceLevelCode } from './types';

// The catalog is downloaded by the sync engine and read from the device.

export const localCatalogRepository: CatalogRepository = {
  async getCatalog(): Promise<Catalog> {
    const db = await getDb();
    const [areas, priorities, competencies, levels, actions, guides, opportunities] = await Promise.all([
      db.getAllAsync<{
        id: number;
        code: string;
        name: string;
        symbolic_name: string;
        sort_order: number;
        intro: string | null;
      }>('select * from growth_area order by sort_order'),
      db.getAllAsync<{ id: number; growth_area_id: number; name: string; sort_order: number }>(
        'select * from educational_priority order by growth_area_id, sort_order',
      ),
      db.getAllAsync<{ id: number; educational_priority_id: number; description: string }>(
        'select * from competency order by id',
      ),
      db.getAllAsync<{ id: number; code: PerformanceLevelCode; name: string; adult_role: string }>(
        'select * from performance_level order by id',
      ),
      db.getAllAsync<{ id: number; performance_level_id: number; description: string }>(
        'select * from leader_action order by id',
      ),
      db.getAllAsync<{ competency_id: number; title: string; tagline: string | null; source_page: number }>(
        'select * from competency_guide',
      ),
      db.getAllAsync<{
        id: number;
        competency_id: number;
        performance_level_id: number;
        sort_order: number;
        description: string;
      }>('select * from learning_opportunity order by competency_id, performance_level_id, sort_order'),
    ]);
    return {
      growthAreas: areas.map((r) => ({
        id: r.id,
        code: r.code,
        name: r.name,
        symbolicName: r.symbolic_name,
        sortOrder: r.sort_order,
        intro: r.intro,
      })),
      educationalPriorities: priorities.map((r) => ({
        id: r.id,
        growthAreaId: r.growth_area_id,
        name: r.name,
        sortOrder: r.sort_order,
      })),
      competencies: competencies.map((r) => ({
        id: r.id,
        educationalPriorityId: r.educational_priority_id,
        description: r.description,
      })),
      performanceLevels: levels.map((r) => ({
        id: r.id,
        code: r.code,
        name: r.name,
        adultRole: r.adult_role,
      })),
      leaderActions: actions.map((r) => ({
        id: r.id,
        performanceLevelId: r.performance_level_id,
        description: r.description,
      })),
      competencyGuides: guides.map((r) => ({
        competencyId: r.competency_id,
        title: r.title,
        tagline: r.tagline,
        sourcePage: r.source_page,
      })),
      learningOpportunities: opportunities.map((r) => ({
        id: r.id,
        competencyId: r.competency_id,
        performanceLevelId: r.performance_level_id,
        sortOrder: r.sort_order,
        description: r.description,
      })),
    };
  },
};
