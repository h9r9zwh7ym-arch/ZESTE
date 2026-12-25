// ================= ZESTE 2.0, façade : la fiche recette =================
// Un écran à la couleur du verre : le nom, les doses sous les bouteilles (les tiennes, à leur niveau), la méthode en quelques phrases. En bas, toujours
// à portée : le cœur et « Je me sers ». Le reste (ta note, ta version, l'histoire, le goût, les chiffres, le partage) est derrière « En savoir plus » (recPlus), sans répéter la fiche.
// La fiche n'est peinte qu'une fois : changer le nombre de verres ne redessine ni le verre ni la méthode.

// ---------- les mots : « la vodka », « du gin », « de l'orgeat », avec les noms courts du Bar ----------
const reMin=id=>lc(caveType(id));
const reLe=id=>{ const n=reMin(id); return /^clous/.test(n)?"les "+n:/^[aeiouyéèêàâîïôœ]/i.test(n)?"l’"+n:(FEM.test(n)?"la ":"le ")+n; };
const reDu=id=>{ const a=reLe(id); return a.startsWith("le ")?"du "+a.slice(3):a.startsWith("les ")?"des "+a.slice(4):"de "+a; };

// les noms de cocktails : « le Negroni », « l’Americano », « la Margarita » ; et « ce », « cet », « cette »
const COF=/margarita|colada|lemonade|^(paloma|caipir|absinthe [àf]|canch|floradora|pink lady|white lady|mauresque|michelada|sangria|bicicletta|contessa|piscola|limonade|citronnade|canneberge|pomme d|suze)/i, COV=/^[aeiouyéèêàâîïôœ]/i;
const coLe=r=>/^(el|les?|la) /i.test(r.n)?r.n:COV.test(r.n)?"l’"+r.n:(COF.test(r.n)?"la ":"le ")+r.n, coCe=r=>(COF.test(r.n)?"cette ":COV.test(r.n)?"cet ":"ce ")+r.n;

// ---------- change une bouteille, change de cocktail ----------
// k : combien d'ingrédients changent ; plus : ceux qui arrivent. Le sucre vaut le sirop, l'eau ne compte pas, et ce qui est facultatif d'un côté n'est pas une différence.
const RE_EQ={sucre_poudre:"sirop_sucre",sucre:"sirop_sucre"}, RE_LIBRE={opt:1,rinse:1};
const reTous=r=>r.ing.filter(i=>i.id!=="eau").map(i=>Object.assign({},i,{id:RE_EQ[i.id]||i.id})), reNeed=r=>reTous(r).filter(i=>!RE_LIBRE[i.r]);
function reEcart(r,v){ const A=reNeed(r), B=reNeed(v), ids=l=>new Set(l.map(i=>i.id)), a=ids(reTous(r)), b=ids(reTous(v)), moins=[...ids(A)].filter(i=>!b.has(i)), plus=[...ids(B)].filter(i=>!a.has(i)), M=l=>joinFr(l.map(reMin));
  const doses=B.some(i=>!A.some(x=>x.id===i.id&&Math.abs(mlOf(x)-mlOf(i))<.5));
  const t=plus.length===1&&moins.length===1? reMin(plus[0])+" au lieu "+reDu(moins[0]) : plus.length&&!moins.length? "avec "+joinFr(plus.map(reDu))+" en plus" : plus.length? M(plus)+" à la place"
    : moins.length? "sans "+moins.map(reMin).join(" ni ") : doses||!v.gar||v.gar===r.gar? "autres doses" : "décor : "+lc(v.gar);
  return {t,plus:plus.length?plus:[B[0].id],k:plus.length+moins.length}; }
// les variantes rangées sous la même fiche, puis les cousins de la carte à trois ingrédients près ; faisables d'abord, les plus proches devant. Jamais une création à tester.
function reVar(r){ const F=ficheDe(r.id), vus=new Set([r.id]), out=[], add=(v,max)=>{ if(!v||vus.has(v.id)||(v.cr&&!r.cr)) return; const e=reEcart(r,v); if(e.k>max) return; vus.add(v.id); out.push(Object.assign({v,ok:status(v).ok},e)); };
  RECS.forEach(v=>{ if(ficheDe(v.id)===F) add(v,99); }); (r.v||[]).forEach(i=>add(RMAP[i],3));
  return out.sort((a,b)=>b.ok-a.ok||a.k-b.k||fbConnu(a.v)-fbConnu(b.v)); }
const reVas=r=>reVar(r).map(x=>`<button class="re-vb${x.ok?"":" loin"}" data-a="rec" data-id="${x.v.id}"><span class="re-vd">${x.plus.slice(0,2).map(i=>reBt(has(i)?i:"",i)).join("")}</span><b>${esc(x.v.n)}</b><i>${esc(x.t)}</i></button>`).join("");

// ---------- les ingrédients ----------
// k : l'alcool qui sera pris ("" s'il manque) ; ta bouteille en cours, à son niveau
function reBt(k,id){ if(!k) return omSVG(id); const b=caveHas(k)&&caveActive(k); return b?btSVG(k,b.q/b.v,{n:b.n}):dsSVG(k,1); }
function reEcartDose(it){ return it.orig!=null&&Math.abs(it.q-it.orig)>.01?(it.q>it.orig?"+":"−")+fmtQ({id:it.id,q:Math.abs(it.q-it.orig),u:it.u},1):""; }
function reIng(it,mult,st){ const id=it.id, libre=it.r==="opt"||it.r==="rinse", la=has(id), sub=!la&&!libre&&st.subs[id], manque=!la&&!sub&&!libre, q=fmtQ(it,mult), nom=caveType(sub||id);
  const i=[sub?"au lieu "+reDu(id):"",{opt:"facultatif",top:"pour compléter",float:"à la fin",rinse:"pour rincer"}[it.r]||"",reEcartDose(it)].filter(Boolean).join(", ");
  return `<button data-a="ing" data-id="${id}" aria-label="${esc([q,nom,i,manque?"il t’en manque":""].filter(Boolean).join(", "))}"><span class="fb-d">${reBt(la?id:sub||"",id)}</span>${manque?`<span class="re-x">manque</span>`:""}<b>${esc(q)}</b><span class="fb-n">${esc(nom)}</span>${i?`<i>${esc(i)}</i>`:""}</button>`; }
// combien par rangée : une seule jusqu'à six, sinon deux rangées pleines ; moins en petit écran ou en gros texte
const RE_COL=n=>n<7?[n,n<5?n:3]:n<9?[4,4]:[5,n>9?4:3];

// ---------- la fiche ----------
const RE_COEUR=on=>`<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4C5.4 15.6 2.8 12.4 2.8 8.9A4.9 4.9 0 0 1 12 6.6A4.9 4.9 0 0 1 21.2 8.9C21.2 12.4 18.6 15.6 12 20.4Z" fill="${on?"currentColor":"none"}" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/></svg>`;
// le nom revient en petit dans la barre quand le grand est sorti de l'écran : pour les yeux seulement, VoiceOver a déjà lu le grand
const reTitre=sh=>{ const t=sh.el.querySelector(".sheet-head .st"); if(t) t.setAttribute("aria-hidden","true"); };
const reItems=(r,sh)=>sh._ver==="mine"?adjItems(r):r.ing;
function reVerre(r,o){ const f=GV_FORMES[r.g]||GV_FORMES.rocks, y=Math.max(0,f.s[1]-(/menthe|basilic/i.test(r.gar||"")?19:12)); return gvSVG(r,o).replace('viewBox="-32 0 64 90"',`viewBox="-29 ${y} 62 ${90-y}" preserveAspectRatio="xMidYMax meet"`); }
// la taille du nom suit son mot le plus long et sa longueur : jamais coupé, trois lignes au plus
function reTaille(n){ const L=Math.max(...n.split(/[\s-]+/).map(x=>x.length)); return Math.max(25,Math.min(44,Math.floor(n.length>22?33:n.length>15?37:44),Math.floor(400/L))); }
function reSous(r,sh){ const m=sh._ver==="mine"?calc(adjItems(r),r.m,r.ice):metricsR(r), st=status(r), X=st.miss.filter(i=>!st.subs[i]);
  return `<p>${m.abv<.5?"Sans alcool":Math.round(m.abv)+" % d’alcool dans le verre"}</p>${r.cr?`<p class="re-k">Création à tester</p>`:r.mine?`<p class="re-k">Ta création</p>`:""}${X.length?`<p class="re-mq">Il manque ${X.length<3?joinFr(X.map(reLe)):X.length+" ingrédients"}</p>`:""}`; }
function reNb(r,sh){ const n=sh._mult, b=(d,t,i,off)=>`<button class="rc-p" data-a="mult" data-d="${d}" aria-label="${t}"${off?" disabled":""}>${i}</button>`;
  return `<span class="rc-n">${b(-1,"Un verre de moins",RC_MOINS,n<2)}<b aria-live="polite">${fbS(n,"verre")}</b>${b(1,"Un verre de plus",RC_PLUS,n>7)}</span>`; }
const reVer=(r,sh)=>getAdj(r.id)?`<span class="rc-n">${[["mine","Ta version"],["orig","Originale"]].map(([k,t])=>`<button data-a="ver" data-v="${k}" aria-pressed="${sh._ver===k}">${t}</button>`).join("")}</span>`:"";
const reIngs=(r,sh)=>{ const st=status(r), o=r.ing, L=reItems(r,sh); return o.map(i=>reIng(L.find(x=>x.id===i.id&&x.r===i.r)||i,sh._mult,st)).join(""); };
// ---------- la méthode : deux ou trois phrases, les doses sont déjà au-dessus ----------
// Ce qui se verse après (bulles, filet, crème) est nommé à part ; le reste est « tout ». Les recettes qui ont leur propre texte (r.st) le gardent.
function methode(r){ if(r.st) return r.st; const g=GLASSES[r.g]||"un verre";
  const R=k=>r.ing.filter(i=>i.r===k), top=R("top"), flo=R("float"), rin=R("rinse")[0], M=r.ing.filter(i=>!["top","float","rinse"].includes(i.r)), H=r.m==="mshake"||r.m==="mbuild"||r.m==="build"?M.filter(i=>i.u==="f"||i.u==="br"):[], L=M.filter(i=>!H.includes(i)), herbes=listN(H).replace(/ (fraîche|frais)\b/g,"");
  const pur=r.ice==="none", froid=["shake","stir","mshake"].includes(r.m), le=rin&&froid, ou=pur?"dans "+(le?"le verre":g+(froid?(/^une /.test(g)?" bien froide":" bien froid"):"")):(r.ice==="pilee"?"sur de la glace pilée":r.ice==="big"?"sur un gros glaçon":"sur de la glace")+", dans "+(le?"le verre":g);
  const part=top.length||flo.length, tout=!part?"":L.length<4?listN(L):"tout sauf "+listN(top.concat(flo)), X=L.filter(i=>ING[i.id].cat==="sirop"||ING[i.id].bsml&&ING[i.id].cat==="frais"), doux=X.length?" avec "+listN(X):"";
  const O=[rin&&"Rince "+g+" avec quelques gouttes "+de(lc(shortN(rin.id)))+(has(rin.id)?"":", si tu en as,")+" et jette le reste."];
  if(r.m==="shake"||r.m==="mshake"){ const oeuf=M.find(i=>i.id==="blanc_oeuf"), mousse=oeuf&&oeuf.r!=="opt";
    if(H.length) O.push("Écrase doucement "+herbes+doux+" au fond du shaker.");
    if(L.some(i=>ING[i.id].bsml&&ING[i.id].cat==="frais")) O.push("Remue d’abord sans glace pour dissoudre le sucre.");
    const Z=H.length?"Ajoute "+(part?listN(L.filter(i=>!X.includes(i))):"le reste")+(mousse?", secoue ":part?", puis secoue ":" et secoue "):"Secoue "+(tout?tout+" ":"");
    O.push(Z+(mousse?"10 s sans glace pour la mousse, puis ":"")+"12 s avec beaucoup de glace"+(oeuf&&!mousse?", après 10 s sans glace si tu mets le blanc d’œuf.":"."),"Filtre "+ou+"."); }
  else if(r.m==="stir") O.push("Remue "+(tout?tout+" ":"")+"30 s avec beaucoup de glace.","Filtre "+ou+".");
  else if(r.m==="build") O.push(H.length?"Mets "+herbes+" dans "+g+(pur?"":r.ice==="pilee"?" avec de la glace pilée":" avec de la glace")+", puis verse "+(part?listN(L):"le reste et remue doucement")+".":"Verse "+(tout||"tout")+" "+ou+(part?"":(pur?"":",")+" et remue"+(L.some(i=>ING[i.id].fizz)?" doucement":""))+".");
  else if(r.m==="mbuild"){ const D=L.filter(i=>["sirop","jus"].includes(ING[i.id].cat)), Y=L.filter(i=>!D.includes(i)), bas=" au fond du verre.";
    O.push(H.length?"Écrase doucement "+herbes+(D.length?" avec "+listN(D):"")+bas:D.length?"Mélange "+listN(D)+bas:"",(Y.length?"Ajoute "+listN(Y)+", remplis":"Remplis")+" de glace pilée et remue."); }
  else if(r.m==="hot"){ const B=L.slice().sort((a,b)=>mlOf(b)-mlOf(a))[0], cafe=L.some(i=>i.id==="cafe"||i.id==="espresso"), A=L.filter(i=>ING[i.id].abv>0&&i!==B), X=L.filter(i=>i!==B&&!ING[i.id].abv);
    O.push(cafe?"Verse le café chaud et le sucre dans "+g+" chaud, et remue.":B&&B.id==="eau"?"Verse l’eau très chaude sur "+listN(X)+", dans "+g+" chaud.":B?"Chauffe "+art(B.id)+(X.length?" avec "+listN(X):"")+" sans faire bouillir, et verse dans "+g+" chaud.":"",A.length?"Ajoute "+listN(A)+" et remue.":""); }
  else if(r.m==="louche") O.push("Verse l’absinthe dans "+g+".","Fais couler l’eau glacée goutte à goutte, sur un sucre si tu aimes, jusqu’à ce qu’elle se trouble.");
  if(top.length) O.push("Complète avec "+listN(top)+(!flo.length&&top.some(i=>ING[i.id].fizz)?" et remue une seule fois.":"."));
  flo.forEach((i,k)=>{ const I=ING[i.id], n=art(i.id); O.push(I.cat==="bitters"?"Dépose quelques gouttes "+de(lc(shortN(i.id)))+" sur le dessus.":I.sug>=40?"Termine par "+n+", en filet, pour le dégradé.":(k<flo.length-1?"Ajoute ":"Termine par ")+n+", sur le dos d’une cuillère."); });
  return O.filter(Boolean).join(" "); }
// les mots du lexique se touchent, une fois chacun ; les durées ressortent
const reMethode=r=>{ const vus=new Set(); return `<p class="re-mt">${termify(esc(methode(r))).replace(/<span class="term"[^>]*data-k="([^"]+)"[^>]*>([^<]*)<\/span>/g,(m,k,t)=>{ if(vus.has(k)) return t; vus.add(k); return m; }).replace(/\b\d+ (?:s|min)\b/g,"<b>$&</b>")}</p>${r.gar&&!/^aucune/i.test(r.gar)?`<p class="re-de"><b>Décor</b> ${esc(r.gar)}</p>`:""}`; };
const rePied=id=>{ const f=S.fav.includes(id); return `<button class="fb-ac re-co" data-a="fav" data-id="${id}" aria-label="Favori" aria-pressed="${f}">${RE_COEUR(f)}</button><button class="fb-go" data-a="made" data-id="${id}">Je me sers</button>`; };

function recSheet(id){ const r=RMAP[id]; if(!r) return; S.opens=S.opens||{}; S.opens[id]=(S.opens[id]||0)+1; save();
  const e={_mult:S.settings.glasses||1,_ver:getAdj(id)?"mine":"orig"}, [c,c2]=RE_COL(r.ing.length); const aj=()=>JSON.stringify(getAdj(id)||0); let adj=aj();
  const sh=feuille(()=>{ const V=reVas(r); return {title:r.n,foot:rePied(id),body:`<div class="re-h"><div class="re-c"><div class="re-t"><h2 style="--f:${reTaille(r.n)}">${esc(r.n)}</h2><div class="re-p">${reSous(r,e)}</div><div class="re-n">${reNb(r,e)}</div></div><div class="re-g dg" data-a="jiggle">${reVerre(r)}</div></div><div class="re-n re-ve">${reVer(r,e)}</div><h3 class="fb-sr">Ingrédients</h3><div class="re-i${c>4?" pt":""}" style="--c:${c};--c2:${c2}">${reIngs(r,e)}</div></div>
<h3 class="fb-sr">Préparation</h3>${reMethode(r)}${r.tip?`<p class="re-a"><b>Astuce</b> ${esc(r.tip)}</p>`:""}${V?`<h3 class="fa-h">Change une bouteille, change de cocktail</h3><div class="fb-vs re-v">${V}</div>`:""}<button class="re-pl" data-a="recplus" data-id="${id}"><span>En savoir plus<small>Ta note, ta version, histoire, goût</small></span>${FB_VA}</button>`}; },
  el=>{ if(!RMAP[id]){ setTimeout(()=>{ if(SHEETS[SHEETS.length-1]===sh) closeSheet(); },0); return; }      // création supprimée depuis « En savoir plus »
    const a=aj(), q=(s,h)=>{ const x=el.querySelector(s); if(x&&x.dataset.h!==h){ x.innerHTML=h; x.dataset.h=h; } }; if(a!==adj){ adj=a; sh._ver=getAdj(id)?"mine":"orig"; }
    q(".re-p",reSous(r,sh)); q(".re-t .re-n",reNb(r,sh)); q(".re-ve",reVer(r,sh)); q(".re-i",reIngs(r,sh)); q(".re-v",reVas(r)); q(".sheet-foot",rePied(id)); },"re");
  sh.el.classList.add("fnd"); sh.el.style.cssText+=";"+fondStyle(recFond(r)); sh.el.setAttribute("aria-label",r.n); reTitre(sh); Object.assign(sh,e,{recId:id,setMult:d=>{ sh._mult=Math.max(1,Math.min(8,sh._mult+d)); paintSheet(sh); },setVer:v=>{ sh._ver=v; paintSheet(sh); }}); wakeOn(); return sh; }

// ---------- en savoir plus : ta note, ta version, l'histoire, le goût, les chiffres ; rien de ce qui se lit déjà sur la fiche ----------
const RE_AXE={s:["Sucre","Bien moins sucré","Un peu moins sucré","Un peu plus sucré","Bien plus sucré","Moins sucré","Plus sucré"],a:["Acidité","Bien moins acide","Un peu moins acide","Un peu plus acide","Bien plus acide","Moins acide","Plus acide"],f:["Force","Bien plus léger","Un peu plus léger","Un peu plus fort","Bien plus fort","Plus léger","Plus fort"]};
const rpEtoiles=r=>{ const n=S.ratings[r.id]||0, p=popOn("rate"+r.id); return [1,2,3,4,5].map(k=>`<button class="${k<=n?"on":""}${p&&k<=n?" pop":""}" data-a="rate" data-id="${r.id}" data-n="${k}" aria-label="${fbS(k,"étoile")}" aria-pressed="${k<=n}">${IC.star}</button>`).join(""); };
// les réglages proposés sont ceux du moteur (adjAxes) : pas de « Sucre » sur une recette qui n'en a pas
function rpVersion(r){ const A=(S.adj||{})[r.id]||{}, D=getAdj(r.id)?adjItems(r).filter(i=>i.orig!=null&&Math.abs(i.q-i.orig)>.01):[];
  const L=adjAxes(r).map(k=>{ const v=A[k]||0, T=RE_AXE[k], b=(d,i)=>`<button class="rc-p" data-a="adj" data-id="${r.id}" data-k="${k}" data-v="${v+d}" aria-label="${T[d<0?5:6]}"${Math.abs(v+d)>2?" disabled":""}>${i}</button>`;
    return `<div class="rp-a"><span><b>${T[0]}</b> <span aria-live="polite">${v?T[v<0?v+3:v+2]:"Comme l’original"}</span></span><span class="rc-n">${b(-1,RC_MOINS)}${b(1,RC_PLUS)}</span></div>`; }).join("");
  return L&&`<h3 class="fa-h">Ta version</h3>${L}${D.length?`<p class="rp-d">${D.map(i=>`${esc(caveType(i.id))} ${fmtQ(i,1)} au lieu de ${fmtQ({id:i.id,q:i.orig,u:i.u},1)}`).join("<br>")}</p><button class="fb-ac rp-o" data-a="adjreset" data-id="${r.id}">Revenir à l’original</button>`:""}`; }
function rpChiffres(r){ const I=adjItems(r), c=hasPrices()?costOf(I,1):null, n=madeCount(r.id), sans=c&&c.miss.length?joinFr(c.miss.map(reLe)):"";
  return [["Quantité",fmtMl(calc(I,r.m,r.ice).vol)],c&&c.tot>.01&&["Coût"+(sans?`<small>sans compter ${esc(sans)}</small>`:""),chf(c.tot)],hasTaste()&&["Pour toi",matchPct(r)+" %"],n&&["Déjà fait",n+" fois"]].filter(Boolean).map(([a,b])=>`<div><span>${a}</span> <b>${b}</b></div>`).join(""); }
const rpRaison=r=>reasons(r).replace(/^\s*\.?\s*$/,"");
function recPlus(id){ if(!RMAP[id]) return;
  const sh=feuille(()=>{ const r=RMAP[id], T=[...new Set(r.ing.map(i=>i.id))].filter(x=>ING[x].tip&&["spirit","liqueur","amaro","vin","bitters"].includes(ING[x].cat)), H=(t,b)=>b?`<h3 class="fa-h">${t}</h3>${b}`:"";
    return {title:r.n,body:`<div class="rp-h"><h2>${esc(r.n)}</h2><p>${esc([FAMILIES[r.fam],r.c&&"classique",r.s&&"suisse",inSeason(r)&&"de saison"].filter(Boolean).join(", "))}</p><div class="rp-e" role="group" aria-label="Ta note">${rpEtoiles(r)}</div></div>
<div class="rp-n"><textarea class="note" data-note="${id}" placeholder="Tes remarques" aria-label="Tes remarques">${esc(S.notes[id]||"")}</textarea></div><div class="rp-v">${rpVersion(r)}</div>${H("Histoire",r.h&&`<p class="rp-t">${esc(r.h)}</p>`)}${H("Goût",`<div class="rp-g">${radarSVG(profileR(r))}<p>${esc(rpRaison(r))}</p></div>`)}<h3 class="fa-h">En chiffres</h3><div class="rp-i">${rpChiffres(r)}</div>${H("Quelle bouteille choisir",T.map(x=>`<details class="rp-b"><summary>${esc(ING[x].n)}${FB_VA}</summary><p>${esc(ING[x].tip)}</p></details>`).join(""))}
<div class="bt-r"><button data-a="tolab" data-id="${id}">Modifier dans le labo${FB_VA}</button><button data-a="sharecard" data-id="${id}">Partager en image${FB_VA}</button>${r.mine?`<button class="rouge" data-a="delcustom" data-id="${id}">Supprimer cette création</button>`:""}</div>`}; },
  el=>{ const r=RMAP[id]; if(!r) return; const q=(s,h)=>{ const x=el.querySelector(s); if(x&&x.dataset.h!==h){ x.innerHTML=h; x.dataset.h=h; } }; q(".rp-e",rpEtoiles(r)); q(".rp-v",rpVersion(r)); q(".rp-i",rpChiffres(r)); },"replus");
  const r=RMAP[id]; sh.el.classList.add("fnd"); sh.el.style.cssText+=";"+fondStyle(recFond(r)); sh.el.setAttribute("aria-label",r.n+", en savoir plus"); reTitre(sh); return sh; }
Object.assign(ACT,{ recplus:d=>{ recPlus(d.id); } });

// « Je me sers » : on trinque. Un second verre vient toucher celui de la fiche, puis s'en va ; le reçu monte en dessous.
function clink(r){ const sh=SHEETS[SHEETS.length-1], g=sh&&sh.recId===r.id&&sh.el.querySelector(".re-g"); if(!g||!FX("clink")) return; const v=g.querySelector(".ck"); if(v) v.remove(); g.classList.remove("tchin"); void g.offsetWidth;
  const e=document.createElement("span"); e.className="ck"; e.setAttribute("aria-hidden","true"); e.innerHTML=reVerre(r)+[-62,-28,8,40].map(a=>`<i style="--a:${a}deg"></i>`).join(""); e.style.setProperty("--c",r.col);
  g.append(e); g.classList.add("tchin"); setTimeout(()=>{ if(e.isConnected){ e.remove(); g.classList.remove("tchin"); } },1500); }
