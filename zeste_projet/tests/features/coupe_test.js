// 2.6 : deux gestes qui se croisent, trouvés par le test au hasard. Le reçu d'un verre retiré entre-temps s'en va au lieu de planter ;
// changer de page du Labo pendant qu'on tape une dose garde la dose tapée.
const {depart}=require('../etats.js');
require('../page.js')("Gestes croisés", async({page,ok,eq})=>{
  const p=await page(depart), E=[]; p.on("pageerror",e=>E.push(e.message));
  eq(await p.evaluate(()=>{ ACT.servc({id:"negroni"}); const r=RECU; verreUndo(r); try{ ACT.recuplus({}); }catch(e){ return e.message; } return [RECU,document.getElementById("recu").classList.contains("on")]; }),[null,false],"reçu d'un verre retiré");
  await p.evaluate(()=>{ S.mix=Object.assign({},S.mix,{items:[{id:"gin",q:45},{id:"campari",q:30}],m:"stir",gar:[]}); changed(); switchTab("labo"); }); await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{ const b=document.querySelector("#v-labo .lb-q"); b.click(); const i=document.querySelector("#v-labo .lb-qi"); if(!i) return "pas de champ"; i.value="6"; i.focus(); try{ ACT.lt({t:"home"}); }catch(e){ return e.message.slice(0,60); } return [S.mix.items[0].q,document.querySelectorAll("#v-labo .lb").length]; });
  eq(r,[60,1],"changer de page en tapant une dose"); await p.waitForTimeout(300); eq(E,[],"erreurs"); await p.close();
  return "un reçu sans verre s'en va, une dose tapée est gardée.";
});
