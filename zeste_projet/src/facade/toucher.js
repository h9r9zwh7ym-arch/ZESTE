// ================= Façade : le toucher (2.5) =================
// Les boutons ronds et les grands boutons gonflent sous le doigt, s'étirent vers lui, puis reviennent avec un rebond. La goutte de la barre
// d'onglets se pose sous l'onglet ouvert et se traîne du doigt. On ne pose que des transform : l'animation reste fluide pendant que l'écran se dessine.
const TC_SEL=".fb-plusb,.fb-go,.ac-go,.ac-b,.rc-p,.fb-x,.re-x", tcActif=()=>!REDUCED.matches&&fxPreset()!=="reduit";
let TC=null;
const tcForme=(t,dx,dy)=>{ const mou=d=>12*d/(Math.abs(d)+60), x=mou(dx), y=mou(dy), gx=Math.min(.14,8/t.w), gy=Math.min(.14,6/t.h), e=Math.min(.18,10/t.w)/12, f=Math.min(.18,8/t.h)/12, X=Math.abs(x), Y=Math.abs(y);
  return `translate(${(t.w>120?x*.3:x).toFixed(2)}px,${y.toFixed(2)}px) scale(${(1+gx+e*(X-Y*.5)).toFixed(4)},${(1+gy+f*(Y-X*.5)).toFixed(4)})`; };
function tcLache(){ const t=TC; if(!t) return; TC=null; const el=t.el, forme=el.style.transform; el.classList.remove("tc-tenu"); el.classList.add("tc-lache"); el.style.transform="none";
  clearTimeout(el._tc); el._tc=setTimeout(()=>{ if(TC&&TC.el===el) return; el.classList.remove("tc-lache"); el.style.transform=""; },560);
  // l'action a redessiné le bouton : le neuf finit le rebond
  setTimeout(()=>{ if(el.isConnected) return; const n=document.elementFromPoint(t.cx,t.cy), b=n&&n.closest(TC_SEL); if(!b||b.dataset.a!==el.dataset.a||!b.animate) return;
    b.animate([{transform:forme},{transform:"none"}],{duration:500,easing:"cubic-bezier(.3,1.7,.5,1)"}); },0); }
document.addEventListener("pointerdown",e=>{ if(TC) tcLache(); if(!e.target.closest||(e.pointerType==="mouse"&&e.button)) return; const el=e.target.closest(TC_SEL); if(!el||el.disabled||!tcActif()) return;
  clearTimeout(el._tc); el.classList.remove("tc-lache"); el.style.transform=""; const r=el.getBoundingClientRect(); TC={el,x:e.clientX,y:e.clientY,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2}; el.classList.add("tc-tenu"); el.style.transform=tcForme(TC,0,0); },{passive:true});
document.addEventListener("pointermove",e=>{ if(TC) TC.el.style.transform=tcForme(TC,e.clientX-TC.x,e.clientY-TC.y); },{passive:true});
["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,tcLache,{passive:true}));

// ---------- la goutte de la barre d'onglets ----------
{ const T=document.querySelector(".tabbar"); if(T) tcGoutte(T); }
function tcGoutte(T){ const pose=i=>T.style.setProperty("--i",i), ordre=()=>[...T.querySelectorAll("button")], ouvert=()=>Math.max(0,ordre().findIndex(b=>b.classList.contains("on")));
  let g=null, avale=false; const fin=()=>{ g=null; T.classList.remove("tenu","tire"); };
  T.addEventListener("pointerdown",e=>{ if(e.pointerType==="mouse"&&e.button||getComputedStyle(T).flexDirection!=="row") return; const B=ordre(), a=B[0].getBoundingClientRect(); avale=false; g={x:e.clientX,x0:a.left+a.width/2,l:a.width,n:B.length-1,i:ouvert()}; if(tcActif()) T.classList.add("tenu"); });
  document.addEventListener("pointermove",e=>{ if(!g) return; if(!g.tire){ if(Math.abs(e.clientX-g.x)<10) return; g.tire=true; T.classList.add("tire"); } g.i=Math.max(0,Math.min(g.n,(e.clientX-g.x0)/g.l)); pose(g.i); },{passive:true});
  document.addEventListener("pointerup",()=>{ if(!g) return; const {tire,i}=g; fin(); if(!tire) return; avale=true; setTimeout(()=>{ avale=false; },60); const k=Math.round(i), b=ordre()[k]; pose(k); if(b.dataset.t!==TAB) switchTab(b.dataset.t); });
  document.addEventListener("pointercancel",()=>{ if(!g) return; fin(); pose(ouvert()); });
  T.addEventListener("click",e=>{ if(avale){ avale=false; e.stopPropagation(); } },true); }
