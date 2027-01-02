// Liest Katalog und Rezepte aus den Textdateien in daten/ und prüft sie.
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AIRFRYER, berechne, inBasis, istEinfach, pruefeArten, pruefeTeller } from '../src/logik/teller.mjs'
import { ausEigen, ausgefallen } from '../src/logik/skala.mjs'
import { jeSchritt, worte, wuerze } from '../src/logik/worte.mjs'

export const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..')
const ALLERGENE = ['milch', 'ei', 'gluten', 'erdnuss', 'nuesse', 'soja', 'sesam', 'fisch', 'krebstiere', 'sellerie', 'senf']
const KUECHEN = ['deutsch', 'italienisch', 'mexikanisch', 'asiatisch', 'indisch', 'orientalisch', 'griechisch', 'mediterran', 'spanisch', 'franzoesisch', 'amerikanisch', 'britisch', 'balkan']
const GERAETE = ['herd', 'ofen', 'mixer']
// Kategorien von Hand; „einfach“ ergibt sich aus Zutaten und Arbeitszeit
const ARTEN = ['topf', 'hausmannskost', 'bowl', 'vorkochen']

export function leseKatalog(text = readFileSync(join(WURZEL, 'daten/katalog.txt'), 'utf8'), naehrtext = readFileSync(join(WURZEL, 'daten/naehrwerte.txt'), 'utf8')) {
  const katalog = {}
  for (const zeile of text.split('\n')) {
    if (!zeile.trim() || zeile.startsWith('#')) continue
    const f = zeile.split('|').map((s) => s.trim())
    if (f.length !== 10) throw new Error(`Katalog: erwartet 10 Spalten, gefunden ${f.length}: ${zeile}`)
    const [id, name, abteilung, icon, basis, kcal, packungen, umrechnung, merkmale, vorrat] = f
    if (katalog[id]) throw new Error(`Katalog: ${id} ist doppelt`)
    const m = Object.fromEntries(merkmale.split(';').filter(Boolean).map((s) => (s.includes('=') ? [s.split('=')[0], s.split('=')[1].split(',')] : [s, true])))
    for (const a of m.a ?? []) if (!ALLERGENE.includes(a)) throw new Error(`Katalog: unbekanntes Allergen ${a} bei ${id}`)
    katalog[id] = {
      id, name, abteilung, icon, basis,
      kcal: Number(kcal) / (['g', 'ml'].includes(basis) ? 100 : 1),
      packungen: packungen.split(';').map((p) => {
        const [menge, preis, ...rest] = p.split(':')
        if (!(Number(menge) > 0) || !(Number(preis) > 0)) throw new Error(`Katalog: Packung unklar bei ${id}: ${p}`)
        return { menge: Number(menge), preis: Number(preis), text: rest.join(':') }
      }),
      einheiten: Object.fromEntries(umrechnung.split(',').filter(Boolean).map((u) => [u.split('=')[0], Number(u.split('=')[1])])),
      allergene: m.a ?? [], abneigungen: m.d ?? [],
      art: m.fleisch ? 'fleisch' : m.fisch ? 'fisch' : m.tier ? 'tier' : 'pflanze',
      vorrat: vorrat === 'b' ? 'basis' : vorrat === 'v' ? 'oft' : null, ...(m.voll && { selten: true }),
    }
  }
  ergaenzeNaehrwerte(katalog, naehrtext)
  return katalog
}

// Eiweiß, Kohlenhydrate, Ballaststoffe je Basiseinheit; die Kalorien müssen dazu passen (Rest = Fett)
function ergaenzeNaehrwerte(katalog, text) {
  for (const zeile of text.split('\n')) {
    if (!zeile.trim() || zeile.startsWith('#')) continue
    const [id, e, k, b] = zeile.trim().split(/\s+/)
    const z = katalog[id]
    if (!z) throw new Error(`Nährwerte: ${id} fehlt im Katalog`)
    const teiler = ['g', 'ml'].includes(z.basis) ? 100 : 1
    z.naehr = [e, k, b].map((x) => Number(x) / teiler)
    const fettKcal = z.kcal * teiler - 4 * e - 4 * k - 2 * b
    if (fettKcal < -30) throw new Error(`Nährwerte: ${id} hat mehr Energie aus Eiweiß/Kohlenhydraten als Kalorien (${fettKcal.toFixed(0)})`)
  }
  for (const id in katalog) if (!katalog[id].naehr) throw new Error(`Nährwerte: ${id} fehlt`)
}

export function leseMarken(katalog, text = readFileSync(join(WURZEL, 'daten/marken.txt'), 'utf8')) {
  for (const zeile of text.split('\n')) {
    if (!zeile.trim() || zeile.startsWith('#')) continue
    const [id, liste] = zeile.split(' | ')
    if (!katalog[id]) throw new Error(`Marken: ${id} fehlt im Katalog`)
    katalog[id].marken = Object.fromEntries(liste.split('; ').filter(Boolean).map((p) => p.trim().split('=')))
  }
  return katalog
}

/** Zusatzdaten zum Katalog: Ersatz für seltene Zutaten und Erntemonate */
export function leseZusatz(katalog, ersatz = readFileSync(join(WURZEL, 'daten/ersatz.txt'), 'utf8'), saison = readFileSync(join(WURZEL, 'daten/saison.txt'), 'utf8')) {
  const zeilen = (t) => t.split('\n').map((z) => z.trim()).filter((z) => z && !z.startsWith('#'))
  for (const z of zeilen(ersatz)) {
    const [id, text] = z.split(' | ')
    if (!katalog[id] || !text) throw new Error(`Ersatz: ${z}`)
    katalog[id].ersatz = text
  }
  for (const z of zeilen(saison)) {
    const [id, spanne] = z.split(' '), [von, bis] = (spanne ?? '').split('-').map(Number)
    if (!katalog[id] || !(von >= 1 && bis <= 12)) throw new Error(`Saison: ${z}`)
    katalog[id].saison = Array.from({ length: ((bis - von + 12) % 12) + 1 }, (_, i) => ((von - 1 + i) % 12) + 1)
  }
  return katalog
}

/** Von Hand eingeschätzte ältere Gerichte: id -> [bekannt, Stufe] */
const leseBekannt = () => Object.fromEntries(readFileSync(join(WURZEL, 'daten/bekannt.txt'), 'utf8').split('\n').filter((z) => z.trim() && !z.startsWith('#')).map((z) => { const [id, b, s] = z.trim().split(/\s+/); return [id, [Number(b), Number(s)]] }))

const KOPF = ['id', 'stufe', 'bekannt', 'info', 'zeit', 'aktiv', 'kueche', 'art', 'kinder', 'scharf', 'geraete', 'airfryer', 'anrichten', 'wissen', 'tipp', 'reste']
// Titel sollen alle verstehen, auch ohne Küchenwissen. Namen, die jeder von der Speisekarte kennt (Carbonara, Shakshuka, Tikka Masala), dürfen hinein.
// Diese Wörter gehören in die Beschreibung, es sei denn, der Titel erklärt sie nach einem Doppelpunkt selbst.
const FACHWORT = /belugalinse|rouille|kachumber|saganaki|livornese|romesco|edamame|shawarma|larb|piccata|jerk|pho\b|ramen|kofta|stir-fry|caprese|chimichurri|bulgogi|stroganoff|tabouleh|tahini|tagliata|milanese|souvlaki|çılbır|nocken|harissa|ribollita|okonomiyaki|bibimbap|radicchio|huevos|raita|frittata|caponata|mujaddara|gado|soba|graup|mapo|satay|cassoulet|kung pao|miso|patties|katsu|harira|albóndigas|carne asada|keema|saag|sambar|cobb|cajun|coleslaw|jambalaya|chowder|niçoise|basquais|pistou|soufflé|involtini|scramble|ceci|fagioli|ajvar|đuveč|ajillo|tonnato|sud\b|pochiert|slaw|skyr|pak choi|seitling|topping|crunch/i
// Komponenten mit fremdem Namen bekommen eine Übersetzung dazu, weil die Schritte den Namen weiter benutzen.
const KLARTEXT = {
  Rouille: 'Paprika-Dip (Rouille)', Kachumber: 'Gurken-Tomaten-Salat (Kachumber)', Raita: 'Gurken-Dip (Raita)', 'Reis und Raita': 'Reis und Gurken-Dip (Raita)', Romesco: 'Paprika-Mandel-Sauce (Romesco)',
  'Salsa verde': 'Kräutersauce (Salsa verde)', Chimichurri: 'Kräutersauce (Chimichurri)', Tabouleh: 'Kräutersalat (Tabouleh)', Pistou: 'Basilikumpaste (Pistou)', Ajvar: 'Paprika-Dip (Ajvar)', Sugo: 'Tomatensauce (Sugo)', 'Ragù': 'Sauce (Ragù)',
  Slaw: 'Krautsalat (Slaw)', Coleslaw: 'Krautsalat (Coleslaw)', Dal: 'Linsen-Curry (Dal)', Caponata: 'Auberginengemüse (Caponata)', 'Salsa ranchera': 'Tomatensauce (Salsa ranchera)', Scramble: 'Tofu-Rührei', Crunch: 'Knuspriges', Topping: 'Obenauf', 'Salsa und Topping': 'Salsa und Belag',
}
const ZUTAT = /^([\d.]+) (\S+) (\S+)(?: \| (.+))?$/
const zutatAus = (t) => { const m = t.match(ZUTAT); return m && { id: m[3], menge: Number(m[1]), einheit: m[2], ...(m[4] && { hinweis: m[4] }) } }

function leseBlock(block, fehler) {
  const zeilen = block.split('\n').map((z) => z.trim()).filter(Boolean), titel = zeilen[0]
  const r = { titel, kopf: {}, zutaten: [], schritte: [], tausch: [], ohne: [], dazu: [], neu: {}, wort: [] }
  let teil, m
  for (const z of zeilen.slice(1)) {
    if ((m = z.match(/^= (.+)$/))) teil = m[1]
    else if (z.startsWith('- ')) { const t = zutatAus(z.slice(2)); if (t) r.zutaten.push({ ...t, ...(teil && { teil }) }); else fehler.push(`${titel}: Zutat nicht verstanden: ${z}`) }
    else if ((m = z.match(/^\d+\. (.+)$/))) r.schritte.push(m[1])
    // Angaben, die nur in Varianten vorkommen
    else if ((m = z.match(/^schritt (\d+): (.+)$/))) r.neu[m[1]] = m[2]
    else if ((m = z.match(/^wort: (.+?) > (.+)$/))) r.wort.push([m[1], m[2]])
    else if ((m = z.match(/^ohne: (.+)$/))) r.ohne.push(...m[1].split(',').map((x) => x.trim()))
    else if ((m = z.match(/^(tausch|dazu): (.+?) > (.+)$/))) { const t = zutatAus(m[3]); if (t) r[m[1]].push([m[2], t]); else fehler.push(`${titel}: ${z}`) }
    else if ((m = z.match(/^([a-z]+): (.+)$/)) && KOPF.includes(m[1])) r.kopf[m[1]] = m[2]
    else fehler.push(`${titel}: Zeile nicht verstanden: ${z}`)
  }
  return r
}

/** Variante = Grundgericht mit getauschten Zutaten, Wörtern und Schritten */
function bildeVariante(g, v, katalog, fehler) {
  const melde = (t) => fehler.push(`${v.kopf.id ?? v.titel}: ${t}`)
  const zutaten = g.zutaten.map((z) => ({ ...z })), weg = v.ohne.map((x) => x.split('@')[0])
  const finde = (ziel) => { const [id, teil] = ziel.split('@'), i = zutaten.findIndex((z) => z.id === id && (!teil || z.teil === teil)); if (i < 0) melde(`${ziel} kommt im Grundgericht nicht vor`); return i }
  for (const [id, neu] of v.tausch) { const i = finde(id); if (i >= 0) { zutaten[i] = { ...neu, ...(zutaten[i].teil && { teil: zutaten[i].teil }) }; if (neu.id !== id.split('@')[0]) weg.push(id.split('@')[0]) } }
  for (const id of v.ohne) { const i = finde(id); if (i >= 0) zutaten.splice(i, 1) }
  for (const [teil, neu] of v.dazu) {
    let i = zutaten.length
    while (i > 0 && zutaten[i - 1].teil !== teil) i--
    if (!i) { melde(`Gruppe ${teil} gibt es nicht`); i = zutaten.length }
    zutaten.splice(i, 0, { ...neu, teil })
  }
  const ersetze = (t) => v.wort.reduce((s, [a, b]) => s?.replaceAll(a, b), t)
  for (const [a] of v.wort) if (![...g.schritte, ...Object.values(g.kopf), ...zutaten.map((z) => z.teil ?? '')].some((t) => t.includes(a))) melde(`Wort „${a}" kommt nicht vor`)
  const schritte = g.schritte.map((s, i) => v.neu[i + 1] ?? ersetze(s)).filter((s) => s !== '-')
  for (const n in v.neu) if (Number(n) > g.schritte.length) schritte.push(v.neu[n])
  const kopf = { ...Object.fromEntries(Object.entries(g.kopf).map(([k, t]) => [k, ersetze(t)])), ...v.kopf }
  if (!v.kopf.id || !v.kopf.info) melde('Variante braucht id und info')
  const alles = [...schritte, kopf.tipp, kopf.reste, kopf.anrichten, kopf.wissen].join(' ').toLowerCase()
  for (const id of weg) if (!zutaten.some((z) => z.id === id) && katalog[id]) {
    const reste = worte(id, katalog[id].name).filter((w) => w.length > 3 && new RegExp(`(^|[^a-zäöüß])${w}`).test(alles) && !zutaten.some((z) => worte(z.id, katalog[z.id]?.name ?? '').some((x) => x.includes(w) || w.includes(x))))
    if (reste.length) melde(`Text erwähnt noch „${reste[0]}"`)
  }
  return { titel: v.titel, kopf, zutaten: zutaten.map((z) => (z.teil ? { ...z, teil: ersetze(z.teil) } : z)), schritte, grund: g.kopf.id }
}

export function leseRezepte(katalog, dateien) {
  const ordner = join(WURZEL, 'daten/rezepte')
  const texte = dateien ?? readdirSync(ordner).filter((d) => d.endsWith('.txt')).sort().map((d) => readFileSync(join(ordner, d), 'utf8'))
  const rezepte = [], fehler = [], hinweise = [], roh = [], bekannt = leseBekannt()
  for (const text of texte) for (const block of text.split(/^# /m).slice(1)) {
    const [grund, ...varianten] = block.split(/^~ /m).map((b) => leseBlock(b, fehler))
    roh.push(grund, ...varianten.map((v) => bildeVariante(grund, v, katalog, fehler)))
  }
  for (const { titel, kopf, zutaten, schritte, grund } of roh) {
    const melde = (t) => fehler.push(`${kopf.id ?? titel}: ${t}`)
    for (const k of ['id', 'info', 'zeit', 'kueche', 'geraete', 'anrichten', 'wissen', 'tipp', 'reste']) if (!kopf[k]) melde(`Angabe "${k}" fehlt`)
    wuerze(zutaten, schritte)
    const r = {
      id: kopf.id, titel, info: kopf.info, zeit: Number(kopf.zeit), aktiv: Number(kopf.aktiv ?? kopf.zeit), kueche: kopf.kueche,
      ...(kopf.scharf === 'ja' && { scharf: true }), kinder: kopf.kinder === 'ja', geraete: (kopf.geraete ?? '').split(',').map((s) => s.trim()).filter((s) => s && s !== 'keine'),
      anrichten: kopf.anrichten, wissen: kopf.wissen, tipp: kopf.tipp, reste: kopf.reste, ...(kopf.airfryer && { airfryer: kopf.airfryer }),
      portionen: 4, zutaten, schritte, familie: grund ?? kopf.id,
      bekannt: kopf.bekannt ? Number(kopf.bekannt) : bekannt[kopf.id]?.[0] ?? (kopf.stufe ? 2 : 0),
    }
    const stufe = Number(kopf.stufe ?? bekannt[kopf.id]?.[1])
    if (stufe) r.ausgefallen = stufe
    if (stufe && !(stufe >= 1 && stufe <= 5)) melde(`Stufe ${stufe} gibt es nicht`)
    if (kopf.stufe && bekannt[kopf.id]) melde('steht in bekannt.txt und hat trotzdem eine eigene Stufe')
    if (pruefeRezept(r, (kopf.art ?? '').split(',').map((s) => s.trim()).filter((s) => s && s !== 'keine'), katalog, melde, hinweise)) rezepte.push(r)
  }
  const ids = rezepte.map((r) => r.id)
  if (!dateien) for (const id in bekannt) if (!ids.includes(id)) fehler.push(`bekannt.txt: ${id} gibt es nicht`)
  ids.forEach((id, i) => ids.indexOf(id) !== i && fehler.push(`${id}: id doppelt`))
  const titel = rezepte.map((r) => r.titel)
  titel.forEach((t, i) => titel.indexOf(t) !== i && fehler.push(`${rezepte[i].id}: Titel doppelt: ${t}`))
  return { rezepte, fehler, hinweise }
}

/** Prüft ein Gericht und ergänzt alles, was sich ausrechnen lässt. Gilt für geschriebene Rezepte und für den Baukasten. */
export function pruefeRezept(r, arten, katalog, melde, hinweise) {
  const txt = r.schritte.join(' ').toLowerCase()
  if (!KUECHEN.includes(r.kueche)) melde(`unbekannte Küche ${r.kueche}`)
  for (const g of r.geraete) if (!GERAETE.includes(g)) melde(`unbekanntes Gerät ${g}`)
  if (r.schritte.length < 3) melde('weniger als 3 Schritte')
  if (r.titel.length > 60) melde(`Titel zu lang (${r.titel.length})`)
  const fremd = !r.titel.includes(': ') && r.titel.match(FACHWORT)
  if (fremd) melde(`Titel enthält „${fremd[0]}“. Im Titel stehen Alltagswörter, der Originalname kommt in die info.`)
  if (r.scharf && !/scharf/i.test(`${r.titel} ${r.info}`)) melde('ist scharf, sagt es aber weder im Titel noch in der info')
  if (r.kinder && r.zutaten.some((z) => katalog[z.id]?.abneigungen.includes('alkohol'))) melde('enthält Alkohol und ist deshalb nichts für Kinder')
  if (r.scharf && r.kinder) melde('scharf und kindgerecht passt nicht zusammen')
  for (const z of r.zutaten) if (KLARTEXT[z.teil]) z.teil = KLARTEXT[z.teil]
  let gut = true
  for (const z of r.zutaten) {
    const k = katalog[z.id], b = k && inBasis(k, z.menge, z.einheit)
    if (b == null) { melde(k ? `Einheit ${z.einheit} ist für ${z.id} nicht umrechenbar` : `Zutat ${z.id} fehlt im Katalog`); gut = false } else z.basis = Math.round(b * 1000) / 1000
  }
  if (!gut) return false
  const doppelt = r.zutaten.map((z) => `${z.id}|${z.teil ?? ''}`)
  if (new Set(doppelt).size !== doppelt.length) melde('Zutat in derselben Gruppe doppelt')
  Object.assign(r, berechne(r, katalog))
  for (const a of arten) if (!ARTEN.includes(a)) melde(`unbekannte Art ${a}`)
  r.arten = [...(istEinfach(r, katalog) ? ['einfach'] : []), ...arten]
  r.ausgefallen ??= r.bekannt ? ausgefallen(r, katalog) : ausEigen(ausgefallen(r, katalog))
  for (const v of pruefeArten(r)) melde(v)
  const monate = r.zutaten.map((z) => katalog[z.id].saison).filter(Boolean)
  if (monate.length) r.saison = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((m) => monate.every((x) => x.includes(m)))
  for (const v of pruefeTeller(r)) melde(v)
  // Kommt jede Zutat in den Schritten vor?
  const gewuerzt = /gewürz|saucenzutaten/.test(txt)
  for (const z of r.zutaten) if (!(gewuerzt && katalog[z.id].abteilung === 'gewuerze') && !(txt.includes('gemüse') && katalog[z.id].abteilung === 'obst') && !worte(z.id, katalog[z.id].name).some((w) => `${txt} ${r.anrichten}`.toLowerCase().includes(w))) hinweise.push(`${r.id}: "${z.id}" wird in keinem Schritt erwähnt`)
  // Nutzen die Schritte den Ofen oder Pürierstab, muss das Gerät angegeben sein
  if (/\bofen\b|backblech|überback/i.test(txt) && !r.geraete.includes('ofen')) melde('Ofen im Text, aber nicht bei den Geräten')
  if (!/\bofen\b|backblech|blech/i.test(txt) && r.geraete.includes('ofen')) melde('Ofen angegeben, kommt aber nicht vor')
  if (!r.geraete.includes('herd') && !r.geraete.includes('ofen') && /pfanne|\btopf\b|braten|köcheln|dünsten|\bgaren\b|herd/i.test(txt)) melde('braucht einen Herd, der bei den Geräten fehlt')
  if (/pürier|mixen|mixer|pürierstab/.test(txt) !== r.geraete.includes('mixer')) melde('Mixer: Text und Geräte passen nicht zusammen')
  // Mengen in Worten lassen sich nicht auf andere Portionen umrechnen
  for (const s of r.schritte) { const m = s.match(/\b(zwei|drei|vier|sechs|acht|zehn|zwölf) (?!Hälften|Drittel|Minuten|Portionen|Runden|Seiten|Fingern|Pfannen|Gabeln|Stunden|Bleche|Schüsseln|Lagen|Scheiben)(flache |große |kleine |dünne )?[A-ZÄÖÜ]\w+/); if (m && !/pro Person|je /.test(s)) hinweise.push(`${r.id}: feste Anzahl „${m[0]}"`) }
  // Was lose auf dem Blech gart, geht auch in der Heißluftfritteuse. Formen, Päckchen und Schmortöpfe nicht.
  const garen = r.schritte.join(' ')
  if (r.geraete.includes('ofen') && /blech/i.test(garen) && !/form|bräter|deckel|päckchen|folie|lasagne/i.test(garen))
    r.airfryer = AIRFRYER
  // welche Zutaten braucht man in welchem Schritt? (für den Kochmodus; Salz und Pfeffer nicht)
  r.je = jeSchritt(r, katalog)
  const minuten = [...txt.matchAll(/(\d+) minuten/g)].map((m) => Number(m[1]))
  if (Math.max(0, ...minuten) > r.zeit) melde(`ein Schritt dauert länger als die Gesamtzeit ${r.zeit}`)
  return true
}
