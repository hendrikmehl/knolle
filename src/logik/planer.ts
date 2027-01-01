import { ALLERGEN_NAME, KUECHEN, REZEPT, REZEPTE } from './daten'
import { portionen, warenkorb, type KorbOptionen } from './warenkorb'
import type { Abendessen, Profil, Rezept } from './typen'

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
  if (r.schaerfe > p.schaerfe) g.push('Schärfer als gewünscht')
  return g
}
export const passende = (p: Profil) => REZEPTE.filter((r) => hindernisse(r, p).length === 0)

const kappe = (x: number, von: number, bis: number) => Math.min(bis, Math.max(von, x))
const KUECHEN_VON = Object.fromEntries(KUECHEN.flatMap((k) => k.enthaelt.map((e) => [e, k.id])))
export const kuecheVon = (r: Rezept) => KUECHEN_VON[r.kueche]

/** Wie gut trifft ein Rezept den Geschmack? */
export function geschmack(r: Rezept, p: Profil, favoriten: ReadonlySet<string>): number {
  let s = 0
  if (p.kuechen.length) s += p.kuechen.includes(kuecheVon(r)) ? 2.2 : -0.6
  s -= Math.abs(p.schaerfe - r.schaerfe) * 0.3
  if (p.kinder > 0 && p.kindgerecht) s += r.kinder ? 1.8 : -3
  if (p.ziele.includes('eiweiss')) s += kappe((r.eiweiss - 28) / 5, -2, 3)
  if (p.ziele.includes('kohlenhydratarm')) s += kappe((60 - r.kohlenhydrate) / 10, -3.5, 4)
  if (p.ziele.includes('kalorienarm')) s += kappe((650 - r.kcal) / 70, -3, 3)
  if (p.ziele.includes('ballaststoffe')) s += kappe((r.ballaststoffe - 9) / 2, -2, 3)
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

function abwechslung(rs: Rezept[], p: Profil): number {
  let s = 0
  const kuecheEgal = p.kuechen.length > 0 && p.kuechen.length < 3
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const a = rs[i], b = rs[j]
    if (a.id === b.id) s -= 500
    if (kuecheVon(a) === kuecheVon(b)) s -= kuecheEgal ? 0.35 : 0.6
    if (a.eiweissart === b.eiweissart && a.eiweissart !== 'pflanzlich') s -= 0.5
  }
  // zweimal Nudeln ist gut, das dritte und vierte Mal fällt immer stärker ins Gewicht
  const beilagen = new Map<string, number>()
  for (const r of rs) beilagen.set(r.saettigung, (beilagen.get(r.saettigung) ?? 0) + 1)
  for (const n of beilagen.values()) s -= 1.1 * (n - 1) ** 1.9
  return s
}

export interface WochenAuftrag {
  profil: Profil
  kette: string
  /** Tage, die belegt werden sollen */
  tage: string[]
  budget: number
  saat: number
  favoriten?: ReadonlySet<string>
  /** zuletzt gekocht oder in anderen Wochen geplant: lieber etwas anderes */
  meiden?: ReadonlySet<string>
  /** schon feststehende Gerichte dieser Woche, zählen für Preis und Abwechslung mit */
  fest?: string[]
  reste?: Record<string, number>
}
export interface WochenErgebnis { essen: Abendessen[]; summe: number; reste: Record<string, number> }

/** Sucht die Gerichte einer Woche: erst Geschmack und Abwechslung, immer mit Blick auf den echten Packungspreis. */
export function planeWoche(a: WochenAuftrag): WochenErgebnis | null {
  const { profil, tage, budget } = a
  const fest = (a.fest ?? []).map((id) => REZEPT[id]).filter(Boolean)
  const auswahl = passende(profil)
  const korb: KorbOptionen = { portionen: portionen(profil), kette: a.kette, vorrat: new Set(profil.vorrat), reste: a.reste }
  const fertig = (ids: string[]) => warenkorb([...fest.map((r) => r.id), ...ids], korb)
  if (!tage.length) { const w = fertig([]); return { essen: [], summe: w.summe, reste: w.reste } }
  if (!auswahl.length) return null

  const wuerfel = zufall(a.saat)
  const favoriten = a.favoriten ?? new Set<string>()
  const wert = new Map(auswahl.map((r) => [r.id, geschmack(r, profil, favoriten) + wuerfel() * 2.4 - (a.meiden?.has(r.id) ? 3.5 : 0)]))

  const suche = (proEuro: number, runden: number, schritte: number, gruendlich = false) => {
    const note = (rs: Rezept[]) => {
      const summe = fertig(rs.map((r) => r.id)).summe
      return rs.reduce((s, r) => s + wert.get(r.id)!, 0) + abwechslung([...fest, ...rs], profil) - (summe > budget ? 8 + (summe - budget) * 6 : 0) - summe * proEuro
    }
    let beste: Rezept[] = [], besteNote = -Infinity
    // Feinschliff: jeden Abend gegen alle Gerichte prüfen, bis kein einzelner Tausch mehr hilft
    const feinschliff = (rs: Rezept[], n: number): [Rezept[], number] => {
      for (let besser = true, durchgang = 0; besser && durchgang < 5; durchgang++) {
        besser = false
        for (let t = 0; t < rs.length; t++) for (const r of auswahl) {
          const neu = [...rs]
          neu[t] = r
          const m = note(neu)
          if (m > n + 1e-9) { rs = neu; n = m; besser = true }
        }
      }
      return [rs, n]
    }
    const sortiert = [...auswahl].sort((x, y) => wert.get(y.id)! - wert.get(x.id)!)
    for (let runde = 0; runde < runden; runde++) {
      const spitze = sortiert.slice(0, Math.max(tage.length * 4, 16))
      let jetzt = tage.map(() => spitze[Math.floor(wuerfel() * spitze.length)])
      let n = note(jetzt)
      for (let i = 0; i < schritte; i++) {
        const neu = [...jetzt]
        neu[Math.floor(wuerfel() * neu.length)] = auswahl[Math.floor(wuerfel() * auswahl.length)]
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
  if (ergebnis.summe > budget) {
    // Budget zu knapp: dann wenigstens so günstig wie möglich
    const sparsam = suche(12, 8, 200, true), s = fertig(sparsam.map((r) => r.id))
    if (s.summe < ergebnis.summe) { wahl = sparsam; ergebnis = s }
  }
  return { essen: reihenfolge(wahl).map((r, i) => ({ datum: tage[i], rezept: r.id })), summe: ergebnis.summe, reste: ergebnis.reste }
}

/** Frisches zuerst kochen, aber nicht zweimal hintereinander dieselbe Beilage. */
function reihenfolge(rs: Rezept[]): Rezept[] {
  const offen = [...rs].sort((a, b) => b.frische - a.frische), folge: Rezept[] = []
  while (offen.length) {
    const vorher = folge.at(-1)
    const i = offen.slice(0, 3).findIndex((r) => r.saettigung !== vorher?.saettigung)
    folge.push(...offen.splice(Math.max(0, i), 1))
  }
  return folge
}

/** Alternativen für einen Abend, mit Preisunterschied für die ganze Woche. */
export function alternativen(o: { profil: Profil; kette: string; andere: string[]; bisher?: string; favoriten: ReadonlySet<string>; meiden: ReadonlySet<string>; reste?: Record<string, number> }) {
  const korb: KorbOptionen = { portionen: portionen(o.profil), kette: o.kette, vorrat: new Set(o.profil.vorrat), reste: o.reste }
  const jetzt = warenkorb(o.bisher ? [...o.andere, o.bisher] : o.andere, korb).summe
  const rs = o.andere.map((id) => REZEPT[id]).filter(Boolean)
  return passende(o.profil)
    .filter((r) => r.id !== o.bisher && !o.andere.includes(r.id))
    .map((rezept) => {
      const mehr = Math.round((warenkorb([...o.andere, rezept.id], korb).summe - jetzt) * 100) / 100
      const note = geschmack(rezept, o.profil, o.favoriten) + abwechslung([...rs, rezept], o.profil) - abwechslung(rs, o.profil) - mehr * (o.profil.guenstig ? 0.6 : 0.15) - (o.meiden.has(rezept.id) ? 2 : 0)
      return { rezept, mehr, note }
    })
    .sort((a, b) => b.note - a.note)
}
