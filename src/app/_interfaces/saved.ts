/** Véhicule enregistré dans le garage ou ajouté au comparateur. */
export interface Saved {
  id: string;
  name: string;
  price: number;
  source?: string;
  brand?: string;
  model?: string;
  year?: number;
  mileage?: number | null;
  listings?: number | null;
  /** Champ des anciennes sauvegardes (configurateur V4). */
  color?: string;
}
