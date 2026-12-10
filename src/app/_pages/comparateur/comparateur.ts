import {Component, inject} from '@angular/core';
import {CurrencyPipe} from '@angular/common';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-comparateur', standalone:true, imports:[CurrencyPipe], templateUrl:'./comparateur.html'})
export class Comparateur {
  private state = inject(AutoSelectState);
  color = this.state.color;
  garage = this.state.garage;
  comparison = this.state.comparison;
  km = this.state.km;
  go = this.state.go.bind(this.state);
  removeComparison = this.state.removeComparison.bind(this.state);
}
