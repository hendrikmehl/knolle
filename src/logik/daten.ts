import katalogJson from '../daten/katalog.json'
import rezepteJson from '../daten/rezepte.json'
import { ausId, ladeBaukasten } from './sammlung'
import type { Abteilung, Produkt, Profil, Rezept } from './typen'

export const KATALOG = katalogJson as unknown as Record<string, Produkt>
/** feste Sammlung: einzeln geschriebene Gerichte und die aus dem Baukasten, zusammen 10.000 */
const SAMMLUNG = [...(rezepteJson as unknown as Rezept[]), ...ladeBaukasten(KATALOG)]
/** Sammlung und selbst erfundene Gerichte. Beides wird nur über setzeErfundene geändert. */
export const REZEPTE: Rezept[] = [...SAMMLUNG]
export const REZEPT: Record<string, Rezept> = Object.fromEntries(SAMMLUNG.map((r) => [r.id, r]))
export function setzeErfundene(rs: Rezept[]) {
  for (const r of REZEPTE.splice(SAMMLUNG.length)) delete REZEPT[r.id]
  for (const r of rs) { REZEPTE.push(r); REZEPT[r.id] = r }
}
/** Holt ein Gericht aus dem Baukasten zurück, das in einem gespeicherten Plan steht, aber nicht mehr zur Sammlung gehört */
export function holeZurueck(id: string): boolean {
  const r = REZEPT[id] ?? ausId(id, KATALOG)
  if (r) REZEPT[id] = r
  return !!r
}
/** Dasselbe Gericht in anderen Versionen, z. B. mit Tofu statt Hähnchen */
export const verwandte = (r: Rezept) => REZEPTE.filter((x) => x.familie === r.familie && x.id !== r.id)

export const ABTEILUNGEN: [Abteilung, string][] = [
  ['obst', 'Obst & Gemüse'],
  ['brot', 'Brot & Backwaren'],
  ['fleisch', 'Fleisch & Wurst'],
  ['fisch', 'Fisch'],
  ['kuehl', 'Kühlregal & Eier'],
  ['trocken', 'Nudeln, Reis & Trockenes'],
  ['konserven', 'Konserven & Gläser'],
  ['tk', 'Tiefkühl'],
  ['backen', 'Backen'],
  ['gewuerze', 'Öl, Saucen & Gewürze'],
]

export const KUECHEN: { id: string; name: string; enthaelt: string[] }[] = [
  { id: 'deutsch', name: 'Deutsch', enthaelt: ['deutsch'] },
  { id: 'italienisch', name: 'Italienisch', enthaelt: ['italienisch'] },
  { id: 'asiatisch', name: 'Asiatisch', enthaelt: ['asiatisch'] },
  { id: 'mexikanisch', name: 'Mexikanisch', enthaelt: ['mexikanisch'] },
  { id: 'mediterran', name: 'Mediterran', enthaelt: ['mediterran', 'griechisch', 'spanisch', 'balkan'] },
  { id: 'indisch', name: 'Indisch', enthaelt: ['indisch'] },
  { id: 'orientalisch', name: 'Orientalisch', enthaelt: ['orientalisch'] },
  { id: 'franzoesisch', name: 'Französisch', enthaelt: ['franzoesisch'] },
  { id: 'amerikanisch', name: 'Amerikanisch', enthaelt: ['amerikanisch', 'britisch'] },
]

/** Kategorien quer zu den Küchen: id, Name, Icon, was sie verspricht. Der Build prüft das (pruefeArten, istEinfach). */
export const ARTEN: [string, string, string, string][] = [
  ['einfach', 'Einfach & simpel', 'sparkles', 'Höchstens 8 Zutaten, wenig Arbeit'],
  ['topf', 'Alles aus einem Topf', 'pan', 'Ein Topf, eine Pfanne oder ein Blech'],
  ['hausmannskost', 'Hausmannskost', 'potato', 'Was es bei Oma gab: Frikadellen, Gulasch, Aufläufe'],
  ['bowl', 'Bowls & Salate', 'salad', 'Plant Knolle nur ein, wenn du das hier auswählst'],
  ['vorkochen', 'Zum Vorkochen', 'calendar', 'Hält mindestens 3 Tage'],
]
export const ART_NAME = Object.fromEntries(ARTEN.map((a) => [a[0], a[1]]))

export const ALLERGENE: [string, string, string][] = [
  ['milch', 'Milch & Laktose', 'milk'],
  ['ei', 'Eier', 'egg'],
  ['gluten', 'Gluten (Weizen)', 'bread'],
  ['erdnuss', 'Erdnüsse', 'peanut'],
  ['nuesse', 'Nüsse', 'nut'],
  ['soja', 'Soja', 'soja'],
  ['sesam', 'Sesam', 'bagel'],
  ['fisch', 'Fisch', 'fish'],
  ['krebstiere', 'Krebstiere & Muscheln', 'shrimp'],
  ['sellerie', 'Sellerie', 'leafy'],
  ['senf', 'Senf', 'senf'],
]
export const ALLERGEN_NAME = Object.fromEntries(ALLERGENE.map(([id, n]) => [id, n]))

export const ABNEIGUNGEN: [string, string, string][] = [
  ['schwein', 'Schwein', 'pig'],
  ['rind', 'Rind', 'cow'],
  ['gefluegel', 'Geflügel', 'poultry'],
  ['fisch', 'Fisch', 'fish'],
  ['pilze', 'Pilze', 'mushroom'],
  ['oliven', 'Oliven', 'olive'],
  ['koriander', 'Koriander', 'herb'],
  ['zwiebel', 'Zwiebeln', 'onion'],
  ['tomate', 'Tomaten', 'tomato'],
  ['paprika', 'Paprika', 'bell'],
  ['aubergine', 'Aubergine', 'eggplant'],
  ['zucchini', 'Zucchini', 'zucchini'],
  ['feta', 'Feta', 'cheese'],
  ['kokos', 'Kokos', 'coconut'],
  ['tofu', 'Tofu', 'tofu'],
  ['huelsenfruechte', 'Bohnen & Linsen', 'beans'],
  ['ei', 'Eier', 'egg'],
  ['avocado', 'Avocado', 'avocado'],
  ['spinat', 'Spinat', 'leafy'],
  ['brokkoli', 'Brokkoli', 'broccoli'],
  ['blumenkohl', 'Blumenkohl', 'cauliflower'],
  ['kohl', 'Kohl', 'salad'],
  ['mais', 'Mais', 'corn'],
  ['knoblauch', 'Knoblauch', 'garlic'],
  ['blauschimmel', 'Schimmelkäse', 'cheese'],
  ['lamm', 'Lamm & Wild', 'meat'],
  ['alkohol', 'Wein im Essen', 'balsamico'],
]

export const DIAETEN: [Profil['diaet'], string, string][] = [
  ['alles', 'Alles', 'topf'],
  ['pescetarisch', 'Pescetarisch', 'fish'],
  ['vegetarisch', 'Vegetarisch', 'salad'],
  ['vegan', 'Vegan', 'seedling'],
]
export const ZIELE: [Profil['ziele'][number], string, string][] = [
  ['eiweiss', 'Viel Eiweiß', 'egg'],
  ['kohlenhydratarm', 'Weniger Kohlenhydrate', 'avocado'],
  ['kalorienarm', 'Weniger Kalorien', 'salad'],
  ['ballaststoffe', 'Viele Ballaststoffe', 'beans'],
  ['gemuese', 'Viel Gemüse', 'carrot'],
]
export const GERAETE: [Profil['geraete'][number], string, string][] = [
  ['herd', 'Herd', 'herd'],
  ['ofen', 'Backofen', 'ofen'],
  ['airfryer', 'Heißluftfritteuse', 'airfryer'],
  ['mixer', 'Pürierstab / Mixer', 'mixer'],
]
export const ZEITEN: [number, string, string][] = [
  [30, '30 Minuten oder weniger', 'uhr30'],
  [45, 'Bis 45 Minuten', 'uhr45'],
  [60, 'Bis 60 Minuten', 'uhr60'],
  [0, 'Zeit ist egal', 'uhrmehr'],
]
