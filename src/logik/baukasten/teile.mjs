// Bausteine für die Gerichte aus dem Baukasten: Gemüse, Eiweiß und Beilagen.
// Mengen gelten für 4 Portionen. Was nicht zusammenpasst, wird in gerichte.mjs gar nicht erst kombiniert.

export const und = (xs) => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} und ${xs.at(-1)}`)
export const gross = (s) => s[0].toUpperCase() + s.slice(1)
/** kleine, stabile Zahl aus einem Text: wählt bei jedem Gericht dieselbe Erklärung */
export const streu = (s, n) => { let z = 7; for (let i = 0; i < s.length; i++) z = (z * 31 + s.charCodeAt(i)) % 1000003; return z % n }

// ---------------------------------------------------------------- Gemüse
// k Katalog · n Name im Satz · d nach „mit“ · gr Garzeit in der Pfanne: A hart, B mittel, C kurz · h halbe, v volle Menge · s Schnitt · o Minuten im Ofen · l Aufschlag auf der Skala „ausgefallen“
const g = (k, n, d, gr, h, v, e, s, o, w, t, l = 0) => ({ k, n, d, gr, h, v, e, s, o, w, t, l })
export const G = {
  brokkoli: g('brokkoli', 'Brokkoli', 'Brokkoli', 'A', 400, 750, 'g', 'in kleinen Röschen', 20, 'Erst braten, dann kurz dämpfen: So bekommt Brokkoli Röstaromen und bleibt trotzdem knackig.', 'Den Strunk schälen und in Scheiben mitgaren. Er schmeckt süßer als die Röschen.'),
  moehre: g('moehre', 'Möhren', 'Möhren', 'A', 350, 700, 'g', 'in dünnen Scheiben', 35, 'Möhren geben beim Braten Zucker ab und machen das ganze Gericht runder.', 'Möhren schräg schneiden. Mehr Schnittfläche heißt mehr Röstaroma.'),
  paprika: g('paprika', 'Paprika', 'Paprika', 'B', 2, 5, 'stk', 'in Streifen', 25, 'Paprika wird süß, wenn sie wirklich braune Stellen bekommt. Also erst wenden, wenn es duftet.', 'Rote und gelbe Paprika sind reifer und milder als grüne.'),
  zucchini: g('zucchini', 'Zucchini', 'Zucchini', 'B', 450, 850, 'g', 'in halben Scheiben', 20, 'Zucchini bestehen fast nur aus Wasser. Große Hitze und wenig Rühren halten sie bissfest.', 'Kleine Zucchini haben weniger Kerne und mehr Geschmack.'),
  champignon: g('champignon', 'Champignons', 'Champignons', 'B', 400, 700, 'g', 'in Scheiben', 20, 'Champignons erst salzen, wenn sie braun sind. Salz zieht Wasser, und dann dünsten sie nur.', 'Champignons mit Küchenpapier abreiben statt waschen, dann werden sie schneller braun.'),
  spinat: g('spinat-tk', 'Spinat', 'Spinat', 'C', 450, 700, 'g', 'aufgetaut, ausgedrückt', 0, 'Ausgedrückter Spinat verwässert die Sauce nicht. Das macht mehr aus als jedes Gewürz.', 'Spinat über Nacht im Kühlschrank auftauen lassen, das spart zehn Minuten.'),
  erbsen: g('erbsen-tk', 'Erbsen', 'Erbsen', 'C', 300, 500, 'g', undefined, 0, 'Tiefgekühlte Erbsen sind schon blanchiert. Drei Minuten reichen, danach verlieren sie Farbe und Süße.', 'Erbsen direkt aus dem Tiefkühler zugeben, Auftauen macht sie matschig.'),
  bohnen: g('bohnen-tk', 'grüne Bohnen', 'grünen Bohnen', 'A', 400, 700, 'g', undefined, 25, 'Grüne Bohnen brauchen Dampf und dann trockene Hitze. So sind sie gar und nicht labbrig.', 'Tiefgekühlte Bohnen sind schon geputzt und kosten die Hälfte von frischen.'),
  lauch: g('lauch', 'Lauch', 'Lauch', 'B', 2, 4, 'stk', 'in Ringen', 20, 'Lauch wird mild und süßlich, wenn er langsam weich wird. Dunkel gebraten schmeckt er bitter.', 'Lauch längs halbieren und unter Wasser auffächern, dann ist der Sand weg.'),
  kirschtomate: g('kirschtomate', 'Kirschtomaten', 'Kirschtomaten', 'C', 400, 750, 'g', 'halbiert', 12, 'Kirschtomaten platzen bei großer Hitze und geben einen süß-säuerlichen Saft ab, der die Sauce trägt.', 'Im Winter haben Kirschtomaten mehr Geschmack als große Tomaten.'),
  aubergine: g('aubergine', 'Aubergine', 'Aubergine', 'A', 1.5, 2.5, 'stk', 'in kleinen Würfeln', 30, 'Aubergine muss ganz durchgaren. Erst dann wird sie cremig und verliert das Bittere.', 'Aubergine saugt Öl auf wie ein Schwamm. Ein Schuss Wasser in der Pfanne spart die Hälfte.'),
  blumenkohl: g('blumenkohl', 'Blumenkohl', 'Blumenkohl', 'A', 500, 900, 'g', 'in kleinen Röschen', 25, 'Gebräunter Blumenkohl schmeckt nussig. Gekocht bleibt davon nichts übrig.', 'Die zarten grünen Blätter mitgaren, sie schmecken wie milder Kohlrabi.'),
  kohlrabi: g('kohlrabi', 'Kohlrabi', 'Kohlrabi', 'A', 2, 3, 'stk', 'in dünnen Stiften', 30, 'Kohlrabi gart schnell, wenn die Stifte dünn sind. Dicke Stücke werden außen weich und bleiben innen hart.', 'Junge Kohlrabiblätter fein hacken und wie Petersilie darüberstreuen.'),
  spitzkohl: g('spitzkohl', 'Spitzkohl', 'Spitzkohl', 'B', 450, 850, 'g', 'in feinen Streifen', 25, 'Spitzkohl ist zarter als Weißkohl und in wenigen Minuten gar. Braune Ränder machen ihn süß.', 'Der Rest vom Kohlkopf hält im Kühlschrank gut eine Woche.'),
  wirsing: g('wirsing', 'Wirsing', 'Wirsing', 'A', 450, 800, 'g', 'in feinen Streifen', 25, 'Wirsing braucht erst Hitze und dann etwas Dampf. So wird er zart, ohne nach Kantine zu schmecken.', 'Die dicke Mittelrippe flach schneiden oder entfernen, dann gart alles gleich schnell.'),
  rosenkohl: g('rosenkohl', 'Rosenkohl', 'Rosenkohl', 'A', 450, 750, 'g', 'halbiert', 30, 'Rosenkohl schmeckt nur bitter, wenn er zu lange kocht. Kurz und heiß gegart wird er nussig.', 'Rosenkohl halbieren: Die Schnittfläche bräunt, und er ist doppelt so schnell gar.'),
  kuerbis: g('kuerbis', 'Kürbis', 'Kürbis', 'A', 500, 900, 'g', 'in kleinen Würfeln', 30, 'Hokkaido wird beim Garen sämig und bindet die Sauce ganz nebenbei.', 'Hokkaido muss nicht geschält werden. Die Schale wird beim Garen weich.'),
  fenchel: g('fenchel', 'Fenchel', 'Fenchel', 'A', 400, 700, 'g', 'in dünnen Spalten', 30, 'Gebratener Fenchel verliert das Strenge und wird mild und süß.', 'Das Fenchelgrün hacken und zum Schluss darüberstreuen.', 0.5),
  mais: g('mais', 'Mais', 'Mais', 'C', 285, 450, 'g', 'abgetropft', 0, 'Mais bringt Süße und Biss. Beides braucht ein Gegengewicht, deshalb kommt am Ende etwas Säure dazu.', 'Mais gut abtropfen lassen, sonst spritzt er in der Pfanne.'),
  pastinake: g('pastinake', 'Pastinaken', 'Pastinaken', 'A', 400, 700, 'g', 'in dünnen Scheiben', 35, 'Pastinaken sind süßer als Möhren und bräunen schneller. Mittlere Hitze reicht.', 'Bei dicken Pastinaken den holzigen Kern herausschneiden.', 0.7),
  topinambur: g('topinambur', 'Topinambur', 'Topinambur', 'A', 400, 750, 'g', 'gebürstet, in dünnen Scheiben', 35, 'Topinambur wird gebraten außen knusprig und innen cremig. Er schmeckt nussig, fast wie Artischocke.', 'Topinambur muss nicht geschält werden. Gründlich bürsten reicht.', 1),
  mangold: g('mangold', 'Mangold', 'Mangold', 'B', 450, 750, 'g', 'in feinen Streifen', 20, 'Mangold schmeckt wie kräftiger Spinat, hat aber knackige Stiele.', 'Die Stiele zwei Minuten vor den Blättern in die Pfanne geben.', 0.7),
  steckruebe: g('steckruebe', 'Steckrüben', 'Steckrüben', 'A', 500, 900, 'g', 'geschält, in kleinen Würfeln', 35, 'Steckrüben schmecken roh scharf und werden beim Kochen mild und süß.', 'Die Schale dick abschneiden, darunter sitzt eine holzige Schicht.', 0.6),
  zuckerschoten: g('zuckerschoten', 'Zuckerschoten', 'Zuckerschoten', 'C', 250, 500, 'g', undefined, 0, 'Zuckerschoten sollen knacken. Sie kommen deshalb ganz zum Schluss in die Pfanne.', 'Den Faden an der Seite abziehen, dann kaut nichts.', 0.3),
}
// Saison in der Sammlung kommt aus dem Katalog (Kürbis, Spargel, Rosenkohl …)

const P2 = (s) => s.trim().split(/\s+/).map((x) => x.split('+'))
/** Gemüsepaare, die in der jeweiligen Küche zusammen auf den Teller gehören */
export const PAARE = {
  deutsch: P2(`moehre+erbsen moehre+lauch kohlrabi+moehre brokkoli+moehre blumenkohl+moehre spitzkohl+moehre bohnen+moehre champignon+moehre champignon+lauch champignon+erbsen champignon+bohnen champignon+spinat champignon+brokkoli
    champignon+paprika champignon+zucchini blumenkohl+brokkoli brokkoli+erbsen brokkoli+lauch brokkoli+paprika blumenkohl+erbsen kohlrabi+erbsen lauch+erbsen lauch+spinat paprika+zucchini paprika+erbsen paprika+mais paprika+bohnen paprika+lauch
    spitzkohl+champignon spitzkohl+paprika wirsing+moehre wirsing+champignon rosenkohl+moehre rosenkohl+champignon kuerbis+lauch kuerbis+spinat bohnen+kirschtomate brokkoli+kirschtomate spinat+kirschtomate zucchini+kirschtomate zucchini+erbsen zucchini+moehre zucchini+lauch`),
  mediterran: P2(`zucchini+paprika aubergine+zucchini zucchini+kirschtomate champignon+zucchini zucchini+spinat aubergine+paprika champignon+paprika paprika+kirschtomate paprika+spinat fenchel+paprika brokkoli+paprika bohnen+paprika champignon+spinat
    champignon+kirschtomate brokkoli+champignon spinat+kirschtomate brokkoli+kirschtomate brokkoli+zucchini fenchel+kirschtomate fenchel+zucchini bohnen+kirschtomate zucchini+erbsen champignon+erbsen aubergine+kirschtomate aubergine+champignon aubergine+spinat lauch+champignon moehre+zucchini`),
  asiatisch: P2(`brokkoli+moehre brokkoli+paprika brokkoli+champignon brokkoli+zuckerschoten moehre+zuckerschoten moehre+paprika moehre+spitzkohl moehre+erbsen paprika+zuckerschoten paprika+champignon paprika+spitzkohl bohnen+paprika
    champignon+spitzkohl champignon+zuckerschoten bohnen+moehre spitzkohl+erbsen moehre+zucchini paprika+zucchini moehre+lauch paprika+lauch`),
  curry: P2(`blumenkohl+erbsen blumenkohl+spinat blumenkohl+moehre blumenkohl+paprika brokkoli+paprika brokkoli+moehre brokkoli+erbsen moehre+spinat kuerbis+spinat kuerbis+erbsen kuerbis+paprika moehre+erbsen paprika+zucchini paprika+erbsen paprika+spinat bohnen+paprika
    zucchini+spinat aubergine+zucchini aubergine+spinat aubergine+paprika moehre+lauch bohnen+moehre moehre+zucchini spinat+kirschtomate`),
  besonders: P2('pastinake+moehre topinambur+champignon topinambur+lauch topinambur+spinat mangold+champignon mangold+kirschtomate steckruebe+moehre pastinake+champignon'),
  mexikanisch: P2('paprika+mais paprika+zucchini zucchini+mais paprika+kirschtomate mais+kirschtomate paprika+spinat mais+spinat champignon+paprika champignon+mais moehre+mais'),
}
const EINS = (s) => s.split(' ').map((x) => [x])
export const EINZELN = {
  deutsch: EINS('brokkoli moehre champignon bohnen blumenkohl kohlrabi spitzkohl wirsing rosenkohl paprika lauch spinat erbsen zucchini'),
  mediterran: EINS('zucchini paprika champignon spinat aubergine brokkoli fenchel bohnen kirschtomate erbsen moehre lauch'),
  asiatisch: EINS('brokkoli paprika bohnen zuckerschoten spitzkohl moehre champignon'),
  besonders: EINS('pastinake topinambur mangold steckruebe'),
  curry: EINS('blumenkohl spinat kuerbis brokkoli paprika moehre aubergine bohnen zucchini'),
}
export const schluessel = (gs) => gs.join('+')
export const gemuese = (gg) => gg.split('+').map((x) => ({ id: x, ...G[x] }))
/** So viel Gemüse, wie normal dazugehört: etwa 120 g je Portion. Wer mehr will, wählt das Ziel „Viel Gemüse“. */
const NORMAL = 0.65
/** Zutatenzeilen: ein Gemüse in voller, zwei in halber Menge. Mais gibt es nur dosenweise. */
export const gz = (gs, teil, schnitt = {}, faktor = 1) => gs.map((x) => { const m = x.id === 'mais' ? x.h : (gs.length > 1 ? x.h : x.v) * faktor * NORMAL; return [teil, x.e === 'stk' ? Math.max(0.5, Math.round(m * 2) / 2) : Math.round(m / 50) * 50 || m, x.e, x.k, schnitt[x.id] ?? x.s] })

/** Gemüse in der Pfanne garen, das Harte zuerst. mit = was gleich am Anfang dabei ist, z. B. Zwiebel */
export function pfanne(gs, fett = 'im restlichen Öl', mit = ['Zwiebel']) {
  const A = gs.filter((x) => x.gr === 'A'), B = gs.filter((x) => x.gr === 'B'), C = gs.filter((x) => x.gr === 'C'), s = []
  let min = 0
  if (A.length) { s.push(`${gross(und([...mit, ...A.map((x) => x.n)]))} ${fett} 4 Minuten kräftig anbraten. 100 ml Wasser angießen und zugedeckt 5 Minuten bissfest garen.`); min += 9 }
  if (B.length) { s.push(A.length ? `${und(B.map((x) => x.n))} zugeben und offen 5 Minuten mitbraten.` : `${gross(und([...mit, ...B.map((x) => x.n)]))} ${fett} bei starker Hitze 7 Minuten braten, bis alles leicht gebräunt ist.`); min += A.length ? 5 : 7 }
  if (C.length && !A.length && !B.length && mit.length) { s.push(`${gross(und(mit))} ${fett} 4 Minuten glasig braten.`); min += 4 }
  const allein = C.length > 0 && !s.length
  C.forEach((x, i) => { s.push(allein && !i ? `${gross(x.n)} ${fett} ${ALLEIN[x.id]}` : KURZ[x.id]); min += 3 })
  return { text: s.filter(Boolean).join(' '), min }
}
const ALLEIN = { spinat: '4 Minuten erhitzen, bis kein Wasser mehr in der Pfanne steht.', erbsen: '4 Minuten schwenken, bis sie heiß sind.', kirschtomate: '4 Minuten braten, bis sie aufplatzen.', mais: '4 Minuten braten, bis er Farbe hat.', zuckerschoten: '4 Minuten braten, bis sie leuchtend grün sind.' }
const KURZ = {
  spinat: 'Spinat unterheben und 3 Minuten erhitzen.', erbsen: 'Erbsen zugeben und 3 Minuten mitgaren.', kirschtomate: 'Kirschtomaten zugeben und 3 Minuten braten, bis sie aufplatzen.',
  mais: 'Mais zugeben und 2 Minuten mitbraten.', zuckerschoten: 'Zuckerschoten zugeben und 3 Minuten mitbraten.',
}
/** Gemüse in Brühe oder Sauce weich garen: erst das Harte, zum Schluss das Zarte */
export function koecheln(gs, min) {
  const hart = gs.filter((x) => x.gr === 'A'), mittel = gs.filter((x) => x.gr === 'B'), zart = gs.filter((x) => x.gr === 'C')
  return { hart, mittel, zart, zartText: zart.map((x) => ({ spinat: 'Spinat unterheben und 3 Minuten erhitzen.', erbsen: 'Erbsen zugeben und 3 Minuten mitgaren.', kirschtomate: 'Kirschtomaten zugeben und 3 Minuten ziehen lassen.', mais: 'Mais zugeben und 3 Minuten erwärmen.', zuckerschoten: 'Zuckerschoten zugeben und 3 Minuten mitgaren.' })[x.id]).join(' '), min }
}

// ---------------------------------------------------------------- Eiweiß
// n Name im Titel · d nach „mit“, falls anders · s mitten im Schritt, falls anders · z Zutaten · vor anbraten · nach zum Schluss · min Minuten beim Anbraten · art f Fisch, m Fleisch, v ohne beides
const HÄLFTE = 'in der Hälfte vom Öl'
export const P = {
  haehnchen: { n: 'Hähnchen', z: [[600, 'g', 'haehnchenbrust', 'in Streifen']], wuerfel: 'in Würfeln', vor: `Hähnchen trocken tupfen, salzen und ${HÄLFTE} bei starker Hitze 5 Minuten goldbraun braten. Herausnehmen.`, nach: 'Hähnchen zugeben und 3 Minuten gar ziehen lassen, bis es innen nicht mehr rosa ist.', min: 5, art: 'm', o: 20,
    w: 'Hähnchenbrust wird nur trocken, wenn sie zu lange gart. Deshalb wird sie kurz angebraten und darf erst am Ende fertig ziehen.', t: 'Das Fleisch 15 Minuten vorher aus dem Kühlschrank nehmen. Dann bräunt es, statt zu kochen.' },
  pute: { n: 'Pute', z: [[600, 'g', 'pute', 'in Streifen']], wuerfel: 'in Würfeln', vor: `Pute trocken tupfen, salzen und ${HÄLFTE} bei starker Hitze 5 Minuten goldbraun braten. Herausnehmen.`, nach: 'Pute zugeben und 3 Minuten gar ziehen lassen, bis sie innen nicht mehr rosa ist.', min: 5, art: 'm', o: 20,
    w: 'Pute ist sehr mager. Kurz angebraten und sanft fertig gezogen bleibt sie saftig.', t: 'Quer zur Faser schneiden, dann ist das Fleisch zarter.' },
  filet: { n: 'Schweinefilet', z: [[600, 'g', 'schweinefilet', 'in fingerdicken Scheiben']], vor: `Schweinefilet salzen und ${HÄLFTE} bei starker Hitze je Seite 2 Minuten braun braten. Herausnehmen.`, nach: 'Schweinefilet zugeben und 4 Minuten gar ziehen lassen, bis es innen nur noch zartrosa ist.', min: 4, art: 'm',
    w: 'Das Filet gart in der Sauce zu Ende. Sanfte Hitze hält es zart, in der Pfanne würde es fest.', t: 'Die weiße Silberhaut vorher abziehen, sie wird beim Braten zäh.' },
  schwein: { n: 'Schweinefleisch', z: [[600, 'g', 'schnitzel', 'in dünnen Streifen']], s: 'Schnitzelstreifen', vor: `Schnitzelstreifen trocken tupfen und ${HÄLFTE} bei starker Hitze 4 Minuten braun braten, salzen und herausnehmen.`, nach: 'Fleisch zugeben und 2 Minuten erwärmen.', min: 4, art: 'm',
    w: 'Dünne Streifen und große Hitze: So ist das Fleisch braun, bevor es Saft verliert.', t: 'In zwei Runden braten. Ist die Pfanne zu voll, kocht das Fleisch im eigenen Saft.' },
  rind: { n: 'Rindfleisch', z: [[500, 'g', 'rinderhueft', 'in dünnen Streifen']], vor: `Rindfleisch trocken tupfen und ${HÄLFTE} in zwei Runden bei größter Hitze je 1 Minute braten, salzen und herausnehmen.`, nach: 'Rindfleisch unterheben und nur kurz erwärmen, damit es zart bleibt.', min: 4, art: 'm',
    w: 'Rindfleischstreifen brauchen nur eine Minute. Alles darüber macht sie zäh.', t: 'Quer zur Faser schneiden. Eine halbe Stunde im Gefrierfach macht das dünne Schneiden leichter.' },
  hack: { n: 'Hackfleisch', z: [[500, 'g', 'hack-rind']], s: 'Hack', vor: `Hack ${HÄLFTE} bei starker Hitze 6 Minuten braten und erst zerteilen, wenn es unten dunkel ist. Salzen und herausnehmen.`, nach: 'Hack zugeben und 2 Minuten mitschmoren.', min: 6, art: 'm',
    w: 'Hack erst in Ruhe lassen, dann zerteilen. So brät es, statt im eigenen Saft zu kochen.', t: 'Das Hack trocken tupfen, bevor es in die Pfanne kommt. Es bräunt dann doppelt so schnell.' },
  putenhack: { n: 'Putenhack', z: [[550, 'g', 'gefluegelhack']], s: 'Hack', vor: `Hack ${HÄLFTE} bei starker Hitze 6 Minuten krümelig braten, bis es Farbe hat. Salzen und herausnehmen.`, nach: 'Hack zugeben und 2 Minuten mitschmoren.', min: 6, art: 'm',
    w: 'Putenhack ist mager und braucht Röststoffe für den Geschmack. Erst dunkel braten, dann würzen.', t: 'Putenhack gibt es oft nur tiefgekühlt. Über Nacht im Kühlschrank auftauen.' },
  schinken: { n: 'Kochschinken', z: [[300, 'g', 'kochschinken', 'in Streifen']], nach: 'Kochschinken unterheben und 1 Minute erwärmen.', min: 0, art: 'm',
    w: 'Kochschinken ist schon gar. Er wird nur erwärmt, sonst wird er fest und salzig.', t: 'Kochschinken am Stück kaufen und selbst würfeln, das schmeckt saftiger.' },
  speck: { n: 'Schinkenwürfel', d: 'Schinkenwürfeln', z: [[150, 'g', 'speck']], vor: `Schinkenwürfel ${HÄLFTE} 3 Minuten knusprig braten und herausnehmen.`, nach: 'Schinkenwürfel darüberstreuen.', min: 3, art: 'm',
    w: 'Magere Schinkenwürfel würzen das ganze Gericht. Deshalb braucht es kaum noch Salz.', t: 'Erst am Ende salzen. Der Schinken bringt schon viel mit.' },
  lachs: { n: 'Lachs', z: [[500, 'g', 'lachs', 'aufgetaut, in großen Würfeln']], vor: `Lachs trocken tupfen, salzen und ${HÄLFTE} bei mittlerer Hitze 3 Minuten braten. Herausnehmen.`, nach: 'Lachs zugeben und 3 Minuten ziehen lassen, nicht mehr rühren.', min: 3, art: 'f', o: 14,
    w: 'Lachs ist fertig, wenn er sich in Blätter teilt und innen noch glänzt. Eine Minute zu viel macht ihn trocken.', t: 'Tiefgekühlten Lachs über Nacht im Kühlschrank auftauen und gut trocken tupfen.' },
  seelachs: { n: 'Seelachs', z: [[700, 'g', 'seelachs', 'aufgetaut, in großen Würfeln']], vor: null, nach: 'Seelachs salzen, in die Sauce legen und zugedeckt bei kleiner Hitze 6 Minuten gar ziehen lassen.', min: 0, art: 'f', o: 15,
    w: 'Seelachs ist mager und zart. In der Sauce gezogen bleibt er saftig, gebraten zerfällt er leicht.', t: 'Den Fisch erst kurz vor dem Garen salzen, sonst zieht er Wasser.' },
  kabeljau: { n: 'Kabeljau', z: [[700, 'g', 'kabeljau', 'aufgetaut, in großen Würfeln']], vor: null, nach: 'Kabeljau salzen, in die Sauce legen und zugedeckt bei kleiner Hitze 6 Minuten gar ziehen lassen.', min: 0, art: 'f', o: 15,
    w: 'Kabeljau braucht nur sanfte Hitze. Wenn sich die Lamellen lösen, ist er auf den Punkt.', t: 'Kabeljau auf Küchenpapier auftauen lassen, so wird er fester.' },
  garnele: { n: 'Garnelen', z: [[500, 'g', 'garnele', 'aufgetaut, trocken getupft']], vor: `Garnelen ${HÄLFTE} bei starker Hitze je Seite 1 Minute braten, salzen und herausnehmen.`, nach: 'Garnelen zugeben und 1 Minute erwärmen.', min: 3, art: 'f', o: 8, l: 0.4,
    w: 'Garnelen sind gar, wenn sie ein C formen. Rollen sie sich zum O, sind sie zu lange gebraten.', t: 'Garnelen über Nacht im Kühlschrank auftauen und gut trocken tupfen, sonst kochen sie.' },
  thunfisch: { n: 'Thunfisch', z: [[420, 'g', 'thunfisch', 'abgetropft']], nach: 'Thunfisch grob zerteilt unterheben und 1 Minute erwärmen.', min: 0, art: 'f',
    w: 'Thunfisch aus der Dose ist schon gar. Er kommt erst zum Schluss dazu, sonst wird er trocken.', t: 'Thunfisch im eigenen Saft hat halb so viele Kalorien wie der in Öl.' },
  rlachs: { n: 'Räucherlachs', z: [[250, 'g', 'raeucherlachs', 'in Streifen']], nach: 'Vom Herd nehmen und den Räucherlachs unterheben.', min: 0, art: 'f',
    w: 'Räucherlachs nur noch warm werden lassen. Gekocht wird er fest und sehr salzig.', t: 'Erst am Ende salzen, der Lachs bringt schon viel Salz mit.' },
  ei: { n: 'Eier', d: 'Ei', z: [[8, 'stk', 'ei']], min: 0, art: 'v',
    w: 'Acht Minuten ab dem Kochen: Dann ist das Eiweiß fest und das Eigelb noch cremig.', t: 'Eier nach dem Kochen sofort kalt abschrecken, dann lassen sie sich leichter pellen.' },
  feta: { n: 'Feta', z: [[300, 'g', 'feta', 'zerbröselt']], nach: 'Feta darüberbröseln.', min: 0, art: 'v',
    w: 'Feta schmilzt nicht, er wird nur weich. Zum Schluss darübergestreut bleibt er würzig.', t: 'Erst nach dem Feta salzen, er bringt schon viel Salz mit.' },
  halloumi: { n: 'Grillkäse', z: [[350, 'g', 'halloumi', 'in Scheiben']], vor: `Grillkäse ${HÄLFTE} je Seite 2 Minuten goldbraun braten und herausnehmen.`, nach: 'Grillkäse darauflegen.', min: 4, art: 'v', o: 12, l: 0.4,
    w: 'Grillkäse behält beim Braten seine Form und bekommt eine Kruste. Er schmeckt heiß am besten.', t: 'Den Käse erst kurz vor dem Essen braten, kalt wird er fest.' },
  mozzarella: { n: 'Mozzarella', z: [[250, 'g', 'mozzarella', 'zerzupft']], nach: 'Mozzarella darauf verteilen und zugedeckt 2 Minuten schmelzen lassen.', min: 2, art: 'v',
    w: 'Mozzarella vorher abtropfen lassen. Die Lake würde die Sauce verwässern.', t: 'Zupfen statt schneiden: An den rauen Kanten hält die Sauce besser.' },
  raclette: { n: 'Raclette-Käse', z: [[200, 'g', 'raclette']], nach: 'Raclette-Käse darauflegen und zugedeckt 2 Minuten schmelzen lassen.', min: 2, art: 'v', l: 0.6,
    w: 'Raclette-Käse schmilzt besonders glatt und wird oben goldbraun. Zu lange gebacken trennt sich das Fett.', t: 'Ein guter Platz für alles, was vom Raclette-Abend übrig ist.' },
  parmesan: { n: 'Parmesan', z: [[80, 'g', 'hartkaese']], nach: 'Hartkäse darüberstreuen.', min: 0, art: 'v',
    w: 'Reifer Hartkäse würzt stärker als Salz. Deshalb erst am Schluss abschmecken.', t: 'Italienischer Hartkäse vom Discounter schmeckt fast wie Parmesan und kostet die Hälfte.' },
  ricotta: { n: 'Ricotta', z: [[400, 'g', 'ricotta']], nach: 'Ricotta in Klecksen daraufsetzen.', min: 0, art: 'v',
    w: 'Ricotta ist mild und kühlt die warme Sauce. Nicht einrühren, dann bleibt der Gegensatz.', t: 'Ricotta mit etwas Salz und Pfeffer glatt rühren, dann schmeckt er nach mehr.' },
  kichererbse: { n: 'Kichererbsen', z: [[530, 'g', 'kichererbse', 'abgespült']], vor: `Kichererbsen trocken tupfen, ${HÄLFTE} 5 Minuten rösten, salzen und herausnehmen.`, nach: 'Kichererbsen zugeben und 2 Minuten erwärmen.', min: 5, art: 'v', o: 25, l: 0.3,
    w: 'Kichererbsen aus der Dose sind schon gar. Kurz geröstet bekommen sie Biss und Geschmack.', t: 'Gut abspülen, dann sind sie bekömmlicher und schmecken frischer.' },
  weisse: { n: 'Weiße Bohnen', d: 'weißen Bohnen', s: 'weiße Bohnen', z: [[500, 'g', 'weisse-bohne', 'abgespült']], nach: 'Weiße Bohnen zugeben und 3 Minuten erwärmen.', min: 3, art: 'v', l: 0.3,
    w: 'Weiße Bohnen sind cremig und mild. Ein paar davon zerdrückt machen jede Sauce sämiger.', t: 'Bohnen gut abspülen und erst am Ende zugeben, damit sie ganz bleiben.' },
  kidney: { n: 'Kidneybohnen', z: [[510, 'g', 'kidneybohne', 'abgespült']], nach: 'Kidneybohnen zugeben und 3 Minuten erwärmen.', min: 3, art: 'v',
    w: 'Kidneybohnen machen lange satt und nehmen Gewürze gut auf.', t: 'Bohnen gut abspülen, dann sind sie bekömmlicher.' },
  linsen: { n: 'Linsen', z: [[530, 'g', 'linsen-dose', 'abgespült']], nach: 'Linsen zugeben und 3 Minuten erwärmen.', min: 3, art: 'v',
    w: 'Linsen aus der Dose sparen eine halbe Stunde. Abgespült schmecken sie wie frisch gekocht.', t: 'Linsen lieben Säure. Ein Schuss Essig zum Schluss weckt sie auf.' },
  rtofu: { n: 'Räuchertofu', z: [[400, 'g', 'raeuchertofu', 'in kleinen Würfeln']], vor: `Räuchertofu ${HÄLFTE} 6 Minuten rundum knusprig braten und herausnehmen.`, nach: 'Räuchertofu unterheben.', min: 6, art: 'v', o: 20, l: 0.7,
    w: 'Räuchertofu bringt Würze und Röstaroma mit. Zuletzt untergehoben bleibt er knusprig.', t: 'Räuchertofu muss nicht mariniert werden, er schmeckt schon nach etwas.' },
  tofu: { n: 'Tofu', z: [[600, 'g', 'tofu', 'trocken getupft, in Würfeln']], vor: `Tofu salzen und ${HÄLFTE} 8 Minuten rundum goldbraun braten. Herausnehmen.`, nach: 'Tofu unterheben.', min: 8, art: 'v', o: 25, l: 0.7,
    w: 'Trockener Tofu röstet, nasser dämpft. Zwei Minuten in einem Küchentuch ausdrücken reicht.', t: 'Tofu in Ruhe braten und selten wenden, dann löst er sich von allein.' },
}
export const pz = (p, teil, schnitt) => P[p].z.map(([m, e, k, s]) => [teil, m, e, k, schnitt ?? s])
/** Name mitten im Satz */
export const pn = (p) => P[p].s ?? P[p].n
/** Name nach „mit“ */
export const pd = (p) => P[p].d ?? P[p].n
/** Käse und Knuspriges kommen erst ganz zum Schluss obenauf */
export const OBENAUF = ['feta', 'parmesan', 'ricotta', 'mozzarella', 'halloumi', 'speck', 'raclette']
export const ERWAERMEN = 'Hält 3 Tage im Kühlschrank. In der Pfanne oder im Ofen erwärmen.'
export const REST = {
  f: 'Am besten frisch essen. Reste halten gekühlt 1 Tag.', m: 'Hält 3 Tage im Kühlschrank. Mit einem Schuss Wasser erwärmen.', v: 'Hält 3 Tage im Kühlschrank. Mit einem Schuss Wasser erwärmen.',
}

// ---------------------------------------------------------------- Beilagen
// zeit = Minuten bis sie fertig ist, vorn = beginnt als Erstes
export const B = {
  reis: { n: 'Reis', z: [[240, 'g', 'reis']], s: 'Reis mit 500 ml Wasser und etwas Salz aufkochen und zugedeckt bei kleiner Hitze 15 Minuten garen.', zeit: 20, t: 'Reis nach dem Garen 5 Minuten zugedeckt ruhen lassen, dann wird er locker.' },
  basmati: { n: 'Reis', z: [[240, 'g', 'basmati']], s: 'Reis abspülen, mit 450 ml Wasser und etwas Salz aufkochen und zugedeckt bei kleiner Hitze 12 Minuten garen.', zeit: 18, t: 'Basmati abspülen, bis das Wasser klar ist. Dann klebt nichts.' },
  kartoffeln: { n: 'Kartoffeln', z: [[1000, 'g', 'kartoffel', 'geschält, in Stücken']], s: 'Kartoffeln in Salzwasser 16 Minuten weich kochen und abgießen.', zeit: 22, t: 'Kartoffeln nach dem Abgießen kurz ausdampfen lassen, dann nehmen sie mehr Sauce auf.' },
  pueree: { n: 'Kartoffelpüree', z: [[1000, 'g', 'kartoffel-mehlig', 'geschält, in Stücken'], [150, 'ml', 'milch'], [1, 'el', 'butter']], s: 'Kartoffeln in Salzwasser 16 Minuten weich kochen und abgießen. Mit warmer Milch, Butter und Salz stampfen.', zeit: 25, t: 'Kartoffeln stampfen, nicht pürieren. Der Stab macht sie zäh wie Kleister.' },
  nudeln: { n: 'Nudeln', z: [[320, 'g', 'fusilli']], s: 'Nudeln in reichlich Salzwasser bissfest kochen und abgießen.', zeit: 15, t: 'Etwas Nudelwasser aufheben. Es macht jede Sauce sämiger.' },
  bandnudeln: { n: 'Bandnudeln', z: [[320, 'g', 'bandnudel']], s: 'Bandnudeln in reichlich Salzwasser bissfest kochen und abgießen.', zeit: 15, t: 'Etwas Nudelwasser aufheben. Es macht jede Sauce sämiger.' },
  spaetzle: { n: 'Spätzle', z: [[500, 'g', 'spaetzle']], s: 'Spätzle in Salzwasser 3 Minuten erhitzen und abgießen.', zeit: 8, t: 'Spätzle aus dem Kühlregal schmecken gebraten noch besser als gekocht.' },
  knoedel: { n: 'Klößen', z: [[750, 'g', 'knoedel']], s: 'Klöße in siedendes Salzwasser legen und 20 Minuten gar ziehen lassen.', zeit: 25, t: 'Das Wasser für Klöße darf nur sieden. Sprudelt es, zerfallen sie.' },
  couscous: { n: 'Couscous', z: [[240, 'g', 'couscous']], s: 'Couscous mit 300 ml kochendem Salzwasser übergießen, 6 Minuten zugedeckt quellen lassen und auflockern.', zeit: 10, l: 0.3, t: 'Couscous mit einer Gabel auflockern, ein Löffel drückt ihn platt.' },
  bulgur: { n: 'Bulgur', z: [[240, 'g', 'bulgur']], s: 'Bulgur mit 500 ml Wasser und etwas Salz aufkochen und zugedeckt bei kleiner Hitze 12 Minuten garen.', zeit: 17, l: 0.5, t: 'Bulgur kurz trocken anrösten, bevor das Wasser dazukommt. Dann schmeckt er nussig.' },
  brot: { n: 'Brot', z: [[8, 'scheibe', 'mischbrot']], s: 'Brot rösten.', zeit: 4, t: 'Altes Brot ist zum Rösten besser als frisches.' },
  naan: { n: 'Fladenbrot', z: [[4, 'stk', 'pita']], s: 'Fladenbrot im Toaster oder in einer trockenen Pfanne erwärmen.', zeit: 4, t: 'Fladenbrot kurz mit Wasser besprühen, dann wird es beim Erwärmen wieder weich.' },
}
export const bz = (b, teil = 'Beilage') => B[b].z.map(([m, e, k, s]) => [teil, m, e, k, s])
/** Was auf dem Herd nebenher läuft, steht auch so im Rezept */
export const dabei = (s) => `Währenddessen ${s.replace(/^(Grüne|Weiße)/, (x) => x.toLowerCase())}`
/** Nudeln, Spätzle, Couscous und Brot brauchen nur Minuten und kommen deshalb später dran als Reis oder Kartoffeln */
export const kurz = (b) => B[b].zeit <= 15
export const auf5 = (x) => Math.ceil(x / 5) * 5
