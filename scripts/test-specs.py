import importlib.util, unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('specs',Path(__file__).with_name('update-specs.py'))
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
HEADER='Marque;"Libellé modèle";Modèle;Groupe;"Description Commerciale";Energie;Carrosserie;Cylindrée;Gamme;"Puissance fiscale";"Puissance maximale";"Puissance nominale électrique";"Poids à vide";"Rapport poids-puissance";"Type de boite";"Nombre rapports";"Conso basse vitesse Min";"Conso basse vitesse Max";"Conso moyenne vitesse Min";"Conso moyenne vitesse Max";"Conso haute vitesse Min";"Conso haute vitesse Max";"Conso T-haute vitesse Min";"Conso T-haute vitesse Max";"Conso vitesse mixte Min";"Conso vitesse mixte Max";"Conso elec Min";"Conso elec Max";"Autonomie elec Min";"Autonomie elec Max";"Autonomie elec urbain Min";"Autonomie elec urbain Max";"CO2 basse vitesse Min";"CO2 basse vitesse Max";"CO2 moyenne vitesse Min";"CO2 moyenne vitesse Max";"CO2 haute vitesse Min";"CO2 haute vitesse Max";"CO2 T-haute vitesse Min";"CO2 T-haute vitesse Max";"CO2 vitesse mixte Min";"CO2 vitesse mixte Max";"Essai CO2 type 1";"Essai HC";"Essai Nox";"Essai HCNox";"Essai particules";"Masse OM Min";"Masse OM Max";Bonus-Malus;"Barème Bonus-Malus";"Prix véhicule"'
N=len(HEADER.split(';'))
def row(brand,label,model,energy,kw,kw_ev,gearbox,fuel=('',''),elec=('',''),co2=('',''),price=''):
    v=['']*N; v[0]=brand; v[1]=label; v[2]=model; v[4]='desc'; v[5]=energy; v[10]=kw; v[11]=kw_ev; v[14]=gearbox
    v[24],v[25]=fuel; v[26],v[27]=elec; v[40],v[41]=co2; v[51]=price
    return ';'.join(f'"{x}"' if ' ' in x else x for x in v)
def fixture(extra=300):
    lines=[HEADER,
      row('RENAULT','CLIO','CLIO','ESSENCE','67,000','','MECANIQUE',('5,219','6,1'),co2=('118','138'),price='19900'),
      row('RENAULT','CLIO','CLIO','ESS+ELEC HNR','105,000','','AUTOMATIQUE',('4,2','4,4'),price='25900'),
      row('CITROEN','E-C4','C4','ELECTRIC','','57,000','VARIATION ELECTRIQUE',elec=('150,000','165,000'),price='35000'),
      row('MERCEDES','CLASSE A','CLASSE A','ELEC+ESSENC HR','120,000','','AUTOMATIQUE'),
      row('SKODA','OCTAVIA','OCTAVIA','GAZOLE','110,000','','ROBOTISEE')]
    lines+= [row('DACIA','SANDERO','SANDERO','SUPERETHANOL','69,900','','MECANIQUE')]*extra
    return '\n'.join(lines).encode('utf-8-sig')
class Test(unittest.TestCase):
    def test_convert(self):
        models,count=m.convert(fixture())
        self.assertEqual(count,305)
        clio=models['renault|clio']
        self.assertEqual(clio['energies'],['Essence','Hybride']); self.assertEqual(clio['transmissions'],['Manuelle','Automatique'])
        self.assertEqual(clio['combos'],[['Essence','Manuelle'],['Hybride','Automatique']])
        self.assertEqual(clio['power'],[91,143]); self.assertEqual(clio['fuel'],[4.2,6.1]); self.assertEqual(clio['price'],[19900,25900])
        self.assertEqual(models['citroen|ec4']['energies'],['Électrique']); self.assertEqual(models['citroen|c4']['electric'],[15.0,16.5])
        self.assertEqual(models['citroen|c4']['power'],[77,77])
        self.assertEqual(models['mercedesbenz|classea']['energies'],['Hybride rechargeable'])
        self.assertEqual(models['skoda|octavia']['combos'],[['Diesel','Automatique']])
        self.assertEqual(models['dacia|sandero']['energies'],['Superéthanol E85'])
    def test_keys_match_karoto(self):
        self.assertEqual(m.vehicle_key('Škoda','Octavia'),'skoda|octavia')
        self.assertEqual(m.vehicle_key('Mercedes-Benz','Classe A'),m.vehicle_key('MERCEDES','CLASSE A'))
        self.assertEqual(m.vehicle_key('BMW','Série 3'),m.vehicle_key('BMW','SERIE 3'))
    def test_incomplete(self):
        with self.assertRaises(ValueError): m.convert(fixture(10))
    def test_invalid(self):
        with self.assertRaises(ValueError): m.convert(b'<html>error</html>')
if __name__=='__main__': unittest.main()
