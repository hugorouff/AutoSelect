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

## Filtres techniques du catalogue

Les filtres Énergie et Transmission apparaissent après le choix d’une marque et d’un modèle. Ils utilisent les motorisations du catalogue technique public fleetByte Catalog ; les références de prix Karoto restent des médianes par modèle et année. Les filtres techniques ne s’appliquent donc qu’aux années couvertes par les versions documentées. Si aucune donnée technique n’est disponible pour un modèle, les filtres restent désactivés et les prix restent consultables.

## Tests

`python scripts/test-market.py` : test du parseur sur donnees synthetiques non publiees. Compilation Angular et import distant a verifier dans votre environnement.
