"""Importe les caractéristiques techniques ADEME Car Labelling dans public/data/specs.json.

Source : API data-fair de l'ADEME (Licence Ouverte 2.0), véhicules neufs commercialisés en France.
Le fichier produit est agrégé par marque + modèle pour rester léger côté navigateur.
Usage : python3 scripts/update-specs.py [chemin-vers-csv-local]
"""
import csv, io, json, os, re, sys, tempfile, unicodedata
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen

URL = 'https://data.ademe.fr/data-fair/api/v1/datasets/ademe-car-labelling/raw'
SOURCE = 'https://data.ademe.fr/datasets/ademe-car-labelling'
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/data/specs.json'
MARKET = ROOT / 'public/data/market.json'
MIN_VERSIONS = 300

# À garder synchronisé avec src/app/_utils/vehicle-key.ts
BRAND_ALIASES = {'mercedes': 'mercedesbenz', 'vw': 'volkswagen', 'greatwall': 'greatwallmotors', 'kgm': 'ssangyong', 'kgmobility': 'ssangyong', 'mgmotor': 'mg'}
ENERGY_ORDER = ['Essence', 'Diesel', 'Hybride', 'Hybride rechargeable', 'Électrique', 'GPL', 'GNV', 'Superéthanol E85', 'Hydrogène', 'Autre']
TRANSMISSION_ORDER = ['Manuelle', 'Automatique', 'Autre']


def norm(value):
    text = unicodedata.normalize('NFD', value or '')
    text = ''.join(c for c in text if not unicodedata.category(c).startswith('M'))
    return re.sub(r'[^a-z0-9]', '', text.lower())


def vehicle_key(brand, model):
    b = norm(brand)
    return BRAND_ALIASES.get(b, b) + '|' + norm(model)


def energy_label(raw):
    e = (raw or '').upper()
    if re.search(r'\bHNR\b', e): return 'Hybride'
    if re.search(r'\bHR\b', e): return 'Hybride rechargeable'
    if 'HYDRO' in e: return 'Hydrogène'
    if e.startswith('ELEC'): return 'Électrique'
    if 'GPL' in e or 'G.P.L' in e: return 'GPL'
    if 'GNV' in e or 'GAZ NAT' in e: return 'GNV'
    if 'ETHANOL' in e or 'E85' in e: return 'Superéthanol E85'
    if 'GAZOLE' in e or 'DIESEL' in e: return 'Diesel'
    if 'ESS' in e: return 'Essence'
    return 'Autre'


def transmission_label(raw):
    t = norm(raw)
    if t.startswith('meca') or t.startswith('manu'): return 'Manuelle'
    if any(k in t for k in ('auto', 'variation', 'robot', 'sequentiel', 'reducteur')): return 'Automatique'
    return 'Autre'


def number(raw, low, high):
    """Nombre au format français (virgule décimale) ; None si vide ou hors plage plausible."""
    text = (raw or '').strip().replace('\u00a0', '').replace(' ', '').replace(',', '.')
    try: value = float(text)
    except ValueError: return None
    return value if low <= value <= high else None


def decode(raw):
    try: return raw.decode('utf-8-sig')
    except UnicodeDecodeError: return raw.decode('cp1252')


def columns(fieldnames):
    """Associe les noms attendus aux en-têtes réels, insensible aux accents et à la casse."""
    found = {norm(f): f for f in fieldnames or []}
    wanted = {
        'brand': 'Marque', 'model': 'Modèle', 'label': 'Libellé modèle', 'energy': 'Energie',
        'gearbox': 'Type de boite', 'power': 'Puissance maximale', 'power_ev': 'Puissance nominale électrique',
        'fuel_min': 'Conso vitesse mixte Min', 'fuel_max': 'Conso vitesse mixte Max',
        'elec_min': 'Conso elec Min', 'elec_max': 'Conso elec Max',
        'co2_min': 'CO2 vitesse mixte Min', 'co2_max': 'CO2 vitesse mixte Max', 'price': 'Prix véhicule',
    }
    result = {key: found.get(norm(name)) for key, name in wanted.items()}
    aliases = {'brand': ['marque'], 'model': ['modele', 'modèle'], 'energy': ['energie', 'type energie', 'carburant'], 'gearbox': ['type de boite', 'type boite', 'boite de vitesse', 'type de boîte de vitesses', 'boite de vitesses']}
    for key, names in aliases.items():
        if not result[key]: result[key] = next((found[norm(n)] for n in names if norm(n) in found), None)
    missing = [wanted[k] for k in ('brand', 'model', 'energy', 'gearbox') if not result[k]]
    if missing: raise ValueError('Colonnes CSV inattendues : ' + ', '.join(missing))
    return result


def widen(current, *values):
    values = [v for v in values if v is not None]
    if not values: return current
    low, high = min(values), max(values)
    return [low, high] if current is None else [min(current[0], low), max(current[1], high)]


def rounded(pair, digits=0):
    if pair is None: return None
    return [round(v, digits) if digits else int(round(v)) for v in pair]


def convert(raw):
    text = decode(raw)
    try: dialect = csv.Sniffer().sniff(text[:16384], delimiters=';,\t')
    except csv.Error as exc: raise ValueError('Format CSV invalide') from exc
    reader = csv.DictReader(io.StringIO(text), dialect=dialect)
    col = columns(reader.fieldnames)
    get = lambda row, key: (row.get(col[key]) or '').strip() if col[key] else ''
    models, count = {}, 0
    for row in reader:
        brand = get(row, 'brand')
        if not brand or not get(row, 'model'): continue
        count += 1
        energy, gearbox = energy_label(get(row, 'energy')), transmission_label(get(row, 'gearbox'))
        kw = number(get(row, 'power'), 3, 1500) or number(get(row, 'power_ev'), 3, 1500)
        keys = {vehicle_key(brand, get(row, 'model'))}
        if get(row, 'label'): keys.add(vehicle_key(brand, get(row, 'label')))
        for key in keys:
            m = models.setdefault(key, {'label': f"{brand} {get(row, 'model')}", 'versions': 0, 'combos': set(),
                                        'power': None, 'fuel': None, 'electric': None, 'co2': None, 'price': None})
            m['versions'] += 1
            m['combos'].add((energy, gearbox))
            m['power'] = widen(m['power'], kw * 1.35962 if kw else None)
            m['fuel'] = widen(m['fuel'], number(get(row, 'fuel_min'), 0.5, 40), number(get(row, 'fuel_max'), 0.5, 40))
            # Conso électrique publiée en Wh/km, convertie en kWh/100 km
            elec = [number(get(row, k), 50, 500) for k in ('elec_min', 'elec_max')]
            m['electric'] = widen(m['electric'], *[v / 10 for v in elec if v is not None])
            m['co2'] = widen(m['co2'], number(get(row, 'co2_min'), 0, 1000), number(get(row, 'co2_max'), 0, 1000))
            m['price'] = widen(m['price'], number(get(row, 'price'), 3000, 5_000_000))
    if count < MIN_VERSIONS: raise ValueError(f'Catalogue technique incomplet ({count} versions)')
    out = {}
    for key in sorted(models):
        m = models[key]
        combos = sorted(m['combos'], key=lambda c: (ENERGY_ORDER.index(c[0]), TRANSMISSION_ORDER.index(c[1])))
        entry = {'label': m['label'], 'versions': m['versions'],
                 'energies': [e for e in ENERGY_ORDER if any(c[0] == e for c in combos)],
                 'transmissions': [t for t in TRANSMISSION_ORDER if any(c[1] == t for c in combos)],
                 'combos': [list(c) for c in combos]}
        for name, digits in (('power', 0), ('fuel', 1), ('electric', 1), ('co2', 0), ('price', 0)):
            if m[name] is not None: entry[name] = rounded(m[name], digits)
        out[key] = entry
    return out, count


def report(models):
    """Affiche le taux de correspondance avec les modèles Karoto (aide au diagnostic dans les logs)."""
    if not MARKET.exists(): return
    rows = json.loads(MARKET.read_text(encoding='utf-8')).get('rows', [])
    keys = {vehicle_key(r['marque'], r['modele']) for r in rows}
    if keys: print(f'Modèles Karoto avec caractéristiques ADEME : {len(keys & models.keys())}/{len(keys)}')


def main():
    if len(sys.argv) > 1: raw = Path(sys.argv[1]).read_bytes()
    else:
        errors = []
        for url in (URL, 'https://www.data.gouv.fr/api/1/datasets/r/669a1f00-299f-4c7c-9db2-cd32401e7b25'):
            try:
                with urlopen(Request(url, headers={'User-Agent': 'AutoSelect student project/5'}), timeout=60) as response:
                    raw = response.read(30_000_001)
                convert(raw)
                break
            except Exception as exc:
                errors.append(str(exc))
        else: raise ValueError('Sources ADEME indisponibles : ' + '; '.join(errors))
    if len(raw) > 30_000_000: raise ValueError('CSV trop volumineux')
    models, count = convert(raw)
    old = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
    if old.get('models') == models:
        print('Caractéristiques inchangées'); return
    if len(models) < len(old.get('models', {})) * 0.7: raise ValueError('Perte anormale de modèles')
    data = {'source': SOURCE, 'date': date.today().isoformat(), 'versions': count, 'models': models}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=OUT.parent, delete=False) as f:
        f.write(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'); temp = f.name
    os.replace(temp, OUT)
    print(count, 'versions,', len(models), 'modèles')
    report(models)


if __name__ == '__main__': main()
