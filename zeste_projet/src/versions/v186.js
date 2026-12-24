// ================= ZESTE 1.83 : format paysage et grands écrans =================
// En paysage sur iPhone (hauteur ≤ 540 px) et sur les grands écrans (iPad, ordinateur : largeur ≥ 1000 px), la barre
// d'onglets devient un rail vertical à gauche, l'accueil met le verre à côté du texte, et le Labo passe en deux
// colonnes (la scène du verre reste en place à gauche pendant qu'on compose à droite). Tout est en CSS (style.css,
// bloc « 1.83 »). Ici, seulement la rotation : la barre change de forme d'un coup (classe tb-snap), et le mini-verre du
// Labo se recalcule quand iOS a fini sa mise en page.
{ let t=[]; const re=()=>{ const tb=document.querySelector(".tabbar"); if(tb) tb.classList.add("tb-snap"); t.forEach(clearTimeout);
    const go=()=>{ try{ if(typeof miniSync==="function") miniSync(); }catch(e){} };
    requestAnimationFrame(go); t=[setTimeout(go,150),setTimeout(go,400),setTimeout(()=>{ go(); requestAnimationFrame(()=>tb&&tb.classList.remove("tb-snap")); },700)]; };
  addEventListener("resize",re); addEventListener("orientationchange",re); }
