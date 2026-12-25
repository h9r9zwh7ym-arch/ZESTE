// 1.83 : paysage et grands écrans. En portrait, rien ne change (barre d'onglets en bas). En paysage iPhone (844 × 390) et
// sur iPad (1180 × 820) : rail d'onglets à gauche, vues décalées du rail, affiches de
// l'accueil en deux colonnes sur l'iPhone couché (2.0 : verre à droite du nom), Labo en deux colonnes (bouteilles à gauche, panneau à droite), aucune page plus
// large que l'écran ; en tournant l'appareil, la mise en page suit sans recharger.
const {chromium}=require('playwright'); const path=require('path');
const APP='file://'+path.join(__dirname,'../../dist/zeste.html');
(async()=>{ const b=await chromium.launch(); const fail=[]; const errs=[];
  const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{fx:{splash:false},hintSwipe:1},stock:{gin:3,campari:2,vermouth_rouge:2},ratings:{negroni:5},mix:{items:[{id:"gin",q:45},{id:"campari",q:30}],m:"stir",gar:[]}})); });
  await p.goto(APP); await p.waitForTimeout(2000);
  const look=async t=>{ await p.evaluate(t=>switchTab(t),t); await p.waitForTimeout(700); return p.evaluate(()=>{ const tb=document.querySelector('.tabbar'), cs=getComputedStyle(tb), on=tb.querySelector('button.on').getBoundingClientRect(), v=document.querySelector('.view.on')||[...document.querySelectorAll('.view')].find(x=>getComputedStyle(x).display!=="none");
      const af=document.querySelector('#v-today .ac-p'), g=af&&af.querySelector('.ac-g').getBoundingClientRect(), h=af&&af.querySelector('h2').getBoundingClientRect(), d=af&&af.querySelector('.ac-d').getBoundingClientRect(), a=af&&af.getBoundingClientRect(), v0=document.getElementById('v-today');
      return {dir:cs.flexDirection, rail:Math.round(tb.getBoundingClientRect().width), vleft:Math.round(v.getBoundingClientRect().left), indIn:on.width>=44&&on.height>=44&&tb.querySelectorAll('button.on').length===1, wide:document.documentElement.scrollWidth>innerWidth+1||[...document.querySelectorAll('.view')].some(x=>x.scrollWidth>x.clientWidth+4),
        cote:!!g&&g.left>=h.right-1&&g.left>=d.right-1, tient:!a||a.bottom<=innerHeight+1&&v0.scrollHeight<=v0.clientHeight+1}; }); };
  // portrait
  let r=await look("today"); if(r.dir!=="row"||r.vleft!==0||r.cote||!r.tient) fail.push("portrait changé : "+JSON.stringify(r));
  // paysage iPhone
  await p.setViewportSize({width:844,height:390}); await p.waitForTimeout(500);
  r=await look("today"); if(r.dir!=="column"||r.vleft<r.rail-1||!r.indIn||!r.cote||!r.tient||r.wide) fail.push("paysage, accueil : "+JSON.stringify(r));
  r=await look("labo"); const lab=await p.evaluate(()=>{ const g=document.querySelector('#v-labo .lb-ra').getBoundingClientRect(), c=document.querySelector('#v-labo .lb-co').getBoundingClientRect(); return {bouteilles:Math.round(g.right), panneau:Math.round(c.left), bas:Math.round(innerHeight-c.bottom)}; });
  if(!r.indIn||!(lab.panneau>=lab.bouteilles)||lab.bas<0||r.wide) fail.push("paysage, Labo : "+JSON.stringify({r,lab}));
  for(const t of ["cocktails","bar","profil"]){ r=await look(t); if(r.wide||!r.indIn) fail.push("paysage, "+t+" : "+JSON.stringify(r)); }
  // iPad
  await p.setViewportSize({width:1180,height:820}); await p.waitForTimeout(500);
  r=await look("today"); if(r.dir!=="column"||!r.tient||r.wide||!r.indIn) fail.push("iPad, accueil : "+JSON.stringify(r));
  // retour en portrait
  await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(500);
  r=await look("bar"); if(r.dir!=="row"||r.vleft!==0||!r.indIn) fail.push("retour en portrait : "+JSON.stringify(r));
  // (2.0) une bouteille est touchée, puis l'iPhone tourne : le panneau reprend sa hauteur et tient en entier, dans les deux sens, même tourné depuis un autre onglet
  const pan=()=>p.evaluate(()=>{ const V=document.getElementById('v-bar'), c=V.querySelector('.fb-co:not(.part)'), r=c.getBoundingClientRect(), v=V.getBoundingClientRect(); return [Math.round(r.top-v.top),Math.round(v.bottom-r.bottom)]; });
  await p.evaluate(()=>{ S.stock=Object.assign(S.stock,{gin:4,campari:4,vermouth_rouge:4}); caveAdd("gin",{n:"Bombay Sapphire"}); caveAdd("gin",{n:"Larusée Bleue"}); changed(); switchTab('bar'); fbSel('gin'); }); await p.waitForTimeout(700);
  for(const [w,h,nom] of [[844,390,"couché"],[390,844,"redressé"]]){ await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(600); const [a,b]=await pan(); if(a<0||b<0) fail.push("panneau ouvert puis iPhone "+nom+" : il dépasse, "+a+" px en haut et "+b+" px en bas"); }
  await p.evaluate(()=>switchTab('today')); await p.waitForTimeout(400); await p.setViewportSize({width:844,height:390}); await p.waitForTimeout(500); await p.evaluate(()=>{ switchTab('bar'); if(!FB.sel.length) fbSel('gin'); }); await p.waitForTimeout(600); { const [a,b]=await pan(); if(a<0||b<0) fail.push("tourné depuis l'accueil puis Bar : il dépasse, "+a+" / "+b); }
  await p.evaluate(()=>fbClear()); await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(500);
  // (1.85) le grand titre s'efface sous la barre de titre (pas de titre fantôme flou derrière la barre)
  await p.evaluate(()=>switchTab('profil')); await p.waitForTimeout(600);
  const T=await p.evaluate(async()=>{ const v=document.getElementById('v-profil'), h=v.querySelector('h1.lt'), op=y=>new Promise(r=>{ v.scrollTop=y; v.dispatchEvent(new Event('scroll')); requestAnimationFrame(()=>{ let o=1; for(let e=h;e&&e!==v;e=e.parentElement) o*=+getComputedStyle(e).opacity; r(String(o)); }); });
    const a=await op(0), b=await op(40), c=await op(0); return [a,b,c]; });
  if(T[0]!=="1"||T[1]!=="0"||T[2]!=="1") fail.push("grand titre sous la barre : opacité "+T.join(" / "));
  if(errs.length) fail.push("erreurs : "+errs.join(" | "));
  console.log(fail.length? "Paysage : "+fail.length+" échec(s)\n  "+fail.join("\n  ") : "Paysage : portrait inchangé ; en paysage iPhone et sur iPad, rail d’onglets, accueil et Labo en deux colonnes, aucune page trop large ; la rotation suit sans recharger, grand titre effacé sous la barre.");
  await b.close(); process.exit(fail.length?1:0); })();
