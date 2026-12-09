import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { chrome, fontFiles, logos, spacing } from '@/theme';

/** Header title of the main tabs: white Nómadas emblem and the section name, as on scout.org.co. */
export function BrandHeaderTitle({ children }: { children: string }) {
  return (
    <View style={styles.row} accessibilityRole="header">
      <Image
        source={logos.nomadasEmblem}
        style={styles.emblem}
        contentFit="contain"
        tintColor={chrome.foreground}
        accessibilityIgnoresInvertColors
      />
      <Text style={styles.title} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  emblem: { width: 30, height: 30 },
  title: { color: chrome.foreground, fontFamily: fontFiles.Jost_700Bold, fontSize: 22 },
});
