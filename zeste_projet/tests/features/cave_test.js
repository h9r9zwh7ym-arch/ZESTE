// 2.0 : la cave. Plusieurs bouteilles par alcool (S.bottles, en ml) ; S.stock (0 à 4), lu par tout le moteur, en est déduit,
// et un ancien écran qui écrit S.stock réaligne les bouteilles. Reprise des anciennes données, sauvegardes dans les deux sens.
require('../page.js')("Cave",async({page,ok,eq})=>{
  const L=p=>p.evaluate(()=>S.bottles.map(b=>[b.id,b.v,b.q]));
  // 1. reprise d'un bar de l'ancienne version
  { const D=864e5, now=Date.now();
    const p=await page({stock:{gin:2,rhum_blanc:2,campari:0,vermouth_rouge:1,tonic:1,sirop_sucre:4,inconnu:3},price:{rhum_blanc:{p:30,v:1000}},opened:{vermouth_rouge:now-5*D}});
    eq(await L(p),[["gin",700,350],["rhum_blanc",1000,500],["campari",700,0],["vermouth_rouge",750,187.5]],"reprise du stock");
    eq(await p.evaluate(()=>[S.stock.gin,S.stock.rhum_blanc,S.stock.campari,S.stock.vermouth_rouge,S.stock.tonic]),[2,2,0,1,1],"niveaux après reprise");
    ok(await p.evaluate(()=>new Set(S.bottles.map(b=>b.u)).size===S.bottles.length),"identifiants de bouteille en double");
    eq(await p.evaluate(t=>[caveOf("vermouth_rouge")[0].o===t,S.opened.vermouth_rouge===t,keepLeft("vermouth_rouge")],now-5*D),[true,true,25],"date d’ouverture reprise");
    eq(await p.evaluate(()=>caveOf("rhum_blanc")[0].p),30,"prix repris");
    await p.evaluate(()=>save()); await p.reload(); await p.waitForFunction(()=>window.__ZT);
    eq(await L(p),[["gin",700,350],["rhum_blanc",1000,500],["campari",700,0],["vermouth_rouge",750,187.5]],"bouteilles après rechargement"); await p.close(); }
  // 2. plusieurs bouteilles du même alcool
  { const p=await page({stock:{gin:4}});
    eq(await p.evaluate(()=>{ const a=caveOf("gin")[0], h=caveAdd("gin",{n:"Hendrick’s"}); return [h.n,h.v,h.q,caveLabel(h),caveLabel(a),caveSum("gin"),S.stock.gin,has("gin")]; }),["Hendrick’s",700,700,"Hendrick’s","Gin",1400,4,true],"deuxième gin");
    eq(await p.evaluate(()=>{ const [a,h]=caveOf("gin"); caveSet(a.u,40); return caveTake("gin",60).map(([u,m])=>[u===a.u?"a":u===h.u?"h":u,m]); }),[["a",40],["h",20]],"la bouteille entamée d’abord, la suivante complète");
    eq(await p.evaluate(()=>{ const [a,h]=caveOf("gin"); return [a.q,h.q,S.stock.gin]; }),[0,680,3],"niveaux après avoir servi");
    eq(await p.evaluate(()=>{ const [a,h]=caveOf("gin"); caveGive([[a.u,40],[h.u,20]]); return [a.q,h.q,S.stock.gin]; }),[40,700,4],"rendre remet exactement");
    eq(await p.evaluate(()=>{ const [a,h]=caveOf("gin"); const x=caveTake("gin",30,h.u), t=caveActive("gin").u===h.u; caveGive(x); return [t,caveActive("gin").u===a.u]; }),[true,true],"la dernière servie est la bouteille en cours ; annuler rend sa place à l’autre");
    eq(await p.evaluate(()=>{ const r=caveTake("gin",5000), s=caveSum("gin"); return [r.reduce((a,x)=>a+x[1],0),s,S.stock.gin,has("gin")]; }),[740,0,0,false],"jamais de niveau négatif");
    eq(await p.evaluate(()=>{ const [a,h]=caveOf("gin"); caveGive([[a.u,9999],["disparue",50]]); return [a.q,h.q]; }),[700,0],"rendre ne dépasse pas la contenance et ignore une bouteille retirée");
    eq(await p.evaluate(()=>{ const [a,h]=caveOf("gin"); const x=caveDel(h.u); const n=caveOf("gin").length; cavePut(x); const m=caveOf("gin").length; caveDel(a.u); caveDel(h.u); return [n,m,S.stock.gin===undefined,inBar("gin")]; }),[1,2,true,false],"retirer, remettre, tout retirer"); await p.close(); }
  // 3. un ancien écran écrit S.stock : les bouteilles suivent
  { const p=await page({stock:{gin:4,campari:3}});
    eq(await p.evaluate(()=>{ S.stock.gin=1; save(); return [caveSum("gin"),S.stock.gin]; }),[175,1],"niveau écrit directement");
    eq(await p.evaluate(()=>{ caveAdd("gin"); S.stock.gin=2; save(); return [caveOf("gin").map(b=>b.q),S.stock.gin]; }),[[350,0],2],"niveau global réparti, la bouteille en cours d’abord");
    eq(await p.evaluate(()=>{ S.stock.campari=4; save(); return [caveSum("campari"),S.stock.campari]; }),[700,4],"remise à plein par le niveau");
    eq(await p.evaluate(()=>{ ACT.rmstock({id:"campari"}); return [caveOf("campari").length,S.stock.campari===undefined]; }),[0,true],"retirée depuis la fiche");
    eq(await p.evaluate(()=>{ ACT.addtoggle({id:"vodka"}); return [caveOf("vodka").map(b=>[b.v,b.q]),S.stock.vodka]; }),[[[700,700]],4],"ajoutée d’un toucher");
    eq(await p.evaluate(()=>{ ACT.addtoggle({id:"tonic"}); return [caveOf("tonic").length,S.stock.tonic,has("tonic")]; }),[0,1,true],"un soda reste « j’en ai »"); await p.close(); }
  // 4. dates d'ouverture : par bouteille, et la plus ancienne compte
  { const D=864e5, p=await page({stock:{prosecco:4,vermouth_rouge:4}});
    eq(await p.evaluate(()=>{ const b=caveOf("prosecco")[0], before=[b.o,keepLeft("prosecco")]; caveTake("prosecco",90); return [before,Date.now()-b.o<5000,S.opened.prosecco===b.o,keepLeft("prosecco")]; }),[[0,null],true,true,3],"ouverte au premier verre");
    eq(await p.evaluate(D=>{ const a=caveOf("vermouth_rouge")[0]; caveTake("vermouth_rouge",30); a.o=Date.now()-28*D; caveAdd("vermouth_rouge"); save(); return [S.stock.vermouth_rouge,keepLeft("vermouth_rouge")]; },D),[4,2],"une bouteille neuve à côté ne cache pas celle à finir");
    eq(await p.evaluate(()=>{ const a=caveOf("vermouth_rouge")[0]; caveSet(a.u,a.v); return [a.o,S.opened.vermouth_rouge===undefined]; }),[0,true],"remise à plein : plus de date d’ouverture");
    eq(await p.evaluate(()=>{ const avant=S.bubbleSaved; caveTake("prosecco",5000); return [!avant,S.bubbleSaved]; }),[true,1],"bouteille pétillante finie à temps : trophée"); await p.close(); }
  // 5. données abîmées
  { const p=await page({stock:{gin:3},bottles:"abîmé"}); eq(await L(p),[["gin",700,525]],"S.bottles illisible : reprise du stock"); await p.close();
    const q=await page({stock:{gin:3,campari:4},bottles:[{u:"a",id:"gin",v:700,q:-5},{u:"a",id:"gin",v:9e9,q:300},{u:"c",id:"licorne",v:700,q:10},null,{u:"d",id:"tonic",v:700,q:10},{u:"e",id:"campari",n:"x".repeat(200),v:"700",q:99999}]});
    const r=await q.evaluate(()=>({n:S.bottles.length,u:new Set(S.bottles.map(b=>b.u)).size,gin:caveOf("gin").every(b=>b.q>=0&&b.q<=b.v&&b.v<=5000),bad:S.bottles.some(b=>!["gin","campari"].includes(b.id)),c:caveOf("campari").map(b=>[b.v,b.q<=b.v,b.n.length<=40]),g:S.stock.gin}));
    eq([r.n,r.u,r.gin,r.bad,r.c],[3,3,true,false,[[700,true,true]]],"bouteilles réparées"); await q.close(); }
  // 6. sauvegardes : nouvelle → ancienne → nouvelle, et nouvelle → nouvelle
  { const p=await page({stock:{gin:4}});
    const r=await p.evaluate(()=>{ caveAdd("gin",{n:"Bombay",v:1000,q:250}); caveSet(caveOf("gin")[0].u,350); S.hist=[{id:"negroni",t:Date.now(),m:2,v:"mine",x:[["z",30]]}]; save();
      const json=JSON.parse(JSON.stringify(S)); const neu=sanitizeBackup(json); const old=JSON.parse(JSON.stringify(json)); delete old.bottles; const back=sanitizeBackup(old);
      const sum=x=>{ S=x; fixState(); return [S.stock.gin,caveOf("gin").map(b=>[b.n,b.v,b.q])]; };
      return {hist:neu.hist[0].m===2&&neu.hist[0].v==="mine"&&JSON.stringify(neu.hist[0].x)==='[["z",30]]', neu:sum(neu), old:sum(back)}; });
    ok(r.hist,"sauvegarde : le nombre de verres, ta version ou ce qui a été pris est perdu");
    eq(r.neu,[2,[["",700,350],["Bombay",1000,250]]],"sauvegarde complète"); eq(r.old,[2,[["",700,350]]],"sauvegarde sans bouteilles : le niveau est repris"); await p.close(); }
  // 7. autonomie et prix
  { const p=await page({stock:{gin:4,islay:4,poire:4},price:{gin:{p:35,v:700}}});
    eq(await p.evaluate(()=>[caveGlasses(caveSum("gin"),"gin"),glassesLeft("gin")]),[16,16],"verres restants d’un gin plein");
    ok(await p.evaluate(()=>{ caveAdd("gin"); return glassesLeft("gin")===32; }),"deux gins pleins ne donnent pas le double de verres");
    eq(await p.evaluate(()=>[caveGlasses(700,"islay"),caveGlasses(750,"poire")]),[17,7],"alcool presque absent des recettes : un verre sec sert de mesure");
    eq(await p.evaluate(()=>{ const [a,b]=caveOf("gin"); caveDel(b.u); a.p=70; a.v=1000; caveDerive("gin"); return Math.round(unitPrice("gin")*1000); }),70,"prix au litre : celui de la bouteille en cours"); await p.close(); }
  // 8. un seul compte partout : chaque bouteille qui a encore quelque chose (ni les vides, ni les softs), et tous les verres, secs compris
  { const p=await page({stock:{gin:4,campari:4,cognac:0,tonic:1,menthe:1}});
    const r=await p.evaluate(()=>{ const net=e=>e.textContent.replace(/\s+/g," ").trim(); checkTrophies=()=>{}; ["Larusée Bleue","Bombay Sapphire"].forEach(n=>caveAdd("gin",{n})); servirCocktail("negroni"); servirSec(caveOf("gin")[1].u); switchTab("bar");
      ACT.storage({}); const sto=net(SHEETS[SHEETS.length-1].el.querySelector(".sto-card span")); return [net(document.querySelector("#v-bar .fb-h p")),barCount(),sto]; });
    eq(r,["avec tes 4 bouteilles",4,"4 bouteilles, 0 note, 2 verres"],"compte des bouteilles et des verres (Bar, trophées, stockage)"); await p.close(); }
  return "ancien bar repris sans perte, plusieurs bouteilles par alcool, anciens écrans alignés, dates d’ouverture par bouteille, données abîmées réparées, sauvegardes dans les deux sens, verres restants exacts.";
});
