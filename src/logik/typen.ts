export type Diaet = 'alles' | 'pescetarisch' | 'vegetarisch' | 'vegan'
export type Abteilung = 'obst' | 'brot' | 'fleisch' | 'fisch' | 'kuehl' | 'trocken' | 'konserven' | 'tk' | 'backen' | 'gewuerze'
export type Ziel = 'eiweiss' | 'kohlenhydratarm' | 'kalorienarm' | 'ballaststoffe' | 'gemuese'
export type Geraet = 'herd' | 'ofen' | 'airfryer' | 'mixer'

export interface Packung { menge: number; preis: number; text: string }

export interface Produkt {
  id: string
  name: string
  abteilung: Abteilung
  icon: string
  /** Einheit, in der Mengen und Packungen gerechnet werden (g, ml, stk, bund, scheibe, zehe) */
  basis: string
  /** je Basiseinheit */
  kcal: number
  packungen: Packung[]
  einheiten: Record<string, number>
  allergene: string[]
  abneigungen: string[]
  art: 'fleisch' | 'fisch' | 'tier' | 'pflanze'
  vorrat: 'basis' | 'oft' | null
  /** je Basiseinheit: Eiweiß, Kohlenhydrate, Ballaststoffe */
  naehr: [number, number, number]
  /** gibt es oft nur in größeren Supermärkten */
  selten?: boolean
  ersatz?: string
  /** Monate, in denen es das gibt; fehlt = immer */
  saison?: number[]
  /** Eigenmarke je Handelsgruppe, z. B. lidl → Milbona */
  marken?: Record<string, string>
}

export interface RezeptZutat { id: string; menge: number; einheit: string; hinweis?: string; basis: number; /** Komponente des Gerichts, z. B. „Salsa“ */ teil?: string }

export interface Rezept {
  id: string
  titel: string
  info: string
  zeit: number
  aktiv: number
  kueche: string
  /** Kategorien wie „einfach“ oder „vorkochen“, siehe ARTEN */
  arten: string[]
  /** deutlich scharf: steht im Titel oder in der info und wird Kindern nicht vorgeschlagen */
  scharf?: true
  kinder: boolean
  geraete: string[]
  anrichten: string
  wissen: string
  tipp: string
  reste: string
  airfryer?: string
  portionen: number
  zutaten: RezeptZutat[]
  schritte: string[]
  kcal: number
  eiweiss: number
  kohlenhydrate: number
  ballaststoffe: number
  fett: number
  /** Gramm Gemüse und Obst je Portion */
  gemuese: number
  saettigung: string
  eiweissart: string
  frische: number
  diaet: Diaet
  allergene: string[]
  abneigungen: string[]
  /** Bildchen auf dem Teller */
  teller: string[]
  /** id des Grundgerichts; Varianten desselben Gerichts teilen sie */
  familie: string
  /** wie ausgefallen, 1 (Nudeln mit Tomatensauce) bis 5, siehe skala.mjs */
  ausgefallen: number
  /** 2 = Gericht mit Namen, das jeder kennt, 1 = normale Alltagsküche, 0 = eigene Kombination */
  bekannt: 0 | 1 | 2
  /** grober Warenwert je Portion, nur zum Vorsortieren */
  preis: number
  /** Bohnen, Linsen oder Kichererbsen sind dabei */
  huelsen: boolean
  /** Grundrezept im Baukasten; fehlt bei einzeln geschriebenen Gerichten */
  grund?: string
  /** Monate, in denen alle Zutaten Saison haben; fehlt = immer */
  saison?: number[]
  /** Zutaten (Index) je Schritt */
  je?: number[][]
  /** von Claude für dich erfunden */
  erfunden?: boolean
}

export interface Profil {
  plz: string
  ort: string
  lat: number
  lon: number
  /** ausgewählte Ketten; die erste ist der Hauptmarkt, leer = Durchschnittspreise */
  ketten: string[]
  erwachsene: number
  kinder: number
  kindgerecht: boolean
  /** Wochentage mit Abendessen, 0 = Montag … 6 = Sonntag; leer = kein Abendessen planen */
  tage: number[]
  /** Wochentage mit Mittagessen; leer = kein Mittagessen planen */
  mittag: number[]
  diaet: Diaet
  ziele: Ziel[]
  allergene: string[]
  abneigungen: string[]
  /** maximale Kochzeit in Minuten, 0 = egal */
  zeit: number
  geraete: Geraet[]
  /** Vorlieben: Küchen und Kategorien (ids aus KUECHEN und ARTEN) */
  kuechen: string[]
  /** Schieberegler 1 (ganz klassisch) bis 5 (ausgefallen), Mitte = 3 */
  ausgefallen: number
  vorrat: string[]
  budget: number
  zeitraum: 'woche' | 'monat'
  guenstig: boolean
}

export type Mahl = 'mittag' | 'abend'
/** ein Tag samt Mahlzeit, siehe mahl.ts */
export type Platz = `${string}/${Mahl}`
export interface Essen { datum: string; mahl: Mahl; rezept: string; gekocht?: boolean }

export interface Plan {
  /** erster Tag des Plans; Wochen zählen ab hier in 7-Tage-Schritten */
  start: string
  essen: Essen[]
  budgetProWoche: number
}

export interface Posten {
  id: string
  /** benötigte Menge in Basiseinheit */
  bedarf: number
  /** aus einer früheren Woche übrig */
  rest: number
  kauf: { packung: Packung; anzahl: number }[]
  preis: number
  rezepte: string[]
}

export interface Warenkorb {
  posten: Posten[]
  summe: number
  /** wird gebraucht, ist aber laut Vorrat oder Haken zu Hause */
  vorhanden: Posten[]
  /** haltbare Reste nach dieser Woche */
  reste: Record<string, number>
}
