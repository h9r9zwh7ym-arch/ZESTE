// ================= ZESTE 2.0, façade : le journal des verres =================
// Noter un verre prend la dose dans les bouteilles. Un cocktail est une entrée de S.hist (m verres, v ta version, x ce qui a été
// pris : [[bouteille, ml]]) ; un verre sec est une entrée de S.drinks (i l'alcool, n le nom de la bouteille, x) et compte donc dans
// l'alcoolémie. Un verre se désigne par {k:"c"|"s", t}. Tout se reprend : verreUndo rend exactement x.
let JOUR=null, JOUR_MUET=0;      // dernier verre noté ; messages d'origine tus quand le reçu les remplace

// Ce qu'une recette demande aux bouteilles : ni facultatif, ni rinçage du verre ; un ingrédient absent est pris dans son remplaçant
function journalNeed(id,m,ver){ const r=RMAP[id], out={}; if(!r) return []; const st=status(r);
  (ver==="mine"?adjItems(r):r.ing).forEach(it=>{ if(it.r==="opt"||it.r==="rinse") return; const k=has(it.id)?it.id:st.subs[it.id]||it.id; if(!caveHas(k)) return;
    const ml=mlOf(it)*(m||1); if(ml>0) out[k]=(out[k]||0)+ml; });
  return Object.keys(out).map(k=>({id:k,ml:caveR(out[k])})); }
const jourPrendre=(need,pref)=>[].concat(...need.map(n=>caveTake(n.id,n.ml,pref&&pref[n.id])));
const jourPref=x=>{ const o={}; caveX(x).forEach(([u])=>{ const b=caveBy(u); if(b&&!o[b.id]) o[b.id]=u; }); return o; };

{ const _lm=logMade;
  logMade=function(id){ const c=MADE_CTX||{}, n=S.hist.length, x=jourPrendre(journalNeed(id,c.m,c.v)); let r;
    CAVE_HOLD++; try{ r=_lm.apply(this,arguments); } finally{ CAVE_HOLD--; }                 // v118 baisse S.stock d'un quart : la cave a déjà compté
    S.bottles.forEach(b=>caveDerive(b.id)); const h=S.hist[n]; if(h&&h.id===id){ if(x.length) h.x=x; JOUR={k:"c",t:h.t}; }
    save(); return r; }; }
{ const _mo=markOpened; markOpened=function(id,silent){ if(!CAVE_HOLD) _mo(id,silent); }; }   // la date d'ouverture est tenue par bouteille

// ---------- noter ----------
function servirCocktail(id,ctx){ JOUR=null; MADE_CTX=ctx||(getAdj(id)?{m:1,v:"mine"}:null); try{ logMade(id); } finally{ MADE_CTX=null; } return JOUR; }
const SEC_CATS=["spirit","liqueur","amaro","vin"], SEC_VERM=["vermouth_rouge","vermouth_dry","vermouth_blanc","lillet","porto","porto_blanc","sherry","sake"];
const secOk=id=>SEC_CATS.includes(ING[id].cat);
function secStd(id){ return SEC_VERM.includes(id)?60:ING[id].cat==="vin"?100:40; }
function secDose(id){ const L=S.drinks||[]; for(let k=L.length-1;k>=0;k--) if(L[k].i===id) return L[k].ml; return secStd(id); }   // la dernière dose choisie
function servirSec(u,ml){ const b=caveBy(u); if(!b) return null; const t=caveNow(), e={id:"bd"+t,i:b.id,n:b.n,abv:ING[b.id].abv,ml:ml||secDose(b.id),t};
  e.x=caveTake(b.id,e.ml,u); (S.drinks=S.drinks||[]).push(e); changed(); return JOUR={k:"s",t}; }

// ---------- reprendre ----------
function verreOf(ref){ return ref&&(ref.k==="c"?S.hist:S.drinks||[]).find(e=>e.t===ref.t)||null; }
function verreParts(ref){ const e=verreOf(ref); return e?caveX(e.x).map(([u,ml])=>{ const b=caveBy(u); return b&&{b,ml,left:caveGlasses(b.q,b.id)}; }).filter(Boolean):[]; }
function verreSet(ref,n){ const e=verreOf(ref); if(!e) return; const pref=jourPref(e.x); caveGive(e.x);
  if(ref.k==="c"){ n=Math.max(1,Math.min(20,Math.round(n)||1)); if(n>1) e.m=n; else delete e.m; e.x=jourPrendre(journalNeed(e.id,n,e.v),pref); }
  else { e.ml=Math.max(5,Math.min(1000,n)); e.x=caveTake(e.i,e.ml,pref[e.i]); }
  changed(); }
function verreSwap(ref,from,to){ const e=verreOf(ref), b=caveBy(to); if(!e||!b) return; const mine=y=>(caveBy(y[0])||{}).id===b.id, k=caveX(e.x).findIndex(mine); if(k<0) return;
  const x=caveX(e.x), need=ref.k==="s"?e.ml:(journalNeed(e.id,e.m,e.v).find(n=>n.id===b.id)||{}).ml||x.filter(mine).reduce((a,y)=>a+y[1],0);
  caveGive(x.filter(mine)); const rest=x.filter(y=>!mine(y)); rest.splice(k,0,...caveTake(b.id,need,to)); e.x=rest; if(ref.k==="s") e.n=b.n; changed(); }
function verreUndo(ref){ const e=verreOf(ref); if(!e) return; caveGive(e.x); if(ref.k==="c") S.hist.splice(S.hist.indexOf(e),1); else S.drinks.splice(S.drinks.indexOf(e),1); changed(); }

// Ce que tu bois le plus, ces derniers temps d'abord (un verre d'il y a 45 jours compte moitié moins)
function frequents(){ return memo("frequents",()=>{ const c={}, now=Date.now(), add=(key,t)=>{ c[key]=(c[key]||0)+Math.pow(.5,(now-t)/(45*864e5)); };
  S.hist.slice(-600).forEach(h=>{ if(RMAP[h.id]) add("c:"+h.id,h.t); }); (S.drinks||[]).forEach(d=>{ if(d.i&&ING[d.i]) add("s:"+d.i,d.t); });
  return Object.keys(c).sort((a,b)=>c[b]-c[a]).map(k=>({k:k[0],id:k.slice(2)})); }); }

// ---------- le reçu ----------
function recuShow(ref){ const e=verreOf(ref); if(!e) return; toast("C’est noté",{action:{label:"Annuler",fn:()=>verreUndo(ref)}}); }
{ const _t=toast; toast=function(m,o){ if(JOUR_MUET&&!(o&&o.trophy)) return; return _t.apply(this,arguments); }; }
["made","bmfinish"].forEach(k=>{ const g=ACT[k]; ACT[k]=(d,t,e)=>{ JOUR=null; JOUR_MUET++; let r; try{ r=g(d,t,e); } finally{ JOUR_MUET--; } if(JOUR) recuShow(JOUR); return r; }; });

// ---------- l'alcoolémie connaît les verres secs ----------
{ const _dl=drinkLabel; drinkLabel=function(d){ return d.i&&ING[d.i]? (d.n||caveType(d.i))+", "+fmtMl(d.ml) : _dl(d); }; }
{ const _rm=ACT.bacrm; ACT.bacrm=(d,t)=>{ const e=(S.drinks||[]).find(y=>y.id===d.id); if(!e||!e.i) return _rm(d,t);
    const k=S.drinks.indexOf(e), u=(caveX(e.x)[0]||[])[0]; verreUndo({k:"s",t:e.t});
    toast("Verre retiré, la dose est rendue à la bouteille",{action:{label:"Annuler",fn:()=>{ e.x=caveTake(e.i,e.ml,u); S.drinks.splice(k,0,e); changed(); }}}); }; }
