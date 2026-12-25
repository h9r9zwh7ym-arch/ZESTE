// ================= ZESTE 2.2, façade : Cocktails =================
// Au repos, trois rangées qui glissent : ce que tu peux faire (en affiches, à la couleur du verre), ce à quoi il manque une chose, le reste.
// Un mot cherché, les favoris ou le titre d'une rangée ouvrent une grille de verres. « Explorer » réunit goût, lignées et monde (socle/explore.js).
// Une fiche par cocktail, comme au Bar et à l'accueil : ses variantes sont dans sa fiche, les créations jamais testées attendent derrière « Voir aussi ».
const CX={exp:"radar",n:12,pas:42}, CX_RANGS=[["ok","Faisables maintenant"],["one","Il manque une chose"],["rest","Pour plus tard"]];
const cxEtat=r=>{ const s=status(r); return s.ok?"ok":s.subOk||s.miss.length===1?"one":"rest"; };

// ---------- quels cocktails ----------
// chercher un nom, les favoris et le filtre « Créations » montrent tout ; sinon une variante ne se montre que si sa tête de fiche n'est pas déjà là
const cxEntier=()=>CF.tout||CF.q||CF.main==="fav"||CF.x.includes("crea");
function cxRangees(L){ const P=CX_RANGS.map(([k])=>L.filter(r=>cxEtat(r)===k)); if(cxEntier()) return P; const vus=new Set();
  return P.map(p=>{ const F=new Set(fbFiches(p.filter(r=>!r.cr)).filter(r=>{ const k=ficheDe(r.id); return r.id===k||!vus.has(k); })); F.forEach(r=>vus.add(ficheDe(r.id))); return p.filter(r=>F.has(r)); }); }
const cxRang=()=>CX_RANGS.findIndex(x=>x[0]===CF.main);
function cxListe(){ const L=filtered(), P=cxRangees(L), k=cxRang(), V=new Set(k<0?P.flat():P[k]); return L.filter(r=>V.has(r)); }
function cxAussi(L){ const R=cxEntier()?[]:filtered().filter(r=>!L.includes(r)&&(cxRang()<0||cxEtat(r)===CF.main)), c=R.filter(r=>r.cr).length, v=R.length-c;
  const t=CF.tout&&!CF.q&&CF.main!=="fav"?"Masquer les variantes"+(L.some(r=>r.cr)?" et les créations":""):R.length?"Voir aussi "+joinFr([v&&fbS(v,"variante"),c&&fbS(c,"création")+" à tester"].filter(Boolean)):"";
  return t?`<div class="cx-au"><button class="fb-ac" data-a="cxtout">${t}</button></div>`:""; }

// ---------- un verre, une affiche ----------
// sous le titre « Il manque une chose », le nom de la bouteille suffit
const cxManque=(r,court)=>{ const s=status(r); return s.ok?r.cr?"à tester":"":s.subOk?"avec "+reMin(s.subs[s.miss[0]])+" à la place":court?reLe(s.miss[0]):seManque(r); };
const cxVerre=(r,s,pale)=>`<button class="fb-v${pale?" loin":""}" data-a="rec" data-id="${r.id}">${gvSVG(r)}<span>${esc(r.n)}</span>${s?`<i>${esc(s)}</i>`:""}</button>`;
const cxAff=r=>`<button class="cx-af fnd" data-a="rec" data-id="${r.id}" style="${fondStyle(recFond(r))}"><span style="--f:${Math.min(22,Math.floor(112/Math.max(...r.n.split(/[\s-]+/).map(acLarge))))}">${esc(r.n)}</span>${reVerre(r)}</button>`;
function cxRangee(k,nom,L){ if(!L.length) return ""; const n=L.length, sig=[CF.base,CF.type,CF.fam,CF.x].join("/");
  return `<h2><button data-a="cmain" data-v="${k}"><b>${nom}</b> <i>${n}</i>${FB_VA}</button></h2><div class="cx-ra${k==="ok"?" aff":""}" data-ra="${esc(k+"|"+sig)}" role="group" aria-label="${nom}">${L.slice(0,CX.n).map(r=>k==="ok"?cxAff(r):cxVerre(r,cxManque(r,k==="one"))).join("")}${n>CX.n?`<button class="cx-to" data-a="cmain" data-v="${k}">Voir les ${n}</button>`:""}</div>`; }
function cxGrille(L){ const k=cxRang(), lim=CF.lim||CX.pas, n=L.length, t=CF.q?"Résultats":CF.main==="fav"?"Favoris":CF.tout?"Variantes comprises":k>=0?CX_RANGS[k][1]:"Tous les cocktails";
  return `<h2><b>${t}</b> <i>${n}</i></h2><div class="fa-v cx-gr">${L.slice(0,lim).map(r=>cxVerre(r,cxManque(r,k===1&&!CF.q),k<0&&!status(r).ok)).join("")}</div>${n>lim?`<div class="cx-au"><button class="fb-ac" data-a="listmore">Afficher ${Math.min(CX.pas,n-lim)} de plus</button></div>`:""}`; }

// ---------- les boutons ----------
const cxB=(a,t,on,x)=>`<button class="pe-b" data-a="${a}" aria-pressed="${!!on}">${esc(t)}${x?IC.x:""}</button>`, cxNom=(g,k)=>({type:()=>CTYPES.find(x=>x[0]===k)[1],fam:()=>FAMILIES[k],x:()=>XF.find(x=>x[0]===k)[1],sort:()=>k==="az"?"De A à Z":"Moins chers"})[g]();
const CX_BASES=["gin","rhum","whisky","vodka","agave","brandy","eaux","amer"];
// en tête ce qui est allumé sans avoir son bouton : les mots compris de la recherche, une rangée ouverte, les filtres de la feuille
function cxBoutons(){ const P=nlParse(CF.q), k=cxRang(), u=(g,k)=>cxB(`unf" data-g="${g}" data-k="${k}`,cxNom(g,k),1,1);
  return (P?`<span class="nl-f">${P.T.map((t,i)=>`<button class="pe-b" data-a="nlrm" data-i="${i}" aria-pressed="true" aria-label="Retirer ${esc(t.n)}">${esc(t.n)}${IC.x}</button>`).join("")}</span>`:"")
    +(k>0?cxB(`cmain" data-v="${CF.main}`,CX_RANGS[k][1],1,1):"")+CF.type.filter(t=>t!=="sans").map(t=>u("type",t)).join("")+CF.fam.map(f=>u("fam",f)).join("")+CF.x.map(x=>u("x",x)).join("")+(CF.sort!=="score"?u("sort",CF.sort):"")
    +cxB('cmain" data-v="ok',"Faisables",CF.main==="ok")+cxB('cmain" data-v="fav',"Favoris",CF.main==="fav")+CX_BASES.map(b=>cxB(`cxbase" data-k="${b}`,BASE_LABEL[b].split(" &")[0],CF.base.includes(b))).join("")+cxB('cxsans',"Sans alcool",CF.type.includes("sans")); }
// tout ce qui change quand on tape ; le champ, lui, n'est jamais recréé pendant la saisie (iOS y perdrait des lettres)
function cocktailsResults(){ const L=cxListe(), rang=!CF.q&&!CF.main&&CF.sort==="score";
  return `<div class="cx-pi" data-ra="boutons" role="group" aria-label="Filtres">${cxBoutons()}</div>`+(!L.length?`<div class="cx-vi"><b>${CF.main==="fav"&&!S.fav.length?"Pas encore de favori":"Aucun cocktail"}</b><p>${CF.main==="fav"&&!S.fav.length?"Touche le cœur d’une fiche pour la retrouver ici.":"Enlève un filtre ou cherche autre chose."}</p></div>`
    :rang?cxRangees(filtered()).map((R,k)=>cxRangee(CX_RANGS[k][0],CX_RANGS[k][1],R)).join(""):cxGrille(L))+cxAussi(L); }
function cxPeint(){ const e=document.getElementById("cx-res"); if(!e||TAB!=="cocktails") return renderView("cocktails"); raGarde(e,()=>{ e.innerHTML=cocktailsResults(); }); const x=document.querySelector("#v-cocktails .fa-q .fb-x"); if(x) x.hidden=!CF.q; }

// ---------- la vue ----------
function vCocktails(){ const liste=CF.mode==="list", nf=nFilters(), o=(v,n,on)=>`<button role="tab" data-a="cxonglet" data-v="${v}" aria-selected="${on}">${n}</button>`; if(!liste) CX.exp=CF.mode;
  return `<div class="cx"><header class="fb-h"><div><h1 class="fb-sr">Cocktails</h1><div class="lb-o" role="tablist">${o("list","Cocktails",liste)}${o("explorer","Explorer",!liste)}</div></div></header>`
    +(liste?`<div class="cx-q">${faChamp("cq","Nom ou ingrédient").replace('id="cq"',`id="cq" value="${esc(CF.q)}"`).replace(CF.q?" hidden":"\0","")}<button class="fb-plusb" data-a="filters" aria-label="Filtres${nf?", "+fbS(nf,"actif"):""}">${IC.filter}${nf?`<b>${nf}</b>`:""}</button></div><div id="cx-res">${cocktailsResults()}</div>`
      :`<div class="seg c-modes" data-k="cmodes">${[["radar","Goût"],["tree","Lignées"],["world","Monde"]].map(([k,n])=>`<button class="${CF.mode===k?"on":""}" data-a="cmode2" data-v="${k}">${n}</button>`).join("")}</div>${({radar:radarView,tree:treeView,world:worldView})[CF.mode]()}`)+`</div>`; }

// ---------- la feuille des filtres ----------
// une famille qui est aussi un style (bulles, chauds, shots, sans alcool) n'est proposée qu'une fois
const FAM_AS_TYPE={bulles:"spritz",chaud:"chaud",shot:"shot",sansalcool:"sans"};
function filterSheet(){ CF.fam=CF.fam.filter(f=>{ const t=FAM_AS_TYPE[f]; if(t&&!CF.type.includes(t)) CF.type.push(t); return !t; });
  const b=(g,k,t)=>cxB(`tf" data-g="${g}" data-k="${k}`,t,CF[g].includes(k)), G=(t,h)=>`<h3 class="fa-h">${t}</h3><div class="pe-l">${h}</div>`;
  feuille(()=>{ const n=cxListe().length; return {title:"Filtres",body:G("Style",CTYPES.map(([k,v])=>b("type",k,v)).join(""))+G("Famille",Object.entries(FAMILIES).filter(([k])=>!FAM_AS_TYPE[k]).map(([k,v])=>b("fam",k,v)).join(""))
      +G("Alcool de base",CX_BASES.map(k=>b("base",k,BASE_LABEL[k])).join(""))+G("Autres",XF.map(([k,v])=>b("x",k,v)).join(""))+G("Dans quel ordre",[["score","Pour toi"],["az","De A à Z"]].concat(hasPrices()?[["cost","Moins chers"]]:[]).map(([k,v])=>cxB(`tsort" data-k="${k}`,v,CF.sort===k)).join(""))+`<div class="sp16"></div>`,
    foot:`<div class="cx-pf">${nFilters()?`<button class="fb-ac" data-a="resetf">Effacer</button>`:""}<button class="fb-go" data-a="closesheet">${n?"Voir "+fbS(n,"cocktail"):"Aucun cocktail"}</button></div>`}; }); }

const cxHaut=()=>{ CF.lim=0; renderView("cocktails"); const v=document.getElementById("v-cocktails"), p=v.querySelector(".cx-pi"); v.scrollTop=0; if(p) p.scrollLeft=0; };
Object.assign(ACT,{
  cmain:d=>{ CF.main=CF.main===d.v?"":d.v; CF.tout=0; cxHaut(); },
  cxbase:d=>{ CF.base=CF.base.length===1&&CF.base[0]===d.k?[]:[d.k]; CF.lim=0; renderView("cocktails"); },
  cxsans:()=>{ CF.type=CF.type.includes("sans")?CF.type.filter(x=>x!=="sans"):CF.type.concat("sans"); CF.lim=0; renderView("cocktails"); },
  cxonglet:d=>{ if(d.v==="list"){ CF.mode="list"; renderView("cocktails"); } else ACT.cmode2({v:CX.exp}); document.getElementById("v-cocktails").scrollTop=0; },
  listmore:()=>{ CF.lim=(CF.lim||CX.pas)+CX.pas; renderView("cocktails"); }, cxtout:()=>{ CF.tout=!CF.tout; renderView("cocktails"); },
  nlrm:d=>{ const P=nlParse(CF.q), t=P&&P.T[+d.i]; if(!t) return; CF.q=P.T.filter(x=>x!==t).map(x=>x.src).concat(P.left).join(" "); const el=document.getElementById("cq"); if(el) el.value=CF.q; cxPeint(); },
  nafilter:()=>{ CF.main=""; CF.type=["sans"]; CF.fam=[]; CF.q=""; CF.mode="list"; dirty.cocktails=1; switchTab("cocktails"); },
  famgo:d=>{ closeAll(); const t=FAM_AS_TYPE[d.f]; CF.fam=t?[]:[d.f]; CF.type=t?[t]:[]; CF.main=""; CF.q=""; CF.mode="list"; dirty.cocktails=1; switchTab("cocktails"); toast("Famille : "+FAMILIES[d.f]); }
});
