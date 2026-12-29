# Zeste : guide pour modifier l'app

L'ancien guide complet, l'historique des versions et les documents de la refonte sont dans git : `git show b014f37:zeste_projet/HANDOFF.md`, `git show b014f37 --stat`, dossier `docs/` au même commit.

## Règles du propriétaire

- Tout en français. Cible : **iPhone, Safari** et icône sur l'écran d'accueil. Lien à donner : https://h9r9zwh7ym-arch.github.io/ZESTE/
- **Véracité avant tout** : recettes, doses, degrés et techniques sont sourcés, jamais inventés (`data/iba.json`, `data/verif.json`, `data/marques.md`). Les 33 créations (`cr:1`) restent « à tester ».
- **Simple et moderne** : peu de texte, fond noir ou blanc pur, la couleur vient du cocktail. Ni bleu clair ni bleu marine, pas d'étagère, pas de lumière dessinée, verre dépoli seulement sur la barre d'onglets.
- **Retirés à sa demande, ne pas remettre** : page « Au magasin », idées de repas, cartes à retourner, défis de la semaine, préparation étape par étape.
- Un rôle par onglet : Aujourd'hui = que boire, Cocktails = chercher, Bar = ce que j'ai, Labo = créer, Profil = moi.
- **Sons** : jamais sur l'interface (boutons, réglages, feuilles), seulement les gestes du bar et les moments forts, et jamais pour verser ni pour le remous du verre ; doux, sans attaque sèche ni aigus.
- Cibles de 44 px, contraste 4,5:1, rien sous 12 px, champs à 16 px au moins, « Réduire les animations » respecté. Rien ne bouge sans un toucher.
- Dire honnêtement ce qui n'a pas été vérifié sur un vrai iPhone.

## Livrer

1. Écrire d'abord le test qui échoue, puis le code.
2. Version actuelle : **2.8**. Incrémenter `APP_VERSION` (`src/versions/v117.js`) et `CACHE` (`sw.js`, `zeste-v53` à la 2.8), sinon les iPhone gardent l'ancienne.
3. Depuis `zeste_projet/` : `NODE_PATH=$(npm root -g) sh tests/all.sh` (assemble, teste tout, copie vers `../index.html` et `../sw.js`). Il faut Node avec Playwright, et Python ≥ 3.12 avec `playwright`.
4. Une fois tout passé, **toujours mettre en ligne sans redemander** : `main` (GitHub Pages) et l'artifact https://claude.ai/artifact/S4FstFgJfmaipC6JGEtoiw.

## Architecture

- Un seul fichier HTML, sans dépendance. `build.sh` assemble les deux feuilles de style et les modules listés dans **`src/ORDRE`** (l'ordre compte).
- `src/donnees/` : ingrédients, recettes, marques. `src/socle/` : moteur (`core.js`), interface de base (`ui.js`), Labo (`labo2.js`), démarrage (`ui_final.js`). `src/versions/` : anciens correctifs, qui enveloppent le socle. `src/facade/` : un module par écran refait, qui remplace l'écran entier.
- `node tools/carte.js` écrit `CARTE.md` : quels modules construisent chaque écran. À lire avant de toucher à une fonction, car beaucoup sont redéfinies plus loin.
- Recette : `[id, nom, famille, méthode, verre, glace, couleur, [[ingrédient, quantité, unité?, rôle?]…], garniture, {options}]`.
- `data-a="nom"` déclenche `ACT.nom(dataset, élément, événement)`.
- État : objet `S`, dans `localStorage` (`zeste.v1`) avec une copie dans IndexedDB, uniquement sur l'appareil. `S.bottles` est la cave (`facade/cave.js`) ; `S.stock` en est déduit.

- Sons : `assets/sons/*.mp3` (générés avec ElevenLabs, mono), inclus par `build.sh` dans `SONS`. `socle/sound.js` règle niveaux, hauteurs et enchaînements ; `node tests/sounds.js` mesure le volume de chacun. Formule gratuite d'ElevenLabs : citer ElevenLabs (fait dans À propos), pas d'usage commercial.

## Pièges

1. Écrire dans `S` hors de `save()` : faire `SREV++`, sinon les calculs en cache restent faux.
2. Deux `const` du même nom cassent toute l'app : tout est dans un seul `<script>`. Préfixer aussi les classes CSS.
3. Ne jamais réécrire une fonction déjà enveloppée : l'envelopper (`const _f=f; f=function(){… _f() …}`). `tests/wrappers.js` le vérifie.
4. Un module neuf se place avant `ui_final.js`. Il doit supporter le faux DOM des bancs Node (éléments absents).
5. Les boutons à vibration deviennent des `label.hap` (`v144.js`) : `.x button` ne les trouve plus, viser `.x [data-a]`.
6. Ne jamais recréer un champ pendant la saisie, ni repeindre dessous : le clavier iOS saute ou l'écran se vide. Valider le champ d'abord.
7. `confirm`, `alert`, `prompt` sont bloqués dans claude.ai : `confirmSheet`, ou agir et proposer « Annuler ».
8. Safari relance les animations CSS placées dans un SVG quand son conteneur bouge : n'animer que par `transition` ou SMIL.
9. Un doigt qui glisse coupe le geste (`pointercancel`) sauf avec `touch-action:none`. Tester avec de vrais touchers, pas la souris.
10. Sur iOS, le son ne se débloque qu'à la fin d'un geste, et un `<input type="file">` doit être dans la page.
11. Tailles de police en `rem` (1 rem = 17 px). La police met environ 400 ms à s'appliquer : ne pas mesurer un texte avant. `v130.js` pose des espaces insécables.
12. Tout versement du Labo passe par `labPour`. `labScore` peut renvoyer `none` (pas de note).
13. Les noms saisis passent toujours par `esc()`.
14. Barre d'état de l'iPhone : `#etat`, bande fixe invisible en haut, lui donne sa couleur (iOS 26 ignore `theme-color`). Sans effet dans claude.ai.
15. Ne pas reconstruire pendant que des tests tournent.

## Moteur de recommandation

Prédiction par voisins, ingrédients, familles et axes de goût (`core.js`, `v161.js`). Pour le changer : régler avec `SEED=1`, valider avec `SEED=2` (`tests/m3.js`, `m5.js`, `m6.js`), ne garder que ce qui améliore la validation. Déjà essayés sans gain : centrage des notes, similarité IDF, ridge sur les ingrédients. Le score du Labo est tenu par `m9.js` et `m10.js`.

## Pistes

- Essayer sur un vrai iPhone : fluidité du verre dépoli, vibrations, barre d'état.
- Relire les regroupements de variantes (`donnees/variantes.js`, faits à la main).
- Alléger `src/versions/` écran par écran.
- Labo : les highballs sans sucre sont notés trop bas, et quelques recettes tiki débordent du verre.
