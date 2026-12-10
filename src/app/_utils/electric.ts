import variants from '../../../public/data/electric-variants.json';
import rules from '../../../public/data/electric-models.json';
// Only model groups that are unambiguously BEV in the European used-car market.
// This deliberately excludes mixed powertrain model groups because Karoto does not expose fuel in this CSV.
const minYears: Record<string,number> = {...rules, ...Object.fromEntries(variants.map(v=>[v.identifiant,v.annee]))};
export const manufacturerVariants = variants;
export const electricModels = new Set(Object.keys(minYears));
export const isElectric = (id: string, year?: number) => Object.hasOwn(minYears,id) && (minYears[id] === 0 || (year !== undefined && year >= minYears[id]));
