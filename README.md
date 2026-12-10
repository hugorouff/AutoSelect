# AutoSelect Electric V8

Projet Fil orange : Angular 22, TypeScript, Tailwind CSS, HTML/CSS. Aucun back-end, aucune base de données serveur. L'application peut être servie statiquement. `npm ci`, `npm start`, `npm run build` (version Node compatible Angular 22 requise).

## Catalogue
- `public/data/market.json` : prix Karoto pour les groupes exclusivement électriques, par année.
- `public/data/electric-variants.json` : fiches électriques identifiées séparément, notamment Mokka Electric, DS 3 E-TENSE, e-208 et e-2008. L'année est celle du début de commercialisation de la famille, pas un millésime d'annonce. Pas de prix d'occasion toutes motorisations réutilisé. Le budget exclut les prix inconnus. Les fiches sont accessibles sans filtre budget, comparables et enregistrables.
- `official-specs.json` : quelques caractéristiques constructeur datées de la consultation du 10/12/2026, version précisée. Pas de garantie pour les anciens millésimes. Les plages de consommation sont résumées par leur milieu lorsque précisé.
- `manufacturer-models.json` : liens directs vérifiés pour Mokka, DS 3, e-208, e-2008, Tesla (Model 3 configurateur vérifié). `manufacturer-sites.json` : liens de marque de secours, non vérifiés individuellement. Les modèles anciens peuvent ne plus être vendus neufs.
- Les mises à jour GitHub Actions de Karoto/ADEME ne remplacent pas les fiches indépendantes. Les photos Wikimedia restent illustratives, avec crédits et licence. Catalogue non exhaustif.

## Design interactif
Les maquettes génériques sont supprimées. Les vues intégrées Sketchfab sont des modèles tiers identifiés, chargés seulement sur demande, avec crédit et lien source. Model Y (scan), Mokka 2021 (carrosserie), e-208 2020, Zoe 2012, Ioniq 5. Les versions et millésimes peuvent différer. Le configurateur officiel Tesla Model 3 est accessible en lien externe. Les liens pointent uniquement vers une fiche de modèle renseignée dans manufacturer-models.json ; aucun renvoi générique vers une marque. Les modèles sans fiche renseignée affichent une indisponibilité. Les liens externes peuvent évoluer. Aucun iframe constructeur forcé, aucun téléchargement de fichier propriétaire. Les services tiers peuvent bloquer leur rendu ou demander un consentement. Les fichiers GLB autorisés peuvent être ajoutés au dossier public/models et associés par manifest.json, ou importés localement. Pas de modèle inventé.

## Tests et fonctions
Comparateur (jusqu'à trois voitures), garage local, financement et aperçu PDF local conservés. Prix absent affiché comme inconnu et financement depuis fiche désactivé. Les huit tests Python passent. Installation npm non réalisable dans l'environnement de correction : cache incomplet et Node 22.16 non compatible avec certaines dépendances. Compilation Angular, rendu WebGL, chargement des photos et intégration des iframes à tester sur votre machine.
