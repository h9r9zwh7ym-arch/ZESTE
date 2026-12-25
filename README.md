# Zeste

Zeste est une app web de bar à cocktails pour iPhone, en français : elle montre ce qu'il reste dans chaque bouteille, propose quoi boire avec,
note ce qu'on se sert (la bouteille descend toute seule), garde les goûts (tout reste sur l’appareil, rien n’est envoyé), et contient un Labo
pour composer ses propres cocktails.
Version **2.7** · © Yannick Wahler.

- **Ouvrir l'app** : `index.html` (fichier unique, fonctionne hors ligne une fois installé sur l'écran d'accueil),
  ou l'artifact claude.ai `https://claude.ai/artifact/S4FstFgJfmaipC6JGEtoiw`.
- **Reprendre le développement** : lire d'abord [`zeste_projet/HANDOFF.md`](zeste_projet/HANDOFF.md) (architecture, pièges, règles, historique).

## Contenu du dépôt

| Chemin | Rôle |
|---|---|
| `index.html`, `sw.js`, `apple-touch-icon.png` | version déployée (copiée par `tests/all.sh` depuis `zeste_projet/`) |
| `zeste_projet/src/` | sources : `style.css` et `facade.css`, `donnees/` (recettes, ingrédients, marques), `socle/` (moteur `core.js`, interface `ui.js`, `labo2.js`…, démarrage `ui_final.js`), `versions/` (un module par version, `v117.js` → `v187.js`), `facade/` (un module par écran refait en 2.0), ordre de chargement dans `ORDRE` |
| `zeste_projet/CARTE.md` | carte du code générée : pour chaque écran, la chaîne des modules qui le construisent |
| `zeste_projet/build.sh` | assemble `zeste_projet/dist/zeste.html` (HTML, CSS, JS, polices et icônes dans un seul fichier, ~1 Mo) |
| `zeste_projet/sw.js` | service worker : cache d'abord, mise à jour en arrière-plan |
| `zeste_projet/assets/` | icônes, logo, police `ZesteUI` (licence OFL ; Fraunces et Figtree ne servent plus depuis la 2.0) et licence des icônes Lucide |
| `zeste_projet/data/` | références de vérification : recettes officielles IBA (`iba.json`), appariements (`ibapairs.json`), rapport (`ibareport.json`) ; sources des degrés des marques (`marques.md`) |
| `zeste_projet/tests/` | banc de tests (voir ci-dessous) |
| `docs/superpowers/` | conception et plan de la refonte 2.0 |

## Construire et tester

Depuis `zeste_projet/` :

```sh
sh build.sh                         # → dist/zeste.html
NODE_PATH=$(npm root -g) sh tests/all.sh   # tout, s'arrête au premier échec ; copie dist vers ../index.html
```

Prérequis : Node ≥ 18 avec Playwright (Chromium) installé globalement ; Python ≥ 3.12 avec `playwright` pour `tests/fuzz.py` ;
WebKit testé si `WebKitWebDriver` est présent (`apt-get install webkit2gtk-driver xvfb`).

`tests/all.sh` lance : validation des données (`v.js`, `validate.js`), comparaison IBA (`ibacmp.js`), cohérence (`audit2.js`),
simulateurs du moteur de recommandation (`m3`, `m5`, `m6`), score du Labo (`m9`, graines 1 et 2), ouverture de toutes les fiches
(`smoke.js`), contraste WCAG (`contrast.js`), VoiceOver et cibles tactiles (`a11y.js`), WebKit, les tests de fonctionnalités
(`tests/features/*.js`) et le fuzz. Outils hors suite : `m7.js`, `m8.js` (moteur), `audit.js`, `txt.js` (relecture des données et
des textes), `deadcode.js`, `sounds.js`, `perf.py`.

## Livrer une version

1. Incrémenter `APP_VERSION` (`src/versions/v117.js`) et `CACHE` (`sw.js`) : sans nouveau `CACHE`, les iPhone gardent l'ancienne version.
2. `sh tests/all.sh` doit passer.
3. Commit sur la branche de travail. Fusion dans `main` et mise à jour de l'artifact en service après accord du propriétaire.
