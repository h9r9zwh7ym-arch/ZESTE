// 2.2 : l'écran Bar. Une place par alcool (les bouteilles d'un même alcool s'empilent), sur des rangées qui glissent ; toucher une bouteille
// ouvre un panneau à sa couleur : ce qu'il en reste, la réglette du niveau, les cocktails faisables ; une deuxième bouteille
// croise les deux. Idées d'achat, bouteilles à finir, bar vide, noms piégés, petit écran, gros texte, soixante bouteilles, paysage.
const D=864e5;
// bar([["gin",525],["gin",300,{n:"Hendrick’s"}],["tonic",1]]) : des bouteilles (ml) et des softs (0 ou 1), dans le format enregistré
const TYP=["tonic","cola","ginger_beer","orange","ginger_ale"], VOL={prosecco:750,vermouth_rouge:750,vermouth_dry:750};
function bar(L,extra={}){ const bottles=[], stock={}, sum={}; L.forEach(([id,q,o={}],k)=>{ if(TYP.includes(id)){ stock[id]=q; return; }
    const v=o.v||VOL[id]||700; bottles.push({u:"b"+k,id,n:o.n||"",v,q,o:o.o||0,b:0,l:o.l||0,p:0}); const s=sum[id]=sum[id]||{q:0,v:0}; s.q+=q; s.v=Math.max(s.v,v); });
  for(const id in sum){ const {q,v}=sum[id]; stock[id]=q<=0?0:q>=v?4:Math.min(3,Math.max(1,Math.round(4*q/v))); } return Object.assign({stock,bottles},extra); }
const BAR=()=>{ const now=Date.now(); return bar([["gin",525],["gin",294,{n:"Hendrick’s",l:now-3e6,o:now-9*D}],["gin",630,{n:"Bombay Sapphire"}],["vodka",350],["rhum_blanc",490],["rhum_ambre",350],["tequila",525],["bourbon",385],["scotch",420],
  ["islay",210,{n:"Lagavulin 16 ans"}],["cognac",0],["campari",490],["aperol",315],["vermouth_rouge",375,{o:now-25*D}],["vermouth_dry",560,{o:now-1*D}],["prosecco",560,{o:now-2*D}],["triple_sec",350],["amaretto",525],["kahlua",350],["angostura",150,{v:200}],
  ["tonic",1],["cola",0],["orange",1]]); };
// l'écran est en place : on attend la fin de son animation d'entrée, quelle que soit la charge de la machine
const calme=p=>p.waitForFunction(()=>document.getElementById("v-bar").getAnimations({subtree:true}).every(a=>a.playState!=="running"),null,{timeout:4000});
const ouvre=async(p,id)=>{ await p.evaluate(id=>fbSel(id),id); await calme(p); };   // le panneau est posé, même sur un ordinateur chargé
const go=async p=>{ await p.evaluate(()=>switchTab("bar")); await p.waitForTimeout(450); await calme(p); };
const top=(p,s)=>p.evaluate(s=>{ const e=document.querySelector(s); return e&&e.getBoundingClientRect().top; },s);
const T=s=>String(s||"").replace(/\s+/g," ").trim();
require('../page.js')("Écran Bar",async({page,ok,eq})=>{
  const T1=[
  async()=>{
  // ---------- 1. la grille ----------
  { const p=await page(BAR()); await go(p);
    const g=await p.evaluate(()=>{ const B=[...document.querySelectorAll('#v-bar .fb-b[data-a="fbsel"]')], R=B.map(b=>b.getBoundingClientRect());
      return {ids:B.map(b=>b.dataset.id), rows:R.slice(0,18).map(r=>Math.round(r.top)), xs:R.slice(0,6).map(r=>Math.round(r.left)), w:R[0].width, h1:document.querySelector('#v-bar h1').textContent, sub:document.querySelector('#v-bar .fb-h p').textContent,
        n:fbFaisables().length, uniq:new Set(fbFaisables().map(r=>ficheDe(r.id))).size, cr:fbFaisables().some(r=>r.cr), notok:fbFaisables().some(r=>!status(r).ok), tous:RECS.filter(r=>status(r).ok&&!r.cr).every(r=>fbFaisables().some(x=>ficheDe(x.id)===ficheDe(r.id))),
        tete:fbFaisables().every(r=>r.id===ficheDe(r.id)||!RMAP[ficheDe(r.id)]||!status(RMAP[ficheDe(r.id)]).ok), pleines:S.bottles.filter(b=>b.q>0).length}; });
    eq(new Set(g.ids).size,g.ids.length,"une place par alcool"); eq(g.ids.length,21,"nombre de places (18 alcools, 3 softs)");
    // trois rangées qui glissent : ce qui fait la base, ce qui l'accompagne, ce qui l'allonge
    const R=await p.evaluate(()=>{ const V=document.getElementById("v-bar"), RA=[...V.querySelectorAll(".fb-ra")]; return {n:RA.map(e=>e.getAttribute("aria-label")), cats:RA.map(e=>[...new Set([...e.querySelectorAll(".fb-b")].map(b=>ING[b.dataset.id].cat))]), lignes:RA.map(e=>new Set([...e.children].map(b=>Math.round(b.getBoundingClientRect().top))).size), glisse:RA.map(e=>e.scrollWidth>e.clientWidth+4), page:V.scrollWidth-V.clientWidth,
      coupe:RA.map(e=>{ const z=e.getBoundingClientRect().right; return e.scrollWidth<=e.clientWidth+4||[...e.children].some(b=>{ const r=b.querySelector(".fb-d").getBoundingClientRect(); return r.left<z-6&&r.right>z+4||b.getBoundingClientRect().left<z-14&&b.getBoundingClientRect().right>z+14; }); }), haut:RA[0].querySelector(".fb-d").offsetHeight, bas:Math.round(RA[RA.length-1].getBoundingClientRect().bottom), bouton:Math.round(V.querySelector(".fb-re").getBoundingClientRect().top)}; });
    eq(R.n,["Spiritueux","Liqueurs, amers et vins","Softs et frais"],"les trois rangées"); eq(R.lignes,[1,1,1],"une seule ligne par rangée"); eq(R.glisse.slice(0,2),[true,true],"les deux premières glissent"); eq(R.page,0,"la page, elle, ne glisse pas de côté"); eq(R.coupe,[true,true,true],"la dernière place est coupée par le bord : on voit que ça continue");
    ok(R.cats[0].every(c=>c==="spirit")&&R.cats[1].every(c=>["amaro","vin","liqueur","bitters"].includes(c)),"qui va où : "+JSON.stringify(R.cats)); ok(R.haut>=115,"des bouteilles plus grandes : "+R.haut); ok(R.bas<=R.bouton+2,"tout tient sans faire défiler la page : "+R.bas+" / "+R.bouton);
    // la position de chaque rangée survit : un niveau changé, un autre onglet, un nouveau rendu
    await p.evaluate(()=>{ document.querySelectorAll("#v-bar .fb-ra")[1].scrollLeft=120; }); await p.waitForTimeout(80); await p.evaluate(()=>changed()); eq(await p.evaluate(()=>[...document.querySelectorAll("#v-bar .fb-ra")].map(e=>e.scrollLeft).slice(0,2)),[0,120],"la rangée revient au début quand le Bar se redessine");
    await p.evaluate(()=>{ switchTab("labo"); changed(); switchTab("bar"); }); await p.waitForTimeout(350); eq(await p.evaluate(()=>document.querySelectorAll("#v-bar .fb-ra")[1].scrollLeft),120,"la rangée revient au début en changeant d'onglet");
    // la bouteille qu'on vient d'ajouter, ou celle qu'on touche au bord, glisse en entier à l'écran
    const loin=await p.evaluate(()=>{ const e=document.querySelector("#v-bar .fb-ra"); e.scrollLeft=0; const b=[...e.children].filter(b=>!b.classList.contains("vide")).pop(); fbSel(b.dataset.id); return b.dataset.id; }); await p.waitForTimeout(700);
    const X=await p.evaluate(id=>{ const r=document.querySelector(`#v-bar .fb-b[data-id="${id}"]`).getBoundingClientRect(); return [r.left>=0,r.right<=innerWidth]; },loin); eq(X,[true,true],"bouteille touchée hors de l'écran"); await p.evaluate(()=>{ fbClear(); document.querySelectorAll("#v-bar .fb-ra").forEach(e=>e.scrollLeft=0); }); await calme(p); await p.waitForTimeout(250);
    ok(g.xs.slice(0,4).every((x,i)=>!i||x>g.xs[i-1]),"places de gauche à droite");
    eq(T(g.h1),g.n+" cocktails","titre"); eq(T(g.sub),"avec tes "+g.pleines+" bouteilles","sous-titre");
    ok(g.n>10&&g.uniq===g.n&&!g.cr&&!g.notok&&g.tous&&g.tete,"cocktails comptés : un par fiche, faisables, sans création, la tête quand elle est faisable "+JSON.stringify([g.n,g.uniq,g.cr,g.notok,g.tous,g.tete]));
    ok(g.ids.indexOf("bourbon")>=0&&g.ids.includes("scotch")&&g.ids.includes("islay"),"bourbon, scotch et scotch tourbé gardent chacun leur place");
    // pile : trois gins, la bouteille en cours (dernière servie) devant
    const s=await p.evaluate(()=>{ const b=document.querySelector('#v-bar .fb-b[data-id="gin"]'); return {n:b.querySelectorAll('.bt').length, av:b.querySelector('.av').dataset.u, act:caveActive("gin").u, t:b.querySelector('.fb-t').textContent, lab:b.getAttribute('aria-label'), g:glassesLeft("gin")}; });
    eq([s.n,s.av===s.act],[3,true],"trois gins, celle en cours devant"); ok(/^Gin/.test(T(s.t))&&/3 bouteilles/.test(T(s.t)),"libellé de la pile : "+T(s.t));
    ok(/Gin/.test(s.lab)&&/3 bouteilles/.test(T(s.lab))&&new RegExp("\\b"+s.g+" verres").test(T(s.lab)),"VoiceOver sur la pile : "+T(s.lab));
    eq(await p.evaluate(()=>{ const b=document.querySelector('#v-bar .fb-b[data-id="islay"] .fb-t'); return [b.querySelector('.fb-n').textContent, b.querySelector('i').textContent]; }).then(a=>a.map(T)),["Lagavulin 16 ans","Scotch tourbé"],"une bouteille nommée montre son nom, puis son type");
    // vide : silhouette ; à finir : pastille de la plus pressée
    const e=await p.evaluate(()=>({vide:!!document.querySelector('#v-bar .fb-b[data-id="cognac"] .om')&&/vide/.test(document.querySelector('#v-bar .fb-b[data-id="cognac"]').textContent), cola:!!document.querySelector('#v-bar .fb-b[data-id="cola"] .om'),
      j:[...document.querySelectorAll('#v-bar .fb-j')].map(x=>[x.closest('.fb-b').dataset.id,x.textContent]), kp:[keepLeft("prosecco"),keepLeft("vermouth_rouge")]}));
    ok(e.vide&&e.cola,"cognac et cola vides en silhouette"); eq(e.j.map(x=>[x[0],T(x[1])]).sort(),[["prosecco",e.kp[0]+" j"],["vermouth_rouge",e.kp[1]+" j"]].sort(),"pastilles à finir");
    // niveaux dessinés : plus la bouteille est vide, plus le liquide est bas
    ok(await p.evaluate(()=>{ const y=id=>+document.querySelector(`#v-bar .fb-b[data-id="${id}"] .av .niv, #v-bar .fb-b[data-id="${id}"] .niv`).style.transform.match(/([\d.]+)px/)[1]; return y("islay")>y("scotch")&&Math.abs(y("vodka")-btY(BT_FORMES[BT_HABIT.vodka.sh],.5))<.2; }),"niveaux dessinés");
    // idées d'achat : les premières de bottleRecs, et « +N » est ce que le titre gagne vraiment
    const id=await p.evaluate(()=>{ const L=[...document.querySelectorAll('#v-bar .fb-b[data-a="fbidee"]')].map(b=>[b.dataset.id,+b.querySelector('.fb-plus').textContent.replace("+",""),!!b.querySelector('.om')]), av=fbFaisables().length;
      const vrai=L.map(([i,n])=>{ const b=caveHas(i)?caveAdd(i):(S.stock[i]=1,STC={},MEMO={},null), d=fbFaisables().length-av; if(b) caveDel(b.u); else { delete S.stock[i]; STC={}; MEMO={}; } return d; });
      return {L,vrai,br:bottleRecs().map(b=>b.id)}; });
    ok(id.L.length>0&&id.L.length<=3&&id.L.every(x=>x[2]),"idées d’achat en silhouettes : "+JSON.stringify(id.L)); eq(id.L.map(x=>x[1]),id.vrai,"« +N » = ce que le titre gagne");
    ok(id.L.every((x,i,A)=>id.br.includes(x[0])&&(!i||A[i-1][1]>x[1]||A[i-1][1]===x[1]&&id.br.indexOf(A[i-1][0])<id.br.indexOf(x[0]))),"idées : le plus grand « +N » d’abord : "+JSON.stringify(id.L));
    // commandes : tout ce qui n'est ni bouteille ni verre
    const cmd=()=>p.evaluate(()=>[...document.querySelectorAll('#v-bar button, #v-bar input, #v-bar [role=button]')].filter(x=>x.getClientRects().length&&!x.closest('.fb-b,.fb-v,.fb-u')).length);
    const c0=await cmd(); ok(c0<=3,"au repos : "+c0+" commandes");
    // ---------- 2. toucher ----------
    await p.click('#v-bar .fb-b[data-id="campari"]'); await p.waitForTimeout(500);
    let c=await p.evaluate(()=>{ const P=document.querySelector('#v-bar .fb-co'), R=[...P.querySelectorAll('.fb-v')]; return {h:P.querySelector('h2').textContent, t:P.querySelector('.fb-tx').textContent, bg:getComputedStyle(P).backgroundColor, want:fondDe(btFond("campari","")).l, g:caveGlasses(caveOf("campari")[0].q,"campari"),
      v:R.map(x=>[x.dataset.a,x.dataset.id||x.dataset.u]), ok:R.slice(1).every(x=>status(RMAP[x.dataset.id]).ok&&RMAP[x.dataset.id].ing.some(i=>i.id==="campari")), u:new Set(R.slice(1).map(x=>ficheDe(x.dataset.id))).size===R.length-1, val:+P.querySelector('input[type=range]').value, max:+P.querySelector('input[type=range]').max,
      pr:document.querySelector('#v-bar .fb-b[data-id="campari"]').getAttribute('aria-pressed'), non:[...document.querySelectorAll('#v-bar .fb-b.non[data-a="fbsel"]')].map(b=>b.dataset.id), avec:[...new Set(fbAvec(["campari"]).concat(RECS.filter(r=>status(r).ok&&r.ing.some(i=>i.id==="campari"))).flatMap(r=>r.ing.map(i=>i.id)))]}; });
    const rgb=h=>"rgb("+[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)).join(", ")+")", hex=c.want.startsWith("#")?rgb(c.want):null;
    eq([T(c.h),T(c.t),c.pr],["Campari","Encore "+c.g+" verres","true"],"panneau du Campari"); if(hex) eq(c.bg,hex,"panneau à la couleur du Campari"); else ok(!/rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\)/.test(c.bg),"panneau sans couleur : "+c.bg);
    eq(c.v[0],["fbsec","b11"],"« Sec » en premier"); ok(c.v.length>1&&c.ok&&c.u&&c.v.some(x=>x[1]==="negroni"),"cocktails du Campari : "+JSON.stringify(c.v)); eq([c.val,c.max],[490,700],"réglette");
    ok(c.non.includes("tequila")&&!c.non.includes("gin")&&c.non.every(i=>!c.avec.includes(i)),"bouteilles qui ne vont pas avec : "+c.non.join());
    ok(await cmd()<=12,"panneau ouvert : trop de commandes");
    // la réglette change le niveau, au centilitre, tout de suite
    await p.fill('#v-bar .fb-co input[type=range]','350'); await p.waitForTimeout(150);
    eq(await p.evaluate(()=>[caveOf("campari")[0].q,S.stock.campari,JSON.parse(localStorage.getItem("zeste.v1")).bottles.find(b=>b.id==="campari").q,document.querySelector('#v-bar .fb-tx').textContent.replace(/\s+/g," "),"Encore "+caveGlasses(350,"campari")+" verres"]).then(a=>[a[0],a[1],a[2],a[3]===a[4]]),[350,2,350,true],"réglette → 35 cl");
    // faire glisser le doigt sur la réglette, sans viser le bouton
    { const b=await p.evaluate(()=>{ const r=document.querySelector('#v-bar .fb-l').getBoundingClientRect(); return {x:r.left,y:r.top+r.height/2,w:r.width,h:r.height}; }); ok(b.h>=44,"réglette haute de "+b.h+" px");
      await p.mouse.move(b.x+b.w*.2,b.y); await p.mouse.down(); for(let k=1;k<=8;k++) await p.mouse.move(b.x+b.w*(.2+.03125*k),b.y,{steps:2}); await p.mouse.up(); await p.waitForTimeout(200);
      const q=await p.evaluate(()=>caveOf("campari")[0].q); ok(q>=500&&q<=550&&q%10===0,"glisser d’un quart de réglette ajoute un quart de bouteille : "+q);
      await p.mouse.click(b.x+b.w*.1,b.y); await p.waitForTimeout(150); eq(await p.evaluate(()=>caveOf("campari")[0].q),q,"toucher la réglette sans glisser ne change rien"); }
    // à zéro : silhouette et « Annuler »
    await p.fill('#v-bar .fb-co input[type=range]','0'); await p.waitForTimeout(500);
    eq(await p.evaluate(()=>[S.stock.campari,!!document.querySelector('#v-bar .fb-b[data-id="campari"] .om'),!!document.querySelector('#toast.show .tbtn'),document.querySelector('#v-bar .fb-tx').textContent,document.querySelectorAll('#v-bar .fb-co .fb-v').length]),[0,true,true,"Vide",0],"bouteille vidée à la réglette");
    const n0=await p.evaluate(()=>parseInt(document.querySelector('#v-bar h1').textContent)); await p.click('#toast .tbtn'); await p.waitForTimeout(700);
    ok(await p.evaluate(()=>caveOf("campari")[0].q>=500)&&await p.evaluate(()=>parseInt(document.querySelector('#v-bar h1').textContent))>n0,"« Annuler » rend la bouteille et ses cocktails");
    // ---------- 3. croiser ----------
    await p.click('#v-bar .fb-b[data-id="gin"]'); await p.waitForTimeout(400);
    c=await p.evaluate(()=>{ const P=document.querySelector('#v-bar .fb-co'); return {h:P.querySelector('h2').textContent, t:P.querySelector('.fb-tx').textContent, v:[...P.querySelectorAll('.fb-v')].map(x=>x.dataset.id), ni:!!P.querySelector('input'), n:fbAvec(["campari","gin"]).length, pr:[...document.querySelectorAll('#v-bar .fb-b[aria-pressed=true]')].map(b=>b.dataset.id).sort()}; });
    eq([T(c.h),c.pr,c.ni],["Campari + Gin",["campari","gin"],false],"deux bouteilles"); ok(c.v.length===c.n&&c.n>0&&c.v.includes("negroni")&&T(c.t)===c.n+(c.n>1?" cocktails possibles":" cocktail possible"),"croisement : "+JSON.stringify(c));
    ok(await p.evaluate(()=>[...document.querySelectorAll('#v-bar .fb-co .fb-v')].every(x=>["gin","campari"].every(i=>RMAP[x.dataset.id].ing.some(y=>y.id===i)))),"le croisement contient les deux");
    // une bouteille grisée ne mène nulle part avec les autres : on repart d'elle
    await p.click('#v-bar .fb-b[data-id="tequila"]'); await p.waitForTimeout(400); eq(await p.evaluate(()=>[...document.querySelectorAll('#v-bar .fb-b[aria-pressed=true]')].map(b=>b.dataset.id)),["tequila"],"toucher une bouteille grisée repart d’elle");
    await p.click('#v-bar .fb-b[data-id="tequila"]'); await p.waitForTimeout(500); ok(await p.evaluate(()=>!document.querySelector('#v-bar .fb-co')&&!document.querySelector('#v-bar .fb-b.non')),"toucher encore la même : au repos");
    await p.click('#v-bar .fb-b[data-id="campari"]'); await p.waitForTimeout(350); await p.click('#v-bar [data-a="fbclear"]'); await p.waitForTimeout(500); ok(await p.evaluate(()=>!document.querySelector('#v-bar .fb-co')),"× : au repos");
    // ---------- 4. la pile se déplie ----------
    await p.click('#v-bar .fb-b[data-id="gin"]'); await p.waitForTimeout(500);
    c=await p.evaluate(()=>{ const P=document.querySelector('#v-bar .fb-co'), U=[...P.querySelectorAll('.fb-u')]; return {h:P.querySelector('h2').textContent, t:P.querySelector('.fb-tx').textContent, somme:U.reduce((s,u)=>s+(parseInt(u.querySelector("i").textContent)||0),0), noms:U.map(u=>u.querySelector('.fb-n').textContent), sel:U.filter(u=>u.getAttribute('aria-pressed')==="true").map(u=>u.dataset.u), act:caveActive("gin").u, val:+P.querySelector('input[type=range]').value,
      y:U.map(u=>+u.querySelector('.niv').style.transform.match(/([\d.]+)px/)[1]), tops:new Set(U.map(u=>Math.round(u.getBoundingClientRect().top))).size, sec:P.querySelector('.fb-v[data-a="fbsec"]').dataset.u}; });
    eq([T(c.h),T(c.t),c.noms.map(T).sort(),c.sel,c.tops],["Gin","Encore "+c.somme+" verres dans 3 bouteilles",["Bombay Sapphire","Gin","Hendrick’s"],[c.act],1],"pile dépliée : le total est la somme de ce qui est écrit sous chaque bouteille"); eq(c.val,290,"réglette de la bouteille en cours (29,4 cl au centilitre)"); eq(c.sec,c.act,"« Sec » sert la bouteille en cours");
    await p.click('#v-bar .fb-u[data-u="b2"]'); await p.waitForTimeout(300);
    eq(await p.evaluate(()=>{ const P=document.querySelector('#v-bar .fb-co'); return [[...P.querySelectorAll('.fb-u')].filter(u=>u.getAttribute('aria-pressed')==="true").map(u=>u.dataset.u),+P.querySelector('input[type=range]').value,P.querySelector('.fb-v[data-a="fbsec"]').dataset.u]; }),[["b2"],630,"b2"],"choisir une autre bouteille");
    await p.fill('#v-bar .fb-co input[type=range]','210'); await p.waitForTimeout(200); eq(await p.evaluate(()=>S.bottles.filter(b=>b.id==="gin").map(b=>b.q)),[525,294,210],"la réglette ne change que la bouteille choisie");
    // un verre sec depuis la bouteille choisie : elle descend, passe devant, le niveau dessiné suit
    await p.click('#v-bar .fb-v[data-a="fbsec"]'); await p.waitForTimeout(900);
    eq(await p.evaluate(()=>[S.bottles.find(b=>b.u==="b2").q,S.drinks.length,document.querySelector('#v-bar .fb-b[data-id="gin"] .av').dataset.u]),[170,1,"b2"],"« Sec » : 4 cl de moins, la bouteille passe devant");
    ok(await p.evaluate(()=>Math.abs(+document.querySelector('#v-bar .fb-b[data-id="gin"] .av .niv').style.transform.match(/([\d.]+)px/)[1]-btY(BT_FORMES[btHabit("gin","Bombay Sapphire").sh],170/700))<.2),"niveau dessiné après le verre");
    // une recette s'ouvre depuis le panneau (le reçu part dès qu'on touche ailleurs), et le panneau est toujours là au retour
    await p.click('#v-bar h1'); await p.waitForTimeout(350);
    await p.click('#v-bar .fb-v[data-id="gin_tonic"]'); await p.waitForTimeout(500); ok(await p.evaluate(()=>SHEETS.length===1&&SHEETS[0].recId==="gin_tonic"),"la recette ne s’ouvre pas"); await p.evaluate(()=>closeAll()); await p.waitForTimeout(600); ok(await p.evaluate(()=>/Gin/.test((document.querySelector('#v-bar .fb-co h2')||{}).textContent)),"retour de la recette : panneau perdu");
    await p.evaluate(()=>fbClear()); await p.waitForTimeout(400);
    // ---------- 5. ce que le panneau cacherait remonte au-dessus ----------
    await p.evaluate(()=>{ document.querySelector('#v-bar').scrollTop=0; const v=document.querySelector('#v-bar .fb-b[data-id="amaretto"]'); v.scrollIntoView({block:"end"}); document.querySelector('#v-bar').scrollTop+=70; }); await p.waitForTimeout(200);
    await p.evaluate(()=>fbSel("amaretto")); await p.waitForTimeout(900);
    { const a=await p.evaluate(()=>{ const b=document.querySelector('#v-bar .fb-b[data-id="amaretto"]').getBoundingClientRect(), c=document.querySelector('#v-bar .fb-co').getBoundingClientRect(), t=document.querySelector('.tabbar').getBoundingClientRect(); return [Math.round(b.bottom),Math.round(c.top),b.top>=0,Math.round(c.bottom)<=Math.round(t.top)]; }); ok(a[0]<=a[1]+1&&a[2]&&a[3],"bouteille cachée par le panneau : "+JSON.stringify(a)); }
    await p.evaluate(()=>fbClear()); await p.waitForTimeout(400);
    // ---------- 6. vide, soft, idée d'achat ----------
    await p.evaluate(()=>fbSel("cognac")); await p.waitForTimeout(400);
    eq(await p.evaluate(()=>{ const P=document.querySelector('#v-bar .fb-co'); return [P.querySelector('h2').textContent,P.querySelector('.fb-tx').textContent,!!P.querySelector('[data-a="fbrachat"]')]; }),["Cognac","Vide",true],"panneau d’une bouteille vide");
    await p.click('#v-bar [data-a="fbrachat"]'); await p.waitForTimeout(500); eq(await p.evaluate(()=>[S.stock.cognac,caveOf("cognac").map(b=>b.q),!!document.querySelector('#v-bar .fb-b[data-id="cognac"] .bt')]),[4,[700],true],"« J’en ai racheté » remplit la bouteille vide, sans en créer une deuxième");
    await p.evaluate(()=>{ fbClear(); fbSel("tonic"); }); await p.waitForTimeout(400);
    eq(await p.evaluate(()=>{ const P=document.querySelector('#v-bar .fb-co'); return [P.querySelector('h2').textContent,!!P.querySelector('input[type=range]'),!!P.querySelector('[data-a="fbsec"]'),[...P.querySelectorAll('.fb-v')].some(x=>x.dataset.id==="gin_tonic"),!!P.querySelector('[data-a="fbsoft"]')]; }),["Tonic",false,false,true,true],"panneau d’un soft");
    await p.click('#v-bar [data-a="fbsoft"]'); await p.waitForTimeout(400); eq(await p.evaluate(()=>[S.stock.tonic,!!document.querySelector('#v-bar .fb-b[data-id="tonic"] .om')]),[0,true],"plus de tonic"); await p.click('#v-bar [data-a="fbsoft"]'); await p.waitForTimeout(300); eq(await p.evaluate(()=>S.stock.tonic),1,"tonic racheté");
    await p.evaluate(()=>fbClear()); await p.waitForTimeout(350);
    { const q=await p.evaluate(()=>{ const b=document.querySelector('#v-bar .fb-b[data-a="fbidee"]'); b.scrollIntoView({block:"center"}); return [b.dataset.id,+b.querySelector('.fb-plus').textContent.slice(1),parseInt(document.querySelector('#v-bar h1').textContent)]; });
      await p.click('#v-bar .fb-b[data-a="fbidee"]'); await p.waitForTimeout(400);
      ok(await p.evaluate(([id,n])=>{ const P=document.querySelector('#v-bar .fb-co'); return P.querySelector('h2').textContent===caveType(id)&&P.querySelector('.fb-tx').textContent.replace(/\s+/g," ").includes(n+" cocktail")&&P.querySelectorAll('.fb-v').length>0&&!P.querySelector('[data-a="fbsec"]'); },q),"panneau d’une idée d’achat");
      await p.click('#v-bar [data-a="fbjai"]'); await p.waitForTimeout(900); eq(await p.evaluate(([id])=>[has(id),parseInt(document.querySelector('#v-bar h1').textContent)],q),[true,q[2]+q[1]],"« Je l’ai » : la bouteille arrive et le titre gagne le nombre annoncé"); }
    // tailles
    const s2=await p.evaluate(()=>{ fbClear(); fbSel("gin"); const V=document.querySelector('#v-bar'), out=[]; V.querySelectorAll('button').forEach(b=>{ const r=b.getBoundingClientRect(); if(r.width&&(r.width<44||r.height<44)) out.push((b.dataset.a||"?")+" "+Math.round(r.width)+"×"+Math.round(r.height)); });
      V.querySelectorAll('*').forEach(e=>{ if([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<11.99) out.push("texte "+getComputedStyle(e).fontSize+" « "+e.textContent.trim().slice(0,16)+" »"); }); return [...new Set(out)]; }); eq(s2,[],"cibles de 44 px et texte de 12 px");
    await p.close(); }
  // ---------- 7. la pastille d'une pile vient de la plus pressée ; sombre ----------
  },
  async()=>{
  { const now=Date.now(), p=await page(bar([["prosecco",600,{o:now-1*D}],["prosecco",300,{o:now-2.5*D}],["prosecco",750],["campari",700],["gin",700]]),{colorScheme:"dark"}); await go(p);
    eq(await p.evaluate(()=>[document.querySelector('#v-bar .fb-b[data-id="prosecco"] .fb-j').textContent.replace(/\s+/g," "),keepLeft("prosecco")+" j",getComputedStyle(document.querySelector('#v-bar')).backgroundColor]),["1 j","1 j","rgb(0, 0, 0)"],"pile de prosecco, fond noir");
    await p.evaluate(()=>fbSel("prosecco")); await p.waitForTimeout(400); ok(await p.evaluate(()=>/finir/.test(document.querySelector('#v-bar .fb-co').textContent)),"panneau : rien sur le prosecco à finir");
    const bg=await p.evaluate(()=>getComputedStyle(document.querySelector('#v-bar .fb-co')).backgroundColor.match(/\d+/g).slice(0,3).map(Number)); ok(Math.max(...bg)<170,"panneau trop clair en sombre : "+bg); await p.close(); }
  // ---------- 8. cas limites ----------
  },
  async()=>{
  { const X='<img src=x onerror="window.__piege=1">', L="Un nom de bouteille beaucoup trop long pour tenir";
    await Promise.all([[320,568,1],[390,844,1.3],[320,568,1.3],[430,932,1]].map(async([w,h,txt])=>{
      const S0=bar([["gin",500,{n:X}],["gin",300,{n:L.slice(0,40)}],["vodka",300,{n:L.slice(0,40)}],["campari",500],["vermouth_rouge",500,{o:Date.now()-26*D}],["appenzeller",300],["st_germain",300],["tonic",1]]); const p=await page(S0,{w,h}); if(txt!==1) await p.evaluate(k=>{ document.documentElement.style.fontSize=17*k+"px"; document.documentElement.classList.add("txt-big"); },txt); await go(p);
      const m=n=>p.evaluate(()=>{ const V=document.querySelector('#v-bar'), W=V.clientWidth, bad=[]; V.querySelectorAll('.fb-b,.fb-h,.fb-co,.fb-co>*,.fb-t').forEach(e=>{ const r=e.getBoundingClientRect(); if(r.width&&(r.left<-1||r.right>W+1)&&!e.closest('.fb-ra')) bad.push(e.className); }); return [V.scrollWidth<=W,[...new Set(bad)],!!window.__piege,!!V.querySelector('img')]; }).then(a=>eq(a,[true,[],false,false],`${w} px, texte × ${txt}, ${n}`));
      await m("au repos"); await ouvre(p,"gin"); await m("pile ouverte"); await ouvre(p,"campari"); await m("deux bouteilles"); await p.close(); })); }
  },
  async()=>{
  { const p=await page({stock:{}}); await go(p); const v=await p.evaluate(()=>({t:document.querySelector('#v-bar').textContent, b:document.querySelectorAll('#v-bar [data-a="addsheet"]').length})); ok(/vide/i.test(v.t)&&v.b>=1&&!/avec tes/.test(v.t),"bar vide : "+T(v.t));
    await p.click('#v-bar .fb-go[data-a="addsheet"]'); await p.waitForTimeout(500); ok(await p.evaluate(()=>SHEETS.length===1),"bar vide : l’ajout ne s’ouvre pas"); await p.close(); }
  // paysage : la grille à gauche, le panneau à droite, sans se couvrir
  },
  async()=>{
  { const p=await page(BAR(),{w:844,h:390}); await go(p); await ouvre(p,"gin");
    const a=await p.evaluate(()=>{ const V=document.querySelector('#v-bar'), g=document.querySelector('#v-bar .fb-ra').getBoundingClientRect(), c=document.querySelector('#v-bar .fb-co').getBoundingClientRect(); return {over:V.scrollWidth>V.clientWidth, cote:g.right<=c.left+1, bas:c.bottom<=innerHeight+1, w:c.width}; }); ok(!a.over&&a.cote&&a.bas&&a.w>=260,"paysage : "+JSON.stringify(a)); await p.close(); }
  // ce que l'œil a trouvé : aplat jaune d'un nom sur deux lignes, bouteille sans cocktail possible, bouteille vide, panneau plus haut que l'écran, titre coupé en paysage
  },
  async()=>{
  { const p=await page(BAR()); await go(p); await p.evaluate(()=>fbSel("islay")); await p.waitForTimeout(500);
    const a=await p.evaluate(()=>{ const n=document.querySelector('#v-bar .fb-b[data-id="islay"] .fb-n'), P=document.querySelector('#v-bar .fb-co'), L=[...P.querySelectorAll('.fb-v')];
      return {jaune:getComputedStyle(n).backgroundColor, seul:!n.children.length, rang:new Set(L.map(v=>Math.round(v.getBoundingClientRect().top))).size, v:L.map(v=>v.textContent.replace(/\s+/g," ")), t:P.textContent, miss:L.slice(1).every(v=>status(RMAP[v.dataset.id]).miss.length===1)}; });
    eq([a.jaune,a.seul,a.rang],["rgb(255, 214, 58)",true,1],"un seul aplat jaune derrière le nom, une seule rangée de verres"); ok(a.v.length>1&&a.v.slice(1).every(t=>/il manque/.test(t))&&a.miss&&!/bouteille pour/.test(a.t),"rien de faisable : ce qu’il manque, sous chaque verre : "+a.v.join(" ; "));
    await p.evaluate(()=>{ fbClear(); fbSel("cognac"); }); await p.waitForTimeout(400); eq(await p.evaluate(()=>document.querySelectorAll('#v-bar .fb-b.non').length),0,"une bouteille vide ne grise pas les autres"); await p.close(); }
  },
  async()=>{
  await Promise.all([[320,568,1],[320,568,1.3],[390,664,1.3]].map(async([w,h,k])=>{ const p=await page(BAR(),{w,h}); if(k>1) await p.evaluate(k=>{ document.documentElement.style.fontSize=17*k+"px"; document.documentElement.classList.add("txt-big"); },k); await go(p); await ouvre(p,"gin");
    const a=await p.evaluate(()=>{ const c=document.querySelector('#v-bar .fb-co'), r=c.getBoundingClientRect(), x=c.querySelector('[data-a="fbclear"]').getBoundingClientRect(), t=document.querySelector('.tabbar').getBoundingClientRect(); return [r.top>=0,x.top>=0,r.bottom<=t.top+1,c.scrollHeight<=c.clientHeight+1||getComputedStyle(c).overflowY==="auto"]; }); eq(a,[true,true,true,true],`${w}×${h}, texte × ${k} : le panneau tient à l’écran, ou défile`); await p.close(); }));
  },
  async()=>{
  await Promise.all([[844,390,"campari"],[844,390,"gin"],[667,375,"gin"],[1180,820,"campari"],[1024,1366,"gin"]].map(async([w,h,id])=>{ const p=await page(BAR(),{w,h}); await go(p); await ouvre(p,id);
    const a=await p.evaluate(()=>{ const H=document.querySelector('#v-bar .fb-h'), h=H.getBoundingClientRect(), c=document.querySelector('#v-bar .fb-co').getBoundingClientRect(), b=document.querySelector('#v-bar .fb-cb svg, #v-bar .fb-u svg').getBoundingClientRect(), O=getComputedStyle(document.querySelector('#v-bar .fb-co')).overflowY; return {titre:getComputedStyle(H).visibility==="hidden"||h.bottom<=c.top+1, h:c.top>=0&&c.bottom<=innerHeight+1, goulot:O==="visible"||b.top>=c.top}; }); eq(a,{titre:true,h:true,goulot:true},`${w}×${h}, ${id} : panneau entier, titre et bouteille pas coupés`); await p.close(); }));
  // les bouteilles qui dépassent du panneau ne se posent sur aucun nom de l'étagère, quelle que soit la bouteille touchée
  await Promise.all([[390,844],[375,667]].map(async([w,h])=>{ const p=await page(BAR(),{w,h}); await go(p); const ids=await p.evaluate(()=>[...document.querySelectorAll('#v-bar .fb-b')].filter(b=>!b.classList.contains("vide")).map(b=>b.dataset.id)), bad=[];
    for(const L of ids.map(i=>[i]).concat([["gin","campari"],["vodka","orange"]])){ await p.evaluate(()=>{ fbClear(); document.getElementById("v-bar").scrollTop=0; }); await p.waitForTimeout(190); for(const id of L) await ouvre(p,id);
      const r=await p.evaluate(()=>{ const c=document.querySelector('#v-bar .fb-co'); if(!c) return []; const y=c.getBoundingClientRect().top, T=[...c.querySelectorAll('.fb-cb svg')].map(s=>s.getBoundingClientRect()).filter(s=>s.top<y-1); return [...document.querySelectorAll('#v-bar .fb-ra .fb-n,#v-bar .fb-ra .fb-t i')].filter(e=>{ const a=e.getBoundingClientRect(); return +getComputedStyle(e).opacity>.1&&T.some(s=>a.left<s.right-4&&a.right>s.left+4&&a.top<y&&a.bottom>s.top+1); }).map(e=>e.textContent); }); if(r.length) bad.push(L.join(" + ")+" sur « "+r.join(" », « ")+" »");
      // celui de la bouteille touchée, lui, se lit toujours ; et tout revient quand le panneau se ferme
      const n=await p.evaluate(id=>+getComputedStyle(document.querySelector(`#v-bar .fb-b[data-id="${id}"] .fb-n`)).opacity,L[L.length-1]); if(n<1) bad.push(L.join(" + ")+" : son propre nom est effacé"); }
    await p.evaluate(()=>fbClear()); await p.waitForTimeout(400); eq(await p.evaluate(()=>document.querySelectorAll('#v-bar .sous').length),0,"panneau fermé : tous les noms reviennent");
    eq(bad,[],w+"×"+h+" : bouteille du panneau posée sur un nom"); await p.close(); }));
  // des fonds de bouteille : un verre en les réunissant, mais aucun n'en a un entier, et le total dit la même chose que chaque bouteille
  { const p=await page(bar([["gin",30,{n:"A"}],["gin",30,{n:"B"}]])); await go(p); await ouvre(p,"gin"); eq(await p.evaluate(()=>[...document.querySelectorAll('#v-bar .fb-tx,#v-bar .fb-u i')].map(e=>e.textContent.replace(/\s+/g," "))),["Un fond dans 2 bouteilles","un fond","un fond"],"deux fonds de gin"); await p.close(); }
  // aucun nom de l'app n'est coupé sous une bouteille, ni en 390 ni en 320 ; un trait d'union ne coupe que les mots longs (« Lon-don » se lisait mal)
  },
  async()=>{
  await Promise.all([[390,844],[320,568]].map(async([w,h])=>{ const p=await page(BAR(),{w,h}); await go(p); await p.waitForTimeout(400);
    eq(await p.evaluate(()=>{ const G=document.querySelector('#v-bar .fb-b').parentElement, out=[]; for(const id of Object.keys(ING)){ if(BASICS.includes(id)) continue; const t=document.createElement("div"); t.innerHTML=fbB("x",id,{d:"",t:caveType(id),lab:""}); const e=t.firstChild; G.append(e); const n=e.querySelector(".fb-n"); if(n.scrollHeight>n.clientHeight+2) out.push(caveType(id)); e.remove(); } return out; }),[],w+" px : noms coupés sous une bouteille");
    eq(await p.evaluate(()=>{ const G=document.querySelector('#v-bar .fb-b').parentElement, bad=new Set(); [...new Set(Object.keys(ING).filter(i=>!BASICS.includes(i)).map(caveType).concat(MARQUES.map(m=>m.n)))].forEach(n=>{ const t=document.createElement("div"); t.innerHTML=fbB("x","gin",{d:"",t:n,lab:""}); const e=t.firstChild; G.append(e); const x=e.querySelector(".fb-n").firstChild, s=x.data, r=document.createRange(); for(const m of s.matchAll(/[\p{L}\d]+/gu)){ r.setStart(x,m.index); r.setEnd(x,m.index+m[0].length); if(m[0].length<9&&new Set([...r.getClientRects()].map(c=>Math.round(c.top))).size>1) bad.add(m[0]+" ("+n+")"); } e.remove(); }); return [...bad]; }),[],w+" px : mots courts coupés en deux"); await p.close(); }));
  // mouvement réduit : les nombres sont justes tout de suite
  },
  async()=>{
  { const p=await page(BAR(),{reducedMotion:"reduce"}); await p.evaluate(()=>switchTab("bar")); await p.waitForTimeout(60); eq(await p.evaluate(()=>parseInt(document.querySelector('#v-bar h1').textContent)===fbFaisables().length),true,"mouvement réduit : le titre défile"); await p.close(); }
  }];
  // quatre blocs à la fois
  await Promise.all([0,1,2,3].map(async()=>{ while(T1.length) await T1.shift()(); }));
  { const ids=["vodka","rhum_blanc","rhum_ambre","tequila","mezcal","bourbon","rye","scotch","islay","irish","cognac","campari","aperol","vermouth_rouge","vermouth_dry","vermouth_blanc","lillet","prosecco","triple_sec","amaretto","kahlua","st_germain","cassis","limoncello","angostura","peychaud","orange_bitters","grenadine","orgeat","maraschino","chartreuse","benedictine","baileys","galliano","absinthe","pisco","cachaca","kirsch","calvados","gentiane","fernet","cynar","porto","sherry","sake","midori","malibu","sloe_gin"];
    const p=await page({}); const noms=await p.evaluate(ids=>ids.filter(i=>caveHas(i)),ids); await p.close();
    const q=await page(bar([...Array(12)].map((_,k)=>["gin",100+50*k,{n:"Gin "+(k+1)}]).concat(noms.map((i,k)=>[i,100+k*10])))); await go(q);
    const r=await q.evaluate(()=>{ const V=document.querySelector('#v-bar'); const t0=performance.now(); renderView("bar"); void V.offsetHeight; const t1=performance.now(); fbSel("gin"); void V.offsetHeight; const t2=performance.now(); const g=V.querySelector('.fb-b[data-id="gin"]'), U=V.querySelectorAll('.fb-u');
      return {n:S.bottles.length, svg:g.querySelectorAll('.bt').length, t:g.querySelector('.fb-t').textContent.replace(/\s+/g," "), u:U.length, over:V.scrollWidth>V.clientWidth, peint:Math.round(t1-t0), touche:Math.round(t2-t1), rows:[...V.querySelectorAll('.fb-b')].slice(0,36).map(b=>Math.round(b.getBoundingClientRect().top)), gris:V.querySelectorAll('.fb-b.non').length}; });
    ok(r.n>=50&&r.svg===3&&/12 bouteilles/.test(r.t)&&r.u===12&&!r.over,"grand bar : "+JSON.stringify(Object.assign({},r,{rows:0}))); ok(r.peint<250&&r.touche<250,"grand bar trop lent : "+r.peint+" et "+r.touche+" ms");
    ok(new Set(r.rows).size<=2,"grand bar : une rangée passe à la ligne : "+[...new Set(r.rows)]); await q.close(); }
  // un petit bar tient sur une seule rangée d'alcools
  { const q=await page(bar([["gin",500],["campari",400],["vermouth_rouge",600]])); await go(q); eq(await q.evaluate(()=>[...document.querySelectorAll("#v-bar .fb-ra")].map(e=>[e.getAttribute("aria-label"),[...e.querySelectorAll('[data-a="fbsel"]')].map(b=>b.dataset.id)])).then(x=>x[0]),["Alcools",["gin","campari","vermouth_rouge"]],"petit bar"); await q.close(); }
  // bar vide : une invitation, qui ouvre l'ajout
  return "une place par alcool, trois rangées qui glissent et gardent leur place, piles dépliées au toucher, réglette au centilitre avec « Annuler », croisement de deux bouteilles, « +N » exact, à finir, vide et softs, noms piégés, 320 px, gros texte, grand bar, bar vide, paysage.";
});
