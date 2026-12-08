import {
  Jost_400Regular,
  Jost_500Medium,
  Jost_700Bold,
  useFonts,
} from '@expo-google-fonts/jost';
import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider, useTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { getNavigationTheme, getPaperTheme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { session, leader, isLoading } = useAuth();
  const theme = useTheme();
  const signedIn = session !== null && leader !== null;

  useEffect(() => {
    if (!isLoading) {
      void SplashScreen.hideAsync();
    }
  }, [isLoading]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const isDark = useColorScheme() === 'dark';
  // Loaded at runtime so it also works in Expo Go; the splash screen stays
  // up until both the fonts and the session are ready.
  const [fontsLoaded, fontError] = useFonts({ Jost_400Regular, Jost_500Medium, Jost_700Bold });

  const paperTheme = getPaperTheme(isDark);
  const navigationTheme = useMemo(
    () => getNavigationTheme(paperTheme, isDark),
    [paperTheme, isDark],
  );

  // Without fonts, Paper would render text in an unregistered family.
  // On a load error, fall back to the system font rather than block the app.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <ThemeProvider value={navigationTheme}>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </ThemeProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}