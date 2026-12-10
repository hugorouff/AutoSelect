import {importAdemeCsv} from '../_utils/ademe-csv';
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
      next: data => { if(Object.keys(data.models ?? {}).length){this.data.set(data); this.loading.set(false);} else void this.fallback(); },
      error: () => { void this.fallback(); },
    });
  }

  private async fallback(): Promise<void> {
    try {
      for(const url of ['https://data.ademe.fr/data-fair/api/v1/datasets/ademe-car-labelling/raw','https://www.data.gouv.fr/api/1/datasets/r/669a1f00-299f-4c7c-9db2-cd32401e7b25']) {
        try { const r=await fetch(url,{signal:AbortSignal.timeout(15000)}); if(!r.ok)continue; const data=importAdemeCsv(await r.text());this.data.set(data);return; } catch { /* source suivante */ }
      }
      this.failed.set(true);
    } finally { this.loading.set(false); }
  }

  find(brand: string | undefined, model: string | undefined): ModelSpecs | null {
    if (!brand || !model) return null;
    const spec = this.data()?.models[vehicleKey(brand, model)];
    return spec?.energies.length === 1 && spec.energies[0] === "Électrique" ? spec : null;
  }
}
