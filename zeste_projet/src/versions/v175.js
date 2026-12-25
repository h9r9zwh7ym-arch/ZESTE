// ================= ZESTE 1.71 : durées de conservation, et ce qu'une bouteille apporte (fiche d'un alcool) =================

// Durées de conservation une fois ouverte (bouchée, au frais), en jours. Repères usuels des producteurs et sommeliers :
// mousseux 1 à 3 j, vin tranquille 3 à 5 j, bière 1 j, cidre et poiré 2 à 3 j, vermouths et Lillet ≈ 1 mois,
// porto rouge ou blanc 4 à 6 semaines, xérès (fino) ≈ 1 à 2 semaines, saké 1 à 2 semaines. On garde la borne prudente.
const KEEP={prosecco:3,champagne:3,prosecco_0:3,cidre:3,poire:3,biere:1,biere_blanche:1,ipa:1,biere_0:1,
  vin_blanc:4,vin_rouge:4,vin_rose:4,sake:14,sherry:14,vermouth_rouge:30,vermouth_dry:30,vermouth_blanc:30,lillet:30,porto:30,porto_blanc:30};
// Jours restants (négatif : dépassé) pour une bouteille ouverte et suivie ; null sinon
function keepLeft(id){ const t=(S.opened||{})[id]; if(!KEEP[id]||!t||!ING[id]||!tracked(id)||!(S.stock[id]>0)||S.stock[id]>=4) return null;
  return KEEP[id]-Math.floor((Date.now()-t)/864e5); }
function leftTxt(l){ return l<0?"à goûter avant de servir":l===0?"à finir aujourd’hui":"encore "+l+" jour"+(l>1?"s":""); }


// ---------- fiche bouteille : ce qu'elle t'apporte ----------
{ const _ing=ingSheet;
  ingSheet=function(id){ const r=_ing(id); const sh=SHEETS[SHEETS.length-1]; if(!sh||!ING[id]||ING[id].basic) return r; const r0=sh.render;
    sh.render=()=>{ const o=r0(); const a=o.body.indexOf('<div class="gh">Utilisé dans'); if(a<0) return o;
      const uses=RECS.filter(r=>r.ing.some(i=>i.id===id&&i.r!=="opt"&&i.r!=="rinse"));
      const ok=uses.filter(r=>status(r).ok);
      const near=uses.filter(r=>{ const s=status(r); return !s.ok&&s.miss.length===1&&s.miss[0]!==id; }).sort((x,y)=>predict(y)-predict(x));
      const st=[[ok.length,"faisable"+(ok.length>1?"s":"")],[near.length,"à une bouteille près"]];
      if(tracked(id)&&S.stock[id]>0){ const g=glassesLeft(id); st.push([g>0?"≈ "+g:"0",g>1?"verres restants":"verre restant"]); }
      let b=`<div class="gh">Ce qu’elle t’apporte</div><div class="card ing-stats">${st.map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join("")}</div>`;
      if(has(id)&&ok.length){ const sub=(ING[id].subs||[]).find(s=>s!==id&&has(s));
        b+=`<div class="gf">${sub?`Sans elle, tu pourrais la remplacer par ${esc(lc(shortN(sub)))} dans ces ${ok.length} cocktail${ok.length>1?"s":""}.`:`Sans elle, ${ok.length>1?"ces "+ok.length+" cocktails ne seraient plus faisables":"ce cocktail ne serait plus faisable"} : rien dans ton bar ne la remplace.`}</div>`; }
      const l=keepLeft(id); if(l!=null) b+=`<div class="gf fin">Ouverte : ${leftTxt(l)} (se garde ${KEEP[id]} jour${KEEP[id]>1?"s":""} au frais).</div>`;
      if(near.length) b+=`<div class="gh">À une bouteille près</div><div class="group">${near.slice(0,3).map(r=>recRow(r,"Il manque "+lc(shortN(status(r).miss[0])))).join("")}</div>`;
      // juste sous le niveau, avant le prix et le conseil
      let at=o.body.search(/<div class="gh">(Prix|Conseil)/); if(at<0||at>a) at=a;
      o.body=o.body.slice(0,at)+b+o.body.slice(at); return o; };
    paintSheet(sh); return sh; };
}
