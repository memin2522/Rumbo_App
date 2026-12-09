import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import type { PerformanceLevel } from '@/features/catalog';
import { levelColors, radius, spacing, type LevelId } from '@/theme';

const LEVEL_ORDINAL: Record<PerformanceLevel['code'], LevelId> = { N1: 1, N2: 2, N3: 3 };

/** Performance level pill in the official N1-N3 colors. */
export function LevelBadge({
  level,
  compact = false,
}: {
  level: PerformanceLevel | null;
  compact?: boolean;
}) {
  const theme = useTheme();
  if (!level) {
    return (
      <View style={[styles.pill, { borderColor: theme.colors.outlineVariant, borderWidth: 1 }]}>
        <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          Sin insignia
        </Text>
      </View>
    );
  }
  const colors = levelColors[LEVEL_ORDINAL[level.code]];
  return (
    <View
      style={[styles.pill, { backgroundColor: colors.solid }]}
      accessible
      accessibilityLabel={`Nivel ${level.code}, ${level.name}`}
    >
      <Text variant="labelMedium" style={{ color: colors.onSolid }}>
        {compact ? level.code : `${level.code} · ${level.name}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing.sm + spacing.xxs,
    paddingVertical: spacing.xxs,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
});
