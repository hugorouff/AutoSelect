import {VehiclePhoto} from '../../_components/vehicle-card/vehicle-photo';
import {Component, OnInit, inject} from '@angular/core';
import {CurrencyPipe, DecimalPipe} from '@angular/common';
import {Saved} from '../../_interfaces/saved';
import {ModelSpecs} from '../../_interfaces/specs';
import {RangePipe} from '../../_pipes/range';
import {AutoSelectState} from '../../_services/autoselect-state';
import {VehicleSpecsService} from '../../_services/vehicle-specs';

@Component({selector: 'app-comparateur', imports: [VehiclePhoto, CurrencyPipe, DecimalPipe, RangePipe], templateUrl: './comparateur.html'})
export class Comparateur implements OnInit {
  private state = inject(AutoSelectState);
  readonly specs = inject(VehicleSpecsService);
  readonly comparison = this.state.comparison;
  go = this.state.go.bind(this.state);
  removeComparison = this.state.removeComparison.bind(this.state);

  ngOnInit() { this.specs.load(); }

  specsFor(s: Saved): ModelSpecs | null { return this.specs.find(s.brand, s.model); }

  /** Vrai si l’année du véhicule d’occasion est antérieure à la gamme neuve décrite par l’ADEME. */
  isOlder(s: Saved): boolean {
    const year = Number(this.specs.data()?.date?.slice(0, 4));
    return !!s.year && !!year && s.year < year - 1;
  }
}
