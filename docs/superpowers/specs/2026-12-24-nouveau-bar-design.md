# Zeste, nouvelle façade, étape 1 : le Bar, l'ajout et la recette

Conception approuvée le 24 décembre 2026 (« direction A c'est super, tes idées sont bien »), avec les ajouts du propriétaire ci-dessous.

## Pourquoi

L'app est jugée « brouillon », « pas intuitive », « faite en vitesse à l'IA », avec « une avalanche d'infos ». Le moteur (recettes, doses, calculs) est bon ; c'est l'affichage qui empile soixante versions. On refait donc la façade écran par écran, en commençant par le Bar, « presque la plus importante » section.

Ce qui doit être vrai à la fin : on ouvre le Bar, on voit tout ce qu'on a et où ça en est (donc ce qu'il faut racheter), on touche une bouteille, on voit quoi en faire ; on se sert, la bouteille descend toute seule.

## Ce que le propriétaire a décidé

1. Direction A : refaire la façade, garder les recettes, les calculs et les données.
2. Plusieurs bouteilles du même alcool (« plusieurs variantes de gin, plusieurs rhums ou whiskys »), chacune avec son niveau.
3. Au magasin, Zeste dit s'il faut racheter tel ou tel alcool.
4. Noter vite ce qu'on boit (« un gin tonic ou un verre de whisky ») : l'app calcule ce que ça a consommé et fait descendre la bouteille.
5. Toujours pouvoir corriger le niveau d'une bouteille à la main.
6. Pouvoir désactiver les « +3 », « +4 » (cocktails débloqués par un achat).
7. Couleurs : base noir et blanc selon le thème, gris clair ou foncé possible, look premium. Ni bleu clair ni bleu marine.
8. Pas de lumière dessinée sur le fond noir (« un peu cheap »), pas d'étagère en métal : « un look moderne, vraiment ».
9. À garder tel quel : les fiches cocktails qui prennent la couleur du verre, et le reste de la maquette.
10. Les favoris viendront plus tard (le cœur actuel reste).
11. Les bouteilles d'un même alcool se rangent sous une seule et se déplient quand on la touche (demandé pendant les travaux, le 24 décembre).
12. Pas de page « Au magasin » : « je verrais moi même qu'est ce qui est vide ou non » (le 24 décembre, annule le point 3 sous cette forme ; le Bar montre l'état de chaque bouteille).
13. Pouvoir ajouter une bouteille que l'app ne connaît pas : l'alcool, le nom, la contenance, le degré et quelques profils aromatiques, « pas une monstre liste indigeste ». Bouteilles à prévoir d'office : les gins Larusée, Gordon's et Bombay, les whiskys tourbés d'Écosse (Caol Ila, Talisker, Lagavulin), des rhums comme Bacardi et Havana Club.

## Buts, non-buts, à éviter

- **Buts** : les points 2 à 9 dans la vraie app, avec les données existantes reprises sans perte.
- **Hors de cette étape** : regrouper les variantes dans l'onglet Cocktails (étape 2, à faire valider), Ce soir (étape 3), Labo et Profil (étape 4), un écran de favoris.
- **Ce qui serait un échec** : perdre un bar enregistré ; une dose inventée ; une étape de confirmation à chaque verre noté ; un Bar qui redevient une liste de réglages ; des cartes grises toutes pareilles.

## Contraintes

- iPhone, Safari, un seul fichier HTML, tout reste sur l'appareil.
- Véracité : aucune recette ni dose modifiée. Les 33 créations restent « à tester » et ne comptent pas dans les totaux du Bar.
- Règles du projet : cibles de 44 px, contraste 4,5:1, rien sous 12 px, 45 actions visibles au plus dans le Bar (règle réexaminée plus bas), VoiceOver, mouvement réduit.
- Ne pas remplacer l'app en service ni `main` sans accord explicite : livraison en version d'essai séparée.

## Approches envisagées

| | Principe | Coût |
|---|---|---|
| **1. Une cave à côté du stock (retenue)** | Les bouteilles vivent dans `S.bottles`. `S.stock`, lu à 65 endroits, devient un résultat calculé (0 à 4) à partir d'elles. | Une passerelle à tester dans les deux sens. |
| 2. Remplacer `S.stock` partout | Plus pur. | 65 endroits à réécrire dans des écrans qui seront refaits de toute façon ; les anciennes sauvegardes ne se relisent plus. |
| 3. Un faux ingrédient par bouteille (gin 2, gin 3) | Rapide. | Fausse les recettes, les suggestions et les totaux. |

L'approche 1 est mon choix : le moteur ne bouge pas, une sauvegarde passe de l'ancienne version à la nouvelle et inversement.

Pour l'affichage : un module neuf par écran, dans `src/facade/`, au lieu d'une couche de plus. L'ancienne fiche recette reste accessible derrière « En savoir plus », donc aucune fonction ne disparaît.

## Le Bar

**Fond.** Blanc pur ou noir pur, rien d'autre : pas d'étagère, pas de dégradé, pas de cadre. Les bouteilles sont posées dessus comme des produits, six par rangée, le nom dessous. La couleur n'arrive que quand on touche.

**En tête.** « 55 cocktails », « avec tes 28 bouteilles », et un bouton + pour ajouter.

**Une bouteille** montre son niveau réel, son nom (ou son type), et une pastille rouge « 1 j » si elle doit être finie vite. Une bouteille vide devient une silhouette grise marquée « vide ». Les idées d'achat sont les mêmes silhouettes, marquées « +5 ».

**Plusieurs bouteilles du même alcool** tiennent en une place : celle en cours devant, une ou deux autres qui dépassent derrière, le nom de l'alcool et « 3 bouteilles » dessous. C'est la bonne unité, puisqu'une recette demande du gin et pas telle bouteille. Trois règles, qui sont mes choix :

- La pile se déplie dans le panneau du bas, pas dans la grille : rien ne bouge autour, et les cocktails arrivent à la même touche.
- Seules les bouteilles interchangeables s'empilent. Un bourbon et un scotch restent deux places, parce que les recettes les distinguent.
- La pile garde les signaux de ce qu'elle cache : la pastille « 1 j » vient de la bouteille la plus pressée. Une bouteille vide ne compte pas dans la pile, et ne prend une silhouette que si l'alcool est vide en entier.

**Toucher une bouteille** : un panneau monte, à la couleur du liquide. Il montre la bouteille en grand, « Encore 12 verres », une réglette pour corriger le niveau, puis les verres possibles : d'abord « Sec », puis les cocktails faisables. S'il y a plusieurs bouteilles de cet alcool, elles s'écartent côte à côte dans le panneau, chacune avec son nom et son niveau : en toucher une la choisit pour la réglette et pour le prochain verre. Les bouteilles qui ne vont pas avec s'effacent. Toucher une deuxième bouteille de la grille croise les deux (« Gin + Campari »).

**Au repos**, un seul bouton en bas : « Je me sers ».

## Je me sers

- Depuis le Bar : « Je me sers », puis le verre. Les plus fréquents d'abord, puis les bouteilles à boire sèches, puis tout le reste par la recherche. Deux touches.
- Depuis une bouteille : « Sec ». Deux touches.
- Depuis une recette : « Je me sers ». À la fin du pas à pas : automatique.

Aucune confirmation. Le verre est noté tout de suite, un reçu apparaît : ce qui a été pris dans quelle bouteille, ce qu'il en reste, − et + pour le nombre de verres (ou les centilitres d'un verre sec), changer de bouteille s'il y en a plusieurs, Annuler. L'annulation remet exactement ce qui avait été pris.

Règles, qui sont mes choix :

- Dose prise : celle de la recette affichée (ta version si elle existe), multipliée par le nombre de verres. Les ingrédients facultatifs et le rinçage du verre ne comptent pas.
- Bouteille prise : la dernière utilisée de ce type, sinon la plus entamée. Si elle ne suffit pas, la suivante du même type complète.
- Ingrédient manquant remplacé : la dose part de la bouteille de remplacement que l'app proposait déjà.
- Jus, sodas et produits frais restent « j'en ai / je n'en ai plus ».
- Verre sec : 4 cl pour un spiritueux ou une liqueur, 6 cl pour un vermouth ou un porto, 10 cl pour un vin ou des bulles. La dernière dose choisie est retenue pour chaque alcool. Il entre aussi dans l'estimation d'alcoolémie.
- Une bouteille fragile (prosecco, vermouth…) prend sa date d'ouverture au premier verre.

## Corriger à la main

La réglette du panneau et celle de la fiche bouteille règlent le niveau librement, au centilitre près, jusqu'à zéro. Vider une bouteille propose « Annuler ».

## La fiche d'une bouteille

Dessin en grand, nom, contenance (35, 50, 70, 75, 100 cl), ce qu'il reste, prix, « J'en ai racheté une », « Retirer ». Un lien mène à tout ce que l'app sait de cet alcool (conseils, recettes).

## Ajouter

Une recherche et une grille. On tape « gin » ou une marque courante (« Hendrick's ») : une touche, la bouteille pleine arrive dans le Bar. On peut ajouter un deuxième gin de la même façon. Les plus utiles d'abord, avec « +5 » si les idées d'achat sont actives. La liste de marques est à moi : seulement des correspondances sûres (Hendrick's est un gin, Lagavulin un scotch tourbé).

## Une bouteille que l'app ne connaît pas

Au bout de la recherche, toujours : « Ajouter « … » moi-même ». Un seul écran, dans l'ordre où on lit une étiquette :

1. **L'alcool** : les plus courants en bouteilles à toucher, les autres dans une liste.
2. **Le nom.**
3. **La contenance** : 35, 50, 70, 75 ou 100 cl, ou un nombre.
4. **Le degré**, prérempli avec celui de l'alcool.
5. **Le goût** : trois au plus parmi huit (agrumes, fruité, floral, herbacé, épicé, boisé, fumé, doux).

Le degré sert à l'estimation d'alcoolémie de cette bouteille. Les goûts s'affichent là où on choisit entre deux bouteilles du même alcool. La même fiche permet de corriger une bouteille connue. Pour une bouteille connue, le degré et les goûts ne sont préremplis que s'ils ont été vérifiés à la source ; sinon l'app écrit « environ 40 % ».

## Idées d'achat désactivables

Un interrupteur dans Réglages, Mon bar : « Idées d'achat ». Coupé : plus de silhouettes « +5 » dans le Bar, plus de « +5 » dans l'ajout. On peut aussi le couper depuis le panneau qui s'ouvre en touchant une de ces silhouettes.

## La fiche recette

Celle de la maquette : un écran, à la couleur du verre, le nom en grand, les doses sous les bouteilles, les étapes. En bas, toujours à portée : cœur, « Je me sers », « Préparer ». Le nombre de verres se règle au-dessus des doses. « Change une bouteille, change de cocktail » donne les variantes utiles. « En savoir plus » ouvre le reste de l'ancienne fiche : note, remarques, ta version, histoire, profil de goût, coût, partage.

## Ce soir, simplifié

Demandé en cours de route (24 décembre) : « Enlève les propositions de repas, et les petites cartes qu'on retourne. Fait vraiment simple et moderne. »

- **Un seul geste : faire glisser des affiches.** Chaque affiche est une fiche recette vue de loin : la couleur de la boisson, le nom, ce qu'il y a dedans, le verre, la raison, « Préparer ». Toucher l'affiche ouvre la fiche. Le bord de la suivante dépasse : pas de points ni de flèches.
- **Cinq cocktails au plus**, faisables maintenant, un par fiche (jamais deux variantes), jamais une création à tester. La dernière carte mène à tous les autres.
- **Une fête proche** (la règle des dates ne change pas) et **le trimestre écoulé** sont des affiches parmi les autres, pas des blocs en plus.
- **En haut** : le titre, le taux d'alcoolémie tant qu'il n'est pas nul, et le dé « Surprends-moi ». **Une ligne au plus** sous le titre : la note d'un verre récent, sinon une préparation maison qui périme.
- **Rien de faisable** : les affiches montrent ce à quoi il ne manque qu'une chose, et laquelle. **Bar vide** : une affiche qui invite à ajouter une bouteille. **Le matin** : pas de cocktail (décision de la 1.27), une affiche calme.
- **Disparaissent** : À table et ses fiches, Le saviez-vous et sa carte, De saison, le carrousel Sans alcool (il reste un filtre des Cocktails), l'ordre des sections dans les réglages, le trophée des repas. L'histoire des cocktails reste dans « En savoir plus ».
- **L'écran tient sans défiler** sur un iPhone, SE compris, au texte normal.

## Le Labo, simplifié

Demandé au même moment : « Modifie aussi le labo si tu trouve pertinent. »

- **Le Labo marche comme le Bar.** Les bouteilles en grille ; toucher verse une dose, garder le doigt dessus verse en continu. Un panneau monte du bas, à la couleur du mélange : le verre se remplit au niveau réel, un mot dit où on en est, chaque dose a son − et son +, toucher le nombre permet de l'écrire.
- **Un seul conseil à la fois**, celui qui améliore le plus le mélange (règles du moteur inchangées) ; le toucher l'applique.
- **Le service est automatique.** Une ligne le résume (« Tumbler, gros glaçon, zeste d'orange ») ; la toucher ouvre verre, glace, décor, méthode.
- **« Servir »** garde le shaker, le verre qui se remplit et la note qui monte ; le tableau de sous-notes disparaît de cet écran.
- **Derrière le mot** (« Excellent ») : l'analyse complète, les sous-notes, le goût, ce à quoi le mélange ressemble, avec quoi l'accorder, le texte pour une IA.
- **Au repos** : la grille, « Pars d'un cocktail » et une ligne vers les défis de la semaine, qui gardent leurs trophées.
- **Un seul style de verre dans toute l'app** : le Labo prend les verres du Bar, au bon niveau.
- **Fait maison** ne change que d'habit.

## Le reste de l'app pendant les travaux

Mon choix : les autres onglets passent tout de suite au noir et blanc et à la même police, sans changer de structure, pour que l'ensemble se tienne. Deux corrections annoncées dans l'audit en font partie : l'animation d'accueil ne fait plus attendre, et « Préparer » ne clignote plus.

## Données

`S.bottles = [{u, id, n, v, q, o, b, l, p, a, g}]` : identifiant, type, nom, contenance et reste en ml, dates d'ouverture, d'achat et de dernier usage, prix, degré, goûts.

- Au premier lancement, chaque niveau existant devient une bouteille : ½ de gin en 70 cl donne 35 cl. Contenances et prix déjà saisis sont repris.
- `S.stock[type]` reste écrit, calculé depuis les bouteilles. Si un ancien écran l'écrit directement, les bouteilles s'alignent.
- Une entrée d'historique garde ce qu'elle a pris (`x`), pour l'annulation. Un verre sec va dans `S.drinks`, comme les boissons déjà ajoutées à la main.
- Réparation au démarrage et nettoyage des sauvegardes connaissent ces champs.

## Règle des 45 actions

Le budget d'actions du Bar comptait des réglages. Ici chaque bouteille est un objet, pas une option : le test comptera les commandes (boutons hors bouteilles et verres), avec un budget de 12, et vérifiera que les bouteilles tiennent par rangées de six.

## Vérification

Tests d'abord pour la cave, la déduction, l'annulation, et la migration ; puis parcours complets dans Chromium et WebKit, contraste dans les deux thèmes, VoiceOver, mouvement réduit, petit et grand écran, et toute la suite existante. Ce qui n'aura pas été essayé sur un vrai iPhone sera dit.
