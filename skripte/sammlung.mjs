// Alle 10.000 Gerichte für Skripte: die einzeln geschriebenen und die Spalten des Baukasten-Index
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { familieVon, zerlege } from '../src/logik/baukasten/index.mjs'

export function leseSammlung(wurzel) {
  const lies = (n) => JSON.parse(readFileSync(join(wurzel, `src/daten/${n}.json`), 'utf8')), ix = lies('baukasten')
  return [...lies('rezepte'), ...ix.id.map((id, i) => {
    const { vorlage, args } = zerlege(id), r = { id, titel: ix.titel[i], grund: vorlage, familie: familieVon(vorlage, args) }
    for (const f in ix.zahlen) r[f] = ix.zahlen[f][i]
    for (const f in ix.werte) r[f] = ix.werte[f].liste[ix.werte[f].spalte[i]] ?? undefined
    return r
  })]
}
