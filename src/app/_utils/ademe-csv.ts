import {ModelSpecs, SpecsData, Range} from '../_interfaces/specs';
import {normalize, vehicleKey} from './vehicle-key';
// Import de secours côté navigateur, sans serveur intermédiaire.
export function importAdemeCsv(text:string):SpecsData {
  const first=text.split(/\r?\n/,1)[0];
  const sep=first.split(';').length>first.split(',').length?';':',';
  const records:string[][]=[]; let row:string[]=[],field='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
    else if(c===sep&&!quoted){row.push(field);field='';}
    else if(c==='\n'&&!quoted){row.push(field.replace(/\r$/,''));records.push(row);row=[];field='';}
    else field+=c;
  }
  if(field||row.length){row.push(field);records.push(row);}
  if(quoted)throw Error('CSV incomplet');
  const headers=(records.shift()??[]).map(normalize);
  const idx=(...names:string[])=>headers.findIndex(h=>names.map(normalize).includes(h));
  const brand=idx('Marque'), model=idx('Modèle'), energy=idx('Energie','Type énergie','Carburant'), gearbox=idx('Type de boite','Type boite','Boite de vitesse','Type de boîte de vitesses','Boite de vitesses');
  if([brand,model,energy,gearbox].some(i=>i<0))throw Error('Colonnes ADEME inconnues');
  const models:Record<string,ModelSpecs>={};let versions=0;
  const num=(r:string[],names:string[],min:number,max:number)=>{const s=r[idx(...names)]?.trim().replace(/\s/g,'').replace(',','.');const n=Number(s);return s&&Number.isFinite(n)&&n>=min&&n<=max?n:undefined;};
  const extend=(old:Range|undefined,values:(number|undefined)[]):Range|undefined=>{const v=[...(old??[]),...values.filter((x):x is number=>x!==undefined)];return v.length?[Math.min(...v),Math.max(...v)]:undefined;};
  for(const r of records){if(!r[brand]?.trim()||!r[model]?.trim())continue;versions++;
    const e=(r[energy]??'').toUpperCase(),g=normalize(r[gearbox]??'');
    const en=/\bHNR\b/.test(e)?'Hybride':/\bHR\b/.test(e)?'Hybride rechargeable':/HYDRO/.test(e)?'Hydrogène':/^ELEC/.test(e)?'Électrique':/GPL|G\.P\.L/.test(e)?'GPL':/GNV|GAZ NAT/.test(e)?'GNV':/ETHANOL|E85/.test(e)?'Superéthanol E85':/GAZOLE|DIESEL/.test(e)?'Diesel':/ESS/.test(e)?'Essence':'Autre';
    const tr=/^meca|^manu/.test(g)?'Manuelle':/auto|variation|robot|sequentiel|reducteur/.test(g)?'Automatique':'Autre';
    const keys=new Set([vehicleKey(r[brand],r[model])]);const label=r[idx('Libellé modèle')];if(label)keys.add(vehicleKey(r[brand],label));
    for(const k of keys){const m=models[k]??={label:r[brand]+' '+r[model],versions:0,energies:[],transmissions:[],combos:[]};m.versions++;
      if(!m.energies.includes(en))m.energies.push(en);if(!m.transmissions.includes(tr))m.transmissions.push(tr);if(!m.combos.some(c=>c[0]===en&&c[1]===tr))m.combos.push([en,tr]);
      const kw=num(r,['Puissance maximale'],3,1500)??num(r,['Puissance nominale électrique'],3,1500);
      m.power=extend(m.power,[kw===undefined?undefined:Math.round(kw*1.35962)]);
      m.fuel=extend(m.fuel,['Min','Max'].map(x=>num(r,['Conso vitesse mixte '+x],0.5,40)));
      m.electric=extend(m.electric,['Min','Max'].map(x=>{const n=num(r,['Conso elec '+x],50,500);return n===undefined?undefined:n/10;}));
      m.co2=extend(m.co2,['Min','Max'].map(x=>num(r,['CO2 vitesse mixte '+x],0,1000)));
      m.price=extend(m.price,[num(r,['Prix véhicule'],3000,5000000)]);
    }
  }
  if(versions<300)throw Error('Import ADEME incomplet');
  return {source:'https://data.ademe.fr/datasets/ademe-car-labelling',date:new Date().toISOString().slice(0,10),versions,models};
}
