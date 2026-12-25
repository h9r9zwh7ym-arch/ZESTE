// ================= ZESTE 2.0, façade : ajouter une bouteille, celle que Zeste ne connaît pas, et la fiche d'une bouteille =================
// Une feuille de la façade n'est rendue qu'une fois ; ensuite maj(el) ne change que ce qui a bougé : un champ n'est jamais recréé
// pendant qu'on tape. Tout ajout, rachat ou retrait se reprend par « Annuler ».
const FA_X=FB_X.replace('data-a="fbclear"','data-a="closesheet"');
function feuille(render,maj,cls,opt){ const sh=openSheet(()=>Object.assign({right:FA_X},render()),opt); sh.el.classList.add("fa"); if(cls) sh.el.classList.add(cls); sh.maj=maj; return sh; }
{ const _ps=paintSheet; paintSheet=function(sh){ if(sh&&sh.maj&&sh.painted) try{ return sh.maj(sh.el); }catch(e){ sh.maj=null; rethrow(e); } return _ps.apply(this,arguments); }; }
const faHaut=()=>SHEETS[SHEETS.length-1]||{};
const FA_LOUPE=`<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.6 2.6a6 6 0 1 1 0 12 6 6 0 0 1 0-12ZM13.2 13.2L17.6 17.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const faChamp=(id,ph)=>`<div class="fa-q"><label>${FA_LOUPE}<input id="${id}" type="search" enterkeyhint="search" autocorrect="off" autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="${ph}" aria-label="${ph}"></label>${FA_X.replace('class="fb-x" data-a="closesheet" aria-label="Fermer"','class="fb-x" data-a="ajvide" aria-label="Effacer" hidden')}</div>`;
// ce qui est tapé redessine les résultats seulement ; le clavier de l'iPhone valide parfois un mot quand la feuille est déjà fermée
const faEcoute=id=>el=>{ const i=el.querySelector("#"+id); i.oninput=()=>{ const sh=SHEETS.find(s=>s.el===el); if(!sh) return; i.closest(".fa-q").querySelector(".fb-x").hidden=!i.value; sh.maj(el); el.querySelector(".sheet-body").scrollTop=0; }; };

// ---------- chercher ----------
// un mot courant mène aux bons alcools
const AJ_SYN={}; [["whisky whiskey wisky wiskey whiskies malt","scotch islay bourbon rye irish tennessee"],["rum ron rhums","rhum_blanc rhum_ambre rhum_brun rhum_jam rhum_agricole rhum_epice"],["bulles mousseux petillant cava sekt","champagne prosecco"],
  ["tourbe tourbes peated fume","islay mezcal"],["anis pastaga","pastis absinthe"],["brandy armagnac","cognac"],["triple","triple_sec"],["schnaps","kirsch williamine abricotine pflumli trasch"],["cafe","kahlua"],["coco","malibu creme_coco"],["amer amers","campari aperol amaro fernet cynar picon gentiane appenzeller"],
  ["orange","triple_sec grand_marnier"],["sureau","st_germain"],["gentiane","gentiane"],["port","porto porto_blanc"],["soda sodas","cola limonade soda_pamplemousse"]].forEach(([m,l])=>m.split(" ").forEach(x=>{ AJ_SYN[x]=l.split(" "); }));
const ajMots=t=>norm(t).split(/[^a-z0-9]+/).filter(Boolean);
const ajDans=(M,Q)=>Q.every(q=>M.some(m=>m.startsWith(q)));                       // chaque mot tapé commence un mot du nom
const ajRang=(M,Q)=>M.join(" ")===Q.join(" ")?0:M[0]===Q[0]?1:M.includes(Q[0])?2:M[0].startsWith(Q[0])?3:4;
let AJ_U=null;      // nombre de fiches cocktails qui utilisent chaque ingrédient, sans les créations jamais testées
function ajUtile(id){ if(!AJ_U){ AJ_U={}; RECS.forEach(r=>{ if(!r.cr&&!r.mine) r.ing.forEach(i=>{ if(i.r!=="opt") (AJ_U[i.id]=AJ_U[i.id]||new Set()).add(ficheDe(r.id)); }); }); } return AJ_U[id]?AJ_U[id].size:0; }
const ajTous=()=>Object.keys(ING).filter(id=>!ING[id].al&&!ING[id].basic&&id!=="eau"), ajTri=(a,b)=>ajUtile(b)-ajUtile(a)||fbRang(a)-fbRang(b);
// types d'abord, puis marques et bouteilles déjà notées par la personne : [[id, nom ou ""], …]
function ajTrouve(q){ const Q=ajMots(q); if(!Q.length) return []; const syn=Q.length<2&&AJ_SYN[Q[0]]||[], rang={};
  const T=ajTous().filter(id=>{ const M=ajMots(caveType(id)); rang[id]=syn.includes(id)?0:ajRang(M,Q); return syn.includes(id)||ajDans(M.concat(ajMots(ING[id].n)),Q); }).sort((a,b)=>rang[a]-rang[b]||ajTri(a,b));
  const perso=S.bottles.filter(b=>b.n&&!marqueDe(b.n)).map(b=>({n:b.n,id:b.id})), vus=new Set(), forts=T.filter(id=>rang[id]<3), N=[], D=[];
  perso.concat(MARQUES).forEach(m=>{ const k=m.id+m.n; if(vus.has(k)) return; vus.add(k); const M=ajMots(m.n); if(ajDans(M,Q)) N.push([ajRang(M,Q),m]); else if(forts.includes(m.id)||ajDans(M.concat(ajMots(caveType(m.id))),Q)) D.push([forts.indexOf(m.id),m]); });
  const s=L=>L.sort((a,b)=>a[0]-b[0]).map(x=>[x[1].id,x[1].n]); return T.map(id=>[id,""]).concat(s(N),s(D)).slice(0,36); }
// l'alcool que dit un nom (« Rhum du voisin », « Talisker 57° North »), ou ""
const AJ_AVANT=[["tourbe tourbee peated smoky","islay"],["reposado","tequila_repo"],["agricole","rhum_agricole"],["spiced arrange","rhum_epice"]];
const AJ_APRES=[["whisky whiskey malt","scotch"],["rhum rum ron","rhum_ambre"],["vermouth","vermouth_rouge"],["cremant mousseux cava sekt","champagne"],["spumante","prosecco"],["port","porto"],["armagnac brandy","cognac"],["anisette ouzo","pastis"],["triple curacao","triple_sec"],["gentiane","gentiane"],["prune","pflumli"],
  ["cafe","kahlua"],["cassis","cassis"],["mure","creme_mure"],["framboise","framboise_liq"],["peche","peche"],["cerise","cerise"],["violette","violette"],["menthe","creme_menthe"],["cacao","creme_cacao"],["noisette","frangelico"],["sureau","st_germain"],["coco","malibu"],["amer","amaro"]];
function ajDevine(n){ const m=marqueDe(n); if(m) return m.id; if(/(^|\s)poire(\s|$)/i.test(n)) return "williamine";
  const M=ajMots(n), t=" "+M.join(" ")+" ", mot=L=>(L.find(([w])=>w.split(" ").some(x=>M.includes(x)))||[])[1];
  const noms=Object.keys(ING).filter(caveHas).flatMap(id=>[caveType(id),shortN(id)].map(x=>[ajMots(x).join(" "),id])).sort((a,b)=>b[0].length-a[0].length), f=noms.find(([x])=>t.includes(" "+x+" "));
  const p=M[0]&&M[0].length>4&&MARQUES.find(m=>ajMots(m.n)[0]===M[0]); return mot(AJ_AVANT)||(f&&f[1])||(p&&p.id)||mot(AJ_APRES)||""; }

// ---------- une case : le dessin, ce que tu en as déjà, son nom ----------
let AJ_NEUF="";      // la dernière touchée fait un petit saut
const ajNb=(id,n)=>caveOf(id).filter(b=>b.q>0&&(!n||b.n===n)).length;
const ajGain=id=>{ const x=S.stock[id]===undefined&&fbIdees().find(b=>b.id===id); return x?x.n:0; };
const FA_OK=`<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4L4.8 9L10 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function ajCase(id,n){ const bt=caveHas(id), k=bt?ajNb(id,n):0, on=!bt&&S.stock[id]===1, p=n?0:ajGain(id), nom=n||caveType(id);
  return `<button class="fb-b aj${AJ_NEUF===id+"|"+n?" neuf":""}" data-a="${bt?"aj":"addtoggle"}" data-id="${id}"${bt?` data-n="${esc(n)}"`:` aria-pressed="${on}"`} aria-label="${esc([nom,n?caveType(id):"",k?"tu en as "+k:"",p?fbS(p,"cocktail")+" de plus":""].filter(Boolean).join(", "))}"><span class="fb-d">${n?btSVG(id,1,{n}):dsSVG(id,1)}</span>${k||on?`<b class="aj-b">${k||FA_OK}</b>`:""}<span class="fb-t"><span class="fb-n">${esc(nom)}</span>${n?`<i>${esc(caveType(id))}</i>`:p?`<i>+${p}</i>`:""}</span></button>`; }
const ajGrille=L=>`<div class="fb-g">${L.map(([id,n])=>ajCase(id,n)).join("")}</div>`;
const AJ_CATS=[["spirit","Alcools forts"],["amaro","Apéritifs et amers"],["vin","Vins, vermouths et bulles"],["liqueur","Liqueurs"],["bitters","Bitters"],["sirop","Sirops"],["soft","Softs"],["jus","Jus et purées"],["frais","Frais et épicerie"]];
const ajMoi=(q,seul)=>`<button class="${seul?"fb-go":"fb-ac"} fa-moi" data-a="ajperso" data-n="${esc(q)}">${q?`Ajouter « ${esc(q)} » moi-même`:"Ajouter une bouteille moi-même"}</button>`;
function ajRes(q,tout){ const lien=`<button class="fa-lien" data-a="basics">Toujours chez toi : citron, sucre, œuf…</button>`;
  if(q){ const L=ajTrouve(q), Q=ajMots(q), B=L.length?[]:BASICS.filter(id=>ING[id]&&!ING[id].al&&ajDans(ajMots(ING[id].n),Q));
    return (L.length?ajGrille(L):`<p class="fa-p">${B.length?esc(B.map(id=>ING[id].n).join(", "))+" : compté comme toujours chez toi.":"Zeste ne connaît pas ce nom."}</p>${B.length?`<div class="fb-as">${lien}</div>`:""}`)+`<div class="fb-as">${ajMoi(q,!L.length&&!B.length)}</div>`; }
  if(tout) return AJ_CATS.map(([c,t])=>`<h3 class="fa-h">${t}</h3>`+ajGrille(ajTous().filter(id=>ING[id].cat===c).sort((a,b)=>fbRang(a)-fbRang(b)).map(id=>[id,""]))).join("")+`<div class="fb-as">${lien}${ajMoi("")}</div>`;
  const A=ajTous().filter(caveHas).sort(ajTri).slice(0,24), F=ajTous().filter(id=>!caveHas(id)).sort(ajTri).slice(0,12), p=A.concat(F).map(ajGain).find(n=>n>1);
  return `<h3 class="fa-h">Les plus utiles</h3>${p?`<p class="fa-p">« +${p} » : ${p} cocktails de plus avec cette bouteille.</p>`:""}${ajGrille(A.map(id=>[id,""]))}<h3 class="fa-h">Softs, jus et frais</h3>${ajGrille(F.map(id=>[id,""]))}<div class="fb-as"><button class="fb-ac" data-a="ajtout">Tout voir</button>${lien}${ajMoi("")}</div>`; }
function addSheet(){ AJ_NEUF=""; const sh=feuille(()=>({title:"Ajouter",body:faChamp("aq","Alcool, marque ou soft")+`<div id="aq-res">${ajRes("")}</div>`,after:faEcoute("aq")}),
  el=>{ el.querySelector("#aq-res").innerHTML=ajRes(el.querySelector("#aq").value.trim(),sh.tout); }); };

// ---------- ajouter, racheter ----------
// une bouteille vide du même nom se remplit, sinon une nouvelle arrive ; la fonction rendue annule exactement cela
function ajMettre(id,n,u){ const v=u?caveBy(u):caveOf(id).find(b=>b.q<=0&&b.n===n), x=v&&[v.q,v.o,v.b], b=v?caveRachat(v.u):caveAdd(id,{n});
  return {b,annule:()=>{ if(b===v){ if(caveBy(b.u)===b){ [b.q,b.o,b.b]=x; caveDerive(b.id); } } else caveDel(b.u); changed(); }}; }
const faAnnule=fn=>({action:{label:"Annuler",fn}});
let BT_T=-1e3;       // un double toucher ne rachète qu'une bouteille
function btRachat(u){ if(performance.now()-BT_T<600) return; BT_T=performance.now(); const r=ajMettre(caveBy(u).id,"",u), seule=r.b.u===u; changed(); toast(caveLabel(r.b)+(seule?" : de nouveau pleine":" : une de plus dans ton bar"),faAnnule(r.annule)); }
function btRetire(u){ const x=caveDel(u); if(!x) return; delete FB.u[x.id]; if(S.stock[x.id]===undefined) FB.sel=FB.sel.filter(i=>i!==x.id); if(faHaut().bt===u) closeSheet(); changed(); toast(caveLabel(x)+" retiré du bar",faAnnule(()=>{ cavePut(x); changed(); })); }

// « Annuler » peut retirer une bouteille dont la fiche est déjà ouverte : ses feuilles s'en vont avec elle
function btPartie(){ const p=sh=>{ const u=sh.bt||(sh.pe&&sh.pe.u); return u&&!caveBy(u); }; while(p(faHaut())) closeSheet(); SHEETS.filter(p).forEach(sh=>{ SHEETS.splice(SHEETS.indexOf(sh),1); sh.el.remove(); sh.bd.remove(); }); }

// ---------- la bouteille que Zeste ne connaît pas : l'alcool, le nom, la contenance, le degré, trois goûts ----------
const PE_TYPES="gin vodka rhum_blanc rhum_ambre scotch islay bourbon tequila mezcal cognac vermouth_rouge".split(" "), PE_VOLS=[350,500,700,750,1000];
const peVol=P=>P.v||(P.id?DEFVOL[ING[P.id].cat]:0)||700, peNum=t=>{ const x=parseFloat(String(t).replace(",",".")); return isFinite(x)?x:null; };
const peType=id=>PE_TYPES.includes(id)||!id?PE_TYPES:[id].concat(PE_TYPES);
const peAl=P=>peType(P.id).map(id=>`<button class="fb-u" data-a="ptype" data-id="${id}" aria-pressed="${P.id===id}"><span class="fb-d">${btSVG(id,1)}</span><span class="fb-n">${esc(caveType(id))}</span></button>`).join("");
function peTete(P){ const a=caveA(peNum(P.a)); return `<h2>${esc(P.n||(P.id?caveType(P.id):"Ta bouteille"))}</h2>${P.n&&P.id?`<p class="fb-ty">${esc(caveType(P.id))}</p>`:""}<p class="fb-tx">${[num(peVol(P)/10)+" cl",a==null?"":num(a)+" %"].filter(Boolean).join(", ")}</p>${P.g.length?`<p class="fb-tx">${btGouts(P.g)}</p>`:""}`; }
const btGouts=g=>g.map((k,i)=>{ const t=GOUTS.find(x=>x[0]===k)[1]; return i?t.toLowerCase():t; }).join(", ");
function persoSheet(nom,u){ const b=u&&caveBy(u), n=b?b.n:String(nom||"").trim().slice(0,40), m=b?{}:marqueDe(n)||{}, su=b?caveDegSu(b)&&caveDeg(b):m.a;
  const P={u:b?u:"",n,id:b?b.id:ajDevine(n),v:b?b.v:m.v||0,a:su==null||su===false?"":num(su),g:(b?caveGouts(b):m.g||[]).slice()};
  const autres=AJ_CATS.slice(0,6).map(([c,t])=>`<optgroup label="${t}">${Object.keys(ING).filter(id=>ING[id].cat===c&&caveHas(id)).sort((x,y)=>caveType(x).localeCompare(caveType(y),"fr")).map(id=>`<option value="${id}">${esc(caveType(id))}</option>`).join("")}</optgroup>`).join("");
  const sh=feuille(()=>({title:b?"Modifier":"Ta bouteille",body:`<div class="pe-c fnd"><div class="fb-cb"></div><div class="fb-ci"></div></div>
<h3 class="fa-h" id="pe-1">C’est quel alcool ?</h3><div class="fb-us pe-al" role="group" aria-labelledby="pe-1"></div><div class="pe-l"><label class="pe-s"><select id="pt" aria-label="Un autre alcool"><option value="">Un autre alcool</option>${autres}</select>${FB_VA}</label></div>
<h3 class="fa-h"><label for="pn">Son nom</label></h3><div class="pe-l"><input id="pn" class="pe-i" type="text" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Gin du Valais" value="${esc(P.n)}"></div>
<h3 class="fa-h" id="pe-2">Contenance, en cl</h3><div class="pe-l pe-v" role="group" aria-labelledby="pe-2">${PE_VOLS.map(v=>`<button class="pe-b" data-a="pvol" data-v="${v}">${v/10}</button>`).join("")}<input id="pv" class="pe-i court" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="autre" aria-label="Autre contenance, en centilitres" value="${P.v&&!PE_VOLS.includes(P.v)?num(P.v/10):""}"></div>
<h3 class="fa-h"><label for="pa">Degré d’alcool</label></h3><div class="pe-l"><input id="pa" class="pe-i court" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${esc(P.a)}" aria-describedby="pe-d"><span class="pe-p">%</span><p class="pe-d" id="pe-d"></p></div>
<h3 class="fa-h" id="pe-3">Ses goûts, trois au plus</h3><div class="pe-l" role="group" aria-labelledby="pe-3">${GOUTS.map(([k,t])=>`<button class="pe-b" data-a="pgout" data-k="${k}">${t}</button>`).join("")}</div>`,
    foot:`<button class="fb-go" data-a="pok"><span></span></button>`,
    after:el=>{ el.addEventListener("input",e=>{ const t=e.target; if(t.id==="pn"){ P.n=t.value.trim().slice(0,40); if(!P.u&&!P.main) P.id=ajDevine(P.n)||P.id; } else if(t.id==="pa") P.a=t.value; else if(t.id==="pv"){ const x=peNum(t.value); P.v=x==null?0:caveV(x*10); } else return; peMaj(el,P,t.id==="pn"); });
      el.querySelector("#pt").addEventListener("change",e=>{ if(e.target.value) ACT.ptype({id:e.target.value}); }); peMaj(el,P); }}),
    ()=>{ if(P.u&&!caveBy(P.u)) setTimeout(btPartie,0); },"pe"); sh.pe=P; }
function peMaj(el,P,tape){ const $1=s=>el.querySelector(s), pr=(s,f)=>el.querySelectorAll(s).forEach(b=>b.setAttribute("aria-pressed",f(b.dataset)));
  if(P.vuId!==P.id){ const g=$1(".pe-al"); if(!P.vu||peType(P.id)!==P.vuL){ g.innerHTML=peAl(P); P.vuL=peType(P.id); } P.vuId=P.id; const s=[...g.children].find(b=>b.dataset.id===P.id); if(s&&!P.main) g.scrollLeft=Math.max(0,s.offsetLeft-20); }
  pr('[data-a="ptype"]',d=>d.id===P.id); pr('[data-a="pvol"]',d=>+d.v===peVol(P)); pr('[data-a="pgout"]',d=>P.g.includes(d.k)); el.querySelectorAll('[data-a="pgout"]').forEach(b=>{ b.disabled=P.g.length>2&&!P.g.includes(b.dataset.k); });
  $1("#pt").value=PE_TYPES.includes(P.id)?"":P.id; $1(".fb-ci").innerHTML=peTete(P);
  const d=P.id?ING[P.id].abv||0:null, x=peNum(P.a), faux=String(P.a).trim()&&caveA(x)==null; $1("#pa").placeholder=d==null?"":num(d); const h=$1("#pe-d"); h.classList.toggle("faux",!!faux); h.textContent=faux?"Un nombre entre 0 et 96.":d==null||String(P.a).trim()?"":"Laisse vide si tu ne sais pas : Zeste compte "+num(d)+" %.";
  const go=$1('[data-a="pok"]'); go.setAttribute("aria-disabled",!P.id); go.firstChild.textContent=!P.id?"Choisis d’abord l’alcool":P.u?"Enregistrer":"Ajouter à mon bar";
  // le dessin attend une pause dans la frappe : son étiquette dépend du nom
  const dessin=()=>{ const c=$1(".pe-c"); if(!c) return; c.style.cssText=fondStyle(P.id?btFond(P.id,P.n):"#ffffff"); c.querySelector(".fb-cb").innerHTML=P.id?btSVG(P.id,1,{n:P.n}):omSVG("gin"); }; clearTimeout(P.t); if(tape) P.t=setTimeout(dessin,280); else dessin(); P.vu=1; }
const peP=()=>faHaut().pe, peVoir=()=>peMaj(faHaut().el,peP());

// ---------- la fiche d'une bouteille ----------
const btJours=t=>{ const j=Math.floor((Date.now()-t)/864e5); return j<1?"aujourd’hui":j<2?"hier":"il y a "+j+" jours"; };
const btTete=b=>`<div class="fb-ct"><div class="fb-cb"><span data-u="${esc(b.u)}">${b.q>0?fbBt(b):omSVG(b.id)}</span></div><div class="fb-ci"><h2>${esc(caveLabel(b))}</h2>${b.n?`<p class="fb-ty">${esc(caveType(b.id))}</p>`:""}<p class="fb-tx">${fbVerres(b.q,b.id)}</p>${fbUrge(b.id,caveKeep(b))==null?"":`<p class="fb-fin">${fbFin(caveKeep(b))}</p>`}</div></div>${fbReglette(b)}`;
function btFaits(b){ const d=caveDeg(b), g=caveGouts(b), F=[["Reste",fmtMl(b.q)+" sur "+num(b.v/10)]]; if(d||caveDegSu(b)) F.push(["Alcool",(caveDegSu(b)?"":"environ ")+num(d)+" %"]); if(g.length) F.push(["Goûts",btGouts(g)]); if(b.o&&b.q>0&&b.q<b.v) F.push(["Ouverte",btJours(b.o)]);
  return F.map(([t,v])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join(""); }
function btSheet(u){ const b0=caveBy(u); if(!b0) return; const id="bt-"+u;
  feuille(()=>({title:"",body:`<div class="bt-h fnd" style="${fondStyle(btFond(b0.id,b0.n))}">${btTete(b0)}</div><dl class="bt-d">${btFaits(b0)}</dl><div class="bt-p"><label for="${esc(id)}">Prix payé</label><input id="${esc(id)}" class="pe-i court" data-btprix="${esc(u)}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="0" value="${b0.p?num(b0.p):""}"><span>${(S.settings.cur||"CHF")==="EUR"?"€":"CHF"}</span></div><div class="fb-as"><button class="fb-ac" data-a="btrachat" data-u="${esc(u)}">J’en ai racheté une</button><button class="fb-ac" data-a="btmod" data-u="${esc(u)}">Modifier</button></div><div class="bt-r"><button data-a="ing" data-id="${b0.id}">Recettes et conseils${FB_VA}</button><button class="rouge" data-a="btretire" data-u="${esc(u)}">Retirer du bar</button></div>`,after:fbAnime}),
    el=>{ const b=caveBy(u); if(!b) return setTimeout(btPartie,0); const h=el.querySelector(".bt-h"); h.style.cssText=fondStyle(btFond(b.id,b.n)); h.innerHTML=btTete(b); el.querySelector(".bt-d").innerHTML=btFaits(b); el.querySelector('.bt-r [data-a="ing"]').dataset.id=b.id; const p=el.querySelector("[data-btprix]"); if(p!==document.activeElement) p.value=b.p?num(b.p):""; fbAnime(); },"bts").bt=u; }
document.addEventListener("change",e=>{ const u=e.target.dataset&&e.target.dataset.btprix, b=u&&caveBy(u); if(!b) return; const p=Math.max(0,Math.min(1e5,Math.round((peNum(e.target.value)||0)*100)/100)); caveEdit(u,{p}); if(!b.n) S.price=Object.assign({},S.price,{[b.id]:{p,v:b.v}}); changed(); });
// dans la fiche d'un alcool : ses bouteilles, ou de quoi en ajouter une
function btListe(id){ const L=caveOrder(id).concat(caveOf(id).filter(b=>b.q<=0)); if(!L.length) return `<div class="sp16"></div><div class="btn-row"><button class="btn" data-a="fbjai" data-id="${id}">Ajouter à mon bar</button></div>`;
  return `<div class="gh">${L.length>1?"Tes bouteilles":"Ta bouteille"}</div><div class="group">${L.map(b=>`<button class="row tap bt-li" data-a="bt" data-u="${esc(b.u)}">${b.q>0?btSVG(b.id,b.q/b.v,{n:b.n}):omSVG(b.id)}<div class="grow"><div class="t">${esc(caveLabel(b))}</div><div class="s">${fbVerres(b.q,b.id)}</div></div>${IC.chev}</button>`).join("")}</div>`; }

Object.assign(ACT,{
  // le champ perd le focus : le clavier libère la place du message
  aj:d=>{ const i=document.getElementById("aq"); if(i) i.blur(); AJ_NEUF=d.id+"|"+d.n; const r=ajMettre(d.id,d.n); changed(); AJ_NEUF=""; toast(caveLabel(r.b)+" : dans ton bar",faAnnule(r.annule)); },
  ajvide:(d,t)=>{ const i=t.closest(".fa-q").querySelector("input"); i.value=""; i.dispatchEvent(new Event("input",{bubbles:true})); i.focus(); },
  ajtout:()=>{ const sh=faHaut(); sh.tout=1; sh.maj(sh.el); }, ajperso:d=>persoSheet(d.n),
  ptype:d=>{ const P=peP(); P.id=d.id; P.main=1; peVoir(); }, pgout:d=>{ const P=peP(), k=P.g.indexOf(d.k); if(k>=0) P.g.splice(k,1); else if(P.g.length<3) P.g.push(d.k); peVoir(); },
  pvol:d=>{ peP().v=+d.v; document.getElementById("pv").value=""; peVoir(); },
  pok:()=>{ const P=peP(), el=faHaut().el; if(!P.id){ el.querySelector(".sheet-body").scrollTo({top:0,behavior:REDUCED.matches?"auto":"smooth"}); return; } if(document.activeElement) document.activeElement.blur();
    const m=marqueDe(P.n), a=caveA(peNum(P.a)), o={n:P.n,v:peVol(P),a:m&&m.id===P.id&&m.a===a?null:a,g:P.g}, b=P.u?(caveEdit(P.u,Object.assign({id:P.id},o)),caveBy(P.u)):caveAdd(P.id,o);
    if(P.u){ if(FB.sel.length) FB.sel=[b.id]; } else { FB.sel=[b.id]; FB.idee=""; } FB.u[b.id]=b.u; if(P.u) closeSheet(); else closeAll(); changed(); if(!P.u){ if(TAB==="bar") fbMontre(b.id); toast(caveLabel(b)+" : dans ton bar",faAnnule(()=>{ caveDel(b.u); changed(); })); } },
  bt:d=>btSheet(d.u), btmod:d=>persoSheet("",d.u), btrachat:d=>btRachat(d.u), btretire:d=>btRetire(d.u)
});
["pok","btrachat"].forEach(k=>HAPTIC.add(k));
