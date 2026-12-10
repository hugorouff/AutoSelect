import {previewPdf} from '../../_utils/pdf-preview';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CurrencyPipe} from '@angular/common';
import {AutoSelectState} from '../../_services/autoselect-state';
@Component({selector:'app-financement', standalone:true, imports:[FormsModule, CurrencyPipe], templateUrl:'./financement.html'})
export class Financement {
  private state = inject(AutoSelectState);
  base = this.state.base;
  options = this.state.options;
  total = this.state.total;
  deposit = this.state.deposit;
  months = this.state.months;
  rate = this.state.rate;
  km = this.state.km;
  fuel = this.state.fuel;
  consumption = this.state.consumption;
  insurance = this.state.insurance;
  maintenance = this.state.maintenance;
  monthly = this.state.monthly;
  annual = this.state.annual;
  private sanitizer = inject(DomSanitizer);
  pdf: SafeResourceUrl | null = null;
  private pdfUrl = '';
  preview() {
    this.closePreview();
    const euro = (n:number) => n.toFixed(2) + ' EUR';
    this.pdfUrl = previewPdf(['AUTOSELECT - Simulation electrique', 'Estimation indicative - aucun contrat', '', 'Prix : '+euro(this.total()), 'Apport : '+euro(this.deposit()), 'Duree : '+this.months()+' mois', 'Taux nominal : '+this.rate()+' %', 'Mensualite : '+euro(this.monthly()), 'Montant rembourse : '+euro(this.monthly()*this.months()), 'Kilometrage annuel : '+this.km()+' km', 'Consommation : '+this.consumption()+' kWh/100 km', 'Prix du kWh : '+euro(this.fuel()), 'Cout annuel hors financement et decote : '+euro(this.annual())]);
    this.pdf = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl+'#toolbar=0');
  }
  closePreview(){if(this.pdfUrl) URL.revokeObjectURL(this.pdfUrl); this.pdfUrl='';this.pdf=null;}
  ngOnDestroy(){this.closePreview();}
  num = this.state.num.bind(this.state);
}
