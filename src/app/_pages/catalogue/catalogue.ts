import {Component, inject, signal, computed} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CurrencyPipe, DecimalPipe} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {MarketData, MarketRow} from '../../_interfaces/market';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-catalogue',standalone:true,imports:[FormsModule,CurrencyPipe,DecimalPipe],templateUrl:'./catalogue.html'})
export class Catalogue {
 private http=inject(HttpClient); private state=inject(AutoSelectState);
 data=signal<MarketData|null>(null); error=signal(''); busy=signal(false);
 query=signal(''); make=signal(''); model=signal(''); year=signal(''); budget=signal(0); country=signal<'FR'|'DE'>('FR'); sort=signal('price'); limit=signal(24);
 rows=computed(()=>this.data()?.rows??[]);
 makes=computed(()=>[...new Set(this.rows().map(r=>r.marque))].sort((a,b)=>a.localeCompare(b,'fr')));
 models=computed(()=>[...new Set(this.rows().filter(r=>!this.make()||r.marque===this.make()).map(r=>r.modele))].sort((a,b)=>a.localeCompare(b,'fr')));
 years=computed(()=>[...new Set(this.rows().filter(r=>(!this.make()||r.marque===this.make())&&(!this.model()||r.modele===this.model())).map(r=>r.annee))].sort((a,b)=>b-a));
 price(r:MarketRow){return this.country()==='FR'?r.prix_median_france_eur:r.prix_median_allemagne_eur;}
 km(r:MarketRow){return this.country()==='FR'?r.km_median_france:r.km_median_allemagne;}
 count(r:MarketRow){return this.country()==='FR'?r.annonces_france:r.annonces_allemagne;}
 filtered=computed(()=>{const q=this.query().toLocaleLowerCase().trim();return this.rows().filter(r=>{const p=this.price(r);return p!==null&&p>0&&(!this.make()||r.marque===this.make())&&(!this.model()||r.modele===this.model())&&(!this.year()||r.annee===+this.year())&&(!this.budget()||p<=this.budget())&&`${r.marque} ${r.modele} ${r.annee}`.toLocaleLowerCase().includes(q)}).sort((a,b)=>this.sort()==='year'?b.annee-a.annee:this.sort()==='desc'?(this.price(b)??0)-(this.price(a)??0):(this.price(a)??0)-(this.price(b)??0));});
 ngOnInit(){this.load();}
 load(){this.busy.set(true);this.error.set('');this.http.get<MarketData>('data/market.json').subscribe({next:d=>{this.data.set(d);this.busy.set(false);if(!d.rows.length)this.error.set('Aucune donnée importée. Lancez le workflow GitHub Actions ou le script de mise à jour.');},error:()=>{this.busy.set(false);this.error.set('Impossible de charger le fichier des prix.');}});}
 selectMake(v:string){this.make.set(v);this.model.set('');this.year.set('');this.limit.set(24);}
 selectModel(v:string){this.model.set(v);this.year.set('');this.limit.set(24);}
 snapshot(r:MarketRow){const price=this.price(r);if(price===null)return null;return {id:crypto.randomUUID(),name:`${r.marque} ${r.modele} (${r.annee})`,variant:{id:r.identifiant,name:r.modele},price,color:'Non renseignée',options:[],source:`Karoto ${this.country()} · ${r.date_extraction}`};}
 compare(r:MarketRow){this.state.compare(this.snapshot(r));}
 save(r:MarketRow){const s=this.snapshot(r);if(s){this.state.garage.update(x=>[...x,s]);this.state.persist();this.state.go('Garage');}}
 finance(r:MarketRow){this.state.base.set(this.price(r)??0);this.state.extras.set([]);this.state.go('Financement');}
 link(r:MarketRow){return 'https://karoto.fr/argus/'+encodeURIComponent(r.identifiant);}
}
