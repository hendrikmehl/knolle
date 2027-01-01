// node skripte/pruefen.mjs [datei ...]  ->  prüft nur diese Rezeptdateien und zeigt die Werte je Gericht
import { readFileSync } from 'node:fs'
import { leseKatalog, leseRezepte } from './lesen.mjs'
const dateien = process.argv.slice(2)
const { rezepte, fehler, hinweise } = leseRezepte(leseKatalog(), dateien.length ? dateien.map((d) => readFileSync(d, 'utf8')) : undefined)
for (const r of rezepte) console.log(`${r.familie === r.id ? '' : '  ~ '}${r.id.padEnd(40)} ${String(r.eiweiss).padStart(3)} g E  ${r.kcal} kcal  F${r.fett} K${r.kohlenhydrate} B${r.ballaststoffe}  G${r.gemuese}  ${r.zeit}′ ${r.diaet.slice(0, 5)} ${r.saettigung}/${r.eiweissart} ${r.teller.join('+')}`)
for (const h of hinweise) console.log('Hinweis', h)
for (const f of fehler) console.log('FEHLER ', f)
