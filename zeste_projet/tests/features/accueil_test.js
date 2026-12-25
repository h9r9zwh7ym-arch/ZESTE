// 2.0 — « Ce soir » : des affiches à faire glisser, et rien d'autre. Plus de repas ni de carte à retourner, nulle part.
const J=864e5, H=36e5, BAR={gin:4,campari:3,vermouth_rouge:2,vermouth_dry:3,bourbon:3,rhum_blanc:4,tequila:3,triple_sec:3,vodka:4,prosecco:3,tonic:1,ginger_beer:1,cola:1};
require('../page.js')("Ce soir", async({page,ok,eq})=>{
  // l'app oublie le moment d'essai à chaque ouverture : on le repose, sinon le test dépendrait de l'heure
  const ouvre=async(o,m="soir",t)=>{ const p=await page(o,t); await p.evaluate(m=>ACT.setmoment({v:m}),m); await p.waitForSelector("#v-today .ac-p"); await p.waitForTimeout(200); return p; };
  const soir=(o={},s={})=>Object.assign({stock:BAR,settings:s},o), net=t=>(t||"").replace(/[\s\u00a0\u202f]+/g," ").trim();
  const affiches=p=>p.evaluate(()=>[...document.querySelectorAll("#v-today .ac-p")].map(a=>({id:a.dataset.id||"",t:a.textContent.replace(/\s+/g," ").trim()})));

  // --- ce qui a disparu : à l'écran, dans les actions, les données, les réglages et les trophées ---
  const p=await ouvre(soir());
  const X=await p.evaluate(()=>{ const v=document.getElementById("v-today"), t=v.textContent, la={DISHES:typeof DISHES,dishSheet:typeof dishSheet,dishPicks:typeof dishPicks,discoveryCard:typeof discoveryCard,homeSheet:typeof homeSheet,HOME_SEC:typeof HOME_SEC};
    return {mots:["À table","Le saviez-vous","Pizza","Sushi","De saison","Personnaliser","Aussi pour toi"].filter(m=>t.includes(m)), dom:[".dish",".disc",".duo",".hero",".tile",".seg",".home-edit"].filter(s=>v.querySelector(s)),
      act:["dish","flip","homeedit","homemv","homeon","homereset","hometab"].filter(k=>ACT[k]), glob:Object.keys(la).filter(k=>la[k]!=="undefined"), tro:TROPHIES.filter(x=>/mets|repas|plat/i.test(x[2])).map(x=>x[1])}; });
  eq(X,{mots:[],dom:[],act:[],glob:[],tro:[]},"restes de l'ancien accueil");
  await p.evaluate(()=>settingsSheet()); await p.waitForTimeout(350); ok(!/section|ordre/i.test(await p.evaluate(()=>document.querySelector(".sheet").textContent)),"les réglages parlent encore des sections de l'accueil"); await p.evaluate(()=>closeAll()); await p.waitForTimeout(450);

  // --- les affiches : faisables, une par fiche, sans création, la suggestion du moteur devant ---
  const L=await p.evaluate(()=>{ const A=[...document.querySelectorAll("#v-today .ac-p[data-id]")], t=tonight(); return {n:A.length, faux:A.filter(a=>!status(RMAP[a.dataset.id]).ok).map(a=>a.dataset.id), cr:A.filter(a=>RMAP[a.dataset.id].cr).length, fiches:new Set(A.map(a=>ficheDe(a.dataset.id))).size, un:ficheDe(A[0].dataset.id)===ficheDe(t[0].id),
      noms:A.filter(a=>a.querySelector("h2").textContent.replace(/\s+/g," ").trim()!==RMAP[a.dataset.id].n).length, dedans:A.filter(a=>!norm(a.textContent).includes(norm(caveType(RMAP[a.dataset.id].ing[0].id)))).map(a=>a.dataset.id), verres:A.filter(a=>!a.querySelector("svg.gv")).length, actions:document.querySelectorAll("#v-today button").length, faisables:fbFaisables().length}; });
  ok(L.n>=3&&L.n<=5,"nombre d'affiches : "+L.n); eq([L.faux,L.cr,L.noms,L.dedans,L.verres],[[],0,0,[],0],"affiches (infaisables, créations, noms, contenu, verres)"); eq(L.fiches,L.n,"une affiche par fiche"); ok(L.un,"la première affiche n'est pas la suggestion du moteur");
  ok(L.actions<=16,"trop d'actions sur l'accueil : "+L.actions); ok((await affiches(p)).pop().t.includes(String(L.faisables)),"la dernière carte n'annonce pas les "+L.faisables+" cocktails du Bar");

  // --- l'écran tient sans défiler, et le bord de l'affiche suivante se voit ---
  for(const [w,h] of [[390,844],[375,667],[430,932]]){ await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(250);
    const G=await p.evaluate(()=>{ const v=document.getElementById("v-today"), A=[...v.querySelectorAll(".ac-p")].map(a=>a.getBoundingClientRect()), tb=document.querySelector(".tabbar").getBoundingClientRect(); return {defile:v.scrollHeight-v.clientHeight, bas:tb.top-v.querySelector(".ac-p .ac-go").getBoundingClientRect().bottom, sous:innerHeight-A[0].bottom, g:A[0].left, l:A[0].width, suite:innerWidth-A[1].left, coupe:[...v.querySelectorAll(".ac-p")].filter(a=>a.scrollHeight>a.clientHeight+1).length, verre:v.querySelector(".ac-p svg.gv").getBoundingClientRect().height}; });
    ok(G.defile<=1,`${w}×${h} : l'accueil défile de ${G.defile} px`); ok(G.bas>=0&&G.bas<40&&G.sous<=1,`${w}×${h} : le bouton est à ${Math.round(G.bas)} px de la barre, l'affiche s'arrête à ${Math.round(G.sous)} px du bas`); ok(G.suite>=12&&G.suite<=44,`${w}×${h} : l'affiche suivante dépasse de ${Math.round(G.suite)} px`); eq(G.coupe,0,`${w}×${h} : affiches coupées`); ok(G.verre>=130,`${w}×${h} : verre de ${Math.round(G.verre)} px`); }
  await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(200);

  // aucun titre d'affiche ne dépasse, la dernière (« 16 cocktails ») comprise
  eq(await p.evaluate(()=>[...document.querySelectorAll("#v-today .ac-p h2")].filter(h=>h.firstElementChild.getBoundingClientRect().right>h.getBoundingClientRect().right+1).map(h=>h.textContent)),[],"titres d'affiche qui dépassent");
  // les noms de toute la carte : aucun mot coupé ni qui dépasse, trois lignes au plus
  for(const w of [375,320]){ await p.setViewportSize({width:w,height:667}); await p.waitForTimeout(150); const C=await p.evaluate(()=>{ const h=document.querySelector("#v-today .ac-p[data-id] h2"), b=h.firstElementChild, s0=h.getAttribute("style"), t0=b.textContent, out=[]; h.style.overflowWrap="normal"; b.style.overflowWrap="normal";
      RECS.forEach(r=>{ b.textContent=r.n; h.style.setProperty("--f",acTaille(r.n)); const k=h.getBoundingClientRect().height/(parseFloat(getComputedStyle(h).fontSize)*.98); if(b.scrollWidth>h.clientWidth+1||b.getBoundingClientRect().width>h.clientWidth+1||k>3.2) out.push(r.n+" "+Math.round(b.getBoundingClientRect().width)+"/"+h.clientWidth+" "+k.toFixed(1)); }); b.textContent=t0; h.setAttribute("style",s0); b.removeAttribute("style"); return out; }); eq(C.slice(0,8),[],`${w} px : noms trop longs (${C.length})`); }
  await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(200);

  // --- toucher l'affiche ouvre la fiche ; « Voir la recette » aussi ---
  const v=await p.locator("#v-today .ac-p svg.gv").first().boundingBox(); await p.mouse.click(v.x+v.width/2,v.y+v.height/2); await p.waitForTimeout(600);
  eq(await p.evaluate(()=>{ const s=document.querySelector(".sheet.re"); return s&&s.getAttribute("aria-label"); }),await p.evaluate(()=>RMAP[document.querySelector("#v-today .ac-p").dataset.id].n),"toucher l'affiche");
  await p.evaluate(()=>closeAll()); await p.waitForTimeout(500); await p.locator('#v-today .ac-p .ac-go[data-a="rec"]').first().click({force:true}); await p.waitForTimeout(700);
  ok(await p.evaluate(()=>SHEETS.length===1&&SHEETS[0].recId===document.querySelector("#v-today .ac-p").dataset.id),"« Voir la recette » n’ouvre pas la fiche"); await p.evaluate(()=>closeAll()); await p.waitForTimeout(500);

  // --- faire glisser : l'affiche s'aligne, et un rafraîchissement ne la fait pas bouger ---
  const pos=()=>p.evaluate(()=>{ const A=[...document.querySelectorAll("#v-today .ac-p")]; return A.map(a=>Math.round(a.getBoundingClientRect().left)); });
  const g0=(await pos())[0]; await p.evaluate(()=>{ const a=document.querySelector("#v-today .ac-a"); a.scrollTo({left:a.querySelectorAll(".ac-p")[1].offsetLeft-60}); }); await p.waitForTimeout(700); const g1=(await pos())[1]; ok(Math.abs(g1-g0)<=2,`la 2e affiche s'aligne à ${g1} au lieu de ${g0}`);
  await p.evaluate(()=>{ dirty.today=1; renderView("today"); }); await p.waitForTimeout(300); ok(Math.abs((await pos())[1]-g0)<=2,"le rafraîchissement ramène à la première affiche");

  // --- tirer vers le bas lance « Surprends-moi » ; faire glisser une affiche, même un peu de travers, non ---
  const tire=(dx,dy)=>p.evaluate(async([dx,dy])=>{ const el=document.querySelector("#v-today .ac-p h2"), t=(n,x,y)=>el.dispatchEvent(new TouchEvent(n,{bubbles:true,touches:n==="touchend"?[]:[new Touch({identifier:1,target:el,clientX:x,clientY:y})]}));
    t("touchstart",300,200); for(let k=1;k<=10;k++) t("touchmove",300+dx*k/10,200+dy*k/10); t("touchend"); await new Promise(r=>setTimeout(r,400)); const o=!!document.querySelector("#overlay.open .roul"); if(o) closeOverlay(); return o; },[dx,dy]);
  eq([await tire(-220,130),await tire(0,150)],[false,true],"tirer de travers, tirer vers le bas"); await p.waitForTimeout(500);

  // --- le dé ---
  await p.locator('#v-today .fb-h [data-a="roulette"]').click({force:true}); await p.waitForTimeout(500); ok(await p.evaluate(()=>!!document.querySelector("#overlay .roul")),"le dé n'ouvre pas « Surprends-moi »");

  // --- bar vide, rien de faisable, matin ---
  const q=await ouvre({stock:{}}); let A=await affiches(q);
  eq(A.filter(a=>a.id).length,0,"bar vide : des cocktails sont proposés"); await q.locator('#v-today .ac-go[data-a="addsheet"]').click({force:true}); await q.waitForTimeout(500); ok(await q.evaluate(()=>!!document.querySelector(".sheet")),"bar vide : le bouton n'ouvre pas l'ajout");
  const r=await ouvre({stock:{vermouth_rouge:3},settings:{nobasic:["eau_gazeuse","citron","citron_vert","orange","oeuf","blanc_oeuf"]}});
  const N=await r.evaluate(()=>({n:tonight().length,A:[...document.querySelectorAll("#v-today .ac-p[data-id]")].map(a=>({m:status(RMAP[a.dataset.id]).miss,t:a.textContent.replace(/\s+/g," "),prep:!!a.querySelector('.ac-go[data-a="rec"]')}))}));
  eq(N.n,0,"cas d'essai : rien ne devrait être faisable"); ok(N.A.length>=1&&N.A.length<=5&&N.A.every(a=>a.m.length===1&&/il manque|il te manque/i.test(a.t)&&!a.prep),"rien de faisable : "+JSON.stringify(N.A).slice(0,200));
  const m=await ouvre(soir(),"matin"); A=await affiches(m); ok(A.length>=1&&!A.some(a=>a.id),"le matin, un cocktail est proposé : "+JSON.stringify(A).slice(0,160));

  // --- une ligne au plus : la note en attente d'abord ; l'alcoolémie dans la barre du titre ---
  const n=await ouvre(soir({hist:[{id:"americano",t:Date.now()-26*H},{id:"negroni",t:Date.now()-2*H}],preps:[{id:"p1",n:"Sirop simple",d:new Date(Date.now()-29*J).toISOString(),life:30}]},{weightKg:75,sex:"h"}));
  eq(await n.evaluate(()=>[document.querySelectorAll("#v-today .ac-l").length,document.querySelectorAll('#v-today .ac-l [data-a="remind"]').length]),[1,5],"lignes sous le titre, étoiles"); ok(/Alors, ce Negroni/.test(net(await n.locator("#v-today .ac-l").textContent())),"la ligne ne parle pas du dernier verre");
  ok(/‰/.test(net(await n.locator('#v-today .fb-h [data-a="bacdetail"]').textContent())),"alcoolémie absente du titre"); ok(await n.evaluate(()=>{ const v=document.getElementById("v-today"); return v.scrollHeight<=v.clientHeight+1; }),"avec la ligne, l'accueil défile");
  await n.locator('#v-today .ac-l [data-a="remind"][data-n="4"]').click({force:true}); await n.waitForTimeout(1900); eq(await n.evaluate(()=>S.ratings.negroni),4,"note enregistrée"); ok(!/Negroni/.test(net(await n.evaluate(()=>(document.querySelector("#v-today .ac-l")||{}).textContent))),"la ligne notée reste");
  ok(/Alors, cet Americano/.test(net(await n.evaluate(()=>(document.querySelector("#v-today .ac-l")||{}).textContent))),"devant une voyelle : "+net(await n.evaluate(()=>(document.querySelector("#v-today .ac-l")||{}).textContent)));
  // l'article qui va avec le nom, ici et au Labo (« D'après la Margarita »)
  eq(await n.evaluate(()=>["margarita","old_fashioned","el_diablo","negroni","paloma","caipirinha","absinthe_frappee"].filter(id=>RMAP[id]).map(id=>[coLe(RMAP[id]),coCe(RMAP[id]).split(" ")[0]].join("/").replace(/\u00a0/g," "))),["la Margarita/cette","l’Old Fashioned/cet","El Diablo/cet","le Negroni/ce","la Paloma/cette","la Caipirinha/cette"].concat(await n.evaluate(()=>RMAP.absinthe_frappee?["l’Absinthe frappée/cette"]:[])),"articles");
  // petit iPhone, avec la ligne : tout tient, bouton compris
  await n.setViewportSize({width:375,height:667}); await n.waitForTimeout(250); const P=await n.evaluate(()=>{ const v=document.getElementById("v-today"), b=v.querySelector(".ac-go").getBoundingClientRect(); return {d:v.scrollHeight-v.clientHeight,b:Math.round(document.querySelector(".tabbar").getBoundingClientRect().top-b.bottom),g:Math.round(v.querySelector(".ac-g").getBoundingClientRect().height)}; });
  ok(P.d<=1&&P.b>=0,"375 × 667 avec la ligne : dépasse de "+P.d+" px, bouton à "+P.b+" px de la barre"); ok(P.g>=96,"375 × 667 avec la ligne : verre de "+P.g+" px");
  // quel que soit le cocktail proposé : les 382 affiches, sur le petit iPhone (texte normal, puis agrandi) et sur le plus petit
  await Promise.all([[375,667,"",96],[375,667,"1.35",72],[320,568,"",72]].map(async([w,h,t,gmin])=>{ const z=await ouvre(soir({hist:[{id:"negroni",t:Date.now()-2*H}]}),"soir"); await z.setViewportSize({width:w,height:h}); if(t) await z.evaluate(t=>{ document.documentElement.style.fontSize=`calc(17px * ${t})`; },t); await z.waitForTimeout(300);
    const T=await z.evaluate(gmin=>{ const v=document.getElementById("v-today"), box=v.querySelector(".ac-a"), tb=document.querySelector(".tabbar").getBoundingClientRect().top, L=[]; for(const r of RECS){ box.innerHTML=acRec(r); const b=v.querySelector(".ac-go,.ac-m").getBoundingClientRect(), d=Math.max(v.scrollHeight-v.clientHeight,Math.round(b.bottom-tb)), g=Math.round(v.querySelector(".ac-g").getBoundingClientRect().height); if(d>1||g<gmin) L.push(r.n+" : "+d+" px de trop, verre "+g); } return {n:L.length,ex:L.slice(0,4)}; },gmin);
    eq(T.n,0,`${w}×${h}${t?", texte ×"+t:""} : affiches qui débordent, ex. `+T.ex.join(" ; ")); await z.close(); }));
  await n.setViewportSize({width:390,height:844}); await n.waitForTimeout(200);
  await n.locator('#v-today .fb-h [data-a="bacdetail"]').click({force:true}); await n.waitForTimeout(400); ok(/Widmark/.test(await n.evaluate(()=>document.querySelector(".sheet").textContent)),"l'alcoolémie n'ouvre pas son détail");

  // sans note en attente : la préparation qui périme, sinon le poids à renseigner (et on peut dire non) ; tout ouvre le bon endroit
  const o=await ouvre(soir({preps:[{id:"p1",tpl:"gingembre",d:new Date(Date.now()-13*J).toISOString()}],drinks:[{id:"b1",t:Date.now()-H,ml:330,abv:5}]}));
  ok(/Sirop de gingembre : (à finir|encore)/.test(net(await o.locator("#v-today .ac-l").textContent())),"préparation qui périme : "+await o.locator("#v-today .ac-l").textContent()); await o.locator("#v-today .ac-l").click({force:true}); await o.waitForTimeout(500); ok(/gingembre/i.test(await o.evaluate(()=>(document.querySelector(".sheet")||{}).textContent||"")),"la préparation ne s'ouvre pas");
  await o.evaluate(()=>{ closeAll(); S.preps=[]; changed(); }); await o.waitForTimeout(700); ok(/alcoolémie/.test(net(await o.locator("#v-today .ac-l").textContent())),"rien ne dit que le poids manque"); await o.locator('#v-today .ac-l [data-a="snooze"]').click({force:true}); await o.waitForTimeout(400); eq(await o.locator("#v-today .ac-l").count(),0,"« Pas maintenant » ne fait rien");

  // --- une fête et le trimestre écoulé sont des affiches ---
  const f=await ouvre(soir({hist:[...Array(9)].map((_,k)=>({id:["negroni","americano","daiquiri"][k%3],t:new Date(2026,7,3+k,21).getTime()}))}));
  const F=await f.evaluate(()=>{ const d=new Date(Date.now()+864e5); OCCASIONS.forEach((o,k)=>{ if(k) o.lead=-1; }); Object.assign(OCCASIONS[0],{d:[d.getMonth()+1,d.getDate()],lead:7}); dirty.today=1; renderView("today"); const A=[...document.querySelectorAll("#v-today .ac-p")], i=A.findIndex(a=>a.textContent.includes(OCCASIONS[0].n)); return {i,t:i>=0?A[i].textContent:"",tri:acTrimestre(new Date(2026,9,3)),non:acTrimestre(new Date(2026,9,20)),autre:A.length}; });
  eq(F.i,1,"place de l'affiche de la fête"); ok(/demain/i.test(F.t),"la fête ne dit pas quand : "+F.t); ok(/data-a="rwquarter"/.test(F.tri)&&F.non==="","affiche du trimestre : "+F.tri.slice(0,80)+" / "+F.non.slice(0,40));
  await f.locator('#v-today [data-a="occasion"]').first().click({force:true}); await f.waitForTimeout(500); ok(await f.evaluate(()=>document.querySelector(".sheet").textContent.includes(OCCASIONS[0].n)),"l'affiche de la fête n'ouvre pas sa sélection");

  // la feuille de la fête montre d'abord ses cocktails, et dit en une phrase ce qui manque (plus de liste de courses au-dessus)
  const FF=await f.evaluate(()=>{ const s=SHEETS[SHEETS.length-1].el, R=occRecs(OCCASIONS[0]), L=[...s.querySelectorAll('[data-a="rec"]')].map(b=>b.dataset.id), m=[...new Set(R.flatMap(r=>status(r).miss))]; return {L,R:R.map(r=>r.id),t:s.textContent.replace(/\s+/g," "),m:m.map(x=>caveType(x).toLowerCase()),ing:s.querySelectorAll('[data-a="ing"]').length,fond:getComputedStyle(s.querySelector(".rp-h")||s).backgroundColor,aff:getComputedStyle(document.querySelector('#v-today .ac-p[data-k="fete"]')).backgroundColor}; });
  eq(FF.L,FF.R,"cocktails de la fête"); eq(FF.ing,0,"liste de courses dans la feuille de la fête"); ok(FF.m.length&&FF.m.every(x=>FF.t.toLowerCase().includes(x)),"la phrase ne dit pas tout ce qui manque : "+FF.m.filter(x=>!FF.t.toLowerCase().includes(x))); eq(FF.fond,FF.aff,"couleur de la feuille et de l'affiche");
  // un message passager ne cache jamais le bouton de l'affiche
  const TO=await f.evaluate(async()=>{ closeAll(); toast("Trophée débloqué : Tour des familles",{icon:medal("fam",true),trophy:1}); await new Promise(r=>setTimeout(r,500)); const t=document.getElementById("toast").getBoundingClientRect(); return {t:[t.top,t.bottom],caches:[...document.querySelectorAll("#v-today .ac-go")].filter(b=>{ const r=b.getBoundingClientRect(); return r.right>0&&r.left<innerWidth&&r.top<t.bottom&&r.bottom>t.top; }).length}; });
  eq(TO.caches,0,"le message cache le bouton de l'affiche : "+TO.t);

  // --- gros texte et paysage : rien de coupé ---
  const c=await ouvre(soir({},{txt:"1.3"})); eq(await c.evaluate(()=>[...document.querySelectorAll("#v-today .ac-p")].filter(a=>a.scrollHeight>a.clientHeight+1||[...a.querySelectorAll("h2,p,button")].some(x=>x.getBoundingClientRect().bottom>a.getBoundingClientRect().bottom+1)).length),0,"très grand texte : affiches coupées");
  await c.setViewportSize({width:844,height:390}); await c.waitForTimeout(300); eq(await c.evaluate(()=>[...document.querySelectorAll("#v-today .ac-p")].filter(a=>{ const b=a.getBoundingClientRect(); return [...a.querySelectorAll("h2,p,button,svg.gv")].some(x=>{ const r=x.getBoundingClientRect(); return r.bottom>b.bottom+1||r.right>b.right+1; }); }).length),0,"paysage : affiches coupées");

  // --- une ancienne sauvegarde s'ouvre sans erreur, et compte juste ---
  const z=await ouvre(soir({dishes:["pizza","sushi","grill","mexicain","snacks","dessert"],tro:["dish6"]},{home:[["table",1],["disc",1],["season",0],["na",1]],homeTab:"disc"}));
  eq(await z.evaluate(()=>(S.tro||[]).filter(k=>!TROPHIES.some(t=>t[0]===k))),[],"trophées inconnus gardés"); await z.evaluate(()=>switchTab("profil")); await z.waitForTimeout(300);
  return `${L.n} affiches pour ${L.faisables} cocktails, ${L.actions} actions ; plus de repas ni de carte à retourner ; tient sans défiler de 375 × 667 à 430 × 932 ; bar vide, rien de faisable, matin, note, alcoolémie, fête, trimestre, gros texte, paysage, ancienne sauvegarde`;
});
