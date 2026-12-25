// ================= ZESTE 1.79 : les vrais verres =================
// Quatre verres de plus (leur dessin : facade/dessins.js) : Nick & Nora, petit verre à pied des cocktails remués servis sans glace (Martinez,
// Last Word…) ; julep, timbale en métal givré ; hurricane, grand verre en tulipe (Hurricane, Piña Colada) ; tiki, chope en céramique.
// Ils sont proposés au Labo et attribués aux recettes qui y sont servies traditionnellement.
Object.assign(GNAME,{nick:"Nick & Nora",julep:"Julep",hurricane:"Hurricane",tiki:"Tiki"});
Object.assign(GLASSES,{nick:"un verre Nick & Nora",julep:"une timbale à julep",hurricane:"un verre hurricane",tiki:"une chope tiki"});
Object.assign(GNAME_SHORT,{nick:"verre",julep:"timbale",hurricane:"verre",tiki:"chope"});
// Labo : choix et contenances (Nick & Nora 15 cl, julep 35 cl, hurricane 45 cl, tiki 45 cl)
[["nick","Nick & Nora",150],["julep","Julep",350],["hurricane","Hurricane",450],["tiki","Tiki",450]].forEach(x=>{ if(!LGLASS.some(y=>y[0]===x[0])){ LGLASS.push(x); LCAP[x[0]]=x[2]; } });
// Recettes servies traditionnellement dans ces verres
const GLASS_FIX={nick:["martinez","last_word","hanky_panky","bijou","tuxedo"],julep:["mint_julep"],hurricane:["hurricane","pina_colada"],tiki:["zombie","scorpion","painkiller","fog_cutter","navy_grog"]};
function applyGlassFix(){ Object.entries(GLASS_FIX).forEach(([g,ids])=>ids.forEach(id=>{ const r=RMAP[id]; if(r&&r.g!==g){ r.g=g; delete r._m; delete r._sh; } })); }
applyGlassFix();
{ const _b=buildRecipes; buildRecipes=function(){ const r=_b.apply(this,arguments); applyGlassFix(); return r; }; }
