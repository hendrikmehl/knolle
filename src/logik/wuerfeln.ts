import { REZEPT } from './daten'
import { heute } from './datum'
import { platzVon, tagVon } from './mahl'
import { alternativen } from './planer'
import { entferneEssen, hauptmarkt, rechneWochen, setzeEssen, useSpeicher, wochenStart } from './speicher'
import type { Platz, Rezept } from './typen'
import { useWeg } from './weg'

/** Alles, was die Auswahl für eine Mahlzeit braucht */
export function umfeld(p: Platz) {
  const { plan, profil, habIch } = useSpeicher.getState(), start = wochenStart(plan!, tagVon(p))
  const woche = rechneWochen(plan!, profil, habIch).find((w) => w.start === start)
  return { woche, bisher: woche?.essen.find((e) => platzVon(e) === p)?.rezept, andere: woche?.essen.filter((e) => platzVon(e) !== p).map((e) => e.rezept) ?? [] }
}
export function vorschlaegeFuer(p: Platz) {
  const { plan, profil, favoriten } = useSpeicher.getState(), { woche, bisher, andere } = umfeld(p)
  return alternativen({
    profil, kette: hauptmarkt(profil), andere, bisher, budget: woche?.budget, favoriten: new Set(favoriten),
    meiden: new Set(plan!.essen.map((e) => e.rezept)), reste: woche?.resteVorher, monat: Number(p.slice(5, 7)),
  })
}

/** Gericht auf einen Platz legen. Liegt seine Rezeptseite offen, zeigt sie danach das neue. */
export function lege(p: Platz, id: string) {
  setzeEssen(p, id)
  useWeg.setState((w) => ({ stapel: w.stapel.map((x) => (x.art === 'rezept' && x.platz === p ? { ...x, id } : x)) }))
}
/** Stellt den Platz wieder her, wie er war */
export const zurueckAuf = (p: Platz, id?: string) => () => (id ? lege(p, id) : entferneEssen(p))

// Wer immer wieder würfelt, soll nichts zweimal sehen und nicht warten. Die Liste gilt, solange sich sonst nichts ändert.
let merker: { schluessel: string; liste: ReturnType<typeof alternativen>; gesehen: Set<string> } | null = null
export function wuerfle(p: Platz): { neu: Rezept; vorher?: string } | null {
  const { profil } = useSpeicher.getState(), { woche, bisher, andere } = umfeld(p), schluessel = JSON.stringify([heute(), p, andere, profil])
  if (merker?.schluessel !== schluessel) merker = { schluessel, liste: vorschlaegeFuer(p), gesehen: new Set() }
  const { liste, gesehen } = merker
  if (bisher) gesehen.add(REZEPT[bisher].familie)
  let frei = liste.filter((a) => !gesehen.has(a.rezept.familie))
  if (!frei.length) { gesehen.clear(); frei = liste.filter((a) => a.rezept.id !== bisher) }
  if (!frei.length) return null
  // Lieber im Budget bleiben, solange es dafür genug gibt
  const grenze = (woche?.budget ?? 0) - (woche?.korb.summe ?? 0), jetzt = liste.find((a) => a.rezept.id === bisher)?.mehr ?? 0, passt = frei.filter((a) => a.mehr - jetzt <= Math.max(0, grenze))
  const topf = (passt.length >= 8 ? passt : frei).slice(0, 50)
  const neu = topf[Math.floor(Math.random() ** 1.5 * topf.length)].rezept
  gesehen.add(neu.familie)
  lege(p, neu.id)
  return { neu, vorher: bisher }
}
