// 1.41, écran refait en 2.0 : la glace se choisit dans « Le service » et se voit dans le verre ; tant que Zeste choisit le verre, des glaçons
// ne restent jamais dans une coupe et un versement n'est pas refusé tant qu'un verre du style peut tout contenir ; aucun « ça déborde » périmé ;
// le bar (2.0) : une place par alcool, sans bascule Liste/Étagère.
require('../page.js')("Glace et bar", async({page,ok,eq})=>{
  const p=await page({stock:{gin:3,campari:2,vermouth_rouge:2,rhum_blanc:2,citron_vert:2,sirop_sucre:1,tonic:0}},{hasTouch:true,isMobile:true}), q=(f,a)=>p.evaluate(f,a), W=ms=>p.waitForTimeout(ms), tape=async id=>{ await p.tap(`#v-labo .fb-b[data-id="${id}"] .fb-d`); await W(200); };
  await p.tap('.tabbar button[data-t="labo"]'); await W(500); await tape("gin"); await p.tap("#v-labo .lb-v"); await W(500);
  const dessin=()=>q(()=>({glace:(document.querySelector("#v-labo .lb-g").innerHTML.match(/class="glace|class="gl/g)||[]).length,g:labGlass().g,h:document.querySelector("#v-labo .lb-g").innerHTML.length}));
  const sans=await dessin(); await p.tap('.sheet [data-a="mixice"][data-v="cubes"]'); await W(200); eq(await q(()=>document.querySelector('.sheet [data-a="mixice"][data-v="cubes"]').getAttribute("aria-pressed")),"true","glaçons choisis"); await q(()=>closeAll()); await W(500); const avec=await dessin();
  ok(avec.h>sans.h+100,"les glaçons ne se voient pas dans le verre : "+JSON.stringify([sans,avec])); ok(!["coupe","martini","flute","nick"].includes(avec.g),"glaçons dans un verre à pied ("+avec.g+") choisi par Zeste");
  await tape("citron_vert"); await tape("sirop_sucre"); eq(await q(()=>[S.mix.items.length,/Plus de place/.test(document.getElementById("toast").classList.contains("show")?document.getElementById("toast").textContent:"")]),[3,false],"versement avec des glaçons");
  // « ça déborde » ne reste pas affiché quand ce n'est plus vrai
  await q(()=>{ S.mix.items=[{id:"gin",q:60},{id:"citron_vert",q:30},{id:"sirop_sucre",q:20}]; S.mix.g="coupe"; S.mix.gUser=1; ACT.mixice({v:"pilee"}); }); await W(150); const deb=()=>q(()=>[...document.querySelectorAll("#v-labo .lb-c")].some(e=>/déborde/.test(e.textContent))); eq(await deb(),true,"coupe pleine de glace : rien ne le dit"); await q(()=>ACT.mixice({v:"none"})); await W(150); eq(await deb(),false,"« ça déborde » reste affiché");
  // bar : une place par alcool, nommée, une seule vue
  await p.tap('.tabbar button[data-t="bar"]'); await W(700);
  const B=await q(()=>{ const v=document.querySelector("#v-bar"), B=[...v.querySelectorAll('.fb-b[data-a="fbsel"]')]; return [!!v.querySelector('[data-a="barview"],[data-k="barview"]'),B.map(b=>b.dataset.id).sort().join(),B.filter(b=>b.querySelector(".fb-n").textContent.trim()&&b.querySelector("svg")).length]; }); eq(B,[false,"campari,gin,rhum_blanc,tonic,vermouth_rouge",5],"bar");
  return "la glace se choisit dans le service et se voit dans le verre, le verre automatique s'adapte, pas de versement refusé ni de message périmé ; bar en une place par alcool, une seule vue.";
});
