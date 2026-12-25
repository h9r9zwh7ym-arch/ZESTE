// ================= 1.62 (C) : le mot de la note, les seuils =================
// Mots : Déséquilibré < 40, Buvable 40-69, Réussi 70-84, Excellent ≥ 85 (« Proche d'un classique » ne reste que dans « Ça ressemble à »).
labGrade=function(s){ return s>=85?["Excellent","trophy"]:s>=70?["Réussi","medal"]:s>=40?["Buvable","thumbs-up"]:["Déséquilibré","wrench"]; };

// ---------- Seuils (point 10), recalés sur la distribution v3 (tests/m9.js, mélanges aléatoires plausibles) ----------
// ≥ 95 : ~25 % des mélanges ; ≥ 97 : ~22 % ; 100 : ~20 % (la rareté est bornée : un mélange plausible sur cinq atteint 100).
Object.assign(CHAL_MIN,{ing:95,mini:95,long:95,light:95,swiss:97,red:97,zero:97,deco:97,bitter:97,strong:97,bubbles:97,mystery:100,five:100,perfect:100});
{ const T=TROPHIES.find(t=>t[0]==="labpro"); if(T){ T[2]="Obtiens 97/100 au labo"; T[3]=97; } }
LAB_FETE=97;
