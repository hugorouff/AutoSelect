import {RangePipe} from '../../_pipes/range';
import {VehiclePhoto} from '../../_components/vehicle-card/vehicle-photo';
import {Component, OnInit, WritableSignal, computed, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CurrencyPipe, DecimalPipe} from '@angular/common';
import {MarketRow} from '../../_interfaces/market';
import {ENERGIES, ModelSpecs, TRANSMISSIONS} from '../../_interfaces/specs';
import {Saved} from '../../_interfaces/saved';
import {AutoSelectState} from '../../_services/autoselect-state';
import {MarketDataService} from '../../_services/market-data';
import {VehicleSpecsService} from '../../_services/vehicle-specs';

const PAGE = 24;
const byFr = (a: string, b: string) => a.localeCompare(b, 'fr');

@Component({selector: 'app-catalogue', imports: [RangePipe, VehiclePhoto, FormsModule, CurrencyPipe, DecimalPipe], templateUrl: './catalogue.html'})
export class Catalogue implements OnInit {
  private state = inject(AutoSelectState);
  private market = inject(MarketDataService);
  readonly specs = inject(VehicleSpecsService);

  readonly data = this.market.data;
  readonly busy = this.market.loading;
  readonly error = this.market.error;

  // Filtres
  readonly query = signal('');
  readonly make = signal('');
  /** Identifiant Karoto du modèle (ex. « renault/clio »). */
  readonly model = signal('');
  readonly year = signal('');
  readonly budget = signal(0);
  readonly country = signal<'FR' | 'DE'>('FR');
  readonly sort = signal<'price' | 'desc' | 'year'>('price');
  readonly energy = signal('');
  readonly transmission = signal('');
  readonly limit = signal(PAGE);

  readonly rows = computed(() => this.data()?.rows ?? []);
  readonly makes = computed(() => [...new Set(this.rows().map(r => r.marque))].sort(byFr));

  /** Un modèle par identifiant ; la marque est ajoutée au libellé tant qu’aucune n’est choisie. */
  readonly models = computed(() => {
    const make = this.make(), seen = new Map<string, {id: string; label: string}>();
    for (const r of this.rows()) {
      if ((!make || r.marque === make) && !seen.has(r.identifiant)) {
        seen.set(r.identifiant, {id: r.identifiant, label: make ? r.modele : `${r.marque} ${r.modele}`});
      }
    }
    return [...seen.values()].sort((a, b) => byFr(a.label, b.label));
  });

  /** Lignes correspondant à la marque et au modèle choisis. */
  private readonly scope = computed(() => {
    const make = this.make(), model = this.model();
    return this.rows().filter(r => (!make || r.marque === make) && (!model || r.identifiant === model));
  });

  readonly years = computed(() => [...new Set(this.scope().map(r => r.annee))].sort((a, b) => b - a));

  /** Caractéristiques ADEME par identifiant Karoto, calculées une fois par modèle. */
  private readonly specsById = computed(() => {
    const map = new Map<string, ModelSpecs | null>();
    for (const r of this.rows()) {
      if (!map.has(r.identifiant)) map.set(r.identifiant, this.specs.find(r.marque, r.modele));
    }
    return map;
  });

  private readonly scopeSpecs = computed(() => {
    const ids = new Set(this.scope().map(r => r.identifiant));
    return [...ids].map(id => this.specsById().get(id)).filter((s): s is ModelSpecs => !!s);
  });

  readonly energies = computed(() => ENERGIES.filter(e => this.scopeSpecs().some(s => s.energies.includes(e))));
  readonly transmissions = computed(() => TRANSMISSIONS.filter(t => this.scopeSpecs().some(s => s.transmissions.includes(t))));

  readonly filtered = computed(() => {
    const q = this.query().toLocaleLowerCase('fr').trim();
    const year = Number(this.year()), budget = this.budget();
    const energy = this.energy(), transmission = this.transmission();
    const sort = this.sort();
    return this.scope()
      .filter(r => {
        const p = this.price(r);
        if (p === null || p <= 0) return false;
        if (year && r.annee !== year) return false;
        if (budget && p > budget) return false;
        if (q && !`${r.marque} ${r.modele} ${r.annee}`.toLocaleLowerCase('fr').includes(q)) return false;
        if (energy || transmission) {
          // Énergie et transmission doivent être proposées ensemble sur une même version
          const combos = this.specsFor(r)?.combos ?? [];
          if (!combos.some(([e, t]) => (!energy || e === energy) && (!transmission || t === transmission))) return false;
        }
        return true;
      })
      .sort((a, b) => sort === 'year' ? b.annee - a.annee
        : sort === 'desc' ? (this.price(b) ?? 0) - (this.price(a) ?? 0)
        : (this.price(a) ?? 0) - (this.price(b) ?? 0));
  });

  ngOnInit() {
    this.market.load();
    this.specs.load();
  }

  reload() { this.market.load(true); }

  /** Met à jour un filtre simple et revient à la première page de résultats. */
  update<T>(filter: WritableSignal<T>, value: T) {
    filter.set(value);
    this.limit.set(PAGE);
  }

  selectMake(make: string) {
    this.make.set(make);
    this.model.set('');
    this.year.set('');
    this.afterScopeChange();
  }

  selectModel(id: string) {
    this.model.set(id);
    const row = id ? this.rows().find(r => r.identifiant === id) : undefined;
    if (row) this.make.set(row.marque);
    this.year.set('');
    this.afterScopeChange();
  }

  resetFilters() {
    for (const s of [this.query, this.make, this.model, this.year, this.energy, this.transmission]) s.set('');
    this.budget.set(0);
    this.country.set('FR');
    this.sort.set('price');
    this.limit.set(PAGE);
  }

  specsFor(r: MarketRow): ModelSpecs | null { return this.specsById().get(r.identifiant) ?? null; }
  price(r: MarketRow) { return this.country() === 'FR' ? r.prix_median_france_eur : r.prix_median_allemagne_eur; }
  km(r: MarketRow) { return this.country() === 'FR' ? r.km_median_france : r.km_median_allemagne; }
  count(r: MarketRow) { return this.country() === 'FR' ? r.annonces_france : r.annonces_allemagne; }

  compare(r: MarketRow) { this.state.compare(this.snapshot(r)); }

  save(r: MarketRow) {
    const s = this.snapshot(r);
    if (!s) return;
    this.state.garage.update(x => [...x, s]);
    this.state.persist();
    this.state.go('Garage');
  }

  finance(r: MarketRow) {
    this.state.base.set(this.price(r) ?? 0);
    this.state.extras.set([]);
    const fuel = this.specsFor(r)?.fuel;
    if (fuel) this.state.consumption.set(Math.round((fuel[0] + fuel[1]) * 5) / 10);
    this.state.go('Financement');
  }

  /** Retire un filtre technique qui n’existe plus pour la marque ou le modèle choisi. */
  private afterScopeChange() {
    this.limit.set(PAGE);
    if (!this.energies().includes(this.energy())) this.energy.set('');
    if (!this.transmissions().includes(this.transmission())) this.transmission.set('');
  }

  private snapshot(r: MarketRow): Saved | null {
    const price = this.price(r);
    if (price === null) return null;
    return {
      id: crypto.randomUUID(),
      name: `${r.marque} ${r.modele} (${r.annee})`,
      price,
      source: `Karoto ${this.country()} · ${r.date_extraction}`,
      brand: r.marque,
      model: r.modele,
      year: r.annee,
      mileage: this.km(r),
      listings: this.count(r),
    };
  }
}
