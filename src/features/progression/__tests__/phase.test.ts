import { computePhase, latestLevels, nextPhaseProgress } from '../phase';

// Area id -> level id (1 = Exploración, 2 = Aplicación, 3 = Profundización).
const levels = (...values: number[]) => new Map(values.map((level, i) => [i + 1, level]));

describe('computePhase (Cartografía Nómada 2026, p. 28)', () => {
  it.each([
    ['no badges', levels(), 'aspirante'],
    ['3 explored, 1 applied', levels(1, 1, 1, 2), 'caminante'],
    ['3 explored only', levels(1, 1, 1), 'aspirante'],
    ['4 explored, none applied', levels(1, 1, 1, 1), 'aspirante'],
    ['6 explored, 2 applied', levels(1, 1, 1, 1, 2, 2), 'pionero'],
    ['5 rumbos with 2 applied', levels(1, 1, 1, 2, 2), 'caminante'],
    ['6 applied, 3 deepened', levels(2, 2, 2, 3, 3, 3), 'visionario'],
    ['6 applied, 2 deepened', levels(2, 2, 2, 2, 3, 3), 'pionero'],
    ['6 deepened', levels(3, 3, 3, 3, 3, 3), 'lider'],
  ])('%s -> %s', (_label, areaLevels, expected) => {
    expect(computePhase(areaLevels).code).toBe(expected);
  });

  it('counts a higher level towards the lower ones', () => {
    expect(computePhase(levels(3, 1, 1, 1)).code).toBe('caminante');
  });
});

describe('latestLevels', () => {
  it('keeps the most recent badge of each rumbo, even if it is lower', () => {
    const result = latestLevels([
      { growthAreaId: 1, performanceLevelId: 2, awardedAt: '2026-03-01T00:00:00Z' },
      { growthAreaId: 1, performanceLevelId: 1, awardedAt: '2026-05-01T00:00:00Z' },
      { growthAreaId: 2, performanceLevelId: 3, awardedAt: '2026-04-01T00:00:00Z' },
    ]);
    expect(result).toEqual(new Map([[1, 1], [2, 3]]));
  });
});

describe('nextPhaseProgress', () => {
  it('reports what is missing for the next phase', () => {
    const progress = nextPhaseProgress(levels(1, 1, 2));
    expect(progress.current.code).toBe('aspirante');
    expect(progress.next?.code).toBe('caminante');
    expect(progress.requirements).toEqual([
      { levelId: 1, have: 3, need: 4 },
      { levelId: 2, have: 1, need: 1 },
    ]);
  });

  it('has nothing after Líder del Sol', () => {
    const progress = nextPhaseProgress(levels(3, 3, 3, 3, 3, 3));
    expect(progress.next).toBeNull();
    expect(progress.requirements).toEqual([]);
  });
});
