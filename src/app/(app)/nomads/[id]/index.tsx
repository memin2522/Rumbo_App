import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, IconButton, Surface, Text, useTheme } from 'react-native-paper';

import { LevelBadge } from '@/components/LevelBadge';
import { PendingChip } from '@/components/PendingChip';
import { PhaseCard } from '@/components/PhaseCard';
import { RumboBadge } from '@/components/RumboBadge';
import { ScreenState } from '@/components/ScreenState';
import { useCatalog } from '@/features/catalog';
import { useNomad } from '@/features/nomads';
import { latestLevels, nextPhaseProgress, useNomadProgress } from '@/features/progression';
import { formatDate, formatRelativeDay } from '@/lib/format';
import { radius, screenPadding, spacing } from '@/theme';

export default function NomadProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const nomad = useNomad(id);
  const catalog = useCatalog();
  const progress = useNomadProgress(id);

  const view = useMemo(() => {
    if (!catalog.data || !progress.data) return null;
    const areaLevels = latestLevels(progress.data.badges);
    const c = catalog.data;
    return {
      areaLevels,
      phase: nextPhaseProgress(areaLevels),
      levelById: new Map(c.performanceLevels.map((l) => [l.id, l])),
      areaById: new Map(c.growthAreas.map((a) => [a.id, a])),
      priorityById: new Map(c.educationalPriorities.map((p) => [p.id, p])),
      competencyById: new Map(c.competencies.map((x) => [x.id, x])),
      actionById: new Map(c.leaderActions.map((a) => [a.id, a])),
    };
  }, [catalog.data, progress.data]);

  if (nomad.data === null) {
    return (
      <ScreenState
        kind="empty"
        icon="account-off-outline"
        title="Este Nómada ya no existe"
        message="Pudo haber sido eliminado en este u otro dispositivo."
        actionLabel="Volver a la lista"
        onAction={() => router.dismissTo('/')}
      />
    );
  }
  if (!nomad.data || !view || !catalog.data || !progress.data) {
    return <ScreenState kind="loading" />;
  }

  const n = nomad.data;
  const isActive = n.status === 'active';
  const { records, badges } = progress.data;
  const latestBadgeByArea = new Map<number, (typeof badges)[number]>();
  for (const b of badges) if (!latestBadgeByArea.has(b.growthAreaId)) latestBadgeByArea.set(b.growthAreaId, b);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton
              icon="pencil-outline"
              accessibilityLabel="Editar datos del Nómada"
              onPress={() => router.push({ pathname: '/nomads/[id]/edit', params: { id } })}
            />
          ),
        }}
      />

      <View style={styles.titleBlock}>
        <Text variant="headlineMedium" accessibilityRole="header">
          {`${n.firstName} ${n.lastName}`}
        </Text>
        <View style={styles.meta}>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {isActive ? `Inscrito el ${formatDate(n.createdAt)}` : `Retirado el ${formatDate(n.retiredAt ?? n.updatedAt)}`}
          </Text>
          {n.pendingSync ? <PendingChip /> : null}
        </View>
      </View>

      <PhaseCard progress={view.phase} retired={!isActive} />

      {isActive ? (
        <View style={styles.actions}>
          <Button
            mode="contained"
            icon="clipboard-text-outline"
            contentStyle={styles.actionContent}
            onPress={() => router.push({ pathname: '/nomads/[id]/record', params: { id } })}
          >
            Registrar progresión
          </Button>
          <Button
            mode="contained-tonal"
            icon="shield-star-outline"
            contentStyle={styles.actionContent}
            onPress={() => router.push({ pathname: '/nomads/[id]/badge', params: { id } })}
          >
            Otorgar insignia de rumbo
          </Button>
        </View>
      ) : null}

      <Text variant="titleMedium" style={styles.sectionTitle} accessibilityRole="header">
        Rumbos
      </Text>
      <View style={styles.grid}>
        {catalog.data.growthAreas.map((area) => {
          const levelId = view.areaLevels.get(area.id);
          const level = levelId ? (view.levelById.get(levelId) ?? null) : null;
          const badge = latestBadgeByArea.get(area.id);
          return (
            <Surface
              key={area.id}
              style={[styles.tile, !level && { opacity: 0.75 }]}
              elevation={1}
              accessible
              accessibilityLabel={`${area.symbolicName}, ${level ? `${level.code} ${level.name}` : 'sin insignia'}`}
            >
              <RumboBadge code={area.code} size="md" />
              <Text variant="titleSmall" numberOfLines={1}>
                {area.name}
              </Text>
              <LevelBadge level={level} compact />
              {badge ? (
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {formatRelativeDay(badge.awardedAt)}
                </Text>
              ) : null}
            </Surface>
          );
        })}
      </View>

      <Text variant="titleMedium" style={styles.sectionTitle} accessibilityRole="header">
        {`Historial de progresión (${records.length})`}
      </Text>
      {records.length === 0 ? (
        <Surface style={styles.emptyHistory} elevation={0}>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {isActive
              ? 'Aún no hay registros. Cuando observes un comportamiento ligado a una competencia, regístralo aquí.'
              : 'No hay registros.'}
          </Text>
        </Surface>
      ) : (
        <Surface style={styles.history} elevation={1}>
          {records.map((record, index) => {
            const competency = view.competencyById.get(record.competencyId);
            const priority = competency ? view.priorityById.get(competency.educationalPriorityId) : undefined;
            const area = priority ? view.areaById.get(priority.growthAreaId) : undefined;
            const level = view.levelById.get(record.performanceLevelId) ?? null;
            const strategies = [
              ...record.leaderActionIds
                .map((actionId) => view.actionById.get(actionId)?.description)
                .filter((d): d is string => d !== undefined),
              ...(record.otherStrategy ? [record.otherStrategy] : []),
            ];
            return (
              <View key={record.id}>
                {index > 0 ? <Divider /> : null}
                <View style={styles.record}>
                  <View style={styles.recordHeader}>
                    {area ? <RumboBadge code={area.code} size="sm" /> : null}
                    <View style={styles.recordTitle}>
                      <Text variant="titleSmall">{priority?.name ?? 'Competencia'}</Text>
                      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                        {`${area?.name ?? ''} · ${formatRelativeDay(record.recordedAt)}${record.recordedByName ? ` · ${record.recordedByName}` : ''}`}
                      </Text>
                    </View>
                    <LevelBadge level={level} compact />
                  </View>
                  <Text variant="bodyMedium">{record.observedBehavior}</Text>
                  {strategies.length > 0 ? (
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {`Estrategias: ${strategies.join(' · ')}`}
                    </Text>
                  ) : null}
                  {record.pendingSync ? <PendingChip /> : null}
                </View>
              </View>
            );
          })}
        </Surface>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: screenPadding, paddingBottom: spacing.xxl, gap: spacing.md },
  titleBlock: { gap: spacing.xs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  actions: { gap: spacing.sm },
  actionContent: { minHeight: 48 },
  sectionTitle: { marginTop: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    flexBasis: '31%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  emptyHistory: { padding: spacing.md, borderRadius: radius.md },
  history: { borderRadius: radius.lg, overflow: 'hidden' },
  record: { padding: spacing.md, gap: spacing.sm },
  recordHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  recordTitle: { flex: 1 },
});
