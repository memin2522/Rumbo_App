// `require` of a static image yields a Metro asset id.
type Asset = number;

// Badge artwork extracted from the Cartografía Nómada 2026 (p. 26-29).

/** Rumbo badges, keyed by growth_area.code. */
export const rumboArtwork: Record<string, Asset> = {
  corporalidad: require('@/assets/brand/rumbos/corporalidad.png'),
  creatividad: require('@/assets/brand/rumbos/creatividad.png'),
  afectividad: require('@/assets/brand/rumbos/afectividad.png'),
  caracter: require('@/assets/brand/rumbos/caracter.png'),
  sociabilidad: require('@/assets/brand/rumbos/sociabilidad.png'),
  espiritualidad: require('@/assets/brand/rumbos/espiritualidad.png'),
};

/** Phase badges, keyed by PhaseCode (Aspirante has no badge yet). */
export const phaseArtwork: Partial<Record<string, Asset>> = {
  caminante: require('@/assets/brand/phases/caminante.png'),
  pionero: require('@/assets/brand/phases/pionero.png'),
  visionario: require('@/assets/brand/phases/visionario.png'),
  lider: require('@/assets/brand/phases/lider.png'),
};

export const logos = {
  nomadas: require('@/assets/brand/nomadas-scout.png') as Asset,
  nomadasEmblem: require('@/assets/brand/nomadas-emblem.png') as Asset,
  scoutsColombia: require('@/assets/brand/scouts-colombia.png') as Asset,
};
