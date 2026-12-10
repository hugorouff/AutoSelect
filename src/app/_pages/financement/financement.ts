import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CurrencyPipe} from '@angular/common';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-financement', standalone:true, imports:[FormsModule, CurrencyPipe], templateUrl:'./financement.html'})
export class Financement {
  private state = inject(AutoSelectState);
  base = this.state.base;
  options = this.state.options;
  total = this.state.total;
  deposit = this.state.deposit;
  months = this.state.months;
  rate = this.state.rate;
  km = this.state.km;
  fuel = this.state.fuel;
  consumption = this.state.consumption;
  insurance = this.state.insurance;
  maintenance = this.state.maintenance;
  monthly = this.state.monthly;
  annual = this.state.annual;
  print = this.state.print.bind(this.state);
  num = this.state.num.bind(this.state);
}
