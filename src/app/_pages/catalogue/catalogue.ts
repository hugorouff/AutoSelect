import {Component, inject, signal, computed} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CurrencyPipe, DecimalPipe} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {MarketData, MarketRow} from '../../_interfaces/market';
import {Item} from '../../_interfaces/item';
import {AutoSelectState} from '../../_services/autoselect-state';
import {CarApi} from '../../_services/car-api';

@Component({selector:'app-catalogue',standalone:true,imports:[FormsModule,CurrencyPipe,DecimalPipe],templateUrl:'./catalogue.html'})
export class Catalogue {
 private http=inject(HttpClient);
 private state=inject(AutoSelectState);
 private carApi=inject(CarApi);
 data=signal<MarketData|null>(null);
 error=signal('');
 busy=signal(false);
 query=signal('');
 make=signal('');
 model=signal('');
 year=signal('');
 budget=signal(0);
 country=signal<'FR'|'DE'>('FR');
 sort=signal('price');
 limit=signal(24);
 energy=signal('');
 transmission=signal('');
 variants=signal<Item[]>([]);
 specsBusy=signal(false);
 specsMessage=signal('');
 rows=computed(()=>this.data()?.rows??[]);
 makes=computed(()=>[...new Set(this.rows().map(r=>r.marque))].sort((a,b)=>a.localeCompare(b,'fr')));
 models=computed(()=>[...new Set(this.rows().filter(r=>!this.make()||r.marque===this.make()).map(r=>r.modele))].sort((a,b)=>a.localeCompare(b,'fr')));
 years=computed(()=>[...new Set(this.rows().filter(r=>(!this.make()||r.marque===this.make())&&(!this.model()||r.modele===this.model())).map(r=>r.annee))].sort((a,b)=>b-a));
 energies=computed(()=>[...new Set(this.variants().map(v=>v.fuelType).filter((v):v is string=>!!v))].sort());
 transmissions=computed(()=>[...new Set(this.variants().map(v=>v.gearboxType).filter((v):v is string=>!!v))].sort());
 energyLabel(value:string){return ({Petrol:'Essence',Diesel:'Diesel',Electric:'Électrique',PlugInHybrid:'Hybride rechargeable',Hybrid:'Hybride',Lpg:'GPL',Hydrogen:'Hydrogène',Other:'Autre'} as Record<string,string>)[value]||value;}
 transmissionLabel(value:string){return ({Manual:'Manuelle',Automatic:'Automatique',Cvt:'CVT',Dct:'Double embrayage',Other:'Autre'} as Record<string,string>)[value]||value;}
 price(r:MarketRow){return this.country()==='FR'?r.prix_median_france_eur:r.prix_median_allemagne_eur;}
 km(r:MarketRow){return this.country()==='FR'?r.km_median_france:r.km_median_allemagne;}
 count(r:MarketRow){return this.country()==='FR'?r.annonces_france:r.annonces_allemagne;}
 filtered=computed(()=>{const q=this.query().toLocaleLowerCase().trim();return this.rows().filter(r=>{const p=this.price(r);if(p===null||p<=0|| (this.make()&&r.marque!==this.make()) || (this.model()&&r.modele!==this.model()) || (this.year()&&r.annee!==+this.year()) || (this.budget()&&p>this.budget()) || !`${r.marque} ${r.modele} ${r.annee}`.toLocaleLowerCase().includes(q))return false;
   if(this.energy()||this.transmission()){
    const matching=this.variants().filter(v=>(!v.yearFrom||r.annee>=v.yearFrom)&&(!v.yearTo||r.annee<=v.yearTo));
    return matching.some(v=>(!this.energy()||v.fuelType===this.energy())&&(!this.transmission()||v.gearboxType===this.transmission()));
   }
   return true;
  }).sort((a,b)=>this.sort()==='year'?b.annee-a.annee:this.sort()==='desc'?(this.price(b)??0)-(this.price(a)??0):(this.price(a)??0)-(this.price(b)??0));});
 ngOnInit(){this.load();}
 load(){this.busy.set(true);this.error.set('');this.http.get<MarketData>('data/market.json').subscribe({next:d=>{this.data.set(d);this.busy.set(false);if(!d.rows.length)this.error.set('Aucune donnée importée. Lancez le workflow GitHub Actions ou le script de mise à jour.');},error:()=>{this.busy.set(false);this.error.set('Impossible de charger le fichier des prix.');}});}
 async loadVehicleSpecs(){
  this.variants.set([]);this.energy.set('');this.transmission.set('');this.specsMessage.set('');
  const makeName=this.make(),modelName=this.model();
  if(!makeName||!modelName)return;
  this.specsBusy.set(true);
  const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  try{
   const makes=await this.carApi.list('/makes',makeName);
   const foundMake=makes.find(x=>norm(x.name)===norm(makeName));
   if(!foundMake)throw Error('Marque indisponible');
   const models=await this.carApi.list('/makes/'+encodeURIComponent(foundMake.id)+'/models');
   const foundModel=models.find(x=>norm(x.name)===norm(modelName));
   if(!foundModel)throw Error('Modèle indisponible');
   const variants=await this.carApi.list('/models/'+encodeURIComponent(foundModel.id)+'/variants');
   this.variants.set(variants);
   if(!variants.length)this.specsMessage.set('Aucune motorisation renseignée pour ce modèle dans le catalogue technique.');
   else if(!variants.some(v=>v.fuelType||v.gearboxType))this.specsMessage.set('Les données énergie et transmission ne sont pas renseignées pour ces versions.');
  }catch{this.specsMessage.set('Filtres énergie et transmission indisponibles pour ce modèle.');}
  finally{this.specsBusy.set(false);}
 }
 selectMake(v:string){this.make.set(v);this.model.set('');this.year.set('');this.variants.set([]);this.energy.set('');this.transmission.set('');this.limit.set(24);}
 async selectModel(v:string){this.model.set(v);this.year.set('');this.limit.set(24);await this.loadVehicleSpecs();}
 resetFilters(){this.query.set('');this.make.set('');this.model.set('');this.year.set('');this.budget.set(0);this.country.set('FR');this.sort.set('price');this.energy.set('');this.transmission.set('');this.variants.set([]);this.limit.set(24);}
 snapshot(r:MarketRow){const price=this.price(r);if(price===null)return null;return {id:crypto.randomUUID(),name:`${r.marque} ${r.modele} (${r.annee})`,variant:{id:r.identifiant,name:r.modele},price,color:'Non renseignée',options:[],source:`Karoto ${this.country()} · ${r.date_extraction}`};}
 compare(r:MarketRow){this.state.compare(this.snapshot(r));}
 save(r:MarketRow){const s=this.snapshot(r);if(s){this.state.garage.update(x=>[...x,s]);this.state.persist();this.state.go('Garage');}}
 finance(r:MarketRow){this.state.base.set(this.price(r)??0);this.state.extras.set([]);this.state.go('Financement');}
}
