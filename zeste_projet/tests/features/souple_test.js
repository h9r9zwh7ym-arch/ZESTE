// 2.5 : les boutons ronds et les grands boutons gonflent sous le doigt, s'étirent vers lui, puis reviennent avec un rebond. Le geste ne change
// jamais ce que fait le bouton. Rien ne bouge si l'iPhone ou le réglage demande moins d'animations, ni sur un bouton éteint.
const {depart}=require('../etats.js');
require('../page.js')("Boutons souples", async({page,ok,eq})=>{
  const R=(p,s)=>p.evaluate(s=>{ const e=[...document.querySelectorAll(s)].pop(), r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,l:r.left,d:r.right,t:e.style.transform}; },s);
  const parts=[
  async()=>{ const p=await page(depart); await p.evaluate(()=>switchTab("bar")); await p.waitForTimeout(700); const S='#v-bar [data-a="addsheet"]', a=await R(p,S);
    await p.mouse.move(a.x,a.y); await p.mouse.down(); await p.waitForTimeout(450); const b=await R(p,S); ok(b.w>a.w+4&&b.w<a.w*1.3,"« + » : ne gonfle pas "+[a.w,b.w]);
    await p.mouse.move(a.x-60,a.y,{steps:6}); await p.waitForTimeout(450); const c=await R(p,S); ok(c.x<a.x-2&&c.x>a.x-16&&c.w>c.h+4,"« + » : ne s'étire pas vers le doigt "+JSON.stringify(c)); ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"la page s'élargit");
    await p.mouse.up(); const V=[]; for(let i=0;i<14;i++){ V.push((await R(p,S)).w); await p.waitForTimeout(25); } ok(Math.min(...V)<a.w-.2,"pas de rebond : "+V.map(v=>v.toFixed(1))); await p.waitForTimeout(700); const d=await R(p,S); eq([d.w,d.t],[a.w,""],"« + » : ne revient pas à sa forme"); eq(await p.evaluate(()=>SHEETS.length),0,"lâché à côté : rien ne s'ouvre");
    await p.click(S); await p.waitForTimeout(500); eq(await p.evaluate(()=>SHEETS.length),1,"simple toucher : l'ajout s'ouvre"); await p.evaluate(()=>closeAll()); await p.waitForTimeout(500);
    // le grand bouton jaune gonfle sans sortir de l'écran
    const J='#v-bar [data-a="fbsers"]', j=await R(p,J); await p.mouse.move(j.x,j.y); await p.mouse.down(); await p.waitForTimeout(400); const k=await R(p,J); ok(k.h>j.h+3&&k.l>=0&&k.d<=390,"bouton jaune : "+JSON.stringify(k)); await p.mouse.up(); await p.waitForTimeout(700); eq(await p.evaluate(()=>SHEETS.length),1,"« Je me sers » s'ouvre"); await p.close(); },
  // dans une feuille ; un défilement qui prend le geste relâche le bouton ; un bouton éteint ne bouge pas
  async()=>{ const p=await page(depart); await p.evaluate(()=>recSheet("negroni")); await p.waitForTimeout(800); const S='.sheet .sheet-foot .fb-go', a=await R(p,S); await p.mouse.move(a.x,a.y); await p.mouse.down(); await p.waitForTimeout(300); ok((await R(p,S)).h>a.h+3,"pied de fiche : ne gonfle pas");
    await p.evaluate(()=>document.dispatchEvent(new PointerEvent("pointercancel",{bubbles:true}))); await p.waitForTimeout(900); eq((await R(p,S)).t,"","geste repris par le défilement : le bouton reste gonflé"); await p.mouse.move(5,5); await p.mouse.up();
    const M='.sheet [data-a="mult"][data-d="-1"]', m=await R(p,M); await p.mouse.move(m.x,m.y); await p.mouse.down(); await p.waitForTimeout(250); eq((await R(p,M)).t,"","bouton éteint qui bouge"); await p.mouse.up();
    // le bouton disparaît pendant le geste : pas d'erreur
    const N='.sheet [data-a="mult"][data-d="1"]', n=await R(p,N); await p.mouse.move(n.x,n.y); await p.mouse.down(); await p.waitForTimeout(60); await p.evaluate(()=>closeAll()); await p.waitForTimeout(700); await p.mouse.up(); await p.close(); },
  ...[["iPhone",{},{reducedMotion:"reduce"}],["réglage Réduites",{settings:{fx:{splash:false,tilt:false,clink:false,confetti:false,slide:false,reveal:false,pull:false}}},{}]].map(([n,s,o])=>async()=>{ const p=await page(Object.assign({},depart,s),o); await p.evaluate(()=>switchTab("bar")); await p.waitForTimeout(500); const S='#v-bar [data-a="addsheet"]', a=await R(p,S); await p.mouse.move(a.x,a.y); await p.mouse.down(); await p.waitForTimeout(250); eq((await R(p,S)).t,"",n+" : le bouton se déforme"); await p.mouse.up(); await p.waitForTimeout(400); eq(await p.evaluate(()=>SHEETS.length),1,n+" : le bouton marche"); await p.close(); })];
  await Promise.all(parts.map(f=>f())); return "gonflent, suivent le doigt, rebondissent et reviennent à leur forme ; le toucher fait toujours la même chose ; rien ne bouge si on demande moins d'animations.";
});
