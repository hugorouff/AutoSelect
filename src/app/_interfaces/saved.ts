/** Véhicule enregistré dans le garage ou ajouté au comparateur. */
export interface Saved {
  id: string;
  electricId?: string;
  name: string;
  price: number | null;
  source?: string;
  brand?: string;
  model?: string;
  year?: number;
  priceFr?: number | null;
  priceDe?: number | null;
  mileage?: number | null;
  listings?: number | null;
  /** Champ des anciennes sauvegardes (configurateur V4). */
  color?: string;
}
