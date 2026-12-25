// ================= ZESTE 2.0, façade : « Je me sers » et le reçu =================
// Deux touches notent un verre : « Je me sers », puis le cocktail ou la bouteille. Le reçu montre ce qui a été pris et ce qui reste,
// se corrige sur place (un verre de plus, l'autre gin, annuler) et s'en va dès qu'on touche ailleurs.

// ---------- choisir : ce que tu bois souvent, tes bouteilles sans mélange, les cocktails faisables ----------
const seBt=b=>`<button class="fb-u" data-a="servs" data-u="${esc(b.u)}" aria-label="${esc(caveLabel(b))}, ${fmtMl(secDose(b.id))}"><span class="fb-d">${btSVG(b.id,b.q/b.v,{n:b.n})}</span><span class="fb-n">${esc(caveLabel(b))}</span><i>${fmtMl(secDose(b.id))}</i></button>`;
const seSec=b=>`<button class="fb-v" data-a="servs" data-u="${esc(b.u)}">${fbVerre(b)}<span>${esc(caveLabel(b))}</span><i>${fmtMl(secDose(b.id))}</i></button>`;
const seCo=L=>L.length?`<div class="fa-v">${L.join("")}</div>`:"", seRang=L=>L.length?`<div class="fb-us">${L.map(seBt).join("")}</div>`:"";
const seManque=r=>{ const m=status(r).miss; return status(r).ok?"":m.length>1?"il manque "+m.length+" choses":"il manque "+art(m[0]); };
function seRes(q,tout){ const B=S.bottles.filter(b=>b.q>0&&secOk(b.id)).sort((a,b)=>fbRang(a.id)-fbRang(b.id)||b.l-a.l);
  if(q){ const Q=ajMots(q), C=RECS.filter(r=>ajDans(ajMots(r.n),Q)).sort((a,b)=>status(b).ok-status(a).ok||ajRang(ajMots(a.n),Q)-ajRang(ajMots(b.n),Q)||fbConnu(a)-fbConnu(b)).slice(0,24);
    return seRang(B.filter(b=>ajDans(ajMots(caveLabel(b)+" "+caveType(b.id)),Q)))+seCo(C.map(r=>fbV(r,seManque(r),"servc")))||`<p class="fa-p">Rien à ce nom.</p>`; }
  const F=frequents().map(f=>f.k==="c"?RMAP[f.id]&&status(RMAP[f.id]).ok&&{r:RMAP[f.id]}:(b=>b&&{b})(caveHas(f.id)&&caveActive(f.id))).filter(Boolean).slice(0,8), vus=F.map(x=>x.r&&x.r.id);
  const C=fbTri(RECS.filter(r=>status(r).ok)).filter(r=>!vus.includes(r.id));
  return (F.length?`<h3 class="fa-h">Souvent</h3>`+seCo(F.map(x=>x.r?fbV(x.r,"","servc"):seSec(x.b))):"")+(B.length?`<h3 class="fa-h">Sans mélange</h3>`+seRang(B):"")
    +(C.length?`<h3 class="fa-h">Cocktails</h3>`+seCo(C.slice(0,tout?999:12).map(r=>fbV(r,"","servc")))+(tout||C.length<13?"":`<div class="fb-as"><button class="fb-ac" data-a="ajtout">Voir les ${C.length-12} autres</button></div>`):"")||`<p class="fa-p">Ton bar est vide, mais tu peux chercher ce que tu as bu.</p>`; }
function servirSheet(){ const sh=feuille(()=>({title:"Je me sers",body:faChamp("sq","Cocktail ou bouteille")+`<div id="sq-res">${seRes("")}</div>`,after:faEcoute("sq")}),
  el=>{ el.querySelector("#sq-res").innerHTML=seRes(el.querySelector("#sq").value.trim(),sh.tout); }); }
const seNote=ref=>{ if(!ref) return; if(typeof SND!=="undefined") SND.pour(.5); recuShow(ref); };

// ---------- le reçu ----------
let RECU=null;      // le verre affiché : {k,t} du journal
const RC_CH=`<svg class="rc-ch" width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 5H12M9 1.8L12.2 5M12.5 9H2M5 12.2L1.8 9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const RC_MOINS=`<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10H17" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`, RC_PLUS=FB_PLUS.replace('width="20" height="20"','width="18" height="18"');
const rcAutres=b=>caveOf(b.id).filter(x=>x.q>0||x===b);
function rcBt({b,ml}){ const t=rcAutres(b).length>1, h=`<span class="fb-d">${fbBt(b)}</span><span class="rc-m">−${fmtMl(ml)}</span><span class="fb-n">${esc(caveLabel(b))}${t?RC_CH:""}</span><i>${esc(fbCourt(b))}</i>`;
  return t?`<button class="fb-u" data-a="recuautre" data-u="${esc(b.u)}" aria-label="${esc(caveLabel(b))}, ${fmtMl(ml)}. Prendre une autre bouteille">${h}</button>`:`<div class="fb-u" data-u="${esc(b.u)}">${h}</div>`; }
function recuHote(){ let e=document.getElementById("recu"); if(!e&&document.body){ e=document.createElement("section"); e.id="recu"; e.className="part"; e.setAttribute("aria-label","Verre noté"); e.innerHTML=`<div class="rc"></div><p class="fb-sr" role="status"></p>`; document.body.appendChild(e); } return e; }
// av : le niveau de chaque bouteille avant le verre ; le liquide part de là et descend
function recuPeint(av){ const e=RECU&&verreOf(RECU), H=recuHote(); if(!e||!H) return recuHide(); const c=RECU.k==="c", r=c&&RMAP[e.id], P=verreParts(RECU), n=c?e.m||1:e.ml, col=c?recFond(r):btFond(e.i,e.n), nom=c?r.n:e.n||caveType(e.i), qte=c?fbS(n,"verre"):fmtMl(n);
  P.forEach(({b})=>{ if(av[b.u]!=null) FB.lv[b.u]=av[b.u]; }); FB.vus=[];
  const fin=P.map(p=>p.b).filter(b=>fbUrge(b.id,caveKeep(b))!=null).map(b=>caveLabel(b)+" : "+lc(fbFin(caveKeep(b))))[0], bt=(a,t,i,off)=>`<button class="rc-p" data-a="${a}" aria-label="${t}"${off?" disabled":""}>${i}</button>`;
  H.style.cssText=fondStyle(col); H.querySelector(".rc").innerHTML=`<div class="rc-t"><span class="rc-g">${c?gvSVG(r):fbVerre({id:e.i,n:e.n})}</span><div><h2>${esc(nom)}</h2><p>C’est noté</p></div></div>
<div class="rc-a"><span class="rc-n">${bt("recumoins",c?"Un verre de moins":"Un centilitre de moins",RC_MOINS,c?n<2:n<=10)}<b>${qte}</b>${bt("recuplus",c?"Un verre de plus":"Un centilitre de plus",RC_PLUS,c?n>19:n>=1000)}</span><button class="fb-ac" data-a="verreundo">Annuler</button></div>${P.length?`<div class="fb-us rc-bs">${P.map(rcBt).join("")}</div>`:""}${fin?`<p class="rc-f">${esc(fin)}</p>`:""}`;
  fbAnime(); S.bottles.forEach(b=>{ if(FB.lv[b.u]!=null) FB.lv[b.u]=b.q/b.v; });
  const d=H.querySelector("[role=status]"), t=nom+", "+qte+", c’est noté. "+P.map(({b})=>caveLabel(b)+" : "+fbCourt(b)).join(", "); setTimeout(()=>{ if(RECU) d.textContent=t; },120); }
const rcNiveaux=()=>{ const o={}; S.bottles.forEach(b=>{ o[b.u]=b.q/b.v; }); return o; };
function recuShow(ref){ const H=recuHote(); if(!verreOf(ref)||!H) return; RECU=ref; const av=rcNiveaux(); verreParts(ref).forEach(({b,ml})=>{ av[b.u]=Math.min(1,(b.q+ml)/b.v); }); H.className="fnd on"; recuPeint(av); }
function recuHide(dit){ const H=document.getElementById("recu"); if(!H||!RECU&&!H.classList.contains("on")) return; RECU=null; H.classList.remove("on"); H.classList.add("part"); H.querySelector("[role=status]").textContent=dit||""; setTimeout(()=>{ if(!RECU) H.querySelector(".rc").innerHTML=""; },REDUCED.matches?0:220); }
function recuFait(fn){ const e=RECU&&verreOf(RECU); if(!e) return recuHide(); const av=rcNiveaux(); fn(e); recuPeint(av); }
document.addEventListener("pointerdown",e=>{ if(RECU&&!(e.target.closest&&e.target.closest("#recu,#toast"))) recuHide(); },{capture:true,passive:true});
{ const _os=openSheet; openSheet=function(){ recuHide(); return _os.apply(this,arguments); }; }      // une feuille qui s'ouvre prend sa place
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&RECU){ e.stopPropagation(); recuHide(); } },true);
recuHote();

Object.assign(ACT,{
  fbsers:()=>servirSheet(),
  servc:d=>{ closeAll(); const ref=servirCocktail(d.id); changed(); seNote(ref); }, servs:d=>{ closeAll(); seNote(servirSec(d.u)); },
  recuplus:()=>recuFait(e=>verreSet(RECU,RECU.k==="c"?(e.m||1)+1:e.ml+10)), recumoins:()=>recuFait(e=>verreSet(RECU,RECU.k==="c"?(e.m||1)-1:e.ml-10)),
  recuautre:d=>recuFait(()=>{ const b=caveBy(d.u), L=rcAutres(b); verreSwap(RECU,L[(L.indexOf(b)+1)%L.length].u); }),
  verreundo:()=>{ const r=RECU; recuHide("Verre retiré"); verreUndo(r); }
});
["servc","servs","recuplus","recumoins","recuautre"].forEach(k=>HAPTIC.add(k));
