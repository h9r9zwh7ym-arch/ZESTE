// ================= ZESTE 2.0, façade : le Labo =================
// Tes bouteilles sur fond nu. Toucher verse une dose, garder le doigt verse sans arrêt, et le verre se remplit à son vrai niveau.
// La couleur, la méthode, le verre, la glace et le décor suivent le mélange. Un conseil au plus à la fois ; la note se découvre en servant.
// L'écran n'est peint en entier qu'une fois : ensuite, seul ce qui a changé bouge (un champ ouvert ou un doigt posé n'est jamais coupé).

const LB_FRAIS=["citron","citron_vert","sirop_sucre","sirop_miel","blanc_oeuf","menthe"];
const LB={v:new Set(),g:"",bas:0};      // v : tout ce qui a été versé depuis le dernier verre vide ; g : la grille dessinée ; bas : montrer la dernière ligne
const lbVue=()=>document.getElementById("v-labo");

// ---------- les mots ----------
const lbQ=i=>fmtQ({q:i.q,u:i.u||unitOf(i.id)});
const lbDe=id=>de(reMin(id));
const LB_M={shake:"Au shaker",stir:"Au verre à mélange",build:"Dans le verre"};
const lbNom=(L,k)=>(L.find(x=>x[0]===k)||L[0])[1];
function lbService(){ const M=mixState(), {g,ice}=labGlass(); return [LB_M[M.m]||LB_M.build,lbNom(LGLASS,g)+(ice==="none"?"":ice==="pilee"?", glace pilée":", "+lc(lbNom(LICE,ice))),M.gar.length>1?M.gar.length+" décors":M.gar.length?LGARTXT[M.gar[0]]:""].filter(Boolean); }

// ---------- le verre, à son niveau ----------
const lbVerre=(o)=>{ const M=mixState(), {g,ice}=labGlass(); return Object.assign({g,ice,col:labBlendCol(mixItems()),gar:M.gar.map(k=>LGARTXT[k]).join(", ")},o); };
const lbPlein=()=>{ const M=mixState(), {g,ice}=labGlass(); return Math.min(1,labVol(mixItems(),M.m,ice)/labAvail(g,ice)); };

// ---------- la grille : tes bouteilles, le frais, et « Autre » ----------
const LB_AUTRE=`<button class="fb-b" data-a="mixadd" aria-label="Verser autre chose"><span class="fb-d lb-au">${FB_PLUS}</span><span class="fb-t"><span class="fb-n">Autre</span></span></button>`;
const lbPlace=id=>fbB("mixpour",id,{d:reBt(has(id)?id:"",id),t:caveType(id),lab:caveType(id)});
function lbGrille(){ const I=mixState().items; if(!I.length) LB.v.clear(); I.forEach(i=>LB.v.add(i.id)); const B=fbIds().filter(has), plus=[...LB.v].filter(id=>!B.includes(id)&&!LB_FRAIS.includes(id));
  const G=B.concat(plus.filter(id=>!ING[id].basic)).sort((a,b)=>fbRang(a)-fbRang(b)), F=LB_FRAIS.filter(id=>has(id)||LB.v.has(id)).concat(plus.filter(id=>ING[id].basic));
  return (G.length?`<div class="fb-g" role="group" aria-label="Tes bouteilles">${G.map(lbPlace).join("")}</div>`:"")+`<div class="fb-g frais" role="group" aria-label="Frais et sucre">${F.map(lbPlace).join("")}${LB_AUTRE}</div>`; }
// ce qui est dans le verre : la bouteille grandit, sa dose s'écrit sous son nom
function lbDoses(V){ const I=mixState().items; V.querySelectorAll('.fb-b[data-a="mixpour"]').forEach(b=>{ const it=I.find(i=>i.id===b.dataset.id), t=b.querySelector(".fb-t"), q=it?lbQ(it):""; let i=t.querySelector("i"); b.setAttribute("aria-pressed",!!it);
  if(q&&!i){ i=document.createElement("i"); t.appendChild(i); } if(i){ if(!q) i.remove(); else if(i._h!==q){ i.textContent=q; i._h=q; } } b.setAttribute("aria-label",caveType(b.dataset.id)+(q?", "+q:"")); }); }

// ---------- un conseil au plus : ce qui déborde, puis la méthode, puis la correction qui rapporte le plus ----------
const LB_POURQUOI={vin:"Un apéritif au vin se prépare dans le verre.",fizz:"Secouées, les bulles s’en vont.",long:"Un long drink se prépare dans le verre.",clair:"Rien que des alcools : remué, il reste limpide.",acid:"L’agrume demande à être secoué.",jus:"Le jus se mélange mieux secoué.",cafe:"Secoué, le café mousse.",oeuf:"L’œuf et la crème doivent mousser."};
const LB_METH={shake:"Passe-le au shaker",stir:"Remue-le au lieu de le secouer",build:"Construis-le dans le verre"};
function lbConseil(A,SC,defi){ const c=(d,t,w)=>`<button class="lb-c" ${d}><b>${esc(t)}</b><span>${esc(w)}</span></button>`;
  if(SC.fill>1.02) return c('data-a="mixfit"',"Ajuste au verre","Ça déborde de "+fmtMl(A.met.vol-SC.avail)+"."); if(SC.none) return "";
  const m=labMethodTip(); if(m) return c(`data-a="mm" data-m="${m.m}"`,LB_METH[m.m],LB_POURQUOI[m.why]||""); if(SC.score>=85&&!(defi&&SC.score<defi.min)) return "";
  const f=labBestFixes(A)[0]; if(!f) return ""; const d=fixToDiag(f), q=x=>fmtQ({q:x,u:unitOf(f.id)});
  return c(`data-a="mixfix" data-id="${f.id}" data-q="${d.fix.q}"`,f.set!=null?`Réduis ${reLe(f.id)} à ${q(f.set)}`:`Ajoute ${q(f.add)} ${lbDe(f.id)}`,FIX_WHY[f.k]); }
// le défi relevé : la première condition qui manque, ou « prêt »
function lbDefi(c,A,SC){ if(!c) return ""; const L=chalCheck(c,A,SC), k=L.findIndex(x=>!x[1]), t=k<0?"prêt à servir":k===L.length-1?"il manque quelques points":lc(L[k][0]); return `<button class="lb-f" data-a="lbdefis"><span><b>${esc(c.t)}</b> : ${esc(t)}</span>${FB_VA}</button>`; }

// ---------- le panneau, en morceaux : chacun n'est réécrit que s'il a changé ----------
const lbLigne=(it,k)=>`<div class="lb-d" data-id="${it.id}"><span>${esc(caveType(it.id))}</span><span class="rc-n"><button class="rc-p" data-a="mixq" data-k="${k}" data-d="-1" aria-label="Moins ${esc(lbDe(it.id))}">${RC_MOINS}</button><button class="lb-q" data-a="mixqedit" data-k="${k}">${esc(lbQ(it))}</button><button class="rc-p" data-a="mixq" data-k="${k}" data-d="1" aria-label="Plus ${esc(lbDe(it.id))}">${RC_PLUS}</button></span></div>`;
const lbPaire=id=>`<button class="fb-u" data-a="mixadd1" data-id="${id}" aria-label="Ajouter ${esc(reDu(id))}"><span class="fb-d">${reBt(has(id)?id:"",id)}</span><span class="fb-n">${esc(caveType(id))}</span></button>`;
// un texte et sa flèche, collée au dernier mot : jamais seule à la ligne
const lbVa=t=>{ const i=t.lastIndexOf(" ")+1; return `${esc(t.slice(0,i))}<i>${esc(t.slice(i))}${FB_VA}</i>`; };
// vite : pendant qu'on verse, sans conseil (chacun note une vingtaine de mélanges)
function lbPanneau(vite){ const M=mixState(), I=mixItems(); if(!I.length) return null; if(vite) LAB_EVAL++; let A,SC; try{ A=analyze(); SC=labScore(A); } finally{ if(vite) LAB_EVAL--; }
  const r=M.de&&RMAP[M.de], S3=lbService(), defi=chalActive(), P={col:labBlendCol(I),r:lbVerre(),k:lbPlein(),non:!!SC.none};
  P.t=(SC.none?`<h2>Et avec ça ?</h2>`:`<h2 style="--l:${acLarge(labGrade(SC.score)[0]).toFixed(2)}"><button data-a="lbana">${lbVa(labGrade(SC.score)[0])}</button></h2>`)+`<p class="fb-tx">${A.met.abv<.5?"Sans alcool":Math.round(A.met.abv)+" % d’alcool"}, ${fmtMl(A.met.vol)}</p>${r?`<p class="fb-ty">D’après ${esc(coLe(r))}</p>`:""}`;
  P.s=S3.map(t=>`<span>${lbVa(t)}</span>`).join(""); P.dit="Service : "+lc(S3.join(", "))+". Changer";
  if(!vite) P.m=lbDefi(defi,A,SC)+lbConseil(A,SC,defi)+(SC.none?`<div class="fb-us">${pairings(I).map(lbPaire).join("")}</div>`:"");
  P.b=SC.none?"":`<button class="fb-ac" data-a="mixsave">Enregistrer</button><button class="fb-go" data-a="mixserve">Servir</button>`; return P; }
const LB_X=FB_X.replace('data-a="fbclear" aria-label="Fermer"','data-a="mixclear" aria-label="Vider le verre"');
const lbSvg=P=>reVerre(P.r,{niv:P.k}), lbSig=P=>[P.r.g,P.r.ice,P.r.gar].join("|");
const lbCo=(P,k)=>`<section class="fb-co lb-co fnd${k?" "+k:""}" style="${fondStyle(P.col)}" aria-label="Ton mélange"><div class="lb-h"><button class="lb-v" data-a="lbserv" aria-label="${esc(P.dit)}"><span class="lb-g">${lbSvg(P)}</span><span class="lb-s">${P.s}</span></button><div class="lb-t">${P.t}</div>${LB_X}<div class="lb-l">${mixState().items.map(lbLigne).join("")}</div></div><div class="lb-m">${P.m||""}</div><div class="lb-b">${P.b}</div></section>`;
const LB_REPOS=()=>{ const c=chalActive(); return `<div class="lb-re">${fbIds().some(has)?"":`<button class="fb-go" data-a="addsheet">Ajouter une bouteille</button>`}<button class="fb-ac" data-a="lbpart">Pars d’un cocktail</button><button class="fb-ac" data-a="lbdefis"><span>${c?esc(c.t):"Défis de la semaine"}</span></button></div>`; };
// ce qui vient d'être écrit d'un bloc est noté, pour ne pas le réécrire au premier changement
function lbNote(co,P){ co._s=lbSig(P); co._k=P.k; [["t",".lb-t"],["s",".lb-s"],["m",".lb-m"],["b",".lb-b"]].forEach(([k,s])=>{ co.querySelector(s)._h=P[k]||""; }); co.querySelector(".lb-l")._h=mixState().items.map(i=>i.id).join(); }
function lbPose(co,P){ const x=(s,h)=>{ const e=co.querySelector(s); if(h!=null&&e._h!==h){ e.innerHTML=h; e._h=h; } }, I=mixState().items, g=co.querySelector(".lb-g"), l=co.querySelector(".lb-l"), ids=I.map(i=>i.id).join(), sig=lbSig(P);
  co.style.cssText=fondStyle(P.col); if(co._s!==sig){ g.innerHTML=reVerre(P.r,{niv:co._k}); g.getBoundingClientRect(); co._s=sig; } gvNiv(g.firstElementChild,P.r,P.k); co._k=P.k;
  x(".lb-t",P.t); x(".lb-s",P.s); x(".lb-m",P.m); x(".lb-b",P.b); co.querySelector(".lb-v").setAttribute("aria-label",P.dit);
  if(l._h!==ids){ const n=I.length>(l._h?l._h.split(",").length:0); l.innerHTML=I.map(lbLigne).join(""); l._h=ids; if(n) LB.bas=1; }
  else I.forEach((it,k)=>{ const b=l.children[k].querySelector(".lb-q"), q=lbQ(it); if(b&&b._h!==q){ b.textContent=q; b._h=q; } }); }
// trop de lignes pour l'écran : elles défilent, la dernière visible coupée en deux pour qu'on le voie. Il reste toujours de la grille à toucher.
function lbHaut(V){ const co=V.querySelector(".lb-co:not(.part)"); if(!co) return; const l=co.querySelector(".lb-l"), n=l.children.length; l.style.maxHeight="";
  if(n>1){ const h=l.firstElementChild.offsetHeight, cote=getComputedStyle(V.querySelector(".fb")).display==="grid", place=V.clientHeight-parseFloat(getComputedStyle(V).paddingBottom)-(cote?14:214)-(co.offsetHeight-l.offsetHeight); if(n*h>place) l.style.maxHeight=Math.max(1.5,Math.floor(place/h-.5)+.5)*h+"px"; }
  if(LB.bas){ l.scrollTop=l.scrollHeight; LB.bas=0; } fbHaut(V); }
function lbPaint(vite){ const V=lbVue(), F=V&&V.querySelector(".lb"), B=F&&F.querySelector(".fb-bas"); if(!B) return;
  // les lignes vont être refaites sous une dose en train d'être tapée : on la valide d'abord
  const q=B.querySelector(".lb-qi"); if(q&&q.closest(".lb-l")._h!==mixState().items.map(i=>i.id).join()) q.blur();
  labAuto(); const G=lbGrille(), P=lbPanneau(vite), co=B.querySelector(".lb-co:not(.part)");
  if(G!==LB.g){ F.querySelector(".lb-gr").innerHTML=G; LB.g=G; } lbDoses(F);
  if(P&&co) lbPose(co,P); else if(P){ B.style.minHeight=""; B.innerHTML=lbCo(P,"neuf"); lbNote(B.firstElementChild,P); }
  else if(co){ const h=co.offsetHeight; co.classList.add("part"); B.style.minHeight=h+"px"; void B.offsetHeight; setTimeout(()=>{ if(!co.isConnected) return; co.remove(); B.innerHTML=LB_REPOS(); B.style.minHeight="0px"; },REDUCED.matches?0:170); }
  else if(!B.querySelector(".lb-co")) B.innerHTML=LB_REPOS();
  if(!vite||!co||LB.bas) lbHaut(V); if(!vite){ const d=F.querySelector(".fb-sr[role=status]"); if(d) d.textContent=P?[P.non?"":co&&co.querySelector("h2")?co.querySelector("h2").textContent:"",(B.querySelector(".lb-co .fb-tx")||{}).textContent||""].filter(Boolean).join(", "):""; } }

// ---------- la vue ----------
const lbTete=()=>{ const o=(t,n)=>`<button role="tab" data-a="lt" data-t="${t}" aria-selected="${LT===t}">${n}</button>`; return `<header class="fb-h"><div><h1 class="fb-sr">Labo</h1><div class="lb-o" role="tablist">${o("compose","Composer")}${o("home","Fait maison")}</div>${LT==="compose"&&!S.labTenu?`<p>Touche ou garde le doigt pour verser.</p>`:""}</div></header>`; };
function vCompose(){ labAuto(); const P=lbPanneau(), G=LB.g=lbGrille(); return `<div class="lb-gr">${G}</div><p class="fb-sr" role="status"></p><div class="fb-bas">${P?lbCo(P):LB_REPOS()}</div>`; }
function vLabo(){ if(LT!=="compose") LT="home"; return `<div class="fb lb" data-t="${LT}">${lbTete()}${LT==="home"?lbMaison():vCompose()}</div>`; }
{ const _rv=renderView; renderView=function(t){ const F=t==="labo"&&document.querySelector("#v-labo>.lb"); if(LT==="prep"||LT==="tech") LT="home";
    if(F&&F.dataset.t===LT&&LT==="compose"){ dirty.labo=0; return lbPaint(); }
    const r=_rv.apply(this,arguments); if(t==="labo"){ const V=lbVue(), co=V.querySelector(".lb-co"); if(co){ lbNote(co,lbPanneau()); lbDoses(V); lbHaut(V); } } return r; }; }

// ---------- garder le doigt : sur une bouteille, ça verse ; sur − ou +, ça continue ----------
let LBT=null, LB_FAIT=0;
// après un délai, « fais » recommence jusqu'au lever, ou jusqu'à ce qu'il rende 0
function lbTient(e,el,delai,fais){ const g=LBT={p:e.pointerId,x:e.clientX,y:e.clientY,el,on:0}; g.fin=()=>{ clearTimeout(g.t); el.classList.remove("verse"); if(LBT===g) LBT=null; if(g.on){ LB_FAIT=Date.now(); changed(); } };
  const pas=()=>{ if(LBT!==g) return; if(!g.on){ g.on=1; el.classList.add("verse"); } const d=fais(g.n=(g.n||0)+1); if(d) g.t=setTimeout(pas,d); else g.t=0; }; g.t=setTimeout(pas,delai); }
document.addEventListener("pointerdown",e=>{ if(!e.target.closest||(e.pointerType==="mouse"&&e.button)) return; if(LBT) LBT.fin(); const b=e.target.closest('#v-labo .fb-b[data-a="mixpour"]'), q=!b&&e.target.closest('#v-labo [data-a="mixq"]');
  if(b){ const id=b.dataset.id; if(unitOf(id)!=="ml") return; const d=defaultQ(id), [pas,ms]=d>=60?[5,80]:d<=15?[2.5,190]:[2.5,120];
    lbTient(e,b,280,n=>{ const v=labVerse(id,pas), neuf=!b.isConnected||b.getAttribute("aria-pressed")!=="true"; if(v) lbPaint(true); else labOverflow(id,pas); if(v&&neuf) fbMontre(id,lbVue()); if(v&&n%5===1&&typeof SND!=="undefined") SND.pour(.7);
      S.labTenu=1; return v?ms:0; }); }
  else if(q){ const id=q.closest(".lb-d").dataset.id, d=+q.dataset.d; lbTient(e,q,380,()=>{ const it=S.mix.items.find(i=>i.id===id); if(!it) return 0; const n=stepQ(it.q,unitOf(id),d); if(d<0){ if(n>=it.q) return 0; it.q=n; } else if(!labVerse(id,n-it.q)){ labOverflow(id,n-it.q); return 0; } lbPaint(true); return 90; }); } },{passive:true});
document.addEventListener("pointermove",e=>{ const g=LBT; if(g&&e.pointerId===g.p&&!g.on&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>10) g.fin(); },{passive:true});
["pointerup","pointercancel"].forEach(k=>document.addEventListener(k,e=>{ if(LBT&&e.pointerId===LBT.p) LBT.fin(); },{passive:true}));
window.addEventListener("blur",()=>{ if(LBT) LBT.fin(); });
document.addEventListener("click",e=>{ if(Date.now()-LB_FAIT<400&&e.target.closest&&e.target.closest("#v-labo")){ LB_FAIT=0; e.stopPropagation(); e.preventDefault(); } },true);
document.addEventListener("contextmenu",e=>{ if(e.target.closest&&e.target.closest('#v-labo [data-a="mixpour"],#v-labo [data-a="mixq"]')) e.preventDefault(); });
{ const V=lbVue(); if(V&&V.addEventListener) V.addEventListener("touchmove",e=>{ if(LBT&&LBT.on&&e.cancelable) e.preventDefault(); },{passive:false}); }      // le doigt qui verse ne fait pas défiler

// ---------- taper une dose ----------
function labQtyShown(it){ return unitOf(it.id)==="ml"?num(Math.round(it.q/10*100)/100):String(it.q); }
function labQtySet(k,raw){ const it=S.mix.items[+k]; if(!it) return; const ml=unitOf(it.id)==="ml", v=parseFloat(String(raw).replace(",",".").replace(/[^\d.]/g,"")); if(!isFinite(v)) return changed();
  const veut=ml?Math.round(v*200)/20:Math.round(v); if(veut<=0) return ACT.mixrm({k}); if(veut<=it.q){ it.q=Math.max(ml?.5:1,veut); return changed(); } if(!labPourQuiet(it.id,veut-it.q)) changed(); }

// ---------- les feuilles ----------
const lbB=(a,v,t,on,x)=>`<button class="pe-b" data-a="${a}" data-${x||"v"}="${v}" aria-pressed="${!!on}">${esc(t)}</button>`;
const lbBande=(el,s,h)=>{ const e=el.querySelector(s); if(e._h===h) return; const x=e.scrollLeft; e.innerHTML=h; e._h=h; e.scrollLeft=x; };
// le service : le verre, la glace, le décor, la façon de faire
function servSheet(){ const verres=()=>{ const {g}=labGlass(), k=lbPlein(); return LGLASS.map(([v,n])=>`<button class="fb-v" data-a="mixglass" data-v="${v}" aria-pressed="${v===g}">${gvSVG(lbVerre({g:v}),{niv:Math.min(1,k*labAvail(g,labGlass().ice)/labAvail(v,labGlass().ice))})}<span>${esc(n)}</span><i>${fmtMl(capOf(v))}</i></button>`).join(""); };
  const cont=()=>{ const {g}=labGlass(), c=Math.round(capOf(g)/10); return `<span class="rc-n"><button class="rc-p" data-a="capset" data-d="-1" aria-label="Un centilitre de moins"${c<=CAP_MIN?" disabled":""}>${RC_MOINS}</button><b>${c} cl</b><button class="rc-p" data-a="capset" data-d="1" aria-label="Un centilitre de plus"${c>=CAP_MAX?" disabled":""}>${RC_PLUS}</button></span>${capCustom(g)!=null?`<button class="pe-b" data-a="capreset">Rétablir</button>`:""}`; };
  const glace=()=>LICE.map(([v,n])=>lbB("mixice",v,v==="none"?"Sans glace":n,labGlass().ice===v)).join(""), meth=()=>Object.entries(LB_M).map(([m,t])=>lbB("mm",m,t,mixState().m===m,"m")).join("");
  const sug=labSuggestGar(mixItems()), D=LGAR.slice().sort((a,b)=>(sug.includes(b[0])?9-sug.indexOf(b[0]):0)-(sug.includes(a[0])?9-sug.indexOf(a[0]):0)), decor=()=>D.map(([k,,n])=>lbB("mixgar",k,n,mixState().gar.includes(k))).join("");
  const auto=()=>{ const M=mixState(); return M.g||M.ice||M.mUser||M.garAuto===false?`<button class="fb-ac" data-a="lbauto">Laisser Zeste choisir</button>`:""; };
  feuille(()=>({title:"Le service",body:`<div class="fb-vs lb-ve"></div><div class="pe-l lb-ca"></div><h3 class="fa-h">Glace</h3><div class="pe-l lb-gl"></div><h3 class="fa-h">Décor</h3><div class="fb-us lb-de"></div><h3 class="fa-h">Préparation</h3><div class="pe-l lb-me"></div><div class="fb-as lb-au2"></div>`,after:el=>{ maj(el); const v=el.querySelector('.lb-ve [aria-pressed="true"]'), b=el.querySelector(".lb-ve"); if(v) b.scrollLeft=v.offsetLeft-b.clientWidth/2+v.offsetWidth/2; }}),el=>maj(el),"lbs");
  function maj(el){ labAuto(); lbBande(el,".lb-ve",verres()); lbBande(el,".lb-ca",cont()); lbBande(el,".lb-gl",glace()); lbBande(el,".lb-de",decor()); lbBande(el,".lb-me",meth()); lbBande(el,".lb-au2",auto()); } }
// derrière le mot : pourquoi. Même mise en page que « En savoir plus » d'une fiche.
function anaSheet(){ const corps=()=>{ labAuto(); const A=analyze(); if(!A) return ""; const SC=labScore(A), p=profileOf(A.items,A.met); ADV_ACTS=[]; if(SC.none) return `<div class="rp-h"><h2>Ton mélange</h2><p>Ajoute un second ingrédient pour en savoir plus.</p></div>`;
    const G=SC.goals.filter(g=>g[0]!=="gar").map(([k,n,v])=>{ const a=goalAdvice(k), x=!a.ok&&a.acts[0], c=Math.round(v*100); if(x) ADV_ACTS.push(x[1]);
      return `<div class="lb-n"><p><b>${n}</b><b>${c}</b></p><i style="--w:${c}%"></i>${a.ok?"":`<p>${esc(a.txt)}</p>${x?`<button class="fb-ac" data-a="advdo" data-i="${ADV_ACTS.length-1}">${esc(x[0])}</button>`:""}`}</div>`; }).join("");
    return `<div class="rp-h"><h2>${esc(labGrade(SC.score)[0])}</h2><p>${esc(labSummary(A,SC))}</p></div>${G}<h3 class="fa-h">Jugé comme</h3><div class="pe-l">${LTYPE.map(([k,n])=>lbB("mixtype",k,k==="auto"?"Zeste devine":n,mixState().t===k)).join("")}</div>
<h3 class="fa-h">Goût</h3><div class="rp-g">${radarSVG(p,avgProfile())}<p>En pointillé, la moyenne des cocktails de Zeste.</p></div><h3 class="fa-h">Ça ressemble à</h3><div class="fb-vs">${nearest(A.items).map(x=>fbV(x[0])).join("")}</div>
<h3 class="fa-h">Irait bien avec</h3><div class="fb-us">${pairings(A.items).map(lbPaire).join("")}</div><div class="fb-as"><button class="fb-ac" data-a="aiprompt">Demander à une IA</button></div>`; };
  const teinte=()=>{ sh.el.style.setProperty("--x",""); const d=document.createElement("i"); d.style.cssText=fondStyle(labBlendCol(mixItems())); [...d.style].forEach(k=>sh.el.style.setProperty(k,d.style.getPropertyValue(k))); };
  const sh=feuille(()=>({title:"Ton mélange",body:`<div class="lb-an"></div>`}),el=>{ if(!analyze()) return setTimeout(()=>closeSheet(),0); teinte(); const e=el.querySelector(".lb-an"), h=corps(); if(e._h!==h){ e.innerHTML=h; e._h=h; } },"replus"); sh.el.classList.add("fnd"); sh.maj(sh.el); reTitre(sh); }
function defisSheet(){ const N=["","Facile","Moyen","Difficile"], j=7-((new Date().getDay()+6)%7);
  const corps=()=>weekChallenges().map(c=>{ const on=S.chalOn===c.key, f=chalDone(c.key); return `<div class="lb-dq"><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p><p class="lb-dn">${N[c.lvl]}${f?`, réussi avec ${f}`:`, ${c.min} points ou plus`}</p><button class="fb-ac" data-a="chal" data-k="${c.key}">${on?"Abandonner":f?"Recommencer":"Relever"}</button></div>`; }).join("");
  feuille(()=>({title:"Défis de la semaine",body:`<p class="fa-p">${j>1?`Encore ${j} jours`:"Dernier jour"}. Compose, sers, et la note décide.</p><div class="lb-dd">${corps()}</div>`}),el=>{ el.querySelector(".lb-dd").innerHTML=corps(); },"lbd"); }
// partir d'un cocktail : les tiens d'abord
function partSheet(){ const res=q=>{ const Q=ajMots(q), L=q?RECS.filter(r=>ajDans(ajMots(r.n),Q)).sort((a,b)=>status(b).ok-status(a).ok||ajRang(ajMots(a.n),Q)-ajRang(ajMots(b.n),Q)||fbConnu(a)-fbConnu(b)).slice(0,24):(L=>L.length>5?L:fbTri(RECS.filter(r=>!r.cr)))(fbTri(RECS.filter(r=>status(r).ok))).slice(0,24);
    return L.length?`<div class="fa-v">${L.map(r=>fbV(r,seManque(r),"tolab")).join("")}</div>`:`<p class="fa-p">Rien à ce nom.</p>`; };
  feuille(()=>({title:"Pars d’un cocktail",body:faChamp("lq","Nom du cocktail")+`<div id="lq-res">${res("")}</div>`,after:faEcoute("lq")}),el=>{ el.querySelector("#lq-res").innerHTML=res(el.querySelector("#lq").value.trim()); }); }
// « Autre » : tout ce que Zeste connaît, le frais compris
function pickIngSheet(cb){ const C=["frais","sirop","jus","soft","bitters","liqueur","amaro","vin","spirit"], tous=Object.keys(ING).filter(id=>!ING[id].al&&id!=="eau"), g=L=>`<div class="fb-g">${L.map(id=>fbB("pickit",id,{d:reBt(has(id)?id:"",id),t:caveType(id),lab:caveType(id)})).join("")}</div>`;
  const res=q=>{ const Q=ajMots(q), T=caveType; if(!q) return AJ_CATS.slice().sort((a,b)=>C.indexOf(a[0])-C.indexOf(b[0])).map(([c,t])=>{ const L=tous.filter(id=>ING[id].cat===c).sort((a,b)=>has(b)-has(a)||T(a).localeCompare(T(b),"fr")); return L.length?`<h3 class="fa-h">${t}</h3>`+g(L):""; }).join("");
    const L=[...new Set(ajTrouve(q).map(x=>x[0]).concat(tous.filter(id=>ING[id].basic&&ajDans(ajMots(T(id)+" "+ING[id].n),Q))))].filter(id=>tous.includes(id)); return L.length?g(L):`<p class="fa-p">Zeste ne connaît pas ce nom.</p>`; };
  const sh=feuille(()=>({title:"Verser autre chose",body:faChamp("pq","Alcool, jus, sirop, fruit")+`<div id="pq-res">${res("")}</div>`,after:faEcoute("pq")}),el=>{ el.querySelector("#pq-res").innerHTML=res(el.querySelector("#pq").value.trim()); }); sh.cb=cb; }
function nameSheet(){ feuille(()=>({title:"Un nom pour ta création",body:`<div class="lb-nm"><input id="nm" class="pe-i" maxlength="40" placeholder="Nom du cocktail" aria-label="Nom du cocktail" autocomplete="off" enterkeyhint="done"></div><p class="fa-p">Elle rejoint tes cocktails, avec ses doses et ses étapes.</p>`,foot:`<button class="fb-go" data-a="savemix">Enregistrer</button>`,after:el=>setTimeout(()=>el.querySelector("#nm").focus(),350)}),()=>{},"lbn"); }

// ---------- « Fait maison » : ce que tu as en cours, puis ce que tu peux faire ----------
const lbJours=d=>d<0?"Périmé, à jeter":d===0?"À finir aujourd’hui":d===1?"À finir demain":"Encore "+d+" jours", LB_DESSIN={glace:()=>OU_GLACON,dryshake:()=>OU_SHAKER,oleo:"citron",cordial:"citron_vert",infusion:"rhum_epice",fatwash:"bourbon",milkpunch:"lait",shrub:"sirop_framboise"};
const lbDessin=(k,id)=>{ const d=LB_DESSIN[k]; return typeof d==="function"?d():dsSVG(d||id||"sirop_sucre",1); };
const lbRang=(a,dess,n,s,o)=>`<button class="lb-r" ${a}><span class="lb-rd">${dess}</span><span class="lb-rt"><b>${esc(n)}</b><i${o?' class="rouge"':""}>${esc(s)}</i></span>${FB_VA}</button>`;
function lbMaison(){ const P=(S.preps||[]).slice().sort((a,b)=>daysLeft(a)-daysLeft(b)), T=p=>PREP_TPL.find(x=>x[0]===p.tpl)||["",p.name||"Préparation","",30], tech=x=>lbRang(`data-a="tech" data-id="${x.id}"`,lbDessin(x.id,x.u[0]),x.n,x.t+", "+lc(x.lvl));
  return `<div class="lb-ma">${P.length?`<h2 class="fa-h">En cours</h2>${P.map(p=>{ const t=T(p), d=daysLeft(p); return lbRang(`data-a="prep" data-pid="${esc(p.id)}"`,lbDessin(t[0],t[2]),p.name||t[1],lbJours(d),d<=3); }).join("")}<p class="fa-p">Durées indicatives, au frigo. Au moindre doute (trouble, odeur, moisissure), jette.</p>`:""}<div class="fb-as"><button class="fb-ac" data-a="newprep">Noter une préparation</button></div>
<h2 class="fa-h">À faire soi-même</h2>${TECH.filter(x=>x.p.length).map(tech).join("")}<h2 class="fa-h">Gestes de bar</h2>${TECH.filter(x=>!x.p.length).map(tech).join("")}</div>`; }
function techSheet(id){ const t=TECH.find(x=>x.id===id); if(!t) return; const R=t.u.length?fbTri(RECS.filter(r=>r.ing.some(i=>t.u.includes(i.id)))).slice(0,8):[];
  feuille(()=>({title:t.n,body:`<p class="fa-p">${esc(t.t)}, ${esc(lc(t.lvl))}. ${esc(t.d)}</p><ol class="re-s">${t.st.map(s=>`<li data-a="stepck"><span>${esc(s)}</span></li>`).join("")}</ol>${t.k?`<p class="re-a"><b>Conservation</b><br>${esc(t.k)}</p>`:""}${R.length?`<h3 class="fa-h">Pour faire</h3><div class="fb-vs">${R.map(r=>fbV(r,seManque(r))).join("")}</div>`:""}`,foot:t.p.length?`<button class="fb-go" data-a="startprep" data-tpl="${t.p[0]}">Je le prépare</button>`:""}),()=>{},"lbt"); }
function newPrepSheet(){ feuille(()=>({title:"Qu’as-tu préparé ?",body:PREP_TPL.map(t=>lbRang(`data-a="startprep" data-tpl="${t[0]}"`,lbDessin(t[0],t[2]),t[1],"Se garde environ "+(t[3]>=60?Math.round(t[3]/30)+" mois":t[3]+" jours"))).join("")}),()=>{}); }
function prepSheet(pid){ const P=()=>(S.preps||[]).find(x=>x.id===pid), corps=()=>{ const p=P(); if(!p) return `<p class="fa-p">Préparation supprimée.</p>`; const t=PREP_TPL.find(x=>x[0]===p.tpl), d=daysLeft(p), tech=TECH.find(x=>x.p.includes(p.tpl)), v=p.life||t[3];
    return `<p class="fa-p${d<=3?" lb-al":""}">${lbJours(d)}</p><div class="bt-p"><label for="pn">Nom</label><input id="pn" class="pe-i court" data-prepname="${pid}" value="${esc(p.name||t[1])}" autocomplete="off"></div><div class="bt-p"><label for="pd">Préparé le</label><input id="pd" class="pe-i court" type="date" data-prepdate="${pid}" value="${p.d.slice(0,10)}"></div>
<div class="bt-p"><span>Se garde</span><span class="rc-n"><button class="rc-p" data-a="preplife" data-pid="${pid}" data-d="-1" aria-label="Un jour de moins">${RC_MOINS}</button><b>${fbS(v,"jour")}</b><button class="rc-p" data-a="preplife" data-pid="${pid}" data-d="1" aria-label="Un jour de plus">${RC_PLUS}</button></span></div>
${t[2]?`<p class="fa-p lb-np">Tant que c’est bon, ${esc(reLe(t[2]))} compte comme disponible dans ton bar.</p>`:""}<div class="bt-r">${tech?`<button data-a="tech" data-id="${tech.id}">Revoir la recette${FB_VA}</button>`:""}<button class="rouge" data-a="delprep" data-pid="${pid}">Terminée ou jetée</button></div>`; };
  const p0=P(), t0=p0&&PREP_TPL.find(x=>x[0]===p0.tpl); feuille(()=>({title:p0?p0.name||t0[1]:"",body:`<div class="lb-pr">${corps()}</div>`}),el=>{ const p=P(), s=el.querySelector(".sheet-head .st"); if(s&&p) s.textContent=p.name||s.textContent; const e=el.querySelector(".lb-pr"), h=corps(); if(e._h!==h){ e.innerHTML=h; e._h=h; } },"lbp"); }

// ---------- servir : on secoue, ça se verse, la note tombe ----------
let SV=null;
function openServe(){ const M=mixState(), I=mixItems(); if(!I.length) return; const A=analyze(), SC=labScore(A); if(SC.none) return toast("Ajoute un second ingrédient");
  const avant=S.labBest||0, record=SC.score>avant&&S.labServes>0, c=chalActive(), ok=c&&chalCheck(c,A,SC).every(x=>x[1]), deja=c&&chalDone(c.key), col=labBlendCol(I), r=lbVerre(), k=lbPlein();
  if(ok&&!deja){ S.chal=S.chal||{}; S.chal[c.key]=SC.score; if(c.lvl===3) S.chalHard=(S.chalHard||0)+1; } S.labBest=Math.max(avant,SC.score); S.labServes=(S.labServes||0)+1; save();
  const el=document.createElement("div"); el.id="serve"; el.className="fnd p1"; el.style.cssText=fondStyle(col)+";--c:"+col; el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-label","Ton cocktail est servi");
  el.innerHTML=`<div class="sv-in"><div class="sv-g">${M.m==="build"?"":`<div class="sv-o ${M.m}">${M.m==="shake"?OU_SHAKER:ouMelange(col)+`<span>${OU_CUILLERE}</span>`}</div>`}<div class="sv-ve">${reVerre(r,{niv:0})}</div></div>
<div class="sv-r" role="status"><p class="sv-num"><b>0</b><span>sur 100</span></p><h2>${esc(labGrade(SC.score)[0])}</h2><p class="sv-s">${esc(labSummary(A,SC))}</p>${record?`<p class="sv-re">Ton record</p>`:""}${c&&(ok||!deja)?`<p class="sv-chal ${ok?"win":"lose"}"><b>${ok?"Défi réussi !":"Défi pas encore réussi"}</b> ${esc(c.t)}</p>`:""}</div>
<div class="sv-a"><button class="fb-go" data-a="svsave">Enregistrer ma création</button><button class="fb-ac" data-a="svclose">Continuer</button></div></div>`;
  document.body.appendChild(el); SV={el,score:SC.score,timers:[],verse:()=>gvNiv(el.querySelector(".sv-ve svg"),r,k)}; const T=(ms,f)=>SV.timers.push(setTimeout(f,ms)), t=M.m==="build"?150:1350;
  requestAnimationFrame(()=>el.classList.add("open")); T(t,()=>{ el.classList.add("p2"); SV.verse(); }); T(t+1250,svScore);
  el.addEventListener("click",e=>{ if(!e.target.closest("[data-a]")) svSkip(); }); }
function svScore(){ if(!SV) return; const {el,score:v}=SV, b=el.querySelector(".sv-num b"), t0=performance.now(); el.classList.add("p3");
  const pas=t=>{ if(!SV||el.classList.contains("p5")) return; const k=Math.max(0,Math.min(1,(t-t0)/1100)); b.textContent=Math.round(v*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(pas); }; requestAnimationFrame(pas);
  SV.timers.push(setTimeout(()=>{ if(SV) el.classList.add("p4"); },900),setTimeout(()=>{ if(!SV) return; svFin(); if(v>=LAB_FETE){ const r=b.getBoundingClientRect(); confetti(r.left+r.width/2,r.top+r.height/2,getComputedStyle(el).getPropertyValue("--c")); } },1500)); }
function svFin(){ const {el,score}=SV; el.classList.add("p2","p3","p4","p5"); el.querySelector(".sv-num b").textContent=score; checkTrophies(); }
function svSkip(){ if(!SV||SV.el.classList.contains("p5")) return; SV.timers.forEach(clearTimeout); SV.timers=[]; SV.el.classList.add("skip"); SV.verse(); svFin(); }
function svClose(then){ if(!SV) return; SV.timers.forEach(clearTimeout); const el=SV.el; SV=null; el.classList.remove("open"); setTimeout(()=>el.remove(),REDUCED.matches?0:260); changed(); if(then) setTimeout(then,200); }

Object.assign(ACT,{
  lbserv:()=>servSheet(), lbana:()=>anaSheet(), lbdefis:()=>defisSheet(), lbpart:()=>partSheet(),
  mixserve:()=>openServe(), svclose:()=>svClose(), svsave:()=>svClose(()=>ACT.mixsave()),
  mixqedit:(d,b)=>{ const it=S.mix.items[+d.k]; if(!it||!b||b.tagName==="INPUT") return; const ml=unitOf(it.id)==="ml", x=document.createElement("input"); x.className="lb-qi"; x.type="text"; x.inputMode=ml?"decimal":"numeric"; x.enterKeyHint="done"; x.autocomplete="off"; x.value=labQtyShown(it); x.setAttribute("aria-label","Dose "+lbDe(it.id)+(ml?", en centilitres":""));
    let fait=0; const fin=ok=>{ if(fait) return; fait=1; const v=x.value; if(x.isConnected) x.replaceWith(b); if(ok&&S.mix.items[+d.k]===it) labQtySet(d.k,v); };
    x.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); fin(e.key==="Enter"); } }); x.addEventListener("blur",()=>fin(1)); b.replaceWith(x); x.focus(); x.select(); }
});
// toucher une bouteille du bas de la grille : elle remonte au-dessus du panneau
{ const _p=ACT.mixpour; ACT.mixpour=(d,t,e)=>{ const n=!S.mix.items.some(i=>i.id===d.id), r=_p(d,t,e); if(n&&r&&d.id) fbMontre(d.id,lbVue()); return r; }; }
// changer d'onglet repart du haut
{ const _l=ACT.lt; ACT.lt=(d,t,e)=>{ if(LT===d.t) return; const r=_l(d,t,e), V=lbVue(); if(V) V.scrollTop=0; return r; }; }
