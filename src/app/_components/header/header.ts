import {Component,inject} from '@angular/core';
import {RouterLink,RouterLinkActive} from '@angular/router';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-header',standalone:true,imports:[RouterLink,RouterLinkActive],templateUrl:'./header.html'})
export class Header { garage=inject(AutoSelectState).garage; pages=[{name:'Accueil',path:'/'},{name:'Catalogue',path:'/catalogue'},{name:'Comparateur',path:'/comparateur'},{name:'Financement',path:'/financement'},{name:'Garage',path:'/garage'}]; }
