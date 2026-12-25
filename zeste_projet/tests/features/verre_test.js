// 2.0 : noter un verre fait descendre les bouteilles. Cocktail (doses de la recette, ta version, nombre de verres, remplacement)
// ou verre sec ; l'annulation rend exactement ce qui a été pris, même après une correction à la main.
require('../page.js')("Verres notés",async({page,ok,eq})=>{
  const q=p=>p.evaluate(()=>Object.fromEntries(S.bottles.map(b=>[b.n||b.id,b.q])));
  { const p=await page({stock:{gin:4,campari:4,vermouth_rouge:4,vermouth_dry:4,orange_bitters:4,rye:4,absinthe:4,cerise:4,cognac:2,tonic:1}});
    // Negroni : 3 cl de chaque (IBA)
    const r=await p.evaluate(()=>{ window.R=servirCocktail("negroni"); const h=S.hist[S.hist.length-1]; return {k:R.k,same:R.t===h.t,id:h.id,x:h.x.map(([u,m])=>[caveBy(u).id,m]),m:h.m}; });
    eq([r.k,r.same,r.id,r.x,r.m],["c",true,"negroni",[["gin",30],["campari",30],["vermouth_rouge",30]],undefined],"Negroni noté");
    let a=await q(p); eq([a.gin,a.campari,a.vermouth_rouge,a.vermouth_dry],[670,670,720,750],"trois bouteilles descendent de 3 cl");
    eq(await p.evaluate(()=>verreParts(R).map(x=>[x.b.id,x.ml,x.left])),[["gin",30,15],["campari",30,22],["vermouth_rouge",30,24]],"ce qu’il reste, en verres");
    await p.evaluate(()=>verreSet(R,3)); a=await q(p); eq([a.gin,a.campari,a.vermouth_rouge,await p.evaluate(()=>[S.hist.length,S.hist[0].m])],[610,610,660,[1,3]],"trois verres");
    await p.evaluate(()=>verreSet(R,1)); a=await q(p); eq([a.gin,await p.evaluate(()=>"m" in S.hist[0])],[670,false],"retour à un verre");
    await p.evaluate(()=>verreUndo(R)); a=await q(p); eq([a.gin,a.campari,a.vermouth_rouge,await p.evaluate(()=>[S.hist.length,caveOf("gin")[0].o])],[700,700,750,[0,0]],"annuler rend tout, la bouteille redevient neuve");
    // facultatif et rinçage : rien
    await p.evaluate(()=>{ servirCocktail("martini"); servirCocktail("remember_maine"); }); a=await q(p);
    eq([a.gin,a.vermouth_dry,a.orange_bitters,a.rye,a.absinthe,a.cerise],[640,740,200,640,700,685],"facultatif et rinçage du verre non comptés");
    // ta version, plus forte
    eq(await p.evaluate(()=>{ S.adj={negroni:{f:1}}; const av=caveSum("gin"), ref=servirCocktail("negroni"); const d=[Math.round((av-caveSum("gin"))*10)/10,S.hist[S.hist.length-1].v]; verreUndo(ref); S.adj={}; return d; }),[35,"mine"],"ta version comptée");
    // corriger puis annuler ; retirer puis annuler
    eq(await p.evaluate(()=>{ const ref=servirCocktail("gin_tonic"), b=caveOf("gin")[0]; caveSet(b.u,690); verreUndo(ref); const x=b.q; const r2=servirCocktail("gin_tonic"); caveDel(b.u); verreUndo(r2); return [x,caveOf("gin").length,S.hist.some(h=>h.id==="gin_tonic")]; }),[700,0,false],"annuler après correction ou retrait");
    await p.close(); }
  // trop peu : on prend ce qui reste, le verre est noté
  { const p=await page({stock:{gin:4,campari:4,vermouth_rouge:4}});
    eq(await p.evaluate(()=>{ const b=caveOf("gin")[0]; caveSet(b.u,10); const ref=servirCocktail("negroni"); const o=[b.q,S.hist.length,S.stock.gin]; verreUndo(ref); return o.concat([b.q,S.hist.length]); }),[0,1,0,10,0],"plus assez de gin"); await p.close(); }
  // remplacement proposé par l'app : gin rosé à la place du gin
  { const p=await page({stock:{gin_rose:4,campari:4,vermouth_rouge:4}});
    eq(await p.evaluate(()=>{ servirCocktail("negroni"); return [caveSum("gin_rose"),caveSum("campari")]; }),[670,670],"la bouteille de remplacement descend"); await p.close(); }
  // deux gins : celui en cours, puis changer de bouteille
  { const p=await page({stock:{gin:4}});
    eq(await p.evaluate(()=>{ const a=caveOf("gin")[0], h=caveAdd("gin",{n:"Hendrick’s"}); caveSet(a.u,350); const ref=servirCocktail("gin_tonic"); const s1=[a.q,h.q]; verreSwap(ref,h.u); const s2=[a.q,h.q]; verreSet(ref,2); const s3=[a.q,h.q]; verreUndo(ref); return [s1,s2,s3,[a.q,h.q]]; }),[[300,700],[350,650],[350,600],[350,700]],"changer de bouteille sur le reçu"); await p.close(); }
  // verre sec
  { const p=await page({stock:{bourbon:4,vermouth_rouge:4,prosecco:4},settings:{fx:{splash:false},hintSwipe:1,weightKg:75,sex:"h"}});
    eq(await p.evaluate(()=>[secDose("bourbon"),secDose("vermouth_rouge"),secDose("prosecco"),secDose("campari"),secDose("porto")]),[40,60,100,40,60],"dose d’un verre sec");
    const r=await p.evaluate(()=>{ const b=caveOf("bourbon")[0], ref=servirSec(b.u); window.R=ref; return {q:b.q,n:S.drinks.length,d:S.drinks[0],hist:S.hist.length,bac:bacEventsRaw().map(e=>Math.round(e.g*10)/10)}; });
    eq([r.q,r.n,r.d.i,r.d.ml,r.d.abv,r.hist],[660,1,"bourbon",40,45,0],"whisky sec noté"); eq(r.bac,[14.2],"compté dans l’estimation d’alcoolémie");
    eq(await p.evaluate(()=>{ verreSet(R,60); return [caveSum("bourbon"),S.drinks[0].ml,secDose("bourbon")]; }),[640,60,60],"dose changée, retenue pour la prochaine fois");
    eq(await p.evaluate(()=>{ verreUndo(R); return [caveSum("bourbon"),S.drinks.length,secDose("bourbon")]; }),[700,0,40],"verre sec annulé");
    eq(await p.evaluate(()=>{ servirSec(caveOf("bourbon")[0].u); const id=S.drinks[0].id; ACT.bacrm({id}); const s1=[S.drinks.length,caveSum("bourbon")]; document.querySelector("#toast .tbtn").click(); return [s1,[S.drinks.length,caveSum("bourbon")]]; }),[[0,700],[1,660]],"retirer de l’alcoolémie rend la dose, « Annuler » la reprend");
    ok(await p.evaluate(()=>/Bourbon/.test(drinkLabel(S.drinks[0]))),"le détail de l’alcoolémie ne nomme pas la bouteille");
    eq(await p.evaluate(()=>{ S.drinks[0].t-=50*36e5; ACT.bacadd(); ACT.bacconfirm(); return S.drinks.map(x=>x.i||"main"); }),["bourbon","main"],"un verre sec reste dans le journal après 30 h"); await p.close(); }
  // les boutons existants et le pas à pas passent par la cave, une seule fois
  { const p=await page({stock:{gin:4,campari:4,vermouth_rouge:4}});
    eq(await p.evaluate(()=>{ ACT.made({id:"negroni"}); const a=caveSum("gin"); document.querySelector("#toast .tbtn, #recu [data-a=verreundo]").click(); const b=caveSum("gin"); const sh=recSheet("negroni"); sh.setMult(2-sh._mult); ACT.made({id:"negroni"}); closeAll(); return [a,b,caveSum("gin"),S.hist.length,S.hist[0].m]; }),[670,700,640,1,2],"« Je me sers » : un verre, puis deux"); await p.close(); }
  // bulles : débouchées au premier verre, sans fausse annonce
  { const p=await page({stock:{prosecco:4,campari:4,vermouth_rouge:4}});
    eq(await p.evaluate(()=>{ servirCocktail("sbagliato"); return [caveSum("prosecco"),S.stock.prosecco,keepLeft("prosecco")]; }),[720,3,3],"prosecco débouché, compté au centilitre"); await p.close(); }
  // l'historique montre tout ce qui a été bu, cocktails et verres secs, le plus récent d'abord ; un verre sec mène à sa bouteille
  { const D=864e5, n=Date.now(), p=await page({bottles:[{u:"t1",id:"islay",n:"Talisker <b>10</b> ans",v:700,q:500},{u:"g1",id:"gin",n:"",v:700,q:700}],stock:{islay:3,gin:4},hist:[{id:"negroni",t:n-3*D,m:2},{id:"gin_tonic",t:n-60}],drinks:[{id:"bd1",i:"islay",n:"Talisker <b>10</b> ans",abv:45.8,ml:40,t:n-D,x:[["t1",40]]},{id:"bd2",i:"vodka",n:"",abv:40,ml:40,t:n-5*D},{id:"bd3",abv:5,ml:330,t:n-6*D}]});
    await p.evaluate(()=>switchTab("profil")); await p.waitForTimeout(500); const net=s=>s.replace(/\s+/g," ").trim();
    ok(/Derniers verres\s*4/.test(await p.evaluate(()=>document.querySelector('#v-profil [data-a="carnet"][data-k="hist"]').textContent)),"l’historique ne compte pas les verres secs"); await p.click('#v-profil [data-a="carnet"][data-k="hist"]'); await p.waitForTimeout(500);
    eq((await p.evaluate(()=>[...document.querySelectorAll('.sheet .fa-v .fb-v')].map(e=>[e.dataset.a,e.querySelector("span").textContent,e.querySelector("i").textContent]))).map(l=>l.map(net)),[["rec","Gin tonic","aujourd’hui"],["bt","Talisker <b>10</b> ans","hier"],["rec","Negroni","2 verres, il y a 3 jours"],["ing","Vodka","il y a 5 jours"]],"lignes de l’historique");
    await p.click('.sheet [data-a="bt"]'); await p.waitForTimeout(500); eq(await p.evaluate(()=>SHEETS[SHEETS.length-1].bt),"t1","la ligne n’ouvre pas la bouteille"); await p.close(); }
  // ce qu'on boit le plus
  { const D=864e5, n=Date.now(), p=await page({stock:{gin:4,campari:4,vermouth_rouge:4,bourbon:4},hist:[{id:"negroni",t:n-D},{id:"negroni",t:n-2*D},{id:"gin_tonic",t:n-300*D},{id:"gin_tonic",t:n-301*D},{id:"gin_tonic",t:n-302*D}],drinks:[1,2,3].map(k=>({id:"bd"+k,i:"bourbon",abv:45,ml:50,t:n-k*D}))});
    eq(await p.evaluate(()=>frequents().map(x=>x.k+":"+x.id)),["s:bourbon","c:negroni","c:gin_tonic"],"les plus fréquents récemment d’abord");
    eq(await p.evaluate(()=>secDose("bourbon")),50,"dernière dose retenue"); await p.close(); }
  return "un Negroni prend 3 cl dans trois bouteilles, plusieurs verres, ta version, remplacement, bouteille changée, verre sec compté dans l’alcoolémie, annulation exacte dans tous les cas.";
});
