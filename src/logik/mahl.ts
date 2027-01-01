import { heute, kochtage, tagName, wochentag } from './datum'
import type { Essen, Mahl, Platz, Profil } from './typen'

// Mittag- und Abendessen haben eigene Kochtage und werden einzeln geplant, getauscht und abgehakt.
// Ein Platz im Plan ist deshalb immer ein Tag samt Mahlzeit, geschrieben als „2027-01-04/mittag“.
export const MAHLNAME: Record<Mahl, string> = { mittag: 'Mittagessen', abend: 'Abendessen' }
const FOLGE: Record<Mahl, number> = { mittag: 0, abend: 1 }

export const platz = (datum: string, mahl: Mahl): Platz => `${datum}/${mahl}`
export const tagVon = (p: Platz) => p.slice(0, 10)
export const mahlVon = (p: Platz) => p.slice(11) as Mahl
export const platzVon = (e: Essen) => platz(e.datum, e.mahl)
export const platzFolge = (a: Platz, b: Platz) => tagVon(a).localeCompare(tagVon(b)) || FOLGE[mahlVon(a)] - FOLGE[mahlVon(b)]
export const essenFolge = (a: Essen, b: Essen) => platzFolge(platzVon(a), platzVon(b))

export const tageFuer = (p: Profil, mahl: Mahl) => (mahl === 'mittag' ? p.mittag : p.tage)
/** Mahlzeiten, die geplant werden */
export const mahle = (p: Profil) => (['mittag', 'abend'] as const).filter((m) => tageFuer(p, m).length > 0)
export const proWoche = (p: Profil) => p.mittag.length + p.tage.length

/** Plätze der 7 Tage ab start, die nach Profil belegt werden sollen */
export const kochplaetze = (start: string, p: Profil): Platz[] =>
  kochtage(start, [0, 1, 2, 3, 4, 5, 6]).flatMap((t) => mahle(p).filter((m) => tageFuer(p, m).includes(wochentag(t))).map((m) => platz(t, m)))

/** Ab 14 Uhr plant niemand mehr das Mittagessen von heute. */
export const nochOffen = (plaetze: Platz[], jetzt = new Date()) => {
  const offen = plaetze.filter((p) => !(mahlVon(p) === 'mittag' && tagVon(p) === heute() && jetzt.getHours() >= 14))
  return offen.length ? offen : plaetze
}

/** „5 Abendessen“, „3 Mittag- und 5 Abendessen“ */
export const mahlText = (mittag: number, abend: number) =>
  !mittag ? `${abend} Abendessen` : !abend ? `${mittag} Mittagessen` : `${mittag} Mittag- und ${abend} Abendessen`
/** „Montag“, oder „Montag Mittag“, sobald es beide Mahlzeiten gibt */
export const platzName = (x: Platz, p: Profil) =>
  tagName(tagVon(x)) + (mahlVon(x) === 'mittag' ? ' Mittag' : p.mittag.length ? ' Abend' : '')
