// ================= ZESTE 2.4, façade : Paramètres =================
// Une seule page : toi, puis des lignes. On touche une ligne, ses choix s'ouvrent en dessous et la précédente se referme.
// Avant d'ajouter un réglage, se demander lequel il remplace.
const RG={o:""};      // la ligne ouverte
const rgOui=(a,v,on,t)=>`<button class="pe-b" data-a="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
const rgChoix=(t,a,cur,L)=>`<div class="rg-c" role="group" aria-label="${t}"><p>${t}</p><div class="pe-l">${L.map(([v,n])=>rgOui(a,v,String(cur)===v,n)).join("")}</div></div>`;
const rgInter=(t,a,on,k)=>`<button class="rg-s" role="switch" aria-checked="${on}" aria-label="${t}" data-a="${a}"${k?` data-k="${k}"`:""}><span>${t}</span><i class="switch"></i></button>`;
const rgSexe=()=>[["h","Homme"],["f","Femme"]].map(([v,n])=>rgOui("setsex",v,S.settings.sex===v,n)).join("");
const rgBasiques=()=>BASICS.filter(id=>ING[id]&&!ING[id].al);
const RG_SON={0.35:"doux",0.7:"normaux",1:"forts"}, RG_FX={complet:"complètes",standard:"standard",reduit:"réduites",perso:"personnalisées"}, RG_STYLE=["Valeurs sûres","Équilibré","Aventurier"];

// clé : [nom, ce qui est choisi, les choix]
const RG_L={
  look:["Apparence",s=>({light:"Clair",dark:"Sombre"})[s.theme]||"Système",s=>rgChoix("Thème","settheme",s.theme||"auto",[["auto","Système"],["light","Clair"],["dark","Sombre"]])
    +rgChoix("Taille du texte","settxt",s.txt||"auto",[["auto","Système"],["1","Standard"],["1.15","Grand"],["1.3","Très grand"]])+rgInter("Ambiance bar, de 19 h à 6 h","setwarm",!!s.warm)],
  snd:["Sons et animations",s=>(s.sound===false?"Sans son":"Sons "+(RG_SON[s.vol??0.7]||"réglés"))+", animations "+RG_FX[REDUCED.matches?"reduit":fxPreset()],s=>rgChoix("Sons","sndvol",s.sound===false?0:s.vol??0.7,[["0","Coupés"],["0.35","Doux"],["0.7","Normaux"],["1","Forts"]])
    +(REDUCED.matches?`<p class="rg-t">Ton iPhone demande de réduire les animations : Zeste s’y conforme.</p>`:rgChoix("Animations","setfxp",fxPreset(),[["complet","Complètes"],["standard","Standard"],["reduit","Réduites"]])+rgInter("Animation à l’ouverture","setfx",FX("splash"),"splash"))],
  reco:["Suggestions",s=>RG_STYLE[s.explore]||RG_STYLE[1],s=>rgChoix("Style","setexplore",s.explore,RG_STYLE.map((n,i)=>[String(i),n]))
    +rgInter("Selon l’heure","setctx",s.ctx!==false)+(s.ctx!==false?rgChoix("Moment","setmoment",s.moment||"auto",[["auto","Automatique"],...Object.entries(MOMENTS)]):"")
    +rgInter("Proposer aussi du sans alcool","setna",!!s.na)+rgInter("Proposer les créations à tester","setuntested",s.untested===true)+rgInter("Me demander mon avis après un verre","setremind",s.remind!==false)
    +`<button class="rg-r" data-a="resetlearn">Réinitialiser l’apprentissage</button>`],
  bar:["Bar et recettes",s=>(s.unit==="ml"?"Millilitres":"Centilitres")+", "+fbS(s.glasses||1,"verre"),s=>rgChoix("Doses","unit2",s.unit,[["cl","Centilitres"],["ml","Millilitres"]])+rgChoix("Verres par recette","setglasses",s.glasses||1,[["1","1"],["2","2"],["4","4"]])
    +rgChoix("Monnaie","setcur",s.cur||"CHF",[["CHF","Franc suisse"],["EUR","Euro"]])+rgInter("Écran allumé sur une recette","setwake",s.wake!==false)+rgInter("Idées d’achat","setideas",idees())
    +`<button class="pf-r" data-a="basics"><span><b>Toujours chez toi</b><i>${rgBasiques().filter(has).length} sur ${rgBasiques().length}</i></span>${FB_VA}</button>`],
  data:["Sauvegarde",()=>S.backupT?"Faite "+zBackupAge().t:"Jamais faite",()=>`<div class="fb-as"><button class="fb-go" data-a="export">Faire une sauvegarde</button><button class="fb-ac" data-a="import">Restaurer une sauvegarde</button></div>
<p class="rg-t">Tes données prennent ${zBytes(zLsBytes())} sur environ ${zBytes(LS_QUOTA)} et ne quittent pas ton téléphone. <span class="rg-pr"></span></p><button class="rg-r rouge" data-a="reset">Tout réinitialiser</button>`]
};
const rgLigne=(k,[n,v])=>`<button class="pf-r rg-l" data-a="setgroup" data-g="${k}" aria-expanded="${RG.o===k}" aria-controls="rg-${k}"><span><b>${n}</b><i${k==="data"&&zBackupAge().due?' class="due"':""}>${esc(v(S.settings))}</i></span>${FB_VA}</button><div class="rg-g${RG.o===k?" on":""}" id="rg-${k}" data-k="${k}"><div></div></div>`;

function settingsSheet(){ const s=S.settings; RG.o="";
  const sh=feuille(()=>({title:"Paramètres",body:`<div class="rg-toi"><label class="rg-p"><span>Prénom</span><input id="uname" class="pe-i" value="${esc(s.name||"")}" placeholder="Facultatif" maxlength="20" autocomplete="given-name"></label>
<label class="rg-p"><span>Poids</span><input id="bac-w-set" class="pe-i court" type="number" inputmode="numeric" value="${s.weightKg||""}" min="30" max="200" placeholder="–"><b>kg</b></label><div class="rg-p" role="group" aria-label="Sexe"><span>Sexe</span><div class="pe-l rg-x">${rgSexe()}</div></div>
<p class="rg-t">Poids et sexe servent seulement à estimer ton alcoolémie.</p></div>
${Object.entries(RG_L).map(([k,g])=>rgLigne(k,g)).join("")}
<button class="pf-r rg-l" data-a="quiz"><span><b>${S.quiz?"Refaire":"Faire"} le quiz de goût</b></span>${FB_VA}</button><button class="pf-r rg-l" data-a="about"><span><b>À propos</b><i>Zeste ${APP_VERSION}</i></span>${FB_VA}</button>`}),rgMaj,"rg");
  sh.rg=1; rgMaj(sh.el); return sh; }
// seul ce qui change est touché : un interrupteur glisse au lieu d'être recréé, un champ n'est jamais recréé pendant qu'on tape
const RG_ETAT=["aria-pressed","aria-checked"];
function rgSync(x,h){ if(x._h===h) return false; const t=document.createElement("div"); t.innerHTML=h; const q=e=>[...e.querySelectorAll("button")], A=q(x), B=q(t), nu=e=>{ const c=e.cloneNode(true); q(c).forEach(b=>RG_ETAT.forEach(k=>b.removeAttribute(k))); return c.innerHTML; };
  x._h=h; if(A.length&&nu(x)===nu(t)){ A.forEach((a,i)=>RG_ETAT.forEach(k=>{ if(B[i].hasAttribute(k)) a.setAttribute(k,B[i].getAttribute(k)); })); return false; } x.innerHTML=h; return true; }
function rgMaj(el){ rgSync(el.querySelector(".rg-x"),rgSexe());
  Object.entries(RG_L).forEach(([k,[,v,c]])=>{ const l=el.querySelector(`[data-g="${k}"]`), g=el.querySelector("#rg-"+k), on=RG.o===k, i=l.querySelector("i"); l.setAttribute("aria-expanded",on); g.classList.toggle("on",on); i.textContent=v(S.settings); if(k==="data") i.classList.toggle("due",zBackupAge().due);
    if((on||g._vu)&&rgSync(g.firstElementChild,c(S.settings))&&k==="data") rgProt(g.querySelector(".rg-pr")); if(on) g._vu=1; }); }
// ce qui protège les données, selon l'endroit où l'app tourne
function rgProt(e){ const dit=p=>{ e.textContent=p?"Ton iPhone ne les effacera pas pour faire de la place.":window.claude?"Fais une sauvegarde de temps en temps : c’est leur seule copie.":zStandalone()?"":"Ajoute Zeste à l’écran d’accueil : Safari efface les sites non installés après 7 jours sans visite."; };
  try{ navigator.storage.persisted().then(dit).catch(()=>dit(false)); }catch(_){ dit(false); } }
// la ligne touchée et ses choix restent à l'écran, même quand celle du dessus se referme
function rgMontre(el,k){ const B=el.querySelector(".sheet-body"), l=el.querySelector(`[data-g="${k}"]`), g=el.querySelector("#rg-"+k); if(!l||RG.o!==k) return; const b=B.getBoundingClientRect(), h=l.getBoundingClientRect().top-b.top, f=g.getBoundingClientRect().bottom-b.bottom+12;
  const d=h<0?h:f>0?Math.min(f,h):0; if(Math.abs(d)>1) B.scrollBy({top:d,behavior:REDUCED.matches?"auto":"smooth"}); }

// ---------- toujours chez toi : citron, sucre, œuf… ----------
const rgBases=()=>rgBasiques().map(id=>{ const on=has(id); return `<button class="fb-b aj" data-a="nobasic" data-id="${id}" aria-pressed="${on}"><span class="fb-d">${dsSVG(id,1)}</span>${on?"":`<span class="re-x" aria-hidden="true">jamais</span>`}<span class="fb-t"><span class="fb-n">${esc(ING[id].n)}</span></span></button>`; }).join("");
function basicsSheet(){ feuille(()=>({title:"Toujours chez toi",body:`<p class="fa-p">Zeste les compte sans te les demander. Touche ceux que tu n’as jamais.</p><div class="fb-g rg-ba">${rgBases()}</div>`}),el=>{ const x=el.querySelector(".rg-ba"), h=rgBases(); if(x._h!==h) x.innerHTML=x._h=h; }); }

// ---------- à propos ----------
function aboutBody(){ const L=RECS.filter(r=>!r.mine), H=(t,b)=>`<h3 class="fa-h">${t}</h3>${b}`, P=t=>`<p class="rg-t">${t}</p>`, a=guideJuste();
  return P(`Zeste ${APP_VERSION}, ${L.length} recettes dont ${L.filter(r=>r.na).length} sans alcool.`)
    +H("Comment Zeste te conseille",(guideHTML()||P("Note quelques cocktails : Zeste apprend tes goûts, et tu verras ici ce qui guide ses idées."))+(a?P(a):""))
    +H("Ton alcoolémie",P("Une estimation (Widmark) selon ton poids, ton sexe et tes verres. Jamais une mesure : ne t’y fie pas pour conduire."))
    +H("Tes données",P("Tout reste sur ton téléphone, rien n’est envoyé. Fais une sauvegarde de temps en temps dans Paramètres, Sauvegarde."))
    +H("Les recettes",P("Les 102 cocktails officiels de l’IBA, vérifiés un à un, dosages compris."))
    +`<p class="rg-t rg-fin">${esc(COPYRIGHT)}<br>Sons créés avec ElevenLabs (elevenlabs.io).<br>À consommer avec modération. Santé !</p>`; }
Object.assign(ACT,{
  setgroup:d=>{ let sh=SHEETS.find(s=>s.rg); if(!sh) sh=settingsSheet(); RG.o=RG.o===d.g?"":d.g; rgMaj(sh.el); if(RG.o) setTimeout(()=>rgMontre(sh.el,d.g),REDUCED.matches?30:340); },
  about:()=>{ feuille(()=>({title:"À propos",body:`<div class="rg-ab">${aboutBody()}</div>`}),el=>{ const x=el.querySelector(".rg-ab"), h=aboutBody(); if(x._h!==h) x.innerHTML=x._h=h; }); }
});
