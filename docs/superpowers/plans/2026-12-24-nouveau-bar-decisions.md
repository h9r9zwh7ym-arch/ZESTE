# Zeste 2.0 : les décisions prises en route

Chaque ligne dit ce qui a été décidé, pourquoi, puis (en italique) ce que coûte un changement d’avis. Le code cité est dans `zeste_projet/src/`.

## Celles qui se voient le plus

1. **Les bouteilles d’un même alcool se déplient dans le panneau du bas**, pas dans la grille : rien ne bouge autour.
2. **« N cocktails » compte un cocktail par fiche**, sans les variantes ni les créations jamais goûtées. Le même nombre partout.
3. **Les créations « à tester » ne sont plus proposées d’office.** Un interrupteur les remet (Paramètres).
4. **Le Labo dit un mot pendant qu’on compose** (« Excellent ») et ne donne la note qu’en servant.
5. **Retirés avec les repas et les cartes à retourner** : « Le saviez-vous », le trophée « Fin gourmet », la valeur estimée du bar, le ciel et la lumière d’ambiance, le « jet de versement ».
6. **Les variantes sont regroupées à la main** (`donnees/variantes.js`) : à relire.

## Avant de commencer

- **Déclarer idees() dans bar.js dès T4, T6 y branche le réglage.** Évite une dépendance à l'envers. *Coût nul si faux.*
- **Relecture finale faite par moi, sans sous-agent.** L'utilisateur n'a pas demandé d'agents. *Coût : pas d'œil neuf, à dire dans le message final.*
- **Chaque bouteille garde aussi son degré et ses goûts (3 au plus parmi 8).** Demandé. *Coût nul si faux.*
- **Degré et goûts préremplis seulement pour les bouteilles vérifiées à la source ; sinon « environ 40 % », valeur de l'alcool.** Règle de véracité.

## Les verres notés

- **Pas de S.pours ; la dernière dose sèche et la fréquence se lisent dans S.drinks (entrées avec i, gardées au-delà de 30 h).** Une seule source. *Coût nul si faux.*
- **Le reçu dessiné arrive avec la tâche 5 ; d'ici là recuShow = message avec Annuler.**

## Les dessins et les marques

- **Police renommée « Zeste UI » (ZesteUI).** « Mona » est un nom réservé par la licence OFL. *Coût nul si faux.*
- **marques.js séparé de variantes.js ; fonctions en plus dsSVG (dessin d'un ingrédient quel qu'il soit), omSVG (silhouette), fondStyle, btFond, marqueProche.** Coût nul si faux.
- **contrast.js sera étendu avec chaque écran (T4 à T7) et non ici : il n'y a pas encore d'écran neuf à mesurer. Les fonds sont mesurés par dessins_test.**
- **Degrés et goûts lus dans les résultats de recherche (pages des marques et de revendeurs), les pages elles-mêmes étant bloquées par le réseau ; degré laissé vide quand deux sources se contredisent (Bombay London Dry, Havana Club 3 ans et Especial, Laphroaig 10).** Si faux : un chiffre à corriger, modifiable par la personne.

## L’écran Bar

- **La pile se déplie dans le panneau du bas et non dans la grille.** Rien ne bouge autour, aucune touche de plus. *Si faux : une animation à déplacer.*
- **Seules les bouteilles du même type s'empilent (bourbon et scotch séparés).** Les recettes les distinguent. *Si faux : une table de familles à ajouter.*
- **« N cocktails » = une fiche par groupe de variantes faisable, créations jamais testées exclues.** « +N » devient exact et acheter ne fait jamais baisser le compte. *Si faux : un filtre à changer dans fbFaisables.*
- **« Je me sers » n'apparaît au repos que si son action existe (branchée en T5).** Pas de bouton mort dans un commit. *Coût nul.*
- **Le titre n'est pas un lien.** L'onglet Cocktails compte encore les variantes, deux nombres différents sèmeraient le doute. *Si faux : un bouton à remettre à l'étape 2.*
- **Toucher une bouteille grisée repart d'elle seule ; une bouteille vide ne grise rien.** Sinon l'écran entier s'éteint. *Coût nul si faux.*
- **Idées d'achat triées par le « +N » affiché, l'ordre de bottleRecs départage.** Les chiffres se lisent dans l'ordre. *Si faux : une ligne.*
- **Noms des bouteilles grisées gardés lisibles (gris 4,5:1), seul le dessin s'efface ; la maquette effaçait aussi le nom.** Accessibilité. *Si faux : une ligne de CSS.*
- **Basiques (« Toujours chez toi ») accessibles depuis Paramètres › Bar et recettes et depuis l'ajout.** L'ancien Bar était leur seule porte. *Coût nul si faux.*
- **Rouges légèrement déplacés vers le corail (dessins.js).** Le rose était criard à côté de la maquette. *Si faux : une constante.*
- **Feuilles « À finir », « Presque vides », « Achats malins » de l'ancien Bar non reliées : pastille, niveau dessiné et silhouettes disent la même chose.** Code à retirer à l'étape 4. *Si faux : un lien à remettre.*
- **contrast.js et a11y.js font désormais échouer la suite (avant : simple affichage) et partagent tests/etats.js.** Un défaut de contraste passait en silence. *Coût nul.*

## Ajouter, corriger, « Je me sers »

- **« Je me sers » et le reçu dans leur propre fichier (facade/servir.js), l'ajout et les bouteilles dans ajout.js.** Deux responsabilités. *Coût nul si faux.*
- **La fiche d'une bouteille montre l'état et les gestes (niveau, prix, rachat, retrait) ; nom, contenance, degré et goûts se corrigent dans « Modifier ».** Un écran de lecture qui n'est pas un formulaire. *Si faux : des champs à remonter dans la fiche.*
- **« J'en ai racheté une » remplit une bouteille vide, sinon en ajoute une deuxième pareille.** Ce que la personne a vraiment chez elle. *Si faux : une condition dans caveRachat.*
- **Changer la contenance garde la part restante (35 cl sur 50 devient 70 sur 100), au lieu de la borner comme le disait le plan.** Une contenance se corrige juste après l'ajout, bouteille pleine. *Si faux : une ligne.*
- **Les résultats de recherche sont dans la grille du Bar, l'ajout ne ferme pas la feuille.** On range plusieurs bouteilles d'affilée ; le chiffre dit ce qu'on en a déjà. *Coût nul si faux.*
- **Degré d'une bouteille compté dans un cocktail par un écart dg gardé dans l'historique.** Le calcul du volume et de la dilution ne bouge pas. *Si faux : l'alcoolémie d'un verre fort est sous-estimée de quelques grammes.*
- **Le prix saisi sur une bouteille sans nom vaut pour l'alcool (S.price), celui d'une marque reste à elle.** Un Lagavulin ne fixe pas le prix du scotch. *Coût nul si faux.*
- **Ancien « Ajouter vite » (quickAdd) mène au même écran.** Deux portes pour la même chose. *Le code mort de l'ancien ajout part à l'étape 4.*
- **Le banc de test rend le stockage après un rechargement.** Chromium vide parfois le localStorage d'une page file:// rechargée (mesuré avec l'ancien code aussi). *Si faux : une perte réelle au rechargement serait masquée ; storage_test et persist la couvrent toujours sans ce banc.*

## Les idées d’achat

- **Pas de carte d'achat sur l'accueil à aligner.** La 1.38 l'avait déjà retirée (HOME_SEC.duo ne garde que « Surprends-moi »). *Coût nul si faux.*
- **Le réglage s'appelle « Idées d'achat » et vit dans Paramètres, Bar et recettes, groupe « Ton bar » ; la même chose se coupe depuis une silhouette, avec Annuler.** On coupe là où ça gêne. *Coût nul si faux.*
- **Noms sous les bouteilles sur trois lignes au plus et quatre noms courts (Pamplemousse…).** « Jus de pample-… » était coupé. *Coût nul si faux.*

## La fiche recette

- **Une boisson pâle prend la couleur de son fruit ou de sa liqueur (recFond).** 101 fiches sur 382 seraient grises (Daiquiri, Margarita, Gin tonic). *Si faux : une table à vider dans dessins.js.*
- **« En savoir plus » réécrit au lieu de garder l'ancienne fiche derrière un lien comme le disait le plan.** L'ancienne répétait alcool, méthode, verre, « tu as tout » et la moyenne de goût ; tout le reste y est. *Si faux : l'ancienne fiche est encore dans le code jusqu'à l'étape 4.*
- **« Préparer » garde le nombre de verres et la version choisis.** L'ancienne app les perdait à cause de la vague de couleur. *Coût nul si faux.*
- **Variantes : sucre et sirop comptés pareils, eau ignorée, ingrédient facultatif pas une différence, jamais une création proposée depuis une vraie recette, trois différences au plus.** Les mots doivent dire vrai. *Si faux : RE_EQ, RE_LIBRE et reVar.*
- **Une création sans couleur prend celle de son mélange (buildRecipes).** Une vieille sauvegarde faisait planter la fiche. *Coût nul.*
- **Le reçu suffit après « Je me sers » ; « Santé ! » reste à la fin de « Préparer », redessiné, absent sous 640 px de haut.** Deux effets l'un sur l'autre. *Si faux : une condition dans clink.*
- **Anciens tests adaptés à la nouvelle fiche avec la même intention (v158, motion, mine, share, season, ia, textscan) ; textscan lit aussi « En savoir plus » de chaque recette.** Coût nul.

## Le reste de l’app

- **La demande « enlève les repas et les cartes à retourner, fais vraiment simple, modifie aussi le labo » arrive pendant la tâche 8.** Les tâches 9 (Ce soir) et 10 (Labo) sont ajoutées et passent AVANT la fin de la tâche 8, parce qu'elles suppriment des écrans que la 8 aurait repeints ; l'ancienne tâche 9 (livrer) devient 11 ; la 8 est commitée en deux fois. *Si faux : un ordre de commits moins lisible.*
- **Ouverture sans halo de saison ni flocons, ciel de l'accueil et ses réglages retirés, plus aucune ombre portée, lueur ni flou (barres pleines avec un filet).** « la lumière sur le fond noir fait cheap ». *Si faux : dans git.*
- **Les cinq onglets, le logo vert et le mode chaud (réglage facultatif) restent ; le mode chaud couvre maintenant aussi les écrans refaits.** Repères connus. *Coût nul.*
- **Une seule police dans toute l'app, les deux anciennes sorties du fichier (−98 Ko), zéro barré retiré des chiffres.** Le mélange de trois polices faisait brouillon. *Si faux : deux lignes dans build.sh (les fichiers sont encore dans assets/fonts).*
- **Bouton principal jaune partout, sauf posé sur une couleur de cocktail où il est noir ou blanc ; interrupteurs noir et blanc.** Un seul geste de couleur à la fois. *Si faux : deux règles de CSS.*
- **Rewind, « servi », trophées, médailles et feuille de fête à plat, sans médaille qui flotte ni reflet arc-en-ciel ; textes qui arrivent un par un et tuiles inclinables retirés ; « Jet de versement » et son réglage aussi.** Même raison. *Si faux : dans git.*
- **Anciens écrans supprimés : ancien Bar (glisser pour finir, catégories repliables, feuilles « Presque vides », « À finir », « Achats malins », valeur estimée du bar), ancienne fiche, anciens dessins de verres et de bouteilles, carte des saveurs, compteurs du Profil.** Plus aucun chemin n'y menait. *Si faux : dans git ; la valeur du bar est la seule information qui n'a plus d'écran.*
- **Images à partager redessinées comme les affiches (doses en toutes lettres, sans logo, lignes à zéro absentes).** L'ancien style vert n'existait plus ailleurs. *Si faux : partage.js.*
- **Couches (B-52, Tequila Sunrise) et glace remises dans le nouveau dessin des verres.** Le nouveau verre les avait perdues, la véracité d'abord. *Coût nul.*
- **Feuille d'une fête : les cocktails d'abord, une phrase pour ce qui manque au lieu d'une liste de courses.** « fais vraiment simple ». *Si faux : une fonction dans accueil.js.*
- **Messages passagers en haut sur Aujourd'hui et au Labo.** Ils cachaient le bouton de l'affiche. *Coût nul.*
- **L'onglet Cocktails montre une ligne par cocktail quand on parcourt, variantes et créations derrière « Voir aussi », tout dans la recherche et les favoris.** L'accueil annonçait 16 cocktails et « Tout voir » en ouvrait 25. *Si faux : une condition dans cxListe.*
- **L'audit VoiceOver compte désormais les cibles de moins de 44 px sur tous les écrans, et 25 écrans rares s'ajoutent aux audits (94 en tout).** Coût nul.
- **levels_test ne parle plus de carte verte ni d'ombre : une seule carte mise en avant, plate.** L'intention reste. *Coût nul.*

## L’accueil

- **Les créations « à tester » ne sont plus suggérées par défaut (réglage « Créations à tester » inversé).** Priorité à la véracité, l'audit montrait trois créations jamais goûtées dans les suggestions. *Coût si faux : un interrupteur à remettre.*
- **Le trophée « Fin gourmet » (accords mets) est retiré, même gagné.** Il récompensait un écran qui n'existe plus. *Coût si faux : un trophée de moins au compteur.*
- **L'alcoolémie passe d'une carte à une pastille près du titre ; « Ajouter une boisson » est dans son détail.** Une seule chose à la fois sur l'accueil. *Coût si faux : un toucher de plus.*
- **Bouton noir ou blanc sur les affiches, pas jaune.** Le jaune se bat avec la couleur du verre. *Coût si faux : une ligne de CSS.*
- **Les onglets « De saison », « Le saviez-vous » et « Sans alcool » de l'accueil disparaissent avec les cartes à retourner ; saison et sans alcool restent des filtres de Cocktails.** Demande « vraiment simple ». *Coût si faux : un filtre à ouvrir.*

## Le Labo

- **(2.1) Les bitters et les sirops sont dans la rangée des extras, les jus dans celle des softs.** Trois rangées demandées : ce qui est la base, ce qui allonge, ce qui ajuste. *Si faux : une ligne, `lbRangDe`.*
- **(2.1) Le Bar garde sa grille ; seules les rangées du Labo glissent.** Au Bar, tout voir d'un coup sert à savoir ce qu'il reste. *Si faux : reprendre `.lb-ra` dans le Bar.*
- **(2.1) Les quatre trophées des défis partent, même gagnés ; les scores des défis restent dans les données.** Ils récompensaient un écran qui n'existe plus. *Si faux : un trophée de moins au compteur.*

- **Le moteur du Labo (v164, v168 et les retouches v146 à v179) est réuni dans socle/labo2.js, huit fichiers de versions supprimés.** Une seule écriture au lieu de dix enveloppes ; notes identiques avant et après sur m3, m5 à m10, recaudit et formulas. *Si faux : les anciens fichiers sont dans git.*
- **Un seul conseil à la fois, caché à partir de 85 points.** La demande « vraiment simple » ; tout le reste est dans l'analyse, au toucher. *Si faux : un seuil dans lbConseil.*
- **Le verre choisi par Zeste grandit dès qu'il déborde, sans la tolérance de 3 % d'avant.** Il refusait les derniers millilitres au lieu de prendre un verre plus grand ; m10 donne 700 conseils au lieu de 692, aucun ne baisse la note. *Si faux : un facteur dans v141.*
- **Le décor et la méthode choisis par Zeste comptent dans l'essai d'un versement ou d'un conseil (mUser:1 ajouté aux mélanges faits main des tests du moteur).** Le conseil affiché doit être celui qui monte vraiment la note. *Si faux : un écart de quelques points.*
- **La note chiffrée n'apparaît qu'en servant, un mot suffit pendant qu'on compose ; les quatre sous-notes sont derrière ce mot.** Moins de chiffres à l'écran. *Si faux : une ligne dans lbPanneau.*
- **Verre animé (vagues, bulles, glaçons flottants), vague de versement et changement de forme retirés ; le niveau monte et s'arrête.** « cheap » pour la lumière, et une animation sans fin par écran. *Si faux : dans git (v146, v148, v154, v179).*
- **« Plus de place » ne se dit qu'au versement refusé ; après un changement de verre ou de glace, c'est le conseil qui propose d'ajuster.** Un seul message à la fois. *Coût nul si faux.*
- **Confettis à partir de 97 points et non 85.** Réservés aux vraies réussites. *Si faux : LAB_FETE.*
- **Sur les écrans très courts, verre plus petit, conseil sans son explication, une ligne et demie de doses au moins.** Il reste toujours des bouteilles à toucher. *Coût nul si faux.*
- **« Aperçu d'un moment » quitte Apparence pour Suggestions et s'appelle « Moment », sans pictos ni descriptions de ciel.** Il ne change plus que les suggestions. *Si faux : une ligne dans v137.*
- **Accueil, au plus deux lignes d'ingrédients sous le nom et pas de ligne « Alors, ce … ? » sur les écrans de moins de 600 px de haut.** 254 affiches sur 382 cachaient le bouton « Préparer » sur le plus petit iPhone. *Coût nul si faux.*

## Les finitions

- **Les cinq onglets ont le même en-tête, et l'engrenage du Profil défile avec le titre.** Le haut sautait d'un onglet à l'autre. *Si faux : la fonction nav de ui.js.*
- **Les noms cachés derrière les bouteilles du panneau s'effacent au lieu de décaler la grille.** Rien ne bouge sous le doigt. *Coût nul si faux.*
- **« encore N verres » additionne les verres entiers de chaque bouteille, et non le total des restes.** Deux fonds de 2 cl ne font pas un verre de 4. *Si faux : fbVerres et glassesLeft.*
- **La couleur d'un mélange suit la loi de Kubelka-Munk au lieu de la moyenne.** La moyenne donnait des gris qu'aucun verre ne montre. *Si faux : labBlendCol.*
- **Seuls les mots longs se coupent, et des virgules remplacent les points médians dans tous les textes.** Lecture plus simple. *Coût nul si faux ; deux libellés de tests adaptés.*
- **Un deuxième toucher au même endroit dans les 0,4 s après la fermeture d'une feuille ne compte pas, et « J'en ai racheté une » attend 0,6 s.** La croix fermait deux feuilles et l'achat comptait double. *Si faux : un toucher à refaire.*
- **tests/fuzz.py réécrit pour les nouveaux écrans, avec 500 gestes au hasard sur ce qui est vraiment sous le doigt.** L'ancien appelait des écrans disparus ; plus de 50 000 gestes sans erreur en séries longues. *Coût nul.*
- **Les verres secs entrent dans l'historique du Profil, avec leur dose.** « Je me sers » les notait mais aucun écran ne les montrait. *Si faux : carnetVerres.*
- **« Annuler » l'ajout d'une bouteille ferme aussi ses feuilles ouvertes.** Ses boutons plantaient. *Coût nul si faux.*
- **Le test de mise à jour attend l'annonce au lieu d'un délai fixe.** Il échouait quand la machine était chargée ; vérifié, il échoue toujours sans annonce. *Coût nul.*
- **Une balise de description (claude:search) dans build.sh.** Demandée par les règles de publication des pages ; rien d'autre ne change dans le fichier construit. *Coût nul.*
- **La batterie de tests/all.sh a été lancée en parties parallèles (61 tests, socle, contraste, VoiceOver, ESLint, WebKit, gestes au hasard) puis dist copié à la racine.** Même contenu, plus rapide. *Coût nul.*

## La relecture finale

- **« J'ai une sauvegarde » ajouté au premier écran.** C'est là qu'on arrive avec un téléphone neuf ou des données effacées. *Si faux : un bouton à retirer dans v127.js.*
- **Les idées d'achat finissent la dernière rangée au lieu d'être toujours trois.** Plus de silhouette isolée ; avec 5 bouteilles, une seule idée, la meilleure. *Si faux : fbRange.*
- **Pas de synchronisation entre l'app en service et l'essai ; la sauvegarde fait le passage.** Comme avant entre deux appareils. *Si faux : une nouvelle fonction.*
- **Une sauvegarde de la 2.0 rouverte dans la 1.86 garde les niveaux au quart mais pas le détail par bouteille.** Revenir en arrière est une exception, et la 2.0 retrouve tout si on ne restaure pas. *Si faux : rien à récupérer dans l'ancienne version.*
- **Le nombre de bouteilles est le même partout : chacune compte si elle a encore quelque chose, sans les softs ni le frais.** Trois gins comptent pour trois, y compris dans les trophées et l'espace de stockage. *Si faux : barCount.*
- **Si claude.ai refuse d'enregistrer la sauvegarde, l'app montre le texte à copier au lieu d'annoncer « Sauvegarde prête ».** Une page y est incapable de télécharger seule : l'annonce était fausse. *Coût nul si faux.*
- **Le matin, l'accueil ne propose toujours rien à boire.** Règle de la 1.27, gardée. *Si faux : une ligne dans acAffiches.*
- **« encore N verres » reste une estimation sur la dose moyenne des recettes.** La réglette corrige à tout moment. *Si faux : caveGlasses.*
- **Cocktails et Profil gardent leur mise en page (couleurs et police refaites).** Étapes suivantes de la direction A, non demandées ici. *Si faux : le chantier suivant.*
- **Les variantes sont regroupées à la main, sans relecture extérieure.** À relire par le propriétaire. *Si faux : une ligne par cocktail dans variantes.js.*

## Petits défauts connus, laissés pour plus tard

- Deux anciennes polices encore dans assets/fonts, hors du fichier livré.
- Si une restauration échoue en plein milieu, la liste des créations ne se refait qu'au lancement suivant (rien n'est perdu ; aucun cas connu).
- Les modules des versions 1.17 à 1.86 restent séparés ; à réunir écran par écran, comme le Labo.
- Profil > Derniers verres montre les 60 derniers verres, sans suite.

## Version 2.2 : Bar en rangées, Cocktails et Profil

- **Bar en trois rangées, comme au Labo.** On ne voit plus toutes les bouteilles d'un coup, mais elles sont plus grandes. *Si faux : fbRangees dans bar.js.*
- **Cocktails : des rangées au lieu d'une longue liste ; les vues Goût, Lignées et Monde derrière « Explorer ».** *Si faux : CX_RANGS dans cocktails.js.*
- **Profil : « Ton prochain coup de cœur » retiré.** Dire quoi boire est le rôle d'Aujourd'hui. *Si faux : une rangée dans profil.js.*
- **Le panneau du goût prend la couleur du cocktail le mieux noté.** Même règle que les fiches. *Si faux : pfGout.*
- **La dose d'un verre sec n'est plus écrite dans « Derniers verres », seulement sa date.** Elle compte toujours dans l'alcoolémie. *Si faux : pfVerre.*
- **La ligne pointillée « moyenne des cocktails » n'est plus sur le dessin du goût du Profil.** Rien ne l'expliquait. *Si faux : pfGout.*
- **Médaille qui rebondit et dessin du goût qui se déploie : retirés.** Une animation ne répond plus qu'à un toucher. *Coût nul si faux.*

## Version 2.3 : plus de « Préparer » pas à pas

- **L'écran « Préparer » est supprimé, pas redessiné.** La fiche montre déjà le verre et les doses ; il répétait tout. *Si faux : à reconstruire, mais plus sous forme d'étapes.*
- **« Je me sers » devient le bouton principal de la fiche.** *Si faux : rePied dans recette.js.*
- **Sur les affiches d'Aujourd'hui, le bouton est « Voir la recette », pas « Je me sers ».** Noter un verre d'un toucher sans avoir vu les doses serait trop facile à faire par erreur. *Si faux : une ligne dans accueil.js.*
- **Plus de minuteur.** La durée (12 s, 30 s) est écrite en gras dans la phrase. *Coût faible si faux.*
- **La vague de couleur et son réglage sont partis avec « Préparer ».** *Si faux : v188.js est dans l'historique.*
- **La note après dégustation (« trop sucré », « pas assez acide ») n'est plus demandée à la fin.** Le rappel de l'accueil et « Ta version », dans « En savoir plus », font ce travail. *Si faux : à rebrancher sur le reçu.*
- **Le blanc d'œuf facultatif est dit comme tel** : la mousse sans glace n'est demandée que si on en met.

## Version 2.4 : réglages et aperçu

- **Les réglages tiennent sur une page ; chaque ligne s'ouvre sur place au lieu d'ouvrir une feuille.** *Si faux : RG_L dans reglages.js.*
- **Sept interrupteurs d'animations remplacés par trois niveaux, plus l'animation d'ouverture.** Un réglage personnalisé d'avant est gardé tant qu'on ne choisit pas un niveau. *Si faux : une ligne par animation dans RG_L.*
- **L'écran « Espace de stockage » est devenu une phrase dans « Sauvegarde ».** La taille de la copie de secours et le total de l'appareil ne sont plus affichés ; la copie de secours existe toujours. *Coût faible si faux.*
- **« Écouter un exemple » retiré** : choisir un volume fait déjà entendre un son. *Coût nul si faux.*
- **« Toujours chez toi » montre les produits et marque « jamais » ceux que tu n'as pas,** au lieu de 22 interrupteurs. *Si faux : rgBases.*
- **Le quiz de goût reste dans Paramètres.** *Coût nul si faux.*
- **L'aperçu reprend le haut de la fiche, sans la méthode.** Pour elle, il y a « Voir la recette ». *Si faux : recPeek dans v182.js.*

## Version 2.5 : boutons souples et barre en verre

- **Le verre n'est que sur la barre d'onglets.** Sur un fond noir ou blanc uni, un bouton en verre ressemble à un rond gris. *Si faux : ajouter le même fond à .fb-plusb.*
- **Verre dépoli, sans effet de loupe.** Safari ne le permet pas aux pages web. *Coût nul si faux.*
- **La goutte de l'onglet ouvert se traîne du doigt,** l'onglet change quand on lâche. *Si faux : tcGoutte dans toucher.js.*
- **Les affiches d'Aujourd'hui descendent jusqu'en bas de l'écran,** pour que leur couleur passe sous le verre. *Si faux : .ac-p dans facade.css.*
- **Barre un peu plus basse et verre du Labo un peu plus petit sur les petits iPhone,** pour garder des bouteilles à toucher en gros texte. *Coût faible si faux.*
- **La fluidité du flou n'est pas mesurée sur un vrai iPhone.** S'il accroche, on garde la déformation et on l'enlève.

## Version 2.6 : barre plus transparente

- **« + transparent » est compris comme « plus transparent », pour la barre d'onglets,** pas comme le bouton « + ». Sur un fond uni, un « + » transparent perdrait son rond. *Si faux : .fb-plusb dans facade.css.*
- **La transparence s'arrête là où les onglets cessent d'être lisibles.** *Si faux : --verre dans style.css.*
- **Seuls les boutons ronds s'étirent vers le doigt ; les grands gonflent et rebondissent.** Sur les affiches et dans les listes, un grand bouton doit laisser la page défiler. *Si faux : TC_ROND dans toucher.js.*

## Version 2.7 : barre d'état

- **Une bande invisible en haut donne sa couleur à la barre d'état de l'iPhone.** N'agit que si Zeste est ouverte directement (Safari, écran d'accueil), pas dans la page claude.ai. *Si faux : #etat dans style.css.*
