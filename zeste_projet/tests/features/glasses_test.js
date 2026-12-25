// 1.79 : quatre verres de plus (Nick & Nora, julep, hurricane, tiki). Formes déclarées et dessinées sans erreur ;
// recettes traditionnelles servies dedans (y compris après la reconstruction des recettes au démarrage) ; julep et
// tiki opaques, décor visible ; noms et contenances au Labo ; choisir chaque verre au Labo
// n'affiche jamais « Cet écran n'a pas pu s'afficher ».
const {chromium}=require('playwright'); const path=require('path');
const APP='file://'+path.join(__dirname,'../../dist/zeste.html');
(async()=>{ const b=await chromium.launch(); const fail=[]; const errs=[];
  const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{fx:{splash:false},hintSwipe:1},stock:{gin:1},mix:{items:[{id:"gin",q:45},{id:"citron",q:20},{id:"sirop_sucre",q:15}],m:"shake",gar:[]}})); });
  await p.goto(APP); await p.waitForTimeout(2000);
  const R=await p.evaluate(()=>{ const o=[], G=["nick","julep","hurricane","tiki"];
    G.forEach(g=>{ if(!GV_FORMES[g]) o.push(g+" : forme absente"); if(!GNAME[g]||!GLASSES[g]||!LCAP[g]||!LGLASS.some(x=>x[0]===g)) o.push(g+" : nom ou contenance absent"); });
    Object.entries(GLASS_FIX).forEach(([g,ids])=>ids.forEach(id=>{ if(!RMAP[id]) o.push(id+" inconnu"); else if(RMAP[id].g!==g) o.push(id+" servi en "+RMAP[id].g); }));
    buildRecipes(S.custom); if(RMAP.zombie.g!=="tiki") o.push("verre perdu après buildRecipes");
    // le métal et la céramique cachent la boisson, pas le décor
    ["mint_julep","zombie"].forEach(id=>{ const s=gvSVG(RMAP[id]); if(s.includes('class="liq"')) o.push(id+" : on voit la boisson à travers"); if(!s.includes("#3E9A4F")) o.push(id+" : menthe absente"); });
    ["martinez","hurricane"].forEach(id=>{ if(!gvSVG(RMAP[id]).includes('class="liq"')) o.push(id+" : boisson cachée à tort"); });
    return o; });
  fail.push(...R);
  // (2.0) ce qui flotte et ce qui coule se voit : la crème et la mousse dessus, le vin du New York Sour, la grenadine au fond, les trois étages du B-52
  const C=await p.evaluate(async()=>{ const out={}; for(const id of ["negroni","irish_coffee","whisky_sour","new_york_sour","tequila_sunrise","b52","queens_park"]){ const r=Object.assign({},RMAP[id],{ice:"none",gar:""}), v=GV_FORMES[r.g], bas=gvBas(v), c=document.createElement("canvas"); c.width=256; c.height=360; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,256,360);
      x.drawImage(await imImage(imVerre(r,[-32,0,64,90],256,360)),0,0); const px=y=>[...x.getImageData(128,Math.round(y*4),1,1).data].slice(0,3); out[id]=[v.y+2.4,v.y+7.5,(v.y+bas)/2,bas-2].map(px); } return out; });
  const lum=c=>.3*c[0]+.59*c[1]+.11*c[2], ecart=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i]))), dit=(c,m)=>{ if(!c) fail.push(m); };
  dit(ecart(C.negroni[0],C.negroni[2])<60,"Negroni en plusieurs couleurs : "+JSON.stringify(C.negroni)); dit(lum(C.irish_coffee[0])>200&&lum(C.irish_coffee[2])<110,"Irish coffee sans sa crème : "+JSON.stringify(C.irish_coffee));
  dit(lum(C.whisky_sour[0])>lum(C.whisky_sour[2])+25,"Whisky Sour sans sa mousse : "+JSON.stringify(C.whisky_sour)); dit(lum(C.new_york_sour[1])<90&&lum(C.new_york_sour[2])>110,"New York Sour sans son vin : "+JSON.stringify(C.new_york_sour));
  dit(C.tequila_sunrise[3][0]-C.tequila_sunrise[3][1]>90&&C.tequila_sunrise[2][1]>C.tequila_sunrise[3][1]+50,"Tequila Sunrise sans sa grenadine au fond : "+JSON.stringify(C.tequila_sunrise)); dit(ecart(C.b52[0],C.b52[2])>20&&lum(C.b52[3])<lum(C.b52[2])-60,"B-52 sans ses étages : "+JSON.stringify(C.b52));
  dit(lum(C.queens_park[0])<lum(C.queens_park[2])-40,"Queen’s Park Swizzle sans son Angostura : "+JSON.stringify(C.queens_park));
  await p.evaluate(()=>switchTab('labo')); await p.waitForTimeout(700);
  for(const g of ["nick","julep","hurricane","tiki"]){ await p.evaluate(g=>ACT.mixglass({v:g}),g); await p.waitForTimeout(350);
    const t=await p.evaluate(()=>({fail:/pas pu s’afficher/.test(document.querySelector('#v-labo').textContent), g:labGlass().g})); if(t.fail||t.g!==g) fail.push("Labo, verre "+g+" : "+JSON.stringify(t)); }
  if(errs.length) fail.push("erreurs : "+errs.join(" | "));
  console.log(fail.length? "Verres : "+fail.length+" échec(s)\n  "+fail.join("\n  ") : "Verres : Nick & Nora, julep, hurricane et tiki dessinés, 13 recettes servies dedans (gardées après reconstruction), julep et tiki opaques avec leur décor, choix et contenances au Labo sans erreur ; crème, mousse, vin, grenadine et étages du B-52 à leur place.");
  await b.close(); process.exit(fail.length?1:0); })();
