// Wie ausgefallen ist ein Gericht? 1 = Nudeln mit Tomatensauce, 5 = Linsennudeln mit Hüttenkäse und Granatapfel.

/** id, Name, Beschreibung für den Schieberegler */
export const STUFEN = [
  [1, 'Ganz klassisch', 'Nudeln mit Tomatensauce, Frikadellen, Fischstäbchen'],
  [2, 'Eher klassisch', 'Was man kennt, mit kleinen Extras'],
  [3, 'Die Mitte', 'Bekannte Gerichte, bunt gemischt'],
  [4, 'Gern mal anders', 'Mehr Gewürze und neue Kombinationen'],
  [5, 'Ausgefallen', 'Ungewöhnliche Zutaten, viel zum Entdecken'],
]
export const stufenName = (x) => STUFEN[Math.min(4, Math.max(0, Math.round(x) - 1))][1]

// Zutaten, die in einer normalen Küche selten vorkommen. Je höher, desto ungewöhnlicher.
const UNGEWOHNT = {
  linsennudel: 2.9, huettenkaese: 2.1, tempeh: 2, miso: 1.5, gochujang: 1.5, soba: 1.3, sojagranulat: 1.3, harissa: 0.9, tahini: 0.9, quinoa: 1, edamame: 0.9, belugalinse: 0.9, granatapfel: 0.8, radicchio: 1, 'rote-bete': 0.7, skyr: 0.9,
  polenta: 0.7, graupen: 0.7, ziegenkaese: 0.6, artischocke: 0.6, 'ras-el-hanout': 0.7, sumach: 0.9, koriandersaat: 0.5, fischsauce: 0.7, currypaste: 0.5, kraeuterseitling: 0.6, 'pak-choi': 0.6, mango: 0.6, trauben: 0.6, birne: 0.5, orange: 0.4, blaubeere: 0.6,
  raeuchertofu: 1, tofu: 0.9, garnele: 0.2, 'weisse-bohne': 0.3, sojajoghurt: 0.5, hafersahne: 0.3, halloumi: 0.4, raeucherforelle: 0.6, avocado: 0.4, sprossen: 0.5, reisnudel: 0.4, mienudel: 0.2, fenchel: 0.4, kokosmilch: 0.3, erdnussmus: 0.6, sesamoel: 0.3, reisessig: 0.4, kaper: 0.3, naturreis: 0.2, walnuss: 0.3,
  mandel: 0.3, haselnuss: 0.3, cashew: 0.4, kuerbiskern: 0.3, sonnenblumenkern: 0.3, minze: 0.4, koriander: 0.4, radieschen: 0.2, roestpaprika: 0.4, suesskartoffel: 0.2, kichererbse: 0.2, tellerlinsen: 0.2, 'rote-linsen': 0.3, 'schwarze-bohne': 0.3, bulgur: 0.3, knollensellerie: 0.4, ahornsirup: 0.3, raeucherpaprika: 0.3, 'getr-tomaten': 0.2,
}
const KUECHE = { deutsch: -0.3, italienisch: -0.2, mexikanisch: 0.2, asiatisch: 0.4, indisch: 0.3, orientalisch: 0.4, griechisch: 0, mediterran: 0, spanisch: 0.1, franzoesisch: 0.1, amerikanisch: 0.1, britisch: 0.1, balkan: 0.2 }
const runde = (x) => Math.round(Math.min(5, Math.max(1, x)) * 10) / 10

/** Geschriebene und erfundene Gerichte: aus Zutaten, Küche und Aufwand */
export function ausgefallen(r, katalog) {
  const ids = [...new Set(r.zutaten.map((z) => z.id))], fremd = ids.map((id) => UNGEWOHNT[id] ?? 0).sort((a, b) => b - a)
  // die auffälligste Zutat zählt voll, jede weitere etwas weniger
  const exotik = fremd.reduce((s, x, i) => s + x * 0.8 ** i, 0), viele = ids.filter((id) => katalog[id].vorrat !== 'basis').length
  return runde(1.7 + (KUECHE[r.kueche] ?? 0.2) + exotik * 0.95 + Math.max(0, viele - 8) * 0.12 + (r.scharf ? 0.3 : 0) + (istSalat(r) ? 0.3 : 0))
}
/** Baukasten: Jedes Grundrezept bringt seine Einschätzung mit (1 bis etwa 3,6), hier auf dieselbe Skala gestreckt */
export const ausGrund = (l) => runde(l <= 2.8 ? 1 + (l - 1) / 0.6 : 4 + (l - 2.8) * 0.5)

/** Eigene Kreationen, die niemand vom Namen her kennt, liegen immer in der oberen Hälfte */
export const ausEigen = (x) => runde(3.6 + (x - 1) * 0.35)

/** Salat oder Bowl als ganze Mahlzeit. Kommt nur in den Plan, wenn jemand das ausdrücklich mag. */
export const istSalat = (r) => r.arten.includes('bowl') || /in Salatblättern|^\S*salat\b/i.test(r.titel)
