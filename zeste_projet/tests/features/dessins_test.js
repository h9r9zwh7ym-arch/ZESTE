// 2.0 : les dessins de la façade. Une bouteille reconnaissable par alcool, un verre par recette, des fonds lisibles, les variantes et les marques.
require('../page.js')("Dessins",async({page,ok,eq})=>{
  const p=await page({});
  const r=await p.evaluate(()=>{ const sans=s=>s.replace(/id="[^"]+"|url\(#[^)]+\)/g,""), out={sansHabit:[],vides:[],casses:[],jumeaux:[],verres:[]};
    const vus={}; Object.keys(ING).forEach(id=>{ const s=dsSVG(id,.5); if(!/<svg/.test(s)) out.vides.push(id); if(/NaN|undefined/.test(s)) out.casses.push(id);
      if(tracked(id)){ if(!BT_HABIT[id]) out.sansHabit.push(id); const k=sans(s); if(vus[k]) out.jumeaux.push(vus[k]+"="+id); vus[k]=id; } });
    RECS.forEach(r=>{ const s=gvSVG(r); if(!/<svg/.test(s)||/NaN|undefined/.test(s)||!GV_FORMES[r.g]) out.verres.push(r.id); }); return out; });
  eq(r,{sansHabit:[],vides:[],casses:[],jumeaux:[],verres:[]},"chaque ingrédient a son dessin, chaque recette son verre");
  // identifiants uniques et dégradés communs présents
  eq(await p.evaluate(()=>{ const s=["gin","gin","campari"].map(i=>btSVG(i,.5)).join("")+gvSVG(RMAP.negroni)+gvSVG(RMAP.negroni), ids=[...s.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    const d=document.createElement("div"); d.innerHTML=s; const refs=[...new Set([...s.matchAll(/url\(#([^)]+)\)/g)].map(m=>m[1]))]; return [ids.length===new Set(ids).size, refs.filter(x=>!ids.includes(x)&&!document.getElementById(x))]; }),[true,[]],"identifiants SVG uniques, dégradés trouvés");
  // le niveau descend à l'écran quand la bouteille se vide
  eq(await p.evaluate(()=>{ const y=l=>+btSVG("gin",l).match(/translateY\(([\d.]+)px/)[1]; return [0,.25,.5,.75,1].map(y).every((v,i,a)=>!i||v<a[i-1]); }),true,"le liquide suit le niveau");
  // deux bouteilles du même alcool se distinguent, qu'on connaisse la marque ou non
  eq(await p.evaluate(()=>{ const s=n=>btSVG("gin",.5,{n}).replace(/id="[^"]+"|url\(#[^)]+\)/g,""); return new Set(["","Hendrick’s","Bombay Sapphire","Gin de Mamie","Gin du coin"].map(s)).size; }),5,"cinq gins, cinq dessins");
  // fonds : texte noir en clair, blanc en sombre, au moins 4,5:1
  eq(await p.evaluate(()=>{ const c=document.createElement("canvas").getContext("2d"), rgb=x=>{ c.fillStyle="#000"; c.fillStyle=x; c.fillRect(0,0,1,1); return [...c.getImageData(0,0,1,1).data]; };
    const L=x=>{ const [r,g,b]=rgb(x).map(v=>{ v/=255; return v<=.03928?v/12.92:((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; }, bad=[];
    [...new Set(RECS.map(r=>r.col).concat(Object.keys(BT_HABIT).map(i=>BT_HABIT[i].liq)))].forEach(h=>{ const f=fondDe(h); ["l","pl"].forEach(k=>{ if((L(f[k])+.05)/.05<4.5) bad.push(h+k); }); ["d","pd"].forEach(k=>{ if(1.05/(L(f[k])+.05)<4.5) bad.push(h+k); }); }); return bad; }),[],"texte lisible sur tous les fonds");
  // ni bleu clair ni bleu marine quand la boisson est claire : les fonds neutres sont gris
  eq(await p.evaluate(()=>["rgba(228,237,243,.66)","#E6EEF2","#EEF3F2"].map(h=>Object.values(fondDe(h)).every(x=>{ const n=parseInt(x.slice(1),16), v=[n>>16&255,n>>8&255,n&255]; return Math.max(...v)-Math.min(...v)<=5; }))),[true,true,true],"boisson claire, fond gris neutre");
  // variantes : une seule marche, vers une vraie recette
  eq(await p.evaluate(()=>Object.keys(FICHE_DE).filter(v=>{ const t=FICHE_DE[v]; return !RMAP[v]||!RMAP[t]||RMAP[t].cr||FICHE_DE[t]||v===t; })),[],"variantes bien rattachées");
  eq(await p.evaluate(()=>[ficheDe("old_pal"),ficheDe("negroni"),ficheDe("tommys")]),["boulevardier","negroni","margarita"],"cocktail de tête");
  // marques : type connu et suivi, pas de doublon
  eq(await p.evaluate(()=>{ const n=new Set(), bad=[]; MARQUES.forEach(m=>{ if(!ING[m.id]||!tracked(m.id)) bad.push(m.n+" → "+m.id); const k=norm(m.n); if(n.has(k)) bad.push("doublon "+m.n); if(k===norm(caveType(m.id))) bad.push("déjà le nom de l’alcool : "+m.n); n.add(k); if(m.h&&!BT_FORMES[m.h.sh||BT_HABIT[m.id].sh]) bad.push("forme "+m.n); }); return bad; }),[],"marques valides");
  ok(await p.evaluate(()=>MARQUES.length>=120),"liste de marques trop courte");
  // bouteilles demandées par le propriétaire : alcool, degré relevé à la source (vide = sources en désaccord), contenance quand ce n'est pas 70 cl
  eq(await p.evaluate(()=>["Larusée Gintiane","Larusée Paris IX","Larusée Bali","Larusée Oslo","Larusée La Suisse","Larusée DuPeyrou","Caol Ila 12 ans","Caol Ila Moch","Talisker 10 ans","Talisker Storm","Lagavulin 16 ans","Lagavulin 8 ans","Bacardi Carta Blanca","Bacardi Reserva Ocho","Bacardi Spiced","Havana Club 3 ans","Havana Club 7 ans","Havana Club Cuban Spiced","Gordon’s London Dry","Gordon’s Pink","Gordon’s Sloe Gin","Bombay Sapphire","Bombay Bramble","Bombay Sapphire Premier Cru"].map(n=>{ const m=marqueDe(n); return m?[m.id,m.a||"",m.v||""].join(" ").trim():n+" manque"; })),
    ["gin 41 500","gin 40 500","gin 40 500","gin 40 500","gin 40 500","gin 40 500","islay 43","islay 43","islay 45.8","islay 45.8","islay 43","islay 48","rhum_blanc 37.5","rhum_ambre 40","rhum_epice 35","rhum_blanc","rhum_ambre 40","rhum_epice 35","gin 37.5","gin_rose 37.5","sloe_gin 26","gin 40","gin_rose 37.5","gin 47"],"bouteilles demandées");
  eq(await p.evaluate(()=>[GOUTS.length,MARQUES.filter(m=>m.g&&(m.g.length>3||m.g.some(g=>!GOUTS.some(x=>x[0]===g)))).map(m=>m.n),MARQUES.filter(m=>m.a!=null&&!(m.a>=0&&m.a<=96)).map(m=>m.n)]),[8,[],[]],"goûts dans la courte liste, trois au plus ; degrés plausibles");
  // chaque flacon d'une même maison se distingue, et un nom proche (« Talisker 57° North ») garde le dessin de la maison sans prendre son degré
  eq(await p.evaluate(()=>["Larusée ","Talisker","Caol Ila","Lagavulin","Bacardi","Havana Club","Gordon’s","Bombay"].filter(k=>{ const l=MARQUES.filter(m=>m.n.startsWith(k)), d=new Set(l.map(m=>btSVG(m.id,.6,{n:m.n}).replace(/bt\d+/g,""))); return l.length<2||d.size!==l.length; })),[],"flacons d’une même maison distincts");
  eq(await p.evaluate(()=>[btSVG("islay",.6,{n:"Talisker 57° North"}).replace(/bt\d+/g,"")===btSVG("islay",.6,{n:"Talisker 10 ans"}).replace(/bt\d+/g,""),marqueDe("Talisker 57° North")]),[true,null],"nom proche : dessin de la maison, aucun degré inventé");
  // police : chargée, et les signes du français viennent bien d'elle (sinon la largeur changerait avec la police de secours)
  eq(await p.evaluate(async()=>{ await Promise.all([document.fonts.load('600 40px ZesteUI'),document.fonts.load('400 40px ZesteUI')]); const c=document.createElement("canvas").getContext("2d"), w=(f,t)=>{ c.font=f; return c.measureText(t).width; };
    return [document.fonts.check('600 40px ZesteUI'),[..."œŒ’‘“”«»€‰−½¼¾×…–—·•°éèêëàâùûüîïôöçÉÈÀÂÎÔÇœæ"].filter(ch=>w('600 40px ZesteUI,monospace',ch)!==w('600 40px ZesteUI,serif',ch))]; }),[true,[]],"police et signes du français");
  await p.close();
  return "un dessin par ingrédient et par marque, un verre par recette, texte lisible sur tous les fonds, variantes et marques vérifiées, police complète.";
});
