// 2.0 : le reste de l'app, en attendant d'être refait. Partout le fond blanc ou noir du Bar, ses gris et sa police : plus de crème,
// de vert ni de lettres à empattement. Couleurs permises : le jaune des boutons, les états (rouge, orange, vert), les boissons.
// Aucune lumière dessinée : ni halo derrière un verre, ni dégradé, ni flou. Les verres et les bouteilles du Bar servent partout,
// posés sur la couleur de la boisson ; le bouton principal est jaune, les interrupteurs noir ou blanc.
const {etats,autres,depart,pose}=require('../etats.js');
const PALETTE=()=>{ const P=s=>{ const m=String(s).match(/(rgba?|color)\((?:srgb )?([^)]+)\)/); if(!m) return [0,0,0,0]; const v=m[2].split(/[ ,/]+/).filter(Boolean).map(Number), k=m[1]==="color"?255:1; return [v[0]*k,v[1]*k,v[2]*k,v.length>3?v[3]:1]; };
  const etat=["--zest","--fb-jaune","--red","--orange","--green","--fb-alerte"].map(k=>{ const d=document.createElement("i"); d.style.color=getComputedStyle(document.documentElement).getPropertyValue(k); document.body.appendChild(d); const c=P(getComputedStyle(d).color); d.remove(); return c; }).filter(Boolean);
  const teinte=c=>{ const [r,g,b]=c, M=Math.max(r,g,b), m=Math.min(r,g,b); return M-m<=10||c[3]<.03? null : ((M===r?(g-b)/(M-m):M===g?2+(b-r)/(M-m):4+(r-g)/(M-m))*60+360)%360; };
  // un état se reconnaît à sa teinte ET à une couleur franche : un crème a la teinte du jaune, il ne passe pas pour autant
  const permis=c=>{ const h=teinte(c); return h==null||Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])>=80&&etat.some(e=>{ const x=teinte(e); return x!=null&&Math.min(Math.abs(h-x),360-Math.abs(h-x))<=9; }); };
  const boisson=".fnd,.clink,.wave-sweep,svg,canvas", bad=new Set(), police=new Set(), lueur=new Set(), bouton=new Set();
  document.querySelectorAll("body *").forEach(e=>{ if(e.closest(boisson)||e.matches("script,style,br")) return; const r=e.getBoundingClientRect(); if(!r.width||!r.height) return; const s=getComputedStyle(e); if(s.visibility==="hidden"||s.display==="none") return;
    const nom=e.tagName.toLowerCase()+"."+String(e.className).split(" ").slice(0,2).join("."), txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    if(txt&&!/^"?ZesteUI/.test(s.fontFamily)) police.add(nom+" "+s.fontFamily.split(",")[0]);
    if(txt&&!permis(P(s.color))) bad.add(nom+" texte "+s.color);
    if(e.style.background||e.style.backgroundColor) return;   // couleur d'une boisson, posée au cas par cas
    if(!permis(P(s.backgroundColor))) bad.add(nom+" fond "+s.backgroundColor);
    (s.backgroundImage.match(/(?:rgba?|color)\([^)]+\)/g)||[]).forEach(c=>{ if(!permis(P(c))) bad.add(nom+" dégradé "+c); });
    (s.boxShadow.match(/(?:rgba?|color)\([^)]+\)/g)||[]).forEach(c=>{ if(!permis(P(c))) bad.add(nom+" ombre "+c); }); });
  // lumière dessinée : dégradé ou flou, y compris sur ::before et ::after
  document.querySelectorAll("body *").forEach(e=>{ if(e.closest("svg,canvas")||e.matches("script,style")) return; const r=e.getBoundingClientRect(); if(!r.width||!r.height) return; const nom=e.tagName.toLowerCase()+"."+String(e.className).split(" ").slice(0,2).join(".");
    [null,"::before","::after"].forEach(q=>{ const s=getComputedStyle(e,q); if(s.display==="none"||s.visibility==="hidden"||s.opacity==="0"||q&&/^(none|normal)$/.test(s.content)) return; if(/gradient\(/.test(s.backgroundImage)) lueur.add(nom+(q||"")+" dégradé"); if(/blur\(/.test(s.filter+s.backdropFilter)) lueur.add(nom+(q||"")+" flou"); });
    if(e.matches(".btn:not(.sec):not(.gray):not(.danger):not(.danger-fill):not(:disabled)")){ const s=getComputedStyle(e); if(s.backgroundColor!=="rgb(255, 214, 58)"||s.color!=="rgb(0, 0, 0)") bouton.add("« "+e.textContent.trim().slice(0,24)+" » "+s.color+" sur "+s.backgroundColor); } });
  document.querySelectorAll("svg.gv,svg.bt").forEach(e=>{ if(/drop-shadow/.test(getComputedStyle(e).filter)) lueur.add(e.parentElement.className+" ombre portée"); });
  // le dessin d'avant (contour gris, 64 × 80 et 24 × 40) ne reste qu'au Labo, où le verre se remplit
  const vieux=[...document.querySelectorAll('svg[viewBox="0 0 64 80"],svg[viewBox="0 0 24 40"]')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&r.height&&!e.closest(".lab-glass,.lg,.mini-glass,.sv-g"); }).map(e=>e.parentElement.className||e.parentElement.tagName);
  return {bad:[...bad],lueur:[...lueur],bouton:[...bouton],vieux:[...new Set(vieux)],police:[...police],page:getComputedStyle(document.body).backgroundColor,feuille:SHEETS.length?getComputedStyle(SHEETS[SHEETS.length-1].el).backgroundColor:"",plein:document.getElementById("overlay").classList.contains("open")?getComputedStyle(document.getElementById("overlay")).backgroundColor:""}; };
require('../page.js')("Reste de l'app", async({page,ok,eq})=>{
  const seme=o=>Object.assign({},depart,o,{settings:Object.assign({},depart.settings,(o||{}).settings)});
  // 1) couleurs et police, dans les deux thèmes ; les écrans sont répartis en trois pages (« trophées » repart de zéro)
  const K=autres.findIndex(x=>x[0]==="trophées");
  await Promise.all(["light","dark"].flatMap(theme=>[etats.slice(0,5),autres.slice(0,K),autres.slice(K)].map(async L=>{ const p=await page(seme(),{colorScheme:theme}), pur=theme==="light"?"rgb(255, 255, 255)":"rgb(0, 0, 0)";
    for(const [nom,f] of L){ await p.evaluate(f); await pose(p); const r=await p.evaluate(PALETTE); const w=`${theme==="light"?"clair":"sombre"}, ${nom}`;
      eq([r.page,r.feuille||pur,r.plein||pur],[pur,pur,pur],w+" : fond"); if(r.bad.length) ok(false,`${w} : couleurs hors palette : ${r.bad.slice(0,6).join(" ; ")}`); if(r.police.length) ok(false,`${w} : autre police : ${r.police.slice(0,6).join(" ; ")}`);
      if(r.lueur.length) ok(false,`${w} : lumière dessinée : ${r.lueur.slice(0,6).join(" ; ")}`); if(r.bouton.length) ok(false,`${w} : bouton principal pas jaune : ${r.bouton.slice(0,4).join(" ; ")}`); if(r.vieux.length) ok(false,`${w} : ancien dessin : ${r.vieux.slice(0,6).join(" ; ")}`); }
    await p.close(); })));
  // 2) la barre d'état de l'iPhone suit le thème affiché, même quand on l'impose dans les réglages
  await Promise.all([["light","auto","#FFFFFF"],["dark","auto","#000000"],["dark","light","#FFFFFF"],["light","dark","#000000"]].map(async([sys,choix,att])=>{ const p=await page(seme({settings:{theme:choix}}),{colorScheme:sys});
    eq(await p.evaluate(()=>[...document.querySelectorAll('meta[name="theme-color"]')].filter(m=>!m.media||matchMedia(m.media).matches).map(m=>m.content.toUpperCase())),[att],`barre d’état, iPhone ${sys}, réglage ${choix}`); await p.close(); }));
  // 3) l'accueil prend la couleur de la boisson ; interrupteurs, fête et carte du monde restent lisibles et neutres
  await Promise.all(["light","dark"].map(async theme=>{ const p=await page(seme(),{colorScheme:theme}), w=theme==="light"?"clair":"sombre", k=theme==="light"?["l","pl"]:["d","pd"];
    const RGB=`(h=>{ const n=parseInt(h.slice(1),16); return "rgb("+[n>>16&255,n>>8&255,n&255].join(", ")+")"; })`;
    eq(await p.evaluate(([k,RGB])=>{ const f=eval(RGB), H=document.querySelector("#v-today .hero"), r=RMAP[H.querySelector('[data-a="rec"]').dataset.id]; return getComputedStyle(H).backgroundColor===f(fondDe(recFond(r))[k[0]]); },[k,RGB]),true,w+" : le cocktail du soir est posé sur sa couleur");
    eq(await p.evaluate(([k,RGB])=>{ const f=eval(RGB); return [...document.querySelectorAll("#v-today .tile")].filter(t=>getComputedStyle(t).backgroundColor!==f(fondDe(recFond(RMAP[t.dataset.id]))[k[1]])).map(t=>t.dataset.id); },[k,RGB]),[],w+" : tuiles de l’accueil pas à la couleur de leur cocktail");
    const L=`(c=>{ const f=x=>{ x/=255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }, v=c.match(/[\\d.]+/g).map(Number); return .2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2]); })`;
    const R=await p.evaluate(L=>{ const l=eval(L), c=(a,b)=>{ const x=l(a), y=l(b); return Math.round((Math.max(x,y)+.05)/(Math.min(x,y)+.05)*10)/10; }, S=(e,q)=>getComputedStyle(e,q);
      occActive=()=>[{o:OCCASIONS.find(o=>o.id==="noel"),days:1}]; dirty.today=1; renderView("today"); const O=document.querySelector("#v-today .occ .rw-play"), fete=c(S(O.querySelector("svg")).color,S(O).backgroundColor);
      fxSheet(); const on=document.querySelector("#sheets .switch.on"), off=document.querySelector("#sheets .switch:not(.on)"), inter=[S(on).backgroundColor,c(S(on,"::after").backgroundColor,S(on).backgroundColor),c(S(on).backgroundColor,S(on.closest(".group")).backgroundColor)]; return {fete,inter}; },L);
    ok(R.fete>=3,`${w} : chevron de la fête, contraste ${R.fete}`); eq(R.inter[0],theme==="light"?"rgb(0, 0, 0)":"rgb(255, 255, 255)",w+" : interrupteur allumé"); ok(R.inter[1]>=3&&R.inter[2]>=3,`${w} : interrupteur, contrastes ${R.inter.slice(1)}`);
    eq(await p.evaluate(()=>{ closeAll(); switchTab("cocktails"); ACT.cmode2({v:"world"}); const n=c=>{ const v=c.match(/[\d.]+/g).map(Number).slice(0,3).map(x=>/^color/.test(c)?x*255:x); return Math.max(...v)-Math.min(...v)<=6; }; return [...document.querySelectorAll("#worldsvg .sea,#worldsvg .land")].filter(e=>!n(getComputedStyle(e).fill)).map(e=>e.getAttribute("class")+" "+getComputedStyle(e).fill).slice(0,3); }),[],w+" : carte du monde teintée");
    await p.close(); }));
  return "fond blanc ou noir pur, gris neutres et une seule police sur "+(5+autres.length)+" écrans et dans les deux thèmes, sans halo ni dégradé, accueil à la couleur du verre, bouton principal jaune, barre d’état assortie.";
});
