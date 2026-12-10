import {Component, input, signal, computed, inject, CUSTOM_ELEMENTS_SCHEMA, DestroyRef} from '@angular/core';
import {DomSanitizer} from '@angular/platform-browser';
import sites from '../../../../public/data/manufacturer-sites.json';
import models from '../../../../public/data/manufacturer-models.json';
const brandSites:Record<string,string>=sites, modelSites:Record<string,string>=models;
const embeds:Record<string,{uid:string;credit:string}>={
 'tesla/model-y':{uid:'1bdfb6c1cee0455bb791c84f3cd80cbf',credit:'Tesla Model Y 3D Scan — My Engineering Ltd.'},
 'opel/mokka-electric':{uid:'55a818afe5704879aac12f754f1f37c1',credit:'Opel Mokka 2021 — SQUIR3D (carrosserie, finition non garantie)'},
 'peugeot/e-208':{uid:'0d9759aee2c64616a79d358f4e741419',credit:'Peugeot e-208 2020 — SQUIR3D'},
 'renault/zoe':{uid:'ffa8a5d60a7e4713855bacdea8bb3565',credit:'2012 Renault Zoe — tonielpro520 · CC BY'},
 'hyundai/ioniq-5':{uid:'a50cd53f948f4e5da0db9df921181855',credit:'Hyundai Ioniq 5 — dannzjs · CC BY'},
};
const configs:Record<string,string>={
 'tesla/model-3':'https://www.tesla.com/fr_fr/model3/design',
 'tesla/model-y':'https://www.tesla.com/fr_fr/modely/design',
 'opel/mokka-electric':'https://store.opel.fr/selector/configurable/mokka-suv',
 'ds/3-e-tense':'https://store.dsautomobiles.fr/selector/configurable/ds-3-suv?fuel=Electrique',
};
@Component({selector:'app-vehicle-3d',schemas:[CUSTOM_ELEMENTS_SCHEMA],template:`
<div class="flex flex-wrap gap-2 mt-3">
@if(site()){<a class="bg-sport rounded-lg px-3 py-2 text-sm" [href]="site()" target="_blank" rel="noopener noreferrer">{{direct()?'Fiche constructeur ↗':'Site officiel de la marque ↗'}}</a>}
<button type="button" class="border border-white/20 rounded-lg px-3 py-2 text-sm" (click)="toggle()">{{open()?'Fermer':'Visite 3D / design'}}</button></div>
@if(open()){
<div class="mt-3 rounded-xl bg-black/30 p-3">
@if(glb() && viewerReady()){
<model-viewer [attr.src]="glb()" camera-controls auto-rotate shadow-intensity="1" style="width:100%;height:320px" (error)="failModel()"></model-viewer><p class="text-xs">{{credit()}}</p><button class="underline" (click)="clearModel()">Fermer le GLB</button>
}@else if(embed();as e){
<iframe [src]="embedUrl()" [title]="e.credit" class="w-full rounded-lg border-0" style="height:320px" allow="fullscreen; autoplay; xr-spatial-tracking" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
<p class="text-xs mt-2 text-titanium"><a class="underline" [href]="'https://sketchfab.com/models/'+e.uid" target="_blank" rel="noopener noreferrer">{{e.credit}} · Sketchfab</a> · Modèle tiers, millésime et version non garantis.</p>
}@else{<p class="text-sm text-titanium">Aucun modèle 3D exact vérifié disponible dans AutoSelect. Consultez le design et les vues disponibles sur le site constructeur.</p>}
@if(config()){<a class="block underline mt-3" [href]="config()" target="_blank" rel="noopener noreferrer">Ouvrir le configurateur / design officiel ↗</a>}
@else if(site()){<a class="block underline mt-3" [href]="site()" target="_blank" rel="noopener noreferrer">Voir les photos et détails chez le constructeur ↗</a>}
<details class="mt-3 text-xs"><summary>Importer un modèle exact (.glb)</summary><p>Utilisez uniquement un fichier dont vous possédez les droits.</p><input type="file" accept=".glb,model/gltf-binary" (change)="importModel($event)"></details>
@if(message()){<p role="status" class="text-xs mt-2">{{message()}}</p>}</div>}`})
export class Vehicle3d {
 model=input(''); open=signal(false); glb=signal(''); viewerReady=signal(false); credit=signal(''); message=signal('');
 private sanitizer=inject(DomSanitizer); private destroy=inject(DestroyRef);
 direct=computed(()=>!!modelSites[this.model()]); site=computed(()=>modelSites[this.model()]??brandSites[this.model().split('/')[0]]??''); config=computed(()=>configs[this.model()]??''); embed=computed(()=>embeds[this.model()]);
 embedUrl=computed(()=>this.sanitizer.bypassSecurityTrustResourceUrl('https://sketchfab.com/models/'+(this.embed()?.uid??'')+'/embed'));
 constructor(){this.destroy.onDestroy(()=>this.clearModel());}
 async toggle(){this.open.update(v=>!v);if(!this.open()||this.glb())return;try{const r=await fetch('models/manifest.json');if(!r.ok)return;const e=(await r.json())[this.model()];if(e&&typeof e.credit==='string'&&/^[-a-zA-Z0-9_]+\.glb$/i.test(e.file)){await ensureViewer();this.glb.set('models/'+e.file);this.credit.set(e.credit);this.viewerReady.set(true);}}catch{/* official link remains available */}}
 async importModel(e:Event){const f=(e.target as HTMLInputElement).files?.[0];if(!f)return;if(!/\.glb$/i.test(f.name)||f.size>50*1024*1024||String.fromCharCode(...new Uint8Array(await f.slice(0,4).arrayBuffer()))!=='glTF'){this.message.set('Fichier GLB invalide ou supérieur à 50 Mo.');return;}this.clearModel();this.glb.set(URL.createObjectURL(f));this.credit.set('Fichier importé par vous · licence et correspondance à vérifier.');try{await ensureViewer();this.viewerReady.set(true);}catch{this.failModel();}}
 clearModel(){if(this.glb().startsWith('blob:'))URL.revokeObjectURL(this.glb());this.glb.set('');this.credit.set('');this.message.set('');}
 failModel(){this.clearModel();this.message.set('Le modèle GLB ne peut pas être chargé. Le lien officiel reste disponible.');}
}
let promise:Promise<void>|undefined;
function ensureViewer():Promise<void>{if(customElements.get('model-viewer'))return Promise.resolve();return promise??=new Promise<void>((resolve,reject)=>{const s=document.createElement('script');s.type='module';s.src='https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js';const timer=setTimeout(()=>reject(Error('timeout')),15000);s.onerror=()=>{clearTimeout(timer);reject(Error('load'));};customElements.whenDefined('model-viewer').then(()=>{clearTimeout(timer);resolve();});document.head.appendChild(s);}).catch(e=>{promise=undefined;throw e;});}
