# AutoSelect Electric — V6

Site vitrine et outil de comparaison automobile électrique, réalisé pour le projet Fil orange. Angular 22, TypeScript, Tailwind CSS 4. Aucune API privée, base serveur, authentification ou backend applicatif. Les scripts Python et GitHub Actions sont uniquement des outils de préparation de fichiers statiques ; Nginx ne sert que ces fichiers.

## Démarrage (Windows)

Installer Node.js 24.15+ (ou 22.22.3+) et Python 3, puis :

```powershell
npm ci
npm start
```

Ouvrir http://localhost:4200. Le catalogue fonctionne immédiatement avec les prix inclus. Pour produire le site statique : `npm run build` (sortie `dist/autoselect/browser`).

## Catalogue 100 % électrique

Le ZIP contient 317 références modèle/année, 92 modèles. 311 références ont un prix France et 317 un prix Allemagne. Source : Karoto (karoto.fr), données du 2026-12-10, Licence Ouverte 2.0 : https://karoto.fr/donnees/prix-modeles-annees.csv. Ce sont des médianes de prix demandés et de kilométrages, pas des annonces individuelles. Le marché et l'année sont sélectionnables.

La source Karoto n'inclut pas le carburant dans ce CSV. Pour éviter de présenter des prix thermiques comme électriques, une liste conservatrice de groupes identifiables BEV (`public/data/electric-models.json`) est appliquée à l'import **et** dans Angular. Les modèles à motorisations mixtes (208, Golf, BMW i3 avec REx, etc.) sont exclus, même si certaines versions sont électriques. La Renault R5 est limitée aux années 2024+. Voir https://karoto.fr/donnees et https://www.renault.fr/vehicules-electriques/r5-e-tech-electrique.html. Cette liste n'est pas exhaustive : vérifier chaque nouveau groupe avant de l'ajouter. Les anciens enregistrements du garage sans identifiant électrique ne sont plus affichés.

## Données techniques et photos

- ADEME Car Labelling : https://data.ademe.fr/datasets/ademe-car-labelling (Licence Ouverte 2.0). Le fichier `public/data/specs.json` fourni est vide, car l'environnement de préparation ne peut pas télécharger les sources. `python scripts/update-specs.py` le complète à partir du CSV officiel. Le navigateur tente également le CSV public si le fichier est vide ; le CORS ou la disponibilité de la source peuvent bloquer cette tentative. Les données décrivent la gamme neuve française et non nécessairement le millésime d'occasion. Seules les agrégations exclusivement électriques sont affichées. Aucune donnée technique manquante n'est inventée.
- Les photos illustratives sont demandées à Wikimedia Commons, mises en cache par modèle dans le navigateur, avec lien, auteur et licence. Le millésime exact n'est pas garanti et les échecs sont signalés.

## Visualisation 3D

Chaque référence du catalogue, comparateur et garage dispose d'une maquette 3D intégrée : un vrai maillage polygonal procédural projeté en perspective, avec rotation à la souris ou au toucher, boutons de rotation, zoom, couleur et réinitialisation. Silhouettes par catégorie, **pas** des répliques exactes des modèles constructeurs.

Pour afficher des modèles exacts, ajouter des fichiers GLB sous licence à `public/models/` et les déclarer dans `manifest.json` (voir `public/models/README.md`). Un utilisateur peut aussi ouvrir un GLB local (50 Mo max.) depuis une fiche. L'application n'envoie pas le fichier à un serveur. Google Model Viewer 4.4.0 (Apache 2.0, https://modelviewer.dev/) est chargé à la demande ; en cas d'échec, la maquette reste disponible. Aucun GLB constructeur n'est livré dans cette version.

## Comparaison

Comparer trois références au maximum, prix sélectionné, prix médians France/Allemagne, âge, kilométrage, puissance et consommation ADEME (si disponibles), coût énergétique annuel et prix + énergie sur une durée choisie. Les meilleurs résultats par critère et écarts par rapport au premier véhicule sont indiqués ; option pour masquer les lignes identiques. Saisie manuelle facultative de l'autonomie WLTP, batterie utile, recharge DC, consommation de la version exacte, clairement identifiée comme saisie utilisateur. Si la consommation est absente, le coût d'énergie est non disponible. Le coût affiché exclut financement, assurance, entretien et décote ; ce n'est pas un coût total de possession.

## Financement et PDF

Simulateur électrique : kWh/100 km et prix par kWh modifiables, mensualité, coûts annuels. La valeur de 18 kWh/100 km est une hypothèse modifiable si l'ADEME ne dispose pas de donnée. Le bouton Aperçu PDF crée un vrai PDF dans le navigateur (Blob local) et l'affiche dans la page. Aucun appel à window.print(), aucune commande d'impression dans l'interface. Le visualiseur PDF du navigateur peut proposer ses propres commandes.

## Actualisation et hébergement

```powershell
python scripts/update-market.py
python scripts/update-specs.py
```

Un CSV local peut être passé en argument si besoin. Le workflow `.github/workflows/market.yml` lance les imports quotidiennement et ne remplace les fichiers qu'après validation. Sur GitHub : Actions > Actualisation des donnees (Karoto + ADEME) > Run workflow. Donner les droits d'écriture au workflow selon les règles du dépôt. La branche main peut ensuite être déployée sur Render via le Dockerfile Nginx statique existant ; aucun backend.

## Tests

`python scripts/test-market.py`, `python scripts/test-specs.py`, `npm test`, `npm run build`. Le compilateur Angular et les tests Python ont été exécutés dans l'environnement de préparation. La CLI Angular complète exige une version Node.js plus récente que celle disponible ici (22.16.0). Les requêtes externes et la visualisation GLB via CDN ne peuvent pas être testées en direct dans cet environnement.
