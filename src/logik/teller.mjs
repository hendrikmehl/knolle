// Nährwerte, Ernährungsform und Regeln für einen ausgewogenen Teller.
// Wird beim Bauen der Datenbank (skripte/) und in der App für erfundene Gerichte benutzt.

export const DIAET_NAME = ['alles', 'pescetarisch', 'vegetarisch', 'vegan']
const DIAET = { fleisch: 0, fisch: 1, tier: 2, pflanze: 3 }

/** Grenzen je Portion: Es muss eine richtige Mahlzeit sein, mehr nicht. Besonders gesund wird es nur, wenn jemand ein Ziel auswählt. */
export const REGELN = { eiweiss: 10, gemuese: 0, ballaststoffe: 1, kcalVon: 350, kcalBis: 1050 }

export const AIRFRYER = 'Was hier aufs Blech kommt, gelingt auch darin: 20 °C weniger einstellen, etwa ein Viertel kürzer garen und einmal schütteln. Lieber in zwei Runden als den Korb überfüllen.'

// Wovon lebt das Gericht? Für Abwechslung in der Woche.
const SAETTIGUNG = {
  nudeln: ['spaghetti', 'penne', 'fusilli', 'farfalle', 'rigatoni', 'bandnudel', 'lasagneplatte', 'mienudel', 'reisnudel', 'tortellini', 'maultasche', 'spaetzle', 'gnocchi', 'schupfnudel', 'vollkornspaghetti', 'vollkornpenne', 'linsennudel', 'soba', 'cannelloni'],
  reis: ['reis', 'basmati', 'risottoreis', 'naturreis'], kartoffel: ['kartoffel', 'kartoffel-mehlig', 'suesskartoffel', 'knoedel', 'ofenpommes', 'topinambur'], getreide: ['couscous', 'bulgur', 'quinoa', 'graupen', 'polenta', 'haferflocken', 'mehl'],
  brot: ['toastbrot', 'vollkorntoast', 'mischbrot', 'baguette', 'burgerbroetchen', 'wrap', 'pita', 'naan', 'pizzateig', 'quicheteig', 'blaetterteig', 'knoedelbrot'],
  huelsen: ['rote-linsen', 'tellerlinsen', 'belugalinse', 'linsen-dose', 'kichererbse', 'kidneybohne', 'weisse-bohne', 'schwarze-bohne', 'erbsen-tk'],
}
// Woher kommt das Eiweiß?
const QUELLEN = {
  tofu: ['tofu', 'raeuchertofu', 'tempeh', 'sojagranulat'],
  huelsen: ['rote-linsen', 'tellerlinsen', 'belugalinse', 'linsen-dose', 'kichererbse', 'kidneybohne', 'weisse-bohne', 'schwarze-bohne', 'erbsen-tk', 'linsennudel', 'edamame'],
}
/** Zählen für „einmal die Woche Hülsenfrüchte“ */
export const HUELSEN = ['kichererbse', 'kidneybohne', 'weisse-bohne', 'schwarze-bohne', 'rote-linsen', 'tellerlinsen', 'belugalinse', 'linsen-dose', 'linsennudel']
const ZART = ['salatmix', 'rucola', 'basilikum', 'petersilie', 'koriander', 'schnittlauch', 'champignon', 'romana', 'radieschen', 'blaubeere', 'sprossen', 'avocado', 'babyspinat', 'feldsalat', 'dill', 'minze', 'kraeuterseitling', 'pak-choi', 'spargel-gruen', 'spargel-weiss', 'baerlauch', 'mangold', 'pfifferling', 'burrata', 'salbei']

// Was als Gemüse und Obst zählt. Kartoffeln, Kräuter, Zitrusfrüchte zum Würzen, Knoblauch und Ingwer nicht.
const KEIN_GEMUESE = ['kartoffel', 'kartoffel-mehlig', 'suesskartoffel', 'zitrone', 'limette', 'knoblauch', 'ingwer', 'chili', 'avocado', 'basilikum', 'petersilie', 'schnittlauch', 'koriander', 'minze', 'dill', 'salbei', 'baerlauch', 'topinambur', 'maronen']
const AUCH_GEMUESE = ['tomaten-dose', 'passata', 'sauerkraut', 'artischocke', 'roestpaprika', 'mais', 'spinat-tk', 'erbsen-tk', 'bohnen-tk', 'edamame', 'rotkohl-glas', 'schwarzwurzel', 'gruenkohl', 'apfelmus', 'ananas']
const GRAMM = { romana: 150, orange: 150, mango: 250, granatapfel: 130, fruehlingszwiebel: 100, radieschen: 150 }
export const istGemuese = (k) => (k.abteilung === 'obst' && !KEIN_GEMUESE.includes(k.id)) || AUCH_GEMUESE.includes(k.id)
const gramm = (k, menge) => (k.basis === 'g' ? menge : menge * (GRAMM[k.id] ?? (k.einheiten.g ? 1 / k.einheiten.g : 0)))

export function inBasis(zutat, menge, einheit) {
  if (einheit === zutat.basis) return menge
  const faktor = zutat.einheiten[einheit]
  return faktor ? menge * faktor : null
}

/** Rechnet alles aus, was sich aus den Zutaten ergibt. Erwartet geprüfte Zutaten mit `basis`. */
export function berechne(r, katalog) {
  const P = r.portionen, teile = r.zutaten.map((z) => ({ z, k: katalog[z.id], kcal: z.basis * katalog[z.id].kcal }))
  const naehr = [0, 1, 2].map((i) => teile.reduce((s, { z, k }) => s + z.basis * k.naehr[i], 0) / P)
  const kcal = teile.reduce((s, t) => s + t.kcal, 0) / P
  let saettigung = ['gemuese', 250]
  for (const [art, ids] of Object.entries(SAETTIGUNG)) {
    const n = teile.filter((t) => ids.includes(t.z.id)).reduce((s, t) => s + t.kcal, 0)
    if (n > saettigung[1]) saettigung = [art, n]
  }
  const quellen = {}
  for (const { z, k } of teile) {
    const art = k.art === 'fisch' ? 'fisch' : k.art === 'fleisch' ? k.abneigungen[0]
      : Object.keys(QUELLEN).find((q) => QUELLEN[q].includes(z.id)) ?? (k.art === 'tier' ? 'milch-ei' : null)
    if (art) quellen[art] = (quellen[art] ?? 0) + z.basis * k.naehr[0]
  }
  const tier = ['fisch', 'gefluegel', 'rind', 'schwein', 'lamm'].filter((a) => (quellen[a] ?? 0) / P >= 8)
  const beste = (a) => a.sort((x, y) => quellen[y] - quellen[x])[0]
  const diaet = Math.min(3, ...teile.map(({ k }) => DIAET[k.art]))
  const sammle = (f) => [...new Set(teile.flatMap(({ k }) => k[f]))].sort()
  return {
    kcal: Math.round(kcal / 10) * 10, eiweiss: Math.round(naehr[0]), kohlenhydrate: Math.round(naehr[1]), ballaststoffe: Math.round(naehr[2]),
    fett: Math.max(0, Math.round((kcal - 4 * naehr[0] - 4 * naehr[1] - 2 * naehr[2]) / 9)),
    gemuese: Math.round(teile.filter(({ k }) => istGemuese(k)).reduce((s, { z, k }) => s + gramm(k, z.basis), 0) / P / 10) * 10,
    saettigung: saettigung[0], eiweissart: beste(tier) ?? beste(Object.keys(quellen)) ?? 'huelsen',
    frische: teile.reduce((s, { z, k }) => s + (k.abteilung === 'fleisch' ? 3 : ZART.includes(z.id) ? 1 : 0), 0),
    diaet: DIAET_NAME[diaet], allergene: sammle('allergene'), abneigungen: sammle('abneigungen'), teller: teller(teile), huelsen: teile.some(({ z }) => HUELSEN.includes(z.id)),
    // grober Warenwert je Portion ohne Markt und ohne Grundvorrat: zum schnellen Vorsortieren
    preis: Math.round(teile.reduce((s, { z, k }) => s + (k.vorrat === 'basis' ? 0 : z.basis * Math.min(...k.packungen.map((x) => x.preis / x.menge))), 0) / r.portionen * 100) / 100,
  }
}

// Die vier Bilder auf dem Teller: erst die Eiweißquelle, dann Gemüse nach Menge, dann die Beilage
const AUF_DEM_TELLER = { tomatocan: 'tomato', dose_rot: 'beans', dose_weiss: 'beans', dose_schwarz: 'beans', dose_hell: 'beans', dose_fisch: 'fish', roestpaprika: 'bell' } // keine Dosen anrichten
function teller(teile) {
  const wahl = [], nimm = (liste, n) => { for (const t of liste) { const bild = AUF_DEM_TELLER[t.k.icon] ?? t.k.icon; if (n > 0 && !wahl.includes(bild)) { wahl.push(bild); n-- } } }
  const eiweiss = teile.filter((t) => t.z.basis * t.k.naehr[0] >= 16).sort((a, b) => b.z.basis * b.k.naehr[0] - a.z.basis * a.k.naehr[0])
  const haupt = eiweiss.filter((t) => ['fleisch', 'fisch'].includes(t.k.abteilung) || QUELLEN.tofu.includes(t.z.id))
  const gemuese = teile.filter((t) => istGemuese(t.k) && !['zwiebel', 'zwiebel-rot', 'schalotte', 'fruehlingszwiebel'].includes(t.z.id)).sort((a, b) => gramm(b.k, b.z.basis) - gramm(a.k, a.z.basis))
  const beilage = teile.filter((t) => Object.values(SAETTIGUNG).some((x) => x.includes(t.z.id))).sort((a, b) => b.kcal - a.kcal)
  nimm(haupt.length ? haupt : eiweiss, 1); nimm(gemuese, 2); nimm(beilage, 1); nimm(gemuese, 4 - wahl.length); nimm(eiweiss, 4 - wahl.length)
  return wahl.slice(0, 4)
}

// ---------------------------------------------------------------- Kategorien
/** „Einfach & simpel“: wenige Zutaten (Öl, Salz und Grundgewürze zählen nicht), wenig Arbeit, wenige Schritte */
export const EINFACH = { zutaten: 8, aktiv: 30, schritte: 5 }
export const istEinfach = (r, katalog) => r.aktiv <= EINFACH.aktiv && r.schritte.length <= EINFACH.schritte
  && new Set(r.zutaten.filter((z) => katalog[z.id].vorrat !== 'basis').map((z) => z.id)).size <= EINFACH.zutaten

const GEFAESSE = { Topf: /topf\b|topfes\b/i, Pfanne: /pfanne\b|\bwok\b/i, Blech: /blech\b/i, Form: /\b(auflauf)?form\b/i }
/** Stimmt, was eine Kategorie verspricht? Liste der Verstöße, leer = gut. */
export function pruefeArten(r) {
  const f = [], text = r.schritte.join(' '), gefaesse = Object.keys(GEFAESSE).filter((g) => GEFAESSE[g].test(text))
  if (r.arten.includes('topf') && gefaesse.length > 1) f.push(`soll mit einem Gefäß auskommen, braucht aber ${gefaesse.join(' und ')}`)
  // Ein zweites Gefäß versteckt sich gern in Nebensätzen: Kerne rösten oder Eier kochen, während der Topf schon voll ist.
  const spaet = r.schritte.slice(1).join(' ').match(/(Mandeln|Cashews|kerne|Walnüsse|Erdnüsse|Sesam)[^.]*rösten|Eier \d+ Minuten kochen|Linsen in [^.]*abgießen/)
  if (r.arten.includes('topf') && spaet) f.push(`soll mit einem Gefäß auskommen, aber „${spaet[0].slice(0, 40)}“ kommt erst nach Schritt 1`)
  if (r.arten.includes('vorkochen')) {
    if (Math.max(0, ...[...r.reste.matchAll(/(\d+) Tage/g)].map((m) => Number(m[1]))) < 3) f.push('ist zum Vorkochen gedacht, hält laut „reste“ aber keine 3 Tage')
    if (r.eiweissart === 'fisch') f.push('ist mit Fisch nichts zum Vorkochen')
  }
  return f
}

/** Ist das eine richtige Mahlzeit? Liste der Verstöße, leer = gut. */
export function pruefeTeller(r, regeln = REGELN) {
  const f = []
  if (r.eiweiss < regeln.eiweiss) f.push(`nur ${r.eiweiss} g Eiweiß (mindestens ${regeln.eiweiss})`)
  if (r.gemuese < regeln.gemuese) f.push(`nur ${r.gemuese} g Gemüse (mindestens ${regeln.gemuese})`)
  if (r.ballaststoffe < regeln.ballaststoffe) f.push(`nur ${r.ballaststoffe} g Ballaststoffe (mindestens ${regeln.ballaststoffe})`)
  if (r.kcal < regeln.kcalVon || r.kcal > regeln.kcalBis) f.push(`${r.kcal} kcal (erlaubt ${regeln.kcalVon} bis ${regeln.kcalBis})`)
  return f
}
