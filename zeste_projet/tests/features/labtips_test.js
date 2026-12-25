// 1.67, écran refait en 2.0 : dans le Labo, chaque correction chiffrée (ajouter ou réduire) fait monter la note ; le conseil affiché est la meilleure ;
// l'analyse ne propose que des corrections vérifiées.
const MIXES=[["trop sucré","shake",[["gin",45],["citron",10],["sirop_sucre",40]]],["trop acide","shake",[["rhum_blanc",45],["citron_vert",45],["sirop_sucre",5]]],["trop fort","stir",[["bourbon",90],["vermouth_rouge",10]]],["sec trop sucré","stir",[["vodka",50],["kahlua",30]]],["vodka citron","shake",[["vodka",100],["citron",10]]]];
require('../page.js')("Conseils du Labo", async({page,ok,eq})=>{
  const p=await page({stock:{gin:1,rhum_blanc:1,bourbon:1,vodka:1,kahlua:1,vermouth_rouge:1}}), vus={plus:0,moins:0,avec:0};
  for(const [n,m,I] of MIXES){
    const mix=()=>p.evaluate(([m,I])=>{ S.mix={m,mUser:1,g:null,gUser:0,ice:null,gar:[],t:"auto",items:I.map(([id,q])=>({id,q}))}; LT="compose"; switchTab("labo"); changed(); },[m,I]); await mix(); await p.waitForTimeout(250);
    const r=await p.evaluate(()=>{ const note=()=>labScore(analyze()).score, s=note(), bk=JSON.stringify(S.mix.items), rend=()=>{ S.mix.items=JSON.parse(bk); changed(); }, L=labBestFixes(analyze()).map(f=>{ const d=fixToDiag(f); ACT.mixfix(d.fix); const t=note(); rend(); return [d.t,d.fix.id,d.fix.q,t]; });
      const fiche=[]; for(const k of ["bal","abv"]) goalAdvice(k).acts.forEach(([l,f])=>{ f(); fiche.push([k,l,note()]); rend(); }); const c=document.querySelector('#v-labo .lb-c'); return {s,L,fiche,ecran:c&&[c.dataset.a,c.dataset.id,+c.dataset.q,c.querySelector("b").textContent.replace(/\s+/g," ")]}; });
    if(r.L.length) vus.avec++; r.L.forEach(([t,,q,s])=>{ ok(s>r.s,n+" : « "+t+" » "+r.s+" → "+s); q<0?vus.moins++:vus.plus++; }); r.fiche.forEach(([k,l,s])=>ok(s>r.s,n+" : fiche "+k+" « "+l+" » "+r.s+" → "+s));
    if(r.s<85&&r.L.length){ ok(r.ecran&&r.ecran[0]==="mixfix"&&r.ecran[1]===r.L[0][1]&&r.ecran[2]===r.L[0][2],n+" : le conseil affiché n'est pas la meilleure correction "+JSON.stringify([r.ecran,r.L[0]])); ok(r.ecran&&(r.ecran[2]<0?/^Réduis .+ à /:/^Ajoute .+ d/).test(r.ecran[3]),n+" : libellé « "+(r.ecran||[])[3]+" »"); } }
  ok(vus.plus&&vus.moins&&vus.avec>=4,"trop peu de corrections, ou aucun cas d'ajout ou de réduction : "+JSON.stringify(vus));
  return `${vus.plus} ajouts et ${vus.moins} réductions essayés, la note monte à chaque fois ; le conseil affiché est le meilleur ; l'analyse est cohérente.`;
});
