import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Icon, Text, useTheme } from 'react-native-paper';

import { useSync } from '@/features/sync/SyncContext';
import { formatDateTime } from '@/lib/format';
import { screenPadding, spacing } from '@/theme';

const STATUS_TEXT = {
  idle: { icon: 'cloud-check-outline', title: 'Todo sincronizado' },
  syncing: { icon: 'cloud-sync-outline', title: 'Sincronizando…' },
  offline: { icon: 'cloud-off-outline', title: 'Sin conexión' },
  error: { icon: 'cloud-alert-outline', title: 'No se pudo sincronizar' },
} as const;

export default function SyncSheet() {
  const theme = useTheme();
  const { status, pendingCount, lastSyncAt, issues, syncNow, dismissIssues } = useSync();
  const { icon, title } = STATUS_TEXT[status];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Icon source={icon} size={40} color={status === 'error' ? theme.colors.error : theme.colors.primary} />
        <View style={styles.headerText}>
          <Text variant="titleLarge" accessibilityRole="header">
            {pendingCount > 0 && status !== 'syncing' ? `${pendingCount} cambios por enviar` : title}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {lastSyncAt ? `Última sincronización: ${formatDateTime(lastSyncAt)}` : 'Aún no se ha sincronizado'}
          </Text>
        </View>
      </View>

      <Text variant="bodyMedium">
        {status === 'offline'
          ? 'Puedes seguir trabajando: todo queda guardado en este dispositivo y se enviará cuando vuelva la conexión.'
          : 'Rumbo guarda primero en este dispositivo y sincroniza solo con tu comunidad cuando hay conexión.'}
      </Text>

      <Button
        mode="contained-tonal"
        icon="sync"
        onPress={syncNow}
        disabled={status === 'syncing' || status === 'offline'}
        loading={status === 'syncing'}
      >
        Sincronizar ahora
      </Button>

      {issues.length > 0 ? (
        <>
          <Divider />
          <Text variant="titleMedium" accessibilityRole="header">
            Avisos
          </Text>
          {issues.map((issue) => (
            <View key={issue.id} style={styles.issue}>
              <Icon source="alert-outline" size={20} color={theme.colors.error} />
              <View style={styles.issueText}>
                <Text variant="bodyMedium">{issue.message}</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {formatDateTime(issue.createdAt)}
                </Text>
              </View>
            </View>
          ))}
          <Button mode="text" onPress={() => void dismissIssues()}>
            Marcar como revisados
          </Button>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: screenPadding, paddingTop: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1, gap: spacing.xxs },
  issue: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  issueText: { flex: 1, gap: spacing.xxs },
});
