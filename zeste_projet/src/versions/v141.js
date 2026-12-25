// ================= ZESTE 1.41 : glace naturelle dans le labo, bar plus simple à lire =================

// ---------- Labo : le verre automatique s'adapte à la glace et à la quantité versée ----------
// Avant : en verre « choisi par le barman », mettre des glaçons gardait la coupe (11,7 cl utiles une fois la glace
// déduite) et le troisième ingrédient était refusé (« Plus de place dans ce verre ! »). Désormais, tant que tu n'as pas
// choisi le verre toi-même, le barman prend un verre qui accepte la glace et qui contient le mélange.
// (1.42) seulement des verres que le score du labo juge bons pour le style (glassOk de labScore)
const ICE_GLASS={long:["highball","vin"],spritz:["vin","highball"],stirred:["rocks"],sour:["rocks"],cremeux:["rocks"]};
{ const _lg=labGlass;
  labGlass=function(){ const r=_lg(), M=mixState(); if(M.g||M.t==="shot") return r;
    const items=mixItems(), st=items.length?labStyle(items,M.m):({long:"long",spritz:"spritz",sec:"stirred"}[M.t]||"sour");
    const ladder=[r.g].concat(ICE_GLASS[st]||["rocks","highball"]).filter((x,i,a)=>a.indexOf(x)===i);
    let cand=ladder;
    if(r.ice&&r.ice!=="none"&&["coupe","martini","flute","shot"].includes(r.g)) cand=ladder.slice(1); // pas de glaçons dans une coupe
    const vol=items.length?labVol(items,M.m,r.ice):0;
    const g=cand.find(x=>vol<=labAvail(x,r.ice)+1e-6)||cand[cand.length-1]; // (2.0) sans marge : sinon les derniers millilitres étaient refusés alors qu'un verre plus grand attendait
    return g===r.g? r : Object.assign({},r,{g}); };
}
// un message « ça déborde » ne reste pas affiché quand ce n'est plus vrai
function hideToast(){ const el=document.getElementById("toast"); if(el){ el.classList.remove("show"); clearTimeout(el._t); } }
