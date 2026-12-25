// ================= ZESTE 2.0, façade : la cave =================
// Plusieurs bouteilles par alcool, chacune avec ce qu'il lui reste. S.bottles = [{u,id,n,v,q,o,b,l,p,a,g}] :
//   u identifiant, id alcool, n nom donné (« Hendrick’s », ou vide), v contenance et q reste (ml),
//   o ouverte le, b achetée le, l servie en dernier le (ms, 0 si jamais), p prix ;
//   a degré et g goûts (trois au plus parmi GOUTS), seulement si la personne les a saisis : sinon ceux de la marque, sinon ceux de l'alcool.
// S.stock (0 à 4), lu par tout le moteur, en est déduit. Le code neuf passe par les fonctions cave…, qui le recalculent aussitôt.
// S'il diffère au moment d'enregistrer, c'est qu'un ancien écran vient de l'écrire : c'est lui qui a raison, les bouteilles suivent.
let CAVE_HOLD=0, CAVE_N=0, CAVE_T=0;
const caveHas=id=>!!ING[id]&&tracked(id)&&!ING[id].basic;       // jus, sodas, frais et basiques restent « j'en ai / je n'en ai plus »
const caveR=x=>Math.round(x*10)/10, caveCap=id=>((S.price||{})[id]||{}).v||DEFVOL[ING[id].cat]||700;
const caveNow=()=>CAVE_T=Math.max(Date.now(),CAVE_T+1);          // toujours croissant : deux verres dans la même milliseconde gardent leur ordre

function caveOf(id){ return (S.bottles||[]).filter(b=>b.id===id); }
function caveBy(u){ return (S.bottles||[]).find(b=>b.u===u); }
function caveSum(id){ return caveR(caveOf(id).reduce((a,b)=>a+b.q,0)); }
// La bouteille en cours : la dernière servie, sinon la plus entamée
function caveActive(id){ return caveOrder(id)[0]||null; }
function caveOrder(id,u){ return caveOf(id).filter(b=>b.q>0).sort((a,b)=>(b.u===u)-(a.u===u)||b.l-a.l||a.q/a.v-b.q/b.v); }
// 0 vide, 1 à 3 entamée, 4 au moins une pleine contenance ; undefined si l'alcool n'est pas dans le bar
function caveLevel(id){ const L=caveOf(id); if(!L.length) return undefined;
  const s=caveSum(id), ref=Math.max(...L.map(b=>b.v)); return s<=0?0:s>=ref?4:Math.min(3,Math.max(1,Math.round(4*s/ref))); }

// Nom affiché : celui donné par la personne, sinon le type en court
const CAVE_COURT={pamplemousse:"Pamplemousse",soda_pamplemousse:"Soda pamplemousse",passion_puree:"Fruit de la passion",gin:"Gin",tequila:"Tequila",scotch:"Scotch",islay:"Scotch tourbé",rye:"Rye",irish:"Whiskey irlandais",tennessee:"Tennessee",champagne:"Champagne",maraschino:"Marasquin",
  appenzeller:"Appenzeller",orange_bitters:"Bitter orange",peychaud:"Peychaud’s",sirop_passion:"Sirop de passion",allspice:"Pimento dram",cordial_camomille:"Cordial camomille",pimms:"Pimm’s"};
const caveType=id=>CAVE_COURT[id]||shortN(id);
const caveLabel=b=>b.n||caveType(b.id);

// ---------- degré et goûts : saisis, sinon ceux de la marque quand ils sont vérifiés, sinon le degré moyen de l'alcool (« environ ») ----------
const caveA=a=>typeof a==="number"&&isFinite(a)&&a>=0&&a<=96?Math.round(a*10)/10:null, caveG=g=>Array.isArray(g)?[...new Set(g)].filter(k=>GOUTS.some(x=>x[0]===k)).slice(0,3):[], caveV=v=>Math.max(50,Math.min(5000,Math.round(v)));
const caveMarque=b=>{ const m=marqueDe(b.n); return m&&m.id===b.id?m:{}; };
const caveDegSu=b=>b.a!=null||caveMarque(b).a!=null;
const caveDeg=b=>b.a!=null?b.a:caveMarque(b).a!=null?caveMarque(b).a:ING[b.id].abv||0;
const caveGouts=b=>b.g||caveMarque(b).g||[];
const caveRien=(g,n)=>Array.isArray(g)&&!!(marqueDe(n)||{}).g;      // « aucun goût », choisi pour une marque qui en a

// ---------- S.stock et S.opened, déduits ----------
function caveDerive(id){ const l=caveLevel(id); if(S.stock[id]!==l){ STC={}; MEMO={}; } if(l===undefined) delete S.stock[id]; else S.stock[id]=l;
  if(!KEEP[id]&&!PERISH[id]) return; S.opened=S.opened||{};
  const o=caveOf(id).filter(b=>b.o&&b.q>0&&b.q<b.v).map(b=>b.o); if(o.length) S.opened[id]=Math.min(...o); else delete S.opened[id]; }
// un ancien écran a écrit S.stock[id] : on aligne les bouteilles sur ce niveau
function caveAlign(id){ const l=S.stock[id], now=Date.now(), t=(S.opened||{})[id];
  if(l===undefined){ S.bottles=S.bottles.filter(b=>b.id!==id); return; }
  if(!caveOf(id).length){ const v=caveCap(id); S.bottles.push(caveNew(id,{q:v*l/4,o:l<4&&l>0?t||0:0,b:(S.stockT||{})[id]||0})); return; }
  const L=caveOrder(id).concat(caveOf(id).filter(b=>b.q<=0)), ref=Math.max(...L.map(b=>b.v));
  if(l===4){ const fill=b=>{ b.q=b.v; b.o=0; b.b=now; }; fill(L[0]); if(caveSum(id)<ref) fill(L.find(b=>b.v===ref)); return; }
  let left=ref*l/4; L.forEach(b=>{ const q=caveR(Math.min(b.v,left)); left-=q; if(q<b.v&&q>0&&!b.o) b.o=t||now; b.q=q; }); }
function caveSync(){ if(!Array.isArray(S.bottles)) S.bottles=[]; if(CAVE_HOLD) return;
  const ids=new Set(S.bottles.map(b=>b.id)); for(const id in S.stock) if(caveHas(id)) ids.add(id);
  ids.forEach(id=>{ if(S.stock[id]!==caveLevel(id)) caveAlign(id);
    const t=(S.opened||{})[id], a=t&&caveActive(id); if(a&&a.q<a.v&&!a.o) a.o=t;      // date posée par un ancien écran
    caveDerive(id); }); }

// ---------- gestes ----------
// une bouteille sans nom reprend la contenance et le prix notés pour l'alcool ; une marque, seulement ceux de la même marque
function caveNew(id,o){ o=o||{}; const n=String(o.n||"").trim().slice(0,40), S1=n&&(S.bottles||[]).find(b=>b&&b.id===id&&b.n===n)||0, v=o.v||(n?S1.v||(marqueDe(n)||{}).v||DEFVOL[ING[id].cat]||700:caveCap(id)), a=caveA(o.a===undefined?S1.a:o.a), g0=o.g||S1.g, g=caveG(g0);
  return Object.assign({u:"b"+Date.now().toString(36)+(CAVE_N++).toString(36),id,n,v,q:o.q==null?v:caveR(Math.max(0,Math.min(v,o.q))),o:o.o||0,b:o.b||0,l:0,p:o.p||(n?S1.p:((S.price||{})[id]||{}).p)||0},a==null?0:{a},g.length||caveRien(g0,n)?{g}:0); }
function caveAdd(id,o){ const b=caveNew(id,Object.assign({b:Date.now()},o)); S.bottles.push(b); markBought(id); caveDerive(id); return b; }
function caveSet(u,ml){ const b=caveBy(u); if(!b) return; b.q=caveR(Math.max(0,Math.min(b.v,ml))); if(b.q>=b.v) b.o=0; else if(!b.o) b.o=Date.now(); caveFini(b); caveDerive(b.id); }
// rachetée : une bouteille vide se remplit, une bouteille entamée en reçoit une deuxième, pareille
function caveRachat(u){ const b=caveBy(u); if(!b) return null; if(b.q>0) return caveAdd(b.id,{n:b.n,v:b.v,p:b.p,a:b.a,g:b.g}); b.q=b.v; b.o=0; b.b=Date.now(); markBought(b.id); caveDerive(b.id); return b; }
// corriger : la part restante suit la contenance ; changer d'alcool met les deux à jour ; a:null rend le degré de l'alcool
function caveEdit(u,o){ const b=caveBy(u); if(!b) return; const id=b.id; if(o.v&&o.v!==b.v){ b.q=caveR(b.q/b.v*o.v); b.v=o.v; } if(o.n!=null) b.n=String(o.n).trim().slice(0,40); if(o.id&&caveHas(o.id)) b.id=o.id;
  if("a" in o){ const a=caveA(o.a); if(a==null) delete b.a; else b.a=a; } if("g" in o){ const g=caveG(o.g); if(g.length||caveRien(o.g,b.n)) b.g=g; else delete b.g; } if(o.p!=null) b.p=o.p; caveDerive(id); caveDerive(b.id); }
// Sert ml : la bouteille u si elle est donnée, sinon celle en cours ; la suivante du même type complète. Rend ce qui a été pris, par bouteille.
function caveTake(id,ml,u){ const out=[]; let left=ml;
  for(const b of caveOrder(id,u)){ const t=caveR(Math.min(b.q,left)); if(t<=0) break; if(!b.o) b.o=Date.now(); b.q=caveR(b.q-t); const l=b.l; b.l=caveNow(); CAVE_AV[b.u]=[b.l,l]; left-=t; out.push([b.u,t]); caveFini(b); }
  caveDerive(id); return out; }
const CAVE_AV={};   // date de service d'avant le dernier verre : l'annuler rend aussi sa place à la bouteille en cours
const caveX=x=>Array.isArray(x)?x.filter(y=>Array.isArray(y)&&typeof y[0]==="string"&&y[1]>0&&isFinite(y[1])):[];
function caveGive(x){ caveX(x).forEach(([u,ml])=>{ const b=caveBy(u); if(!b) return; b.q=caveR(Math.min(b.v,b.q+ml)); if(b.q>=b.v) b.o=0; const a=CAVE_AV[u]; if(a&&a[0]===b.l) b.l=a[1]; caveDerive(b.id); }); }
function caveDel(u){ const k=S.bottles.findIndex(b=>b.u===u); if(k<0) return null; const b=S.bottles.splice(k,1)[0]; caveDerive(b.id); return Object.assign({_k:k},b); }
function cavePut(b){ if(!b||caveBy(b.u)) return; const k=b._k==null?S.bottles.length:b._k; delete b._k; S.bottles.splice(Math.min(k,S.bottles.length),0,b); caveDerive(b.id); }
// trophée « Pas une bulle de perdue » : une bouteille pétillante finie à temps
function caveFini(b){ if(b.q<=0&&PERISH[b.id]&&b.o&&(Date.now()-b.o)/864e5<=PERISH[b.id][1]+1) S.bubbleSaved=1; }

// ---------- combien de verres il reste ----------
// Un verre : la dose moyenne de cet alcool dans les recettes. Trop peu de recettes pour un spiritueux (scotch tourbé) : un verre sec.
const CAVE_SEC={spirit:40,liqueur:40,amaro:40,vin:100,bitters:1.6,sirop:20};
let CAVE_DOSE={};
function caveDose(id){ if(CAVE_DOSE[id]) return CAVE_DOSE[id]; const d=[]; RECS.forEach(r=>r.ing.forEach(i=>{ if(i.id===id&&i.r!=="opt"){ const m=mlOf(i); if(m>0) d.push(m); } }));
  const sec=CAVE_SEC[ING[id].cat]||45, avg=d.length?d.reduce((a,b)=>a+b,0)/d.length:0; return CAVE_DOSE[id]= !avg||(ING[id].cat==="spirit"&&d.length<3&&avg<sec)? sec : avg; }
function caveGlasses(ml,id){ return Math.floor(ml/caveDose(id)+1e-6); }
{ const _br=buildRecipes; buildRecipes=function(){ CAVE_DOSE={}; return _br.apply(this,arguments); }; }
glassesLeft=function(id){ return caveOf(id).reduce((s,b)=>s+caveGlasses(b.q,id),0); };   // la somme de ce qu’on lit sous chaque bouteille, pas un verre de plus en réunissant les fonds
// jours restants d'une bouteille ouverte qui s'abîme ; pour un alcool, celle qui presse le plus (une neuve à côté ne la cache pas)
function caveKeep(b){ return KEEP[b.id]&&b.o&&b.q>0&&b.q<b.v? KEEP[b.id]-Math.floor((Date.now()-b.o)/864e5) : null; }
keepLeft=function(id){ const d=caveOf(id).map(caveKeep).filter(x=>x!=null); return d.length?Math.min(...d):null; };
// prix : celui de la bouteille en cours, sinon d'une autre du même type, sinon le prix enregistré pour l'alcool
{ const _up=unitPrice; unitPrice=function(id){ const L=caveOf(id).filter(b=>b.p>0), a=caveActive(id), b=L.find(x=>a&&x.u===a.u)||L[0]; return b? b.p/b.v : _up(id); }; }
{ const _hp=hasPrices; hasPrices=function(){ return (S.bottles||[]).some(b=>b.p>0)||_hp(); }; }

// ---------- enregistrement, réparation, sauvegardes ----------
function caveHeal(list){ const seen=new Set(), num=x=>typeof x==="number"&&isFinite(x), date=x=>num(x)&&x>0&&x<Date.now()+864e5?x:0;
  return (Array.isArray(list)?list:[]).filter(b=>b&&typeof b==="object"&&caveHas(b.id)).slice(0,400).map(b=>{ const f=caveNew(b.id,{v:num(b.v)&&b.v>=50&&b.v<=5000?b.v:0,n:typeof b.n==="string"?b.n:"",q:num(b.q)?b.q:0,o:date(b.o),b:date(b.b),a:b.a,g:b.g});
    if(typeof b.u==="string"&&b.u&&!seen.has(b.u)) f.u=b.u; seen.add(f.u); f.l=date(b.l); f.p=num(b.p)&&b.p>=0&&b.p<1e5?b.p:0; return f; }); }
{ const _sv=save; save=function(){ caveSync(); return _sv.apply(this,arguments); }; }
{ const _fs=fixState; fixState=function(){ const r=_fs.apply(this,arguments); S.bottles=caveHeal(S.bottles); caveSync(); return r; }; }
{ const _sb=sanitizeBackup; sanitizeBackup=function(d){ const out=_sb(d); if(out&&Array.isArray(d.bottles)) out.bottles=caveHeal(d.bottles); return out; }; }
