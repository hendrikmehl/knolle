// Datumsangaben sind immer lokale Tage im Format JJJJ-MM-TT
export const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
export const TAGE_KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const MONATE = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.']

export const alsText = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const alsDatum = (t: string) => { const [j, m, d] = t.split('-').map(Number); return new Date(j, m - 1, d) }
export const heute = () => alsText(new Date())
export const plusTage = (t: string, n: number) => { const d = alsDatum(t); d.setDate(d.getDate() + n); return alsText(d) }
export const tageZwischen = (a: string, b: string) => Math.round((alsDatum(b).getTime() - alsDatum(a).getTime()) / 86_400_000)
/** 0 = Montag */
export const wochentag = (t: string) => (alsDatum(t).getDay() + 6) % 7
export const tagImMonat = (t: string) => alsDatum(t).getDate()
export const kurzDatum = (t: string) => { const d = alsDatum(t); return `${d.getDate()}. ${MONATE[d.getMonth()]}` }

export function tagName(t: string, jetzt = heute()): string {
  const n = tageZwischen(jetzt, t)
  return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n === -1 ? 'Gestern' : TAGE[wochentag(t)]
}

/** Kochtage der 7 Tage ab start */
export const kochtage = (start: string, tage: number[]) =>
  Array.from({ length: 7 }, (_, i) => plusTage(start, i)).filter((t) => tage.includes(wochentag(t)))
