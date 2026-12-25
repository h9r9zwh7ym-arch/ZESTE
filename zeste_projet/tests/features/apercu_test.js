// 2.4 : l'aperçu (appui long sur un cocktail) est le haut de la fiche, à la même couleur, avec ses deux boutons.
require('../page.js')("Aperçu",async({page,ok,eq:egal})=>{ const nu=x=>JSON.parse(JSON.stringify(x??null).replace(/[\u00a0\u202f]/g," ")), eq=(a,x,m)=>egal(nu(a),nu(x),m);
  const stock={gin:4,campari:4,vermouth_rouge:4};
  // la feuille est posée quand ses boutons sont entièrement dans l'écran et qu'elle ne bouge plus ; s'ils n'y arrivent jamais, le test le dit
  const pose=async p=>{ let a=null; for(let k=0;k<40;k++){ const b=await p.evaluate(()=>SHEETS[0].el.querySelector(".sheet-foot").getBoundingClientRect().bottom); if(b===a&&b<=innerHauteur(p)+.5) return; a=b; await p.waitForTimeout(80); } }, innerHauteur=p=>p.viewportSize().height;
  const parts=[
  async()=>{ const p=await page({stock,ratings:{negroni:4}}); await p.evaluate(()=>recPeek("negroni")); await pose(p);
    const a=await p.evaluate(()=>{ const s=SHEETS[0].el, c=e=>getComputedStyle(e).backgroundColor; return {n:s.querySelector("h2").textContent,l:s.getAttribute("aria-label"),d:[...s.querySelectorAll(".re-i b")].map(e=>e.textContent),v:!!s.querySelector(".re-g svg"),b:[...s.querySelectorAll(".sheet-foot [data-a]")].map(e=>e.textContent.trim()),f:c(s),vieux:s.querySelectorAll(".card,.status,.rond").length,rec:SHEETS.some(x=>x.recId),bas:Math.round(s.getBoundingClientRect().bottom),h:s.getBoundingClientRect().height}; });
    await p.evaluate(()=>{ closeAll(); recSheet("negroni"); }); await p.waitForTimeout(700); const f=await p.evaluate(()=>getComputedStyle(SHEETS[0].el.querySelector(".re-h")).backgroundColor);
    eq([a.n,a.l,a.d,a.v,a.b,a.vieux,a.rec,a.bas],["Negroni","Negroni, aperçu",["3 cl","3 cl","3 cl"],true,["Voir la recette","Je me sers"],0,false,844],"contenu"); eq(a.f,f,"même couleur que la fiche"); ok(a.h<600,"l'aperçu reste court : "+a.h);
    // se servir depuis l'aperçu : noté, bouteilles baissées, aperçu refermé
    await p.evaluate(()=>{ closeAll(); recPeek("negroni"); }); await p.waitForTimeout(600); await p.click('.sheet:last-of-type [data-a="servc"]'); await p.waitForTimeout(700);
    eq(await p.evaluate(()=>[S.hist.length,S.hist[0]&&S.hist[0].id,caveOf("gin")[0].q,SHEETS.length]),[1,"negroni",670,0],"Je me sers"); await p.close(); },
  // ce qui manque se dit ; un nom de création reste du texte
  async()=>{ const p=await page({stock:{gin:4},custom:[{id:"c_1",n:"<img src=x onerror=window.__p=1>",fam:"sour",m:"shake",g:"coupe",ing:[{id:"gin",q:50},{id:"citron",q:25}]}]}); await p.evaluate(()=>recPeek("negroni")); await p.waitForTimeout(400);
    ok(/Il manque/.test(await p.evaluate(()=>SHEETS[0].el.querySelector(".re-mq").textContent)),"ce qui manque"); await p.evaluate(()=>{ closeAll(); recPeek("c_1"); }); await p.waitForTimeout(500); eq(await p.evaluate(()=>[!!window.__p,document.querySelectorAll(".sheet img").length]),[false,0],"nom piégé"); await p.close(); },
  // les plus chargés, partout : rien ne sort, les boutons restent visibles
  ...[[320,568,"light","auto"],[390,844,"dark","1.3"],[844,390,"light","auto"]].map(([w,h,c,txt])=>async()=>{ const p=await page({stock,settings:{txt}},{w,h,colorScheme:c});
    const L=await p.evaluate(()=>RECS.slice().sort((a,b)=>b.ing.length-a.ing.length).slice(0,2).concat(RECS.slice().sort((a,b)=>b.n.length-a.n.length).slice(0,2),RMAP.negroni).map(r=>r.id));
    for(const id of L){ await p.evaluate(id=>{ closeAll(); recPeek(id); },id); await pose(p);
      eq(await p.evaluate(()=>{ const s=SHEETS[0].el, W=s.getBoundingClientRect(), bad=[], B=s.querySelector(".sheet-body"); if(B.scrollWidth>B.clientWidth+1) bad.push("déborde"); if(W.top<0||W.bottom>innerHeight+1) bad.push("sort de l'écran"); s.querySelectorAll(".sheet-foot [data-a],h2,.sheet-head button").forEach(e=>{ const r=e.getBoundingClientRect(); if(r.left<W.left-1||r.right>W.right+1||r.bottom>innerHeight+1&&e.closest(".sheet-foot")) bad.push(e.textContent+" sort"); if(e.matches(".sheet-foot *")&&r.height<44) bad.push("petit bouton"); }); return bad; }),[],`${w}×${h} ${id}`); }
    await p.close(); })];
  await Promise.all(parts.map(f=>f())); return "le haut de la fiche à sa couleur, ce qui manque, Voir la recette et Je me sers, noms piégés, 320 px, gros texte, paysage.";
});
