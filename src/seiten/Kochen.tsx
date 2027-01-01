import { useEffect, useMemo, useRef, useState } from 'react'
import { Herz, Icon, RundTaste, Taste, Zeichen } from '../bausteine/Bausteine'
import { KATALOG, REZEPT } from '../logik/daten'
import { menge, schrittText, zeitenIn } from '../logik/format'
import { schalteFavorit, setzeGekocht, useSpeicher } from '../logik/speicher'
import type { Platz } from '../logik/typen'
import { useWeg, zurueck } from '../logik/weg'

interface Wecker { schluessel: string; name: string; ende: number; gemeldet?: boolean }
const uhrzeit = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`

let ton: AudioContext | null = null
function klingeln() {
  try {
    if (!ton) return
    for (let i = 0; i < 3; i++) {
      const o = ton.createOscillator(), g = ton.createGain(), t = ton.currentTime + i * 0.38
      o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
      o.connect(g).connect(ton.destination); o.start(t); o.stop(t + 0.32)
    }
  } catch { /* ohne Ton */ }
  try { navigator.vibrate?.([200, 100, 200]) } catch { /* ohne Vibration */ }
}

/** Wörter, an denen eine Zutat im Schritt zu erkennen ist */
const stamm = (name: string) => name.toLowerCase().replace(/,.*$/, '').split(/[\s-]+/).filter((w) => w.length > 3).map((w) => w.slice(0, Math.max(4, w.length - 2)))

export function Kochen({ id, platz, portionen }: { id: string; platz?: Platz; portionen: number }) {
  const r = REZEPT[id], f = portionen / r.portionen, [i, setI] = useState(0), [wecker, setWecker] = useState<Wecker[]>([]), [jetzt, setJetzt] = useState(Date.now())
  const favorit = useSpeicher((s) => s.favoriten.includes(id))
  const schritte = useMemo(() => [...r.schritte, ...(r.anrichten ? [r.anrichten] : [])].map((s) => schrittText(s, f)), [r, f]), anrichten = !!r.anrichten && i === r.schritte.length
  const fertig = i >= schritte.length, rolle = useRef<HTMLDivElement>(null)
  useEffect(() => { rolle.current?.scrollTo(0, 0) }, [i])

  useEffect(() => { // Bildschirm bleibt beim Kochen an, wenn der Browser es erlaubt
    let sperre: { release: () => Promise<void> } | null = null, weg = false
    const an = async () => { try { const s = await (navigator as unknown as { wakeLock?: { request: (x: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen'); if (weg) void s?.release(); else sperre = s ?? null } catch { /* nicht erlaubt */ } }
    void an()
    const sicht = () => document.visibilityState === 'visible' && void an()
    document.addEventListener('visibilitychange', sicht)
    return () => { weg = true; document.removeEventListener('visibilitychange', sicht); sperre?.release().catch(() => {}) }
  }, [])
  const laeuft = wecker.some((w) => !w.gemeldet)
  useEffect(() => {
    if (!laeuft) return
    const uhr = setInterval(() => {
      const t = Date.now()
      setJetzt(t)
      setWecker((alle) => { if (!alle.some((w) => !w.gemeldet && w.ende <= t)) return alle; klingeln(); return alle.map((w) => (w.ende <= t ? { ...w, gemeldet: true } : w)) })
    }, 250)
    return () => clearInterval(uhr)
  }, [laeuft])

  const stelle = (schluessel: string, name: string, sekunden: number) => {
    try { ton ??= new AudioContext(); void ton.resume() } catch { /* ohne Ton */ }
    setJetzt(Date.now())
    setWecker((w) => (w.some((x) => x.schluessel === schluessel) ? w.filter((x) => x.schluessel !== schluessel) : [...w, { schluessel, name, ende: Date.now() + sekunden * 1000 }]))
  }
  const zeige = (w: Wecker) => <button key={w.schluessel} type="button" className={w.gemeldet ? 'fertig' : 'laeuft'} aria-label={`Timer ${w.name} beenden`} onClick={() => setWecker((a) => a.filter((x) => x !== w))}><Zeichen name="uhr" groesse={20} />{w.gemeldet ? `${w.name}: fertig!` : `${w.name} · ${uhrzeit(Math.ceil((w.ende - jetzt) / 1000))}`}</button>

  if (fertig) return (
    <div className="huelle darueber kochen">
      <div className="kochen-kopf"><RundTaste name="zurueck" text="Zurück" onClick={() => setI(i - 1)} /><span style={{ flex: 1 }} /><RundTaste name="zu" text="Schließen" onClick={() => zurueck()} /></div>
      <div className="kochen-mitte mitte" style={{ display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 10 }}>
        <Icon name="party" groesse={96} /><h1 style={{ fontSize: 32 }}>Guten Appetit!</h1><p className="leise">{r.reste}</p>
        <button type="button" className="taste leise schmal" style={{ marginTop: 16 }} aria-pressed={favorit} onClick={() => schalteFavorit(id)}><Herz voll={favorit} />{favorit ? 'Ist ein Favorit' : 'Hat geschmeckt? Merken'}</button>
      </div>
      <div className="kochen-fuss"><Taste onClick={() => { if (platz) setzeGekocht(platz, true); zurueck(useWeg.getState().stapel.length) }}>Fertig</Taste></div>
    </div>
  )
  const text = schritte[i].toLowerCase()
  const hier = anrichten ? [] : r.je ? r.je[i].map((k) => r.zutaten[k]) : r.zutaten.filter((z) => !['salz', 'pfeffer'].includes(z.id) && stamm(KATALOG[z.id].name).some((w) => text.includes(w)))
  return (
    <div className="huelle darueber kochen">
      <div className="kochen-kopf"><RundTaste name="zu" text="Kochen beenden" onClick={() => zurueck()} /><div className="striche" role="progressbar" aria-label="Schritt" aria-valuemin={1} aria-valuemax={schritte.length} aria-valuenow={i + 1}>{schritte.map((_, k) => <i key={k} className={k <= i ? 'an' : ''} />)}</div></div>
      {wecker.some((w) => !w.schluessel.startsWith(`${i}:`)) && <div className="wecker laufend" style={{ marginTop: 14 }}>{wecker.filter((w) => !w.schluessel.startsWith(`${i}:`)).map(zeige)}</div>}
      <div className="kochen-mitte" ref={rolle}>
        <div className="kochen-schritt" key={i} aria-live="polite">
          <h1>{anrichten ? 'Anrichten' : `Schritt ${i + 1} von ${r.schritte.length}`}</h1>
          <p>{schritte[i]}</p>
          <div className="wecker">{zeitenIn(schritte[i]).map((z) => { const k = `${i}:${z.sekunden}`, w = wecker.find((x) => x.schluessel === k); return w ? zeige(w) : <button key={k} type="button" onClick={() => stelle(k, `Schritt ${i + 1}`, z.sekunden)}><Zeichen name="uhr" groesse={20} />{z.text} starten</button> })}</div>
          {hier.length > 0 && <div className="kochen-zutaten">{hier.map((z, k) => <span key={k}><Icon name={KATALOG[z.id].icon} groesse={26} /><b>{menge(z.menge * f, z.einheit)}</b>{KATALOG[z.id].name.replace(/,.*$/, '')}</span>)}</div>}
        </div>
      </div>
      <div className="kochen-fuss">{i > 0 && <Taste art="leise" onClick={() => setI(i - 1)}>Zurück</Taste>}<Taste onClick={() => setI(i + 1)}>{i === schritte.length - 1 ? 'Fertig gekocht' : 'Weiter'}</Taste></div>
    </div>
  )
}
