# Carte du code de Zeste

_Générée par `tools/carte.js` à partir des sources (ne pas modifier à la main)._

83 fichiers, chargés dans l’ordre de `src/ORDRE`. Chaque version ajoute un module qui enveloppe des fonctions existantes (`const _f=f; f=function(){ … _f() … }`) : pour comprendre un écran, suivre sa chaîne ci-dessous, de haut en bas.

## Écrans

### Aujourd’hui (`vToday`) — 1 étape

1. `facade/accueil.js` déclare — ZESTE 2.0, façade : l'accueil

### Cocktails (`vCocktails`) — 1 étape

1. `socle/ui.js` déclare — ÉTAT & SAUVEGARDE

### Bar (`vBar`) — 10 étapes

1. `socle/ui.js` déclare — ÉTAT & SAUVEGARDE
2. `versions/v137.js` enveloppe — ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation
3. `versions/v138.js` enveloppe — ZESTE 1.38 : chaque chose à sa place
4. `versions/v139.js` enveloppe — ZESTE 1.39 : hiérarchie visuelle
5. `versions/v140.js` enveloppe — ZESTE 1.40 : hiérarchie « app pro », typographie unique, animations signées
6. `versions/v142.js` enveloppe — ZESTE 1.42 : bar épuré, pictos du labo, Paramètres et À propos, nuit soignée
7. `versions/v143.js` enveloppe — ZESTE 1.43 : « bouteille finie » d'un glissé, catégories repliables
8. `versions/v147.js` enveloppe — ZESTE 1.47 : Bar et feuille de niveau — mise en page (rendu seulement)
9. `versions/v175.js` enveloppe — ZESTE 1.71 : « Mon bar » plus utile
10. `facade/bar.js` remplace — ZESTE 2.0, façade : l'écran Bar

### Labo (`vLabo`) — 1 étape

1. `facade/labo.js` déclare — ZESTE 2.0, façade : le Labo

### Labo — Composer (`vCompose`) — 1 étape

1. `facade/labo.js` déclare — ZESTE 2.0, façade : le Labo

### Profil (`vProfil`) — 8 étapes

1. `socle/ui.js` déclare — ÉTAT & SAUVEGARDE
2. `versions/v137.js` enveloppe — ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation
3. `versions/v138.js` enveloppe — ZESTE 1.38 : chaque chose à sa place
4. `versions/v139.js` enveloppe — ZESTE 1.39 : hiérarchie visuelle
5. `versions/v140.js` enveloppe — ZESTE 1.40 : hiérarchie « app pro », typographie unique, animations signées
6. `versions/v151.js` enveloppe — ZESTE 1.51 : Profil — l'engrenage du haut suffit (rendu seulement)
7. `versions/v163.js` enveloppe — ZESTE 1.60 (B) : intelligence — duels de goût, signaux implicites, recherche en langage courant, précision mesurée
8. `versions/v170.js` enveloppe — ---------- 1.66 : Profil > « Mes créations » (tous les cocktails créés dans le Labo, du plus récent au plus ancien) ----------

### Fiche recette (`recSheet`) — 7 étapes

1. `socle/ui.js` déclare — ÉTAT & SAUVEGARDE
2. `versions/v120.js` enveloppe — ZESTE 1.20
3. `versions/v140.js` enveloppe — ZESTE 1.40 : hiérarchie « app pro », typographie unique, animations signées
4. `versions/v176.js` enveloppe — ZESTE 1.72 : carte recette à partager
5. `versions/v177.js` enveloppe — ZESTE 1.73 : saisons et événements
6. `versions/v180.js` enveloppe — ZESTE 1.76 : alcoolémie juste
7. `facade/recette.js` remplace — ZESTE 2.0, façade : la fiche recette

### Fiche bouteille (`ingSheet`) — 3 étapes

1. `socle/ui.js` déclare — ÉTAT & SAUVEGARDE
2. `versions/v137.js` enveloppe — ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation
3. `versions/v175.js` enveloppe — ZESTE 1.71 : « Mon bar » plus utile

### Réglages (`settingsSheet`) — 4 étapes

1. `versions/v124.js` déclare — ALCOOLÉMIE (indicative)
2. `versions/v137.js` enveloppe — ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation
3. `versions/v142.js` enveloppe — ZESTE 1.42 : bar épuré, pictos du labo, Paramètres et À propos, nuit soignée
4. `versions/v158.js` enveloppe — ZESTE 1.56 (C) : Paramètres — « Sexe » sur une ligne

## Fonctions enveloppées le plus souvent

| Fonction | Étapes | Modules |
|---|---|---|
| `renderView` | 8 | ui.js → v140.js → v143.js → v187.js → bar.js → accueil.js → labo.js → v130.js |
| `trainSet` | 5 | core.js → v120.js → v163.js → v163.js → v171.js |
| `reasons` | 5 | core.js → v118.js → v161.js (remplace) → v163.js → v174.js |
| `openSheet` | 5 | ui.js → sound.js → v140.js → v152.js → servir.js |
| `sanitizeBackup` | 5 | v120.js → v156.js → v163.js → v163.js → cave.js |
| `tonightRaw` | 4 | core.js → v120.js → v161.js (remplace) → v174.js |
| `filtered` | 4 | ui.js → v117.js → v163.js → v177.js |
| `stockRow` | 4 | ui.js → v143.js → v147.js → v175.js |
| `paintSheet` | 4 | ui.js → v152.js → ajout.js → v130.js |
| `logMade` | 4 | ui.js → v118.js → v180.js → journal.js |
| `trophyGrid` | 4 | trophies.js → v120.js (remplace) → v137.js (remplace) → v126.js (remplace) |
| `healState` | 4 | v156.js → v163.js → v163.js → ui_final.js |

## Modules

| Fichier | Lignes | Rôle | Touche |
|---|---|---|---|
| `donnees/data_ing.js` | 107 | ---------- INGRÉDIENTS ---------- |  |
| `donnees/data_rec.js` | 123 | ---------- RECETTES ---------- |  |
| `donnees/data_lab.js` | 87 | ---------- LABO : TECHNIQUES ---------- |  |
| `donnees/data_more.js` | 194 | ---------- EXTENSION DE LA BASE ---------- |  |
| `donnees/data_more2.js` | 59 | ---------- EXTENSION 2 : bouteilles de grande surface ---------- |  |
| `donnees/data_na.js` | 47 | ---------- SANS ALCOOL ---------- |  |
| `donnees/data_final.js` | 33 | ---------- EXTENSION FINALE ---------- |  |
| `donnees/data_118.js` | 19 | ---------- Recettes 1.18 ---------- |  |
| `donnees/data_world.js` | 3 | Contours des continents : Natural Earth (domaine public), projection équirectangulaire sim |  |
| `donnees/data_iba.js` | 39 | ---- v1.21 : alignement sur les recettes officielles de l’IBA (iba-world.com, relevé d’aoû |  |
| `donnees/data_softs.js` | 21 | ---------- SOFTS COURANTS EN SUISSE (1.55) ---------- |  |
| `donnees/data_drinks.js` | 54 | ---------- NOUVELLES BOISSONS (1.68) : tonics aromatisés, softs, sans alcool, alcools ---- |  |
| `socle/core.js` | 639 | MOTEUR |  |
| `socle/icons.js` | 112 | 1.30 : système d'icônes |  |
| `socle/ui.js` | 673 | ÉTAT & SAUVEGARDE |  |
| `socle/ui10.js` | 140 | V10 |  ; actions : rewind, made, bmfinish |
| `socle/labo2.js` | 104 | LE LABO : le moteur |  |
| `socle/trophies.js` | 83 | TROPHÉES : niveaux, médailles et célébrations |  ; actions : trophy |
| `socle/explore.js` | 129 | EXPLORER : monde, lignées, radar, étagère |  ; actions : cmode2 |
| `socle/chal.js` | 41 | DÉFIS DU LABO |  ; actions : chal |
| `socle/sound.js` | 114 | SONS 2.0 (synthétisés, aucun fichier) | ~openSheet, ~confetti, ~paintRL, ~showTrophy, ~rwShow, ~openServe ; actions : setsound, setfx, stepck, bmck, toggle, addtoggle, refill, lvl |
| `versions/v117.js` | 102 | ZESTE 1.17 | ~filtered, ~nFilters ; actions : advdo, mapfs, famgo, resetf |
| `versions/v118.js` | 46 | ZESTE 1.18 | ~reasons, ~logMade ; actions : lvl, setlvl, refill, toggle |
| `versions/v120.js` | 193 | ZESTE 1.20 | ~barMode, ~closeOverlay, ~pendingRatings, ~tonightRaw, ~recSheet, ~mfSelect, ~medal, ~trophySheet, ~labScore, ~labSummary ; actions : rwmonth, rate, bmfinish, lineage, cmode2, city, lvl, setlvl |
| `versions/v122.js` | 30 | 1.22 | ~applyTheme ; actions : settxt |
| `versions/v123.js` | 39 | OCCASIONS |  ; actions : occasion |
| `versions/v124.js` | 92 | ALCOOLÉMIE (indicative) |  ; actions : bacdetail, setsex |
| `versions/v127.js` | 45 | 1.29 : identité visuelle « le ruban » | ~openQuiz, ~paintQuiz ; actions : qzintro |
| `versions/v137.js` | 119 | ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation | ~vProfil, ~patchStock, ~vBar, ~segChips, ~ingSheet, ~settingsSheet, !trophyGrid, !lvlCtl ; actions : more, alltro, lvlpick, setgroup |
| `versions/v138.js` | 56 | ZESTE 1.38 : chaque chose à sa place | ~cocktailsResults, ~filterSheet, ~vBar, ~vProfil ; actions : nafilter, lowsheet |
| `versions/v139.js` | 68 | ZESTE 1.39 : hiérarchie visuelle | ~vProfil, ~trophySummary, ~vBar ; actions : carnet, gofaisables, famgo |
| `versions/v140.js` | 92 | ZESTE 1.40 : hiérarchie « app pro », typographie unique, animations signées | ~vBar, ~vProfil, ~openSheet, ~recSheet, ~renderView, ~switchTab, ~revealIn, ~updateBarStats ; actions : buysheet |
| `versions/v141.js` | 21 | ZESTE 1.41 : glace naturelle dans le labo, bar plus simple à lire | ~labGlass |
| `versions/v142.js` | 52 | ZESTE 1.42 : bar épuré, pictos du labo, Paramètres et À propos, nuit soignée | ~vBar, ~settingsSheet, ~fxSheet, !NEXT_SHEET_XFORM ; actions : about |
| `versions/v143.js` | 71 | ZESTE 1.43 : « bouteille finie » d'un glissé, catégories repliables | ~stockRow, ~renderView, ~vBar ; actions : finish, barfold |
| `versions/v144.js` | 24 | ZESTE 1.44 : retour haptique sur iPhone |  |
| `versions/v147.js` | 15 | ZESTE 1.47 : Bar et feuille de niveau — mise en page (rendu seulement) | ~stockRow, ~vBar |
| `versions/v151.js` | 4 | ZESTE 1.51 : Profil — l'engrenage du haut suffit (rendu seulement) | ~vProfil |
| `versions/v152.js` | 43 | ZESTE 1.52 : fiche recette — doublons retirés, structure, en-tête (rendu seulement) | ~openSheet, ~paintSheet, !NEXT_SHEET_XFORM |
| `versions/v155.js` | 11 | ZESTE 1.55 : labo — accords sans alcool | ~pairings |
| `versions/v156.js` | 19 | ZESTE 1.56 : Labo — contenance des verres réglable | ~healState, ~sanitizeBackup, !labAvail ; actions : capset |
| `versions/v157.js` | 6 | ZESTE 1.56 (B) : accent réservé, profil de goût, ambiance, réglages de version | ~init, ~recPolish |
| `versions/v158.js` | 7 | ZESTE 1.56 (C) : Paramètres — « Sexe » sur une ligne | ~settingsSheet |
| `versions/v159.js` | 10 | ZESTE 1.58 : décisions de l'audit 1.57 | ~recPolish |
| `versions/v160.js` | 23 | ZESTE 1.59 : lot A→G (rendu) | ~labGlass, !tasteSentence, !focalTaste |
| `versions/v161.js` | 98 | ZESTE 1.59 (G) : moteur de recommandation, réglé par simulation (tests/m6.js, tests/m7.js, | ~bottleRecsRaw, ~lowView, !predict, !matchPct, !tonightRaw, !roulette, !reasons |
| `versions/v162.js` | 19 | ZESTE 1.60 (A) : finitions, rendu seulement | ~radarView, ~treeView, !radarResults ; actions : radpreset, radmine |
| `versions/v163.js` | 120 | ZESTE 1.60 (B) : intelligence — duels de goût, signaux implicites, recherche en langage co | ~trainSet, ~vProfil, ~healState, ~sanitizeBackup, ~spin, ~filtered, ~cocktailsResults, ~aboutBody, ~reasons ; actions : duels, barmode, bmclose, nlrm |
| `versions/v165.js` | 44 | 1.61 (B) : score du Labo, les références |  |
| `versions/v166.js` | 72 | 1.62 (B) : barème du Labo v3 | ~chalCheck, !labScore, !labSummary |
| `versions/v167.js` | 10 | 1.62 (C) : le mot de la note, les seuils | !labGrade |
| `versions/v169.js` | 80 | ZESTE 1.65 : données 100 % locales, copie de secours, sauvegardes (inspiré d'ASCEN) | !save, !exportData ; actions : storage |
| `versions/v170.js` | 14 | ---------- 1.66 : Profil > « Mes créations » (tous les cocktails créés dans le Labo, du pl | ~vProfil ; actions : gocreate |
| `versions/v171.js` | 77 | ZESTE 1.67 : Labo — conseils vérifiés par la note ; plafonds adoucis ; prédiction — créati | ~analyze, ~goalAdvice, ~labScore, ~trainSet, ~predict |
| `versions/v172.js` | 9 | ZESTE 1.68 : modèle de goût — une variante compte comme son ingrédient de base | ~shares |
| `versions/v173.js` | 42 | ZESTE 1.69 : Labo — conseil de méthode (construit, verre à mélange, shaker) |  |
| `versions/v174.js` | 18 | ZESTE 1.70 : corrections de l'audit — enveloppes perdues | ~tonightRaw, ~reasons ; actions : advdo, mapclose |
| `versions/v175.js` | 78 | ZESTE 1.71 : « Mon bar » plus utile | ~vBar, ~stockRow, ~ingSheet ; actions : finsheet |
| `versions/v176.js` | 49 | ZESTE 1.72 : carte recette à partager | ~recSheet ; actions : sharecard |
| `versions/v177.js` | 49 | ZESTE 1.73 : saisons et événements | ~occDate, ~occActive, ~occDaysLabel, ~filtered, ~recSheet |
| `versions/v178.js` | 41 | ZESTE 1.74 : Rewind des 3 mois | ~recapRows ; actions : rwquarter |
| `versions/v180.js` | 37 | ZESTE 1.76 : alcoolémie juste | ~recSheet, ~logMade, ~bacEventsRaw ; actions : made, bmfinish |
| `versions/v182.js` | 56 | ZESTE 1.78 : gestes et « Annuler » cohérent |  ; actions : peekopen, rate, mixrm, delcustom, delprep, bacrm |
| `versions/v183.js` | 54 | ZESTE 1.79 : les vrais verres | ~buildRecipes, ~glassSVGRaw |
| `versions/v184.js` | 23 | ZESTE 1.80 : ambiance « bar tamisé » le soir | ~applyTheme ; actions : setwarm |
| `versions/v185.js` | 12 | ZESTE 1.81 : icône de saison |  |
| `versions/v187.js` | 14 | ZESTE 1.85 : grand titre qui s'efface sous la barre de titre | ~renderView |
| `versions/v188.js` | 23 | ZESTE 1.86 : vague à « Préparer », paysage et encoche | ~closeOverlay ; actions : barmode |
| `donnees/variantes.js` | 65 | ZESTE 2.0 : variantes rangées sous leur cocktail |  |
| `donnees/marques.js` | 106 | ZESTE 2.0 : bouteilles courantes, pour les trouver par leur nom |  |
| `facade/cave.js` | 101 | ZESTE 2.0, façade : la cave | ~buildRecipes, ~unitPrice, ~hasPrices, ~save, ~fixState, ~sanitizeBackup, !glassesLeft, !keepLeft, !barValue |
| `facade/journal.js` | 60 | ZESTE 2.0, façade : le journal des verres | ~logMade, ~markOpened, ~toast, ~bacGramsOf, ~drinkLabel ; actions : bacrm |
| `facade/dessins.js` | 361 | ZESTE 2.0, façade : les dessins |  |
| `facade/bar.js` | 178 | ZESTE 2.0, façade : l'écran Bar | ~renderView, !vBar ; actions : fbsel |
| `facade/ajout.js` | 123 | ZESTE 2.0, façade : ajouter une bouteille, celle que Zeste ne connaît pas, et la fiche d'u | ~paintSheet, !addSheet, !quickAdd |
| `facade/servir.js` | 54 | ZESTE 2.0, façade : « Je me sers » et le reçu | ~openSheet ; actions : fbsers |
| `facade/recette.js` | 94 | ZESTE 2.0, façade : la fiche recette | ~barMode, ~getAdj, !recSheet, !clink ; actions : recplus, barmode |
| `facade/accueil.js` | 68 | ZESTE 2.0, façade : l'accueil | ~renderView |
| `facade/labo.js` | 186 | ZESTE 2.0, façade : le Labo | ~renderView ; actions : lbserv, mixpour, lt |
| `socle/ui_final.js` | 154 | VERSION FINALE | ~switchTab ; actions : setglasses, fav, rlagain, tab |
| `versions/v126.js` | 79 | TROPHÉES À PALIERS (1.27) et grille unifiée (1.28) | ~trophySheet, !checkTrophies, !trophyGrid ; actions : tiertrophy |
| `versions/v130.js` | 62 | 1.31 : mises à jour (repris d'ASCEN) | ~renderView, ~paintSheet, ~openServe ; actions : retryview |
| `versions/v186.js` | 8 | ZESTE 1.83 : format paysage et grands écrans |  |

_~ enveloppe (garde la version précédente), ! remplace entièrement._
