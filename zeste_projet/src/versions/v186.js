// ================= ZESTE 1.83 : format paysage et grands écrans =================
// En paysage sur iPhone (hauteur ≤ 540 px) et sur les grands écrans (iPad, ordinateur : largeur ≥ 1000 px), la barre
// d'onglets devient un rail vertical à gauche, l'accueil met le verre à côté du texte, le Bar et le Labo passent en deux
// colonnes. Tout est en CSS (style.css, bloc « 1.83 », et facade.css). Ici, seulement la rotation : la barre change de forme
// d'un coup (classe tb-snap).
{ let t=0; const re=()=>{ const tb=document.querySelector(".tabbar"); if(!tb) return; tb.classList.add("tb-snap"); clearTimeout(t); t=setTimeout(()=>requestAnimationFrame(()=>tb.classList.remove("tb-snap")),700); };
  addEventListener("resize",re); addEventListener("orientationchange",re); }
