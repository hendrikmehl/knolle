// Liest Katalog und Rezepte aus den Textdateien in daten/ und prüft sie.
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..')
const ALLERGENE = ['milch', 'ei', 'gluten', 'erdnuss', 'nuesse', 'soja', 'sesam', 'fisch', 'krebstiere', 'sellerie', 'senf']
const KUECHEN = ['deutsch', 'italienisch', 'mexikanisch', 'asiatisch', 'indisch', 'orientalisch', 'griechisch', 'mediterran', 'spanisch', 'franzoesisch', 'amerikanisch', 'britisch', 'balkan']
const GERAETE = ['herd', 'ofen', 'mixer']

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
      vorrat: vorrat === 'b' ? 'basis' : vorrat === 'v' ? 'oft' : null,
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

// Wovon lebt das Gericht? Für Abwechslung in der Woche.
const SAETTIGUNG = {
  nudeln: ['spaghetti', 'penne', 'fusilli', 'farfalle', 'rigatoni', 'bandnudel', 'lasagneplatte', 'mienudel', 'reisnudel', 'tortellini', 'maultasche', 'spaetzle', 'gnocchi'],
  reis: ['reis', 'basmati', 'risottoreis'], kartoffel: ['kartoffel', 'kartoffel-mehlig', 'pommes'], getreide: ['couscous', 'bulgur'],
  brot: ['toastbrot', 'vollkorntoast', 'mischbrot', 'baguette', 'burgerbroetchen', 'wrap', 'pita', 'naan', 'pizzateig', 'quicheteig', 'mehl'],
  huelsen: ['rote-linsen', 'tellerlinsen', 'kichererbse', 'kidneybohne', 'weisse-bohne', 'schwarze-bohne', 'baked-beans'],
}
function saettigung(r, katalog) {
  let beste = ['gemuese', 250]
  for (const [art, ids] of Object.entries(SAETTIGUNG)) {
    const kcal = r.zutaten.filter((z) => ids.includes(z.id)).reduce((s, z) => s + (z.basis ?? 0) * (katalog[z.id]?.kcal ?? 0), 0)
    if (kcal > beste[1]) beste = [art, kcal]
  }
  return beste[0]
}
const EIWEISS = { schwein: 'schwein', rind: 'rind', gefluegel: 'gefluegel', fisch: 'fisch' }
// Wie schnell sollte das Gericht nach dem Einkauf auf den Tisch? Frisches Fleisch und zartes Grün zuerst.
const ZART = ['salatmix', 'rucola', 'basilikum', 'petersilie', 'koriander', 'schnittlauch', 'champignon', 'romana', 'radieschen', 'blaubeere', 'sprossen', 'avocado']

export function inBasis(zutat, menge, einheit) {
  if (einheit === zutat.basis) return menge
  const faktor = zutat.einheiten[einheit]
  return faktor ? menge * faktor : null
}

const DIAET = { fleisch: 0, fisch: 1, tier: 2, pflanze: 3 }
const DIAET_NAME = ['alles', 'pescetarisch', 'vegetarisch', 'vegan']

export function leseRezepte(katalog, dateien) {
  const ordner = join(WURZEL, 'daten/rezepte')
  const texte = dateien ?? readdirSync(ordner).filter((d) => d.endsWith('.txt')).sort().map((d) => readFileSync(join(ordner, d), 'utf8'))
  const rezepte = [], fehler = [], hinweise = []
  for (const text of texte) for (const block of text.split(/^# /m).slice(1)) {
    const zeilen = block.split('\n').map((z) => z.trim()).filter(Boolean)
    const r = { titel: zeilen[0], zutaten: [], schritte: [] }, kopf = {}
    for (const z of zeilen.slice(1)) {
      let m
      if ((m = z.match(/^- ([\d.]+) (\S+) (\S+)(?: \| (.+))?$/))) r.zutaten.push({ id: m[3], menge: Number(m[1]), einheit: m[2], ...(m[4] && { hinweis: m[4] }) })
      else if ((m = z.match(/^\d+\. (.+)$/))) r.schritte.push(m[1])
      else if ((m = z.match(/^([a-z]+): (.+)$/))) kopf[m[1]] = m[2]
      else fehler.push(`${r.titel}: Zeile nicht verstanden: ${z}`)
    }
    const melde = (t) => fehler.push(`${kopf.id ?? r.titel}: ${t}`)
    for (const k of ['id', 'info', 'zeit', 'kueche', 'geraete', 'tipp', 'reste']) if (!kopf[k]) melde(`Angabe "${k}" fehlt`)
    Object.assign(r, {
      id: kopf.id, info: kopf.info, zeit: Number(kopf.zeit), aktiv: Number(kopf.aktiv ?? kopf.zeit), kueche: kopf.kueche,
      schaerfe: Number(kopf.schaerfe ?? 0), kinder: kopf.kinder === 'ja', geraete: (kopf.geraete ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      tipp: kopf.tipp, reste: kopf.reste, ...(kopf.airfryer && { airfryer: kopf.airfryer }), portionen: 4,
    })
    if (!KUECHEN.includes(r.kueche)) melde(`unbekannte Küche ${r.kueche}`)
    for (const g of r.geraete) if (!GERAETE.includes(g)) melde(`unbekanntes Gerät ${g}`)
    if (r.schritte.length < 3) melde('weniger als 3 Schritte')
    let kcal = 0, diaet = 3
    const naehr = [0, 0, 0]
    const allergene = new Set(), abneigungen = new Set()
    for (const z of r.zutaten) {
      const k = katalog[z.id]
      if (!k) { melde(`Zutat ${z.id} fehlt im Katalog`); continue }
      const b = inBasis(k, z.menge, z.einheit)
      if (b == null) { melde(`Einheit ${z.einheit} ist für ${z.id} nicht umrechenbar`); continue }
      z.basis = Math.round(b * 1000) / 1000
      kcal += b * k.kcal
      k.naehr.forEach((n, i) => (naehr[i] += n * b))
      diaet = Math.min(diaet, DIAET[k.art])
      k.allergene.forEach((a) => allergene.add(a)); k.abneigungen.forEach((a) => abneigungen.add(a))
    }
    if (new Set(r.zutaten.map((z) => z.id)).size !== r.zutaten.length) melde('Zutat doppelt')
    r.kcal = Math.round(kcal / r.portionen / 10) * 10
    const [eiweiss, kohlenhydrate, ballaststoffe] = naehr.map((n) => Math.round(n / r.portionen))
    Object.assign(r, { eiweiss, kohlenhydrate, ballaststoffe, saettigung: saettigung(r, katalog) })
    r.eiweissart = Object.keys(EIWEISS).find((a) => r.zutaten.some((z) => katalog[z.id]?.abneigungen.includes(a) && ['fleisch', 'fisch'].includes(katalog[z.id].abteilung))) ?? 'pflanzlich'
    r.frische = r.zutaten.reduce((s, z) => s + (katalog[z.id]?.abteilung === 'fleisch' ? 3 : ZART.includes(z.id) ? 1 : 0), 0)
    r.diaet = DIAET_NAME[diaet]; r.allergene = [...allergene].sort(); r.abneigungen = [...abneigungen].sort()
    if (r.kcal < 400 || r.kcal > 1150) melde(`unplausible Kalorien pro Portion: ${r.kcal}`)
    // Kommt jede Zutat in den Schritten vor?
    const txt = r.schritte.join(' ').toLowerCase()
    for (const z of r.zutaten) if (katalog[z.id] && !erwaehnt(z.id, katalog[z.id].name, txt)) hinweise.push(`${r.id}: "${z.id}" wird in keinem Schritt erwähnt`)
    // Nutzen die Schritte den Ofen oder Pürierstab, muss das Gerät angegeben sein
    if (/\bofen\b|backblech|überback/i.test(txt) && !r.geraete.includes('ofen')) hinweise.push(`${r.id}: Ofen im Text, aber nicht bei den Geräten`)
    if (/pürieren/.test(txt) && !r.geraete.includes('mixer')) hinweise.push(`${r.id}: Pürieren im Text, aber Mixer fehlt`)
    const minuten = [...txt.matchAll(/(\d+) minuten/g)].map((m) => Number(m[1]))
    if (Math.max(0, ...minuten) > r.zeit) melde(`ein Schritt dauert länger als die Gesamtzeit ${r.zeit}`)
    rezepte.push(r)
  }
  const ids = rezepte.map((r) => r.id)
  ids.forEach((id, i) => ids.indexOf(id) !== i && fehler.push(`${id}: id doppelt`))
  return { rezepte, fehler, hinweise }
}

// Wörter, mit denen eine Zutat in den Schritten gemeint sein kann
const WOERTER = {
  salz: ['salz'], olivenoel: ['öl'], rapsoel: ['öl', 'bratfett'], bruehe: ['brühe'], hartkaese: ['hartkäse', 'käse'], reibekaese: ['käse'],
  feta: ['hirtenkäse'], halloumi: ['grillkäse', 'käse'], 'tomaten-dose': ['tomaten'], passata: ['passierte'], kartoffel: ['kartoffel'], 'kartoffel-mehlig': ['kartoffel'],
  'hack-gemischt': ['hack'], 'hack-rind': ['hack', 'patties'], haehnchenbrust: ['hähnchen', 'fleisch'], haehnchenschenkel: ['hähnchen', 'schenkel'], pute: ['fleisch'],
  gulasch: ['fleisch'], nuernberger: ['würstchen'], wiener: ['wiener', 'würstchen'], bratwurst: ['würste'], gyros: ['gyros'], speck: ['schinken'], kochschinken: ['schinken'],
  seelachs: ['fisch'], lachs: ['lachs'], garnele: ['garnelen'], paprikapulver: ['paprikapulver'], paprika: ['paprika'], wrap: ['tortilla'], toastbrot: ['toast', 'brot', 'scheiben'],
  mischbrot: ['brot'], burgerbroetchen: ['brötchen'], tortillachips: ['chips'], mienudel: ['mie-nudeln', 'nudeln'], reisnudel: ['reisnudeln'], bandnudel: ['nudeln'],
  basmati: ['reis'], risottoreis: ['reis'], lasagneplatte: ['lasagneplatten'], 'rote-linsen': ['linsen'], tellerlinsen: ['linsen'], kidneybohne: ['bohnen'], 'schwarze-bohne': ['bohnen'],
  'weisse-bohne': ['bohnen'], 'baked-beans': ['bohnen'], 'bohnen-tk': ['bohnen'], 'spinat-tk': ['spinat'], 'erbsen-tk': ['erbsen'], champignon: ['champignon', 'pilze'],
  zwiebel: ['zwiebel'], 'zwiebel-rot': ['zwiebel'], fruehlingszwiebel: ['frühlingszwiebel'], moehre: ['möhre', 'gemüse'], kirschtomate: ['kirschtomaten'], tomate: ['tomate'],
  eisbergsalat: ['salat'], romana: ['salat'], salatmix: ['salat'], staudensellerie: ['sellerie'], kuerbis: ['kürbis'], wirsing: ['wirsing'], blaubeere: ['heidelbeeren'], ei: ['eier', 'ei ', 'ei,', 'eigelb', 'ei.'],
  haehnchen: ['hähnchen'], sojasauce: ['sojasauce'], chilisauce: ['chilisauce'], mayo: ['mayonnaise'], essig: ['essig'], balsamico: ['balsamico'], staerke: ['stärke'], frischkaese: ['frischkäse'],
  'creme-fraiche': ['crème'], gouda: ['gouda'], cheddar: ['cheddar'], olive: ['oliven'], kaper: ['kapern'], sprossen: ['sprossen'], erdnuss: ['erdnüsse'], roestzwiebel: ['röstzwiebel'], milch: ['milch'],
  quicheteig: ['teig'], pizzateig: ['teig'], pesto: ['pesto'], muskat: ['muskat'], chili: ['chili'], kreuzkuemmel: ['kreuzkümmel'], koriander: ['koriander'], limette: ['limette'], zitrone: ['zitrone'],
  lorbeer: ['lorbeer'], schnitzel: ['schnitzel'], maultasche: ['maultaschen'], thunfisch: ['thunfisch'], spaghetti: ['spaghetti', 'nudeln'], penne: ['penne', 'nudeln'], fusilli: ['fusilli', 'nudeln'],
  farfalle: ['nudeln', 'farfalle'], rigatoni: ['rigatoni'], gewuerzgurke: ['gurke'], jalapeno: ['jalapeño'], basilikum: ['basilikum'], gurke: ['gurke'], cashew: ['cashew'], 'garam-masala': ['garam masala'],
  honig: ['honig'], kokosmilch: ['kokosmilch'], sesamoel: ['sesamöl'], tofu: ['tofu'], curry: ['curry'], saure: ['saure'], 'saure-sahne': ['saure sahne', 'saurer sahne'], pfeffer: ['pfeffer'],
}
function erwaehnt(id, name, text) {
  const w = WOERTER[id] ?? [id.split('-')[0], name.toLowerCase().split(/[ ,]/)[0].replace(/(n|en|s)$/, '')]
  return w.some((x) => text.includes(x))
}
