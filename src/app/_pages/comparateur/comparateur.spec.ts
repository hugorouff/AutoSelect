import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';
import {Comparateur} from './comparateur';
import {AutoSelectState} from '../../_services/autoselect-state';
describe('Comparateur électrique',()=>{it('calcule les écarts et coûts sans inventer les valeurs manquantes',()=>{TestBed.configureTestingModule({imports:[Comparateur],providers:[provideHttpClient(),provideHttpClientTesting(),provideRouter([])]});const state=TestBed.inject(AutoSelectState);const a={id:'a',name:'Zoe',price:10000,electricId:'renault/zoe',year:2021},b={id:'b',name:'Model 3',price:20000,electricId:'tesla/model-3',year:2023};state.comparison.set([a,b]);const c=TestBed.createComponent(Comparateur).componentInstance;expect(c.energyCost(a)).toBeNull();c.setManual('a','consumption',16);expect(c.energyCost(a)).toBe(600);expect(c.delta([10000,20000],20000)).toBe(10000);expect(c.best([10000,20000],10000,true)).toBe(true);expect(c.best([null,20000],20000,true)).toBe(false);});});
