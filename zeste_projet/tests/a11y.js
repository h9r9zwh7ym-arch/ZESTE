// Audit VoiceOver : éléments interactifs sans nom accessible, cibles tactiles trop petites.
// usage : NODE_PATH=$(npm root -g) node tests/a11y.js
const {chromium}=require('playwright');
const AUDIT=()=>{ const out={sansNom:{},petites:{}};
  // ce qui est sous une feuille ou un plein écran ouvert ne se touche pas (et l'app y est réduite)
  const S1=[...document.querySelectorAll("#sheets .sheet")].pop(), O1=document.querySelector("#overlay.open,#serve,#rewind,.tro-pop,#recu"), derriere=el=>O1?!O1.contains(el):document.body.classList.contains("sheet-open")&&S1?!S1.contains(el):false;
  const name=el=>(el.getAttribute("aria-label")||el.getAttribute("title")||(el.getAttribute("aria-labelledby")&&document.getElementById(el.getAttribute("aria-labelledby"))?.textContent)||el.innerText||el.textContent||"").trim();
  document.querySelectorAll("button,[data-a],a[href],input,select,[role=button]").forEach(el=>{ const r=el.getBoundingClientRect(); if(!r.width||!r.height||r.bottom<0||r.top>innerHeight) return; if(el.closest("[aria-hidden=true]")||derriere(el)) return;
    const cs=getComputedStyle(el); if(cs.visibility==="hidden"||cs.display==="none") return;
    const k=(el.dataset.a||el.tagName.toLowerCase())+"."+String(el.className&&el.className.baseVal===undefined?el.className:"").split(" ")[0];
    if(!name(el)&&el.tagName!=="INPUT") out.sansNom[k]=(out.sansNom[k]||0)+1;
    // (1.58) zone réelle : la boîte agrandie par un ::after absolu débordant (motif « zone ≥ 44 px sans changer le visuel »)
    let zw=r.width, zh=r.height; const af=getComputedStyle(el,"::after"); if(af.content!=="none"&&af.position==="absolute"&&cs.position==="static"&&el.offsetParent){ const o=el.offsetParent.getBoundingClientRect(); zw=Math.max(zw,o.width); zh=Math.max(zh,o.height); } // (2.0) le nom d'une affiche se touche sur toute l'affiche
    else if(af.content!=="none"&&af.position==="absolute"){ const n=v=>Math.min(0,parseFloat(v)||0); zw=Math.max(zw,r.width-n(af.left)-n(af.right)); zh=Math.max(zh,r.height-n(af.top)-n(af.bottom)); }
    if((zw<43.5||zh<43.5)&&el.tagName!=="INPUT"&&!el.closest(".ing-line,.row,.term")){ const kk=k+" "+Math.round(zw)+"×"+Math.round(zh); out.petites[kk]=(out.petites[kk]||0)+1; } });
  const svgs=[...document.querySelectorAll("svg")].filter(s=>{ const r=s.getBoundingClientRect(); return r.width>=40&&r.top<innerHeight&&!derriere(s)&&!s.closest("[aria-hidden=true],button,[data-a]")&&!s.getAttribute("aria-label")&&s.getAttribute("role")!=="img"&&s.getAttribute("aria-hidden")!=="true"; }).length;
  out.dessinsSansDescription=svgs; return out; };
const {mesure}=require('./etats.js');
(async()=>{ const b=await chromium.launch(), R=await mesure(b,["light"],AUDIT); let n=0;
  // les cibles trop petites comptent sur les écrans refaits (façade, Labo) ; ailleurs elles sont seulement signalées
  R.forEach(([,l,nom,r])=>{ const k=Object.keys(r.sansNom).length+r.dessinsSansDescription+(l==="facade"||l==="labo"?Object.keys(r.petites).length:0); n+=k; if(k||Object.keys(r.petites).length) console.log((k?"== ":"   ")+nom+" "+JSON.stringify(r)); });
  console.log(n?`VoiceOver : ${n} problème(s)`:`VoiceOver : ${R.length} vues sans élément muet`); await b.close(); process.exit(n?1:0); })();
