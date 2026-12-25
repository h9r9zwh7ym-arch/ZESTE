// ================= ZESTE 1.78 : gestes et « Annuler » cohérent =================
// 1. Appui long sur un cocktail (tuile, ligne, mini-tuile) : aperçu rapide (verre, ingrédients, Voir la recette / Je me sers).
// 2. « Annuler » après les retraits qui n'en avaient pas : note retirée, ingrédient du Labo, création supprimée,
//    préparation maison retirée, boisson retirée de l'alcoolémie.


// ---------- 1. Aperçu à l'appui long ----------
let LP=null, LP_EAT=0;
const LP_SEL='.tile[data-a="rec"], .row[data-a="rec"], .mini[data-a="rec"], .fb-v[data-a="rec"], .cx-af';
document.addEventListener("pointerdown",e=>{ if(e.pointerType==="mouse"&&e.button!==0) return; const t=e.target.closest(LP_SEL); if(!t||!RMAP[t.dataset.id]) return;
  if(LP) clearTimeout(LP.tm); LP={t,x:e.clientX,y:e.clientY,tm:setTimeout(()=>{ const id=t.dataset.id; LP=null; LP_EAT=Date.now(); recPeek(id); },480)}; },{passive:true});
document.addEventListener("pointermove",e=>{ if(LP&&(Math.abs(e.clientX-LP.x)>8||Math.abs(e.clientY-LP.y)>8)){ clearTimeout(LP.tm); LP=null; } },{passive:true});
["pointerup","pointercancel","scroll"].forEach(k=>document.addEventListener(k,()=>{ if(LP){ clearTimeout(LP.tm); LP=null; } },{passive:true,capture:k==="scroll"}));
document.addEventListener("click",e=>{ if(Date.now()-LP_EAT<500&&e.target.closest(LP_SEL)){ e.stopPropagation(); e.preventDefault(); } },true);
document.addEventListener("contextmenu",e=>{ if(e.target.closest(LP_SEL)) e.preventDefault(); });
function recPeek(id){ const r=RMAP[id]; if(!r) return; try{ SND.pop(1.2); }catch(_){}
  const e={_mult:1,_ver:getAdj(id)?"mine":"orig"}, [c,c2]=RE_COL(r.ing.length);
  const sh=feuille(()=>({title:"",body:`<div class="re-h"><div class="re-c"><div class="re-t"><h2 style="--f:${reTaille(r.n)}">${esc(r.n)}</h2><div class="re-p">${reSous(r,e)}</div></div><div class="re-g">${reVerre(r)}</div></div><div class="re-i${c>4?" pt":""}" style="--c:${c};--c2:${c2}">${reIngs(r,e)}</div></div>`,
    foot:`<button class="fb-ac" data-a="peekopen" data-id="${id}">Voir la recette</button><button class="fb-go" data-a="servc" data-id="${id}">Je me sers</button>`}),()=>{},"re",{short:true});
  sh.el.classList.add("fnd","peek"); sh.el.style.cssText+=";"+fondStyle(recFond(r)); sh.el.setAttribute("aria-label",r.n+", aperçu"); return sh; }
Object.assign(ACT,{ peekopen:d=>{ closeAll(); setTimeout(()=>recSheet(d.id),60); } });

// ---------- 2. « Annuler » ----------
{ const W=(k,f)=>{ const g=ACT[k]; if(!g) return; ACT[k]=(d,t)=>{ const undo=f(d||{}); const r=g(d,t); try{ const u=undo&&undo(); if(u) toast(u[0],{action:{label:"Annuler",fn:u[1]}}); }catch(e){} return r; }; };
  // une note retirée en touchant la même étoile
  W("rate",d=>{ const old=S.ratings[d.id], n=+d.n; return ()=> old===n&&!S.ratings[d.id]? ["Note retirée",()=>{ S.ratings[d.id]=old; changed(); }] : null; });
  W("mixrm",d=>{ const k=+d.k, it=S.mix.items[k]&&JSON.parse(JSON.stringify(S.mix.items[k])); return ()=> it? [ING[it.id].n+" retiré du mélange",()=>{ S.mix.items.splice(Math.min(k,S.mix.items.length),0,it); changed(); }] : null; });
  W("delcustom",d=>{ const c=(S.custom||[]).find(x=>x.id===d.id), rt=S.ratings[d.id], note=(S.notes||{})[d.id]; return ()=> c? ["Création supprimée",()=>{ S.custom.push(c); if(rt) S.ratings[d.id]=rt; if(note!=null){ S.notes=S.notes||{}; S.notes[d.id]=note; } buildRecipes(S.custom); changed(); }] : null; });
  W("delprep",d=>{ const k=(S.preps||[]).findIndex(p=>p.id===d.pid), p=k>=0&&S.preps[k]; return ()=> p? ["Préparation retirée",()=>{ S.preps.splice(k,0,p); changed(); }] : null; });
  W("bacrm",d=>{ const x=(S.drinks||[]).find(y=>y.id===d.id); return ()=> x? ["Boisson retirée",()=>{ S.drinks=(S.drinks||[]).concat([x]).sort((a,b)=>a.t-b.t); changed(); refreshSheets(); }] : null; });
}
