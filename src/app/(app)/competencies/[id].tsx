import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { RumboBadge } from '@/components/RumboBadge';
import { ScreenState } from '@/components/ScreenState';
import { useCatalog } from '@/features/catalog';
import { levelColors, radius, screenPadding, spacing, type LevelId } from '@/theme';

export default function CompetencyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const competencyId = Number(id);
  const theme = useTheme();
  const catalog = useCatalog();

  if (!catalog.data) return <ScreenState kind="loading" />;
  const c = catalog.data;
  const competency = c.competencies.find((x) => x.id === competencyId);
  const priority = competency && c.educationalPriorities.find((p) => p.id === competency.educationalPriorityId);
  const area = priority && c.growthAreas.find((a) => a.id === priority.growthAreaId);
  if (!competency || !priority || !area) {
    return <ScreenState kind="empty" title="Competencia no encontrada" />;
  }
  const guide = c.competencyGuides.find((g) => g.competencyId === competencyId);
  const opportunities = c.learningOpportunities.filter((o) => o.competencyId === competencyId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: priority.name }} />

      <View style={styles.hero}>
        <RumboBadge code={area.code} size="lg" />
        <View style={styles.flex}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            {area.symbolicName}
          </Text>
          <Text variant="headlineSmall" accessibilityRole="header">
            {guide?.title ?? priority.name}
          </Text>
        </View>
      </View>
      {guide?.tagline ? (
        <Text variant="bodyLarge" style={[styles.tagline, { color: theme.colors.secondary }]}>
          {guide.tagline}
        </Text>
      ) : null}

      <Surface style={styles.statement} elevation={1}>
        <Text variant="labelLarge">Competencia</Text>
        <Text variant="bodyLarge">{competency.description}</Text>
      </Surface>

      <Text variant="titleMedium" accessibilityRole="header">
        Oportunidades de aprendizaje sugeridas
      </Text>
      {opportunities.length === 0 ? (
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          El contenido de la Cartografía aún no está en este dispositivo. Se descargará en la próxima
          sincronización.
        </Text>
      ) : null}
      {c.performanceLevels.map((level) => {
        const ordinal = level.id as LevelId;
        const colors = levelColors[ordinal];
        const items = opportunities.filter((o) => o.performanceLevelId === level.id);
        const actions = c.leaderActions.filter((a) => a.performanceLevelId === level.id);
        if (items.length === 0) return null;
        return (
          <Surface key={level.id} style={styles.level} elevation={1}>
            <View style={[styles.levelHeader, { backgroundColor: colors.solid }]}>
              <Text variant="titleSmall" style={{ color: colors.onSolid }}>
                {`${level.code} · ${level.name}`}
              </Text>
              <Text variant="labelMedium" style={{ color: colors.onSolid }}>
                {`Papel del adulto: ${level.adultRole}`}
              </Text>
            </View>
            <View style={styles.levelBody}>
              {items.map((o) => (
                <View key={o.id} style={styles.bullet}>
                  <View style={[styles.dot, { backgroundColor: colors.solid }]} />
                  <Text variant="bodyMedium" style={styles.flex}>
                    {o.description}
                  </Text>
                </View>
              ))}
              <Text variant="labelLarge" style={styles.actionsTitle}>
                {`Cómo ${level.adultRole.toLowerCase()} como dirigente`}
              </Text>
              {actions.map((a) => (
                <Text key={a.id} variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {`• ${a.description}`}
                </Text>
              ))}
            </View>
          </Surface>
        );
      })}

      {guide ? (
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {`Fuente: Cartografía Nómada 2026, p. ${guide.sourcePage}. Competencia: Guía para el Dirigente de Comunidad.`}
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: screenPadding, gap: spacing.md, paddingBottom: spacing.xxl },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  tagline: {},
  statement: { padding: spacing.md, borderRadius: radius.lg, gap: spacing.xs },
  level: { borderRadius: radius.lg, overflow: 'hidden' },
  levelHeader: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: spacing.xxs },
  levelBody: { padding: spacing.md, gap: spacing.sm },
  bullet: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: radius.full, marginTop: 7 },
  actionsTitle: { marginTop: spacing.sm },
});
