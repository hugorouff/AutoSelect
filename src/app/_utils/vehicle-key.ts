// À garder synchronisé avec scripts/update-specs.py
const BRAND_ALIASES: Record<string, string> = {
  mercedes: 'mercedesbenz', vw: 'volkswagen', greatwall: 'greatwallmotors',
  kgm: 'ssangyong', kgmobility: 'ssangyong', mgmotor: 'mg',
};

/** Supprime accents, casse et ponctuation : « Série 3 » → « serie3 ». */
export function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Clé commune aux données Karoto (prix) et ADEME (caractéristiques). */
export function vehicleKey(brand: string, model: string): string {
  const b = normalize(brand);
  return `${BRAND_ALIASES[b] ?? b}|${normalize(model)}`;
}
