import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';
import {
  configureFonts,
  MD3DarkTheme,
  MD3LightTheme,
  type MD3Theme,
} from 'react-native-paper';

import { brand } from './brand';

export { brand, levelColors, type LevelId } from './brand';

// The ASC documents use Futura LT Pro, a licensed font. Jost (SIL OFL) is a
// free geometric typeface modeled on Futura. Each weight is its own family:
// Android does not synthesize weights for custom fonts.
export const fontFiles = {
  Jost_400Regular: 'Jost_400Regular',
  Jost_500Medium: 'Jost_500Medium',
  Jost_700Bold: 'Jost_700Bold',
} as const;

const HEADING_KEYS: string[] = [
  'displayLarge',
  'displayMedium',
  'displaySmall',
  'headlineLarge',
  'headlineMedium',
  'headlineSmall',
  'titleLarge',
];
const MEDIUM_KEYS: string[] = [
  'titleMedium',
  'titleSmall',
  'labelLarge',
  'labelMedium',
  'labelSmall',
];
const REGULAR_KEYS: string[] = ['bodyLarge', 'bodyMedium', 'bodySmall'];

function family(keys: string[], fontFamily: string) {
  return Object.fromEntries(keys.map((key) => [key, { fontFamily, fontWeight: 'normal' as const }]));
}

const fonts = configureFonts({
  config: {
    ...family(REGULAR_KEYS, fontFiles.Jost_400Regular),
    ...family(MEDIUM_KEYS, fontFiles.Jost_500Medium),
    ...family(HEADING_KEYS, fontFiles.Jost_700Bold),
  },
});

// Material 3 roles mapped onto the ASC palette: institutional blue as primary,
// purple as secondary (titles), lime as tertiary (highlights and banners).
const light: MD3Theme = {
  ...MD3LightTheme,
  fonts,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: brand.blue,
    onPrimary: '#FFFFFF',
    primaryContainer: '#DCE1FF',
    onPrimaryContainer: brand.blueDeep,
    secondary: brand.purple,
    onSecondary: '#FFFFFF',
    secondaryContainer: '#F2DAFF',
    onSecondaryContainer: '#2E0042',
    tertiary: '#4C6B00',
    onTertiary: '#FFFFFF',
    tertiaryContainer: brand.lime,
    onTertiaryContainer: '#141F00',
    background: '#F7F9FF',
    surface: '#F7F9FF',
    surfaceVariant: '#E1E6F4',
    onSurfaceVariant: '#44474F',
    outline: '#74777F',
    outlineVariant: '#C4C6D0',
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level1: '#EEF1FB',
      level2: '#E7EBF8',
      level3: '#E0E5F5',
    },
  },
};

const dark: MD3Theme = {
  ...MD3DarkTheme,
  fonts,
  roundness: 3,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#B6C4FF',
    onPrimary: '#002780',
    primaryContainer: brand.blue,
    onPrimaryContainer: '#DCE1FF',
    secondary: '#E3B6FF',
    onSecondary: '#4A0069',
    secondaryContainer: brand.purple,
    onSecondaryContainer: '#F2DAFF',
    tertiary: brand.lime,
    onTertiary: '#253600',
    tertiaryContainer: '#384F00',
    onTertiaryContainer: '#C8F27A',
    background: '#10131C',
    surface: '#10131C',
    surfaceVariant: '#44474F',
    onSurfaceVariant: '#C4C6D0',
    outline: '#8E9099',
    outlineVariant: '#44474F',
    elevation: {
      ...MD3DarkTheme.colors.elevation,
      level1: '#181C2A',
      level2: '#1C2132',
      level3: '#21273B',
    },
  },
};

export function getPaperTheme(isDark: boolean): MD3Theme {
  return isDark ? dark : light;
}

// Navigation must share Paper's colors; otherwise screens and components
// disagree on background and text colors.
export function getNavigationTheme(paper: MD3Theme, isDark: boolean): Theme {
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: paper.colors.primary,
      background: paper.colors.background,
      card: paper.colors.elevation.level2,
      text: paper.colors.onSurface,
      border: paper.colors.outlineVariant,
      notification: paper.colors.error,
    },
    fonts: {
      regular: { fontFamily: fontFiles.Jost_400Regular, fontWeight: 'normal' },
      medium: { fontFamily: fontFiles.Jost_500Medium, fontWeight: 'normal' },
      bold: { fontFamily: fontFiles.Jost_700Bold, fontWeight: 'normal' },
      heavy: { fontFamily: fontFiles.Jost_700Bold, fontWeight: 'normal' },
    },
  };
}
