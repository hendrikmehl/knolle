// Grundrezepte des Baukastens. Jedes ist von Hand geschrieben; `kombis` zählt auf, was darin zusammenpasst.
import { auf5, B, bz, dabei, kurz, EINZELN, G, gemuese, gross, gz, koecheln, OBENAUF, P, PAARE, pd, pfanne, pn, pz, REST, schluessel, und } from './teile.mjs'

/** alle Kombinationen mehrerer Listen */
const kreuz = (...listen) => listen.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]])
const gk = (...namen) => [...new Set(namen.flatMap((n) => [...(EINZELN[n] ?? []), ...PAARE[n]]).map(schluessel))]
const paare = (...namen) => [...new Set(namen.flatMap((n) => PAARE[n]).map(schluessel))]
const hat = (gg, ...x) => gg.split('+').some((y) => x.includes(y))
const ohne = (liste, ...x) => liste.filter((gg) => !hat(gg, ...x))
const gd = (gs) => gs.map((x) => x.d)
const gn = (gs) => gs.map((x) => x.n)
const lg = (gs, ...l) => Math.max(0, ...gs.map((x) => x.l)) + l.reduce((s, x) => s + (x ?? 0), 0)
const zwiebel = (teil, n = 1) => [teil, n, 'stk', 'zwiebel', 'gewürfelt']
const knobi = (teil, n = 2) => [teil, n, 'zehe', 'knoblauch', 'gehackt']
const oel = (teil, n = 3, id = 'rapsoel') => [teil, n, 'el', id]
/** Eiweiß: Schritt vorher, Fett danach, Satz zum Schluss */
const ei8 = 'Eier 8 Minuten kochen, kalt abschrecken, pellen und halbieren.'
const ew = (p) => ({ vor: P[p].vor ? [P[p].vor] : p === 'ei' ? [ei8] : [], fett: P[p].vor ? 'im restlichen Öl' : 'im Öl', nach: p === 'ei' ? 'Eier in die Sauce legen.' : P[p].nach, min: P[p].min })
const FISCH = (p) => P[p]?.art === 'f'
const rest = (p) => REST[P[p]?.art ?? 'v']
const ABSCHMECKEN = 'Mit Salz und Pfeffer abschmecken.'
const KOCHWASSER = 'in reichlich Salzwasser bissfest kochen, etwas Kochwasser aufheben und abgießen.'

// ---------------------------------------------------------------- Nudeln
const NUDEL = { spaghetti: 'Spaghetti', penne: 'Penne', bandnudel: 'Bandnudeln', fusilli: 'Nudeln' }
const nudelZu = { parmesan: 'spaghetti', mozzarella: 'penne', feta: 'penne', ricotta: 'penne', hack: 'spaghetti', putenhack: 'penne', haehnchen: 'penne', pute: 'bandnudel', thunfisch: 'spaghetti', garnele: 'spaghetti', linsen: 'fusilli', kichererbse: 'fusilli', weisse: 'penne', speck: 'penne', lachs: 'bandnudel', rlachs: 'bandnudel', schinken: 'fusilli', filet: 'bandnudel', rtofu: 'fusilli', ohne: 'penne' }

const nudeltomate = {
  name: 'Nudeln mit Tomatensauce', max: 300,
  kombis: () => kreuz(['parmesan', 'mozzarella', 'feta', 'ricotta', 'hack', 'putenhack', 'haehnchen', 'thunfisch', 'garnele', 'linsen', 'kichererbse', 'weisse', 'speck'], ohne(gk('mediterran'), 'kirschtomate')),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), n = nudelZu[p], pf = pfanne(gs, e.fett), oben = OBENAUF.includes(p), zeit = auf5(18 + e.min + pf.min)
    return {
      titel: `${NUDEL[n]} mit Tomatensauce, ${und([...gd(gs), pd(p)])}`, info: `Tomatensauce, wie sie sein soll: kräftig eingekocht, mit viel ${gs[0].d}.`, kueche: 'italienisch', l: 1 + (gs.length > 1 ? 0.5 : 0) + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Nudeln', P[p].art === 'v' ? 400 : 360, 'g', n], ...gz(gs, 'Sauce'), zwiebel('Sauce'), knobi('Sauce'), oel('Sauce', 3, 'olivenoel'), ['Sauce', 1, 'el', 'tomatenmark'], ['Sauce', 500, 'g', 'passata'], ['Sauce', 2, 'tl', 'oregano'], ...pz(p, oben ? 'Obenauf' : 'Sauce')],
      schritte: [...e.vor, pf.text, 'Knoblauch und Tomatenmark 1 Minute mitrösten. Passierte Tomaten und Oregano zugeben, salzen und 8 Minuten offen köcheln.', dabei(`${NUDEL[n]} ${KOCHWASSER}`),
        oben ? `${NUDEL[n]} und einen Schuss Kochwasser unter die Sauce heben, mit Salz und Pfeffer abschmecken. ${e.nach}` : `${e.nach} ${NUDEL[n]} und einen Schuss Kochwasser unterheben. ${ABSCHMECKEN}`],
      anrichten: 'In tiefe Teller geben und etwas Pfeffer darübermahlen.', wissen: ['Ein Schuss Nudelwasser bringt Stärke mit. Die Sauce haftet dann an den Nudeln, statt auf dem Teller zu stehen.', 'Tomatenmark kurz anrösten nimmt ihm das Metallische und macht die Sauce dunkler und süßer.'],
      tipp: ['Nudeln eine Minute früher abgießen und in der Sauce fertig garen.'], reste: rest(p), arten: FISCH(p) ? [] : ['vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}

const NSAUCE = {
  rahm: { n: 'Rahmsauce', z: [[200, 'ml', 'sahne']], s: 'Sahne und 150 ml Kochwasser zugeben und 3 Minuten einkochen.', p: ['haehnchen', 'pute', 'schinken', 'speck', 'lachs', 'rlachs', 'garnele', 'filet', 'parmesan'] },
  frisch: { n: 'Frischkäsesauce', z: [[200, 'g', 'frischkaese']], s: 'Frischkäse mit 200 ml heißem Kochwasser glatt rühren, zugeben und 2 Minuten erhitzen.', p: ['haehnchen', 'pute', 'schinken', 'lachs', 'rlachs', 'thunfisch', 'parmesan', 'weisse'] },
  tomate: { n: 'Tomaten-Sahne-Sauce', z: [[400, 'g', 'passata'], [100, 'ml', 'sahne']], s: 'Passierte Tomaten und Sahne zugeben, salzen und 6 Minuten köcheln.', p: ['haehnchen', 'pute', 'lachs', 'garnele', 'thunfisch', 'putenhack', 'parmesan', 'feta', 'kichererbse'] },
  kaese: { n: 'Käsesauce', z: [[300, 'ml', 'milch'], [1.5, 'el', 'staerke'], [150, 'g', 'reibekaese']], s: 'Stärke mit der kalten Milch glatt rühren, zugeben und aufkochen, bis die Sauce bindet. Vom Herd nehmen und den Käse darin schmelzen.', p: ['ohne', 'haehnchen', 'schinken', 'speck'] },
  zitrone: { n: 'Zitronensauce', z: [[150, 'g', 'frischkaese'], [1, 'stk', 'zitrone']], s: 'Frischkäse mit 200 ml heißem Kochwasser, etwas Zitronenabrieb und Zitronensaft glatt rühren, zugeben und 2 Minuten erhitzen.', p: ['haehnchen', 'lachs', 'garnele', 'thunfisch', 'parmesan', 'kichererbse'], l: 0.4 },
}
const NGEM = ['brokkoli', 'champignon', 'spinat', 'erbsen', 'zucchini', 'lauch', 'kirschtomate', 'bohnen', 'blumenkohl', 'kuerbis', ...'brokkoli+moehre brokkoli+champignon brokkoli+kirschtomate champignon+spinat champignon+lauch champignon+erbsen spinat+kirschtomate lauch+spinat erbsen+spinat zucchini+erbsen moehre+erbsen lauch+erbsen champignon+zucchini zucchini+kirschtomate zucchini+paprika moehre+zucchini champignon+paprika paprika+erbsen brokkoli+paprika moehre+lauch kuerbis+spinat kohlrabi+moehre kohlrabi+erbsen bohnen+kirschtomate champignon+bohnen blumenkohl+erbsen spitzkohl+moehre spitzkohl+champignon wirsing+champignon rosenkohl+champignon'.split(' ')]
const nudelrahm = {
  name: 'Nudeln in cremiger Sauce', max: 430,
  kombis: () => Object.entries(NSAUCE).flatMap(([s, x]) => kreuz(x.p, NGEM, [s])),
  baue(p, gg, s) {
    const gs = gemuese(gg), S = NSAUCE[s], n = nudelZu[p], leer = p === 'ohne', e = leer ? { vor: [], fett: 'im Öl', min: 0 } : ew(p), pf = pfanne(gs, e.fett), zeit = auf5(15 + e.min + pf.min), oben = OBENAUF.includes(p)
    return {
      titel: `${NUDEL[n]} mit ${und([...(leer || oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])} in ${S.n}`, info: s === 'kaese' ? 'Cremig wie Käsenudeln sein sollen, mit Milch statt Sahne und viel Gemüse.' : `Cremig, aber nicht schwer: Die ${S.n} wird mit Nudelwasser gestreckt statt mit noch mehr Sahne.`, kueche: 'italienisch', l: 1.5 + (gs.length > 1 ? 0.5 : 0) + lg(gs, leer ? 0 : P[p].l, S.l), zeit, aktiv: zeit,
      z: [['Nudeln', leer || P[p].art === 'v' ? 400 : 340, 'g', n], ...(leer ? [] : pz(p, oben ? 'Obenauf' : 'Sauce')), ...gz(gs, 'Sauce'), zwiebel('Sauce'), oel('Sauce', 2, 'olivenoel'), ...S.z.map((x) => ['Sauce', ...x])],
      schritte: [...e.vor, `${NUDEL[n]} ${KOCHWASSER}`, dabei(pf.text), S.s, leer ? `${NUDEL[n]} unterheben. ${ABSCHMECKEN}` : oben ? `${NUDEL[n]} unterheben, mit Salz und Pfeffer abschmecken. ${e.nach}` : `${e.nach} ${NUDEL[n]} unterheben und mit Salz und Pfeffer abschmecken.`],
      anrichten: 'Sofort in tiefe Teller geben. Cremige Nudeln warten nicht gern.', wissen: [s === 'kaese' ? 'Der Käse schmilzt am besten neben dem Herd. Kocht die Sauce weiter, wird er grießig.' : 'Nudelwasser bindet die Sauce. So reicht ein kleiner Becher für vier Personen.', 'Die Sauce darf in der Pfanne etwas zu flüssig aussehen. Die Nudeln saugen sie in einer Minute auf.'],
      tipp: ['Mit etwas Zitronensaft wird jede cremige Sauce frischer.'], reste: rest(p), arten: [], geraete: ['herd'], kinder: true,
    }
  },
}

const nudeltopf = {
  name: 'Nudeln aus einem Topf', max: 260,
  kombis: () => kreuz(['haehnchen', 'pute', 'hack', 'putenhack', 'schinken', 'speck', 'thunfisch', 'lachs', 'kichererbse', 'weisse', 'linsen', 'feta', 'parmesan'], ohne(gk('mediterran'), 'fenchel', 'aubergine'), ['tomate', 'creme']).filter(([p, gg, s]) => !(s === 'creme' && ['hack', 'feta', 'kichererbse', 'linsen'].includes(p)) && !(s === 'tomate' && ['lachs', 'schinken'].includes(p)) && !(s === 'tomate' && hat(gg, 'kirschtomate'))),
  baue(p, gg, s) {
    const gs = gemuese(gg), e = ew(p), k = koecheln(gs), fest = [...k.hart, ...k.mittel], oben = OBENAUF.includes(p), tom = s === 'tomate', zeit = auf5(18 + e.min + (fest.length ? 4 : 2) + k.zart.length * 3)
    return {
      titel: `${tom ? 'Tomaten-Nudeltopf' : 'Cremiger Nudeltopf'} mit ${und([...(oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])}`, info: 'Alles gart zusammen in einem Topf. Kein Abgießen, kaum Abwasch.', kueche: 'italienisch', l: 1.6 + (gs.length > 1 ? 0.3 : 0) + lg(gs, P[p].l), zeit, aktiv: 15,
      z: [['Topf', 320, 'g', 'penne'], ...(oben ? [] : pz(p, 'Topf')), ...gz(gs, 'Topf'), zwiebel('Topf'), knobi('Topf'), oel('Topf', 2, 'olivenoel'), ['Topf', 3, 'tl', 'bruehe'], ...(tom ? [['Topf', 400, 'g', 'tomaten-dose'], ['Topf', 1, 'tl', 'oregano']] : [['Topf', 150, 'g', 'frischkaese']]), ...(oben ? pz(p, 'Obenauf') : [])],
      schritte: [...e.vor, `${gross(und(['Zwiebel', ...gn(fest)]))} ${e.fett} 4 Minuten anbraten. Knoblauch kurz mitbraten.`, `Nudeln, Brühe, ${tom ? 'Tomaten, Oregano und 700' : 'und 1000'} ml Wasser zugeben, aufkochen und 11 Minuten offen kochen, dabei oft umrühren.`.replace(', und', ' und'),
        ...(k.zart.length ? [k.zartText] : []), `${tom ? '' : 'Frischkäse einrühren. '}${oben ? `${ABSCHMECKEN} ${e.nach}` : `${e.nach} ${ABSCHMECKEN}`}`],
      anrichten: 'Direkt aus dem Topf in tiefe Teller schöpfen.', wissen: ['Die Stärke der Nudeln bleibt im Topf und macht die Sauce sämig. Deshalb braucht sie kaum Fett.'],
      tipp: ['Wird es zu trocken, bevor die Nudeln gar sind, schluckweise heißes Wasser zugeben.'], reste: rest(p), arten: ['topf'], geraete: ['herd'], kinder: true,
    }
  },
}

const nudelauflauf = {
  name: 'Nudelauflauf', max: 290,
  kombis: () => kreuz(['haehnchen', 'pute', 'hack', 'putenhack', 'schinken', 'thunfisch', 'lachs', 'feta', 'mozzarella', 'linsen', 'weisse', 'ohne'], ohne(gk('mediterran', 'deutsch'), 'fenchel', 'rosenkohl', 'wirsing', 'kohlrabi', 'kirschtomate', 'mais'), ['tomate', 'rahm']).filter(([p, gg, s]) => !(s === 'rahm' && ['linsen', 'feta', 'hack', 'mozzarella'].includes(p)) && !(s === 'tomate' && ['lachs', 'schinken'].includes(p)) && !(s === 'rahm' && hat(gg, 'aubergine'))),
  baue(p, gg, s) {
    const gs = gemuese(gg), leer = p === 'ohne', e = leer ? { vor: [], fett: 'im Öl', min: 0 } : ew(p), pf = pfanne(gs, e.fett), tom = s === 'tomate', oben = ['feta', 'mozzarella'].includes(p)
    return {
      titel: `${tom ? 'Nudelauflauf' : 'Cremiger Nudelauflauf'} mit ${und([...(leer || oben ? [] : [pd(p)]), ...gd(gs), leer ? 'Käse' : oben ? pd(p) : null].filter(Boolean))}`, info: `Oben knusprig, innen saftig. ${tom ? 'Die Tomatensauce' : 'Die helle Sauce'} zieht beim Backen in die Nudeln.`, kueche: 'italienisch', l: 1.5 + (gs.length > 1 ? 0.3 : 0) + lg(gs, leer ? 0 : P[p].l), zeit: 50, aktiv: 25,
      z: [['Auflauf', 320, 'g', 'penne'], ...(leer || oben ? [] : pz(p, 'Auflauf')), ...gz(gs, 'Auflauf'), zwiebel('Auflauf'), oel('Auflauf', 2, 'olivenoel'), ...(tom ? [['Sauce', 500, 'g', 'passata'], ['Sauce', 2, 'tl', 'oregano']] : [['Sauce', 300, 'ml', 'milch'], ['Sauce', 150, 'g', 'frischkaese'], ['Sauce', 2, 'tl', 'bruehe']]), ...(oben ? pz(p, 'Obenauf') : [['Obenauf', leer ? 200 : 120, 'g', 'reibekaese']])],
      schritte: ['Ofen auf 200 °C Ober-/Unterhitze vorheizen. Nudeln in Salzwasser 2 Minuten kürzer kochen, als auf der Packung steht, und abgießen.', ...e.vor, pf.text,
        `${tom ? 'Passierte Tomaten, Oregano, Salz und 100 ml Wasser' : 'Milch, Frischkäse, Brühe und Pfeffer'} verrühren${leer || oben ? '' : ` und ${pn(p)} zugeben`}. Mit Nudeln und Gemüse in einer Auflaufform mischen.`,
        `${oben ? `${pn(p)} darauf verteilen` : 'Mit Käse bestreuen'} und 20 Minuten backen, bis die Oberfläche goldbraun ist. 5 Minuten ruhen lassen.`],
      anrichten: 'Mit einem großen Löffel portionieren, damit jeder etwas von der Kruste bekommt.', wissen: ['Die Nudeln garen im Ofen weiter und nehmen Sauce auf. Deshalb kommen sie bissfest hinein und dürfen in reichlich Flüssigkeit liegen.'],
      tipp: ['Der Auflauf lässt sich morgens vorbereiten. Kalt aus dem Kühlschrank braucht er 10 Minuten länger.'], reste: leer || !FISCH(p) ? 'Hält 3 Tage und lässt sich gut einfrieren.' : REST.f, arten: leer || !FISCH(p) ? ['hausmannskost', 'vorkochen'] : ['hausmannskost'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}

const nudelpesto = {
  name: 'Nudeln mit Pesto', max: 160,
  kombis: () => kreuz(['haehnchen', 'pute', 'garnele', 'lachs', 'thunfisch', 'mozzarella', 'feta', 'ricotta', 'weisse', 'kichererbse', 'halloumi'], ohne(gk('mediterran'), 'moehre')),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett, []), zeit = auf5(12 + e.min + pf.min), oben = OBENAUF.includes(p)
    return {
      titel: `Nudeln mit Pesto, ${und([...gd(gs), pd(p)])}`, info: 'Grünes Pesto aus dem Glas, frisches Gemüse aus der Pfanne. Schneller geht gutes Essen kaum.', kueche: 'italienisch', l: 2 + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Nudeln', P[p].art === 'v' ? 380 : 340, 'g', 'fusilli'], ...(oben ? [] : pz(p, 'Pfanne')), ...gz(gs, 'Pfanne'), oel('Pfanne', 2, 'olivenoel'), ['Pesto', 120, 'g', 'pesto'], ['Pesto', 1, 'stk', 'zitrone'], ...(oben ? pz(p, 'Obenauf') : [])],
      schritte: [...e.vor, `Nudeln ${KOCHWASSER}`, dabei(pf.text), 'Pesto mit 100 ml Kochwasser und etwas Zitronensaft verrühren.', `${oben ? '' : `${e.nach} `}Nudeln und Pesto unterheben, mit Salz und Pfeffer abschmecken.${oben ? ` ${e.nach}` : ''}`].filter(Boolean),
      anrichten: 'In tiefe Teller geben und etwas Zitronenabrieb darüberreiben.', wissen: ['Pesto nie mitkochen. Mit heißem Nudelwasser verrührt bleibt es grün und wird von selbst cremig.'], tipp: ['Ein Spritzer Zitrone macht gekauftes Pesto deutlich frischer.'], reste: rest(p), arten: [], geraete: ['herd'], kinder: true,
    }
  },
}

const nudelknoblauch = {
  name: 'Spaghetti mit Knoblauch', max: 140,
  kombis: () => kreuz(['garnele', 'parmesan', 'thunfisch', 'feta', 'haehnchen', 'weisse', 'speck', 'lachs'], ohne(gk('mediterran'), 'moehre')),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett, []), zeit = auf5(14 + e.min + pf.min), oben = OBENAUF.includes(p)
    return {
      titel: `Spaghetti mit Knoblauch, ${und([...gd(gs), pd(p)])}`, info: 'Wenige gute Zutaten: Knoblauch, Olivenöl, Zitrone und viel Gemüse.', kueche: 'italienisch', l: 1.8 + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Nudeln', P[p].art === 'v' ? 400 : 360, 'g', 'spaghetti'], ...(oben ? [] : pz(p, 'Pfanne')), ...gz(gs, 'Pfanne'), oel('Pfanne', 4, 'olivenoel'), knobi('Pfanne', 4), ['Pfanne', 1, 'stk', 'zitrone'], ['Pfanne', 1, 'bund', 'petersilie', 'gehackt'], ...(oben ? pz(p, 'Obenauf') : [])],
      schritte: [...e.vor, `Spaghetti ${KOCHWASSER}`, dabei(pf.text), 'Knoblauch bei kleiner Hitze 1 Minute mitbraten, bis er duftet. 150 ml Kochwasser angießen und 2 Minuten einkochen.', `${oben ? '' : `${e.nach} `}Spaghetti, Petersilie und Zitronensaft unterheben, mit Salz und Pfeffer abschmecken.${oben ? ` ${e.nach}` : ''}`],
      anrichten: 'Auf vorgewärmte Teller geben und etwas Zitronenabrieb darüberreiben.', wissen: ['Öl und Nudelwasser verbinden sich beim Schwenken zu einer leichten Sauce. Das braucht Bewegung, keine Sahne.'], tipp: ['Knoblauch nur goldgelb werden lassen. Braun schmeckt er bitter.'], reste: rest(p), arten: [], geraete: ['herd'], kinder: true,
    }
  },
}

const BOLO = { hack: 'Spaghetti Bolognese', putenhack: 'Spaghetti mit Puten-Bolognese', linsen: 'Spaghetti mit Linsen-Bolognese', rtofu: 'Spaghetti mit Räuchertofu-Bolognese' }
const bolognese = {
  name: 'Bolognese', max: 60,
  kombis: () => kreuz(Object.keys(BOLO), ['moehre', 'champignon', 'zucchini', 'paprika', 'aubergine', 'moehre+champignon', 'moehre+zucchini', 'paprika+zucchini', 'champignon+paprika', 'moehre+erbsen', 'aubergine+zucchini', 'champignon+zucchini', 'aubergine+paprika', 'champignon+spinat']),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett)
    return {
      titel: `${BOLO[p]}, dazu ${und(gn(gs))}`.replace(', dazu', ' mit').replace(/mit (.*) mit /, 'mit $1 und '), info: 'Der Klassiker, dunkel angebraten und lange genug geschmort, mit einer Extraportion Gemüse.', kueche: 'italienisch', l: 1 + lg(gs, P[p].l), zeit: 45, aktiv: 25,
      z: [['Nudeln', 360, 'g', 'spaghetti'], ...pz(p, 'Sauce', p === 'rtofu' ? 'zerbröselt' : undefined), ...gz(gs, 'Sauce', { moehre: 'fein gewürfelt', zucchini: 'klein gewürfelt', paprika: 'klein gewürfelt' }), zwiebel('Sauce', 2), knobi('Sauce'), oel('Sauce', 3, 'olivenoel'), ['Sauce', 2, 'el', 'tomatenmark'], ['Sauce', 800, 'g', 'tomaten-dose'], ['Sauce', 2, 'tl', 'oregano'], ['Obenauf', 40, 'g', 'hartkaese']],
      schritte: [...e.vor, pf.text, `Knoblauch und Tomatenmark 1 Minute mitrösten. Tomaten und Oregano zugeben, salzen und 20 Minuten offen köcheln. ${e.nach}`, dabei(`Spaghetti ${KOCHWASSER}`), 'Sauce mit einem Schuss Kochwasser lockern, mit Salz und Pfeffer abschmecken und mit den Spaghetti mischen.'],
      anrichten: 'In tiefe Teller geben und den Hartkäse darüberstreuen.', wissen: ['Eine gute Bolognese lebt von Röststoffen. Erst wenn es am Topfboden dunkel wird, kommen die Tomaten dazu.'], tipp: ['Gleich die doppelte Menge Sauce kochen und die Hälfte einfrieren.'], reste: 'Die Sauce hält 4 Tage und lässt sich einfrieren.', arten: ['hausmannskost', 'vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}

const lasagne = {
  name: 'Lasagne', max: 80,
  kombis: () => kreuz(['hack', 'putenhack', 'linsen', 'ricotta', 'lachs'], ['spinat', 'zucchini', 'aubergine', 'champignon', 'paprika', 'kuerbis', 'moehre', 'brokkoli', 'champignon+spinat', 'zucchini+paprika', 'aubergine+zucchini', 'moehre+zucchini', 'moehre+champignon', 'zucchini+spinat', 'kuerbis+spinat', 'aubergine+paprika', 'champignon+zucchini', 'brokkoli+champignon', 'lauch+spinat', 'champignon+lauch']),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett)
    return {
      titel: `Lasagne mit ${und([pd(p), ...gd(gs)])}`, info: 'Lasagne zum Sattessen: viel Füllung, wenig Nudelplatten und eine leichte weiße Sauce.', kueche: 'italienisch', l: 1.6 + (p === 'hack' ? -0.3 : 0.4) + lg(gs, P[p].l), zeit: 75, aktiv: 35,
      z: [...pz(p, 'Füllung'), ...gz(gs, 'Füllung'), zwiebel('Füllung'), oel('Füllung', 2, 'olivenoel'), ['Füllung', 700, 'g', 'passata'], ['Füllung', 2, 'tl', 'oregano'], ['Weiße Sauce', 400, 'ml', 'milch'], ['Weiße Sauce', 3, 'el', 'mehl'], ['Weiße Sauce', 2, 'el', 'butter'], ['Schichten', 220, 'g', 'lasagneplatte'], ['Schichten', 100, 'g', 'reibekaese']],
      schritte: [...e.vor, `${pf.text} Passierte Tomaten und Oregano zugeben, salzen und 10 Minuten köcheln.${['hack', 'putenhack', 'linsen'].includes(p) ? ` ${e.nach}` : ''}`, 'Ofen auf 190 °C Ober-/Unterhitze vorheizen. Butter schmelzen, Mehl 1 Minute darin anschwitzen, Milch nach und nach einrühren und 3 Minuten köcheln, bis die Sauce dick wird. Salzen.',
        `Füllung, Lasagneplatten${p === 'ricotta' ? ', Ricotta' : p === 'lachs' ? ', Lachs' : ''} und weiße Sauce in eine Form schichten, mit Sauce und Käse abschließen.`, '35 Minuten backen, bis die Oberfläche goldbraun ist. 10 Minuten ruhen lassen.'],
      anrichten: 'In Stücke schneiden und mit einem breiten Heber auf die Teller setzen.', wissen: ['Zehn Minuten Ruhe nach dem Backen machen den Unterschied: Dann hält die Lasagne beim Schneiden zusammen.'], tipp: ['Die Platten müssen ganz mit Sauce bedeckt sein, sonst werden die Ecken hart.'], reste: FISCH(p) ? 'Hält 1 Tag im Kühlschrank.' : 'Hält 3 Tage und lässt sich in Stücken einfrieren.', arten: FISCH(p) ? ['hausmannskost'] : ['hausmannskost', 'vorkochen'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}

const GSAUCE = {
  rahm: { n: 'in Rahmsauce', z: [[150, 'ml', 'sahne'], [1, 'tl', 'bruehe']], s: 'Sahne, Brühe und 100 ml Wasser zugeben und 3 Minuten einkochen.', p: ['haehnchen', 'pute', 'schinken', 'speck', 'lachs', 'garnele', 'parmesan'] },
  tomate: { n: 'in Tomatensauce', z: [[400, 'g', 'passata'], [1, 'tl', 'oregano']], s: 'Passierte Tomaten und Oregano zugeben, salzen und 5 Minuten köcheln.', p: ['haehnchen', 'hack', 'putenhack', 'garnele', 'thunfisch', 'mozzarella', 'feta', 'ricotta', 'kichererbse', 'weisse', 'linsen', 'parmesan'] },
  pesto: { n: 'mit Pesto', z: [[90, 'g', 'pesto']], s: 'Pesto mit 100 ml heißem Wasser verrühren und unterheben.', p: ['haehnchen', 'garnele', 'mozzarella', 'feta', 'lachs', 'weisse'] },
}
const gnocchi = {
  name: 'Gnocchi aus der Pfanne', max: 290,
  kombis: () => Object.entries(GSAUCE).flatMap(([s, x]) => kreuz(x.p, ohne(gk('mediterran'), 'fenchel', 'moehre', ...(s === 'tomate' ? ['kirschtomate'] : [])), [s])),
  baue(p, gg, s) {
    const gs = gemuese(gg), S = GSAUCE[s], e = ew(p), pf = pfanne(gs, 'im restlichen Öl'), zeit = auf5(18 + e.min + pf.min), oben = OBENAUF.includes(p)
    return {
      titel: `Gnocchi ${S.n}${s === 'pesto' ? ',' : ' mit'} ${und([...(oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])}`, info: 'Gnocchi direkt aus der Packung knusprig gebraten, ganz ohne Kochen.', kueche: 'italienisch', l: 1.7 + (gs.length > 1 ? 0.3 : 0) + lg(gs, P[p].l), zeit, aktiv: zeit - 5,
      z: [['Pfanne', 900, 'g', 'gnocchi'], ...(oben ? [] : pz(p, 'Pfanne')), ...gz(gs, 'Pfanne'), zwiebel('Pfanne'), oel('Pfanne', 3, 'olivenoel'), ...S.z.map((x) => ['Sauce', ...x]), ...(oben ? pz(p, 'Obenauf') : [])],
      schritte: ['Gnocchi in einem Drittel vom Öl in einer großen Pfanne 6 Minuten goldbraun braten und herausnehmen.', ...e.vor.map((x) => x.replace('in der Hälfte vom Öl', 'in etwas Öl')), pf.text, `${S.s}${oben ? '' : ` ${e.nach}`}`, `Gnocchi unterheben, mit Salz und Pfeffer abschmecken.${oben ? ` ${e.nach}` : ''}`],
      anrichten: 'In der Pfanne auf den Tisch stellen, jeder nimmt sich.', wissen: ['Gebratene Gnocchi bekommen außen eine Kruste und bleiben innen weich. Gekocht schaffen sie das nicht.'], tipp: ['Die Gnocchi erst zum Schluss wieder unterheben, sonst weicht die Kruste auf.'], reste: rest(p), arten: ['topf'], geraete: ['herd'], kinder: true,
    }
  },
}

const gnocchiauflauf = {
  name: 'Gnocchi-Auflauf', max: 110,
  kombis: () => kreuz(['mozzarella', 'feta', 'hack', 'putenhack', 'haehnchen', 'schinken', 'thunfisch', 'weisse'], ohne(gk('mediterran'), 'fenchel', 'moehre', 'kirschtomate')),
  baue(p, gg) {
    const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), oben = OBENAUF.includes(p)
    return {
      titel: `Gnocchi-Auflauf mit ${und([...(oben ? [] : [pd(p)]), ...gd(gs), ...(oben ? [pd(p)] : [])])}`, info: 'Gnocchi kommen ungekocht in die Form und garen in der Tomatensauce.', kueche: 'italienisch', l: 1.8 + lg(gs, P[p].l), zeit: 45, aktiv: 20,
      z: [['Auflauf', 800, 'g', 'gnocchi'], ...(oben ? [] : pz(p, 'Auflauf')), ...gz(gs, 'Auflauf'), zwiebel('Auflauf'), oel('Auflauf', 2, 'olivenoel'), ['Auflauf', 500, 'g', 'passata'], ['Auflauf', 2, 'tl', 'oregano'], ...(oben ? pz(p, 'Obenauf') : [['Obenauf', 100, 'g', 'reibekaese']])],
      schritte: ['Ofen auf 200 °C Ober-/Unterhitze vorheizen.', ...e.vor, `${pf.text} Passierte Tomaten, Oregano und 150 ml Wasser zugeben, salzen und aufkochen.`, `Mit den Gnocchi${oben ? '' : ` und ${pn(p)}`} in einer Auflaufform mischen. ${oben ? `${pn(p)} darauf verteilen.` : 'Mit Käse bestreuen.'}`, '20 Minuten backen, bis es am Rand blubbert und oben bräunt. 5 Minuten ruhen lassen.'],
      anrichten: 'Aus der Form löffeln und frisch gemahlenen Pfeffer darübergeben.', wissen: ['Frische Gnocchi sind schon vorgegart. In der heißen Sauce werden sie in 20 Minuten weich, ohne zu zerfallen.'], tipp: ['Die Sauce darf ruhig dünn sein. Gnocchi saugen beim Backen viel auf.'], reste: FISCH(p) ? REST.f : 'Hält 3 Tage und schmeckt auch aufgewärmt.', arten: FISCH(p) ? ['hausmannskost'] : ['hausmannskost', 'vorkochen'], geraete: ['herd', 'ofen'], kinder: true,
    }
  },
}

const TSAUCE = { tomate: ['Tomatensauce', [[500, 'g', 'passata'], [2, 'tl', 'oregano']], 'Passierte Tomaten und Oregano zugeben, salzen und 6 Minuten köcheln.'], rahm: ['Rahmsauce', [[150, 'ml', 'sahne'], [2, 'tl', 'bruehe']], 'Sahne, Brühe und 150 ml Kochwasser zugeben und 3 Minuten einkochen.'], butter: ['Zitronenbutter', [[2, 'el', 'butter'], [1, 'stk', 'zitrone']], 'Butter, Zitronensaft und 100 ml Kochwasser zugeben und 1 Minute schwenken.'] }
const tortellini = {
  name: 'Tortellini', max: 100,
  kombis: () => kreuz(ohne(gk('mediterran'), 'fenchel', 'spinat'), Object.keys(TSAUCE)).filter(([gg, s]) => !(s === 'tomate' && hat(gg, 'kirschtomate'))),
  baue(gg, s) {
    const gs = gemuese(gg), [n, z, t] = TSAUCE[s], pf = pfanne(gs, 'im Öl'), zeit = auf5(10 + pf.min)
    return {
      titel: `Tortellini mit ${und(gd(gs))} in ${n}`, info: 'Gefüllte Nudeln aus dem Kühlregal, dazu frisches Gemüse. Fertig, bevor jemand Hunger hat.', kueche: 'italienisch', l: 1.2 + (gs.length > 1 ? 0.4 : 0) + lg(gs), zeit, aktiv: zeit - 5,
      z: [['Nudeln', 750, 'g', 'tortellini'], ...gz(gs, 'Sauce'), zwiebel('Sauce'), oel('Sauce', 2, 'olivenoel'), ...z.map((x) => ['Sauce', ...x]), ['Obenauf', 40, 'g', 'hartkaese']],
      schritte: ['Tortellini in siedendem Salzwasser nach Packung garen, etwas Kochwasser aufheben und abgießen.', dabei(pf.text), t, `Tortellini unterheben. ${ABSCHMECKEN}`], anrichten: 'In tiefe Teller geben und den Hartkäse darüberstreuen.',
      wissen: ['Gefüllte Nudeln sollen nur sieden. Sprudelndes Wasser reißt sie auf, und die Füllung schwimmt davon.'], tipp: ['Tortellini schmecken am nächsten Tag in der Pfanne gebraten fast noch besser.'], reste: 'Hält 2 Tage. In der Pfanne wieder erhitzen.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}

// ---------------------------------------------------------------- Pfanne mit Sauce und Beilage
const SAUCE = {
  rahm: { n: 'Rahmsauce', z: [[150, 'ml', 'sahne'], [2, 'tl', 'bruehe'], [1, 'el', 'staerke']], s: 'Brühe, Sahne und 250 ml Wasser zugeben und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren, einrühren und 2 Minuten köcheln, bis die Sauce bindet.', min: 4, l: 0, i: 'Milde Rahmsauce, zartes Gemüse und etwas zum Auftunken.',
    p: ['haehnchen', 'pute', 'filet', 'schwein', 'rind', 'lachs'], w: 'Stärke immer kalt anrühren. In heißer Sauce klumpt sie sofort.', k: 'deutsch' },
  senf: { n: 'Senfsauce', z: [[150, 'g', 'creme-fraiche'], [2, 'el', 'senf'], [2, 'tl', 'bruehe'], [2, 'tl', 'staerke']], s: 'Brühe und 300 ml Wasser zugeben und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren und einrühren. Vom Herd nehmen, Crème fraîche und Senf unterrühren.', min: 4, l: 0, i: 'Cremig mit leichter Schärfe vom Senf, wie aus Omas Küche.',
    p: ['haehnchen', 'pute', 'filet', 'schwein', 'ei', 'lachs', 'seelachs', 'kabeljau', 'linsen'], w: 'Senf verliert beim Kochen seinen Geschmack. Deshalb kommt er erst dazu, wenn der Topf nicht mehr kocht.', k: 'deutsch' },
  paprika: { n: 'Paprikarahm', z: [[150, 'g', 'saure-sahne'], [2, 'el', 'tomatenmark'], [1, 'el', 'paprikapulver'], [2, 'tl', 'bruehe']], s: 'Tomatenmark 1 Minute mitrösten. Paprikapulver einrühren und sofort Brühe und 300 ml Wasser zugeben. 4 Minuten köcheln, vom Herd nehmen und die saure Sahne unterrühren.', min: 6, l: 0, i: 'Fruchtig und mild, mit viel Paprikapulver und einem Klecks saurer Sahne.',
    p: ['haehnchen', 'pute', 'schwein', 'rind', 'hack', 'putenhack', 'kichererbse', 'weisse', 'rtofu'], w: 'Paprikapulver verbrennt in Sekunden und wird bitter. Nach dem Einrühren sofort ablöschen.', k: 'deutsch' },
  kraeuter: { n: 'Kräutersauce', z: [[200, 'g', 'frischkaese'], [1, 'bund', 'schnittlauch', 'in Röllchen'], [2, 'tl', 'bruehe']], s: 'Brühe und 250 ml Wasser zugeben und aufkochen. Frischkäse einrühren und 2 Minuten köcheln, Schnittlauch unterrühren.', min: 3, l: 0, i: 'Frischkäse und Schnittlauch machen daraus in Minuten eine cremige Sauce.',
    p: ['haehnchen', 'pute', 'filet', 'ei', 'lachs', 'seelachs', 'weisse', 'thunfisch'], w: 'Kräuter erst am Ende zugeben. Mitgekocht verlieren sie Farbe und Duft.', k: 'deutsch' },
  curry: { n: 'milder Currysauce', z: [[150, 'ml', 'sahne'], [1, 'el', 'curry'], [2, 'tl', 'bruehe'], [1, 'el', 'staerke']], s: 'Currypulver 30 Sekunden mitrösten. Brühe, Sahne und 250 ml Wasser zugeben und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren, einrühren und 2 Minuten köcheln.', min: 5, l: 0.4, i: 'Currysauce, wie man sie aus der Kantine kennt, nur richtig gut.',
    p: ['haehnchen', 'pute', 'ei', 'seelachs', 'garnele', 'kichererbse', 'linsen'], w: 'Currypulver kurz im Fett rösten. Erst dann entfaltet es sein Aroma.', k: 'deutsch' },
  zwiebel: { n: 'Zwiebelsauce', z: [[2, 'stk', 'zwiebel', 'in Ringen'], [3, 'tl', 'bruehe'], [1, 'el', 'senf'], [1, 'el', 'staerke']], s: 'Zwiebelringe 4 Minuten mitbraten. Brühe, Senf und 350 ml Wasser zugeben und aufkochen. Stärke mit etwas kaltem Wasser glatt rühren, einrühren und 3 Minuten köcheln.', min: 7, l: 0, i: 'Dunkle Zwiebelsauce ohne Tütenpulver, dazu viel Gemüse.',
    p: ['filet', 'schwein', 'rind', 'hack', 'pute', 'rtofu'], w: 'Braune Zwiebeln geben der Sauce Farbe, Süße und Bindung. Das ersetzt jede Tüte.', k: 'deutsch' },
  hafer: { n: 'cremiger Hafersauce', z: [[200, 'ml', 'hafersahne'], [2, 'tl', 'bruehe'], [1, 'el', 'senf']], s: 'Hafercreme, Brühe, Senf und 150 ml Wasser zugeben und 3 Minuten köcheln.', min: 3, l: 0.7, i: 'Rein pflanzlich und trotzdem cremig.', p: ['rtofu', 'kichererbse', 'weisse', 'tofu', 'linsen'], w: 'Hafercreme gerinnt nicht und darf ruhig kurz kochen.', k: 'deutsch' },
}
/** Pfannengericht mit Sauce: Beilage ansetzen, Eiweiß bräunen, Gemüse garen, Sauce, alles zusammen */
function mitSauce(p, gg, S, b, { id, kueche, l, oelId = 'rapsoel', arten, schluss = ABSCHMECKEN }) {
  const gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), kochen = 7 + e.min + pf.min + S.min + 3, zeit = auf5(Math.max(kochen, B[b].zeit + 3)), oben = OBENAUF.includes(p)
  return {
    titel: `${p === 'schwein' ? 'Geschnetzeltes' : P[p].n} in ${S.n} mit ${und([...gd(gs), B[b].n])}`, info: S.i, kueche, l, zeit, aktiv: Math.min(zeit, kochen),
    z: [...pz(p, 'Pfanne'), ...gz(gs, 'Pfanne'), zwiebel('Pfanne'), oel('Pfanne', p === 'ei' ? 2 : 3, oelId), ...S.z.map((x) => ['Sauce', ...x]), ...bz(b)],
    schritte: [...(kurz(b) ? [] : [`${B[b].s}${p === 'ei' ? ` ${ei8}` : ''}`]), ...(p === 'ei' ? [] : e.vor), pf.text, ...(kurz(b) ? [dabei(B[b].s)] : []), S.s, oben ? `${schluss} ${e.nach}` : `${e.nach} ${schluss}`],
    anrichten: `${B[b].n === 'Klößen' ? 'Klöße' : B[b].n} auf die Teller geben, Sauce und Gemüse daneben.`, wissen: [S.w, P[p].w, gs[0].w], tipp: [B[b].t, P[p].t, gs.at(-1).t], reste: rest(p), arten, geraete: ['herd'], kinder: true,
  }
}
const rahmpfanne = {
  name: 'Pfannengericht mit Sauce', max: 640,
  kombis: () => Object.entries(SAUCE).flatMap(([s, S]) => kreuz(S.p, ohne(gk('deutsch'), 'kirschtomate', ...(s === 'rahm' || s === 'kraeuter' || s === 'hafer' ? ['mais'] : ['mais', 'wirsing', 'rosenkohl'])), [s], ['reis', 'kartoffeln', 'pueree', 'nudeln', 'spaetzle', 'knoedel'])).filter(([p, , s, b]) => !(b === 'knoedel' && !['schwein', 'filet', 'rind', 'rtofu'].includes(p)) && !(b === 'spaetzle' && (FISCH(p) || ['kichererbse', 'hack'].includes(p) || s === 'curry')) && !(s === 'curry' && ['pueree', 'knoedel'].includes(b)) && !(p === 'linsen' && ['reis', 'pueree'].includes(b) === false && s !== 'senf') && !(p === 'ei' && ['nudeln', 'spaetzle'].includes(b))),
  baue: (p, gg, s, b) => mitSauce(p, gg, SAUCE[s], b, { id: s, kueche: 'deutsch', l: 1.6 + (gg.includes('+') ? 0.3 : 0) + lg(gemuese(gg), SAUCE[s].l, P[p].l), arten: s === 'curry' || FISCH(p) ? (s === 'curry' ? [] : ['hausmannskost']) : ['hausmannskost', 'vorkochen'] }),
}
const MSAUCE = {
  tomate: { n: 'Tomatensauce', z: [[500, 'g', 'passata'], [2, 'tl', 'oregano'], [2, 'zehe', 'knoblauch', 'gehackt']], s: 'Knoblauch kurz mitbraten. Passierte Tomaten und Oregano zugeben, salzen und 6 Minuten köcheln.', min: 7, l: 0, i: 'Viel Gemüse in einer schnellen Tomatensauce mit Knoblauch und Oregano.', k: 'italienisch',
    p: ['haehnchen', 'pute', 'hack', 'putenhack', 'garnele', 'seelachs', 'kabeljau', 'thunfisch', 'feta', 'halloumi', 'mozzarella', 'kichererbse', 'weisse', 'linsen'], w: 'Die Tomaten offen köcheln lassen. Erst wenn Wasser verdampft, schmecken sie kräftig.' },
  zitrone: { n: 'Zitronensauce', z: [[1, 'stk', 'zitrone'], [2, 'tl', 'bruehe'], [2, 'tl', 'staerke'], [1, 'bund', 'petersilie', 'gehackt']], s: 'Brühe und 250 ml Wasser zugeben und aufkochen. Stärke mit dem Zitronensaft glatt rühren, einrühren und 1 Minute köcheln. Petersilie unterrühren.', min: 3, l: 0.5, i: 'Leicht, frisch und in einer Pfanne gemacht.', k: 'griechisch',
    p: ['haehnchen', 'pute', 'lachs', 'kabeljau', 'garnele', 'feta', 'kichererbse'], w: 'Zitrone erst am Ende zugeben. Lange gekocht wird sie bitter.' },
  balsamico: { n: 'Balsamicosauce', z: [[4, 'el', 'balsamico'], [1, 'el', 'honig'], [2, 'tl', 'bruehe'], [2, 'tl', 'staerke']], s: 'Balsamico und Honig zugeben und 1 Minute einkochen. Brühe und 250 ml Wasser angießen, Stärke mit etwas kaltem Wasser glatt rühren, einrühren und 2 Minuten köcheln.', min: 4, l: 0.6, i: 'Süß-säuerlich glänzende Sauce, die gebratenem Gemüse richtig guttut.', k: 'italienisch',
    p: ['haehnchen', 'filet', 'rind', 'feta', 'halloumi', 'weisse'], w: 'Balsamico wird beim Einkochen mild und süß. Roh schmeckt er nur sauer.' },
  oliven: { n: 'Tomaten-Oliven-Sauce', z: [[400, 'g', 'tomaten-dose'], [80, 'g', 'olive'], [2, 'zehe', 'knoblauch', 'gehackt'], [1, 'tl', 'thymian']], s: 'Knoblauch kurz mitbraten. Tomaten, Oliven und Thymian zugeben und 6 Minuten offen köcheln.', min: 7, l: 0.7, i: 'Tomaten, Oliven, Thymian: mehr braucht es nicht für Urlaubsgeschmack.', k: 'mediterran',
    p: ['haehnchen', 'pute', 'kabeljau', 'seelachs', 'feta', 'garnele', 'weisse', 'thunfisch'], w: 'Oliven bringen viel Salz mit. Deshalb erst am Ende abschmecken.' },
  joghurt: { n: 'Knoblauch-Joghurtsauce', z: [[400, 'g', 'joghurt'], [2, 'zehe', 'knoblauch', 'fein gerieben'], [1, 'el', 'staerke'], [1, 'tl', 'oregano']], s: 'Joghurt mit Stärke, Knoblauch, Oregano und Salz glatt rühren. Vom Herd nehmen, den Joghurt mit 100 ml Wasser unterrühren und nur noch sanft erwärmen.', min: 3, l: 0.6, i: 'Cremige Joghurtsauce mit Knoblauch, leicht und trotzdem sättigend.', k: 'griechisch',
    p: ['haehnchen', 'pute', 'hack', 'putenhack', 'kichererbse'], w: 'Joghurt gerinnt beim Kochen. Stärke schützt ihn, und mehr als warm soll er nicht werden.' },
}
const mittelmeer = {
  name: 'Mittelmeer-Pfanne mit Sauce', max: 420,
  kombis: () => Object.entries(MSAUCE).flatMap(([s, S]) => kreuz(S.p, ohne(gk('mediterran'), ...(['tomate', 'oliven'].includes(s) ? ['kirschtomate'] : [])), [s], ['reis', 'kartoffeln', 'couscous', 'bulgur', 'nudeln', 'brot'])).filter(([p, , s, b]) => !(b === 'brot' && !['feta', 'halloumi', 'mozzarella', 'weisse', 'garnele', 'linsen'].includes(p)) && !(b === 'nudeln' && ['tomate', 'joghurt', 'balsamico'].includes(s))),
  baue: (p, gg, s, b) => mitSauce(p, gg, MSAUCE[s], b, { id: s, kueche: MSAUCE[s].k, l: 1.9 + (gg.includes('+') ? 0.2 : 0) + lg(gemuese(gg), MSAUCE[s].l, P[p].l, B[b].l), oelId: 'olivenoel', arten: FISCH(p) || s === 'joghurt' ? [] : ['vorkochen'] }),
}

// ---------------------------------------------------------------- Curry und Asia
const CSAUCE = {
  kokos: { n: 'Kokos-Curry', z: [[400, 'ml', 'kokosmilch'], [1, 'el', 'curry'], [20, 'g', 'ingwer', 'fein gerieben'], [2, 'tl', 'bruehe']], s: 'Ingwer und Currypulver 30 Sekunden mitrösten. Kokosmilch, Brühe und 100 ml Wasser zugeben und 6 Minuten köcheln.', l: 0, kueche: 'indisch', p: ['haehnchen', 'pute', 'garnele', 'seelachs', 'kabeljau', 'lachs', 'kichererbse', 'linsen', 'tofu', 'ei'], i: 'Mild, cremig und kein bisschen scharf.' },
  tomate: { n: 'Tomaten-Curry', z: [[400, 'g', 'tomaten-dose'], [150, 'g', 'joghurt'], [1, 'el', 'curry'], [2, 'tl', 'garam-masala'], [20, 'g', 'ingwer', 'fein gerieben']], s: 'Ingwer, Currypulver und Garam Masala 30 Sekunden mitrösten. Tomaten und 100 ml Wasser zugeben und 8 Minuten köcheln. Vom Herd nehmen und den Joghurt unterrühren.', l: 0.2, kueche: 'indisch', p: ['haehnchen', 'pute', 'hack', 'putenhack', 'garnele', 'kabeljau', 'kichererbse', 'linsen', 'ei'], i: 'Fruchtige Tomaten, warme Gewürze und Joghurt, der alles mild macht.' },
  rahm: { n: 'Rahm-Curry', z: [[150, 'ml', 'sahne'], [1, 'el', 'curry'], [1, 'stk', 'apfel', 'gerieben'], [2, 'tl', 'bruehe']], s: 'Currypulver 30 Sekunden mitrösten. Apfel, Brühe, Sahne und 200 ml Wasser zugeben und 6 Minuten köcheln.', l: -0.4, kueche: 'indisch', p: ['haehnchen', 'pute', 'garnele', 'seelachs', 'kichererbse', 'ei'], i: 'Mit Apfel und Sahne: das Curry, das auch Kinder mögen.' },
  erdnuss: { n: 'Erdnuss-Curry', z: [[80, 'g', 'erdnussmus'], [200, 'ml', 'kokosmilch'], [1, 'el', 'curry'], [1, 'stk', 'limette'], [2, 'tl', 'bruehe']], s: 'Currypulver 30 Sekunden mitrösten. Kokosmilch, Brühe, Erdnussmus und 250 ml Wasser einrühren und 5 Minuten köcheln. Mit Limettensaft abschmecken.', l: 0.9, kueche: 'asiatisch', p: ['haehnchen', 'pute', 'garnele', 'tofu', 'kichererbse'], i: 'Sämig, nussig und mit Limette abgeschmeckt.' },
}
const curry = {
  name: 'Curry', max: 430,
  kombis: () => Object.entries(CSAUCE).flatMap(([s, S]) => kreuz([s], S.p, ohne(gk('curry'), ...(s === 'tomate' ? ['kirschtomate'] : [])), ['basmati', 'naan', 'kartoffeln'])).filter(([s, p, , b]) => !(b === 'naan' && !['kichererbse', 'linsen', 'hack', 'putenhack', 'haehnchen'].includes(p)) && !(b === 'kartoffeln' && !['ei', 'seelachs', 'haehnchen'].includes(p)) && !(b === 'kartoffeln' && s === 'erdnuss')),
  baue(s, p, gg, b) {
    const S = CSAUCE[s], gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett), kochen = 7 + e.min + pf.min + 8 + 3, zeit = auf5(Math.max(kochen, B[b].zeit + 3))
    return {
      titel: `${S.n} mit ${und([pd(p), ...gd(gs), B[b].n])}`, info: S.i, kueche: S.kueche, l: 2.4 + lg(gs, S.l, P[p].l ? P[p].l / 2 : 0), zeit, aktiv: Math.min(zeit, kochen),
      z: [...pz(p, 'Curry', P[p].wuerfel), ...gz(gs, 'Curry'), zwiebel('Curry'), oel('Curry', 2), ...S.z.map((x) => ['Curry', ...x]), ...bz(b)],
      schritte: [...(kurz(b) ? [] : [`${B[b].s}${p === 'ei' ? ` ${ei8}` : ''}`]), ...(p === 'ei' ? [] : e.vor), pf.text, S.s, ...(kurz(b) ? [dabei(B[b].s)] : []), `${e.nach} Mit Salz${s === 'erdnuss' ? '' : ' und einer Prise Zucker'} abschmecken.`],
      anrichten: 'Curry in tiefe Teller geben, die Beilage daneben.', wissen: ['Gewürze immer kurz im heißen Fett rösten. Ihr Aroma löst sich in Öl, nicht in Wasser.', P[p].w, gs[0].w], tipp: ['Ein Curry wird am nächsten Tag besser. Die Gewürze ziehen dann durch.', B[b].t, P[p].t], reste: rest(p), arten: FISCH(p) ? [] : ['vorkochen'], geraete: ['herd'], kinder: true,
    }
  },
}
const ASAUCE = {
  ingwer: { t: (p) => `${P[p].n} in Ingwer-Soja-Sauce`, z: [[5, 'el', 'sojasauce'], [20, 'g', 'ingwer', 'fein gerieben'], [1, 'el', 'honig'], [2, 'tl', 'staerke']], s: 'Ingwer 30 Sekunden mitbraten. Sojasauce, Honig, Stärke und 150 ml kaltes Wasser verrühren, zugeben und 1 Minute aufkochen, bis die Sauce glänzt.', l: 0, i: 'Frisch vom Ingwer, würzig von der Sojasauce.' },
  honig: { t: (p) => `${P[p].n} in Honig-Soja-Sauce`, z: [[5, 'el', 'sojasauce'], [2, 'el', 'honig'], [2, 'zehe', 'knoblauch', 'gehackt'], [2, 'tl', 'staerke']], s: 'Knoblauch 30 Sekunden mitbraten. Sojasauce, Honig, Stärke und 150 ml kaltes Wasser verrühren, zugeben und 1 Minute aufkochen, bis die Sauce glänzt.', l: -0.3, i: 'Süß, salzig, glänzend. Die Sauce gelingt in einer Minute.' },
  suess: { t: (p) => `${P[p].n} süß-sauer`, z: [[4, 'el', 'ketchup'], [3, 'el', 'essig'], [2, 'el', 'sojasauce'], [1, 'el', 'honig'], [1, 'el', 'staerke']], s: 'Ketchup, Essig, Sojasauce, Honig, Stärke und 200 ml kaltes Wasser verrühren, zugeben und 2 Minuten aufkochen, bis die Sauce bindet.', l: -0.3, i: 'Süß-sauer wie beim Lieferdienst, nur mit mehr Gemüse und ohne Frittierfett.' },
  erdnuss: { t: (p) => `${P[p].n} in Erdnusssauce`, z: [[80, 'g', 'erdnussmus'], [3, 'el', 'sojasauce'], [1, 'stk', 'limette'], [1, 'el', 'honig']], s: 'Erdnussmus, Sojasauce, Honig, Limettensaft und 250 ml heißes Wasser glatt rühren, zugeben und 2 Minuten erhitzen.', l: 0.8, i: 'Cremige Erdnusssauce, die einfach zusammengerührt wird.' },
}
const asia = {
  name: 'Asia-Pfanne mit Reis', max: 320,
  kombis: () => kreuz(Object.keys(ASAUCE), ['haehnchen', 'pute', 'schwein', 'rind', 'garnele', 'lachs', 'tofu', 'rtofu'], gk('asiatisch')).filter(([s, p]) => !(s === 'suess' && ['rind', 'lachs', 'rtofu'].includes(p)) && !(s === 'erdnuss' && ['schwein', 'lachs', 'rtofu'].includes(p))),
  baue(s, p, gg) {
    const S = ASAUCE[s], gs = gemuese(gg), e = ew(p), pf = pfanne(gs, e.fett, []), zeit = auf5(Math.max(23, 12 + e.min + pf.min + 3))
    return {
      titel: `${S.t(p)} mit ${und([...gd(gs), 'Reis'])}`, info: S.i, kueche: 'asiatisch', l: 2.5 + lg(gs, S.l, P[p].l ? P[p].l / 2 : 0), zeit, aktiv: zeit - 5,
      z: [...pz(p, 'Pfanne'), ...gz(gs, 'Pfanne'), oel('Pfanne', 3), ...S.z.map((x) => ['Sauce', ...x]), ...bz('basmati')],
      schritte: [B.basmati.s, ...e.vor, pf.text, S.s, `${e.nach} Alles in der Sauce wenden.`],
      anrichten: 'Reis in Schalen geben, Pfanne darüber.', wissen: ['Erst alles schneiden, dann den Herd anmachen. Beim schnellen Braten bleibt keine Zeit zum Schnippeln.', P[p].w, gs[0].w], tipp: ['Die Sauce bindet erst, wenn sie kurz kocht. Also nicht zu früh vom Herd nehmen.', gs.at(-1).t, P[p].t], reste: FISCH(p) ? REST.f : 'Hält 2 Tage. Kurz in der Pfanne erhitzen.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
const asianudeln = {
  name: 'Gebratene Asia-Nudeln', max: 170,
  kombis: () => kreuz(['soja', 'erdnuss'], ['haehnchen', 'pute', 'rind', 'schwein', 'garnele', 'tofu', 'rtofu', 'ei'], gk('asiatisch')).filter(([s, p]) => !(s === 'erdnuss' && ['rind', 'schwein', 'ei'].includes(p))),
  baue(s, p, gg) {
    const gs = gemuese(gg), e = ew(p), ruehr = p === 'ei', pf = pfanne(gs, 'im restlichen Öl', []), erd = s === 'erdnuss', zeit = auf5(12 + (ruehr ? 3 : e.min) + pf.min + 2)
    return {
      titel: `${erd ? 'Erdnuss-Nudeln' : 'Gebratene Nudeln'} mit ${und([pd(p), ...gd(gs)])}`, info: erd ? 'Nudeln in cremiger Erdnusssauce, mit viel Gemüse.' : 'Besser als vom Lieferdienst: viel Gemüse, wenig Öl, in einer Pfanne.', kueche: 'asiatisch', l: 2.1 + (erd ? 1 : 0) + lg(gs, P[p].l ? P[p].l / 2 : 0), zeit, aktiv: zeit - 5,
      z: [['Nudeln', 280, 'g', 'mienudel'], ...pz(p, 'Pfanne'), ...gz(gs, 'Pfanne'), oel('Pfanne', 3), ...(erd ? [['Sauce', 80, 'g', 'erdnussmus'], ['Sauce', 3, 'el', 'sojasauce'], ['Sauce', 1, 'stk', 'limette']] : [['Sauce', 5, 'el', 'sojasauce'], ['Sauce', 1, 'el', 'honig'], ['Sauce', 2, 'zehe', 'knoblauch', 'gehackt']])],
      schritte: ['Mie-Nudeln nach Packung garen, abgießen und kalt abspülen.', ...(ruehr ? ['Eier verquirlen, in der Hälfte vom Öl 2 Minuten stocken lassen, grob zerteilen und herausnehmen.'] : e.vor), pf.text,
        erd ? 'Erdnussmus, Sojasauce, Limettensaft und 200 ml heißes Wasser glatt rühren.' : 'Knoblauch 30 Sekunden mitbraten. Sojasauce und Honig verrühren.', `${ruehr ? 'Ei zugeben.' : e.nach} Nudeln und Sauce unterheben und 2 Minuten bei großer Hitze braten.`],
      anrichten: 'Sofort in Schalen verteilen, solange die Nudeln heiß sind.', wissen: ['Kalt abgespülte Nudeln verlieren Stärke und kleben in der Pfanne nicht.', gs[0].w], tipp: ['Große Hitze und eine große Pfanne. Sonst dämpfen die Nudeln, statt zu braten.', gs.at(-1).t], reste: FISCH(p) ? REST.f : 'Hält 2 Tage. In der Pfanne wieder erhitzen.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
const bratreis = {
  name: 'Gebratener Reis', max: 90,
  kombis: () => kreuz(['ohne', 'haehnchen', 'pute', 'garnele', 'schinken', 'rtofu', 'lachs', 'speck'], ohne(gk('asiatisch'), 'pakchoi')),
  baue(p, gg) {
    const gs = gemuese(gg), leer = p === 'ohne', e = leer ? { vor: [], min: 0 } : ew(p), pf = pfanne(gs, 'im restlichen Öl'), zeit = auf5(Math.max(28, 14 + e.min + pf.min + 6))
    return {
      titel: `Gebratener Reis mit ${und([...(leer ? [] : [pd(p)]), ...gd(gs), 'Ei'])}`, info: 'Reste-Klassiker: Reis, Ei und Gemüse, heiß und schnell gebraten.', kueche: 'asiatisch', l: 1.8 + lg(gs, leer ? 0 : P[p].l ? P[p].l / 2 : 0), zeit, aktiv: zeit - 8,
      z: [['Reis', 260, 'g', 'reis'], ...(leer ? [] : pz(p, 'Pfanne')), ...gz(gs, 'Pfanne'), zwiebel('Pfanne'), ['Pfanne', leer ? 8 : 4, 'stk', 'ei'], oel('Pfanne', 3), ['Pfanne', 4, 'el', 'sojasauce']],
      schritte: ['Reis mit 520 ml Wasser aufkochen, zugedeckt bei kleiner Hitze 15 Minuten garen und offen ausdampfen lassen.', ...(e.vor ?? []), 'Eier verquirlen, in etwas Öl 2 Minuten stocken lassen, grob zerteilen und herausnehmen.', pf.text, `Reis zugeben und 4 Minuten kräftig braten. ${leer ? '' : `${e.nach} `}Ei und Sojasauce unterheben.`],
      anrichten: 'In Schalen drücken und auf die Teller stürzen oder einfach aus der Pfanne essen.', wissen: ['Der Reis muss trocken sein, bevor er in die Pfanne kommt. Nasser Reis klebt und wird Brei.'], tipp: ['Mit Reis vom Vortag wird es am besten und geht doppelt so schnell.'], reste: !leer && FISCH(p) ? REST.f : 'Hält 2 Tage. In der Pfanne erhitzen, bis alles dampft.', arten: [], geraete: ['herd'], kinder: true,
    }
  },
}
export { kreuz, gk, paare, hat, ohne, gd, gn, lg, zwiebel, knobi, oel, ew, ei8, FISCH, rest, ABSCHMECKEN }
export const TEIL1 = { nudeltomate, nudelrahm, nudeltopf, nudelauflauf, nudelpesto, nudelknoblauch, bolognese, lasagne, gnocchi, gnocchiauflauf, tortellini, rahmpfanne, mittelmeer, curry, asia, asianudeln, bratreis }
