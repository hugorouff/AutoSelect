# AutoSelect V5

Angular 22 / Tailwind CSS 4 / Nginx / Docker / Render. Aucun backend ni cle API.

## Prix du marche occasion

Source : Karoto (karoto.fr), https://karoto.fr/donnees/prix-modeles-annees.csv, Licence Ouverte 2.0. Les prix sont des medianes demandees, pas des annonces individuelles ni des tarifs neufs. Le catalogue est vide avant le premier import (aucun prix invente). Le configurateur fictif V4 est remplace par le catalogue de marche. Les anciennes sauvegardes fictives sont isolees sous une nouvelle cle LocalStorage. Les prix sauvegardes restent ceux de la date de selection.

## Local (Windows)

Installer Node.js 24 compatible Angular 22 et Python 3, puis :

```powershell
py -3 scripts/update-market.py
npm install
npm start
```

Si Python ne peut pas acceder a Karoto, telecharger le CSV officiel dans le navigateur, puis `py -3 scripts/update-market.py chemin-vers-fichier.csv`.

## GitHub / Render

Copier tous les fichiers, y compris `.github/workflows/market.yml`, dans le depot AutoSelect. Commit et push sur main (branche par defaut). Activer Actions si necessaire. Dans Settings > Actions > General, autoriser les permissions d'ecriture si la politique du depot le permet. Dans Actions > Actualisation des prix Karoto > Run workflow, choisir la branche par defaut et lancer. Le workflow telecharge et valide les donnees puis commit uniquement si le JSON a change. Une protection de branche interdisant le push du bot doit etre adaptee ou le workflow devra passer par une PR. Lancer ensuite le deploiement Render si le premier redeploiement automatique n'a pas lieu. Render : Web Service Docker, branche main, Auto-Deploy On Commit, health /health, port 10000. Le workflow tourne chaque jour a 06:17 UTC (07:17 hiver, 08:17 ete), sous reserve des delais GitHub. Les depots publics inactifs peuvent voir leurs workflows planifies desactives apres 60 jours.

Si Karoto est inaccessible ou invalide, le workflow echoue et conserve le dernier fichier valide. Pas de secret requis. Les prix neufs, annonces individuelles, photos par reference et historique ne sont pas inclus dans cette version.

## Caractéristiques techniques (filtres et comparateur)

Source : ADEME Car Labelling (https://data.ademe.fr/datasets/ademe-car-labelling), API data-fair de l'ADEME, Licence Ouverte 2.0, sans cle. Le script `scripts/update-specs.py` telecharge le CSV des vehicules neufs commercialises en France, le regroupe par marque + modele (energies, transmissions, puissance, consommation, CO2, prix neuf) et ecrit `public/data/specs.json`. Il est lance par le meme workflow GitHub Actions que les prix. Le navigateur ne lit que ce fichier statique : pas de backend, pas de dependance a la disponibilite de l'API pendant la demo.

Les prix Karoto et les caracteristiques ADEME sont relies par une cle normalisee marque|modele (`src/app/_utils/vehicle-key.ts`, meme logique dans le script Python). Les filtres Energie et Transmission portent sur la gamme neuve actuelle de chaque modele : un modele qui n'est plus vendu neuf (ex. Opel Agila) n'a pas de caracteristiques et n'apparait pas quand ces filtres sont actifs. Le comparateur le signale explicitement.

En local : `py -3 scripts/update-specs.py` (ou `py -3 scripts/update-specs.py chemin-vers-fichier.csv` apres telechargement manuel du CSV).

## Tests

`python scripts/test-market.py` et `python scripts/test-specs.py` : tests des scripts d'import. `npm test` : tests Angular (Vitest).
