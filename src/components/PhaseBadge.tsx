import { Image } from 'expo-image';
import { View } from 'react-native';
import { Icon, useTheme } from 'react-native-paper';

import type { PhaseCode } from '@/features/progression';
import { badgeSize, phaseArtwork, radius } from '@/theme';

/** Phase badge artwork; Aspirante shows the compass placeholder. */
export function PhaseBadge({ code, size = 'md' }: { code: PhaseCode; size?: keyof typeof badgeSize }) {
  const theme = useTheme();
  const px = badgeSize[size];
  const source = phaseArtwork[code];
  if (!source) {
    return (
      <View
        style={{
          width: px,
          height: px * 0.9,
          borderRadius: radius.md,
          backgroundColor: theme.colors.primaryContainer,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon source="compass-rose" size={px * 0.55} color={theme.colors.onPrimaryContainer} />
      </View>
    );
  }
  return <Image source={source} style={{ width: px, height: px * 0.9 }} contentFit="contain" />;
}
