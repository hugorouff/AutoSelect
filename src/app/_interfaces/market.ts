export interface MarketRow {
  marque:string; modele:string; identifiant:string; annee:number;
  annonces_france:number|null; prix_median_france_eur:number|null; km_median_france:number|null;
  annonces_allemagne:number|null; prix_median_allemagne_eur:number|null; km_median_allemagne:number|null;
  date_extraction:string; manufacturerOnly?:boolean;
}
export interface MarketData { source:string; date:string|null; rows:MarketRow[]; }
