// 2.0 : le reste de l'app, en attendant d'être refait. Partout le fond blanc ou noir du Bar, ses gris et sa police : plus de crème,
// de vert ni de lettres à empattement. Couleurs permises : le jaune des boutons, les états (rouge, orange, vert), les boissons.
// Aucune lumière dessinée : ni halo derrière un verre, ni dégradé, ni flou. Les verres et les bouteilles du Bar servent partout,
// posés sur la couleur de la boisson ; le bouton principal est jaune, les interrupteurs noir ou blanc.
const {etats,labo,autres,reste,depart,pose}=require('../etats.js');
const PALETTE=()=>{ const P=s=>{ const m=String(s).match(/(rgba?|color)\((?:srgb )?([^)]+)\)/); if(!m) return [0,0,0,0]; const v=m[2].split(/[ ,/]+/).filter(Boolean).map(Number), k=m[1]==="color"?255:1; return [v[0]*k,v[1]*k,v[2]*k,v.length>3?v[3]:1]; };
  const etat=["--zest","--fb-jaune","--red","--orange","--green","--fb-alerte"].map(k=>{ const d=document.createElement("i"); d.style.color=getComputedStyle(document.documentElement).getPropertyValue(k); document.body.appendChild(d); const c=P(getComputedStyle(d).color); d.remove(); return c; }).filter(Boolean);
  const teinte=c=>{ const [r,g,b]=c, M=Math.max(r,g,b), m=Math.min(r,g,b); return M-m<=10||c[3]<.03? null : ((M===r?(g-b)/(M-m):M===g?2+(b-r)/(M-m):4+(r-g)/(M-m))*60+360)%360; };
  // un état se reconnaît à sa teinte ET à une couleur franche : un crème a la teinte du jaune, il ne passe pas pour autant
  const permis=c=>{ const h=teinte(c); return h==null||Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])>=80&&etat.some(e=>{ const x=teinte(e); return x!=null&&Math.min(Math.abs(h-x),360-Math.abs(h-x))<=9; }); };
  const boisson=".fnd,.clink,.wave-sweep,svg,canvas", bad=new Set(), police=new Set(), lueur=new Set(), bouton=new Set(), penche=new Set(), points=new Set();
  document.querySelectorAll("body *").forEach(e=>{ if(e.closest(boisson)||e.matches("script,style,br")) return; const r=e.getBoundingClientRect(); if(!r.width||!r.height) return; const s=getComputedStyle(e); if(s.visibility==="hidden"||s.display==="none") return;
    const nom=e.tagName.toLowerCase()+"."+String(e.className).split(" ").slice(0,2).join("."), txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    if(txt&&!/^"?ZesteUI/.test(s.fontFamily)) police.add(nom+" "+s.fontFamily.split(",")[0]);
    if(txt&&/\s·\s/.test(e.textContent)) points.add("« "+e.textContent.trim().replace(/\s+/g," ").slice(0,40)+" »");
    if(txt&&s.fontStyle!=="normal") penche.add(nom+" « "+e.textContent.trim().slice(0,20)+" »");
    if(e.closest('.t-bronze,.t-silver,.t-gold,.t-plat')) return;   // un trophée a la couleur de son métal
    if(txt&&!permis(P(s.color))) bad.add(nom+" texte "+s.color);
    if(e.style.background||e.style.backgroundColor) return;   // couleur d'une boisson, posée au cas par cas
    if(!permis(P(s.backgroundColor))) bad.add(nom+" fond "+s.backgroundColor);
    (s.backgroundImage.match(/(?:rgba?|color)\([^)]+\)/g)||[]).forEach(c=>{ if(!permis(P(c))) bad.add(nom+" dégradé "+c); });
    (s.boxShadow.match(/(?:rgba?|color)\([^)]+\)/g)||[]).forEach(c=>{ if(!permis(P(c))) bad.add(nom+" ombre "+c); }); });
  // lumière dessinée : dégradé ou flou, y compris sur ::before et ::after
  document.querySelectorAll("body *").forEach(e=>{ if(e.closest("svg,canvas")||e.matches("script,style")) return; const r=e.getBoundingClientRect(); if(!r.width||!r.height) return; const nom=e.tagName.toLowerCase()+"."+String(e.className).split(" ").slice(0,2).join(".");
    [null,"::before","::after"].forEach(q=>{ const s=getComputedStyle(e,q); if(s.display==="none"||s.visibility==="hidden"||s.opacity==="0"||q&&/^(none|normal)$/.test(s.content)) return; if(/gradient\(/.test(s.backgroundImage)) lueur.add(nom+(q||"")+" dégradé"); if(/blur\(/.test(s.filter+s.backdropFilter)) lueur.add(nom+(q||"")+" flou"); });
    // bouton principal : jaune ; sur la couleur d'une boisson, noir ou blanc comme « Préparer » sur les affiches de l'accueil
    if(e.matches(".btn:not(.sec):not(.gray):not(.danger):not(.danger-fill):not(:disabled)")){ const s=getComputedStyle(e), f=getComputedStyle(document.body), att=e.closest(".fnd")?[f.backgroundColor,f.color]:["rgb(0, 0, 0)","rgb(255, 214, 58)"]; if(s.color!==att[0]||s.backgroundColor!==att[1]) bouton.add("« "+e.textContent.trim().slice(0,24)+" » "+s.color+" sur "+s.backgroundColor); } });
  document.querySelectorAll("svg.gv,svg.bt").forEach(e=>{ if(/drop-shadow/.test(getComputedStyle(e).filter)) lueur.add(e.parentElement.className+" ombre portée"); });
  return {bad:[...bad],lueur:[...lueur],bouton:[...bouton],penche:[...penche],points:[...points],police:[...police],page:getComputedStyle(document.body).backgroundColor,feuille:SHEETS.length?getComputedStyle(SHEETS[SHEETS.length-1].el).backgroundColor:"",plein:document.getElementById("overlay").classList.contains("open")?getComputedStyle(document.getElementById("overlay")).backgroundColor:""}; };
require('../page.js')("Reste de l'app", async({page,ok,eq})=>{
  const seme=o=>Object.assign({},depart,o,{settings:Object.assign({},depart.settings,(o||{}).settings)});
  // 1) couleurs et police, dans les deux thèmes ; les écrans sont répartis en cinq pages (« trophées » repart de zéro)
  const K=autres.findIndex(x=>x[0]==="trophées");
  await Promise.all(["light","dark"].flatMap(theme=>[etats.slice(0,5),labo,autres.slice(0,K),autres.slice(K),reste].map(async L=>{ const p=await page(seme(),{colorScheme:theme}), pur=theme==="light"?"rgb(255, 255, 255)":"rgb(0, 0, 0)";
    for(const [nom,f] of L){ await p.evaluate(f); await pose(p); const r=await p.evaluate(PALETTE); const w=`${theme==="light"?"clair":"sombre"}, ${nom}`;
      eq([r.page,r.feuille||pur,r.plein||pur],[pur,pur,pur],w+" : fond"); if(r.bad.length) ok(false,`${w} : couleurs hors palette : ${r.bad.slice(0,6).join(" ; ")}`); if(r.police.length) ok(false,`${w} : autre police : ${r.police.slice(0,6).join(" ; ")}`);
      if(r.lueur.length) ok(false,`${w} : lumière dessinée : ${r.lueur.slice(0,6).join(" ; ")}`); if(r.bouton.length) ok(false,`${w} : bouton principal pas jaune : ${r.bouton.slice(0,4).join(" ; ")}`); if(r.penche.length) ok(false,`${w} : italique : ${r.penche.slice(0,4).join(" ; ")}`); if(r.points.length) ok(false,`${w} : des mots collés par des points : ${r.points.slice(0,4).join(" ; ")}`); }
    await p.close(); })));
  // 1 bis) d'un onglet à l'autre, le titre et le bouton rond ne sautent pas : même style, même ligne de base, même place
  { const p=await page(seme()), T={today:"h1",cocktails:"h1",bar:"h1",labo:".lb-o [aria-selected=true]",profil:"h1"}, M={}; await p.evaluate(()=>{ occActive=()=>[]; ACT.setmoment({v:"soir"}); });
    for(const t in T){ await p.evaluate(t=>switchTab(t),t); await p.waitForTimeout(450); M[t]=await p.evaluate(([t,q])=>{ const h=document.querySelector(`#v-${t} ${q}`), s=getComputedStyle(h), r=document.createRange(); r.selectNodeContents(h); const b=r.getBoundingClientRect(), c=document.createElement("canvas").getContext("2d"); c.font="700 100px ZesteUI"; const m=c.measureText("H"), a=m.fontBoundingBoxAscent, d=m.fontBoundingBoxDescent;
        const o=document.querySelector(`#v-${t} [data-a="roulette"],#v-${t} [data-a="addsheet"],#v-${t} [data-a="settings"]`), k=o&&o.getBoundingClientRect(); return {base:b.top+b.height*a/(a+d),x:b.left,st:[s.fontSize,s.fontWeight,s.fontStretch,s.letterSpacing].join(" "),rond:k?[k.width,k.height,k.top,innerWidth-k.right].map(Math.round).join(" "):null}; },[t,T[t]]); }
    const B=Object.values(M).map(m=>m.base), X=Object.values(M).map(m=>m.x), dit=k=>Object.entries(M).map(([t,m])=>t+" "+(typeof m[k]==="number"?m[k].toFixed(1):m[k])).join(", ");
    ok(Math.max(...B)-Math.min(...B)<=1.5&&Math.max(...X)-Math.min(...X)<=1,"le titre saute d’un onglet à l’autre : "+dit("base")+" ; à gauche "+dit("x")); ok(new Set(["today","cocktails","bar","profil"].map(t=>M[t].st)).size===1,"titres de styles différents : "+dit("st"));
    ok(new Set(["today","bar","profil"].map(t=>M[t].rond)).size===1,"bouton rond ailleurs selon l’onglet : "+dit("rond")); await p.close(); }
  // 1 ter) les cartes d'une même page ont les mêmes bords, à gauche comme à droite
  { const p=await page(seme()); for(const t of ["cocktails","profil"]){ await p.evaluate(t=>switchTab(t),t); await p.waitForTimeout(300); eq(await p.evaluate(t=>[...new Set([...document.querySelectorAll(`#v-${t} .content>:is(.card,.group,.seg,.search),#v-${t} .content>div>:is(.card,.group,.seg,.toolbar)`)].map(e=>{ const r=e.getBoundingClientRect(); return Math.round(r.left)+" à "+Math.round(innerWidth-r.right); }))].length,t),1,t+" : cartes mal alignées entre elles"); } await p.close(); }
  // 2) la barre d'état de l'iPhone suit le thème affiché, même quand on l'impose dans les réglages
  await Promise.all([["light","auto","#FFFFFF"],["dark","auto","#000000"],["dark","light","#FFFFFF"],["light","dark","#000000"]].map(async([sys,choix,att])=>{ const p=await page(seme({settings:{theme:choix}}),{colorScheme:sys});
    eq(await p.evaluate(()=>[...document.querySelectorAll('meta[name="theme-color"]')].filter(m=>!m.media||matchMedia(m.media).matches).map(m=>m.content.toUpperCase())),[att],`barre d’état, iPhone ${sys}, réglage ${choix}`); await p.close(); }));
  // 3) l'accueil prend la couleur de la boisson ; interrupteurs, fête et carte du monde restent lisibles et neutres
  await Promise.all(["light","dark"].map(async theme=>{ const p=await page(seme(),{colorScheme:theme}), w=theme==="light"?"clair":"sombre", k=theme==="light"?["l","pl"]:["d","pd"];
    // le matin, l'accueil ne propose rien à boire : on fixe le soir, sinon le test dépendrait de l'heure
    await p.evaluate(()=>ACT.setmoment({v:"soir"})); ok(await p.evaluate(()=>document.querySelectorAll('#v-today .ac-p [data-a="rec"]').length)>1,w+" : aucune affiche à mesurer sur l’accueil");
    const RGB=`(h=>{ const n=parseInt(h.slice(1),16); return "rgb("+[n>>16&255,n>>8&255,n&255].join(", ")+")"; })`;
    eq(await p.evaluate(([k,RGB])=>{ const f=eval(RGB); return [...document.querySelectorAll('#v-today .ac-p [data-a="rec"]')].map(b=>[b.closest(".ac-p"),RMAP[b.dataset.id]]).filter(([e,r])=>getComputedStyle(e).backgroundColor!==f(fondDe(recFond(r))[k[0]])).map(([e,r])=>r.id); },[k,RGB]),[],w+" : affiches de l’accueil pas à la couleur de leur cocktail");
    const L=`(c=>{ const f=x=>{ x/=255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }, v=c.match(/[\\d.]+/g).map(Number); return .2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2]); })`;
    const R=await p.evaluate(L=>{ const l=eval(L), c=(a,b)=>{ const x=l(a), y=l(b); return Math.round((Math.max(x,y)+.05)/(Math.min(x,y)+.05)*10)/10; }, S=(e,q)=>getComputedStyle(e,q);
      occActive=()=>[{o:OCCASIONS.find(o=>o.id==="noel"),days:1}]; dirty.today=1; renderView("today"); const O=document.querySelector('#v-today .ac-p[data-k="fete"]'), fete=c(S(O.querySelector("h2")).color,S(O).backgroundColor);
      fxSheet(); const on=document.querySelector("#sheets .switch.on"), off=document.querySelector("#sheets .switch:not(.on)"), inter=[S(on).backgroundColor,c(S(on,"::after").backgroundColor,S(on).backgroundColor),c(S(on).backgroundColor,S(on.closest(".group")).backgroundColor)]; return {fete,inter}; },L);
    ok(R.fete>=4.5,`${w} : affiche de la fête, contraste ${R.fete}`); eq(R.inter[0],theme==="light"?"rgb(0, 0, 0)":"rgb(255, 255, 255)",w+" : interrupteur allumé"); ok(R.inter[1]>=3&&R.inter[2]>=3,`${w} : interrupteur, contrastes ${R.inter.slice(1)}`);
    eq(await p.evaluate(()=>{ closeAll(); switchTab("cocktails"); ACT.cmode2({v:"world"}); const n=c=>{ const v=c.match(/[\d.]+/g).map(Number).slice(0,3).map(x=>/^color/.test(c)?x*255:x); return Math.max(...v)-Math.min(...v)<=6; }; return [...document.querySelectorAll("#worldsvg .sea,#worldsvg .land")].filter(e=>!n(getComputedStyle(e).fill)).map(e=>e.getAttribute("class")+" "+getComputedStyle(e).fill).slice(0,3); }),[],w+" : carte du monde teintée");
    // un verre seul est posé sur un disque plein à sa couleur ; dans le récap il est centré et rien ne se touche
    const D=await p.evaluate(async()=>{ const W=t=>new Promise(r=>setTimeout(r,t)), o=[], rond=(n,r)=>{ const e=document.querySelector(n); if(!e){ o.push(n+" absent"); return; } const b=e.getBoundingClientRect(), c=getComputedStyle(e); if(Math.abs(b.width-b.height)>1||b.width<100) o.push(n+" "+Math.round(b.width)+"×"+Math.round(b.height)); if(c.backgroundColor==="rgba(0, 0, 0, 0)") o.push(n+" sans couleur"); };
      switchTab("today"); recPeek("negroni"); await W(500); rond(".peek .rond"); closeAll(); await W(450); roulette(); for(let k=0;k<60&&!document.querySelector('.roul .rg[data-a]');k++) await W(100); rond(".roul .rond"); document.getElementById("overlay").classList.remove("open");
      S.hist=["negroni","negroni","daiquiri","mojito"].map((id,k)=>({id,t:Date.now()-k*864e5})); MEMO={}; openRewind(); rwShow(1); await W(900); const g=document.querySelector(".rw-glass svg").getBoundingClientRect(); if(Math.abs((g.left+g.right)/2-innerWidth/2)>14) o.push("récap : verre décentré de "+Math.round((g.left+g.right)/2-innerWidth/2));
      const k=RW.slides.findIndex(s=>/rw-chips/.test(s.h)); rwShow(k); await W(1700); const C=[...document.querySelectorAll(".rw-chips span")].map(e=>e.getBoundingClientRect()); if(C.some((a,i)=>C.some((b,j)=>j>i&&a.left<b.right+3&&b.left<a.right+3&&a.top<b.bottom+3&&b.top<a.bottom+3))) o.push("récap : familles collées"); rwClose(); return o; });
    eq(D,[],w+" : verre posé sur son disque");
    await p.close(); }));
  return "fond blanc ou noir pur, gris neutres et une seule police sur "+(5+labo.length+autres.length+reste.length)+" écrans et dans les deux thèmes, sans halo ni dégradé, accueil à la couleur du verre, bouton principal jaune, barre d’état assortie.";
});
