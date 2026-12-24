// 1.40 (hiérarchie « app pro ») : une seule carte verte (profil de goût), jamais derrière le verre du labo ; trophées en
// cartes blanches ; bar (2.0) sans carte, le compte dans le titre ; contraste de la carte verte ;
// un style par rôle typographique ; chiffres qui arrivent à leur vraie valeur, sans animation en mode réduit.
const {chromium}=require('playwright'); const path=require('path');
const APP='file://'+path.join(__dirname,'../../dist/zeste.html');
const STATE=()=>{ const n=Date.now(), ids=["negroni","daiquiri","gin_tonic","margarita","old_fashioned"], hist=[];
  for(let i=0;i<24;i++) hist.push({id:ids[i%ids.length],t:n-i*0.4*864e5-3600e3});
  localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{fx:{splash:false}},stock:{gin:3,campari:2,vermouth_rouge:1,rhum_blanc:2,tequila:1,triple_sec:1,whisky_bourbon:2,tonic:0},ratings:{negroni:5,daiquiri:4,old_fashioned:5},hist})); };
(async()=>{ const b=await chromium.launch(); const fail=[]; const errs=[];
  for(const scheme of ["light","dark"]){
    const p=await b.newPage({viewport:{width:390,height:844},colorScheme:scheme}); p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(STATE); await p.goto(APP); await p.waitForTimeout(3000); const q=(f,a)=>p.evaluate(f,a);
    const focal={};
    for(const t of ["today","cocktails","bar","labo","profil"]){ await q(t=>switchTab(t),t); await p.waitForTimeout(1200); focal[t]=await q(t=>document.querySelectorAll('#v-'+t+' .focal-card').length,t); }
    if(focal.profil!==1||Object.entries(focal).some(([t,n])=>t!=="profil"&&n)) fail.push(scheme+' : cartes vertes '+JSON.stringify(focal));
    if(await q(()=>!!document.querySelector('#v-labo .lab-stage.focal-card, .focal-card .lab-glass'))) fail.push('verre du labo sur fond vert');
    // contraste dans la carte verte
    const low=await q(()=>{ const lum=c=>{ const m=c.match(/[\d.]+/g).map(Number); const f=x=>{ x/=255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); };
      const card=document.querySelector('#v-profil .focal-card'), bg=getComputedStyle(card).backgroundColor, L=lum(bg), out=[];
      card.querySelectorAll('*').forEach(e=>{ if(![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())) return; if(e.closest('svg')) return; const c=getComputedStyle(e).color, l=lum(c), r=(Math.max(l,L)+.05)/(Math.min(l,L)+.05); if(r<4.5) out.push(e.textContent.trim().slice(0,20)+" "+r.toFixed(2)); });
      return out; });
    if(low.length) fail.push(scheme+' : contraste insuffisant dans la carte verte '+low.join(", "));
    // bar (2.0) : le compte dans le titre, les bouteilles posées à nu (aucune carte), au plus une couleur vive au repos, une idée d'achat montre les cocktails gagnés
    await q(()=>{ switchTab("bar"); fbClear(); }); await p.waitForTimeout(1200);
    const bar=await q(()=>{ const v=document.querySelector('#v-bar'); return {cartes:v.querySelectorAll('.card,.group,.stat-grid,.focal-card').length, m:parseInt(v.querySelector('h1').textContent), mk:fbFaisables().length, vif:[...v.querySelectorAll('*')].filter(e=>e.getClientRects().length&&getComputedStyle(e).backgroundColor==="rgb(255, 214, 58)").length, idees:v.querySelectorAll('[data-a="fbidee"]').length, fond:getComputedStyle(v).backgroundColor}; });
    if(bar.cartes||bar.vif>1) fail.push(scheme+' : bar trop chargé '+JSON.stringify(bar));
    if(bar.m!==bar.mk) fail.push(scheme+` : compteur faux (${bar.m}/${bar.mk})`);
    if(bar.fond!==(scheme==="dark"?"rgb(0, 0, 0)":"rgb(255, 255, 255)")) fail.push(scheme+' : fond du bar '+bar.fond);
    if(!bar.idees) fail.push(scheme+' : pas d’idée d’achat'); else { await p.click('#v-bar [data-a="fbidee"]'); await p.waitForTimeout(500); if(!await q(()=>document.querySelectorAll('#v-bar .fb-co .fb-v[data-a="rec"]').length)) fail.push('idée d’achat : aucun cocktail'); await q(()=>fbClear()); await p.waitForTimeout(300); }
    // trophées en carte blanche
    await q(()=>switchTab("profil")); await p.waitForTimeout(1200);
    if(!await q(()=>{ const c=document.querySelector('#v-profil .tro-card'); return c&&c.querySelectorAll('.trophy').length>0&&getComputedStyle(c).boxShadow!=="none"; })) fail.push(scheme+' : trophées hors carte blanche');
    await p.close(); }
  // typographie : un style par rôle
  { const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(STATE); await p.goto(APP); await p.waitForTimeout(3000);
    const roles={"en-tête de liste":".list-h b","titre de section":"h2.sh","ligne":".row .t:not(.serif)","sous-titre de ligne":".row .s:not(.lvl-txt)","valeur à droite":".row .val, .row .lvl-txt","nom de cocktail (ligne)":".row .t.serif","titre de page":".lt"};
    const seen={};
    for(const t of ["cocktails","bar","labo","profil"]){ await p.evaluate(t=>switchTab(t),t); await p.waitForTimeout(800);
      const r=await p.evaluate(R=>{ const o={}; for(const [k,s] of Object.entries(R)) o[k]=[...document.querySelectorAll('.view.active '+s)].filter(e=>e.getClientRects().length).map(e=>{ const c=getComputedStyle(e); return c.fontFamily.split(",")[0].replace(/"/g,"")+" "+Math.round(parseFloat(c.fontSize))+"/"+c.fontWeight; }); return o; },roles);
      for(const [k,L] of Object.entries(r)) L.forEach(s=>{ (seen[k]=seen[k]||new Set()).add(s); }); }
    for(const [k,S] of Object.entries(seen)) if(S.size>1) fail.push('typographie « '+k+' » : '+[...S].join(" ; "));
    const serifMisuse=await p.evaluate(()=>{ const ok=e=>e.closest('.disc-q,.card.buy .bt,.lt,.row .t.serif,.tile .tn,.hero .hn,.dhero,.disc-f p,.disc-n,.hist,.fc-t,.focal-card .fc-t,.focal-card .fc-k,.lab-start,.dish-hero,.ts-hero,.city-hero,.set-hero,.about-foot,.rw-t,.rw-name,.b2-head,.mfc-h,.mfc-r'); const L=[]; ["today","cocktails","bar","labo","profil"].forEach(t=>{ switchTab(t); document.querySelectorAll('#v-'+t+' *').forEach(e=>{ if(!e.getClientRects().length||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())) return; if(/ZesteSerif/.test(getComputedStyle(e).fontFamily)&&!ok(e)&&!e.closest('svg')) L.push(t+":"+(e.className||e.tagName)+"«"+e.textContent.trim().slice(0,18)+"»"); }); }); return L.slice(0,6); });
    if(serifMisuse.length) fail.push('Fraunces hors titres, noms de cocktail et citations : '+serifMisuse.join(", "));
    await p.close(); }
  // chiffres : vraie valeur, sans animation en mode réduit
  { const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}); p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(STATE); await p.goto(APP); await p.waitForTimeout(2500);
    await p.evaluate(()=>switchTab("bar")); await p.waitForTimeout(60);
    const r=await p.evaluate(()=>[String(parseInt(document.querySelector('#v-bar h1').textContent)),String(fbFaisables().length)]); if(r[0]!==r[1]) fail.push('mode réduit : le compteur défile ('+r.join(" vs ")+')');
    await p.close(); }
  if(errs.length) fail.push('erreurs JS : '+[...new Set(errs)].join(' | '));
  console.log(fail.length?'ÉCHEC niveaux 1.40 : '+fail.join(' ; '):'Niveaux 1.40 : une seule carte verte (profil de goût, contrastée en clair et en sombre), trophées en cartes blanches, bouteilles posées à nu avec le compte en titre, un style par rôle typographique, chiffres justes et immobiles en mode réduit.');
  await b.close(); process.exit(fail.length?1:0); })();
