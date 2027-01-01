import { KETTE } from './ketten'

export interface PlzTreffer { ort: string; lat: number; lon: number }
export interface Laden { kette: string; lat: number; lon: number; km: number }

type PlzDaten = Record<string, [string, number, number]>
let plzDaten: Promise<PlzDaten> | null = null
let maerkte: Promise<Record<string, number[]>> | null = null

const ladePlz = () => (plzDaten ??= import('../daten/plz.json').then((m) => m.default as unknown as PlzDaten).catch((e) => { plzDaten = null; throw e }))
const ladeMaerkte = () => (maerkte ??= import('../daten/maerkte.json').then((m) => m.default as Record<string, number[]>).catch((e) => { maerkte = null; throw e }))
/** lädt PLZ- und Marktdaten schon im Hintergrund, während die PLZ getippt wird */
export const vorladen = () => { ladePlz().catch(() => {}); ladeMaerkte().catch(() => {}) }

export async function findePlz(plz: string): Promise<PlzTreffer | null> {
  const t = (await ladePlz())[plz]
  return t ? { ort: t[0], lat: t[1] / 1000, lon: t[2] / 1000 } : null
}

export const kmZwischen = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), y = (b.lat - a.lat) * r
  return Math.sqrt(x * x + y * y) * 6371
}

/** Supermärkte im Umkreis; auf dem Land wird der Kreis größer, bis genug Auswahl da ist. */
export async function laedenBei(ort: { lat: number; lon: number }): Promise<{ laeden: Laden[]; km: number }> {
  const daten = await ladeMaerkte()
  const alle: Laden[] = []
  for (const kette in daten) {
    if (!KETTE[kette]) continue
    let lat = 0, lon = 0
    const d = daten[kette]
    for (let i = 0; i < d.length; i += 2) {
      lat += d[i]; lon += d[i + 1]
      if (Math.abs(lat / 1000 - ort.lat) > 0.3 || Math.abs(lon / 1000 - ort.lon) > 0.5) continue
      const l = { kette, lat: lat / 1000, lon: lon / 1000, km: 0 }
      l.km = kmZwischen(ort, l)
      if (l.km <= 30) alle.push(l)
    }
  }
  alle.sort((a, b) => a.km - b.km)
  for (const km of [3, 5, 8, 12, 20, 30]) {
    const nah = alle.filter((l) => l.km <= km)
    if (new Set(nah.map((l) => l.kette)).size >= 5 || km === 30) return { laeden: nah, km }
  }
  return { laeden: [], km: 30 }
}

/** Ortsnamen rund um die PLZ für die Karte */
export async function orteBei(ort: { lat: number; lon: number }, km: number) {
  const gesehen = new Map<string, { name: string; lat: number; lon: number; km: number }>()
  for (const [name, la, lo] of Object.values(await ladePlz())) {
    const o = { name, lat: la / 1000, lon: lo / 1000, km: 0 }
    if (Math.abs(o.lat - ort.lat) > 0.4) continue
    o.km = kmZwischen(ort, o)
    if (o.km <= km && (gesehen.get(name)?.km ?? 99) > o.km) gesehen.set(name, o)
  }
  return [...gesehen.values()].sort((a, b) => a.km - b.km)
}
