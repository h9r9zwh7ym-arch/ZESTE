// ================= LE LABO : le moteur =================
// Le mélange en cours, le verre et sa place, les versements et le service. La note est dans v165, v166 et v171, la méthode conseillée dans v173,
// la contenance réglable dans v156, l'écran dans facade/labo.js.
// S.mix : items [{id,q}] (q dans l'unité de unitOf), m la méthode, g le verre, ice la glace, gar le décor, t le style jugé, de la recette de départ.
// Tant que tu n'y touches pas, le service suit le mélange (labAuto) : mUser = méthode choisie, g et ice vides = automatiques, garAuto = décor proposé.
const LGLASS=[["coupe","Coupe",180],["martini","Martini",150],["rocks","Tumbler",300],["highball","Highball",350],["flute","Flûte",200],["vin","Verre à vin",450],["mug","Mug",400],["tasse","Irish coffee",250],["shot","Shot",50]];
const LCAP=Object.fromEntries(LGLASS.map(x=>[x[0],x[2]]));
const LICE=[["none","Sans",0],["cubes","Glaçons",0.35],["big","Gros glaçon",0.42],["pilee","Pilée",0.45]];
const ICESHARE=Object.fromEntries(LICE.map(x=>[x[0],x[2]]));
const LTYPE=[["auto","Je ne sais pas"],["court","Cocktail court"],["sec","Sec et fort"],["long","Long drink"],["spritz","Spritz"],["shot","Shot"]];
const LGAR=[["zeste_c","twist","Zeste de citron"],["cv","citrus","Rondelle de citron vert"],["rc","lemon","Rondelle de citron"],["or","orange-slice","Rondelle d’orange"],["zo","peel","Zeste d’orange"],["menthe","mint","Branche de menthe"],["basilic","leaf","Feuille de basilic"],["olive","olive","Olives vertes"],["cerise","cherry","Cerise"],["sel","rim-salt","Bord de sel"],["sucre","rim-sugar","Bord sucré"],["concombre","cucumber","Rondelle de concombre"],["fraise","raspberry","Framboises"],["ananas","pineapple","Quartier d’ananas"],["paille","straw","Paille"],["cannelle","cinnamon","Bâton de cannelle"],["cafe","bean","Grains de café"],["muscade","nut","Muscade râpée"]];
const LGARTXT=Object.fromEntries(LGAR.map(x=>[x[0],x[2]]));
function mixState(){ const M=S.mix; M.items=(M.items||[]).filter(i=>i&&ING[i.id]); M.t=M.t||"auto"; M.gar=Array.isArray(M.gar)?M.gar:[]; if(!M.m) M.m="shake"; return M; }
const mixVide=()=>({m:"shake",items:[],t:"auto",gar:[]});
// Style réellement visé : celui choisi, ou deviné d'après le mélange
function labStyle(items,m){
  const t=(S.mix&&S.mix.t)||"auto", guess=styleOf(items,m);
  if(t==="sec") return "stirred"; if(t==="long") return "long"; if(t==="spritz") return "spritz";
  if(t==="court") return guess==="long"||guess==="spritz"? "sour" : guess;
  return guess;
}
// Recommandations du barman selon le style
function labReco(st, items){
  const acid=items.some(i=>["citron","citron_vert","pamplemousse","ananas"].includes(i.id)), egg=items.some(i=>["blanc_oeuf","oeuf","creme"].includes(i.id));
  const t=mixState().t;
  if(t==="shot") return {g:"shot",ice:"none",m:acid?"shake":"build"};
  if(st==="long") return {g:"highball",ice:"cubes",m:acid&&items.filter(i=>!ING[i.id].fizz).length>2?"shake":"build"};
  if(st==="spritz") return {g:"vin",ice:"cubes",m:"build"};
  if(st==="stirred"){ const ids=items.map(i=>i.id), grp=SPIRIT_GROUP[baseOf(items)];
    if(ids.some(i=>["vermouth_dry","lillet","vermouth_blanc"].includes(i))&&!ids.includes("campari")) return {g:"martini",ice:"none",m:"stir"};
    if(["whisky","brandy","rhum","agave","amer"].includes(grp)||ids.includes("campari")) return {g:"rocks",ice:"big",m:"stir"};
    return {g:"coupe",ice:"none",m:"stir"}; }
  if(st==="cremeux") return {g:"coupe",ice:"none",m:"shake"};
  return {g:"coupe",ice:"none",m:(acid||egg)?"shake":"stir"};
}
function labGlass(){ const M=mixState(), items=mixItems(); const st=items.length?labStyle(items,M.m):({long:"long",spritz:"spritz",sec:"stirred"}[M.t]||"sour"); const rec=labReco(st,items); return {g:M.g||rec.g, ice:M.ice||rec.ice, rec}; }
function mixIce(){ return labGlass().ice; }
function labAvail(g,ice){ return (LCAP[g]||250)*(1-(ICESHARE[ice]||0)); }
function labVol(items,m,ice){ return items.length? calc(items,m,ice).vol : 0; }
function labSuggestGar(items){
  const ids=items.map(i=>i.id), base=baseOf(items), grp=base&&SPIRIT_GROUP[base];
  if(ids.includes("gin")&&ids.includes("vermouth_dry")) return ["olive","zeste_c"];
  if(ids.includes("menthe")) return ["menthe","cv"];
  if(ids.includes("campari")||ids.includes("aperol")) return ["or","zo"];
  if(ids.includes("espresso")||ids.includes("kahlua")) return ["cafe"];
  if(ids.includes("creme")||ids.includes("creme_cacao")) return ["muscade"];
  if(ids.includes("creme_coco")||ids.includes("ananas")) return ["ananas","cerise","paille"];
  if(ids.includes("fraise_puree")||ids.includes("sirop_framboise")) return ["fraise"];
  return ({gin:["zeste_c","concombre"],agave:["sel","cv"],rhum:["cv","menthe"],whisky:["zo","cerise"],vodka:["cv","rc"],brandy:["zo","rc"],eaux:["zeste_c","rc"],amer:["or","zo"],gingembre:["cv","menthe"]})[grp]||["zeste_c","rc"];
}
let labScore, labGrade, labSummary;      // la note, son mot et sa phrase : v166, v167, v171
// La couleur d'un mélange (loi de Kubelka et Munk) : dans un verre, chaque liquide absorbe la lumière et la diffuse, à hauteur de son volume. Une moyenne des
// couleurs pâlissait tout : Negroni rose, Espresso Martini gris. Les crèmes et les laits diffusent beaucoup, les jus un peu, les alcools presque pas.
const LAB_TROUBLE={creme:6,creme_coco:6,baileys:6,lait:4,oeuf:4,orgeat:3,blanc_oeuf:1.5};
function labBlendCol(items){ const I=items.filter(i=>i.u!=="f"&&i.u!=="u"&&i.u!=="br").map(i=>({c:colOf(i.id),d:Math.max(mlOf(i),.5)*(LAB_TROUBLE[i.id]||(ING[i.id].cat==="jus"?1.2:.2))})), D=I.reduce((s,i)=>s+i.d,0);
  if(!D) return "#E8D8B0";
  return "#"+[1,3,5].map(k=>{ const q=I.reduce((s,i)=>{ const v=Math.min(251,Math.max(4,parseInt(i.c.slice(k,k+2),16)))/255; return s+i.d*(1-v)*(1-v)/(2*v); },0)/D; return Math.round(255*(1+q-Math.sqrt(q*q+2*q))).toString(16).padStart(2,"0"); }).join(""); }

// ---------- le service suit le mélange ----------
// la méthode dépend de la glace, qui dépend du style, qui dépend de la méthode : on recommence jusqu'à ce que plus rien ne bouge
function labMeth(){ const M=mixState(); if(M.mUser||!M.items.length) return; for(let k=0;k<4;k++){ const a=labMethodAdvice(mixItems(),labGlass().ice); if(!a||a.best===M.m) return; M.m=a.best; } }
function labAuto(){ const M=mixState(), av=M.m+M.gar; labMeth(); if(M.items.length&&(M.garAuto||(!M.gar.length&&M.garAuto!==false))){ M.gar=[labSuggestGar(mixItems())[0]]; M.garAuto=true; } if(M.m+M.gar!==av) SREV++; }

// ---------- verser ----------
// Règle (1.61) : tout versement passe par labVerse, qui verse min(dose, place), arrondi vers le bas au 0,05 cl (traits, feuilles… : nombre entier),
// sans jamais dépasser la contenance ; refus seulement verre plein, avec un seul message.
// le mélange tient-il, avec la méthode et le verre qu'il aurait alors ?
function labFitsStrict(items){ const M=mixState(), bk=[M.items,M.m]; M.items=items; try{ labMeth(); const {g,ice}=labGlass(); return labVol(mixItems(),M.m,ice)<=labAvail(g,ice)+1e-6; } finally{ [S.mix.items,S.mix.m]=bk; } }
const labPlus=(items,id,add)=>items.some(i=>i.id===id)? items.map(i=>i.id===id?Object.assign({},i,{q:Math.round((i.q+add)*100)/100}):i) : items.concat([{id,q:add}]);
// rend ce qui a été versé, 0 si le verre est plein
function labVerse(id,want){ const I=S.mix.items; let add=0;
  if(unitOf(id)==="ml"){ if(labFitsStrict(labPlus(I,id,want))) add=want; else { let lo=0, hi=want; for(let k=0;k<30;k++){ const mid=(lo+hi)/2; if(labFitsStrict(labPlus(I,id,mid))) lo=mid; else hi=mid; } add=Math.floor(lo*2+1e-6)/2; } }
  else for(let n=Math.round(want);n>=1;n--) if(labFitsStrict(labPlus(I,id,n))){ add=n; break; }
  if(add>0) S.mix.items=labPlus(I,id,add); return Math.max(0,add); }
function labPour(id,want){ if(!labVerse(id,want)){ labOverflow(id,want); return false; } hideToast(); changed(); if(typeof SND!=="undefined"&&SND.pour) SND.pour(0.4); return true; }
// « + » et quantité tapée : le même versement, sans le son
function labPourQuiet(id,want){ const P=typeof SND!=="undefined"&&SND.pour; if(P) SND.pour=()=>{}; try{ return labPour(id,want); } finally{ if(P) SND.pour=P; } }
// « Ajuster » fait de la place à ce qui vient d'être refusé
function labOverflow(id,want){ const e=document.querySelector("#v-labo .lb-v"); if(e){ e.classList.remove("non"); void e.offsetWidth; e.classList.add("non"); }
  toast("Plus de place dans ce verre !",{action:{label:"Ajuster",fn:()=>{ if(id) S.mix.items=labPlus(S.mix.items,id,want); ACT.mixfit(); }}}); }

Object.assign(ACT,{
  // toucher une bouteille : une dose, puis un peu plus à chaque fois
  mixpour:d=>{ const it=S.mix.items.find(i=>i.id===d.id); return labPour(d.id,it?stepQ(it.q,unitOf(d.id),1)-it.q:defaultQ(d.id)); },
  mixadd:()=>pickIngSheet(id=>labPour(id,defaultQ(id))), mixadd1:d=>labPour(d.id,defaultQ(d.id)),
  // au minimum, « − » retire
  mixq:d=>{ const it=S.mix.items[+d.k]; if(!it) return; const q=stepQ(it.q,unitOf(it.id),+d.d); if(+d.d>0) return labPourQuiet(it.id,q-it.q); if(q>=it.q) return ACT.mixrm({k:d.k}); it.q=q; changed(); },
  // un conseil : ajouter, ou réduire (quantité négative, jamais sous 2,5 ml)
  mixfix:d=>{ const q=+d.q, it=S.mix.items.find(i=>i.id===d.id); if(!(q<0)) return labPour(d.id,q); if(it){ it.q=Math.max(2.5,Math.round((it.q+q)*100)/100); changed(); } },
  // remplit la contenance sans la dépasser, en gardant les proportions
  mixfit:()=>{ const M=mixState(), av=JSON.stringify(M.items), cur=labVol(mixItems(),M.m,labGlass().ice); if(!cur) return; const {g,ice}=labGlass();
    const x=k=>M.items.map(i=>unitOf(i.id)==="ml"?Object.assign({},i,{q:Math.max(0.5,Math.floor(i.q*k*2)/2)}):i); let lo=0.05, hi=Math.max(1,labAvail(g,ice)/cur*1.2); for(let n=0;n<30;n++){ const mid=(lo+hi)/2; if(labFitsStrict(x(mid))) lo=mid; else hi=mid; }
    M.items=x(lo); changed(); toast("Quantités ajustées au verre",{action:{label:"Annuler",fn:()=>{ S.mix.items=JSON.parse(av); changed(); }}}); },
  mixclear:()=>{ const av=S.mix; S.mix=mixVide(); changed(); toast("Verre vidé",{action:{label:"Annuler",fn:()=>{ S.mix=av; changed(); }}}); },
  mixtype:d=>{ mixState().t=d.v; changed(); },
  mixglass:d=>{ const M=mixState(); M.g=d.v; M.gUser=1; changed(); },
  mixice:d=>{ mixState().ice=d.v; changed(); },
  mm:d=>{ S.mix.m=d.m; S.mix.mUser=1; changed(); },
  mixgar:d=>{ const M=mixState(), i=M.gar.indexOf(d.v); if(i<0&&M.gar.length>=4) return toast("Quatre garnitures au plus, sinon on ne voit plus le cocktail"); M.garAuto=false; if(i<0) M.gar.push(d.v); else M.gar.splice(i,1); changed(); },
  lbauto:()=>{ Object.assign(mixState(),{g:null,gUser:0,ice:null,mUser:0,garAuto:true}); changed(); },
  // partir d'un cocktail : ses doses, son verre, sa glace, sa méthode et son décor
  tolab:d=>{ const r=RMAP[d.id]; if(!r) return; const low=(r.gar||"").toLowerCase();
    S.mix={items:r.ing.filter(i=>i.r!=="rinse"&&i.r!=="opt"&&ING[i.id]).map(i=>({id:i.id,q:labQ(i)})),m:({shake:"shake",mshake:"shake",stir:"stir"})[r.m]||"build",mUser:1,g:r.g,gUser:1,ice:r.ice,t:LAB_TFAM[r.fam]||"auto",garAuto:false,de:r.id,
      gar:LGAR.filter(([k,,n])=>{ const w=n.toLowerCase(); return (k==="cv"&&/citron vert/.test(low))||(k==="zeste_c"&&/zeste de citron/.test(low))||(k==="rc"&&/(rondelle|roue|demi)[^,]*citron(?! vert)/.test(low))||(k==="or"&&/(rondelle|tranche|quartier)[^,]*orange/.test(low))||(k==="zo"&&/zeste d’orange/.test(low))||(["menthe","basilic","olive","cerise","concombre","ananas","paille","muscade"].includes(k)&&low.includes(w.split(" ").pop().replace(/s$/,"")))||(k==="sel"&&/sel/.test(low))||(k==="sucre"&&/bord sucré/.test(low))||(k==="cafe"&&/café/.test(low))||(k==="cannelle"&&/cannelle/.test(low))||(k==="fraise"&&/framboise|fraise|mûre/.test(low)); }).map(x=>x[0]).slice(0,4)};
    LT="compose"; closeAll(); changed(); switchTab("labo"); }
});
TROPHIES.push(["labpro","Chef de bar","Obtiens 90/100 au labo",90,()=>S.labBest||0],["lab10","Apprenti mixologue","Sers 10 créations au labo",10,()=>S.labServes||0]);
