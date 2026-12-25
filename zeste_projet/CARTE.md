# Carte du code de Zeste

_Générée par `tools/carte.js` à partir des sources (ne pas modifier à la main)._

75 fichiers, chargés dans l’ordre de `src/ORDRE`. Chaque version ajoute un module qui enveloppe des fonctions existantes (`const _f=f; f=function(){ … _f() … }`) : pour comprendre un écran, suivre sa chaîne ci-dessous, de haut en bas.

## Écrans

### Aujourd’hui (`vToday`) — 1 étape

1. `facade/accueil.js` déclare — ZESTE 2.0, façade : l'accueil

### Cocktails (`vCocktails`) — 1 étape

1. `facade/cocktails.js` déclare — ZESTE 2.2, façade : Cocktails

### Bar (`vBar`) — 1 étape

1. `facade/bar.js` déclare — ZESTE 2.0, façade : l'écran Bar

### Labo (`vLabo`) — 1 étape

1. `facade/labo.js` déclare — ZESTE 2.0, façade : le Labo

### Labo — Composer (`vCompose`) — 1 étape

1. `facade/labo.js` déclare — ZESTE 2.0, façade : le Labo

### Profil (`vProfil`) — 1 étape

1. `facade/profil.js` déclare — ZESTE 2.2, façade : Profil

### Fiche recette (`recSheet`) — 1 étape

1. `facade/recette.js` déclare — ZESTE 2.0, façade : la fiche recette

### Fiche bouteille (`ingSheet`) — 3 étapes

1. `socle/ui.js` déclare — ÉTAT & SAUVEGARDE
2. `versions/v137.js` enveloppe — ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation
3. `versions/v175.js` enveloppe — ZESTE 1.71 : durées de conservation, et ce qu'une bouteille apporte (fiche d'un alcool)

### Réglages (`settingsSheet`) — 4 étapes

1. `versions/v124.js` déclare — ALCOOLÉMIE (indicative)
2. `versions/v137.js` enveloppe — ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation
3. `versions/v142.js` enveloppe — ZESTE 1.42 : Paramètres et À propos
4. `versions/v158.js` enveloppe — ZESTE 1.56 (C) : Paramètres — « Sexe » sur une ligne

## Fonctions enveloppées le plus souvent

| Fonction | Étapes | Modules |
|---|---|---|
| `renderView` | 6 | ui.js → v187.js → bar.js → accueil.js → labo.js → v130.js |
| `trainSet` | 5 | core.js → v120.js → v163.js → v163.js → v171.js |
| `reasons` | 5 | core.js → v118.js → v161.js (remplace) → v163.js → v174.js |
| `sanitizeBackup` | 5 | v120.js → v156.js → v163.js → v163.js → cave.js |
| `tonightRaw` | 4 | core.js → v120.js → v161.js (remplace) → v174.js |
| `filtered` | 4 | ui.js → v117.js → v163.js → v177.js |
| `logMade` | 4 | ui.js → v118.js → v180.js → journal.js |
| `healState` | 4 | v156.js → v163.js → v163.js → ui_final.js |

## Modules

| Fichier | Lignes | Rôle | Touche |
|---|---|---|---|
| `donnees/data_ing.js` | 107 | ---------- INGRÉDIENTS ---------- |  |
| `donnees/data_rec.js` | 123 | ---------- RECETTES ---------- |  |
| `donnees/data_lab.js` | 86 | ---------- LABO : TECHNIQUES ---------- |  |
| `donnees/data_more.js` | 194 | ---------- EXTENSION DE LA BASE ---------- |  |
| `donnees/data_more2.js` | 59 | ---------- EXTENSION 2 : bouteilles de grande surface ---------- |  |
| `donnees/data_na.js` | 47 | ---------- SANS ALCOOL ---------- |  |
| `donnees/data_final.js` | 33 | ---------- EXTENSION FINALE ---------- |  |
| `donnees/data_118.js` | 19 | ---------- Recettes 1.18 ---------- |  |
| `donnees/data_world.js` | 3 | Contours des continents : Natural Earth (domaine public), projection équirectangulaire sim |  |
| `donnees/data_iba.js` | 39 | ---- v1.21 : alignement sur les recettes officielles de l’IBA (iba-world.com, relevé d’aoû |  |
| `donnees/data_softs.js` | 21 | ---------- SOFTS COURANTS EN SUISSE (1.55) ---------- |  |
| `donnees/data_drinks.js` | 54 | ---------- NOUVELLES BOISSONS (1.68) : tonics aromatisés, softs, sans alcool, alcools ---- |  |
| `socle/core.js` | 473 | MOTEUR |  |
| `socle/icons.js` | 112 | 1.30 : système d'icônes |  |
| `socle/ui.js` | 466 | ÉTAT & SAUVEGARDE |  |
| `socle/ui10.js` | 108 | V10 |  ; actions : rewind, made, bmfinish |
| `socle/labo2.js` | 108 | LE LABO : le moteur |  |
| `socle/trophies.js` | 76 | TROPHÉES : niveaux, médailles et célébrations |  ; actions : trophy |
| `socle/explore.js` | 134 | EXPLORER : monde, lignées, radar, étagère |  ; actions : cmode2 |
| `socle/sound.js` | 112 | SONS 2.0 (synthétisés, aucun fichier) | ~openSheet, ~confetti, ~paintRL, ~showTrophy, ~rwShow, ~openServe ; actions : setsound, setfx, stepck, bmck, toggle, addtoggle, fav, mixfit |
| `versions/v117.js` | 101 | ZESTE 1.17 | ~filtered, ~nFilters ; actions : advdo, mapfs, resetf |
| `versions/v118.js` | 34 | ZESTE 1.18 | ~reasons, ~logMade |
| `versions/v120.js` | 172 | ZESTE 1.20 | ~barMode, ~closeOverlay, ~pendingRatings, ~tonightRaw, ~mfSelect, ~medal, ~trophySheet, ~labScore, ~labSummary, ~paintQuiz ; actions : rwmonth, rate, bmfinish, lineage, cmode2, city, cfok, reset |
| `versions/v122.js` | 22 | 1.22 | ~applyTheme ; actions : settxt |
| `versions/v123.js` | 30 | OCCASIONS |  ; actions : occasion |
| `versions/v124.js` | 92 | ALCOOLÉMIE (indicative) |  ; actions : bacdetail, setsex |
| `versions/v127.js` | 46 | 1.29 : identité visuelle « le ruban » | ~openQuiz, ~paintQuiz ; actions : qzrest |
| `versions/v137.js` | 54 | ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation | ~ingSheet, ~settingsSheet ; actions : more, setgroup |
| `versions/v138.js` | 7 | ZESTE 1.38 : chaque chose à sa place |  |
| `versions/v139.js` | 8 | ZESTE 1.39 : hiérarchie visuelle |  ; actions : gofaisables |
| `versions/v141.js` | 21 | ZESTE 1.41 : glace naturelle dans le labo, bar plus simple à lire | ~labGlass |
| `versions/v142.js` | 30 | ZESTE 1.42 : Paramètres et À propos | ~settingsSheet ; actions : about |
| `versions/v144.js` | 24 | ZESTE 1.44 : retour haptique sur iPhone |  |
| `versions/v155.js` | 11 | ZESTE 1.55 : labo — accords sans alcool | ~pairings |
| `versions/v156.js` | 19 | ZESTE 1.56 : Labo — contenance des verres réglable | ~healState, ~sanitizeBackup, !labAvail ; actions : capset |
| `versions/v158.js` | 7 | ZESTE 1.56 (C) : Paramètres — « Sexe » sur une ligne | ~settingsSheet |
| `versions/v160.js` | 18 | ZESTE 1.59 : lot A→G (rendu) | ~labGlass |
| `versions/v161.js` | 94 | ZESTE 1.59 (G) : moteur de recommandation, réglé par simulation (tests/m6.js, tests/m7.js, | ~bottleRecsRaw, !predict, !matchPct, !tonightRaw, !roulette, !reasons |
| `versions/v163.js` | 112 | ZESTE 1.60 (B) : intelligence — duels de goût, signaux implicites, recherche en langage co | ~trainSet, ~healState, ~sanitizeBackup, ~spin, ~filtered, ~aboutBody, ~reasons ; actions : duels, barmode, bmclose |
| `versions/v165.js` | 41 | 1.61 (B) : score du Labo, les références |  |
| `versions/v166.js` | 70 | 1.62 (B) : barème du Labo v3 | !labScore, !labSummary |
| `versions/v167.js` | 9 | 1.62 (C) : le mot de la note, les seuils | !labGrade |
| `versions/v169.js` | 80 | ZESTE 1.65 : données 100 % locales, copie de secours, sauvegardes (inspiré d'ASCEN) | !save, !exportData ; actions : storage |
| `versions/v171.js` | 77 | ZESTE 1.67 : Labo — conseils vérifiés par la note ; plafonds adoucis ; prédiction — créati | ~analyze, ~goalAdvice, ~labScore, ~trainSet, ~predict |
| `versions/v172.js` | 9 | ZESTE 1.68 : modèle de goût — une variante compte comme son ingrédient de base | ~shares |
| `versions/v173.js` | 42 | ZESTE 1.69 : Labo — conseil de méthode (construit, verre à mélange, shaker) |  |
| `versions/v174.js` | 18 | ZESTE 1.70 : corrections de l'audit — enveloppes perdues | ~tonightRaw, ~reasons ; actions : advdo, mapclose |
| `versions/v175.js` | 33 | ZESTE 1.71 : durées de conservation, et ce qu'une bouteille apporte (fiche d'un alcool) | ~ingSheet |
| `versions/v177.js` | 41 | ZESTE 1.73 : saisons et événements | ~occDate, ~occActive, ~occDaysLabel, ~filtered |
| `versions/v178.js` | 34 | ZESTE 1.74 : Rewind des 3 mois |  ; actions : rwquarter |
| `versions/v180.js` | 28 | ZESTE 1.76 : alcoolémie juste | ~logMade, ~bacEventsRaw ; actions : made, bmfinish |
| `versions/v182.js` | 34 | ZESTE 1.78 : gestes et « Annuler » cohérent |  ; actions : peekopen, rate, mixrm, delcustom, delprep, bacrm |
| `versions/v183.js` | 15 | ZESTE 1.79 : les vrais verres | ~buildRecipes |
| `versions/v184.js` | 23 | ZESTE 1.80 : ambiance « bar tamisé » le soir | ~applyTheme ; actions : setwarm |
| `versions/v185.js` | 12 | ZESTE 1.81 : icône de saison |  |
| `versions/v187.js` | 14 | ZESTE 1.85 : grand titre qui s'efface sous la barre de titre | ~renderView |
| `versions/v188.js` | 23 | ZESTE 1.86 : vague à « Préparer », paysage et encoche | ~closeOverlay ; actions : barmode |
| `donnees/variantes.js` | 65 | ZESTE 2.0 : variantes rangées sous leur cocktail |  |
| `donnees/marques.js` | 106 | ZESTE 2.0 : bouteilles courantes, pour les trouver par leur nom |  |
| `facade/cave.js` | 100 | ZESTE 2.0, façade : la cave | ~buildRecipes, ~unitPrice, ~hasPrices, ~save, ~fixState, ~sanitizeBackup, !glassesLeft, !keepLeft |
| `facade/journal.js` | 60 | ZESTE 2.0, façade : le journal des verres | ~logMade, ~markOpened, ~toast, ~bacGramsOf, ~drinkLabel ; actions : bacrm |
| `facade/dessins.js` | 373 | ZESTE 2.0, façade : les dessins |  |
| `facade/bar.js` | 200 | ZESTE 2.0, façade : l'écran Bar | ~renderView ; actions : fbsel |
| `facade/ajout.js` | 126 | ZESTE 2.0, façade : ajouter une bouteille, celle que Zeste ne connaît pas, et la fiche d'u | ~paintSheet |
| `facade/servir.js` | 54 | ZESTE 2.0, façade : « Je me sers » et le reçu | ~openSheet ; actions : fbsers |
| `facade/recette.js` | 94 | ZESTE 2.0, façade : la fiche recette | ~barMode, ~getAdj ; actions : recplus, barmode |
| `facade/accueil.js` | 72 | ZESTE 2.0, façade : l'accueil | ~renderView |
| `facade/cocktails.js` | 69 | ZESTE 2.2, façade : Cocktails |  ; actions : cmain |
| `facade/profil.js` | 60 | ZESTE 2.2, façade : Profil |  ; actions : carnet |
| `facade/labo.js` | 190 | ZESTE 2.0, façade : le Labo | ~renderView ; actions : lbserv, mixpour, lt |
| `facade/partage.js` | 57 | ZESTE 2.0, façade : les images à partager |  ; actions : sharecard |
| `socle/ui_final.js` | 154 | VERSION FINALE | ~switchTab ; actions : setglasses, fav, rlagain, tab |
| `versions/v126.js` | 79 | TROPHÉES À PALIERS (1.27) et grille unifiée (1.28) | ~trophySheet, !checkTrophies ; actions : tiertrophy |
| `versions/v130.js` | 62 | 1.31 : mises à jour (repris d'ASCEN) | ~renderView, ~paintSheet, ~openServe ; actions : retryview |
| `versions/v186.js` | 8 | ZESTE 1.83 : format paysage et grands écrans |  |

_~ enveloppe (garde la version précédente), ! remplace entièrement._
