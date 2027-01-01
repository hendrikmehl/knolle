// Setzt eine Passwortabfrage vor die fertige Seite: PASSWORT=… node skripte/tuer.mjs [ordner]
// Programm und Gestaltung werden verschlüsselt (AES-GCM, Schlüssel aus dem Passwort) und erst im Browser
// wieder lesbar. Das hält Fremde von der Seite fern. Es versteckt nichts, was ohnehin im Repo steht.
import { createCipheriv, createHash, pbkdf2Sync, randomBytes } from 'node:crypto'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { WURZEL } from './lesen.mjs'

const RUNDEN = 600_000, SALZ = 'knolle-tuer-1' // fest, damit ein gemerkter Schlüssel neue Versionen übersteht
const ordner = process.argv[2] ?? join(WURZEL, 'dist'), passwort = (process.env.PASSWORT ?? '').normalize('NFC')
const ende = (text) => { console.error(text); process.exit(1) }
if ([...passwort].length < 10) ende('Das Passwort braucht mindestens 10 Zeichen.')

const seite = join(ordner, 'index.html'), html = readFileSync(seite, 'utf8')
const js = html.match(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"><\/script>/), css = html.match(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)">/)
if (!js || !css) ende(`${seite} ist keine frisch gebaute Seite.`)
const lies = (x) => readFileSync(join(ordner, x[1]), 'utf8')

const inhalt = gzipSync(JSON.stringify({ js: lies(js), css: lies(css) })), iv = randomBytes(12)
const c = createCipheriv('aes-256-gcm', pbkdf2Sync(passwort, SALZ, RUNDEN, 32, 'sha256'), iv)
const geheim = Buffer.concat([iv, c.update(inhalt), c.final(), c.getAuthTag()])
const datei = `assets/inhalt-${createHash('sha256').update(geheim).digest('hex').slice(0, 10)}.bin`
writeFileSync(join(ordner, datei), geheim)
for (const x of [js, css]) rmSync(join(ordner, x[1]))

const stil = `:root{color-scheme:light}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#f4f2ee;color:#1d1d1b;font:17px/1.45 system-ui,sans-serif}
#tuer{box-sizing:border-box;width:100%;max-width:380px;padding:24px;text-align:center}#tuer img{width:84px;border-radius:22px}#tuer h1{font-size:28px;letter-spacing:-.03em;margin:16px 0 4px}#tuer p{margin:0 0 20px;color:#6f6c66}
#tuer input,#tuer button{box-sizing:border-box;width:100%;min-height:54px;border-radius:16px;font:inherit}#tuer input{border:2px solid #d8d3ca;background:#fff;padding:0 16px}#tuer input:focus{outline:0;border-color:#1d1d1b}
#tuer button{margin-top:12px;border:0;background:#2e7d4f;color:#fff;font-weight:650}#tuer button:disabled{opacity:.6}#tuer [role=alert]{color:#b3261e;margin:12px 0 0;min-height:1.45em}`

/** läuft im Browser */
async function tuer(DATEI, SALZ, RUNDEN) {
  const form = document.getElementById('tuer'), feld = form.querySelector('input'), knopf = form.querySelector('button'), meldung = form.querySelector('[role=alert]'), MERK = 'knolle-tuer'
  const merke = (x) => { try { if (x) localStorage.setItem(MERK, x); else localStorage.removeItem(MERK) } catch { /* gesperrter Speicher */ } }
  const geheim = fetch(DATEI).then((r) => { if (!r.ok) throw new Error('Netz'); return r.arrayBuffer() }); geheim.catch(() => {})
  const oeffne = async (roh) => {
    const g = new Uint8Array(await geheim), key = await crypto.subtle.importKey('raw', roh, 'AES-GCM', false, ['decrypt'])
    const klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: g.slice(0, 12) }, key, g.slice(12)).catch(() => null)
    if (!klar) return false
    const { js, css } = await new Response(new Blob([klar]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
    document.head.append(Object.assign(document.createElement('style'), { textContent: css }))
    document.head.querySelector('#tuerstil').remove()
    form.outerHTML = '<div id="app"></div>'
    // nachgeladene Dateien liegen offen daneben, brauchen aus dem entschlüsselten Programm heraus aber die volle Adresse
    const ganz = js.replace(/import\((["'`])\.\/([\w.-]+\.js)\1\)/g, (_, q, n) => `import(${JSON.stringify(new URL(`assets/${n}`, document.baseURI).href)})`)
    await import(URL.createObjectURL(new Blob([ganz], { type: 'text/javascript' })))
    return true
  }
  const fehler = (e) => (e.message === 'Netz' || e instanceof TypeError ? 'Keine Verbindung. Lade die Seite neu.' : 'Dein Browser ist zu alt für diese Seite.')
  let gemerkt = null
  try { gemerkt = localStorage.getItem(MERK) } catch { /* gesperrter Speicher */ }
  if (gemerkt) try { if (await oeffne(Uint8Array.from(atob(gemerkt), (z) => z.charCodeAt(0)))) return; merke(null) } catch (e) { meldung.textContent = fehler(e) }
  form.hidden = false; feld.focus()
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); knopf.disabled = true; meldung.textContent = ''
    try {
      const wort = await crypto.subtle.importKey('raw', new TextEncoder().encode(feld.value.normalize('NFC')), 'PBKDF2', false, ['deriveBits'])
      const roh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(SALZ), iterations: RUNDEN }, wort, 256))
      if (await oeffne(roh)) { merke(btoa(String.fromCharCode(...roh))); return }
      meldung.textContent = 'Das Passwort stimmt nicht.'; feld.select()
    } catch (x) { meldung.textContent = fehler(x) }
    knopf.disabled = false
  })
}

writeFileSync(seite, html.replace(js[0], '').replace(css[0], `<meta name="robots" content="noindex" />\n    <style id="tuerstil">${stil}</style>`)
  .replace(/ *<meta name="claude:search"[^>]*>\n/, '')
  .replace('<div id="app"></div>', () => `<form id="tuer" hidden>
      <img src="./symbol-192.png" alt="" />
      <h1>Knolle</h1>
      <p>Diese Seite ist privat.</p>
      <input type="password" autocomplete="current-password" required placeholder="Passwort" aria-label="Passwort" />
      <button>Öffnen</button>
      <p role="alert"></p>
    </form>
    <script type="module">(${tuer})(${JSON.stringify(`./${datei}`)}, ${JSON.stringify(SALZ)}, ${RUNDEN})</script>`))
console.log(`Passwort steht davor: ${datei}, ${Math.round(geheim.length / 1024)} kB`)
