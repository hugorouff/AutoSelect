import {Injectable,inject,signal,computed} from '@angular/core';
import {Router} from '@angular/router';
import {CarApi} from './car-api';
import {Item} from '../_interfaces/item';
import {Saved} from '../_interfaces/saved';
@Injectable({providedIn:'root'})
export class AutoSelectState {
 private router=inject(Router); api=inject(CarApi); photo='https://upload.wikimedia.org/wikipedia/commons/7/78/2021_Porsche_911_GT3_%28992%29.jpg'; photoFailed=signal(false); makes=signal<Item[]>([]);models=signal<Item[]>([]);variants=signal<Item[]>([]);colors=signal<Item[]>([]);make=signal('');model=signal('');selected=signal<Item|null>(null);busy=signal(false);error=signal('');search=signal('');private seq=0;
 base=signal(0);color=signal('Noir carbone');extras=signal<string[]>([]);options=[{name:'Pack sport',price:2500},{name:'Jantes 19 pouces',price:1200},{name:'Toit panoramique',price:1000},{name:'Audio premium',price:800}];total=computed(()=>this.base()+this.options.filter(x=>this.extras().includes(x.name)).reduce((s,x)=>s+x.price,0));
 garage=signal<Saved[]>(this.restore()); comparison=signal<Saved[]>([]); deposit=signal(5000);months=signal(60);rate=signal(4.5);km=signal(15000);fuel=signal(1.85);consumption=signal(7);insurance=signal(900);maintenance=signal(600);monthly=computed(()=>{const p=Math.max(0,this.total()-this.deposit()),r=this.rate()/1200,n=this.months();return n>0?(r===0?p/n:p*r/(1-Math.pow(1+r,-n))):0});annual=computed(()=>this.km()/100*this.consumption()*this.fuel()+this.insurance()+this.maintenance());
 
 restore():Saved[]{try{return JSON.parse(localStorage.getItem('autoselect-garage-v5')||'[]')}catch{return []}}
 persist(){try{localStorage.setItem('autoselect-garage-v5',JSON.stringify(this.garage()))}catch{this.error.set('Stockage local indisponible.')}}
 go(p:string){const paths:Record<string,string>={Accueil:'/',Catalogue:'/catalogue',Comparateur:'/comparateur',Financement:'/financement',Garage:'/garage'};void this.router.navigateByUrl(paths[p]||'/');}
 async request(fn:()=>Promise<void>){const token=++this.seq;this.busy.set(true);this.error.set('');try{await fn()}catch{if(token===this.seq)this.error.set('API indisponible ou limite atteinte. Réessayez dans quelques instants.')}finally{if(token===this.seq)this.busy.set(false)}}
 private makeQuery=0;
 loadMakes(){const q=this.search().trim(),token=++this.makeQuery;const fallback=this.api.localMakes(q);if(!this.makes().length)this.makes.set(fallback);return this.request(async()=>{const result=await this.api.list('/makes',q);if(token!==this.makeQuery)return;const current=this.makes().find(x=>x.id===this.make());this.makes.set(current&&!result.some(x=>x.id===current.id)?[current,...result]:result);})}
 chooseMake(id:string){this.make.set(id);this.model.set('');this.models.set(this.api.localModels(id));this.variants.set([]);this.colors.set([]);this.selected.set(null);if(id)void this.request(async()=>{const v=await this.api.list('/makes/'+encodeURIComponent(id)+'/models');if(this.make()===id){const current=this.models().find(x=>x.id===this.model());this.models.set(current&&!v.some(x=>x.id===current.id)?[current,...v]:v);}})}
 chooseModel(id:string){this.model.set(id);this.variants.set(id?this.api.freeVariant(id):[]);this.colors.set([]);this.selected.set(this.variants()[0]||null);if(id)void this.request(async()=>{const [v,c]=await Promise.all([this.api.list('/models/'+encodeURIComponent(id)+'/variants'),this.api.list('/models/'+encodeURIComponent(id)+'/colors')]);if(this.model()===id){this.variants.set(v);this.colors.set(c);this.chooseVariant(v[0]?.id||'')}})}
 chooseVariant(id:string){const v=this.variants().find(x=>x.id===id)||null;this.selected.set(v);if(v?.fuelEconomyCombinedL100!=null)this.consumption.set(v.fuelEconomyCombinedL100)}
 toggle(name:string){this.extras.update(xs=>xs.includes(name)?xs.filter(x=>x!==name):[...xs,name])}
 snapshot():Saved|null{const v=this.selected();if(!v)return null;return {id:crypto.randomUUID(),name:[this.makes().find(x=>x.id===this.make())?.name,this.models().find(x=>x.id===this.model())?.name,v.name].filter(Boolean).join(' '),variant:v,price:this.total(),color:this.color(),options:this.extras()}}
 save(){const s=this.snapshot();if(s){this.garage.update(x=>[...x,s]);this.persist();this.go('Garage')}}
 compare(s:Saved|null){if(s){this.comparison.update(x=>[...x.slice(-2),s]);this.go('Comparateur')}}
 remove(id:string){this.garage.update(x=>x.filter(s=>s.id!==id));this.persist()}
 removeComparison(s:Saved){this.comparison.update(xs=>xs.filter(x=>x!==s))}
 print(){window.print()}
 num(v:unknown,min=0){return Math.max(min,Number(v)||0)}
}
