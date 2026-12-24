// ================= ALCOOLÉMIE (indicative) =================
// Bulle discrète sur « Aujourd'hui », qui n'apparaît que si tu as bu quelque chose récemment et disparaît
// d'elle-même à zéro. Formule de Widmark, simplifiée à dessein (voir la phrase dans Paramètres > À propos) :
// ce n'est qu'une estimation, jamais une mesure, et l'app ne prétend pas le contraire.
const BAC_DENSITY=0.789;   // g d'éthanol pur par ml
const BAC_BETA=0.15;       // ‰ éliminés par heure, valeur usuelle
function widmarkR(){ return {h:0.68,f:0.55}[S.settings.sex]||0.66; } // facteur de Widmark ; « non précisé » = valeur moyenne
function gramsOf(ml,abv){ return Math.max(0,ml)*Math.max(0,abv)/100*BAC_DENSITY; }
// Événements des ~30 dernières heures seulement : au-delà, le taux est de toute façon revenu à zéro,
// inutile de reparcourir tout l'historique de l'app à chaque rendu. Chaque événement garde sa source
// (cocktail de l'historique, ou boisson ajoutée à la main) pour l'affichage détaillé et la suppression.
function bacEventsRaw(){
  const cutoff=Date.now()-30*36e5, out=[];
  S.hist.forEach(h=>{ if(h.t<cutoff) return; const r=RMAP[h.id]; if(!r||r.na) return; const m=metricsR(r); if(m.abv<=0) return; out.push({t:h.t,g:gramsOf(m.vol,m.abv),kind:"c",n:r.n}); });
  (S.drinks||[]).forEach(d=>{ if(d.t<cutoff) return; out.push({t:d.t,g:gramsOf(d.ml,d.abv),kind:"d",ref:d}); });
  return out.sort((a,b)=>a.t-b.t);
}
function bacState(){
  const evs=bacEventsRaw(); if(!evs.length) return {any:false};
  const w=S.settings.weightKg; if(!w||!S.settings.sex) return {any:true,ready:false};
  const r=widmarkR();
  let bac=0, peak=0, tPrev=evs[0].t;
  evs.forEach(e=>{ bac=Math.max(0,bac-BAC_BETA*(e.t-tPrev)/36e5)+e.g/(w*r); peak=Math.max(peak,bac); tPrev=e.t; });
  const now=Date.now(), cur=Math.max(0,bac-BAC_BETA*(now-tPrev)/36e5);
  if(cur<=0.01) return {any:true,ready:true,active:false};
  return {any:true,ready:true,active:true,perMille:cur,peak,zeroAt:now+cur/BAC_BETA*36e5};
}
function clockStr(ts){ const d=new Date(ts); return d.getHours()+"h"+(d.getMinutes()<10?"0":"")+d.getMinutes(); }
function zeroLabel(ts){ const d=new Date(ts); return d.toDateString()!==new Date().toDateString()?"demain "+clockStr(ts):clockStr(ts); }
function drinkLabel(d){ const p=BAC_PRESETS.slice().sort((a,b)=>Math.abs(a[1]-d.abv)-Math.abs(b[1]-d.abv))[0]; return (p&&Math.abs(p[1]-d.abv)<=3?p[0]:"Boisson")+", "+num(d.abv)+" %"; }

// ---------- Anneau de progression (même langage visuel que les préparations et le minuteur du mode barman) ----------
function bacRingBig(frac,label){
  const R=42,C=2*Math.PI*R;
  return `<svg viewBox="0 0 96 96" width="96" height="96"><circle cx="48" cy="48" r="${R}" fill="none" stroke="var(--fill)" stroke-width="7"/><circle cx="48" cy="48" r="${R}" fill="none" stroke="var(--tint)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C*clamp01(frac)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 48 48)"/><text x="48" y="50" text-anchor="middle" font-family="ui-rounded,-apple-system,sans-serif" font-size="23" font-weight="700" fill="var(--label)">${esc(label)}</text><text x="48" y="67" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11" font-weight="600" fill="var(--label2)">‰</text></svg>`;
}
// (2.0) la bulle de l'accueil est devenue une pastille près du titre (facade/accueil.js). Mise à jour toutes les minutes : seul ce qui change est repeint.
let BAC_WAS_ACTIVE=false;
setInterval(()=>{ if(TAB!=="today"||covered()||document.hidden) return; const a=!!bacState().active; if(a||BAC_WAS_ACTIVE){ dirty.today=1; renderView("today"); } BAC_WAS_ACTIVE=a; },60000);

// ---------- Détail : ce qui compte dans l'estimation, et retirer une boisson ajoutée par erreur ----------
function bacDetailSheet(){
  openSheet(()=>{ const st=bacState(), evs=bacEventsRaw().slice().reverse();
    let b=`<div style="text-align:center;padding:4px 20px 8px">${bacRingBig(st.active?st.perMille/(st.peak||1):0, st.active?num(Math.round(st.perMille*10)/10):"0")}<div class="muted" style="margin-top:8px">${st.active?"Retour à zéro vers "+zeroLabel(st.zeroAt):"Tu es revenu à zéro."}</div></div>`;
    if(evs.length) b+=`<h2 class="sh">Dernières heures</h2><div class="sp8"></div><div class="group">${evs.map(e=>`<div class="row"><div class="grow"><div class="t">${esc(e.kind==="c"?e.n:drinkLabel(e.ref))}</div><div class="s">${clockStr(e.t)}</div></div>${e.kind==="d"?`<button class="close-x" data-a="bacrm" data-id="${e.ref.id}" aria-label="Retirer" style="margin-right:2px">${IC.x}</button>`:""}</div>`).join("")}</div>`;
    b+=`<div class="sp16"></div><div class="btn-row"><button class="btn sec" data-a="bacadd">${IC.plus}Ajouter une boisson</button></div>`;
    b+=`<div class="gf">Estimation approximative (formule de Widmark) à partir de ton poids et de ton sexe. Jamais une mesure : ne t’y fie pas pour prendre le volant.</div>`;
    return {title:"Alcoolémie",body:b};
  });
}
// ---------- Ajouter une boisson qui n'est pas une recette de l'app (bière, vin…) ----------
const BAC_PRESETS=[["Bière",5],["Vin",12.5],["Fort",40]];
function bacAddSheet(){
  let abv=5, ml=330;
  const sh=openSheet(()=>({title:"Autre boisson",
    body:`<p class="body" style="margin-bottom:var(--z-s2)">Pour affiner ton estimation avec ce que tu bois en dehors de l’app.</p>
      <div class="chips" style="flex-wrap:wrap">${BAC_PRESETS.map(([n,d])=>`<button class="chip ${abv===d?"on":""}" data-a="bacpreset" data-d="${d}">${n}</button>`).join("")}</div>
      <div class="group" style="margin-top:var(--z-s1)"><div class="row"><div class="grow">Degré</div><div class="stepper"><button data-a="bacdeg" data-d="-0.5" aria-label="Moins">${IC.minus}</button><span>${num(abv)} %</span><button data-a="bacdeg" data-d="0.5" aria-label="Plus">${IC.plus}</button></div></div>
      <div class="row"><div class="grow">Quantité</div><div class="stepper"><button data-a="bacml" data-d="-30" aria-label="Moins">${IC.minus}</button><span>${fmtMl(ml)}</span><button data-a="bacml" data-d="30" aria-label="Plus">${IC.plus}</button></div></div></div>`,
    foot:`<button class="btn" data-a="bacconfirm">Ajouter</button>`}),{short:true});
  sh.bacGet=()=>({abv,ml});
  sh.bacSet=(a,m)=>{ if(a!=null) abv=a; if(m!=null) ml=m; paintSheet(sh); };
}
Object.assign(ACT,{
  bacdetail:()=>bacDetailSheet(),
  bacadd:()=>bacAddSheet(),
  bacpreset:(d)=>{ const sh=SHEETS[SHEETS.length-1]; if(sh&&sh.bacSet) sh.bacSet(+d.d,null); },
  bacdeg:(d)=>{ const sh=SHEETS[SHEETS.length-1]; if(!sh||!sh.bacGet) return; const {abv}=sh.bacGet(); sh.bacSet(Math.max(0.5,Math.min(80,Math.round((abv+ +d.d)*10)/10)),null); },
  bacml:(d)=>{ const sh=SHEETS[SHEETS.length-1]; if(!sh||!sh.bacGet) return; const {ml}=sh.bacGet(); sh.bacSet(null,Math.max(30,ml+ +d.d)); },
  bacconfirm:()=>{ const sh=SHEETS[SHEETS.length-1]; if(!sh||!sh.bacGet) return; const {abv,ml}=sh.bacGet();
    S.drinks=(S.drinks||[]).filter(x=>x.i||x.t>Date.now()-30*36e5); /* (2.0) les verres secs restent au journal */ S.drinks.push({id:"bd"+Date.now(),abv,ml,t:Date.now()});
    closeSheet(); changed(); toast("Boisson ajoutée"); },
  bacrm:(d)=>{ S.drinks=(S.drinks||[]).filter(x=>x.id!==d.id); changed(); refreshSheets(); }
});

// ---------- Poids et sexe, dans les réglages : nécessaires pour l'estimation, à côté du prénom ----------
// (le sexe biologique influe sur le facteur de Widmark ; les deux, comme le poids, sont désormais nécessaires avant d'afficher un chiffre)
document.addEventListener("change",e=>{ const t=e.target; if(t.id==="bac-w-set"){ const v=parseFloat(t.value); if(v>=30&&v<=200){ S.settings.weightKg=Math.round(v); changed(); } else if(!t.value){ delete S.settings.weightKg; changed(); } } });
Object.assign(ACT,{ setsex:(d)=>{ S.settings.sex=d.v; changed(); } });
// Redéfinition complète (comme trophyGrid en 1.20) : ajoute les lignes Poids/Sexe et la phrase sur le taux d'alcoolémie.
// ICS n'est initialisé que plus loin (ui_final.js) : on l'enrichit ici, au moment où la feuille s'ouvre, pas au chargement du script.
function settingsSheet(){
  ICS.weight=ICS.weight||["#5AC8FA",`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M8.5 12a3.5 3.5 0 0 1 7 0" fill="none" stroke="#fff" stroke-width="1.8"/></svg>`];
  ICS.sex=ICS.sex||["#AF52DE",`<svg viewBox="0 0 24 24"><circle cx="8.5" cy="7" r="2.6" fill="#fff"/><circle cx="15.5" cy="7" r="2.6" fill="#fff"/><path d="M4.5 19v-3.5a4 4 0 0 1 8 0V19M11.5 19v-3.5a4 4 0 0 1 8 0V19" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`];
  openSheet(()=>{ const s=S.settings;
    let b=`<div class="set-hero"><div class="set-logo brand">${zesteMark({label:"Logo Zeste"})}</div><div><b>Zeste</b><span>${RECS.filter(r=>!r.mine).length} recettes, ton bar, tes goûts</span></div></div>`;
    b+=`<div class="gh">Toi</div><div class="group">${srow("user","Prénom",`<input id="uname" class="set-in" value="${esc(s.name||"")}" placeholder="Facultatif" maxlength="20" autocomplete="given-name">`)}${srow("weight","Poids",`<input id="bac-w-set" class="set-in" type="number" inputmode="numeric" value="${s.weightKg||""}" placeholder="—" min="30" max="200" style="width:44px;text-align:right"><span class="muted">kg</span>`)}${srow("sex","Sexe","")}<div class="row set-sub">${sseg("sex",s.sex||"",[["h","Homme"],["f","Femme"]],"setsex")}</div>${srow("quiz",S.quiz?"Refaire le quiz de goût":"Faire le quiz de goût",`<span class="val">${S.quiz?"Fait":""}</span>`,"quiz")}</div><div class="gf">Poids et sexe ne servent qu’à estimer ton taux d’alcoolémie sur « Aujourd’hui », une fois que tu as préparé un cocktail.</div>`;
    b+=`<div class="gh">À propos</div><div class="group">${srow("info","Version",`<span class="val">${APP_VERSION}</span>`)}${srow("info","Recettes",`<span class="val">${RECS.filter(r=>!r.mine).length}, dont ${RECS.filter(r=>r.na).length} sans alcool</span>`)}</div><div class="about-foot"><div class="af-logo brand">${zesteMark({label:"Logo Zeste"})}</div><b>Zeste ${APP_VERSION}</b><span>${esc(COPYRIGHT)}</span><span>À consommer avec modération. Santé !</span><span>Le taux d’alcoolémie affiché est une estimation, pas une mesure : ne t’y fie jamais pour prendre le volant.</span></div>`;
    return {title:"Paramètres",right:`<button class="link" data-a="closesheet" style="font-weight:600">OK</button>`,body:b};
  });
}
