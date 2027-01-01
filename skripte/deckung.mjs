// node skripte/deckung.mjs  ->  wie viele Gerichte (je Familie eins) bleiben bei welcher Kombination aus Ernährung, Ziel, Zeit und Allergen?
import { WURZEL } from './lesen.mjs'
import { leseSammlung } from './sammlung.mjs'
const rezepte = leseSammlung(WURZEL)
const RANG = { alles: 0, pescetarisch: 1, vegetarisch: 2, vegan: 3 }
const KUECHEN = { deutsch: 'deutsch', italienisch: 'italienisch', asiatisch: 'asiatisch', mexikanisch: 'mexikanisch', mediterran: 'mediterran', griechisch: 'mediterran', spanisch: 'mediterran', balkan: 'mediterran', indisch: 'indisch', orientalisch: 'orientalisch', franzoesisch: 'franzoesisch', amerikanisch: 'amerikanisch', britisch: 'amerikanisch' }
const familien = (rs) => new Set(rs.map((r) => r.familie)).size
const spalten = {
  alle: () => true, '≤30′': (r) => r.zeit <= 30, 'E≥40': (r) => r.eiweiss >= 40, 'E≥40 ≤30′': (r) => r.eiweiss >= 40 && r.zeit <= 30,
  'KH≤40': (r) => r.kohlenhydrate <= 40, 'kcal≤550': (r) => r.kcal <= 550, 'B≥15': (r) => r.ballaststoffe >= 15, kinder: (r) => r.kinder,
  '-gluten': (r) => !r.allergene.includes('gluten'), '-milch': (r) => !r.allergene.includes('milch'), '-nuesse': (r) => !r.allergene.includes('nuesse') && !r.allergene.includes('erdnuss'), '-soja': (r) => !r.allergene.includes('soja'), '-ei': (r) => !r.allergene.includes('ei'),
  '-gl-mi': (r) => !r.allergene.includes('gluten') && !r.allergene.includes('milch'), 'nur Herd': (r) => r.geraete.every((g) => g === 'herd'), 'nicht scharf': (r) => !r.scharf,
}
const zeile = (name, rs) => console.log(name.padEnd(14) + Object.values(spalten).map((f) => String(familien(rs.filter(f))).padStart(9)).join(''))
console.log(''.padEnd(14) + Object.keys(spalten).map((s) => s.padStart(9)).join(''))
for (const d of Object.keys(RANG)) zeile(d, rezepte.filter((r) => RANG[r.diaet] >= RANG[d]))
console.log()
for (const k of new Set(Object.values(KUECHEN))) zeile(k, rezepte.filter((r) => KUECHEN[r.kueche] === k))
console.log()
for (const k of new Set(Object.values(KUECHEN))) zeile(`${k.slice(0, 7)} veg.`, rezepte.filter((r) => KUECHEN[r.kueche] === k && RANG[r.diaet] >= 2))
const ARTEN = ['einfach', 'topf', 'hausmannskost', 'bowl', 'vorkochen']
for (const d of Object.keys(RANG)) { console.log(); for (const a of ARTEN) zeile(`${a.slice(0, 8)} ${d.slice(0, 5)}`, rezepte.filter((r) => r.arten.includes(a) && RANG[r.diaet] >= RANG[d])) }
console.log(`\n${rezepte.length} Gerichte in ${familien(rezepte)} Familien`)
