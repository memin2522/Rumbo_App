import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Icon, Text, useTheme } from 'react-native-paper';

import { spacing } from '@/theme';

type ScreenStateProps =
  | { kind: 'loading'; message?: string }
  | {
      kind: 'empty' | 'error' | 'offline';
      title: string;
      message?: string;
      icon?: string;
      actionLabel?: string;
      onAction?: () => void;
    };

const DEFAULT_ICON = {
  empty: 'compass-outline',
  error: 'alert-circle-outline',
  offline: 'cloud-off-outline',
} as const;

/** Full-area placeholder for the loading, empty, error and offline states. */
export function ScreenState(props: ScreenStateProps) {
  const theme = useTheme();

  if (props.kind === 'loading') {
    return (
      <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel={props.message ?? 'Cargando'}>
        <ActivityIndicator size="large" />
        {props.message ? (
          <Text variant="bodyMedium" style={[styles.message, { color: theme.colors.onSurfaceVariant }]}>
            {props.message}
          </Text>
        ) : null}
      </View>
    );
  }

  const color = props.kind === 'error' ? theme.colors.error : theme.colors.primary;
  return (
    <View style={styles.container}>
      <Icon source={props.icon ?? DEFAULT_ICON[props.kind]} size={56} color={color} />
      <Text variant="titleMedium" style={styles.title} accessibilityRole="header">
        {props.title}
      </Text>
      {props.message ? (
        <Text variant="bodyMedium" style={[styles.message, { color: theme.colors.onSurfaceVariant }]}>
          {props.message}
        </Text>
      ) : null}
      {props.actionLabel && props.onAction ? (
        <Button mode="contained-tonal" onPress={props.onAction} style={styles.action}>
          {props.actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  title: { textAlign: 'center', marginTop: spacing.sm },
  message: { textAlign: 'center', maxWidth: 320 },
  action: { marginTop: spacing.md },
});
