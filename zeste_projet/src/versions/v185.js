// ================= ZESTE 1.81 : icône de saison =================
// L'icône de l'onglet du navigateur reçoit une pastille de la couleur de la saison. L'icône de l'écran d'accueil de l'iPhone, elle, est
// figée par iOS au moment de l'ajout : elle ne change pas. (2.0) le halo et les flocons de l'ouverture sont partis avec les 2 s d'attente.
const SEASON_COL={hiver:"#7FB8D8",printemps:"#F2A7C3",ete:"#F5C518",automne:"#E08A3C"};
// pastille de saison sur l'icône de l'onglet (SVG, si le navigateur l'accepte ; sinon l'icône PNG d'origine reste)
function seasonFavicon(){ try{ const k=seasonKey(), c=SEASON_COL[k];
    const mark=zesteMark({round:true}).replace(/ class="[^"]*"/g,"").replace(/ aria-hidden="true"/,"");
    const svg=mark.replace(/<\/svg>$/,`<circle cx="82" cy="82" r="15" fill="${c}" stroke="#F7F1E3" stroke-width="5"/></svg>`);
    let l=document.querySelector('link[rel="icon"][data-season]'); if(!l){ l=document.createElement("link"); l.rel="icon"; l.type="image/svg+xml"; l.dataset.season="1"; document.head.appendChild(l); }
    l.href="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); }catch(e){} }
seasonFavicon();
