// 1.63, écran refait en 2.0 : Labo — le « + » des quantités ne fait pas de son (la bouteille oui) ; toucher le nombre permet de taper la quantité :
// cl pour les liquides (« 4,5 » → 45 ml), nombre entier sinon ; au-delà de la place, plafonné sans débordement ; 0 retire ;
// Échap annule ; champ ≥ 16 px, unique et jamais recréé pendant la frappe.
require('../page.js')("Quantités du Labo", async({page,ok,eq})=>{
  const p=await page({stock:{gin:1,tonic:1}},{hasTouch:true,isMobile:true}), W=ms=>p.waitForTimeout(ms), q=id=>p.evaluate(id=>(S.mix.items.find(i=>i.id===id)||{q:null}).q,id);
  await p.evaluate(()=>{ window.__pours=0; const P=SND.pour; SND.pour=(...a)=>{ window.__pours++; return P.apply(SND,a); }; });
  const mix=async I=>{ await p.evaluate(I=>{ S.mix={m:"build",mUser:1,g:"highball",gUser:1,ice:"cubes",gar:[],t:"auto",items:I.map(([id,q])=>({id,q}))}; LT="compose"; switchTab("labo"); changed(); window.__pours=0; },I); await W(400); };
  const nb=k=>p.locator(`#v-labo .lb-q[data-k="${k}"]`), tape=async(k,t,fin="Enter")=>{ await nb(k).click(); await W(80); await p.keyboard.press("Control+A"); await p.keyboard.type(t); await p.keyboard.press(fin); await W(200); };
  const place=()=>p.evaluate(()=>{ const {g,ice}=labGlass(); return {vol:labVol(mixItems(),S.mix.m,ice),av:labAvail(g,ice),q:S.mix.items.map(i=>i.q)}; });
  // son : « + » muet, bouteille sonore
  await mix([["gin",40],["angostura",2]]); await p.locator('#v-labo [data-a="mixq"][data-k="0"][data-d="1"]').click(); await W(150); const s1=await p.evaluate(()=>window.__pours); ok(await q("gin")>40,"« + » sans effet"); eq(s1,0,"« + » joue un son"); await p.evaluate(()=>ACT.mixpour({id:"tonic"})); ok(await p.evaluate(()=>window.__pours)>=1,"la bouteille ne fait plus de son");
  // saisie en cl
  await mix([["gin",40],["angostura",2]]); eq([await nb(0).count(),/4\s?cl/.test(await nb(0).textContent())],[1,true],"nombre touchable"); await nb(0).click(); await W(120);
  eq(await p.evaluate(()=>{ const i=window.__inp=document.querySelector(".lb-qi"); return i&&[parseFloat(getComputedStyle(i).fontSize)>=16,i.value,document.activeElement===i,i.getAttribute("inputmode")]; }),[true,"4",true,"decimal"],"champ");
  await p.keyboard.press("Control+A"); await p.keyboard.type("4,5"); ok(await p.evaluate(()=>document.querySelectorAll(".lb-qi").length===1&&document.querySelector(".lb-qi")===window.__inp),"champ recréé pendant la frappe"); await p.keyboard.press("Enter"); await W(200); eq(await q("gin"),45,"4,5 → 45 ml");
  // traits ; Échap annule
  await tape(1,"3"); eq(await q("angostura"),3,"traits"); await tape(0,"9","Escape"); eq(await q("gin"),45,"Échap n'annule pas");
  // au-delà de la place : plafonné, jamais de débordement
  await tape(0,"99"); let c=await place(); ok(c.q[0]>45&&c.vol<=c.av+1e-6,"plafonné à la place : "+JSON.stringify(c));
  await mix([["gin",100],["tonic",80]]); await tape(1,"20"); c=await place(); ok(c.q[1]>80&&c.vol<=c.av+1e-6,"tonic au clavier sous 10 cl : "+JSON.stringify(c));
  await tape(1,"0"); eq(await q("tonic"),null,"0 ne retire pas l'ingrédient");
  return "« + » muet (la bouteille garde son son), nombre touchable, saisie en cl (4,5 → 45 ml) et en traits, Échap annule, plafonné à la place (tonic compris sous 10 cl), 0 retire, champ 16 px jamais recréé.";
});
