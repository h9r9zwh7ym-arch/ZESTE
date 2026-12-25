// ================= ZESTE 1.40 : hiérarchie « app pro », typographie unique, animations signées =================
// Repères (apps de référence) : les compteurs sont des chiffres posés sur le fond (Untappd, Apple Forme) ; ce qu'on possède
// reste en cartes (Vivino, Cartes) ; un grand visuel focal puis des listes, l'annexe en liens (Musique, Airbnb) ;
// un seul bloc de couleur pour un résumé personnel (Apple Forme) : la carte verte du profil de goût, et seulement là.


// ---------- Profil : la carte verte « Ton profil de goût » (résumé personnel), le reste en cartes blanches ----------
let RADAR_PLAY=false;
function focalTaste(){
  const tv=tasteVector(), sty=tasteStyle(); let body;
  if(tv&&tv.liked) body=`<div class="prof">${radarSVG(tv.liked)}<div class="fc-txt">${esc(tasteSentence())||"Continue à noter pour affiner ton profil."}<span class="fc-note">D’après les cocktails notés 4 étoiles ou plus.</span></div></div>`;
  else if(S.quiz){ const Q=quizPrior(), av=avgProfile(); body=`<div class="prof">${radarSVG(av.map((v,i)=>clamp01(v+Q.dir[i]*2.2)))}<div class="fc-txt">D’après ton quiz</div></div>`; }
  else body=`<div class="fc-txt">Note au moins trois cocktails, dont un qui t’a plu, pour voir apparaître ton profil de goût.</div>`;
  // (1.59) plus de compteurs en bas : ils répétaient Historique et Tes mieux notés
  return `<div class="focal-card"><div class="fc-k">Ton profil de goût</div>${sty?`<div class="fc-t">${esc(sty)}</div>`:""}${body}</div>`;
}
let TRO_SEEN=null; try{ TRO_SEEN=JSON.parse(localStorage.getItem("zeste.troSeen")||"null"); }catch(e){}
{ const _vp=vProfil;
  vProfil=function(){ let h=_vp();
    const a=h.indexOf('<h2 class="sh">Ton profil de goût</h2>'), b=a<0?-1:h.indexOf('<h2 class="sh">',a+10);
    if(a>=0) h=h.slice(0,a)+focalTaste()+(b>=0?h.slice(b):"");
    // trophées : les médailles et « Tous les trophées » dans une seule carte blanche ; une médaille nouvelle rebondit
    h=h.replace(/<div class="trophies">([\s\S]*?)<\/div><div class="sp8"><\/div><div class="group">(<button class="row tap" data-a="alltro"[\s\S]*?<\/button>)<\/div>/,
      (m,tiles,row)=>`<div class="card tro-card"><div class="trophies">${tiles}</div>${row}</div>`);
    const got=S.tro||[]; if(TRO_SEEN) got.filter(k=>!TRO_SEEN.includes(k)).forEach(k=>{ h=h.replace(`data-a="trophy" data-k="${k}"`,`data-a="trophy" data-k="${k}" data-new="1"`); });
    TRO_SEEN=got.slice(); try{ localStorage.setItem("zeste.troSeen",JSON.stringify(TRO_SEEN)); }catch(e){}
    return h; };
}


// ---------- Après chaque rendu : radar qui se déploie, médaille nouvelle ----------
{ const _rv=renderView;
  renderView=function(t){ const r=_rv.apply(this,arguments); try{ const v=document.getElementById("v-"+t);
      if(t==="profil"&&RADAR_PLAY){ RADAR_PLAY=false; const pg=v.querySelector(".focal-card svg.radar polygon:last-of-type");
        if(pg&&FX("reveal")&&!REDUCED.matches&&pg.animate) pg.animate([{transform:"scale(.15)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:700,easing:"cubic-bezier(.2,.8,.2,1)"}); }
      if(t==="profil"&&FX("reveal")&&!REDUCED.matches) v.querySelectorAll('.trophy[data-new] svg').forEach(s=>s.animate&&s.animate([{transform:"scale(.6)"},{transform:"scale(1.12)",offset:.6},{transform:"scale(1)"}],{duration:650,delay:250,easing:"ease-out"}));
    }catch(e){} return r; };
  const _sw=switchTab; switchTab=function(t){ if(t==="profil"&&TAB!=="profil") RADAR_PLAY=true; return _sw.apply(this,arguments); };
}
// les nouveaux blocs entrent dans la cascade existante (« Apparition au défilement »)
{ const _ri=revealIn; revealIn=function(v){ _ri(v); if(!FX("reveal")||typeof RIO==="undefined"||!RIO) return;
    v.querySelectorAll(".content > .focal-card, .content > .tro-card").forEach((el,i)=>{ el.classList.remove("in"); el.classList.add("rv"); el.style.setProperty("--rd",Math.min(i,4)*40+"ms"); RIO.observe(el); }); }; }
