import {Component, inject} from '@angular/core';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-accueil', standalone:true, imports:[], templateUrl:'./accueil.html'})
export class Accueil {
  private state = inject(AutoSelectState);
  photo = this.state.photo;
  photoFailed = this.state.photoFailed;
  error = this.state.error;
  go = this.state.go.bind(this.state);
}
