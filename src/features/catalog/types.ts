export type PerformanceLevelCode = 'N1' | 'N2' | 'N3';

export interface GrowthArea {
  id: number;
  code: string;
  name: string;
  symbolicName: string;
  sortOrder: number;
  /** Introduction from the Cartografía Nómada; null until synced. */
  intro: string | null;
}

export interface EducationalPriority {
  id: number;
  growthAreaId: number;
  name: string;
  sortOrder: number;
}

export interface Competency {
  id: number;
  educationalPriorityId: number;
  description: string;
}

export interface PerformanceLevel {
  id: number;
  code: PerformanceLevelCode;
  name: string;
  adultRole: string;
}

export interface LeaderAction {
  id: number;
  performanceLevelId: number;
  description: string;
}

/** Title and motivational line from the Cartografía Nómada 2026. */
export interface CompetencyGuide {
  competencyId: number;
  title: string;
  tagline: string | null;
  /** Page of the printed Cartografía, to cite the source. */
  sourcePage: number;
}

/** "Oportunidades de Aprendizaje sugeridas", two per competency and level. */
export interface LearningOpportunity {
  id: number;
  competencyId: number;
  performanceLevelId: number;
  sortOrder: number;
  description: string;
}

export interface Catalog {
  growthAreas: GrowthArea[];
  educationalPriorities: EducationalPriority[];
  competencies: Competency[];
  performanceLevels: PerformanceLevel[];
  leaderActions: LeaderAction[];
  competencyGuides: CompetencyGuide[];
  learningOpportunities: LearningOpportunity[];
}