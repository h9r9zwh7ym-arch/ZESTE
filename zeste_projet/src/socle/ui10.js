// ================= V10 =================
// (fixState : remplacée plus loin, voir ui_final.js)
function ctxInfo(){ const h=new Date().getHours(), m=new Date().getMonth()+1;
  const auto= momentForHour(h);
  const f=S.settings&&S.settings.moment; const moment=f&&f!=="auto"?f:auto;
  const saison= [12,1,2].includes(m)?"hiver":[11,3].includes(m)?"frais":[6,7,8].includes(m)?"ete":"doux";
  return {moment,saison,label:{matin:"Pour ce matin",aprem:"Pour cet après-midi",apero:"Pour l’apéro",soir:"Pour ce soir",nuit:"Pour finir la soirée"}[moment]}; }

// ---------- Moment de la journée ----------
const MO_IC={ // Lucide (sunrise, sun, sunset, moon, moon-star) ; les rayons et l'étoile restent animables
 matin:lu("sunrise").replace('<path d="m4.93','<g class="rays"><path d="m4.93').replace('<path d="M22 22H2"/>','</g><path d="M22 22H2"/>'),
 aprem:lu("sun").replace('<path d="M12 2v2"/>','<g class="rays"><path d="M12 2v2"/>').replace('</svg>','</g></svg>'),
 apero:lu("sunset"),
 soir:lu("moon"),
 nuit:lu("moon-star").replace('<path d="M18 5h4"/><path d="M20 3v4"/>','<g class="tw"><path d="M18 5h4"/><path d="M20 3v4"/></g>')
};
// (2.0) plus de ciel dessiné ni d'étoiles : quand le moment change (matin, apéro, soir…), l'accueil se remet à l'heure, c'est tout
let AMB_M=null;
function applyAmbient(){ const m=currentMoment(); if(AMB_M!==null&&AMB_M!==m){ dirty.today=1; if(TAB==="today") renderView("today"); } AMB_M=m; }
setInterval(()=>{ if(S&&S.settings) applyAmbient(); },60000);

// (l’accueil : facade/accueil.js)

// ---------- Coût par verre ----------
function costLine(items, mult, id){
  if(!hasPrices()) return "";
  const c=costOf(items,mult);
  if(!c.miss.length) return `<div class="cost ok"><span class="cost-ic">${IC.coin}</span><div class="grow"><b>${chf(c.tot)}</b><span>${mult>1?"pour "+mult+" verres":"le verre"}${c.est>0.01?", basiques estimés compris":""}</span></div></div>`;
  return `<div class="cost"><span class="cost-ic">${IC.coin}</span><div class="grow"><b>Coût partiel${c.tot>0.01?" : "+chf(c.tot):""}</b><span>Prix à renseigner : ${c.miss.map(x=>`<button class="link" data-a="ing" data-id="${x}">${esc(shortN(x))}</button>`).join(", ")}</span></div></div>`;
}
function priceBlock(id){
  const i=ING[id]; if(i.basic) return `<div class="gf">Coût estimé automatiquement (environ ${chf((BASIC_COST[id]||0)*(["menthe","basilic","oeuf","sucre","concombre","worcestershire","tabasco","fleur_oranger","marmelade"].includes(id)?1:10))} ${["menthe","basilic"].includes(id)?"la feuille":id==="oeuf"?"l’œuf":id==="sucre"?"le morceau":id==="concombre"?"la rondelle":["worcestershire","tabasco","fleur_oranger"].includes(id)?"le trait":id==="marmelade"?"la cuillère":"les 10 ml"}).</div>`;
  const p=(S.price||{})[id]||{}, v=p.v||DEFVOL[i.cat]||700, sizes=i.cat==="bitters"?[100,200,500]:[200,500,700,750,1000];
  const up=unitPrice(id);
  return `<div class="gh">Prix</div><div class="group"><label class="row"><div class="grow">Prix de la bouteille</div><input class="price-in" type="number" inputmode="decimal" step="0.05" min="0" data-price="${id}" value="${p.p!=null?p.p:""}" placeholder="0,00"><span class="muted">${(S.settings.cur||"CHF")==="EUR"?"€":"CHF"}</span></label><div class="row vol-row"><div class="vol-l">Contenance</div><div class="seg" data-k="vol" style="margin:0;flex:1 1 ${sizes.length*46}px;max-width:${sizes.length*56}px">${sizes.map(s=>`<button class="${v===s?"on":""}" data-a="setvol" data-id="${id}" data-v="${s}">${s>=1000?"1 l":s/10}</button>`).join("")}</div></div></div><div class="gf">${up!=null?`Soit ${chf(up*10)} le cl. `:""}Sert à calculer le coût de chaque cocktail et la valeur de ton bar.</div>`;
}

// ---------- Zeste Rewind ----------
function rewindData(){ return memo("rewind",rewindDataRaw); }
function rewindDataRaw(){
  const now=Date.now(), H=S.hist.filter(h=>now-h.t<365*864e5&&RMAP[h.id]);
  const cnt={}; H.forEach(h=>cnt[h.id]=(cnt[h.id]||0)+1);
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]||((S.ratings[b[0]]||0)-(S.ratings[a[0]]||0)))[0];
  const bases={}; H.forEach(h=>{ const b=BASE_LABEL[baseGroup(RMAP[h.id])]; bases[b]=(bases[b]||0)+1; });
  const fams=new Set(H.map(h=>RMAP[h.id].fam));
  const months=Array(12).fill(0); const m0=new Date().getMonth(); H.forEach(h=>{ const d=new Date(h.t); const k=(d.getMonth()-(m0+1)+24)%12; months[k]++; });
  const monthNames=[...Array(12)].map((_,k)=>monthName(((m0+1+k)%12)+1));
  const best=Object.keys(cnt).filter(id=>S.ratings[id]).sort((a,b)=>S.ratings[b]-S.ratings[a]||cnt[b]-cnt[a])[0];
  let spent=0, priced=0; H.forEach(h=>{ const c=costOf(adjItems(RMAP[h.id])); if(!c.miss.length){ spent+=c.tot; priced++; } });
  const topMonth=months.indexOf(Math.max(...months));
  return {count:H.length,distinct:Object.keys(cnt).length,top:top&&{id:top[0],n:top[1]},bases:Object.entries(bases).sort((a,b)=>b[1]-a[1]),fams:[...fams],months,monthNames,topMonth,best,avgCost:priced?spent/priced:null,priced,style:tasteStyle(),tro:(S.tro||[]).length,crea:(S.custom||[]).length};
}
// (2.0) carte d'un récap ou d'une fête, à plat sur une couleur : celle du cocktail le plus préparé, ou de la fête
const rwCol=top=>top&&RMAP[top.id]?recFond(RMAP[top.id]):"#F2B632";
function rwCarte(o){ return `<button class="rw-card fnd" data-a="${o.a}" ${o.attrs||""} style="${fondStyle(o.col)}"><div class="rw-in"><div class="rw-k">${o.ic||IC.sparkle}${o.k}</div><div class="rw-t">${o.t}</div><div class="rw-s">${o.s}</div></div><div class="rw-play">${o.va||IC.play}</div></button>`; }
function rewindEligible(){ return S.hist.filter(h=>RMAP[h.id]).length>=3; }
let RW=null;
function openRewind(){
  const D=rewindData(), top=D.top&&RMAP[D.top.id], best=D.best&&RMAP[D.best];
  const col=rwCol(D.top);
  const slides=[];
  slides.push({c:col,h:`<div class="rw-small">Ton année Zeste</div><div class="rw-big" data-count="${D.count}">0</div><div class="rw-mid">cocktails préparés</div><div class="rw-note">dont ${D.distinct} recettes différentes</div>`});
  if(top) slides.push({c:col,h:`<div class="rw-small">Ton cocktail de l’année</div><div class="rw-glass">${glassSVG(top,{pour:true})}</div><div class="rw-name">${esc(top.n)}</div><div class="rw-note">préparé ${D.top.n} fois${S.ratings[top.id]?", noté "+S.ratings[top.id]+" sur 5":""}</div>`});
  if(D.bases.length){ const mx=D.bases[0][1]; slides.push({c:"#C98A2E",h:`<div class="rw-small">Ton alcool fétiche</div><div class="rw-name">${esc(D.bases[0][0])}</div><div class="rw-bars">${D.bases.slice(0,5).map(([n,v],k)=>`<div class="rw-bar"><span>${esc(n)}</span><i style="--w:${Math.round(v/mx*100)}%;animation-delay:${0.3+k*0.12}s"></i><b>${v}</b></div>`).join("")}</div>`}); }
  slides.push({c:"#6A9A4A",h:`<div class="rw-small">Tu as exploré</div><div class="rw-big" data-count="${D.fams.length}">0</div><div class="rw-mid">famille${D.fams.length>1?"s":""} de cocktails sur ${Object.keys(FAMILIES).length}</div><div class="rw-chips">${Object.keys(FAMILIES).map((f,k)=>`<span class="${D.fams.includes(f)?"on":""}" style="animation-delay:${0.4+k*0.06}s">${esc(FAMILIES[f])}</span>`).join("")}</div>`});
  if(D.count>=3){ const mx=Math.max(...D.months,1); slides.push({c:"#D9486E",h:`<div class="rw-small">Ton mois le plus festif</div><div class="rw-name">${esc(D.monthNames[D.topMonth].charAt(0).toUpperCase()+D.monthNames[D.topMonth].slice(1))}</div><div class="rw-months">${D.months.map((v,k)=>`<div class="rw-m ${k===D.topMonth?"top":""}"><i style="--h:${Math.round(v/mx*100)}%;animation-delay:${0.2+k*0.05}s"></i><span>${esc(D.monthNames[k].slice(0,1).toUpperCase())}</span></div>`).join("")}</div>`}); }
  if(best&&best!==top) slides.push({c:recFond(best),h:`<div class="rw-small">Ton coup de cœur</div><div class="rw-glass">${glassSVG(best,{pour:true})}</div><div class="rw-name">${esc(best.n)}</div><div class="rw-stars">${[1,2,3,4,5].map(k=>`<span class="${k<=S.ratings[best.id]?"on":""}" style="animation-delay:${0.5+k*0.1}s">${IC.star}</span>`).join("")}</div>`});
  if(D.style){ const rv=tasteRadar(); slides.push({c:"#8A4AB8",h:`<div class="rw-small">Ton style</div><div class="rw-name">${esc(D.style)}</div>${rv?`<div class="rw-radar">${radarSVG(rv)}</div>`:""}`}); }
  if(D.avgCost!=null&&D.priced>=2) slides.push({c:"#C8A020",h:`<div class="rw-small">Côté porte-monnaie</div><div class="rw-big money">${chf(D.avgCost)}</div><div class="rw-mid">le verre en moyenne</div><div class="rw-note">Au bar, compte plutôt entre 14 et 20 CHF. Ton bar à la maison est rentable.</div>`});
  slides.push({c:col,end:1,h:`<div class="rw-small">C’était ton année</div><div class="rw-sum"><div><b>${D.count}</b><span>verres</span></div><div><b>${D.distinct}</b><span>recettes</span></div><div><b>${D.fams.length}</b><span>familles</span></div><div><b>${D.tro}</b><span>trophées</span></div></div>${top?`<div class="rw-note">Cocktail de l’année : <b>${esc(top.n)}</b></div>`:""}<div class="rw-actions"><button class="btn" data-a="rwsave">${IC.share}Enregistrer ma carte</button><button class="btn gray" data-a="rwclose">Terminer</button></div>`});
  rwOuvre({slides,D});
}
// Les histoires, plein écran : année, trimestre (versions/v178.js) et mois (versions/v120.js)
function rwOuvre(o){
  RW=Object.assign({i:0,timer:null,paused:false},o);
  let el=document.getElementById("rewind"); if(!el){ el=document.createElement("div"); el.id="rewind"; document.body.appendChild(el); }
  el.innerHTML=`<div class="rw-prog">${RW.slides.map(()=>`<i><b></b></i>`).join("")}</div><button class="close-x rw-x" data-a="rwclose" aria-label="Fermer">${IC.x}</button><div class="rw-stage"></div><div class="rw-tap l"></div><div class="rw-tap r"></div>`;
  el.className="fnd open"; el.querySelector(".rw-tap.l").onclick=()=>rwGo(-1); el.querySelector(".rw-tap.r").onclick=()=>rwGo(1);
  const st=el.querySelector(".rw-stage"); st.onpointerdown=()=>{ RW&&(RW.paused=true); }; st.onpointerup=()=>{ RW&&(RW.paused=false); };
  rwShow(0);
}
function rwShow(i){
  if(!RW) return; RW.i=i; const el=document.getElementById("rewind"), s=RW.slides[i]; el.classList.toggle("end",!!s.end);
  el.style.cssText=fondStyle(s.c);
  el.querySelectorAll(".rw-prog i").forEach((p,k)=>{ p.className=k<i?"done":k===i?"now":""; p.querySelector("b").style.width=k<i?"100%":"0%"; });
  const stg=el.querySelector(".rw-stage"); stg.innerHTML=`<div class="rw-slide">${s.h}</div>`;
  stg.querySelectorAll("[data-count]").forEach(n=>{ const v=+n.dataset.count, t0=performance.now(); const step=t=>{ const k=Math.min(1,(t-t0)/1100), e=1-Math.pow(1-k,3); n.textContent=Math.round(v*e); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
  if(s.end) setTimeout(()=>{ if(!RW) return; const b=stg.getBoundingClientRect(); confetti(b.left+b.width/2,b.top+b.height*0.35,s.c); },500);
  cancelAnimationFrame(RW.timer); const dur=s.end?0:5200; let acc=0, last=performance.now();
  const bar=el.querySelectorAll(".rw-prog i b")[i];
  if(!dur){ bar.style.width="100%"; return; }
  const tick=t=>{ if(!RW) return; const dt=t-last; last=t; if(!RW.paused) acc+=dt; bar.style.width=Math.min(100,acc/dur*100)+"%"; if(acc>=dur) rwGo(1); else RW.timer=requestAnimationFrame(tick); };
  RW.timer=requestAnimationFrame(tick);
}
function rwGo(d){ if(!RW) return; const n=RW.i+d; if(n<0) return rwShow(0); if(n>=RW.slides.length) return; rwShow(n); }
function rwClose(){ if(RW) cancelAnimationFrame(RW.timer); RW=null; const el=document.getElementById("rewind"); if(el){ el.classList.remove("open"); setTimeout(()=>{ el.innerHTML=""; },350); } }
function svgStandalone(s){ return s.replace(/var\(--glass-stroke\)/g,"rgba(255,245,230,.7)").replace(/var\(--glass-fill\)/g,"rgba(255,255,255,.08)").replace(/ class="[^"]*"/g,"").replace(/ style="[^"]*"/g,""); }
async function rwSave(){
  const D=RW&&RW.D; if(!D) return; const top=D.top&&RMAP[D.top.id], col=top?top.col:"#2E7A52";
  const W=1080,H=1350; const g=top? svgStandalone(glassSVG(top)).replace("<svg",`<svg x="340" y="300" width="400" height="500"`) : "";
  const st=(x,y,v,l)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="92" fill="#fff">${v}</text><text x="${x}" y="${y+48}" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="32" fill="rgba(255,255,255,.72)">${l}</text>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="bg" cx="50%" cy="32%" r="80%"><stop offset="0" stop-color="${col}"/><stop offset=".55" stop-color="${mix(col,"#000000",.65)}"/><stop offset="1" stop-color="#0C0810"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/>
    <text x="540" y="150" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="40" letter-spacing="3" fill="rgba(255,255,255,.8)">${esc((RW.lab&&RW.lab.head)||"MON ZESTE REWIND")}</text>
    <text x="540" y="240" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="76" fill="#fff">${esc((RW.lab&&RW.lab.title)||String(new Date().getFullYear()))}</text>${g}
    ${top?`<text x="540" y="880" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="66" fill="#fff">${esc(top.n)}</text><text x="540" y="935" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="32" fill="rgba(255,255,255,.72)">${esc((RW.lab&&RW.lab.top)||"mon cocktail de l’année")}</text>`:""}
    ${st(200,1110,D.count,"verres")}${st(420,1110,D.distinct,"recettes")}${st(640,1110,D.fams.length,"familles")}${st(860,1110,...((RW.lab&&RW.lab.s4)||[D.tro,"trophées"]))}
    ${(typeof zesteMark==="function"?zesteMark({round:true}).replace(/ class="[^"]*"/g,"").replace(/ aria-hidden="true"/,"").replace("<svg",'<svg x="444" y="1222" width="64" height="64"'):"")}<text x="${typeof zesteMark==="function"?522:540}" y="1270" text-anchor="${typeof zesteMark==="function"?"start":"middle"}" font-family="Georgia,serif" font-weight="700" font-size="44" fill="rgba(255,255,255,.9)">zeste</text></svg>`;
  try{
    const img=new Image(); img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); await img.decode();
    const cv=document.createElement("canvas"); cv.width=W; cv.height=H; cv.getContext("2d").drawImage(img,0,0);
    const blob=await new Promise(r=>cv.toBlob(r,"image/png"));
    try{ const dl=window.claude&&await claude.use("downloads"); if(dl){ await dl.save({filename:((RW&&RW.lab&&RW.lab.file)||"zeste-rewind.png"),data:blob}); return; } }catch(e){ if(e&&e.code==="declined") return; }
    try{ const f=new File([blob],((RW&&RW.lab&&RW.lab.file)||"zeste-rewind.png"),{type:"image/png"}); if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f]}); return; } }catch(e){ return; }
    const url=URL.createObjectURL(blob); rwClose(); openSheet(()=>({title:"Ta carte",body:`<p class="body" style="margin-bottom:var(--z-s2)">Appuie longuement sur l’image pour l’enregistrer.</p><div style="padding:0 16px"><img src="${url}" alt="Carte Zeste Rewind" style="width:100%;border-radius:16px"></div>`}));
  }catch(e){ toast("Impossible de créer l’image ici"); }
}

// ---------- Animations spectaculaires ----------
function clink(r){
  if(!FX("clink")) return;
  const el=document.createElement("div"); el.className="clink"; const gl=glassSVG(r);
  el.innerHTML=`<div class="ck-l">${gl}</div><div class="ck-r">${gl}</div><div class="ck-burst"></div><div class="ck-drops">${[...Array(12)].map((_,k)=>`<i style="--a:${k*30}deg;--c:${r.col}"></i>`).join("")}</div><div class="ck-txt">Santé !</div>`;
  document.body.appendChild(el); setTimeout(()=>el.remove(),1900);
}
let TILT=null, TILT_CLICK=0;
document.addEventListener("pointerdown",e=>{ if(!FX("tilt")) return; const h=e.target.closest(".hg,.dg"); if(!h) return; TILT={h,x:e.clientX,y:e.clientY,a:0,drag:false}; },{passive:true});
document.addEventListener("pointermove",e=>{ if(!TILT) return; const dx=e.clientX-TILT.x, dy=e.clientY-TILT.y;
  if(!TILT.drag){ if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){ TILT.drag=true; TILT.h.classList.add("tilting"); } else if(Math.abs(dy)>10){ TILT=null; return; } else return; }
  const a=Math.max(-32,Math.min(32,dx*0.22)); TILT.a=a; TILT.h.style.rotate=a+"deg"; const tf=TILT.h.querySelector(".tiltfix"); if(tf) tf.style.transform=`rotate(${-a}deg)`; },{passive:true});
function tiltEnd(){ if(!TILT) return; const {h,drag,a}=TILT; TILT=null; if(!drag) return; TILT_CLICK=Date.now();
  h.classList.remove("tilting"); h.classList.add("tilt-back"); h.style.rotate=""; const tf=h.querySelector(".tiltfix"); if(tf){ tf.style.transform=""; tf.classList.remove("slosh"); void tf.getBoundingClientRect(); tf.style.setProperty("--sl",(a>0?-1:1)*Math.min(9,Math.abs(a)/3)+"deg"); tf.classList.add("slosh"); }
  if(Math.abs(a)>14){ const b=h.getBoundingClientRect(); bubbles(b.left+b.width/2+(a>0?30:-30),b.top+b.height*0.3); }
  setTimeout(()=>h.classList.remove("tilt-back"),700); }
document.addEventListener("pointerup",tiltEnd,{passive:true}); document.addEventListener("pointercancel",tiltEnd,{passive:true});
document.addEventListener("click",e=>{ if(Date.now()-TILT_CLICK<250&&e.target.closest(".hg,.dg")){ e.stopPropagation(); e.preventDefault(); } },true);

// ---------- Actions ----------
Object.assign(ACT,{
  rewind:()=>openRewind(), rwclose:()=>rwClose(), rwsave:()=>rwSave(),
  setvol:(d)=>{ S.price=S.price||{}; S.price[d.id]=Object.assign({},S.price[d.id]||{},{v:+d.v}); changed(); },
  setmoment:(d)=>{ S.settings.moment=d.v; save(); applyAmbient(); changed(); },
  setsplash:()=>{ S.settings.splash=S.settings.splash===false; changed(); }
});
const _made=ACT.made; ACT.made=(d,t)=>{ _made(d,t); clink(RMAP[d.id]); };
const _bmf=ACT.bmfinish; ACT.bmfinish=(d,t)=>{ const r=BM&&BM.r; _bmf(d,t); if(r) setTimeout(()=>clink(r),120); };
document.addEventListener("change",e=>{ const t=e.target; if(t.dataset&&t.dataset.price){ const id=t.dataset.price, v=parseFloat(String(t.value).replace(",",".")); S.price=S.price||{}; const p=S.price[id]=Object.assign({v:DEFVOL[ING[id].cat]||700},S.price[id]||{}); if(isFinite(v)&&v>0) p.p=Math.round(v*100)/100; else delete p.p; changed(); } });

