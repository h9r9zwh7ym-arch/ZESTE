// 1.66 : Profil > « Mes créations » liste tous les cocktails créés (du plus récent au plus ancien),
// se replie au-delà de 3, ouvre la fiche, suit les suppressions, et propose le Labo quand la liste est vide.
const {chromium}=require('playwright'); const path=require('path');
const APP='file://'+path.join(__dirname,'../../dist/zeste.html');
(async()=>{ const b=await chromium.launch(); const fail=[]; const errs=[];
  const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{fx:{splash:false},hintSwipe:1},stock:{gin:1}})); });
  await p.goto(APP); await p.waitForTimeout(2500);
  // (2.2) une rangée qui glisse (8 au plus) ; son titre, avec le nombre, ouvre la feuille complète
  const sec=()=>p.evaluate(()=>{ const V=document.querySelector('#v-profil'), g=V.querySelector('[data-ra="mine"]'), c=V.querySelector('h2 [data-k="mine"] i');
    return {n:c?c.textContent:"", names:g?[...g.querySelectorAll('[data-a="rec"] span')].map(x=>x.textContent):[], create:!!V.querySelector('[data-a="gocreate"]')}; });
  // 1) vide
  await p.evaluate(()=>switchTab('profil')); await p.waitForTimeout(700);
  let s=await sec(); if(!s.create||s.names.length) fail.push("vide : pas de bouton « Créer un cocktail »");
  await p.click('#v-profil [data-a="gocreate"]'); await p.waitForTimeout(700);
  const lab=await p.evaluate(()=>({tab:document.querySelector('#v-labo')&&!document.querySelector('#v-labo').hidden&&getComputedStyle(document.querySelector('#v-labo')).display!=="none", lt:LT}));
  if(!lab.tab||lab.lt!=="compose") fail.push("« Créer un cocktail » n’ouvre pas le Labo en Composer ("+JSON.stringify(lab)+")");
  // 2) 1 création
  await p.evaluate(()=>{ S.custom=[{id:"c_1000",n:"Alpha",fam:"sour",m:"shake",g:"coupe",ing:[{id:"gin",q:50},{id:"citron",q:25},{id:"sirop_sucre",q:15}]}]; buildRecipes(S.custom); changed(); switchTab('profil'); }); await p.waitForTimeout(700);
  s=await sec(); if(!s||s.n!=="1"||s.names.join()!=="Alpha") fail.push("1 création : "+JSON.stringify(s));
  await p.click('#v-profil [data-a="rec"][data-id="c_1000"]'); await p.waitForTimeout(700);
  await p.evaluate(()=>{ const b=document.querySelector('.sheet [data-a="recplus"]'); if(b) b.click(); }); await p.waitForTimeout(500);   // (2.0) « Supprimer » est dans « En savoir plus »
  const sh=await p.evaluate(()=>{ const e=[...document.querySelectorAll('.sheet')].pop(); return e?e.textContent:""; }); if(!/Alpha/.test(sh)||!/Supprimer cette création/.test(sh)) fail.push("la ligne n’ouvre pas la fiche de la création");
  await p.evaluate(()=>closeAll()); await p.waitForTimeout(400);
  // 3) 5 créations, dans l'ordre
  await p.evaluate(()=>{ const mk=(id,n)=>({id,n,fam:"sour",m:"shake",g:"coupe",ing:[{id:"gin",q:50},{id:"citron",q:25},{id:"sirop_sucre",q:15}]});
    S.custom=[mk("c_1000","Alpha"),mk("c_5000","Echo"),mk("c_2000","Bravo"),mk("c_4000","Delta"),mk("c_3000","Charlie")]; buildRecipes(S.custom); changed(); switchTab('profil'); }); await p.waitForTimeout(700);
  s=await sec(); if(s.n!=="5"||s.names.join()!=="Echo,Delta,Charlie,Bravo,Alpha") fail.push("5 créations : "+JSON.stringify(s));
  await p.click('#v-profil h2 [data-k="mine"]'); await p.waitForTimeout(600);
  const F=await p.evaluate(()=>[...document.querySelectorAll('.sheet .fa-v [data-a="rec"] span')].map(x=>x.textContent).join()); if(F!=="Echo,Delta,Charlie,Bravo,Alpha") fail.push("feuille des créations : "+F);
  // 4) suppression
  await p.evaluate(()=>{ closeAll(); recSheet("c_4000"); recPlus("c_4000"); }); await p.waitForTimeout(800);
  await p.click('.sheet [data-a="delcustom"]'); await p.waitForTimeout(800);
  await p.evaluate(()=>{ closeAll(); switchTab('profil'); }); await p.waitForTimeout(600);
  s=await sec(); if(!s||s.n!=="4"||s.names.includes("Delta")) fail.push("après suppression : "+JSON.stringify(s));
  if(errs.length) fail.push("erreurs : "+errs.join(" | "));
  console.log(fail.length? "Mes créations : "+fail.length+" échec(s)\n  "+fail.join("\n  ") : "Mes créations : une rangée du Profil, les plus récentes d’abord, feuille complète, fiche, suppression, Labo si vide.");
  await b.close(); process.exit(fail.length?1:0); })();
