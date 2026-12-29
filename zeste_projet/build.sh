#!/bin/sh
# Assemble Zeste en un seul fichier HTML : dist/zeste.html. À lancer depuis la racine du projet.
cd "$(dirname "$0")"
mkdir -p dist
# icônes (logo Zeste) incluses dans le fichier : l'app reste autonome, où qu'elle soit hébergée
ICON=$(base64 -w0 assets/apple-touch-icon.png); FAV=$(base64 -w0 assets/favicon-32.png)
# la police de la marque, Zeste UI (OFL, voir assets/fonts) : sous-ensemble latin, incluse aussi
FUI=$(base64 -w0 assets/fonts/zeste-ui.woff2)
{
echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Zeste"><meta name="application-name" content="Zeste"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)"><meta name="description" content="Ton bar, tes cocktails : recettes vérifiées, suggestions selon tes goûts et ce que tu as chez toi.">'
echo "<link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"data:image/png;base64,$ICON\"><link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"data:image/png;base64,$FAV\">"
echo '<title>Zeste</title><meta name="claude:search" content="Zeste gère ton bar à la maison : tu notes tes bouteilles et leur niveau, et l’app montre les cocktails que tu peux faire avec. 382 recettes avec doses et étapes, un labo où l’on verse ses propres mélanges, un journal des verres qui fait descendre les bouteilles. Fond blanc ou noir, bouteilles et verres dessinés en couleur. Autres noms : carnet de cocktails, inventaire de bar, cocktail app."><style>'
echo "@font-face{font-family:ZesteUI;src:url(data:font/woff2;base64,$FUI) format('woff2');font-weight:400 800;font-stretch:75% 110%;font-display:swap}"
cat src/style.css src/facade.css
echo '</style></head><body><div id="etat" aria-hidden="true"></div><div id="app"><div class="view" id="v-today"></div><div class="view" id="v-cocktails"></div><div class="view" id="v-bar"></div><div class="view" id="v-labo"></div><div class="view" id="v-profil"></div></div><nav class="tabbar" aria-label="Onglets"></nav><div id="sheets"></div><div id="overlay" role="dialog"></div><div id="toast" role="status" aria-live="polite"></div><script>'
# les sons (2.8), inclus aussi : une constante SONS, nom du fichier → mp3 en base64
printf 'const SONS={'; for F in assets/sons/*.mp3; do printf '%s:"%s",' "$(basename "$F" .mp3)" "$(base64 -w0 "$F")"; done; echo '};'
cd src; cat $(sed -e 's/#.*//' ORDRE | grep -v '^[[:space:]]*$'); cd .. # ordre de chargement : src/ORDRE (1.84)
echo '</script></body></html>'
} > dist/zeste.html
# allègement (1.82) : commentaires et blancs retirés du fichier livré, jamais des sources ; sans Node ou TypeScript, rien n'est retiré
if [ "$ZESTE_NOMIN" != "1" ] && command -v node >/dev/null 2>&1; then NODE_PATH=${NODE_PATH:-$(npm root -g 2>/dev/null)} node tools/minify.js dist/zeste.html || echo "minify : ignoré"; fi
echo "dist/zeste.html : $(wc -c < dist/zeste.html) octets"
