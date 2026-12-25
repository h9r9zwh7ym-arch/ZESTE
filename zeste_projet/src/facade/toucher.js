// ================= Façade : le toucher (2.5, refait en 2.6) =================
// Les boutons ronds et les grands boutons gonflent sous le doigt, les ronds s'étirent vers lui, puis tous reviennent avec un rebond.
// Doigt posé : un ressort calculé image par image, qui garde son élan quand le doigt bouge. Doigt levé : le même ressort, calculé d'avance et
// confié au navigateur, pour rester fluide même si l'action redessine l'écran. On ne touche qu'à transform.
const TC_ROND=".fb-plusb,.fb-x,.re-x", TC_SEL=TC_ROND+",.fb-go,.ac-go,.ac-b,.rc-p", TC_NUL=[1,1,0,0], tcActif=()=>!REDUCED.matches&&fxPreset()!=="reduit";
let TC=null;
const tcCss=p=>`translate(${p[2].toFixed(2)}px,${p[3].toFixed(2)}px) scale(${p[0].toFixed(4)},${p[1].toFixed(4)})`;
// un pas de ressort : raideur k, frein c, ms millisecondes
function tcPas(p,v,but,k,c,ms){ for(let n=Math.max(1,Math.ceil(ms/4)),h=ms/n/1000;n--;) for(let i=0;i<4;i++){ v[i]+=(k*(but[i]-p[i])-c*v[i])*h; p[i]+=v[i]*h; } }
function tcBut(t,dx,dy){ const gx=Math.min(.14,8/t.w), gy=Math.min(.14,6/t.h); if(!t.rond) return [1+gx,1+gy,0,0];
  const mou=d=>12*d/(Math.abs(d)+60), x=mou(dx), y=mou(dy), X=Math.abs(x), Y=Math.abs(y); return [1+gx+.015*(X-Y*.5),1+gy+.015*(Y-X*.5),x,y]; }
// l'action a redessiné le bouton : le neuf, au même endroit, reprend le mouvement
function tcNeuf(t){ if(t.el.isConnected) return true; const n=document.elementFromPoint(t.cx,t.cy), b=n&&n.closest(TC_SEL); if(!b||b.dataset.a!==t.el.dataset.a) return false; t.el=b; b._tc=t; b.classList.add("tc"); return true; }
// on veille sur la page le temps du mouvement seulement
const TC_VEILLE=typeof MutationObserver==="undefined"?null:new MutationObserver(()=>{ if(TC_T&&!TC_T.el.isConnected) TC_T.neuf(); });
let TC_T=null;
const tcVeille=t=>{ if(TC_VEILLE&&TC_T!==t){ TC_T=t; TC_VEILLE.observe(document.documentElement,{childList:true,subtree:true}); } };
function tcFin(t){ if(TC_T===t){ TC_T=null; TC_VEILLE.disconnect(); } cancelAnimationFrame(t.raf); if(t.anim) t.anim.cancel(); t.anim=null; if(t.el._tc===t){ t.el._tc=null; t.el.classList.remove("tc"); t.el.style.transform=""; } }
function tcTient(t){ t.neuf=()=>{ if(tcNeuf(t)) t.el.style.transform=tcCss(t.p); else{ if(TC===t) TC=null; tcFin(t); } }; tcVeille(t);
  const f=T=>{ if(TC!==t) return; tcPas(t.p,t.v,t.but,900,42,Math.min(34,Math.max(0,T-t.vu))); t.vu=T; t.el.style.transform=tcCss(t.p); t.raf=requestAnimationFrame(f); }; t.vu=performance.now(); t.raf=requestAnimationFrame(f); }
function tcLache(){ const t=TC; if(!t) return; TC=null; cancelAnimationFrame(t.raf); const now=performance.now(), PAS=1000/60, p=t.p.slice(), v=t.v.slice(); tcPas(p,v,t.but,900,42,Math.min(34,now-t.vu));
  // un toucher bref gonfle quand même : le ressort finit de monter avant de redescendre
  const F=[[p.slice(),v.slice()]], monte=Math.max(0,110-(now-t.t0)); for(let ms=0;ms<monte+520;ms+=PAS){ if(ms<monte) tcPas(p,v,t.but,900,42,PAS); else tcPas(p,v,TC_NUL,420,18,PAS); F.push([p.slice(),v.slice()]); }
  t.F=F; const K=F.map(f=>({transform:tcCss(f[0])})); K.push({transform:"none"}); const D=F.length*PAS, joue=ms=>{ t.anim=t.el.animate(K,{duration:D,easing:"linear"}); if(ms) t.anim.currentTime=ms; t.anim.onfinish=()=>tcFin(t); };
  t.el.style.transform=""; joue(0); t.neuf=()=>{ const ou=t.anim&&t.anim.currentTime; if(tcNeuf(t)) joue(ou||0); else tcFin(t); }; tcVeille(t); }
document.addEventListener("pointerdown",e=>{ if(TC) tcLache(); if(!e.target.closest||(e.pointerType==="mouse"&&e.button)) return; const el=e.target.closest(TC_SEL); if(!el||el.disabled||!tcActif()) return;
  // touché pendant le rebond : on repart de là où il en est
  const a=el._tc, d=a&&a.F&&a.F[Math.min(a.F.length-1,Math.round((a.anim&&a.anim.currentTime||0)*.06))]; if(a) tcFin(a); const r=el.getBoundingClientRect(), t={el,rond:el.matches(TC_ROND),x:e.clientX,y:e.clientY,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2,t0:performance.now(),p:d?d[0].slice():TC_NUL.slice(),v:d?d[1].slice():[0,0,0,0]};
  t.but=tcBut(t,0,0); el._tc=t; el.classList.add("tc"); TC=t; tcTient(t); if(d) el.style.transform=tcCss(t.p); },{passive:true});
document.addEventListener("pointermove",e=>{ if(TC&&TC.rond) TC.but=tcBut(TC,e.clientX-TC.x,e.clientY-TC.y); },{passive:true});
["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,tcLache,{passive:true}));

// ---------- la goutte de la barre d'onglets : elle rattrape le doigt, puis se pose sous l'onglet où on lâche ----------
{ const T=document.querySelector(".tabbar"); if(T) tcGoutte(T); }
function tcGoutte(T){ const G=()=>T.querySelector(".tab-l"), pose=i=>T.style.setProperty("--i",i), ordre=()=>[...T.querySelectorAll("button")], ouvert=()=>Math.max(0,ordre().findIndex(b=>b.classList.contains("on")));
  let g=null, avale=false; const fin=()=>{ cancelAnimationFrame(g.raf); g=null; T.classList.remove("tenu","tire"); G().style.transform=""; };
  const suit=t=>{ if(!g) return; for(let n=4,h=Math.min(34,Math.max(0,t-g.vu))/4000;n--;){ g.v+=(1600*(g.i-g.p)-76*g.v)*h; g.p+=g.v*h; } g.vu=t; G().style.transform=`translateX(${(g.p*100).toFixed(2)}%)`; g.raf=requestAnimationFrame(suit); };
  T.addEventListener("pointerdown",e=>{ if(e.pointerType==="mouse"&&e.button||getComputedStyle(T).flexDirection!=="row") return; if(g) fin(); const B=ordre(), a=B[0].getBoundingClientRect(), i=ouvert(); avale=false; g={x:e.clientX,x0:a.left+a.width/2,l:a.width,n:B.length-1,i,p:i,v:0}; if(tcActif()) T.classList.add("tenu"); });
  document.addEventListener("pointermove",e=>{ if(!g) return; if(!g.tire){ if(Math.abs(e.clientX-g.x)<10) return; g.tire=true; T.classList.add("tire"); g.vu=performance.now(); g.raf=requestAnimationFrame(suit); } g.i=Math.max(0,Math.min(g.n,(e.clientX-g.x0)/g.l)); },{passive:true});
  document.addEventListener("pointerup",()=>{ if(!g) return; const {tire,i}=g; if(!tire) return fin(); avale=true; setTimeout(()=>{ avale=false; },60); const k=Math.round(i), b=ordre()[k]; pose(k); fin(); if(b.dataset.t!==TAB) switchTab(b.dataset.t); });
  document.addEventListener("pointercancel",()=>{ if(!g) return; pose(ouvert()); fin(); });
  T.addEventListener("click",e=>{ if(avale){ avale=false; e.stopPropagation(); } },true); }
