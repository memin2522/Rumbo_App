import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { Divider, Icon, Searchbar, Text, TouchableRipple, useTheme } from 'react-native-paper';

import { RumboBadge } from '@/components/RumboBadge';
import { ScreenState } from '@/components/ScreenState';
import { useCatalog, type GrowthArea } from '@/features/catalog';
import { screenPadding, spacing } from '@/theme';

interface Row {
  competencyId: number;
  priorityName: string;
  title: string | null;
  searchText: string;
}

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

export default function CompetenciesScreen() {
  const theme = useTheme();
  const catalog = useCatalog();
  const [query, setQuery] = useState('');

  const sections = useMemo(() => {
    const c = catalog.data;
    if (!c) return [];
    const guideById = new Map(c.competencyGuides.map((g) => [g.competencyId, g]));
    const needle = normalize(query.trim());
    return c.growthAreas
      .map((area) => {
        const data: Row[] = c.educationalPriorities
          .filter((p) => p.growthAreaId === area.id)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .flatMap((p) =>
            c.competencies
              .filter((x) => x.educationalPriorityId === p.id)
              .map((x) => {
                const guide = guideById.get(x.id);
                return {
                  competencyId: x.id,
                  priorityName: p.name,
                  title: guide?.title ?? null,
                  searchText: normalize(`${area.name} ${area.symbolicName} ${p.name} ${guide?.title ?? ''} ${x.description}`),
                };
              }),
          )
          .filter((row) => needle === '' || row.searchText.includes(needle));
        return { area, data };
      })
      .filter((section) => section.data.length > 0);
  }, [catalog.data, query]);

  if (!catalog.data) return <ScreenState kind="loading" />;

  return (
    <SectionList
      sections={sections}
      keyExtractor={(row) => String(row.competencyId)}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Las 22 competencias del programa, con las oportunidades de aprendizaje que sugiere la
            Cartografía Nómada para cada nivel.
          </Text>
          <Searchbar placeholder="Buscar competencia" value={query} onChangeText={setQuery} style={styles.search} />
        </View>
      }
      renderSectionHeader={({ section }: { section: { area: GrowthArea } }) => (
        <View style={styles.sectionHeader}>
          <RumboBadge code={section.area.code} size="md" />
          <View style={styles.flex}>
            <Text variant="titleMedium" accessibilityRole="header">
              {section.area.symbolicName}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {section.area.name}
            </Text>
          </View>
        </View>
      )}
      renderItem={({ item }) => (
        <TouchableRipple
          onPress={() => router.push({ pathname: '/competencies/[id]', params: { id: String(item.competencyId) } })}
          accessibilityRole="button"
        >
          <View style={styles.row}>
            <View style={styles.flex}>
              <Text variant="titleSmall">{item.priorityName}</Text>
              {item.title ? (
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {item.title}
                </Text>
              ) : null}
            </View>
            <Icon source="chevron-right" size={24} color={theme.colors.onSurfaceVariant} />
          </View>
        </TouchableRipple>
      )}
      ItemSeparatorComponent={() => <Divider style={styles.divider} />}
      ListEmptyComponent={
        <ScreenState
          kind="empty"
          icon="magnify"
          title="Sin resultados"
          message={`Ninguna competencia coincide con “${query}”.`}
          actionLabel="Limpiar búsqueda"
          onAction={() => setQuery('')}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  header: { padding: screenPadding, gap: spacing.md },
  search: { elevation: 0 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  flex: { flex: 1, gap: spacing.xxs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.md - spacing.xs,
    minHeight: 56,
  },
  divider: { marginLeft: screenPadding },
});
