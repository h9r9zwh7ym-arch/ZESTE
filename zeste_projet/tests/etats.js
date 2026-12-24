// Écrans et états mesurés par contrast.js (contraste) et a11y.js (VoiceOver, taille des cibles) : [nom, ce qu'on fait dans l'app].
// Chaque nouvel écran s'ajoute ici une fois, et passe dans les deux audits.
const G=(n,q,k)=>({u:"g"+k,id:"gin",n,v:700,q,o:0,b:0,l:k,p:0});
module.exports={
  // l'écran est posé : une demi-seconde au moins, puis plus aucune animation courte en cours
  pose:async p=>{ await p.waitForTimeout(500); await p.waitForFunction(()=>document.getAnimations().every(a=>{ const t=a.effect&&a.effect.getTiming(); return a.playState!=="running"||!t||t.iterations===Infinity||t.duration>2000; }),null,{timeout:3000}).catch(()=>{}); },
  depart:{v:1,t:1,quizSkip:1,settings:{unit:"cl",fx:{splash:false}},stock:{gin:4,campari:3,vermouth_rouge:2,bourbon:3,cognac:0,prosecco:3,tonic:1,cola:0},opened:{prosecco:Date.now()-2*864e5},
    bottles:[G("",500,1),G("Hendrick’s",300,3),G("Bombay Sapphire",700,2)],ratings:{negroni:5,mojito:2,daiquiri:4}},
  etats:[
    ["aujourd’hui",()=>switchTab("today")],["cocktails",()=>switchTab("cocktails")],["bar",()=>switchTab("bar")],["labo",()=>switchTab("labo")],["profil",()=>switchTab("profil")],
    ["fiche",()=>recSheet("negroni")],["fiche, citron vert et sucre",()=>{ closeAll(); recSheet("daiquiri"); }],["fiche, dix ingrédients et manques",()=>{ closeAll(); recSheet("zombie"); }],["fiche, violet",()=>{ closeAll(); recSheet("aviation"); }],["fiche, brun",()=>{ closeAll(); recSheet("espresso_martini"); }],
    ["fiche, jaune",()=>{ closeAll(); recSheet("martini"); }],["fiche, création à tester",()=>{ closeAll(); recSheet(RECS.find(r=>r.cr).id); }],["fiche, ta version et cœur",()=>{ closeAll(); S.fav=["margarita"]; S.adj={margarita:{f:1,s:-1}}; changed(); recSheet("margarita"); }],
    ["en savoir plus",()=>{ closeAll(); recPlus("negroni"); }],["en savoir plus, ta version",()=>{ closeAll(); recPlus("margarita"); }],["en savoir plus, conseil ouvert",()=>{ closeAll(); recPlus("daiquiri"); const d=document.querySelector(".replus details"); if(d) d.open=true; }],
    ["bar, une bouteille",()=>{ closeAll(); switchTab("bar"); fbSel("campari"); }],["bar, une pile",()=>{ fbClear(); fbSel("gin"); }],["bar, deux bouteilles",()=>fbSel("campari")],
    ["bar, à finir",()=>{ fbClear(); fbSel("prosecco"); }],["bar, vide",()=>{ fbClear(); fbSel("cognac"); }],["bar, soft",()=>{ fbClear(); fbSel("tonic"); }],["bar, idée d’achat",()=>{ fbClear(); document.querySelector('#v-bar [data-a="fbidee"]').click(); }],
    ["ajouter",()=>{ fbClear(); addSheet(); }],["ajouter, recherche",()=>{ const i=document.getElementById("aq"); i.value="gin"; i.oninput(); }],["ajouter, inconnu",()=>{ const i=document.getElementById("aq"); i.value="zzz"; i.oninput(); }],
    ["bouteille personnalisée",()=>{ closeAll(); persoSheet("Gin du Valais"); }],["bouteille sans alcool choisi",()=>{ closeAll(); persoSheet(""); document.getElementById("pa").value="400"; document.getElementById("pa").dispatchEvent(new Event("input",{bubbles:true})); }],
    ["fiche d’une bouteille",()=>{ closeAll(); btSheet("g3"); }],["fiche d’une bouteille à finir",()=>{ closeAll(); btSheet(caveOf("prosecco")[0].u); }],["fiche d’un alcool",()=>{ closeAll(); ingSheet("gin"); }],
    ["je me sers",()=>{ closeAll(); servirSheet(); }],["reçu d’un cocktail",()=>{ closeAll(); recuShow(servirCocktail("negroni")); }],["reçu d’un verre sec",()=>recuShow(servirSec("g3"))]
  ]};
