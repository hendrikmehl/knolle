// npm run daten  ->  prüft Katalog und Rezepte und schreibt src/daten/*.json
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { leseKatalog, leseMarken, leseRezepte, leseZusatz, WURZEL } from './lesen.mjs'

const katalog = leseZusatz(leseMarken(leseKatalog()))
const { rezepte, fehler, hinweise } = leseRezepte(katalog)
const lies = (p) => JSON.parse(readFileSync(join(WURZEL, p), 'utf8'))
const icons = lies('daten/icons.json')
for (const k of Object.values(katalog)) if (!(k.icon in icons.icons)) fehler.push(`${k.id}: Icon ${k.icon} fehlt`)
for (const h of hinweise) console.warn('Hinweis ', h)
for (const f of fehler) console.error('FEHLER  ', f)
if (fehler.length) { console.error(`\n${fehler.length} Fehler. Es wurde nichts geschrieben.`); process.exit(1) }

mkdirSync(join(WURZEL, 'src/daten'), { recursive: true })
const schreibe = (name, inhalt) => writeFileSync(join(WURZEL, `src/daten/${name}.json`), JSON.stringify(inhalt))
schreibe('katalog', katalog); schreibe('rezepte', rezepte); schreibe('icons', icons)
const z = (f) => rezepte.filter(f).length
console.log(`${Object.keys(katalog).length} Produkte, ${rezepte.length} Rezepte geschrieben`)
console.log(`vegan ${z((r) => r.diaet === 'vegan')}, vegetarisch inkl. vegan ${z((r) => ['vegan', 'vegetarisch'].includes(r.diaet))}, glutenfrei ${z((r) => !r.allergene.includes('gluten'))}, milchfrei ${z((r) => !r.allergene.includes('milch'))}, bis 30 Min. ${z((r) => r.zeit <= 30)}, kinderfreundlich ${z((r) => r.kinder)}`)
