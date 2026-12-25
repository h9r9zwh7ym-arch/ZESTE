// 1.75, revu en 2.0 : ce qui bouge. Au Labo, le niveau monte dans le verre à chaque versement (même quand le décor conseillé change), puis s'arrête ; aucune boucle au repos.
// Dans la fiche, le verre penche sous le doigt, le liquide reste à niveau et ondule quand on le lâche. En mouvement réduit, rien ne bouge.
require('../page.js')("Mouvement", async({page,ok,eq})=>{
  const seed={stock:{gin:1,campari:1,vermouth_rouge:1},mix:{items:[{id:"gin",q:30}],m:"stir",mUser:1,t:"sec",g:"highball",gUser:1,ice:"none",gar:[]}};
  const suit=p=>p.evaluate(()=>new Promise(r=>{ const y=()=>+new DOMMatrix(getComputedStyle(document.querySelector("#v-labo .lb-v .niv")).transform).f.toFixed(2), L=[y()], t0=performance.now(); ACT.mixpour({id:"campari"}); const g=()=>{ L.push(y()); if(performance.now()-t0<900) requestAnimationFrame(g); else r({L:[...new Set(L)],fin:L.slice(-12)}); }; requestAnimationFrame(g); }));
  const boucles=p=>p.evaluate(()=>document.getAnimations().filter(a=>a.playState==="running"&&a.effect&&a.effect.getTiming().iterations===Infinity&&a.effect.target&&a.effect.target.closest(".view.active")).map(a=>a.animationName));
  const p=await page(seed); await p.evaluate(()=>switchTab("labo")); await p.waitForTimeout(600);
  const M=await suit(p); ok(M.L.length>=5,"le niveau saute au lieu de monter : "+M.L); ok(new Set(M.fin).size===1&&M.L[M.L.length-1]<M.L[0],"le niveau ne s'arrête pas, ou ne monte pas : "+M.L.slice(-3)); eq(await boucles(p),[],"animations sans fin au Labo");
  // l'inclinaison du verre de la fiche
  await p.evaluate(()=>recSheet("negroni")); await p.waitForTimeout(900); const g=await p.evaluate(()=>{ const r=[...document.querySelectorAll(".sheet .re-g")].pop().getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; });
  await p.mouse.move(...g); await p.mouse.down(); for(let i=1;i<=8;i++){ await p.mouse.move(g[0]-i*14,g[1]+2); await p.waitForTimeout(16); }
  const I=await p.evaluate(()=>{ const v=[...document.querySelectorAll(".sheet .re-g")].pop(), l=v.querySelector(".tiltfix"); return {v:parseFloat(v.style.rotate),l:l&&parseFloat((l.style.transform.match(/-?[\d.]+/)||[])[0])}; }); ok(Math.abs(I.v)>10&&Math.abs(I.v+I.l)<.01,"inclinaison dans la fiche : "+JSON.stringify(I));
  await p.mouse.up(); await p.waitForTimeout(120); eq(await p.evaluate(()=>{ const v=[...document.querySelectorAll(".sheet .re-g")].pop(); return [!v.style.rotate,v.querySelector(".tiltfix").classList.contains("slosh")&&getComputedStyle(v.querySelector(".liq")).animationName==="slosh"]; }),[true,true],"verre lâché : droit, et le liquide ondule");
  // mouvement réduit
  const r=await page(seed,{reducedMotion:"reduce"}); await r.evaluate(()=>switchTab("labo")); await r.waitForTimeout(400); const R=await suit(r); ok(R.L.length<=3,"mouvement réduit : le niveau glisse encore "+R.L);
  return `le niveau monte dans le verre du Labo (${M.L.length} étapes) puis s'arrête, rien ne tourne en boucle ; inclinaison dans la fiche ; rien en mouvement réduit.`;
});
