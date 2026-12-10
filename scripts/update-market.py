import csv, io, json, os, sys, tempfile
from pathlib import Path
from datetime import date
from decimal import Decimal
from urllib.request import Request, urlopen

URL = 'https://karoto.fr/donnees/prix-modeles-annees.csv'
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/data/market.json'
FIELDS = 'marque modele identifiant annee annonces_france prix_median_france_eur km_median_france annonces_allemagne prix_median_allemagne_eur km_median_allemagne date_extraction'.split()
def convert(raw):
    reader = csv.DictReader(io.StringIO(raw.decode('utf-8-sig')))
    if not set(FIELDS).issubset(reader.fieldnames or []): raise ValueError('Colonnes CSV inattendues')
    rows = []
    seen = set()
    for r in reader:
        x = {k:r[k].strip() for k in FIELDS}
        for k in FIELDS[3:-1]:
            x[k] = (float(Decimal(x[k])) if k.startswith('prix_') else int(Decimal(x[k]))) if x[k] else None
            if x[k] is not None and (not Decimal(str(x[k])).is_finite() or x[k] < 0): raise ValueError('Valeur negative')
        d = date.fromisoformat(x['date_extraction'])
        if d > date.today() or not x['marque'] or not x['modele'] or not x['identifiant'] or not 1886 <= x['annee'] <= date.today().year+1: raise ValueError('Reference invalide')
        key = (x['identifiant'],x['annee'])
        if key in seen: raise ValueError('Doublon')
        seen.add(key)
        rows.append(x)
    if len(rows)<100: raise ValueError('Catalogue incomplet')
    days = {r['date_extraction'] for r in rows}
    if len(days)!=1: raise ValueError('Dates incoherentes')
    return {'source':URL,'date':days.pop(),'rows':sorted(rows,key=lambda x:(x['identifiant'],x['annee']))}
def filter_electric(data):
    rules = json.loads((ROOT / 'public/data/electric-models.json').read_text(encoding='utf-8'))
    rows = [r for r in data['rows'] if r['identifiant'] in rules and r['annee'] >= rules[r['identifiant']]]
    if len(rows) < 100: raise ValueError('Catalogue electrique incomplet')
    return {**data, 'rows': rows}
def main():
    if len(sys.argv)>1: raw=Path(sys.argv[1]).read_bytes()
    else:
        with urlopen(Request(URL,headers={'User-Agent':'AutoSelect student project/5'}),timeout=45) as response: raw=response.read(20_000_001)
    if len(raw)>20_000_000: raise ValueError('CSV trop volumineux')
    data=filter_electric(convert(raw))
    if OUT.exists():
        old=json.loads(OUT.read_text(encoding='utf-8'))
        if old.get('date') and data['date']<old['date']: raise ValueError('Releve anterieur')
        if len(data['rows'])<len(old.get('rows',[]))*0.7: raise ValueError('Perte anormale de references')
    OUT.parent.mkdir(parents=True,exist_ok=True)
    content=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    if OUT.exists() and OUT.read_text(encoding='utf-8')==content: return
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',dir=OUT.parent,delete=False) as f: f.write(content); temp=f.name
    os.replace(temp,OUT)
    print(len(data['rows']),data['date'])
if __name__=='__main__': main()
