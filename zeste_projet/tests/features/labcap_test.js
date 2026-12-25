// 1.56, écran refait en 2.0 : contenance d'un verre réglable dans « Le service » (pas de 1 cl, de 5 à 100, « Rétablir ») ;
// feuille, dessin et ajout cohérents ; sauvegarde et restauration ; pas de volume minimal (1 cl puis 0,5 cl versés),
// refus seulement verre plein, avec un seul message.
require('../page.js')("Contenance", async({page,ok,eq})=>{
  const p=await page({stock:{gin:3,tonic:1,vodka:2,campari:2}},{hasTouch:true,isMobile:true}), q=(f,a)=>p.evaluate(f,a), W=ms=>p.waitForTimeout(ms), net=t=>(t||"").replace(/\s+/g," ").trim();
  await q(()=>{ S.mix={m:"build",mUser:1,t:"auto",g:"highball",gUser:1,ice:"none",gar:[],items:[{id:"gin",q:50},{id:"tonic",q:100}]}; LT="compose"; switchTab("labo"); changed(); }); await W(500);
  const niveau=()=>q(()=>new DOMMatrix(getComputedStyle(document.querySelector("#v-labo .lb-v .niv")).transform).f), n0=await niveau();
  // le verre dessiné ouvre la feuille ; pas encore de « Rétablir »
  await p.tap("#v-labo .lb-v"); await W(500); const F=()=>q(()=>({cl:document.querySelector(".sheet .lb-ca b").textContent,verre:document.querySelector('.sheet [data-a="mixglass"][data-v="highball"] i').textContent,retablir:!!document.querySelector('.sheet [data-a="capreset"]')}));
  let f=await F(); eq([net(f.cl),net(f.verre),f.retablir],["35 cl","35 cl",false],"contenance au départ");
  for(let i=0;i<7;i++){ await p.tap('.sheet [data-a="capset"][data-d="-1"]'); await W(90); }
  f=await F(); eq([net(f.cl),net(f.verre),f.retablir],["28 cl","28 cl",true],"35 → 28 cl"); eq(await q(()=>[S.settings.glassCap.highball,labAvail("highball","none")]),[28,280],"contenance retenue");
  await q(()=>closeAll()); await W(700); ok(await niveau()<n0-1,"un verre plus petit ne paraît pas plus plein : "+n0+" → "+await niveau());
  // bornes
  eq(await q(()=>{ S.settings.glassCap={highball:6}; ACT.capset({d:"-1"}); ACT.capset({d:"-1"}); const lo=S.settings.glassCap.highball; S.settings.glassCap={highball:99}; ACT.capset({d:"1"}); ACT.capset({d:"1"}); return [lo,S.settings.glassCap.highball]; }),[5,100],"bornes");
  // sauvegarde : healState rejette les valeurs invalides ; sanitizeBackup garde les valides
  eq(await q(()=>{ S.settings.glassCap={highball:28,coupe:500,nope:20,rocks:"x"}; healState(); const a=JSON.stringify(S.settings.glassCap); return [a,JSON.stringify(sanitizeBackup({stock:{gin:1},settings:{glassCap:{highball:28,martini:3}}}).settings.glassCap)]; }),['{"highball":28}','{"highball":28}'],"validation");
  // redémarrage depuis la sauvegarde, par le chemin du lancement
  eq(await q(()=>{ save(); S=Object.assign(DEF(),JSON.parse(localStorage.getItem(KEY))); fixState(); return [S.settings.glassCap.highball,labAvail("highball","none")]; }),[28,280],"contenance au rechargement");
  await q(()=>{ LT="compose"; switchTab("labo"); S.mix.g="highball"; S.mix.gUser=1; changed(); ACT.lbserv(); }); await W(500); await p.tap('.sheet [data-a="capreset"]'); await W(250);
  eq(await q(()=>[!!(S.settings.glassCap&&S.settings.glassCap.highball),labAvail("highball","none"),!!document.querySelector('.sheet [data-a="capreset"]')]),[false,350,false],"« Rétablir »"); await q(()=>closeAll()); await W(450);
  // plus de volume minimal : 1 cl puis 0,5 cl restants, sous la contenance exacte
  const reste=left=>q(left=>{ S.mix.items=[{id:"gin",q:50},{id:"tonic",q:10}]; const t=S.mix.items[1]; while(labFitsStrict(S.mix.items.map(i=>Object.assign({},i,{q:i.q+(i===t?0.1:0)})))) t.q=Math.round((t.q+0.1)*10)/10; t.q=Math.round((t.q-left)*10)/10; changed(); },left);
  const verse=async id=>{ await q(id=>fbMontre(id,document.getElementById("v-labo")),id); await W(450); await p.tap(`#v-labo .fb-b[data-id="${id}"] .fb-d`); await W(250); return q(id=>[(S.mix.items.find(i=>i.id===id)||{q:0}).q,labFitsStrict(S.mix.items)],id); };
  await reste(10); let r=await verse("vodka"); ok(r[0]>=9&&r[0]<=11&&r[1],"1 cl restant : "+r); await reste(5); r=await verse("vodka"); ok(r[0]>=4&&r[0]<=6&&r[1],"0,5 cl restant : "+r);
  // verre plein : refus, un seul message
  await reste(0); await q(()=>hideToast()); await W(300); const av=await q(()=>JSON.stringify(S.mix.items)); await verse("campari");
  eq(await q(()=>[JSON.stringify(S.mix.items),document.querySelectorAll("#toast.show").length,/Plus de place/.test(document.getElementById("toast").textContent)]),[av,1,true],"verre plein");
  return "réglable (5–100 cl, « Rétablir »), feuille, dessin et ajout cohérents, gardée au rechargement et validée ; ajout de 1 cl puis 0,5 cl ; verre plein refusé avec un seul message.";
});
