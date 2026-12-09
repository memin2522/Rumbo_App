import { Image } from 'expo-image';

import { badgeSize, rumboArtwork } from '@/theme';

/** Official rumbo badge artwork for a growth area code. */
export function RumboBadge({
  code,
  size = 'md',
  label,
}: {
  code: string;
  size?: keyof typeof badgeSize;
  /** Accessible name; omit when a visible label is next to the badge. */
  label?: string;
}) {
  const px = badgeSize[size];
  const source = rumboArtwork[code];
  if (!source) return null;
  return (
    <Image
      source={source}
      style={{ width: px, height: px * 0.9 }}
      contentFit="contain"
      accessible={label !== undefined}
      accessibilityLabel={label}
    />
  );
}
