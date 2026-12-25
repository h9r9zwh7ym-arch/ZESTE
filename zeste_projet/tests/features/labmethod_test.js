// 1.69, écran refait en 2.0 : le Labo conseille la méthode selon les règles du bar (construit pour les bulles, shaker pour les agrumes et la crème,
// verre à mélange pour les alcools seuls). Tant qu'on n'a rien choisi, c'est la méthode prise d'office ; après un autre choix, un seul conseil :
// le toucher change la méthode, la note ne baisse pas et le conseil disparaît ; une bonne méthode n'a pas de conseil.
const CAS=[["gin tonic au shaker","shake",[["gin",45],["tonic",120]],"build",/bulles/i],["gin sour au verre à mélange","stir",[["gin",50],["citron",25],["sirop_sucre",15]],"shake",/agrume/i],["Negroni au shaker","shake",[["gin",30],["campari",30],["vermouth_rouge",30]],"stir",/alcools/i],
  ["gin tonic construit","build",[["gin",45],["tonic",120]]],["Daiquiri au shaker","shake",[["rhum_blanc",60],["citron_vert",25],["sirop_sucre",15]]]];
require('../page.js')("Conseil de méthode", async({page,ok,eq})=>{
  const p=await page({stock:{gin:1}}), W=ms=>p.waitForTimeout(ms);
  const mix=(m,I,mUser)=>p.evaluate(([m,I,mUser])=>{ S.mix={m,mUser,g:null,gUser:0,ice:null,gar:[],t:"auto",items:I.map(([id,q])=>({id,q}))}; LT="compose"; switchTab("labo"); changed(); },[m,I,mUser]);
  const etat=()=>p.evaluate(()=>{ const e=document.querySelector('#v-labo .lb-c[data-a="mm"]'); return {dit:e&&e.textContent,m:e&&e.dataset.m,note:labScore(analyze()).score,ici:S.mix.m}; });
  for(const [n,m,I,veut,re] of CAS){ await mix(m,I,1); await W(250); const a=await etat(); if(!veut){ eq(a.dit,null,n+" : conseil inattendu"); continue; }
    if(!a.dit||a.m!==veut||!re.test(a.dit)){ ok(false,n+" : attendu "+veut+", obtenu "+JSON.stringify(a)); continue; }
    await p.locator('#v-labo .lb-c[data-a="mm"]').click({force:true}); await W(250); const c=await etat(); eq([c.ici,c.dit],[veut,null],n+" : après le conseil"); ok(c.note>=a.note,n+" : la note baisse "+a.note+" → "+c.note);
    await mix(m,I,0); await W(150); eq((await etat()).ici,veut,n+" : méthode prise d'office"); }
  return "construit pour les bulles, shaker pour les agrumes, verre à mélange pour les alcools seuls : d'office, ou en un seul conseil qui ne baisse jamais la note ; rien quand la méthode est bonne.";
});
