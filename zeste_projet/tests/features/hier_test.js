// 1.39 (hiérarchie visuelle) : trois niveaux par écran. Profil : peu de sections, l'historique dans « Ton carnet », récaps en lignes ;
// Bar (2.0) : un titre, sans sections ; Labo : ingrédients d'abord, réglages du service en sous-titres, classiques sous le verre vide.
const {chromium}=require('playwright'); const path=require('path');
(async()=>{ const b=await chromium.launch(); const fail=[]; const errs=[];
  const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ const n=Date.now(), ids=["negroni","daiquiri","gin_tonic","margarita","old_fashioned"], hist=[];
    for(let i=0;i<24;i++) hist.push({id:ids[i%ids.length],t:n-i*0.4*864e5-3600e3});
    localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{fx:{splash:false}},stock:{gin:3,campari:2,vermouth_rouge:1,rhum_blanc:2,tequila:1,triple_sec:1,whisky_bourbon:2,tonic:0},ratings:{negroni:5,daiquiri:4,old_fashioned:5},hist})); });
  await p.goto('file://'+path.join(__dirname,'../../dist/zeste.html')); await p.waitForTimeout(3000);
  const q=(f,a)=>p.evaluate(f,a);
  await q(()=>switchTab("profil")); await p.waitForTimeout(700);
  const pr=await q(()=>{ const v=document.querySelector('#v-profil'); return {h2:[...v.querySelectorAll('h2.sh')].map(h=>h.childNodes[0].textContent.trim()), bigCards:v.querySelectorAll('.rw-card').length, medals:v.querySelectorAll('.trophies .trophy').length, carnet:v.querySelectorAll('[data-a="carnet"]').length, H:v.scrollHeight}; });
  if(pr.h2.length>6||pr.bigCards||pr.medals>3||pr.carnet<3) fail.push('profil : '+JSON.stringify(pr));
  await p.click('#v-profil [data-a="carnet"][data-k="fam"]'); await p.waitForTimeout(500);
  if(!await q(()=>document.querySelectorAll('.sheet .famc').length)) fail.push('carnet : familles absentes');
  await p.click('.sheet .famc'); await p.waitForTimeout(600);
  if(await q(()=>SHEETS.length||TAB!=="cocktails")) fail.push('carnet : une famille doit ouvrir Cocktails et fermer la feuille');
  await q(()=>{ carnetSheet("hist"); }); await p.waitForTimeout(400);
  if(await q(()=>document.querySelectorAll('.sheet .row.tap').length)<10) fail.push('carnet : historique incomplet'); await q(()=>closeAll()); await p.waitForTimeout(300);
  await q(()=>switchTab("bar")); await p.waitForTimeout(600);
  // (2.0) bar : un seul titre, pas de sections ; les bouteilles se suivent par famille, les softs à la fin
  const bar=await q(()=>{ const v=document.querySelector('#v-bar'), c=[...v.querySelectorAll('.fb-b[data-a="fbsel"]')].map(b=>ING[b.dataset.id].cat); return {h1:v.querySelectorAll('h1').length, h2:v.querySelectorAll('h2').length, groupes:c.filter((x,i)=>x!==c[i-1]).length, cats:new Set(c).size, fin:c[c.length-1]}; });
  if(bar.h1!==1||bar.h2||bar.groupes!==bar.cats||bar.cats<3||bar.fin!=="soft") fail.push('bar : '+JSON.stringify(bar));
  await q(()=>switchTab("cocktails")); await p.waitForTimeout(600); await p.click('#v-cocktails [data-a="cmain"][data-v="ok"]'); await p.waitForTimeout(600);
  if(await q(()=>TAB!=="cocktails"||CF.main!=="ok")) fail.push('« cocktails faisables » ne mène pas à la liste');
  await q(()=>{ S.mix={m:"shake",items:[]}; LT="compose"; switchTab("labo"); dirty.labo=1; renderView("labo"); }); await p.waitForTimeout(600);
  // (2.0) labo : deux onglets, les bouteilles, deux boutons ; le reste s'ouvre quand on le demande
  const lab=await q(()=>{ const v=document.querySelector('#v-labo'); return {h2:v.querySelectorAll('h2').length, onglets:v.querySelectorAll('[role="tab"]').length, bas:[...v.querySelectorAll('.fb-bas button')].map(b=>b.textContent.trim()).join('|')}; });
  if(lab.h2||lab.onglets!==2||lab.bas!=="Pars d’un cocktail|Défis de la semaine") fail.push('labo : '+JSON.stringify(lab));
  await p.click('#v-labo [data-a="lbpart"]'); await p.waitForTimeout(500); await p.click('.sheet [data-a="tolab"]'); await p.waitForTimeout(700);
  if(await q(()=>!S.mix.items.length)) fail.push('labo : « Pars d’un cocktail » ne charge rien');
  await q(()=>switchTab("today")); await p.waitForTimeout(500);
  const ac=await q(()=>{ const v=document.querySelector('#v-today'); return {h1:v.querySelectorAll('h1').length, sections:v.querySelectorAll('h2.sh,.seg,.group,.card').length, lignes:v.querySelectorAll('.ac-l').length}; });
  if(ac.h1!==1||ac.sections||ac.lignes>1) fail.push('accueil : un titre, une ligne au plus et des affiches, rien d’autre '+JSON.stringify(ac));
  if(errs.length) fail.push('erreurs JS : '+errs.join(' | '));
  console.log(fail.length?'ÉCHEC hiérarchie : '+fail.join(' ; '):`Hiérarchie : profil en ${pr.h2.length} sections (${pr.H} px), carnet et récaps en lignes ; bar en un titre, bouteilles rangées par famille ; labo en deux onglets, tes bouteilles et deux boutons ; accueil en un titre et des affiches.`);
  await b.close(); process.exit(fail.length?1:0); })();
