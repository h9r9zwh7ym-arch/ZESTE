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
  ],
  // (2.0) les écrans pas encore refaits : onglets, réglages, feuilles et plein écran, dans une page à part.
  // « trophées » ne dépend d'aucun état d'avant : la liste se coupe là, pour la mesurer dans deux pages à la fois.
  autres:[
    ["paramètres",()=>settingsSheet()],["réglages, apparence",()=>ACT.setgroup({g:"look"})],["réglages, sons",()=>{ closeSheet(); ACT.setgroup({g:"snd"}); }],["réglages, suggestions",()=>{ closeSheet(); ACT.setgroup({g:"reco"}); }],
    ["réglages, bar",()=>{ closeSheet(); ACT.setgroup({g:"bar"}); }],["réglages, données",()=>{ closeSheet(); ACT.setgroup({g:"data"}); }],["animations",()=>{ closeSheet(); fxSheet(); }],["à propos",()=>{ closeSheet(); ACT.about(); }],["moment affiché",()=>{ closeAll(); momentSheet(); }],
    ["cocktails, radar",()=>{ closeAll(); switchTab("cocktails"); ACT.cmode2({v:"radar"}); }],["cocktails, lignées",()=>ACT.cmode2({v:"tree"})],["cocktails, monde",()=>ACT.cmode2({v:"world"})],["une ville",()=>citySheet(0)],["filtres",()=>{ closeAll(); ACT.cmode2({v:"list"}); filterSheet(); }],
    ["surprends-moi",()=>{ closeAll(); switchTab("today"); roulette(); }],["une occasion",()=>{ closeOverlay(); closeAll(); occasionSheet("valentin"); }],
    ["labo, un mélange",()=>{ closeAll(); S.mix={items:[{id:"gin",q:45},{id:"campari",q:30},{id:"vermouth_rouge",q:30}],m:"stir",gar:["zo"]}; changed(); switchTab("labo"); }],["labo, fait maison",()=>ACT.lt({t:"home"})],["une technique",()=>techSheet("sirops")],["une préparation",()=>{ closeAll(); newPrepSheet(); }],
    ["trophées",()=>{ closeAll(); switchTab("profil"); allTrophiesSheet(); }],["un trophée",()=>trophySheet("fam")],["alcoolémie",()=>{ closeAll(); bacDetailSheet(); }],["ajouter une boisson",()=>{ closeAll(); bacAddSheet(); }],["duels",()=>{ closeAll(); duelSheet(); }],["carnet",()=>{ closeAll(); carnetSheet("hist"); }],
    ["préparer, les verres",()=>{ closeAll(); barMode("negroni"); }],["préparer, une étape",()=>{ BM.i=2; paintBM(); }],["préparer, la fin",()=>{ BM.i=bmSteps().length-1; paintBM(); }],
    ["quiz",()=>{ closeOverlay(); openQuiz(); }],["quiz, une question",()=>ACT.qzintro()],["quiz, la fin",()=>{ S.quiz={t:1}; paintQuizEnd(); }],
    ["accueil, le soir",()=>{ closeOverlay(); closeAll(); occActive=()=>[]; ACT.setmoment({v:"soir"}); switchTab("today"); }],["accueil, dernière affiche",()=>{ const a=document.querySelector("#v-today .ac-a"); a.scrollLeft=a.scrollWidth; }],
    ["accueil, une fête",()=>{ occActive=()=>[{o:OCCASIONS.find(o=>o.id==="noel"),days:1}]; dirty.today=1; renderView("today"); const a=document.querySelector("#v-today .ac-a"); a.scrollLeft=a.querySelector('[data-k="fete"]').offsetLeft-60; }],
    ["accueil, un verre à noter et l’alcoolémie",()=>{ S.settings.weightKg=70; S.settings.sex="h"; S.hist=[{id:"americano",t:Date.now()-36e5}]; changed(); }],["accueil, une préparation à finir",()=>{ S.hist=[]; S.preps=[{id:"p1",tpl:"gingembre",d:new Date(Date.now()-13*864e5).toISOString()}]; changed(); }],["accueil, le poids manque",()=>{ S.preps=[]; delete S.settings.weightKg; S.drinks=[{id:"b",t:Date.now()-36e5,ml:330,abv:5}]; changed(); }],["aperçu, appui long",()=>recPeek("negroni")],
    ["récap de l’année",()=>{ closeAll(); S.hist=["negroni","negroni","mojito","daiquiri"].map((id,k)=>({id,t:Date.now()-k*864e5})); changed(); openRewind(); }],["récap, ton cocktail",()=>rwShow(1)],["récap, ton alcool",()=>rwShow(2)],["récap, tes familles",()=>rwShow(3)],["récap, la fin",()=>rwShow(RW.slides.length-1)],
    ["trophée débloqué",()=>{ rwClose(); TRO_Q=["fam"]; TRO_SHOW=false; showTrophy(); }],["labo, servi",()=>{ document.querySelector(".tro-pop").click(); S.mix={items:[{id:"gin",q:45},{id:"campari",q:30},{id:"vermouth_rouge",q:30}],m:"stir",gar:["zo"]}; changed(); switchTab("labo"); openServe(); svSkip(); }],
    ["accueil, le matin",()=>{ svClose(); ACT.setmoment({v:"matin"}); switchTab("today"); }],["accueil, bar vide",()=>{ S.stock={}; S.bottles=[]; ACT.setmoment({v:"soir"}); }],["accueil, rien de faisable",()=>{ S.stock={vermouth_rouge:3}; S.settings.nobasic=["eau_gazeuse","citron","citron_vert","orange","oeuf","blanc_oeuf"]; SREV++; STC={}; MEMO={}; changed(); }]
  ]};
