import official from '../../../../public/data/official-specs.json';
import {Vehicle3d} from '../../_components/vehicle-card/vehicle-3d';
import {FormsModule} from '@angular/forms';
import {signal, computed} from '@angular/core';
import {VehiclePhoto} from '../../_components/vehicle-card/vehicle-photo';
import {Component, OnInit, inject} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {Saved} from '../../_interfaces/saved';
import {ModelSpecs} from '../../_interfaces/specs';
import {AutoSelectState} from '../../_services/autoselect-state';
import {VehicleSpecsService} from '../../_services/vehicle-specs';

@Component({selector: 'app-comparateur', imports: [Vehicle3d, FormsModule, VehiclePhoto, DecimalPipe], templateUrl: './comparateur.html'})
export class Comparateur implements OnInit {
  private state = inject(AutoSelectState);
  readonly specs = inject(VehicleSpecsService);
  readonly comparison = this.state.comparison;
  go = this.state.go.bind(this.state);
  removeComparison = this.state.removeComparison.bind(this.state);

  manual = signal<Record<string, Partial<Record<'range'|'battery'|'charge'|'consumption',number>>>>({});
  setManual(id:string, key:'range'|'battery'|'charge'|'consumption', raw:unknown){
    const n=Number(raw); this.manual.update(m=>({...m,[id]:{...m[id],[key]: Number.isFinite(n)&&n>0?n:undefined}}));
  }
  inputFor(c:Saved,key:'range'|'battery'|'charge'|'consumption'){return this.manual()[c.id]?.[key]??null;}
  km = signal(15000); tariff = signal(0.25); years = signal(5); onlyDifferences = signal(false);
  officialFor(c:Saved){return (official as Record<string,{range:number;power:number;battery?:number;consumption?:number;source:string;version:string}>)[c.electricId??''];}
  metrics = computed(() => {const cars=this.comparison(); const rows=[
    {label:'Prix occasion (€)', values:cars.map(c=>c.price), low:true},
    {label:'Prix médian France (€)', values:cars.map(c=>c.priceFr ?? null), low:true},
    {label:'Prix médian Allemagne (€)', values:cars.map(c=>c.priceDe ?? null), low:true},
    {label:'Année', values:cars.map(c=>c.year ?? null), low:false},
    {label:'Kilométrage médian (km)', values:cars.map(c=>c.mileage ?? null), low:true},
    {label:'Autonomie WLTP constructeur (km)',values:cars.map(c=>this.officialFor(c)?.range??null),low:false},
    {label:'Batterie annoncée constructeur (kWh)',values:cars.map(c=>this.officialFor(c)?.battery??null),low:false},
    {label:'Puissance constructeur (ch)',values:cars.map(c=>this.officialFor(c)?.power??null),low:false},
    {label:'Autonomie WLTP saisie (km)',values:cars.map(c=>this.inputFor(c,'range')),low:false},
    {label:'Batterie utile saisie (kWh)',values:cars.map(c=>this.inputFor(c,'battery')),low:false},
    {label:'Puissance DC saisie (kW)',values:cars.map(c=>this.inputFor(c,'charge')),low:false},
    {label:'Consommation personnalisée (kWh/100 km)',values:cars.map(c=>this.inputFor(c,'consumption')),low:true},
    {label:'Puissance maximale gamme neuve (ch)', values:cars.map(c=>this.specsFor(c)?.power?.[1] ?? null), low:false},
    {label:'Consommation minimale gamme neuve (kWh/100 km)', values:cars.map(c=>this.specsFor(c)?.electric?.[0] ?? null), low:true},
    {label:'Coût énergie annuel estimé (€)', values:cars.map(c=>this.energyCost(c)), low:true},
    {label:'Prix + énergie sur la durée (€)', values:cars.map(c=>{const e=this.energyCost(c);return e===null||c.price===null?null:c.price+e*this.years();}), low:true}
  ];return rows.filter(r=>!this.onlyDifferences() || new Set(r.values).size>1);});
  energyCost(c:Saved):number|null {const manual=this.inputFor(c,"consumption"), e=this.specsFor(c)?.electric;const conso=manual??this.officialFor(c)?.consumption??(e?(e[0]+e[1])/2:null);return conso===null?null:this.km()/100*conso*this.tariff();}
  best(values:(number|null)[],value:number|null,low:boolean):boolean {const valid=values.filter((v):v is number=>v!==null);return value!==null&&valid.length>1&&new Set(valid).size>1&&value===(low?Math.min(...valid):Math.max(...valid));}
  delta(values:(number|null)[],value:number|null):number|null {return value===null||values[0]===null?null:value-values[0];}
  ngOnInit() { this.specs.load(); }

  specsFor(s: Saved): ModelSpecs | null { return this.specs.find(s.brand, s.model); }

  /** Vrai si l’année du véhicule d’occasion est antérieure à la gamme neuve décrite par l’ADEME. */
  isOlder(s: Saved): boolean {
    const year = Number(this.specs.data()?.date?.slice(0, 4));
    return !!s.year && !!year && s.year < year - 1;
  }
}
