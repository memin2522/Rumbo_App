// Brand palette sampled from the official ASC documents:
// - Guía para el Dirigente de Comunidad (cover): institutional blue.
// - Cartografía Nómada 2026: table blue, purple titles, lime banners,
//   sky-blue backgrounds and the three performance-level colors.
// Fonts used in those documents: Futura LT Pro (text) and Jolly Good Proper
// (display numbers). Futura is licensed; see README for the substitute.
export const brand = {
  /** Institutional blue (Nómadas Scout / Scouts de Colombia). */
  blue: '#233E97',
  blueLight: '#3D57A2',
  blueDeep: '#182D64',
  /** Table headers and rumbo titles in the Cartografía. */
  blueTable: '#0833A2',
  /** Section titles and "Papel del Adulto". */
  purple: '#4D006E',
  /** Banners: rumbo names, "Fases de Progresión Nómada". */
  lime: '#A2D729',
  sky: '#B0E3F9',
  cyan: '#00A6ED',
  green: '#016736',
} as const;

export type LevelId = 1 | 2 | 3;

// Performance-level colors (Guía p. 33-34; Cartografía p. 28-29).
// `solid` is the badge color; `tint` is the soft row background used in the
// Cartografía tables; `onSolid` keeps text readable on `solid`.
export const levelColors: Record<LevelId, { name: string; solid: string; tint: string; onSolid: string }> = {
  1: { name: 'Amarillo mostaza', solid: '#F6B619', tint: '#FADA8C', onSolid: '#2B2200' },
  2: { name: 'Mandarina cálido', solid: '#EF7A22', tint: '#F7BC90', onSolid: '#2B1300' },
  3: { name: 'Rojo coral', solid: '#EE453B', tint: '#F7A29D', onSolid: '#FFFFFF' },
};
