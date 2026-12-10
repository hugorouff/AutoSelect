import {Injectable, computed, inject, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {ModelSpecs, SpecsData} from '../_interfaces/specs';
import {vehicleKey} from '../_utils/vehicle-key';

/** Caractéristiques ADEME Car Labelling (public/data/specs.json), générées par GitHub Actions. */
@Injectable({providedIn: 'root'})
export class VehicleSpecsService {
  private http = inject(HttpClient);
  readonly data = signal<SpecsData | null>(null);
  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly available = computed(() => Object.keys(this.data()?.models ?? {}).length > 0);

  load(): void {
    if (this.loading() || this.data()) return;
    this.loading.set(true);
    this.failed.set(false);
    this.http.get<SpecsData>('data/specs.json').subscribe({
      next: data => { this.data.set(data); this.loading.set(false); },
      error: () => { this.failed.set(true); this.loading.set(false); },
    });
  }

  find(brand: string | undefined, model: string | undefined): ModelSpecs | null {
    if (!brand || !model) return null;
    return this.data()?.models[vehicleKey(brand, model)] ?? null;
  }
}
