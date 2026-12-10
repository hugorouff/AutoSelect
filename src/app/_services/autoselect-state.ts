import {isElectric} from '../_utils/electric';
import {Injectable, inject, signal, computed} from '@angular/core';
import {Router} from '@angular/router';
import {Saved} from '../_interfaces/saved';

const GARAGE_KEY = 'autoselect-garage-v5';

/** État partagé entre les pages : garage, comparateur et simulateur de financement. */
@Injectable({providedIn: 'root'})
export class AutoSelectState {
  private router = inject(Router);
  error = signal('');

  // Financement
  base = signal(0);
  extras = signal<string[]>([]);
  options = [{name: 'Pack sport', price: 2500}, {name: 'Jantes 19 pouces', price: 1200}, {name: 'Toit panoramique', price: 1000}, {name: 'Audio premium', price: 800}];
  total = computed(() => this.base() + this.options.filter(x => this.extras().includes(x.name)).reduce((s, x) => s + x.price, 0));
  deposit = signal(5000);
  months = signal(60);
  rate = signal(4.5);
  km = signal(15000);
  fuel = signal(0.25);
  consumption = signal(18);
  insurance = signal(900);
  maintenance = signal(600);
  monthly = computed(() => {
    const p = Math.max(0, this.total() - this.deposit()), r = this.rate() / 1200, n = this.months();
    return n > 0 ? (r === 0 ? p / n : p * r / (1 - Math.pow(1 + r, -n))) : 0;
  });
  annual = computed(() => this.km() / 100 * this.consumption() * this.fuel() + this.insurance() + this.maintenance());

  // Garage et comparateur
  garage = signal<Saved[]>(this.restore());
  comparison = signal<Saved[]>([]);

  restore(): Saved[] {
    try { return (JSON.parse(localStorage.getItem(GARAGE_KEY) || '[]') as Saved[]).filter(s => !!s.electricId && isElectric(s.electricId, s.year)); } catch { return []; }
  }
  persist() {
    try { localStorage.setItem(GARAGE_KEY, JSON.stringify(this.garage())); } catch { this.error.set('Stockage local indisponible.'); }
  }
  go(p: string) {
    const paths: Record<string, string> = {Accueil: '/', Catalogue: '/catalogue', Comparateur: '/comparateur', Financement: '/financement', Garage: '/garage'};
    void this.router.navigateByUrl(paths[p] || '/');
  }
  compare(s: Saved | null) {
    if (s?.electricId && isElectric(s.electricId, s.year)) { this.comparison.update(x => x.some(v => v.electricId === s.electricId && v.year === s.year && v.source === s.source) ? x : [...x.slice(-2), s]); this.go('Comparateur'); }
  }
  remove(id: string) { this.garage.update(x => x.filter(s => s.id !== id)); this.persist(); }
  removeComparison(s: Saved) { this.comparison.update(xs => xs.filter(x => x !== s)); }
  num(v: unknown, min = 0) { return Math.max(min, Number(v) || 0); }
}
