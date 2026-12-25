// Paysage avec encoche (la partie « paysage » du test de la 1.86, dont la vague a disparu avec « Préparer » en 2.3) :
// le panneau et les bouteilles du Labo tiennent dans l'écran, et « Surprends-moi » s'écarte de l'encoche.
const BAR={gin:3,campari:2,vermouth_rouge:2,citron:1,sirop_sucre:1};
require('../page.js')("Encoche", async({page,ok})=>{
  const p=await page({stock:BAR,mix:{items:[{id:"gin",q:45},{id:"campari",q:30}],m:"stir",gar:[]}},{w:932,h:430}); const c=await p.context().newCDPSession(p);
  await c.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,bottom:21,left:59,right:59}});
  await p.evaluate(()=>switchTab('labo')); await p.waitForTimeout(700);
  const L=await p.evaluate(()=>{ const v=document.getElementById('v-labo'), R=e=>e.getBoundingClientRect(), c=R(v.querySelector('.lb-co')), b=[...v.querySelectorAll('.fb-b')].map(e=>R(e).left); return {gauche:Math.round(Math.min(...b)),haut:Math.round(c.top),bas:Math.round(innerHeight-c.bottom),droite:Math.round(innerWidth-c.right)}; });
  ok(L.haut>=0&&L.bas>=0&&L.droite>=0&&L.gauche>=59,"Labo : panneau ou bouteilles coupés "+JSON.stringify(L));
  await p.evaluate(()=>roulette()); await p.waitForTimeout(500);
  const O=await p.evaluate(()=>({x:Math.round(document.querySelector('#overlay [data-a="bmclose"]').getBoundingClientRect().left),pl:getComputedStyle(document.getElementById('overlay')).paddingLeft}));
  ok(O.pl==="59px"&&O.x>=59,"« Surprends-moi » sous l’encoche : "+JSON.stringify(O)); await p.close();
  return "paysage : panneau du Labo entier, « Surprends-moi » hors de l’encoche.";
});
