import {Component, input, signal, effect, inject, Injectable, DestroyRef, ElementRef} from '@angular/core';
import {vehicleKey, normalize} from '../../_utils/vehicle-key';
interface Photo {url:string; page:string; license:string; artist:string}
@Injectable({providedIn:'root'})
export class VehiclePhotos {
  private cache = new Map<string, Promise<Photo|null>>();
  private queue = Promise.resolve();
  find(brand:string, model:string):Promise<Photo|null> {
    const key=vehicleKey(brand,model);
    const existing=this.cache.get(key); if(existing)return existing;
    const job=this.queue.then(()=>this.fetch(brand,model));
    this.queue=job.then(()=>{},()=>{});
    this.cache.set(key,job); return job;
  }
  private async fetch(brand:string,model:string):Promise<Photo|null>{
    try {
      const params=new URLSearchParams({action:'query',generator:'search',gsrsearch:`${brand} ${model} filetype:bitmap`,gsrnamespace:'6',gsrlimit:'12',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'640',format:'json',origin:'*'});
      const response=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{signal:AbortSignal.timeout(10000)});
      if(!response.ok)return null;
      const data=await response.json();
      const pages=Object.values(data.query?.pages??{}) as any[];
      const b=normalize(brand), m=normalize(model);
      for(const p of pages.sort((a,b)=>a.index-b.index)){
        const title=normalize(p.title??'');
        const words=(p.title??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().split(/[^a-z0-9]+/);
        if(!title.includes(b)||!title.includes(m)||(m.length<=2&&!words.includes(m))||/logo|badge|interior|engine|dashboard|wheel|brochure/.test(title))continue;
        const i=p.imageinfo?.[0], e=i?.extmetadata;
        if(!i?.thumburl||!i.descriptionurl||!e?.LicenseShortName?.value)continue;
        const doc=new DOMParser().parseFromString(e.Artist?.value??'', 'text/html');
        return {url:i.thumburl,page:i.descriptionurl,license:e.LicenseShortName.value,artist:doc.body.textContent?.trim()||'Voir la source'};
      }
    } catch { /* Aucune image fiable ou réseau indisponible. */ }
    return null;
  }
}
@Component({selector:'app-vehicle-photo',standalone:true,template:`
  <div class="rounded-xl overflow-hidden bg-white/5 aspect-video flex items-center justify-center">
    @if (photo(); as p) { <img class="w-full h-full object-contain" [src]="p.url" [alt]="brand()+' '+model()" loading="lazy" (error)="photo.set(null)"> }
    @else { <span class="text-titanium text-sm">{{loading() ? 'Recherche de photo…' : 'Photo indisponible'}}</span> }
  </div>
  @if(photo(); as p){ <p class="text-xs text-titanium mt-1">Photo illustrative (année/version non garantie) · <a class="underline" [href]="p.page" target="_blank" rel="noopener noreferrer">{{p.artist}} · {{p.license}} · Wikimedia Commons</a></p> }
  `})
export class VehiclePhoto {
  brand=input(''); model=input(''); photo=signal<Photo|null>(null); loading=signal(false);
  private service=inject(VehiclePhotos); private el=inject(ElementRef); private destroy=inject(DestroyRef);
  private visible=signal(false);
  constructor(){
    if(typeof IntersectionObserver==='undefined')this.visible.set(true);
    else {const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){this.visible.set(true);observer.disconnect();}},{rootMargin:'200px'});observer.observe(this.el.nativeElement);this.destroy.onDestroy(()=>observer.disconnect());}
    effect(onCleanup=>{const b=this.brand(),m=this.model(),v=this.visible();let active=true;onCleanup(()=>{active=false;});this.photo.set(null);this.loading.set(false);if(!v||!b||!m)return;this.loading.set(true);this.service.find(b,m).then(p=>{if(active){this.photo.set(p);this.loading.set(false);}});});
  }
}
