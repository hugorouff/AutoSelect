import {VehiclePhoto} from '../../_components/vehicle-card/vehicle-photo';
import {Component, inject} from '@angular/core';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-accueil', standalone:true, imports:[VehiclePhoto], templateUrl:'./accueil.html'})
export class Accueil {
  private state = inject(AutoSelectState);
  error = this.state.error;
  go = this.state.go.bind(this.state);
}
