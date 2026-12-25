// ================= ZESTE 2.0, façade : les images à partager =================
// Une affiche portrait (1080 × 1350), à plat sur la couleur du verre comme la fiche : le nom en très grand, les doses en toutes lettres,
// le verre. Le récap de l'année ou du trimestre prend la même, avec tes chiffres à la place des doses.
// Dessinée sur un canvas avec la police de l'app ; seul le verre passe par une image, avec ses dégradés et ses couleurs puisqu'il quitte la page.
const IM_L=1080, IM_H=1350, IM_M=80;
const imPolice=(x,gras,t,large)=>{ const f=`${gras} ${t}px ZesteUI, -apple-system, "Helvetica Neue", Arial, sans-serif`; x.font=f; if(large) x.font="semi-expanded "+f; };   // un navigateur qui refuse la seconde garde la première
const imVerre=(r,[a,b,l,h],L,H)=>gvSVG(r).replace(/<svg[^>]*><defs>/,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${a} ${b} ${l} ${h}" width="${L}" height="${H}">`+BT_DEFS.match(/<defs>[\s\S]*?(?=<\/defs>)/)[0])
  .replace(/class="bord"/g,'fill="none" stroke="rgba(0,0,0,.2)" stroke-width=".8" stroke-linejoin="round"').replace(/var\(--fb-bord\)/g,"rgba(0,0,0,.2)").replace(/var\(--fb-verre\)/g,"rgba(110,116,128,.13)");
const imImage=async s=>{ const i=new Image(); i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s); await i.decode(); return i; };
// la boîte exacte du dessin, verre et décor, lue sur un rendu réduit : [x, y, largeur, hauteur]
async function imBoite(r){ const C=[-40,-14,80,106], k=4, L=C[2]*k, H=C[3]*k, c=document.createElement("canvas"); c.width=L; c.height=H; const x=c.getContext("2d"); x.drawImage(await imImage(imVerre(r,C,L,H)),0,0);
  const d=x.getImageData(0,0,L,H).data; let a=L, b=0, e=H, f=0; for(let n=0;n<L*H;n++) if(d[n*4+3]>20){ const X=n%L, Y=(n-X)/L; a=Math.min(a,X); b=Math.max(b,X); e=Math.min(e,Y); f=Y; }
  return [C[0]+a/k,C[1]+e/k,(b-a+1)/k,(f-e+1)/k]; }

// « 3 cl gin », « 2 traits d’Angostura », « 3 clous de girofle » : [en gras, à la suite]
function imDose(i){ const q=fmtQ(i).replace(/ fruit$/,""), n=lc(caveType(i.id)), opt=i.r==="opt"?", facultatif":""; if(/ (cl|ml)$/.test(q)||/^\d+$/.test(q)) return [q,n+opt];
  const u=q.split(" ").pop().replace(/s$/,""), m=n.match(new RegExp("^"+u+"s? (.+)$")); return [q,(m?m[1]:de(n))+opt]; }

// le nom, coupé en une, deux ou trois lignes : la coupe qui donne les plus grandes lettres (une ligne de plus doit les agrandir nettement). Un numéro ne reste jamais seul.
function imNom(x,t,l,h){ const M=t.split(/\s+(?!\S{1,2}$)/), w=s=>{ imPolice(x,800,100,1); return x.measureText(s).width; }, n=M.length, j=(a,b)=>M.slice(a,b).join(" "); let B=null;
  const essai=(...L)=>{ const c=Math.min(196,l*100/Math.max(...L.map(w)),h/L.length/.96); if(!B||c>B.c*(L.length>B.L.length?1.18:1)) B={c,L}; };
  essai(t); for(let a=1;a<n;a++) essai(j(0,a),j(a,n)); for(let a=1;a<n;a++) for(let b=a+1;b<n;b++) essai(j(0,a),j(a,b),j(b,n)); return B; }
// les lignes de la recette : aussi grandes que possible sans jamais couper ; à 40 px, une ligne trop longue passe sur deux
function imLignes(x,L,l,h,max){ for(let t=max;;t-=2){ let y=0, large=0, coupe=0; const out=[]; L.forEach(([g,s],k)=>{ if(k) y+=t*1.34; let X=0; [[g,800],[s,500]].forEach(([p,gras],n)=>p.split(" ").forEach((m,i)=>{ imPolice(x,gras,t); const w=x.measureText(m).width, e=X?x.measureText(" ").width:0;
      if(X&&X+e+w>l){ y+=t*1.12; X=0; coupe=1; } else X+=e; out.push({t:m,x:X,y,gras}); X+=w; large=Math.max(large,X); })); });
    if((y<=h&&large<=l&&(!coupe||t<=40))||t<=32) return {t,out,y,l:large}; } }

// o : nom, sous (phrases), note sur 5, lignes [en gras, à la suite], max (taille des lignes), r (le cocktail du verre), col
async function imAffiche(o){ try{ await Promise.all([500,800].map(g=>document.fonts.load(g+" 40px ZesteUI",o.nom))); }catch(e){}
  const c=document.createElement("canvas"); c.width=IM_L; c.height=IM_H; const x=c.getContext("2d"), l=IM_L-2*IM_M, ecrit=(t,X,y)=>x.fillText(t,X+x.measureText(t).actualBoundingBoxLeft,y);
  x.fillStyle=fondDe(o.col).l; x.fillRect(0,0,IM_L,IM_H); x.fillStyle="#000000";
  const N=imNom(x,o.nom,l,420); imPolice(x,800,N.c,1); let y=IM_M+x.measureText(N.L[0]).actualBoundingBoxAscent; N.L.forEach((t,k)=>{ if(k) y+=N.c*.96; ecrit(t,IM_M,y); }); y+=N.c*.2+14;
  o.sous.forEach(t=>{ let s=40; do imPolice(x,500,s); while(x.measureText(t).width>l&&(s-=1)>30); y+=52; ecrit(t,IM_M,y); });
  if(o.note){ const e=new Path2D("M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"); y+=30; for(let k=0;k<5;k++){ x.save(); x.translate(IM_M-4+k*58,y); x.scale(2.1,2.1); x.globalAlpha=k<o.note?1:.2; x.fill(e); x.restore(); } y+=46; }
  const pied=IM_H-IM_M, bas=pied-100, B=o.r&&await imBoite(o.r), L=imLignes(x,o.lignes,B?l-44-B[2]*7:l,bas-y-90,o.max||76);
  L.out.forEach(m=>{ imPolice(x,m.gras,L.t); x.fillText(m.t,IM_M+m.x,bas-L.y+m.y); }); imPolice(x,800,44); ecrit("Zeste",IM_M,pied);
  // le verre prend toute la place qui reste, posé sur la même ligne que « Zeste »
  if(B){ const k=Math.min((l-44-L.l)/B[2],(pied-y-60)/B[3],11), w=Math.round(k*B[2]), h=Math.round(k*B[3]); x.drawImage(await imImage(imVerre(o.r,B,w,h)),IM_L-IM_M-w,pied-h,w,h); }
  return c; }

const IM_METH={shake:"au shaker",mshake:"au shaker",stir:"au verre à mélange",build:"dans le verre",mbuild:"écrasé dans le verre",hot:"chaud",louche:"à la fontaine"};
function imRecette(r){ const a=Math.round(metricsR(r).abv), t=[r.mine?"ma création":r.cr?"création à tester":"",IM_METH[r.m],a>0?a+" % d’alcool":"sans alcool"].filter(Boolean).join(", ");
  return imAffiche({nom:r.n,sous:[t.charAt(0).toUpperCase()+t.slice(1)],note:S.ratings[r.id]||0,lignes:r.ing.map(imDose),r,col:recFond(r)}); }
// le récap ouvert : l'année, ou le trimestre avec ses propres mots (RW.lab, versions/v178.js)
function imRewind(){ const D=RW.D, b=RW.lab||{}, r=D.top&&RMAP[D.top.id];
  return imAffiche({nom:b.title||String(new Date().getFullYear()),sous:[b.head||"Mon année Zeste"].concat(r?(b.top||"Cocktail de l’année")+" : "+r.n:[]),lignes:[[D.count,"verres"],[D.distinct,"recettes"],[D.fams.length,"familles"],b.s4||[D.tro,"trophées"]].filter(a=>a[0]).map(([n,t])=>[String(n),n>1?t:t.replace(/s$/,"")]),max:92,r,col:rwCol(D.top)}); }

// ---------- l'envoi : le partage du téléphone, l'enregistrement de claude.ai, sinon l'image à garder d'un appui long ----------
async function imEnvoie(fait,nom,titre,garde){ let b=null; try{ const c=await fait(); b=await new Promise(f=>c.toBlob(f,"image/png")); }catch(e){} if(!b) return toast("Impossible de créer l’image ici");
  const partage=async()=>{ try{ const f=new File([b],nom,{type:"image/png"}); if(!navigator.canShare||!navigator.canShare({files:[f]})) return 0; await navigator.share({files:[f],title:titre}); return 1; }catch(e){ return e&&e.name==="AbortError"; } };   // annulé : on s'arrête là
  const enregistre=async()=>{ try{ const d=window.claude&&await claude.use("downloads"); if(!d) return 0; await d.save({filename:nom,data:b}); return 1; }catch(e){ return e&&e.code==="declined"; } };
  for(const f of garde?[enregistre,partage]:[partage,enregistre]) if(await f()) return;
  if(garde) rwClose(); const u=URL.createObjectURL(b); feuille(()=>({title:"Ton image",body:`<p class="fa-p">Appuie longuement dessus pour l’enregistrer ou la partager.</p><img class="card-img" src="${u}" alt="${esc(titre)}">`})); }
const imFichier=t=>"zeste-"+norm(t).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+".png";
function rwSave(){ return RW&&imEnvoie(imRewind,(RW.lab&&RW.lab.file)||"zeste-rewind.png","Mon récap Zeste",1); }
Object.assign(ACT,{ sharecard:d=>{ const r=RMAP[d.id]; if(r) imEnvoie(()=>imRecette(r),imFichier(r.n),r.n); } });
