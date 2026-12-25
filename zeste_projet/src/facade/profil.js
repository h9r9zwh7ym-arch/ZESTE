// ================= ZESTE 2.2, façade : Profil =================
// Un seul panneau : ton goût, à la couleur de ton cocktail préféré. Puis des rangées qui glissent (derniers verres, préférés, créations, trophées) ;
// leur titre ouvre tout. En bas, quelques lignes : les récaps, les familles, les spiritueux. Mêmes verres et mêmes rangées que l'onglet Cocktails.
const PF_N=8;

// ---------- ce qu'on montre ----------
const bestList=()=>rated().filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).map(([id])=>RMAP[id]).filter(Boolean);
// tout ce qui a été bu, cocktails et verres secs, le plus récent d'abord
const carnetVerres=()=>S.hist.filter(h=>RMAP[h.id]).concat((S.drinks||[]).filter(d=>d.i&&ING[d.i])).sort((a,b)=>b.t-a.t);
// les créations du Labo, la dernière d'abord (l'identifiant porte la date)
function myCreations(){ const t=c=>{ const m=/^c_(\d+)/.exec(c.id||""); return m?+m[1]:0; };
  return (S.custom||[]).map((c,i)=>({c,i})).sort((a,b)=>(t(b.c)-t(a.c))||(b.i-a.i)).map(x=>RMAP[x.c.id]).filter(Boolean); }
function pfBases(){ const N={}; S.hist.forEach(h=>{ const r=RMAP[h.id]; if(r){ const b=BASE_LABEL[baseGroup(r)]; N[b]=(N[b]||0)+1; } }); return Object.entries(N).sort((a,b)=>b[1]-a[1]).slice(0,8); }
const pfFams=()=>new Set(distinct().map(id=>RMAP[id].fam)).size;

// ---------- un verre bu, un préféré ----------
// un verre sec mène à sa bouteille, si elle est encore là
function pfVerre(h){ const q=lc(rel(h.t)); if(!h.i) return cxVerre(RMAP[h.id],h.m>1?fbS(h.m,"verre")+", "+q:q); const b=caveBy((caveX(h.x)[0]||[])[0]);
  return `<button class="fb-v" data-a="${b?"bt":"ing"}" data-${b?"u":"id"}="${esc(b?b.u:h.i)}">${btSVG(h.i,1,{n:h.n})}<span>${esc(h.n||caveType(h.i))}</span><i>${esc(q)}</i></button>`; }
const pfPref=r=>cxVerre(r,fbS(S.ratings[r.id],"étoile"));
function pfRangee(k,nom,n,a,h){ return `<h2><button data-a="${a}" data-k="${k}"><b>${nom}</b> <i>${n}</i>${FB_VA}</button></h2><div class="cx-ra" data-ra="${k}" role="group" aria-label="${nom}">${h}</div>`; }

// ---------- le panneau du goût ----------
function pfGout(){ const v=tasteRadar(), b=bestList()[0], s=tasteStyle(), bt=(a,t)=>`<button class="fb-ac" data-a="${a}">${t}</button>`;
  if(!v) return `<section class="pf-g"><h2>Ton goût</h2><p>Note au moins trois cocktails, dont un qui t’a plu, et il se dessine ici.</p>${S.quiz?"":bt("quiz","Faire le quiz")}</section>`;
  return `<section class="pf-g${b?" fnd":""}"${b?` style="${fondStyle(recFond(b))}"`:""}><h2>${esc(s||"Ton goût")}</h2><div class="pf-gg"><p>${esc(tasteSentence())||"Continue à noter pour affiner ton profil."}${rated().length?"":" C’est ce que dit ton quiz ; tes notes l’affineront."}</p>${radarSVG(v)}</div>${bt("duels","Affiner mon goût")}</section>`; }

// ---------- trophées ----------
// les derniers gagnés, les paliers en cours, puis les plus proches
function pfTrophees(){ const got=S.tro||[], N=TROPHIES.map(t=>t[0]), G=got.filter(k=>N.includes(k)).slice(-3).reverse().map(troTile).concat(TIER_TROPHIES.filter(t=>tierInfo(t).cur>=0).map(tierTile)).slice(0,5);
  return G.concat(N.filter(k=>!got.includes(k)&&!HIDDEN.has(k)).map(k=>{ const [v,g]=troProgress(k); return [k,g?v/g:0]; }).sort((a,b)=>b[1]-a[1]).slice(0,PF_N-G.length).map(x=>troTile(x[0]))).join(""); }
function troTile(k){ const on=(S.tro||[]).includes(k), [v,G]=troProgress(k), T=TROPHIES.find(x=>x[0]===k), m=TIERS[tierOf(k)].n;
  return `<button class="trophy ${on?"":"locked"} t-${tierOf(k)}" data-a="trophy" data-k="${k}">${medal(k,on,on?null:v/G)}<div class="tn">${esc(T[1])}</div><div class="tp">${on?HIDDEN.has(k)?"Secret, "+lc(m):m:v+" / "+T[3]}</div></button>`; }
const allTrophiesSheet=()=>feuille(()=>({title:"Trophées",body:`<p class="fa-p">${troCompte()} débloqués</p><div class="cx pf">${trophyGrid()}</div>`}));

// ---------- les lignes du bas ----------
const pfL=(a,t,s,x)=>`<button class="pf-r" data-a="${a}"${x||""}><span><b>${t}</b>${s?`<i>${esc(s)}</i>`:""}</span>${FB_VA}</button>`;
// le mois en cours (dès 3 cocktails) ou le précédent, l'année, le dernier trimestre écoulé ou celui en cours
function pfRecaps(){ const d=new Date(), y=d.getFullYear(), m=d.getMonth(), A=availableMonths(), M=(y,m)=>A.find(x=>x.y===y&&x.m===m), c=M(y,m), pY=m?y:y-1, pM=m?m-1:11, p=M(pY,pM), mois=(y,m)=>` data-y="${y}" data-m="${m}"`;
  const lq=lastQuarter(d), cq={y,q:Math.floor(m/3)}, t=quarterEligible(lq.y,lq.q)?lq:quarterEligible(cq.y,cq.q)?cq:null;
  return (c&&c.n>=3?pfL("rwmonth",MOIS[m].replace(/^./,x=>x.toUpperCase())+", jusqu’ici",fbS(c.n,"cocktail"),mois(y,m)):p?pfL("rwmonth","Ton mois de "+MOIS[pM],fbS(p.n,"cocktail"),mois(pY,pM)):"")
    +(t?pfL("rwquarter","Tes 3 derniers mois",`${fbS(quarterCount(t.y,t.q),"cocktail")}, ${TRIM[t.q]} ${t.y}${t===cq?" jusqu’ici":""}`,` data-y="${t.y}" data-q="${t.q}"`):"")+(rewindEligible()?pfL("rewind","Zeste Rewind","Ton année en cocktails"):""); }

// ---------- la vue ----------
function vProfil(){ const V=carnetVerres(), B=bestList(), C=myCreations(), S1=pfBases(), k=x=>` data-k="${x}"`, n=(L,f)=>L.slice(0,PF_N).map(f).join("");
  return nav("Profil",`<button class="fb-plusb" data-a="settings" aria-label="Paramètres">${IC.gear}</button>`)+`<div class="cx pf">${pfGout()}`
    +(V.length?pfRangee("hist","Derniers verres",V.length,"carnet",n(V,pfVerre)):"")+(B.length?pfRangee("best","Tes préférés",B.length,"carnet",n(B,pfPref)):"")
    +(C.length?pfRangee("mine","Mes créations",C.length,"carnet",n(C,r=>cxVerre(r))+`<button class="cx-to" data-a="gocreate">En créer un autre</button>`):`<h2><b>Mes créations</b></h2><div class="pf-c"><button class="fb-ac" data-a="gocreate">Créer un cocktail</button></div>`)
    +pfRangee("tro","Trophées",troCompte(),"alltro",pfTrophees())
    +`<div class="pf-l">${pfRecaps()}${pfL("carnet","Familles explorées",pfFams()+" sur "+Object.keys(FAMILIES).length,k("fam"))}${S1.length?pfL("carnet","Tes spiritueux","Surtout "+lc(S1[0][0]),k("spi")):""}</div></div></div>`; }

// tout voir : les mêmes verres, en grille ; les familles et les spiritueux en lignes
const PF_T={best:"Tes préférés",hist:"Derniers verres",mine:"Mes créations",fam:"Familles explorées",spi:"Tes spiritueux"};
function carnetSheet(k){ feuille(()=>{ let b="";
    const V=k==="hist"?carnetVerres():k==="best"?bestList():k==="mine"?myCreations():[], f={hist:pfVerre,best:pfPref,mine:r=>cxVerre(r)}[k]; if(V.length) b=`<div class="fa-v cx-gr">${V.slice(0,60).map(f).join("")}</div>${V.length>60?`<p class="fa-p">Les 60 premiers sur ${V.length}.</p>`:""}`;
    if(k==="fam"){ const L=distinct(); b=Object.entries(FAMILIES).map(([f,t])=>{ const n=L.filter(id=>RMAP[id].fam===f).length; return `<button class="pf-r${n?"":" non"}" data-a="famgo" data-f="${f}"><span><b>${esc(t)}</b><i>${n?fbS(n,"recette")+(n>1?" préparées":" préparée"):"À découvrir"}</i></span>${FB_VA}</button>`; }).join(""); }
    if(k==="spi"){ const L=pfBases(); b=L.map(([n,c])=>`<div class="pf-b"><b>${esc(n)}</b><em>${c}</em><i style="width:${(c/L[0][1]*100).toFixed(1)}%"></i></div>`).join(""); }
    return {title:PF_T[k],body:`<div class="cx pf">${b||`<p class="fa-p">Rien pour l’instant : prépare et note quelques cocktails.</p>`}</div>`}; }); }
Object.assign(ACT,{ carnet:d=>carnetSheet(d.k), alltro:()=>allTrophiesSheet(), gocreate:()=>{ LT="compose"; closeAll(); changed(); switchTab("labo"); } });
