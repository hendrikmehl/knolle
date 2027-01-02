import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { useMemo } from 'react'
import { holeZurueck, KATALOG, REZEPT, setzeErfundene } from './daten'
import { heute, plusTage, tageZwischen } from './datum'
import { OHNE_MARKT } from './ketten'
import { essenFolge, kochplaetze, mahlVon, nochOffen, platzFolge, platzVon, tagVon } from './mahl'
import { hindernisse, planeWoche } from './planer'
import { ausgefallen } from './skala.mjs'
import { NUR_FILTER } from './sorten'
import { HUELSEN } from './teller.mjs'
import type { Essen, Plan, Platz, Profil, Rezept, Warenkorb } from './typen'
import { portionen, warenkorb } from './warenkorb'

// localStorage kann gesperrt sein (privater Modus, eingebettete Seite): dann läuft die App ohne Speichern weiter.
const ersatz = new Map<string, string>()
const sicher: StateStorage = {
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return ersatz.get(k) ?? null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { ersatz.set(k, v) } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { ersatz.delete(k) } },
}

export const GRUNDVORRAT = Object.values(KATALOG).filter((p) => p.vorrat === 'basis').map((p) => p.id)

export const LEERES_PROFIL: Profil = {
  plz: '', ort: '', lat: 0, lon: 0, ketten: [], erwachsene: 2, kinder: 0, kindgerecht: true, tage: [0, 1, 2, 3, 4], mittag: [], diaet: 'alles', ziele: [], allergene: [],
  abneigungen: [], zeit: 45, kuechen: [], ausgefallen: 3, vorrat: GRUNDVORRAT, budget: 0, zeitraum: 'woche', guenstig: false,
}

/** Postleitzahl übersprungen oder nur halb getippt */
export const OHNE_ORT = { plz: '', ort: '', lat: 0, lon: 0 }

export interface EigenerArtikel { id: string; text: string; erledigt: boolean }

interface Zustand {
  profil: Profil
  schritt: number
  fertig: boolean
  plan: Plan | null
  /** abgehakt im Einkauf: "<Wochenstart>:<Produkt>" */
  haken: Record<string, boolean>
  /** „hab ich schon" für eine einzelne Woche */
  habIch: Record<string, boolean>
  eigene: EigenerArtikel[]
  favoriten: string[]
  /** von Claude erfundene Gerichte */
  erfunden: Rezept[]
  /** der Plan stammt noch aus einer älteren Sammlung: einmal anbieten, neu zu planen */
  altePlanung: boolean
  /** zeigt auf der Wochenseite, dass man wischen kann, bis es jemand getan hat */
  wischTipp: boolean
  setze: (x: Partial<Zustand>) => void
  setzeProfil: (x: Partial<Profil>) => void
}

export const useSpeicher = create<Zustand>()(
  persist(
    (set) => ({
      profil: LEERES_PROFIL, schritt: 0, fertig: false, plan: null, haken: {}, habIch: {}, eigene: [], favoriten: [], erfunden: [], altePlanung: false, wischTipp: true,
      setze: (x) => set(x),
      setzeProfil: (x) => set((s) => ({ profil: { ...s.profil, ...x } })),
    }),
    {
      name: 'knolle', version: 3, storage: createJSONStorage(() => sicher),
      partialize: ({ setze: _a, setzeProfil: _b, ...rest }) => rest,
      // neue Felder aus Updates bekommen ihren Standardwert
      merge: (alt, neu) => bereinige({ ...neu, ...(alt as Partial<Zustand>), profil: { ...neu.profil, ...(alt as Partial<Zustand>)?.profil } }),
      // Version 1 hatte andere Rezepte: Angaben bleiben, der Plan entsteht beim Öffnen neu (siehe App).
      // Version 2 kannte dieselben Gerichte, plante aber anders: Der Plan bleibt, weil vielleicht schon eingekauft ist, und die Wochenseite bietet an, ihn neu zu machen.
      migrate: (alt, version) => (version < 2 ? { ...(alt as Zustand), plan: null, haken: {}, habIch: {}, favoriten: [] } : version < 3 ? { ...(alt as Zustand), altePlanung: !!(alt as Zustand).plan } : (alt as Zustand)),
    },
  ),
)
const hole = useSpeicher.getState

/** Gespeichertes an die aktuelle Sammlung anpassen: gestrichene Rezepte und Produkte verschwinden, statt die App abstürzen zu lassen. */
function bereinige(z: Zustand): Zustand {
  const erfunden = z.erfunden.filter((r) => r.zutaten?.every((x) => KATALOG[x.id])).map((r) => ({ ...r, arten: r.arten ?? [], ausgefallen: r.ausgefallen ?? ausgefallen({ ...r, arten: r.arten ?? [] }, KATALOG), huelsen: r.huelsen ?? r.zutaten.some((x) => HUELSEN.includes(x.id)), preis: r.preis ?? 2 }))
  setzeErfundene(erfunden)
  // ältere Pläne kannten nur Abendessen
  const essen = (z.plan?.essen ?? []).filter((e) => holeZurueck(e.rezept)).map((e): Essen => ({ ...e, mahl: e.mahl ?? 'abend' }))
  return {
    ...z, erfunden, favoriten: z.favoriten.filter(holeZurueck), profil: { ...z.profil, vorrat: z.profil.vorrat.filter((id) => KATALOG[id]), kuechen: z.profil.kuechen.filter((id) => !NUR_FILTER.includes(id)) },
    plan: z.plan && (essen.length || !z.plan.essen.length) ? { ...z.plan, essen } : null,
  }
}

export function speichereErfundenes(r: Rezept) {
  const erfunden = [r, ...hole().erfunden.filter((x) => x.id !== r.id)].slice(0, 60)
  setzeErfundene(erfunden)
  hole().setze({ erfunden })
}
/** Löscht ein erfundenes Gericht, auch aus Plan und Favoriten. */
export function loescheErfundenes(id: string) {
  const { erfunden, plan, favoriten, setze } = hole()
  setze({ erfunden: erfunden.filter((r) => r.id !== id), favoriten: favoriten.filter((x) => x !== id), plan: plan && { ...plan, essen: plan.essen.filter((e) => e.rezept !== id) } })
  setzeErfundene(erfunden.filter((r) => r.id !== id))
}

export const hauptmarkt = (p: Profil) => p.ketten[0] ?? OHNE_MARKT
export const wochenBudget = (p: Profil) => (p.zeitraum === 'monat' ? p.budget / 4 : p.budget)
/** Anfang der 7-Tage-Woche des Plans, in der ein Tag liegt */
export const wochenStart = (plan: Plan, tag: string) => plusTage(plan.start, Math.floor(tageZwischen(plan.start, tag) / 7) * 7)

export interface Woche { start: string; essen: Essen[]; korb: Warenkorb; budget: number; resteVorher: Record<string, number> }

/** Alle Wochen des Plans mit Einkauf; haltbare Reste wandern in die nächste Woche. */
export function rechneWochen(plan: Plan, profil: Profil, habIch: Record<string, boolean>, kette = hauptmarkt(profil)): Woche[] {
  const jetzt = wochenStart(plan, heute())
  const letzte = plan.essen.reduce((m, e) => (e.datum > m ? e.datum : m), jetzt)
  const anzahl = Math.max(tageZwischen(plan.start, jetzt) / 7 + 2, Math.floor(tageZwischen(plan.start, letzte) / 7) + 1)
  const wochen: Woche[] = []
  let reste: Record<string, number> = {}
  for (let i = 0; i < anzahl; i++) {
    const start = plusTage(plan.start, i * 7), ende = plusTage(start, 7)
    const essen = plan.essen.filter((e) => e.datum >= start && e.datum < ende).sort(essenFolge)
    const vorrat = new Set(profil.vorrat)
    for (const k in habIch) if (habIch[k] && k.startsWith(start + ':')) vorrat.add(k.slice(start.length + 1))
    const korb = warenkorb(essen.map((e) => e.rezept), { portionen: portionen(profil), kette, vorrat, reste })
    wochen.push({ start, essen, korb, budget: plan.budgetProWoche, resteVorher: reste })
    reste = korb.reste
  }
  return wochen
}

export function useWochen(): Woche[] {
  const plan = useSpeicher((s) => s.plan), profil = useSpeicher((s) => s.profil), habIch = useSpeicher((s) => s.habIch)
  return useMemo(() => (plan ? rechneWochen(plan, profil, habIch) : []), [plan, profil, habIch])
}

const neueSaat = () => Math.floor(Math.random() * 2 ** 31)

/** Neuer Plan ab heute, für eine Woche oder vier. */
export function entwerfePlan(profil: Profil, favoriten: string[], zuletzt: string[] = []): Plan | null {
  const start = heute(), proWoche = wochenBudget(profil)
  const plan: Plan = { start, essen: [], budgetProWoche: proWoche }
  const meiden = new Set(zuletzt)
  let reste: Record<string, number> = {}, gespart = 0
  for (let i = 0; i < (profil.zeitraum === 'monat' ? 4 : 1); i++) {
    const e = planeWoche({
      profil, kette: hauptmarkt(profil), plaetze: nochOffen(kochplaetze(plusTage(start, i * 7), profil)), budget: proWoche + Math.min(gespart, proWoche * 0.25),
      saat: neueSaat(), favoriten: new Set(favoriten), meiden, reste,
    })
    if (!e) return null
    plan.essen.push(...e.essen)
    e.essen.forEach((x) => meiden.add(x.rezept))
    reste = e.reste
    gespart += proWoche - e.summe
  }
  return plan
}

const aendere = (f: (essen: Essen[]) => Essen[]) => {
  const { plan, setze } = hole()
  if (plan) setze({ plan: { ...plan, essen: f(plan.essen).sort(essenFolge) } })
}
export const setzeEssen = (p: Platz, rezept: string) => aendere((e) => [...e.filter((x) => platzVon(x) !== p), { datum: tagVon(p), mahl: mahlVon(p), rezept }])
export const entferneEssen = (p: Platz) => aendere((e) => e.filter((x) => platzVon(x) !== p))
export const setzeGekocht = (p: Platz, gekocht: boolean) => aendere((e) => e.map((x) => (platzVon(x) === p ? { ...x, gekocht } : x)))
/** Gericht verschieben; liegt auf dem Zielplatz schon eins, tauschen beide. */
export const verschiebe = (von: Platz, nach: Platz) => {
  const auf = (x: Essen, p: Platz): Essen => ({ ...x, datum: tagVon(p), mahl: mahlVon(p) })
  aendere((e) => e.map((x) => (platzVon(x) === von ? auf(x, nach) : platzVon(x) === nach ? auf(x, von) : x)))
}

/** Plant die offenen Mahlzeiten einer Woche neu. Gekochtes, Vergangenes und `behalten` bleibt stehen. */
export function planeNeu(start: string, behalten: (e: Essen) => boolean = () => false): boolean {
  const { plan, profil, favoriten, habIch, setze } = hole()
  if (!plan) return false
  const wochen = rechneWochen(plan, profil, habIch), woche = wochen.find((w) => w.start === start)
  const bleibt = (woche?.essen ?? []).filter((e) => e.gekocht || e.datum < heute() || behalten(e))
  const ersetzt = (woche?.essen ?? []).filter((e) => !bleibt.includes(e))
  const geplant = new Set(ersetzt.map(platzVon))
  const plaetze = [...new Set([...nochOffen(kochplaetze(start, profil)).filter((p) => !ersetzt.length || geplant.has(p)), ...geplant])]
    .filter((p) => tagVon(p) >= heute() && !bleibt.some((e) => platzVon(e) === p)).sort(platzFolge)
  const ergebnis = planeWoche({
    profil, kette: hauptmarkt(profil), plaetze, budget: wochenBudget(profil), saat: neueSaat(), favoriten: new Set(favoriten),
    meiden: new Set(plan.essen.map((e) => e.rezept)), fest: bleibt.map((e) => e.rezept), reste: woche?.resteVorher,
  })
  if (!ergebnis) return false
  const ende = plusTage(start, 7)
  const essen = [...plan.essen.filter((e) => e.datum < start || e.datum >= ende), ...bleibt, ...ergebnis.essen].sort(essenFolge)
  setze({ plan: { ...plan, budgetProWoche: wochenBudget(profil), essen } })
  return true
}

/** Geplante Gerichte, die wegen geänderter Allergien, Ernährung oder Abneigungen nicht mehr passen */
export const unpassend = (e: Essen, p: Profil) =>
  e.datum >= heute() && !e.gekocht && hindernisse(REZEPT[e.rezept], { ...p, zeit: 0 }).length > 0

export const schalteFavorit = (id: string) => {
  const { favoriten, setze } = hole()
  setze({ favoriten: favoriten.includes(id) ? favoriten.filter((x) => x !== id) : [id, ...favoriten] })
}
export const schalteHaken = (k: string) => { const { haken, setze } = hole(); setze({ haken: { ...haken, [k]: !haken[k] } }) }
export const setzeHabIch = (k: string, an: boolean) => { const { habIch, setze } = hole(); setze({ habIch: { ...habIch, [k]: an } }) }
export const allesLoeschen = () => hole().setze({ profil: LEERES_PROFIL, schritt: 0, fertig: false, plan: null, haken: {}, habIch: {}, eigene: [], favoriten: [], erfunden: [], altePlanung: false, wischTipp: true })
