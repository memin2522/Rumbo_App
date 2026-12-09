// Layout tokens. Screens and components use these instead of raw numbers.

/** 4-point grid. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

/** Horizontal padding of every screen. */
export const screenPadding = spacing.md;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/** Minimum touch target (Material and HIG). */
export const touchTarget = 48;

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;

/** Badge artwork sizes (the source images are ~140 px wide). */
export const badgeSize = {
  sm: 32,
  md: 48,
  lg: 72,
  xl: 112,
} as const;
