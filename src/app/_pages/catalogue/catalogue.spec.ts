import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';
import {Catalogue} from './catalogue';
import {MarketRow} from '../../_interfaces/market';
import {SpecsData} from '../../_interfaces/specs';

const row = (marque: string, modele: string, annee: number, prix = 10000): MarketRow => ({
  marque, modele, identifiant: `${marque}/${modele}`.toLowerCase(), annee,
  annonces_france: 5, prix_median_france_eur: prix, km_median_france: 50000,
  annonces_allemagne: null, prix_median_allemagne_eur: null, km_median_allemagne: null, date_extraction: '2026-12-10',
});
const rows = [row('Renault', 'Clio', 2024), row('Renault', 'Clio', 2015), row('Renault', 'Mégane', 2022), row('Peugeot', '208', 2023), row('Opel', 'Agila', 2002)];
const specs: SpecsData = {source: 'ademe', date: '2026-12-10', models: {
  'renault|clio': {label: 'RENAULT CLIO', versions: 2, energies: ['Essence', 'Hybride'], transmissions: ['Manuelle', 'Automatique'], combos: [['Essence', 'Manuelle'], ['Hybride', 'Automatique']]},
  'renault|megane': {label: 'RENAULT MEGANE', versions: 1, energies: ['Électrique'], transmissions: ['Automatique'], combos: [['Électrique', 'Automatique']]},
  'peugeot|208': {label: 'PEUGEOT 208', versions: 1, energies: ['Essence'], transmissions: ['Automatique'], combos: [['Essence', 'Automatique']]},
}};

describe('Catalogue', () => {
  let component: Catalogue;
  beforeEach(() => {
    TestBed.configureTestingModule({imports: [Catalogue], providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]});
    const fixture = TestBed.createComponent(Catalogue);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('data/market.json').flush({source: 'karoto', date: '2026-12-10', rows});
    http.expectOne('data/specs.json').flush(specs);
    component = fixture.componentInstance;
  });

  it('filtre par modèle, même sans marque choisie, et renseigne la marque', () => {
    component.selectModel('renault/clio');
    expect(component.make()).toBe('Renault');
    expect(component.filtered().every(r => r.modele === 'Clio')).toBe(true);
    expect(component.filtered().length).toBe(2);
  });

  it('propose les énergies et transmissions de la sélection', () => {
    expect(component.energies()).toEqual(['Essence', 'Hybride', 'Électrique']);
    component.selectMake('Peugeot');
    expect(component.energies()).toEqual(['Essence']);
    expect(component.transmissions()).toEqual(['Automatique']);
  });

  it('combine énergie et transmission sur une même version', () => {
    component.update(component.energy, 'Essence');
    expect(component.filtered().map(r => r.modele).sort()).toEqual(['208', 'Clio', 'Clio']);
    component.update(component.transmission, 'Automatique');
    expect(component.filtered().map(r => r.modele)).toEqual(['208']);
  });

  it('retire un filtre technique devenu impossible', () => {
    component.update(component.energy, 'Électrique');
    component.selectMake('Peugeot');
    expect(component.energy()).toBe('');
  });
});
