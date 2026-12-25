// ================= ZESTE 1.42 : Paramètres et À propos =================


// ---------- Paramètres : l'essentiel ; ce qui reste utile va dans « À propos » ----------
{ const strip=(fn,re)=>()=>fn().replace(re,"");
  SET_GROUPS.snd[2]=strip(SET_GROUPS.snd[2],/<div class="gf">Glaçons, shaker[^<]*<\/div>/);
  const reco=SET_GROUPS.reco[2]; SET_GROUPS.reco[2]=()=>{ let b=reco(); const i=b.indexOf('<div class="gh">Ce qui guide'); if(i>=0) b=b.slice(0,i); return b.replace(/<div class="gf">[^<]*<\/div>/,""); };
  SET_GROUPS.data[2]=strip(SET_GROUPS.data[2],/<div class="gf">Ton bar, tes notes[^<]*<\/div>/);
}
{ const _ss=settingsSheet;
  settingsSheet=function(){ _ss(); const sh=SHEETS[SHEETS.length-1]; if(!sh) return; const r0=sh.render;
    sh.render=()=>{ const o=r0(); let b=o.body; const toi=b.indexOf('<div class="gh">Toi</div>'); if(toi>0) b=b.slice(toi);
      b=b.replace(/<div class="gf">Poids et sexe ne servent[^<]*<\/div>/,'<div class="gf">Poids et sexe servent seulement à estimer ton alcoolémie.</div>');
      const ab=b.indexOf('<div class="gh">À propos</div>'); if(ab>=0) b=b.slice(0,ab);
      o.body=b+`<div class="sp16"></div><div class="group"><button class="row tap" data-a="about" style="--inset:58px"><span class="set-ic" style="background:var(--tint-bg)">${lu("info")}</span><div class="grow">À propos</div>${IC.chev}</button></div>`;
      return o; };
    paintSheet(sh); };
}
function aboutBody(){
  const n=RECS.filter(r=>!r.mine).length, na=RECS.filter(r=>r.na).length, g=(typeof guideHTML==="function"?guideHTML():"");
  return `<div class="about-hero"><div class="af-logo brand">${zesteMark({label:"Logo Zeste"})}</div><b>Zeste ${APP_VERSION}</b><span>${n} recettes, dont ${na} sans alcool</span></div>`
    +(g? g.replace('<div class="gh">Ce qui guide tes suggestions</div>','<div class="gh">Comment Zeste te conseille</div>')
       : `<div class="gh">Comment Zeste te conseille</div><div class="card about-p">Note quelques cocktails : Zeste apprend tes goûts, et tu verras ici ce qui guide ses idées.</div>`)
    +`<div class="gh">Ton alcoolémie</div><div class="card about-p">Une estimation (Widmark) selon ton poids, ton sexe et tes verres. Jamais une mesure : ne t’y fie pas pour conduire.</div>`
    +`<div class="gh">Tes données</div><div class="card about-p">Tout reste sur ton téléphone, rien n’est envoyé. Fais une sauvegarde de temps en temps (Paramètres › Données).</div>`
    +`<div class="gh">Les recettes</div><div class="card about-p">Les 102 cocktails officiels de l’IBA, vérifiés un à un, dosages compris.</div>`
    +`<div class="about-foot"><span>${esc(COPYRIGHT)}</span><span>À consommer avec modération. Santé !</span></div>`;
}
Object.assign(ACT,{ about:()=>subSheet("À propos",aboutBody) });
