import { useEffect, useState } from 'react'
import { VORLAGEN } from './baukasten/index.mjs'
import { KATALOG, REZEPTE } from './daten'
import type { Produkt, Rezept } from './typen'

// Suche nach Gerichten und Zutaten. Welche Zutaten ein Gericht aus dem Baukasten hat, steht in einer eigenen Datei, die erst hier geladen wird.

/** Gesucht wird nach einem bestimmten Produkt oder nach einem Wort wie „Käse“ oder „Auflauf“. */
export type Begriff = { id: string } | { wort: string }
/** kurzer Name. Gibt es mehrere Sorten davon, bleibt der Zusatz stehen: „Hähnchen, ganz“ */
const kurz = (k: Produkt) => k.name.split(/[,(]/)[0].trim()
const namen = new Map<string, string>()
export function produktName(k: Produkt) {
  let n = namen.get(k.id)
  if (!n) { n = kurz(k); if (n !== k.name && produkteZu(woerter(n).at(-1)!).length > 1) n = k.name; namen.set(k.id, n) }
  return n
}
export const begriffName = (b: Begriff) => ('id' in b ? produktName(KATALOG[b.id]) : b.wort[0].toUpperCase() + b.wort.slice(1))
export const gleich = (a: Begriff, b: Begriff) => JSON.stringify(a) === JSON.stringify(b)

// Jede Zutat ist ein Zeichen, jedes Gericht eine Zeichenkette. So sind 10.000 Gerichte in Millisekunden durchsucht.
const ZEICHEN = Object.fromEntries(Object.keys(KATALOG).map((id, i) => [id, String.fromCharCode(0x100 + i)]))
const zutaten = new Map<string, string>()
let gebaut = false, laedt: Promise<void> | null = null
export const ladeZutaten = () => (laedt ??= import('../daten/zutaten.json').then((m) => {
  const liste = (m.default as string).split(' ')
  let i = 0
  for (const r of REZEPTE) if (r.grund) zutaten.set(r.id, liste[i++])
  gebaut = true
}).catch((e) => { laedt = null; throw e }))
/** true, sobald die Zutaten aller Gerichte da sind */
export function useZutaten() {
  const [da, setDa] = useState(gebaut)
  useEffect(() => { let weg = false; if (!gebaut) ladeZutaten().then(() => !weg && setDa(true)).catch(() => {}); return () => { weg = true } }, [])
  return da
}
const zutatenVon = (r: Rezept) => {
  let z = zutaten.get(r.id)
  if (z === undefined && !r.grund) { z = r.zutaten.map((x) => ZEICHEN[x.id]).join(''); zutaten.set(r.id, z) }
  return z ?? ''
}

// ---------------------------------------------------------------- Wörter
/** ohne Umlaute, damit „Kaese“, „Käse“ und „Kase“ dasselbe sind */
const schlicht = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/([aou])e/g, '$1')
const stamm = (w: string) => (w.length > 4 ? w.replace(/(en|er|es|e|n|s)$/, '') : w)
const woerter = (s: string) => schlicht(s).split(/[^a-z]+/).filter(Boolean)
/** „Reis“ steckt in „Basmatireis“ und „Reisnudeln“, aber nicht in „Preiselbeeren“: Das Wort muss am Anfang oder am Ende stehen. */
const steckt = (ws: string[], s: string) => ws.some((w) => (s.length < 3 ? w === s : w.startsWith(s) || stamm(w).endsWith(s) || w.endsWith(s)))
const FUELLWORT = ['mit', 'und', 'oder', 'aus', 'in', 'im', 'auf', 'an', 'zu', 'vom', 'von', 'der', 'die', 'das', 'ein', 'eine']

// Wie Leute Zutaten sonst nennen
const ANDERS: Record<string, string> = { porree: 'lauch', karott: 'mohr', rub: 'mohr', gelbrub: 'mohr', rahm: 'sahn', huhn: 'hahnch', huhnch: 'hahnch', hendl: 'hahnch', erdapf: 'kartoffel', paradeis: 'tomat', kukuruz: 'mais', schupfnudl: 'schupfnudel', lauchzwiebel: 'fruhlingszwiebel', hokkaido: 'kurbis', krabb: 'garnel', shrimp: 'garnel', eier: 'ei', sellerieknoll: 'knollenselleri', peperoni: 'chili', ruccola: 'rucola', blattspinat: 'spinat', eierschwammerl: 'pfifferling', fladenbrot: 'pita', krauter: 'petersili', parmesan: 'hartkas', pecorino: 'hartkas', grana: 'hartkas' }
const KAESE = ['mozzarella', 'feta', 'hartkaese', 'halloumi', 'blauschimmel', 'camembert', 'burrata', 'ziegenkaese', 'reibekaese', 'bergkaese', 'raclette', 'frischkaese', 'gouda']
const GRUPPE: Record<string, (k: Produkt) => boolean> = {
  kase: (k) => KAESE.includes(k.id), fleisch: (k) => k.art === 'fleisch', fisch: (k) => k.art === 'fisch' && !['bruehe', 'fischsauce'].includes(k.id),
  nudel: (k) => ['spaghetti', 'penne', 'fusilli', 'farfalle', 'rigatoni', 'bandnudel', 'lasagneplatte', 'vollkornspaghetti', 'vollkornpenne', 'cannelloni'].includes(k.id),
  pilz: (k) => k.abneigungen.includes('pilze'), kohl: (k) => k.abneigungen.includes('kohl'), nuss: (k) => k.allergene.includes('nuesse') || k.id.startsWith('erdnuss'), bohn: (k) => /bohne/i.test(k.name), wein: (k) => ['rotwein', 'weisswein'].includes(k.id),
}
GRUPPE.pasta = GRUPPE.nudel
GRUPPE.krauter = (k) => ['petersilie', 'schnittlauch', 'basilikum', 'koriander', 'dill', 'minze', 'kraeuter-tk'].includes(k.id)
GRUPPE.ol = (k) => /oel$/.test(k.id)
GRUPPE.hahnch = (k) => /^haehnchen/.test(k.id)
GRUPPE.lins = (k) => /linsen/.test(k.id) && !/nudel/.test(k.id)
// Was nur so klingt: Wer noch Lauch hat, sucht keinen Knoblauch
const NICHT: Record<string, string[]> = {
  kase: ['leberkaese'], lauch: ['knoblauch', 'schnittlauch', 'baerlauch'], erbs: ['kichererbse'], kartoffel: ['suesskartoffel', 'knoedel'], reis: ['reisnudel', 'reisessig'], tomat: ['tomatenmark', 'salsa', 'ketchup'],
  kurbi: ['kuerbiskern'], kohl: ['kohlrabi'], fisch: ['fischsauce', 'currypaste'], nuss: ['pesto', 'muskat'], lach: ['seelachs', 'lammlachs'], bohn: ['sprossen'], mehl: ['kartoffel-mehlig', 'paniermehl'],
  salat: ['gurke'], wein: ['trauben'], gemus: ['bruehe', 'maultasche'], chili: ['gochujang'], knodel: ['knoedelbrot'], brot: ['knoedelbrot'], spinat: ['tortellini'], lins: ['linsennudel'], nudel: ['schupfnudel'], kraut: ['kraeuterseitling'], paprika: ['paprikapulver', 'raeucherpaprika'], milch: ['kokosmilch'], ol: ['getr-tomaten', 'sardellen'],
}

const PRODUKTWORTE = Object.values(KATALOG).map((k): [Produkt, string[]] => [k, [...woerter(k.name), ...woerter(k.id)]])
const sperre = (s: string) => new Set((NICHT[s] ?? []).flatMap((id) => [...woerter(KATALOG[id]?.name ?? ''), ...woerter(id)]).map(stamm).filter((w) => w !== s))
/** alle Produkte, die jemand mit einem Wort meinen kann */
function produkteZu(wort: string): Produkt[] {
  const s = stamm(ANDERS[wort] ?? ANDERS[stamm(wort)] ?? wort), g = GRUPPE[s] ?? GRUPPE[wort]
  return PRODUKTWORTE.filter(([k, ws]) => (steckt(ws, s) || g?.(k)) && !NICHT[s]?.includes(k.id)).map(([k]) => k)
}

const titelworte = new Map<string, string[]>()
const titelVon = (r: Rezept) => {
  let t = titelworte.get(r.id)
  if (!t) titelworte.set(r.id, (t = [...woerter(r.titel), r.kueche, ...(r.grund ? woerter(VORLAGEN[r.grund].name) : [])]))
  return t
}
const infoworte = new Map<string, string[]>()
const infoVon = (r: Rezept) => {
  let t = infoworte.get(r.id)
  if (!t) infoworte.set(r.id, (t = r.grund ? [] : woerter(r.info)))
  return t
}

const suchworte = (text: string) => woerter(text).filter((w) => !FUELLWORT.includes(w))
const genau = (text: string) => { const t = schlicht(text.trim()), x = Object.values(KATALOG).filter((k) => schlicht(produktName(k)) === t); return x.length === 1 ? x[0] : undefined }
/** Text, der noch im Suchfeld steht, in einzelne Begriffe zerlegen. „Raclette-Käse“ bleibt zusammen. */
export function begriffeAus(text: string): Begriff[] {
  const k = genau(text)
  if (k) return [{ id: k.id }]
  const ws = (text.normalize('NFC').match(/\p{L}+/gu) ?? []).filter((w) => !FUELLWORT.includes(schlicht(w)))
  // Ein angefangenes Wort wie „Ka“ soll die Treffer nicht kurz verschwinden lassen
  const letztes = schlicht(ws.at(-1) ?? '')
  return (ws.length > 1 && letztes.length < 3 && !PRODUKTWORTE.some(([, x]) => x.includes(letztes)) ? ws.slice(0, -1) : ws).map((wort) => ({ wort }))
}

/** Prüft ein Gericht gegen alle Begriffe: wie viele es trifft, und wie viele davon schon im Titel stehen (dann spielen sie die Hauptrolle) */
export function sucher(begriffe: Begriff[]) {
  const einer = (wort: string | null, ids: string[], s: string) => {
    const nicht = sperre(s), steht = (ws: string[]) => steckt(nicht.size ? ws.filter((w) => !nicht.has(stamm(w))) : ws, s)
    const muster = ids.length ? new RegExp(`[${ids.map((i) => ZEICHEN[i]).join('')}]`) : null
    // Die Beschreibung zählt nur bei Wörtern, die keine Zutat sind. Sonst träfe „statt Kartoffeln“ auch.
    return (r: Rezept) => { const titel = steht(titelVon(r)); return { da: (titel && !!wort) || !!muster?.test(zutatenVon(r)) || (!muster && !!wort && steht(infoVon(r))), titel } }
  }
  const pruefer = begriffe.map((b) => {
    if ('id' in b) return einer(null, [b.id], stamm(woerter(produktName(KATALOG[b.id]))[0]))
    // Ein Begriff aus mehreren Wörtern trifft nur, wenn jedes Wort vorkommt
    const teile = suchworte(b.wort).map((wort) => einer(wort, produkteZu(wort).map((k) => k.id), stamm(wort)))
    return (r: Rezept) => { const x = teile.map((t) => t(r)); return { da: x.length > 0 && x.every((y) => y.da), titel: x.length > 0 && x.every((y) => y.titel) } }
  })
  return (r: Rezept) => {
    let da = 0, titel = 0
    const fehlt: number[] = []
    pruefer.forEach((p, i) => { const x = p(r); if (x.da) { da++; if (x.titel) titel++ } else fehlt.push(i) })
    return { da, titel, fehlt }
  }
}

/** Zutaten, die zum getippten Anfang passen. Was nur in der Mitte passt, steht hinten. */
export function vorschlaege(text: string, schon: Begriff[], zahl = 6): Produkt[] {
  const ws = suchworte(text), w = ws.at(-1) ?? '', treffer = genau(text)
  if (treffer) return schon.some((b) => 'id' in b && b.id === treffer.id) ? [] : [treffer]
  if (w.length < 2) return []
  const gewaehlt = new Set(schon.map((b) => ('id' in b ? b.id : ''))), ganz = schlicht(text.trim()), s = stamm(ANDERS[w] ?? ANDERS[stamm(w)] ?? w)
  const rang = (k: Produkt) => { const n = schlicht(k.name); return n.startsWith(ganz) ? 0 : woerter(k.name).some((x) => x.startsWith(w)) ? 1 : 2 }
  const g = GRUPPE[s] ?? GRUPPE[w]
  return PRODUKTWORTE.filter(([k, x]) => !gewaehlt.has(k.id) && !NICHT[s]?.includes(k.id) && (x.some((y) => y.startsWith(w)) || steckt(x, s) || g?.(k))).map(([k]) => k)
    .sort((a, b) => rang(a) - rang(b) || Number(a.vorrat === 'basis') - Number(b.vorrat === 'basis') || a.name.length - b.name.length).slice(0, zahl)
}
/** Was jemand mit Komma oder Enter abschließt, wird zur Zutat, wenn es genau eine trifft, sonst zu einem Suchwort. */
export function alsBegriff(text: string): Begriff | null {
  const t = text.trim()
  if (!t) return null
  const k = genau(t), ws = suchworte(t)
  if (k) return { id: k.id }
  if (!ws.length) return null
  const moeglich = ws.length === 1 ? produkteZu(ws[0]) : PRODUKTWORTE.filter(([, n]) => ws.every((w) => steckt(n, stamm(w)))).map(([x]) => x)
  return moeglich.length === 1 ? { id: moeglich[0].id } : { wort: t }
}
