import { ALLERGEN_NAME, ART_NAME, KATALOG, KUECHEN, REZEPT, REZEPTE } from './daten'
import { KETTE } from './ketten'
import { portionen, summenRechner, warenkorb, type KorbOptionen } from './warenkorb'
import { mahlVon, proWoche, tagVon } from './mahl'
import type { Essen, Platz, Profil, Rezept, Ziel } from './typen'

const RANG = { alles: 0, pescetarisch: 1, vegetarisch: 2, vegan: 3 }

/** Gründe, aus denen ein Rezept nicht zum Profil passt (leer = passt). Allergene sind immer ein Ausschluss. */
export function hindernisse(r: Rezept, p: Profil): string[] {
  const g: string[] = []
  const allergene = r.allergene.filter((a) => p.allergene.includes(a))
  if (allergene.length) g.push(`Enthält ${allergene.map((a) => ALLERGEN_NAME[a]).join(', ')}`)
  if (RANG[r.diaet] < RANG[p.diaet]) g.push(`Nicht ${p.diaet}`)
  if (r.abneigungen.some((a) => p.abneigungen.includes(a))) g.push('Mit einer Zutat, die du nicht magst')
  const fehlt = r.geraete.filter((x) => !p.geraete.includes(x as never) && !(x === 'ofen' && r.airfryer && p.geraete.includes('airfryer')))
  if (fehlt.length) g.push(`Braucht ${fehlt.map((x) => ({ herd: 'einen Herd', ofen: 'einen Backofen', mixer: 'einen Mixer' })[x]).join(' und ')}`)
  if (p.zeit && r.zeit > p.zeit) g.push(`Dauert ${r.zeit} Minuten`)
  if (r.scharf && p.kinder > 0 && p.kindgerecht) g.push('Zu scharf für Kinder')
  return g
}
export const passende = (p: Profil) => REZEPTE.filter((r) => hindernisse(r, p).length === 0)

// ---------------------------------------------------------------- Ziele
// Ziele sind Grenzen, keine Wünsche. Nur wenn zu wenige Gerichte übrig bleiben, wird eine Stufe gelockert, und die App sagt das.
export const ZIELWERTE: Record<Ziel, { stufen: number[]; erfuellt: (r: Rezept, grenze: number) => boolean; text: (grenze: number) => string }> = {
  eiweiss: { stufen: [40, 35, 30], erfuellt: (r, x) => r.eiweiss >= x, text: (x) => `mindestens ${x} g Eiweiß` },
  kohlenhydratarm: { stufen: [40, 48, 56], erfuellt: (r, x) => r.kohlenhydrate <= x, text: (x) => `höchstens ${x} g Kohlenhydrate` },
  kalorienarm: { stufen: [550, 600, 650], erfuellt: (r, x) => r.kcal <= x, text: (x) => `höchstens ${x} kcal` },
  ballaststoffe: { stufen: [15, 12, 10], erfuellt: (r, x) => r.ballaststoffe >= x, text: (x) => `mindestens ${x} g Ballaststoffe` },
}
export const erfuelltZiele = (r: Rezept, p: Profil, stufe: number) => p.ziele.every((z) => ZIELWERTE[z].erfuellt(r, ZIELWERTE[z].stufen[stufe]))
/** Welche Ziele verfehlt ein Gericht? Kurz genug für eine Listenzeile. */
export const verfehlteZiele = (r: Rezept, p: Profil, stufe: number) => p.ziele.filter((z) => !ZIELWERTE[z].erfuellt(r, ZIELWERTE[z].stufen[stufe]))
  .map((z) => ({ eiweiss: `Nur ${r.eiweiss} g Eiweiß`, kohlenhydratarm: `${r.kohlenhydrate} g Kohlenhydrate`, kalorienarm: `${r.kcal} kcal`, ballaststoffe: `Nur ${r.ballaststoffe} g Ballaststoffe` })[z])
export const zielText = (p: Profil, stufe: number) => p.ziele.map((z) => ZIELWERTE[z].text(ZIELWERTE[z].stufen[stufe])).join(', ')

const familien = (rs: Rezept[]) => new Set(rs.map((r) => r.familie)).size
/** So viele verschiedene Gerichte soll die Auswahl mindestens haben, damit eine Woche nicht eintönig wird */
const GENUG = 12

export interface Auswahl { rezepte: Rezept[]; stufe: number; /** schafft auch die lockerste Stufe nicht genug */ knapp: boolean }
/** Alle Gerichte, die zu Angaben und Zielen passen, in der strengsten Stufe mit genug Auswahl. */
export function auswahl(p: Profil, monat?: number, genug = Math.max(GENUG, proWoche(p) + 3)): Auswahl {
  const gut = passende(p).filter((r) => !monat || !r.saison || r.saison.includes(monat))
  if (!p.ziele.length) return { rezepte: gut, stufe: 0, knapp: familien(gut) < 5 }
  let letzte: Rezept[] = []
  for (let stufe = 0; stufe < 3; stufe++) {
    letzte = gut.filter((r) => erfuelltZiele(r, p, stufe))
    if (familien(letzte) >= genug) return { rezepte: letzte, stufe, knapp: false }
  }
  return letzte.length ? { rezepte: letzte, stufe: 2, knapp: familien(letzte) < 5 } : { rezepte: gut, stufe: 3, knapp: true }
}

// ---------------------------------------------------------------- Geschmack
const kappe = (x: number, von: number, bis: number) => Math.min(bis, Math.max(von, x))
const KUECHEN_VON = Object.fromEntries(KUECHEN.flatMap((k) => k.enthaelt.map((e) => [e, k.id])))
export const kuecheVon = (r: Rezept) => KUECHEN_VON[r.kueche]

/** Was jemand am liebsten mag, getrennt nach Kategorien (Einfach, Bowls …) und Küchen */
export const vorlieben = (p: Profil) => ({ arten: p.kuechen.filter((k) => k in ART_NAME), laender: p.kuechen.filter((k) => !(k in ART_NAME)) })

/** Passen trotz Auswahl viele Gerichte nicht zur gewählten Kategorie, liegt es an Budget oder Angaben. Das sagen wir dann auch. */
export function artHinweis(p: Profil, rs: Rezept[]): string | null {
  const { arten } = vorlieben(p), n = rs.filter((r) => r.arten.some((a) => arten.includes(a))).length
  if (!arten.length || !rs.length || n >= rs.length * 0.7) return null
  return `Mit deinem Budget und deinen Angaben passen gerade nur ${n} von ${rs.length} Gerichten zu ${arten.map((a) => `„${ART_NAME[a]}“`).join(' oder ')}.`
}

const DISCOUNTER = ['lidl', 'aldi-sued', 'aldi-nord', 'penny', 'netto', 'norma']
/** Zutaten, die es in den gewählten Märkten vermutlich nicht gibt */
export const schwerZuFinden = (r: Rezept, p: Profil) =>
  // ohne gewählten Markt gehen wir lieber davon aus, dass es einer mit kleinem Sortiment ist
  p.ketten.filter((k) => KETTE[k]).every((k) => DISCOUNTER.includes(k)) ? r.zutaten.filter((z) => KATALOG[z.id].selten).length : 0

/** Wie gut trifft ein Rezept den Geschmack? */
export function geschmack(r: Rezept, p: Profil, favoriten: ReadonlySet<string>): number {
  let s = 0
  const { arten, laender } = vorlieben(p)
  if (laender.length) s += laender.includes(kuecheVon(r)) ? 2.4 : -0.8
  // Wer „Einfach & simpel“ ankreuzt, will das nicht nur ab und zu. Deshalb wiegen Kategorien schwerer als Küchen.
  if (arten.length) s += r.arten.some((a) => arten.includes(a)) ? 3 : -3
  if (p.kinder > 0 && p.kindgerecht) s += r.kinder ? 1.8 : -3
  // innerhalb der erlaubten Gerichte noch etwas mehr vom Gewünschten
  if (p.ziele.includes('eiweiss')) s += kappe((r.eiweiss - 42) / 8, -1.5, 1.5)
  if (p.ziele.includes('kohlenhydratarm')) s += kappe((40 - r.kohlenhydrate) / 12, -1.5, 1.5)
  if (p.ziele.includes('kalorienarm')) s += kappe((540 - r.kcal) / 80, -1.5, 1.5)
  if (p.ziele.includes('ballaststoffe')) s += kappe((r.ballaststoffe - 16) / 4, -1.5, 1.5)
  s -= Math.min(2, schwerZuFinden(r, p)) * 1.1
  if (favoriten.has(r.id)) s += 1.5
  return s
}

/** kleiner, wiederholbarer Zufallsgenerator */
function zufall(saat: number) {
  let a = saat >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------- Ausgewogene Woche
export const istRot = (r: Rezept) => r.eiweissart === 'rind' || r.eiweissart === 'schwein'
export const istFisch = (r: Rezept) => r.eiweissart === 'fisch'
const HUELSEN = ['kichererbse', 'kidneybohne', 'weisse-bohne', 'schwarze-bohne', 'rote-linsen', 'tellerlinsen', 'belugalinse', 'linsennudel']
export const mitHuelsen = (r: Rezept) => r.zutaten.some((z) => HUELSEN.includes(z.id))

/** Was ernährt gut und wird nicht langweilig? Fisch ein- bis zweimal, rotes Fleisch selten, Gemüse, Beilage und Küche wechseln. */
export function abwechslung(rs: Rezept[], p: Profil): number {
  let s = 0
  const { arten, laender } = vorlieben(p)
  const kuecheEgal = (laender.length > 0 && laender.length < 3) || (arten.length > 0 && arten.length < 3)
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const a = rs[i], b = rs[j]
    if (a.familie === b.familie) s -= 500
    if (kuecheVon(a) === kuecheVon(b)) s -= kuecheEgal ? 0.35 : 0.7
    if (a.eiweissart === b.eiweissart) s -= 0.5
    // dreimal Brokkoli in einer Woche muss nicht sein
    for (let k = 0; k < 3; k++) for (let m = 0; m < 3; m++) if (a.teller[k] && a.teller[k] === b.teller[m]) s -= 0.35
  }
  const beilagen = new Map<string, number>()
  for (const r of rs) beilagen.set(r.saettigung, (beilagen.get(r.saettigung) ?? 0) + 1)
  for (const [art, n] of beilagen) s -= (art === 'huelsen' ? 0.45 : 1.1) * (n - 1) ** 1.8
  const n = rs.length, rot = rs.filter(istRot).length, fisch = rs.filter(istFisch).length
  if (p.diaet === 'alles') s -= 1.6 * Math.max(0, rot - (n >= 10 ? 3 : n >= 6 ? 2 : 1)) ** 1.5
  if (p.diaet === 'alles' || p.diaet === 'pescetarisch') s -= 1.5 * Math.max(0, fisch - (n >= 10 ? 3 : 2)) + (n >= 4 && !fisch ? 1.5 : 0)
  if (n >= 4 && !rs.some(mitHuelsen)) s -= 1.5
  return s
}

/** Kennzahlen einer Woche für die Anzeige, je Portion gemittelt */
export function bilanz(rs: Rezept[]) {
  const m = (f: (r: Rezept) => number) => Math.round(rs.reduce((s, r) => s + f(r), 0) / (rs.length || 1))
  return { eiweiss: m((r) => r.eiweiss), kcal: Math.round(m((r) => r.kcal) / 10) * 10, gemuese: Math.round(m((r) => r.gemuese) / 10) * 10, ballaststoffe: m((r) => r.ballaststoffe) }
}

export interface WochenAuftrag {
  profil: Profil
  kette: string
  /** Mahlzeiten, die belegt werden sollen, der Reihe nach */
  plaetze: Platz[]
  budget: number
  saat: number
  favoriten?: ReadonlySet<string>
  /** zuletzt gekocht oder in anderen Wochen geplant: lieber etwas anderes */
  meiden?: ReadonlySet<string>
  /** schon feststehende Gerichte dieser Woche, zählen für Preis und Abwechslung mit */
  fest?: string[]
  reste?: Record<string, number>
}
export interface WochenErgebnis { essen: Essen[]; summe: number; reste: Record<string, number> }

const monatVon = (tag?: string) => (tag ? Number(tag.slice(5, 7)) : undefined)

/** Sucht die Gerichte einer Woche: erst Ziele, dann Geschmack und Ausgewogenheit, immer mit Blick auf den echten Packungspreis. */
export function planeWoche(a: WochenAuftrag): WochenErgebnis | null {
  const { profil, plaetze, budget } = a
  const fest = (a.fest ?? []).map((id) => REZEPT[id]).filter(Boolean)
  const korb: KorbOptionen = { portionen: portionen(profil), kette: a.kette, vorrat: new Set(profil.vorrat), reste: a.reste }
  const fertig = (ids: string[]) => warenkorb([...fest.map((r) => r.id), ...ids], korb)
  if (!plaetze.length) { const w = fertig([]); return { essen: [], summe: w.summe, reste: w.reste } }
  const moeglich = auswahl(profil, monatVon(plaetze[0])).rezepte
  if (!moeglich.length) return null

  const wuerfel = zufall(a.saat)
  const favoriten = a.favoriten ?? new Set<string>()
  const gemieden = new Set([...(a.meiden ?? [])].map((id) => REZEPT[id]?.familie))
  const wert = new Map(moeglich.map((r) => [r.id, geschmack(r, profil, favoriten) + wuerfel() * 2.6 - (gemieden.has(r.familie) ? 3.5 : 0)]))
  // je Gericht tritt nur eine Version an, diesmal die mit dem besseren Los
  const jeFamilie = new Map<string, Rezept>()
  for (const r of moeglich) { const b = jeFamilie.get(r.familie); if (!b || wert.get(r.id)! > wert.get(b.id)!) jeFamilie.set(r.familie, r) }
  const alle = [...jeFamilie.values()]

  const rechne = summenRechner(korb)
  const suche = (proEuro: number, runden: number, schritte: number, gruendlich = false) => {
    // Wenn es vor allem ums Geld geht, treten alle Versionen an, aber nur von den günstigsten Gerichten
    const kandidaten = gruendlich ? [...moeglich].sort((x, y) => wert.get(y.id)! - rechne([y]) * proEuro * 0.5 - wert.get(x.id)! + rechne([x]) * proEuro * 0.5).slice(0, 100) : alle
    const note = (rs: Rezept[]) => {
      const summe = rechne([...fest, ...rs])
      return rs.reduce((s, r) => s + wert.get(r.id)!, 0) + abwechslung([...fest, ...rs], profil) - (summe > budget ? 8 + (summe - budget) * 6 : 0) - summe * proEuro
    }
    let beste: Rezept[] = [], besteNote = -Infinity
    // Feinschliff: jeden Abend gegen alle Gerichte prüfen, bis kein einzelner Tausch mehr hilft
    const feinschliff = (rs: Rezept[], n: number): [Rezept[], number] => {
      for (let besser = true, durchgang = 0; besser && durchgang < 4; durchgang++) {
        besser = false
        for (let t = 0; t < rs.length; t++) for (const r of kandidaten) {
          const neu = [...rs]
          neu[t] = r
          const m = note(neu)
          if (m > n + 1e-9) { rs = neu; n = m; besser = true }
        }
      }
      return [rs, n]
    }
    const sortiert = [...kandidaten].sort((x, y) => wert.get(y.id)! - wert.get(x.id)!)
    for (let runde = 0; runde < runden; runde++) {
      const spitze = sortiert.slice(0, Math.max(plaetze.length * 5, 20))
      let jetzt = plaetze.map(() => spitze[Math.floor(wuerfel() * spitze.length)])
      let n = note(jetzt)
      for (let i = 0; i < schritte; i++) {
        const neu = [...jetzt]
        neu[Math.floor(wuerfel() * neu.length)] = kandidaten[Math.floor(wuerfel() * kandidaten.length)]
        const m = note(neu)
        if (m > n) { jetzt = neu; n = m }
      }
      if (gruendlich) [jetzt, n] = feinschliff(jetzt, n)
      if (n > besteNote) { beste = jetzt; besteNote = n }
    }
    return gruendlich ? beste : feinschliff(beste, besteNote)[0]
  }
  let wahl = suche(profil.guenstig ? 0.9 : 0.05, 4, 450)
  let ergebnis = fertig(wahl.map((r) => r.id))
  // Budget zu knapp? Erst günstige Gerichte suchen, die noch zum Geschmack passen, und nur notfalls so günstig wie möglich.
  for (const proEuro of [1.2, 12]) {
    if (ergebnis.summe <= budget) break
    const sparsam = proEuro < 5 ? suche(proEuro, 4, 150, true) : suche(proEuro, 10, 150, true), s = fertig(sparsam.map((r) => r.id))
    if (s.summe < ergebnis.summe) { wahl = sparsam; ergebnis = s }
  }
  return { essen: verteile(wahl, plaetze).map((r, i) => ({ datum: tagVon(plaetze[i]), mahl: mahlVon(plaetze[i]), rezept: r.id })), summe: ergebnis.summe, reste: ergebnis.reste }
}

/** Mittags muss es schneller gehen: Dort landen die Gerichte mit der kürzesten Kochzeit, der Rest abends. */
function verteile(rs: Rezept[], plaetze: Platz[]): Rezept[] {
  const nachTempo = [...rs].sort((a, b) => a.zeit - b.zeit), istMittag = plaetze.map((p) => mahlVon(p) === 'mittag'), n = istMittag.filter(Boolean).length
  const tageVon = (mittag: boolean) => plaetze.filter((_, i) => istMittag[i] === mittag).map(tagVon)
  const mittags = reihenfolge(nachTempo.slice(0, n), tageVon(true)), abends = reihenfolge(nachTempo.slice(n), tageVon(false))
  return istMittag.map((m) => (m ? mittags : abends).shift()!)
}

/** Frisches zuerst kochen, nicht zweimal hintereinander dieselbe Beilage, Langes lieber am Wochenende. */
function reihenfolge(rs: Rezept[], tage: string[]): Rezept[] {
  const offen = [...rs].sort((a, b) => b.frische - a.frische), folge: Rezept[] = []
  while (offen.length) {
    const vorher = folge.at(-1)
    const i = offen.slice(0, 3).findIndex((r) => r.saettigung !== vorher?.saettigung)
    folge.push(...offen.splice(Math.max(0, i), 1))
  }
  const frei = tage.flatMap((t, i) => ([0, 6].includes(new Date(`${t}T12:00:00`).getDay()) ? [i] : []))
  for (const lang of folge.filter((r) => r.zeit > 60)) {
    const von = folge.indexOf(lang), nach = frei.find((i) => folge[i].zeit <= 60)
    if (!frei.includes(von) && nach !== undefined) [folge[von], folge[nach]] = [folge[nach], folge[von]]
  }
  return folge
}

/** Alternativen für eine Mahlzeit, mit Preisunterschied für die ganze Woche. Je Gericht nur die passendste Version. */
export function alternativen(o: { profil: Profil; kette: string; andere: string[]; bisher?: string; favoriten: ReadonlySet<string>; meiden: ReadonlySet<string>; reste?: Record<string, number>; monat?: number }) {
  const korb: KorbOptionen = { portionen: portionen(o.profil), kette: o.kette, vorrat: new Set(o.profil.vorrat), reste: o.reste }
  const jetzt = warenkorb(o.bisher ? [...o.andere, o.bisher] : o.andere, korb).summe
  const rs = o.andere.map((id) => REZEPT[id]).filter(Boolean), vergeben = new Set(rs.map((r) => r.familie))
  const { stufe } = auswahl(o.profil, o.monat), gemieden = new Set([...o.meiden].map((id) => REZEPT[id]?.familie))
  const basis = abwechslung(rs, o.profil), beste = new Map<string, { rezept: Rezept; mehr: number; note: number }>()
  for (const rezept of passende(o.profil)) {
    if (rezept.id === o.bisher || vergeben.has(rezept.familie)) continue
    const mehr = Math.round((warenkorb([...o.andere, rezept.id], korb).summe - jetzt) * 100) / 100
    const note = geschmack(rezept, o.profil, o.favoriten) + abwechslung([...rs, rezept], o.profil) - basis - mehr * (o.profil.guenstig ? 0.6 : 0.15)
      - (gemieden.has(rezept.familie) ? 2 : 0) - (erfuelltZiele(rezept, o.profil, Math.min(2, stufe)) ? 0 : 6) - (o.monat && rezept.saison && !rezept.saison.includes(o.monat) ? 4 : 0)
    const b = beste.get(rezept.familie)
    if (!b || note > b.note) beste.set(rezept.familie, { rezept, mehr, note })
  }
  return [...beste.values()].sort((a, b) => b.note - a.note)
}

/** Aus mehreren Versionen eines Gerichts die erste behalten (die Liste ist schon sortiert). */
export function jeFamilieEins<T>(liste: T[], rezept: (x: T) => Rezept): T[] {
  const da = new Set<string>()
  return liste.filter((x) => { const f = rezept(x).familie; return !da.has(f) && !!da.add(f) })
}
