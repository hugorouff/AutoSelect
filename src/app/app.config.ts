import {ApplicationConfig,LOCALE_ID} from '@angular/core';
import {provideRouter,withInMemoryScrolling} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {registerLocaleData} from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import {routes} from './app.routes';
registerLocaleData(localeFr);
export const appConfig:ApplicationConfig={providers:[provideRouter(routes,withInMemoryScrolling({scrollPositionRestoration:'top'})),provideHttpClient(),{provide:LOCALE_ID,useValue:'fr-FR'}]};
