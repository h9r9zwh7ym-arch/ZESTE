// ================= ZESTE 2.0, façade : l'accueil =================
// Des affiches à faire glisser, une par idée : la couleur du verre, le nom, ce qu'il y a dedans, « Préparer ». Toucher l'affiche ouvre la fiche.
// Au-dessus, le titre et une ligne au plus. Plus de repas, de carte à retourner ni de sections à ranger.
// L'écran se repeint par morceaux : ce qui n'a pas changé ne bouge pas (l'affiche sous le doigt, le verre rempli, la lecture de VoiceOver).
const AC={p:null,vus:new Set(),io:null,x:0,t:0,tm:0};

// ---------- les idées ----------
// celles du moteur, une par fiche, et jamais deux qui ne diffèrent que d'une bouteille (Negroni, Boulevardier…)
function acListe(){ return memo("acListe"+currentMomentKey(),()=>{ const L=fbFiches(tonight()), out=[]; for(const r of L){ if(out.length>4) break; if(!out.some(x=>reEcart(x,r).k<3)) out.push(r); }
  for(const r of L){ if(out.length>2) break; if(!out.includes(r)) out.push(r); } return out; }); }
// rien de faisable : ce à quoi il manque le moins
function acPresque(){ return memo("acPresque",()=>{ const L=RECS.filter(r=>!r.cr), m=Math.min(...L.map(r=>status(r).miss.length)); return fbTri(L.filter(r=>status(r).miss.length===m)).slice(0,5); }); }

// ---------- une affiche ----------
// la taille du nom suit la largeur de son mot le plus long (un m vaut presque deux r) : jamais de mot coupé, trois lignes au plus ;
// un nombre reste avec son mot (« 16 cocktails »)
const acLarge=x=>[...x].reduce((a,c)=>a+(/[mwMW]/.test(c)?.92:/[ijlI'’.!]/.test(c)?.27:/[frt]/.test(c)?.4:/[A-Z&]/.test(c)?.74:.6),0);
const acTaille=n=>Math.min(n.length>20?44:60,Math.floor(268/Math.max(...n.replace(/(\d)\s/g,"$1_").split(/[\s-]+/).map(acLarge))));
const acGo=(a,id,t,lab)=>`<button class="ac-go" data-a="${a}"${id?` data-id="${id}"`:""}${lab?` aria-label="${esc(lab)}"`:""}>${t}</button>`;
const acAff=o=>`<article class="ac-p${o.col?" fnd":""}" data-k="${o.k}"${o.id?` data-id="${o.id}"`:""}${o.col?` style="${fondStyle(o.col)}"`:""}><h2 style="--f:${acTaille(o.n)}"><button ${o.a}>${esc(o.n)}</button></h2><p class="ac-d">${esc(o.d)}</p><div class="ac-g">${o.g}</div>${o.r?`<p class="ac-r">${esc(o.r)}</p>`:""}${o.go||""}</article>`;
const acDedans=r=>{ const t=joinFr([...new Set(r.ing.filter(i=>i.r!=="opt"&&i.id!=="eau").map(i=>reMin(i.id)))]); return t.charAt(0).toUpperCase()+t.slice(1); };
const acRec=r=>{ const X=status(r).miss; return acAff({k:r.id,id:r.id,n:r.n,d:acDedans(r),col:recFond(r),g:reVerre(r),a:`data-a="rec" data-id="${r.id}"`,
  r:X.length?"":rpRaison(r),go:X.length?`<p class="ac-m">Il te manque ${X.length<3?joinFr(X.map(reLe)):X.length+" ingrédients"}</p>`:acGo("barmode",r.id,"Préparer","Préparer "+r.n)}); };
// une fête qui approche : sa couleur, le verre d'un de ses cocktails, sa sélection au toucher
function acFete(){ const A=occActive()[0]; if(!A) return ""; const o=A.o, R=occRecs(o), r=R.find(x=>status(x).ok)||R[0]; return acAff({k:"fete",n:o.n,d:occDaysLabel(A.days),col:o.c,g:reVerre(r),r:o.t,a:`data-a="occasion" data-id="${o.id}"`,go:acGo("occasion",o.id,"Voir les idées")}); }
// sa feuille : ses cocktails, puis ce qui manque, en une phrase
function occasionSheet(id){ const o=OCCASIONS.find(x=>x.id===id); if(!o) return; const A=occActive().find(x=>x.o.id===id), d=A?A.days:Math.round((occNext(o)-new Date().setHours(0,0,0,0))/864e5);
  const sh=feuille(()=>{ const R=occRecs(o), X=[...new Set(R.flatMap(r=>status(r).miss))]; return {title:o.n,body:`<div class="rp-h"><h2>${esc(o.n)}</h2><p>${esc(occDaysLabel(d).replace(/\s*!$/,""))}. ${esc(o.t)}</p></div><div class="fa-v ac-fv">${R.map(r=>fbV(r,seManque(r))).join("")}</div>${X.length?`<p class="fa-p">Pour tous les faire, il te manque ${joinFr(X.map(reLe))}.</p>`:""}`}; },null,"replus");
  sh.el.classList.add("fnd"); sh.el.style.cssText+=";"+fondStyle(o.c); reTitre(sh); }
// les dix premiers jours d'un trimestre : le précédent, à revoir
function acTrimestre(now){ now=now||new Date(); if(now.getMonth()%3!==0||now.getDate()>10) return ""; const {y,q}=lastQuarter(now); if(!quarterEligible(y,q)) return ""; const t=quarterData(y,q).top, a=`data-a="rwquarter" data-y="${y}" data-q="${q}"`;
  return acAff({k:"tri",n:"Tes 3 mois",d:TRIM[q].replace("–"," à ")+" "+y,col:rwCol(t),g:reVerre(RMAP[t.id]),r:fbS(quarterCount(y,q),"cocktail")+" préparés",a,go:`<button class="ac-go" ${a}>Revoir</button>`}); }
// la dernière : tous les autres
function acTout(L){ const T=fbFaisables(), vus=new Set(L.map(r=>ficheDe(r.id))), R=fbTri(T.filter(r=>!vus.has(ficheDe(r.id)))), c=Math.min(R.length,R.length<6?2:3), k=Math.min(4,Math.floor(R.length/c));
  return R.length?acAff({k:"tout",n:fbS(T.length,"cocktail"),d:fbSous(),g:`<div class="ac-mo" style="--c:${c};--r:${k}">${R.slice(0,c*k).map(r=>reVerre(r)).join("")}</div>`,a:'data-a="gofaisables"',go:acGo("gofaisables","","Tout voir")}):""; }
const AC_VIDE={g:"coupe",ice:"none",gar:""};
function acAffiches(){
  if(!S.bottles.some(b=>b.q>0)&&!fbIds().some(id=>S.stock[id]>0)) return acAff({k:"nu",n:"Bienvenue au bar",d:"Ajoute tes bouteilles, Zeste te dit quoi en faire.",r:"Sucre, œufs et agrumes sont déjà comptés.",col:recFond(RMAP.negroni),g:reVerre(RMAP.negroni),a:'data-a="addsheet"',go:acGo("addsheet","","Ajouter une bouteille")});
  const n=fbFaisables().length;
  if(ctxInfo().moment==="matin") return acAff({k:"matin",n:"Le bar se repose",d:n?fbS(n,"cocktail")+(n>1?" t’attendent":" t’attend")+" ce soir.":"Rien n’est encore faisable : un bon moment pour compléter ton bar.",g:gvSVG(AC_VIDE,{vide:1}),a:n?'data-a="gofaisables"':'data-a="tab" data-t="bar"',go:n?acGo("gofaisables","","Tout voir"):'<button class="ac-go" data-a="tab" data-t="bar">Ouvrir ton bar</button>'});
  const L=acListe(), A=(L.length?L:acPresque()).map(acRec); A.splice(1,0,acFete(),acTrimestre()); return A.join("")+(L.length?acTout(L):""); }

// ---------- au-dessus des affiches ----------
const AC_DE=`<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.4" y="2.4" width="19.2" height="19.2" rx="5.6" fill="none" stroke="currentColor" stroke-width="2.4"/><g fill="currentColor"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/></g></svg>`;
function acTete(){ const m=ctxInfo().moment, nm=(S.settings.name||"").trim(), b=bacState(), v=num(Math.round((b.perMille||0)*10)/10);
  const t=nm?({matin:"Bonjour ",aprem:"Salut ",apero:"Santé ",soir:"Bonsoir ",nuit:"Bonne nuit "}[m])+nm:m==="matin"||m==="aprem"?"Aujourd’hui":"Ce soir";
  return `<header class="fb-h"><div><h1>${esc(t)}</h1></div>${b.active?`<button class="ac-b" data-a="bacdetail" aria-label="Alcoolémie estimée, ${v} pour mille">${v} ‰</button>`:""}${RECS.length?`<button class="fb-plusb" data-a="roulette" aria-label="Surprends-moi">${AC_DE}</button>`:""}</header>`; }
// une ligne au plus : la note d'un verre récent, sinon une préparation qui périme, sinon le poids qui manque pour estimer l'alcoolémie
function acLigne(){ const h=pendingRatings()[0], x=(a,d)=>FB_X.replace('data-a="fbclear" aria-label="Fermer"',`data-a="${a}" data-id="${d}" aria-label="Pas maintenant"`);
  if(h) return `<div class="ac-l remind"><p>Alors, ${esc(coCe(RMAP[h.id]))} ?</p><div class="ac-n"><div class="stars" role="group" aria-label="Ta note">${[1,2,3,4,5].map(n=>`<button data-a="remind" data-id="${h.id}" data-n="${n}" aria-label="${fbS(n,"étoile")}">${IC.star}</button>`).join("")}</div>${x("snooze",h.id)}</div></div>`;
  const p=(S.preps||[]).filter(p=>daysLeft(p)<=3).sort((a,b)=>daysLeft(a)-daysLeft(b))[0];
  if(p){ const t=PREP_TPL.find(x=>x[0]===p.tpl), d=daysLeft(p); return `<button class="ac-l ac-un" data-a="prep" data-pid="${esc(p.id)}"><span>${esc(p.name||(t?t[1]:"Préparation"))} ${d<0?": périmé, à jeter":d===0?": à finir aujourd’hui":d===1?": à finir demain":`: encore ${d} jours`}</span>${FB_VA}</button>`; }
  const b=bacState(); return b.any&&!b.ready&&!(S.snooze||{})._bac?`<div class="ac-l ac-un"><button data-a="settings"><span>Ton poids manque pour estimer ton alcoolémie</span></button>${x("snooze","_bac")}</div>`:""; }

// ---------- la vue ----------
const acPieces=()=>({t:acTete(),l:acLigne(),a:acAffiches()});
function vToday(){ const L=S.settings.moment!=="matin"&&ctxInfo().moment!=="matin"?acListe():[], d=daySeed(), P=AC.p=acPieces();
  // l'idée mise en avant est notée : la même ne revient pas deux soirs de suite
  if(L[0]&&S.bottles.length){ S.heroLog=S.heroLog||[]; if(!S.heroLog.some(x=>x.id===L[0].id&&x.d===d)){ S.heroLog=S.heroLog.concat({id:L[0].id,d}).slice(-30); try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} } }
  return `<div class="ac"><div>${P.t}</div><div>${P.l}</div><section class="ac-a" aria-label="Idées">${P.a}</section></div>`; }
// les verres se remplissent quand leur affiche arrive, une fois
function acVoir(){ const a=document.querySelector("#v-today .ac-a"); if(!a) return; if(AC.io) AC.io.disconnect(); if(!FX("reveal")||!("IntersectionObserver" in window)) return;
  AC.io=new IntersectionObserver(E=>E.forEach(e=>{ if(e.isIntersecting){ e.target.classList.remove("vide"); AC.vus.add(e.target.dataset.k); AC.io.unobserve(e.target); } }),{root:a,threshold:.4});
  a.querySelectorAll(".ac-p").forEach(p=>{ if(!AC.vus.has(p.dataset.k)){ p.classList.add("vide"); AC.io.observe(p); } }); }
const acDevant=a=>{ const g=a.getBoundingClientRect().left+a.clientWidth/2, p=[...a.children].find(x=>x.getBoundingClientRect().right>g); return p?p.dataset.k:""; };
{ const _rv=renderView; renderView=function(t){ const v=t==="today"&&document.querySelector("#v-today>.ac"); if(!v){ const r=_rv.apply(this,arguments); if(t==="today") acVoir(); return r; }
    const O=AC.p||{}, P=AC.p=acPieces(), [T,L,A]=v.children; dirty.today=0; if(P.t!==O.t) T.innerHTML=P.t; if(P.l!==O.l) L.innerHTML=P.l;
    if(P.a!==O.a){ const k=acDevant(A); A.innerHTML=P.a; const p=A.querySelector(`[data-k="${CSS.escape(k)}"]`); A.scrollLeft=p?p.offsetLeft-A.firstElementChild.offsetLeft:0; acVoir(); } }; }
// tant qu'on fait glisser, la boisson penche dans les verres, puis se remet à plat
document.addEventListener("scroll",e=>{ const a=e.target; if(!a.classList||!a.classList.contains("ac-a")||!FX("tilt")) return; const x=a.scrollLeft, t=performance.now(), v=(x-AC.x)/Math.max(8,t-AC.t); AC.x=x; AC.t=t;
  a.style.setProperty("--pente",Math.max(-8,Math.min(8,v*5)).toFixed(1)+"deg"); clearTimeout(AC.tm); AC.tm=setTimeout(()=>a.style.removeProperty("--pente"),80); },{capture:true,passive:true});
