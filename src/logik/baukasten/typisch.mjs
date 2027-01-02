// Was kennt man wirklich? Für jedes Grundrezept die Gemüse und die Hauptzutaten, mit denen es in normalen Küchen auf den Tisch kommt.
// Nur solche Gerichte gelten als bekannt. Alles andere ist eine eigene Kombination und kommt erst ab „Gern mal anders“ in den Plan.
import { G, P } from './teile.mjs'

const HELL = 'champignon brokkoli bohnen erbsen moehre lauch blumenkohl kohlrabi moehre+erbsen champignon+lauch champignon+erbsen brokkoli+moehre'
const KAESE = 'feta mozzarella parmesan ricotta', FLEISCH = 'haehnchen pute hack putenhack schinken speck', FISCH = 'lachs rlachs thunfisch garnele'
/** n 2 = Gericht mit Namen, 1 = normale Alltagsküche · g Gemüse · p Hauptzutat */
const TYPISCH = {
  nudeltomate: [2, 'zucchini aubergine paprika spinat champignon zucchini+paprika aubergine+zucchini champignon+paprika', `${KAESE} hack putenhack haehnchen thunfisch speck garnele`],
  nudelrahm: [2, 'champignon spinat brokkoli erbsen lauch kirschtomate zucchini champignon+spinat brokkoli+champignon champignon+erbsen spinat+kirschtomate champignon+lauch', `${FLEISCH} ${FISCH} filet parmesan ohne`],
  nudeltopf: [1, 'paprika spinat champignon zucchini kirschtomate brokkoli erbsen zucchini+paprika champignon+spinat spinat+kirschtomate', `${FLEISCH} thunfisch lachs feta parmesan`],
  nudelauflauf: [2, 'brokkoli champignon spinat zucchini paprika erbsen blumenkohl brokkoli+champignon zucchini+paprika champignon+erbsen champignon+spinat', `${FLEISCH} thunfisch mozzarella ohne`],
  nudelpesto: [2, 'kirschtomate zucchini champignon spinat brokkoli zucchini+kirschtomate champignon+kirschtomate spinat+kirschtomate', 'haehnchen pute mozzarella feta ricotta garnele lachs'],
  nudelknoblauch: [1, 'zucchini kirschtomate spinat brokkoli champignon zucchini+kirschtomate', 'garnele parmesan haehnchen speck feta lachs thunfisch'],
  bolognese: [2, 'moehre champignon zucchini paprika moehre+champignon', 'hack putenhack linsen'],
  lasagne: [2, 'spinat zucchini champignon aubergine paprika champignon+spinat aubergine+zucchini', 'hack putenhack ricotta lachs linsen'],
  gnocchi: [2, 'champignon spinat brokkoli kirschtomate zucchini champignon+spinat spinat+kirschtomate zucchini+kirschtomate', `${FLEISCH} ${KAESE} lachs garnele`],
  gnocchiauflauf: [2, 'spinat champignon zucchini brokkoli paprika champignon+spinat zucchini+paprika', `${FLEISCH} mozzarella feta raclette`],
  tortellini: [2, 'spinat champignon erbsen brokkoli kirschtomate zucchini lauch champignon+erbsen spinat+kirschtomate champignon+spinat champignon+zucchini zucchini+kirschtomate', ''],
  rahmpfanne: [2, `${HELL} paprika zucchini spinat rosenkohl`, 'haehnchen pute filet schwein rind lachs seelachs kabeljau ei hack'],
  mittelmeer: [1, 'zucchini paprika champignon aubergine bohnen zucchini+paprika', 'haehnchen pute hack putenhack garnele kabeljau seelachs'],
  curry: [2, 'brokkoli paprika blumenkohl spinat moehre zucchini bohnen kuerbis aubergine blumenkohl+erbsen moehre+erbsen paprika+zucchini kuerbis+spinat brokkoli+paprika brokkoli+moehre', 'haehnchen pute garnele kichererbse linsen tofu lachs kabeljau seelachs hack'],
  asia: [2, 'brokkoli paprika zuckerschoten bohnen brokkoli+moehre brokkoli+paprika paprika+zuckerschoten champignon+paprika moehre+zuckerschoten moehre+paprika', 'haehnchen pute schwein rind garnele lachs tofu'],
  asianudeln: [2, 'brokkoli paprika spitzkohl zuckerschoten moehre+spitzkohl brokkoli+paprika brokkoli+moehre paprika+zuckerschoten moehre+lauch moehre+paprika', 'haehnchen pute schwein rind garnele tofu ei'],
  bratreis: [2, 'moehre paprika brokkoli moehre+erbsen moehre+lauch moehre+paprika paprika+lauch', 'ohne haehnchen pute garnele schinken speck'],
  teller: [2, `${HELL} spinat rosenkohl wirsing blumenkohl+brokkoli`, 'haehnchen pute schwein filet rind lachs seelachs kabeljau ei'],
  blech: [1, 'paprika zucchini brokkoli moehre champignon bohnen zucchini+paprika paprika+kirschtomate zucchini+kirschtomate', 'haehnchen pute lachs seelachs kabeljau feta'],
  schenkel: [2, 'moehre paprika zucchini champignon bohnen zucchini+paprika lauch', ''],
  ofenfisch: [1, 'spinat lauch brokkoli zucchini kirschtomate bohnen moehre champignon', 'lachs seelachs kabeljau'],
  kartoffelauflauf: [2, 'brokkoli lauch champignon spinat blumenkohl zucchini paprika moehre wirsing brokkoli+moehre champignon+lauch blumenkohl+brokkoli', `${FLEISCH} lachs feta raclette ohne`],
  bauernpfanne: [2, 'paprika champignon lauch zucchini bohnen spinat champignon+lauch', `${FLEISCH} feta ohne`],
  ofenkartoffel: [2, 'champignon spinat paprika brokkoli lauch mais paprika+mais kirschtomate', 'haehnchen pute hack rlachs thunfisch feta schinken garnele raclette'],
  eintopf: [2, 'moehre lauch bohnen kohlrabi wirsing spitzkohl erbsen moehre+lauch kohlrabi+moehre moehre+erbsen spitzkohl+moehre wirsing+moehre bohnen+moehre', `${FLEISCH} weisse linsen kidney`],
  cremesuppe: [2, 'moehre kuerbis brokkoli blumenkohl lauch erbsen tomate zucchini champignon kohlrabi', 'speck rlachs garnele feta haehnchen schinken hack'],
  chili: [2, 'mais paprika paprika+mais', 'hack putenhack haehnchen linsen'],
  gulasch: [2, 'paprika champignon moehre bohnen rosenkohl wirsing champignon+paprika', ''],
  frikadellen: [2, `${HELL} spinat wirsing rosenkohl`, ''],
  hackbaellchen: [2, `${HELL} paprika zucchini spinat zucchini+paprika`, ''],
  schnitzel: [2, `${HELL} spinat rosenkohl`, ''],
  fischstaebchen: [2, 'spinat erbsen moehre brokkoli bohnen blumenkohl moehre+erbsen', ''],
  reistopf: [1, 'paprika erbsen champignon zucchini brokkoli paprika+erbsen paprika+mais moehre+erbsen zucchini+paprika', `${FLEISCH} garnele thunfisch`],
  risotto: [2, 'champignon erbsen spinat zucchini kirschtomate lauch kuerbis bohnen champignon+spinat champignon+erbsen', `${FISCH} parmesan haehnchen speck schinken kabeljau`],
  reisauflauf: [1, 'paprika brokkoli zucchini champignon zucchini+paprika', `${FLEISCH} thunfisch`],
  kornpfanne: [1, 'zucchini paprika zucchini+paprika', 'haehnchen pute feta garnele hack'],
  schwabenpfanne: [2, 'spitzkohl champignon lauch bohnen paprika spinat wirsing brokkoli', FLEISCH],
  kaesespaetzle: [2, 'lauch champignon spinat bohnen champignon+lauch champignon+spinat', ''],
  wraps: [2, 'paprika mais paprika+mais zucchini champignon champignon+paprika spitzkohl+moehre spinat paprika+zucchini', 'haehnchen pute hack putenhack kidney garnele halloumi feta thunfisch'],
  wrapauflauf: [2, 'paprika mais paprika+mais spinat champignon zucchini champignon+paprika', 'haehnchen pute hack putenhack kidney ricotta'],
  fladenbrot: [1, 'paprika spitzkohl zucchini kirschtomate champignon aubergine', 'haehnchen pute hack halloumi feta'],
  burger: [2, '', 'hack putenhack haehnchen seelachs halloumi'],
  omelett: [2, 'champignon paprika spinat kirschtomate lauch zucchini champignon+spinat', 'schinken speck parmesan feta rlachs mozzarella'],
  eiertomate: [2, 'paprika spinat aubergine zucchini paprika+spinat zucchini+paprika', 'feta kichererbse'],
  pfannkuchen: [2, 'spinat champignon lauch brokkoli paprika kirschtomate champignon+spinat champignon+lauch', `${FLEISCH} feta rlachs ricotta mozzarella`],
  quiche: [2, 'lauch spinat brokkoli champignon zucchini paprika kirschtomate champignon+lauch spinat+kirschtomate lauch+spinat', 'speck schinken lachs rlachs feta haehnchen thunfisch ohne'],
  flammkuchen: [2, 'lauch champignon kirschtomate zucchini spinat paprika champignon+lauch', 'speck schinken rlachs feta raclette'],
  gefuellt: [2, 'ohne mais champignon', 'hack putenhack feta linsen paprika zucchini aubergine'],
}
const liste = (s) => new Set(s.split(' ').filter(Boolean)), REGELN = Object.fromEntries(Object.entries(TYPISCH).map(([v, [n, g, p]]) => [v, { n, g: liste(g), p: liste(p) }]))
const istGemuese = (a) => a.split('+').every((x) => x in G)

/** 2 = kennt jeder, 1 = normale Alltagsküche, 0 = eigene Kombination */
export function bekanntheit(vorlage, args) {
  const r = REGELN[vorlage]
  // gefüllte Paprika: die Hülle ist das Gericht, mehr Gemüse braucht es selten
  if (vorlage === 'gefuellt') return r.p.has(args[0]) && r.p.has(args[1]) && args[2] === 'reis' && r.g.has(args[3]) ? r.n : 0
  for (const a of args) {
    if (istGemuese(a)) { if (r.g.size && !r.g.has(a)) return 0 } else if (a in P || a === 'ohne') { if (r.p.size && !r.p.has(a)) return 0 }
  }
  // Mit nur einem Gemüse erkennt man ein Gericht am schnellsten
  return args.some((a) => a.includes('+')) ? 1 : r.n
}
/** Ausgefallenere Gemüse und Käse, nach denen gezielt gesucht wird. Davon soll es in jedem passenden Grundrezept welche geben. */
export const BESONDERS = ['pastinake', 'topinambur', 'mangold', 'steckruebe', 'raclette']
