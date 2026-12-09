import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Avatar, Chip, Divider, FAB, Searchbar, Text, TouchableRipple, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PendingChip } from '@/components/PendingChip';
import { PhaseBadge } from '@/components/PhaseBadge';
import { ScreenState } from '@/components/ScreenState';
import { useAuth } from '@/context/AuthContext';
import { useNomads, type Nomad } from '@/features/nomads';
import { useCommunityProgress, type Phase } from '@/features/progression';
import { formatRelativeDay, initials } from '@/lib/format';
import { scouts, screenPadding, spacing, touchTarget } from '@/theme';

type Filter = 'active' | 'retired' | 'all';

const ASPIRANTE: Phase = { code: 'aspirante', name: 'Aspirante' };

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

export default function NomadListScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { leader } = useAuth();
  const nomads = useNomads();
  const progress = useCommunityProgress();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('active');

  const counts = useMemo(() => {
    const list = nomads.data ?? [];
    const active = list.filter((n) => n.status === 'active').length;
    return { active, retired: list.length - active, all: list.length };
  }, [nomads.data]);

  const visible = useMemo(() => {
    const needle = normalize(query.trim());
    return (nomads.data ?? []).filter(
      (n) =>
        (filter === 'all' || n.status === filter) &&
        (needle === '' || normalize(`${n.firstName} ${n.lastName}`).includes(needle)),
    );
  }, [nomads.data, query, filter]);

  if (nomads.data === undefined) {
    return nomads.error ? (
      <ScreenState kind="error" title="No se pudo leer la lista" message="Cierra y vuelve a abrir la app." />
    ) : (
      <ScreenState kind="loading" />
    );
  }

  const renderItem = ({ item }: { item: Nomad }) => {
    const phase = progress.data?.phases.get(item.id) ?? ASPIRANTE;
    const last = progress.data?.lastRecords.get(item.id);
    const retired = item.status === 'retired';
    return (
      <TouchableRipple
        onPress={() => router.push({ pathname: '/nomads/[id]', params: { id: item.id } })}
        accessibilityRole="button"
        accessibilityLabel={`${item.firstName} ${item.lastName}, ${phase.name}${retired ? ', retirado' : ''}`}
      >
        <View style={[styles.row, retired && styles.retired]}>
          {phase.code === 'aspirante' ? (
            <Avatar.Text size={44} label={initials(item.firstName, item.lastName)} />
          ) : (
            <PhaseBadge code={phase.code} size="md" />
          )}
          <View style={styles.rowText}>
            <Text variant="titleMedium" numberOfLines={1}>
              {`${item.firstName} ${item.lastName}`}
            </Text>
            <Text variant="bodySmall" numberOfLines={1} style={{ color: theme.colors.onSurfaceVariant }}>
              {retired
                ? 'Retirado'
                : `${phase.name} · ${last ? `último registro ${formatRelativeDay(last)}` : 'sin registros'}`}
            </Text>
          </View>
          {item.pendingSync ? <PendingChip compact /> : null}
        </View>
      </TouchableRipple>
    );
  };

  const hasAny = counts.all > 0;

  return (
    <View style={styles.container}>
      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <Divider style={styles.divider} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 96 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text variant="headlineSmall" accessibilityRole="header">
              {leader?.communityName ?? 'Comunidad'}
            </Text>
            {hasAny ? (
              <>
                <Searchbar
                  placeholder="Buscar Nómada"
                  value={query}
                  onChangeText={setQuery}
                  style={styles.search}
                  inputStyle={styles.searchInput}
                />
                <View style={styles.filters}>
                  {(
                    [
                      ['active', `Activos (${counts.active})`],
                      ['retired', `Retirados (${counts.retired})`],
                      ['all', `Todos (${counts.all})`],
                    ] as const
                  ).map(([value, label]) => (
                    <Chip
                      key={value}
                      selected={filter === value}
                      showSelectedOverlay
                      onPress={() => setFilter(value)}
                      accessibilityState={{ selected: filter === value }}
                    >
                      {label}
                    </Chip>
                  ))}
                </View>
              </>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          hasAny ? (
            <ScreenState
              kind="empty"
              icon="account-search-outline"
              title="Sin resultados"
              message={query ? `Ningún Nómada coincide con “${query}”.` : 'No hay Nómadas en este filtro.'}
              actionLabel="Limpiar búsqueda"
              onAction={() => {
                setQuery('');
                setFilter('all');
              }}
            />
          ) : (
            <ScreenState
              kind="empty"
              title="Tu comunidad aún no tiene Nómadas"
              message="Inscribe a los Nómadas de tu comunidad para registrar su progresión por los seis rumbos."
              actionLabel="Inscribir Nómada"
              onAction={() => router.push('/nomads/new')}
            />
          )
        }
      />

      <FAB
        icon="account-plus"
        label="Inscribir"
        // Yellow call to action, as on scout.org.co.
        color={scouts.onYellow}
        style={[styles.fab, { bottom: spacing.md, backgroundColor: scouts.yellow }]}
        onPress={() => router.push('/nomads/new')}
        accessibilityLabel="Inscribir Nómada"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { flexGrow: 1 },
  header: { paddingHorizontal: screenPadding, paddingTop: spacing.sm, paddingBottom: spacing.sm, gap: spacing.md },
  search: { elevation: 0 },
  searchInput: { fontFamily: 'Jost_400Regular' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.md - spacing.xs,
    minHeight: touchTarget + spacing.md,
  },
  retired: { opacity: 0.6 },
  rowText: { flex: 1, gap: spacing.xxs },
  divider: { marginLeft: screenPadding + 48 + spacing.md },
  fab: { position: 'absolute', right: screenPadding },
});
