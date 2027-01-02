// Zweiter Teil der Grundrezepte: Teller mit Beilage, Ofen, Suppen, Kartoffeln, Reis, Brot und Hausmannskost.
import { auf5, B, bz, dabei, ERWAERMEN, G, gemuese, gross, gz, koecheln, OBENAUF, kurz, P, pd, pfanne, pn, pz, REST, und } from './teile.mjs'
import { ABSCHMECKEN, ei8, ew, FISCH, gd, gk, gn, hat, knobi, kreuz, lg, oel, ohne, paare, rest, zwiebel } from './gerichte.mjs'

const OFEN = 'Ofen auf 200 °C Ober-/Unterhitze vorheizen.'
const mehr = (gg) => (gg.includes('+') ? 0.3 : 0)

// ---------------------------------------------------------------- Kleine Saucen und Dips
const DIP = {
  quark: { n: 'Kräuterquark', z: [[300, 'g', 'quark'], [4, 'el', 'milch'], [1, 'bund', 'schnittlauch', 'in Röllchen']], s: 'Quark mit Milch, Schnittlauch, Salz und Pfeffer glatt rühren.' },
  joghurt: { n: 'Joghurt-Dip', z: [[300, 'g', 'joghurt'], [1, 'zehe', 'knoblauch', 'fein gerieben'], [1, 'el', 'olivenoel']], s: 'Joghurt mit Knoblauch, Öl und Salz verrühren.' },
  senf: { n: 'Senf-Dip', z: [[200, 'g', 'saure-sahne'], [2, 'el', 'senf'], [1, 'el', 'honig']], s: 'Saure Sahne mit Senf, Honig und etwas Salz verrühren.' },
  gurke: { n: 'Gurken-Joghurt', z: [[300, 'g', 'joghurt'], [0.5, 'stk', 'gurke', 'grob geraspelt'], [1, 'zehe', 'knoblauch', 'fein gerieben']], s: 'Gurke salzen und gut ausdrücken. Mit Joghurt und Knoblauch verrühren.' },
}
const dz = (d, teil = 'Dip') => DIP[d].z.map((x) => [teil, ...x])

// ---------------------------------------------------------------- Der klassische Teller: Fleisch oder Fisch, Gemüse, Beilage
const STUECK = {
  haehnchen: { n: 'Hähnchenbrust', z: [[600, 'g', 'haehnchenbrust', 'flach halbiert']], s: 'Hähnchen trocken tupfen, salzen und im Öl bei mittlerer Hitze je Seite 4 Minuten goldbraun braten. 3 Minuten ruhen lassen.', min: 11, w: 'Flach halbiert gart die Hähnchenbrust gleichmäßig. Am Stück ist sie außen trocken, bevor die Mitte gar ist.', t: 'Das Fleisch 15 Minuten vorher aus dem Kühlschrank nehmen. Dann bräunt es, statt zu kochen.' },
  pute: { n: 'Putenschnitzel', z: [[600, 'g', 'pute', 'in dünnen Schnitzeln']], s: 'Putenschnitzel trocken tupfen, salzen und im Öl je Seite 3 Minuten goldbraun braten.', min: 6, w: 'Pute ist sehr mager. Dünn geschnitten und kurz gebraten bleibt sie saftig.', t: 'Erst wenden, wenn sich das Fleisch von selbst löst. Vorher klebt es.' },
  schwein: { n: 'Schweineschnitzel', z: [[600, 'g', 'schnitzel']], s: 'Schnitzel trocken tupfen, salzen, pfeffern und im Öl bei starker Hitze je Seite 3 Minuten braun braten.', min: 6, w: 'Trockenes Fleisch bräunt, nasses kocht. Abtupfen ist der wichtigste Handgriff.', t: 'Die Schnitzel vorher leicht flach drücken, dann garen sie gleichmäßig.' },
  filet: { n: 'Schweinefilet', z: [[600, 'g', 'schweinefilet', 'in 3 cm dicken Scheiben']], s: 'Filetscheiben salzen und im Öl bei starker Hitze je Seite 3 Minuten braten. Zugedeckt 5 Minuten ruhen lassen, bis sie innen nur noch zartrosa sind.', min: 11, w: 'In den fünf Minuten Ruhe verteilt sich der Saft. Sofort angeschnitten läuft er auf den Teller.', t: 'Die weiße Silberhaut vorher abziehen, sie wird beim Braten zäh.' },
  rind: { n: 'Hüftsteak', z: [[600, 'g', 'rinderhueft']], s: 'Steaks trocken tupfen und im Öl bei größter Hitze je Seite 3 Minuten braten. Salzen und 5 Minuten ruhen lassen.', min: 11, l: 0.2, w: 'In den fünf Minuten Ruhe verteilt sich der Saft. Sofort angeschnitten läuft er auf den Teller.', t: 'Steak quer zur Faser aufschneiden, dann ist jeder Bissen zart.' },
  lachs: { n: 'Lachsfilet', z: [[500, 'g', 'lachs', 'aufgetaut']], s: 'Lachs trocken tupfen, salzen und im Öl bei mittlerer Hitze je Seite 3 Minuten braten, bis er innen gerade noch glänzt.', min: 6 },
  seelachs: { n: 'Seelachsfilet', z: [[700, 'g', 'seelachs', 'aufgetaut'], [2, 'el', 'mehl']], s: 'Seelachs trocken tupfen, salzen, in Mehl wenden und im Öl je Seite 3 Minuten goldbraun braten.', min: 7 },
  kabeljau: { n: 'Kabeljaufilet', z: [[700, 'g', 'kabeljau', 'aufgetaut'], [2, 'el', 'mehl']], s: 'Kabeljau trocken tupfen, salzen, in Mehl wenden und im Öl je Seite 3 Minuten goldbraun braten.', min: 7 },
  halloumi: { n: 'Gebratener Grillkäse', z: [[400, 'g', 'halloumi', 'in Scheiben']], s: 'Grillkäse im Öl je Seite 2 Minuten goldbraun braten.', min: 4, l: 0.5 },
  ei: { n: 'Spiegeleier', z: [[8, 'stk', 'ei']], s: 'Eier ins heiße Öl schlagen und bei mittlerer Hitze 4 Minuten braten, bis das Eiweiß fest ist. Salzen.', min: 4, l: -0.3 },
  rtofu: { n: 'Gebratener Räuchertofu', z: [[500, 'g', 'raeuchertofu', 'in Scheiben']], s: 'Räuchertofu im Öl je Seite 3 Minuten knusprig braten.', min: 6, l: 0.7 },
}
const DAZU = {
  zitrone: { n: 'Zitronenbutter', z: [[2, 'el', 'butter'], [1, 'stk', 'zitrone']], s: 'Butter in der heißen Pfanne schmelzen, Zitronensaft und etwas Abrieb zugeben und einmal aufschäumen lassen.', min: 1, p: ['haehnchen', 'pute', 'lachs', 'seelachs', 'kabeljau'], l: 0.2 },
  senf: { n: 'Senfsauce', z: [[150, 'g', 'creme-fraiche'], [2, 'el', 'senf'], [1, 'tl', 'bruehe']], s: 'Brühe und 100 ml Wasser in die Pfanne geben, den Bratsatz lösen und aufkochen. Vom Herd nehmen, Crème fraîche und Senf einrühren.', min: 3, p: ['haehnchen', 'pute', 'schwein', 'filet', 'lachs', 'seelachs', 'kabeljau', 'ei'] },
  rahm: { n: 'Rahmsauce', z: [[150, 'ml', 'sahne'], [2, 'tl', 'bruehe'], [2, 'tl', 'staerke']], s: 'Brühe, Sahne und 150 ml Wasser in die Pfanne geben, den Bratsatz lösen und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren, einrühren und 2 Minuten köcheln.', min: 4, p: ['haehnchen', 'pute', 'schwein', 'filet', 'rind'] },
  zwiebel: { n: 'Röstzwiebeln', z: [[3, 'stk', 'zwiebel', 'in Ringen'], [1, 'el', 'mehl']], s: 'Zwiebelringe in Mehl wenden und in derselben Pfanne 8 Minuten goldbraun braten.', min: 9, p: ['schwein', 'rind', 'pute', 'rtofu'] },
  quark: { n: 'Kräuterquark', z: DIP.quark.z, s: DIP.quark.s, min: 3, p: ['haehnchen', 'pute', 'schwein', 'rind', 'lachs', 'ei', 'halloumi'] },
  tomate: { n: 'Tomatensauce', z: [[400, 'g', 'passata'], [1, 'tl', 'oregano']], s: 'Passierte Tomaten und Oregano in die Pfanne geben, salzen und 5 Minuten köcheln.', min: 6, p: ['haehnchen', 'pute', 'seelachs', 'kabeljau', 'halloumi', 'schwein'] },
  joghurt: { n: 'Joghurt-Dip', z: DIP.joghurt.z, s: DIP.joghurt.s, min: 2, p: ['haehnchen', 'lachs', 'halloumi', 'rind'], l: 0.3 },
}
const teller = {
  name: 'Klassischer Teller', max: 760,
  kombis: () => Object.entries(DAZU).flatMap(([s, S]) => kreuz(S.p, ohne(gk('deutsch', 'besonders'), 'mais', 'steckruebe'), [s], ['kartoffeln', 'pueree', 'reis', 'spaetzle', 'nudeln'])).filter(([p, gg, s, b]) => !(['spaetzle', 'nudeln'].includes(b) && !['rahm', 'senf', 'tomate'].includes(s)) && !(b === 'spaetzle' && (FISCH(p) || s === 'tomate' || p === 'ei')) && !(['ei', 'rind'].includes(p) && ['reis', 'nudeln'].includes(b)) && !(s === 'tomate' && ['pueree', 'kartoffeln'].includes(b) && p === 'schwein') && !(b === 'reis' && ['quark', 'zwiebel'].includes(s)) && !(s === 'tomate' && hat(gg, 'kirschtomate'))),
  baue(p, gg, s, b) {
    const gs = gemuese(gg), S = DAZU[s], X = STUECK[p], pf = pfanne(gs, 'in der Butter', []), kochen = 6 + Math.max(pf.min + 3, X.min + S.min) + 3, zeit = auf5(Math.max(kochen, B[b].zeit + 5))
    return {
      titel: `${X.n} mit ${und([S.n, ...gd(gs), B[b].n])}`, info: `Ein richtiger Teller: ${X.n} mit ${S.n}, dazu ${und([...gn(gs), B[b].n])}.`, kueche: 'deutsch', l: 1.5 + mehr(gg) + lg(gs, X.l, S.l), zeit, aktiv: Math.min(zeit, kochen),
      z: [...X.z.map((x) => ['Pfanne', ...x]), oel('Pfanne', 2), ...gz(gs, 'Gemüse'), ['Gemüse', 1, 'el', 'butter'], ...S.z.map((x) => [S.n, ...x]), ...bz(b)],
      schritte: [B[b].s, `${dabei(pf.text)} Salzen und warm halten.`, X.s, S.s],
      anrichten: `${B[b].n} und Gemüse auf die Teller geben, ${X.n} daneben, ${S.n} dazu.`, wissen: [X.w ?? P[p].w, gs[0].w], tipp: [B[b].t, X.t ?? P[p].t, gs.at(-1).t], reste: FISCH(p) || p === 'ei' ? REST.f : ERWAERMEN, arten: ['hausmannskost'], geraete: ['herd'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Vom Blech und aus dem Ofen
const BLECH = {
  haehnchen: [600, 'haehnchenbrust', 'in großen Stücken', 'mitte'], pute: [600, 'pute', 'in großen Stücken', 'mitte'], lachs: [500, 'lachs', 'aufgetaut', 'ende'], seelachs: [700, 'seelachs', 'aufgetaut', 'ende'], kabeljau: [700, 'kabeljau', 'aufgetaut', 'ende'],
  feta: [300, 'feta', 'in großen Stücken', 'ende'], halloumi: [350, 'halloumi', 'in Scheiben', 'ende'], kichererbse: [530, 'kichererbse', 'abgespült, trocken getupft', 'mitte'], rtofu: [450, 'raeuchertofu', 'in Würfeln', 'mitte'], garnele: [500, 'garnele', 'aufgetaut, trocken getupft', 'ende'],
}
const WUERZE = { paprika: [[1, 'el', 'paprikapulver'], [1, 'tl', 'oregano'], 'Paprikapulver, Oregano'], rosmarin: [[2, 'tl', 'rosmarin'], [1, 'tl', 'paprikapulver'], 'Rosmarin, Paprikapulver'], thymian: [[2, 'tl', 'thymian'], [1, 'tl', 'paprikapulver'], 'Thymian, Paprikapulver'], curry: [[1, 'el', 'curry'], [1, 'tl', 'kreuzkuemmel'], 'Currypulver, Kreuzkümmel'] }
const BG = () => ohne(gk('mediterran', 'deutsch', 'besonders'), 'mangold', 'steckruebe', 'spinat', 'erbsen', 'mais', 'wirsing')
const blech = {
  name: 'Vom Blech', max: 520,
  kombis: () => kreuz(Object.keys(BLECH), BG(), Object.keys(DIP), ['paprika', 'rosmarin', 'thymian', 'curry']).filter(([p, gg, d, w]) => !(w === 'curry' && (d !== 'joghurt' || ['lachs', 'feta', 'halloumi', 'garnele'].includes(p))) && !(d === 'senf' && ['feta', 'garnele', 'kichererbse', 'halloumi'].includes(p)) && !(d === 'gurke' && ['seelachs', 'kabeljau'].includes(p)) && !(w === 'rosmarin' && FISCH(p))),
  baue(p, gg, d, w) {
    const gs = gemuese(gg), [m, k, schnitt, wann] = BLECH[p], [w1, w2, wn] = WUERZE[w], frueh = gs.filter((x) => x.o >= 30), mitte = gs.filter((x) => x.o >= 15 && x.o < 30), spaet = gs.filter((x) => x.o < 15)
    const nach = [...mitte.map((x) => x.n), ...(wann === 'mitte' ? [pn(p)] : [])], ende = [...spaet.map((x) => x.n), ...(wann === 'ende' ? [pn(p)] : [])]
    return {
      titel: `${P[p].n} vom Blech mit ${und([...gd(gs), DIP[d].n])}`, info: `Kartoffeln, Gemüse und ${pn(p)} garen zusammen im Ofen. Du hast die Hände frei.`, kueche: w === 'curry' ? 'orientalisch' : 'mediterran', l: 1.9 + mehr(gg) + (w === 'curry' ? 0.5 : 0) + lg(gs, P[p].l), zeit: 50, aktiv: 15,
      z: [['Blech', 800, 'g', 'kartoffel', 'in Spalten'], ['Blech', m, 'g', k, schnitt], ...gz(gs, 'Blech', { zucchini: 'in dicken Scheiben', champignon: 'halbiert', paprika: 'in groben Stücken', moehre: 'in Stiften', blumenkohl: 'in Röschen', brokkoli: 'in Röschen', kohlrabi: 'in Stiften', lauch: 'in dicken Ringen', spitzkohl: 'in Spalten' }), oel('Blech', 4, 'olivenoel'), ['Blech', ...w1], ['Blech', ...w2], ...dz(d)],
      schritte: [`Ofen auf 210 °C Ober-/Unterhitze vorheizen. Öl mit ${wn}, Salz und Pfeffer verrühren.`, `${gross(und(['Kartoffeln', ...frueh.map((x) => x.n)]))} auf einem Blech mit der Hälfte vom Würzöl mischen und 20 Minuten backen.`,
        ...(nach.length ? [`${gross(und(nach))} im restlichen Würzöl wenden, aufs Blech geben und ${ende.length ? '8 Minuten mitbacken.' : 'weitere 20 Minuten backen, bis alles gebräunt ist.'}`] : []),
        ...(ende.length ? [`${gross(und(ende))} ${nach.length ? 'dazulegen' : 'im restlichen Würzöl wenden, aufs Blech geben'} und ${nach.length ? 12 : 14} Minuten fertig backen.`] : []), DIP[d].s],
      anrichten: 'Direkt vom Blech auf die Teller geben, den Dip daneben.', wissen: ['Alles auf dem Blech braucht Platz. Liegt es übereinander, dämpft es, statt zu rösten.', 'Was lange braucht, kommt zuerst aufs Blech. So ist am Ende alles gleichzeitig fertig.'], tipp: ['Das Blech schon beim Vorheizen in den Ofen schieben. Dann röstet die Unterseite sofort an.', gs[0].t], reste: FISCH(p) ? REST.f : ERWAERMEN, arten: ['topf'], geraete: ['ofen'], kinder: true,
    }
  },
}
const schenkel = {
  name: 'Hähnchenschenkel vom Blech', max: 90,
  kombis: () => kreuz(BG().filter((gg) => !hat(gg, 'kirschtomate')), ['quark', 'joghurt', 'gurke'], ['paprika', 'rosmarin', 'thymian']),
  baue(gg, d, w) {
    const gs = gemuese(gg), [w1, w2, wn] = WUERZE[w]
    return {
      titel: `Hähnchenschenkel vom Blech mit ${und(gd(gs))}`, info: `Knusprige Haut, saftiges Fleisch, und Kartoffeln und Gemüse garen im Bratensaft mit. Dazu ${DIP[d].n}.`, kueche: 'deutsch', l: 1.7 + mehr(gg) + lg(gs), zeit: 60, aktiv: 15,
      z: [['Blech', 1000, 'g', 'haehnchenschenkel'], ['Blech', 800, 'g', 'kartoffel', 'in Spalten'], ...gz(gs, 'Blech', { zucchini: 'in dicken Scheiben', champignon: 'halbiert', paprika: 'in groben Stücken', moehre: 'in Stiften' }), oel('Blech', 3), ['Blech', ...w1], ['Blech', ...w2], ...dz(d)],
      schritte: [`${OFEN} Öl mit ${wn}, Salz und Pfeffer verrühren.`, 'Hähnchenschenkel trocken tupfen, mit Kartoffeln und der Hälfte vom Würzöl auf ein Blech geben und 25 Minuten backen.', `${gross(und(gn(gs)))} im restlichen Würzöl wenden, dazugeben und 25 Minuten weiterbacken, bis das Hähnchen am Knochen nicht mehr rosa ist.`, DIP[d].s],
      anrichten: 'Hähnchen auf das Gemüse setzen und den Bratensaft vom Blech darüberlöffeln.', wissen: ['Trockene Haut wird knusprig. Deshalb das Hähnchen vorher gut abtupfen.', gs[0].w], tipp: ['Mit der Hautseite nach oben backen und nicht wenden.'], reste: ERWAERMEN, arten: ['hausmannskost', 'topf'], geraete: ['ofen'], kinder: true,
    }
  },
}
const KRUSTE = {
  tomate: { t: 'in Tomatensauce', z: [[500, 'g', 'passata'], [1, 'tl', 'oregano'], [2, 'zehe', 'knoblauch', 'gehackt']], unten: 'Passierte Tomaten mit Knoblauch, Oregano und Salz verrühren und in der Auflaufform unter das Gemüse mischen.', k: 'mediterran' },
  senf: { t: 'mit Senfkruste', z: [[3, 'el', 'senf'], [6, 'el', 'paniermehl'], [2, 'el', 'butter', 'weich']], oben: 'Senf, Paniermehl und Butter verkneten und auf den Fisch drücken.', k: 'deutsch' },
  kraeuter: { t: 'mit Kräuterkruste', z: [[1, 'bund', 'petersilie', 'fein gehackt'], [6, 'el', 'paniermehl'], [2, 'el', 'butter', 'weich']], oben: 'Petersilie, Paniermehl, Butter und etwas Salz verkneten und auf den Fisch drücken.', k: 'deutsch' },
  kaese: { t: 'mit Käse überbacken', z: [[150, 'g', 'frischkaese'], [100, 'ml', 'milch'], [80, 'g', 'reibekaese']], unten: 'Frischkäse, Milch und etwas Salz glatt rühren und in der Auflaufform unter das Gemüse mischen.', oben: 'Käse darüberstreuen.', k: 'deutsch' },
  zitrone: { t: 'mit Zitrone', z: [[1, 'stk', 'zitrone', 'in Scheiben'], [150, 'g', 'creme-fraiche'], [1, 'tl', 'bruehe']], unten: 'Crème fraîche, Brühe und 100 ml Wasser verrühren und in der Auflaufform unter das Gemüse mischen.', oben: 'Zitronenscheiben darauflegen.', k: 'franzoesisch', l: 0.3 },
}
const ofenfisch = {
  name: 'Fisch aus dem Ofen', max: 380,
  kombis: () => kreuz(['lachs', 'seelachs', 'kabeljau'], ohne(gk('deutsch', 'mediterran'), 'mais', 'aubergine', 'rosenkohl', 'wirsing'), Object.keys(KRUSTE), ['kartoffeln', 'pueree', 'reis', 'nudeln']).filter(([, gg, s, b]) => !(b === 'nudeln' && !['tomate', 'kaese', 'zitrone'].includes(s)) && !(b === 'pueree' && s === 'tomate') && !(s === 'tomate' && hat(gg, 'kirschtomate'))),
  baue(p, gg, s, b) {
    const gs = gemuese(gg), K = KRUSTE[s], pf = pfanne(gs, 'im Öl')
    return {
      titel: `${P[p].n} ${K.t}, ${und([...gn(gs), B[b].n])}`, info: 'Der Fisch gart im Ofen auf dem Gemüse und bleibt dabei saftig.', kueche: K.k, l: 1.9 + mehr(gg) + lg(gs, K.l, p === 'lachs' ? 0.1 : 0), zeit: auf5(Math.max(pf.min + 32, 40)), aktiv: 20,
      z: [['Form', p === 'lachs' ? 500 : 700, 'g', p, 'aufgetaut'], ...gz(gs, 'Form'), zwiebel('Form'), oel('Form', 2, 'olivenoel'), ...K.z.map((x) => ['Form', ...x]), ...bz(b)],
      schritte: [OFEN, `${pf.text} Salzen und in eine Auflaufform geben.${K.unten ? ` ${K.unten.replace('in der Auflaufform ', '')}` : ''}`, `${P[p].n} trocken tupfen, salzen und daraufsetzen.${K.oben ? ` ${K.oben}` : ''}`, `${p === 'lachs' ? 14 : 16} Minuten backen, bis sich der Fisch leicht zerteilen lässt.`, dabei(B[b].s)],
      anrichten: 'Fisch und Gemüse mit einem breiten Heber aus der Form heben, die Beilage daneben.', wissen: [P[p].w, 'Der Fisch liegt auf dem heißen Gemüse und gart von unten mit. So trocknet er oben nicht aus.'], tipp: [P[p].t, B[b].t], reste: REST.f, arten: ['hausmannskost'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Kartoffeln
const AUFL = { rahm: [[[200, 'ml', 'sahne'], [200, 'ml', 'milch'], [2, 'tl', 'bruehe'], [1, 'prise', 'muskat']], 'Sahne, Milch, Brühe, Muskat und Pfeffer verrühren'], frisch: [[[200, 'g', 'frischkaese'], [250, 'ml', 'milch'], [2, 'tl', 'bruehe']], 'Frischkäse, Milch, Brühe und Pfeffer glatt rühren'], tomate: [[[500, 'g', 'passata'], [2, 'tl', 'oregano']], 'Passierte Tomaten mit Oregano, Salz und 100 ml Wasser verrühren'] }
const kartoffelauflauf = {
  name: 'Kartoffelauflauf', max: 460,
  kombis: () => kreuz(['hack', 'putenhack', 'haehnchen', 'pute', 'schinken', 'speck', 'lachs', 'seelachs', 'thunfisch', 'feta', 'raclette', 'linsen', 'ohne'], ohne(gk('deutsch', 'mediterran', 'besonders'), 'mais', 'fenchel'), Object.keys(AUFL)).filter(([p, gg, s]) => !(s === 'tomate' && (p === 'raclette' || hat(gg, 'pastinake', 'topinambur', 'mangold', 'steckruebe', 'kirschtomate', 'rosenkohl', 'wirsing', 'kohlrabi') || ['schinken', 'speck', 'lachs'].includes(p))) && !(s !== 'tomate' && (hat(gg, 'aubergine') || ['linsen', 'feta', 'thunfisch'].includes(p)))),
  baue(p, gg, s) {
    const gs = gemuese(gg), leer = p === 'ohne', e = leer ? { vor: [], fett: 'im Öl' } : ew(p), pf = pfanne(gs, e.fett), [z, t] = AUFL[s], oben = p === 'feta' || p === 'raclette'
    return {
      titel: `${s === 'tomate' ? 'Tomaten-Kartoffel-Auflauf' : 'Kartoffelauflauf'} mit ${und([...(leer || oben ? [] : [pd(p)]), ...gd(gs), leer ? 'Käse' : oben ? pd(p) : null].filter(Boolean))}`, info: 'Kartoffeln vorher kurz gekocht, dann wird der Auflauf in 25 Minuten gar und goldbraun.', kueche: 'deutsch', l: 1.5 + mehr(gg) + lg(gs, leer ? 0 : P[p].l), zeit: 55, aktiv: 30,
      z: [['Auflauf', 900, 'g', 'kartoffel', 'geschält, in dünnen Scheiben'], ...(leer || oben ? [] : pz(p, 'Auflauf')), ...gz(gs, 'Auflauf'), zwiebel('Auflauf'), oel('Auflauf', 2), ...z.map((x) => ['Sauce', ...x]), ...(oben ? pz(p, 'Obenauf') : [['Obenauf', leer ? 200 : 120, 'g', 'reibekaese']])],
      schritte: [`${OFEN} Kartoffelscheiben in Salzwasser 8 Minuten vorkochen und abgießen.`, ...e.vor, pf.text, `${t}. Mit Kartoffeln${leer || oben ? '' : `, ${pn(p)}`} und Gemüse in einer Auflaufform mischen.`, `${p === 'feta' ? 'Feta darüberbröseln' : oben ? 'Raclette-Käse darauflegen' : 'Mit Käse bestreuen'} und 25 Minuten backen, bis die Oberfläche goldbraun ist. 5 Minuten ruhen lassen.`],
      anrichten: 'Mit einem großen Löffel abstechen, damit jeder etwas von der Kruste bekommt.', wissen: ['Vorgekochte Kartoffeln garen gleichmäßig. Roh eingeschichtet sind sie innen oft noch hart, wenn der Käse schon dunkel ist.', gs[0].w], tipp: ['Der Auflauf lässt sich morgens vorbereiten. Kalt aus dem Kühlschrank braucht er 10 Minuten länger.'].slice(!leer && FISCH(p) ? 1 : 0).concat(!leer && FISCH(p) ? [P[p].t] : []), reste: !leer && FISCH(p) ? REST.f : 'Hält 3 Tage im Kühlschrank und lässt sich gut aufwärmen.', arten: !leer && FISCH(p) ? ['hausmannskost'] : ['hausmannskost', 'vorkochen'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}
const bauernpfanne = {
  name: 'Kartoffelpfanne', max: 260,
  kombis: () => kreuz(['schinken', 'speck', 'hack', 'putenhack', 'haehnchen', 'feta', 'rtofu', 'kichererbse', 'ohne', 'lachs', 'thunfisch'], ohne(gk('deutsch', 'mediterran'), 'fenchel'), ['ei', 'quark']).filter(([p, gg, s]) => !(s === 'ei' && ['feta', 'lachs', 'thunfisch', 'kichererbse'].includes(p)) && !(s === 'quark' && ['ohne'].includes(p))),
  baue(p, gg, s) {
    const gs = gemuese(gg), leer = p === 'ohne', e = leer ? { vor: [], min: 0 } : ew(p), pf = pfanne(gs, 'im restlichen Öl'), mitEi = s === 'ei', oben = OBENAUF.includes(p), zeit = auf5(20 + (e.min ?? 0) + pf.min + 4)
    return {
      titel: mitEi && ['speck', 'schinken', 'ohne', 'hack'].includes(p) ? `Bauernfrühstück mit ${und([...(leer ? [] : [pd(p)]), ...gd(gs)])}` : `Kartoffelpfanne mit ${und([...(leer ? [] : [pd(p)]), ...gd(gs), mitEi ? 'Ei' : 'Kräuterquark'])}`, info: mitEi ? 'Knusprige Kartoffeln mit Ei aus der Pfanne. Schmeckt morgens, mittags und abends.' : 'Knusprige Kartoffeln aus der Pfanne, dazu kühler Quark mit Schnittlauch.', kueche: 'deutsch', l: 1.3 + mehr(gg) + lg(gs, leer ? 0 : P[p].l), zeit, aktiv: zeit - 5,
      z: [['Pfanne', 1000, 'g', 'kartoffel', 'in kleinen Würfeln'], ...(leer || oben ? [] : pz(p, 'Pfanne')), ...gz(gs, 'Pfanne'), zwiebel('Pfanne'), oel('Pfanne', 4), ['Pfanne', 1, 'tl', 'majoran'], ...(oben ? pz(p, 'Obenauf') : []), ...(mitEi ? [['Ei', leer ? 8 : 6, 'stk', 'ei'], ['Ei', 4, 'el', 'milch']] : dz('quark', 'Kräuterquark'))],
      schritte: ['Kartoffelwürfel in der Hälfte vom Öl zugedeckt 10 Minuten braten, dann offen 6 Minuten knusprig braten. Salzen und herausnehmen.', ...(e.vor ?? []).map((x) => x.replace('in der Hälfte vom Öl', 'in etwas Öl')), `${pf.text} Kartoffeln und Majoran untermischen.${leer || oben ? '' : ` ${e.nach}`}`,
        mitEi ? `Eier mit Milch, Salz und Pfeffer verquirlen, darübergießen und bei kleiner Hitze 4 Minuten stocken lassen.${p === 'speck' ? ' Schinkenwürfel darüberstreuen.' : ''}` : `${DIP.quark.s} ${oben ? e.nach : 'Zur Kartoffelpfanne essen.'}`],
      anrichten: 'Die Pfanne einfach auf den Tisch stellen.', wissen: ['Erst zugedeckt garen, dann offen braten: So sind die Kartoffeln innen weich und außen knusprig.', gs[0].w], tipp: ['Mit Pellkartoffeln vom Vortag geht es in der halben Zeit.', gs.at(-1).t], reste: !leer && FISCH(p) ? REST.f : 'Hält 2 Tage. In der Pfanne wieder knusprig braten.', arten: ['hausmannskost', 'topf'], geraete: ['herd'], kinder: true,
    }
  },
}
const ofenkartoffel = {
  name: 'Ofenkartoffel', max: 170,
  kombis: () => kreuz(['haehnchen', 'pute', 'hack', 'rlachs', 'thunfisch', 'garnele', 'feta', 'schinken', 'kidney', 'kichererbse', 'rtofu', 'raclette'], ohne(gk('deutsch', 'mediterran', 'mexikanisch'), 'fenchel', 'wirsing', 'rosenkohl', 'kohlrabi'), ['quark', 'joghurt']).filter(([p, , d]) => !(d === 'joghurt' && ['rlachs', 'schinken', 'thunfisch', 'raclette'].includes(p))),
  baue(p, gg, d) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett)
    return {
      titel: `Ofenkartoffel mit ${und([pd(p), ...gd(gs), DIP[d].n])}`, info: 'Große Kartoffel aus dem Ofen, warm gefüllt und mit kühlem Dip.', kueche: 'deutsch', l: 1.9 + mehr(gg) + lg(gs, P[p].l), zeit: 60, aktiv: 20,
      z: [['Kartoffeln', 1200, 'g', 'kartoffel-mehlig', 'gewaschen, mit Schale'], ...pz(p, 'Füllung'), ...gz(gs, 'Füllung'), zwiebel('Füllung'), oel('Füllung', 2), ...dz(d)],
      schritte: [`${OFEN} Kartoffeln rundum einstechen und auf einem Blech 50 Minuten backen, bis ein Messer leicht hineingleitet.`, ...e.vor, `${pf.text} ${e.nach} ${ABSCHMECKEN}`, DIP[d].s], anrichten: 'Kartoffeln längs aufschneiden, etwas auseinanderdrücken, füllen und den Dip daraufgeben.',
      wissen: ['Mehlige Kartoffeln werden im Ofen locker wie Püree. Festkochende bleiben speckig.', P[p].w], tipp: ['Kartoffeln 10 Minuten in der Mikrowelle vorgaren, dann reichen 20 Minuten im Ofen.'], reste: rest(p), arten: [], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Suppen und Eintöpfe
const EINLAGE = { kartoffeln: ['Kartoffeleintopf', [[800, 'g', 'kartoffel', 'geschält, in kleinen Würfeln']], 'Kartoffeln', 15], nudeln: ['Nudeleintopf', [[260, 'g', 'fusilli']], 'Nudeln', 10], reis: ['Reiseintopf', [[220, 'g', 'reis']], 'Reis', 15], brot: ['Gemüseeintopf', [[8, 'scheibe', 'mischbrot']], null, 12] }
const BASIS = { klar: [[[5, 'tl', 'bruehe'], [1, 'bund', 'petersilie', 'gehackt']], 1400, 'Petersilie darüberstreuen.', ''], tomate: [[[400, 'g', 'tomaten-dose'], [4, 'tl', 'bruehe'], [1, 'tl', 'thymian']], 1000, '', 'Tomaten, Thymian, '], creme: [[[150, 'g', 'creme-fraiche'], [4, 'tl', 'bruehe']], 1200, 'Crème fraîche einrühren.', ''] }
const eintopf = {
  name: 'Eintopf', max: 560,
  kombis: () => kreuz(['haehnchen', 'pute', 'hack', 'putenhack', 'schinken', 'speck', 'lachs', 'seelachs', 'kabeljau', 'weisse', 'kidney', 'linsen', 'kichererbse', 'rtofu'], ohne(gk('deutsch', 'besonders'), 'champignon', 'mais').concat(['zucchini+paprika', 'fenchel', 'aubergine+zucchini', 'champignon+lauch', 'champignon+moehre']), Object.keys(EINLAGE), Object.keys(BASIS)).filter(([p, gg, b, s]) => !(s === 'creme' && ['hack', 'putenhack', 'kidney', 'kichererbse', 'rtofu'].includes(p)) && !(s === 'tomate' && (hat(gg, 'kirschtomate', 'rosenkohl') || ['schinken', 'speck', 'rtofu'].includes(p))) && !(FISCH(p) && ['nudeln', 'reis'].includes(b)) && !(p === 'lachs' && s === 'tomate') && !(p === 'kidney' && s === 'klar') && !(b === 'reis' && s === 'creme')),
  baue(p, gg, b, s) {
    const gs = gemuese(gg), e = ew(p), k = koecheln(gs), [n, z, ein, dauer] = EINLAGE[b], [bz1, ml, schluss, extra] = BASIS[s], fest = [...k.hart, ...k.mittel], zeit = auf5(13 + e.min + dauer + k.zart.length * 3 + (p === 'seelachs' || p === 'kabeljau' ? 6 : 3))
    return {
      titel: `${s === 'tomate' ? `Tomaten-${n}` : s === 'creme' ? `Cremiger ${n}` : n} mit ${und([pd(p), ...gd(gs)])}`, info: b === 'brot' ? 'Kräftige Brühe und ein Stück Brot zum Tunken.' : 'Alles in einem Topf: sättigend, günstig und am nächsten Tag noch besser.', kueche: 'deutsch', l: 1.2 + mehr(gg) + (s === 'tomate' ? 0.3 : 0) + lg(gs, P[p].l, b === 'reis' ? 0.3 : 0), zeit, aktiv: 15,
      z: [...pz(p, 'Topf', P[p].wuerfel), ...gz(gs, 'Topf', { brokkoli: 'in Röschen', blumenkohl: 'in Röschen', moehre: 'in Scheiben' }), ...(b === 'brot' ? [] : z.map((x) => ['Topf', ...x])), zwiebel('Topf'), oel('Topf', 2), ...bz1.map((x) => ['Topf', ...x]), ...(b === 'brot' ? z.map((x) => ['Dazu', ...x]) : [])],
      schritte: [...e.vor, `${gross(und(['Zwiebel', ...gn(fest)]))} ${e.fett} 4 Minuten anschwitzen.`, `${ein ? `${ein}, ` : ''}${extra}Brühe und ${ml} ml Wasser zugeben, aufkochen und ${dauer} Minuten köcheln, bis alles weich ist.`, `${k.zartText ? `${k.zartText} ` : ''}${(FISCH(p) ? e.nach.replace('in die Sauce legen', 'in die Suppe legen') : e.nach)}`, `${schluss ? `${schluss} ` : ''}Mit Salz, Pfeffer und einem Schuss Wasser abschmecken.`.replace(' und einem Schuss Wasser', '').replace('Salz, Pfeffer', 'Salz und Pfeffer') + (b === 'brot' ? ' Mit dem Brot servieren.' : '')],
      anrichten: 'Heiß in tiefe Teller schöpfen.', wissen: ['Zwiebel und Gemüse erst anschwitzen, dann aufgießen. Das gibt der Brühe mehr Geschmack als jedes Pulver.', gs[0].w, P[p].w], tipp: ['Ein paar Kartoffeln oder Bohnen am Topfrand zerdrücken, das bindet die Suppe.', 'Gleich die doppelte Menge kochen und einen Teil einfrieren.'].slice(b === 'kartoffeln' ? 0 : 1), reste: rest(p), arten: FISCH(p) ? ['hausmannskost', 'topf'] : ['hausmannskost', 'topf', 'vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}
const CREME = {
  moehre: ['Möhrensuppe', [[1000, 'g', 'moehre', 'in Scheiben'], [300, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Möhren, Kartoffeln'], kuerbis: ['Kürbissuppe', [[1000, 'g', 'kuerbis', 'gewürfelt'], [300, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Kürbis, Kartoffeln'],
  brokkoli: ['Brokkolisuppe', [[900, 'g', 'brokkoli', 'in Röschen'], [400, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Brokkoli, Kartoffeln'], blumenkohl: ['Blumenkohlsuppe', [[1000, 'g', 'blumenkohl', 'in Röschen'], [400, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Blumenkohl, Kartoffeln'],
  lauch: ['Kartoffel-Lauch-Suppe', [[3, 'stk', 'lauch', 'in Ringen'], [700, 'g', 'kartoffel', 'geschält, gewürfelt'], [200, 'g', 'moehre', 'in Scheiben']], 'Lauch, Möhren, Kartoffeln'], erbsen: ['Erbsensuppe', [[750, 'g', 'erbsen-tk'], [300, 'g', 'kartoffel', 'geschält, gewürfelt'], [200, 'g', 'moehre', 'in Scheiben']], 'Erbsen, Möhren, Kartoffeln'],
  tomate: ['Tomatensuppe', [[800, 'g', 'tomaten-dose'], [250, 'g', 'moehre', 'in Scheiben'], [250, 'g', 'weisse-bohne', 'abgespült']], 'Tomaten, Möhren, Bohnen'], zucchini: ['Zucchinisuppe', [[1000, 'g', 'zucchini', 'in Stücken'], [400, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Zucchini, Kartoffeln'],
  pastinake: ['Pastinakensuppe', [[900, 'g', 'pastinake', 'in Scheiben'], [300, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Pastinaken, Kartoffeln'], topinambur: ['Topinambursuppe', [[800, 'g', 'topinambur', 'geschält, gewürfelt'], [300, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Topinambur, Kartoffeln'],
  steckruebe: ['Steckrübensuppe', [[900, 'g', 'steckruebe', 'geschält, gewürfelt'], [300, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Steckrüben, Kartoffeln'],
  champignon: ['Champignonsuppe', [[800, 'g', 'champignon', 'in Scheiben'], [400, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Champignons, Kartoffeln'], kohlrabi: ['Kohlrabisuppe', [[4, 'stk', 'kohlrabi', 'gewürfelt'], [400, 'g', 'kartoffel', 'geschält, gewürfelt']], 'Kohlrabi, Kartoffeln'],
}
const AUFSUPPE = { speck: 1, rlachs: 1, garnele: 1, feta: 1, kichererbse: 1, haehnchen: 1, schinken: 1, halloumi: 1, hack: 1, rtofu: 1 }
const cremesuppe = {
  name: 'Cremesuppe', max: 180,
  kombis: () => kreuz(Object.keys(CREME), Object.keys(AUFSUPPE), ['klassisch', 'curry', 'kokos']).filter(([g, p, s]) => !(s !== 'klassisch' && ['tomate', 'lauch', 'champignon', 'kohlrabi'].includes(g)) && !(s !== 'klassisch' && ['rlachs', 'schinken', 'speck', 'feta', 'halloumi'].includes(p)) && !(s === 'kokos' && ['hack'].includes(p)) && !(g === 'tomate' && ['rlachs', 'schinken'].includes(p))),
  baue(g, p, s) {
    const [n, z, t] = CREME[g], e = ew(p), zeit = auf5(30 + e.min), kokos = s === 'kokos'
    return {
      titel: `${kokos ? n.replace(/suppe$/, '-Kokos-Suppe') : s === 'curry' ? n.replace(/suppe$/, '-Curry-Suppe') : `Cremige ${n}`} mit ${pd(p)}`, info: 'Cremig püriert, mit etwas Herzhaftem obendrauf und Brot dazu. Davon wird man satt.', kueche: kokos ? 'asiatisch' : 'deutsch', l: 1.7 + (kokos ? 1 : s === 'curry' ? 0.6 : 0) + (P[p].l ?? 0) + (G[g]?.l ?? 0), zeit, aktiv: 15,
      z: [...z.map((x) => ['Suppe', ...x]), zwiebel('Suppe'), oel('Suppe', 2), ['Suppe', 4, 'tl', 'bruehe'], ...(s !== 'klassisch' ? [['Suppe', 1, 'el', 'curry']] : []), ['Suppe', ...(kokos ? [400, 'ml', 'kokosmilch'] : [150, 'g', 'frischkaese'])], ...pz(p, 'Obenauf'), ...bz('brot', 'Dazu')],
      schritte: [...e.vor, `Zwiebel ${e.fett} 3 Minuten anschwitzen.${s !== 'klassisch' ? ' Currypulver 30 Sekunden mitrösten.' : ''} ${t}, Brühe und ${kokos ? 700 : 1000} ml Wasser zugeben und 18 Minuten weich kochen.`, `${kokos ? 'Kokosmilch' : 'Frischkäse'} zugeben und alles fein pürieren. ${ABSCHMECKEN}`, `Brot rösten. ${p === 'schinken' ? 'Kochschinken in die Suppe geben.' : p === 'rlachs' ? 'Räucherlachs auf die Suppe legen.' : OBENAUF.includes(p) && p !== 'halloumi' ? P[p].nach : `${gross(pn(p))} auf die Suppe geben.`}`],
      anrichten: 'In tiefe Teller füllen und die Einlage in die Mitte setzen.', wissen: ['Kartoffeln machen die Suppe von allein sämig. Deshalb kommt sie ohne viel Sahne aus.', P[p].w].slice(g === 'tomate' ? 1 : 0), tipp: ['Zu dick? Einfach heißes Wasser zugeben. Zu dünn? Fünf Minuten offen einkochen.'], reste: 'Die Suppe hält 3 Tage und lässt sich einfrieren. Die Einlage frisch zubereiten.', arten: FISCH(p) ? [] : ['vorkochen'], geraete: ['herd', 'mixer'], kinder: true,
    }
  },
}
const chili = {
  name: 'Chili', max: 130,
  kombis: () => kreuz(['hack', 'putenhack', 'haehnchen', 'linsen', 'rtofu', 'kichererbse'], paare('mexikanisch').concat('paprika', 'mais', 'zucchini+moehre', 'moehre+paprika'), ['reis', 'brot', 'kartoffeln', 'nudeln']).filter(([, gg]) => !hat(gg, 'kirschtomate')),
  baue(p, gg, b) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), ohneFleisch = P[p].art === 'v', zeit = auf5(30 + e.min + pf.min)
    return {
      titel: `${ohneFleisch ? 'Chili' : 'Chili con Carne'} mit ${und([...(p === 'hack' ? [] : [pd(p)]), ...gd(gs), B[b].n])}`, info: 'Mild gewürzt und sämig gekocht. Wer es scharf mag, würzt am Tisch nach.', kueche: 'mexikanisch', l: 2 + mehr(gg) + lg(gs, P[p].l), zeit, aktiv: 20,
      z: [...pz(p, 'Topf', P[p].wuerfel), ...gz(gs, 'Topf', { paprika: 'gewürfelt', zucchini: 'gewürfelt', champignon: 'geviertelt' }), zwiebel('Topf', 2), knobi('Topf'), oel('Topf', 3), ['Topf', 2, 'el', 'tomatenmark'], ['Topf', 1, 'el', 'paprikapulver'], ['Topf', 2, 'tl', 'kreuzkuemmel'], ['Topf', 400, 'g', 'tomaten-dose'], ['Topf', 255, 'g', 'kidneybohne', 'abgespült'], ...bz(b)],
      schritte: [...e.vor, pf.text, 'Knoblauch, Tomatenmark, Paprikapulver und Kreuzkümmel 1 Minute mitrösten. Tomaten und 200 ml Wasser zugeben und 15 Minuten köcheln.', dabei(B[b].s), `Bohnen zugeben. ${e.nach} ${ABSCHMECKEN}`],
      anrichten: 'In Schalen geben, die Beilage dazu. Ein Klecks Joghurt passt gut.', wissen: ['Gewürze und Tomatenmark kurz anrösten: Daraus kommt die tiefe Farbe und der runde Geschmack.'], tipp: ['Ein Stück dunkle Schokolade zum Schluss macht das Chili noch runder.'], reste: 'Hält 4 Tage, wird täglich besser und lässt sich einfrieren.', arten: ['vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}
const gulasch = {
  name: 'Gulasch', max: 130,
  kombis: () => kreuz(['gulasch', 'pute'], ohne(gk('deutsch'), 'spinat', 'kirschtomate', 'blumenkohl', 'brokkoli', 'kohlrabi'), ['kartoffeln', 'nudeln', 'spaetzle', 'knoedel', 'pueree']),
  baue(p, gg, b) {
    const gs = gemuese(gg), rind = p === 'gulasch', zart = gs.filter((x) => x.gr === 'C'), fest = gs.filter((x) => x.gr !== 'C')
    return {
      titel: `${rind ? 'Gulasch' : 'Putengulasch'} mit ${und([...gd(gs), B[b].n])}`, info: rind ? 'Braucht Zeit, aber kaum Arbeit: Das Fleisch schmort von allein butterzart.' : 'Die schnelle Variante: Pute ist in einer halben Stunde zart.', kueche: 'deutsch', l: 1.5 + mehr(gg) + lg(gs), zeit: rind ? 120 : 50, aktiv: 30,
      z: [['Gulasch', 600, 'g', rind ? 'gulasch' : 'pute', rind ? undefined : 'in Würfeln'], ...gz(gs, 'Gulasch'), zwiebel('Gulasch', 3), oel('Gulasch', 2), ['Gulasch', 3, 'el', 'tomatenmark'], ['Gulasch', 2, 'el', 'paprikapulver'], ['Gulasch', 3, 'tl', 'bruehe'], ['Gulasch', 1, 'tl', 'majoran'], ...bz(b)],
      schritte: [`Fleisch trocken tupfen, salzen und im Öl in zwei Runden kräftig anbraten. ${rind ? '' : 'Herausnehmen.'}`.trim(), `Zwiebeln 6 Minuten mitbraten. Tomatenmark 1 Minute rösten, Paprikapulver einrühren und sofort mit ${rind ? 700 : 500} ml Wasser und der Brühe ablöschen. ${rind ? 'Majoran zugeben und zugedeckt 80 Minuten sanft schmoren.' : 'Majoran zugeben und 10 Minuten köcheln.'}`,
        fest.length ? `${gross(und(gn(fest)))} zugeben und 15 Minuten mitgaren.${rind ? '' : ' Pute zugeben und 8 Minuten gar ziehen lassen.'}` : rind ? 'Offen 10 Minuten einkochen, bis die Sauce sämig ist.' : 'Pute zugeben und 8 Minuten gar ziehen lassen.', ...(zart.length ? [koecheln(zart).zartText] : []), `${dabei(B[b].s)} Gulasch mit Salz und Pfeffer abschmecken.`],
      anrichten: 'Beilage auf tiefe Teller geben und das Gulasch darüberschöpfen.', wissen: [rind ? 'Schmorfleisch wird erst zäh und dann zart. Nach gut einer Stunde löst sich das Bindegewebe und macht die Sauce sämig.' : 'Pute braucht kein langes Schmoren. Sie kommt erst am Ende zurück, sonst wird sie trocken.'], tipp: ['So viele Zwiebeln wie möglich: Sie zerfallen und binden die Sauce ohne Mehl.'], reste: 'Hält 4 Tage und schmeckt aufgewärmt noch besser. Lässt sich einfrieren.', arten: ['hausmannskost', 'vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Hackfleisch: Frikadellen und Bällchen
const HACKTEIG = {
  gemischt: ['Frikadellen', [[500, 'g', 'hack-gemischt']], 'Hack', 0], rind: ['Rinderfrikadellen', [[500, 'g', 'hack-rind']], 'Hack', 0], pute: ['Putenfrikadellen', [[550, 'g', 'gefluegelhack']], 'Hack', 0.1],
  linsen: ['Linsenfrikadellen', [[530, 'g', 'linsen-dose', 'abgespült, gut abgetropft'], [80, 'g', 'haferflocken'], [100, 'g', 'reibekaese']], 'Linsen grob zerdrücken. Mit Haferflocken, Käse', 0.7], bohnen: ['Bohnenfrikadellen', [[510, 'g', 'kidneybohne', 'abgespült, gut abgetropft'], [80, 'g', 'haferflocken'], [100, 'g', 'reibekaese']], 'Kidneybohnen grob zerdrücken. Mit Haferflocken, Käse', 0.7],
}
const teig = (h) => { const [, , t] = HACKTEIG[h], v = ['linsen', 'bohnen'].includes(h); return v ? `${t}, Ei, Zwiebel, Senf, Salz und Pfeffer verkneten` : `${t} mit Ei, Zwiebel, Paniermehl, Senf, Salz und Pfeffer verkneten` }
const tz = (h, teil) => [...HACKTEIG[h][1].map((x) => [teil, ...x]), [teil, 1, 'stk', 'ei'], [teil, 1, 'stk', 'zwiebel', 'fein gewürfelt'], ...(['linsen', 'bohnen'].includes(h) ? [] : [[teil, 5, 'el', 'paniermehl']]), [teil, 1, 'el', 'senf']]
const hackRest = (h) => (['linsen', 'bohnen'].includes(h) ? 'Hält 3 Tage im Kühlschrank. In der Pfanne wieder knusprig braten.' : 'Frikadellen halten 3 Tage und schmecken auch kalt.')
const frikadellen = {
  name: 'Frikadellen', max: 360,
  kombis: () => kreuz(Object.keys(HACKTEIG), ohne(gk('deutsch'), 'mais'), ['senf', 'rahm', 'quark', 'tomate'], ['kartoffeln', 'pueree', 'reis']).filter(([, gg, s, b]) => !(b === 'reis' && ['quark', 'senf'].includes(s)) && !(s === 'tomate' && (hat(gg, 'kirschtomate') || b === 'pueree'))),
  baue(h, gg, s, b) {
    const gs = gemuese(gg), S = DAZU[s], pf = pfanne(gs, 'in der Butter', []), zeit = auf5(Math.max(12 + 12 + S.min + 8, B[b].zeit + 10, pf.min + 25))
    return {
      titel: `${HACKTEIG[h][0]} mit ${und([S.n, ...gd(gs), B[b].n])}`, info: `Außen kross, innen saftig, dazu ${und([...gn(gs), B[b].n])}, wie es sich gehört.`, kueche: 'deutsch', l: 1.3 + mehr(gg) + lg(gs, HACKTEIG[h][3]), zeit, aktiv: zeit - 5,
      z: [...tz(h, 'Frikadellen'), oel('Frikadellen', 3), ...gz(gs, 'Gemüse'), ['Gemüse', 1, 'el', 'butter'], ...S.z.map((x) => [S.n, ...x]), ...bz(b)],
      schritte: [`${teig(h)}. Mit feuchten Händen zu flachen Frikadellen formen, etwa 2 pro Person.`, B[b].s, `${dabei(pf.text)} Salzen und warm halten.`, 'Frikadellen im Öl bei mittlerer Hitze je Seite 6 Minuten braten, bis sie durchgegart sind. Herausnehmen.', S.s],
      anrichten: 'Beilage und Gemüse auf die Teller geben, die Frikadellen danebenlegen.', wissen: [['linsen', 'bohnen'].includes(h) ? 'Die Haferflocken ziehen Feuchtigkeit. Fünf Minuten Ruhe, und der Teig hält beim Braten zusammen.' : 'Nur so lange kneten, bis alles verbunden ist. Zu viel Kneten macht Frikadellen fest.', gs[0].w], tipp: ['Mit feuchten Händen formen, dann klebt nichts.', B[b].t], reste: hackRest(h), arten: ['hausmannskost', 'vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}
const KLOPS = {
  tomate: ['in Tomatensauce', [[500, 'g', 'passata'], [2, 'tl', 'oregano'], [2, 'zehe', 'knoblauch', 'gehackt']], 'Knoblauch kurz mitbraten. Passierte Tomaten, Oregano und 100 ml Wasser zugeben, salzen und aufkochen.', 'italienisch', 0],
  rahm: ['in Rahmsauce', [[200, 'ml', 'sahne'], [3, 'tl', 'bruehe'], [1, 'el', 'staerke']], 'Brühe, Sahne und 300 ml Wasser zugeben und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren und einrühren.', 'deutsch', 0.1],
  kapern: ['in Kapernsauce', [[40, 'g', 'kaper'], [200, 'ml', 'sahne'], [3, 'tl', 'bruehe'], [1, 'el', 'staerke'], [0.5, 'stk', 'zitrone']], 'Brühe, Sahne und 300 ml Wasser zugeben und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren und einrühren. Kapern und Zitronensaft zugeben.', 'deutsch', 0.4],
  curry: ['in milder Currysauce', [[200, 'ml', 'kokosmilch'], [1, 'el', 'curry'], [3, 'tl', 'bruehe'], [1, 'el', 'staerke']], 'Currypulver 30 Sekunden mitrösten. Brühe, Kokosmilch und 250 ml Wasser zugeben und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren und einrühren.', 'indisch', 0.8],
  paprika: ['in Paprikasauce', [[150, 'g', 'saure-sahne'], [1, 'el', 'paprikapulver'], [2, 'el', 'tomatenmark'], [3, 'tl', 'bruehe']], 'Tomatenmark 1 Minute mitrösten. Paprikapulver einrühren und sofort Brühe und 350 ml Wasser zugeben. Aufkochen, die saure Sahne glatt rühren und einrühren.', 'balkan', 0.2],
}
const hackbaellchen = {
  name: 'Hackbällchen in Sauce', max: 380,
  kombis: () => kreuz(['gemischt', 'rind', 'pute'], ohne(gk('deutsch', 'mediterran'), 'mais', 'rosenkohl', 'aubergine'), Object.keys(KLOPS), ['reis', 'kartoffeln', 'nudeln', 'pueree', 'spaetzle', 'couscous']).filter(([, gg, s, b]) => !(s === 'tomate' && (hat(gg, 'kirschtomate') || ['pueree', 'spaetzle'].includes(b))) && !(b === 'couscous' && !['tomate', 'paprika', 'curry'].includes(s)) && !(s === 'kapern' && !['reis', 'kartoffeln', 'pueree'].includes(b)) && !(s === 'curry' && b !== 'reis' && b !== 'couscous') && !(b === 'spaetzle' && s !== 'rahm')),
  baue(h, gg, s, b) {
    const gs = gemuese(gg), [n, z, t, k, l] = KLOPS[s], pf = pfanne(gs, 'im Bratfett', []), zeit = auf5(Math.max(14 + 8 + pf.min + 12, B[b].zeit + 5))
    return {
      titel: `${h === 'pute' ? 'Putenbällchen' : h === 'rind' ? 'Rinderhackbällchen' : 'Hackbällchen'} ${n} mit ${und([...gd(gs), B[b].n])}`, info: 'Saftige Bällchen, die in der Sauce fertig garen und ihr den Geschmack geben.', kueche: k, l: 1.7 + mehr(gg) + l + lg(gs, B[b].l, HACKTEIG[h][3]), zeit, aktiv: zeit - 5,
      z: [...tz(h, 'Bällchen'), oel('Bällchen', 2), ...gz(gs, 'Sauce'), ...z.map((x) => ['Sauce', ...x]), ...bz(b)],
      schritte: [`${teig(h)} und zu walnussgroßen Bällchen formen.`, ...(kurz(b) ? [] : [B[b].s]), 'Bällchen im Öl 6 Minuten rundum braun braten und herausnehmen.', pf.text, ...(kurz(b) ? [dabei(B[b].s)] : []), `${t} Bällchen hineinlegen und 8 Minuten bei kleiner Hitze gar ziehen lassen. ${ABSCHMECKEN}`],
      anrichten: 'Beilage auf die Teller geben, Bällchen und Sauce darüber.', wissen: ['Der Bratsatz vom Hack ist das Beste an der Sauce. Also nicht auswischen, sondern darin weiterkochen.', gs[0].w], tipp: ['Alle Bällchen gleich groß formen, dann sind sie gleichzeitig gar.', B[b].t], reste: 'Hält 3 Tage und lässt sich gut einfrieren.', arten: ['hausmannskost', 'vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}
const PANADE = {
  haehnchen: ['Hähnchenschnitzel', [[600, 'g', 'haehnchenbrust', 'flach geschnitten']], 'Hähnchen', 4, 0], pute: ['Putenschnitzel paniert', [[600, 'g', 'pute', 'in dünnen Schnitzeln']], 'Pute', 4, 0], schwein: ['Paniertes Schnitzel', [[600, 'g', 'schnitzel']], 'Schnitzel', 3, -0.2],
  seelachs: ['Panierter Fisch', [[700, 'g', 'seelachs', 'aufgetaut']], 'Seelachs', 4, 0], kohlrabi: ['Kohlrabischnitzel', [[4, 'stk', 'kohlrabi', 'in 1 cm dicken Scheiben, 8 Minuten vorgekocht'], [80, 'g', 'hartkaese']], 'Kohlrabi', 4, 0.6], halloumi: ['Panierter Grillkäse', [[400, 'g', 'halloumi', 'in Scheiben']], 'Grillkäse', 3, 0.5],
}
const schnitzel = {
  name: 'Paniertes Schnitzel', max: 320,
  kombis: () => kreuz(Object.keys(PANADE), ohne(gk('deutsch'), 'mais'), ['quark', 'senf', 'gurke', 'joghurt'], ['kartoffeln', 'pueree', 'bandnudeln']).filter(([p, gg, d, b]) => !(p === 'kohlrabi' && hat(gg, 'kohlrabi')) && !(b === 'bandnudeln' && !['haehnchen', 'schwein', 'pute'].includes(p)) && !(d === 'senf' && p === 'halloumi') && !(b === 'bandnudeln' && d !== 'quark')),
  baue(p, gg, d, b) {
    const gs = gemuese(gg), [n, z, w, min, l] = PANADE[p], pf = pfanne(gs, 'in der Butter', []), zeit = auf5(Math.max(12 + min * 2 + 6, B[b].zeit + 8, pf.min + 24))
    return {
      titel: `${n} mit ${und([...gd(gs), B[b].n])}`, info: `Selbst paniert und knusprig gebraten. Dazu ${DIP[d].n}.`, kueche: 'deutsch', l: 1.3 + mehr(gg) + l + lg(gs), zeit, aktiv: zeit - 5,
      z: [...z.map((x) => ['Schnitzel', ...x]), ['Schnitzel', 4, 'el', 'mehl'], ['Schnitzel', 2, 'stk', 'ei'], ['Schnitzel', 80, 'g', 'paniermehl'], oel('Schnitzel', 4), ...gz(gs, 'Gemüse'), ['Gemüse', 1, 'el', 'butter'], ...dz(d), ...bz(b)],
      schritte: [`${B[b].s} ${DIP[d].s}`, `${w} trocken tupfen und salzen. Erst in Mehl, dann in verquirltem Ei und zuletzt in Paniermehl${p === 'kohlrabi' ? ' mit dem Hartkäse' : ''} wenden.`, `${pf.text} Salzen und warm halten.`, `${w} im heißen Öl je Seite ${min} Minuten goldbraun braten und auf Küchenpapier abtropfen lassen.`],
      anrichten: 'Alles nebeneinander anrichten, damit die Panade knusprig bleibt.', wissen: ['Die Panade nicht andrücken. Locker sitzend bläht sie sich auf und wird knusprig.', 'Das Öl muss heiß sein, bevor das Schnitzel hineinkommt. Sonst saugt sich die Panade voll.'], tipp: ['Nach dem Panieren sofort braten, sonst weicht die Hülle durch.', B[b].t], reste: p === 'seelachs' ? REST.f : 'Hält 2 Tage. Im Ofen wieder knusprig backen.', arten: ['hausmannskost'], geraete: ['herd'], kinder: true,
    }
  },
}
const fischstaebchen = {
  name: 'Fischstäbchen', max: 90,
  kombis: () => kreuz(ohne(gk('deutsch'), 'mais'), ['quark', 'senf', 'gurke'], ['kartoffeln', 'pueree']),
  baue(gg, d, b) {
    const gs = gemuese(gg), pf = pfanne(gs, 'in der Butter', []), zeit = auf5(Math.max(B[b].zeit + 5, pf.min + 18))
    return {
      titel: `Fischstäbchen mit ${und([...gd(gs), B[b].n])}`, info: `Fischstäbchen aus der Packung, dazu selbst gerührter ${DIP[d].n}.`, kueche: 'deutsch', l: 1 + mehr(gg) * 0.5 + lg(gs), zeit, aktiv: zeit - 5,
      z: [['Pfanne', 24, 'stk', 'fischstaebchen'], oel('Pfanne', 3), ...gz(gs, 'Gemüse'), ['Gemüse', 1, 'el', 'butter'], ...dz(d), ...bz(b)], schritte: [B[b].s, `${pf.text} Salzen.`, 'Fischstäbchen im Öl rundum 9 Minuten goldbraun braten.', DIP[d].s],
      anrichten: 'Alles nebeneinander auf die Teller legen, den Dip in die Mitte.', wissen: ['Fischstäbchen direkt gefroren in die Pfanne geben. Aufgetaut zerfallen sie.', gs[0].w], tipp: ['Im Ofen bei 220 °C werden sie mit weniger Fett genauso knusprig.'], reste: REST.f, arten: ['hausmannskost'], geraete: ['herd'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Reis und Getreide
const REIS = {
  tomate: ['Tomatenreis', [[400, 'g', 'tomaten-dose'], [1, 'tl', 'oregano'], [2, 'tl', 'bruehe']], null, 400, 'mediterran', 0], paprika: ['Paprikareis', [[1, 'el', 'paprikapulver'], [2, 'el', 'tomatenmark'], [3, 'tl', 'bruehe']], 'Tomatenmark, Paprikapulver', 600, 'balkan', 0.1],
  curry: ['Curryreis', [[1, 'el', 'curry'], [3, 'tl', 'bruehe'], [150, 'g', 'joghurt']], 'Currypulver', 600, 'indisch', 0.5], gemuese: ['Gemüsereis', [[3, 'tl', 'bruehe'], [1, 'bund', 'petersilie', 'gehackt'], [1, 'el', 'butter']], null, 620, 'deutsch', -0.2],
}
const reistopf = {
  name: 'Reispfanne aus einem Topf', max: 340,
  kombis: () => kreuz(['haehnchen', 'pute', 'hack', 'putenhack', 'schinken', 'garnele', 'seelachs', 'thunfisch', 'lachs', 'feta', 'kichererbse', 'kidney', 'weisse', 'rtofu'], ohne(gk('mediterran', 'deutsch', 'mexikanisch'), 'rosenkohl', 'wirsing'), Object.keys(REIS)).filter(([p, gg, s]) => !(s === 'tomate' && (hat(gg, 'kirschtomate') || ['schinken', 'lachs'].includes(p))) && !(s === 'curry' && ['schinken', 'feta', 'thunfisch', 'weisse', 'kidney', 'hack'].includes(p)) && !(s === 'gemuese' && ['hack', 'kidney', 'rtofu', 'kichererbse'].includes(p)) && !(s === 'paprika' && ['lachs', 'seelachs', 'thunfisch', 'garnele'].includes(p))),
  baue(p, gg, s) {
    const gs = gemuese(gg), e = ew(p), k = koecheln(gs), fest = [...k.hart, ...k.mittel], [n, z, t, ml, kueche, l] = REIS[s], oben = OBENAUF.includes(p), zeit = auf5(23 + e.min + k.zart.length * 3 + (p === 'seelachs' ? 6 : 3)), fertig = s === 'curry' ? ' Joghurt als Klecks dazugeben.' : s === 'gemuese' ? ' Butter und Petersilie unterheben.' : ''
    return {
      titel: `${n} mit ${und([...(oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])}`, info: 'Alles gart zusammen in einem Topf, und der Reis nimmt den ganzen Geschmack auf.', kueche, l: 1.8 + mehr(gg) + l + lg(gs, P[p].l), zeit, aktiv: 15,
      z: [['Topf', 260, 'g', 'reis'], ...(oben ? [] : pz(p, 'Topf', P[p].wuerfel)), ...gz(gs, 'Topf', { paprika: 'gewürfelt', zucchini: 'gewürfelt', moehre: 'klein gewürfelt' }), zwiebel('Topf'), oel('Topf', 2, 'olivenoel'), ...z.map((x) => ['Topf', ...x]), ...(oben ? pz(p, 'Obenauf') : [])],
      schritte: [...e.vor, `${gross(und(['Zwiebel', ...gn(fest)]))} ${e.fett} 4 Minuten anbraten. Reis${t ? `, ${t}`.replace(/, ([^,]*)$/, ' und $1') : ''} 1 Minute mitbraten.`, `${s === 'tomate' ? 'Tomaten, Oregano, Brühe' : 'Brühe'} und ${ml} ml Wasser zugeben, aufkochen und zugedeckt bei kleiner Hitze 16 Minuten garen.`, `${k.zartText ? `${k.zartText} ` : ''}${oben ? '' : e.nach.replace('in die Sauce legen', 'auf den Reis legen')}`.trim() || 'Den Topf vom Herd nehmen und 3 Minuten ruhen lassen.', `${ABSCHMECKEN}${fertig}${oben ? ` ${e.nach}` : ''}`],
      anrichten: 'Den Reis mit einer Gabel auflockern und in tiefe Teller geben.', wissen: ['Der Deckel bleibt zu, bis der Reis gar ist. Jeder Blick in den Topf kostet Dampf und damit Zeit.', P[p].w], tipp: ['Ist der Reis noch hart, aber die Flüssigkeit weg: 50 ml heißes Wasser zugeben und 3 Minuten ruhen lassen.', gs[0].t], reste: FISCH(p) ? REST.f : REST.m, arten: FISCH(p) ? ['topf'] : ['topf', 'vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}
const risotto = {
  name: 'Risotto', max: 200,
  kombis: () => kreuz(['parmesan', 'haehnchen', 'garnele', 'lachs', 'rlachs', 'schinken', 'speck', 'feta', 'weisse', 'kabeljau'], ohne(gk('mediterran', 'besonders'), 'aubergine', 'steckruebe').concat(['kuerbis', 'kuerbis+spinat', 'kuerbis+lauch', 'lauch+erbsen', 'champignon+lauch', 'moehre+erbsen', 'lauch+spinat'])),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), k = koecheln(gs), fest = [...k.hart, ...k.mittel], kase = p === 'parmesan', oben = OBENAUF.includes(p) && !kase, zeit = auf5(28 + e.min + k.zart.length * 3 + (p === 'kabeljau' ? 6 : 0))
    return {
      titel: `Risotto mit ${und([...(oben || kase ? [] : [pd(p)]), ...gd(gs), ...(oben || kase ? [pd(p)] : [])])}`, info: 'Cremig allein durch Rühren und die Stärke im Reis, ganz ohne Sahne.', kueche: 'italienisch', l: 2.2 + mehr(gg) + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Risotto', 320, 'g', 'risottoreis'], ...(oben || kase ? [] : pz(p, 'Risotto', P[p].wuerfel)), ...gz(gs, 'Risotto', { zucchini: 'gewürfelt', paprika: 'gewürfelt', moehre: 'fein gewürfelt' }), zwiebel('Risotto'), oel('Risotto', 2, 'olivenoel'), ['Risotto', 4, 'tl', 'bruehe'], ['Risotto', kase ? 120 : 50, 'g', 'hartkaese'], ['Risotto', 1, 'el', 'butter'], ...(oben ? pz(p, 'Obenauf') : [])],
      schritte: [...e.vor, `${gross(und(['Zwiebel', ...gn(fest)]))} ${e.fett} 4 Minuten anschwitzen. Reis 1 Minute mitrühren. Brühe in 1100 ml heißem Wasser auflösen.`, 'Die Brühe nach und nach angießen und immer wieder rühren, bis der Reis nach etwa 18 Minuten cremig und bissfest ist.', `${k.zartText ? `${k.zartText} ` : ''}${oben || kase ? '' : e.nach.replace('in die Sauce legen', 'auf den Reis legen')}`.trim() || 'Den Topf vom Herd ziehen und das Risotto 1 Minute ruhen lassen.', `Butter und Hartkäse unterrühren. ${ABSCHMECKEN}${oben ? ` ${e.nach}` : ''}`],
      anrichten: 'Sofort auf flache Teller geben. Gutes Risotto läuft langsam auseinander.', wissen: ['Rühren löst die Stärke vom Reiskorn, und die macht das Risotto cremig. Deshalb den Reis nie waschen.'], tipp: ['Die Brühe muss heiß sein. Kalte stoppt den Garvorgang bei jeder Kelle.'], reste: FISCH(p) ? REST.f : 'Hält 2 Tage. Mit einem Schuss Wasser erwärmen.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
const reisauflauf = {
  name: 'Reisauflauf', max: 170,
  kombis: () => kreuz(['hack', 'putenhack', 'haehnchen', 'thunfisch', 'feta', 'mozzarella', 'kidney', 'schinken'], ohne(gk('mediterran', 'mexikanisch', 'deutsch'), 'fenchel', 'rosenkohl', 'kirschtomate', 'kohlrabi'), ['tomate', 'rahm']).filter(([p, , s]) => !(s === 'rahm' && ['feta', 'mozzarella', 'kidney', 'hack'].includes(p)) && !(s === 'tomate' && p === 'schinken')),
  baue(p, gg, s) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), tom = s === 'tomate', oben = OBENAUF.includes(p)
    return {
      titel: `${tom ? 'Reisauflauf' : 'Cremiger Reisauflauf'} mit ${und([...(oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])}`, info: 'Saftiger Reis unter einer goldbraunen Haube.', kueche: 'mediterran', l: 1.8 + mehr(gg) + lg(gs, P[p].l), zeit: 50, aktiv: 25,
      z: [['Auflauf', 240, 'g', 'reis'], ...(oben ? [] : pz(p, 'Auflauf')), ...gz(gs, 'Auflauf'), zwiebel('Auflauf'), oel('Auflauf', 2, 'olivenoel'), ...(tom ? [['Auflauf', 500, 'g', 'passata'], ['Auflauf', 2, 'tl', 'oregano']] : [['Auflauf', 200, 'g', 'frischkaese'], ['Auflauf', 200, 'ml', 'milch'], ['Auflauf', 2, 'tl', 'bruehe']]), ...(oben ? pz(p, 'Obenauf') : [['Obenauf', 120, 'g', 'reibekaese']])],
      schritte: [`${B.reis.s} ${OFEN}`, ...e.vor, pf.text, `${tom ? 'Passierte Tomaten, Oregano, Salz und 100 ml Wasser' : 'Frischkäse, Milch, Brühe und Pfeffer'} verrühren. Mit Reis${oben ? '' : `, ${pn(p)}`} und Gemüse in einer Auflaufform mischen.`, `${oben ? `${pn(p)} darauf verteilen` : 'Mit Käse bestreuen'} und 18 Minuten backen, bis die Oberfläche goldbraun ist.`],
      anrichten: 'Kurz stehen lassen, dann mit einem großen Löffel portionieren.', wissen: ['Der Reis darf beim Mischen noch bissfest sein. Den Rest erledigen Sauce und Ofenhitze.', gs[0].w], tipp: ['Ein gutes Ziel für Reis vom Vortag: Dann ist der Auflauf in 35 Minuten fertig.'], reste: FISCH(p) ? REST.f : REST.m, arten: FISCH(p) ? ['hausmannskost'] : ['hausmannskost', 'vorkochen'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}
const KORN = {
  tomate: [[[2, 'el', 'tomatenmark'], [1, 'tl', 'oregano'], [2, 'tl', 'bruehe']], 'Tomatenmark und Oregano 1 Minute mitrösten.', 'mediterran', 0], zitrone: [[[1, 'stk', 'zitrone'], [1, 'bund', 'petersilie', 'gehackt'], [2, 'tl', 'bruehe']], null, 'griechisch', 0.2], orient: [[[2, 'tl', 'kreuzkuemmel'], [1, 'tl', 'paprikapulver'], [1, 'prise', 'zimt'], [2, 'tl', 'bruehe']], 'Kreuzkümmel, Paprikapulver und Zimt 30 Sekunden mitrösten.', 'orientalisch', 0.5],
}
const kornpfanne = {
  name: 'Couscous- und Bulgurpfanne', max: 160,
  kombis: () => kreuz(['couscous', 'bulgur'], ['haehnchen', 'pute', 'hack', 'putenhack', 'garnele', 'lachs', 'thunfisch', 'feta', 'halloumi', 'kichererbse', 'weisse', 'linsen', 'rtofu'], gk('mediterran'), Object.keys(KORN)).filter(([, p, , s]) => !(s === 'orient' && ['garnele', 'lachs', 'thunfisch', 'weisse', 'rtofu'].includes(p)) && !(s === 'zitrone' && ['hack', 'putenhack', 'rtofu', 'linsen'].includes(p))),
  baue(b, p, gg, s) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), [z, t, kueche, l] = KORN[s], oben = OBENAUF.includes(p), c = b === 'couscous', zeit = auf5(6 + e.min + pf.min + (c ? 8 : 15))
    return {
      titel: `${s === 'orient' ? 'Orientalische ' : ''}${c ? 'Couscous-Pfanne' : 'Bulgur-Pfanne'} mit ${und([...(oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])}`, info: c ? 'Couscous quillt in der Pfanne mit, mehr Arbeit ist es nicht.' : 'Bulgur gart in der Pfanne mit und saugt die Gewürze auf.', kueche, l: 2.3 + mehr(gg) + l + lg(gs, P[p].l, c ? 0 : 0.2), zeit, aktiv: zeit - (c ? 5 : 10),
      z: [['Pfanne', 260, 'g', b], ...(oben ? [] : pz(p, 'Pfanne')), ...gz(gs, 'Pfanne'), zwiebel('Pfanne'), knobi('Pfanne'), oel('Pfanne', 3, 'olivenoel'), ...z.map((x) => ['Pfanne', ...x]), ...(oben ? pz(p, 'Obenauf') : []), ['Dazu', 200, 'g', 'joghurt']],
      schritte: [...e.vor, pf.text, `Knoblauch kurz mitbraten. ${t ? `${t} ` : ''}${c ? 'Couscous, Brühe und 350 ml heißes Wasser zugeben, vom Herd nehmen und zugedeckt 6 Minuten quellen lassen.' : 'Bulgur, Brühe und 550 ml Wasser zugeben, aufkochen und zugedeckt bei kleiner Hitze 12 Minuten garen.'}`, `${oben ? '' : `${e.nach} `}${s === 'zitrone' ? 'Zitronensaft und Petersilie unterheben. ' : ''}${ABSCHMECKEN}${oben ? ` ${e.nach}` : ''} Joghurt dazu reichen.`],
      anrichten: 'Mit einer Gabel auflockern, auf die Teller geben und den Joghurt daneben.', wissen: [c ? 'Couscous ist vorgegart. Er braucht nur heiße Flüssigkeit und ein paar Minuten Ruhe.' : 'Bulgur ist vorgekochter Weizen. Er bleibt körnig und macht länger satt als heller Reis.', gs[0].w], tipp: [B[b].t, P[p].t], reste: rest(p), arten: FISCH(p) ? ['topf'] : ['topf', 'vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Schupfnudeln, Spätzle, Maultaschen
const SCHWAB = { rahm: ['Rahmsauce', [[150, 'ml', 'sahne'], [2, 'tl', 'bruehe']], 'Sahne, Brühe und 100 ml Wasser zugeben und 2 Minuten einkochen.'], senf: ['Senfsauce', [[150, 'g', 'creme-fraiche'], [1, 'el', 'senf'], [1, 'tl', 'bruehe']], 'Crème fraîche, Senf, Brühe und 100 ml Wasser verrühren, zugeben und kurz erhitzen.'], pur: [null, [[1, 'el', 'butter'], [1, 'bund', 'schnittlauch', 'in Röllchen']], 'Butter und Schnittlauch unterheben.'] }
const SCHW = {
  schupfnudel: ['Schupfnudelpfanne', 900, 'Schupfnudeln in einem Drittel vom Öl 8 Minuten goldbraun braten und herausnehmen.', 'Schupfnudeln', ['haehnchen', 'pute', 'schinken', 'speck', 'lachs', 'feta', 'rtofu', 'hack', 'schwein']],
  spaetzle: ['Spätzlepfanne', 800, 'Spätzle in einem Drittel vom Öl 5 Minuten goldbraun braten und herausnehmen.', 'Spätzle', ['haehnchen', 'pute', 'schinken', 'speck', 'rind', 'schwein', 'hack', 'rtofu', 'filet']],
}
const schwabenpfanne = {
  name: 'Schupfnudel- und Spätzlepfanne', max: 320,
  kombis: () => Object.entries(SCHW).flatMap(([b, x]) => kreuz([b], x[4], ohne(gk('deutsch'), 'mais', 'kirschtomate', 'kohlrabi'), Object.keys(SCHWAB))),
  baue(b, p, gg, s) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, 'im restlichen Öl'), [n, m, t, w] = SCHW[b], [sn, z, st] = SCHWAB[s], oben = OBENAUF.includes(p), zeit = auf5(10 + (b === 'schupfnudel' ? 8 : 5) + e.min + pf.min)
    return {
      titel: `${n} mit ${und([...(oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])}${sn ? ` in ${sn}` : ''}`, info: `${w} aus dem Kühlregal werden in der Pfanne knusprig, ganz ohne Kochen.`, kueche: 'deutsch', l: 1.5 + mehr(gg) + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Pfanne', m, 'g', b], ...(oben ? [] : pz(p, 'Pfanne')), ...gz(gs, 'Pfanne'), zwiebel('Pfanne'), oel('Pfanne', 3), ...z.map((x) => ['Pfanne', ...x]), ...(oben ? pz(p, 'Obenauf') : [])],
      schritte: [t, ...e.vor.map((x) => x.replace('in der Hälfte vom Öl', 'in etwas Öl')), pf.text, `${st}${oben ? '' : ` ${e.nach}`}`, `${w} unterheben, mit Salz und Pfeffer abschmecken.${oben ? ` ${e.nach}` : ''}`], anrichten: 'Aus der Pfanne direkt auf die Teller geben.', wissen: [`${w} erst allein anbraten und dann herausnehmen. So bleiben sie knusprig, wenn alles andere gart.`, gs[0].w], tipp: [gs.at(-1).t, P[p].t], reste: rest(p), arten: FISCH(p) ? ['hausmannskost', 'topf'] : ['hausmannskost', 'topf'], geraete: ['herd'], kinder: true,
    }
  },
}
const kaesespaetzle = {
  name: 'Käsespätzle und Maultaschen', max: 150,
  kombis: () => kreuz(['kaese'], ohne(gk('deutsch'), 'mais', 'kirschtomate')).concat(kreuz(['maultasche'], ohne(gk('deutsch'), 'mais'), ['ei', 'zwiebel', 'tomate'])).filter(([, gg, s]) => !(s === 'tomate' && hat(gg, 'kirschtomate', 'rosenkohl'))),
  baue(art, gg, s) {
    const gs = gemuese(gg), pf = pfanne(gs, art === 'kaese' ? 'im Öl' : 'im restlichen Öl'), zeit = auf5(art === 'kaese' ? 20 + pf.min : 16 + pf.min)
    if (art === 'kaese') return {
      titel: `Käsespätzle mit ${und(gd(gs))}`, info: `Viel Käse, gebratene Zwiebeln und ${und(gn(gs))} dazu.`, kueche: 'deutsch', l: 1.3 + mehr(gg) + lg(gs), zeit, aktiv: zeit - 5, z: [['Pfanne', 800, 'g', 'spaetzle'], ...gz(gs, 'Pfanne'), zwiebel('Pfanne', 2), oel('Pfanne', 2), ['Pfanne', 200, 'g', 'reibekaese'], ['Pfanne', 1, 'prise', 'muskat']],
      schritte: [pf.text, 'Spätzle in Salzwasser 3 Minuten erhitzen und tropfnass zum Gemüse geben.', 'Käse und Muskat unterheben und zugedeckt 3 Minuten schmelzen lassen. Mit Salz und Pfeffer abschmecken.'], anrichten: 'Heiß aus der Pfanne servieren, solange der Käse Fäden zieht.', wissen: ['Ein Rest Kochwasser an den Spätzle macht den Käse cremig. Trocken würde er klumpen.'], tipp: ['Bergkäse oder Emmentaler schmecken kräftiger als junger Gouda.'], reste: REST.v, arten: ['hausmannskost'], geraete: ['herd'], kinder: true,
    }
    const X = { ei: ['Ei', [[6, 'stk', 'ei'], [4, 'el', 'milch']], 'Eier mit Milch, Salz und Pfeffer verquirlen, darübergießen und 3 Minuten stocken lassen.'], zwiebel: ['Käse und Röstzwiebeln', [[150, 'g', 'reibekaese'], [2, 'stk', 'zwiebel', 'in Ringen']], 'Zwiebelringe vom Rand her 4 Minuten mitbraten. Käse darüberstreuen und zugedeckt 2 Minuten schmelzen lassen.'], tomate: ['Tomatensauce', [[500, 'g', 'passata'], [1, 'tl', 'majoran'], [60, 'g', 'hartkaese']], 'Passierte Tomaten und Majoran zugeben, salzen und 5 Minuten köcheln. Mit Hartkäse bestreuen.'] }[s]
    return {
      titel: `Gebratene Maultaschen mit ${und([...gd(gs), X[0]])}`, info: 'Gemüsemaultaschen in Streifen geschnitten und goldbraun gebraten.', kueche: 'deutsch', l: 1.4 + mehr(gg) + lg(gs), zeit, aktiv: zeit - 5, z: [['Pfanne', 1080, 'g', 'maultasche', 'in Streifen'], ...gz(gs, 'Pfanne'), ...(s === 'zwiebel' ? [] : [zwiebel('Pfanne')]), oel('Pfanne', 3), ...X[1].map((x) => ['Dazu', ...x])],
      schritte: ['Maultaschen in der Hälfte vom Öl 5 Minuten goldbraun braten und herausnehmen.', s === 'zwiebel' ? pfanne(gs, 'im restlichen Öl', []).text || pf.text : pf.text, `${s === 'ei' ? 'Maultaschen unterheben. ' : ''}${X[2]}${s === 'ei' ? '' : ' Maultaschen unterheben.'}`, ABSCHMECKEN], anrichten: 'Aus der Pfanne auf die Teller geben und etwas Pfeffer darübermahlen.', wissen: ['Streifen haben mehr Schnittfläche als ganze Maultaschen. Dort entsteht die Kruste.', gs[0].w], tipp: ['Kalt geschnittene Maultaschen zerfallen nicht.'], reste: 'Hält 2 Tage. In der Pfanne wieder erhitzen.', arten: ['hausmannskost', 'topf'], geraete: ['herd'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Wraps, Fladenbrot, Burger
const WG = () => [...new Set([...paare('mexikanisch'), ...ohne(gk('mediterran'), 'fenchel', 'bohnen', 'lauch'), 'paprika', 'mais', 'spitzkohl+moehre', 'spitzkohl+paprika'])]
const wraps = {
  name: 'Wraps', max: 300,
  kombis: () => kreuz(['haehnchen', 'pute', 'hack', 'putenhack', 'garnele', 'thunfisch', 'kidney', 'kichererbse', 'halloumi', 'feta', 'rtofu'], WG(), ['joghurt', 'salsa']).filter(([p, gg, s]) => !(s === 'salsa' && ['thunfisch', 'feta', 'halloumi'].includes(p))),
  baue(p, gg, s) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), zeit = auf5(12 + e.min + pf.min)
    return {
      titel: `Wraps mit ${und([pd(p), ...gd(gs)])}`, info: `Heiße Füllung aus der Pfanne, dazu ${s === 'salsa' ? 'Tomatensalsa und Käse' : 'kühler Joghurt-Dip'}, alles eingerollt.`, kueche: 'mexikanisch', l: 2.1 + mehr(gg) * 0.7 + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Füllung', 8, 'stk', 'wrap'], ...pz(p, 'Füllung'), ...gz(gs, 'Füllung'), zwiebel('Füllung'), oel('Füllung', 2), ['Füllung', 2, 'tl', 'paprikapulver'], ['Füllung', 1, 'tl', 'kreuzkuemmel'], ...(s === 'salsa' ? [['Sauce', 200, 'g', 'salsa'], ['Sauce', 100, 'g', 'reibekaese']] : dz('joghurt', 'Sauce'))],
      schritte: [...e.vor, `${pf.text} Paprikapulver und Kreuzkümmel kurz mitrösten. ${e.nach} ${ABSCHMECKEN}`, ...(s === 'salsa' ? [] : [DIP.joghurt.s]), 'Wraps in einer trockenen Pfanne je Seite 30 Sekunden erwärmen.', `Mit ${s === 'salsa' ? 'Salsa, Käse' : 'Joghurt-Dip'} und der Füllung belegen und fest einrollen.`],
      anrichten: 'Schräg halbieren und mit der Schnittfläche nach oben legen.', wissen: ['Warme Wraps lassen sich rollen, kalte brechen. Ein paar Sekunden in der Pfanne reichen.', P[p].w], tipp: ['Zuerst die Seiten einklappen, dann von unten rollen. So fällt nichts heraus.'], reste: FISCH(p) ? REST.f : 'Die Füllung hält 3 Tage im Kühlschrank.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
const wrapauflauf = {
  name: 'Enchiladas', max: 130,
  kombis: () => kreuz(['haehnchen', 'hack', 'putenhack', 'kidney', 'linsen', 'thunfisch', 'ricotta', 'pute'], WG().filter((gg) => !hat(gg, 'kirschtomate'))),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett)
    return {
      titel: `Enchiladas mit ${und([pd(p), ...gd(gs)])}`, info: 'Gefüllte Wraps, mit Tomatensauce übergossen und mit Käse überbacken.', kueche: 'mexikanisch', l: 2.3 + mehr(gg) * 0.7 + lg(gs, P[p].l), zeit: 45, aktiv: 25,
      z: [['Füllung', 8, 'stk', 'wrap'], ...pz(p, 'Füllung'), ...gz(gs, 'Füllung'), zwiebel('Füllung'), oel('Füllung', 2), ['Füllung', 2, 'tl', 'paprikapulver'], ['Obenauf', 500, 'g', 'passata'], ['Obenauf', 1, 'tl', 'oregano'], ['Obenauf', 120, 'g', 'reibekaese']],
      schritte: [OFEN, ...e.vor, `${pf.text} Paprikapulver kurz mitrösten. ${p === 'ricotta' ? 'Vom Herd nehmen und den Ricotta unterrühren.' : e.nach} ${ABSCHMECKEN}`, 'Füllung auf die Wraps verteilen, einrollen und mit der Naht nach unten in eine Auflaufform legen.', 'Passierte Tomaten mit Oregano und Salz verrühren, darübergießen und mit Käse bestreuen. 18 Minuten backen, bis der Käse goldbraun ist.'],
      anrichten: 'Je Person zwei Rollen mit viel Sauce auf den Teller heben.', wissen: ['Die Sauce muss die Ränder bedecken. Freiliegende Ecken werden im Ofen hart.', P[p].w], tipp: ['Lässt sich komplett vorbereiten und später backen.'], reste: FISCH(p) ? REST.f : 'Hält 3 Tage und lässt sich gut aufwärmen.', arten: FISCH(p) ? [] : ['vorkochen'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}
const fladenbrot = {
  name: 'Gefülltes Fladenbrot', max: 130,
  kombis: () => kreuz(['haehnchen', 'pute', 'hack', 'putenhack', 'halloumi', 'feta', 'kichererbse', 'lachs'], ohne(gk('mediterran'), 'fenchel', 'bohnen', 'erbsen', 'lauch').concat('spitzkohl', 'spitzkohl+paprika', 'spitzkohl+moehre'), ['joghurt', 'gurke']),
  baue(p, gg, d) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), zeit = auf5(12 + e.min + pf.min)
    return {
      titel: `Gefülltes Fladenbrot mit ${und([pd(p), ...gd(gs)])}`, info: `Wie vom Imbiss, nur selbst gemacht. Dazu frischer ${DIP[d].n}.`, kueche: 'griechisch', l: 2.2 + mehr(gg) * 0.7 + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [...bz('naan', 'Brot'), ...pz(p, 'Füllung'), ...gz(gs, 'Füllung'), zwiebel('Füllung'), oel('Füllung', 2, 'olivenoel'), ['Füllung', 2, 'tl', 'oregano'], ...dz(d, 'Sauce')], schritte: [...e.vor, `${pf.text} Oregano zugeben. ${e.nach} ${ABSCHMECKEN}`, DIP[d].s, `${B.naan.s} Aufschneiden und mit Füllung und Sauce füllen.`],
      anrichten: 'Die Brote in Papier oder eine Serviette wickeln, dann tropft nichts.', wissen: ['Die Sauce zuerst ins Brot streichen. Sie schützt es vor dem Saft der Füllung.', P[p].w], tipp: [B.naan.t], reste: FISCH(p) ? REST.f : 'Die Füllung hält 3 Tage im Kühlschrank.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
const POMMES = { moehre: ['Möhren-Pommes', [[700, 'g', 'moehre', 'in Stiften'], [500, 'g', 'kartoffel', 'in Stiften']], 'Möhren- und Kartoffelstifte'], kohlrabi: ['Kohlrabi-Pommes', [[3, 'stk', 'kohlrabi', 'in Stiften'], [500, 'g', 'kartoffel', 'in Stiften']], 'Kohlrabi- und Kartoffelstifte'], kuerbis: ['Kürbis-Pommes', [[900, 'g', 'kuerbis', 'in Stiften'], [300, 'g', 'kartoffel', 'in Stiften']], 'Kürbis- und Kartoffelstifte'], zucchini: ['Zucchini-Kartoffel-Spalten', [[700, 'g', 'zucchini', 'in dicken Stiften'], [500, 'g', 'kartoffel', 'in dünnen Spalten']], 'Zucchini und Kartoffeln'], suess: ['Süßkartoffel-Pommes und Möhren', [[600, 'g', 'suesskartoffel', 'in Stiften'], [700, 'g', 'moehre', 'in Stiften']], 'Süßkartoffel- und Möhrenstifte'], blumenkohl: ['Ofen-Blumenkohl', [[900, 'g', 'blumenkohl', 'in Röschen'], [300, 'g', 'kartoffel', 'in dünnen Spalten']], 'Blumenkohl und Kartoffeln'] }
const burger = {
  name: 'Burger', max: 100,
  kombis: () => kreuz(['hack', 'putenhack', 'haehnchen', 'seelachs', 'halloumi', 'bohnen'], Object.keys(POMMES), ['joghurt', 'senf', 'kaese']).filter(([p, , s]) => !(s === 'kaese' && ['halloumi', 'seelachs'].includes(p))),
  baue(p, g, s) {
    const [gn1, gz1, gt] = POMMES[g], kaese = s === 'kaese'
    const X = { hack: ['Burger', [[500, 'g', 'hack-rind']], 'Hack salzen und zu flachen Scheiben formen. Im Öl je Seite 4 Minuten braten, bis sie durchgegart sind.'], putenhack: ['Putenburger', [[550, 'g', 'gefluegelhack']], 'Hack salzen und zu flachen Scheiben formen. Im Öl je Seite 5 Minuten braten, bis sie durchgegart sind.'], haehnchen: ['Hähnchenburger', [[500, 'g', 'haehnchenbrust', 'flach halbiert']], 'Hähnchen salzen und im Öl je Seite 4 Minuten goldbraun braten.'], seelachs: ['Fischburger', [[600, 'g', 'seelachs', 'aufgetaut'], [3, 'el', 'mehl']], 'Seelachs trocken tupfen, salzen, in Mehl wenden und im Öl je Seite 3 Minuten goldbraun braten.'], halloumi: ['Grillkäse-Burger', [[350, 'g', 'halloumi', 'in Scheiben']], 'Grillkäse im Öl je Seite 2 Minuten goldbraun braten.'], bohnen: ['Bohnenburger', [[510, 'g', 'kidneybohne', 'abgespült, gut abgetropft'], [80, 'g', 'haferflocken'], [1, 'stk', 'ei']], 'Kidneybohnen zerdrücken, mit Haferflocken, Ei, Salz und Pfeffer verkneten und zu flachen Scheiben formen. Im Öl je Seite 4 Minuten braten.'] }[p]
    const S = kaese ? [[[4, 'scheibe', 'cheddar'], [4, 'el', 'ketchup']], 'Käse auf den heißen Belag legen und zugedeckt 1 Minute schmelzen lassen.'] : [DIP[s].z, DIP[s].s]
    return {
      titel: `${X[0]} mit ${und([...(kaese ? ['Käse'] : []), gn1, ...(kaese ? [] : [DIP[s].n])])}`, info: 'Burger vom Herd, Beilage aus dem Ofen. Mit Salat, Tomate und knusprigen Rändern.', kueche: 'amerikanisch', l: 2 + (['bohnen', 'halloumi'].includes(p) ? 0.5 : 0) + (g === 'suess' ? 0.3 : 0), zeit: 45, aktiv: 25,
      z: [...X[1].map((x) => ['Burger', ...x]), ['Burger', 4, 'stk', 'burgerbroetchen'], ['Burger', 2, 'stk', 'tomate', 'in Scheiben'], ['Burger', 0.5, 'stk', 'eisbergsalat', 'zerzupft'], oel('Burger', 2), ...gz1.map((x) => ['Blech', ...x]), ['Blech', 2, 'el', 'olivenoel'], ['Blech', 1, 'tl', 'paprikapulver'], ...S[0].map((x) => ['Sauce', ...x])],
      schritte: [`Ofen auf 210 °C Ober-/Unterhitze vorheizen. ${gt} mit Öl, Paprikapulver und Salz auf einem Blech mischen und 30 Minuten backen, einmal wenden.`, X[2], `${S[1]}`, `Brötchen kurz im Ofen anrösten. Mit ${kaese ? 'Ketchup' : 'Dip'}, Salat, Tomate und Belag füllen.`], anrichten: 'Burger sofort servieren, die Ofenbeilage daneben.', wissen: ['Alles gleich groß schneiden und mit Abstand verteilen, dann wird es knusprig statt weich.'], tipp: ['Das Brötchen anrösten: Die Kruste hält die Sauce ab, und nichts weicht durch.'], reste: p === 'seelachs' ? REST.f : 'Am besten frisch essen. Die Scheiben halten gekühlt 2 Tage.', arten: [], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Eier, Pfannkuchen, Quiche, Flammkuchen
const omelett = {
  name: 'Omelett', max: 110,
  kombis: () => kreuz(['schinken', 'speck', 'feta', 'rlachs', 'mozzarella', 'garnele', 'parmesan', 'thunfisch'], ohne(gk('deutsch', 'mediterran'), 'mais', 'kohlrabi', 'rosenkohl', 'wirsing', 'fenchel', 'aubergine')),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett, []), zeit = auf5(10 + e.min + pf.min + 4)
    return {
      titel: `Omelett mit ${und([...gd(gs), pd(p)])}, dazu Brot`, info: 'Eier, eine gute Füllung und Brot: schnell gemacht und trotzdem eine ganze Mahlzeit.', kueche: 'franzoesisch', l: 1.3 + mehr(gg) + lg(gs, P[p].l), zeit, aktiv: zeit - 3,
      z: [['Omelett', 8, 'stk', 'ei'], ['Omelett', 6, 'el', 'milch'], ...gz(gs, 'Omelett'), oel('Omelett', 3), ...pz(p, 'Füllung').map((x) => [x[0], x[1] * (p === 'parmesan' || p === 'speck' ? 1 : 0.6), ...x.slice(2)]), ...bz('brot', 'Dazu')],
      schritte: [...e.vor, `${pf.text} Salzen und herausnehmen.`, `Eier mit Milch, Salz und Pfeffer verquirlen. In etwas Öl bei kleiner Hitze 4 Minuten stocken lassen, in zwei Runden.`, `${gross(und([...gn(gs), pn(p) === 'Parmesan' ? 'Hartkäse' : pn(p)]))} auf eine Hälfte geben und das Omelett zuklappen. Brot rösten.`], anrichten: 'Omeletts halbieren, auf die Teller gleiten lassen und das Brot daneben.', wissen: ['Kleine Hitze hält Eier cremig. Braun gebratenes Omelett ist immer trocken.', gs[0].w], tipp: ['Das Omelett vom Herd nehmen, solange die Oberfläche noch glänzt. Es zieht nach.'], reste: REST.f.replace('Reste halten gekühlt 1 Tag.', 'Kalt schmeckt es auch im Brot.'), arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
const eiertomate = {
  name: 'Shakshuka', max: 70,
  kombis: () => kreuz(['feta', 'kichererbse', 'weisse', 'hack', 'linsen', 'kidney'], ohne(gk('mediterran'), 'fenchel', 'kirschtomate', 'brokkoli')),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), oben = p === 'feta', zeit = auf5(18 + e.min + pf.min)
    return {
      titel: `Shakshuka mit ${und([...gd(gs), pd(p)])}`, info: 'Eier, die direkt in würziger Tomatensauce garen. Dazu Brot zum Auftunken.', kueche: 'orientalisch', l: 2.3 + mehr(gg) * 0.5 + lg(gs, P[p].l), zeit, aktiv: 20,
      z: [['Pfanne', 8, 'stk', 'ei'], ...gz(gs, 'Pfanne'), zwiebel('Pfanne'), knobi('Pfanne'), oel('Pfanne', 3, 'olivenoel'), ['Pfanne', 2, 'tl', 'paprikapulver'], ['Pfanne', 1, 'tl', 'kreuzkuemmel'], ['Pfanne', 800, 'g', 'tomaten-dose'], ...pz(p, oben ? 'Obenauf' : 'Pfanne').map((x) => [x[0], x[1] / 2, ...x.slice(2)]), ...bz('brot', 'Dazu')],
      schritte: [...e.vor, `${pf.text} Knoblauch, Paprikapulver und Kreuzkümmel 1 Minute mitrösten.`, `Tomaten zugeben und 8 Minuten offen köcheln. ${oben ? '' : `${e.nach} `}${ABSCHMECKEN}`, `Mulden in die Sauce drücken, die Eier hineinschlagen und zugedeckt 6 Minuten stocken lassen.${oben ? ' Feta darüberbröseln.' : ''} Brot rösten.`], anrichten: 'In der Pfanne auf den Tisch stellen und das Brot dazulegen.', wissen: ['Die Sauce muss dick sein, bevor die Eier hineinkommen. In dünner Sauce verlaufen sie.'], tipp: ['Mit Deckel garen die Eier von oben mit, ohne dass die Sauce anbrennt.'], reste: 'Die Sauce hält 3 Tage. Die Eier immer frisch hineinschlagen.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
const pfannkuchen = {
  name: 'Herzhafte Pfannkuchen', max: 180,
  kombis: () => kreuz(['schinken', 'haehnchen', 'hack', 'rlachs', 'feta', 'mozzarella', 'ricotta', 'putenhack', 'thunfisch'], ohne(gk('deutsch', 'mediterran'), 'mais', 'kohlrabi', 'fenchel', 'rosenkohl', 'wirsing', 'blumenkohl')),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), zeit = auf5(28 + e.min + pf.min)
    return {
      titel: `Herzhafte Pfannkuchen mit ${und([pd(p), ...gd(gs)])}`, info: 'Dünne Pfannkuchen, warm gefüllt. Davon werden auch Kinder satt.', kueche: 'deutsch', l: 1.6 + mehr(gg) + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Teig', 220, 'g', 'mehl'], ['Teig', 400, 'ml', 'milch'], ['Teig', 4, 'stk', 'ei'], ...pz(p, 'Füllung'), ...gz(gs, 'Füllung'), zwiebel('Füllung'), ['Füllung', 120, 'g', 'frischkaese'], oel('Füllung', 4)],
      schritte: ['Mehl, Milch, Eier und etwas Salz zu einem glatten Teig verrühren und quellen lassen.', ...e.vor.map((x) => x.replace('in der Hälfte vom Öl', 'in etwas Öl')), `${pf.text} ${['ricotta', 'feta', 'mozzarella'].includes(p) ? `Frischkäse unterrühren. ${p === 'mozzarella' ? 'Mozzarella zugeben.' : e.nach}` : `Frischkäse unterrühren. ${e.nach}`} ${ABSCHMECKEN}`, 'Aus dem Teig in etwas Öl dünne Pfannkuchen backen, je Seite 2 Minuten.', 'Füllung darauf verteilen und die Pfannkuchen einrollen.'], anrichten: 'Je Person zwei Rollen schräg halbieren und aneinanderlehnen.', wissen: ['Der Teig braucht ein paar Minuten Ruhe. Das Mehl quillt, und die Pfannkuchen reißen nicht.'], tipp: ['Der erste Pfannkuchen misslingt fast immer. Danach stimmt die Hitze.'], reste: FISCH(p) ? REST.f : 'Pfannkuchen und Füllung halten getrennt 2 Tage.', arten: ['hausmannskost'], geraete: ['herd'], kinder: true,
    }
  },
}
const quiche = {
  name: 'Quiche', max: 120,
  kombis: () => kreuz(['schinken', 'speck', 'lachs', 'feta', 'haehnchen', 'thunfisch', 'rlachs', 'ohne'], ohne(gk('deutsch', 'mediterran', 'besonders'), 'mais', 'kohlrabi', 'fenchel', 'aubergine', 'pastinake', 'topinambur', 'steckruebe')),
  baue(p, gg) {
    const gs = gemuese(gg), leer = p === 'ohne', e = leer ? { vor: [], fett: 'im Öl' } : ew(p), pf = pfanne(gs, e.fett)
    return {
      titel: `Quiche mit ${und([...(leer ? [] : [pd(p)]), ...gd(gs), ...(leer ? ['Käse'] : [])])}`, info: 'Knuspriger Boden aus dem Kühlregal und eine cremige Füllung.', kueche: 'franzoesisch', l: 2 + mehr(gg) * 0.7 + lg(gs, leer ? 0 : P[p].l), zeit: 60, aktiv: 20,
      z: [['Quiche', 300, 'g', 'quicheteig'], ...(leer ? [] : pz(p, 'Quiche')), ...gz(gs, 'Quiche', {}, 1.1), zwiebel('Quiche'), oel('Quiche', 1), ['Guss', 4, 'stk', 'ei'], ['Guss', 250, 'g', 'quark'], ['Guss', 150, 'ml', 'milch'], ['Guss', 1, 'prise', 'muskat'], ['Guss', leer ? 150 : 60, 'g', 'reibekaese']],
      schritte: ['Ofen auf 190 °C Ober-/Unterhitze vorheizen. Teig in eine Form legen, den Rand hochziehen und den Boden mit einer Gabel einstechen.', ...e.vor, `${pf.text} Salzen und gut abtropfen lassen.`, `Eier, Quark, Milch, Muskat, Salz und Pfeffer verquirlen. ${gross(und([...gn(gs), ...(leer ? [] : [pn(p)])]))} auf dem Teig verteilen, den Guss darübergießen und mit Käse bestreuen.`, '35 Minuten backen, bis die Mitte fest ist. 10 Minuten ruhen lassen.'], anrichten: 'In Stücke schneiden. Lauwarm schmeckt Quiche am besten.', wissen: ['Gemüse vorher braten, damit sein Wasser nicht den Boden aufweicht.'], tipp: ['Quark statt Sahne im Guss: halb so viel Fett und doppelt so viel Eiweiß.'], reste: !leer && FISCH(p) ? REST.f : 'Hält 3 Tage und schmeckt auch kalt.', arten: !leer && FISCH(p) ? [] : ['vorkochen'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}
const flammkuchen = {
  name: 'Flammkuchen', max: 110,
  kombis: () => kreuz(['speck', 'schinken', 'rlachs', 'feta', 'haehnchen', 'mozzarella', 'raclette'], ohne(gk('deutsch', 'mediterran'), 'mais', 'kohlrabi', 'aubergine', 'rosenkohl', 'wirsing', 'bohnen', 'erbsen', 'moehre', 'blumenkohl', 'kuerbis')),
  baue(p, gg) {
    const gs = gemuese(gg), nach = p === 'rlachs', wuerfel = p === 'haehnchen'
    return {
      titel: `Flammkuchen mit ${und([...gd(gs), pd(p)])}`, info: 'Dünner Teig ohne Hefe, üppig belegt. Der Ofen macht die Arbeit.', kueche: 'franzoesisch', l: 1.9 + mehr(gg) * 0.7 + lg(gs, P[p].l), zeit: 40, aktiv: 25,
      z: [['Teig', 300, 'g', 'mehl'], ['Teig', 3, 'el', 'olivenoel'], ...pz(p, 'Belag', wuerfel ? 'in sehr dünnen Streifen' : undefined), ...gz(gs, 'Belag', { brokkoli: 'in sehr kleinen Röschen', champignon: 'in dünnen Scheiben', zucchini: 'in hauchdünnen Scheiben', paprika: 'in feinen Streifen', lauch: 'in feinen Ringen', spitzkohl: 'in hauchdünnen Streifen', fenchel: 'hauchdünn gehobelt' }), zwiebel('Belag', 1), ['Belag', 200, 'g', 'saure-sahne'], ['Belag', 150, 'g', 'quark'], ['Belag', 1, 'prise', 'muskat']].map((x) => (x[4] === undefined ? x.slice(0, 4) : x[3] === 'zwiebel' ? [...x.slice(0, 4), 'in feinen Ringen'] : x)),
      schritte: ['Mehl, Öl, 150 ml Wasser und etwas Salz zu einem glatten Teig verkneten und 10 Minuten ruhen lassen. Ofen auf 240 °C Ober-/Unterhitze vorheizen.', 'Saure Sahne, Quark, Muskat, Salz und Pfeffer verrühren. Teig sehr dünn ausrollen, auf zwei Bleche legen und damit bestreichen.', `${gross(und([...gn(gs), 'Zwiebel', ...(nach ? [] : [pn(p)])]))} darauf verteilen und 14 Minuten backen, bis der Rand dunkle Blasen hat.`, ...(nach ? ['Räucherlachs erst nach dem Backen darauflegen.'] : [])], anrichten: 'Auf einem Brett in Streifen schneiden und heiß essen.', wissen: ['So heiß wie möglich backen. Nur dann wird der Boden knusprig, bevor der Belag austrocknet.'], tipp: ['Den Teig so dünn ausrollen, dass man fast hindurchsehen kann.'], reste: p === 'rlachs' ? REST.f : 'Hält 2 Tage. Im Ofen kurz aufbacken.', arten: [], geraete: ['ofen'], kinder: true,
    }
  },
}
const HUELLE = { paprika: ['Gefüllte Paprika', [[6, 'stk', 'paprika', 'längs halbiert, entkernt']], 'Paprikahälften', 30], zucchini: ['Gefüllte Zucchini', [[1000, 'g', 'zucchini', 'längs halbiert, ausgehöhlt']], 'Zucchinihälften', 25], aubergine: ['Gefüllte Auberginen', [[3, 'stk', 'aubergine', 'längs halbiert, ausgehöhlt']], 'Auberginenhälften', 35], kohlrabi: ['Gefüllter Kohlrabi', [[4, 'stk', 'kohlrabi', '10 Minuten vorgekocht, ausgehöhlt']], 'Kohlrabi', 30] }
const gefuellt = {
  name: 'Gefülltes Gemüse', max: 130,
  kombis: () => kreuz(Object.keys(HUELLE), ['hack', 'putenhack', 'feta', 'linsen', 'kidney', 'thunfisch', 'mozzarella'], ['reis', 'couscous', 'bulgur'], ['moehre', 'champignon', 'spinat', 'mais', 'erbsen', 'lauch', 'ohne']),
  baue(h, p, b, x) {
    const [n, z, w, min] = HUELLE[h], gs = x === 'ohne' ? [] : gemuese(x), e = ew(p), pf = pfanne(gs, e.fett), oben = OBENAUF.includes(p), halb = (q) => q.map(([t, m, ...r]) => [t, m * 0.6, ...r])
    return {
      titel: `${n} mit ${und([pd(p), ...gd(gs), B[b].n])}`, info: 'Herzhaft gefüllt und in Tomatensauce gebacken.', kueche: b === 'reis' ? 'balkan' : 'orientalisch', l: 1.9 + (h === 'kohlrabi' ? -0.2 : 0) + (b === 'reis' ? 0 : 0.4) + lg(gs, P[p].l), zeit: auf5(min + 25 + e.min), aktiv: 30,
      z: [...z.map((y) => ['Form', ...y]), ['Form', 500, 'g', 'passata'], ['Form', 2, 'tl', 'oregano'], ...pz(p, 'Füllung'), ...bz(b, 'Füllung').map(([t, m, ...r]) => [t, 160, ...r]), ...halb(gz(gs, 'Füllung')), zwiebel('Füllung'), oel('Füllung', 2, 'olivenoel'), ...(oben ? [] : [['Obenauf', 80, 'g', 'reibekaese']])],
      schritte: [`${B[b].s.replace('500 ml', '330 ml').replace('300 ml', '200 ml')} ${OFEN}`, ...e.vor, `${pf.text || `Zwiebel ${e.fett} 4 Minuten glasig braten.`} ${B[b].n}${oben && p === 'mozzarella' ? '' : ` und ${pn(p)}`} untermischen. ${ABSCHMECKEN}`, `Passierte Tomaten, Oregano und Salz in einer Auflaufform verrühren. ${w} hineinsetzen, füllen und mit ${oben ? (p === 'mozzarella' ? 'Mozzarella' : 'etwas Feta') : 'Käse'} bedecken. ${min} Minuten backen, bis alles weich ist.`],
      anrichten: 'Auf einen Spiegel aus Sauce setzen.', wissen: ['Die Füllung ist schon gar. Der Ofen muss nur noch das Gemüse weich machen und die Sauce einkochen.'], tipp: ['Übrige Füllung einfach um das Gemüse in die Sauce geben.'], reste: FISCH(p) ? REST.f : REST.m, arten: FISCH(p) ? ['hausmannskost'] : ['hausmannskost', 'vorkochen'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}

export const TEIL2 = { teller, blech, schenkel, ofenfisch, kartoffelauflauf, bauernpfanne, ofenkartoffel, eintopf, cremesuppe, chili, gulasch, frikadellen, hackbaellchen, schnitzel, fischstaebchen, reistopf, risotto, reisauflauf, kornpfanne, schwabenpfanne, kaesespaetzle, wraps, wrapauflauf, fladenbrot, burger, omelett, eiertomate, pfannkuchen, quiche, flammkuchen, gefuellt }
