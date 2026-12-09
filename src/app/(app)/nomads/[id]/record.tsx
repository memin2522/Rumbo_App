import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Checkbox,
  HelperText,
  ProgressBar,
  RadioButton,
  Surface,
  Text,
  TextInput,
  TouchableRipple,
  useTheme,
} from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RumboBadge } from '@/components/RumboBadge';
import { ScreenState } from '@/components/ScreenState';
import { useAuth } from '@/context/AuthContext';
import { useCatalog } from '@/features/catalog';
import { useNomad } from '@/features/nomads';
import { progressionRepository } from '@/features/progression';
import { getErrorMessage } from '@/lib/errors';
import { newId } from '@/lib/ids';
import { levelColors, radius, screenPadding, spacing, type LevelId } from '@/theme';

const MAX_BEHAVIOR_LENGTH = 1000;
const MAX_OTHER_STRATEGY_LENGTH = 500;
const STEPS = ['Rumbo', 'Competencia', 'Nivel y comportamiento', 'Estrategias'] as const;

export default function RecordProgressionScreen() {
  const { id: nomadId } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { leader } = useAuth();
  const catalog = useCatalog();
  const nomad = useNomad(nomadId);
  // Generated once per form: a retry reuses it, so the record is never duplicated.
  const [recordId] = useState(newId);
  const [step, setStep] = useState(0);
  const [areaId, setAreaId] = useState<number | null>(null);
  const [competencyId, setCompetencyId] = useState<number | null>(null);
  const [levelId, setLevelId] = useState<LevelId | null>(null);
  const [behavior, setBehavior] = useState('');
  const [actionIds, setActionIds] = useState<number[]>([]);
  const [otherStrategy, setOtherStrategy] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options = useMemo(() => {
    const c = catalog.data;
    if (!c || areaId === null) return [];
    return c.educationalPriorities
      .filter((p) => p.growthAreaId === areaId)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .flatMap((priority) =>
        c.competencies
          .filter((x) => x.educationalPriorityId === priority.id)
          .map((competency) => ({ competency, priority })),
      );
  }, [catalog.data, areaId]);

  if (!catalog.data || !nomad.data) {
    return nomad.data === null ? (
      <ScreenState kind="empty" title="Este Nómada ya no existe" actionLabel="Volver" onAction={() => router.back()} />
    ) : (
      <ScreenState kind="loading" />
    );
  }

  const c = catalog.data;
  const area = c.growthAreas.find((a) => a.id === areaId);
  const selected = options.find((o) => o.competency.id === competencyId);
  const level = c.performanceLevels.find((l) => l.id === levelId);
  const levelActions = levelId ? c.leaderActions.filter((a) => a.performanceLevelId === levelId) : [];

  const stepValid = [
    areaId !== null,
    competencyId !== null,
    levelId !== null && behavior.trim().length > 0,
    true,
  ][step];

  function next() {
    setAttempted(true);
    if (!stepValid) return;
    setAttempted(false);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setAttempted(false);
    if (step === 0) router.back();
    else setStep((s) => s - 1);
  }

  async function save() {
    if (!leader || competencyId === null || levelId === null) return;
    setSaving(true);
    setError(null);
    try {
      await progressionRepository.createRecord(
        {
          id: recordId,
          nomadId,
          competencyId,
          performanceLevelId: levelId,
          observedBehavior: behavior,
          otherStrategy: otherStrategy.trim() || null,
          leaderActionIds: actionIds,
        },
        leader.id,
      );
      router.back();
    } catch (e) {
      // The draft stays on screen so the leader can retry.
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  const last = step === STEPS.length - 1;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: `${nomad.data.firstName} · Registro` }} />
      <View style={styles.progress}>
        <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
          {`Paso ${step + 1} de ${STEPS.length} · ${STEPS[step]}`}
        </Text>
        <ProgressBar progress={(step + 1) / STEPS.length} style={styles.bar} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {step === 0 ? (
          <>
            <Text variant="titleMedium">¿En qué rumbo observaste el avance?</Text>
            <View style={styles.grid}>
              {c.growthAreas.map((a) => {
                const isSelected = a.id === areaId;
                return (
                  <Surface
                    key={a.id}
                    elevation={isSelected ? 3 : 1}
                    style={[
                      styles.tile,
                      isSelected && { borderColor: theme.colors.primary, backgroundColor: theme.colors.primaryContainer },
                    ]}
                  >
                    <TouchableRipple
                      style={styles.tileInner}
                      borderless
                      onPress={() => {
                        if (a.id !== areaId) setCompetencyId(null);
                        setAreaId(a.id);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={`${a.name}, ${a.symbolicName}`}
                    >
                      <View style={styles.tileContent}>
                        <RumboBadge code={a.code} size="lg" />
                        <Text variant="titleSmall">{a.name}</Text>
                        <Text variant="bodySmall" style={styles.center} numberOfLines={2}>
                          {a.symbolicName}
                        </Text>
                      </View>
                    </TouchableRipple>
                  </Surface>
                );
              })}
            </View>
            <HelperText type="error" visible={attempted && areaId === null}>
              Elige un rumbo para continuar.
            </HelperText>
          </>
        ) : null}

        {step === 1 && area ? (
          <>
            <View style={styles.inlineHeader}>
              <RumboBadge code={area.code} size="sm" />
              <Text variant="titleMedium">{`${area.symbolicName}: ¿qué competencia?`}</Text>
            </View>
            <RadioButton.Group value={competencyId?.toString() ?? ''} onValueChange={(v) => setCompetencyId(Number(v))}>
              <Surface style={styles.group} elevation={1}>
                {options.map(({ competency, priority }) => {
                  const isSelected = competency.id === competencyId;
                  return (
                    <TouchableRipple
                      key={competency.id}
                      onPress={() => setCompetencyId(competency.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <View style={styles.option}>
                        <RadioButton.Android value={String(competency.id)} />
                        <View style={styles.optionText}>
                          <Text variant="titleSmall">{priority.name}</Text>
                          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                            {competency.description}
                          </Text>
                        </View>
                      </View>
                    </TouchableRipple>
                  );
                })}
              </Surface>
            </RadioButton.Group>
            <Button
              mode="text"
              icon="book-open-variant"
              onPress={() =>
                router.push({ pathname: '/competencies/[id]', params: { id: String(competencyId ?? options[0]?.competency.id) } })
              }
              disabled={options.length === 0}
            >
              Ver oportunidades sugeridas de la Cartografía
            </Button>
            <HelperText type="error" visible={attempted && competencyId === null}>
              Elige la competencia observada.
            </HelperText>
          </>
        ) : null}

        {step === 2 && selected ? (
          <>
            <Text variant="titleMedium">{`${selected.priority.name}: ¿en qué nivel?`}</Text>
            <View style={styles.levels}>
              {c.performanceLevels.map((l) => {
                const ordinal = l.id as LevelId;
                const colors = levelColors[ordinal];
                const isSelected = levelId === ordinal;
                return (
                  <Surface
                    key={l.id}
                    elevation={isSelected ? 3 : 1}
                    style={[styles.level, { borderLeftColor: colors.solid }, isSelected && { backgroundColor: colors.tint }]}
                  >
                    <TouchableRipple
                      onPress={() => {
                        if (ordinal !== levelId) setActionIds([]);
                        setLevelId(ordinal);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={`${l.code} ${l.name}, papel del adulto: ${l.adultRole}`}
                      style={styles.levelInner}
                    >
                      <View style={styles.levelContent}>
                        <Text variant="titleMedium" style={isSelected && { color: colors.onTint }}>
                          {`${l.code} · ${l.name}`}
                        </Text>
                        <Text variant="bodySmall" style={{ color: isSelected ? colors.onTint : theme.colors.onSurfaceVariant }}>
                          {`Papel del adulto: ${l.adultRole}`}
                        </Text>
                      </View>
                    </TouchableRipple>
                  </Surface>
                );
              })}
            </View>
            <HelperText type="error" visible={attempted && levelId === null}>
              Elige el nivel de desempeño.
            </HelperText>

            <TextInput
              label="Comportamiento observado"
              mode="outlined"
              multiline
              numberOfLines={5}
              value={behavior}
              onChangeText={setBehavior}
              maxLength={MAX_BEHAVIOR_LENGTH}
              error={attempted && behavior.trim().length === 0}
              style={styles.textArea}
            />
            <HelperText type={attempted && behavior.trim().length === 0 ? 'error' : 'info'} visible>
              {attempted && behavior.trim().length === 0
                ? 'Describe lo que observaste.'
                : `Describe hechos observados. No incluyas datos de salud ni otros datos sensibles. ${behavior.length}/${MAX_BEHAVIOR_LENGTH}`}
            </HelperText>
          </>
        ) : null}

        {step === 3 && level ? (
          <>
            <Text variant="titleMedium">{`¿Cómo acompañaste? (${level.adultRole})`}</Text>
            <Surface style={styles.group} elevation={1}>
              {levelActions.map((action) => (
                <Checkbox.Item
                  key={action.id}
                  mode="android"
                  position="leading"
                  label={action.description}
                  labelVariant="bodyMedium"
                  labelStyle={styles.checkboxLabel}
                  status={actionIds.includes(action.id) ? 'checked' : 'unchecked'}
                  onPress={() =>
                    setActionIds((current) =>
                      current.includes(action.id) ? current.filter((x) => x !== action.id) : [...current, action.id],
                    )
                  }
                />
              ))}
            </Surface>
            <TextInput
              label="Otra estrategia (opcional)"
              mode="outlined"
              multiline
              value={otherStrategy}
              onChangeText={setOtherStrategy}
              maxLength={MAX_OTHER_STRATEGY_LENGTH}
            />

            <Surface style={styles.summary} elevation={0}>
              <Text variant="labelLarge">Resumen</Text>
              <Text variant="bodyMedium">{`${area?.symbolicName} · ${selected?.priority.name} · ${level.code} ${level.name}`}</Text>
              <Text variant="bodySmall" numberOfLines={3} style={{ color: theme.colors.onSurfaceVariant }}>
                {behavior.trim()}
              </Text>
            </Surface>
            <HelperText type="error" visible={error !== null}>
              {error}
            </HelperText>
          </>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + spacing.sm, borderTopColor: theme.colors.outlineVariant, backgroundColor: theme.colors.background },
        ]}
      >
        <Button mode="outlined" onPress={back} style={styles.footerButton} contentStyle={styles.footerContent}>
          {step === 0 ? 'Cancelar' : 'Atrás'}
        </Button>
        {last ? (
          <Button
            mode="contained"
            icon="content-save-outline"
            onPress={save}
            loading={saving}
            disabled={saving}
            style={styles.footerButton}
            contentStyle={styles.footerContent}
          >
            Guardar
          </Button>
        ) : (
          <Button mode="contained" onPress={next} style={styles.footerButton} contentStyle={styles.footerContent}>
            Siguiente
          </Button>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  progress: { paddingHorizontal: screenPadding, paddingTop: spacing.sm, gap: spacing.xs },
  bar: { height: 6, borderRadius: radius.full },
  content: { padding: screenPadding, gap: spacing.md, paddingBottom: spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { flexBasis: '47%', flexGrow: 1, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent' },
  tileInner: { borderRadius: radius.lg },
  tileContent: { alignItems: 'center', padding: spacing.md, gap: spacing.xs },
  center: { textAlign: 'center' },
  inlineHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  group: { borderRadius: radius.lg, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'flex-start', padding: spacing.sm, gap: spacing.xs },
  optionText: { flex: 1, gap: spacing.xxs, paddingTop: spacing.sm, paddingRight: spacing.sm },
  levels: { gap: spacing.sm },
  level: { borderRadius: radius.md, borderLeftWidth: 8, overflow: 'hidden' },
  levelInner: { padding: spacing.md },
  levelContent: { gap: spacing.xxs },
  textArea: { minHeight: 120 },
  checkboxLabel: { textAlign: 'left' },
  summary: { padding: spacing.md, borderRadius: radius.md, gap: spacing.xs },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerButton: { flex: 1 },
  footerContent: { minHeight: 48 },
});
