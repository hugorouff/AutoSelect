# AutoSelect V3 - Projet Fil orange
Angular 22, TypeScript 6, Tailwind CSS 4. Aucun backend.

## Installation (Node 24.15+ dans la branche 24)
```powershell
npm install -g @angular/cli@22
npm install
ng serve
```
Ouvrir http://localhost:4200. Compilation : `npm run build`.

## Correspondance avec le cours Angular fourni
- 2 : CLI Angular 22.
- 3 : Tailwind CSS 4. Variante : integration PostCSS dans Angular plutot que generation manuelle input/output CSS, pour automatiser la compilation Render.
- 5-7 : composants, interpolation, property/event binding, FormsModule, ngModel, signals, ngOnInit.
- 8 : CurrencyPipe, locale fr-FR.
- 9-10 : composants standalone, dossiers _pages, header/footer, RouterLink, RouterOutlet.
- 11-12 : loadComponent pour charger les pages a la demande ; layout commun.
- 13 : @if, @for avec track et @empty.
- 14 : @Input et @Output dans vehicle-card.
- 15 : interfaces Item et Saved, types de reponses API.

## Ajouter une page
`ng generate component _pages/nom` puis declarer sa route dans src/app/app.routes.ts.

## Donnees
fleetByte puis NHTSA (marche americain) puis catalogue local de secours (20 marques). Prix et options fictifs. Les caracteristiques manquantes ne sont pas inventees. La photo Porsche est distante (Wikimedia Commons, credit dans la page). Garage local et comparateur, financement indicatif, impression PDF.

## Docker / Render
`docker build -t autoselect .` puis `docker run --rm -p 10000:10000 autoselect`.
Render : Web Service, Docker, Dockerfile ./Dockerfile, PORT=10000, health check /health. Nginx sert exclusivement les fichiers statiques et redirige les routes Angular vers index.html.

## Verification
Installation npm et compilation non verifiees : registre npm inaccessible dans l'environnement de preparation (EAI_AGAIN). Tester npm install, npm run build et les routes avant livraison.
