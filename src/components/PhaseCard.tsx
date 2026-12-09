import { StyleSheet, View } from 'react-native';
import { ProgressBar, Surface, Text, useTheme } from 'react-native-paper';

import type { PhaseProgress } from '@/features/progression';
import { levelColors, radius, spacing } from '@/theme';
import { PhaseBadge } from './PhaseBadge';

const LEVEL_LABEL = { 1: 'Exploración', 2: 'Aplicación', 3: 'Profundización' } as const;

/** Current phase and how far the nomad is from the next one. */
export function PhaseCard({ progress, retired }: { progress: PhaseProgress; retired?: boolean }) {
  const theme = useTheme();
  const { current, next, requirements } = progress;

  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.header}>
        <PhaseBadge code={current.code} size="lg" />
        <View style={styles.headerText}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            {retired ? 'Fase alcanzada · Retirado' : 'Fase de progresión'}
          </Text>
          <Text variant="titleLarge" accessibilityRole="header">
            {current.name}
          </Text>
        </View>
      </View>

      {next ? (
        <View style={styles.next}>
          <Text variant="titleSmall">{`Para ${next.name}`}</Text>
          {requirements.map(({ levelId, have, need }) => {
            const done = have >= need;
            return (
              <View
                key={levelId}
                style={styles.requirement}
                accessible
                accessibilityLabel={`${have} de ${need} rumbos en ${LEVEL_LABEL[levelId]} o más`}
              >
                <View style={styles.requirementText}>
                  <Text variant="bodyMedium">{`Rumbos en ${LEVEL_LABEL[levelId]} o más`}</Text>
                  <Text variant="labelLarge" style={{ color: done ? theme.colors.primary : theme.colors.onSurface }}>
                    {`${have}/${need}`}
                  </Text>
                </View>
                <ProgressBar
                  progress={need === 0 ? 1 : have / need}
                  color={levelColors[levelId].solid}
                  style={[styles.bar, { backgroundColor: theme.colors.surfaceVariant }]}
                />
              </View>
            );
          })}
        </View>
      ) : (
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          Completó la progresión: los seis rumbos en Profundización.
        </Text>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1, gap: spacing.xxs },
  next: { gap: spacing.sm },
  requirement: { gap: spacing.xs },
  requirementText: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  bar: { height: 8, borderRadius: radius.full },
});
