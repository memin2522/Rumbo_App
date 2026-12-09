import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { radius, spacing } from '@/theme';

/** Marks data saved on this device that has not reached the server yet. */
export function PendingChip({ compact = false }: { compact?: boolean }) {
  const theme = useTheme();
  if (compact) {
    return (
      <View accessible accessibilityLabel="Pendiente de sincronizar">
        <Icon source="cloud-upload-outline" size={18} color={theme.colors.onSurfaceVariant} />
      </View>
    );
  }
  return (
    <View
      style={[styles.chip, { backgroundColor: theme.colors.surfaceVariant }]}
      accessible
      accessibilityLabel="Pendiente de sincronizar"
    >
      <Icon source="cloud-upload-outline" size={14} color={theme.colors.onSurfaceVariant} />
      <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
        Sin sincronizar
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.full,
  },
});
