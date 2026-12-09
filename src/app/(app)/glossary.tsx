import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Surface, Text, useTheme } from 'react-native-paper';

import { GLOSSARY } from '@/content/glossary';
import { radius, screenPadding, spacing } from '@/theme';

export default function GlossaryScreen() {
  const theme = useTheme();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Surface style={styles.group} elevation={1}>
        {GLOSSARY.map((entry, index) => (
          <View key={entry.term}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.entry}>
              <Text variant="titleSmall" accessibilityRole="header">
                {entry.term}
              </Text>
              <Text variant="bodyMedium">{entry.definition}</Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {entry.source}
              </Text>
            </View>
          </View>
        ))}
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: screenPadding, paddingBottom: spacing.xxl },
  group: { borderRadius: radius.lg, overflow: 'hidden' },
  entry: { padding: spacing.md, gap: spacing.xs },
});
