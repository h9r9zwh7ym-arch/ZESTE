// 1.43, revu en 2.0 (bar au doigt) : faire glisser la réglette jusqu'au bout termine une bouteille (Annuler la rend), un geste
// vertical parti de la réglette fait défiler sans rien changer, un glissé sur les bouteilles n'ouvre ni ne termine rien ; un soft
// se termine d'un toucher ; un grand bar (22 références) tient en un écran et demi, les anciens réglages de repli sont sans effet.
const BIG={gin:3,campari:2,vermouth_rouge:1,vermouth_dry:2,rhum_blanc:1,rhum_ambre:3,tequila:1,mezcal:2,bourbon:2,scotch:3,cognac:2,vodka:4,triple_sec:3,aperol:1,chartreuse:2,maraschino:1,amaretto:3,kahlua:2,angostura:2,tonic:1,ginger_beer:1,cola:1};
require('../page.js')("Bar au doigt",async({page,ok,eq})=>{
  const open=async(stock,settings={})=>{ const p=await page({stock,settings},{hasTouch:true,isMobile:true}); await p.evaluate(()=>switchTab("bar")); await p.waitForTimeout(900);
    const c=await p.context().newCDPSession(p), touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==="touchEnd"?[]:[{x,y}]});
    // glissé depuis le milieu de l'élément
    const drag=async(sel,dx,dy)=>{ const r=await p.evaluate(s=>{ const b=document.querySelector(s).getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; },sel); await touch('touchStart',r.x,r.y); for(let i=1;i<=12;i++){ await touch('touchMove',r.x+dx*i/12,r.y+dy*i/12); await p.waitForTimeout(16); } await touch('touchEnd'); await p.waitForTimeout(500); };
    return {p,q:(f,a)=>p.evaluate(f,a),drag}; };
  const etat=q=>q(()=>({gin:caveOf("gin")[0].q, campari:caveOf("campari")[0].q, tonic:S.stock.tonic, sheets:SHEETS.length, sel:FB.sel.join()}));
  { const {p,q,drag}=await open({gin:3,campari:2,vermouth_rouge:1,tonic:1}); const e0=await etat(q); eq([e0.gin,e0.campari],[525,350],"niveaux de départ");
    // glisser sur les bouteilles : rien (l'ancien « Finie » a disparu)
    await drag('#v-bar .fb-b[data-id="gin"]',-140,1); eq(await etat(q),e0,"un glissé sur les bouteilles change quelque chose");
    // réglette : vertical sans effet, horizontal jusqu'au bout = vide, Annuler rend la bouteille
    await p.tap('#v-bar .fb-b[data-id="gin"]'); await p.waitForTimeout(500);
    await drag('#v-bar .fb-l',-4,-150); eq((await etat(q)).gin,525,"un geste vertical change le niveau");
    await drag('#v-bar .fb-l',-330,2); const v=await q(()=>({q:caveOf("gin")[0].q, st:S.stock.gin, t:document.getElementById('toast').textContent, om:!!document.querySelector('#v-bar .fb-b[data-id="gin"] .om')})); ok(v.q===0&&v.st===0&&/vide/i.test(v.t)&&v.om,"réglette au bout : "+JSON.stringify(v));
    await p.tap('#toast .tbtn'); await p.waitForTimeout(700); eq((await etat(q)).gin,525,"« Annuler » ne rend pas la bouteille"); ok(await q(()=>!!document.querySelector('#v-bar .fb-b[data-id="gin"] .bt')),"bouteille rendue mais dessinée vide");
    // un soft : un toucher, puis « Je n'en ai plus »
    await q(()=>fbClear()); await p.waitForTimeout(300); await p.tap('#v-bar .fb-b[data-id="tonic"]'); await p.waitForTimeout(500); await p.tap('#v-bar [data-a="fbsoft"]'); await p.waitForTimeout(500); eq((await etat(q)).tonic,0,"soft terminé");
    await p.close(); }
  { const {p,q}=await open(BIG,{barFold:{Spiritueux:1},hintSwipe:0});
    const g=await q(()=>{ const v=document.querySelector('#v-bar'); return {n:v.querySelectorAll('.fb-b[data-a="fbsel"]').length, vus:[...v.querySelectorAll('.fb-b[data-a="fbsel"]')].filter(b=>b.getClientRects().length).length, ecrans:v.scrollHeight/v.clientHeight, geste:v.querySelectorAll('.peek,.row-act').length}; });
    ok(g.n===22&&g.vus===22&&g.ecrans<=1.5&&!g.geste,"grand bar : "+JSON.stringify(g)); await p.close(); }
  return "la réglette termine une bouteille et « Annuler » la rend, geste vertical et glissé sur les bouteilles sans effet, soft terminé d’un toucher, 22 références en un écran et demi.";
});
