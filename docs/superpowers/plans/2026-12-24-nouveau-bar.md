# Nouveau Bar (façade, étape 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** remplacer le Bar, l'ajout, la fiche recette et le suivi des bouteilles de Zeste par la façade approuvée, sans toucher aux recettes ni perdre une donnée.

**Architecture:** les bouteilles vivent dans `S.bottles` ; `S.stock` (0 à 4), lu par tout le moteur, en est déduit, et un ancien écran qui l'écrit réaligne les bouteilles. Chaque écran neuf est un module de `src/facade/`, chargé juste avant `socle/ui_final.js`, avec sa propre feuille `src/facade.css`. L'ancienne fiche recette reste derrière « En savoir plus ».

**Tech Stack:** HTML, CSS et JavaScript sans bibliothèque, assemblés par `build.sh` ; tests Node + Playwright (Chromium, WebKit si présent).

**Spec:** `docs/superpowers/specs/2026-12-24-nouveau-bar-design.md`

## Global Constraints

- iPhone, Safari, un seul fichier HTML, tout reste sur l'appareil ; interface en français, tutoiement.
- Aucune recette ni dose modifiée ; les 33 créations (`cr:1`) restent « à tester » et ne comptent pas dans les totaux du Bar.
- Cibles de 44 px, contraste 4,5:1, rien sous 12 px, VoiceOver, mouvement réduit, tailles en `rem` (1 rem = 17 px).
- Fond blanc pur ou noir pur ; ni bleu clair, ni bleu marine, ni lumière dessinée, ni étagère. La couleur n'arrive qu'au toucher.
- Aucune confirmation pour noter un verre ; toujours « Annuler ».
- Noms de bouteilles saisis par la personne : toujours passés par `esc()`.
- Livraison en version d'essai séparée ; ni `main` ni l'app en service.
- Commandes lancées depuis `zeste_projet/`. `sh build.sh` avant chaque test.

## Review Focus

1. Une sauvegarde de l'ancienne version (sans `S.bottles`, avec softs, identifiants inconnus, niveaux à 0) : tout est repris, rien n'est inventé. (Task 1)
2. Un verre noté alors qu'il reste trop peu : jamais de niveau négatif, le verre est noté quand même, l'annulation rend exactement ce qui a été pris. (Task 2)
3. Annuler après avoir corrigé le niveau à la main, ou après avoir retiré la bouteille : pas de dépassement de contenance, pas d'erreur. (Task 2)
4. Nom de bouteille long ou contenant du HTML, texte « Très grand », écran de 320 px : rien ne déborde ni ne s'exécute. (Tasks 4 et 5)
5. Un bar de 60 bouteilles, dont douze du même alcool : défilement fluide, rangées de six, pile lisible. (Task 4)

---

### Task 1 : La cave

**Files:** Create `src/facade/cave.js`, `tests/features/cave_test.js` ; Modify `src/ORDRE`, `src/versions/v120.js` (`sanitizeBackup` : garder `m`, `v`, `x` dans `hist`), `tests/wrappers.js`.

**Interfaces — Produces** (`Bottle = {u,id,n,v,q,o,b,l,p}`, ml et ms) :
`caveOf(id): Bottle[]`, `caveBy(u): Bottle|undefined`, `caveSum(id): ml`, `caveActive(id): Bottle|null`, `caveLevel(id): 0..4`, `caveAdd(id,{n,v,q}?): Bottle`, `caveSet(u,ml)`, `caveTake(id,ml,u?): [[u,ml]]`, `caveGive([[u,ml]])`, `caveDel(u): Bottle`, `cavePut(Bottle)`, `caveLabel(b): string`, `caveDose(id): ml`, `caveGlasses(ml,id): number`.

- [x] Test (une page par cas, `localStorage` semé) :
  `{gin:2}` en 70 cl → une bouteille de 700 ml à 350 ; `price.gin.v=1000` → 1000 ml à 500 ; `{campari:0}` → bouteille vide ; `{tonic:1,sirop_sucre:4,inconnu:3}` → aucune bouteille, `S.stock.tonic===1` ;
  deux gins : `caveSum` les additionne, `S.stock.gin` vaut 4 au-dessus de la contenance de référence, 1 à 3 sinon, 0 seulement si tout est vide ;
  `caveTake("gin",60)` avec 40 dans la bouteille en cours et 700 dans l'autre → `[[u1,40],[u2,20]]` ; `caveGive` rend l'état exact ;
  ancien écran : `ACT.lvlset({id:"gin",l:"1"})` → somme 175 ; `ACT.rmstock({id:"gin"})` → plus de gin ; `S.stock.gin=4;save()` → pleine ;
  sauvegarde nouvelle → ancienne (`stock` seul) → nouvelle : mêmes niveaux ; `S.bottles` abîmé (texte, doublons de `u`, `q` négatif, type inconnu) réparé ;
  ouverture d'un vermouth : `o` posé au premier verre, `S.opened.vermouth_rouge` identique.
- [x] Lancer : `node tests/features/cave_test.js` → échec « caveOf is not defined ».
- [x] Écrire `cave.js`. Synchronisation dans `save` et `fixState` enveloppés : tout code neuf appelle `caveDerive(id)` après avoir changé une bouteille, donc une différence entre `S.stock` et le niveau déduit vient d'un ancien écran, qui a raison. `CAVE_HOLD` suspend cette règle pendant `logMade`.
- [x] Relancer → réussite, plus `storage_test`, `persist`, `robust_test`, `wrappers.js`. Commit.

### Task 2 : Le journal

**Files:** Create `src/facade/journal.js`, `tests/features/verre_test.js` ; Modify `src/ORDRE`, `tests/features/bacmult_test.js` si besoin.

**Interfaces — Consumes:** `caveTake`, `caveGive`, `caveActive`, `caveDose`. **Produces:**
`journalNeed(id,m,ver): [{id,ml}]`, `servirCocktail(id): Ref`, `servirSec(u,ml?): Ref`, `verreSet(ref,n)`, `verreSwap(ref,fromU,toU)`, `verreUndo(ref)`, `verreParts(ref): [{b,ml,left}]`, `secDose(id): ml`, `recuShow(ref)`, `recuHide()`, `frequents(): [{k:"c"|"s",id}]` ; `Ref={k:"c"|"s",t}`.

- [x] Test : un Negroni avec gin, Campari, vermouth → chacun perd la dose de `RMAP.negroni` et `hist` prend `x` ; deux verres (`verreSet(ref,2)`) → le double, puis `verreSet(ref,1)` → le simple ; ta version (`S.adj`) respectée ; ingrédient facultatif et rinçage ignorés ; remplacement : sans gin mais avec la bouteille proposée par `status().subs`, c'est elle qui baisse ; reste 10 ml pour 30 → prend 10, note le verre ; annuler → niveaux et longueur de `hist` d'origine, même après `caveSet` ou `caveDel` ; sec : 40 / 60 / 100 ml selon `cat`, dernière dose retenue dans `S.pours`, `S.drinks` +1 ; `ACT.bmfinish` déduit aussi, une seule fois.
- [x] Échec, écriture, réussite (avec `bac_test`, `bacmult_test`, `drinks_test`, `serve_test`). Commit.

Le reçu est une carte posée en bas, sans fond bloquant : elle part quand on touche ailleurs. Bouteilles dont le niveau descend, « Reste 12 verres », − et +, bouteille voisine du même type au toucher, « Annuler ».

### Task 3 : Les dessins, la police, les couleurs

**Files:** Create `src/facade/dessins.js`, `src/facade.css`, `src/donnees/variantes.js`, `assets/fonts/monasans.woff2`, `assets/fonts/MonaSans-OFL.txt`, `tests/features/dessins_test.js` ; Modify `build.sh`, `src/ORDRE`, `tests/contrast.js`.

**Interfaces — Produces:** `btSVG(id,niveau0a1,{n}?): string`, `gvSVG(recette): string`, `frSVG(id): string`, `fondDe(hex): {l,d,pl,pd}` (fonds pleins et panneaux, clair et sombre), `ficheDe(id): id` (cocktail de tête d'une variante), `MARQUES: [{n,id,…}]`.

- [x] Test : chaque ingrédient suivi a un dessin propre (`btSVG` non vide, identifiants SVG uniques dans la page), chaque recette a un verre ; texte noir ou blanc sur `fondDe(col)` ≥ 4,5:1 pour toutes les couleurs de recettes et de bouteilles, dans les deux thèmes ; `ficheDe` ne pointe que vers des recettes existantes, jamais vers une création ; les glyphes œ ’ « » € ‰ − ½ ¼ ¾ ≈ × … ont une largeur non nulle dans la police.
- [x] Échec, portage depuis les essais, réussite. Commit.

### Task 4 : L'écran Bar

**Files:** Create `src/facade/bar.js`, `tests/features/facade_bar_test.js` ; Modify `src/facade.css`, `src/ORDRE`, `tests/features/{bar_test,hick_test,levels_test,gestures_test,v142_test,v143_test,landscape_test,hier_test}.js`, `tests/wrappers.js`.

**Interfaces — Consumes:** tasks 1 à 3. **Produces:** `vBar(): string`, `fbSel(id)`, `fbChoix(u)`, `fbClear()`, `fbFaisables(): [recette]` (une par fiche, sans création), `fbAvec(ids): [recette]`, `fbPaint()`.

- [x] Test à 390 × 844 : une place par alcool, six par rangée ; titre = `fbFaisables().length` ; trois gins = une pile (celle en cours devant, « 3 bouteilles »), dépliée dans le panneau au toucher, chacune avec son niveau ; en toucher une la choisit (réglette, prochain verre) ; pastille de la pile = la plus pressée ; bourbon et scotch séparés ; toucher → panneau à la couleur, « Encore N verres » = `caveGlasses`, réglette qui change `q` au centilitre et « Annuler » à zéro ; « Sec » en premier, puis seulement des cocktails faisables contenant ce type ; deuxième bouteille → intersection ; × ou nouveau toucher → repos ; ce que la bouteille touchée cache est ramené au-dessus du panneau ; silhouettes « +N » = `bottleRecs()` ; pastille « 1 j » = `keepLeft` ; commandes hors bouteilles et verres ≤ 12.
- [x] Test des cas limites : nom de 40 caractères et `<img onerror>` ; 320 px et texte 1.3 : aucun débordement horizontal ; 60 bouteilles, dont douze du même alcool ; bar vide → invitation à ajouter ; paysage.
- [x] Échec, écriture, réussite ; adapter les tests listés en gardant leur intention. Captures clair et sombre comparées à la maquette. Commit.

### Task 5 : Ajouter, la fiche d'une bouteille, « Je me sers »

**Files:** Create `src/facade/ajout.js` ; Modify `src/facade/{cave,bar,journal}.js`, `src/facade.css`, `src/donnees/marques.js` ; Test `tests/features/ajout_test.js`.

**Interfaces — Produces:** `addSheet()` (remplace), `persoSheet(nom?,u?)`, `btSheet(u)`, `servirSheet()` ; `Bottle` gagne `a` (degré) et `g` (goûts).

- [x] Test : « + » → taper « hendri » → une touche → `S.bottles` +1, nom « Hendrick’s », type gin, pleine ; champ jamais recréé pendant la frappe ; un deuxième gin s'ajoute de la même façon ; softs et frais basculent ; lien vers les basiques ; fiche : renommer, 35/50/70/75/100 cl (le reste est borné), prix repris par `costOf`, « J'en ai racheté une », « Retirer » avec Annuler, lien vers `ingSheet` ; « Je me sers » → un verre → noté en deux touches depuis le Bar, reçu visible ; les plus fréquents d'abord.
- [x] Bouteille personnalisée : « Ajouter « … » moi-même » toujours au bout de la recherche ; alcool, nom, contenance (35 à 100 cl ou nombre), degré (0 à 96), goûts (3 au plus parmi 8) ; degré de la bouteille compté dans l'alcoolémie (verre sec et cocktail) ; `a` et `g` réparés au démarrage et gardés dans une sauvegarde ; marques vérifiées préremplies, les autres « environ ».
- [x] Échec, écriture, réussite, commit.

### Task 6 : Les idées d'achat désactivables

La page « Au magasin » est annulée (décision du propriétaire, 24 décembre).

**Files:** Modify `src/facade/bar.js`, `src/facade/ajout.js` ; Test `tests/features/idees_test.js`.

**Interfaces — Produces:** `idees(): boolean` (`S.settings.ideas!==false`), interrupteur dans Réglages, « Mon bar ».

- [x] Test : réglage coupé → plus aucun « +N » dans le Bar ni dans l'ajout ; le « +N » d'une silhouette est exactement ce que le titre du Bar gagne quand on pose la bouteille ; réglage conservé au rechargement et dans une sauvegarde ; coupable aussi depuis le panneau d'une silhouette.
- [x] Échec, écriture, réussite, commit.

### Task 7 : La fiche recette

**Files:** Create `src/facade/recette.js`, `tests/features/recette_test.js` ; Modify `src/facade.css`, tests qui lisent l'ancienne fiche (via `recPlus`).

**Interfaces — Consumes:** `recSheet` existant, gardé sous `recPlus(id)`. **Produces:** `recSheet(id)` (nouvelle), mêmes `sh.recId`, `sh._mult`, `sh._ver`.

- [x] Test sur toutes les recettes : aucune erreur, chaque ingrédient et chaque étape de `buildSteps` présents, doses = `fmtQ` × verres ; contraste du texte ≥ 4,5:1 ; manque signalé avec le remplacement proposé ; cœur, « Je me sers », « Préparer » toujours visibles ; « En savoir plus » ouvre `recPlus` ; créations marquées « à tester » ; 320 px et texte 1.3 sans débordement.
- [x] Échec, écriture, réussite, commit.

### Task 8 : Le reste de l'app

**Files:** Modify `src/facade.css` (couleurs neutres et police pour les autres onglets), `build.sh` (theme-color blanc et noir), `src/versions/v188.js` (`no-in` gardé jusqu'à la fermeture), `src/versions/v127.js` et `v185.js` (l'accueil ne retient plus), `tests/features/{splash_test,wave_test}.js`.

- [x] Test : à « Préparer », l'opacité de l'écran ne redescend jamais pendant 1,5 s ; à l'ouverture, le Bar répond à une touche en moins de 700 ms ; contraste des 12 vues ; `wave_test` ne dépend plus de la date.
- [x] Échec, écriture, réussite, commit.

### Task 9 : Ce soir, simplifié

**Files:** Create `src/facade/accueil.js`, `tests/features/accueil_test.js`. Modify `src/ORDRE`, `src/facade.css`, `src/style.css`, `src/socle/{ui,ui10,ui_final,core,trophies,sound}.js`, `src/versions/{v118,v120,v123,v124,v125,v126,v137,v138,v160,v177,v178,v181}.js`, `src/donnees/data_food.js` (supprimé), les tests qui lisaient l'ancien accueil.

**Interfaces:** Consumes `tonight()`, `reasons(r)`, `fbFaisables()`, `fbTri(L)`, `ficheDe(id)`, `gvSVG(r,o)`, `fondStyle(col)`, `recFond(r)`, `reTaille(n)`, `occActive()`, `occRecs(o)`, `pendingRatings()`, `bacState()`. Produces `vToday()`, `acListe()` (les recettes des affiches, dans l'ordre).

- [x] Test `accueil_test.js` : plus de repas ni de carte à retourner, nulle part (écran, actions, réglages, trophées) ; l'accueil tient sans défiler en 390 × 844 et 375 × 667 ; 1 à 5 cocktails faisables, un par fiche, sans création à tester ; le bord de l'affiche suivante se voit ; toucher ouvre la fiche, « Préparer » lance la préparation ; la place de la main ne bouge pas quand l'écran se rafraîchit ; bar vide, rien de faisable, matin, note en attente, alcoolémie, fête ; une ancienne sauvegarde (sections, repas, trophée) s'ouvre sans erreur.
- [x] Échec, écriture, réussite, captures dans les deux thèmes, commit.

### Task 10 : Le Labo, simplifié

**Files:** Create `src/facade/labo.js`, `tests/features/labo_test.js`. Modify `src/ORDRE`, `src/facade/dessins.js` (`gvSVG` accepte `o.niv`), `src/facade.css`, `src/style.css`, `src/socle/{labo2,chal}.js`, les modules qui retouchaient `vCompose` et `openServe`, les tests du Labo.

**Interfaces:** Consumes `analyze()`, `labScore(A)`, `labGrade(s)`, `labGlass()`, `labVol()`, `labAvail()`, `labPour(id,want)`, `labMethodTip()`, `ACT.{mixq,mixqedit,mixfix,mixfit,mm,mixglass,mixice,mixgar,mixsave,mixserve,mixclear,tolab}`. Produces `vCompose()`, `gvSVG(r,{niv:0..1})`.

- [x] Test `labo_test.js` : au repos, la grille et rien d'autre à régler ; toucher verse la dose du moteur et le verre monte au niveau calculé ; garder le doigt dessus verse en continu puis s'arrête au bord ; − et +, nombre au clavier ; un seul conseil, et l'appliquer ne fait jamais baisser la note ; le service se résume en une ligne et se règle dans sa feuille ; « Servir » montre la note du moteur ; l'analyse est derrière le mot ; vider s'annule ; les défis comptent toujours pour les trophées ; paysage et gros texte.
- [x] Échec, écriture, réussite, captures dans les deux thèmes, commit.

### Task 11 : Vérifier et livrer à l'essai

- [x] `APP_VERSION` 2.0 et `CACHE`, `HANDOFF.md` (une entrée, avec ce qui remplace « garder le design »), `CARTE.md`.
- [x] `sh tests/all.sh` complet, WebKit si possible, parcours et captures iPhone clair, sombre, grand texte, paysage, mouvement réduit.
- [x] Relire le diff d'un œil neuf, corriger, commit, `git push -u origin claude/admiring-sagan-tydyt5`.
- [x] Artefact d'essai privé et séparé de l'app en service ; dire ce qui n'a pas été essayé sur un vrai iPhone.
