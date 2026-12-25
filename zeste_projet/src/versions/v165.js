// ================= 1.61 (B) : score du Labo, les références =================
// « Modifier dans le labo » recopiait la quantité sans son unité : 2 cuillères de sirop de miel devenaient 2 ml.
// labQ convertit une dose de recette dans l'unité qu'utilise le Labo pour cet ingrédient.
function labQ(i){ const u=i.u||"ml", lu=unitOf(i.id); if(u===lu) return i.q;
  if(lu==="ml"){ const ml=mlOf(i); return ml>0? Math.max(0.5,Math.round(ml*2)/2) : i.q; }
  if(lu==="d"){ const ml=mlOf(i); return ml>0? Math.max(1,Math.round(ml/0.8)) : i.q; }
  if(lu==="f"&&u==="br") return i.q*6;
  return i.q; }

// ---------- Les recettes de l'app, regroupées par style : ce à quoi la note compare un mélange ----------
// Le sucre attendu d'un style vient d'une régression sur l'acidité, l'amertume et le degré de ses recettes. La note elle-même est dans v166 et v171.
const LAB_TFAM={sour:"court",stirred:"sec",highball:"long",bulles:"spritz",shot:"shot"}, LAB_ACID=new Set(["sour","long","spritz"]);
function labPrep(r){ return {items:r.ing.filter(i=>i.r!=="opt"&&i.r!=="rinse"&&ING[i.id]).map(i=>({id:i.id,q:labQ(i)})),
  m:({shake:"shake",mshake:"shake",stir:"stir"})[r.m]||"build", g:LCAP[r.g]?r.g:"rocks", ice:r.ice||"none", t:LAB_TFAM[r.fam]||"auto"}; }
function labStyleT(items,m,t){ const guess=styleOf(items,m);
  if(t==="sec") return "stirred"; if(t==="long") return "long"; if(t==="spritz") return "spritz";
  if(t==="court") return guess==="long"||guess==="spritz"? "sour" : guess; return guess; }
function labFeat(st,met,amer){ const ls=Math.log(met.sug+0.5), la=Math.log(met.acid+0.05);
  return {ls, la2:Math.log(met.acid+0.3), X: LAB_ACID.has(st)? [1,la,amer,met.abv/10] : [1,amer,met.abv/10]}; }
function lsq(X,y){ const n=X.length?X[0].length:0, A=Array.from({length:n},()=>new Array(n).fill(0)), b=new Array(n).fill(0);
  X.forEach((x,k)=>{ for(let i=0;i<n;i++){ b[i]+=x[i]*y[k]; for(let j=0;j<n;j++) A[i][j]+=x[i]*x[j]; } });
  for(let i=0;i<n;i++){ let p=i; for(let k=i+1;k<n;k++) if(Math.abs(A[k][i])>Math.abs(A[p][i])) p=k; [A[i],A[p]]=[A[p],A[i]]; [b[i],b[p]]=[b[p],b[i]];
    if(Math.abs(A[i][i])<1e-12){ const w=new Array(n).fill(0); w[0]=y.length?y.reduce((a,v)=>a+v,0)/y.length:0; return w; }
    for(let k=i+1;k<n;k++){ const f=A[k][i]/A[i][i]; for(let j=i;j<n;j++) A[k][j]-=f*A[i][j]; b[k]-=f*b[i]; } }
  const w=new Array(n).fill(0); for(let i=n-1;i>=0;i--){ let s=b[i]; for(let j=i+1;j<n;j++) s-=A[i][j]*w[j]; w[i]=s/A[i][i]; } return w; }
const dot=(w,x)=>w.reduce((a,v,i)=>a+v*x[i],0);
let LAB_REF=null, LAB_REF_FOR=null;
function labRef(){ if(LAB_REF&&LAB_REF_FOR===RECS) return LAB_REF;
  const by={}; RECS.filter(r=>!r.mine&&r.m!=="hot").forEach(r=>{ const P=labPrep(r);
    const items=P.items.map(it=>({id:it.id,q:it.q,u:unitOf(it.id),r:ING[it.id].fizz&&P.m!=="build"?"top":""})); if(!items.length) return;
    const met=calc(items,P.m,P.ice), st=labStyleT(items,P.m,P.t); (by[st]=by[st]||[]).push(Object.assign({abv:met.abv},labFeat(st,met,profileOf(items,met)[2]))); });
  const rq=v=>v.length? [q(v,.5),(q(v,.9)-q(v,.1))/2.56||1] : [0,1], R={};
  for(const st in by){ const L=by[st], w=lsq(L.map(f=>f.X),L.map(f=>f.ls)), res=L.map(f=>f.ls-dot(w,f.X));
    R[st]={la2:rq(L.map(f=>f.la2)), abv:rq(L.filter(f=>f.abv>=0.5).map(f=>f.abv)), w, sr:(q(res,.9)-q(res,.1))/2.56||1}; }
  LAB_REF_FOR=RECS; return LAB_REF=R; }
function labGarS(items,gar){ const sug=labSuggestGar(items); return {sug, v:!gar.length?0:gar.some(x=>sug.includes(x))?1:0.5}; }
// ---------- Seuils qui dépendent du score (recalés sur la nouvelle échelle, mesurée par tests/m9.js) ----------
// Défis : niveau 1 ≈ la moitié des mélanges plausibles, niveau 2 ≈ un quart, niveau 3 ≈ un sur six, « La perfection » ≈ un sur douze.
// Les défis déjà réussis gardent leur score (S.chal) ; les trophées obtenus restent (S.tro, S.troT, S.tierSeen) ; S.labBest n'est pas recalculé.
const CHAL_MIN={ing:93,mini:94,long:93,light:93,swiss:94,red:94,zero:95,deco:95,bitter:95,strong:95,bubbles:95,mystery:96,five:96,perfect:97};
CHAL_T.forEach(t=>{ const mk=t.make; t.make=w=>{ const c=mk(w); if(CHAL_MIN[t.id]!=null) c.min=CHAL_MIN[t.id]; return c; }; });
{ const T=TROPHIES.find(t=>t[0]==="labpro"); if(T){ T[2]="Obtiens 96/100 au labo"; T[3]=96; } }
let LAB_FETE=95; // confettis et fanfare au service (avant : 85)
