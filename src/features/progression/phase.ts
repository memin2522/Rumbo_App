
export type PhaseCode = 'aspirante' | 'caminante' | 'pionero' | 'visionario' | 'lider';

export interface Phase {
  code: PhaseCode;
  name: string;
}

// Phase names from the Guía de Dirigente de Comunidad (p. 34, 36-37).
const PHASE_NAMES: Record<PhaseCode, string> = {
  aspirante: 'Aspirante',
  caminante: 'Nómada Caminante de los Bosques',
  pionero: 'Nómada Pionero de la Montaña',
  visionario: 'Nómada Visionario de los Ríos',
  lider: 'Nómada Líder del Sol',
};

// Phase rules from the Cartografía Nómada (2026, p. 28), the most recent
// official source. The Guía de Dirigente (p. 36-37) differs only for Pionero
// (3 + 3 instead of 4 + 2); the Cartografía prevails.
// Rules are expressed as the minimum number of growth areas at or above each
// performance level (1 = N1, 2 = N2, 3 = N3). An area at a higher level has
// already passed the lower ones, so it counts towards them too: "3 explorados
// y 1 aplicado" means at least 4 areas at N1 or above, of which at least 1 is
// at N2 or above.
type LevelCounts = Record<1 | 2 | 3, number>;

const PHASE_REQUIREMENTS: { code: PhaseCode; minAreas: LevelCounts }[] = [
  { code: 'lider', minAreas: { 1: 6, 2: 6, 3: 6 } },
  { code: 'visionario', minAreas: { 1: 6, 2: 6, 3: 3 } },
  { code: 'pionero', minAreas: { 1: 6, 2: 2, 3: 0 } },
  { code: 'caminante', minAreas: { 1: 4, 2: 1, 3: 0 } },
];

/** All phases in progression order, from Aspirante to Líder del Sol. */
export const PHASES: Phase[] = (
  ['aspirante', 'caminante', 'pionero', 'visionario', 'lider'] as const
).map((code) => ({ code, name: PHASE_NAMES[code] }));

// Current level of each growth area: the most recently awarded badge,
// which reflects the leader's current judgment.
interface AreaBadge {
  growthAreaId: number;
  performanceLevelId: number;
  awardedAt: string;
}

export function latestLevels(badges: readonly AreaBadge[]): Map<number, number> {
  const latest = new Map<number, AreaBadge>();
  for (const badge of badges) {
    const previous = latest.get(badge.growthAreaId);
    if (!previous || Date.parse(badge.awardedAt) > Date.parse(previous.awardedAt)) {
      latest.set(badge.growthAreaId, badge);
    }
  }
  return new Map([...latest].map(([areaId, badge]) => [areaId, badge.performanceLevelId]));
}

function countAtOrAbove(areaLevels: Map<number, number>): LevelCounts {
  const levels = [...areaLevels.values()];
  const count = (level: number) => levels.filter((l) => l >= level).length;
  return { 1: count(1), 2: count(2), 3: count(3) };
}

export function computePhase(areaLevels: Map<number, number>): Phase {
  const counts = countAtOrAbove(areaLevels);
  const reached = PHASE_REQUIREMENTS.find(
    ({ minAreas }) =>
      counts[1] >= minAreas[1] && counts[2] >= minAreas[2] && counts[3] >= minAreas[3],
  );
  const code = reached?.code ?? 'aspirante';
  return { code, name: PHASE_NAMES[code] };
}

export interface PhaseProgress {
  current: Phase;
  /** Null once the nomad is Líder del Sol. */
  next: Phase | null;
  /** For each level the next phase asks for: rumbos reached vs. required. */
  requirements: { levelId: 1 | 2 | 3; have: number; need: number }[];
}

/** What the nomad already has and still needs for the next phase. */
export function nextPhaseProgress(areaLevels: Map<number, number>): PhaseProgress {
  const current = computePhase(areaLevels);
  const index = PHASES.findIndex((p) => p.code === current.code);
  const next = PHASES[index + 1] ?? null;
  if (!next) return { current, next, requirements: [] };
  const rule = PHASE_REQUIREMENTS.find((r) => r.code === next.code)!;
  const counts = countAtOrAbove(areaLevels);
  const requirements = ([1, 2, 3] as const)
    .filter((levelId) => rule.minAreas[levelId] > 0)
    .map((levelId) => ({
      levelId,
      have: Math.min(counts[levelId], rule.minAreas[levelId]),
      need: rule.minAreas[levelId],
    }));
  return { current, next, requirements };
}