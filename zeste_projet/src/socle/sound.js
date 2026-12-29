// ================= SONS 3.0 (2.8) : enregistrements générés avec ElevenLabs =================
// Verre, glace, liquide, bois. Les fichiers sont dans assets/sons ; build.sh les inclut dans l'app (const SONS, en base64).
// Tout est réglé ici : niveau, hauteur, enchaînements. Les notes sont une seule prise de cristal, accordée par demi-tons.
const SND=(()=>{
  let ctx=null, out=null, rev=null, unlocked=false, pret=null; const BUF={};
  const on=()=>S.settings&&S.settings.sound!==false;
  const vol=()=>(S.settings&&S.settings.vol!=null?S.settings.vol:0.7);
  function build(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const comp=ctx.createDynamicsCompressor(); comp.threshold.value=-18; comp.knee.value=12; comp.ratio.value=3; comp.attack.value=0.003; comp.release.value=0.15; comp.connect(ctx.destination);
    out=ctx.createGain(); out.connect(comp);
    rev=ctx.createGain(); rev.gain.value=0.22;
    charge();
    // la réverbération est préparée juste après, sans bloquer le geste en cours
    setTimeout(()=>{ try{ const len=Math.floor(ctx.sampleRate*0.9), ir=ctx.createBuffer(2,len,ctx.sampleRate); const a=ir.getChannelData(0), b=ir.getChannelData(1); for(let i=0;i<len;i++){ const e=Math.pow(1-i/len,3.2); a[i]=(Math.random()*2-1)*e; b[i]=(Math.random()*2-1)*e; } const conv=ctx.createConvolver(); conv.buffer=ir; rev.connect(conv); conv.connect(comp); }catch(e){} },60);
  }
  // iOS met l'audio en pause quand on quitte l'app (état « suspended » ou « interrupted », propre à Safari) et ne le relance
  // pas seul : on relance depuis tout état « pas en marche », et on recrée le contexte s'il a été fermé.
  function ac(){ if(!on()) return null; try{ if(!ctx||ctx.state==="closed") build(); }catch(e){ return null; } out.gain.value=vol()*0.9; if(ctx.state!=="running") ctx.resume().catch(()=>{}); return ctx; }
  // un son n'est joué que si l'audio tourne vraiment : sinon il serait mis en file et partirait en rafale au redémarrage
  function live(){ const c=ac(); return c&&c.state==="running"?c:null; }
  // iOS ne débloque l'audio qu'à la fin d'un geste : touchend et click, avec un son muet
  // iOS ne débloque l'audio qu'à la fin d'un geste : touchend et click, avec un son muet. À refaire après chaque retour
  // dans l'app ; si le contexte reste coincé malgré le geste (cas connu de Safari après une interruption), on en crée un neuf,
  // que le geste suivant débloquera.
  let stuck=0;
  function unlock(){ if(!on()) return; if(unlocked&&ctx&&ctx.state==="running") return; const c=ac(); if(!c) return;
    try{ const b=c.createBuffer(1,1,22050), s=c.createBufferSource(); s.buffer=b; s.connect(c.destination); s.start(0); }catch(e){}
    c.resume().then(()=>{ if(c.state==="running"){ unlocked=true; stuck=0; } }).catch(()=>{});
    setTimeout(()=>{ if(c!==ctx||c.state==="running"||document.visibilityState!=="visible") return; if(++stuck>=2){ stuck=0; try{ c.close(); }catch(e){} ctx=null; try{ build(); out.gain.value=vol()*0.9; }catch(e){} } },500); }
  ["touchend","click","keydown"].forEach(ev=>document.addEventListener(ev,unlock,{capture:true,passive:true}));
  // au retour dans l'app : on redemande le déblocage au prochain geste, et on tente de relancer tout de suite
  const wake=()=>{ if(document.visibilityState!=="visible") return; unlocked=false; if(ctx&&ctx.state!=="running"&&ctx.state!=="closed") ctx.resume().catch(()=>{}); };
  document.addEventListener("visibilitychange",wake); window.addEventListener("pageshow",wake); window.addEventListener("focus",wake);
  // le contexte audio est créé en tâche de fond après le démarrage (il reste en veille jusqu'au premier geste)
  setTimeout(()=>{ if(on()&&!ctx){ const go=()=>{ try{ build(); out.gain.value=vol()*0.9; }catch(e){} }; (window.requestIdleCallback||setTimeout)(go,{timeout:2000}); } },2600);
  // décodage, une seule fois : les sons décodés servent aussi au contexte suivant. d : début réel, car le mp3 commence par un
  // court silence (réserve de l'encodeur) que tous les navigateurs ne retirent pas et qui retarderait chaque toucher.
  function charge(){ const c=ctx, L=Object.keys(SONS).filter(k=>!BUF[k]); if(!L.length) return pret;
    return pret=Promise.all(L.map(k=>{ const t=atob(SONS[k]), u=new Uint8Array(t.length); for(let i=0;i<t.length;i++) u[i]=t.charCodeAt(i);
      return c.decodeAudioData(u.buffer).then(b=>{ const x=b.getChannelData(0); let i=0; while(i<x.length&&Math.abs(x[i])<0.012) i++; BUF[k]={b,d:Math.max(0,i/b.sampleRate-0.002)}; }).catch(()=>{}); })); }
  const hz=n=>Math.pow(2,n/12), un=L=>L[Math.floor(Math.random()*L.length)], peu=a=>1+(Math.random()*2-1)*a;
  // joue un enregistrement : t départ (s), v niveau, r vitesse (hauteur), de et dur pour n'en prendre qu'un morceau, wet réverbération
  function joue(k,v,o={}){ const c=live(), s=BUF[k]; if(!c||!s) return; const {t=0,r=1,de=0,dur=0,wet=0}=o, t0=c.currentTime+t;
    const n=c.createBufferSource(), g=c.createGain(); n.buffer=s.b; n.playbackRate.value=r; g.gain.value=v; n.connect(g); g.connect(out);
    if(wet){ const w=c.createGain(); w.gain.value=wet; g.connect(w); w.connect(rev); }
    if(dur){ g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(v,t0+0.04); g.gain.setValueAtTime(v,t0+Math.max(0.05,dur-0.16)); g.gain.linearRampToValueAtTime(0.0001,t0+dur); }
    n.start(t0,s.d+de); if(dur) n.stop(t0+dur+0.02); }
  const note=(n,t,v)=>joue("note",v,{t,r:hz(n),wet:0.5});
  let lastDet=-1, lastT=0;
  const api={
    _ctx(){ return ctx; }, _pret(){ return pret; }, _sons(){ return Object.fromEntries(Object.entries(BUF).map(([k,s])=>[k,s.b.duration])); }, // pour les tests
    // touchers : très courts, avec une légère variation pour ne pas lasser
    tap(){ joue(un(["touche","touche2"]),0.14,{r:peu(0.04)}); },
    select(){ joue("touche2",0.1); joue("tinte",0.035,{t:0.03,r:hz(7),wet:0.3}); },
    toggle(onOff){ if(onOff){ joue("touche",0.13); joue("tinte",0.05,{t:0.05,wet:0.3}); } else joue("feutre",0.15); },
    check(){ joue(un(["tinte","tinte2"]),0.11,{r:peu(0.02),wet:0.3}); },
    uncheck(){ joue("feutre",0.13,{r:peu(0.04)}); },
    pop(p=1){ joue("bouchon",0.22,{r:p*peu(0.05)}); },
    remove(){ joue(un(["pose","pose2"]),0.22,{r:peu(0.05)}); },
    detent(v){ const step=Math.round(v*20), now=performance.now(); if(step===lastDet||now-lastT<28) return; lastDet=step; lastT=now; joue("touche",0.07,{r:0.85+v*0.7}); },
    spin(){ joue("touche",0.07,{r:peu(0.06)}); },
    // le bar
    clink(){ joue(un(["verres","verres2"]),0.6,{r:peu(0.03),wet:0.35}); },
    ice(){ joue(un(["glace","glace2","glace3"]),0.24,{r:peu(0.06),wet:0.15}); },
    pour(d=0.6){ d=Math.min(1.35,Math.max(0.3,d)); joue(un(["verse","verse2"]),0.36,{de:Math.random()*(1.42-d),dur:d,r:peu(0.04),wet:0.1}); },
    shake(d=1.2){ joue("shaker",0.24,{dur:Math.min(1.35,d),wet:0.1}); },
    stir(d=1.1){ joue("cuillere",0.18,{dur:Math.min(1.05,d),wet:0.2}); },
    slosh(){ joue("remous",0.14,{r:peu(0.06)}); },
    // mouvements
    whoosh(up=true){ joue("soie",0.05,{r:up?1.15:0.85}); },
    sheet(){ joue("soie",0.025,{r:peu(0.05)}); },
    flip(){ joue("soie",0.045,{r:1.3}); joue("touche2",0.06,{t:0.12}); },
    // notes de cristal
    star(n){ n=Math.max(1,Math.min(5,n)); note([0,2,4,7,12][n-1],0,0.12); if(n>=5) api.sparkle(0.1); },
    ding(){ note(4,0,0.17); note(7,0.08,0.13); },
    chime(){ [0,4,7,12].forEach((n,i)=>note(n,i*0.08,0.11)); },
    success(){ note(7,0,0.16); note(12,0.1,0.16); api.sparkle(0.15); },
    fanfare(){ [-5,0,4,7,12].forEach((n,i)=>note(n,i*0.09,0.12)); joue("bulles",0.1,{t:0.4}); api.sparkle(0.45); },
    sparkle(t=0){ joue("eclat",0.07,{t,r:peu(0.04),wet:0.4}); },
    fail(){ joue("pose",0.15); joue("pose2",0.13,{t:0.13,r:0.8}); },
    test(){ api.clink(); setTimeout(()=>api.pour(0.5),300); setTimeout(()=>api.chime(),900); },
    // ouverture : le bouchon, les bulles, puis l'accord
    jingle(){ joue("bouchon",0.32,{wet:0.2}); joue("bulles",0.16,{t:0.07}); [0,4,7,12].forEach((n,i)=>note(n,0.3+i*0.08,0.11)); },
    jingleSplash(stillOpen){ if(!on()) return; const c=ac(); if(!c) return; c.resume().then(()=>pret).then(()=>{ if(stillOpen()) api.jingle(); }).catch(()=>{}); }
  };
  return api;
})();
(function(){
  const W=(k,f)=>{ const g=ACT[k]; if(!g) return; ACT[k]=(d,t)=>{ const r=g(d,t); try{ f(d||{},t); }catch(e){} return r; }; };
  ["tab","lt","cmain","cmode2","tf","tsort","unit","unit2","setcur","setexplore","settheme","setfxp","qznav","mapzoom","radpreset","radmine","filters","ver","mult","mm","mixtype","mixglass","mixglassauto","showall","region","mapreg","lineage","cmode","setmoment","famgo","nafilter"].forEach(k=>W(k,()=>SND.tap()));
  ["setna","setctx","setsplash","nobasic"].forEach(k=>W(k,()=>SND.toggle(true)));
  W("setfx",(d)=>SND.toggle(FX(d.k)));
  W("stepck",(d,t)=>t&&t.classList.contains("done")?SND.check():SND.uncheck());
  W("toggle",(d)=>d.id&&has(d.id)?SND.check():SND.remove()); W("addtoggle",(d)=>d.id&&has(d.id)?SND.check():SND.remove());
  ["rmstock","mixrm","delcustom","delprep","adjreset"].forEach(k=>W(k,()=>SND.remove()));
  W("fav",(d)=>S.fav.includes(d.id)?SND.pop(1.2):SND.remove());
  ["mixgar","city","qzpick","term","trophy","rlinfo","maprec"].forEach(k=>W(k,()=>SND.pop()));
  ["rate","remind"].forEach(k=>W(k,(d)=>SND.star(+d.n||3)));
  W("mixfit",()=>SND.pour(0.4)); W("mixice",(d)=>d.v==="none"?SND.tap():SND.ice()); W("advdo",()=>SND.pop(1.3));
  W("made",()=>setTimeout(()=>SND.clink(),FX("clink")?520:0));
  W("jiggle",()=>SND.clink()); W("mapfs",()=>SND.whoosh()); W("mapclose",()=>SND.whoosh(false)); W("adj",(d)=>SND.detent((+d.v+2)/4));
  const _os=openSheet; openSheet=function(r,o){ const s=_os(r,o); SND.sheet(); return s; };
  const _cf=confetti; confetti=function(x,y,c){ _cf(x,y,c); if(FX("confetti")) SND.sparkle(); };
  const _p=paintRL; paintRL=function(r,spinning){ _p(r,spinning); spinning?SND.spin():SND.ding(); };
  const _st=showTrophy; showTrophy=function(){ const had=TRO_Q.length&&!TRO_SHOW; _st(); if(had&&TRO_SHOW) setTimeout(()=>SND.fanfare(),250); };
  const _rw=rwShow; rwShow=function(i){ _rw(i); SND.whoosh(); };
  const _serve=openServe; openServe=function(){ const m=S.mix.m; _serve(); if(!SV) return;
    if(m==="shake") SND.shake(1.3); else if(m==="stir") SND.stir(1.3);
    const tTool=m==="build"?150:1350; setTimeout(()=>{ if(SV){ SND.pour(0.9); SND.ice(); } },tTool);
    setTimeout(()=>{ if(!SV) return; for(let k=0;k<10;k++) setTimeout(()=>SV&&SND.detent(0.15+k*0.085),k*95); },tTool+1250);
    setTimeout(()=>{ if(!SV) return; SV.score>=LAB_FETE?SND.fanfare():SV.score>=70?SND.chime():SND.ding(); },tTool+3000); };
  document.addEventListener("pointerup",()=>{ if(typeof TILT!=="undefined"&&TILT&&TILT.drag&&Math.abs(TILT.a)>8) SND.slosh(); },{capture:true,passive:true});
  document.addEventListener("pointermove",()=>{ if(typeof RADDRAG!=="undefined"&&RADDRAG!=null&&RAD) SND.detent(RAD[RADDRAG]); },{passive:true});
  document.addEventListener("touchmove",()=>{ const p=document.getElementById("pull"); if(!p) return; if(p.classList.contains("armed")&&!p.dataset.snd){ p.dataset.snd=1; SND.select(); } else if(!p.classList.contains("armed")) delete p.dataset.snd; },{passive:true});
  Object.assign(ACT,{ sndvol:(d)=>{ const v=+d.v; S.settings.sound=v>0; if(v) S.settings.vol=v; save(); if(v) SND.clink(); refreshSheets(); } });
})();
