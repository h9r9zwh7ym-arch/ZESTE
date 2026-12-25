// 1.71, revu en 2.0 — « Mon bar » dit vrai : pastille des bouteilles à finir (prosecco ouvert depuis 2 jours, vermouth en fin de vie ;
// pas pour un vermouth ouvert d'hier), cocktails de chaque bouteille au complet et sans doublon, meilleur achat en tête des idées,
// date d'ouverture enregistrée pour un vermouth entamé, fiche bouteille enrichie.
const {chromium}=require('playwright'); const path=require('path');
const APP='file://'+path.join(__dirname,'../../dist/zeste.html');
(async()=>{ const b=await chromium.launch(); const fail=[]; const errs=[];
  const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ const D=864e5,n=Date.now(); localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{fx:{splash:false},hintSwipe:1},
    stock:{gin:3,vodka:2,campari:3,vermouth_rouge:2,vermouth_dry:3,prosecco:3,aperol:2,citron:1,tonic:1,sirop_sucre:1,lillet:4},
    opened:{prosecco:n-2*D,vermouth_rouge:n-25*D,vermouth_dry:n-1*D}})); });
  await p.goto(APP); await p.waitForTimeout(2200);
  await p.evaluate(()=>switchTab('bar')); await p.waitForTimeout(900);
  // (2.0) les bouteilles à finir portent leur nombre de jours ; toucher une bouteille liste exactement les cocktails faisables avec, un par fiche
  const R=await p.evaluate(()=>{ const T=e=>e&&e.textContent.replace(/\s+/g," ").trim(), B=[...document.querySelectorAll('#v-bar .fb-b[data-a="fbsel"]')], ids=B.map(b=>b.dataset.id), bad=[];
    const j=B.filter(b=>b.querySelector('.fb-j')).map(b=>b.dataset.id+" "+T(b.querySelector('.fb-j')));
    ids.forEach(id=>{ FB.sel=[]; fbSel(id); const vu=[...document.querySelectorAll('#v-bar .fb-co .fb-v[data-a="rec"]:not(.loin)')].map(v=>v.dataset.id), av=RECS.filter(r=>status(r).ok&&r.ing.some(i=>i.id===id&&i.r!=="opt")), n=new Set(av.map(r=>ficheDe(r.id))).size;
      if(vu.length!==n||new Set(vu.map(ficheDe)).size!==n||!vu.every(x=>av.some(r=>r.id===x))) bad.push(id+" "+vu.length+"/"+n); });
    const ide=[...document.querySelectorAll('#v-bar .fb-b[data-a="fbidee"]')].map(b=>[b.dataset.id,+T(b.querySelector('.fb-plus')).slice(1)]), max=Math.max(...bottleRecs().map(b=>fbGagne(b.id).length)); fbClear();
    return {j, bad, n:ids.length, ide, max, faux:ide.filter(x=>x[1]!==fbGagne(x[0]).length)}; });
  if(R.j.sort().join()!=="prosecco 1 j,vermouth_rouge 5 j") fail.push("pastilles « à finir » : "+R.j.join());
  if(R.bad.length||R.n<9) fail.push("cocktails par bouteille faux : "+R.bad.join(", "));
  // (2.2) chaque idée est au bout de sa rangée : la meilleure est montrée, et chaque annonce est exacte
  if(!R.ide.length||Math.max(...R.ide.map(x=>x[1]))!==R.max||R.faux.length) fail.push("meilleur achat : "+JSON.stringify(R.ide)+", le mieux est +"+R.max);
  // date d'ouverture : un verre pris dans un Lillet plein l'ouvre, le remettre à plein l'efface
  await p.evaluate(()=>{ caveTake("lillet",60); changed(); }); await p.waitForTimeout(300);
  const op=await p.evaluate(()=>{ const t=(S.opened||{}).lillet; return t&&Date.now()-t<6e4; }); if(!op) fail.push("ouverture du Lillet non enregistrée");
  await p.evaluate(()=>{ const b=caveOf("lillet")[0]; caveSet(b.u,b.v); changed(); }); await p.waitForTimeout(300);
  if(await p.evaluate(()=>!!(S.opened||{}).lillet)) fail.push("Lillet remise à plein : date d’ouverture non effacée");
  // panneau d'une bouteille à finir : le délai, et des cocktails faisables sans doublon
  await p.evaluate(()=>{ switchTab('bar'); fbSel("prosecco"); }); await p.waitForTimeout(700);
  const F=await p.evaluate(()=>{ const c=document.querySelector('#v-bar .fb-co'), ids=[...c.querySelectorAll('[data-a="rec"]')].map(e=>e.dataset.id); return {ids, t:c.querySelector('.fb-fin')&&c.querySelector('.fb-fin').textContent, ok:ids.every(id=>status(RMAP[id]).ok)}; });
  if(!/À finir d’ici demain/.test(F.t||"")) fail.push("panneau du prosecco : "+F.t);
  if(new Set(F.ids).size!==F.ids.length||!F.ok||!F.ids.length) fail.push("panneau du prosecco : cocktails "+F.ids.join());
  await p.evaluate(()=>fbClear()); await p.waitForTimeout(400);
  // fiche bouteille
  await p.evaluate(()=>ingSheet('campari')); await p.waitForTimeout(700);
  const I=await p.evaluate(()=>{ const s=[...document.querySelectorAll('.sheet')].pop(), st0=s.querySelector('.ing-stats'), st=st0&&{textContent:st0.textContent.replace(/[\u00a0\u202f]/g," ")}; const ok=RECS.filter(r=>status(r).ok&&r.ing.some(i=>i.id==="campari"&&i.r!=="opt")).length;
    const html=s.innerHTML; return {st:st&&st.textContent, ok, before:html.indexOf("ing-stats")<html.search(/class="gh">(Prix|Conseil|Utilisé dans)/), near:s.querySelectorAll('.gh').length&&[...s.querySelectorAll('.gh')].some(h=>h.textContent==="À une bouteille près")}; });
  if(!I.st||!I.st.startsWith(I.ok+"faisable")||!/verres? restants?/.test(I.st)) fail.push("fiche : "+I.st+" (attendu "+I.ok+" faisables)");
  if(!I.before) fail.push("fiche : « Ce qu’elle t’apporte » pas avant les conseils et les recettes");
  if(!I.near) fail.push("fiche : pas de « À une bouteille près »");
  await p.evaluate(()=>closeAll()); await p.waitForTimeout(300);
  await p.evaluate(()=>ingSheet('vermouth_rouge')); await p.waitForTimeout(600);
  if(!await p.evaluate(()=>/Ouverte : encore 5 jours \(se garde 30 jours/.test([...document.querySelectorAll('.sheet')].pop().textContent.replace(/[\u00a0\u202f]/g," ")))) fail.push("fiche vermouth : durée d’ouverture absente");
  if(errs.length) fail.push("erreurs : "+errs.join(" | "));
  console.log(fail.length? "Mon bar : "+fail.length+" échec(s)\n  "+fail.join("\n  ") : "Mon bar : pastilles « à finir » (bulles tout de suite, vermouth en fin de vie), cocktails de chaque bouteille exacts et sans doublon, meilleur achat en tête, date d’ouverture suivie, fiche enrichie.");
  await b.close(); process.exit(fail.length?1:0); })();
