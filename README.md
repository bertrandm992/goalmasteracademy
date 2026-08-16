# Goal Master Academy

Tranche verticale web mobile réalisée ticket par ticket selon le Build 1 v0.1.

## Prérequis

- Node.js 22 ou version LTS compatible
- npm

## Commandes

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
npm run test:e2e:install
npm run test:e2e
```

Le serveur Vite écoute sur `0.0.0.0`, ce qui permet un lancement direct dans Replit. Le build de production est entièrement statique et généré dans `dist/`.

La commande `test:e2e:install` télécharge Chromium une seule fois dans un cache local ignoré par Git.

## État

- B1-00 : socle Vite, Phaser, TypeScript et outillage qualité.
- B1-01 : GameState versionné, SaveRepository local et données factices.
- B1-02 : Accueil et Menu huit destinations selon la maquette UX/UI.
- B1-03 : Mon équipe avec titulaires, remplaçants, échanges, trois formations et notes de secteurs.
- B1-04 : Avant-match avec contexte, composition et lancement du match.
- B1-05 : Terrain de match avec 22 joueurs, ballon récupérable et caméra de suivi.
- B1-06 : Contrôle clavier/tactile, sélection de joueur et sprint.
- B1-07 : Passe, tir, buts, score et chrono de match court.
- B1-08 : IA minimale de formation, soutien et pression avec gardiens automatiques.
- B1-09 : HUD avec score, chrono, buteurs et fatigue du joueur sélectionné.
- B1-10 : Résultat avec score géant, buteurs et transition vers le quiz.
- B1-11 : Quiz de 10 QCM avec correction, explication et série de cinq réponses.
- B1-12 : Récompenses et sauvegarde locale de la boucle complète.
- B1-13 : passe de finition, parcours rejouable et recette enfant/tablette.
- B1-FIX-01 : correction de la possession, de l’IA, des gardiens, du joystick tactile et du HUD de match après recette de la version publiée.

Le Build 1 est techniquement terminé. La recette enfant se trouve dans [`docs/RECETTE_ENFANT_BUILD_1.md`](docs/RECETTE_ENFANT_BUILD_1.md).

Les fichiers de référence synchronisés sous `sources/` sont en lecture seule.
