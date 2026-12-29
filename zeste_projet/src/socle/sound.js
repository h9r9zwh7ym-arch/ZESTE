// ================= SONS 3.0 (2.8) : enregistrements générés avec ElevenLabs =================
// Règle du propriétaire (2.8) : aucun son d'interface (boutons, réglages, feuilles), rien d'agressif : attaques douces, peu d'aigus.
// Seuls sonnent les gestes du bar (verser, glace, shaker, trinquer) et les moments (étoiles, idée, trophée, ouverture).
// Les fichiers sont dans assets/sons ; build.sh les inclut dans l'app (const SONS, en base64).
// Tout est réglé ici : niveau, hauteur, enchaînements.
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
  const api={
    _ctx(){ return ctx; }, _pret(){ return pret; }, _sons(){ return Object.fromEntries(Object.entries(BUF).map(([k,s])=>[k,s.b.duration])); }, // pour les tests
    // les gestes du bar
    clink(){ joue("verres",0.34,{r:peu(0.03)}); },
    ice(){ joue(un(["glace","glace2"]),0.2,{r:peu(0.05)}); },
    pour(d=0.6){ d=Math.min(1.4,Math.max(0.5,d+0.2)); joue("verse",0.42,{de:Math.random()*(1.45-d),dur:d,r:peu(0.04)}); },
    shake(d=1.2){ joue("shaker",0.22,{dur:Math.min(1.4,d)}); },
    stir(d=1.1){ joue("cuillere",0.24,{dur:Math.min(1.5,d)}); },
    slosh(){ joue("remous",0.24,{r:peu(0.05)}); },
    // les moments : notes et accords feutrés, tous en do
    star(n){ if(n>=5) joue("cinq",0.34); else joue("note",0.3,{r:hz([0,2,4,7][Math.max(0,n-1)])}); },
    ding(){ joue("idee",0.32); },
    chime(){ [0,4,7,12].forEach((n,i)=>joue("cristal",0.1,{t:i*0.09,r:hz(n),wet:0.4})); },
    fanfare(){ joue("trophee",0.42); },
    jingle(){ joue("ouverture",0.38); },
    jingleSplash(stillOpen){ if(!on()) return; const c=ac(); if(!c) return; c.resume().then(()=>pret).then(()=>{ if(stillOpen()) api.jingle(); }).catch(()=>{}); }
  };
  return api;
})();
(function(){
  const W=(k,f)=>{ const g=ACT[k]; if(!g) return; ACT[k]=(d,t)=>{ const r=g(d,t); try{ f(d||{},t); }catch(e){} return r; }; };
  ["rate","remind"].forEach(k=>W(k,(d)=>SND.star(+d.n||3)));
  W("mixfit",()=>SND.pour(0.4)); W("mixice",(d)=>{ if(d.v!=="none") SND.ice(); });
  W("made",()=>setTimeout(()=>SND.clink(),FX("clink")?520:0)); W("jiggle",()=>SND.clink());
  const _p=paintRL; paintRL=function(r,spinning){ _p(r,spinning); if(!spinning) SND.ding(); };
  const _st=showTrophy; showTrophy=function(){ const had=TRO_Q.length&&!TRO_SHOW; _st(); if(had&&TRO_SHOW) setTimeout(()=>SND.fanfare(),250); };
  const _serve=openServe; openServe=function(){ const m=S.mix.m; _serve(); if(!SV) return;
    if(m==="shake") SND.shake(1.3); else if(m==="stir") SND.stir(1.3);
    const tTool=m==="build"?150:1350; setTimeout(()=>{ if(SV){ SND.pour(0.9); SND.ice(); } },tTool);
    setTimeout(()=>{ if(!SV) return; SV.score>=LAB_FETE?SND.fanfare():SV.score>=70?SND.chime():SND.ding(); },tTool+3000); };
  document.addEventListener("pointerup",()=>{ if(typeof TILT!=="undefined"&&TILT&&TILT.drag&&Math.abs(TILT.a)>8) SND.slosh(); },{capture:true,passive:true});
  Object.assign(ACT,{ sndvol:(d)=>{ const v=+d.v; S.settings.sound=v>0; if(v) S.settings.vol=v; save(); if(v) SND.clink(); refreshSheets(); } });
})();
