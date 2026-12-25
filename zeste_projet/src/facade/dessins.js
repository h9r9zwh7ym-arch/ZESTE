// ================= ZESTE 2.0, façade : les dessins =================
// Une bouteille par alcool, un verre par recette, dessinés en SVG à partir de demi-profils. Aucune image, aucun logo : la forme et les
// couleurs suffisent à reconnaître. Les dégradés de matière sont posés une seule fois dans la page (BT_DEFS).
// BT_FORMES : s = départ du profil droit [x,y], p = segments ([x,y] droite, [x1,y1,x2,y2,x,y] courbe), pied à y=100,
// cap = bouchon [demi-largeur, haut, bas, rayon], lab = étiquette [x,y,l,h], foil = capsule de surbouchage, ball = bouchon rond.
const BT_FORMES={
  apothicaire:{s:[6,31],p:[[6,38],[6,44.5,17,43,17,55],[17,95],[17,98.6,15.4,100,12,100]],cap:[7.6,20,32,2],lab:[-11.5,64,23,20]},
  cylindre:{s:[6.4,14],p:[[6.4,21],[6.4,28,14.5,27,14.5,38],[14.5,95.5],[14.5,98.8,13,100,10,100]],cap:[7,3,15,1.5],lab:[-9.5,54,19,24]},
  longcol:{s:[4.8,12],p:[[5.2,31],[5.8,43,15,42,15,57],[15,95.5],[15,98.8,13.4,100,10.5,100]],cap:[5.8,2,13,1.4],lab:[-10,65,20,18]},
  trapu:{s:[5.6,35],p:[[5.6,42],[5.6,50,18.5,49,18.5,65],[18.5,91],[18.5,97.6,15.6,100,11,100]],cap:[7,23,36,2],lab:[-18.5,70,37,9]},
  carafon:{s:[6.4,47],p:[[6.4,52],[6.4,57.5,19,56,19,67],[19,95],[19,98.8,17.4,100,14,100]],ball:[0,38.5,9],cap:[5,42,48,1],lab:[-8,72,16,16]},
  carree:{s:[5.8,21],p:[[5.8,32],[5.8,36,8,37,11,37.6],[15.8,38.6,16.5,40.6,16.5,45],[16.5,95],[16.5,98.8,15.2,100,12,100]],cap:[6.8,9,22,1.4],lab:[-12.5,54,25,30]},
  ballon:{s:[4.8,29],p:[[4.8,38],[4.8,50,20,58,20,80],[20,93.5,17,100,11,100]],cap:[6.4,17,30,2.4],lab:[-10,72,20,14]},
  flute:{s:[4.4,11],p:[[4.8,31,13.4,43,13.4,64],[13.4,95.5],[13.4,98.8,12,100,9.4,100]],cap:[5.2,2,12,1.4],lab:[-9,66,18,19]},
  amer:{s:[5.2,16],p:[[5.4,25],[5.8,29.5,8.2,29.5,8.2,34],[8.2,39,14,39,14,48],[14,95.5],[14,98.8,12.6,100,9.8,100]],cap:[6,5,17,1.4],lab:[-14,60,28,20]},
  epaule:{s:[5.2,18],p:[[5.2,30],[5.2,39,14.6,38,14.6,51],[14.6,95.5],[14.6,98.8,13.2,100,10.4,100]],cap:[6,7,19,1.4],lab:[-10,62,20,20]},
  bordeaux:{s:[4.9,9],p:[[4.9,29],[4.9,37,14.8,35.5,14.8,47],[14.8,96],[14.8,98.8,13.4,100,11,100]],foil:30,cap:[5.4,3,10,1],lab:[-12,57,24,28]},
  bourgogne:{s:[4.9,9],p:[[4.9,24],[5.6,42,15,43,15,59],[15,96],[15,98.8,13.6,100,11,100]],foil:27,cap:[5.4,3,10,1],lab:[-12,65,24,22]},
  mousseux:{s:[4.7,11],p:[[5.2,24],[6.2,41,17.2,46,17.2,65],[17.2,94.5],[17.2,98.4,15.6,100,12.6,100]],foil:39,ball:[0,8,6.6],lab:[-12.5,69,25,17]},
  pave:{s:[5.4,39],p:[[5.4,46],[5.4,49.4,8,50,12.4,50],[16.8,50,17.8,51.6,17.8,56],[17.8,95],[17.8,98.8,16.2,100,13,100]],cap:[6.6,28,40,1.4],lab:[-12,64,24,16]},
  biseau:{s:[6.8,37],p:[[6.8,42],[13,46],[17.2,51],[17.2,94],[17.2,98.4,15.6,100,12.6,100]],cap:[9.4,20,38,1.2],lab:[-9,66,18,18]},
  rond:{s:[5.8,27],p:[[5.8,37],[5.8,45,16.4,43,16.6,56],[16.6,95],[16.6,98.8,15,100,12,100]],cap:[6.8,15,28,1.6],lab:[-16.6,62,33.2,20]},
  cannelee:{s:[4.4,24],p:[[4.4,37],[4.4,45,13.4,43,14.4,55],[11.8,96],[11.6,99,10.6,100,8.6,100]],cap:[6.6,6,25,3],lab:[-6.5,64,13,17],flut:1},
  demi:{s:[4.4,35],p:[[4.4,47],[4.4,54,13.2,53,13.2,62],[13.2,96],[13.2,98.8,12,100,9.8,100]],foil:47,cap:[4.9,29,36,1],lab:[-10,70,20,18]},
  fine:{s:[4,17],p:[[4,38],[4,46.5,10.4,46,10.4,57],[10.4,96],[10.4,98.8,9.2,100,7.2,100]],cap:[4.8,7,18,1.4],lab:[-7.4,66,14.8,18]},
  goutte:{s:[4.2,61],p:[[4.2,65],[4.2,70,10.6,69,10.6,76],[10.6,96],[10.6,98.8,9.4,100,7.4,100]],cap:[5.2,52,62,1.4],lab:[-10.6,72,21.2,24]},
  pipette:{s:[4.6,66],p:[[4.6,69],[4.6,73,10.6,72,10.6,78],[10.6,96],[10.6,98.8,9.4,100,7.4,100]],cap:[5.4,59,67,1],bulb:1,lab:[-7,81,14,12]},
  sirop:{s:[4.4,25],p:[[4.4,40],[4.4,49,12,47,12,59],[12,96],[12,98.8,10.8,100,8.6,100]],cap:[5.2,14,26,1.6],lab:[-12,66,24,18]},
  bocal:{s:[13,63],p:[[13,66],[15.4,68,15.4,69,15.4,73],[15.4,94],[15.4,98.4,14,100,11,100]],cap:[14,55,64,1.4],lab:[-8,76,16,14]},
  canette:{s:[3.8,49],p:[[3.8,56],[3.8,64,9.6,63,9.6,72],[9.6,96.4],[9.6,98.8,8.6,100,6.8,100]],cap:[4.8,44,50,.8],lab:[-9.6,76,19.2,14]},
  stubby:{s:[4.2,53],p:[[4.2,58],[4.2,65,11.4,63,11.4,71],[11.4,96],[11.4,98.8,10.2,100,8,100]],cap:[5,48,54,.8],lab:[-8,74,16,15]},
  contour:{s:[3.8,45],p:[[3.8,51],[4.4,59,9.8,60,9.8,68],[9.8,74,7.4,76,7.4,81],[7.4,86,9.6,87,9.6,92],[9.4,98.8,8.4,100,6.8,100]],cap:[4.7,40,46,.8],lab:[-9.8,65,19.6,9]},
  boite:{s:[7.6,52],p:[[9.4,56],[9.4,95.5],[8,100]],cap:[7.8,50,53,.8],lab:[-9.4,60,18.8,32]}
};
const BT_CLAIR="rgba(228,237,243,.66)";
// habits : sh forme, liq liquide, glass verre teinté, cap bouchon, lab étiquette, lab2 et mk ce qui est dessus (bande, rond, losange, diag, haut)
const BT_HABIT={};
(t=>t.trim().split("\n").forEach(l=>{ const [id,sh,liq,glass,cap,lab,lab2,mk,cap2]=l.trim().split(/\s+/), v=x=>x&&x!=="-"?x==="clair"?BT_CLAIR:x:undefined;
  BT_HABIT[id]={sh,liq:v(liq),glass:v(glass),cap:v(cap),lab:v(lab),lab2:v(lab2),mk:v(mk),cap2:v(cap2)}; }))(`
gin apothicaire clair - #1F2A37 #FFFFFF #2F6FD0 losange
old_tom apothicaire rgba(238,236,214,.72) - #8E1F1F #F1D9A0 #8E1F1F haut
gin_rose apothicaire rgba(244,160,178,.82) - #C9A24A #FFFFFF #D9486E losange
gin_0 apothicaire clair - #9AA3AD #FFFFFF #2E7D4F rond
vodka cylindre clair - #AEBBC6 #E9402F #FFFFFF bande
vodka_vanille cylindre clair - #C9A24A #F3E2B0 #8A5A2B losange
rhum_blanc longcol clair - #C8102E #FFFFFF #C8102E rond
rhum_ambre trapu #B4601B - #7A4A24 #F1D9A0 #8A4B1C bande
rhum_jam rond #A24E16 - #1F6B45 #F2C230 #1F6B45 bande
rhum_brun trapu #5A2612 - #20242C #C62828 #FFFFFF bande
rhum_agricole carree clair - #C9A24A #FFFFFF #2E7D4F losange
rhum_epice rond #B8662A - #20242C #20242C #E9BE4A losange
cachaca longcol clair - #2E7D4F #F2C230 #2E7D4F rond
tequila carafon clair - #D9B98A #FFFFFF #5E9C5A losange #5E9C5A
tequila_repo carafon #DBA94E - #D9B98A #FFF6E3 #8A5A2B losange #8A5A2B
mezcal rond clair - #C99A5B #20242C #F07C1B rond
bourbon carree #A9541A - #1B1B1F #1B1B1F #FFFFFF bande
tennessee carree #9E5218 - #20242C #20242C #E9D9A8 haut
rye carree #B9621F - #8E1F1F #FFF6E3 #8E1F1F haut
scotch epaule #C98427 - #20242C #FFF6E3 #20242C losange
islay epaule #B4661C #6E8A5C #20242C #F4EBD3 #20242C haut
irish epaule #C8842C #5C8A62 #8E1F1F #FFF6E3 #1F6B45 bande
cognac ballon #8E3B12 - #D8B25A #D8B25A #6B2A0C rond
calvados ballon #B5651D - #8E1F1F #FFF6E3 #C62828 rond
pisco flute clair - #20242C #C62828 #FFFFFF bande
kirsch flute clair - #B3122F #FFFFFF #B3122F rond
williamine flute clair - #C9A24A #FFFFFF #8FA83A rond
abricotine flute clair - #E8922E #FFFFFF #E8922E rond
pflumli flute clair - #5B2A6E #FFFFFF #5B2A6E rond
trasch flute rgba(240,226,170,.8) - #5E7F2E #FFFFFF #C62828 rond
grappa fine clair - #9AA3AD #20242C #E9BE4A losange
absinthe epaule #A9D46A - #20242C #1F6B45 #E8D27A losange
pastis longcol #E9C34A - #2F6FD0 #F2C230 #2F6FD0 bande
triple_sec pave #C1702A #E2A56B #F07C1B #FFF6E3 #C62828 rond
grand_marnier rond #C1702A - #C62828 #FFF6E3 #C62828 bande
maraschino cylindre clair #5E8A5A #C62828 #D9B56E #A97F38 bande
chartreuse longcol #9CC43E - #2E7D4F #FFF6E3 #2E7D4F haut
chartreuse_jaune longcol #E8D040 - #C9A24A #FFF6E3 #B8860B haut
benedictine ballon #C07E22 #6E8A5C #C62828 #F1D9A0 #8E1F1F bande
st_germain cannelee #F1E48C - #C9A24A #22477E #E8D27A rond
amaretto biseau #A8481A - #1F2023 #E3B959 #6B2A0C bande
kahlua rond #2B130B - #C62828 #F3B52B #C62828 bande
cassis demi #3C0B2A - #6B1B4D #FFFFFF #6B1B4D rond
creme_mure demi #2E0C30 - #20242C #E9DDF0 #3E1030 losange
framboise_liq ballon #8A1030 - #D8B25A #D8B25A #8A1030 bande
abricot epaule #E8922E - #20242C #FFFFFF #E8922E rond
cerise epaule #6A0E1A - #C62828 #FFF6E3 #C62828 haut
peche epaule #F4C79A - #F2836B #FFFFFF #F2836B rond
creme_cacao cylindre #4A2A18 - #C9A24A #FFF6E3 #4A2A18 losange
creme_menthe cylindre #2FAE5A - #20242C #FFFFFF #2E7D4F bande
falernum longcol #EDE3C0 - #2E7D4F #FFF6E3 #E07A2A haut
allspice demi #7A2F16 - #20242C #F1D9A0 #7A2F16 losange
violette demi #7C58B8 - #20242C #FFFFFF #7C58B8 losange
drambuie rond #C8862A - #20242C #FFF6E3 #8E1F1F haut
galliano fine #F2D030 - #C9A24A #FFF6E3 #C62828 bande
baileys rond #C8A078 #4A3A30 #C9A24A #E9D9A8 #5B2A14 bande
licor43 epaule #E8B030 - #C62828 #F2C230 #C62828 rond
limoncello fine #F7DF2E - #D9B98A #FFFFFF #F2C500 rond
genepi flute #C9D86A - #2E7D4F #FFFFFF #2E7D4F losange
sloe_gin apothicaire #9A1A3A - #20242C #FFFFFF #5B2A6E rond
curacao_bleu longcol #1E7AD8 - #20242C #FFFFFF #1E7AD8 rond
malibu cylindre rgba(150,176,188,.55) #FAFAF8 #20242C #F07C1B #FFFFFF rond
passoa rond #D8303A #3A2A2E #F07C1B #F07C1B #20242C losange
southern_comfort epaule #D8902A - #20242C #FFF6E3 #20242C bande
pimms epaule #9A3E1A - #C62828 #FFF6E3 #C62828 haut
eierlikor cylindre #F2D45A - #C62828 #FFFFFF #C62828 bande
frangelico ballon #C8904A #8A6A44 #5B2A14 #F1D9A0 #5B2A14 haut
campari amer #D3122E - #FFFFFF #FFFFFF #1D4E9E bande
aperol epaule #F56A1E - #1D4E9E #FFFFFF #F56A1E diag
fernet amer #2A1A10 #4E7A5C #D8B25A #FFF6E3 #1F6B45 haut
amaro rond #8A4A1E - #C9A24A #FFF6E3 #8A4A1E losange
appenzeller epaule #6A3A1A #6E8A5C #C62828 #F2C230 #20242C bande
gentiane longcol #F2D22E - #20242C #20242C #F2D22E bande
cynar amer #4A3416 #5E7A4E #C62828 #C62828 #C9DE8A losange
jagermeister carree #3A2210 #3E6A46 #20242C #E07A2A #1F3D2B losange
picon longcol #9A3A1A - #F07C1B #F07C1B #FFFFFF bande
vermouth_rouge bordeaux #7C1D18 #4E7A5C #C62828 #FFF6E3 #C62828 haut
vermouth_dry bourgogne #E6DD9C #7FB08B #1F6B45 #FFFFFF #1F6B45 haut
vermouth_blanc bordeaux #EFE7B4 #A9CFB0 #2F6FD0 #FFFFFF #2F6FD0 haut
lillet bordeaux #EFD98A - #E07A2A #FFFFFF #E07A2A rond
prosecco mousseux #C6C65A #3E7A4E #E9BE4A #FFF6E3 #3E7A4E rond
prosecco_0 mousseux #D8DA8E #8FBF9A #FFFFFF #FFFFFF #2E7D4F rond
champagne mousseux #E9D98A #2F5E45 #D9A92E #FFFFFF #D9A92E losange
vin_blanc bourgogne #E9E08A #A9CFB0 #D9C27A #FFFFFF #8FA83A bande
vin_rouge bordeaux #5A1020 #4E6A56 #5A1020 #FFF6E3 #5A1020 bande
vin_rose bourgogne #F4A8A0 - #F2C4BE #FFFFFF #E58A86 rond
porto epaule #6A1428 #4A423E #20242C #FFF6E3 #8E1F1F haut
porto_blanc epaule #F0DC98 - #C9A24A #FFFFFF #B8860B haut
sherry bordeaux #E6C766 #8FA36A #C62828 #FFF6E3 #20242C losange
sake bourgogne clair #8FB8A0 #20242C #FFFFFF #C62828 rond
cidre mousseux #E8B85A #7A8A4A #C9A24A #FFF6E3 #C62828 bande
poire mousseux #EEE0A0 #8FA86A #9AA3AD #FFFFFF #8FA83A losange
angostura goutte #5A1A0E - #F2C230 #FFFDF6 #7A2A1A bande
orange_bitters pipette #C8641C #D98B45 #20242C #FFFFFF #F07C1B rond
peychaud goutte #C8201E - #20242C #FFF6E3 #C8201E haut
sirop_sucre sirop rgba(250,250,240,.92) - #FFFFFF #FFFFFF #9AA3AD losange
sirop_miel bocal #E9A52B - #C99A5B #FFFFFF #E9A52B losange
grenadine sirop #C3102F - #C3102F #FFFFFF #C3102F rond
orgeat sirop #F3EAD6 - #C99A5B #C99A5B #FFFFFF losange
sirop_sureau sirop #E9DC8A - #8FA83A #FFFFFF #8FA83A rond
sirop_agave sirop #D9A441 - #2E7D4F #FFFFFF #2E7D4F losange
sirop_gingembre sirop #E6CF7A - #B58249 #FFFFFF #B58249 bande
sirop_framboise sirop #D0305A - #20242C #FFFFFF #D9486E losange
sirop_passion sirop #F0A020 - #5B2A6E #FFFFFF #5B2A6E rond
sirop_vanille sirop #E3C27A - #20242C #FFFFFF #B8904A rond
sirop_menthe sirop #2FAE5A - #2E7D4F #FFFFFF #2FAE5A losange
sirop_erable rond #8A4716 - #C62828 #FFF6E3 #C62828 losange
sirop_cannelle sirop #B87236 - #8A4B1C #FFFFFF #8A4B1C bande
cordial_camomille sirop #F0DC7A - #F2C230 #FFFFFF #E0B000 rond
eau_gazeuse cylindre clair - #2F6FD0 #2F6FD0 #FFFFFF rond
tonic canette clair - #F2C230 #F2C230 #FFFFFF bande
tonic_med canette clair - #8FB08B #8FB08B #FFFFFF bande
tonic_sureau canette #F0EFD8 - #D9C94A #E8E4B0 #7F8A2E bande
tonic_aromatique canette #F2C8C0 - #D9626A #D9626A #FFFFFF bande
tonic_concombre canette clair - #5E9C5A #5E9C5A #FFFFFF bande
tonic_leger canette clair - #9AA3AD #C9CDD3 #FFFFFF bande
ginger_beer stubby #E9D9A8 #B58249 #20242C #FFF6E3 #2E7D4F losange
ginger_ale canette #EBCB7A - #1F6B45 #1F6B45 #FFFFFF bande
cola contour #2A120B - #C62828 #C62828 #FFFFFF bande
rivella stubby #D9A24A #9A6A3A #C62828 #C62828 #FFFFFF bande
rivella_bleu stubby #E2C48A #9A6A3A #2F6FD0 #2F6FD0 #FFFFFF bande
soda_pamplemousse canette #F4C8B8 - #F2836B #F2836B #FFFFFF rond
biere stubby #E8B93A #8A5A2E #E9BE4A #FFF6E3 #B8860B rond
biere_blanche stubby #F2E2A0 - #2F6FD0 #FFFFFF #2F6FD0 rond
ipa stubby #D8A040 #7A4A24 #1F6B45 #1F6B45 #F2C230 losange
biere_0 stubby #E8C050 #5E8A5A #FFFFFF #FFFFFF #2E7D4F rond
limonade canette clair - #FFFFFF #FFFFFF #F2C500 rond
limonade_sicilienne canette #F4EEB0 - #F6CF1C #F6CF1C #2E7D4F losange
bitter_lemon canette #F0EAB0 - #20242C #F2E050 #20242C bande
elmer_citro canette #F2EFC0 - #2E7D4F #F2E050 #2E7D4F rond
gazosa stubby #F2F0D0 - #C62828 #FFFFFF #F2C500 losange
schorle canette #E8C878 - #C62828 #FFFFFF #C62828 rond
the_froid stubby #B9621F - #F2C230 #F2C230 #8A4B1C losange
kombucha stubby #E8A86A #8A5A2E #20242C #FFFFFF #2E7D4F bande
crodino stubby #F08A1E - #20242C #FFFFFF #F08A1E bande
sanbitter stubby #D8222A - #20242C #FFFFFF #D8222A bande
energy boite #C9CDD3 #C9CDD3 #9AA3AD #2F6FD0 #E9402F diag
jus_canne sirop #DDE0A0 - #2E7D4F #FFFFFF #8FA83A bande
creme_coco bocal #FAF7F0 - #6B4526 #6B4526 #FFFFFF rond
marmelade bocal #F07C1B - #C62828 #FFFFFF #F07C1B rond
miel bocal #E08E12 - #F2C230 #FFFFFF #E08E12 losange
saumure bocal #C9CF8A - #20242C #FFFFFF #8FA83A rond
fleur_oranger pipette clair - #20242C #FFFFFF #F58A1F rond
vanille pipette #5A3A20 - #20242C #F3E2B0 #5A3A20 bande
worcestershire goutte #3A1E12 - #F07C1B #F07C1B #20242C bande
tabasco goutte #D8303A - #C62828 #FFFFFF #C62828 losange
`);
// dégradés de matière, posés une fois dans la page
const BT_DEFS=`<svg id="btdefs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="zv"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".07" stop-color="#000" stop-opacity=".14"/><stop offset=".15" stop-color="#fff" stop-opacity=".34"/><stop offset=".22" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".04"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity=".2"/><stop offset=".95" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity=".46"/></linearGradient>
<linearGradient id="zc"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".22" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<linearGradient id="zp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
<linearGradient id="zg"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".07" stop-color="#fff" stop-opacity=".06"/><stop offset=".13" stop-color="#fff" stop-opacity=".6"/><stop offset=".2" stop-color="#fff" stop-opacity=".5"/><stop offset=".26" stop-color="#fff" stop-opacity=".03"/><stop offset=".68" stop-color="#000" stop-opacity="0"/><stop offset=".9" stop-color="#000" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<radialGradient id="zo"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity=".24"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs></svg>`;
if(document.body&&document.body.insertAdjacentHTML) document.body.insertAdjacentHTML("afterbegin",BT_DEFS);

let BT_N=0;
function btPath(sh){ const [sx,sy]=sh.s; let d=`M${-sx} ${sy}H${sx}`; const pts=[sh.s];
  for(const s of sh.p){ d+=(s.length===2?"L":"C")+s.join(" "); pts.push(s.slice(-2)); }
  const z=pts[pts.length-1]; d+=`L${-z[0]} ${z[1]}`;
  for(let i=sh.p.length-1;i>=0;i--){ const s=sh.p[i], a=pts[i]; d+=s.length===2?`L${-a[0]} ${a[1]}`:`C${-s[2]} ${s[3]} ${-s[0]} ${s[1]} ${-a[0]} ${a[1]}`; }
  return d+"Z"; }
// Une bouteille sans marque connue garde la forme de son alcool, avec une étiquette tirée de son nom : deux gins ne se confondent pas.
const BT_TEINTES=["#C62828","#1F6B45","#E07A2A","#5B2A6E","#20242C","#B8860B","#8E1F1F","#2E7D4F","#D9486E"], BT_MOTIFS=["bande","rond","losange","diag","haut"];
function btHabit(id,n){ const b=BT_HABIT[id]; if(!b||!n) return b; const m=marqueDe(n), p=m&&m.h?m:marqueProche(n,id); if(p) return Object.assign({},b,p.h);
  if(norm(n)===norm(caveType(id))) return b; let k=7; for(const c of norm(n)) k=(k*31+c.charCodeAt(0))>>>0;
  const t=BT_TEINTES[k%BT_TEINTES.length], sombre=(k>>5)%3===0; return Object.assign({},b,{cap:t,lab:sombre?t:"#FFFDF8",lab2:sombre?"#FFFDF8":t,mk:BT_MOTIFS[(k>>8)%BT_MOTIFS.length]}); }
const btHaut=sh=>sh.s[1]+(sh.foil?6:8);                                        // haut du liquide, bouteille pleine
const btY=(sh,lv)=>97.6-(97.6-btHaut(sh))*Math.max(0,Math.min(1,lv))*.94;      // haut du liquide pour un niveau de 0 à 1
function btSVG(id,lv,o){ const b=btHabit(id,o&&o.n); if(!b) return ""; const sh=BT_FORMES[b.sh], c="bt"+(++BT_N), d=btPath(sh), L=sh.lab, W=sh.p.reduce((m,q)=>Math.max(m,q[q.length-2]),0), col=sh.p[0].slice(-1)[0];
  let s=`<svg class="bt" viewBox="-22 0 44 102" aria-hidden="true"><defs><clipPath id="${c}"><path d="${d}"/></clipPath></defs><ellipse class="pied" cx="0" cy="100" rx="${W+5}" ry="2.6" fill="url(#zo)"/>`;
  s+=`<path d="${d}" fill="${b.glass||"var(--fb-verre)"}"/><g clip-path="url(#${c})"><g class="niv" style="transform:translateY(${btY(sh,lv==null?1:lv).toFixed(1)}px)"><g class="liq"><rect x="-60" y="0" width="120" height="160" fill="${b.liq}"/><rect x="-60" y="0" width="120" height="1.3" fill="#fff" opacity=".55"/></g></g><path d="${d}" fill="url(#zp)"/>`;
  if(sh.flut) s+=`<path d="M-7 40V100M-2.4 40V100M2.4 40V100M7 40V100" stroke="#fff" stroke-opacity=".3" stroke-width="1"/>`;
  if(b.sh==="biseau") s+=`<path d="M-10 48L-12 100M10 48L12 100" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/>`;
  s+=`<rect x="-22" y="97.6" width="44" height="3" fill="#fff" opacity="${b.glass?.12:.28}"/>`;
  if(sh.foil) s+=`<rect x="-20" y="0" width="40" height="${sh.foil}" fill="${b.cap}"/>`;
  if(b.lab){ s+=`<rect x="${L[0]}" y="${L[1]}" width="${L[2]}" height="${L[3]}" fill="${b.lab}"/>`;
    if(b.lab2){ const x=L[0]+L[2]/2, y=L[1]+L[3]/2, k=b.mk||"bande", f=b.lab2, q=v=>+v.toFixed(2);
      s+= k==="rond"?`<circle cx="${x}" cy="${q(y-L[3]*.08)}" r="${q(Math.min(L[2],L[3])*.24)}" fill="${f}"/><path d="M${q(x-L[2]*.2)} ${q(L[1]+L[3]*.84)}h${q(L[2]*.4)}" stroke="${f}" stroke-width=".9"/>`
        : k==="losange"?`<path d="M${x} ${q(y-L[3]*.32)}L${q(x+L[3]*.2)} ${q(y-L[3]*.05)}L${x} ${q(y+L[3]*.22)}L${q(x-L[3]*.2)} ${q(y-L[3]*.05)}Z" fill="${f}"/><path d="M${q(x-L[2]*.2)} ${q(L[1]+L[3]*.86)}h${q(L[2]*.4)}" stroke="${f}" stroke-width=".9"/>`
        : k==="diag"?`<path d="M${L[0]} ${L[1]+L[3]}L${L[0]+L[2]} ${L[1]}V${q(L[1]+L[3]*.42)}L${q(L[0]+L[2]*.45)} ${L[1]+L[3]}Z" fill="${f}"/>`
        : k==="haut"?`<rect x="${L[0]}" y="${L[1]}" width="${L[2]}" height="${q(L[3]*.36)}" fill="${f}"/><path d="M${q(x-L[2]*.26)} ${q(L[1]+L[3]*.6)}h${q(L[2]*.52)}M${q(x-L[2]*.16)} ${q(L[1]+L[3]*.78)}h${q(L[2]*.32)}" stroke="${f}" stroke-width=".9"/>`
        : `<rect x="${L[0]}" y="${q(L[1]+L[3]*.38)}" width="${L[2]}" height="${q(L[3]*.28)}" fill="${f}"/><path d="M${q(x-L[2]*.2)} ${q(L[1]+L[3]*.84)}h${q(L[2]*.4)}M${q(x-L[2]*.12)} ${q(L[1]+L[3]*.18)}h${q(L[2]*.24)}" stroke="${f}" stroke-width=".9"/>`; } }
  if(col<62) s+=`<rect x="${-sh.s[0]}" y="0" width="${2*sh.s[0]}" height="${col+4}" fill="url(#zv)" opacity=".85"/>`;
  s+=`<path d="${d}" fill="url(#zv)"/></g><path class="bord" d="${d}"/>`;
  if(sh.ball){ const a=`cx="${sh.ball[0]}" cy="${sh.ball[1]}" r="${sh.ball[2]}"`; s+=`<circle ${a} fill="${b.cap2||b.cap}"/><circle ${a} fill="url(#zc)"/>`; }
  if(sh.cap){ const [w,y0,y1,r]=sh.cap, a=`x="${-w}" y="${y0}" width="${2*w}" height="${y1-y0}" rx="${r}"`; s+=`<rect ${a} fill="${b.cap}"/><rect ${a} fill="url(#zc)"/>`; }
  if(sh.bulb){ const a="M-3.4 60V52Q-3.4 46.5 0 46.5Q3.4 46.5 3.4 52V60Z"; s+=`<path d="${a}" fill="#1c1c1e"/><path d="${a}" fill="url(#zc)"/>`; }
  return s+"</svg>"; }
// silhouette : bouteille vide ou pas encore achetée
function omSVG(id){ const b=BT_HABIT[id], sh=b&&BT_FORMES[b.sh]; if(!sh) return `<svg class="om" viewBox="-22 0 44 102" aria-hidden="true"><circle cx="0" cy="85" r="15"/></svg>`; const c=sh.cap;
  return `<svg class="om" viewBox="-22 0 44 102" aria-hidden="true"><path d="${btPath(sh)}"/>${c?`<rect x="${-c[0]}" y="${c[1]}" width="${2*c[0]}" height="${c[2]-c[1]}" rx="${c[3]}"/>`:""}${sh.ball?`<circle cx="${sh.ball[0]}" cy="${sh.ball[1]}" r="${sh.ball[2]}"/>`:""}</svg>`; }

// ---------- les verres : même principe, pied à y=88 ; couleur, glace et garniture viennent de la recette ----------
const GV_FORMES={
  coupe:{s:[22,24],p:[[22,39,13,49,1.7,50]],y:28,tige:1}, martini:{s:[24,22],p:[[1.7,51]],y:28,tige:1}, nick:{s:[14.5,20],p:[[17,41,11,51,1.7,52]],y:27,tige:1},
  vin:{s:[15,12],p:[[23.5,34,18,53,1.7,54]],y:25,tige:1}, flute:{s:[7.6,10],p:[[10,34,9,53,1.7,55]],y:18,tige:1},
  rocks:{s:[18.5,42],p:[[17.2,85],[17,88,16,88,13.5,88]],y:50,fond:84}, highball:{s:[14,14],p:[[12.4,85],[12.2,88,11.4,88,9,88]],y:23,fond:84.5}, shot:{s:[10,54],p:[[8,85],[7.8,88,7.2,88,6,88]],y:60,fond:83},
  mug:{s:[16.5,42],p:[[17.6,62],[16.4,84],[16,88,14.4,88,12,88]],y:46,metal:"#CC7B3E",anse:1}, julep:{s:[15.5,38],p:[[12,85],[11.6,88,10.6,88,8,88]],y:42,metal:"#D3DDE6"}, tiki:{s:[14,18],p:[[15.5,48],[12,85],[11.6,88,10.6,88,8,88]],y:22,metal:"#3F8F72",tiki:1},
  hurricane:{s:[13,10],p:[[9.5,28,18,40,14,54],[12,66,2,68,2,74]],y:19,tige:2}, tasse:{s:[16,52],p:[[16,68],[16,86,9,88,0,88]],y:57,anse:1}
};
const GV_AGR={orange:["#F58A1F","#FFC476"],citronvert:["#5FA83A","#CDE79A"],citron:["#F6CF1C","#FFF0A0"],pamplemousse:["#F2836B","#FFC4B4"],concombre:["#4E9A4E","#DDF0C8"],ananas:["#E0A020","#F9DC6A"],pomme:["#C62828","#FBF3DC"],peche:["#F2836B","#FBD3A0"]};
const gvAgr=t=>/concombre/.test(t)?"concombre":/citron vert/.test(t)?"citronvert":/pamplemousse/.test(t)?"pamplemousse":/orange/.test(t)?"orange":/ananas/.test(t)?"ananas":/pomme/.test(t)?"pomme":/p[êe]che/.test(t)?"peche":"citron";
function gvRoue(x,y,r,k){ const [a,b]=GV_AGR[k]; let s=`<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${x}" cy="${y}" r="${+(r*.78).toFixed(1)}" fill="${b}"/>`;
  if(k!=="concombre"&&k!=="pomme"&&k!=="peche") for(let i=0;i<4;i++){ const t=i*Math.PI/4+.3, c=Math.cos(t)*r*.72, d=Math.sin(t)*r*.72; s+=`<path d="M${(x-c).toFixed(1)} ${(y-d).toFixed(1)}L${(x+c).toFixed(1)} ${(y+d).toFixed(1)}" stroke="${a}" stroke-width="1"/>`; } return s; }
const gvFeuille=(x,y,l,a,c)=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q${+(-l*.42).toFixed(1)} ${+(-l*.5).toFixed(1)} 0 ${-l}Q${+(l*.42).toFixed(1)} ${+(-l*.5).toFixed(1)} 0 0Z" fill="${c}"/>`;
function gvGarni(txt,rx,ry,y){ const t=(txt||"").toLowerCase(); let s="", dessus=""; if(!t||t==="aucune") return ["",""];
  if(/bord|sel\b/.test(t)&&/sel|sucr/.test(t)) s+=`<path d="M${-rx} ${ry}H${rx}" stroke="#fff" stroke-width="3.2" stroke-dasharray="1.6 1.2"/>`;
  if(/caf/.test(t)) dessus+=`<g fill="#2A130B"><ellipse cx="-5" cy="${y-.4}" rx="2.8" ry="1.5"/><ellipse cx="0" cy="${y-1.6}" rx="2.8" ry="1.5"/><ellipse cx="5" cy="${y-.4}" rx="2.8" ry="1.5"/></g>`;
  if(/menthe/.test(t)) s=gvFeuille(-3,ry+4,17,-24,"#3E9A4F")+gvFeuille(4,ry+4,17,26,"#3E9A4F")+gvFeuille(0,ry+5,20,2,"#57B765")+s;
  if(/basilic/.test(t)) s+=gvFeuille(rx-6,ry+6,21,24,"#4BA64E")+gvFeuille(rx-9,ry+6,16,-14,"#6DC06A");
  if(/rondelle|roue|ruban|tranche/.test(t)) s+=gvRoue(rx-1,ry-1,8.2,gvAgr(t.replace(/.*?(rondelle|roue|ruban|tranche)/,"$1")));
  else if(/quartier|demi-citron|^citron vert/.test(t)){ const [a,b]=GV_AGR[gvAgr(t)]; s+=`<g transform="translate(${rx-1} ${ry+1}) rotate(-32)"><path d="M-8.5 0A8.5 8.5 0 0 0 8.5 0Z" fill="${a}"/><path d="M-6.6 .2A6.6 6.6 0 0 0 6.6 .2Z" fill="${b}"/><path d="M0 0V6.4M0 0L-4.4 4.8M0 0L4.4 4.8" stroke="${a}" stroke-width=".9"/></g>`; }
  else if(/zeste/.test(t)){ const a=GV_AGR[gvAgr(t)][0]; s+=`<path d="M${rx-9} ${ry+5}C${rx-3} ${ry-9} ${rx+3} ${ry-9} ${rx+1} ${ry+1}C${rx-1} ${ry+9} ${rx+9} ${ry+10} ${rx+8} ${ry+1}" fill="none" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/>`; }
  if(/paille/.test(t)) s=`<path d="M${+(rx*.1).toFixed(1)} ${ry+34}L${+(rx*.72).toFixed(1)} ${ry-15}" stroke="#D8303A" stroke-width="2.6" stroke-linecap="round"/>`+s;
  if(/cerise/.test(t)){ const x=+(-rx*.3).toFixed(1); s+=`<path d="M${x} ${ry-1}Q${x+5} ${ry-9} ${x+9} ${ry-10}" fill="none" stroke="#6B2A1A" stroke-width="1.2"/><circle cx="${x}" cy="${ry+2}" r="4.4" fill="#C3102F"/><circle cx="${x-1.4}" cy="${ry+.6}" r="1.2" fill="#fff" opacity=".7"/>`; }
  if(/olive|oignon/.test(t)&&!/zeste/.test(t)) s+=`<path d="M${-rx*.5} ${ry-6}L${rx*.45} ${ry+14}" stroke="#C99A5B" stroke-width="1.3"/><circle class="bord" cx="0" cy="${ry+4.6}" r="4.2" style="fill:${/olive/.test(t)?"#8FA83A":"#F7F3E6"}"/>`;
  if(/framboise|mûre|fraise/.test(t)){ const c=/mûre/.test(t)?"#3E1030":"#D0305A"; s+=`<circle cx="${rx-7}" cy="${ry-1}" r="4.4" fill="${c}"/><circle cx="${rx-8.4}" cy="${ry-2.4}" r="1.2" fill="#fff" opacity=".5"/>`; }
  if(/cannelle/.test(t)) s+=`<path d="M${rx-12} ${ry+16}L${rx-2} ${ry-12}" stroke="#8A4B1C" stroke-width="3.4" stroke-linecap="round"/>`;
  if(/muscade/.test(t)) dessus+=`<g fill="#8A5A2B"><circle cx="-5" cy="${y-1}" r="1"/><circle cx="1" cy="${y-1.6}" r="1"/><circle cx="6" cy="${y-1}" r="1"/></g>`;
  if(/fleur/.test(t)) dessus+=`<g fill="#fff">${[0,72,144,216,288].map(a=>`<circle cx="${(Math.cos(a*Math.PI/180)*2.6).toFixed(1)}" cy="${(y-2+Math.sin(a*Math.PI/180)*2.2).toFixed(1)}" r="1.9"/>`).join("")}<circle cx="0" cy="${y-2}" r="1.4" fill="#F6CF1C"/></g>`;
  return [s,dessus]; }
// La surface de la boisson pour une part k de la contenance (0 à 1) : on cumule le volume du verre depuis le fond, car un verre
// conique monte vite au début et lentement à la fin.
const GV_HAUT={}, GV_RAYON=new Map(), gvBas=v=>v.tige===1?51:v.tige===2?70:v.fond||88;
// la demi-largeur du verre à une hauteur donnée
function gvRayon(v){ if(GV_RAYON.has(v)) return GV_RAYON.get(v); let [x,y]=v.s; const P=[[y,x]]; v.p.forEach(q=>{ const n=q.length, [x1,y1,x2,y2]=n>2?q:[x,y,q[0],q[1]], X=q[n-2], Y=q[n-1]; for(let i=1;i<25;i++){ const t=i/24, u=1-t, m=(a,b,c,e)=>u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*e; P.push([m(y,y1,y2,Y),m(x,x1,x2,X)]); } x=X; y=Y; });
  const f=h=>{ let m=0; for(let i=1;i<P.length;i++){ const [a,p]=P[i-1], [b,q]=P[i]; if((a-h)*(b-h)<=0&&a!==b) m=Math.max(m,p+(q-p)*(h-a)/(b-a)); } return m; }; GV_RAYON.set(v,f); return f; }
function gvHaut(g,k){ if(!GV_FORMES[g]) g="rocks"; const v=GV_FORMES[g], bas=gvBas(v); let T=GV_HAUT[g];
  if(!T){ const rayon=gvRayon(v);
    T=GV_HAUT[g]=[[0,bas]]; let V=0; for(let h=bas;h>v.y;){ const e=Math.min(.5,h-v.y); V+=rayon(h-e/2)**2*e; h-=e; T.push([V,h]); } T.forEach(t=>{ t[0]/=V; }); }
  if(!(k<1)) return v.y; let i=1; while(i<T.length-1&&T[i][0]<k) i++; const [a,p]=T[i-1], [b,q]=T[i]; return p+(q-p)*Math.max(0,(k-a)/(b-a||1)); }
// de combien descendent la boisson et la glace (qui flotte, puis repose au fond)
const GV_GLACE={cubes:25,big:23,pilee:16}, gvDecal=(r,k)=>{ const v=GV_FORMES[r.g]||GV_FORMES.rocks, d=gvHaut(r.g,k)-v.y; return [d,Math.max(0,Math.min(d,gvBas(v)-v.y-(GV_GLACE[r.ice]||0)))].map(x=>+x.toFixed(1)); };
// change le niveau et la couleur d'un verre déjà dessiné : le liquide glisse de l'un à l'autre
function gvNiv(s,r,k){ const [a,b]=gvDecal(r,k); s.querySelectorAll(".niv").forEach(n=>{ n.style.transform=`translateY(${n.classList.contains("gla")?b:a}px)`; }); const l=s.querySelector(".liq rect"); if(l) l.setAttribute("fill",r.col); }
// la glace : des cubes, un gros bloc (une sphère dans un verre à pied, où un bloc toucherait les parois), ou de la pilée jusqu'en bas
function gvGlace(r,v,bas){ const y=v.y, i=r.ice; if(!i||i==="none") return ""; let g;
  if(i==="big") g=v.tige===1?`<circle cx="0" cy="${y+9.4}" r="7.4" fill="#fff" fill-opacity=".32" stroke="#fff" stroke-opacity=".8" stroke-width="1.1"/>`:`<rect x="-10" y="${y+3}" width="20" height="20" rx="3" transform="rotate(-6 0 ${y+12})" fill="#fff" fill-opacity=".32" stroke="#fff" stroke-opacity=".8" stroke-width="1.1"/>`;
  else if(i==="pilee"){ const n=Math.floor((bas-y-3)/5.4), large=gvRayon(v); g=[...Array(n)].flatMap((_,k)=>(k%2?[-6,1.5,8]:[-9,-2,5]).map((x,j)=>[x,y+k*5.4+[2.6,.4,3][j]])).filter(([x,Y])=>Math.abs(x)<large(Y)-2.5).map(([x,Y])=>`<path d="M${x-3} ${+Y.toFixed(1)}l4 -3l4 3l-2 4l-5 .6z" fill="#fff" fill-opacity=".5"/>`).join(""); }
  else g=[[-8,3,-9],[2,6,11],[-5,15,6]].filter(k=>y+k[1]+8<bas).map(k=>`<rect x="${k[0]}" y="${y+k[1]}" width="10" height="10" rx="2.2" transform="rotate(${k[2]} ${k[0]+5} ${y+k[1]+5})" fill="#fff" fill-opacity=".34" stroke="#fff" stroke-opacity=".75" stroke-width="1"/>`).join("");
  return `<g class="gl">${g}</g>`; }
// la couleur de la boisson ; sous une couche, celle du seul ingrédient qui reste (le café du B-52, le tonic sous l'espresso)
function gvCol(r){ const I=(r.ing||[]).filter(i=>ING[i.id]&&i.r!=="rinse"), f=I.filter(i=>i.r==="float"&&i.id!=="creme"&&ING[i.id].cat!=="bitters"), R=I.filter(i=>i.r!=="float"); return f.length&&R.length===1?colOf(R[0].id):r.col; }
// ce qui flotte et ce qui coule, en bandes [y, hauteur, couleur] : la crème ou la mousse du blanc d'œuf dessus, le vin, le rhum ou le bitter à la surface, les sirops et liqueurs très sucrés au fond
function gvCouches(r,v,bas){ const I=(r.ing||[]).filter(i=>ING[i.id]&&i.r!=="rinse"), T=I.reduce((a,i)=>a+mlOf(i),0)||1, H=bas-v.y, out=[], creme=I.some(i=>i.id==="creme"&&i.r==="float"), mousse=r.m!=="build"&&I.some(i=>i.id==="blanc_oeuf"||i.id==="oeuf"); let haut=v.y, fond=bas;
  const pose=(h,c)=>{ out.push([haut,h,c]); haut+=h; }; if(creme) pose(7,"#FBF6EC"); else if(mousse) pose(4.6,"#FBF6EC");
  I.filter(i=>i.r==="float"&&i.id!=="creme").reverse().forEach(i=>{ const amer=ING[i.id].cat==="bitters", h=amer?5:Math.max(5,H*mlOf(i)/T), c=colOf(i.id); if(amer&&mousse) out.push([v.y+1.6,0,c]); else if(ING[i.id].sug>=40){ fond-=h; out.push([fond,h+20,c]); } else pose(h,c); });
  return out.map(([y,h,c])=>h?`<rect x="-60" y="${+y.toFixed(1)}" width="120" height="${+h.toFixed(1)}" fill="${c}"/>`:[-6,0,6].map(x=>`<circle cx="${x}" cy="${y}" r="1.3" fill="${c}"/>`).join("")).join(""); }   // trois gouttes de bitter sur la mousse
// o.pour : la boisson monte dans le verre ; o.vide : le verre seul ; o.niv : rempli à cette part de sa contenance
function gvSVG(r,o){ o=o||{}; const v=GV_FORMES[r.g]||GV_FORMES.rocks, c="gv"+(++BT_N), d=btPath(v), rx=v.s[0], ry=v.s[1], bas=gvBas(v), w=v.tige===2?2:1.7, menthe=/menthe/i.test(r.gar||"");
  const niv=o.niv==null?null:gvDecal(r,o.niv), suit=(h,k)=>niv&&h?`<g class="niv${k?" gla":""}" style="transform:translateY(${niv[k]}px)">${h}</g>`:h;
  const pied=v.tige?`<path d="M${-w} ${bas-1}V80Q-3 84 -13 85.4V88H13V85.4Q3 84 ${w} 80V${bas-1}Z"/>`:"", [gar,dessus]=gvGarni(r.gar,rx,ry,v.metal?ry:v.y);
  let s=`<svg class="gv${o.pour?" pour":""}" viewBox="-32 0 64 90" aria-hidden="true"><defs><clipPath id="${c}"><path d="${d}"/></clipPath></defs><ellipse class="pied" cx="0" cy="88" rx="${(v.tige?15:v.p[v.p.length-1].slice(-2)[0])+4}" ry="2.4" fill="url(#zo)"/>`;
  if(menthe) s+=gar;
  if(v.anse) s+=`<path d="M${rx-1} ${ry+8}Q${rx+12} ${ry+8} ${rx+12} ${(ry+88)/2+2}Q${rx+12} 80 ${rx-1.5} 80" fill="none" stroke="${v.metal||"var(--fb-bord)"}" stroke-width="${v.metal?4:3}"/>`;
  if(v.metal){ if(r.ice!=="none") s+=`<g fill="#EFF8FD" stroke="#C4DCEA" stroke-width=".8"><rect x="-12" y="${ry-6}" width="10" height="10" rx="2" transform="rotate(-10 -7 ${ry})"/><rect x="0" y="${ry-7}" width="10" height="10" rx="2" transform="rotate(12 5 ${ry})"/></g>`;
    s+=`<path d="${d}" fill="${v.metal}"/><g clip-path="url(#${c})"><path d="${d}" fill="url(#zc)"/>${v.tiki?`<path d="M-8 40h6v5h-6zM3 40h6v5H3zM-7 58h14v3H-7zM-7 64h14v3H-7z" fill="#1D5A45"/>`:""}</g>`; }
  else { s+=`<path d="${d}" fill="var(--fb-verre)"/>${pied?`<g fill="var(--fb-verre)">${pied}</g><g fill="url(#zc)" opacity=".55">${pied}</g><g class="bord">${pied}</g>`:""}<g clip-path="url(#${c})">${o.vide?"":`<g class="tiltfix"><g class="liq">${suit(`<rect x="-60" y="${v.y}" width="120" height="120" fill="${gvCol(r)}"/>${gvCouches(r,v,bas)}<rect x="-60" y="${v.y}" width="120" height="1.2" fill="#fff" opacity=".6"/><rect x="-60" y="${v.y}" width="120" height="${bas-v.y}" fill="url(#zp)"/>`,0)}</g></g>`}`;
    s+=suit(gvGlace(r,v,bas),1); if(v.fond) s+=`<rect x="-30" y="${v.fond}" width="60" height="6" fill="#fff" opacity=".55"/>`;
    s+=`<path d="${d}" fill="url(#zg)"/></g><path class="bord" d="${d}"/>`; }
  s+=suit(dessus,0); if(!menthe) s+=gar; return s+"</svg>"; }

// les outils du Labo, dans le même cadre qu'un verre
const OU_SHAKER=`<svg class="gv" viewBox="-32 0 64 90" aria-hidden="true"><ellipse class="pied" cx="0" cy="88" rx="16" ry="2.4" fill="url(#zo)"/><path d="M-15 36H15L11.4 85Q11.2 88 8.4 88H-8.4Q-11.2 88 -11.4 85Z" fill="#C6D0D8"/><path d="M-15 36L-13.4 22Q-11 12 0 12Q11 12 13.4 22L15 36Z" fill="#DBE3E9"/><path d="M-6.4 13V5.4Q-6.4 3 -4 3H4Q6.4 3 6.4 5.4V13Z" fill="#C6D0D8"/><path d="M-15 36L-13.4 22Q-11 12 -6.4 12.8V5.4Q-6.4 3 -4 3H4Q6.4 3 6.4 5.4V12.8Q11 12 13.4 22L15 36L11.4 85Q11.2 88 8.4 88H-8.4Q-11.2 88 -11.4 85Z" fill="url(#zc)"/><path d="M-15 36H15" stroke="#000" stroke-opacity=".28" stroke-width="1.2"/></svg>`;
const ouMelange=col=>`<svg class="gv" viewBox="-32 0 64 90" aria-hidden="true"><defs><clipPath id="ouc"><path d="M-17 24H17V83Q17 88 12 88H-12Q-17 88 -17 83Z"/></clipPath></defs><ellipse class="pied" cx="0" cy="88" rx="20" ry="2.4" fill="url(#zo)"/><path d="M-17 24H17V83Q17 88 12 88H-12Q-17 88 -17 83Z" fill="var(--fb-verre)"/><g clip-path="url(#ouc)"><rect x="-20" y="46" width="40" height="38" fill="${col}"/><rect x="-20" y="46" width="40" height="1.2" fill="#fff" opacity=".6"/>${[[-13,48,-8],[2,50,10],[-6,62,14],[6,66,-6]].map(([x,y,a])=>`<rect x="${x}" y="${y}" width="10" height="10" rx="2.2" transform="rotate(${a} ${x+5} ${y+5})" fill="#fff" fill-opacity=".34" stroke="#fff" stroke-opacity=".75" stroke-width="1"/>`).join("")}<path d="M-17 24H17V88H-17Z" fill="url(#zg)"/></g><path class="bord" d="M-17 24H17V83Q17 88 12 88H-12Q-17 88 -17 83Z"/></svg>`;
const OU_CUILLERE=`<svg class="gv" viewBox="-32 0 64 90" aria-hidden="true"><path d="M0 4V70" stroke="#C6D0D8" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="4.6" r="3" fill="#DBE3E9"/><ellipse cx="0" cy="75" rx="3.6" ry="6" fill="#DBE3E9"/></svg>`;
const OU_GLACON=`<svg class="fr" viewBox="-22 0 44 102" aria-hidden="true"><ellipse cx="0" cy="100" rx="19" ry="2.4" fill="url(#zo)"/><rect x="-15" y="69" width="30" height="30" rx="5" fill="#DDF0FA"/><path d="M-15 74Q-15 69 -10 69H10Q15 69 15 74L8 78H-8Z" fill="#fff" opacity=".8"/><path d="M15 74V94Q15 99 10 99L8 78Z" fill="#7FB4CF" opacity=".35"/><rect class="bord" x="-15" y="69" width="30" height="30" rx="5"/></svg>`;

// ---------- fruits, frais et épicerie : même cadre que les bouteilles ----------
const FR_BRIQUE=(c,b,deco)=>`<path d="M-12 62L-8 50H8L12 62V100H-12Z" fill="${c}"/><rect x="-8.4" y="45" width="16.8" height="6" fill="${c}"/><path d="M-12 62H12" stroke="#000" stroke-opacity=".18" stroke-width="1"/><rect x="-12" y="72" width="24" height="19" fill="${b}"/>${deco}<path d="M4 45H8.4V50L12 62V100H4Z" fill="#000" opacity=".12"/>`;
const FR_OMBRE=d=>`<path d="${d}" fill="#000" opacity=".13"/>`, FR_REFLET=d=>`<path d="${d}" stroke="#fff" stroke-opacity=".75" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
const FR_TASSE=(c,dedans)=>`<ellipse cx="0" cy="97.6" rx="17" ry="2.4" fill="${c}"/><path d="M-11 76H11V84Q11 96 0 96Q-11 96 -11 84Z" fill="${c}"/><path d="M11 79Q18 79 17 85Q16 89 9.4 89" fill="none" stroke="${c}" stroke-width="2.8"/><path d="M3 76H11V84Q11 96 0 96Q8 90 3 76Z" fill="#000" opacity=".12"/><rect x="-11" y="76" width="22" height="3.4" fill="${dedans}"/><path class="bord" d="M-11 76H11V84Q11 96 0 96Q-11 96 -11 84Z"/>`;
const FR_DESSIN={
  citron:()=>`<ellipse cx="0" cy="88" rx="14" ry="11.4" fill="#F6CF1C"/><path d="M13 85Q18 85 18.4 88.4Q17 91.6 12.6 91Z" fill="#F6CF1C"/>${FR_OMBRE("M4 77.4Q17 80 13.4 92Q10 99 1 99.4Q12 92 4 77.4Z")}${FR_REFLET("M-9 84Q-6 80 -2 79.6")}`,
  citron_vert:()=>`<circle cx="-4" cy="89" r="11" fill="#5FA83A"/>${FR_OMBRE("M0 78.8Q8 84 6.6 91Q4 99 -4 100Q6 92 0 78.8Z")}${FR_REFLET("M-11 86Q-9 82.4 -5.4 81.6")}${gvRoue(9,91.4,8.6,"citronvert")}`,
  orange:()=>`<circle cx="-3" cy="86" r="14" fill="#F58A1F"/>${FR_OMBRE("M3 73.4Q12 80 11 88Q8 99 -2 100Q9 90 3 73.4Z")}${FR_REFLET("M-12 82Q-10 77 -5 75.6")}${gvRoue(10.6,90,10,"orange")}`,
  pamplemousse:()=>`<circle cx="-3" cy="85" r="15" fill="#F5A25A"/>${FR_OMBRE("M4 71.6Q13 79 12 87Q8 99 -2 100Q10 90 4 71.6Z")}${gvRoue(10,89,11,"pamplemousse")}`,
  ananas:()=>`<path d="M0 60Q-3 50 -10 46Q-6 54 -6 62M0 60Q3 50 10 46Q6 54 6 62M0 62Q-3 48 0 40Q3 48 0 62" fill="#3E9A4F" stroke="#2F7D3D" stroke-width="1"/><ellipse cx="0" cy="81" rx="12.6" ry="19" fill="#E9A92B"/><g stroke="#B57414" stroke-width="1" fill="none"><path d="M-11 72L9 96M-7 65L12 88M-12 82L2 99M11 72L-9 96M7 65L-12 88M12 82L-2 99"/></g>${FR_OMBRE("M5 63.6Q13 72 12.6 82Q11 97 0 100Q10 86 5 63.6Z")}`,
  pomme:()=>`<path d="M0 72Q8 66 14 73Q19 82 12 94Q7 101 0 97.6Q-7 101 -12 94Q-19 82 -14 73Q-8 66 0 72Z" fill="#C62F2F"/><path d="M0 73Q0 66 4 61" stroke="#6B3A1A" stroke-width="2" fill="none" stroke-linecap="round"/>${gvFeuille(2,67,12,62,"#4BA64E")}${FR_OMBRE("M8 69.6Q18 74 14.6 88Q10 100 2 98.4Q14 88 8 69.6Z")}${FR_REFLET("M-11 80Q-11 76 -7.6 74.4")}`,
  tomate:()=>`<ellipse cx="0" cy="86" rx="15.4" ry="13.6" fill="#D93A2B"/><path d="M0 74L-7 71.6L-3 76L-6 80L0 77L6 80L3 76L7 71.6Z" fill="#3E9A4F"/><path d="M0 74V68" stroke="#2F7D3D" stroke-width="2" stroke-linecap="round"/>${FR_OMBRE("M8 74.4Q17 80 15 88Q11 99 1 99.6Q14 90 8 74.4Z")}${FR_REFLET("M-11 84Q-10 80 -7 78.4")}`,
  mangue:()=>`<path d="M-13 84Q-12 70 2 70Q15 71 14 84Q12 99 -2 99.4Q-13 98 -13 84Z" fill="#F0A030"/><path d="M-1 70Q15 69 14 84Q13 92 8 96Q12 80 -1 70Z" fill="#D9486E" opacity=".75"/><path d="M1 70Q1 66 4 64" stroke="#6B3A1A" stroke-width="1.8" fill="none" stroke-linecap="round"/>${FR_REFLET("M-9 82Q-8 77 -4 75.4")}`,
  peche_puree:()=>`<circle cx="0" cy="86" r="14" fill="#F6AE78"/><path d="M0 72Q14 73 14 86Q13 98 2 100Q10 88 0 72Z" fill="#E8604C" opacity=".7"/><path d="M0 72Q-5 84 0 99" stroke="#C9603C" stroke-width="1.2" fill="none"/>${gvFeuille(1,72,14,58,"#4BA64E")}${FR_REFLET("M-10 83Q-8.6 78 -5 76.4")}`,
  fraise_puree:()=>`<path d="M0 100Q-14 90 -14 78Q-13 70 0 72Q13 70 14 78Q14 90 0 100Z" fill="#DA2F45"/><path d="M0 73L-9 69L-5 75L-9 78L0 76L9 78L5 75L9 69Z" fill="#3E9A4F"/><g fill="#FBE08A"><circle cx="-6" cy="82" r=".9"/><circle cx="0" cy="84" r=".9"/><circle cx="6" cy="82" r=".9"/><circle cx="-3" cy="90" r=".9"/><circle cx="3" cy="90" r=".9"/></g>${FR_OMBRE("M9 71.4Q14 73 14 79Q13 91 1 99.6Q11 86 9 71.4Z")}`,
  passion_puree:()=>`<circle cx="-4" cy="87" r="13" fill="#5B2A4E"/>${FR_REFLET("M-12 83Q-10.6 78 -7 76.4")}<circle cx="8" cy="89" r="11" fill="#7A3A66"/><circle cx="8" cy="89" r="8.8" fill="#FBF0D8"/><circle cx="8" cy="89" r="7" fill="#F2A81E"/><g fill="#2A1410"><ellipse cx="5" cy="87" rx="1.1" ry="1.7"/><ellipse cx="9" cy="86" rx="1.1" ry="1.7"/><ellipse cx="11" cy="90" rx="1.1" ry="1.7"/><ellipse cx="7" cy="92" rx="1.1" ry="1.7"/></g>`,
  canneberge:()=>FR_BRIQUE("#C31C4B","#FFFFFF",`<circle cx="-3" cy="82" r="4.2" fill="#C31C4B"/><circle cx="4" cy="86" r="4.2" fill="#8F1236"/>`),
  menthe:()=>`<path d="M-9 80H9L7.4 98Q7 100 5 100H-5Q-7 100 -7.4 98Z" fill="var(--fb-verre)" class="bord"/><path d="M-8.4 87H8.4L7.4 98Q7 100 5 100H-5Q-7 100 -7.4 98Z" fill="rgba(210,224,232,.6)"/><path d="M0 98Q-1 84 0 62M1 96Q5 82 9 68M-1 96Q-5 82 -9 69" stroke="#3E8A45" stroke-width="1.6" fill="none"/>${gvFeuille(0,64,17,0,"#57B765")}${gvFeuille(-1,74,15,-62,"#3E9A4F")}${gvFeuille(1,74,15,62,"#3E9A4F")}${gvFeuille(9,70,14,28,"#57B765")}${gvFeuille(-9,71,14,-28,"#57B765")}${gvFeuille(9,78,11,82,"#3E9A4F")}${gvFeuille(-9,79,11,-82,"#3E9A4F")}`,
  basilic:()=>`${gvFeuille(0,99,30,-34,"#3E9A4F")}${gvFeuille(1,99,30,34,"#3E9A4F")}${gvFeuille(0,99,38,0,"#5DB862")}<path d="M0 98V68" stroke="#2F7D3D" stroke-width="1.2"/>`,
  concombre:()=>`<rect x="-15" y="66" width="13" height="34" rx="6.4" fill="#3F8B45"/><rect x="-7" y="66" width="5" height="34" fill="#000" opacity=".13"/>${gvRoue(7,90,10,"concombre")}`,
  espresso:()=>FR_TASSE("#1F6B45","#3A1A0E")+`<path class="fum" d="M-3 71Q-6 67 -3 63M3 71Q0 67 3 63"/>`,
  cafe:()=>FR_TASSE("#C62828","#3A1A0E")+`<path class="fum" d="M-3 71Q-6 67 -3 63M3 71Q0 67 3 63"/>`,
  chocolat_chaud:()=>FR_TASSE("#F2C230","#6B3A20")+`<path d="M-9 76Q-6 70 0 74Q6 69 9 76Z" fill="#fff"/><path class="bord" d="M-9 76Q-6 70 0 74Q6 69 9 76Z"/>`,
  sucre:()=>`<rect class="bord" style="fill:#fff" x="-14" y="86" width="14" height="14" rx="1.6"/><rect class="bord" style="fill:#fff" x="1" y="86" width="14" height="14" rx="1.6"/><rect class="bord" style="fill:#fff" x="-6" y="71" width="14" height="14" rx="1.6"/><path d="M-4 86H0V100H-4zM11 86H15V100H11zM4 71H8V85H4z" fill="#000" opacity=".13"/>`,
  sucre_vanille:()=>`<path d="M-12 66Q0 62 12 66V98Q0 101 -12 98Z" fill="#F3E2B0"/><path d="M-12 66Q0 62 12 66V72H-12Z" fill="#8A5A2B"/><path d="M-5 94Q-3 84 5 78" stroke="#4A2A14" stroke-width="2.2" fill="none" stroke-linecap="round"/>${FR_OMBRE("M5 64.4L12 66V98L5 99.4Z")}`,
  sel:()=>`<path d="M-9 72H9L11 97Q11 100 8 100H-8Q-11 100 -11 97Z" fill="var(--fb-verre)" class="bord"/><path d="M-10 82H10L11 97Q11 100 8 100H-8Q-11 100 -11 97Z" fill="#fff"/><path d="M-9 72Q-9 62 0 62Q9 62 9 72Z" fill="#9AA3AD"/><g fill="#3A3A3E"><circle cx="-3" cy="67" r=".9"/><circle cx="0" cy="65.4" r=".9"/><circle cx="3" cy="67" r=".9"/></g><path class="bord" d="M-10 82H10L11 97Q11 100 8 100H-8Q-11 100 -11 97Z"/>`,
  oeuf:()=>`<path class="bord" style="fill:#FFF3E2" d="M0 72Q12 76 12 89Q12 100 0 100Q-12 100 -12 89Q-12 76 0 72Z"/>${FR_OMBRE("M4 73.6Q12 78 12 89Q12 100 0 100Q9 92 4 73.6Z")}`,
  jaune_oeuf:()=>`<ellipse class="bord" style="fill:#fff" cx="0" cy="92" rx="17" ry="7.6"/><circle cx="0" cy="88.6" r="7.4" fill="#F2B01E"/>${FR_REFLET("M-4 87Q-3 84.4 0 84")}`,
  creme:()=>`<g class="cre">${FR_BRIQUE("#FFFFFF","#E9B949",`<path d="M-6 80Q0 74 6 80Q3 88 0 88Q-3 88 -6 80Z" fill="#fff"/>`)}<path class="bord" d="M-12 62L-8 50H8L12 62V100H-12Z"/></g>`,
  lait:()=>`${FR_BRIQUE("#FFFFFF","#3E8FA8",`<circle cx="0" cy="81.4" r="5" fill="#fff"/>`)}<path class="bord" d="M-12 62L-8 50H8L12 62V100H-12Z"/>`,
  eau:()=>`<path d="M-9 66H9L7.6 97Q7.4 100 5 100H-5Q-7.4 100 -7.6 97Z" fill="var(--fb-verre)" class="bord"/><path d="M-8.6 75H8.6L7.6 97Q7.4 100 5 100H-5Q-7.4 100 -7.6 97Z" fill="rgba(196,214,224,.6)"/><rect x="-5" y="78" width="8" height="8" rx="1.6" transform="rotate(-10 -1 82)" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width=".8"/>`,
  piment:()=>`<path d="M-9 70Q-13 84 -2 94Q6 100 14 98Q4 94 2 84Q0 74 -3 69Z" fill="#D8303A"/><path d="M-9 70Q-6 66 -3 69" stroke="#3E9A4F" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-6 67Q-7 61 -11 59" stroke="#3E9A4F" stroke-width="2.2" fill="none" stroke-linecap="round"/>${FR_REFLET("M-7.6 76Q-7 83 -2.4 88")}`,
  gingembre:()=>`<path d="M-15 92Q-17 84 -9 84Q-8 74 -1 75Q5 76 4 83Q10 80 14 85Q18 92 10 95Q8 101 0 99Q-6 100 -9 96Q-14 97 -15 92Z" fill="#D9B06A"/><g stroke="#A97F38" stroke-width="1" fill="none"><path d="M-10 86Q-7 90 -9 95M-3 78Q0 80 2 79M5 85Q8 88 8 94"/></g><ellipse cx="11.6" cy="88.6" rx="3" ry="4" fill="#F4DF9A"/>`,
  clou_girofle:()=>[[-8,-14],[0,4],[8,16]].map(([x,a])=>`<g transform="translate(${x} 99) rotate(${a})"><path d="M0 0V-17" stroke="#5A2E1A" stroke-width="2.6" stroke-linecap="round"/><circle cx="0" cy="-19" r="3" fill="#7A4628"/><path d="M-4 -16L0 -18L4 -16" stroke="#5A2E1A" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`).join("")
};
const FR_ALIAS={blanc_oeuf:"oeuf",sucre_poudre:"sucre",citron_vert_fr:"citron_vert",citron_fr:"citron",orange_fr:"orange",ananas_fr:"ananas"};
function frSVG(id){ const f=FR_DESSIN[id]||FR_DESSIN[FR_ALIAS[id]]; return f? `<svg class="fr" viewBox="-22 0 44 102" aria-hidden="true">${f()}</svg>` : ""; }
// le dessin d'un ingrédient, quel qu'il soit
const dsSVG=(id,lv,o)=>BT_HABIT[id]?btSVG(id,lv,o):frSVG(id)||omSVG(id);

// ---------- fonds : la couleur de la boisson, en clair (texte noir) et en sombre (texte blanc) ; une boisson pâle donne un gris neutre ----------
const FOND_MEM={};
// teinte (0 à 360), saturation et clarté (0 à 1), opacité
function tsl(col){ let v; if(/^#/.test(col)){ const n=parseInt(col.slice(1),16); v=[n>>16&255,n>>8&255,n&255]; } else v=col.match(/[\d.]+/g).map(Number);
  const [r,g,b]=v.map(x=>x/255), M=Math.max(r,g,b), m=Math.min(r,g,b), c=M-m, l=(M+m)/2; return [!c?0:60*(M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4),c?c/(1-Math.abs(2*l-1)):0,l,v[3]==null?1:v[3]]; }
const tslHex=(h,S,L)=>{ S/=100; L/=100; const a=S*Math.min(L,1-L), f=k=>{ k=(k+h/30)%12; return Math.round(255*(L-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,"0"); }; return "#"+f(0)+f(8)+f(4); };
function fondDe(col){ if(FOND_MEM[col]) return FOND_MEM[col]; const neutre={l:"#E6E6E8",d:"#27272A",pl:"#F1F1F3",pd:"#1B1B1E"};
  const [h0,s,l,o]=tsl(col), h=h0>335?(h0+13)%360:h0;   // un rouge éclairci tire vers le corail, pas vers le rose bonbon
  if(l>.8||s<.14||o<.7) return FOND_MEM[col]=neutre;
  const borne=(x,a,z)=>Math.max(a,Math.min(z,x)), jaune=h>38&&h<75, brun=l<.2&&h<45, hsl=(S,L)=>tslHex(h,S,L);
  return FOND_MEM[col]={ l:hsl(brun?34:borne(s*95,55,80),jaune?70:brun?74:77), d:hsl(brun?38:borne(s*80,40,64),brun?22:26), pl:hsl(brun?28:borne(s*100,55,86),89), pd:hsl(brun?30:borne(s*75,36,60),brun?15:18) }; }
const fondStyle=col=>{ const f=fondDe(col); return `--fl:${f.l};--fd:${f.d};--fpl:${f.pl};--fpd:${f.pd}`; };   // lu par .fnd (facade.css)
// Le fond d'un cocktail : sa couleur ; quand il est trop pâle pour en donner une, sa propre teinte si elle se voit (le violet de l'Aviation),
// sinon celle de sa garniture, de son fruit ou de sa liqueur : un Daiquiri est vert citron, pas gris.
const FOND_FRUIT=[[/concombre/i,"#5FA85A"],[/menthe|basilic|romarin/i,"#3E9A4F"],[/citron vert/i,"#6FB23E"],[/pamplemousse/i,"#F2836B"],[/orange/i,"#F58A1F"],[/ananas/i,"#E8B020"],[/citron/i,"#F2C81C"],[/cerise/i,"#C3102F"],[/framboise|fraise/i,"#D0305A"],[/mûre|cassis/i,"#7A2A5E"],[/p[êe]che|abricot/i,"#F2A05B"],[/olive/i,"#8FA83A"],[/pomme/i,"#C6402F"],[/poire/i,"#A9B83C"],[/violette/i,"#8E6BC0"],[/café|muscade|cannelle/i,"#A9713A"]], FOND_REC={};
const fondFruit=t=>(FOND_FRUIT.find(f=>f[0].test(t))||[])[1];
function recFond(r){ if(FOND_REC[r.id]&&FOND_REC[r.id][0]===r.col) return FOND_REC[r.id][1]; const gris=c=>fondDe(c).l===fondDe("#ffffff").l, [h,s]=tsl(r.col); let c=r.col;
  if(gris(c)) c=s>.2&&(h<30||h>80)? tslHex(h,60,55) : fondFruit(r.gar||"")||r.ing.map(i=>ING[i.id].abv?0:fondFruit(ING[i.id].n)).find(Boolean)||r.ing.map(i=>colOf(i.id)).find(x=>x&&!gris(x))||c;
  FOND_REC[r.id]=[r.col,c]; return c; }
const btFond=(id,n)=>{ const b=btHabit(id,n); return b?b.liq:colOf(id); };
// Les cinq onglets : un seul trait, plein quand l'onglet est ouvert (style.css, .tabbar)
const TAB_D={today:"M3 3H21L12 13ZM12 13V21M7 21H17",cocktails:"M4 5H20M4 12H20M4 19H14",bar:"M10 2H14V8Q18 10 18 14V21H6V14Q6 10 10 8Z",labo:"M6.5 10H17.5L15.8 21.5H8.2ZM8.4 10L9.6 4.6H14.4L15.6 10M10.6 4.6V2.4H13.4V4.6",profil:"M12 3A4.4 4.4 0 1 1 12 11.8A4.4 4.4 0 1 1 12 3ZM4 21A8 6.4 0 0 1 20 21Z"};
const tabSVG=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TAB_D[k]}"/></svg>`;
