import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Icon, Surface, Text, TouchableRipple, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LevelBadge } from '@/components/LevelBadge';
import { PhaseBadge } from '@/components/PhaseBadge';
import { RumboBadge } from '@/components/RumboBadge';
import { ScreenState } from '@/components/ScreenState';
import { useAuth } from '@/context/AuthContext';
import { useCatalog } from '@/features/catalog';
import { useNomad } from '@/features/nomads';
import { computePhase, latestLevels, progressionRepository, useNomadProgress } from '@/features/progression';
import { getErrorMessage } from '@/lib/errors';
import { newId } from '@/lib/ids';
import { levelColors, radius, screenPadding, spacing, type LevelId } from '@/theme';

export default function AwardBadgeScreen() {
  const { id: nomadId } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { leader } = useAuth();
  const catalog = useCatalog();
  const nomad = useNomad(nomadId);
  const progress = useNomadProgress(nomadId);
  // Generated once per form: a retry reuses it, so the badge is never duplicated.
  const [badgeId] = useState(newId);
  const [areaId, setAreaId] = useState<number | null>(null);
  const [levelId, setLevelId] = useState<LevelId | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const areaLevels = useMemo(() => latestLevels(progress.data?.badges ?? []), [progress.data]);
  const currentPhase = useMemo(() => computePhase(areaLevels), [areaLevels]);
  const resultingPhase = useMemo(() => {
    if (areaId === null || levelId === null) return null;
    const next = new Map(areaLevels);
    next.set(areaId, levelId);
    return computePhase(next);
  }, [areaLevels, areaId, levelId]);

  if (!catalog.data || !nomad.data || !progress.data) {
    return nomad.data === null ? (
      <ScreenState kind="empty" title="Este Nómada ya no existe" actionLabel="Volver" onAction={() => router.back()} />
    ) : (
      <ScreenState kind="loading" />
    );
  }

  const c = catalog.data;
  const area = c.growthAreas.find((a) => a.id === areaId);
  const level = c.performanceLevels.find((l) => l.id === levelId);
  const currentLevelId = areaId !== null ? areaLevels.get(areaId) : undefined;
  const sameLevel = levelId !== null && levelId === currentLevelId;
  const phaseChanges = resultingPhase !== null && resultingPhase.code !== currentPhase.code;

  function confirm() {
    setAttempted(true);
    if (!area || !level || sameLevel) return;
    Alert.alert(
      'Otorgar insignia',
      `${nomad.data?.firstName} recibirá el ${area.symbolicName} en ${level.code} ${level.name}.` +
        (phaseChanges && resultingPhase ? `\n\nAlcanzará la fase ${resultingPhase.name}.` : ''),
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Otorgar', onPress: () => void save() },
      ],
    );
  }

  async function save() {
    if (!leader || areaId === null || levelId === null) return;
    setSaving(true);
    setError(null);
    try {
      await progressionRepository.awardBadge(
        { id: badgeId, nomadId, growthAreaId: areaId, performanceLevelId: levelId },
        leader.id,
      );
      router.back();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title: `${nomad.data.firstName} · Insignia` }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          El nivel de cada rumbo lo defines tú, a partir de los comportamientos observados en sus
          competencias. Las insignias las firman el Jefe de Grupo y el Jefe de Unidad.
        </Text>

        <Text variant="titleMedium" accessibilityRole="header">
          Rumbo
        </Text>
        <Surface style={styles.group} elevation={1}>
          {c.growthAreas.map((a, index) => {
            const isSelected = a.id === areaId;
            const lvl = areaLevels.get(a.id);
            const current = c.performanceLevels.find((l) => l.id === lvl) ?? null;
            return (
              <TouchableRipple
                key={a.id}
                onPress={() => {
                  setAreaId(a.id);
                  setLevelId(null);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${a.symbolicName}, nivel actual ${current ? current.code : 'ninguno'}`}
                style={[
                  index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.outlineVariant },
                  isSelected && { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <View style={styles.areaRow}>
                  <RumboBadge code={a.code} size="md" />
                  <View style={styles.areaText}>
                    <Text variant="titleSmall">{a.name}</Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {a.symbolicName}
                    </Text>
                  </View>
                  <LevelBadge level={current} compact />
                </View>
              </TouchableRipple>
            );
          })}
        </Surface>
        <HelperText type="error" visible={attempted && areaId === null}>
          Elige el rumbo.
        </HelperText>

        {area ? (
          <>
            <Text variant="titleMedium" accessibilityRole="header">
              Nuevo nivel
            </Text>
            <View style={styles.levels}>
              {c.performanceLevels.map((l) => {
                const ordinal = l.id as LevelId;
                const colors = levelColors[ordinal];
                const isSelected = levelId === ordinal;
                const isCurrent = currentLevelId === ordinal;
                return (
                  <Surface
                    key={l.id}
                    elevation={isSelected ? 3 : 1}
                    style={[styles.level, { borderColor: isSelected ? colors.solid : 'transparent' }, isSelected && { backgroundColor: colors.tint }]}
                  >
                    <TouchableRipple
                      onPress={() => setLevelId(ordinal)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected, disabled: isCurrent }}
                      disabled={isCurrent}
                      style={styles.levelInner}
                    >
                      <View style={[styles.levelContent, isCurrent && styles.disabled]}>
                        <View style={[styles.levelDot, { backgroundColor: colors.solid }]} />
                        <Text variant="titleSmall" style={isSelected && { color: colors.onTint }}>
                          {l.code}
                        </Text>
                        <Text variant="bodySmall" style={[styles.center, isSelected && { color: colors.onTint }]}>
                          {isCurrent ? 'Actual' : l.name}
                        </Text>
                      </View>
                    </TouchableRipple>
                  </Surface>
                );
              })}
            </View>
            <HelperText type="error" visible={attempted && (levelId === null || sameLevel)}>
              {sameLevel ? 'El rumbo ya tiene ese nivel.' : 'Elige el nuevo nivel.'}
            </HelperText>
          </>
        ) : null}

        <Surface style={styles.preview} elevation={0}>
          <View style={styles.phaseCol}>
            <PhaseBadge code={currentPhase.code} size="md" />
            <Text variant="labelMedium" style={styles.center}>
              {currentPhase.name}
            </Text>
          </View>
          <Icon source="arrow-right" size={24} color={theme.colors.onSurfaceVariant} />
          <View style={styles.phaseCol}>
            {resultingPhase ? (
              <>
                <PhaseBadge code={resultingPhase.code} size="md" />
                <Text variant="labelMedium" style={styles.center}>
                  {phaseChanges ? resultingPhase.name : 'Sin cambio de fase'}
                </Text>
              </>
            ) : (
              <Text variant="bodySmall" style={[styles.center, { color: theme.colors.onSurfaceVariant }]}>
                Elige rumbo y nivel para ver el efecto en la fase
              </Text>
            )}
          </View>
        </Surface>
        <HelperText type="error" visible={error !== null}>
          {error}
        </HelperText>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + spacing.sm, borderTopColor: theme.colors.outlineVariant },
        ]}
      >
        <Button
          mode="contained"
          icon="shield-star-outline"
          onPress={confirm}
          loading={saving}
          disabled={saving}
          contentStyle={styles.footerContent}
        >
          Otorgar insignia
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: screenPadding, gap: spacing.sm, paddingBottom: spacing.xl },
  group: { borderRadius: radius.lg, overflow: 'hidden' },
  areaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm, paddingRight: spacing.md },
  areaText: { flex: 1 },
  levels: { flexDirection: 'row', gap: spacing.sm },
  level: { flex: 1, borderRadius: radius.md, borderWidth: 2 },
  levelInner: { borderRadius: radius.md },
  levelContent: { alignItems: 'center', padding: spacing.md, gap: spacing.xs },
  levelDot: { width: 20, height: 20, borderRadius: radius.full },
  disabled: { opacity: 0.4 },
  center: { textAlign: 'center' },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    padding: spacing.md,
    borderRadius: radius.lg,
    marginTop: spacing.sm,
  },
  phaseCol: { flex: 1, alignItems: 'center', gap: spacing.xs },
  footer: { paddingHorizontal: screenPadding, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  footerContent: { minHeight: 48 },
});
