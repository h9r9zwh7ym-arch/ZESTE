// Ouverture (2.0). Avant : 2,6 s d'attente à chaque lancement, sur fond vert, avec halo et flocons de saison. Maintenant : le ruban se
// pose sur le blanc ou le noir du thème, l'écran s'efface en moins d'une seconde et ne retient jamais le doigt. L'icône de l'onglet
// garde sa pastille de saison ; en mouvement réduit, pas d'écran d'ouverture.
const {depart}=require('../etats.js');
require('../page.js')("Ouverture", async({page,ok,eq})=>{
  const seme=Object.assign({},depart,{settings:Object.assign({},depart.settings,{fx:{}})});   // animation d'ouverture active, comme chez un nouvel utilisateur
  const guette=async(p,mois)=>{ await p.addInitScript(mois=>{ if(mois!=null){ const O=Date, T=new O(2027,mois,15,20).getTime(); globalThis.Date=class extends O{ constructor(...a){ if(!a.length) return new O(T); return new O(...a); } static now(){ return T; } }; }
      new MutationObserver(()=>{ const e=document.getElementById("splash"); if(e&&!window.__sp){ const s=getComputedStyle(e); window.__sp={t0:performance.now(),fond:s.backgroundColor,image:s.backgroundImage+getComputedStyle(e,"::before").backgroundImage,doigt:s.pointerEvents,flocons:e.querySelectorAll(".sb").length,ruban:!!e.querySelector("svg")};
          requestAnimationFrame(()=>{ const r=document.querySelector('.tabbar button[data-t="bar"]').getBoundingClientRect(), x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); window.__sp.onglet=!!(x&&x.closest('button[data-t="bar"]')); }); }
        if(!e&&window.__sp&&!window.__sp.t1) window.__sp.t1=performance.now(); }).observe(document,{childList:true,subtree:true}); },mois);
    await p.reload(); await p.waitForFunction(()=>window.__sp&&window.__sp.t1&&"onglet" in window.__sp); return p.evaluate(()=>Object.assign({duree:Math.round(__sp.t1-__sp.t0),pastille:(()=>{ const f=document.querySelector("link[rel=icon][data-season]"); return !!f&&decodeURIComponent(f.href).includes('<circle cx="82"'); })()},__sp)); };
  let max=0;
  await Promise.all([["light",null,"rgb(255, 255, 255)"],["dark",null,"rgb(0, 0, 0)"],["light",0,"rgb(255, 255, 255)"],["dark",6,"rgb(0, 0, 0)"]].map(async([theme,mois,fond])=>{ const p=await page(seme,{colorScheme:theme}), r=await guette(p,mois), w=`thème ${theme}${mois==null?"":", mois "+(mois+1)}`; max=Math.max(max,r.duree);
    ok(r.duree<=1000,`${w} : l’ouverture dure ${r.duree} ms`); eq([r.fond,r.image.replace(/none/g,""),r.flocons,r.ruban],[fond,"",0,true],`${w} : fond uni du thème et ruban seul`); ok(r.doigt==="none"&&r.onglet,`${w} : l’écran d’ouverture retient le doigt (${r.doigt}, onglet ${r.onglet})`); ok(r.pastille,`${w} : pastille de saison sur l’icône de l’onglet`); await p.close(); }));
  const p=await page(seme,{reducedMotion:"reduce"}); eq(await p.evaluate(()=>!!document.getElementById("splash")),false,"mouvement réduit : pas d’écran d’ouverture"); await p.close();
  return `le ruban se pose sur le fond du thème et s’efface en ${max} ms, l’app répond dessous, rien en mouvement réduit.`;
});
