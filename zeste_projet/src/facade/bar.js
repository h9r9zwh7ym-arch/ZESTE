// ================= ZESTE 2.0, façade : l'écran Bar =================
// Une place par alcool, sur fond nu, en rangées qui glissent : spiritueux ; liqueurs, amers et vins ; softs et frais. Les bouteilles d'un même alcool s'empilent, celle en cours devant.
// Toucher une place ouvre le panneau du bas, à la couleur de la boisson : ce qu'il reste, la réglette du niveau, les verres possibles ;
// une pile s'y déplie, bouteille par bouteille. Toucher une deuxième place croise les deux.
// FB : sel ce qui est touché (types, dans l'ordre), u la bouteille choisie par type, idee l'idée d'achat ouverte,
// lv le dernier niveau dessiné de chaque bouteille (le liquide descend d'un rendu à l'autre), n le dernier compte du titre.
const FB={sel:[],u:{},idee:"",neuf:"",lv:{},vus:[],n:null,t:0};

// ---------- l'ordre des places ----------
const FB_CATS=["spirit","amaro","vin","liqueur","bitters","sirop","soft","jus","frais"];
const FB_DEVANT=("gin old_tom gin_rose gin_0 vodka vodka_vanille rhum_blanc rhum_ambre rhum_brun rhum_jam rhum_agricole rhum_epice cachaca tequila tequila_repo mezcal bourbon rye tennessee scotch islay irish "
  +"cognac calvados pisco kirsch williamine pflumli abricotine trasch grappa pastis absinthe vermouth_rouge vermouth_dry vermouth_blanc lillet porto porto_blanc sherry prosecco champagne cidre poire vin_blanc vin_rouge vin_rose sake prosecco_0").split(" ");
let FB_RANG=null;
function fbRang(id){ if(!FB_RANG){ FB_RANG={}; Object.keys(ING).forEach((k,i)=>{ const d=FB_DEVANT.indexOf(k); FB_RANG[k]=FB_CATS.indexOf(ING[k].cat)*1e4+(d<0?1e3+i:d); }); } return FB_RANG[id]; }
const fbRg=id=>ING[id].cat==="spirit"?0:["amaro","vin","liqueur","bitters"].includes(ING[id].cat)?1:2;
const FB_RANGS=["Spiritueux","Liqueurs, amers et vins","Softs et frais"];
// [nom, places] ; jusqu'à cinq bouteilles, une seule rangée d'alcools ; les idées d'achat au bout de la leur
function fbRangees(ids,I){ const R=[[],[],[]], D=[[],[],[]]; ids.forEach(id=>R[fbRg(id)].push(id)); I.forEach(b=>D[fbRg(b.id)].push(b)); const N=FB_RANGS.slice();
  if(R[0].length+R[1].length<6){ R[0]=R[0].concat(R[1]); D[0]=D[0].concat(D[1]); R[1]=[]; D[1]=[]; N[0]="Alcools"; }
  const T=R[2].concat(D[2].map(b=>b.id)), bas=!T.some(id=>ING[id].cat==="sirop"||LB_HAUTS.includes(id));      // que de petites bouteilles : la rangée remonte
  return N.map((n,k)=>[n,R[k].map(fbPlace).join("")+D[k].map(fbIdee).join(""),k===2&&bas]).filter(x=>x[1]); }
const fbIds=()=>Object.keys(S.stock).filter(id=>ING[id]&&!ING[id].basic).sort((a,b)=>fbRang(a)-fbRang(b));

// ---------- les cocktails : un par fiche ----------
const fbConnu=r=>POPIDX[r.id]==null?POPULAR.length:POPIDX[r.id];
const fbDans=(r,id)=>r.ing.some(i=>i.id===id&&i.r!=="opt");
// la tête de fiche si elle est dans la liste, sinon sa variante la plus connue
function fbFiches(L){ const F=new Map(); L.forEach(r=>{ const k=ficheDe(r.id), h=F.get(k); if(!h||r.id===k||(h.id!==k&&fbConnu(r)<fbConnu(h))) F.set(k,r); }); return [...F.values()]; }
// ce que compte le titre : faisable maintenant, sans les créations jamais testées
function fbFaisables(){ return memo("fbFaisables",()=>fbFiches(RECS.filter(r=>!r.cr&&status(r).ok))); }
// tes goûts d'abord, les classiques en appui ; les créations à la fin
const fbNote=r=>score(r)+(1-fbConnu(r)/POPULAR.length)*.5-(r.cr?9:0);
const fbTri=L=>fbFiches(L).sort((a,b)=>fbNote(b)-fbNote(a));
const fbTous=ids=>RECS.filter(r=>status(r).ok&&ids.every(id=>fbDans(r,id)));
function fbAvec(ids){ return fbTri(fbTous(ids)); }
const fbIng=L=>new Set(L.flatMap(r=>r.ing.filter(i=>i.r!=="opt").map(i=>i.id)));

// ---------- idées d'achat ----------
const idees=()=>S.settings.ideas!==false;
function ideesRegle(on){ S.settings.ideas=on; MEMO={}; changed(); }
// les cocktails de plus que le titre compterait avec cette bouteille
function fbGagne(id){ const b=bottleRecs().find(x=>x.id===id), F=new Set(fbFaisables().map(r=>ficheDe(r.id))); return b?fbTri(b.rs.filter(r=>!r.cr&&!F.has(ficheDe(r.id)))):[]; }
function fbIdees(){ return idees()? memo("fbIdees",()=>bottleRecs().filter(b=>S.stock[b.id]===undefined&&!ING[b.id].basic).map(b=>({id:b.id,n:fbGagne(b.id).length})).filter(b=>b.n>0).sort((a,b)=>b.n-a.n)) : []; }   // à gain égal, l'ordre de bottleRecs

// ---------- les mots ----------
const fbS=(n,m)=>n+" "+m+(n>1?"s":"");
const fbReste=(ml,n)=>ml<=0?"Vide":n<1?"Moins d’un verre":"Encore "+fbS(n,"verre");
const fbVerres=(ml,id)=>fbReste(ml,caveGlasses(ml,id)), fbTotal=id=>fbReste(caveSum(id),glassesLeft(id));   // une bouteille, toutes celles d'un alcool
const fbUrge=(id,l)=>l!=null&&(KEEP[id]<=4||l<=Math.ceil(KEEP[id]/4))?l:null;       // les courtes durées tout de suite, les longues dans leur dernier quart
const fbFin=l=>l<0?"Ouverte depuis longtemps : goûte avant de servir":l===0?"À finir aujourd’hui":l===1?"À finir d’ici demain":"À finir sous "+l+" jours";
const fbPleines=id=>caveOf(id).filter(b=>b.q>0);
const fbLa=id=>{ const b=caveBy(FB.u[id]); return b&&b.id===id?b:caveActive(id)||caveOf(id)[0]||null; };   // la bouteille choisie, sinon celle en cours

// ---------- dessins : le niveau affiché part du dernier niveau vu, puis rejoint le vrai ----------
function fbBt(b){ const k=b.q/b.v, a=FB.lv[b.u]; FB.vus.push([b.u,k]); return btSVG(b.id,a==null?k:a,{n:b.n})||omSVG(b.id); }
function fbNiv(b,k){ const h=btHabit(b.id,b.n); if(h) document.querySelectorAll(`[data-u="${CSS.escape(b.u)}"] .niv`).forEach(n=>{ n.style.transform=`translateY(${btY(BT_FORMES[h.sh],k).toFixed(1)}px)`; }); }
function fbAnime(){ const V=FB.vus.filter(([u,k])=>FB.lv[u]!=null&&FB.lv[u]!==k); FB.vus.forEach(([u,k])=>{ FB.lv[u]=k; }); FB.vus=[]; if(!V.length) return;
  void document.body.offsetHeight; V.forEach(([u])=>{ const b=caveBy(u); if(b) fbNiv(b,b.q/b.v); }); }

// ---------- une place ----------
const fbJ=l=>l==null?"":`<span class="fb-j">${l>0?l+" j":l?"!":"auj."}</span>`;
const fbB=(a,id,o)=>`<button class="fb-b${o.vide?" vide":""}" data-a="${a}" data-id="${id}" aria-pressed="false" aria-label="${esc(o.lab)}"><span class="fb-d${o.n>1?" n"+Math.min(3,o.n):""}">${o.d}</span>${o.p||""}<span class="fb-t"><span class="fb-n">${esc(o.t)}</span>${o.s?`<i>${esc(o.s)}</i>`:""}</span></button>`;
function fbPlace(id){ const nom=caveType(id);
  if(!caveHas(id)) return S.stock[id]===1? fbB("fbsel",id,{d:dsSVG(id,1),t:nom,lab:nom}) : fbB("fbsel",id,{vide:1,d:omSVG(id),t:nom,s:"fini",lab:nom+", il n’y en a plus"});
  const L=caveOrder(id), n=L.length; if(!n) return fbB("fbsel",id,{vide:1,d:omSVG(id),t:nom,s:"vide",lab:nom+", vide"});
  const l=fbUrge(id,keepLeft(id)), b=L[0], seul=n<2, t=seul?caveLabel(b):nom, s=seul?(b.n?nom:""):n+" bouteilles";
  return fbB("fbsel",id,{n,t,s,d:L.slice(0,3).map((x,k)=>`<span class="${k?"k"+k:"av"}" data-u="${esc(x.u)}">${fbBt(x)}</span>`).reverse().join(""),
    p:fbJ(l),
    lab:[t,s,fbTotal(id).toLowerCase(),l==null?"":fbFin(l).toLowerCase()].filter(Boolean).join(", ")}); }
const fbIdee=b=>fbB("fbidee",b.id,{vide:1,d:omSVG(b.id),p:`<span class="fb-plus">+${b.n}</span>`,t:caveType(b.id),lab:caveType(b.id)+", idée d’achat, "+fbS(b.n,"cocktail")+" de plus"});

// ---------- le panneau : {col, html} ----------
const FB_X=`<button class="fb-x" data-a="fbclear" aria-label="Fermer"><svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3L17 17M17 3L3 17" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>`;
const FB_PLUS=`<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2V18M2 10H18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const FB_VA=`<svg class="fb-va" width="10" height="16" viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2L8 8L2 14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const fbV=(r,s,a)=>`<button class="fb-v${s?" loin":""}" data-a="${a||"rec"}" data-id="${r.id}">${gvSVG(r)}<span>${esc(r.n)}</span>${s||r.cr?`<i>${esc(s||"à tester")}</i>`:""}</button>`;
const fbVs=h=>h?`<div class="fb-vs">${h}</div>`:"";
const fbAc=(a,id,t)=>`<button class="fb-ac" data-a="${a}" data-id="${id}">${t}</button>`;
// « Sec » : un verre de la bouteille choisie, sans rien
const FB_VERRE={prosecco:"flute",champagne:"flute",prosecco_0:"flute"};
const fbVerre=b=>gvSVG({g:FB_VERRE[b.id]||(ING[b.id].cat==="vin"?"vin":"rocks"),ice:"none",col:btFond(b.id,b.n),gar:""});
const fbSec=b=>`<button class="fb-v" data-a="fbsec" data-u="${esc(b.u)}" aria-label="${ING[b.id].cat==="vin"?"Un verre":"Sec"}, ${fmtMl(secDose(b.id))}">${fbVerre(b)}<span>${ING[b.id].cat==="vin"?"Un verre":"Sec"}</span></button>`;
const fbReglette=b=>`<div class="fb-l" data-u="${esc(b.u)}" style="--q:${(b.q/b.v*100).toFixed(1)}%"><input type="range" class="fb-ni" min="0" max="${b.v}" step="10" value="${b.q}" data-u="${esc(b.u)}" aria-label="Niveau, ${esc(caveLabel(b))}" aria-valuetext="${fmtMl(b.q)}"><i></i></div>`;
const fbLigne=(b,plus)=>{ const k=fbPleines(b.id).length; return !plus?fbVerres(b.q,b.id):k<2?fbTotal(b.id):(glassesLeft(b.id)?fbTotal(b.id):"Un fond")+" dans "+k+" bouteilles"; };
// rien de faisable avec : ce à quoi il ne manque qu'une chose, et laquelle
const fbPresque=id=>fbTri(RECS.filter(r=>!r.cr&&fbDans(r,id)&&status(r).miss.length===1)).slice(0,8).map(r=>fbV(r,"il manque "+art(status(r).miss[0]))).join("");
const fbRien=h=>h?fbVs(h):`<p class="fb-rien">Aucun cocktail avec pour l’instant.</p>`;
const fbTete=(d,h,n)=>`<div class="fb-ct"><div class="fb-cb n${n||1}">${d}</div><div class="fb-ci">${h}</div>${FB_X}</div>`;
function fbPanneau(){ const sel=FB.sel;
  if(FB.idee){ const id=FB.idee, L=fbGagne(id);
    return {col:btFond(id,""),html:fbTete(`<span>${omSVG(id)}</span>`,`<h2>${esc(caveType(id))}</h2><p class="fb-tx">${fbS(L.length,"cocktail")} de plus avec</p>`)+fbVs(L.map(r=>fbV(r)).join(""))+`<div class="fb-as">${fbAc("fbjai",id,"Je l’ai")}${fbAc("fbidoff",id,"Masquer les idées")}</div>`}; }
  if(!sel.length) return null;
  const id=sel[sel.length-1];
  if(sel.length>1){ const L=fbAvec(sel), D=sel.slice(-3);
    return {col:btFond(id,(fbLa(id)||{}).n),html:fbTete(D.map(i=>{ const b=caveHas(i)&&fbLa(i); return b?`<span data-u="${esc(b.u)}">${fbBt(b)}</span>`:`<span>${dsSVG(i,1)}</span>`; }).join(""),
      `<h2>${sel.map(i=>esc(caveType(i))).join(" + ")}</h2><p class="fb-tx">${fbS(L.length,"cocktail")} ${L.length>1?"possibles":"possible"}</p>`,D.length)+fbVs(L.map(r=>fbV(r)).join(""))}; }
  if(!caveHas(id)){ const on=S.stock[id]===1, L=on?fbAvec([id]):[];
    return {col:btFond(id,""),html:fbTete(`<span>${on?dsSVG(id,1):omSVG(id)}</span>`,`<h2><button data-a="ing" data-id="${id}">${esc(caveType(id))}${FB_VA}</button></h2><p class="fb-tx">${on?"Tu en as":"Tu n’en as plus"}</p>`)
      +(on?fbRien(L.map(r=>fbV(r)).join("")||fbPresque(id)):"")+`<div class="fb-as">${fbAc("fbsoft",id,on?"Je n’en ai plus":"J’en ai racheté")}${on?"":fbAc("fbretire",id,"Retirer du bar")}</div>`}; }
  const U=caveOf(id), b=fbLa(id), pile=U.length>1, plein=caveSum(id)>0, l=fbUrge(id,caveKeep(b)), nom=pile?caveType(id):caveLabel(b);
  const tete=`<h2><button ${pile?`data-a="ing" data-id="${id}"`:`data-a="bt" data-u="${esc(b.u)}"`}>${esc(nom)}${FB_VA}</button></h2>${!pile&&b.n?`<p class="fb-ty">${esc(caveType(id))}</p>`:""}<p class="fb-tx">${fbLigne(b,pile)}</p>${l==null?"":`<p class="fb-fin">${fbFin(l)}</p>`}`;
  const L=plein?fbAvec([id]):[], sert=b.q>0?b:caveActive(id), sec=plein&&sert&&secOk(id)?fbSec(sert):"";
  return {col:btFond(id,b.n),html:(pile? `<div class="fb-ct pile"><div class="fb-ci">${tete}</div>${FB_X}</div><div class="fb-us${FB.neuf===id?" ecarte":""}" role="group" aria-label="Tes bouteilles de ${esc(lc(caveType(id)))}">${U.map((x,k)=>`<button class="fb-u" data-a="fbchoix" data-u="${esc(x.u)}" aria-pressed="${x===b}" style="--i:${k}"><span class="fb-d">${x.q>0?fbBt(x):omSVG(x.id)}</span>${fbJ(fbUrge(id,caveKeep(x)))}<span class="fb-n">${esc(caveLabel(x))}${x===b?FB_VA:""}</span><i>${esc(fbCourt(x))}</i>${caveGouts(x).length?`<i class="fb-go2">${btGouts(caveGouts(x).slice(0,2))}</i>`:""}</button>`).join("")}</div>${fbReglette(b)}`
      : fbTete(`<span data-u="${esc(b.u)}">${b.q>0?fbBt(b):omSVG(id)}</span>`,tete+fbReglette(b)))
    +(plein?fbRien(sec+(L.map(r=>fbV(r)).join("")||fbPresque(id))):"")
    +(b.q>0?"":`<div class="fb-as">${fbAc("fbrachat",id,"J’en ai racheté")}${fbAc("fbretire",id,"Retirer du bar")}</div>`)}; }
const fbCourt=b=>{ const n=caveGlasses(b.q,b.id); return b.q<=0?"vide":n<1?"un fond":fbS(n,"verre"); };
const fbCo=(P,k)=>`<section class="fb-co fnd${k?" "+k:""}" style="${fondStyle(P.col)}" aria-label="Ce que tu as touché">${P.html}</section>`;
const FB_REPOS=()=>ACT.fbsers?`<div class="fb-re"><button class="fb-go" data-a="fbsers">Je me sers</button></div>`:"";

// ---------- la vue ----------
const fbSous=()=>{ const n=barCount(); return n>1?`avec tes ${n} bouteilles`:n?"avec ta bouteille":"Ajoute tes bouteilles, le reste suit."; };
function vBar(){ caveSync(); FB.vus=[]; const ids=fbIds();
  FB.sel=FB.sel.filter((id,k,a)=>S.stock[id]!==undefined&&(a.length<2||has(id))); if(FB.idee&&(S.stock[FB.idee]!==undefined||!idees())) FB.idee="";
  const plus=`<button class="fb-plusb" data-a="addsheet" aria-label="Ajouter une bouteille">${FB_PLUS}</button>`, I=fbIdees().slice(0,ids.length?3:6);
  if(!ids.length) return `<div class="fb nu"><header class="fb-h"><div><h1>Ton bar est vide</h1><p>Ajoute tes bouteilles : tu verras tout ce que tu peux en faire.</p></div></header>${I.length?`<div class="fb-g">${I.map(fbIdee).join("")}</div>`:""}<div class="fb-bas">${fbPanneau()?fbCo(fbPanneau()):`<div class="fb-re"><button class="fb-go" data-a="addsheet">Ajouter une bouteille</button></div>`}</div></div>`;
  const P=fbPanneau(), n=FB.n==null?fbFaisables().length:FB.n;
  return `<div class="fb"><header class="fb-h"><div><h1>${fbS(n,"cocktail")}</h1><p>${fbSous()}</p></div>${plus}</header>${fbRangees(ids,I).map(([n,h,b])=>`<div class="fb-ra${b?" bas":""}" data-ra="${n}" role="group" aria-label="${n}">${h}</div>`).join("")}<p class="fb-sr" id="fb-dit" role="status"></p><div class="fb-bas">${P?fbCo(P):FB_REPOS()}</div></div>`; };
// le titre va du dernier compte au nouveau
function fbTitre(){ const h=document.querySelector("#v-bar .fb:not(.nu) h1"); if(!h) return; const n=fbFaisables().length, de=FB.n==null?n:FB.n, t0=performance.now(), tour=++FB.t; FB.n=n;
  const p=document.querySelector("#v-bar .fb-h p"); if(p) p.textContent=fbSous(); if(de===n||!FX("reveal")){ h.textContent=fbS(n,"cocktail"); return; }
  const pas=t=>{ if(tour!==FB.t) return; const k=Math.min(1,(t-t0)/420); h.textContent=fbS(Math.round(de+(n-de)*(1-Math.pow(1-k,3))),"cocktail"); if(k<1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }
// ce qui est touché, et ce qui ne va pas avec
function fbClasses(){ const V=document.getElementById("v-bar"), un=FB.idee||FB.sel.some(id=>has(id)), C=FB.idee?fbIng(fbGagne(FB.idee)):fbIng(FB.sel.length?fbTous(FB.sel):[]);
  V.querySelectorAll(".fb-b").forEach(b=>{ const id=b.dataset.id, on=FB.idee===id||FB.sel.includes(id); b.setAttribute("aria-pressed",on); b.classList.toggle("non",!!un&&!on&&!C.has(id)); }); }
// chaque rangée qui glisse (data-ra) garde sa place d'un rendu à l'autre
function raGarde(el,f){ const X={}, L=()=>el.querySelectorAll("[data-ra]"); L().forEach(e=>{ X[e.dataset.ra]=e.scrollLeft; }); const r=f(); L().forEach(e=>{ if(X[e.dataset.ra]) e.scrollLeft=X[e.dataset.ra]; }); return r; }
{ const _rv=renderView; renderView=function(t){ const v=document.getElementById("v-"+t), r=v?raGarde(v,()=>_rv.apply(this,arguments)):undefined; if(t==="bar"){ fbHaut(); fbClasses(); fbAnime(); fbTitre(); fbDerriere(); } return r; }; }

// ---------- redessiner le bas seulement (la grille ne bouge pas) ----------
const fbVient=B=>{ const e=B.firstElementChild; if(e) e.classList.add("vient"); };      // le bouton du bas revient en douceur
function fbPaint(){ const V=document.getElementById("v-bar"), B=V&&V.querySelector(".fb-bas"); if(!B) return; fbClasses(); const P=fbPanneau(), co=B.querySelector(".fb-co:not(.part)");
  if(P&&co){ co.style.cssText=fondStyle(P.col); co.innerHTML=P.html; } else if(P){ B.style.minHeight=""; B.innerHTML=fbCo(P,"neuf"); }
  else if(co){ const h=co.offsetHeight; co.classList.add("part"); B.style.minHeight=h+"px"; void B.offsetHeight;    // la page se referme en douceur, même tout en bas
    setTimeout(()=>{ if(!co.isConnected) return; co.remove(); B.innerHTML=V.querySelector(".fb.nu")?`<div class="fb-re"><button class="fb-go" data-a="addsheet">Ajouter une bouteille</button></div>`:FB_REPOS(); fbVient(B); B.style.minHeight="0px"; },REDUCED.matches?0:200); }
  fbHaut(); FB.neuf=""; fbAnime(); fbDerriere(); const d=document.getElementById("fb-dit"), c=B.querySelector(".fb-co:not(.part)"); if(d) d.textContent=P&&c?[c.querySelector("h2").textContent,c.querySelector(".fb-tx").textContent,fbS(c.querySelectorAll('.fb-v[data-a="rec"]').length,"cocktail")+" en bas de l’écran"].join(", "):""; }
// petit écran et gros texte : un panneau plus haut que la place libre défile au lieu de sortir par le haut
function fbHaut(vue){ const V=vue||document.getElementById("v-bar"), c=V.querySelector(".fb-co:not(.part)"); if(!c) return; c.classList.remove("haut"); c.style.maxHeight=""; const h=V.clientHeight-parseFloat(getComputedStyle(V).paddingBottom)-parseFloat(getComputedStyle(c).marginBottom)-6; if(c.offsetHeight>h){ c.classList.add("haut"); c.style.maxHeight=h+"px"; } }
// l'écran tourne : la hauteur du panneau suit ; depuis un autre onglet, le Bar se repeindra en s'ouvrant
{ let a=0; window.addEventListener("resize",()=>{ a=a||requestAnimationFrame(()=>{ a=0; const V=document.getElementById("v-bar"); if(!V||!V.querySelector(".fb")) return; if(!V.clientHeight){ dirty.bar=1; return; } fbHaut(); fbDerriere(); }); }); }
// le bord du panneau une fois posé, et les bouteilles qui en dépassent
const fbBord=(V,c)=>V.getBoundingClientRect().bottom-parseFloat(getComputedStyle(V).paddingBottom)-c.offsetHeight-parseFloat(getComputedStyle(c).marginBottom);
function fbDepasse(V,c){ const y=fbBord(V,c), h=c.getBoundingClientRect().top; return getComputedStyle(c).overflowY!=="visible"?[]:[...c.querySelectorAll(".fb-cb svg")].map(s=>s.getBoundingClientRect()).filter(s=>s.top<h).map(s=>({l:s.left,r:s.right,t:y+s.top-h})); }
// un nom de l'étagère qui se trouve juste derrière elles s'efface : les deux se mêlaient
function fbDerriere(){ const V=document.getElementById("v-bar"), c=V&&V.querySelector(".fb-co:not(.part)"), T=c?fbDepasse(V,c):[], y=c?fbBord(V,c):0; if(!V) return;
  V.querySelectorAll(".fb-ra .fb-n,.fb-ra .fb-t>i").forEach(e=>{ const r=T.length&&e.getBoundingClientRect(); e.classList.toggle("sous",!!r&&T.some(s=>r.left<s.r&&r.right>s.l&&r.top<y&&r.bottom>s.t)); }); }
{ let a=0; document.addEventListener("scroll",e=>{ if(e.target.id!=="v-bar"||a) return; a=requestAnimationFrame(()=>{ a=0; fbDerriere(); }); },{capture:true,passive:true}); }
// une place au bord de sa rangée : elle glisse en entier à l'écran
function raMontre(b){ const e=b&&b.parentElement; if(!e||e.scrollWidth<=e.clientWidth) return; const r=b.getBoundingClientRect(), z=e.getBoundingClientRect(), g=r.left-z.left-10, d=r.right-z.right+28;
  if(g<0||d>0) e.scrollBy({left:g<0?g:d,behavior:REDUCED.matches?"auto":"smooth"}); }
// la bouteille touchée ne reste pas cachée sous le panneau
function fbMontre(id,vue){ const V=vue||document.getElementById("v-bar"), b=V&&V.querySelector(`.fb-b[data-id="${id}"]`), B=V&&V.querySelector(".fb-bas"), c=B&&B.querySelector(".fb-co"); if(b&&!vue) raMontre(b); if(!b||!c) return;
  const r=b.getBoundingClientRect(), v=V.getBoundingClientRect(), p=B.getBoundingClientRect(); if(p.left>=r.right) return;          // paysage : le panneau est à côté
  const haut=Math.min(fbBord(V,c),...fbDepasse(V,c).filter(s=>r.left<s.r&&r.right>s.l).map(s=>s.t))-6, d=r.bottom-haut; if(d>0) V.scrollBy({top:Math.min(d,Math.max(0,r.top-v.top-4)),behavior:REDUCED.matches?"auto":"smooth"}); }

// ---------- toucher ----------
function fbSel(id){ const k=FB.sel.indexOf(id), vide=caveHas(id)?!(caveSum(id)>0):S.stock[id]!==1; FB.idee="";
  if(k>=0) FB.sel.splice(k,1); else { if(vide||(FB.sel.length&&!fbIng(fbTous(FB.sel)).has(id))) FB.sel=[]; FB.sel.push(id); delete FB.u[id]; FB.neuf=id; }
  fbPaint(); if(k<0) fbMontre(id); }
function fbChoix(u){ const b=caveBy(u); if(!b) return; if(fbLa(b.id)===b&&FB.sel.length) return btSheet(u); FB.u[b.id]=u; const x=document.querySelector("#v-bar .fb-us"), g=x?x.scrollLeft:0; fbPaint(); const y=document.querySelector("#v-bar .fb-us"); if(y) y.scrollLeft=g; }
function fbClear(){ FB.sel=[]; FB.idee=""; fbPaint(); }

// ---------- le niveau, à la réglette ----------
// pendant le geste : seuls le dessin et le texte suivent ; au lâcher, la cave est mise à jour
const fbAutour=e=>e.closest(".bt-h,.fb-co");
function fbGlisse(u,ml,h){ const b=caveBy(u), R=h&&h.querySelector(".fb-l"); if(!b||!R) return; ml=Math.max(0,Math.min(b.v,Math.round(ml/10)*10)); const i=R.querySelector("input"); i.value=ml; i.setAttribute("aria-valuetext",fmtMl(ml)); R.style.setProperty("--q",(ml/b.v*100).toFixed(1)+"%");
  fbNiv(b,ml/b.v); const t=h.querySelector(".fb-tx"); if(t) t.textContent=fmtMl(ml)+(ml?", "+fbS(caveGlasses(ml,b.id),"verre"):""); return ml; }
function fbPose(u,ml,h){ const b=caveBy(u); if(!b) return; const q=b.q, o=b.o, avant=has(b.id); caveSet(u,ml); FB.lv[u]=b.q/b.v; if(h&&h.closest(".sheet")) changed(); else softChanged();
  const e=document.querySelector(`#v-bar .fb-b[data-id="${b.id}"]`); if(e) e.outerHTML=fbPlace(b.id); fbTitre();
  if(has(b.id)!==avant||(b.q>0)!==(q>0)) fbPaint(); else { fbClasses(); fbAnime(); const t=document.querySelector("#v-bar .fb-co .fb-tx"), n=document.querySelector(`#v-bar .fb-u[data-u="${CSS.escape(u)}"] i`); if(t) t.textContent=fbLigne(b,caveOf(b.id).length>1); if(n) n.textContent=fbCourt(b); }
  if(b.q<=0&&q>0) toast(caveLabel(b)+" : bouteille vide",{action:{label:"Annuler",fn:()=>{ const x=caveBy(u); if(!x) return; x.q=q; x.o=o; caveDerive(x.id); changed(); }}}); }
document.addEventListener("input",e=>{ if(e.target.classList&&e.target.classList.contains("fb-ni")) fbGlisse(e.target.dataset.u,+e.target.value,fbAutour(e.target)); });
document.addEventListener("change",e=>{ if(e.target.classList&&e.target.classList.contains("fb-ni")) fbPose(e.target.dataset.u,+e.target.value,fbAutour(e.target)); });
// le doigt peut partir de n'importe où sur la réglette, et c'est son déplacement qui compte : la toucher ne change rien
let FBG=null;
document.addEventListener("pointerdown",e=>{ const l=e.target.closest&&e.target.closest(".fb-l"); if(!l||(e.pointerType==="mouse"&&e.button!==0)) return; const b=caveBy(l.dataset.u); if(!b) return; FBG={l,b,h:fbAutour(l),x:e.clientX,y:e.clientY,q:b.q,w:l.clientWidth,id:e.pointerId,ml:null}; },{passive:true});
document.addEventListener("pointermove",e=>{ const g=FBG; if(!g||e.pointerId!==g.id) return; const dx=e.clientX-g.x; if(g.ml==null){ if(Math.abs(dx)<4) return; if(Math.abs(e.clientY-g.y)>Math.abs(dx)*1.4){ FBG=null; return; } try{ g.l.setPointerCapture(g.id); }catch(_){} g.l.classList.add("tenu"); document.body.classList.add("fb-tire"); }
  const av=g.ml; g.ml=fbGlisse(g.b.u,g.q+dx/g.w*g.b.v,g.h); if(av!=null&&(g.ml<=0)!==(av<=0)&&typeof SND!=="undefined"&&SND.tap) SND.tap(); },{passive:true});
["pointerup","pointercancel"].forEach(k=>document.addEventListener(k,e=>{ const g=FBG; if(!g||e.pointerId!==g.id) return; FBG=null; g.l.classList.remove("tenu"); document.body.classList.remove("fb-tire"); if(g.ml==null) return; if(k==="pointerup") fbPose(g.b.u,g.ml,g.h); else { fbGlisse(g.b.u,g.q,g.h); if(g.h.closest("#v-bar")) fbPaint(); else refreshSheets(); } },{passive:true}));

// ---------- actions ----------
Object.assign(ACT,{
  fbsel:d=>fbSel(d.id), fbchoix:d=>fbChoix(d.u), fbclear:()=>fbClear(),
  fbidee:d=>{ FB.sel=[]; FB.idee=FB.idee===d.id?"":d.id; fbPaint(); if(FB.idee) fbMontre(d.id); },
  fbsec:d=>{ const ref=servirSec(d.u); if(ref) recuShow(ref); },
  fbrachat:d=>{ const b=fbLa(d.id); if(b) btRachat(b.u); },
  fbsoft:d=>ACT.toggle({id:d.id}),
  // retire la bouteille vide choisie, ou le soft
  fbretire:d=>{ const id=d.id, b=caveHas(id)&&fbLa(id), v=S.stock[id]; if(b) return btRetire(b.u); delete S.stock[id]; FB.sel=[]; changed();
    toast(caveType(id)+" retiré du bar",{action:{label:"Annuler",fn:()=>{ S.stock[id]=v; changed(); }}}); },
  setideas:()=>ideesRegle(!idees()),
  fbidoff:()=>{ FB.idee=""; ideesRegle(false); toast("Idées d’achat masquées. Tu les retrouves dans Paramètres.",{action:{label:"Annuler",fn:()=>ideesRegle(true)}}); },
  // une idée d'achat déjà chez toi
  fbjai:d=>{ const id=d.id, b=caveHas(id)?caveAdd(id):null; if(!b){ S.stock[id]=1; markBought(id); } FB.idee=""; FB.sel=[id]; FB.neuf=""; changed(); fbMontre(id);
    toast(caveType(id)+" : dans ton bar",{action:{label:"Annuler",fn:()=>{ if(b) caveDel(b.u); else delete S.stock[id]; FB.sel=[]; changed(); }}}); }
});
["fbsec","fbrachat","fbsoft","fbjai"].forEach(k=>HAPTIC.add(k));
// les basiques (citron, sucre, œuf…) n'ont pas de bouteille : ils se règlent avec le bar, dans Paramètres, comme les idées d'achat
{ const g=SET_GROUPS.bar, corps=g[2]; g[2]=()=>{ const L=BASICS.filter(id=>ING[id]&&!ING[id].al); return corps()+`<div class="gh">Ton bar</div><div class="group">${srow("reco","Idées d’achat",sw(idees(),"setideas","Idées d’achat"))}${srow("home","Toujours chez toi",`<span class="val">${L.filter(has).length} sur ${L.length}</span>`,"basics")}</div>`; }; }
