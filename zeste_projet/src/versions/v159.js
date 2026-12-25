// ================= ZESTE 1.58 : décisions de l'audit 1.57 =================
// « Ta version » : les − et + aux extrémités de chaque piste deviennent de vrais boutons 44×44 (action adj existante, ±1, bornes -2…2)
{ const _rp=recPolish; recPolish=function(o){ o=_rp(o);
    o.body=o.body.replace(/<div class="adj-dots">([\s\S]*?)<\/div>/g,(m,inner)=>{
      const on=inner.match(/<button class="on[^"]*" data-a="adj" data-id="([^"]+)" data-k="(\w)" data-v="(-?\d)" aria-label="([^"]*?) -?\d"/); if(!on) return m;
      const [,id,k,v0,n]=on, v=+v0, step=(d,sym,lab)=>{ const t=v+d, off=t<-2||t>2; return `<button class="adj-step" data-a="adj" data-id="${id}" data-k="${k}" data-v="${t}" aria-label="${n} : ${lab}"${off?" disabled":""}>${sym}</button>`; };
      inner=inner.replace(/<span class="adj-end" aria-hidden="true">[−+]<\/span>/g,"");
      return `<div class="adj-dots">${step(-1,IC.minus,"moins")}<div class="adj-track">${inner}</div>${step(1,IC.plus,"plus")}</div>`; });
    return o; }; }
