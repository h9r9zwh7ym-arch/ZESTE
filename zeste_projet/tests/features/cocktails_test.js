// 2.0 : l'onglet Cocktails dit la même chose que l'accueil et le Bar. Quand on parcourt, une ligne par cocktail ; ses variantes sont dans sa fiche,
// les créations jamais testées attendent derrière « Voir aussi ». Chercher un nom, un filtre « Créations » ou les favoris montrent tout.
require('../page.js')("Liste des cocktails", async({page,ok,eq})=>{
  const seed=require('../etats.js').depart, p=await page(seed), q=(f,a)=>p.evaluate(f,a);
  await q(()=>{ window.lignes=()=>[...document.querySelectorAll('#v-cocktails [data-a="rec"]')].map(e=>e.dataset.id); window.txt=s=>(document.querySelector(s)?.textContent||"").replace(/\s+/g," "); ACT.setmoment({v:"soir"}); });
  // le même nombre partout
  const N=await q(()=>{ const o={bar:fbFaisables().length}; switchTab("today"); o.accueil=parseInt([...document.querySelectorAll("#v-today .ac-p")].find(e=>e.dataset.k==="tout").textContent); [...document.querySelectorAll('#v-today [data-a="gofaisables"]')].pop().click(); return o; }); await p.waitForTimeout(500);
  const F=await q(()=>({titre:parseInt(txt("#v-cocktails .list-h b")),ids:lignes(),bar:fbFaisables().map(r=>r.id)}));
  eq([N.accueil,F.titre,F.ids.length],[N.bar,N.bar,N.bar],"« Tout voir » n'ouvre pas le nombre annoncé"); eq([...F.ids].sort(),[...F.bar].sort(),"pas les mêmes cocktails qu'au Bar");
  // rien n'est caché en douce : ce qui manque est dit, et s'ouvre
  const v=await q(()=>filtered().length), dit=await q(()=>txt('#v-cocktails [data-a="cxtout"]')); eq(dit,`Voir aussi ${v-N.bar} variantes`,"le bouton ne dit pas ce qui est rangé");
  await p.click('#v-cocktails [data-a="cxtout"]'); await p.waitForTimeout(300);
  eq(await q(()=>[lignes().length,txt("#v-cocktails .list-h b"),txt('#v-cocktails [data-a="cxtout"]')]),[v,`${v} recettes, variantes comprises`,"Masquer les variantes"],"« Voir aussi »");
  await p.click('#v-cocktails [data-a="cxtout"]'); await p.waitForTimeout(300); eq(await q(()=>lignes().length),N.bar,"les variantes ne se rangent plus");
  // « Tous » : trois parties, aucune création, un cocktail au plus par partie ; une variante ne revient pas sous un cocktail déjà faisable ; aucun cocktail de tête ne disparaît
  const T=await q(()=>{ CF.main=""; CF.lim={ok:999,one:999,rest:999}; CF.all=1; dirty.cocktails=1; renderView("cocktails"); const P=[...document.querySelectorAll("#cx-res .list-h")].map(h=>({n:h.querySelector("b").textContent,k:+h.querySelector("span").textContent,ids:[...h.nextElementSibling.querySelectorAll('[data-a="rec"]')].map(e=>e.dataset.id)}));
    const vus=new Set(), mal=[]; P.forEach(x=>{ const ici=new Set(); x.ids.forEach(id=>{ const f=ficheDe(id); if(ici.has(f)||(id!==f&&vus.has(f))) mal.push(id); ici.add(f); }); ici.forEach(f=>vus.add(f)); });
    const la=new Set(P.flatMap(x=>x.ids)); return {P:P.map(x=>[x.n.replace(/\s+/g," "),x.k===x.ids.length]),ok:P[0].k,mal,cr:[...la].filter(id=>RMAP[id].cr),perdus:RECS.filter(r=>!r.cr&&ficheDe(r.id)===r.id&&!la.has(r.id)).map(r=>r.id),dit:txt('#v-cocktails [data-a="cxtout"]'),nv:RECS.filter(r=>!r.cr&&!la.has(r.id)).length,nc:RECS.filter(r=>r.cr).length}; });
  eq(T.P,[["Faisables maintenant",true],["Il manque une chose",true],["Pour plus tard",true]],"les trois parties"); eq([T.ok,T.mal,T.cr,T.perdus],[N.bar,[],[],[]],"« Tous »"); eq(T.dit,`Voir aussi ${T.nv} variantes et ${T.nc} créations à tester`,"ce qui est rangé dans « Tous »");
  // chercher trouve une variante et une création ; les favoris et le filtre « Créations » ne cachent rien ; le nombre du bouton des filtres est celui de la liste
  const C=await q(()=>{ const o={}, cr=RECS.find(r=>r.cr), va=t=>{ CF.lim={all:999}; dirty.cocktails=1; renderView("cocktails"); return lignes(); };
    CF.q="Southside"; o.v=va().includes("southside"); CF.q=cr.n; o.c=va().includes(cr.id); CF.q=""; o.row=!!document.querySelector('[data-a="cxtout"]');
    S.fav=["negroni","cardinale","mezcal_negroni"]; CF.main="fav"; o.fav=va().sort(); o.favRow=!!document.querySelector('#v-cocktails [data-a="cxtout"]'); CF.main="ok"; CF.x=["crea"]; o.crea=va().every(id=>RMAP[id].cr); CF.main=""; o.nc=(()=>{ CF.sort="az"; const n=va().length; CF.sort="score"; return n; })(); CF.x=[];
    CF.base=["gin"]; filterSheet(); o.f=parseInt(document.querySelector(".sheet-foot").textContent.match(/\d+/)[0]); closeSheet(); CF.sort="az"; o.l=va().length; CF.sort="score"; CF.base=[]; return o; });
  ok(C.v&&C.c,"la recherche ne trouve pas une variante ou une création : "+JSON.stringify(C)); eq([C.fav,C.favRow],[["cardinale","mezcal_negroni","negroni"],false],"favoris regroupés"); ok(C.crea&&C.nc===T.nc,"filtre « Créations » : "+C.nc); eq(C.f,C.l,"le nombre du bouton des filtres n’est pas celui de la liste");
  // une variante faisable dont le cocktail de tête ne l'est pas se montre quand même
  const G=await q(()=>{ S.stock={gin:3}; S.bottles=[]; SREV++; STC={}; MEMO={}; ACT.gofaisables({}); return {ids:lignes(),bar:fbFaisables().map(r=>r.id),ws:status(RMAP.whisky_sour).ok}; }); ok(!G.ws&&G.ids.includes("gin_sour"),"Gin Sour disparaît faute de whisky : "+G.ids); eq([...G.ids].sort(),[...G.bar].sort(),"gin seul : liste et Bar");
  // la carte du monde : jamais ouverte deux fois, et un toucher pendant qu'elle se referme ne fait rien
  eq(await q(()=>{ ACT.mapfs(); ACT.mapfs(); const e=document.getElementById("mapfs"), n=document.querySelectorAll("#mapfs").length; ACT.mapclose(); e.querySelector('[data-a="mapreg"]').click(); e.querySelector('[data-a="mapzoom"]').click(); e.querySelector("#mfsvg").dispatchEvent(new PointerEvent("pointerdown",{pointerId:1,bubbles:true})); return n; }),1,"carte ouverte deux fois");
  await p.waitForTimeout(500); eq(await q(()=>document.querySelectorAll("#mapfs").length),0,"la carte fermée reste à l’écran");
  return `${N.bar} cocktails annoncés à l'accueil, au Bar et dans la liste ; ${T.nv} variantes et ${T.nc} créations rangées derrière un bouton, trouvées par la recherche ; favoris et filtres justes.`;
});
