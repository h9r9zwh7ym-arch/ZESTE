#!/bin/sh
# Lance toute la batterie de vérification ; s'arrête au premier échec. À lancer depuis zeste_projet/.
# Prérequis : Node, Playwright (npm) et Chromium ; Python ≥ 3.12 avec playwright pour fuzz.py ;
# pour WebKit (Ubuntu) : apt-get install webkit2gtk-driver xvfb
set -e
PY=${PY:-python3}
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
sh build.sh
echo "— données";      O=$(node tests/v.js) || { echo "$O"; exit 1; }; echo "$O" | grep -E "^v(Today|Cocktails|Bar|Labo|Profil) " && { echo "Échec : une vue plante dans tests/v.js"; exit 1; }; echo "$O" | tail -1; node tests/validate.js
echo "— IBA";          node tests/ibacmp.js | head -1
echo "— cohérence";    node tests/audit2.js | tail -1
echo "— formules";     O=$(node tests/formulas.js) || { echo "$O"; echo "Échec : tests/formulas.js"; exit 1; }; echo "$O" | tail -1
echo "— allègement";   O=$(node tests/minify_check.js) || { echo "$O"; echo "Échec : tests/minify_check.js"; exit 1; }; echo "$O" | tail -1
echo "— enveloppes";   O=$(node tests/wrappers.js) || { echo "$O"; echo "Échec : tests/wrappers.js"; exit 1; }; echo "$O" | tail -1
echo "— carte";        node tools/carte.js
if [ -f "$NODE_PATH/eslint/bin/eslint.js" ]; then echo "— ESLint"; T=$(mktemp -d); node -e "const h=require('fs').readFileSync('dist/zeste.html','utf8'); require('fs').writeFileSync('$T/app.js',h.split('<script>')[1].split('</script>')[0])"; cp tests/eslint.config.cjs $T/; O=$(cd $T && node "$NODE_PATH/eslint/bin/eslint.js" -c eslint.config.cjs app.js --rule 'no-undef: off') || { echo "$O" | head -20; echo "Échec : ESLint"; exit 1; }; echo "aucune erreur (clés en double, code inaccessible, comparaisons impossibles…)"; rm -rf $T; else echo "— ESLint : non installé, sauté"; fi
echo "— recettes";     O=$(node tests/recaudit.js) || { echo "$O"; echo "Échec : tests/recaudit.js"; exit 1; }; echo "$O" | tail -1
echo "— prédiction";   node tests/m3.js | tail -3; node tests/m5.js | tail -1; SEED=1 node tests/m6.js
echo "— score du Labo"; for G in 1 2; do O=$(SEED=$G node tests/m9.js) || { echo "$O"; echo "Échec : m9 (graine $G)"; exit 1; }; echo "$O" | tail -1; done; O=$(SEED=1 node tests/m10.js) || { echo "$O"; echo "Échec : m10 (conseils du Labo)"; exit 1; }; echo "$O" | tail -1
echo "— Chromium";     node tests/smoke.js | tail -2
echo "— contraste";    O=$(node tests/contrast.js) || { echo "$O"; echo "Échec : tests/contrast.js"; exit 1; }; echo "$O" | tail -1
echo "— VoiceOver";    O=$(node tests/a11y.js) || { echo "$O"; echo "Échec : tests/a11y.js"; exit 1; }; echo "$O" | tail -1
if command -v WebKitWebDriver >/dev/null 2>&1; then echo "— WebKit"; node tests/webkit.js | tail -1; else echo "— WebKit : non installé, test sauté"; fi
echo "— fonctionnalités"; for t in tests/features/*.js; do O=$(node "$t" 2>&1) || { echo "$O"; echo "Échec : $t"; exit 1; }; echo "$O" | head -1; done
echo "— fuzz";         F=$($PY tests/fuzz.py | tr -d '\n '); echo "$F"
# le fuzz renvoie des listes d'erreurs par catégorie : la moindre entrée non vide fait échouer la suite
echo "$F" | $PY -c 'import sys,json; d=json.loads(sys.stdin.read()); bad={k:v for k,v in d.items() if v}; sys.exit(1 if bad else 0)' || { echo "Échec du fuzz"; exit 1; }
cp dist/zeste.html ../index.html; cp sw.js ../sw.js
echo "Tout est passé. ../index.html est à jour."
