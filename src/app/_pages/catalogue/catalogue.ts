import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CurrencyPipe} from '@angular/common';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-catalogue', standalone:true, imports:[FormsModule, CurrencyPipe], templateUrl:'./catalogue.html'})
export class Catalogue {
  private state = inject(AutoSelectState);
  api = this.state.api;
  makes = this.state.makes;
  models = this.state.models;
  variants = this.state.variants;
  colors = this.state.colors;
  make = this.state.make;
  model = this.state.model;
  selected = this.state.selected;
  busy = this.state.busy;
  error = this.state.error;
  search = this.state.search;
  base = this.state.base;
  color = this.state.color;
  extras = this.state.extras;
  options = this.state.options;
  total = this.state.total;
  km = this.state.km;
  go = this.state.go.bind(this.state);
  loadMakes = this.state.loadMakes.bind(this.state);
  chooseMake = this.state.chooseMake.bind(this.state);
  chooseModel = this.state.chooseModel.bind(this.state);
  chooseVariant = this.state.chooseVariant.bind(this.state);
  toggle = this.state.toggle.bind(this.state);
  snapshot = this.state.snapshot.bind(this.state);
  save = this.state.save.bind(this.state);
  compare = this.state.compare.bind(this.state);
  num = this.state.num.bind(this.state);
  vehicleName() { return [this.makes().find(x=>x.id===this.make())?.name,this.models().find(x=>x.id===this.model())?.name].filter(Boolean).join(' '); }
  ngOnInit() { if (!this.state.makes().length) void this.state.loadMakes(); }
}
