import { ART_NAME } from './daten'
import type { Rezept } from './typen'

// Wonach einem ist, in Alltagswörtern: quer zu den Kategorien (ARTEN), die versprechen, wie ein Gericht gekocht wird.
const von = (...g: string[]) => (r: Rezept) => !!r.grund && g.includes(r.grund)
const heisst = (muster: RegExp) => (r: Rezept) => muster.test(r.titel)
const oder = (...f: ((r: Rezept) => boolean)[]) => (r: Rezept) => f.some((x) => x(r))

/** id, Name, Icon, Beispiele, Erkennung */
export const SORTEN: [string, string, string, string, (r: Rezept) => boolean][] = [
  ['s-nudeln', 'Nudelgerichte', 'pasta', 'Bolognese, Carbonara, Nudelauflauf', (r) => r.saettigung === 'nudeln'],
  ['s-auflauf', 'Aufläufe & Überbackenes', 'cheese', 'Lasagne, Gratin, Enchiladas', oder(von('nudelauflauf', 'lasagne', 'gnocchiauflauf', 'kartoffelauflauf', 'reisauflauf', 'wrapauflauf', 'quiche'), heisst(/auflauf|gratin|lasagne|überbacken|quiche|cannelloni|parmigiana|moussaka/i))],
  ['s-kartoffeln', 'Kartoffelgerichte', 'potato', 'Ofenkartoffel, Kartoffelpfanne, Püree', (r) => r.saettigung === 'kartoffel'],
  ['s-reis', 'Reis & Curry', 'rice', 'Curry, Risotto, gebratener Reis', oder((r) => r.saettigung === 'reis', von('curry'), heisst(/curry|risotto/i))],
  ['s-suppe', 'Suppen & Eintöpfe', 'topf', 'Linseneintopf, Kürbissuppe, Chili', oder(von('eintopf', 'cremesuppe', 'chili', 'gulasch'), heisst(/suppe|eintopf|chili |gulasch|soljanka|minestrone/i))],
  ['s-hand', 'Burger, Wraps & Co.', 'burgerbun', 'Burger, Wraps, Flammkuchen', oder(von('wraps', 'fladenbrot', 'burger', 'flammkuchen', 'wrapauflauf'), heisst(/burger|wrap|taco|burrito|quesadilla|fladenbrot|gyros|döner|flammkuchen|sandwich|hot dog/i))],
  ['s-fleisch', 'Viel mit Fleisch', 'meat', 'Schnitzel, Frikadellen, Braten', (r) => ['gefluegel', 'rind', 'schwein', 'lamm'].includes(r.eiweissart)],
  ['s-fisch', 'Viel mit Fisch', 'fish', 'Lachs, Fischstäbchen, Garnelen', (r) => r.eiweissart === 'fisch'],
]
/** Nur zum Filtern unter Rezepte, nicht als Vorliebe wählbar */
export const NUR_FILTER = ['s-fleisch', 's-fisch']
export const SORTE_NAME = Object.fromEntries(SORTEN.map((s) => [s[0], s[1]]))
const ERKENNE = Object.fromEntries(SORTEN.map((s) => [s[0], s[4]]))

/** Kategorie oder Sorte? Alles andere in `kuechen` sind Länderküchen. */
export const istArt = (id: string) => id in ART_NAME || id in ERKENNE
export const artName = (id: string) => ART_NAME[id] ?? SORTE_NAME[id]
/** Gehört das Gericht zu dieser Kategorie oder Sorte? */
export const gehoertZu = (r: Rezept, id: string) => (id in ERKENNE ? ERKENNE[id](r) : r.arten.includes(id))
/** Sorten, die zur Ernährung passen */
export const sortenFuer = (diaet: string) => SORTEN.filter(([id]) => (id === 's-fleisch' ? diaet === 'alles' : id === 's-fisch' ? ['alles', 'pescetarisch'].includes(diaet) : id === 's-auflauf' ? diaet !== 'vegan' : true)) // ohne Käse und Ei gibt es keine Aufläufe
