// 2.3 : plus de « Préparer » pas à pas. Ce qu'il portait vit ailleurs : l'écran reste allumé tant qu'une recette est ouverte,
// « Je me sers » note, fait descendre les bouteilles et trinque, et les trophées de la roulette et du shaker restent gagnables.
const BAR={gin:4,campari:3,vermouth_rouge:2,rhum_blanc:4,citron_vert:1,bourbon:3};
require('../page.js')("Méthode", async({page,ok,eq})=>{
  const lots=[
  async()=>{ const p=await page({stock:BAR}); // plus aucune trace de l'ancien écran
    eq(await p.evaluate(()=>[typeof barMode,typeof waveSweep,typeof buildSteps,"barmode" in ACT,"bmfinish" in ACT,"rlgo" in ACT,FX_LIST.some(x=>x[0]==="live")]),["undefined","undefined","undefined",false,false,false,false],"restes de « Préparer »");
    eq(await p.evaluate(()=>[methode(RMAP.negroni),methode(RMAP.daiquiri),methode(RMAP.gin_tonic),methode(RMAP.caipiroska),methode(RMAP.southside)].map(t=>t.replace(/\s+/g," "))),[
      "Verse tout sur de la glace, dans un tumbler, et remue.",
      "Remue d’abord sans glace pour dissoudre le sucre. Secoue 12 s avec beaucoup de glace. Filtre dans une coupe bien froide.",
      "Verse le gin London Dry sur de la glace, dans un verre highball. Complète avec le tonic et remue une seule fois.",
      "Mélange le citron vert et le sirop de sucre au fond du verre. Ajoute la vodka, remplis de glace pilée et remue.",
      "Écrase doucement la menthe avec le sirop de sucre au fond du shaker. Ajoute le reste et secoue 12 s avec beaucoup de glace, après 10 s sans glace si tu mets le blanc d’œuf. Filtre dans une coupe bien froide."],"les phrases");
    // l'aperçu (appui long) : la recette, ou se servir
    await p.evaluate(()=>recPeek("negroni")); await p.waitForTimeout(500); eq(await p.evaluate(()=>[...document.querySelectorAll(".sheet .sheet-foot [data-a]")].map(b=>b.textContent.trim())),["Voir la recette","Je me sers"],"boutons de l'aperçu");
    await p.evaluate(()=>(e=>(e.querySelector("input")||e).click())(document.querySelector('.sheet .sheet-foot [data-a="servc"]'))); await p.waitForTimeout(500); eq(await p.evaluate(()=>[SHEETS.length,S.hist.map(h=>h.id),document.getElementById("recu").classList.contains("on")]),[0,["negroni"],true],"se servir depuis l'aperçu"); await p.close(); },
  async()=>{ const p=await page({stock:BAR}); // l'écran reste allumé
    await p.evaluate(()=>{ window.VEILLE=0; Object.defineProperty(navigator,"wakeLock",{configurable:true,value:{request:()=>new Promise(r=>setTimeout(()=>{ VEILLE++; const l={released:false,release(){ if(!l.released){ l.released=true; VEILLE--; } return Promise.resolve(); }}; r(l); },60))}}); });
    const V=async(f,ms=250)=>{ await p.evaluate(f); await p.waitForTimeout(ms); return p.evaluate(()=>VEILLE); };
    eq([await V(()=>{ recSheet("negroni"); }),await V(()=>{ recSheet("boulevardier"); }),await V(()=>{ ACT.recplus({id:"boulevardier"}); }),await V(()=>{ closeSheet(); }),await V(()=>{ closeSheet(); }),await V(()=>{ closeSheet(); })],[1,1,1,1,1,0],"écran allumé : une recette, une autre par-dessus, puis tout se ferme");
    eq(await V(()=>{ recSheet("negroni"); closeAll(); }),0,"fiche refermée avant la réponse de l'iPhone"); eq(await V(()=>{ settingsSheet(); }),0,"les réglages ne gardent pas l'écran allumé"); eq(await V(()=>{ closeAll(); S.settings.wake=false; recSheet("negroni"); }),0,"réglage coupé"); await p.close(); },
  async()=>{ const p=await page({stock:BAR,roul:1,bmDone:2}); const T=k=>p.evaluate(k=>TROPHIES.find(t=>t[0]===k)[4](),k); // la roulette et ses trophées
    eq([await T("roul"),await T("fate"),await T("handsfree")],[1,0,2],"ce qui était gagné reste"); await p.evaluate(()=>{ RL={L:[RMAP.daiquiri],pick:RMAP.daiquiri}; $("#overlay").classList.add("open"); paintRL(RMAP.daiquiri,false); });
    eq(await p.evaluate(()=>[...document.querySelectorAll("#overlay .ov-bottom button")].map(b=>b.textContent.trim())),["Relancer","Voir la recette"],"boutons de la roulette"); await p.evaluate(()=>[...document.querySelectorAll("#overlay .ov-bottom button")].pop().click()); await p.waitForTimeout(500);
    eq(await p.evaluate(()=>[document.getElementById("overlay").classList.contains("open"),SHEETS.length,SHEETS[0].recId]),[false,1,"daiquiri"],"la roulette mène à la fiche"); await p.evaluate(()=>ACT.made({id:"daiquiri"})); eq([await T("roul"),await T("fate")],[2,0],"cocktail de la roulette noté");
    eq(await p.evaluate(()=>[S.hist[0].r,sanitizeBackup(JSON.parse(JSON.stringify(S))).hist[0].r]),[1,1],"gardé dans la sauvegarde"); await p.evaluate(()=>ACT.rate({id:"daiquiri",n:"5"},document.querySelector(".sheet"))); eq(await T("fate"),1,"5 étoiles au cocktail de la roulette");
    await p.evaluate(()=>{ closeAll(); recSheet("negroni"); ACT.made({id:"negroni"}); }); eq(await T("roul"),2,"une fiche ordinaire ne compte pas"); await p.evaluate(()=>{ ["daiquiri","margarita"].forEach(id=>{ recSheet(id); ACT.made({id}); }); }); eq(await T("handsfree"),3,"trois cocktails au shaker"); await p.close(); }];
  await Promise.all(lots.map(f=>f())); return "phrases courtes et justes, écran allumé tant qu'une recette est ouverte, roulette et trophées conservés, aperçu qui sert.";
});
