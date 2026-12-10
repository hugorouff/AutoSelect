import {Routes} from '@angular/router';
import {MainLayout} from './_layouts/main/main-layout';
export const routes:Routes=[{path:'',component:MainLayout,children:[
{path:'',loadComponent:()=>import('./_pages/accueil/accueil').then(m=>m.Accueil)} ,
{path:'catalogue',loadComponent:()=>import('./_pages/catalogue/catalogue').then(m=>m.Catalogue)} ,
{path:'comparateur',loadComponent:()=>import('./_pages/comparateur/comparateur').then(m=>m.Comparateur)} ,
{path:'financement',loadComponent:()=>import('./_pages/financement/financement').then(m=>m.Financement)} ,
{path:'garage',loadComponent:()=>import('./_pages/garage/garage').then(m=>m.Garage)} ,
{path:'**',redirectTo:''}]}];
