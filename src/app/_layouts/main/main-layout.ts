import {Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {Header} from '../../_components/header/header';
import {Footer} from '../../_components/footer/footer';
@Component({selector:'app-main-layout',standalone:true,imports:[RouterOutlet,Header,Footer],templateUrl:'./main-layout.html'})
export class MainLayout {}
