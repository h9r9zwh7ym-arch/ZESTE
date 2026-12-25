// 2.0 : les idées d'achat (« +3 », « +4 »). Allumées : le nombre est exactement ce que le titre du Bar gagne en posant la bouteille.
// Coupées, depuis Paramètres ou depuis une silhouette : plus aucun « +N » nulle part, et le choix est gardé.
const T=s=>String(s||"").replace(/\s+/g," ").trim();
const B=(u,id,q,o={})=>Object.assign({u,id,n:"",v:700,q,o:0,b:0,l:0,p:0},o);
const calme=async p=>{ await p.waitForTimeout(80); await p.waitForFunction(()=>["sheets","v-bar"].every(i=>document.getElementById(i).getAnimations({subtree:true}).every(a=>a.playState!=="running"||a.effect.getTiming().duration>2000)),null,{timeout:6000}); };
const tape=async(p,s)=>{ await p.click(s); await calme(p); };
require('../page.js')("Idées d’achat",async({page,ok,eq})=>{
  const seed={bottles:[B("g","gin",500),B("c","campari",600),B("w","bourbon",400),B("r","rhum_blanc",500),B("t","triple_sec",300)],stock:{gin:3,campari:3,bourbon:2,rhum_blanc:3,triple_sec:2,tonic:1,orange:1}};
  const p=await page(seed); await p.evaluate(()=>switchTab("bar")); await calme(p);
  // tout ce qui s'écrit « +N » ou « N cocktails de plus » à l'écran
  const plus=()=>p.evaluate(()=>{ const out=[]; document.querySelectorAll('.view:not([hidden]),.sheet').forEach(z=>{ const w=document.createTreeWalker(z,NodeFilter.SHOW_TEXT); while(w.nextNode()){ const t=w.currentNode.data.trim(), e=w.currentNode.parentElement; if(/^\+\s?\d+|\d+ cocktails? (de plus|si tu)/.test(t.replace(/\s+/g," "))&&e.getClientRects().length) out.push(t); } }); return out; });

  // 1. exact, pour toutes les idées
  const r=await p.evaluate(()=>fbIdees().map(x=>{ const a=fbFaisables().length, neuf=()=>{ STC={}; MEMO={}; }; let b=null; if(caveHas(x.id)) b=caveAdd(x.id); else S.stock[x.id]=1; neuf(); const d=fbFaisables().length-a; if(b) caveDel(b.u); else delete S.stock[x.id]; neuf(); return [x.id,x.n,d]; }));
  ok(r.length>10&&r.every(x=>x[1]===x[2]&&x[1]>0),"« +N » différent de ce que le titre gagne : "+JSON.stringify(r.filter(x=>x[1]!==x[2]).slice(0,6))+" ("+r.length+" idées)");
  // à l'écran : la silhouette, « Je l'ai », le titre
  const titre=()=>p.evaluate(()=>+document.querySelector('#v-bar h1').textContent.replace(/\D/g,"")), t0=await titre();
  const n=await p.evaluate(()=>+document.querySelector('#v-bar [data-a="fbidee"] .fb-plus').textContent.replace(/\D/g,"")); await tape(p,'#v-bar [data-a="fbidee"]'); await tape(p,'#v-bar [data-a="fbjai"]'); await p.waitForTimeout(500);
  eq(await titre(),t0+n,"« Je l’ai » : le titre"); await p.click('#toast .tbtn'); await calme(p); await p.waitForTimeout(500); eq(await titre(),t0,"« Annuler » : le titre");

  // 2. coupées depuis une silhouette, avec Annuler
  ok((await plus()).length>0,"allumées : aucun « +N » dans le Bar");
  await tape(p,'#v-bar [data-a="fbidee"]'); await tape(p,'#v-bar .fb-co [data-a="fbidoff"]');
  eq(await p.evaluate(()=>[S.settings.ideas,document.querySelectorAll('#v-bar [data-a="fbidee"]').length,!!document.querySelector('#v-bar .fb-co:not(.part)')]),[false,0,false],"coupées depuis la silhouette");
  ok(/Paramètres/.test(T(await p.evaluate(()=>document.getElementById('toast').textContent))),"rien ne dit où les rallumer"); await p.click('#toast .tbtn'); await calme(p); ok(await p.evaluate(()=>S.settings.ideas!==false&&!!document.querySelector('#v-bar [data-a="fbidee"]')),"« Annuler » ne les remet pas");

  // 3. l'interrupteur de Paramètres
  await p.evaluate(()=>{ settingsSheet(); ACT.setgroup({g:"bar"}); }); await calme(p); const I='.sheet:last-of-type [data-a="setideas"]';
  eq(await p.evaluate(s=>{ const e=document.querySelector(s); return e&&[e.getAttribute('role'),e.getAttribute('aria-checked'),e.getAttribute('aria-label')]; },I),["switch","true","Idées d’achat"],"interrupteur allumé"); await tape(p,I);
  eq(await p.evaluate(s=>[S.settings.ideas,document.querySelector(s).getAttribute('aria-checked')],I),[false,"false"],"interrupteur coupé"); await p.evaluate(()=>closeAll()); await calme(p);
  eq(await plus(),[],"coupées : reste dans le Bar"); await p.evaluate(()=>addSheet()); await calme(p); eq(await plus(),[],"coupées : reste dans l’ajout"); await p.evaluate(()=>ACT.ajtout()); await calme(p); eq(await plus(),[],"coupées : reste dans l’ajout déplié"); await p.evaluate(()=>closeAll()); await calme(p);
  await p.evaluate(()=>switchTab("today")); await p.waitForTimeout(300); eq(await plus(),[],"coupées : reste sur l’accueil");
  // le reste du Bar ne bouge pas
  await p.evaluate(()=>switchTab("bar")); await calme(p); eq(await titre(),t0,"coupées : le compte des cocktails change");

  // 4. gardé : rechargement, sauvegarde ; un bar vide reste utilisable
  await p.reload(); await p.waitForFunction(()=>window.__ZT); eq(await p.evaluate(()=>[S.settings.ideas,idees(),fbIdees().length,sanitizeBackup(JSON.parse(JSON.stringify(S))).settings.ideas]),[false,false,0,false],"réglage perdu au rechargement ou dans une sauvegarde");
  await p.evaluate(()=>{ S.bottles=[]; S.stock={}; changed(); switchTab("bar"); }); await calme(p); eq(await plus(),[],"bar vide, coupées"); await tape(p,'#v-bar [data-a="addsheet"]'); ok(await p.evaluate(()=>!!document.querySelector('.sheet #aq')),"bar vide : on ne peut plus ajouter");
  // 5. trois idées au plus, chacune au bout de sa rangée, après tes bouteilles
  const TOUT=["vodka","gin","rhum_blanc","tequila","bourbon","campari","aperol","vermouth_rouge","vermouth_dry","triple_sec","prosecco","amaretto","angostura"];
  { const q=await page({stock:{gin:4}}); await q.evaluate(()=>switchTab("bar")); await q.waitForTimeout(300); const mal=[];
    for(let n=2;n<=TOUT.length;n++){ await q.evaluate(L=>{ S.stock={}; S.bottles=[]; L.forEach(id=>S.stock[id]=4); MEMO={}; STC={}; changed(); },TOUT.slice(0,n));
      const r=await q.evaluate(()=>{ const R=[...document.querySelectorAll("#v-bar .fb-ra")].map(e=>[...e.children]), I=R.flat().filter(b=>b.dataset.a==="fbidee"); return {vues:I.map(b=>b.dataset.id),voulu:fbIdees().slice(0,3).map(x=>x.id),fin:R.every(L=>{ const k=L.findIndex(b=>b.dataset.a==="fbidee"); return k<0||L.slice(k).every(b=>b.dataset.a==="fbidee"); }),place:R.length<2||R.every(L=>{ const c=new Set(L.map(b=>fbRg(b.dataset.id))); return c.size===1||L.length<9; })}; }); if(r.vues.slice().sort().join()!==r.voulu.slice().sort().join()||!r.fin||!r.place) mal.push([n,r]); }
    eq(mal,[],"idées mal rangées"); await q.close(); }
  await p.close(); return "« +N » égal à ce que le titre gagne pour chaque idée, coupées depuis une silhouette (avec Annuler) ou Paramètres, plus aucun « +N », choix gardé ; trois au plus, au bout de leur rangée.";
});
