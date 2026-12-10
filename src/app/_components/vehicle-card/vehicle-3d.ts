import {carMesh, projectMesh} from '../../_utils/car-mesh';
import {Component, CUSTOM_ELEMENTS_SCHEMA, input, signal, computed, DestroyRef, inject} from '@angular/core';
@Component({selector:'app-vehicle-3d', schemas:[CUSTOM_ELEMENTS_SCHEMA], template:`
<button type="button" class="border border-white/20 rounded-lg px-3 py-2 mt-3" (click)="toggle()">{{open() ? 'Fermer la 3D' : 'Explorer en 3D'}}</button>
@if(open()) {
<div class="mt-3 rounded-xl bg-black/30 p-3">
@if(glb() && viewerReady()) {
<model-viewer [attr.src]="glb()" [attr.alt]="'Modèle 3D de '+model()" camera-controls auto-rotate shadow-intensity="1" touch-action="pan-y" style="width:100%;height:280px" (error)="failModel()"></model-viewer>
<p class="text-xs text-titanium">{{ modelCredit() || "Modèle GLB fourni par vous. Correspondance et licence à vérifier." }}</p><button class="underline" (click)="clearModel()">Revenir à la maquette</button>
} @else {
<div class="stage" (pointerdown)="start($event)" (pointermove)="move($event)" (pointerup)="end()" (pointercancel)="end()">
<svg viewBox="0 0 360 230" role="img" [attr.aria-label]="'Maquette 3D illustrative de '+model()" class="w-full h-full">
<ellipse cx="180" cy="180" rx="115" ry="14" fill="#000" opacity=".28"/>
@for(part of projected();track $index){<polygon [attr.points]="part.points" [attr.fill]="part.fill" [attr.stroke]="part.fill" stroke-width=".45"/>}
</svg></div>
<div class="flex flex-wrap gap-2"><button (click)="yaw.set(yaw()-30)">←</button><button (click)="yaw.set(yaw()+30)">→</button><button (click)="pitch.set(pitch()-10)">↑</button><button (click)="pitch.set(pitch()+10)">↓</button><button (click)="yaw.set(-35);pitch.set(20);zoom.set(0.85)">Réinitialiser</button></div>
<label>Zoom <input type="range" min="0.55" max="1.3" step="0.05" [value]="zoom()" (input)="setZoom($event)"></label>
<label>Couleur <input type="color" [value]="color()" (input)="setColor($event)"></label>
<p class="text-xs text-titanium">Maquette volumétrique indicative, non officielle : silhouette générique adaptée à la catégorie, pas un modèle constructeur exact.</p>}
<label class="block text-xs mt-3">Importer un véritable modèle 3D (.glb, facultatif)<input type="file" accept=".glb,model/gltf-binary" (change)="importModel($event)"></label>
@if(modelMessage()){<p role="status" class="text-xs mt-2">{{modelMessage()}}</p>}</div>}`,
styles:[`.stage{height:220px;display:grid;place-items:center;overflow:hidden;touch-action:none;cursor:grab}.stage+div button{border:1px solid #ffffff35;padding:5px 10px;border-radius:6px}`]})
export class Vehicle3d {
 private destroy=inject(DestroyRef); glb=signal(''); modelCredit=signal(''); viewerReady=signal(false); modelMessage=signal('');
 constructor(){this.destroy.onDestroy(()=>{if(this.glb().startsWith('blob:'))URL.revokeObjectURL(this.glb());});}
 private tried=false;
 async toggle(){this.open.set(!this.open());if(!this.open()||this.tried)return;this.tried=true;try{const manifest=await getManifest();const entry=manifest[this.model()];if(!entry||typeof entry.file!=='string'||typeof entry.credit!=='string'||!/^[-a-zA-Z0-9_]+\.glb$/i.test(entry.file))return;this.modelMessage.set('Chargement du modèle 3D…');await ensureViewer();this.glb.set('models/'+entry.file);this.modelCredit.set(entry.credit);this.viewerReady.set(true);this.modelMessage.set('');}catch{this.failModel();}}
 async importModel(e:Event){const f=(e.target as HTMLInputElement).files?.[0];if(!f)return;this.clearModel();if(!/\.glb$/i.test(f.name)||f.size>50*1024*1024){this.modelMessage.set('Choisissez un fichier GLB de 50 Mo maximum.');return;}const magic=new Uint8Array(await f.slice(0,4).arrayBuffer());if(String.fromCharCode(...magic)!=='glTF'){this.modelMessage.set('Fichier GLB invalide.');return;}this.glb.set(URL.createObjectURL(f));this.modelMessage.set('Chargement du visualiseur…');try{await ensureViewer();this.viewerReady.set(true);this.modelMessage.set('');}catch{this.failModel();}}
 clearModel(){if(this.glb().startsWith('blob:'))URL.revokeObjectURL(this.glb());this.glb.set('');this.modelCredit.set('');this.modelMessage.set('');}
 failModel(){this.clearModel();this.modelMessage.set('Modèle ou visualiseur indisponible : maquette affichée.');}
 model=input(''); open=signal(false); yaw=signal(-35); pitch=signal(20); zoom=signal(0.85); color=signal('#357da8'); private drag?:{x:number,y:number};
 mesh=computed(()=>carMesh(this.model(),this.color()));
 projected=computed(()=>projectMesh(this.mesh(),this.yaw(),this.pitch(),this.zoom()));
 start(e:PointerEvent){this.drag={x:e.clientX,y:e.clientY};(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);} move(e:PointerEvent){if(!this.drag)return;this.yaw.update(v=>v+(e.clientX-this.drag!.x)*.7);this.pitch.update(v=>Math.max(-80,Math.min(70,v+(e.clientY-this.drag!.y)*.5)));this.drag={x:e.clientX,y:e.clientY};} end(){this.drag=undefined;} setZoom(e:Event){this.zoom.set(Number((e.target as HTMLInputElement).value));}setColor(e:Event){this.color.set((e.target as HTMLInputElement).value);}
}

let viewerPromise:Promise<void>|undefined;
function ensureViewer():Promise<void>{if(customElements.get('model-viewer'))return Promise.resolve();return viewerPromise??=new Promise<void>((resolve,reject)=>{const s=document.createElement('script');s.type='module';s.src='https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js';const timer=setTimeout(()=>reject(Error('timeout')),15000);s.onerror=()=>{clearTimeout(timer);reject(Error('load'));};customElements.whenDefined('model-viewer').then(()=>{clearTimeout(timer);resolve();});document.head.appendChild(s);}).catch(e=>{viewerPromise=undefined;throw e;});}

let manifestPromise:Promise<Record<string,{file:string;credit:string}>>|undefined;
function getManifest():Promise<Record<string,{file:string;credit:string}>>{return manifestPromise??=fetch('models/manifest.json').then(r=>r.ok?r.json():{}).catch(()=>({}));}
