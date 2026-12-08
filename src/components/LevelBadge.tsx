import { Chip } from 'react-native-paper';

import type { PerformanceLevel } from '@/features/catalog';
import { levelColors, type LevelId } from '@/theme';

// Ordinal of each level code, so colors do not depend on database ids.
const LEVEL_ORDINAL: Record<PerformanceLevel['code'], LevelId> = { N1: 1, N2: 2, N3: 3 };

interface LevelBadgeProps {
  level: PerformanceLevel | null;
}

export function LevelBadge({ level }: LevelBadgeProps) {
  if (!level) {
    return <Chip compact>Sin insignia</Chip>;
  }
  const colors = levelColors[LEVEL_ORDINAL[level.code]];
  return (
    <Chip compact style={{ backgroundColor: colors.solid }} textStyle={{ color: colors.onSolid }}>
      {`${level.code} ${level.name}`}
    </Chip>
  );
}
