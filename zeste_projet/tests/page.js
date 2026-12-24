// Banc commun des tests de la façade : ouvre l'app livrée (dist/zeste.html) dans une page neuve, avec des données de départ.
// require('../page.js')("Nom du test", async ({page,ok,eq})=>{ … ; return "résumé si tout passe"; });
const {chromium}=require('playwright'); const path=require('path');
const APP='file://'+path.join(__dirname,'../dist/zeste.html');
module.exports=async(name,run)=>{
  const b=await chromium.launch(), fail=[], errs=[];
  const ok=(c,m)=>{ if(!c) fail.push(m); };
  const eq=(a,x,m)=>{ const A=JSON.stringify(a), X=JSON.stringify(x); if(A!==X) fail.push(`${m} : ${A} au lieu de ${X}`); };
  // les données de départ ne sont posées qu'une fois : un rechargement relit ce que l'app a enregistré
  const page=async(seed={},{w=390,h=844,...ctx}={})=>{ const p=await b.newPage({viewport:{width:w,height:h},...ctx}); p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(9000);
    await p.addInitScript(s=>{ if(localStorage.getItem("zeste.v1")) return; window.__seme=1; const st=Object.assign({fx:{splash:false},hintSwipe:1},s.settings||{});
      localStorage.setItem("zeste.v1",JSON.stringify(Object.assign({v:1,t:1,quizSkip:1},s,{settings:st}))); },seed);
    // Chromium oublie parfois le localStorage d'une page file:// rechargée (4 fois sur 24, mesuré) : on lui rend alors ce qu'il contenait
    const recharge=p.reload.bind(p); p.reload=async o=>{ const d=await p.evaluate(()=>localStorage.getItem("zeste.v1")); await p.addInitScript(d=>{ if(d&&window.__seme) localStorage.setItem("zeste.v1",d); },d); return recharge(o); };
    await p.goto(APP); await p.waitForFunction(()=>window.__ZT); return p; };
  let sum=""; try{ sum=await run({page,ok,eq,b}); }catch(e){ fail.push("test interrompu : "+String(e&&e.message||e).split("\n").map(x=>x.trim()).filter(x=>x&&!/^(Call log|- waiting for|=+)/.test(x)||/locator/.test(x)).slice(0,3).join(" ")); }
  if(errs.length) fail.push("erreurs de l'app : "+[...new Set(errs)].join(" | "));
  console.log(fail.length? `${name} : ${fail.length} échec(s)\n  `+fail.join("\n  ") : `${name} : ${sum}`);
  await b.close(); process.exit(fail.length?1:0);
};
