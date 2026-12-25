// 2.0 — le Labo, simplifié : tes bouteilles sur fond nu, toucher verse, garder le doigt verse en continu, le verre se remplit au vrai
// niveau, un conseil à la fois, le service se règle tout seul, la note se découvre en servant. Défis et « Fait maison » gardent leur contenu.
const J=864e5, BAR={gin:4,campari:3,vermouth_rouge:2,vermouth_dry:3,bourbon:3,rhum_blanc:4,triple_sec:3,prosecco:3,tonic:1,cola:1,vodka:0};
require('../page.js')("Labo", async({page,ok,eq})=>{
  const net=t=>(t||"").replace(/[\s\u00a0\u202f]+/g," ").trim();
  const ouvre=async(o={},t)=>{ const p=await page(Object.assign({stock:BAR},o),t); await p.evaluate(()=>switchTab("labo")); await p.waitForTimeout(350); return p; };
  const mix=async(p,items,o={})=>{ await p.evaluate(([I,o])=>{ S.mix=Object.assign({m:"shake",t:"auto",gar:[],items:I.map(([id,q])=>({id,q}))},o); changed(); },[items,o]); await p.waitForTimeout(120); };
  const txt=async(p,s)=>{ const t=await p.evaluate(s=>{ const e=document.querySelector("#v-labo "+s); return e&&(e.innerText||e.textContent); },s); return t==null?null:net(t); };
  const doses=p=>p.evaluate(()=>S.mix.items.map(i=>[i.id,i.q])), note=p=>p.evaluate(()=>{ const A=analyze(); return A&&labScore(A).score; });
  const clic=(p,s)=>p.locator("#v-labo "+s).first().click({force:true}), pause=(p,ms)=>p.waitForTimeout(ms);
  const feuilleTxt=async p=>net(await p.evaluate(()=>{ const s=[...document.querySelectorAll(".sheet")].pop(); return s?s.innerText:""; })), ferme=async p=>{ await p.evaluate(()=>closeAll()); await pause(p,420); };
  const DAIQ=[["rhum_blanc",60],["citron_vert",25],["sirop_sucre",15]];
  // la part de la contenance que montre le dessin : volume sous la surface, mesuré sur la silhouette réellement tracée
  const niveau=p=>p.evaluate(()=>{ const {g,ice}=labGlass(), v=GV_FORMES[g], bas=v.tige===1?51:v.tige===2?70:v.fond||88, d=document.querySelector("#v-labo .lb-v clipPath path"), n=document.querySelector("#v-labo .lb-v .niv"); if(!d||!n) return {g,dessin:-1,vrai:0};
    const L=d.getTotalLength(), P=[]; for(let i=0;i<=1200;i++){ const q=d.getPointAtLength(L*i/1200); if(q.x>0) P.push([q.y,q.x]); }
    const r=h=>{ let m=0; for(let i=1;i<P.length;i++) if((P[i-1][0]-h)*(P[i][0]-h)<=0) m=Math.max(m,P[i-1][1],P[i][1]); return m; }, V=h=>{ let s=0; for(let y=h;y<bas;y+=.25) s+=r(y+.125)**2; return s; };
    return {g,dessin:V(v.y+new DOMMatrix(getComputedStyle(n).transform).f)/V(v.y),vrai:Math.min(1,labVol(mixItems(),S.mix.m,ice)/labAvail(g,ice))}; });

  const repos=async()=>{ const p=await ouvre();
    // --- au repos : tes bouteilles, le frais, « Autre », deux boutons ; plus rien de l'ancien Labo ---
    const R=await p.evaluate(()=>{ const v=document.getElementById("v-labo"), B=[...v.querySelectorAll(".fb-b")]; return {ids:B.map(b=>b.dataset.id||b.dataset.a), nus:B.filter(b=>!b.querySelector("svg")||!b.querySelector(".fb-n").textContent.trim()||!b.getAttribute("aria-label")).length,
      onglets:[...v.querySelectorAll('[data-a="lt"]')].map(b=>b.textContent+(b.getAttribute("aria-selected")==="true"?" *":"")), panneau:!!v.querySelector(".fb-co"), bas:[...v.querySelectorAll(".fb-bas button")].map(b=>b.dataset.a), actions:v.querySelectorAll("button").length,
      attendu:fbIds().filter(has).concat(["citron","citron_vert","sirop_sucre","sirop_miel","blanc_oeuf","menthe","mixadd"]),
      vieux:[".lab-stage",".lab-glass",".lab-shelf",".shelf",".lab-glasses",".lgar",".goal",".chal",".mini-glass",".tip-r",".lab-more",".seg",".navbar"].filter(s=>v.querySelector(s)||s===".mini-glass"&&document.querySelector(s)),
      glob:Object.entries({labGlassSVG:typeof labGlassSVG,chalCards:typeof chalCards,chalBanner:typeof chalBanner,homemadeView:typeof homemadeView,vPreps:typeof vPreps}).filter(x=>x[1]!=="undefined").map(x=>x[0])}; });
    eq(R.ids,R.attendu,"les places"); eq([R.nus,R.panneau,R.vieux,R.glob],[0,false,[],[]],"au repos (places incomplètes, panneau, restes à l'écran, restes dans le code)"); eq(R.onglets,["Composer *","Fait maison"],"les deux onglets"); eq(R.bas,["lbpart","lbdefis"],"les boutons du bas");
    ok(R.actions<=R.ids.length+4,"trop d'actions au repos : "+R.actions);

    // --- toucher verse une dose : le panneau monte à la couleur du mélange, la dose s'écrit sous la bouteille ---
    await clic(p,'.fb-b[data-id="gin"]'); await pause(p,650); eq(await doses(p),[["gin",45]],"première dose");
    const U=await p.evaluate(()=>{ const c=document.querySelector("#v-labo .fb-co"), d=document.createElement("i"), g=document.querySelector('#v-labo .fb-b[data-id="gin"]'); d.style.cssText=fondStyle(labBlendCol(mixItems())); return {fond:c&&c.style.getPropertyValue("--fl")===d.style.getPropertyValue("--fl"),on:g.getAttribute("aria-pressed"),dose:g.querySelector(".fb-t i").textContent,autres:document.querySelectorAll('#v-labo .fb-b[aria-pressed="true"]').length}; });
    eq([U.fond,U.on,net(U.dose),U.autres],[true,"true","4,5 cl",1],"après une dose (fond, place enfoncée, dose écrite)"); eq(await txt(p,".fb-co h2"),"Et avec ça ?","titre avec un seul ingrédient");
    eq(await p.evaluate(()=>['[data-a="mixserve"]','[data-a="mixsave"]','.lb-c','[data-a="lbana"]'].filter(s=>document.querySelector("#v-labo .fb-co "+s))),[],"avec un seul ingrédient, rien à servir ni à corriger");
    let N=await niveau(p); ok(Math.abs(N.dessin-N.vrai)<.03,"niveau après le gin : "+JSON.stringify(N));
    await clic(p,'.fb-b[data-id="citron"]'); await pause(p,150); await clic(p,'.fb-b[data-id="sirop_sucre"]'); await pause(p,700); eq(await doses(p),[["gin",45],["citron",22.5],["sirop_sucre",15]],"trois doses");
    N=await niveau(p); ok(N.vrai>.2&&Math.abs(N.dessin-N.vrai)<.03,"niveau après trois doses : "+JSON.stringify(N));
    const mot=await p.evaluate(()=>labGrade(labScore(analyze()).score)[0]); eq(await txt(p,".fb-co h2"),mot,"le mot du mélange"); ok(/^\d+ % d’alcool, [\d,]+ cl$/.test(await txt(p,".fb-co .fb-tx")),"les faits : "+await txt(p,".fb-co .fb-tx")); ok(!/\/100|sur 100/.test(await txt(p,".fb-co")),"la note se voit avant de servir");
    eq(await p.evaluate(()=>[...document.querySelectorAll("#v-labo .lb-d")].map(d=>d.dataset.id)),["gin","citron","sirop_sucre"],"une ligne par ingrédient");
    await clic(p,'.fb-b[data-id="gin"]'); await pause(p,150); eq((await doses(p))[0],["gin",50],"toucher encore ajoute un peu");
    // le verre se remplit au vrai niveau quel que soit le verre (un verre conique monte vite au début)
    for(const g of ["martini","coupe","rocks","highball","flute","vin","hurricane"]){ await mix(p,[["gin",30],["citron",10]],{g,gUser:1,ice:"none"}); await pause(p,560); N=await niveau(p); ok(N.g===g&&N.vrai>.05&&N.vrai<.75&&Math.abs(N.dessin-N.vrai)<.035,"niveau, "+g+" : "+JSON.stringify(N)); }

    // --- « Vider » se reprend exactement ---
    await mix(p,DAIQ,{gar:["cv"],m:"shake",mUser:1}); const avant=await p.evaluate(()=>JSON.stringify(S.mix)); await clic(p,'.fb-co [data-a="mixclear"]'); await pause(p,500);
    eq(await p.evaluate(()=>[S.mix.items.length,!!document.querySelector("#v-labo .fb-co"),document.querySelectorAll('#v-labo .fb-b[aria-pressed="true"]').length,[...document.querySelectorAll("#v-labo .fb-bas button")].map(b=>b.dataset.a)]),[0,false,0,["lbpart","lbdefis"]],"après « Vider »");
    await p.locator("#toast .tbtn").click({force:true}); await pause(p,400); eq(await p.evaluate(()=>JSON.stringify(S.mix)),avant,"« Annuler » après « Vider »");
    return p; };

  const verser=async()=>{ const p=await ouvre(), c=async id=>{ const b=await p.locator(`#v-labo .fb-b[data-id="${id}"] .fb-d`).boundingBox(); return [b.x+b.width/2,b.y+b.height/2]; };
    // --- garder le doigt : le niveau monte sans arrêt, rien de plus au lever ---
    const [x,y]=await c("gin"); await p.mouse.move(x,y); await p.mouse.down(); await pause(p,750); const q1=((await doses(p))[0]||["",0])[1]; await pause(p,500); const q2=((await doses(p))[0]||["",0])[1]; const ecrit=net(await p.evaluate(()=>(document.querySelector('#v-labo .fb-b[data-id="gin"] .fb-t i')||{}).textContent));
    await p.mouse.up(); const q3=((await doses(p))[0]||["",0])[1]; await pause(p,500); const q4=((await doses(p))[0]||["",0])[1];
    ok(q1>0&&q2>q1+4,`le doigt posé ne verse pas en continu (${q1} puis ${q2})`); eq(q4,q3,"lever le doigt verse encore"); ok(q4%2.5===0,"dose peu ronde : "+q4); ok(/cl$/.test(ecrit),"la dose ne s'écrit pas pendant qu'on verse : "+ecrit); eq(await p.evaluate(()=>JSON.parse(localStorage.getItem("zeste.v1")).mix.items.length>=0),true,"sauvegarde");
    // verre choisi par Zeste : il grandit au lieu de refuser les derniers millilitres
    const E=await p.evaluate(()=>{ S.mix={m:"build",t:"auto",gar:[],items:[{id:"gin",q:45}]}; labAuto(); const vus=[labGlass().g]; let a=2.5; for(let n=0;n<90&&a===2.5;n++){ a=labVerse("tonic",2.5); labAuto(); const g=labGlass().g; if(a===2.5&&g!==vus[vus.length-1]) vus.push(g); } return [vus,labFitsStrict([{id:"gin",q:45},{id:"tonic",q:S.mix.items[1].q+1}])]; });
    eq(E,[["coupe","highball","vin"],false],"le verre automatique grandit, sans refuser en route");
    // jusqu'au bord, un seul message, jamais au-delà
    await mix(p,[["gin",5]],{g:"rocks",gUser:1,ice:"none"}); await p.evaluate(()=>{ S.settings.glassCap={rocks:8}; changed(); }); await pause(p,200); const d=await c("gin"); await p.mouse.move(...d); await p.mouse.down(); await p.waitForFunction(()=>/Plus de place/.test(document.getElementById("toast").textContent),null,{timeout:7000}).catch(()=>{}); await p.mouse.up(); await pause(p,250);
    const B=await p.evaluate(()=>{ const I=S.mix.items, plus=I.map(i=>({id:i.id,q:i.q+.6})); return {tient:labFitsStrict(I),plein:!labFitsStrict(plus),q:I[0].q,msg:document.getElementById("toast").textContent}; }); ok(B.tient&&B.plein,"au bord : "+JSON.stringify(B)); ok(/Plus de place/.test(B.msg),"verre plein sans message : "+B.msg);
    // le doigt qui bouge fait défiler, il ne verse pas
    await mix(p,[["campari",30]]); const doigt=(...L)=>p.evaluate(L=>{ const b=document.querySelector('#v-labo .fb-b[data-id="gin"]'), r=b.getBoundingClientRect(); L.forEach(([k,x,y])=>b.dispatchEvent(new PointerEvent(k,{bubbles:true,pointerId:7,pointerType:"touch",clientX:r.left+r.width/2+x,clientY:r.top+r.height/2+y}))); },L);
    await doigt(["pointerdown",0,0],["pointermove",1,12],["pointermove",3,34]); await pause(p,700); eq((await doses(p)).length,1,"le doigt qui glisse verse quand même"); await doigt(["pointerup",3,34]); await pause(p,150);      // d'un seul tenant : une machine lente n'y change rien
    // au doigt, sur un vrai écran tactile
    const t=await ouvre({},{hasTouch:true,isMobile:true}), s=await t.context().newCDPSession(t), b=await t.locator('#v-labo .fb-b[data-id="campari"] .fb-d').boundingBox(), pt=[{x:b.x+b.width/2,y:b.y+b.height/2}];
    await s.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pt}); await t.waitForFunction(()=>S.mix.items[0]&&S.mix.items[0].q>5,null,{timeout:5000}).catch(()=>{}); const k1=((await doses(t))[0]||["",0])[1]; await s.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}); await pause(t,500); const k2=((await doses(t))[0]||["",0])[1];
    ok(k1>5&&k2-k1<=5,`au doigt : ${k1} puis ${k2} ml`); await t.locator('#v-labo .fb-b[data-id="gin"]').tap(); await pause(t,300); eq((await doses(t))[1],["gin",45],"un toucher bref verse une dose");

    // --- − et + ; au minimum, − retire, et ça se reprend ---
    await mix(p,[["gin",45],["citron",5]]); await clic(p,'.lb-d[data-id="gin"] [data-d="1"]'); await clic(p,'.lb-d[data-id="gin"] [data-d="1"]'); eq((await doses(p))[0],["gin",55],"deux + de suite"); await clic(p,'.lb-d[data-id="gin"] [data-d="-1"]'); eq((await doses(p))[0],["gin",50],"−");
    await clic(p,'.lb-d[data-id="citron"] [data-d="-1"]'); eq((await doses(p))[1],["citron",2.5],"− jusqu'au minimum"); await clic(p,'.lb-d[data-id="citron"] [data-d="-1"]'); await pause(p,150); eq(await doses(p),[["gin",50]],"− au minimum retire"); await p.locator("#toast .tbtn").click({force:true}); await pause(p,250); eq((await doses(p)).map(i=>i[0]),["gin","citron"],"« Annuler » le remet");
    // garder le doigt sur − descend tout seul, sans retirer
    const m=await p.locator('#v-labo .lb-d[data-id="gin"] [data-d="-1"]').boundingBox(); await p.mouse.move(m.x+m.width/2,m.y+m.height/2); await p.mouse.down(); await pause(p,2600); await p.mouse.up(); await pause(p,200); eq((await doses(p))[0],["gin",2.5],"garder le doigt sur −");
    // --- toucher le nombre : on tape la dose, le champ survit à un rafraîchissement ---
    await mix(p,[["gin",45],["citron",20]]); await clic(p,'.lb-d[data-id="gin"] [data-a="mixqedit"]'); await pause(p,100); await p.evaluate(()=>{ window.__c=document.activeElement; changed(); }); await p.keyboard.press("Control+A"); await p.keyboard.type("3,5");
    eq(await p.evaluate(()=>[document.activeElement===__c,__c.tagName,document.querySelectorAll("#v-labo .fb-co .lb-qi").length,parseFloat(getComputedStyle(__c).fontSize)>=16]),[true,"INPUT",1,true],"champ de la dose"); await p.keyboard.press("Enter"); await pause(p,200); eq((await doses(p))[0],["gin",35],"3,5 cl au clavier");
    // --- « Autre » : chercher n'importe quoi, le verser ---
    await p.evaluate(()=>{ const V=document.getElementById("v-labo"); V.scrollTop=V.scrollHeight; }); await pause(p,120); const au=await p.locator('#v-labo [data-a="mixadd"]').boundingBox(); await p.mouse.click(au.x+au.width/2,au.y+30); await pause(p,500); await p.locator("#pq").fill("chartreuse"); await pause(p,350); await p.locator('.sheet [data-a="pickit"]').first().click({force:true}); await pause(p,600); ok((await doses(p)).some(i=>/chartreuse/.test(i[0])),"« Autre » ne verse pas : "+JSON.stringify(await doses(p))); eq(await p.locator("#v-labo .fb-b[aria-pressed=true]").count(),3,"l'ingrédient ajouté a sa place dans la grille");
    return p; };

  // --- toucher une bouteille, ou vider le verre, pendant qu'on tape une dose (sur iPhone, le champ garde alors le curseur) : ce qui est tapé compte, l'écran reste entier ---
  const frappe=async()=>{ const p=await ouvre(); const tape=async v=>{ await clic(p,'.lb-d[data-id="gin"] [data-a="mixqedit"]'); await pause(p,100); await p.keyboard.press("Control+A"); await p.keyboard.type(v); };
    await mix(p,[["gin",45]]); await tape("3,5"); await p.evaluate(()=>ACT.mixpour({id:"campari"})); await pause(p,300);
    eq(await p.evaluate(()=>[S.mix.items.map(i=>[i.id,i.q]),[...document.querySelectorAll("#v-labo .lb-l>*")].map(e=>e.dataset.id+" "+(e.querySelector(".lb-q")||{textContent:"?"}).textContent.replace(/\s/g," "))]),[[["gin",35],["campari",22.5]],["gin 3,5 cl","campari 2,25 cl"]],"bouteille touchée pendant la frappe");
    await tape("2"); await p.evaluate(()=>ACT.mixclear()); await pause(p,400); eq(await p.evaluate(()=>[S.mix.items.length,document.querySelectorAll("#v-labo .lb-co").length,document.querySelectorAll("#v-labo .lb-re button").length]),[0,0,2],"verre vidé pendant la frappe"); return p; };

  const conseils=async()=>{ const p=await ouvre({stock:Object.assign({},BAR,{vodka:3,kahlua:3})});
    // --- un conseil à la fois ; l'appliquer fait toujours monter la note, jusqu'à ce qu'il n'y en ait plus ---
    let vus=0, plus=0, moins=0;
    for(const [n,I,o] of [["trop sucré",[["gin",45],["citron",10],["sirop_sucre",40]]],["trop acide",[["rhum_blanc",45],["citron_vert",45],["sirop_sucre",5]]],["trop fort",[["bourbon",90],["vermouth_rouge",10]]],["sec trop sucré",[["vodka",50],["kahlua",30]]],["vodka citron",[["vodka",100],["citron",10]]],["méthode",[["gin",50],["citron",25],["sirop_sucre",15]],{m:"stir",mUser:1}],["méthode, bulles",[["gin",50],["tonic",150]],{m:"shake",mUser:1}]]){
      await mix(p,I,o||{}); if(await p.locator("#v-labo .lb-c").count()>1) ok(false,n+" : plusieurs conseils à la fois"); if(o&&!await p.locator('#v-labo .lb-c[data-a="mm"]').count()) ok(false,n+" : pas de conseil de méthode");
      for(let k=0;k<7;k++){ const c=p.locator("#v-labo .lb-c"); if(!await c.count()) break; const t=net(await c.textContent()), a=await note(p); await c.click({force:true}); await pause(p,120); const z=await note(p); vus++; if(/^Ajoute /.test(t)) plus++; if(/^Réduis /.test(t)) moins++; ok(z>a||(z===a&&/shaker|remue|construis/i.test(t)),`${n} : « ${t} » ${a} → ${z}`); ok(k<6,n+" : les conseils ne s'arrêtent pas"); } }
    ok(vus>=6&&plus&&moins,`conseils rencontrés : ${vus}, dont ${plus} ajouts et ${moins} réductions`);
    // un verre trop petit pour un cocktail chargé : le conseil est de l'ajuster
    await mix(p,[["gin",90],["tonic",200]],{g:"rocks",gUser:1,ice:"cubes",m:"build"}); eq(await p.locator('#v-labo .lb-c[data-a="mixfit"]').count(),1,"ça déborde : pas de conseil"); await clic(p,".lb-c"); await pause(p,200); ok(await p.evaluate(()=>labFitsStrict(S.mix.items)),"« Ajuster » ne suffit pas");

    // --- le service se règle tout seul, et tient en trois mots sous le verre ---
    await mix(p,DAIQ); eq(await p.evaluate(()=>[S.mix.m,S.mix.gar.length]),["shake",1],"service automatique d'un daiquiri (méthode, décor)"); let c=await txt(p,".lb-v"); ok(/Au shaker/.test(c)&&/Coupe/.test(c)&&/citron vert/i.test(c),"le service sous le verre : "+c);
    await mix(p,[["gin",30],["campari",30],["vermouth_rouge",30]]); eq(await p.evaluate(()=>[S.mix.m,labGlass().g,labGlass().ice]),["stir","rocks","big"],"service automatique d'un negroni"); await mix(p,[["gin",45],["tonic",120]]); eq(await p.evaluate(()=>[S.mix.m,labGlass().g]),["build","highball"],"service automatique d'un gin tonic");
    await clic(p,".lb-v"); await pause(p,500); const F=await p.evaluate(()=>{ const s=document.querySelector(".sheet"); return {verres:s.querySelectorAll('[data-a="mixglass"]').length,LG:LGLASS.length,glaces:s.querySelectorAll('[data-a="mixice"]').length,decors:s.querySelectorAll('[data-a="mixgar"]').length,methodes:s.querySelectorAll('[data-a="mm"]').length,choisis:[...s.querySelectorAll('[aria-pressed="true"]')].map(b=>b.dataset.v||b.dataset.m),auto:!!s.querySelector('[data-a="lbauto"]')}; });
    eq([F.verres,F.glaces,F.decors,F.methodes,F.auto],[F.LG,4,18,3,false],"la feuille du service"); eq(F.choisis.slice(0,2).concat(F.choisis.slice(-1)),["highball","cubes","build"],"ce qui est choisi : "+F.choisis);
    const f=s=>p.locator(".sheet "+s).first().click({force:true}); await f('[data-a="mixglass"][data-v="vin"]'); await f('[data-a="mixice"][data-v="none"]'); await f('[data-a="mm"][data-m="stir"]'); await f('[data-a="mixgar"][data-v="olive"]'); await pause(p,200);
    eq(await p.evaluate(()=>[labGlass().g,labGlass().ice,S.mix.m,S.mix.gar.includes("olive")]),["vin","none","stir",true],"service choisi à la main"); await p.evaluate(()=>changed()); eq(await p.evaluate(()=>[S.mix.m,S.mix.gar.includes("olive")]),["stir",true],"un choix à la main reste");
    await f('[data-a="capset"][data-d="-1"]'); await pause(p,150); eq(await p.evaluate(()=>S.settings.glassCap.vin),44,"contenance du verre"); await f('[data-a="lbauto"]'); await pause(p,200); eq(await p.evaluate(()=>[S.mix.g||"",S.mix.m,labGlass().g]),["","build","highball"],"« Laisser Zeste choisir »"); await ferme(p);
    // un cocktail chargé garde son propre service
    for(const [id,g,m] of [["vesper","","shake"],["chasselas_spritz","",""],["old_fashioned","rocks","stir"]]) if(await p.evaluate(id=>!!RMAP[id],id)){ await p.evaluate(id=>ACT.tolab({id}),id); await pause(p,500); eq(await p.evaluate(id=>{ const r=RMAP[id]; return [labGlass().g===r.g,labGlass().ice===r.ice,S.mix.m===r.m]; },id),[true,true,true],id+" : son verre, sa glace, sa méthode"); ok((await txt(p,".fb-co")).includes("D’après"),id+" : rien ne dit d'où vient le mélange"); }

    // --- derrière le mot : l'analyse ---
    await mix(p,[["gin",45],["citron",10],["sirop_sucre",40]]); await clic(p,'[data-a="lbana"]'); await pause(p,550); const T=await feuilleTxt(p); ok(["Équilibre","Force","Remplissage","Glace","Ça ressemble à"].every(m=>T.includes(m)),"analyse : "+T.slice(0,240));
    const A=await p.evaluate(()=>{ const s=document.querySelector(".sheet"); return {radar:!!s.querySelector("svg.radar,.radar svg,.rp-g svg"),styles:s.querySelectorAll('[data-a="mixtype"]').length,ia:!!s.querySelector('[data-a="aiprompt"]'),proches:s.querySelectorAll('[data-a="rec"]').length}; }); eq(A,{radar:true,styles:6,ia:true,proches:3},"analyse : radar, styles, IA, cocktails proches");
    const a0=await note(p), corr=p.locator('.sheet [data-a="advdo"]').first(); if(await corr.count()){ await corr.click({force:true}); await pause(p,300); ok(await note(p)>a0,"la correction de l'analyse ne fait pas monter la note"); } else ok(false,"aucune correction dans l'analyse d'un mélange trop sucré");
    return p; };

  const servir=async()=>{ const p=await ouvre({labBest:12,labServes:3});
    // --- servir : la note, un mot, une phrase ; plus de tableau ---
    await mix(p,DAIQ); const s=await note(p); await clic(p,'[data-a="mixserve"]'); await pause(p,120); await p.evaluate(()=>svSkip()); await pause(p,500);
    const V=await p.evaluate(()=>{ const e=document.getElementById("serve"); return {n:e.querySelector(".sv-num b").textContent,t:e.textContent,mot:labGrade(labScore(analyze()).score)[0],goals:e.querySelectorAll(".sv-goal,.sv-ring,.sv-adv").length,act:[...e.querySelectorAll("button")].map(b=>b.dataset.a),gv:!!e.querySelector("svg.gv"),best:S.labBest,serves:S.labServes}; });
    eq([+V.n,V.goals,V.act,V.gv,V.best,V.serves],[s,0,["svsave","svclose"],true,s,4],"l'écran « servi »"); ok(V.t.includes(V.mot)&&/Plutôt/.test(V.t),"mot et phrase : "+net(V.t)); ok(/record/i.test(V.t),"record non fêté : "+net(V.t));
    await p.locator('#serve [data-a="svclose"]').click({force:true}); await pause(p,600); eq(await p.evaluate(()=>[!!document.getElementById("serve"),S.mix.items.length]),[false,3],"« Continuer » garde le mélange");
    // enregistrer : un nom, et c'est un cocktail à toi
    await clic(p,'[data-a="mixsave"]'); await pause(p,500); await p.locator("#nm").fill("Daiquiri du test"); await p.locator('.sheet [data-a="savemix"]').click({force:true}); await pause(p,700); eq(await p.evaluate(()=>S.custom.map(c=>c.n)),["Daiquiri du test"],"création enregistrée"); await ferme(p);
    // un seul rôle : rien à noter
    await mix(p,[["gin",45]]); await p.evaluate(()=>ACT.mixserve()); await pause(p,300); ok(await p.evaluate(()=>!document.getElementById("serve")&&/second ingrédient/.test(document.getElementById("toast").textContent)),"un seul rôle : servi quand même");

    // --- partir d'un cocktail ---
    await p.evaluate(()=>{ ACT.mixclear(); hideToast(); }); await pause(p,500); await clic(p,'[data-a="lbpart"]'); await pause(p,550); ok(await p.locator('.sheet [data-a="tolab"]').count()>=6,"« Pars d'un cocktail » : peu de choix"); await p.locator("#lq").fill("negron"); await pause(p,300); await p.locator('.sheet [data-a="tolab"][data-id="negroni"]').click({force:true}); await pause(p,700);
    eq(await p.evaluate(()=>[S.mix.items.map(i=>i.id).sort(),document.querySelectorAll(".sheet.open,.sheet").length,!!document.querySelector("#v-labo .fb-co")]),[["campari","gin","vermouth_rouge"],0,true],"cocktail chargé"); ok(/D’après le Negroni/.test(await txt(p,".fb-co")),"« D'après le Negroni » : "+await txt(p,".fb-co"));

    // --- les défis de la semaine ---
    await p.evaluate(()=>{ ACT.mixclear(); hideToast(); }); await pause(p,500); await clic(p,'[data-a="lbdefis"]'); await pause(p,500); const D=await p.evaluate(()=>({k:[...document.querySelectorAll('.sheet [data-a="chal"]')].map(b=>b.dataset.k),W:weekChallenges().map(c=>c.key),t:document.querySelector(".sheet").textContent,n:weekChallenges().map(c=>c.t)}));
    eq(D.k,D.W,"trois défis"); ok(D.n.every(t=>D.t.includes(t)),"titres des défis"); await p.locator('.sheet [data-a="chal"]').first().click({force:true}); await pause(p,600); eq(await p.evaluate(()=>[S.chalOn===weekChallenges()[0].key,document.querySelectorAll(".sheet").length]),[true,0],"défi relevé, la feuille se ferme"); ok((await txt(p,'[data-a="lbdefis"]')).includes(net(D.n[0])),"au repos, le défi en cours n'est pas dit : "+await txt(p,'[data-a="lbdefis"]'));
    // un défi fabriqué, pour ne pas dépendre de la semaine : trois ingrédients au plus, 50 ou plus
    await p.evaluate(()=>{ const w=weekKey(); weekChallenges=()=>[{key:"mini_"+w,lvl:3,t:"Minimaliste",d:"Trois au plus.",c:[["3 ingrédients maximum",A=>A.items.length<=3]],min:50}]; S.chalOn="mini_"+w; changed(); });
    await mix(p,DAIQ.concat([["triple_sec",15]])); ok(/Minimaliste/.test(await txt(p,".lb-f"))&&/3 ingrédients maximum/i.test(await txt(p,".lb-f")),"contrainte non remplie : "+await txt(p,".lb-f")); await mix(p,DAIQ); ok(/servir/.test(await txt(p,".lb-f")),"défi prêt : "+await txt(p,".lb-f"));
    await p.evaluate(()=>{ openServe(); svSkip(); }); await pause(p,400); eq(await p.evaluate(()=>[(S.chal||{})["mini_"+weekKey()]>=50,S.chalHard,!!document.querySelector("#serve .sv-chal.win"),TROPHIES.find(t=>t[0]==="chal1")[4]()]),[true,1,true,1],"défi réussi, compté par les trophées"); ok(/Défi réussi/.test(await p.evaluate(()=>document.getElementById("serve").textContent)),"« Défi réussi » n'est pas dit");
    return p; };

  const maison=async()=>{ const p=await ouvre({preps:[{id:"p1",tpl:"gingembre",d:new Date(Date.now()-3*J).toISOString()},{id:"p2",tpl:"simple",d:new Date(Date.now()-1*J).toISOString()}]}); await clic(p,'[data-a="lt"][data-t="home"]'); await pause(p,300);
    const M=await p.evaluate(()=>{ const v=document.getElementById("v-labo"); return {prep:v.querySelectorAll('[data-a="prep"]').length,tech:v.querySelectorAll('[data-a="tech"]').length,T:TECH.length,plus:v.querySelectorAll('[data-a="newprep"]').length,t:v.innerText,grille:v.querySelectorAll(".fb-g").length,on:v.querySelector('[data-a="lt"][aria-selected="true"]').textContent,P:S.preps.length}; });
    eq([M.prep,M.tech,M.plus,M.grille,M.on],[M.P,M.T,1,0,"Fait maison"],"« Fait maison »"); ok(/gingembre/i.test(M.t)&&/jour/.test(M.t),"préparations en cours, avec les jours restants : "+net(M.t).slice(0,160)); await clic(p,'[data-a="tech"]'); await pause(p,500); ok((await feuilleTxt(p)).length>60,"une technique ne s'ouvre pas"); await ferme(p); await clic(p,'[data-a="lt"][data-t="compose"]'); await pause(p,250); ok(await p.locator("#v-labo .fb-g").count()>0,"retour à « Composer »"); return p; };

  const formats=async()=>{ const p=await ouvre({}, {w:390,h:844});
    const NEG=[["gin",30],["campari",30],["vermouth_rouge",30]], CINQ=[["gin",30],["campari",20],["vermouth_rouge",20],["triple_sec",10],["citron",15]], MAL=[["gin",45],["citron",10],["sirop_sucre",40],["campari",15],["menthe",4]];
    for(const [w,h,I,txt] of [[390,844,DAIQ],[390,844,NEG],[320,568,NEG],[390,844,NEG,"1.3"],[390,844,MAL],[375,667,DAIQ],[375,667,MAL],[320,568,CINQ],[320,568,MAL],[430,932,CINQ],[375,667,DAIQ,"1.3"],[390,844,CINQ,"1.3"],[844,390,MAL],[1280,800,CINQ]]){ await p.setViewportSize({width:w,height:h}); await p.evaluate(t=>{ S.settings.txt=t||"auto"; applyTextScale(); },txt); await mix(p,I); await pause(p,450);
      const G=await p.evaluate(()=>{ const v=document.getElementById("v-labo"), c=v.querySelector(".fb-co"), r=c.getBoundingClientRect(), tb=document.querySelector(".tabbar").getBoundingClientRect(), vu=e=>{ const b=e.getBoundingClientRect(); return b.width&&b.height; };
        return {caches:[...c.querySelectorAll(".lb-b>*")].filter(e=>{ const b=e.getBoundingClientRect(), t=document.elementFromPoint(b.left+b.width/2,b.bottom-6); return b.bottom>r.bottom+1||!t||!e.contains(t); }).length, large:document.documentElement.scrollWidth-innerWidth, gauche:Math.round(r.left), droite:Math.round(innerWidth-r.right), haut:Math.round(r.top), sous:Math.round((tb.top>innerHeight/2?tb.top:innerHeight)-r.bottom), libres:[...v.querySelectorAll(".fb-b .fb-d")].filter(e=>{ const b=e.getBoundingClientRect(); return b.top>=0&&(r.left>innerWidth/3||b.top+b.height*.6<=r.top); }).length, dehors:[...c.querySelectorAll("button,b,h2,p,span")].filter(e=>vu(e)&&(e.getBoundingClientRect().right>r.right+1||e.getBoundingClientRect().left<r.left-1)&&!e.closest(".fb-vs,.fb-us")).map(e=>e.className+":"+e.textContent.slice(0,14)).slice(0,3),
          petits:[...v.querySelectorAll("button")].filter(b=>vu(b)&&!b.closest(".fb-g")).map(b=>{ const x=(b.closest("label")||b).getBoundingClientRect(); return [b.dataset.a,Math.round(x.width),Math.round(x.height)]; }).filter(x=>x[1]<44||x[2]<44).slice(0,3), actif:!!c.querySelector('[data-a="mixserve"]'), grille:Math.round(v.querySelector(".fb-g").getBoundingClientRect().width),
          // une flèche seule sur sa ligne, ou un mot de la note coupé
          seules:[...c.querySelectorAll(".fb-va")].filter(vu).filter(f=>{ const y=f.getBoundingClientRect(), m=(y.top+y.bottom)/2, W=document.createTreeWalker(f.closest("button"),4); let t, ok=0; while(t=W.nextNode()){ const R=document.createRange(); R.selectNodeContents(t); if(t.data.trim()&&[...R.getClientRects()].some(q=>q.top<=m&&q.bottom>=m&&q.right<=y.left+2)) ok=1; } return !ok; }).map(f=>f.closest("button").dataset.a),
          penche:[...c.querySelectorAll("*")].filter(e=>getComputedStyle(e).fontStyle!=="normal").length,
          mots:["Excellent","Réussi","Buvable","Déséquilibré"].filter(m=>{ const g=labGrade; labGrade=()=>[m,""]; lbPose(c,lbPanneau()); labGrade=g; const t=c.querySelector(".lb-t h2 button"); if(!t) return false; const R=document.createRange(); R.selectNodeContents(t); return new Set([...R.getClientRects()].filter(q=>q.width>1).map(q=>Math.round((q.top+q.bottom)/2/12))).size>1; })}; });
      const n=`${w}×${h}, ${I===MAL?"cinq ingrédients et un conseil":I===NEG?"negroni":I.length+" ingrédients"}${txt?", texte ×"+txt:""}`; ok(G.large<=0,n+" : la page dépasse de "+G.large+" px"); eq([G.dehors,G.petits,G.seules,G.mots,G.penche],[[],[],[],[],0],n+" (hors du panneau, cibles sous 44 px, flèches seules, notes coupées, faux italique)"); ok(G.haut>=0&&G.sous>=0&&G.actif&&!G.caches,n+" : panneau "+JSON.stringify(G)); ok(G.libres>=(txt?3:w<360?4:5),n+" : plus que "+G.libres+" bouteilles à toucher"); if(w>=844) ok(G.grille<w*.75,n+" : pas deux colonnes"); }
    await p.evaluate(()=>{ S.settings.txt="auto"; applyTextScale(); }); await p.setViewportSize({width:390,height:844}); await pause(p,200);
    // la bouteille touchée reste visible au-dessus du panneau, même en bas de la grille
    await p.evaluate(()=>{ ACT.mixclear(); hideToast(); }); await pause(p,500); await p.locator('#v-labo .fb-b[data-id="menthe"]').scrollIntoViewIfNeeded(); await clic(p,'.fb-b[data-id="menthe"]'); await pause(p,700); const Z=await p.evaluate(()=>({b:document.querySelector('#v-labo .fb-b[data-id="menthe"]').getBoundingClientRect().bottom,c:document.querySelector("#v-labo .fb-co").getBoundingClientRect().top})); ok(Z.b<=Z.c+2,"la menthe touchée passe sous le panneau : "+JSON.stringify(Z));
    return p; };

  await Promise.all([repos(),verser(),frappe(),conseils(),servir(),maison(),formats()]);
  return "tes bouteilles et deux boutons au repos ; toucher ou garder le doigt verse, le verre dessiné contient vraiment ce qui est versé ; un conseil à la fois, qui fait toujours monter la note ; service automatique et réglable ; note en servant ; défis, analyse et « Fait maison » ; du petit iPhone à l'ordinateur.";
});
