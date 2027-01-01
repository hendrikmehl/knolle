// Die Gerichte aus dem Baukasten. Im Index steht, was Suche und Planer brauchen; Zutaten und Schritte setzt baue() erst zusammen, wenn sie gebraucht werden.
import indexJson from '../daten/baukasten.json'
import { baue, familieVon, zerlege } from './baukasten/index.mjs'
import { AIRFRYER, berechne, istEinfach } from './teller.mjs'
import type { Produkt, Rezept } from './typen'

interface Index { id: string[]; titel: string[]; zahlen: Record<string, number[]>; werte: Record<string, { liste: unknown[]; spalte: number[] }> }
const INDEX = indexJson as unknown as Index
/** Gericht, das Texte und Zutaten beim ersten Zugriff zusammensetzt */
class Gericht {
  #voll?: Rezept
  #katalog: Record<string, Produkt>
  readonly portionen = 4
  constructor(readonly id: string, readonly titel: string, werte: object, katalog: Record<string, Produkt>) { this.#katalog = katalog; Object.assign(this, werte) }
  get #alles() { return (this.#voll ??= baue(this.id, this.#katalog)) }
  get info() { return this.#alles.info }
  get anrichten() { return this.#alles.anrichten }
  get wissen() { return this.#alles.wissen }
  get tipp() { return this.#alles.tipp }
  get reste() { return this.#alles.reste }
  get zutaten() { return this.#alles.zutaten }
  get schritte() { return this.#alles.schritte }
  get je() { return this.#alles.je }
}

export function ladeBaukasten(katalog: Record<string, Produkt>): Rezept[] {
  const zahlen = Object.entries(INDEX.zahlen), werte = Object.entries(INDEX.werte), familien = new Map<string, string>()
  return INDEX.id.map((id, i) => {
    const r: Record<string, unknown> = {}
    for (const [f, spalte] of zahlen) r[f] = spalte[i]
    for (const [f, { liste, spalte }] of werte) { const w = liste[spalte[i]]; if (w !== null) r[f] = w }
    if (r.airfryer) r.airfryer = AIRFRYER; else delete r.airfryer
    const { vorlage, args } = zerlege(id)!, familie = familieVon(vorlage, args)
    if (!familien.has(familie)) familien.set(familie, familie)
    r.familie = familien.get(familie); r.grund = vorlage
    return new Gericht(id, INDEX.titel[i], r, katalog) as unknown as Rezept
  })
}

/** Ein Gericht allein aus seiner id, auch wenn es nicht mehr in der Sammlung ist. So überlebt jeder gespeicherte Plan ein Update. */
export function ausId(id: string, katalog: Record<string, Produkt>): Rezept | undefined {
  if (!zerlege(id)) return undefined
  try {
    const r = baue(id, katalog)
    if (!r.zutaten.every((z) => katalog[z.id] && z.basis > 0)) return undefined
    Object.assign(r, berechne(r, katalog))
    r.arten = [...(istEinfach(r, katalog) ? ['einfach'] : []), ...r.arten]
    return r
  } catch { return undefined }
}
