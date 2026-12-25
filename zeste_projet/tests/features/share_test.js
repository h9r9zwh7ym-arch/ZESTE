// (2.0) Images à partager : une affiche de 1080 × 1350 à plat sur la couleur du cocktail, comme sa fiche. Pour les 382 recettes, tout le
// texte tient dans les marges, rien ne se chevauche ni ne touche le verre, et toutes les doses y sont, dans l'unité choisie. Une création
// et une recette notée le disent ; l'image du Rewind suit le même dessin ; sans partage possible, elle s'affiche pour un appui long.
require('../page.js')("Images à partager",async({page,ok,eq})=>{
  const p=await page({settings:{unit:"cl"},stock:{gin:1},ratings:{negroni:4},custom:[{id:"c_9000",n:"Mon essai",fam:"sour",m:"shake",g:"coupe",col:"#E8D27A",ing:[{id:"gin",q:50},{id:"citron",q:25},{id:"sirop_sucre",q:15}]}],
    hist:Array.from({length:9},(_,k)=>({id:["negroni","daiquiri","hugo"][k%3],t:Date.now()-k*864e5-3600e3}))},{colorScheme:"dark"});
  // ce qui est vraiment dessiné : chaque texte avec sa boîte, et la boîte du verre
  await p.evaluate(()=>{ window.VU=[]; const P=CanvasRenderingContext2D.prototype, T=P.fillText, D=P.drawImage; P.fillText=function(t,x,y){ const m=this.measureText(t); VU.push({t:String(t).replace(/[\u00a0\u202f]/g," "),x:x-m.actualBoundingBoxLeft,y:y-m.actualBoundingBoxAscent,r:x+m.actualBoundingBoxRight,b:y+m.actualBoundingBoxDescent,f:this.font,c:this.fillStyle}); return T.apply(this,arguments); };
    P.drawImage=function(i,x,y,w,h){ if(this.canvas.width===1080) VU.push({verre:1,x,y,r:x+w,b:y+h}); return D.apply(this,arguments); };
    window.dessin=async f=>{ VU.length=0; const c=await f(); return VU.slice(); }; });
  // 1. toutes les recettes
  const T=await p.evaluate(async()=>{ const out=[], N=x=>String(x).replace(/[\u00a0\u202f]/g," "); let n=0, petit=99; for(const r of RECS){ n++; const V=await dessin(()=>imRecette(r)), g=V.find(v=>v.verre), t=V.filter(v=>!v.verre), dit=m=>out.length<12&&out.push(r.id+" : "+m);
      if(!g) dit("pas de verre"); if(V.some(v=>v.x<79||v.r>1001||v.y<60||v.b>1290)) dit("sort des marges "+JSON.stringify(V.find(v=>v.x<79||v.r>1001||v.y<60||v.b>1290)).slice(0,120));
      t.forEach((a,i)=>{ if(g&&a.r>g.x+2&&a.x<g.r&&a.b>g.y+2&&a.y<g.b) dit("« "+a.t+" » sur le verre"); t.slice(i+1).forEach(b=>{ if(a.r>b.x&&a.x<b.r&&a.b>b.y+1&&a.y<b.b-1) dit("« "+a.t+" » et « "+b.t+" » se touchent"); }); petit=Math.min(petit,parseFloat(a.f.match(/([\d.]+)px/)[1])); });
      const tout=t.map(v=>v.t).join(" "); r.ing.forEach(i=>{ if(!tout.includes(N(fmtQ(i)).replace(/ fruit$/,""))) dit("dose « "+N(fmtQ(i))+" » absente"); }); if(!r.n.split(/\s+/).every(m=>tout.includes(m))) dit("nom absent"); if(t.some(v=>!/ZesteUI/.test(v.f))) dit("police "+t.find(v=>!/ZesteUI/.test(v.f)).f); if(t.some(v=>/undefined|NaN|null/.test(v.t))) dit("valeur vide"); }
    return {n,petit,out}; });
  eq(T.out,[],"affiches des recettes"); ok(T.n>380,"recettes : "+T.n); ok(T.petit>=28,"texte trop petit pour un téléphone : "+T.petit+" px sur 1080");
  // 2. le fichier : bonne taille, fond à la couleur de la fiche (en clair, quel que soit le thème), texte noir
  const F=await p.evaluate(async()=>{ const V=await dessin(()=>imRecette(RMAP.negroni)), c=await imRecette(RMAP.negroni), x=c.getContext("2d");
    const h=(a,b)=>"#"+[...x.getImageData(a,b,1,1).data].slice(0,3).map(v=>v.toString(16).padStart(2,"0")).join(""); return {t:[c.width,c.height],coins:[h(4,4),h(1075,1345),h(4,1345)],fond:fondDe(recFond(RMAP.negroni)).l.toLowerCase(),noir:V.filter(v=>v.t).every(v=>v.c==="#000000"),type:(await new Promise(f=>c.toBlob(f,"image/png"))).type}; });
  eq([F.t,F.type,F.noir],[[1080,1350],"image/png",true],"fichier"); eq([...new Set(F.coins)],[F.fond],"fond à plat");
  // 3. ce que disent une création, une recette sans alcool, une recette notée, et l'unité choisie
  const dit=async id=>(await p.evaluate(async id=>(await dessin(()=>imRecette(RMAP[id]))).filter(v=>v.t).map(v=>v.t).join(" "),id));
  const M=await dit("c_9000"); ok(/Ma création/.test(M)&&/5 cl/.test(M)&&/Au shaker/i.test(M),"création : "+M); ok(/sans alcool/i.test(await dit("nojito")),"sans alcool"); const N=await dit("negroni"); ok(/Dans le verre, 23 % d’alcool/.test(N)&&/Zeste/.test(N)&&!/Ma création/.test(N),"Negroni : "+N);
  eq(await p.evaluate(async()=>{ const P=CanvasRenderingContext2D.prototype, F=P.fill; let n=[]; P.fill=function(){ n.push(this.globalAlpha); return F.apply(this,arguments); }; await imRecette(RMAP.negroni); const a=n.slice(); n=[]; await imRecette(RMAP.daiquiri); P.fill=F; return [a.filter(x=>x===1).length,a.length,n.length]; }),[4,5,0],"quatre étoiles sur cinq, rien si elle n’est pas notée");
  await p.evaluate(()=>{ S.settings.unit="ml"; }); ok(/30 ml/.test(await dit("negroni")),"unité ml"); await p.evaluate(()=>{ S.settings.unit="cl"; });
  // 4. la fiche mène à l'image ; sans partage ni enregistrement (Chromium sans écran), elle s'affiche pour un appui long
  await p.evaluate(()=>recPlus("negroni")); await p.waitForTimeout(700); const L=p.locator('.sheet [data-a="sharecard"][data-id="negroni"]'); await L.scrollIntoViewIfNeeded(); await L.click();
  const im=()=>p.waitForFunction(()=>{ const L=document.querySelectorAll('.sheet img.card-img'), i=L[L.length-1]; return i&&i.complete&&i.naturalWidth===1080&&i.naturalHeight===1350; },null,{timeout:9000}).then(()=>true,()=>false);
  ok(await im(),"image pour appui long, recette"); await p.evaluate(()=>closeAll()); await p.waitForTimeout(500);
  // 5. le Rewind : même affiche, les chiffres à la place des doses
  const R=await p.evaluate(async()=>{ openRewind(); const V=await dessin(()=>imRewind()); return {t:V.filter(v=>v.t).map(v=>v.t).join(" "),v:V.filter(v=>v.verre).length,hors:V.filter(v=>v.x<79||v.r>1001||v.b>1290).length,n:rewindData().count}; });
  ok(R.v===1&&!R.hors&&new RegExp("\\b"+R.n+"\\b").test(R.t)&&/verres/.test(R.t)&&/recettes/.test(R.t)&&/Negroni/.test(R.t)&&R.t.includes(String(new Date().getFullYear())),"Rewind : "+JSON.stringify(R));
  await p.evaluate(()=>rwSave()); ok(await im(),"image pour appui long, Rewind");
  return `${T.n} affiches sans débordement ni chevauchement (plus petit texte : ${T.petit} px sur 1080), à plat sur la couleur de la fiche, texte noir, toutes les doses en cl ou en ml, note en étoiles, « Ma création » ; même affiche pour le Rewind ; appui long en dernier recours.`;
});
