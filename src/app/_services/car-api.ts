import {Injectable,inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {firstValueFrom,timeout} from 'rxjs';
import {Item} from '../_interfaces/item';
const local:Record<string,string[]>={Audi:['A3','A4','RS3','RS5','Q5'],BMW:['Serie 1','Serie 3','M2','M3','M4','X3'],Porsche:['911','718 Cayman','Taycan','Macan','Cayenne'],Mercedes:['Classe A','Classe C','AMG GT','GLC'],Renault:['Clio','Megane','Austral','Captur'],Peugeot:['208','308','3008','508'],Volkswagen:['Golf','Polo','Tiguan'],Toyota:['Yaris','Corolla','GR Supra'],Ford:['Mustang','Focus','Puma'],Ferrari:['296 GTB','Roma','SF90'],Lamborghini:['Revuelto','Huracan','Urus'],Tesla:['Model 3','Model Y','Model S'],Alpine:['A110','A290'],Hyundai:['i20','i30','Ioniq 5'],Kia:['Ceed','Sportage','EV6'],Citroen:['C3','C4','C5 Aircross'],Dacia:['Sandero','Duster'],Honda:['Civic','Jazz','CR-V'],Nissan:['Qashqai','Juke','GT-R'],Mazda:['MX-5','Mazda3','CX-5']};
@Injectable({providedIn:'root'}) export class CarApi {
 private http=inject(HttpClient); private base='https://fleetcatalog.disturbingbyte.pt/v1';
 private names=new Map<string,string>(); private cache=new Map<string,Item[]>();
 source='Catalogue local + fleetByte';
 private norm(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
 private remember(items:Item[]){for(const x of items)this.names.set(x.id,x.name);return items;}
 private merge(remote:Item[],fallback:Item[]){const result=new Map<string,Item>();for(const x of [...fallback,...remote])result.set(this.norm(x.name),x);return this.remember([...result.values()].sort((a,b)=>a.name.localeCompare(b.name,'fr')));}
 localMakes(search=''){return this.remember(Object.keys(local).filter(n=>this.norm(n).includes(this.norm(search))).map(n=>({id:'local:'+n,name:n})).sort((a,b)=>a.name.localeCompare(b.name,'fr')));}
 localModels(id:string){const name=this.names.get(id)||id.replace(/^local:/,'');const match=Object.keys(local).find(n=>this.norm(n)===this.norm(name));return this.remember((match?local[match]:[]).map(n=>({id:'local:'+name+':'+n,name:n})));}
 freeVariant(id:string):Item[]{return [{id:'local:configuration:'+id,name:'Configuration libre (motorisation non renseignée)'}];}
 private async remote(path:string,search=''):Promise<Item[]>{const key=path+'|'+search;const cached=this.cache.get(key);if(cached)return cached;const items:Item[]=[];for(let page=1;page<=10;page++){const data=await firstValueFrom(this.http.get<{items:Item[],total:number}>(this.base+path,{params:{page,pageSize:100,...(search?{search}:{})}}).pipe(timeout(7000)));if(!Array.isArray(data.items))throw Error('Format API inattendu');items.push(...data.items.filter(x=>x.id!=null&&typeof x.name==='string').map(x=>({...x,id:String(x.id)})));if(items.length>=data.total||data.items.length<100)break;}this.cache.set(key,items);return this.remember(items);}
 async list(path:string,search=''):Promise<Item[]>{const parts=path.split('/'),id=decodeURIComponent(parts[2]||'');if(path==='/makes'){try{return this.merge(await this.remote(path,search),this.localMakes(search));}catch{return this.localMakes(search);}}
 if(parts[3]==='models'){const fallback=this.localModels(id);if(!id.startsWith('local:')){try{const result=await this.remote(path);if(result.length)return this.merge(result,fallback);}catch{}}
 if(fallback.length)return fallback;const name=this.names.get(id)||id.replace(/^local:/,'');try{const data=await firstValueFrom(this.http.get<{Results:{Model_Name:string,Model_ID:number}[]}>('https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/'+encodeURIComponent(name),{params:{format:'json'}}).pipe(timeout(5000)));return this.merge((data.Results||[]).filter(x=>x.Model_Name).map(x=>({id:'nhtsa:'+x.Model_ID,name:x.Model_Name})),[]);}catch{return fallback;}}
 if(parts[3]==='variants'){if(!id.startsWith('local:')&&!id.startsWith('nhtsa:')){try{const result=await this.remote(path);if(result.length)return result;}catch{}}return this.freeVariant(id);}
 if(parts[3]==='colors'&&!id.startsWith('local:')&&!id.startsWith('nhtsa:')){try{return await this.remote(path);}catch{}}return [];}
}
