// Wörter, mit denen eine Zutat in den Schritten gemeint sein kann
const WOERTER = {
  salz: ['salz'], olivenoel: ['öl'], rapsoel: ['öl', 'bratfett'], bruehe: ['brühe'], hartkaese: ['hartkäse', 'käse'], reibekaese: ['käse'],
  feta: ['feta'], halloumi: ['halloumi', 'grillkäse'], pita: ['pita', 'fladenbrot'], knoedel: ['klöße', 'knödel'], gnocchi: ['gnocchi'], schupfnudel: ['schupfnudel'], 'linsen-dose': ['linsen'], fischstaebchen: ['fischstäbchen'], 'tomaten-dose': ['tomaten'], passata: ['passierte', 'passata'], vollkorntoast: ['brot', 'toast'], kartoffel: ['kartoffel'], 'kartoffel-mehlig': ['kartoffel'],
  'hack-gemischt': ['hack'], 'hack-rind': ['hack'], haehnchenbrust: ['hähnchen', 'fleisch', 'schnitzel', 'filet'], haehnchenschenkel: ['hähnchen', 'schenkel'], pute: ['pute', 'fleisch', 'schnitzel'],
  gulasch: ['fleisch'], nuernberger: ['würstchen'], wiener: ['wiener', 'würstchen'], bratwurst: ['bratwurst', 'bratwürste', 'würste', 'brät'], gyros: ['gyros'], speck: ['schinken', 'speck'], kochschinken: ['schinken'],
  seelachs: ['fisch', 'seelachs'], lachs: ['lachs'], garnele: ['garnelen'], paprikapulver: ['paprikapulver'], paprika: ['paprika'], wrap: ['tortilla', 'wrap', 'fladen'], toastbrot: ['toast', 'brot', 'scheiben'],
  mischbrot: ['brot'], burgerbroetchen: ['brötchen'], tortillachips: ['chips'], mienudel: ['mie-nudeln', 'nudeln'], reisnudel: ['reisnudeln'], bandnudel: ['bandnudeln', 'nudeln'],
  basmati: ['reis', 'basmati'], risottoreis: ['reis'], lasagneplatte: ['lasagneplatten'], 'rote-linsen': ['linsen'], tellerlinsen: ['linsen'], kidneybohne: ['bohnen'], 'schwarze-bohne': ['bohnen'],
  'weisse-bohne': ['bohnen'], 'baked-beans': ['bohnen'], 'bohnen-tk': ['bohnen'], 'spinat-tk': ['spinat'], 'erbsen-tk': ['erbsen'], champignon: ['champignon', 'pilze'],
  zwiebel: ['zwiebel'], 'zwiebel-rot': ['zwiebel'], fruehlingszwiebel: ['frühlingszwiebel'], moehre: ['möhre', 'gemüse'], kirschtomate: ['tomaten'], petersilie: ['petersilie', 'kräuter'], minze: ['minz', 'kräuter'], dill: ['dill', 'kräuter'], schnittlauch: ['schnittlauch', 'kräuter'], koriander: ['koriander', 'kräuter'], tomate: ['tomate'],
  eisbergsalat: ['salat'], romana: ['salat'], salatmix: ['salat'], staudensellerie: ['sellerie'], kuerbis: ['kürbis'], wirsing: ['wirsing'], blaubeere: ['heidelbeeren'], ei: ['eier', 'ei ', 'ei,', 'eigelb', 'ei.'],
  haehnchen: ['hähnchen'], sojasauce: ['sojasauce'], chilisauce: ['chilisauce'], mayo: ['mayonnaise'], essig: ['essig'], balsamico: ['balsamico'], staerke: ['stärke'], frischkaese: ['frischkäse'],
  'creme-fraiche': ['crème'], gouda: ['gouda'], cheddar: ['cheddar', 'käse'], olive: ['oliven'], kaper: ['kapern'], sprossen: ['sprossen'], erdnuss: ['erdnüsse'], roestzwiebel: ['röstzwiebel'], milch: ['milch'],
  quicheteig: ['teig'], pizzateig: ['teig'], pesto: ['pesto'], muskat: ['muskat'], chili: ['chili'], kreuzkuemmel: ['kreuzkümmel'], limette: ['limette'], zitrone: ['zitrone'],
  huettenkaese: ['hüttenkäse', 'körnig', 'frischkäse'], quark: ['quark'], haferflocken: ['haferflocken', 'flocken'], gefluegelhack: ['hack', 'putenhack', 'bällchen'], rinderhueft: ['steak', 'rind', 'fleisch'], schweinefilet: ['filet', 'fleisch', 'medaillon'], serrano: ['schinken'],
  kabeljau: ['kabeljau', 'fisch'], raeucherlachs: ['lachs'], raeucherforelle: ['forelle'], skyr: ['skyr'], ziegenkaese: ['ziegenkäse'], raeuchertofu: ['tofu'], sojajoghurt: ['joghurt'], hafersahne: ['hafer'],
  belugalinse: ['linsen'], linsennudel: ['nudeln'], vollkornspaghetti: ['spaghetti', 'nudeln'], vollkornpenne: ['penne', 'nudeln'], naturreis: ['reis'], graupen: ['graupen'], soba: ['soba', 'nudeln'], sojagranulat: ['granulat'],
  mandel: ['mandel'], walnuss: ['walnüsse', 'walnuss'], haselnuss: ['haselnüsse', 'haselnuss'], kuerbiskern: ['kürbiskern'], sonnenblumenkern: ['sonnenblumenkern'], artischocke: ['artischocken'], roestpaprika: ['paprika'], dijon: ['senf'],
  reisessig: ['essig'], raeucherpaprika: ['räucherpaprika', 'paprikapulver'], koriandersaat: ['koriander', 'gewürz'], 'ras-el-hanout': ['ras el hanout'], 'rote-bete': ['bete'], 'pak-choi': ['pak choi', 'pak-choi'], babyspinat: ['spinat'],
  knollensellerie: ['sellerie'], 'spargel-gruen': ['spargel'], kraeuterseitling: ['pilze', 'seitling'], schalotte: ['schalotte'], orange: ['orange'], granatapfel: ['granatapfel'], trauben: ['trauben'], joghurt: ['joghurt'], sahne: ['sahne'],
  suesskartoffel: ['süßkartoffel'], getr: ['tomaten'], 'getr-tomaten': ['tomaten'], tomatenmark: ['tomatenmark'], chiliflocken: ['chiliflocken', 'chili'], 'zwiebel-rot': ['zwiebel'], ingwer: ['ingwer'], hackrind: ['hack'], fenchel: ['fenchel'],
  lorbeer: ['lorbeer'], schnitzel: ['schnitzel', 'fleisch'], maultasche: ['maultaschen'], thunfisch: ['thunfisch'], spaghetti: ['spaghetti', 'nudeln'], penne: ['penne', 'nudeln'], fusilli: ['fusilli', 'nudeln'],
  farfalle: ['nudeln', 'farfalle'], rigatoni: ['rigatoni'], gewuerzgurke: ['gurke'], jalapeno: ['jalapeño'], basilikum: ['basilikum', 'kräuter'], gurke: ['gurke'], cashew: ['cashew'], 'garam-masala': ['garam masala'],
  honig: ['honig'], kokosmilch: ['kokosmilch'], sesamoel: ['sesamöl'], tofu: ['tofu'], curry: ['curry'], saure: ['saure'], 'saure-sahne': ['saure sahne', 'saurer sahne'], pfeffer: ['pfeffer'],
  weisskohl: ['weißkohl', 'kohl'], apfelmus: ['apfelmus'], ananas: ['ananas'], rotwein: ['rotwein'], weisswein: ['weißwein'], 'rotkohl-glas': ['rotkohl'], sardellen: ['sardellen'], blauschimmel: ['gorgonzola'], bergkaese: ['bergkäse', 'käse'], blaetterteig: ['blätterteig', 'teig'], cannelloni: ['cannelloni'],
  knoedelbrot: ['knödelbrot'], baguette: ['baguette', 'brot'], 'haehnchen-ganz': ['hähnchen'], schweinebraten: ['fleisch', 'braten'], rouladen: ['rouladen', 'fleisch'], ofenpommes: ['pommes'], salbei: ['salbei'], 'spargel-weiss': ['spargel'],
  raclette: ['raclette', 'käse'], camembert: ['camembert'], burrata: ['burrata'], mascarpone: ['mascarpone'], steckruebe: ['steckrübe'], gruenkohl: ['grünkohl'], schwarzwurzel: ['schwarzwurzeln'], maronen: ['maronen'], pfifferling: ['pfifferlinge', 'pilze'], steinpilz: ['steinpilze', 'pilzwasser'],
  baerlauch: ['bärlauch'], pflaume: ['zwetschge'], preiselbeere: ['preiselbeeren'], leberkaese: ['leberkäse'], lammhack: ['lammhack', 'hack'], lammlachs: ['lamm'], entenbrust: ['ente'], hirsch: ['fleisch'], forelle: ['forelle'], miesmuschel: ['muscheln'], safran: ['safran'],
}
export const worte = (id, name) => WOERTER[id] ?? [id.split('-')[0], name.toLowerCase().split(/[ ,]/)[0].replace(/(n|en|s)$/, '')]

const MUSTER = new Map()
const muster = (id, name) => { if (!MUSTER.has(id)) MUSTER.set(id, worte(id, name).map((w) => new RegExp(`(^|[^a-zäöüß])${w}`))); return MUSTER.get(id) }
/** Welche Zutaten (Index) braucht man in welchem Schritt? Für den Kochmodus; Salz und Pfeffer nicht. */
export const jeSchritt = (r, katalog) => r.schritte.map((s) => { const t = s.toLowerCase(); return r.zutaten.flatMap((z, i) => (!['salz', 'pfeffer'].includes(z.id) && muster(z.id, katalog[z.id].name).some((m) => m.test(t)) ? [i] : [])) })

/** Salz und Pfeffer gehören überall dazu und stehen deshalb nicht in jedem Rezept */
export function wuerze(zutaten, schritte) {
  const txt = schritte.join(' ').toLowerCase()
  for (const [id, menge] of [['salz', 2], ['pfeffer', 0.5]]) if (!zutaten.some((z) => z.id === id) && (txt.includes(id) || (id === 'salz' && /salz|würz/.test(txt)))) zutaten.push({ id, menge, einheit: 'tl', teil: 'Zum Würzen' })
  return zutaten
}
