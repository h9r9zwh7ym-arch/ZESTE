// ================= ZESTE 1.38 : chaque chose à sa place =================
// Un rôle par onglet : Aujourd'hui = que boire maintenant ; Cocktails = chercher ; Bar = ce que j'ai ;
// Labo = créer et fabriquer ; Profil = moi (goûts, historique, trophées, récaps). Une information à un seul endroit.

// ---------- Paramètres › Suggestions : l'explication rejoint les réglages qu'elle éclaire ----------
{ const g=SET_GROUPS.reco, body=g[2]; g[2]=()=>body()+(typeof guideHTML==="function"?guideHTML():""); }
