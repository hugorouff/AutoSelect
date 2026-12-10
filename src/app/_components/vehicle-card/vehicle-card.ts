import {Vehicle3d} from './vehicle-3d';
import {VehiclePhoto} from './vehicle-photo';
import {Component,Input,Output,EventEmitter} from '@angular/core';
import {CurrencyPipe} from '@angular/common';
import {Saved} from '../../_interfaces/saved';
@Component({selector:'app-vehicle-card',standalone:true,imports:[CurrencyPipe,VehiclePhoto,Vehicle3d],templateUrl:'./vehicle-card.html'})
export class VehicleCard { @Input({required:true}) vehicle!:Saved; @Output() compareVehicle=new EventEmitter<Saved>(); @Output() removeVehicle=new EventEmitter<string>(); }
