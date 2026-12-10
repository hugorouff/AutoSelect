import {Component, inject} from '@angular/core';
import {VehicleCard} from '../../_components/vehicle-card/vehicle-card';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-garage', standalone:true, imports:[VehicleCard], templateUrl:'./garage.html'})
export class Garage {
  private state = inject(AutoSelectState);
  color = this.state.color;
  garage = this.state.garage;
  go = this.state.go.bind(this.state);
  compare = this.state.compare.bind(this.state);
  remove = this.state.remove.bind(this.state);
}
