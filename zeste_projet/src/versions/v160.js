// ================= ZESTE 1.59 : lot A→G (rendu) =================
// F18 — Profil : titre, phrase et radar viennent tous du vecteur de goût final du modèle (getModel().DIR : notes, quiz, « Ta version »).
// Avant : titre = DIR, phrase = écart des notes à 2,5 (tasteVector().dir), radar = profil absolu des cocktails aimés → contradictions.
function tasteAxes(){ const M=getModel(); if(!M||M.n<2) return null; const D=M.DIR, mx=Math.max(...D.map(Math.abs)); if(!(mx>0.005)) return null;
  const s=D.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]), th=mx*0.25;
  return {D, mx, plus:s.filter(x=>x[0]>Math.max(th,0.005)).slice(0,3).map(x=>x[1]), minus:s.filter(x=>x[0]<-Math.max(th,0.005)).slice(-2).reverse().map(x=>x[1])}; }
function tasteRadar(){ const A=tasteAxes(); if(!A) return null; const av=avgProfile(), k=0.3/A.mx; return A.D.map((v,i)=>clamp01(av[i]+v*k)); }
function tasteSentence(){ const A=tasteAxes(); if(!A) return ""; const n=i=>DIMS[i].toLowerCase(); let out="";
  if(A.plus.length) out+="Tu aimes ce qui est "+joinFr(A.plus.map(n)); if(A.minus.length) out+=(out?", un peu moins ce qui est ":"Tu aimes moins ce qui est ")+joinFr(A.minus.map(n));
  return out? out+".":""; }
// F19 — Labo : « Conseillé » = ce que choisit « Auto ». Avant, le badge montrait labReco (le style seul) alors qu'Auto passait
// ensuite par l'échelle glace/contenance de v141 et pouvait prendre un autre verre. Une seule source : le choix automatique.
{ const _lg=labGlass;
  labGlass=function(){ const M=mixState(), mine=M.g; let auto;
    if(mine){ M.g=null; try{ auto=_lg().g; } finally { M.g=mine; } }
    const r=_lg(); if(!mine) auto=r.g;
    return auto===r.rec.g? r : Object.assign({},r,{rec:Object.assign({},r.rec,{g:auto})}); }; }
