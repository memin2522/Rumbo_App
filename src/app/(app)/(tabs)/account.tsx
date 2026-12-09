import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, List, Surface, Text, useTheme } from 'react-native-paper';

import { useAuth } from '@/context/AuthContext';
import { useSync } from '@/features/sync/SyncContext';
import { formatDateTime } from '@/lib/format';
import { logos, radius, screenPadding, spacing } from '@/theme';

function leaderInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function AccountScreen() {
  const theme = useTheme();
  const { leader, signOut } = useAuth();
  const { pendingCount, lastSyncAt } = useSync();

  function confirmSignOut() {
    const warning =
      pendingCount > 0
        ? `Tienes ${pendingCount} cambios sin sincronizar. Si cierras sesión ahora se perderán.\n\n`
        : '';
    Alert.alert(
      'Cerrar sesión',
      `${warning}Se borrará de este dispositivo la copia de los datos de tu comunidad.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión', style: pendingCount > 0 ? 'destructive' : 'default', onPress: () => void signOut() },
      ],
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Surface style={styles.profile} elevation={1}>
        <Avatar.Text size={56} label={leaderInitials(leader?.fullName ?? '?')} />
        <View style={styles.profileText}>
          <Text variant="titleLarge">{leader?.fullName}</Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {`Dirigente · ${leader?.communityName ?? ''}`}
          </Text>
        </View>
      </Surface>

      <Surface style={styles.group} elevation={1}>
        <List.Item
          title="Sincronización"
          description={
            pendingCount > 0
              ? `${pendingCount} cambios por enviar`
              : lastSyncAt
                ? `Al día · ${formatDateTime(lastSyncAt)}`
                : 'Pendiente'
          }
          left={(props) => <List.Icon {...props} icon="cloud-sync-outline" />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => router.push('/sync')}
        />
        <List.Item
          title="Glosario"
          description="Rumbos, fases, niveles y otros términos del programa"
          left={(props) => <List.Icon {...props} icon="book-alphabet" />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => router.push('/glossary')}
        />
        <List.Item
          title="Privacidad de los datos"
          description="Ley 1581 de 2012: solo nombres y progresión, borrables en cualquier momento"
          descriptionNumberOfLines={3}
          left={(props) => <List.Icon {...props} icon="shield-lock-outline" />}
        />
      </Surface>

      <Surface style={styles.group} elevation={1}>
        <List.Item
          title="Cerrar sesión"
          titleStyle={{ color: theme.colors.error }}
          left={(props) => <List.Icon {...props} icon="logout" color={theme.colors.error} />}
          onPress={confirmSignOut}
        />
      </Surface>

      <View style={styles.footer}>
        <Image source={logos.nomadas} style={styles.logo} contentFit="contain" tintColor={theme.colors.primary} accessibilityLabel="Nómadas Scout, Scouts de Colombia" />
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {`Rumbo ${Constants.expoConfig?.version ?? ''} · Contenido: Cartografía Nómada 2026 y Guía del Dirigente de Comunidad`}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: screenPadding, gap: spacing.md, paddingBottom: spacing.xxl },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg },
  profileText: { flex: 1, gap: spacing.xxs },
  group: { borderRadius: radius.lg, overflow: 'hidden' },
  footer: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  logo: { width: 200, height: 58 },
});
