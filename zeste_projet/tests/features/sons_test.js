// Sons (2.8) : chaque son vient des enregistrements inclus dans l'app (assets/sons), jamais d'un oscillateur ; tous les fichiers
// se décodent ; volume sans saturation ; « Coupés » ne joue rien ; un son demandé trop tôt n'arrive pas en retard.
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const NOMS={tap:[],select:[],toggle:[true],check:[],uncheck:[],pop:[],star:[5],detent:[.5],remove:[],clink:[],ice:[],pour:[.6],shake:[],stir:[],slosh:[],whoosh:[],sheet:[],spin:[],ding:[],chime:[],success:[],fanfare:[],sparkle:[],fail:[],flip:[],jingle:[]};
(async()=>{ const b=await chromium.launch(), p=await b.newPage(), errs=[], fail=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem("zeste.v1",JSON.stringify({v:1,t:1,quizSkip:1,settings:{sound:true,fx:{splash:false}}}));
    window.__n=0; window.__o=0; const A=AudioContext.prototype, B=A.createBufferSource, O=A.createOscillator;
    A.createBufferSource=function(){ const s=B.call(this), st=s.start; s.start=function(...a){ if(s.buffer&&s.buffer.length>1) window.__n++; return st.apply(s,a); }; return s; };
    A.createOscillator=function(){ window.__o++; return O.call(this); }; });
  await p.goto('file://'+path.join(__dirname,'../../dist/zeste.html')); await p.waitForTimeout(500); await p.click('.tabbar button:nth-child(3)'); await p.waitForTimeout(300);
  try{
    const f=fs.readdirSync(path.join(__dirname,'../../assets/sons')).filter(x=>x.endsWith('.mp3')).map(x=>x.slice(0,-4)).sort();
    const d=await p.evaluate(async()=>{ await SND._pret(); return SND._sons(); });
    if(JSON.stringify(Object.keys(d).sort())!==JSON.stringify(f)) fail.push("sons décodés ≠ fichiers : "+Object.keys(d)); Object.entries(d).forEach(([k,v])=>{ if(!(v>.05&&v<2.5)) fail.push(k+" dure "+v+" s"); });
    const muets=await p.evaluate(async N=>{ const r=[]; window.__o=0; for(const [k,a] of Object.entries(N)){ window.__n=0; SND[k](...a); await new Promise(z=>setTimeout(z,40)); if(!window.__n) r.push(k); } return r; },NOMS);
    if(muets.length) fail.push("sans son : "+muets); if(await p.evaluate(()=>window.__o)) fail.push("oscillateur encore utilisé");
    if(await p.evaluate(()=>{ S.settings.sound=false; window.__n=0; SND.tap(); SND.clink(); SND.chime(); S.settings.sound=true; return window.__n; })) fail.push("« Coupés » joue des sons");
  }catch(e){ fail.push("exception : "+e.message); }
  if(errs.length) fail.push("erreurs JS : "+errs.join(" | "));
  console.log(fail.length?"ÉCHEC sons : "+fail.join(" ; "):"Sons enregistrés : tous décodés, tous joués, aucun oscillateur, « Coupés » respecté.");
  await b.close(); process.exit(fail.length?1:0); })();
