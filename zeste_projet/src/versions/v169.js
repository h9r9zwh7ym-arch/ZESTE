// ================= ZESTE 1.65 : données 100 % locales, copie de secours, sauvegardes (inspiré d'ASCEN) =================
// Rien ne quitte l'appareil : la synchronisation avec le compte claude.ai (capacité « db ») est retirée.

// ---------- copie de secours IndexedDB, compressée ----------
// Chaque enregistrement est aussi copié (gzip natif) dans IndexedDB, au plus toutes les 3 s et tout de suite quand l'app
// passe en arrière-plan. Si localStorage est plein, vidé ou illisible, Zeste repart de cette copie au lancement suivant.
const ZIDB_NAME="zeste", ZIDB_STORE="state";
let ZIDB_PENDING=null, ZIDB_WRITING=false, ZIDB_LAST=0, ZIDB_TIMER=null, LS_FAIL=false;
function zidbOpen(){ return new Promise((ok,ko)=>{ if(typeof indexedDB==="undefined") return ko(new Error("indisponible"));
  const r=indexedDB.open(ZIDB_NAME,1); r.onupgradeneeded=()=>r.result.createObjectStore(ZIDB_STORE); r.onsuccess=()=>ok(r.result); r.onerror=()=>ko(r.error); }); }
function zidbPut(data,t){ return zidbOpen().then(db=>new Promise((ok,ko)=>{ const tx=db.transaction(ZIDB_STORE,"readwrite"); tx.objectStore(ZIDB_STORE).put({data,t},"main");
  tx.oncomplete=()=>{ db.close(); ok(); }; tx.onerror=()=>{ db.close(); ko(tx.error); }; })); }
function zidbGet(){ return zidbOpen().then(db=>new Promise((ok,ko)=>{ const r=db.transaction(ZIDB_STORE).objectStore(ZIDB_STORE).get("main");
  r.onsuccess=()=>{ db.close(); ok(r.result||null); }; r.onerror=()=>{ db.close(); ko(r.error); }; })); }
// octets bruts (pas de Blob : WebKit les refuse en navigation privée et pendant qu'on quitte la page)
async function zgz(str){ if(typeof CompressionStream==="undefined") return str; const cs=new CompressionStream("gzip"), w=cs.writable.getWriter();
  w.write(new TextEncoder().encode(str)).catch(()=>{}); w.close().catch(()=>{}); return await new Response(cs.readable).arrayBuffer(); }
async function zgunz(d){ if(typeof d==="string") return d; return await new Response(new Response(d).body.pipeThrough(new DecompressionStream("gzip"))).text(); }
function zidbMirror(str,t,now){ ZIDB_PENDING={str,t}; const wait=ZIDB_LAST+3000-Date.now();
  if(!now&&wait>0){ if(!ZIDB_TIMER) ZIDB_TIMER=setTimeout(()=>{ ZIDB_TIMER=null; if(ZIDB_PENDING) zidbMirror(ZIDB_PENDING.str,ZIDB_PENDING.t,true); },wait); return; }
  clearTimeout(ZIDB_TIMER); ZIDB_TIMER=null; ZIDB_LAST=Date.now(); if(ZIDB_WRITING) return; ZIDB_WRITING=true;
  (async()=>{ while(ZIDB_PENDING){ const j=ZIDB_PENDING; ZIDB_PENDING=null; try{ await zidbPut(await zgz(j.str),j.t); }catch(e){ try{ await zidbPut(j.str,j.t); }catch(e2){} } } ZIDB_WRITING=false; })(); }
function zidbFlush(){ if(ZIDB_PENDING) zidbMirror(ZIDB_PENDING.str,ZIDB_PENDING.t,true); }
save=function(){ SREV++; STC={}; MEMO={}; S.t=Date.now(); const j=JSON.stringify(S);
  try{ localStorage.setItem(KEY,j); LS_FAIL=false; }
  catch(e){ if(!LS_FAIL&&typeof toast==="function") toast("Stockage principal plein : tes données sont gardées dans la copie de secours. Fais une sauvegarde."); LS_FAIL=true; }
  zidbMirror(j,S.t); };
if(typeof addEventListener==="function") addEventListener("pagehide",zidbFlush);
if(typeof document!=="undefined"&&document.addEventListener) document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden") zidbFlush(); });
// au lancement : la copie de secours plus récente que localStorage (plein, vidé ou illisible) est reprise ; sinon elle est créée
function zidbRecover(){ zidbGet().then(async rec=>{
    if(!rec||!rec.data){ zidbMirror(JSON.stringify(S),S.t||Date.now(),true); return; }
    let has=false; try{ has=!!localStorage.getItem(KEY); }catch(e){}
    if(has&&!(rec.t>(S.t||0))) return;
    const str=await zgunz(rec.data); let d; try{ d=JSON.parse(str); }catch(e){ return; }
    S=Object.assign(DEF(),d); fixState(); try{ localStorage.setItem(KEY,str); }catch(e){} buildRecipes(S.custom||[]); MODEL=null;
    renderAll(); refreshSheets(); toast("Tes données ont été récupérées depuis la copie de secours"); }).catch(()=>{}); }
setTimeout(zidbRecover,0);
// stockage protégé : le système ne l'efface pas pour libérer de la place (accordé surtout à l'app installée)
try{ if(typeof navigator!=="undefined"&&navigator.storage&&navigator.storage.persisted) navigator.storage.persisted().then(p=>{ if(!p&&navigator.storage.persist) navigator.storage.persist(); }).catch(()=>{}); }catch(e){}

// ---------- sauvegarde en fichier : Fichiers / iCloud (partage), sinon téléchargement ----------
function zBackupAge(){ const b=S.backupT; if(!b) return {t:"jamais",due:(S.hist||[]).length+Object.keys(S.ratings||{}).length>=5};
  const n=Math.floor((Date.now()-b)/864e5); return {t:n===0?"aujourd’hui":n===1?"hier":`il y a ${n} j`, due:n>=21}; }
exportData=async function(){ const json=JSON.stringify(S,null,1), d=new Date(), name=`zeste-sauvegarde-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}.json`;
  let ok=false;
  try{ const dl=window.claude&&await claude.use("downloads"); if(dl){ await dl.save({filename:name,data:json}); ok=true; } }catch(e){ const c=e&&e.code; if(c==="declined") return; if(c==="rate_limited") return toast("Réessaie dans un instant"); }   // tout autre refus : la voie suivante
  if(!ok) try{ const f=new File([json],name,{type:"application/json"}); if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:"Sauvegarde Zeste"}); ok=true; } }catch(e){ if(e&&e.name==="AbortError") return; }
  // dans claude.ai, une page ne peut pas télécharger seule : ce clic ne ferait rien, et annoncerait une sauvegarde qui n'existe pas
  if(!ok&&!window.claude) try{ const a=document.createElement("a"), u=URL.createObjectURL(new Blob([json],{type:"application/json"})); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); ok=true; }catch(e){}
  if(!ok){ textSheet("Sauvegarde",json); return; }
  S.backupT=Date.now(); save(); refreshSheets(); toast("Sauvegarde prête"); };

// ---------- place prise (montrée dans Paramètres, Sauvegarde) ----------
const LS_QUOTA=5*1024*1024;
function zLsBytes(){ try{ let n=0; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith(KEY)) n+=(k.length+(localStorage.getItem(k)||"").length)*2; } return n; }catch(e){ return 0; } }
function zBytes(b){ return b<1024? b+" o" : b<1024*1024? num(Math.round(b/1024))+" Ko" : num(Math.round(b/1024/1024*10)/10)+" Mo"; }
function zStandalone(){ try{ return !!(navigator.standalone||(matchMedia&&matchMedia("(display-mode: standalone)").matches)); }catch(e){ return false; } }
