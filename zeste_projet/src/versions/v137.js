// ================= ZESTE 1.37 : moins de choix à la fois, hiérarchie, harmonisation =================
// Même design, mêmes fonctions : on montre l'essentiel, le reste est à un toucher (« Voir les N autres »,
// feuilles « Tous les trophées », groupes de réglages). Règles reprises de la refonte d'ASCEN (loi de Hick).
// Règle pour la suite : avant d'ajouter un bouton à un écran, se demander ce qu'il remplace.

// ---------- Listes repliées : « Voir les N autres » (l'état tient jusqu'à la fermeture de l'app) ----------
const MORE_OPEN=new Set();
function moreBtn(key,n,label){ return `<button class="more-btn" data-a="more" data-k="${esc(key)}">${esc(label||("Voir les "+n+" autres"))}</button>`; }
// rows : morceaux HTML déjà rendus ; on en garde `keep`, le reste derrière le bouton
function foldRows(key,rows,keep,label){ if(rows.length<=keep+1||MORE_OPEN.has(key)) return rows.join(""); return rows.slice(0,keep).join("")+moreBtn(key,rows.length-keep,label&&label(rows.length-keep)); }
Object.assign(ACT,{ more:(d,el)=>{ MORE_OPEN.add(d.k); const sh=el&&el.closest(".sheet");
  if(sh){ const s=SHEETS.find(x=>x.el===sh); s&&paintSheet(s); } else { dirty[TAB]=1; renderView(TAB); } } });

// ---------- Fiche ingrédient : 5 recettes, les faisables d'abord, puis « Voir les N autres » ----------
{ const _ing=ingSheet;
  ingSheet=function(id){ _ing(id); const sh=SHEETS[SHEETS.length-1]; if(!sh) return; const r0=sh.render;
    sh.render=()=>{ const o=r0(); const a=o.body.indexOf('<div class="gh">Utilisé dans'); if(a<0) return o;
      let b=o.body.indexOf('<div class="sp16"></div><div class="btn-row"><button class="btn danger"',a); if(b<0) b=o.body.length;
      const uses=RECS.filter(r=>r.ing.some(x=>x.id===id)).map(r=>[r,status(r).ok?1:0,S.ratings[r.id]||0]).sort((x,y)=>y[1]-x[1]||y[2]-x[2]).map(x=>x[0]);
      const rows=uses.map(r=>recRow(r));
      o.body=o.body.slice(0,a)+`<div class="gh">Utilisé dans ${uses.length} recette${uses.length>1?"s":""}</div><div class="group">${foldRows("ing:"+id,rows,5)}</div>`+o.body.slice(b);
      return o; };
    paintSheet(sh); return sh; };
}

