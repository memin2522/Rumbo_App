import { DefaultTheme, type Theme } from '@react-navigation/native';
import {
  configureFonts,
  MD3LightTheme,
  type MD3Theme,
} from 'react-native-paper';

import { brand, scouts } from './brand';

export { brand, levelColors, scouts, type LevelId } from './brand';
export { logos, phaseArtwork, rumboArtwork } from './artwork';
export * from './tokens';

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

// Material 3 roles mapped onto the ASC palette, aligned with scout.org.co:
// Comunidad blue as primary, purple as secondary (titles), yellow as the
// highlight. Screens sit on a blue-tinted canvas and content goes on white
// surfaces, as on the website, instead of white on white.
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
    tertiary: '#6B5300',
    onTertiary: '#FFFFFF',
    tertiaryContainer: scouts.yellow,
    onTertiaryContainer: scouts.onYellow,
    background: scouts.canvas,
    onBackground: '#151B2C',
    surface: '#FFFFFF',
    onSurface: '#151B2C',
    surfaceVariant: '#D6DDEC',
    onSurfaceVariant: '#434A5C',
    outline: '#717A90',
    outlineVariant: '#C6CEE0',
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level0: 'transparent',
      level1: '#FFFFFF',
      level2: '#FFFFFF',
      level3: '#F4F6FB',
      level4: '#F1F4FA',
      level5: '#EEF1F8',
    },
  },
};

// The app uses a single light theme on purpose: it does not follow the
// device's dark mode (app.json sets userInterfaceStyle to "light").
export const paperTheme: MD3Theme = light;

/** Headers and tab bar in the website's purple; yellow marks the active item. */
export const chrome = {
  background: scouts.purple,
  foreground: '#FFFFFF',
  muted: 'rgba(255, 255, 255, 0.72)',
  active: scouts.yellow,
} as const;

// Navigation must share Paper's colors; otherwise screens and components
// disagree on background and text colors.
export const navigationTheme: Theme = (() => {
  const base = DefaultTheme;
  const paper = paperTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: paper.colors.primary,
      background: paper.colors.background,
      card: scouts.purple,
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
})();
