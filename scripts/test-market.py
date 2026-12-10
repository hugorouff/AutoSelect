import importlib.util, io, csv, unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('market',Path(__file__).with_name('update-market.py'))
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
def fixture(n=120):
    s=io.StringIO(); w=csv.writer(s); w.writerow(m.FIELDS)
    for i in range(n): w.writerow(['Test','Modele',f'test-{i}',2022,30,'15000.50',40000,2,'','', '2025-01-01'])
    return s.getvalue().encode()
class Test(unittest.TestCase):
    def test_valid(self):
        d=m.convert(fixture()); self.assertEqual(len(d['rows']),120); self.assertEqual(d['rows'][0]['prix_median_france_eur'],15000.5); self.assertIsNone(d['rows'][0]['prix_median_allemagne_eur'])
    def test_electric(self):
        rows=[{'identifiant':'tesla/model-3','annee':2020} for _ in range(110)]
        rows += [{'identifiant':'peugeot/208','annee':2025},{'identifiant':'renault/r5','annee':1990},{'identifiant':'renault/r5','annee':2025}]
        d=m.filter_electric({'rows':rows}); self.assertEqual(len(d['rows']),111)
        self.assertTrue(all(x['identifiant'] in ['tesla/model-3','renault/r5'] for x in d['rows']))
    def test_partial(self):
        with self.assertRaises(ValueError): m.convert(fixture(2))
    def test_invalid(self):
        with self.assertRaises(ValueError): m.convert(b'<html>error</html>')
if __name__=='__main__': unittest.main()
