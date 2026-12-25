// 2.7 : la barre d'état de l'iPhone (heure, batterie) prend la couleur de la page. Depuis iOS 26, Safari et les apps de l'écran d'accueil ignorent
// theme-color : ils lisent la couleur du premier élément fixe ou collant sous le point du haut, au milieu, à 4 px du bord. On vérifie ici les
// conditions lues dans WebKit (fixedContainerEdges) ; seul un vrai iPhone montre le résultat.
const {depart}=require('../etats.js');
require('../page.js')("Barre d’état", async({page,ok,eq})=>{
  const lis=()=>{ const st=document.createElement("style"); st.textContent="*{pointer-events:auto!important}"; document.head.append(st); const x=innerWidth/2, L=document.elementsFromPoint(x,4).filter(e=>/fixed|sticky/.test(getComputedStyle(e).position)), e=L[0]; st.remove(); if(!e) return null;
    const s=getComputedStyle(e), r=e.getBoundingClientRect(); return {id:e.id,fond:s.backgroundColor,op:+s.opacity,vis:s.visibility,large:r.width>=.9*(innerWidth-8),haut:r.height>10,flou:s.backdropFilter||"none",page:getComputedStyle(document.body).backgroundColor,clip:s.backgroundClip||s.webkitBackgroundClip,geste:s.pointerEvents,lu:e.getAttribute("aria-hidden")}; };
  await Promise.all([["light","auto",390,844],["dark","auto",390,844],["dark","light",320,568],["light","dark",390,844],["light","auto",844,390]].map(async([sys,choix,w,h])=>{ const p=await page(Object.assign({},depart,{settings:Object.assign({},depart.settings,{theme:choix})}),{colorScheme:sys,w,h}), sombre=(choix==="auto"?sys:choix)==="dark"; await p.waitForTimeout(600);      // le fond arrive en fondu
    for(const t of ["today","cocktails","bar","labo","profil"]) for(const y of [0,200]){ await p.evaluate(([t,y])=>{ switchTab(t); document.getElementById("v-"+t).scrollTop=y; },[t,y]); await p.waitForTimeout(120); const c=sombre?"rgb(0, 0, 0)":"rgb(255, 255, 255)";
      eq(await p.evaluate(lis),{id:"etat",fond:c,op:1,vis:"visible",large:true,haut:true,flou:"none",page:c,clip:"text",geste:"none",lu:"true"},`${sys}, réglage ${choix}, ${w}×${h}, ${t} à ${y}`); }
    await p.close(); }));
  const p=await page(depart); eq(await p.evaluate(()=>[document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]').content,document.elementFromPoint(195,4).id!=="etat"]),["default",true],"style de la barre, et la bande ne prend aucun toucher"); await p.close();
  return "la bande du haut donne la couleur de la page sur les cinq onglets, en clair, en sombre et thème imposé, sans rien cacher ni prendre de toucher.";
});
