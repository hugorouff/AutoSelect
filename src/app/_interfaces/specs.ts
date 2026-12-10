/** Intervalle [min, max]. */
export type Range = [number, number];

/** Caractéristiques agrégées d’un modèle vendu neuf en France (ADEME Car Labelling). */
export interface ModelSpecs {
  label: string;
  versions: number;
  energies: string[];
  transmissions: string[];
  /** Couples [énergie, transmission] réellement proposés ensemble. */
  combos: [string, string][];
  /** Puissance en ch. */
  power?: Range;
  /** Consommation mixte WLTP en L/100 km. */
  fuel?: Range;
  /** Consommation électrique en kWh/100 km. */
  electric?: Range;
  /** Émissions CO2 mixtes en g/km. */
  co2?: Range;
  /** Prix catalogue neuf en euros. */
  price?: Range;
}

export interface SpecsData {
  source: string;
  date: string | null;
  versions?: number;
  models: Record<string, ModelSpecs>;
}

/** Ordre d’affichage des filtres (identique au script d’import). */
export const ENERGIES = ['Essence', 'Diesel', 'Hybride', 'Hybride rechargeable', 'Électrique', 'GPL', 'GNV', 'Superéthanol E85', 'Hydrogène', 'Autre'];
export const TRANSMISSIONS = ['Manuelle', 'Automatique', 'Autre'];
