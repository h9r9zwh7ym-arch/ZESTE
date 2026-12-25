// 2.0 — Restaurer une sauvegarde, avec un vrai fichier : ce qui est annoncé est ce qu'on retrouve, thème et taille du texte s'appliquent aussitôt,
// un échec ne change rien. Et le tout premier écran : rien de faux, rien de coupé, et la sauvegarde à portée de main.
const fs=require('fs'), os=require('os'), path=require('path'); let k=0;
require('../page.js')("Restaurer", async({page,ok,eq,b})=>{
  const net=t=>(t||"").replace(/[\s\u00a0\u202f]+/g," ").trim(), D=fs.mkdtempSync(path.join(os.tmpdir(),"zeste-rest-"));
  // ouvre le sélecteur de fichier, donne la sauvegarde, rend le texte de la question ; puis « Restaurer »
  const donne=async(p,d,ouvrir)=>{ const f=path.join(D,`s${k++}.json`); fs.writeFileSync(f,JSON.stringify(d)); const [c]=await Promise.all([p.waitForEvent("filechooser"),ouvrir()]); await c.setFiles(f); await p.waitForSelector('.sheet [data-a="cfok"]'); return net(await p.evaluate(()=>SHEETS[SHEETS.length-1].el.textContent)); };
  const oui=async p=>{ await p.click('.sheet [data-a="cfok"]'); await p.waitForTimeout(650); };
  const sousTitre=p=>p.evaluate(()=>{ switchTab("bar"); return document.querySelector("#v-bar .fb-h p").textContent; }).then(net);
  const vieille={v:1,t:1,quizSkip:1,stock:{gin:3,campari:4,vermouth_rouge:2,cognac:0,tonic:1,menthe:1,orange:1},ratings:{negroni:5},hist:[{id:"negroni",t:1700000000000}],settings:{theme:"dark",txt:"1.3",fx:{splash:false}}};
  const neuve={v:1,t:1,quizSkip:1,stock:{gin:4,campari:4,cognac:0,tonic:1},bottles:[["gin",700],["gin",350],["gin",0],["campari",700],["cognac",0]].map(([id,q],i)=>({u:"b"+i,id,n:"",v:700,q,o:0,b:1,l:0,p:0})),ratings:{},hist:[],settings:{theme:"light",fx:{splash:false}}};

  // --- ce qui est annoncé est ce que le Bar montre, avec une sauvegarde de la 1.86 comme de la 2.0 ---
  const p=await page({stock:{vodka:4},settings:{theme:"light"}});
  const t1=await donne(p,vieille,()=>p.evaluate(()=>importData())); ok(/3 bouteilles, 1 note et 1 cocktail préparé/.test(t1),"sauvegarde de la 1.86 annoncée : "+t1); await oui(p); eq(await sousTitre(p),"avec tes 3 bouteilles","le Bar après la restauration");
  // --- le thème et la taille du texte de la sauvegarde, sans relancer l'app ---
  eq(await p.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.classList.contains("txt-big"),getComputedStyle(document.getElementById("v-bar")).backgroundColor]),["dark",true,"rgb(0, 0, 0)"],"thème et taille du texte après la restauration");
  const t2=await donne(p,neuve,()=>p.evaluate(()=>importData())); ok(/3 bouteilles, 0 note/.test(t2),"sauvegarde de la 2.0 annoncée : "+t2); await oui(p); eq(await sousTitre(p),"avec tes 3 bouteilles","le Bar après la deuxième restauration");
  eq(await p.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.classList.contains("txt-big")]),["light",false],"retour au clair et au texte normal");

  // --- une restauration qui échoue ne change rien ---
  await donne(p,vieille,()=>p.evaluate(()=>importData())); await p.evaluate(()=>{ window._br=buildRecipes; let n=0; buildRecipes=function(){ if(!n++) throw new Error("essai"); return _br.apply(this,arguments); }; }); await oui(p);
  eq(await p.evaluate(()=>[S.bottles.filter(b=>b.q>0).length,Object.keys(S.ratings).length,S.settings.theme,/n’ont pas été modifiées/.test(document.getElementById("toast").textContent)]),[3,0,"light",true],"après une restauration ratée");

  // --- le premier écran : un nombre vrai (les créations à tester n'y sont pas), et la sauvegarde ---
  // sur un petit iPhone ou couché, rien ne dépasse par le haut (ce serait impossible à atteindre), et tout tient dès 553 px de haut
  for(const [w,h] of [[393,659],[375,553],[844,390],[320,454]]){ const q=await page({quizSkip:0},{w,h}); await q.waitForSelector("#overlay.open .qz-intro"); await q.waitForTimeout(900);
    const [haut,bas]=await q.evaluate(()=>{ const c=document.querySelector(".qz-intro"), B=c.getBoundingClientRect(), R=[...c.children].map(x=>x.getBoundingClientRect()).filter(r=>r.height); return [Math.round(Math.min(...R.map(r=>r.top))-B.top),Math.round(B.bottom-Math.max(...R.map(r=>r.bottom)))]; });
    ok(haut>=0,`${w}×${h} : le premier écran est coupé de ${-haut} px en haut`); if(h>=553) ok(bas>=0,`${w}×${h} : le premier écran est coupé de ${-bas} px en bas`); await q.close(); }
  for(const [w,h] of [[393,659],[320,454]]){ const q=await page({quizSkip:0},{w,h}); await q.waitForSelector("#overlay.open .qz-intro");
    const I=await q.evaluate(()=>{ const v=RECS.filter(r=>!r.cr&&!r.mine).length, m=/Plus de (\d+) cocktails/.exec(document.getElementById("overlay").textContent.replace(/\s/g," ")), B=[...document.querySelectorAll("#overlay button")].map(b=>b.getBoundingClientRect()); return {v,n:m?+m[1]:-1,hors:B.filter(r=>r.left<0||r.right>innerWidth||r.width<44||r.height<44).length}; });
    ok(I.n<=I.v&&I.n>I.v-11,`${w} px : « Plus de ${I.n} cocktails » vérifiés, pour ${I.v}`); eq(I.hors,0,w+" px : boutons du premier écran coupés ou trop petits");
    await donne(q,vieille,()=>q.click('#overlay [data-a="qzrest"]')); await oui(q); eq(await q.evaluate(()=>[document.getElementById("overlay").classList.contains("open"),S.bottles.filter(b=>b.q>0).length]),[false,3],w+" px : sauvegarde restaurée depuis le premier écran"); await q.close(); }

  // --- l'affiche de bienvenue se lit en entier, même sur un petit écran ---
  for(const [w,h] of [[393,659],[375,553],[320,454],[390,844]]){ const q=await page({},{w,h}); await q.waitForSelector("#v-today .ac-p"); await q.waitForTimeout(450);
    eq(await q.evaluate(()=>[...document.querySelectorAll("#v-today .ac-p p")].filter(x=>x.scrollHeight>x.clientHeight+1).map(x=>x.textContent)),[],`${w}×${h} : bienvenue coupée`); ok(/déjà compté/.test(await q.evaluate(()=>document.querySelector("#v-today .ac-p").textContent)),"les produits déjà comptés ne sont plus annoncés"); await q.close(); }
  fs.rmSync(D,{recursive:true,force:true});
  return "bouteilles annoncées et retrouvées (1.86 et 2.0), thème et texte appliqués aussitôt, échec sans effet, premier écran juste et lisible avec « J’ai une sauvegarde ».";
});
