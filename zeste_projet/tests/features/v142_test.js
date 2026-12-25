// 1.42 (bar épuré, glace réaliste, pictos du labo, Paramètres et À propos, nuit soignée) : le bar (revu en 2.0) sans étagère,
// les basiques réglables dans Paramètres ; l'eau gazeuse est un basique ; le gros
// glaçon est un vrai bloc (sphère dans un verre à pied), la pilée un amas d'éclats tenu dans le verre ; les ingrédients
// frais ont un dessin ; Paramètres sans textes inutiles, À propos complet ; (2.0) plus de ciel derrière l'accueil.
const {chromium}=require('playwright'); const path=require('path');
const APP='file://'+path.join(__dirname,'../../dist/zeste.html');
(async()=>{ const b=await chromium.launch(); const fail=[]; const errs=[];
  const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{fx:{splash:false}},stock:{gin:3,campari:2,vermouth_rouge:1,rhum_blanc:1,tequila:1,triple_sec:0,whisky_bourbon:2,eau_gazeuse:0},ratings:{negroni:5,daiquiri:4}})));
  await p.goto(APP); await p.waitForTimeout(2800); const q=(f,a)=>p.evaluate(f,a);
  // ---------- bar ----------
  await q(()=>switchTab("bar")); await p.waitForTimeout(900);
  // (2.0) ni étagère ni bascule, l'eau gazeuse est un basique (ni bouteille ni idée d'achat), les basiques se règlent dans Paramètres › Bar et recettes
  const bar=await q(()=>{ const v=document.querySelector('#v-bar'); return {shelf:!!v.querySelector('[data-a="barview"],.b2-row,.b2-b'), h1:v.querySelector('h1').textContent, n:fbFaisables().length, gazBasic:BASICS.includes("eau_gazeuse")&&has("eau_gazeuse"), gazListed:!!v.querySelector('.fb-b[data-id="eau_gazeuse"]'), gazBuy:bottleRecs().some(x=>x.id==="eau_gazeuse")}; });
  if(bar.shelf) fail.push('bar : l’étagère existe encore '+JSON.stringify(bar));
  if(parseInt(bar.h1)!==bar.n) fail.push('bar : titre '+JSON.stringify(bar));
  if(!bar.gazBasic||bar.gazListed||bar.gazBuy) fail.push('eau gazeuse : '+JSON.stringify(bar));
  await q(()=>{ settingsSheet(); ACT.setgroup({g:"bar"}); }); await p.waitForTimeout(600); await p.click('.sheet:last-of-type [data-a="basics"]'); await p.waitForTimeout(600);
  if(!await q(()=>SHEETS.length===3&&/eau gazeuse/i.test(document.querySelector('.sheet:last-of-type').textContent))) fail.push('basiques : feuille absente ou sans eau gazeuse');
  await p.click('.sheet:last-of-type [data-a="nobasic"][data-id="citron"]'); await p.waitForTimeout(400); if(await q(()=>has("citron")||fbFaisables().some(r=>r.ing.some(i=>i.id==="citron"&&i.r!=="opt")))) fail.push('basiques : « pas de citron » sans effet sur les cocktails');
  await q(()=>{ S.settings.nobasic=[]; changed(); closeAll(); }); await p.waitForTimeout(500);
  // ---------- glace ----------
  // (2.0) dans tous les couples verre et glace des recettes, aucun morceau n'est coupé par la paroi ; le gros glaçon devient une sphère dans un verre à pied ; la pilée remplit le verre
  const ice=await q(()=>{ const host=document.createElement('div'); host.style.cssText="position:fixed;left:0;top:0;width:200px"; document.body.appendChild(host); const mal=[], K=new Set(RECS.filter(r=>r.ice!=="none"&&!GV_FORMES[r.g].metal).map(r=>r.g+" "+r.ice)); ["coupe big","martini big","nick big"].forEach(k=>K.add(k)); let eclats=0;
    K.forEach(k=>{ const [g,i]=k.split(" "); host.innerHTML=gvSVG({g,ice:i,col:"#C8502A",gar:"",ing:[]}); const svg=host.firstChild, F=svg.querySelector("clipPath path"), M=[...svg.querySelectorAll(".gl>*")], pied=GV_FORMES[g].tige===1;
      const dedans=(x,y,m)=>{ let p=svg.createSVGPoint(); p.x=x; p.y=y; if(m) p=p.matrixTransform(m); return F.isPointInFill(p); };
      if(!M.length) return mal.push(k+" : pas de glace"); if(i==="big"&&(M[0].tagName==="circle")!==pied) mal.push(k+" : "+M[0].tagName);
      M.forEach(e=>{ const b=e.getBBox(), m=e.transform.baseVal.numberOfItems?e.transform.baseVal.consolidate().matrix:null, rond=e.tagName!=="rect"; const P=rond?[[b.x+b.width/2,b.y+b.height/2]].concat(e.tagName==="circle"?[[b.x,b.y+b.height/2],[b.x+b.width,b.y+b.height/2],[b.x+b.width*.85,b.y+b.height*.85]]:[]):[[b.x+1,b.y+1],[b.x+b.width-1,b.y+1],[b.x+1,b.y+b.height-1],[b.x+b.width-1,b.y+b.height-1]];
        if(P.some(([x,y])=>!dedans(x,y,m))) mal.push(k+" : morceau hors du verre "+[b.x,b.y].map(Math.round)); });
      if(i==="pilee"){ eclats=Math.max(eclats,M.length); const bas=Math.max(...M.map(e=>{ const b=e.getBBox(); return b.y+b.height; })); if(gvBas(GV_FORMES[g])-bas>14) mal.push(k+" : la pilée s’arrête à "+Math.round(bas)); } });
    host.remove(); return {n:K.size,eclats,mal}; });
  ice.mal.forEach(m=>fail.push('glace, '+m));
  // ---------- pictos du labo ----------
  await q(()=>switchTab("labo")); await p.waitForTimeout(800);
  // (2.0) chaque produit frais a son dessin, différent des autres et de la bouteille
  const pic=await q(()=>["citron","citron_vert","menthe","blanc_oeuf","sirop_sucre"].map(id=>{ const s=document.querySelector(`#v-labo .fb-b[data-id="${id}"] .fb-d`); return s&&s.querySelector("svg")?s.innerHTML.replace(/id="[^"]*"|url\([^)]*\)/g,""):id+" absent"; }));
  if(new Set(pic).size!==5||pic.some(x=>/absent$/.test(x))) fail.push('labo : dessins des produits frais '+pic.map(x=>x.slice(0,30)).join(" | "));
  // ---------- Paramètres et À propos ----------
  await q(()=>settingsSheet()); await p.waitForTimeout(600);
  const set=await q(()=>{ const s=document.querySelector('.sheet:last-of-type .sheet-body')||document.querySelector('.sheet:last-of-type'); return {choices:s.querySelectorAll('.row.tap, input, .seg button').length, hero:!!s.querySelector('.set-hero'), version:/Version/.test(s.textContent), about:!!s.querySelector('[data-a="about"]'), gf:[...s.querySelectorAll('.gf')].map(e=>e.textContent)}; });
  if(set.choices>12||set.hero||set.version||!set.about||set.gf.length>1) fail.push('Paramètres : '+JSON.stringify(set));
  for(const g of ["look","snd","reco"]){ await q(g=>ACT.setgroup({g}),g); await p.waitForTimeout(450);
    const gf=await q(()=>[...document.querySelector('.sheet:last-of-type').querySelectorAll('.gf, p.body')].map(e=>e.textContent.slice(0,40)));
    if(gf.length) fail.push('Paramètres › '+g+' : textes '+JSON.stringify(gf));
    if(g==="reco"){ await p.click('.sheet:last-of-type [data-a="momentsheet"]'); await p.waitForTimeout(500); const mo=await q(()=>[...document.querySelectorAll('.sheet:last-of-type [data-a="setmoment"]')].map(b=>b.textContent.trim()+(b.querySelector('.mo-ic')?' (picto)':''))); if(mo.join('|')!=="AutomatiqueSuit l’heure|Matin|Après-midi|Apéro|Soir|Nuit") fail.push('Moment : '+mo.join('|')); await p.click('.sheet:last-of-type [data-a="setmoment"][data-v="soir"]'); await p.waitForTimeout(500); if(!await q(()=>S.settings.moment==="soir"&&/MomentSoir/.test(document.querySelector('.sheet:last-of-type').textContent))) fail.push('Moment : le choix ne se voit pas dans Suggestions'); await q(()=>{ S.settings.moment="auto"; }); }
    if(g==="reco"&&await q(()=>/Ce qui guide/.test(document.querySelector('.sheet:last-of-type').textContent))) fail.push('Suggestions : l’explication est restée');
    await q(()=>closeSheet()); await p.waitForTimeout(400); }
  await p.click('.sheet [data-a="about"]'); await p.waitForTimeout(600);
  const ab=await q(()=>{ const s=document.querySelector('.sheet:last-of-type'); return {gh:[...s.querySelectorAll('.gh')].map(e=>e.textContent), ver:s.querySelector('.about-hero')?.textContent.includes(APP_VERSION), back:!!s.querySelector('.back-link'), copy:s.textContent.includes(COPYRIGHT), recs:new RegExp(RECS.filter(r=>!r.mine).length+"\\s+recettes").test(s.textContent)}; });
  if(ab.gh.join("|")!=="Comment Zeste te conseille|Ton alcoolémie|Tes données|Les recettes"||!ab.ver||!ab.back||!ab.copy||!ab.recs) fail.push('À propos : '+JSON.stringify(ab));
  await q(()=>closeAll()); await p.waitForTimeout(300);
  await q(()=>fxSheet()); await p.waitForTimeout(500);
  if(await q(()=>/Active ou coupe/.test(document.querySelector('.sheet:last-of-type').textContent))) fail.push('Réglages détaillés : introduction restée');
  await q(()=>closeAll()); await p.waitForTimeout(300);
  // ---------- le ciel de l'accueil n'existe plus (2.0) ----------
  if(await q(()=>!!document.querySelector('#ambient,.amb-moon,.amb-sun'))) fail.push('le ciel de l’accueil est encore dessiné');
  if(errs.length) fail.push('erreurs JS : '+[...new Set(errs)].join(' | '));
  console.log(fail.length?'ÉCHEC 1.42 : '+fail.join(' ; '):`1.42 : bar sans étagère, basiques (eau gazeuse comprise) réglables dans Paramètres ; ${ice.n} couples verre et glace sans rien de coupé, gros glaçon en sphère dans les verres à pied, pilée jusqu’en bas (${ice.eclats} éclats au plus) ; un dessin par produit frais au Labo ; Paramètres à ${set.choices} choix sans textes inutiles, À propos complet ; plus de ciel derrière l’accueil.`);
  await b.close(); process.exit(fail.length?1:0); })();
