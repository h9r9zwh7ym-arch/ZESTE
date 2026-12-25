// ================= ZESTE 1.38 : chaque chose à sa place =================
// Un rôle par onglet : Aujourd'hui = que boire maintenant ; Cocktails = chercher ; Bar = ce que j'ai ;
// Labo = créer et fabriquer ; Profil = moi (goûts, historique, trophées, récaps). Une information à un seul endroit.

// ---------- Cocktails : « Sans alcool » est un filtre (plus de « 0 % » à part), une famille n'apparaît plus deux fois ----------
const FAM_AS_TYPE={bulles:"spritz",chaud:"chaud",shot:"shot",na:"sans"};
function naToType(){ if(CF.main==="na"){ CF.main=""; CF.type=(CF.type||[]).filter(x=>x!=="sans").concat(["sans"]); } }
{ const _cr=cocktailsResults;
  cocktailsResults=function(){ naToType(); let h=_cr();
    h=h.replace(/<button class="[^"]*" data-a="cmain" data-v="na">0 %<\/button>/,"").replace('class="seg small4"','class="seg small3"');
    if(CF.type&&CF.type.length===1&&CF.type[0]==="sans"&&!/na-banner/.test(h)) h=h.replace(/(<\/div>)(<div class="list-h">|<div class="group">|<div class="empty">)/,`$1<div class="na-banner"><b>Zéro degré, plein de goût</b><span>Des recettes équilibrées comme de vrais cocktails.</span></div>$2`);
    return h; };
}
Object.assign(ACT,{
  nafilter:()=>{ CF.main=""; CF.type=["sans"]; CF.fam=[]; CF.q=""; CF.mode="list"; dirty.cocktails=1; switchTab("cocktails"); },
  famgo:(d)=>{ const t=FAM_AS_TYPE[d.f]; CF.fam=t?[]:[d.f]; CF.type=t?[t]:[]; CF.main=""; CF.q=""; CF.mode="list"; dirty.cocktails=1; switchTab("cocktails"); toast("Famille : "+FAMILIES[d.f]); }
});
{ const _fs=filterSheet;
  filterSheet=function(){ CF.fam=CF.fam.filter(f=>{ const t=FAM_AS_TYPE[f]; if(t&&!CF.type.includes(t)) CF.type.push(t); return !t; }); _fs();
    const sh=SHEETS[SHEETS.length-1]; if(!sh) return; const r0=sh.render;
    sh.render=()=>{ const o=r0(); o.body=o.body.replace(/<button class="chip[^"]*" data-a="tf" data-g="fam" data-k="(bulles|chaud|shot|na)">[^<]*<\/button>/g,"").replace('<div class="gh">Type de cocktail</div>','<div class="gh">Style</div>'); return o; };
    paintSheet(sh); };
}

// ---------- Bar : deux façons de voir le bar (Liste, Étagère) ; « Presque vides » devient une ligne ----------
const barIds=()=>Object.keys(S.stock).filter(id=>ING[id]&&!ING[id].basic);
const lowCount=()=>barIds().filter(id=>tracked(id)&&S.stock[id]>0&&S.stock[id]<=2).length;
{ const _vb=vBar;
  vBar=function(){ if(S.settings.barView==="low") S.settings.barView="list"; let h=_vb();
    h=h.replace(/<button class="[^"]*" data-a="barview" data-v="low">Presque vides<\/button>/,"")
       .replace(/<div class="gf" style="margin-top:var\(--z-s1\)">Astuce : [^<]*<\/div>/,"");
    const n=lowCount();
    if(n&&(S.settings.barView||"list")==="list") h=h.replace(/(<div class="seg" data-k="barview"[^>]*>[\s\S]*?<\/div>)/,`$1<div class="group low-link"><button class="row tap" data-a="lowsheet" style="--inset:20px"><div class="grow">Presque vides</div><span class="val">${n}</span>${IC.chev}</button></div><div class="sp8"></div>`);
    return h; };
}
Object.assign(ACT,{ lowsheet:()=>openSheet(()=>({title:"Presque vides",body:lowView(barIds())})) });


// ---------- Profil : les récaps (mois et année) réunis au même endroit ----------
function recapCards(){
  const now=new Date(), y=now.getFullYear(), m=now.getMonth(), AM=availableMonths(), cur=AM.find(x=>x.y===y&&x.m===m), pY=m?y:y-1, pM=m?m-1:11, prev=AM.find(x=>x.y===pY&&x.m===pM), cards=[];
  const card=(k,t,s,y,m)=>rwCarte({a:"rwmonth",attrs:`data-y="${y}" data-m="${m}"`,k,t,s,col:rwCol(rewindRange(...monthRange(y,m)).top)});
  if(cur&&cur.n>=3) cards.push(card("Ton mois en cours",`${MOIS[m].replace(/^./,c=>c.toUpperCase())}, jusqu’ici`,`${cur.n} cocktails depuis le 1er ${MOIS[m]}.`,y,m));
  else if(prev) cards.push(card("Récap du mois",`Ton mois de ${MOIS[pM]}`,`${prev.n} cocktail${prev.n>1?"s":""} préparé${prev.n>1?"s":""}.`,pY,pM));
  if(rewindEligible()) cards.push(rwCarte({a:"rewind",k:"Zeste Rewind",t:"Ton année en cocktails",s:"Revis ton année et partage ta carte.",col:rwCol(rewindData().top)}));
  return cards.length? `<h2 class="sh">Tes récaps</h2>${cards.join('<div class="sp8"></div>')}` : "";
}
{ const _vp=vProfil;
  vProfil=function(){ let h=_vp();
    const rc=recapCards(), at=h.indexOf('<div class="sp24"></div><div class="group"><button class="row tap" data-a="settings"');
    return rc&&at>=0? h.slice(0,at)+rc+h.slice(at) : h; };
}

// ---------- Paramètres › Suggestions : l'explication rejoint les réglages qu'elle éclaire ----------
{ const g=SET_GROUPS.reco, body=g[2]; g[2]=()=>body()+(typeof guideHTML==="function"?guideHTML():""); }
