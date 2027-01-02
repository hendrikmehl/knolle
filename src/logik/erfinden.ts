import { ARTEN, KATALOG, KUECHEN, REZEPT, REZEPTE } from './daten'
import { hindernisse, vorlieben, ZIELWERTE } from './planer'
import { ausgefallen, istSalat } from './skala.mjs'
import { artName, SORTEN } from './sorten'
import { berechne, inBasis, istEinfach, pruefeArten, pruefeTeller, REGELN } from './teller.mjs'
import type { Mahl, Produkt, Profil, Rezept, RezeptZutat } from './typen'

// Claude schlägt vor, die App prüft: Jede Zutat muss im Katalog stehen, Nährwerte und Allergene rechnet die App selbst.
// So passen auch erfundene Gerichte in Einkaufsliste, Preise und Plan.

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const DIAETTEXT = { alles: '', pescetarisch: 'Kein Fleisch, Fisch ist erlaubt.', vegetarisch: 'Kein Fleisch und kein Fisch.', vegan: 'Rein pflanzlich.' }
const RANG = { fleisch: 0, fisch: 1, tier: 2, pflanze: 3 }, ERLAUBT = { alles: 0, pescetarisch: 1, vegetarisch: 2, vegan: 3 }
const darf = (k: Produkt, p: Profil) => RANG[k.art] >= ERLAUBT[p.diaet] && !k.allergene.some((a) => p.allergene.includes(a)) && !k.abneigungen.some((a) => p.abneigungen.includes(a))
const inSaison = (k: Produkt, monat: number) => !k.saison || k.saison.includes(monat)
const wert = (x: number) => Math.round(x * 10) / 10

function zeile(k: Produkt) {
  const je = k.basis === 'g' || k.basis === 'ml' ? 100 : 1
  return `${k.id} | ${k.name} | ${[k.basis, ...Object.keys(k.einheiten)].join(', ')} | ${Math.round(k.kcal * je)} kcal, ${wert(k.naehr[0] * je)} g Eiweiß je ${je} ${k.basis}`
}
/** ein Gericht so, wie Claude es schreiben soll */
const alsVorlage = (r: Rezept) => JSON.stringify({
  titel: r.titel, info: r.info, kueche: r.kueche, arten: r.arten.filter((a) => a !== 'einfach'), zeit: r.zeit, aktiv: r.aktiv, scharf: !!r.scharf, kinder: r.kinder, geraete: r.geraete,
  zutaten: r.zutaten.map((z) => ({ teil: z.teil, id: z.id, menge: z.menge, einheit: z.einheit, hinweis: z.hinweis })),
  schritte: r.schritte, anrichten: r.anrichten, wissen: r.wissen, tipp: r.tipp, reste: r.reste,
})

/** Ein einzeln geschriebenes Gericht als Vorbild, das zur Ernährung und zum Schieberegler passt */
const beispiel = (p: Profil) => REZEPTE.filter((r) => !r.grund && !r.erfunden && !istSalat(r) && (p.ausgefallen > 3 || r.bekannt) && ERLAUBT[r.diaet] >= ERLAUBT[p.diaet])
  .reduce((a, b) => (Math.abs(b.ausgefallen - p.ausgefallen) < Math.abs(a.ausgefallen - p.ausgefallen) ? b : a))
const KUEHN = [
  'Ganz klassisch: ein Gericht, das in Deutschland jeder kennt, mit Zutaten, die fast jeder zu Hause hat. Keine Experimente.',
  'Eher klassisch: ein bekanntes Gericht, höchstens mit einem kleinen Dreh.',
  'Die Mitte: ein Gericht, das man am Namen erkennt (Auflauf, Curry, Nudeln mit Sauce, Schnitzel mit Beilage …), mit einer guten Idee. Keine bloße Zusammenstellung von Gemüse, nichts, was nach Diät klingt, und keine Zutat, für die man lange suchen muss.',
  'Gern etwas anders: eine neue Kombination oder ein kräftiges Gewürz darf dabei sein.',
  'Ausgefallen: Überrasche mit ungewöhnlichen Zutaten und Kombinationen.',
]

export function auftrag(wunsch: string, p: Profil, monat: number, vorlage?: string, mahl: Mahl = 'abend'): string {
  const { arten } = vorlieben(p)
  const hatOfen = p.geraete.includes('ofen'), muster = beispiel(p)
  const geraete = [p.geraete.includes('herd') && 'herd', hatOfen && 'ofen', p.geraete.includes('mixer') && 'mixer'].filter(Boolean)
  return [
    'Du bist Küchenchef und schreibst für deine private Küche: Essen, auf das man sich nach der Arbeit freut. Jetzt schreibst du ein Rezept für Menschen, die in Deutschland zu Hause kochen.',
    vorlage && REZEPT[vorlage]
      ? `Wandle dieses Gericht ab: ${alsVorlage(REZEPT[vorlage])}\nWas anders werden soll: „${wunsch || 'Überrasch mich mit einer eigenständigen Variante.'}“`
      : `Erfinde genau ein ${mahl === 'mittag' ? 'Mittagessen, das mittags nicht müde macht' : 'Abendessen'}. Wunsch: „${wunsch || 'Überrasch mich.'}“`,
    `So soll es werden:
- ${KUEHN[p.ausgefallen - 1]}${wunsch ? ' Der Wunsch oben geht vor.' : ''}
- Gut gekocht: mit Röstaromen, etwas Säure und Kräutern, cremig neben knusprig. ${p.kuechen.includes('bowl') || wunsch ? '' : 'Ein warmes Gericht, kein Salat als Hauptsache. '}${wunsch ? '' : 'Keine Pizza und keine Snacks. '}
- Eine richtige Mahlzeit, je Portion ${p.ziele.includes('kalorienarm') ? 400 : 500} bis ${p.ziele.includes('kalorienarm') ? 540 : 900} kcal und mindestens ${p.ziele.includes('eiweiss') ? 42 : 15} g Eiweiß.${p.ziele.length ? ` Außerdem: ${p.ziele.map((z) => ZIELWERTE[z].text(ZIELWERTE[z].stufen[0])).join(', ')}.` : ' Es muss nicht besonders gesund sein. Gemüse nur so viel, wie zum Gericht gehört.'} Rechne es mit den Angaben in der Zutatenliste nach.
- Mengen für genau 4 Portionen.
- Höchstens ${p.zeit || 75} Minuten insgesamt. Geräte: nur ${geraete.join(', ')}.${p.kinder && p.kindgerecht ? ' Kinder essen mit: mild würzen, „scharf“ ist false.' : ' „scharf“ ist true, wenn man die Schärfe deutlich merkt. Dann steht das auch in „info“.'} ${DIAETTEXT[p.diaet]}
${arten.length && !wunsch ? `- Die Person mag besonders: ${arten.map((a) => `${artName(a)} (${[...ARTEN, ...SORTEN].find((x) => x[0] === a)![3]})`).join('; ')}. Erfülle mindestens eins davon.\n` : ''}- Es ist ${MONATE[monat - 1]}.
- Nur Zutaten aus der Liste unten, mit genau diesen ids und Einheiten. Nenne in den Texten keine Zutat, die nicht in „zutaten“ steht. Wasser ist frei.
- 4 bis 7 Schritte, per Du und im Imperativ, mit Hitze, Zeiten („8 Minuten“), Temperaturen in °C und woran man erkennt, dass etwas gar ist. Geflügel, Hackfleisch und Schwein ganz durchgaren.
- Teile das Gericht in 2 bis 4 Komponenten („teil“), Salz und Pfeffer unter „Zum Würzen“.
- Klare, kurze Sätze ohne Werbesprache. Der Titel nennt in Alltagswörtern, was es gibt, mit höchstens 55 Zeichen. Namen, die jeder kennt (Lasagne, Curry, Risotto), sind gut. Andere Fachbegriffe gehören mit einer kurzen Erklärung in „info“.`,
    `Antworte nur mit einem JSON-Objekt in genau dieser Form. „kueche“ ist eine von: ${KUECHEN.flatMap((k) => k.enthaelt).join(', ')}. „arten“ enthält, was wirklich zutrifft, sonst ist es leer: topf (ein einziges Gefäß: Topf, Pfanne oder Blech), hausmannskost, bowl (Bowl oder Salat), vorkochen (hält mindestens 3 Tage, kein Fisch, „reste“ nennt die Tage). „hinweis“ darf fehlen. Ein Beispiel für Form und Niveau, nicht für den Inhalt:\n${alsVorlage(muster)}`,
    `Zutatenliste (id | Name | erlaubte Einheiten | Nährwerte):\n${Object.values(KATALOG).filter((k) => darf(k, p) && inSaison(k, monat)).map(zeile).join('\n')}`,
  ].join('\n\n')
}

const text = (x: unknown, max: number) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const zahl = (x: unknown, von: number, bis: number, sonst: number) => (Number.isFinite(Number(x)) && x !== null && x !== '' ? Math.min(bis, Math.max(von, Math.round(Number(x)))) : sonst)

/** Das Wort, das eine Zutat im Text verrät. Allgemeine Wörter wie „Nudeln“ oder „Gehackte“ sagen nichts aus. */
const ALLGEMEIN = ['nudeln', 'zucker', 'pesto', 'brühe', 'gewürz', 'gemüse', 'kräuter', 'salat', 'stärke']
const hauptworte = (k: Produkt) => {
  const w = k.name.split(/[ ,(]/)[0].toLowerCase(), nebenbei = k.name.match(/\(([A-ZÄÖÜ][a-zäöüß]+)\)/)?.[1].toLowerCase()
  return [ALLGEMEIN.includes(w) || (/(e|er|es)$/.test(w) && / [A-ZÄÖÜ]/.test(k.name.split(',')[0])) ? '' : w, nebenbei ?? ''].filter((x) => x.length > 3)
}
const ALLERGENWORTE: Record<string, string[]> = {
  milch: ['milch', 'butter', 'sahne', 'käse', 'parmesan', 'joghurt', 'quark', 'schmand', 'feta'], ei: ['ei', 'eier', 'eigelb', 'mayonnaise'], gluten: ['mehl', 'brot', 'toast', 'paniermehl', 'couscous', 'bulgur'],
  nuesse: ['nüsse', 'nüssen', 'mandeln', 'walnüsse', 'haselnüsse', 'cashews'], erdnuss: ['erdnüsse', 'erdnüssen', 'erdnussmus'], soja: ['sojasauce', 'tofu', 'miso'], sesam: ['sesam', 'tahini'],
  fisch: ['fisch', 'lachs', 'thunfisch', 'fischsauce'], krebstiere: ['garnelen', 'muscheln', 'miesmuscheln'], sellerie: ['sellerie'], senf: ['senf'],
}
const enthaelt = (t: string, w: string) => new RegExp(`(^|[^a-zäöüß])${w.replace(/[^a-zäöüß-]/g, '')}([^a-zäöüß]|$)`).test(t)

/** Prüft Claudes Antwort. Nur was hier ohne Fehler durchkommt, wird ein Rezept. */
export function pruefeErfundenes(roh: unknown, p: Profil): { rezept?: Rezept; fehler: string[] } {
  const o = (typeof roh === 'object' && roh ? roh : {}) as Record<string, unknown>, fehler: string[] = []
  const titel = text(o.titel, 90), schritte = (Array.isArray(o.schritte) ? o.schritte : []).map((s) => text(s, 900)).filter(Boolean).slice(0, 10)
  if (!titel) fehler.push('Der Titel fehlt.')
  if (schritte.length < 3) fehler.push('Es braucht mindestens 3 Schritte.')
  const zutaten: RezeptZutat[] = []
  for (const x of (Array.isArray(o.zutaten) ? o.zutaten : []).slice(0, 30) as Record<string, unknown>[]) {
    const id = text(x?.id, 40), k = Object.hasOwn(KATALOG, id) ? KATALOG[id] : undefined, menge = Number(x?.menge), einheit = text(x?.einheit, 12).toLowerCase()
    if (!k) { fehler.push(`Die Zutat „${id}“ steht nicht in der Liste.`); continue }
    const basis = menge > 0 && Number.isFinite(menge) ? inBasis(k, menge, einheit) : null
    if (!basis) { fehler.push(`Bei „${id}“ stimmen Menge oder Einheit nicht (erlaubt: ${[k.basis, ...Object.keys(k.einheiten)].join(', ')}).`); continue }
    if (!darf(k, p)) fehler.push(`„${k.name}“ passt nicht zu den Angaben der Person.`)
    if (zutaten.some((z) => z.id === id && z.teil === text(x.teil, 40))) continue
    zutaten.push({ id, menge, einheit, basis, hinweis: text(x.hinweis, 120) || undefined, teil: text(x.teil, 40) || undefined })
  }
  if (zutaten.length < 4) fehler.push('Es braucht mindestens 4 Zutaten aus der Liste.')
  if (fehler.length) return { fehler }

  const werte = berechne({ portionen: 4, zutaten }, KATALOG)
  const kueche = text(o.kueche, 20).toLowerCase(), geraete = (Array.isArray(o.geraete) ? o.geraete : []).map((g) => text(g, 10).toLowerCase()).filter((g) => ['herd', 'ofen', 'mixer'].includes(g))
  const id = `eigen-${Date.now().toString(36)}`, zeit = zahl(o.zeit, 5, 240, 40)
  const rezept: Rezept = {
    id, familie: id, erfunden: true, titel, info: text(o.info, 220), zeit, aktiv: zahl(o.aktiv, 5, zeit, Math.min(zeit, 25)),
    kueche: KUECHEN.some((k) => k.enthaelt.includes(kueche)) ? kueche : 'mediterran', arten: [], ausgefallen: 3, bekannt: 0, ...(o.scharf === true && { scharf: true }), kinder: o.kinder === true,
    geraete: geraete.length ? geraete : ['herd'], portionen: 4, zutaten, schritte,
    anrichten: text(o.anrichten, 400), wissen: text(o.wissen, 400), tipp: text(o.tipp, 400), reste: text(o.reste, 400), ...werte,
  }
  // Kategorien nur, wenn sie halten, was sie versprechen. Daran scheitert kein Rezept.
  for (const a of ARTEN.map((x) => x[0])) if (a === 'einfach' ? istEinfach(rezept, KATALOG) : Array.isArray(o.arten) && o.arten.includes(a) && !pruefeArten({ ...rezept, arten: [a] }).length) rezept.arten.push(a)
  rezept.ausgefallen = ausgefallen(rezept, KATALOG)
  // Eine richtige Mahlzeit? Dieselben Regeln wie für die Sammlung.
  for (const v of pruefeTeller(werte, REGELN)) fehler.push(`Je Portion ${v}.`)
  for (const z of p.ziele) { const grenze = ZIELWERTE[z].stufen[1]; if (!ZIELWERTE[z].erfuellt(rezept, grenze)) fehler.push(`Je Portion sollen es ${ZIELWERTE[z].text(grenze)} sein, es sind ${{ eiweiss: `${rezept.eiweiss} g`, kohlenhydratarm: `${rezept.kohlenhydrate} g`, kalorienarm: `${rezept.kcal} kcal`, ballaststoffe: `${rezept.ballaststoffe} g`, gemuese: `${rezept.gemuese} g` }[z]}.`) }
  fehler.push(...hindernisse(rezept, p).map((h) => `${h}.`))
  // Steht im Text etwas, das nicht auf der Zutatenliste ist? Bei Allergien zählt jede Erwähnung.
  const kochtext = schritte.join(' ').toLowerCase(), alles = [titel, rezept.info, kochtext, rezept.anrichten, rezept.tipp, rezept.reste].join(' ').toLowerCase()
  const drin = zutaten.map((z) => `${KATALOG[z.id].name} ${z.id}`.toLowerCase()).join(' ')
  const gemeldet = new Set<string>()
  for (const k of Object.values(KATALOG)) for (const w of hauptworte(k)) {
    if (drin.includes(w) || gemeldet.has(w)) continue
    const verboten = k.allergene.some((a) => p.allergene.includes(a)) || RANG[k.art] < ERLAUBT[p.diaet]
    if (enthaelt(verboten ? alles : kochtext, w)) { gemeldet.add(w); fehler.push(`Im Text kommt „${w[0].toUpperCase() + w.slice(1)}“ vor, steht aber nicht bei den Zutaten.`) }
  }
  for (const a of p.allergene) for (const w of ALLERGENWORTE[a] ?? []) if (!gemeldet.has(w) && enthaelt(alles, w)) { gemeldet.add(w); fehler.push(`Im Text kommt „${w}“ vor. Das verträgt die Person nicht.`) }
  return fehler.length ? { fehler } : { rezept, fehler }
}

export const nachbessern = (erster: string, antwort: unknown, fehler: string[]) =>
  `${erster}\n\nDein erster Entwurf war:\n${JSON.stringify(antwort).slice(0, 12_000)}\n\nDaran stimmt noch nicht:\n${fehler.slice(0, 12).map((f) => `- ${f}`).join('\n')}\n\nBessere genau das aus und antworte wieder nur mit dem vollständigen JSON-Objekt.`
