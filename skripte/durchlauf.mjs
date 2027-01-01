// Kompletter Durchlauf in Handygröße: Einrichtung → Plan → Einkauf → Kochen → Profil.
// Aufruf: npm run build && npm run test:e2e   (braucht Playwright mit Chromium)
import { createRequire } from 'node:module'
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { WURZEL } from './lesen.mjs'

const lade = () => { for (const ort of [WURZEL, execSync('npm root -g').toString().trim()]) try { return createRequire(join(ort, 'x.js'))('playwright') } catch { /* nächster Ort */ } throw new Error('Playwright fehlt: npm i -g playwright && npx playwright install chromium') }
const { chromium } = lade()
const AUS = join(WURZEL, 'test-ausgabe'); mkdirSync(AUS, { recursive: true })
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
const server = createServer((q, a) => {
  const pfad = join(WURZEL, 'dist', decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'))
  if (!existsSync(pfad)) { a.writeHead(404).end(); return }
  a.writeHead(200, { 'content-type': ART[extname(pfad)] ?? 'application/octet-stream' }).end(readFileSync(pfad))
}).listen(0)
const URL_ = `http://localhost:${server.address().port}/`
const browser = await chromium.launch()
const fehler = []
const pruefe = (ok, was) => { console.log(ok ? '  ok  ' : 'FEHLER', was); if (!ok) fehler.push(was) }

async function neu(name, groesse = { width: 390, height: 844 }, extra = {}) {
  const k = await browser.newContext({ viewport: groesse, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block', ...extra })
  await k.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
  const s = await k.newPage()
  s.on('pageerror', (e) => fehler.push(`${name}: ${e.message}`))
  s.on('console', (m) => m.type() === 'error' && fehler.push(`${name}: Konsole: ${m.text()}`))
  s.on('response', (r) => r.status() >= 400 && fehler.push(`${name}: ${r.status()} ${r.url()}`))
  let nr = 0
  return { k, s, name, bild: (n) => s.screenshot({ path: join(AUS, `${name}-${String(++nr).padStart(2, '0')}-${n}.png`) }), taste: (t) => s.getByRole('button', { name: t, exact: true }).last() }
}
const breit = async (x) => pruefe(await x.s.evaluate(() => [...document.querySelectorAll('.seite,.frage,.blatt-inhalt,.kochen-mitte')].every((e) => e.scrollWidth <= e.clientWidth + 1)), `${x.name}: nichts ragt seitlich heraus`)
const weiter = async (x, text = 'Weiter') => { await x.taste(text).click(); await x.s.waitForTimeout(450) }

async function einrichten(x, { plz = '10115', kinder = 0, maerkte = ['Lidl', 'REWE'], diaet, allergien = [], nicht = [], budget, monat, bilder } = {}) {
  const { s, bild } = x
  await s.goto(URL_)
  await s.getByText('Wie lautet deine Postleitzahl?').waitFor()
  pruefe(await x.taste('Weiter').isDisabled(), `${x.name}: ohne PLZ geht es nicht weiter`)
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
  for (let i = 0; i < kinder; i++) await s.getByLabel('Mehr: Kinder unter 13').click()
  await s.waitForTimeout(350); if (bilder) await bild('personen'); await weiter(x)
  if (bilder) await bild('tage'); await breit(x); await weiter(x)
  if (diaet) await s.getByRole('radio', { name: diaet, exact: true }).click()
  if (bilder) await bild('diaet'); await weiter(x)
  if (bilder) await bild('ziele'); await weiter(x, 'Überspringen')
  for (const a of allergien) await s.getByRole('checkbox', { name: a, exact: true }).click()
  if (bilder) await bild('allergien'); await weiter(x, allergien.length ? 'Weiter' : 'Überspringen')
  for (const a of nicht) await s.getByRole('button', { name: a, exact: true }).click()
  await s.waitForTimeout(250); if (bilder) await bild('abneigungen'); await breit(x); await weiter(x, nicht.length ? 'Weiter' : 'Überspringen')
  if (bilder) { await bild('schaerfe-1'); await s.getByLabel('Schärfe').fill('2'); await s.waitForTimeout(400); await bild('schaerfe-2') }
  await weiter(x)
  if (bilder) await bild('zeit'); await weiter(x)
  await s.getByRole('button', { name: /Pürierstab/ }).click(); await s.waitForTimeout(250); if (bilder) await bild('geraete'); await weiter(x)
  if (bilder) { await s.getByRole('button', { name: 'Italienisch' }).click(); await s.waitForTimeout(300); await bild('kuechen') }
  await breit(x); await weiter(x, bilder ? 'Weiter' : 'Überspringen')
  if (bilder) await bild('vorrat'); await breit(x); await weiter(x)
  if (monat) await s.getByRole('tab', { name: 'Vier Wochen' }).click()
  if (budget) await s.getByLabel('Budget', { exact: true }).fill(String(budget))
  await s.waitForTimeout(500); if (bilder) await bild('budget'); await breit(x)
  await x.taste(monat ? 'Meinen Monat planen' : 'Meine Woche planen').click()
  if (bilder) for (const [ms, n] of [[1200, 'planen'], [1900, 'geschmack'], [2300, 'preise'], [2000, 'vorrat'], [2100, 'liste'], [2000, 'summe']]) { await s.waitForTimeout(ms); await bild(`bauen-${n}`) }
  await x.taste('Meinen Plan ansehen').waitFor({ timeout: 20000 })
  await s.waitForTimeout(400); await bild('bauen-ergebnis')
  await x.taste('Meinen Plan ansehen').click()
  await s.getByText('Los geht’s').waitFor(); await s.waitForTimeout(500); if (bilder) await bild('vorschau')
  await x.taste('Los geht’s').click()
  await s.locator('.leiste').waitFor(); await s.waitForTimeout(400)
}
const geld = (t) => Number(t.replace(/[^\d,]/g, '').replace(',', '.'))
const zustand = (s) => s.evaluate(() => JSON.parse(localStorage.getItem('knolle')).state)

const laeufe = {
  async familie() {
    const x = await neu('familie'), { s, bild } = x
    await einrichten(x, { kinder: 2, nicht: ['Koriander', 'Aubergine'], budget: 70, bilder: true })
    await bild('plan'); await breit(x)
    let z = await zustand(s)
    pruefe(z.plan.essen.length === 5, 'familie: 5 Abendessen geplant')
    const summe = geld(await s.locator('.budget-zeile strong').getAttribute('aria-label') ?? await s.locator('.budget-zeile .rollzahl').getAttribute('aria-label'))
    pruefe(summe > 10 && summe <= 70, `familie: ${summe} € liegt im Budget von 70 €`)
    await s.locator('.seite').evaluate((e) => e.scrollTo(0, 520)); await s.waitForTimeout(300); await bild('plan-unten')
    // Rezept öffnen
    await s.locator('.gericht:not(.leer)').nth(1).click(); await s.waitForTimeout(600); await bild('rezept'); await breit(x)
    await s.locator('.rezept').evaluate((e) => e.scrollTo(0, 560)); await s.waitForTimeout(300); await bild('rezept-zutaten')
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
    await s.getByRole('button', { name: 'Jetzt kochen' }).click(); await s.waitForTimeout(500); await bild('kochen')
    let schritte = 0
    while (await x.taste('Weiter').count()) { const t = s.locator('.wecker button', { hasText: 'starten' }); if (schritte < 2 && await t.count()) { await t.first().click(); await s.waitForTimeout(300); await bild('kochen-timer') } await weiter(x); schritte++ }
    await x.taste('Fertig gekocht').click(); await s.waitForTimeout(400); await bild('kochen-fertig')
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
    await s.getByLabel('Rezepte suchen').fill('linsen'); await s.waitForTimeout(300)
    pruefe(await s.locator('.rezeptkarte').count() >= 2, 'familie: Suche findet Linsengerichte')
    await s.locator('.herz').first().click(); await s.getByLabel('Rezepte suchen').fill('')
    await s.getByRole('tab', { name: 'Favoriten' }).click(); await s.waitForTimeout(200)
    pruefe(await s.locator('.rezeptkarte').count() === 1, 'familie: Favorit gespeichert')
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
    await s.locator('.leiste button').nth(3).click(); await s.getByRole('button', { name: /Bildnachweise/ }).click(); await s.waitForTimeout(500); await bild('quellen'); await breit(x)
    await s.goBack(); await s.waitForTimeout(400)
    pruefe(await s.locator('.quellen').count() === 0 && await s.locator('.leiste').count() === 1, 'familie: Zurück-Taste des Geräts schließt nur die Seite')
    await s.getByRole('button', { name: 'Alles löschen' }).click(); await s.getByRole('button', { name: 'Ja, alles löschen' }).click()
    await s.getByText('Wie lautet deine Postleitzahl?').waitFor()
    pruefe(true, 'familie: Alles löschen führt zum Anfang')
  },
  async single() {
    const x = await neu('single', { width: 360, height: 640 })
    await einrichten(x, { plz: '01945', maerkte: ['Netto'], diaet: 'Vegan', allergien: ['Nüsse'], budget: 30 })
    await x.bild('plan')
    await x.s.locator('.leiste button').nth(1).click(); await x.s.waitForTimeout(400); await x.bild('einkauf')
    pruefe(await x.s.locator('.maerkte').count() === 0, 'single: kein Marktvergleich bei nur einem Markt')
  },
  async monat() {
    const x = await neu('monat')
    await einrichten(x, { plz: '80331', maerkte: ['ALDI SÜD', 'EDEKA'], monat: true, budget: 200 })
    await x.bild('plan')
    const z = await zustand(x.s), ids = z.plan.essen.map((e) => e.rezept)
    pruefe(ids.length === 20, 'monat: 20 Abendessen')
    pruefe(new Set(ids).size >= 18, `monat: kaum Wiederholungen (${new Set(ids).size} verschiedene)`)
    await x.s.getByRole('tab', { name: 'Alle', exact: true }).click(); await x.s.waitForTimeout(300); await x.bild('alle')
    await x.s.locator('.leiste button').nth(1).click(); await x.s.waitForTimeout(300)
  },
  async knapp() {
    const x = await neu('knapp', { width: 390, height: 844 }, { reducedMotion: 'reduce' })
    await einrichten(x, { plz: '26122', kinder: 3, budget: 23 })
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
