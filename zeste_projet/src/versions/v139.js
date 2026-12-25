// ================= ZESTE 1.39 : hiérarchie visuelle =================
// Trois niveaux par écran, pas plus :
//  1. un point focal (verre du labo, profil de goût) ;
//  2. les sections principales : titre de 22 px et contenu en carte ;
//  3. le reste : petits en-têtes de liste, lignes qui ouvrent une feuille. Pas de grosse carte pour une info secondaire.
const prow=(ic,label,sub,val,act,extra="")=>`<button class="row tap" data-a="${act}" ${extra} style="--inset:58px"><span class="set-ic" style="background:var(--tint-bg)">${lu(ic)}</span><div class="grow"><div class="t">${label}</div>${sub?`<div class="s">${sub}</div>`:""}</div>${val!=null&&val!==""?`<span class="val">${val}</span>`:""}${IC.chev}</button>`;

// ---------- Profil : moi d'abord ; l'historique et les statistiques dans « Ton carnet » ----------
function profPart(title){ const h=PROF_PREV(), parts=h.split(/(?=<h2 class="sh">)/); const p=parts.find(x=>x.startsWith(`<h2 class="sh">${title}`)); if(!p) return "";
  const i=p.indexOf("</h2>"); let body=p.slice(i+5); const t=body.indexOf('<div class="sp24"></div><div class="group"><button class="row tap" data-a="settings"'); if(t>=0) body=body.slice(0,t); return body; }
let PROF_PREV=null;
function bestList(){ return rated().filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).map(([id])=>RMAP[id]).filter(Boolean); }
// (2.0) l'historique : cocktails et verres secs, le plus récent d'abord ; un verre sec mène à sa bouteille, si elle est encore là
const carnetVerres=()=>S.hist.filter(h=>RMAP[h.id]).concat((S.drinks||[]).filter(d=>d.i&&ING[d.i])).sort((a,b)=>b.t-a.t);
function carnetLigne(h){ if(!h.i) return recRow(RMAP[h.id],h.m>1?fbS(h.m,"verre")+", "+lc(rel(h.t)):rel(h.t)); const b=caveBy((caveX(h.x)[0]||[])[0]);
  return `<button class="row tap" data-a="${b?"bt":"ing"}" data-${b?"u":"id"}="${esc(b?b.u:h.i)}" style="--inset:70px"><div class="thumb">${btSVG(h.i,1,{n:h.n})}</div><div class="grow"><div class="t serif">${esc(h.n||caveType(h.i))}</div><div class="s">${fmtMl(h.ml)}, ${lc(rel(h.t))}</div></div>${IC.chev}</button>`; }
function carnetSheet(k){
  const T={best:"Tes mieux notés",hist:"Historique",fam:"Familles explorées",spi:"Tes spiritueux"};
  openSheet(()=>{ let b="";
    if(k==="best") b=`<div class="group">${bestList().map(r=>recRow(r)).join("")}</div>`;
    const V=k==="hist"?carnetVerres():[]; if(V.length) b=`<div class="group">${V.slice(0,60).map(carnetLigne).join("")}</div>${V.length>60?`<div class="gf">Les 60 derniers verres.</div>`:""}`;
    if(k==="fam"||k==="spi") b=profPart(k==="fam"?"Familles explorées":"Tes spiritueux");
    return {title:T[k],body:b||`<div class="empty"><b>Rien pour l’instant</b>Prépare et note quelques cocktails.</div>`}; });
}
Object.assign(ACT,{ carnet:(d)=>carnetSheet(d.k) });
{ const _famgo=ACT.famgo; ACT.famgo=(d,t,e)=>{ closeAll(); return _famgo(d,t,e); }; }
{ const _vp=vProfil; PROF_PREV=_vp;
  vProfil=function(){ const h=_vp();
    const parts=h.split(/(?=<h2 class="sh">)/), head=parts.shift(), sec={};
    parts.forEach(p=>{ const t=(p.match(/^<h2 class="sh">([^<]*)/)||[])[1]||"?"; sec[t]=p; });
    // la fin (récaps + Paramètres) est collée à la dernière section : on la détache
    const last=parts[parts.length-1]||"", ti=last.indexOf('<div class="sp24"></div><div class="group"><button class="row tap" data-a="settings"');
    const tail=ti>=0? last.slice(ti) : `<div class="sp24"></div></div>`;
    if(ti>=0){ const lt=(last.match(/^<h2 class="sh">([^<]*)/)||[])[1]; sec[lt]=last.slice(0,ti); }
    const nBest=bestList().length, nV=carnetVerres().length, fams=Object.keys(FAMILIES), done=new Set(distinct().map(id=>RMAP[id].fam)).size;
    const carnet=[ nBest?prow("star","Tes mieux notés","",nBest,"carnet",'data-k="best"'):"",
      nV?prow("clock","Historique","",nV,"carnet",'data-k="hist"'):"",
      prow("map","Familles explorées","",done+" sur "+fams.length,"carnet",'data-k="fam"'),
      sec["Tes spiritueux"]?prow("bottle-wine","Tes spiritueux","","","carnet",'data-k="spi"'):"" ].join("");
    const rc=recapRows();
    return head+(sec["Ton profil de goût"]||"")+(sec["Ton prochain coup de cœur"]||"")+(sec["Trophées"]||"")
      +(rc?`<h2 class="sh">Tes récaps</h2><div class="group">${rc}</div>`:"")
      +`<h2 class="sh">Ton carnet</h2><div class="group">${carnet}</div>`+tail;
  };
}
// les récaps en lignes (les grandes cartes vertes écrasaient tout l'écran)
function recapRows(){
  const now=new Date(), y=now.getFullYear(), m=now.getMonth(), AM=availableMonths(), cur=AM.find(x=>x.y===y&&x.m===m), pY=m?y:y-1, pM=m?m-1:11, prev=AM.find(x=>x.y===pY&&x.m===pM), L=[];
  if(cur&&cur.n>=3) L.push(prow("sparkles",`${MOIS[m].replace(/^./,c=>c.toUpperCase())}, jusqu’ici`,`${cur.n} cocktails ce mois-ci`,"","rwmonth",`data-y="${y}" data-m="${m}"`));
  else if(prev) L.push(prow("sparkles",`Ton mois de ${MOIS[pM]}`,`${prev.n} cocktail${prev.n>1?"s":""} préparé${prev.n>1?"s":""}`,"","rwmonth",`data-y="${pY}" data-m="${pM}"`));
  if(rewindEligible()) L.push(prow("sparkles","Zeste Rewind","Ton année en cocktails","","rewind"));
  return L.join("");
}
// trophées : trois médailles et la collection à un toucher (les compteurs par métal sont dans la collection)
{ const _ts=trophySummary; trophySummary=function(){ let h=_ts(); h=h.replace(/<div class="tro-tiers">[\s\S]*?<\/div>/,"");
    const a=h.indexOf('<div class="trophies">'), b=h.indexOf('</div><div class="sp8"></div>',a); if(a<0||b<0) return h;
    const tiles=h.slice(a+22,b).split(/(?=<button class="trophy)/).slice(0,3).join("");
    return h.slice(0,a)+`<div class="trophies">${tiles}</div>`+h.slice(b+6); }; }

Object.assign(ACT,{ gofaisables:()=>{ CF.main="ok"; CF.tout=0; CF.q=""; CF.mode="list"; CF.fam=[]; CF.base=[]; CF.type=[]; CF.x=[]; dirty.cocktails=1; switchTab("cocktails"); } });

