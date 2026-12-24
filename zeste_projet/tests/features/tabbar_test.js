// Barre d'onglets. (1.36) en mode mobile, l'écran qui arrive en glissant n'élargit jamais la page. (2.0) barre blanche ou noire unie, sans flou ni
// pastille : l'onglet actif a son icône pleine et la couleur du texte, les autres sont gris. Colonnes égales, cible de 44 px, libellés
// entiers même sur un petit iPhone et en grand texte ; VoiceOver sait quel onglet est ouvert.
const {depart}=require('../etats.js');
require('../page.js')("Barre d’onglets", async({page,ok,eq})=>{
  const mesure=()=>{ const T=document.querySelector(".tabbar"), s=getComputedStyle(T), encre=getComputedStyle(document.body).color; const B=[...T.querySelectorAll("button")].map(b=>{ const c=b.getBoundingClientRect(), t=[...b.querySelectorAll("span")].pop(), g=document.createRange(); g.selectNodeContents(t); const l=g.getBoundingClientRect(), i=b.querySelector("svg"), d=i&&i.querySelector("path,rect,circle");
        return {t:b.dataset.t,on:b.classList.contains("on"),nom:t.textContent.replace(/\s+/g," "),w:c.width,h:c.height,px:parseFloat(getComputedStyle(t).fontSize),entier:l.left>=c.left-.5&&l.right<=c.right+.5,couleur:getComputedStyle(b).color,plein:!!d&&getComputedStyle(d).fill!=="none"&&getComputedStyle(d).fillOpacity!=="0",cur:b.getAttribute("aria-current")}; });
      return {B,fond:s.backgroundColor,flou:s.backdropFilter||"none",page:getComputedStyle(document.body).backgroundColor,encre,pastille:!!T.querySelector(".tab-ind"),large:document.documentElement.scrollWidth>innerWidth}; };
  await Promise.all([[320,"light",1.3],[375,"dark",1],[430,"light",1],[390,"dark",1.3]].map(async([w,theme,txt])=>{ const p=await page(Object.assign({},depart,{settings:Object.assign({},depart.settings,{txt})}),{w,colorScheme:theme,hasTouch:true,isMobile:true,deviceScaleFactor:2});
    for(const t of ["cocktails","bar","labo","profil","today"]){ const iw=await p.evaluate(t=>{ document.querySelector(`.tabbar button[data-t="${t}"]`).click(); return new Promise(r=>setTimeout(()=>r(innerWidth),120)); },t); eq(iw,w,`${w} px, ${t} : la page s’élargit pendant l’animation`);
      await p.waitForTimeout(500); const r=await p.evaluate(mesure), ou=`${w} px, texte ×${txt}, ${theme}, ${t}`, on=r.B.find(b=>b.on);
      eq(r.B.map(b=>b.nom),["Aujourd’hui","Cocktails","Bar","Labo","Profil"],ou+" : onglets"); eq([r.fond,r.flou,r.pastille],[r.page,"none",false],ou+" : barre unie sans flou ni pastille");
      ok(on&&on.t===t&&on.couleur===r.encre&&on.plein&&on.cur==="page",`${ou} : l’onglet actif ne se voit pas : ${JSON.stringify(on)}`); ok(r.B.every(b=>b.on||(b.couleur!==r.encre&&!b.plein&&!b.cur)),`${ou} : un autre onglet paraît actif`);
      const ws=r.B.map(b=>b.w); ok(Math.max(...ws)-Math.min(...ws)<=1&&r.B.every(b=>b.h>=44&&b.px>=12&&b.entier),`${ou} : ${JSON.stringify(r.B.filter(b=>b.h<44||b.px<12||!b.entier))}`); }
    await p.close(); }));
  return "blanche ou noire unie, onglet actif plein et contrasté, libellés entiers à 320 px et en grand texte, page jamais élargie.";
});
