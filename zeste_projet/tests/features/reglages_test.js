// 2.4 : les réglages tiennent sur une page. On touche une ligne, ses choix s'ouvrent en dessous ; une seule ligne ouverte à la fois.
// Chaque choix s'enregistre et se voit. Plus de pastilles d'icônes, de cartes grises, ni de feuilles empilées.
require('../page.js')("Réglages",async({page,ok,eq:egal})=>{ const nu=x=>JSON.parse(JSON.stringify(x??null).replace(/[\u00a0\u202f]/g," ")), eq=(a,x,m)=>egal(nu(a),nu(x),m);
  const S='.sheet:last-of-type ', G=g=>S+`[data-a="setgroup"][data-g="${g}"]`, P=(a,v)=>S+`[data-a="${a}"][data-v="${v}"]`;
  const ouvre=async(seed,o)=>{ const p=await page(Object.assign({stock:{gin:4}},seed),o); await p.evaluate(()=>settingsSheet()); await p.waitForTimeout(500); return p; };
  const parts=[
  async()=>{ const p=await ouvre({settings:{name:"<b>Yo</b>",weightKg:72,sex:"h"}});
    eq(await p.evaluate(()=>{ const s=SHEETS[0].el; return [s.querySelector("#uname").value,s.querySelector("#bac-w-set").value,s.querySelector('[data-a="setsex"][data-v="h"]').getAttribute("aria-pressed"),s.querySelectorAll(".set-ic,.group,.card,.seg,.gh").length]; }),["<b>Yo</b>","72","true",0],"toi sur place, sans l'ancien style");
    eq(await p.evaluate(()=>[...SHEETS[0].el.querySelectorAll('.rg-l>b,.rg-l b:first-child')].map(b=>b.textContent)),["Apparence","Sons et animations","Suggestions","Bar et recettes","Sauvegarde","Faire le quiz de goût","À propos"],"les lignes");
    eq(await p.evaluate(()=>[...SHEETS[0].el.querySelectorAll(".pe-b,.rg-s")].filter(e=>e.checkVisibility({visibilityProperty:true})).length),2,"rien d'ouvert au départ : seuls Homme et Femme");
    // une seule ouverte à la fois, sur place
    await p.click(G("look")); await p.waitForTimeout(450); await p.click(P("settheme","dark")); await p.waitForTimeout(150);
    eq(await p.evaluate(()=>[S.settings.theme,document.documentElement.dataset.theme,SHEETS.length,document.querySelector('[data-g="look"] i').textContent,document.querySelector('[data-a="settheme"][data-v="dark"]').getAttribute("aria-pressed")]),["dark","dark",1,"Sombre","true"],"thème");
    await p.click(P("settxt","1.15")); eq(await p.evaluate(()=>S.settings.txt),"1.15","taille du texte"); await p.click(P("settxt","auto")); await p.click(S+'[data-a="setwarm"]'); eq(await p.evaluate(()=>S.settings.warm),true,"ambiance"); await p.click(S+'[data-a="setwarm"]');
    await p.click(G("snd")); await p.waitForTimeout(450);
    eq(await p.evaluate(()=>[...document.querySelectorAll('[data-a="setgroup"]')].map(b=>b.getAttribute("aria-expanded"))),["false","true","false","false","false"],"une seule ouverte");
    ok(await p.evaluate(()=>!document.querySelector('[data-a="settheme"]').checkVisibility({visibilityProperty:true})),"les choix d'une ligne fermée restent atteignables");
    // sons : un seul choix au lieu d'un interrupteur, d'un volume et d'un exemple
    await p.click(P("sndvol","0")); eq(await p.evaluate(()=>[S.settings.sound,document.querySelector('[data-g="snd"] i').textContent]),[false,"Sans son, animations complètes"],"sons coupés");
    await p.click(P("sndvol","1")); eq(await p.evaluate(()=>[S.settings.sound!==false,S.settings.vol,document.querySelectorAll('[data-a="sndvol"][aria-pressed="true"]').length]),[true,1,1],"sons forts");
    // animations : l'ouverture se règle à part et ne fausse plus le niveau
    eq(await p.evaluate(()=>[FX("splash"),fxPreset(),document.querySelector('[data-a="setfxp"][data-v="complet"]').getAttribute("aria-pressed")]),[false,"complet","true"],"niveau reconnu même sans l'animation d'ouverture");
    await p.click(P("setfxp","standard")); eq(await p.evaluate(()=>[FX("splash"),FX("clink"),FX("confetti"),fxPreset()]),[false,false,true,"standard"],"standard garde l'ouverture coupée");
    await p.click(S+'[data-a="setfx"][data-k="splash"]'); eq(await p.evaluate(()=>[FX("splash"),fxPreset()]),[true,"standard"],"ouverture remise");
    await p.click(P("setfxp","reduit")); eq(await p.evaluate(()=>[FX_LIST.filter(x=>FX(x)).length,fxPreset()]),[0,"reduit"],"réduites : aucune"); await p.close(); },
  async()=>{ const p=await ouvre({});
    await p.click(G("reco")); await p.waitForTimeout(450); await p.click(P("setexplore","2")); eq(await p.evaluate(()=>[S.settings.explore,document.querySelector('[data-g="reco"] i').textContent]),[2,"Aventurier"],"style");
    await p.click(P("setmoment","soir")); eq(await p.evaluate(()=>[S.settings.moment,SHEETS.length,document.querySelector('[data-a="setmoment"][data-v="soir"]').getAttribute("aria-pressed")]),["soir",1,"true"],"moment, sans autre feuille");
    await p.click(S+'[data-a="setctx"]'); eq(await p.evaluate(()=>[S.settings.ctx,document.querySelectorAll('[data-a="setmoment"]').length]),[false,0],"le moment n'est proposé que s'il compte"); await p.click(S+'[data-a="setctx"]');
    for(const [a,k,v] of [["setna","na",true],["setremind","remind",false],["setuntested","untested",true]]){ await p.click(S+`[data-a="${a}"]`); eq(await p.evaluate(([a,k])=>[S.settings[k],document.querySelector(`.sheet [data-a="${a}"]`).getAttribute("aria-checked")],[a,k]),[v,String(v)],a); }
    await p.evaluate(()=>{ S.skips={negroni:{n:2,t:1}}; }); await p.click(S+'[data-a="resetlearn"]'); eq(await p.evaluate(()=>S.skips),undefined,"apprentissage"); await p.click("#toast .tbtn"); eq(await p.evaluate(()=>S.skips.negroni.n),2,"et son Annuler");
    await p.click(G("bar")); await p.waitForTimeout(450); await p.click(P("unit2","ml")); await p.click(P("setcur","EUR")); await p.click(P("setglasses","2")); await p.click(S+'[data-a="setwake"]'); await p.click(S+'[data-a="setideas"]');
    eq(await p.evaluate(()=>{ const s=S.settings; return [s.unit,s.cur,s.glasses,s.wake,s.ideas,document.querySelector('[data-g="bar"] i').textContent]; }),["ml","EUR",2,false,false,"Millilitres, 2 verres"],"bar et recettes");
    // les basiques : une pastille par ingrédient
    await p.click(S+'[data-a="basics"]'); await p.waitForTimeout(500); eq(await p.evaluate(()=>[SHEETS.length,SHEETS[1].el.querySelectorAll('[data-a="nobasic"]').length===BASICS.filter(i=>ING[i]&&!ING[i].al).length,document.querySelector('[data-id="citron"][data-a="nobasic"]').getAttribute("aria-pressed")]),[2,true,"true"],"toujours chez toi");
    await p.click(S+'[data-a="nobasic"][data-id="citron"]'); eq(await p.evaluate(()=>[has("citron"),document.querySelector('[data-id="citron"][data-a="nobasic"]').getAttribute("aria-pressed"),[...document.querySelectorAll(".rg-ba .re-x")].map(e=>e.textContent+" "+e.closest("button").dataset.id)]),[false,"false",["jamais citron"]],"citron coupé, et lui seul marqué"); await p.evaluate(()=>closeSheet()); await p.waitForTimeout(450);
    ok(await p.evaluate(()=>/^(\d+) sur \d+$/.test(document.querySelector('.sheet [data-a="basics"] i').textContent)&&!/^(\d+) sur \1$/.test(document.querySelector('.sheet [data-a="basics"] i').textContent)),"compte des basiques à jour");
    // ce qu'on tape n'est jamais effacé par un autre réglage
    await p.fill("#uname","Sam"); await p.evaluate(()=>{ document.getElementById("uname").dataset.t="1"; ACT.setremind(); }); eq(await p.evaluate(()=>[document.getElementById("uname").value,document.getElementById("uname").dataset.t]),["Sam","1"],"champ recréé pendant la frappe");
    await p.fill("#bac-w-set","68"); await p.press("#bac-w-set","Tab"); eq(await p.evaluate(()=>[S.settings.name,S.settings.weightKg]),["Sam",68],"prénom et poids enregistrés");
    await p.reload(); await p.waitForFunction(()=>window.__ZT); eq(await p.evaluate(()=>{ const s=S.settings; return [s.name,s.weightKg,s.unit,s.explore,s.glasses]; }),["Sam",68,"ml",2,2],"gardé au rechargement"); await p.close(); },
  // sauvegarde : tout au même endroit, et on demande avant d'effacer
  async()=>{ const p=await ouvre({ratings:{negroni:5,daiquiri:4,mojito:4,americano:3,gin_tonic:4}});
    ok(await p.evaluate(()=>{ const i=document.querySelector('[data-g="data"] i'); return i.textContent==="Jamais faite"&&i.classList.contains("due"); }),"sauvegarde jamais faite signalée");
    await p.click(G("data")); await p.waitForTimeout(700); const t=await p.evaluate(()=>document.querySelector('.rg-g[data-k="data"]').textContent);
    ok(/Faire une sauvegarde/.test(t)&&/Restaurer/.test(t)&&/ne quitte/.test(t)&&/Mo/.test(t)&&/Tout réinitialiser/.test(t)&&!/Vérification/.test(t),"sauvegarde : "+t);
    ok(await p.evaluate(()=>typeof ACT.storage==="undefined"&&typeof ACT.fxsheet==="undefined"&&typeof ACT.momentsheet==="undefined"),"feuilles en trop");
    await p.click(S+'[data-a="reset"]'); await p.waitForTimeout(500); eq(await p.evaluate(()=>[SHEETS.length,SHEETS[1].el.querySelector("h2").textContent,Object.keys(S.ratings).length]),[2,"Tout réinitialiser ?",5],"demande avant d'effacer");
    await p.click(S+'[data-a="closesheet"].fb-ac'); await p.waitForTimeout(500); eq(await p.evaluate(()=>[SHEETS.length,Object.keys(S.ratings).length]),[1,5],"Annuler garde tout");
    await p.click(S+'[data-a="reset"]'); await p.waitForTimeout(500); await p.click(S+'[data-a="cfok"]'); await p.waitForTimeout(900); eq(await p.evaluate(()=>[SHEETS.length,Object.keys(S.ratings).length]),[0,0],"Tout effacer"); await p.close(); },
  // à propos ; ouvrir une ligne directement ; animations réduites par l'iPhone
  async()=>{ const p=await page({ratings:{negroni:5,daiquiri:4,mojito:2}},{reducedMotion:"reduce"}); await p.evaluate(()=>ACT.setgroup({g:"snd"})); await p.waitForTimeout(500);
    eq(await p.evaluate(()=>[SHEETS.length,document.querySelector('[data-g="snd"]').getAttribute("aria-expanded"),/réduire les animations/.test(document.querySelector('.rg-g[data-k="snd"]').textContent)]),[1,"true",true],"ligne ouverte directement, demande de l'iPhone dite");
    await p.click(S+'[data-a="about"]'); await p.waitForTimeout(500);
    eq(await p.evaluate(()=>{ const s=SHEETS[1].el; return [[...s.querySelectorAll("h3")].map(e=>e.textContent),s.textContent.includes(APP_VERSION),s.textContent.includes(COPYRIGHT),/Appris grâce à/.test(s.textContent),s.querySelectorAll(".card,.group,.gh").length]; }),[["Comment Zeste te conseille","Ton alcoolémie","Tes données","Les recettes"],true,true,true,0],"à propos"); await p.close(); },
  // petits écrans, gros texte, paysage : rien ne déborde, tout se touche
  ...[[320,568,"auto","light"],[390,844,"1.3","dark"],[844,390,"auto","light"]].map(([w,h,txt,c])=>async()=>{ const p=await ouvre({settings:{txt}},{w,h,colorScheme:c});
    for(const g of ["look","snd","reco","bar","data"]){ await p.evaluate(g=>{ if(RG.o!==g) ACT.setgroup({g}); },g); await p.waitForTimeout(420);
      eq(await p.evaluate(()=>{ const s=SHEETS[0].el, B=s.querySelector(".sheet-body"), W=s.getBoundingClientRect(), bad=[]; if(B.scrollWidth>B.clientWidth+1) bad.push("déborde"); s.querySelectorAll("button,input").forEach(e=>{ if(!e.checkVisibility({visibilityProperty:true})) return; const r=e.getBoundingClientRect(); if(r.left<W.left-1||r.right>W.right+1) bad.push(e.textContent+" sort"); if(r.height<44||r.width<44) bad.push((e.textContent||e.id||e.getAttribute("aria-label"))+" "+Math.round(r.width)+"×"+Math.round(r.height)); }); return bad; }),[],`${w}×${h} ${txt} ${g}`); }
    await p.close(); })];
  await Promise.all(parts.map(f=>f())); return "une page, une ligne ouverte à la fois, chaque choix enregistré et visible, basiques en pastilles, sauvegarde et effacement protégés, À propos, 320 px, gros texte, paysage.";
});
