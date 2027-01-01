import { KATALOG, REZEPT } from './daten'
import { preisIn } from './ketten'
import type { Packung, Posten, Produkt, Profil, Rezept, Warenkorb } from './typen'

/** Kinder unter 13 zählen als ¾ Portion, gerundet auf ganze Portionen. */
export const portionen = (p: Pick<Profil, 'erwachsene' | 'kinder'>) => Math.max(1, Math.round(p.erwachsene + 0.75 * p.kinder))

/** Ein Becher mit 200 g reicht auch für 210 g. */
const SPIELRAUM = 0.94

// Was angebrochen bis zur nächsten Woche hält und dann nicht neu gekauft werden muss
const HALTBARE_ABTEILUNG = ['trocken', 'tk', 'backen', 'gewuerze']
const HALTBAR = ['zwiebel', 'schalotte', 'rotkohl', 'weisskohl', 'rote-bete', 'knollensellerie', 'kuerbis', 'suesskartoffel', 'miso', 'gochujang', 'harissa', 'tahini', 'raeuchertofu', 'apfel', 'zwiebel-rot', 'knoblauch', 'ingwer', 'kartoffel', 'kartoffel-mehlig', 'moehre', 'ei', 'butter', 'hartkaese', 'tomatenmark', 'kaper', 'gewuerzgurke', 'jalapeno', 'getr-tomaten', 'salsa', 'pesto']
export const istHaltbar = (p: Produkt) => HALTBARE_ABTEILUNG.includes(p.abteilung) || HALTBAR.includes(p.id)

type Kauf = { packung: Packung; anzahl: number }[]
const gemerkt = new Map<string, { kauf: Kauf; preis: number }>()

/** Günstigste Kombination ganzer Packungen, die den Bedarf deckt. */
export function besterKauf(produkt: Produkt, bedarf: number, kette: string): { kauf: Kauf; preis: number } {
  const braucht = Math.round(bedarf * SPIELRAUM * 100) / 100
  const schluessel = `${kette}|${produkt.id}|${braucht}`
  const alt = gemerkt.get(schluessel)
  if (alt) return alt
  const sorten = [...produkt.packungen].sort((a, b) => b.menge - a.menge)
  let beste: { zahl: number[]; preis: number; menge: number } | null = null
  const probiere = (i: number, offen: number, zahl: number[], preis: number, menge: number) => {
    if (beste && preis > beste.preis + 1e-9) return
    if (offen <= 1e-9) {
      if (!beste || preis < beste.preis - 1e-9 || (Math.abs(preis - beste.preis) < 1e-9 && menge > beste.menge)) beste = { zahl, preis, menge }
      return
    }
    if (i >= sorten.length) return
    const p = preisIn(kette, produkt, sorten[i].preis)
    const max = Math.ceil(offen / sorten[i].menge - 1e-9)
    for (let n = i === sorten.length - 1 ? max : 0; n <= max; n++)
      probiere(i + 1, offen - n * sorten[i].menge, [...zahl, n], preis + n * p, menge + n * sorten[i].menge)
  }
  probiere(0, braucht, [], 0, 0)
  const b = beste as { zahl: number[]; preis: number } | null
  const ergebnis = { kauf: (b?.zahl ?? []).map((anzahl, i) => ({ packung: sorten[i], anzahl })).filter((k) => k.anzahl > 0), preis: Math.round((b?.preis ?? 0) * 100) / 100 }
  if (gemerkt.size > 20_000) gemerkt.clear()
  gemerkt.set(schluessel, ergebnis)
  return ergebnis
}

export interface KorbOptionen {
  portionen: number
  kette: string
  /** zu Hause vorhanden, wird nicht gekauft */
  vorrat: ReadonlySet<string>
  /** Reste aus der Vorwoche in Basiseinheit */
  reste?: Record<string, number>
}

/** Einkauf für eine Woche: Mengen über alle Gerichte addieren, dann ganze Packungen kaufen. */
export function warenkorb(rezeptIds: string[], o: KorbOptionen): Warenkorb {
  const bedarf = new Map<string, { menge: number; rezepte: string[] }>()
  for (const rid of rezeptIds) {
    const r = REZEPT[rid]
    if (!r) continue
    for (const z of r.zutaten) {
      const e = bedarf.get(z.id) ?? { menge: 0, rezepte: [] }
      e.menge += (z.basis * o.portionen) / r.portionen
      if (!e.rezepte.includes(rid)) e.rezepte.push(rid)
      bedarf.set(z.id, e)
    }
  }
  const posten: Posten[] = [], vorhanden: Posten[] = [], reste: Record<string, number> = {}
  let summe = 0
  for (const [id, { menge, rezepte }] of bedarf) {
    const produkt = KATALOG[id]
    if (o.vorrat.has(id)) { vorhanden.push({ id, bedarf: menge, rest: 0, kauf: [], preis: 0, rezepte }); continue }
    const rest = o.reste?.[id] ?? 0
    const offen = menge - rest
    if (offen <= menge * (1 - SPIELRAUM)) {
      vorhanden.push({ id, bedarf: menge, rest, kauf: [], preis: 0, rezepte })
      if (rest - menge > 0) reste[id] = rest - menge
      continue
    }
    const { kauf, preis } = besterKauf(produkt, offen, o.kette)
    const uebrig = rest + kauf.reduce((s, k) => s + k.anzahl * k.packung.menge, 0) - menge
    if (istHaltbar(produkt) && uebrig > 0) reste[id] = uebrig
    posten.push({ id, bedarf: menge, rest, kauf, preis, rezepte })
    summe += preis
  }
  // Nicht angetastete Reste bleiben liegen
  for (const id in o.reste) if (!bedarf.has(id)) reste[id] = o.reste[id]
  return { posten, vorhanden, summe: Math.round(summe * 100) / 100, reste }
}

/** Wie warenkorb().summe, aber für die Suche des Planers: rechnet tausende Kombinationen in Millisekunden. */
export function summenRechner(o: KorbOptionen): (rs: Rezept[]) => number {
  const nummer = new Map<string, number>(), produkte: Produkt[] = [], rest: number[] = [], preise: Map<number, number>[] = [], menge: number[] = []
  const bedarf = new Map<string, number[]>()
  const von = (r: Rezept) => {
    const alt = bedarf.get(r.id)
    if (alt) return alt
    const liste: number[] = []
    for (const z of r.zutaten) {
      if (o.vorrat.has(z.id)) continue
      let n = nummer.get(z.id)
      if (n === undefined) { n = produkte.length; nummer.set(z.id, n); produkte.push(KATALOG[z.id]); rest.push(o.reste?.[z.id] ?? 0); preise.push(new Map()); menge.push(0) }
      liste.push(n, (z.basis * o.portionen) / r.portionen)
    }
    bedarf.set(r.id, liste)
    return liste
  }
  return (rs) => {
    const benutzt: number[] = []
    for (const r of rs) {
      const l = von(r)
      for (let i = 0; i < l.length; i += 2) { if (!menge[l[i]]) benutzt.push(l[i]); menge[l[i]] += l[i + 1] }
    }
    let summe = 0
    for (const n of benutzt) {
      const m = menge[n], offen = m - rest[n]
      menge[n] = 0
      if (offen <= m * (1 - SPIELRAUM)) continue
      const schluessel = Math.round(offen * 100)
      let preis = preise[n].get(schluessel)
      if (preis === undefined) { preis = besterKauf(produkte[n], offen, o.kette).preis; preise[n].set(schluessel, preis) }
      summe += preis
    }
    return Math.round(summe * 100) / 100
  }
}

/** Anteiliger Warenwert einer Zutat: nur die verbrauchte Menge zum günstigsten Grundpreis. */
export function anteiligerPreis(id: string, menge: number, kette: string): number {
  const p = KATALOG[id]
  return menge * Math.min(...p.packungen.map((k) => preisIn(kette, p, k.preis) / k.menge))
}

export const rezeptPreis = (r: Rezept, kette: string, vorrat: ReadonlySet<string>) =>
  r.zutaten.reduce((s, z) => (vorrat.has(z.id) ? s : s + anteiligerPreis(z.id, z.basis, kette)), 0) / r.portionen
