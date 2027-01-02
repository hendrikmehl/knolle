import { create } from 'zustand'
import type { Platz } from './typen'

export type Reiter = 'plan' | 'einkauf' | 'rezepte' | 'profil'
export interface Menuepunkt {
  text: string
  icon: string
  rot?: boolean
  tu: () => void
  /** öffnet statt des Menüs eine andere Seite */
  wechsel?: boolean
  /** so viele Seiten schließen (1 = nur das Menü) */
  tief?: number
}
export type Seite =
  | { art: 'rezept'; id: string; platz?: Platz }
  | { art: 'kochen'; id: string; platz?: Platz; portionen: number }
  | { art: 'frage'; id: string }
  | { art: 'quellen' }
  | { art: 'erfinden'; platz?: Platz; vorlage?: string; wunsch?: string }
  | { art: 'tauschen'; platz: Platz }
  | { art: 'verschieben'; platz: Platz }
  | { art: 'einplanen'; id: string }
  | { art: 'posten'; id: string; start: string }
  | { art: 'artikel' }
  | { art: 'menue'; titel: string; hinweis?: string; punkte: Menuepunkt[] }
  | { art: 'text'; titel: string; text: string }

interface Weg {
  reiter: Reiter
  stapel: Seite[]
  meldung: { text: string; zurueck?: () => void; knopf?: string; nr: number } | null
}
export const useWeg = create<Weg>()(() => ({ reiter: 'plan', stapel: [], meldung: null }))

// Die Zurück-Taste des Browsers bzw. von Android schließt die oberste Seite.
const merke = (tiefe: number, neu: boolean) => { try { history[neu ? 'pushState' : 'replaceState']({ knolle: tiefe }, '') } catch { /* eingebettet ohne Verlauf */ } }
if (typeof window !== 'undefined') {
  merke(0, false)
  window.addEventListener('popstate', (e) => {
    const tiefe = (e.state as { knolle?: number } | null)?.knolle ?? 0
    useWeg.setState((s) => (s.stapel.length > tiefe ? { stapel: s.stapel.slice(0, tiefe) } : s))
  })
}

export function gehe(seite: Seite) {
  const stapel = [...useWeg.getState().stapel, seite]
  useWeg.setState({ stapel, meldung: null })
  merke(stapel.length, true)
}
export function zurueck(anzahl = 1) {
  const ziel = Math.max(0, useWeg.getState().stapel.length - anzahl)
  const direkt = () => useWeg.setState((s) => (s.stapel.length > ziel ? { stapel: s.stapel.slice(0, ziel) } : s))
  try { history.go(-anzahl); setTimeout(direkt, 120) } catch { direkt() }
}
/** oberste Seite durch eine andere ersetzen (z. B. Menü → Tauschen) */
export const ersetze = (seite: Seite) => useWeg.setState((s) => ({ stapel: [...s.stapel.slice(0, -1), seite] }))
export function zeigeReiter(reiter: Reiter) {
  const n = useWeg.getState().stapel.length
  if (n) zurueck(n)
  useWeg.setState({ reiter, meldung: null })
}

let nr = 0
export function melde(text: string, rueckgaengig?: () => void, knopf = 'Rückgängig') {
  const n = ++nr
  useWeg.setState({ meldung: { text, zurueck: rueckgaengig, knopf, nr: n } })
  setTimeout(() => useWeg.setState((s) => (s.meldung?.nr === n ? { meldung: null } : s)), rueckgaengig ? 5000 : 2600)
}
