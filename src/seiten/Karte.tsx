import { useEffect, useRef, useState } from 'react'
import umriss from '../daten/umriss.json'
import { KettenKachel } from '../bausteine/Bausteine'
import { mehrzahl } from '../logik/format'
import { laedenBei, orteBei, type Laden } from '../logik/geo'
import type { Profil } from '../logik/typen'

type Linie = Float64Array
const entpacke = (ringe: number[][], teiler: number): Linie[] =>
  ringe.map((r) => { const a = new Float64Array(r.length); let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; a[i] = x / teiler; a[i + 1] = y / teiler } return a })
const LAND = entpacke(umriss.land, 10), DE = entpacke(umriss.de, 100)

const RAD = Math.PI / 180
const weich = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const misch = (a: number, b: number, t: number) => a + (b - a) * t
const zwischen = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)))

const DAUER_FLUG = 3400

/** Flug vom Globus zum Ort, danach springen die Märkte der Umgebung auf. */
export function Karte({ profil, fertig }: { profil: Profil; fertig: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [daten, setDaten] = useState<{ laeden: Laden[]; km: number } | null>(null)
  const [gelandet, setGelandet] = useState(false)
  const [gezeigt, setGezeigt] = useState(0)
  const orte = useRef<{ name: string; lat: number; lon: number }[]>([])
  const radius = useRef(5)
  const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const schluss = useRef(fertig)
  schluss.current = fertig

  useEffect(() => {
    let weg = false
    laedenBei(profil).then(async (d) => {
      const nah = await orteBei(profil, d.km)
      if (weg) return
      radius.current = d.km
      orte.current = nah
      setDaten(d)
    }).catch(() => !weg && setDaten({ laeden: [], km: 5 }))
    return () => { weg = true }
  }, [profil])

  useEffect(() => {
    const c = canvas.current!, x = c.getContext('2d')!
    const dpr = Math.min(2, devicePixelRatio || 1), b = c.clientWidth, h = c.clientHeight
    c.width = b * dpr; c.height = h * dpr
    const sterne = Array.from({ length: 70 }, (_, i) => [((i * 7919) % 1000) / 1000 * b, ((i * 104729) % 1000) / 1000 * h, (i % 3) * 0.35 + 0.4])
    let bild = 0
    const los = performance.now()
    const male = (jetzt: number) => {
      const t = ruhig ? 1 : Math.min(1, (jetzt - los) / DAUER_FLUG), e = weich(zwischen(t, 0.1, 1))
      // Mittelpunkt dreht sich zum Ort, der Maßstab wächst exponentiell bis zur Umgebung
      const lat0 = misch(18, profil.lat, weich(zwischen(t, 0, 0.55))), lon0 = misch(-55, profil.lon, weich(zwischen(t, 0, 0.55)))
      const ende = (b / 2 / (radius.current * 1.12)) * 6371, massstab = b * 0.4 * (ende / (b * 0.4)) ** e
      const s0 = Math.sin(lat0 * RAD), c0 = Math.cos(lat0 * RAD)
      const punkt = (lon: number, lat: number): [number, number, boolean] => {
        const l = (lon - lon0) * RAD, s = Math.sin(lat * RAD), k = Math.cos(lat * RAD), px = k * Math.sin(l), py = c0 * s - s0 * k * Math.cos(l), vorn = s0 * s + c0 * k * Math.cos(l)
        if (vorn >= 0) return [b / 2 + px * massstab, h / 2 - py * massstab, true]
        const n = Math.hypot(px, py) || 1
        return [b / 2 + (px / n) * massstab, h / 2 - (py / n) * massstab, false]
      }
      const ringe = (linien: Linie[]) => {
        x.beginPath()
        for (const r of linien) {
          let sichtbar = false
          const p: [number, number][] = []
          for (let i = 0; i < r.length; i += 2) { const q = punkt(r[i], r[i + 1]); sichtbar ||= q[2]; p.push([q[0], q[1]]) }
          if (!sichtbar) continue
          p.forEach(([a, d], i) => (i ? x.lineTo(a, d) : x.moveTo(a, d)))
          x.closePath()
        }
      }
      x.setTransform(dpr, 0, 0, dpr, 0, 0)
      x.fillStyle = '#0b1020'; x.fillRect(0, 0, b, h)
      x.fillStyle = '#fff'
      for (const [a, d, g] of sterne) { x.globalAlpha = g * (1 - zwischen(t, 0.25, 0.45)); x.fillRect(a, d, 1.4, 1.4) }
      x.globalAlpha = 1
      // Meer
      const gross = Math.min(massstab, b * 6), m = x.createRadialGradient(b / 2 - gross * 0.3, h / 2 - gross * 0.35, gross * 0.1, b / 2, h / 2, gross)
      m.addColorStop(0, '#5aa9dd'); m.addColorStop(1, '#1f5f9e')
      x.fillStyle = m; x.beginPath(); x.arc(b / 2, h / 2, massstab, 0, 7); x.fill()
      x.save(); x.beginPath(); x.arc(b / 2, h / 2, massstab, 0, 7); x.clip()
      x.fillStyle = '#86b774'; ringe(LAND); x.fill()
      const de = zwischen(t, 0.35, 0.6)
      if (de > 0) { x.globalAlpha = de; x.fillStyle = '#b5d89a'; ringe(DE); x.fill(); x.strokeStyle = '#ffffffcc'; x.lineWidth = 1.2; x.stroke(); x.globalAlpha = 1 }
      if (massstab < b * 2) { // Schatten am Rand der Kugel
        const s = x.createRadialGradient(b / 2 - massstab * 0.35, h / 2 - massstab * 0.35, massstab * 0.5, b / 2, h / 2, massstab)
        s.addColorStop(0, '#0000'); s.addColorStop(1, '#00082a99'); x.fillStyle = s; x.fillRect(0, 0, b, h)
      }
      x.restore()
      // Umgebung: eigene, schlichte Karte mit Entfernungsringen und Ortsnamen
      const nah = zwischen(t, 0.84, 1)
      if (nah > 0) {
        x.globalAlpha = nah; x.fillStyle = '#e9f1de'; x.fillRect(0, 0, b, h)
        const proKm = massstab / 6371
        x.strokeStyle = '#b9d0a4'; x.lineWidth = 1.5; x.setLineDash([3, 6]); x.font = '600 11px -apple-system, sans-serif'; x.textAlign = 'center'
        const stufe = radius.current <= 3 ? 1 : radius.current <= 8 ? 2 : radius.current <= 12 ? 4 : 10
        for (let k = stufe; k <= radius.current * 1.3; k += stufe) {
          x.beginPath(); x.arc(b / 2, h / 2, k * proKm, 0, 7); x.stroke()
          x.fillStyle = '#7f9a6a'; x.fillText(`${k} km`, b / 2, h / 2 + k * proKm - 5)
        }
        x.setLineDash([]); x.font = '600 13px -apple-system, sans-serif'; x.fillStyle = '#5c7350'
        const belegt: [number, number, number][] = [[b / 2, h / 2, 60]]
        for (const o of orte.current.slice(0, 80)) {
          const [a, d] = punkt(o.lon, o.lat), w = x.measureText(o.name).width / 2 + 6
          if (a < w || a > b - w || d < 20 || d > h - 14 || belegt.some(([p, q, r]) => Math.abs(p - a) < r + w && Math.abs(q - d) < 20) || Array.from({ length: 6 }, (_, k) => h / 2 + (k + 1) * stufe * proKm).some((q) => Math.abs(a - b / 2) < w + 16 && Math.abs(q - 5 - d) < 14) || o.name === profil.ort) continue
          belegt.push([a, d, w]); x.fillText(o.name, a, d)
        }
        x.globalAlpha = 1
      }
      // Standort
      const sicht = zwischen(t, 0.4, 0.55)
      if (sicht > 0) {
        const puls = ruhig ? 0.5 : (jetzt / 1400) % 1
        x.globalAlpha = sicht * (1 - puls) * 0.5; x.fillStyle = '#2f7d4f'; x.beginPath(); x.arc(b / 2, h / 2, 10 + puls * 30, 0, 7); x.fill()
        x.globalAlpha = sicht; x.fillStyle = '#fff'; x.beginPath(); x.arc(b / 2, h / 2, 11, 0, 7); x.fill()
        x.fillStyle = '#2f7d4f'; x.beginPath(); x.arc(b / 2, h / 2, 7.5, 0, 7); x.fill(); x.globalAlpha = 1
      }
      if (t >= 1) setGelandet(true)
      bild = requestAnimationFrame(male)
    }
    bild = requestAnimationFrame(male)
    return () => cancelAnimationFrame(bild)
  }, [profil, ruhig])

  // Märkte nacheinander zeigen: erst die nächste Filiale jeder Kette, ohne Überlappung
  const pins = (() => {
    if (!daten) return []
    const proKm = 50 / (daten.km * 1.12), gesehen = new Set<string>(), ergebnis: { l: Laden; x: number; y: number }[] = []
    for (const l of [...daten.laeden].sort((a, b) => a.km - b.km)) {
      if (gesehen.has(l.kette)) continue
      const dx = (l.lon - profil.lon) * 111.32 * Math.cos(profil.lat * RAD) * proKm, dy = (l.lat - profil.lat) * 110.57 * proKm * 0.86
      const p = { l, x: 50 + dx, y: 50 - dy }
      if (p.x < 8 || p.x > 92 || p.y < 12 || p.y > 96 || ergebnis.some((q) => Math.abs(q.x - p.x) < 12 && Math.abs(q.y - p.y) < 9)) continue
      gesehen.add(l.kette); ergebnis.push(p)
      if (ergebnis.length >= 14) break
    }
    return ergebnis
  })()
  const zahl = daten?.laeden.length ?? 0
  useEffect(() => {
    if (!gelandet || !daten) return
    let i = 0
    const schritt = ruhig ? 60 : 130, uhr = setInterval(() => { setGezeigt(++i); if (i > pins.length) clearInterval(uhr) }, schritt)
    const ende = setTimeout(() => schluss.current(), pins.length * schritt + 1900)
    return () => { clearInterval(uhr); clearTimeout(ende) }
  }, [gelandet, daten, ruhig])
  const gezaehlt = gelandet && pins.length ? Math.round(zahl * Math.min(1, gezeigt / pins.length)) : 0

  return (
    <div className="karte" role="button" tabIndex={0} aria-label="Karte überspringen" onClick={fertig} onKeyDown={(e) => e.key === 'Enter' && fertig()}>
      <div className="karte-feld">
        <canvas ref={canvas} />
        {gelandet && pins.slice(0, gezeigt).map((p) => <span key={p.l.kette} className="pin" style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: Math.round(p.y) }}><KettenKachel id={p.l.kette} klein /></span>)}
      </div>
      <p aria-live="polite">{gelandet ? profil.ort : `Suche ${profil.plz} …`}<small>{gelandet && daten ? (zahl ? `${mehrzahl(gezaehlt, 'Supermarkt', 'Supermärkte')} in der Nähe` : 'Keine Märkte im Umkreis gefunden') : '\u00a0'}</small></p>
    </div>
  )
}
