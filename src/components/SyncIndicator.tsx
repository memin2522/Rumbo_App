import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Badge, IconButton } from 'react-native-paper';

import { useSync } from '@/features/sync/SyncContext';
import { chrome, scouts } from '@/theme';

const ICONS = {
  idle: 'cloud-check-outline',
  syncing: 'cloud-sync-outline',
  offline: 'cloud-off-outline',
  error: 'cloud-alert-outline',
} as const;

const LABELS = {
  idle: 'Sincronizado',
  syncing: 'Sincronizando',
  offline: 'Sin conexión',
  error: 'Error de sincronización',
} as const;

/** Header button with the sync state; opens the sync details sheet. */
export function SyncIndicator() {
  const { status, pendingCount, issues } = useSync();
  const attention = issues.length > 0 || status === 'error';
  const label = `${LABELS[status]}${pendingCount > 0 ? `, ${pendingCount} cambios pendientes` : ''}`;

  return (
    <View>
      <IconButton
        icon={ICONS[status]}
        // Shown on the blue header: yellow draws attention, white is calm.
        iconColor={attention ? chrome.active : chrome.foreground}
        accessibilityLabel={label}
        onPress={() => router.push('/sync')}
      />
      {pendingCount > 0 ? (
        <Badge size={18} style={[styles.badge, { backgroundColor: scouts.yellow, color: scouts.onYellow }]}>
          {pendingCount}
        </Badge>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { position: 'absolute', top: 4, right: 4 },
});
