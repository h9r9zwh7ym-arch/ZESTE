// ================= ZESTE 1.39 : hiérarchie visuelle =================
// Trois niveaux par écran, pas plus :
//  1. un point focal (verre du labo, profil de goût) ;
//  2. les sections principales : titre de 22 px et contenu en carte ;
//  3. le reste : petits en-têtes de liste, lignes qui ouvrent une feuille. Pas de grosse carte pour une info secondaire.
Object.assign(ACT,{ gofaisables:()=>{ CF.main="ok"; CF.tout=0; CF.q=""; CF.mode="list"; CF.fam=[]; CF.base=[]; CF.type=[]; CF.x=[]; dirty.cocktails=1; switchTab("cocktails"); } });

