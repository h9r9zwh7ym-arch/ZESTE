// ================= ZESTE 2.0 : bouteilles courantes, pour les trouver par leur nom =================
// n le nom, id l'alcool de l'app, h ce qui change dans le dessin (couleurs et formes génériques : aucun logo, aucune étiquette recopiée).
// Seulement des correspondances sûres : une marque qui fait plusieurs alcools n'est là qu'avec le nom du flacon.
const MARQUES=[];
// La courte liste des goûts d'une bouteille : trois au plus par flacon.
const GOUTS=[["agrumes","Agrumes"],["fruite","Fruité"],["floral","Floral"],["herbace","Herbacé"],["epice","Épicé"],["boise","Boisé"],["fume","Fumé"],["doux","Doux"]];
{ const M=(id,l)=>l.split("|").forEach(n=>MARQUES.push({n:n.trim(),id})), H=(n,h)=>{ const m=MARQUES.find(x=>x.n===n); if(m) m.h=h; };
  M("gin","Hendrick’s|Tanqueray|Beefeater|Monkey 47|Gin Mare|Roku|The Botanist|Plymouth Gin|Citadelle|Bulldog|Aviation Gin|Sipsmith|No. 3|Brockmans|Malfy|Drumshanbo Gunpowder|Ki No Bi|Turicum");
  M("gin_rose","Beefeater Pink|Malfy Rosa"); M("old_tom","Hayman’s Old Tom|Ransom Old Tom");
  M("vodka","Absolut|Smirnoff|Grey Goose|Belvedere|Stolichnaya|Ketel One|Cîroc|Wyborowa|Finlandia|Russian Standard|Tito’s|Eristoff|Skyy|Reyka"); M("vodka_vanille","Absolut Vanilia");
  M("rhum_blanc","Planteray 3 Stars|Plantation 3 Stars|Brugal Blanco|Flor de Caña 4 Extra Seco");
  M("rhum_ambre","Mount Gay Eclipse|Barceló Añejo|Angostura 5|Doorly’s|Flor de Caña 7");
  M("rhum_jam","Appleton Estate|Smith & Cross|Hampden|Worthy Park|Wray & Nephew"); M("rhum_brun","Gosling’s Black Seal|Myers’s|Captain Morgan Dark|Diplomático|Ron Zacapa 23");
  M("rhum_agricole","Clément|Neisson|Rhum J.M|Trois Rivières|HSE|Damoiseau|La Favorite|Depaz"); M("rhum_epice","Captain Morgan Spiced|Kraken|Sailor Jerry");
  M("cachaca","Pitú|Velho Barreiro|Cachaça 51|Leblon|Ypióca|Sagatiba|Janeiro");
  M("tequila","Patrón Silver|Don Julio Blanco|Olmeca Altos Plata|Espolòn Blanco|El Jimador Blanco|Casamigos Blanco|Calle 23 Blanco|Ocho Blanco|Herradura Plata|Sierra Silver");
  M("tequila_repo","Don Julio Reposado|Patrón Reposado|Espolòn Reposado|Olmeca Altos Reposado|Casamigos Reposado|José Cuervo Especial Reposado");
  M("mezcal","Del Maguey Vida|Montelobos|Ilegal Joven|Siete Misterios|Alipús|Bruxo|Casamigos Mezcal");
  M("bourbon","Maker’s Mark|Buffalo Trace|Woodford Reserve|Bulleit Bourbon|Four Roses|Wild Turkey 101|Jim Beam|Knob Creek|Elijah Craig|Evan Williams|Old Forester|Blanton’s|Eagle Rare|Basil Hayden");
  M("tennessee","Jack Daniel’s|Gentleman Jack|George Dickel"); M("rye","Rittenhouse|Bulleit Rye|Sazerac Rye|Old Overholt|Pikesville|Michter’s Rye|Templeton Rye|WhistlePig");
  M("scotch","Johnnie Walker|Monkey Shoulder|Famous Grouse|Chivas Regal|Ballantine’s|Dewar’s|J&B|Grant’s|Naked Malt|Glenfiddich|The Glenlivet|Glenmorangie|The Macallan|The Balvenie|Aberlour|Oban|Dalmore");
  M("islay","Bowmore|Kilchoman|Port Charlotte"); M("irish","Jameson|Bushmills|Tullamore D.E.W.|Redbreast|Teeling|Powers|Paddy|Green Spot|Writers’ Tears");
  M("cognac","Hennessy|Rémy Martin|Courvoisier|Martell|Camus|Pierre Ferrand 1840|Hine|Delamain|Frapin"); M("calvados","Père Magloire|Boulard|Christian Drouin|Busnel|Château du Breuil");
  M("pisco","BarSol|Alto del Carmen|Capel|Waqar|La Diablada"); M("kirsch","Etter Zuger Kirsch|Dettling Kirsch"); M("williamine","Morand Williamine"); M("abricotine","Morand Abricotine");
  M("absinthe","Larusée Bleue|Larusée Verte|Kübler|La Clandestine|Pernod Absinthe"); M("pastis","Ricard|Pastis 51|Henri Bardouin|Casanis"); M("grappa","Nonino Grappa|Nardini Grappa|Poli Grappa");
  M("triple_sec","Combier|Pierre Ferrand Dry Curaçao|De Kuyper Triple Sec"); M("maraschino","Luxardo Maraschino|Maraska Maraschino"); M("st_germain","St-Germain|Giffard Fleur de sureau");
  M("amaretto","Disaronno|Lazzaroni|Luxardo Amaretto"); M("kahlua","Kahlúa|Tia Maria|Mr Black"); M("cassis","Lejay Cassis|Gabriel Boudier Cassis|Giffard Cassis"); M("creme_mure","Giffard Mûre|Joseph Cartron Mûre|Lejay Mûre");
  M("abricot","Giffard Abricot|Rothman & Winter Apricot"); M("cerise","Cherry Heering"); M("peche","Archers|Peachtree|Giffard Pêche"); M("creme_cacao","Giffard Cacao|Bols Cacao|Tempus Fugit Cacao"); M("creme_menthe","Get 27|Giffard Menthe-Pastille");
  M("violette","Giffard Violette|Rothman & Winter Violette"); M("framboise_liq","Chambord"); M("baileys","Baileys"); M("falernum","Velvet Falernum"); M("allspice","St. Elizabeth Allspice Dram");
  M("limoncello","Pallini Limoncello|Villa Massa"); M("sloe_gin","Sipsmith Sloe Gin|Plymouth Sloe Gin|Hayman’s Sloe Gin"); M("curacao_bleu","Bols Blue|Giffard Curaçao bleu"); M("frangelico","Frangelico"); M("eierlikor","Verpoorten"); M("genepi","Dolin Génépi");
  M("amaro","Amaro Nonino|Amaro Montenegro|Averna|Ramazzotti|Braulio|Amaro Lucano|Vecchio Amaro del Capo"); M("gentiane","Salers|Avèze"); M("picon","Bigallet China-China");
  M("vermouth_rouge","Martini Rosso|Cinzano Rosso|Carpano Antica Formula|Punt e Mes|Cocchi di Torino|Dolin Rouge|Noilly Prat Rouge|Mancino Rosso|Belsazar Red"); M("vermouth_dry","Noilly Prat|Dolin Dry|Martini Extra Dry|Cinzano Extra Dry|Mancino Secco"); M("vermouth_blanc","Martini Bianco|Dolin Blanc|Cinzano Bianco|Mancino Bianco");
  M("champagne","Moët & Chandon|Veuve Clicquot|Mumm|Bollinger|Ruinart|Pol Roger|Laurent-Perrier|Taittinger|Nicolas Feuillatte|Louis Roederer"); M("prosecco","Mionetto|La Marca|Bottega Prosecco|Valdo"); M("sherry","Tio Pepe|La Gitana"); M("cidre","Möhl Saft vom Fass");
  M("orange_bitters","Regans’ Orange Bitters|Angostura Orange|Fee Brothers Orange");
  H("Hendrick’s",{glass:"#23262B",liq:"rgba(228,237,243,.5)",cap:"#15171A",lab:"#EFE7D2",lab2:"#23262B"});
  H("Tanqueray",{sh:"epaule",glass:"#3E7A5A",liq:"rgba(215,236,224,.55)",cap:"#C9A24A",lab:"#FFFFFF",lab2:"#C62828",mk:"rond"}); H("Beefeater",{sh:"carree",cap:"#C8102E",lab:"#FFFFFF",lab2:"#C8102E",mk:"bande"});
  H("Monkey 47",{glass:"#6E4526",liq:"rgba(238,226,208,.5)",cap:"#C99A5B",lab:"#F1E4C6",lab2:"#20242C",mk:"rond"}); H("Gin Mare",{sh:"cylindre",glass:"rgba(130,185,205,.45)",cap:"#FFFFFF",lab:"#FFFFFF",lab2:"#3E8FA8",mk:"losange"}); H("Roku",{cap:"#20242C",lab:"#FFFFFF",lab2:"#C62828",mk:"rond"}); H("The Botanist",{sh:"cylindre",cap:"#20242C",lab:"#E9F0DC",lab2:"#2E7D4F",mk:"losange"});
  H("Absolut",{sh:"apothicaire",cap:"#C9CDD3",lab:"#1F4FA0",lab2:"#FFFFFF",mk:"haut"}); H("Smirnoff",{sh:"epaule",cap:"#C8102E",lab:"#FFFFFF",lab2:"#C8102E",mk:"haut"}); H("Grey Goose",{glass:"rgba(200,214,224,.6)",cap:"#3E6FA0",lab:"#DCE8F0",lab2:"#3E6FA0",mk:"diag"}); H("Belvedere",{glass:"rgba(214,222,228,.6)",cap:"#9AA3AD",lab:"#FFFFFF",lab2:"#6E8FA8",mk:"losange"});
  H("Diplomático",{glass:"#4E5A3A",liq:"#6E2F12",cap:"#20242C",lab:"#E9D9A8",lab2:"#5B2A14"}); H("Gosling’s Black Seal",{sh:"epaule",liq:"#3A170B",cap:"#20242C",lab:"#20242C",lab2:"#E9BE4A",mk:"rond"});
  H("Kraken",{glass:"#1E1E21",liq:"#4A1E0E",cap:"#20242C",lab:"#F4F0E4",lab2:"#20242C",mk:"rond"}); H("Captain Morgan Spiced",{sh:"carree",cap:"#C62828",lab:"#FFF6E3",lab2:"#C62828",mk:"bande"}); H("Appleton Estate",{cap:"#C9A24A",lab:"#E9D9A8",lab2:"#C62828",mk:"haut"});
  H("Patrón Silver",{sh:"carafon",cap:"#D9B98A",cap2:"#D9B98A",lab:"#FFFFFF",lab2:"#3E7A4E",mk:"rond"}); H("Don Julio Blanco",{sh:"trapu",cap:"#C9CDD3",lab:"#FFFFFF",lab2:"#3E6FA0",mk:"bande"}); H("Espolòn Blanco",{sh:"epaule",cap:"#20242C",lab:"#F4F0E4",lab2:"#C62828",mk:"rond"});
  H("Maker’s Mark",{cap:"#C8102E",lab:"#F4E8CC",lab2:"#8A2A1C",mk:"haut"}); H("Buffalo Trace",{sh:"epaule",cap:"#D9B98A",lab:"#F1E4C6",lab2:"#8A4B1C",mk:"rond"}); H("Bulleit Bourbon",{sh:"rond",cap:"#20242C",lab:"#F07C1B",lab2:"#20242C",mk:"bande"}); H("Woodford Reserve",{sh:"pave",cap:"#C99A5B",lab:"#E9D9A8",lab2:"#5B2A14",mk:"bande"}); H("Bulleit Rye",{sh:"rond",cap:"#20242C",lab:"#7FA844",lab2:"#20242C",mk:"bande"});
  H("Jack Daniel’s",{cap:"#20242C",lab:"#20242C",lab2:"#FFFFFF",mk:"rond"}); H("Johnnie Walker",{sh:"carree",cap:"#20242C",lab:"#20242C",lab2:"#E9BE4A",mk:"diag"}); H("Monkey Shoulder",{sh:"rond",cap:"#C99A5B",lab:"#F4E8CC",lab2:"#8A4B1C",mk:"rond"}); H("Chivas Regal",{sh:"rond",cap:"#C9CDD3",lab:"#E4E0D4",lab2:"#8A6A2A",mk:"losange"}); H("Glenfiddich",{sh:"pave",glass:"#5E8A5A",cap:"#C9A24A",lab:"#F4EBD3",lab2:"#C62828",mk:"rond"});
  H("Jameson",{cap:"#C62828",lab:"#F4E8CC",lab2:"#C62828",mk:"rond"});
  H("Hennessy",{sh:"rond",cap:"#C9A24A",lab:"#F1E4C6",lab2:"#8A4B1C",mk:"bande"}); H("Rémy Martin",{sh:"epaule",glass:"#6E8A5C",cap:"#C62828",lab:"#E9D9A8",lab2:"#8E1F1F",mk:"losange"}); H("Luxardo Maraschino",{lab2:"#C62828",mk:"haut"}); H("Disaronno",{lab:"#E9D9A8",lab2:"#8A2A1C",mk:"rond"}); H("Baileys",{lab2:"#C9A24A",mk:"losange"}); H("Get 27",{sh:"ballon",cap:"#C9A24A",lab:"#FFFFFF",lab2:"#1F6B45",mk:"rond"});
  H("Martini Rosso",{cap:"#C8102E",lab:"#FFFFFF",lab2:"#C8102E",mk:"rond"}); H("Carpano Antica Formula",{glass:"rgba(120,130,110,.4)",cap:"#20242C",lab:"#F1E4C6",lab2:"#5B2A14",mk:"bande"}); H("Punt e Mes",{cap:"#20242C",lab:"#FFFFFF",lab2:"#8E1F1F",mk:"diag"}); H("Noilly Prat",{sh:"bordeaux",cap:"#2E7D4F",lab:"#FFF6E3",lab2:"#C62828",mk:"haut"}); H("Averna",{cap:"#20242C",lab:"#F2C230",lab2:"#8E1F1F",mk:"bande"});
  // Fiches relevées le 24 décembre 2026 dans les pages des marques et de revendeurs (Suisse, Royaume-Uni, Allemagne) : alcool, nom, degré, goûts cités, dessin, contenance en ml (700 sinon).
  // Degré vide : les sources ne disent pas la même chose, l'app écrit alors « environ ».
  const F=(id,n,a,g,h,v)=>MARQUES.push(Object.assign({n,id},a==null?0:{a},g?{g:g.split(" ")}:0,v?{v}:0,{h}));
  const LA=(cap,lab,lab2,mk)=>({cap,lab,lab2,mk});
  F("gin","Larusée Gintiane",41,"herbace agrumes",LA("#20242C","#F6EFD8","#D9A400","losange"),500);              // gentiane, cacao, agrumes
  F("gin","Larusée Paris IX",40,"herbace agrumes floral",LA("#20242C","#FFFFFF","#D9486E","rond"),500);         // absinthe, agrumes, rose, bergamote
  F("gin","Larusée Bali",40,"epice",LA("#20242C","#E07A2A","#FFFFFF","losange"),500);                           // bumbu : galanga, cannelle, clou de girofle, piment, hibiscus
  F("gin","Larusée Oslo",40,"agrumes herbace fume",LA("#20242C","#DCE6E4","#3E6A66","bande"),500);              // citron, aneth, fumée
  F("gin","Larusée La Suisse",40,"herbace floral",LA("#20242C","#C62828","#FFFFFF","losange"),500);             // thym, reine-des-prés, edelweiss
  F("gin","Larusée DuPeyrou",40,"fruite herbace",LA("#8E1F1F","#F1D9A0","#8E1F1F","haut"),500);                 // fraise, rhubarbe, aspérule, verveine, absinthe
  const GO=(cap,lab,lab2,liq)=>Object.assign({sh:"carree",cap,lab,lab2,mk:"haut"},liq?{liq}:0);
  F("gin","Gordon’s London Dry",37.5,"",GO("#F2C230","#F2C230","#C62828"));
  F("gin_rose","Gordon’s Pink",37.5,"fruite doux",GO("#D9486E","#F7C9D3","#C62828"));
  F("gin","Gordon’s Sicilian Lemon",37.5,"agrumes",GO("#F6CF1C","#FFF3A8","#2E7D4F"));
  F("gin","Gordon’s Mediterranean Orange",37.5,"agrumes",GO("#F07C1B","#FBD3A0","#C62828","rgba(248,196,140,.75)"));
  F("sloe_gin","Gordon’s Sloe Gin",26,"fruite",GO("#5B2A6E","#E9DDF0","#5B2A6E"));
  F("gin_0","Gordon’s 0.0",0,"",GO("#FFFFFF","#F2C230","#2E7D4F"));
  const BO=(glass,liq,lab2,lab)=>({sh:"carree",glass,liq,cap:"#C9CDD3",lab:lab||"#FFFFFF",lab2,mk:"haut"});
  F("gin","Bombay Sapphire",40,"agrumes herbace",BO("rgba(120,190,220,.5)","rgba(210,235,245,.6)","#20242C"));
  F("gin","Bombay London Dry",null,"",{sh:"carree",cap:"#20242C",lab:"#FFFFFF",lab2:"#C62828",mk:"rond"});       // 37,5 ou 40 selon la source
  F("gin_rose","Bombay Bramble",37.5,"fruite",BO("rgba(200,90,110,.35)","#C8405A","#8A1030"));                   // mûre, framboise
  F("gin","Bombay Citron Pressé",37.5,"agrumes",BO("rgba(240,220,90,.3)","rgba(250,240,170,.75)","#B8860B"));
  F("gin","Bombay Sapphire Premier Cru",47,"agrumes",BO("rgba(120,190,220,.5)","rgba(210,235,245,.6)","#B8860B","#F6EFD8"));  // citron de Murcie
  F("gin","Bombay Sapphire Sunset",43,"epice agrumes",BO("rgba(240,160,70,.35)","rgba(250,214,160,.75)","#C8641C"));          // curcuma, cardamome, mandarine
  F("gin","Star of Bombay",47.5,"",BO("rgba(70,130,180,.5)","rgba(205,228,240,.6)","#C9A24A","#20242C"));
  const BA=(cap,lab,lab2,mk,sh)=>({sh:sh||"epaule",cap,lab,lab2,mk:mk||"rond"});
  F("rhum_blanc","Bacardi Carta Blanca",37.5,"agrumes",BA("#C8102E","#FFFFFF","#20242C"));                       // amande, citron vert, vanille, finale sèche
  F("rhum_ambre","Bacardi Carta Oro",37.5,"doux fruite boise",BA("#C9A24A","#FFFFFF","#C8102E"));                // caramel, amande, banane, orange, chêne léger
  F("rhum_brun","Bacardi Carta Negra",37.5,"",BA("#20242C","#20242C","#C62828"));
  F("rhum_epice","Bacardi Spiced",35,"epice",BA("#8E1F1F","#F1D9A0","#8E1F1F"));
  F("rhum_ambre","Bacardi Añejo Cuatro",40,"epice boise",BA("#C9A24A","#F4EBD3","#8A5A2B"));                     // vanille, girofle, miel, chêne
  F("rhum_ambre","Bacardi Reserva Ocho",40,"fruite epice boise",BA("#20242C","#F4EBD3","#B8860B","losange","carree"));        // pruneau, abricot, muscade, chêne
  const HA=(cap,lab,lab2,liq)=>Object.assign({sh:"longcol",cap,lab,lab2,mk:"rond"},liq?{liq}:0);
  F("rhum_blanc","Havana Club 3 ans",null,"agrumes fruite boise",HA("#FFFFFF","#FFFFFF","#C8102E","rgba(240,232,196,.75)"));  // 37,5 ou 40 selon la source
  F("rhum_ambre","Havana Club Especial",null,"",HA("#C9A24A","#FFF6E3","#C8102E","#C98A35"));                    // 37,5 ou 40 selon la source
  F("rhum_ambre","Havana Club 7 ans",40,"fruite epice doux",HA("#C8102E","#FFF6E3","#8E1F1F","#8A3E14"));        // fruits tropicaux, miel, épices, cacao sec
  F("rhum_ambre","Havana Club Selección de Maestros",45,"boise epice fruite",HA("#20242C","#20242C","#C9A24A","#9A4A18"));    // noix de pécan, café, fruits confits, chêne
  F("rhum_epice","Havana Club Cuban Spiced",35,"fruite epice",HA("#F07C1B","#F2C230","#C8102E"));                // noix de coco, ananas, goyave, épices
  const WH=(cap,lab,lab2,mk,glass)=>Object.assign({cap,lab,lab2,mk},glass?{glass}:0);
  F("islay","Caol Ila 12 ans",43,"fume agrumes floral",WH("#20242C","#F4EBD3","#2F7D7A","losange","#7A9A8A"));   // fumée légère, miel de bruyère, citron
  F("islay","Caol Ila Moch",43,"fume agrumes doux",WH("#5E9C9A","#E9F0EC","#2F7D7A","haut","#7A9A8A"));
  F("islay","Talisker 10 ans",45.8,"fume epice",WH("#2F5F8A","#F4EBD3","#2F5F8A","bande"));                      // tourbe douce, poivre
  F("islay","Talisker Skye",45.8,"",WH("#5E7F8A","#E9EEF0","#2F5F8A","haut"));
  F("islay","Talisker Storm",45.8,"fume epice boise",WH("#20242C","#3A4A55","#E9EEF0","bande"));
  F("islay","Talisker Port Ruighe",45.8,"fume fruite doux",WH("#8E1F1F","#F4EBD3","#8E1F1F","bande"));           // fini en fûts de porto
  F("islay","Talisker Distillers Edition",45.8,"",WH("#C9A24A","#F4EBD3","#8A6A2A","losange"));
  F("islay","Lagavulin 16 ans",43,"fume fruite",WH("#8E1F1F","#F4EBD3","#20242C","rond"));                       // tourbe de feu de camp, fruits du xérès
  F("islay","Lagavulin 8 ans",48,"fume",WH("#5E7F5A","#EDE8D8","#5E7F5A","rond"));
  F("islay","Lagavulin Distillers Edition",43,"fume",WH("#C9A24A","#F4EBD3","#8A6A2A","rond"));
  F("islay","Laphroaig 10 ans",null,"fume doux",WH("#1F6B45","#FFFFFF","#1F6B45","haut","#4E7A56"));              // 40 ou 43 selon la source
  F("islay","Laphroaig Quarter Cask",48,"fume boise",WH("#20242C","#FFFFFF","#20242C","haut","#4E7A56"));
  F("islay","Ardbeg 10 ans",46,"fume agrumes epice",WH("#20242C","#20242C","#E9BE4A","losange","#3E5A3E"));
  F("islay","Ardbeg Uigeadail",54.2,"fume fruite",WH("#20242C","#20242C","#C9CDD3","losange","#3E5A3E"));
}
const MARQUE_DE={}; MARQUES.forEach(m=>{ MARQUE_DE[norm(m.n)]=m; });
const marqueDe=n=>n? MARQUE_DE[norm(n)]||null : null;
// Nom proche d'une bouteille connue (« Talisker 57° North », « Bombay ») : on emprunte son dessin, jamais son degré ni ses goûts.
const marqueProche=(n,id)=>{ const k=norm(n), t=k.split(" ")[0]; if(k.length<4) return null; const l=MARQUES.filter(m=>m.h&&m.id===id);
  return l.find(m=>{ const q=norm(m.n); return q.startsWith(k)||k.startsWith(q); })||(t.length>4&&l.find(m=>norm(m.n).split(" ")[0]===t))||null; };
