import { Stack } from 'expo-router';
import { useTheme } from 'react-native-paper';

import { ScreenState } from '@/components/ScreenState';
import { useSync } from '@/features/sync/SyncContext';
import { chrome, fontFiles } from '@/theme';

export default function AppLayout() {
  const theme = useTheme();
  const { hasSynced, status, syncNow } = useSync();

  // The first sign-in on a device needs one full download; after that the
  // app works offline.
  if (hasSynced === null) return null;
  if (!hasSynced) {
    return status === 'offline' ? (
      <ScreenState
        kind="offline"
        title="Necesitas conexión una vez"
        message="Conéctate a internet para descargar los datos de tu comunidad. Después podrás usar la app sin conexión."
        actionLabel="Reintentar"
        onAction={syncNow}
      />
    ) : status === 'error' ? (
      <ScreenState
        kind="error"
        title="No se pudieron descargar los datos"
        message="Revisa tu conexión e inténtalo de nuevo."
        actionLabel="Reintentar"
        onAction={syncNow}
      />
    ) : (
      <ScreenState kind="loading" message="Preparando los datos de tu comunidad…" />
    );
  }

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: theme.colors.background },
        headerStyle: { backgroundColor: chrome.background },
        headerShadowVisible: false,
        headerTintColor: chrome.foreground,
        headerTitleStyle: { fontFamily: fontFiles.Jost_500Medium },
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="nomads/new" options={{ title: 'Inscribir Nómada' }} />
      <Stack.Screen name="nomads/[id]/index" options={{ title: '' }} />
      <Stack.Screen name="nomads/[id]/edit" options={{ title: 'Editar datos' }} />
      <Stack.Screen name="nomads/[id]/record" options={{ title: 'Registrar progresión' }} />
      <Stack.Screen name="nomads/[id]/badge" options={{ title: 'Otorgar insignia' }} />
      <Stack.Screen name="competencies/[id]" options={{ title: 'Competencia' }} />
      <Stack.Screen name="glossary" options={{ title: 'Glosario' }} />
      <Stack.Screen
        name="sync"
        options={{
          title: 'Sincronización',
          presentation: 'formSheet',
          sheetAllowedDetents: [0.5, 1],
          sheetGrabberVisible: true,
          headerShown: false,
        }}
      />
    </Stack>
  );
}
