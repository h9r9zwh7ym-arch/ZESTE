// Écrans et états mesurés par contrast.js (contraste) et a11y.js (VoiceOver, taille des cibles) : [nom, ce qu'on fait dans l'app].
// Chaque nouvel écran s'ajoute ici une fois, et passe dans les deux audits. Chaque liste part d'une page neuve.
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
  // le Labo, d'un bout à l'autre
  labo:[
    ["labo, au repos",()=>{ checkTrophies=()=>{}; switchTab("labo"); }],["labo, un verre",()=>{ S.mix={items:[{id:"gin",q:45}]}; changed(); }],["labo, un mélange",()=>{ S.mix={items:[{id:"gin",q:30},{id:"campari",q:30},{id:"vermouth_rouge",q:30}]}; changed(); }],
    ["labo, un conseil",()=>{ S.mix={items:[{id:"gin",q:60},{id:"citron_vert",q:40}]}; changed(); }],["labo, trop plein",()=>{ S.mix={items:[{id:"gin",q:60},{id:"tonic",q:200}],g:"coupe",gUser:1}; changed(); }],["labo, clair",()=>{ S.mix={items:[{id:"gin",q:45},{id:"tonic",q:120}]}; changed(); }],
    ["labo, le service",()=>{ closeAll(); servSheet(); }],["labo, l’analyse",()=>{ closeAll(); anaSheet(); }],
    ["labo, pars d’un cocktail",()=>{ closeAll(); partSheet(); }],["labo, verser autre chose",()=>{ closeAll(); ACT.mixadd({}); }],["labo, un nom",()=>{ closeAll(); nameSheet(); }],
    ["labo, d’après un cocktail",()=>{ closeAll(); ACT.tolab({id:"margarita"}); }],["labo, servi",()=>{ openServe(); svSkip(); }],["labo, fait maison",()=>{ svClose(); ACT.lt({t:"home"}); }],
    ["labo, une technique",()=>techSheet("sirops")],["labo, une préparation à noter",()=>{ closeAll(); newPrepSheet(); }],["labo, préparations en cours",()=>{ closeAll(); S.preps=[{id:"p1",tpl:"gingembre",d:new Date(Date.now()-13*864e5).toISOString()},{id:"p2",tpl:PREP_TPL[0][0],d:new Date().toISOString()}]; changed(); }],["labo, une préparation",()=>ACT.prep({pid:"p1"})]
  ],
  // (2.0) les écrans pas encore refaits : onglets, réglages, feuilles et plein écran, dans une page à part.
  // « trophées » ne dépend d'aucun état d'avant : la liste se coupe là, pour la mesurer dans deux pages à la fois.
  autres:[
    ["paramètres",()=>settingsSheet()],["réglages, apparence",()=>ACT.setgroup({g:"look"})],["réglages, sons",()=>{ closeSheet(); ACT.setgroup({g:"snd"}); }],["réglages, suggestions",()=>{ closeSheet(); ACT.setgroup({g:"reco"}); }],
    ["réglages, bar",()=>{ closeSheet(); ACT.setgroup({g:"bar"}); }],["réglages, données",()=>{ closeSheet(); ACT.setgroup({g:"data"}); }],["animations",()=>{ closeSheet(); fxSheet(); }],["à propos",()=>{ closeSheet(); ACT.about(); }],["moment affiché",()=>{ closeAll(); momentSheet(); }],
    ["cocktails, radar",()=>{ closeAll(); switchTab("cocktails"); ACT.cmode2({v:"radar"}); }],["cocktails, lignées",()=>ACT.cmode2({v:"tree"})],["cocktails, monde",()=>ACT.cmode2({v:"world"})],["une ville",()=>citySheet(0)],["filtres",()=>{ closeAll(); ACT.cmode2({v:"list"}); filterSheet(); }],
    ["surprends-moi",()=>{ closeAll(); switchTab("today"); roulette(); }],["une occasion",()=>{ closeOverlay(); closeAll(); occasionSheet("valentin"); }],
    ["trophées",()=>{ closeAll(); switchTab("profil"); allTrophiesSheet(); }],["un trophée",()=>trophySheet("fam")],["alcoolémie",()=>{ closeAll(); bacDetailSheet(); }],["ajouter une boisson",()=>{ closeAll(); bacAddSheet(); }],["duels",()=>{ closeAll(); duelSheet(); }],["carnet",()=>{ closeAll(); carnetSheet("hist"); }],["préférés",()=>{ closeAll(); carnetSheet("best"); }],["familles",()=>{ closeAll(); carnetSheet("fam"); }],["spiritueux",()=>{ closeAll(); carnetSheet("spi"); }],
    ["préparer, les verres",()=>{ closeAll(); barMode("negroni"); }],["préparer, une étape",()=>{ BM.i=2; paintBM(); }],["préparer, la fin",()=>{ BM.i=bmSteps().length-1; paintBM(); }],
    ["quiz",()=>{ closeOverlay(); openQuiz(); }],["quiz, une question",()=>ACT.qzintro()],["quiz, la fin",()=>{ S.quiz={t:1}; paintQuizEnd(); }],
    ["accueil, le soir",()=>{ closeOverlay(); closeAll(); occActive=()=>[]; ACT.setmoment({v:"soir"}); switchTab("today"); }],["accueil, dernière affiche",()=>{ const a=document.querySelector("#v-today .ac-a"); a.scrollLeft=a.scrollWidth; }],
    ["accueil, une fête",()=>{ occActive=()=>[{o:OCCASIONS.find(o=>o.id==="noel"),days:1}]; dirty.today=1; renderView("today"); const a=document.querySelector("#v-today .ac-a"); a.scrollLeft=a.querySelector('[data-k="fete"]').offsetLeft-60; }],
    ["accueil, un verre à noter et l’alcoolémie",()=>{ S.settings.weightKg=70; S.settings.sex="h"; S.hist=[{id:"americano",t:Date.now()-36e5}]; changed(); }],["accueil, une préparation à finir",()=>{ S.hist=[]; S.preps=[{id:"p1",tpl:"gingembre",d:new Date(Date.now()-13*864e5).toISOString()}]; changed(); }],["accueil, le poids manque",()=>{ S.preps=[]; delete S.settings.weightKg; S.drinks=[{id:"b",t:Date.now()-36e5,ml:330,abv:5}]; changed(); }],["aperçu, appui long",()=>recPeek("negroni")],
    ["récap de l’année",()=>{ closeAll(); S.hist=["negroni","negroni","mojito","daiquiri"].map((id,k)=>({id,t:Date.now()-k*864e5})); changed(); openRewind(); }],["récap, ton cocktail",()=>rwShow(1)],["récap, ton alcool",()=>rwShow(2)],["récap, tes familles",()=>rwShow(3)],["récap, la fin",()=>rwShow(RW.slides.length-1)],
    ["trophée débloqué",()=>{ rwClose(); TRO_Q=["fam"]; TRO_SHOW=false; showTrophy(); }],
    ["accueil, le matin",()=>{ document.querySelector(".tro-pop").click(); ACT.setmoment({v:"matin"}); switchTab("today"); }],["accueil, bar vide",()=>{ S.stock={}; S.bottles=[]; ACT.setmoment({v:"soir"}); }],["accueil, rien de faisable",()=>{ S.stock={vermouth_rouge:3}; S.settings.nobasic=["eau_gazeuse","citron","citron_vert","orange","oeuf","blanc_oeuf"]; SREV++; STC={}; MEMO={}; changed(); }]
  ],
  // ce qu'on ouvre plus rarement : confirmation, stockage, carnet, glossaire, carte plein écran, recherche, prix, minuteur, quiz
  reste:[
    ["confirmation",()=>{ checkTrophies=()=>{}; switchTab("profil"); ACT.reset(); }],["espace de stockage",()=>{ closeAll(); ACT.storage(); }],["carnet vide",()=>{ closeAll(); carnetSheet("hist"); }],
    ["carnet, historique",()=>{ closeAll(); S.hist=["negroni","mojito","daiquiri","negroni","old_fashioned","margarita"].map((id,k)=>({id,t:Date.now()-k*864e5})); S.ratings.margarita=4; changed(); carnetSheet("hist"); }],["carnet, familles",()=>{ closeAll(); carnetSheet("fam"); }],["carnet, spiritueux",()=>{ closeAll(); carnetSheet("spi"); }],["carnet, mieux notés",()=>{ closeAll(); carnetSheet("best"); }],
    ["un trophée à paliers",()=>{ closeAll(); document.querySelector("[data-a=tiertrophy]")?0:allTrophiesSheet(); tierTrophySheet(document.querySelector("[data-a=tiertrophy]").dataset.k); }],["alcoolémie, trois verres",()=>{ closeAll(); S.settings.weightKg=70; S.settings.sex="h"; S.hist=[0,1,2].map(k=>({id:"negroni",t:Date.now()-k*36e5})); changed(); bacDetailSheet(); }],
    ["une fiche avec des mots à expliquer",()=>{ closeAll(); recSheet("daiquiri"); }],["un mot expliqué",()=>{ const e=document.querySelector(".sheet .term"); showTerm(e.dataset.k,e); }],["carte plein écran",()=>{ document.getElementById("pop")?.classList.remove("show"); closeAll(); ACT.mapfs(); }],["carte plein écran, une ville",()=>{ mfSelect(0); }],
    ["recherche sans résultat",()=>{ ACT.mapclose(); switchTab("cocktails"); CF.mode="list"; CF.q="zzzz"; dirty.cocktails=1; renderView("cocktails"); }],["recherche en une phrase",()=>{ CF.q="gin sans campari"; renderView("cocktails"); }],["cocktails sans alcool",()=>{ CF.q=""; CF.type=["sans"]; renderView("cocktails"); }],["cocktails faisables",()=>{ CF.type=[]; ACT.gofaisables({}); }],
    ["un basique et son prix",()=>{ closeAll(); ingSheet("campari"); }],["toujours chez toi",()=>{ closeAll(); ACT.basics({}); }],
    ["préparer, ta version",()=>{ closeAll(); S.adj={daiquiri:{s:-1,a:0,f:0}}; barMode("daiquiri"); }],["préparer, le minuteur",()=>{ BM.i=bmSteps().findIndex(s=>s.timer); paintBM(); }],["préparer, le minuteur tourne",()=>ACT.bmtimer({s:bmSteps()[BM.i].timer})],
    ["quiz, plusieurs réponses",()=>{ closeOverlay(); openQuiz(); QZ.i=QUIZ.findIndex(q=>q.multi); QZ.a={aromes:["fruit","bois"]}; paintQuiz(); }],["surprends-moi, le résultat",()=>{ closeOverlay(); paintRL(RMAP.negroni,false); document.getElementById("overlay").classList.add("open"); }],
    ["écran en panne",()=>{ closeOverlay(); switchTab("profil"); document.querySelector("#v-profil").innerHTML=failBox("profil"); }]
  ]
};
const M=module.exports, coupe=M.autres.findIndex(x=>x[0]==="trophées");
M.listes={facade:M.etats,labo:M.labo,autres:M.autres.slice(0,coupe),profil:M.autres.slice(coupe),reste:M.reste};
// passe `audit` sur chaque écran, quatre pages à la fois : [[thème, liste, nom, résultat]…] ; « labo,facade » en argument ne prend que ces listes
M.mesure=async(b,themes,audit)=>{ const noms=(process.argv[2]||Object.keys(M.listes).join()).split(","), T=noms.flatMap(l=>themes.map(t=>[t,l])), R=[];
  await Promise.all([0,1,2,3].map(async()=>{ for(let x;x=T.shift();){ const [t,l]=x, p=await b.newPage({viewport:{width:390,height:844},colorScheme:t}), L=[]; R.push(L); let err=""; p.on("pageerror",e=>{ err=e.message; });
    await p.addInitScript(s=>localStorage.setItem("zeste.v1",JSON.stringify(s)),M.depart); await p.goto("file://"+require("path").resolve(__dirname,"..","dist","zeste.html")); await p.waitForFunction(()=>window.__ZT); await p.waitForTimeout(400);
    for(const [nom,f] of M.listes[l]){ await p.evaluate(f); await M.pose(p); if(err) throw new Error("erreur de l'app, "+nom+" : "+err); L.push([t,l,nom,await p.evaluate(audit)]); }
    await p.close(); } }));
  return R.flat(); };
