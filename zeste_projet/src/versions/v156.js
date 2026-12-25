// ================= ZESTE 1.56 : Labo — contenance des verres réglable =================
// La contenance nominale d'un type de verre (ex. Highball 35 cl) peut être changée : S.settings.glassCap = {highball:28}
// (en cl, 5 à 100). labAvail l'utilise : labFits et labFitsStrict, labGlass (verre automatique), la jauge et les tuiles suivent.
// La glace est toujours déduite de la contenance effective. Recettes et règles de glace inchangées.
const CAP_MIN=5, CAP_MAX=100;
function capCustom(g){ const c=S.settings&&S.settings.glassCap; const v=c&&c[g]; return typeof v==="number"&&isFinite(v)&&v>=CAP_MIN&&v<=CAP_MAX?v:null; }
function capOf(g){ const c=capCustom(g); return c!=null? c*10 : (LCAP[g]||250); }
function cleanGlassCap(x){ const out={}; if(x&&typeof x==="object"&&!Array.isArray(x)) for(const [g,v] of Object.entries(x)) if(LCAP[g]&&typeof v==="number"&&isFinite(v)&&v>=CAP_MIN&&v<=CAP_MAX) out[g]=Math.round(v); return out; }
labAvail=function(g,ice){ return capOf(g)*(1-(ICESHARE[ice]||0)); };
{ const _hs=healState; healState=function(){ const r=_hs.apply(this,arguments); if(S&&S.settings){ const c=cleanGlassCap(S.settings.glassCap); if(Object.keys(c).length) S.settings.glassCap=c; else delete S.settings.glassCap; } return r; }; }
{ const _sb=sanitizeBackup; sanitizeBackup=function(d){ const out=_sb(d); if(out&&out.settings){ const c=cleanGlassCap(d&&d.settings&&d.settings.glassCap); if(Object.keys(c).length) out.settings.glassCap=c; else delete out.settings.glassCap; } return out; }; }
Object.assign(ACT,{
  capset:(d)=>{ const {g}=labGlass(), cl=Math.round(capOf(g)/10)+(+d.d), v=Math.max(CAP_MIN,Math.min(CAP_MAX,cl));
    S.settings.glassCap=Object.assign({},S.settings.glassCap||{});
    if(v*10===LCAP[g]) delete S.settings.glassCap[g]; else S.settings.glassCap[g]=v;
    if(!Object.keys(S.settings.glassCap).length) delete S.settings.glassCap; changed(); },
  capreset:()=>{ const {g}=labGlass(); if(S.settings.glassCap){ delete S.settings.glassCap[g]; if(!Object.keys(S.settings.glassCap).length) delete S.settings.glassCap; } changed(); }
});
