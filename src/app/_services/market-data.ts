import {Injectable, inject, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {MarketData} from '../_interfaces/market';

/** Prix médians Karoto (public/data/market.json), chargés une seule fois puis partagés. */
@Injectable({providedIn: 'root'})
export class MarketDataService {
  private http = inject(HttpClient);
  readonly data = signal<MarketData | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');

  load(force = false): void {
    if (this.loading() || (this.data() && !force)) return;
    this.loading.set(true);
    this.error.set('');
    this.http.get<MarketData>('data/market.json').subscribe({
      next: data => {
        this.data.set(data);
        this.loading.set(false);
        if (!data.rows.length) this.error.set('Aucune donnée importée. Lancez le workflow GitHub Actions ou le script de mise à jour.');
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Impossible de charger le fichier des prix.');
      },
    });
  }
}
