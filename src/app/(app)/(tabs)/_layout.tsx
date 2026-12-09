import { Tabs } from 'expo-router';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { Icon } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandHeaderTitle } from '@/components/BrandHeaderTitle';
import { SyncIndicator } from '@/components/SyncIndicator';
import { chrome, fontFiles, spacing } from '@/theme';

// Bar height above the system inset: icon, label and breathing room.
const TAB_BAR_CONTENT = 64;

function tabIcon(name: string, focusedName: string) {
  return function TabIcon({ color, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return (
      <View style={styles.iconWrap}>
        {/* Yellow mark on the active tab, like the underline of the website's menu. */}
        <View style={[styles.indicator, focused && { backgroundColor: chrome.active }]} />
        <Icon source={focused ? focusedName : name} color={color as string} size={24} />
      </View>
    );
  };
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: chrome.background },
        headerShadowVisible: false,
        headerTintColor: chrome.foreground,
        headerTitleAlign: 'left',
        headerTitle: ({ children }) => <BrandHeaderTitle>{children}</BrandHeaderTitle>,
        headerRight: () => <SyncIndicator />,
        tabBarActiveTintColor: chrome.active,
        tabBarInactiveTintColor: chrome.muted,
        tabBarStyle: {
          backgroundColor: chrome.background,
          borderTopWidth: 0,
          height: TAB_BAR_CONTENT + insets.bottom,
          paddingTop: 0,
          paddingBottom: insets.bottom + spacing.sm,
        },
        tabBarItemStyle: { paddingTop: 0 },
        tabBarLabelStyle: { fontFamily: fontFiles.Jost_500Medium, fontSize: 12, marginTop: spacing.xxs },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Nómadas', tabBarIcon: tabIcon('account-group-outline', 'account-group') }}
      />
      <Tabs.Screen
        name="competencies"
        options={{ title: 'Competencias', tabBarIcon: tabIcon('compass-outline', 'compass') }}
      />
      <Tabs.Screen
        name="assistant"
        options={{ title: 'Asistente', tabBarIcon: tabIcon('chat-question-outline', 'chat-question') }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Cuenta', tabBarIcon: tabIcon('account-circle-outline', 'account-circle') }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { alignItems: 'center', paddingTop: spacing.sm, gap: spacing.xs },
  indicator: { position: 'absolute', top: 0, width: 32, height: 3, borderRadius: 2, backgroundColor: 'transparent' },
});
