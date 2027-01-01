import type { Abteilung, Produkt } from './typen'

export interface Kette {
  id: string
  name: string
  /** kurze Schreibweise für Kartenpins */
  kurz: string
  farbe: string
  schrift: string
  /** Schlüssel der Eigenmarken im Katalog */
  marken?: string
  /** Preisniveau gegenüber dem Discounter: abgepackte Eigenmarken / Frische */
  faktor: [number, number]
  /** zweite Farbe für den unteren Strich der Kachel */
  akzent?: string
}

// Die Faktoren sind Schätzungen: Einstiegs-Eigenmarken kosten in fast allen Ketten gleich viel,
// Unterschiede gibt es vor allem bei Frische und im Bio-Fachhandel.
export const KETTEN: Kette[] = [
  { id: 'lidl', name: 'Lidl', kurz: 'Lidl', farbe: '#0050aa', schrift: '#fff000', akzent: '#e60a14', marken: 'lidl', faktor: [1, 1] },
  { id: 'aldi-sued', name: 'ALDI SÜD', kurz: 'ALDI', farbe: '#001e5f', schrift: '#ffffff', akzent: '#ff7800', marken: 'aldi', faktor: [1, 1] },
  { id: 'aldi-nord', name: 'ALDI Nord', kurz: 'ALDI', farbe: '#1f4fa3', schrift: '#ffffff', akzent: '#e4002b', marken: 'aldi', faktor: [1, 1] },
  { id: 'rewe', name: 'REWE', kurz: 'REWE', farbe: '#cc071e', schrift: '#ffffff', marken: 'rewe', faktor: [1, 1.12] },
  { id: 'edeka', name: 'EDEKA', kurz: 'EDEKA', farbe: '#ffe500', schrift: '#1b66b3', marken: 'edeka', faktor: [1, 1.14] },
  { id: 'kaufland', name: 'Kaufland', kurz: 'Kaufl.', farbe: '#e10915', schrift: '#ffffff', marken: 'kaufland', faktor: [1, 1.02] },
  { id: 'penny', name: 'PENNY', kurz: 'PENNY', farbe: '#cd1414', schrift: '#ffffff', akzent: '#ffd200', marken: 'penny', faktor: [1, 1] },
  { id: 'netto', name: 'Netto', kurz: 'Netto', farbe: '#ffe500', schrift: '#e2001a', akzent: '#e2001a', marken: 'netto', faktor: [1, 1] },
  { id: 'norma', name: 'NORMA', kurz: 'NORMA', farbe: '#e2001a', schrift: '#ffffff', akzent: '#f7a600', marken: 'norma', faktor: [1, 1] },
  { id: 'globus', name: 'Globus', kurz: 'Globus', farbe: '#008546', schrift: '#ffffff', akzent: '#f29400', marken: 'globus', faktor: [1, 1.05] },
  { id: 'marktkauf', name: 'Marktkauf', kurz: 'Mkauf', farbe: '#e3000f', schrift: '#ffffff', akzent: '#ffe500', marken: 'edeka', faktor: [1, 1.08] },
  { id: 'nahkauf', name: 'nahkauf', kurz: 'nahk.', farbe: '#d5001c', schrift: '#ffffff', marken: 'rewe', faktor: [1.08, 1.2] },
  { id: 'tegut', name: 'tegut', kurz: 'tegut', farbe: '#e8611a', schrift: '#ffffff', marken: 'tegut', faktor: [1.06, 1.2] },
  { id: 'hit', name: 'HIT', kurz: 'HIT', farbe: '#e30613', schrift: '#ffffff', marken: 'jedentag', faktor: [1.04, 1.12] },
  { id: 'famila', name: 'famila', kurz: 'famila', farbe: '#004f9f', schrift: '#ffffff', akzent: '#e30613', marken: 'jedentag', faktor: [1.03, 1.1] },
  { id: 'combi', name: 'combi', kurz: 'combi', farbe: '#e2001a', schrift: '#ffffff', akzent: '#ffd500', marken: 'jedentag', faktor: [1.03, 1.12] },
  { id: 'wasgau', name: 'WASGAU', kurz: 'WASG.', farbe: '#00873c', schrift: '#ffffff', marken: 'jedentag', faktor: [1.05, 1.15] },
  { id: 'feneberg', name: 'Feneberg', kurz: 'Feneb.', farbe: '#b5121b', schrift: '#ffffff', marken: 'jedentag', faktor: [1.08, 1.2] },
  { id: 'vmarkt', name: 'V-Markt', kurz: 'V-Markt', farbe: '#e2001a', schrift: '#ffffff', marken: 'jedentag', faktor: [1.03, 1.1] },
  { id: 'kk', name: 'K+K', kurz: 'K+K', farbe: '#e30613', schrift: '#ffffff', marken: 'jedentag', faktor: [1.02, 1.06] },
  { id: 'mixmarkt', name: 'Mix Markt', kurz: 'Mix', farbe: '#009640', schrift: '#ffffff', akzent: '#e30613', faktor: [1.02, 0.98] },
  { id: 'alnatura', name: 'Alnatura', kurz: 'Alnat.', farbe: '#f39200', schrift: '#ffffff', marken: 'alnatura', faktor: [1.5, 1.6] },
  { id: 'denns', name: 'denns BioMarkt', kurz: 'denns', farbe: '#7ab51d', schrift: '#ffffff', marken: 'denns', faktor: [1.55, 1.65] },
  { id: 'biocompany', name: 'BIO COMPANY', kurz: 'BioCo', farbe: '#00683a', schrift: '#ffffff', marken: 'alnatura', faktor: [1.6, 1.7] },
]
/** Wer keinen Markt angibt, bekommt Durchschnittspreise aus Discountern und Supermärkten, ohne Markennamen. */
export const OHNE_MARKT = 'ohne'
export const KETTE: Record<string, Kette> = Object.fromEntries([...KETTEN, { id: OHNE_MARKT, name: 'Supermarkt', kurz: 'Markt', farbe: '#6f6b62', schrift: '#ffffff', faktor: [1, 1.06] } satisfies Kette].map((k) => [k.id, k]))
/** „bei Lidl“ oder „im Durchschnitt“ */
export const beiMarkt = (kette: string) => (kette === OHNE_MARKT ? 'im Durchschnitt' : `bei ${KETTE[kette].name}`)

const FRISCHE: Abteilung[] = ['obst', 'brot', 'fleisch', 'fisch']

/** Schätzpreis einer Packung in dieser Kette, auf …9 Cent gerundet wie im Regal. */
export function preisIn(kette: string, produkt: Produkt, basispreis: number): number {
  const k = KETTE[kette]
  const f = k ? k.faktor[FRISCHE.includes(produkt.abteilung) ? 1 : 0] : 1
  if (f === 1) return basispreis
  return Math.max(0.09, Math.round(basispreis * f * 10) / 10 - 0.01)
}

export const markeIn = (kette: string, produkt: Produkt): string | undefined => {
  const schluessel = KETTE[kette]?.marken
  return schluessel ? produkt.marken?.[schluessel] : undefined
}
