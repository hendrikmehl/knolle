// npm run daten  ->  prüft Katalog und Rezepte, setzt den Baukasten zusammen und schreibt src/daten/*.json
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { leseKatalog, leseMarken, leseRezepte, leseZusatz, pruefeRezept, WURZEL } from './lesen.mjs'
import { baue, reihenfolge, VORLAGEN } from '../src/logik/baukasten/index.mjs'

/** So viele Gerichte soll die App insgesamt haben */
const ZIEL = 10000

const katalog = leseZusatz(leseMarken(leseKatalog()))
const { rezepte, fehler, hinweise } = leseRezepte(katalog)
const lies = (p) => JSON.parse(readFileSync(join(WURZEL, p), 'utf8'))
const icons = lies('daten/icons.json')
for (const k of Object.values(katalog)) if (!(k.icon in icons.icons)) fehler.push(`${k.id}: Icon ${k.icon} fehlt`)

// ---------------------------------------------------------------- Baukasten
// Nur was dieselbe Prüfung besteht wie ein geschriebenes Rezept, kommt infrage. Zu lange Titel oder ein zu mageres Gericht fallen still heraus, alles andere ist ein Fehler im Grundrezept.
const AUSSORTIERT = /^(nur \d+ g|\d+ kcal|Titel zu lang)/
const titel = new Set(rezepte.map((r) => r.titel)), gut = {}
for (const v in VORLAGEN) {
  gut[v] = []
  for (const id of reihenfolge(v)) {
    if (gut[v].length >= VORLAGEN[v].max * 2) break
    const r = baue(id, katalog), f = []
    pruefeRezept(r, r.arten, katalog, (t) => f.push(t), hinweise)
    for (const t of f) if (!AUSSORTIERT.test(t)) fehler.push(`${id}: ${t}`)
    if (!f.length && !titel.has(r.titel)) { titel.add(r.titel); gut[v].push(r) }
  }
}
// Jedes Grundrezept bekommt Plätze nach seinem Gewicht, bis das Ziel genau erreicht ist
const offen = ZIEL - rezepte.length, anzahl = (f) => Object.fromEntries(Object.keys(gut).map((v) => [v, Math.min(gut[v].length, Math.round(VORLAGEN[v].max * f))])), summe = (a) => Object.values(a).reduce((s, n) => s + n, 0)
let von = 0, bis = 2
for (let i = 0; i < 40; i++) { const m = (von + bis) / 2; if (summe(anzahl(m)) < offen) von = m; else bis = m }
const plaetze = anzahl(bis)
for (const v of Object.keys(plaetze).sort((a, b) => plaetze[b] - plaetze[a])) { const zuviel = summe(plaetze) - offen; if (zuviel <= 0) break; plaetze[v] -= Math.min(1, zuviel) }
if (summe(plaetze) !== offen) fehler.push(`Baukasten: ${summe(plaetze)} statt ${offen} Gerichte`)
const gebaut = Object.keys(gut).flatMap((v) => gut[v].slice(0, plaetze[v]))

for (const h of new Set(hinweise)) console.warn('Hinweis ', h)
for (const f of fehler) console.error('FEHLER  ', f)
if (fehler.length) { console.error(`\n${fehler.length} Fehler. Es wurde nichts geschrieben.`); process.exit(1) }

// Der Index: je Feld eine Spalte. Zahlen stehen direkt darin, alles andere als Nummer in einer Liste vorkommender Werte.
const ZAHLEN = ['zeit', 'aktiv', 'kcal', 'eiweiss', 'kohlenhydrate', 'ballaststoffe', 'fett', 'gemuese', 'frische', 'ausgefallen', 'bekannt', 'preis']
const WERTE = ['kueche', 'arten', 'geraete', 'saettigung', 'eiweissart', 'diaet', 'allergene', 'abneigungen', 'teller', 'saison', 'kinder', 'huelsen', 'airfryer']
const index = { id: gebaut.map((r) => r.id), titel: gebaut.map((r) => r.titel), zahlen: {}, werte: {} }
for (const f of ZAHLEN) index.zahlen[f] = gebaut.map((r) => r[f])
for (const f of WERTE) {
  const liste = new Map(), spalte = gebaut.map((r) => { const s = JSON.stringify(f === 'airfryer' ? !!r[f] : r[f] ?? null); if (!liste.has(s)) liste.set(s, liste.size); return liste.get(s) })
  index.werte[f] = { liste: [...liste.keys()].map((s) => JSON.parse(s)), spalte }
}

mkdirSync(join(WURZEL, 'src/daten'), { recursive: true })
const schreibe = (name, inhalt) => writeFileSync(join(WURZEL, `src/daten/${name}.json`), JSON.stringify(inhalt))
schreibe('katalog', katalog); schreibe('rezepte', rezepte); schreibe('baukasten', index); schreibe('icons', icons)
// Zutaten je Gericht aus dem Baukasten für die Suche, in der Reihenfolge des Index: ein Zeichen je Produkt (siehe src/logik/suche.ts)
const zeichen = Object.fromEntries(Object.keys(katalog).map((id, i) => [id, String.fromCharCode(0x100 + i)]))
schreibe('zutaten', gebaut.map((r) => [...new Set(r.zutaten.map((z) => zeichen[z.id]))].sort().join('')).join(' '))
const alle = [...rezepte, ...gebaut], z = (f) => alle.filter(f).length
console.log(`${Object.keys(katalog).length} Produkte, ${alle.length} Gerichte: ${rezepte.length} einzeln geschrieben, ${gebaut.length} aus ${Object.keys(VORLAGEN).length} Grundrezepten`)
console.log(`vegan ${z((r) => r.diaet === 'vegan')}, vegetarisch inkl. vegan ${z((r) => ['vegan', 'vegetarisch'].includes(r.diaet))}, glutenfrei ${z((r) => !r.allergene.includes('gluten'))}, milchfrei ${z((r) => !r.allergene.includes('milch'))}, bis 30 Min. ${z((r) => r.zeit <= 30)}, kinderfreundlich ${z((r) => r.kinder)}`)
console.log('Wie ausgefallen:', [1, 2, 3, 4, 5].map((s) => `${s}: ${z((r) => Math.round(r.ausgefallen) === s)}`).join(', '), '· Bekannt:', [2, 1, 0].map((s) => `${s}: ${z((r) => r.bekannt === s)}`).join(', '))
