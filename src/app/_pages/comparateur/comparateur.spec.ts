import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';
import {Comparateur} from './comparateur';
import {AutoSelectState} from '../../_services/autoselect-state';

describe('Comparateur', () => {
  it('affiche les caractéristiques ADEME, ou un message si le modèle est absent', () => {
    TestBed.configureTestingModule({imports: [Comparateur], providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]});
    TestBed.inject(AutoSelectState).comparison.set([
      {id: '1', name: 'Renault Clio (2015)', price: 8000, brand: 'Renault', model: 'Clio', year: 2015, mileage: 90000, listings: 12},
      {id: '2', name: 'Opel Agila (2002)', price: 1150, brand: 'Opel', model: 'Agila', year: 2002},
    ]);
    const fixture = TestBed.createComponent(Comparateur);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('data/specs.json').flush({source: 'ademe', date: '2026-12-10', models: {
      'renault|clio': {label: 'RENAULT CLIO', versions: 2, energies: ['Essence', 'Hybride'], transmissions: ['Manuelle'], combos: [], power: [91, 143], fuel: [4.2, 6.1]},
    }});
    fixture.detectChanges();
    const [clio, agila] = fixture.nativeElement.querySelectorAll('section') as NodeListOf<HTMLElement>;
    expect(clio.textContent).toContain('91 – 143 ch');
    expect(clio.textContent).toContain('4,2 – 6,1 L/100 km');
    expect(clio.textContent).toContain('la version de 2015 peut différer');
    expect(agila.textContent).toContain('Aucune donnée technique');
  });
});
