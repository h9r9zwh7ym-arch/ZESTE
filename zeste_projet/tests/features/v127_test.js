const {chromium}=require('playwright'),path=require('path');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[]; p.on('pageerror',e=>errs.push('pageerror: '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
  await p.goto('file://'+require('path').resolve(__dirname,'..','..','dist','zeste.html'));
  await p.waitForTimeout(1200);
  if(await p.getByText('Passer').count()){ await p.getByText('Passer').first().click(); await p.waitForTimeout(500); }
  const out=[];

  // 1) le sexe n'a plus que deux options
  await p.evaluate(()=>{ switchTab('profil'); settingsSheet(); });
  await p.waitForTimeout(300);
  const sexOpts=await p.evaluate(()=>[...document.querySelectorAll('[data-a="setsex"]')].map(b=>b.textContent.trim()));
  if(sexOpts.length!==2 || sexOpts.some(t=>/précisé/i.test(t))) out.push('1) Le choix du sexe ne contient pas exactement Homme/Femme (obtenu : '+JSON.stringify(sexOpts)+').');

  // 2) l'unité kg apparaît à côté du poids
  const weightUnit=await p.evaluate(()=>{ const inp=document.getElementById('bac-w-set'); const row=inp&&inp.closest('.row'); return row&&row.textContent; });
  if(!weightUnit||!/kg/.test(weightUnit)) out.push('2) L’unité « kg » n’apparaît pas à côté du champ Poids (obtenu : '+weightUnit+').');

  // sans sexe renseigné, l'accueil ne donne pas de chiffre, même avec un poids (2.0 : une ligne, puis une pastille)
  await p.evaluate(()=>{ closeAll(); S.settings.weightKg=75; delete S.settings.sex; logMade('negroni'); S.ratings.negroni=4; switchTab('today'); dirty.today=1; renderView('today'); });
  await p.waitForTimeout(200);
  const stillSetup=await p.evaluate(()=>/alcoolémie/.test((document.querySelector('#v-today .ac-l')||{}).textContent)&&!document.querySelector('#v-today .ac-b'));
  if(!stillSetup) out.push('1bis) Sans le sexe renseigné, la bulle affiche déjà un chiffre alors qu’elle ne devrait pas.');

  // 3) poids ET sexe renseignés : la pastille ouvre le détail, où l'on peut ajouter une autre boisson
  await p.evaluate(()=>{ S.settings.sex='h'; dirty.today=1; renderView('today'); });
  await p.waitForTimeout(200);
  const order=await p.evaluate(()=>{ const b=document.querySelector('#v-today .ac-b'); if(!b) return null; b.click(); const s=document.querySelector('.sheet'), o=!!s&&!!s.querySelector('[data-a="bacadd"]'); closeAll(); return o; });
  if(!order) out.push('3) La pastille n’ouvre pas le détail avec « Ajouter une boisson » (obtenu : '+order+').');

  // 4) (2.0) un soft est là ou fini, et ça se lit sans l'ouvrir
  await p.evaluate(()=>{ closeAll(); S.stock={gin:4,tonic:1,sucre:1}; S.settings.barView='shelf'; switchTab('bar'); dirty.bar=1; renderView('bar'); });
  await p.waitForTimeout(300);
  const soft=()=>p.evaluate(()=>{ const b=document.querySelector('#v-bar .fb-b[data-id="tonic"]'); return b&&[b.classList.contains('vide'),b.textContent.replace(/\s+/g,' ').trim(),b.getAttribute('aria-label')].join(' | '); });
  const la=await soft(); await p.evaluate(()=>{ S.stock.tonic=0; STC={}; MEMO={}; renderView('bar'); }); const fini=await soft();
  if(la!=='false | Tonic | Tonic'||!/^true \| Tonicfini \| Tonic, il n’y en a plus$/.test(fini)) out.push('4) Le statut du soft ("tonic") n’est pas clair (obtenu : '+la+' ; '+fini+').');

  // 5) trophées à paliers : présents dans le profil, avec le bon libellé de palier
  await p.evaluate(()=>{ closeAll(); S.hist=Array.from({length:12},(_,i)=>({id:'negroni',t:Date.now()-i*36e5})); checkTrophies(); switchTab('profil'); dirty.profil=1; renderView('profil'); });
  await p.waitForTimeout(300);
  // (1.37+ : le Profil résume 3 trophées, le palier peut ne figurer que dans « Tous les trophées », selon l'heure du test)
  const tierTile=await p.evaluate(()=>{ let b=document.querySelector('[data-a="tiertrophy"][data-k="tier_verres"]'); if(!b&&typeof allTrophiesSheet==="function"){ allTrophiesSheet(); b=document.querySelector('.sheet [data-a="tiertrophy"][data-k="tier_verres"]'); } return b&&b.querySelector('.tp')&&b.querySelector('.tp').textContent; });
  if(!tierTile||!/Argent/.test(tierTile)) out.push('5) Le palier « Habitué de bar » n’affiche pas le bon niveau après 12 verres (obtenu : '+tierTile+').');
  const oldGoneOrHarder=await p.evaluate(()=>{ const tt=TIER_TROPHIES.find(x=>x.key==='tier_notes'); return tt.tiers[tt.tiers.length-1][1]; });
  if(!(oldGoneOrHarder>60)) out.push('5bis) Le palier le plus haut de « Palais averti » n’est pas plus long à débloquer qu’avant (60).');

  // 6) le matin, aucun cocktail n'est mis en avant ; le soir, si
  await p.evaluate(()=>{ closeAll(); S.stock={gin:4,campari:3,vermouth_rouge:2}; ACT.setmoment({v:'matin'}); switchTab('today'); });
  await p.waitForTimeout(200); const affiches=()=>p.evaluate(()=>document.querySelectorAll('#v-today .ac-p[data-id]').length);
  if(await affiches()) out.push('6) Des cocktails sont proposés le matin.');
  await p.evaluate(()=>ACT.setmoment({v:'soir'})); await p.waitForTimeout(200);
  if(!await affiches()) out.push('6bis) Aucun cocktail proposé le soir.');

  console.log(out.length?out.join('\n'):'Les 6 points demandés sont bien pris en compte.');
  console.log(errs.length?errs.join('\n'):'Aucune erreur JavaScript.');
  await b.close(); process.exit(out.length||errs.length?1:0);
})();
