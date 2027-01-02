// Kompletter Durchlauf in Handygröße: Einrichtung → Plan → Einkauf → Kochen → Profil.
// Aufruf: npm run build && npm run test:e2e   (braucht Playwright mit Chromium)
import { createRequire } from 'node:module'
import { execFileSync, execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { WURZEL } from './lesen.mjs'
import { leseSammlung } from './sammlung.mjs'
import { istSalat } from '../src/logik/skala.mjs'

const lade = () => { for (const ort of [WURZEL, execSync('npm root -g').toString().trim()]) try { return createRequire(join(ort, 'x.js'))('playwright') } catch { /* nächster Ort */ } throw new Error('Playwright fehlt: npm i -g playwright && npx playwright install chromium') }
const { chromium } = lade()
const REZEPT = Object.fromEntries(leseSammlung(WURZEL).map((r) => [r.id, r]))
// Zutaten der Baukasten-Gerichte stehen getrennt: je Gericht ein Wort, je Zutat ein Zeichen
const KATALOG_IDS = Object.keys(JSON.parse(readFileSync(join(WURZEL, 'src/daten/katalog.json'), 'utf8')))
const WORTE = JSON.parse(readFileSync(join(WURZEL, 'src/daten/zutaten.json'), 'utf8')).split(' ')
Object.values(REZEPT).filter((r) => r.grund).forEach((r, i) => { r.zutaten = [...WORTE[i]].map((z) => ({ id: KATALOG_IDS[z.charCodeAt(0) - 0x100] })) })
const AUS = join(WURZEL, 'test-ausgabe'); mkdirSync(AUS, { recursive: true })
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
const diene = (ordner) => createServer((q, a) => {
  const pfad = join(ordner, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'))
  if (!existsSync(pfad)) { a.writeHead(404).end(); return }
  a.writeHead(200, { 'content-type': ART[extname(pfad)] ?? 'application/octet-stream' }).end(readFileSync(pfad))
}).listen(0)
const server = diene(join(WURZEL, 'dist'))
const URL_ = `http://localhost:${server.address().port}/`
const browser = await chromium.launch()
const fehler = []
const pruefe = (ok, was) => { console.log(ok ? '  ok  ' : 'FEHLER', was); if (!ok) fehler.push(was) }

async function neu(name, groesse = { width: 390, height: 844 }, extra = {}) {
  const k = await browser.newContext({ viewport: groesse, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block', ...extra })
  await k.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
  const s = await k.newPage(); s.setDefaultTimeout(12000)
  s.on('pageerror', (e) => fehler.push(`${name}: ${e.message}`))
  s.on('console', (m) => m.type() === 'error' && fehler.push(`${name}: Konsole: ${m.text()}`))
  s.on('response', (r) => r.status() >= 400 && fehler.push(`${name}: ${r.status()} ${r.url()}`))
  let nr = 0
  return { k, s, name, bild: (n) => s.screenshot({ path: join(AUS, `${name}-${String(++nr).padStart(2, '0')}-${n}.png`) }), taste: (t) => s.getByRole('button', { name: t, exact: true }).last() }
}
const breit = async (x) => pruefe(await x.s.evaluate(() => [...document.querySelectorAll('.seite,.frage,.blatt-inhalt,.kochen-mitte')].every((e) => e.scrollWidth <= e.clientWidth + 1)), `${x.name}: nichts ragt seitlich heraus`)
const weiter = async (x, text = 'Weiter') => { await x.taste(text).click(); await x.s.waitForTimeout(450) }

async function einrichten(x, { plz = '10115', kinder = 0, maerkte = ['Lidl', 'REWE'], diaet, ziele = [], allergien = [], nicht = [], mittag = [], arten = [], kuechen = [], zeit, stufe, budget, monat, bilder } = {}) {
  const { s, bild } = x
  await s.goto(URL_)
  await s.getByText('Wie lautet deine Postleitzahl?').waitFor()
  if (plz) {
  for (const z of plz) await s.getByRole('button', { name: z, exact: true }).click()
  await s.waitForFunction(() => !document.querySelector('.fuss .taste').disabled)
  if (bilder) await bild('plz')
  await x.taste('Weiter').click()
  if (bilder) { for (const [ms, n] of [[500, 'globus'], [1500, 'flug'], [900, 'flug'], [2600, 'maerkte']]) { await s.waitForTimeout(ms); await bild(`karte-${n}`) } }
  else await s.getByLabel('Karte überspringen').click()
  await s.getByText('Wo kaufst du ein?').waitFor({ timeout: 12000 })
  await s.getByRole('button', { name: 'Anderer Markt' }).click()
  for (const m of maerkte) await s.getByRole('button', { name: new RegExp(m) }).first().click()
  await s.waitForTimeout(300); if (bilder) await bild('wo'); await breit(x)
  await weiter(x)
  } else { // beides überspringen, auch mit halb getippter Postleitzahl
    await s.getByRole('button', { name: '1', exact: true }).click(); await bild('plz-leer'); await x.taste('Überspringen').click()
    await s.getByText('Wo kaufst du ein?').waitFor(); await s.waitForTimeout(400); await bild('maerkte-ohne-ort'); await breit(x)
    pruefe(await s.getByRole('button', { name: 'REWE' }).count() === 1, `${x.name}: ohne PLZ stehen alle Märkte zur Wahl`)
    await weiter(x, 'Überspringen')
  }
  for (let i = 0; i < kinder; i++) await s.getByLabel('Mehr: Kinder unter 13').click()
  await s.waitForTimeout(350); if (bilder) await bild('personen'); await weiter(x)
  if (mittag.length) { // Mittagessen einschalten und nur die gewünschten Tage lassen
    await s.getByRole('switch', { name: 'Mittagessen' }).click()
    for (const [i, t] of ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'].entries()) if (mittag.includes(t) !== i < 5) await s.getByLabel(`Mittagessen am ${t}`).click()
    await s.waitForTimeout(250); await bild('mahlzeiten')
  }
  if (bilder) await bild('tage'); await breit(x); await weiter(x)
  if (diaet) await s.getByRole('radio', { name: diaet, exact: true }).click()
  if (bilder) await bild('diaet'); await weiter(x)
  for (const z of ziele) await s.getByRole('checkbox', { name: new RegExp(z) }).click()
  if (bilder) await bild('ziele'); await weiter(x, ziele.length ? 'Weiter' : 'Nein, ganz normal')
  for (const a of allergien) await s.getByRole('checkbox', { name: a, exact: true }).click()
  if (bilder) await bild('allergien'); await weiter(x, allergien.length ? 'Weiter' : 'Nein, keine')
  // Besondere Vorlieben: überspringen ist der Hauptweg, auswählen muss man aufklappen
  if (bilder) await bild('vorlieben')
  pruefe(await x.taste('Nein, ich esse fast alles').isVisible() && await s.locator('.kachel, .wahl').count() === 0, `${x.name}: Vorlieben lassen sich mit einem Tipp überspringen`)
  if (nicht.length) { await s.getByRole('button', { name: /mag ich gar nicht/ }).click(); for (const a of nicht) await s.getByRole('button', { name: a, exact: true }).click(); await s.waitForTimeout(250); if (bilder) await bild('abneigungen'); await breit(x) }
  if (arten.length || kuechen.length) {
    await s.getByRole('button', { name: /besonders oft/ }).click()
    // Kochweise, Gerichte und Küchen stehen alle auf einer Ebene
    pruefe((await s.locator('.klappe-inhalt h2').allTextContents()).join() === 'So gekocht,Gerichte,Küchen' && await s.getByRole('region', { name: 'Gerichte' }).getByRole('button').count() === 6, `${x.name}: Vorlieben zeigen drei Gruppen, davon 6 Gerichte`)
    for (const a of [...arten, ...kuechen]) await s.locator('.klappe-inhalt').getByRole('button', { name: new RegExp(a) }).click()
    await bild('gern'); await breit(x)
  }
  await weiter(x, nicht.length || arten.length || kuechen.length ? 'Weiter' : 'Nein, ich esse fast alles')
  if (zeit) await s.getByRole('button', { name: new RegExp(`${zeit} Min`) }).or(s.getByRole('radio', { name: new RegExp(`${zeit} Min`) })).first().click()
  if (bilder) await bild('zeit'); await weiter(x)
  const regler = s.getByLabel('Wie ausgefallen', { exact: true })
  pruefe(await regler.inputValue() === '3', `${x.name}: Schieberegler steht anfangs in der Mitte`)
  if (bilder || stufe) await bild('ausgefallen')
  pruefe(!/Nudeln|Zum Beispiel|Topinambur/.test(await s.locator('body').innerText()), `${x.name}: Regler-Seite ohne Beispiele`)
  if (stufe) { const text = s.locator('.stufen p'), vorher = await text.innerText(); await regler.fill(String(stufe)); await s.waitForTimeout(250); await bild(`ausgefallen-${stufe}`); pruefe(await text.innerText() !== vorher, `${x.name}: Erklärung ändert sich mit dem Schieberegler`) }
  await breit(x); await weiter(x)
  if (bilder) await bild('vorrat'); await breit(x); await weiter(x)
  if (monat) await s.getByRole('tab', { name: 'Vier Wochen' }).click()
  if (budget) await s.getByLabel('Budget', { exact: true }).fill(String(budget))
  await s.waitForTimeout(500); if (bilder) await bild('budget'); await breit(x)
  await x.taste(monat ? 'Meinen Monat planen' : 'Meine Woche planen').click()
  if (bilder) for (const [ms, n] of [[900, 'planen'], [1500, 'geschmack'], [1400, 'preise'], [1100, 'vorrat'], [1100, 'liste']]) { await s.waitForTimeout(ms); await bild(`bauen-${n}`) }
  await x.taste('Zum Wochenplan').waitFor({ timeout: 20000 })
  await s.waitForTimeout(400); await bild('bauen-ergebnis')
  await x.taste('Zum Wochenplan').click(); await s.waitForTimeout(400)
  pruefe(await s.locator('.leiste').isVisible() && await s.locator('.gericht').first().isVisible() && await s.locator('.darueber').count() === 0, `${x.name}: nach dem Planen direkt im Menü mit der Woche`)
}
const geld = (t) => Number(t.replace(/[^\d,]/g, '').replace(',', '.'))
/** Zeile mit dem Finger ziehen: nach links (dx < 0) zeigt die Tasten, nach rechts hakt ab */
const wische = async (s, zeile, dx) => { const b = await zeile.boundingBox(), y = b.y + b.height / 2, von = b.x + b.width * (dx < 0 ? 0.75 : 0.3); await s.mouse.move(von, y); await s.mouse.down(); for (let i = 1; i <= 8; i++) await s.mouse.move(von + (dx * i) / 8, y + i / 4); await s.mouse.up(); await s.waitForTimeout(350) }
const aussuchen = async (s, zeile) => { await wische(s, zeile, -200); await zeile.getByRole('button', { name: 'Aussuchen' }).click(); await s.waitForTimeout(700) }
const zustand = (s) => s.evaluate(() => JSON.parse(localStorage.getItem('knolle')).state)

const laeufe = {
  async familie() {
    const x = await neu('familie'), { s, bild } = x
    await einrichten(x, { kinder: 2, nicht: ['Koriander', 'Aubergine'], ziele: ['Viel Eiweiß'], budget: 90, bilder: true })
    await bild('plan'); await breit(x)
    let z = await zustand(s)
    pruefe(z.plan.essen.length === 5, 'familie: 5 Abendessen geplant')
    pruefe(z.plan.essen.every((e) => REZEPT[e.rezept].eiweiss >= 40), `familie: jedes Gericht hat mindestens 40 g Eiweiß (${z.plan.essen.map((e) => REZEPT[e.rezept].eiweiss)})`)
    const summe = geld(await s.locator('.budget-zeile strong').getAttribute('aria-label') ?? await s.locator('.budget-zeile .rollzahl').getAttribute('aria-label'))
    pruefe(summe > 10 && summe <= 90, `familie: ${summe} € liegt im Budget von 90 €`)
    await s.locator('.seite').evaluate((e) => e.scrollTo(0, 520)); await s.waitForTimeout(300); await bild('plan-unten')
    // Rezept öffnen
    await s.locator('.gericht:not(.leer)').nth(1).click(); await s.waitForTimeout(600); await bild('rezept'); await breit(x)
    await s.locator('.rezept').evaluate((e) => e.scrollTo(0, 560)); await s.waitForTimeout(300); await bild('rezept-zutaten')
    await s.locator('.rezept').evaluate((e) => e.scrollTo(0, 1300)); await s.waitForTimeout(300); await bild('rezept-schritte')
    await s.locator('.rezept').evaluate((e) => e.scrollTo(0, 99999)); await s.waitForTimeout(300); await bild('rezept-unten')
    await s.getByLabel('Mehr', { exact: true }).last().click(); await s.waitForTimeout(450); await bild('rezept-menue')
    // Tauschen über das Menü
    const vorher = (await zustand(s)).plan.essen.map((e) => e.rezept)
    await s.getByRole('button', { name: 'Gegen ein anderes Gericht tauschen' }).click(); await s.waitForTimeout(700); await bild('tauschen')
    await s.locator('.blatt .zeile').first().click(); await s.waitForTimeout(600)
    const nachher = (await zustand(s)).plan.essen.map((e) => e.rezept)
    pruefe(vorher.filter((r, i) => r !== nachher[i]).length === 1, 'familie: Tauschen ändert genau ein Gericht')
    await bild('rezept-getauscht')
    await s.getByRole('button', { name: 'Zurück', exact: true }).last().click(); await s.waitForTimeout(500)
    pruefe(await s.locator('.rezept').count() === 0, 'familie: Zurück schließt das Rezept')
    // Einkauf
    await s.locator('.leiste button').nth(1).click(); await s.waitForTimeout(400); await bild('einkauf'); await breit(x)
    const preise = await s.locator('.posten .preis').allTextContents(), gesamt = geld(await s.locator('.budget-zeile .rollzahl').getAttribute('aria-label'))
    pruefe(Math.abs(preise.reduce((a, p) => a + geld(p), 0) - gesamt) < 0.005, `familie: Posten ergeben die Summe (${gesamt} €)`)
    await s.locator('.posten-haken').first().click(); await s.locator('.posten-haken').nth(2).click(); await s.waitForTimeout(300)
    pruefe(await s.locator('.posten.fertig').count() === 2, 'familie: Abhaken funktioniert')
    await s.locator('.maerkte button').nth(1).click(); await s.waitForTimeout(400); await bild('einkauf-anderer-markt')
    await s.locator('.seite').evaluate((e) => e.scrollTo(0, 900)); await s.waitForTimeout(300); await bild('einkauf-unten')
    await s.locator('.posten-haupt').nth(3).click(); await s.waitForTimeout(450); await bild('posten')
    const davor = await s.locator('.posten').count()
    await s.getByRole('button', { name: 'Habe ich noch zu Hause' }).click(); await s.waitForTimeout(500)
    pruefe(await s.locator('.posten').count() === davor - 1, 'familie: „Habe ich noch" nimmt den Artikel von der Liste')
    await s.getByLabel('Eigenen Artikel hinzufügen').click(); await s.getByLabel('Artikel', { exact: true }).fill('Kaffee'); await s.getByRole('button', { name: 'Auf die Liste' }).click()
    await s.getByLabel('Schließen').click(); await s.waitForTimeout(400)
    pruefe(await s.getByText('Kaffee', { exact: true }).count() === 1, 'familie: eigener Artikel steht auf der Liste')
    await s.getByRole('button', { name: 'Liste teilen' }).click(); await s.waitForTimeout(300)
    const kopie = await s.evaluate(() => navigator.clipboard.readText()).catch(() => '')
    pruefe(kopie.includes('Kaffee') && kopie.includes('Obst & Gemüse'), 'familie: Liste wird kopiert')
    // Kochen
    await s.locator('.leiste button').nth(0).click(); await s.waitForTimeout(300)
    await s.locator('.gericht:not(.leer)').first().click(); await s.waitForTimeout(500)
    await s.getByRole('button', { name: 'Jetzt kochen' }).click(); await s.waitForTimeout(500); await bild('kochen')
    let schritte = 0
    while (await x.taste('Weiter').count()) { const t = s.locator('.wecker button', { hasText: 'starten' }); if (schritte < 2 && await t.count()) { await t.first().click(); await s.waitForTimeout(300); await bild('kochen-timer') } await weiter(x); schritte++ }
    await bild('kochen-anrichten'); await x.taste('Fertig gekocht').click(); await s.waitForTimeout(400); await bild('kochen-fertig')
    await x.taste('Fertig').click(); await s.waitForTimeout(500)
    pruefe((await zustand(s)).plan.essen.filter((e) => e.gekocht).length === 1, 'familie: Gericht ist als gekocht markiert')
    // leerer Tag
    await s.locator('.gericht.leer').first().click(); await s.waitForTimeout(600); await s.locator('.blatt .zeile').nth(2).click(); await s.waitForTimeout(500)
    pruefe((await zustand(s)).plan.essen.length === 6, 'familie: Abendessen an freiem Tag ergänzt')
    // nächste Woche
    await s.getByRole('tab', { name: 'Nächste Woche' }).click(); await s.waitForTimeout(300); await bild('naechste-woche-leer')
    await s.getByRole('button', { name: 'Woche planen' }).click(); await s.waitForTimeout(700); await bild('naechste-woche')
    pruefe((await zustand(s)).plan.essen.length === 11, 'familie: nächste Woche geplant')
    await s.getByRole('tab', { name: 'Alle', exact: true }).click(); await s.waitForTimeout(300); await bild('alle-wochen')
    // Rezepte
    await s.locator('.leiste button').nth(2).click(); await s.waitForTimeout(500); await bild('rezepte'); await breit(x)
    await s.getByLabel('Gerichte und Zutaten suchen').fill('linsen'); await s.waitForTimeout(300)
    pruefe(await s.locator('.rezeptzeile').count() >= 8, 'familie: Suche findet Linsengerichte')
    await s.locator('.merken').first().click(); await s.getByLabel('Gerichte und Zutaten suchen').fill('')
    await s.getByRole('tab', { name: 'Alles aus einem Topf' }).click(); await s.waitForTimeout(300); await bild('rezepte-topf')
    const titel = await s.locator('.rezeptzeile b').allTextContents()
    pruefe(titel.length >= 10 && titel.every((t) => Object.values(REZEPT).some((r) => r.titel === t.trim() && r.arten.includes('topf'))), `familie: Filter „Alles aus einem Topf“ zeigt ${titel.length} passende Gerichte`)
    await s.locator('.seite').evaluate((e) => e.scrollTo(0, 0)); await s.getByRole('tab', { name: /^Favoriten/ }).click(); await s.waitForTimeout(200); await bild('favoriten')
    pruefe(await s.locator('.rezeptzeile').count() === 1, 'familie: Favorit gespeichert')
    // Profil
    await s.locator('.leiste button').nth(3).click(); await s.waitForTimeout(300); await bild('profil'); await breit(x)
    await s.getByRole('button', { name: /Ernährung/ }).click(); await s.waitForTimeout(400); await bild('profil-frage')
    await s.getByRole('radio', { name: 'Vegan', exact: true }).click(); await x.taste('Speichern').click(); await s.waitForTimeout(500)
    await s.locator('.leiste button').nth(0).click(); await s.waitForTimeout(400); await bild('plan-warnung')
    await s.getByRole('button', { name: 'Ersetzen' }).click(); await s.waitForTimeout(900)
    pruefe(await s.locator('.warnung.rot').count() === 0, 'familie: unpassende Gerichte ersetzt')
    // Neu laden: alles noch da
    const stand = JSON.stringify((await zustand(s)).plan)
    await s.reload(); await s.locator('.leiste').waitFor()
    pruefe(JSON.stringify((await zustand(s)).plan) === stand, 'familie: Plan bleibt nach dem Neuladen erhalten')
    await s.locator('.leiste button').nth(3).click(); await s.getByRole('button', { name: /Quellen/ }).click(); await s.waitForTimeout(500); await bild('quellen'); await breit(x)
    await s.goBack(); await s.waitForTimeout(400)
    pruefe(await s.locator('.quellen').count() === 0 && await s.locator('.leiste').count() === 1, 'familie: Zurück-Taste des Geräts schließt nur die Seite')
    await s.getByRole('button', { name: 'Alles löschen' }).click(); await s.getByRole('button', { name: 'Ja, alles löschen' }).click()
    await s.getByText('Wie lautet deine Postleitzahl?').waitFor()
    pruefe(true, 'familie: Alles löschen führt zum Anfang')
  },
  // Die App läuft in Claude: ein nachgestellter Claude antwortet, erst mit Fehlern, dann richtig
  async claude() {
    const x = await neu('claude'), { s, bild } = x, r = REZEPT['miso-tofu-spitzkohl']
    const gut = { ...Object.fromEntries(['info', 'kueche', 'zeit', 'aktiv', 'kinder', 'geraete', 'zutaten', 'schritte', 'anrichten', 'wissen', 'tipp', 'reste'].map((k) => [k, r[k]])), titel: 'Testgericht <b>Miso</b>' }
    await s.addInitScript((antworten) => {
      window.anfragen = []
      window.claude = { use: async (n) => (n === 'sample' ? { json: (text, o) => new Promise((ja, nein) => {
        window.anfragen.push(text.length)
        const a = antworten[Math.min(window.anfragen.length, antworten.length) - 1]
        setTimeout(() => o.onText?.({ text: `{"titel":"${a.titel}"` }), 300)
        setTimeout(() => ja(a), 1500)
        o.signal?.addEventListener('abort', () => nein({ code: 'cancelled' }))
      }) } : null) }
    }, [{ ...gut, zutaten: gut.zutaten.filter((z) => z.id !== 'tofu') }, gut])
    await einrichten(x, { budget: 80 })
    await s.locator('.leiste button').nth(2).click(); await s.waitForTimeout(400); await bild('rezepte')
    await s.getByRole('button', { name: /Gericht erfinden/ }).click(); await s.waitForTimeout(500)
    await s.getByLabel('Dein Wunsch').fill('etwas mit Miso'); await bild('erfinden'); await breit(x)
    await x.taste('Erfinden').click(); await s.waitForTimeout(700); await bild('denkt')
    await s.locator('.rezept').waitFor({ timeout: 8000 }); await s.waitForTimeout(500); await bild('ergebnis')
    pruefe(await s.evaluate(() => window.anfragen.length) === 2, 'claude: fehlerhafter Entwurf wird genau einmal nachgebessert')
    pruefe((await s.locator('.rezept h1').textContent()) === gut.titel, 'claude: Antwort erscheint als Text, nicht als HTML')
    await x.taste('In den Plan').click(); await s.waitForTimeout(500); await s.locator('.blatt .zeile').nth(1).click(); await s.waitForTimeout(500)
    const z = await zustand(s)
    pruefe(z.erfunden.length === 1 && z.plan.essen.some((e) => e.rezept === z.erfunden[0].id), 'claude: erfundenes Gericht liegt im Plan')
    await s.reload(); await s.locator('.leiste').waitFor(); await s.waitForTimeout(400)
    pruefe(await s.locator('.gericht', { hasText: 'Testgericht' }).count() === 1, 'claude: nach dem Neuladen noch da')
    await s.locator('.gericht', { hasText: 'Testgericht' }).click(); await s.waitForTimeout(500)
    await s.getByLabel('Mehr', { exact: true }).last().click(); await s.waitForTimeout(400); await bild('menue')
    await s.getByRole('button', { name: 'Rezept löschen' }).click(); await s.waitForTimeout(600)
    pruefe(await s.locator('.gericht', { hasText: 'Testgericht' }).count() === 0 && (await zustand(s)).erfunden.length === 0, 'claude: löschen entfernt es auch aus dem Plan')
  },
  // Wer die App schon vor dem neuen Rezeptbestand benutzt hat
  async umzug() {
    const x = await neu('umzug'), { s } = x
    await s.addInitScript(() => { if (!localStorage.getItem('knolle')) localStorage.setItem('knolle', JSON.stringify({ version: 1, state: { profil: { plz: '10115', ort: 'Berlin', lat: 52.53, lon: 13.38, ketten: ['lidl'], erwachsene: 2, kinder: 0, kindgerecht: true, tage: [0, 2, 4], diaet: 'alles', ziele: ['eiweiss'], allergene: [], abneigungen: [], schaerfe: 1, zeit: 45, geraete: ['herd', 'ofen'], kuechen: [], vorrat: ['salz', 'pommes', 'olivenoel'], budget: 45, zeitraum: 'woche', guenstig: false }, schritt: 13, fertig: true, plan: { start: '2026-12-28', budgetProWoche: 45, essen: [{ datum: '2026-12-31', rezept: 'pizza-margherita' }] }, haken: { a: true }, habIch: {}, eigene: [{ id: '1', text: 'Kaffee', erledigt: false }], favoriten: ['nachos'] } })) })
    await s.goto(URL_); await x.taste('Zum Wochenplan').waitFor({ timeout: 20000 }); await x.taste('Zum Wochenplan').click(); await s.waitForTimeout(400)
    const z = await zustand(s)
    pruefe(z.plan.essen.length === 3 && z.plan.essen.every((e) => REZEPT[e.rezept].eiweiss >= 40), 'umzug: Angaben bleiben, neuer Plan statt alter Rezepte')
    pruefe(z.favoriten.length === 0 && !z.profil.vorrat.includes('pommes') && z.eigene.length === 1, 'umzug: Gestrichenes verschwindet, eigene Artikel bleiben')
  },
  // Kein Fleisch, kein Tofu, höchstens 30 Minuten, Regler in der Mitte: normale warme Gerichte statt Linsennudeln, Hüttenkäse und Salat
  async mitte() {
    const x = await neu('mitte'), { s, bild } = x
    await s.clock.setFixedTime(new Date('2027-01-04T09:00:00+01:00'))
    await einrichten(x, { plz: '', diaet: 'Pescetarisch', nicht: ['Tofu'], zeit: 30, arten: ['Einfach & simpel', 'Hausmannskost'], kuechen: ['Deutsch', 'Italienisch', 'Mediterran', 'Indisch', 'Orientalisch', 'Französisch'], budget: 80 })
    await bild('plan'); await breit(x)
    const geplant = async () => (await zustand(s)).plan.essen.map((e) => REZEPT[e.rezept]), mittel = (rs) => rs.reduce((n, r) => n + r.ausgefallen, 0) / rs.length
    const vorher = await geplant()
    pruefe(vorher.every((r) => !istSalat(r) && r.zeit <= 30 && !/Hüttenkäse|Linsennudel|Tofu/.test(r.titel)), `mitte: normale Gerichte (${vorher.map((r) => r.titel).join(' | ')})`)
    await aussuchen(s, s.locator('.gericht-reihe').first()); await bild('tauschen'); await s.getByLabel('Schließen').last().click(); await s.waitForTimeout(400)
    await s.locator('.gericht').first().click(); await s.waitForTimeout(600); await bild('rezept'); await breit(x)
    await s.getByRole('button', { name: 'Zurück', exact: true }).last().click(); await s.waitForTimeout(400)
    await s.locator('.leiste button').nth(2).click(); await s.waitForTimeout(600); await bild('rezepte')
    const t = Date.now(); await s.getByLabel('Gerichte und Zutaten suchen').fill('kartoffel'); await s.locator('.rezeptzeile').first().waitFor(); await s.waitForTimeout(50)
    pruefe((await s.locator('.rezeptzeile b').allTextContents()).every((n) => /kartoffel/i.test(n) || Object.values(REZEPT).find((r) => r.titel === n.trim()).zutaten.some((z) => /^kartoffel/.test(z.id))), `mitte: Suche in 10.000 Gerichten (${Date.now() - t} ms)`); await bild('suche'); await s.getByLabel('Gerichte und Zutaten suchen').fill('')
    for (const f of ['Günstig', 'Viel Eiweiß', 'Bowls & Salate', 'Nudelgerichte']) { const v = Date.now(); await s.getByRole('tab', { name: f }).click(); await s.waitForTimeout(50); pruefe(await s.locator('.rezeptzeile').count() > 5, `mitte: Filter „${f}“ (${Date.now() - v} ms)`) }
    // Im Profil auf „Ganz klassisch“ schieben und neu planen
    await s.locator('.leiste button').nth(3).click(); await s.waitForTimeout(300); await bild('profil'); await breit(x)
    pruefe(/Die Mitte/.test(await s.getByRole('button', { name: /Wie ausgefallen/ }).innerText()), 'mitte: Profil zeigt die Stufe')
    await s.getByRole('button', { name: /Wie ausgefallen/ }).click(); await s.waitForTimeout(400); await s.getByLabel('Wie ausgefallen', { exact: true }).fill('1'); await s.waitForTimeout(250); await bild('klassisch')
    await x.taste('Speichern').click(); await s.waitForTimeout(400); await bild('neu-planen'); await s.getByRole('button', { name: 'Neu planen' }).click(); await x.taste('Zum Wochenplan').waitFor({ timeout: 20000 }); await x.taste('Zum Wochenplan').click()
    await s.waitForTimeout(500); await bild('plan-klassisch')
    const nachher = await geplant()
    pruefe(mittel(nachher) < mittel(vorher) - 0.6, `mitte: Regler wirkt (im Mittel ${mittel(vorher).toFixed(1)} → ${mittel(nachher).toFixed(1)})`)
  },
  // Der normale Alltag: vegetarisch, sonst nichts ausgewählt. Dazu alles, was man auf der Wochenseite mit einem Gericht machen kann.
  async woche() {
    const x = await neu('woche'), { s, bild } = x
    await s.clock.setFixedTime(new Date('2027-01-04T09:00:00+01:00'))
    await einrichten(x, { plz: '', diaet: 'Vegetarisch', budget: 70 })
    await s.waitForTimeout(700); await bild('plan'); await breit(x)
    const essen = async () => (await zustand(s)).plan.essen, zeile = (i) => s.locator('.gericht-reihe').nth(i), summe = async () => geld(await s.locator('.budget-zeile .rollzahl').getAttribute('aria-label'))
    const start = await essen()
    pruefe(start.every((e) => REZEPT[e.rezept].bekannt > 0), `woche: bekannte Gerichte (${start.map((e) => REZEPT[e.rezept].titel).join(' | ')})`)
    pruefe(await summe() > 45 && await summe() <= 70, `woche: Budget wird genutzt (${await summe()} € von 70 €)`)
    // Würfeln, so oft man will
    const gesehen = new Set([start[1].rezept])
    let t = 0
    for (let i = 0; i < 6; i++) { const v = Date.now(); await zeile(1).getByRole('button', { name: /neu würfeln/ }).click(); await s.waitForTimeout(40); if (i) t = Math.max(t, Date.now() - v); gesehen.add((await essen())[1].rezept) }
    await s.waitForTimeout(400); await bild('gewuerfelt')
    const danach = await essen()
    pruefe(gesehen.size === 7 && start.every((e, i) => i === 1 || e.rezept === danach[i].rezept), `woche: sechsmal würfeln bringt sechs neue Gerichte, der Rest bleibt (höchstens ${t} ms)`)
    await s.getByRole('button', { name: 'Altes zurück' }).click(); pruefe([...gesehen].at(-2) === (await essen())[1].rezept, 'woche: das vorige Gericht lässt sich zurückholen')
    // Abhaken, hin und zurück, mit Tipp und mit Wisch
    await zeile(0).getByRole('checkbox').click(); await s.waitForTimeout(300); pruefe((await essen())[0].gekocht && await s.getByText('1 von 5 Gerichten gekocht').count() === 0, 'woche: abgehakt')
    await bild('gekocht'); await zeile(0).getByRole('checkbox').click(); pruefe(!(await essen())[0].gekocht, 'woche: Haken wieder weg')
    await wische(s, zeile(2), 120); pruefe((await essen())[2].gekocht, 'woche: nach rechts wischen hakt ab')
    // Entfernen: Gericht und Zutaten sind weg, der Platz bleibt frei
    const teuer = await summe()
    await wische(s, zeile(3), -200); await bild('gewischt'); await zeile(3).getByRole('button', { name: 'Entfernen' }).click(); await s.waitForTimeout(500); await bild('entfernt')
    pruefe((await essen()).length === 4 && await summe() < teuer && await s.getByRole('button', { name: 'Zufälliges Gericht für Donnerstag' }).count() === 1, `woche: entfernt, Einkauf sinkt von ${teuer} € auf ${await summe()} €`)
    await s.getByRole('button', { name: 'Rückgängig' }).click(); pruefe((await essen()).length === 5 && await summe() === teuer, 'woche: Entfernen lässt sich zurücknehmen')
    await wische(s, zeile(3), -200); await zeile(3).getByRole('button', { name: 'Entfernen' }).click(); await s.waitForTimeout(400)
    await s.getByRole('button', { name: 'Zufälliges Gericht für Donnerstag' }).click(); await s.waitForTimeout(400); pruefe((await essen()).length === 5, 'woche: leerer Platz lässt sich auswürfeln')
    // Frei aussuchen, mit Filter und Zutaten
    await aussuchen(s, zeile(4)); await s.getByRole('tab', { name: 'Nudelgerichte' }).click(); await s.waitForTimeout(300); await bild('aussuchen-nudeln')
    await s.getByRole('tab', { name: 'Für dich' }).click(); await s.getByLabel('Gerichte und Zutaten suchen').fill('topin'); await s.getByRole('button', { name: 'Zutat Topinambur dazunehmen' }).click(); await s.waitForTimeout(500); await bild('aussuchen-topinambur')
    await s.locator('.blatt .zeile').first().click(); await s.waitForTimeout(600)
    pruefe(REZEPT[(await essen())[4].rezept].zutaten.some((z) => z.id === 'topinambur'), 'woche: frei aussuchen nach Zutat')
    pruefe(await s.evaluate(() => { const e = document.querySelector('.wisch-vorn'); return getComputedStyle(e).touchAction }) === 'pan-y', 'woche: senkrecht scrollen bleibt frei')
    await bild('plan-ende'); await breit(x)
    // Rezepte: mehrere Zutaten
    await s.locator('.leiste button').nth(2).click(); await s.waitForTimeout(700); await bild('rezepte')
    await s.getByRole('tab', { name: /^Aufläufe/ }).click(); await s.waitForTimeout(300); await bild('auflaeufe')
    const auflauf = (await s.locator('.rezeptzeile b').allTextContents()).slice(0, 10), zahl = (w) => auflauf.filter((t) => t.includes(w)).length
    pruefe(auflauf.length === 10 && zahl('Gnocchi') <= 2 && zahl('Enchiladas') <= 2 && auflauf.some((t) => t.includes('Lasagne')) && auflauf.some((t) => /Quiche|uflauf/.test(t)), `woche: Aufläufe sind gemischt (${auflauf.join(' | ')})`)
    await s.getByRole('tab', { name: 'Für dich' }).click(); await s.waitForTimeout(200)
    const suche = s.getByLabel('Gerichte und Zutaten suchen'), treffer = async () => (await s.locator('.rezeptzeile b').allTextContents()).map((n) => Object.values(REZEPT).find((r) => r.titel === n.trim())), hat = (r, id) => r.zutaten.some((z) => z.id === id)
    await suche.fill('Raclette-Käse'); await s.waitForTimeout(300); pruefe((await treffer()).length >= 3 && (await treffer()).every((r) => hat(r, 'raclette')), `woche: „Raclette-Käse“ findet ${(await treffer()).length}+ Gerichte`); await bild('suche-raclette')
    await suche.fill('Raclette-Käse, Topinambur, '); await s.waitForTimeout(400); await bild('suche-zwei')
    pruefe(await s.locator('.begriffe .an').count() === 2 && (await treffer()).length >= 1 && (await treffer()).every((r) => hat(r, 'raclette') && hat(r, 'topinambur')), `woche: zwei Zutaten zusammen (${(await treffer()).map((r) => r.titel).slice(0, 3).join(' | ')})`)
    await suche.fill('lachs,'); await s.waitForTimeout(400); await bild('suche-drei'); pruefe(await s.getByText('Am nächsten kommen').count() === 1 && await s.locator('.rezeptzeile').count() > 0, 'woche: passt nicht alles zusammen, kommt das Ähnlichste')
    while (await s.locator('.begriffe .an').count()) await s.locator('.begriffe .an').first().click()
    await suche.fill('einhornfleisch'); await s.waitForTimeout(300); pruefe(await s.getByText('Nichts gefunden').count() === 1, 'woche: Unbekanntes wird ehrlich gemeldet'); await suche.fill('')
    await s.waitForTimeout(300); await s.locator('.merken').nth(0).click(); await s.locator('.merken').nth(2).click(); await s.getByRole('tab', { name: /^Favoriten/ }).click(); await s.waitForTimeout(300); await bild('favoriten')
    pruefe(await s.locator('.rezeptzeile').count() === 2, 'woche: Favoriten stehen ganz oben im Reiter Rezepte')
  },
  // Ohne Postleitzahl und Markt, Mittagessen nur am Wochenende, Abendessen unter der Woche und am Samstag
  async mittag() {
    const x = await neu('mittag', { width: 360, height: 740 }), { s, bild } = x
    await s.clock.setFixedTime(new Date('2027-01-04T09:00:00+01:00'))
    await einrichten(x, { plz: '', mittag: ['Montag', 'Samstag', 'Sonntag'], arten: ['Einfach & simpel', 'Bowls & Salate'], budget: 110 })
    await bild('plan'); await breit(x)
    const geplant = (await zustand(s)).plan.essen.map((e) => REZEPT[e.rezept]), passend = geplant.filter((r) => r.arten.some((a) => a === 'einfach' || a === 'bowl'))
    pruefe(passend.length >= geplant.length * 0.9, `mittag: ${passend.length} von ${geplant.length} Gerichten sind einfach oder eine Bowl`)
    const plaetze = async () => (await zustand(s)).plan.essen.map((e) => `${e.datum.slice(8)} ${e.mahl}`).join(', ')
    pruefe(await plaetze() === '04 mittag, 04 abend, 05 abend, 06 abend, 07 abend, 08 abend, 09 mittag, 10 mittag', `mittag: jede Mahlzeit an ihren Tagen (${await plaetze()})`)
    pruefe(await s.locator('.gericht-reihe').count() === 8 && await s.locator('.gericht.leer').count() === 0, 'mittag: acht Zeilen, keine unnötigen Lücken')
    const vor = (await zustand(s)).plan.essen
    await aussuchen(s, s.locator('.gericht-reihe').first()); await bild('tauschen'); await s.locator('.blatt .zeile').first().click(); await s.waitForTimeout(600)
    const nach = (await zustand(s)).plan.essen
    pruefe(vor[0].rezept !== nach[0].rezept && vor.slice(1).every((e, i) => e.rezept === nach[i + 1].rezept), 'mittag: Tauschen ändert nur das Mittagessen')
    // Mittagessen und Abendessen am Montag tauschen den Platz
    await s.locator('.gericht').first().click(); await s.waitForTimeout(600); await bild('rezept')
    await s.getByLabel('Mehr', { exact: true }).last().click(); await s.waitForTimeout(400); await s.locator('.blatt').getByRole('button', { name: 'Verschieben' }).click(); await s.waitForTimeout(400); await bild('verschieben')
    await s.locator('.blatt .zeile').nth(1).click(); await s.waitForTimeout(600)
    const neuer = (await zustand(s)).plan.essen
    pruefe(neuer[0].rezept === nach[1].rezept && neuer[1].rezept === nach[0].rezept, 'mittag: Verschieben tauscht Mittag und Abend')
    pruefe(/Heute Abend/.test(await s.locator('.rezept-karte > .leise').first().textContent()), 'mittag: Rezept zeigt Tag und Mahlzeit')
    await s.getByRole('button', { name: 'Zurück', exact: true }).last().click(); await s.waitForTimeout(500)
    await s.locator('.leiste button').nth(1).click(); await s.waitForTimeout(400); await bild('einkauf'); await breit(x)
    pruefe((await s.locator('.seite').textContent()).includes('im Durchschnitt') && await s.locator('.maerkte').count() === 0, 'mittag: Einkauf ohne Markt zeigt Durchschnittspreise')
    await s.locator('.posten-haupt').first().click(); await s.waitForTimeout(400); await bild('posten'); await s.getByLabel('Schließen').click(); await s.waitForTimeout(300)
    await s.locator('.leiste button').nth(3).click(); await s.waitForTimeout(300); await bild('profil')
    // Abendessen ganz abschalten
    await s.getByRole('button', { name: /Mahlzeiten/ }).click(); await s.waitForTimeout(400); await s.getByRole('switch', { name: 'Abendessen' }).click(); await s.waitForTimeout(200); await bild('nur-mittag')
    await s.getByRole('switch', { name: 'Mittagessen' }).click(); pruefe(await x.taste('Speichern').isDisabled(), 'mittag: ganz ohne Mahlzeit geht es nicht weiter')
    await s.getByRole('switch', { name: 'Mittagessen' }).click(); await x.taste('Speichern').click(); await s.waitForTimeout(400)
    await s.getByRole('button', { name: 'Neu planen' }).click(); await x.taste('Zum Wochenplan').waitFor({ timeout: 20000 }); await x.taste('Zum Wochenplan').click(); await s.waitForTimeout(400)
    await bild('plan-nur-mittag')
    pruefe(await plaetze() === '04 mittag, 09 mittag, 10 mittag', `mittag: nur Mittagessen geplant (${await plaetze()})`)
  },
  // Wer schon einen Plan aus der Zeit vor dem Mittagessen hat
  async altplan() {
    const x = await neu('altplan'), { s } = x, ids = ['miso-lachs-spitzkohl', 'linsen-bolognese']
    await s.addInitScript((ids) => {
      const tag = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
      if (!localStorage.getItem('knolle')) localStorage.setItem('knolle', JSON.stringify({ version: 2, state: { profil: { plz: '10115', ort: 'Berlin', lat: 52.53, lon: 13.38, ketten: ['lidl'], erwachsene: 2, kinder: 0, kindgerecht: true, tage: [0, 2, 4], diaet: 'alles', ziele: [], allergene: [], abneigungen: [], schaerfe: 1, zeit: 45, geraete: ['herd', 'ofen'], kuechen: ['s-fleisch', 's-nudeln'], vorrat: [], budget: 60, zeitraum: 'woche', guenstig: false }, fertig: true, schritt: 12, plan: { start: tag(0), budgetProWoche: 60, essen: [{ datum: tag(0), rezept: ids[0] }, { datum: tag(2), rezept: ids[1] }] }, haken: {}, habIch: {}, eigene: [], favoriten: [], erfunden: [] } }))
    }, ids)
    await s.goto(URL_); await s.locator('.gericht-reihe').first().waitFor(); await s.waitForTimeout(300); await x.bild('plan')
    pruefe((await s.locator('.gericht-text b').allTextContents()).join() === ids.map((i) => REZEPT[i].titel).join(), 'altplan: gespeicherter Plan bleibt und zeigt die neuen Titel')
    pruefe(await s.locator('.mahl').count() === 0, 'altplan: ohne Mittagessen bleibt die Ansicht wie bisher')
    pruefe(await s.getByText('Knolle plant jetzt anders').count() === 1, 'altplan: bietet an, neu zu planen, statt den Plan zu löschen')
    await s.getByRole('button', { name: 'Behalten' }).click(); pruefe(await s.getByText('Knolle plant jetzt anders').count() === 0, 'altplan: Hinweis lässt sich wegtippen')
    await aussuchen(s, s.locator('.gericht-reihe').first()); await s.locator('.blatt .zeile').first().click(); await s.waitForTimeout(500)
    pruefe((await zustand(s)).profil.kuechen.join() === 's-nudeln', 'altplan: entfernte Vorlieben verschwinden aus dem Profil, die anderen bleiben')
    const e = (await zustand(s)).plan.essen
    pruefe(e.length === 2 && e.every((y) => y.mahl === 'abend') && e[0].rezept !== ids[0], 'altplan: alte Einträge zählen als Abendessen')
  },
  // Dieselbe Seite mit Passwort davor, wie sie auf GitHub Pages liegt
  async tuer() {
    const ordner = join(AUS, 'tuer'), wort = 'Kartoffel-Test-äöü'
    rmSync(ordner, { recursive: true, force: true }); cpSync(join(WURZEL, 'dist'), ordner, { recursive: true })
    const baue = (p) => { try { execFileSync(process.execPath, [join(WURZEL, 'skripte/tuer.mjs'), ordner], { env: { ...process.env, PASSWORT: p }, stdio: 'pipe' }); return true } catch { return false } }
    pruefe(!baue('') && !baue('kurz') && baue(wort), 'tuer: verlangt ein ausreichend langes Passwort')
    const haus = diene(ordner), adresse = `http://localhost:${haus.address().port}/`
    try {
      const x = await neu('tuer', undefined, { serviceWorkers: 'allow' }), { s, bild, k } = x
      await s.goto(adresse); await s.getByLabel('Passwort').waitFor(); await bild('zu')
      pruefe(!(await s.content()).includes('Postleitzahl') && await s.locator('meta[name=robots][content=noindex]').count() === 1, 'tuer: vor dem Passwort ist von der App nichts zu sehen')
      await s.getByLabel('Passwort').fill('falsches-wort'); await s.getByRole('button', { name: 'Öffnen' }).click()
      await s.getByText('Das Passwort stimmt nicht.').waitFor(); await bild('falsch')
      await s.getByLabel('Passwort').fill(wort); await s.keyboard.press('Enter')
      await s.getByText('Wie lautet deine Postleitzahl?').waitFor(); await s.waitForTimeout(500); await bild('offen')
      for (const t of '10115') await s.getByRole('button', { name: t, exact: true }).click()
      await s.getByText('Berlin').first().waitFor()
      pruefe(true, 'tuer: richtiges Passwort öffnet die App, Ortsdaten laden nach')
      await s.evaluate(() => navigator.serviceWorker.ready); await s.reload(); await s.getByText('Wie lautet deine Postleitzahl?').waitFor(); await s.waitForTimeout(800)
      await k.setOffline(true); await s.reload(); await s.getByText('Wie lautet deine Postleitzahl?').waitFor(); await k.setOffline(false)
      pruefe(await s.locator('#tuer').count() === 0, 'tuer: danach fragt sie nicht noch mal, auch ohne Netz')
    } finally { haus.close() }
  },
  async single() {
    const x = await neu('single', { width: 360, height: 640 })
    await einrichten(x, { plz: '01945', maerkte: ['Netto'], diaet: 'Vegan', allergien: ['Nüsse'], stufe: 5, budget: 45 })
    await x.bild('plan')
    await x.s.locator('.leiste button').nth(1).click(); await x.s.waitForTimeout(400); await x.bild('einkauf')
    pruefe(await x.s.locator('.maerkte').count() === 0, 'single: kein Marktvergleich bei nur einem Markt')
  },
  async monat() {
    const x = await neu('monat')
    await einrichten(x, { plz: '80331', maerkte: ['ALDI SÜD', 'EDEKA'], monat: true, budget: 260 })
    await x.bild('plan')
    const z = await zustand(x.s), ids = z.plan.essen.map((e) => e.rezept)
    pruefe(ids.length === 20, 'monat: 20 Abendessen')
    pruefe(new Set(ids).size >= 18, `monat: kaum Wiederholungen (${new Set(ids).size} verschiedene)`)
    await x.s.getByRole('tab', { name: 'Alle', exact: true }).click(); await x.s.waitForTimeout(300); await x.bild('alle')
    await x.s.locator('.leiste button').nth(1).click(); await x.s.waitForTimeout(300)
  },
  async knapp() {
    const x = await neu('knapp', { width: 390, height: 844 }, { reducedMotion: 'reduce' })
    await einrichten(x, { plz: '26122', kinder: 3, budget: 42 })
    await x.bild('plan'); await breit(x)
    // gesperrter Speicher: App läuft trotzdem
    const y = await neu('ohnespeicher', { width: 1280, height: 860 }, { isMobile: false })
    await y.s.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('gesperrt') } }))
    await y.s.goto(URL_); await y.s.getByText('Wie lautet deine Postleitzahl?').waitFor()
    for (const t of '9999') await y.s.keyboard.press(t); await y.s.keyboard.press('0'); await y.s.waitForTimeout(600)
    await y.bild('rechner')
    pruefe(true, 'ohnespeicher: startet ohne localStorage, Tastatur geht')
  },
}
const auswahl = process.argv.slice(2)
await Promise.all(Object.entries(laeufe).filter(([n]) => !auswahl.length || auswahl.includes(n)).map(async ([n, f]) => { try { await f() } catch (e) { fehler.push(`${n}: ${e.message.split('\n').slice(0, 4).join(' ')}`) } }))
await browser.close(); server.close()
if (fehler.length) { console.error(`\n${fehler.length} Fehler:\n- ${[...new Set(fehler)].join('\n- ')}`); process.exit(1) }
console.log('\nAlles in Ordnung. Bilder liegen in test-ausgabe/')
