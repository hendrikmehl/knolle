import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import iconsJson from '../daten/icons.json'
import { KETTE } from '../logik/ketten'
import type { Rezept } from '../logik/typen'
import { zurueck } from '../logik/weg'

const BASIS = import.meta.env.BASE_URL
const { spalten, zeilen, icons } = iconsJson as { spalten: number; zeilen: number; icons: Record<string, number> }

/** Bildchen aus der gemeinsamen Grafik public/icons.webp */
export function Icon({ name, groesse = 32, className = '', lage }: { name: string; groesse?: number | string; className?: string; lage?: CSSProperties }) {
  const n = icons[name] ?? 0
  const stil: CSSProperties = {
    ...lage,
    width: groesse, height: groesse, backgroundImage: `url(${BASIS}icons.webp)`, backgroundSize: `${spalten * 100}% ${zeilen * 100}%`,
    backgroundPosition: `${((n % spalten) / (spalten - 1)) * 100}% ${(Math.floor(n / spalten) / (zeilen - 1)) * 100}%`,
  }
  return <span className={`icon ${className}`} style={stil} aria-hidden="true" />
}

const PFADE: Record<string, ReactNode> = {
  zurueck: <path d="M15 5l-7 7 7 7" />,
  weiter: <path d="M9 5l7 7-7 7" />,
  zu: <path d="M6 6l12 12M18 6L6 18" />,
  haken: <path d="M5 12.5l4.6 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  suche: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  tausch: <path d="M4 11a8 8 0 0 1 13.9-4.9L20 8.5M20 4v4.5h-4.5M20 13a8 8 0 0 1-13.9 4.9L4 15.5M4 20v-4.5h4.5" />,
  teilen: <path d="M12 15V4M8 7.5L12 3.5l4 4M6 11.5H5v9h14v-9h-1" />,
  loeschen: <path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5" />,
  wuerfel: <><rect x="4" y="4" width="16" height="16" rx="4.5" />{[[8.6, 8.6], [15.4, 8.6], [12, 12], [8.6, 15.4], [15.4, 15.4]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.35" fill="currentColor" stroke="none" />)}</>,
  liste: <path d="M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01" />,
  kalender: <path d="M5 6h14v13.500H5zM5 10.500h14M8.500 3.500V7M15.500 3.500V7" />,
  muell: <path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.500 11v5M13.500 11v5" />,
  uhr: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  flamme: <path d="M12 3c1 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.3 1.6 1.2 2.5 2 2.5C12 9 11 6 12 3z" />,
}
export function Zeichen({ name, groesse = 22, dicke = 2 }: { name: string; groesse?: number; dicke?: number }) {
  return <svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={dicke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PFADE[name]}</svg>
}
export const Herz = ({ voll }: { voll: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={voll ? '#e5484d' : 'none'} stroke={voll ? '#e5484d' : 'currentColor'} strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20.3S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.3c0 6.1-8.5 11-8.5 11z" />
  </svg>
)

export const Symbol = ({ groesse = 30 }: { groesse?: number }) => (
  <svg width={groesse} height={groesse} viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="15" fill="#2f7d4f" />
    <path d="M14 38c-2-10 6-15 15-18 10-3 20-1 22 9 2 11-6 19-18 20-10 1-17-2-19-11z" fill="#f0c36a" />
    <path d="M14 38c-2-10 6-15 15-18 3-1 6-1.400 9-1.300-9 2.500-17 8-17 18 0 4 2 8 6 11.300-7-.6-11.600-3.500-13-10z" fill="#f8dc9c" />
    <path d="M37 20c-1-6 2-10 9-11 0 6-3 10-9 11z" fill="#a9d977" /><path d="M36 20c-5-1-8-4-8-9 5 0 8 3 8 9z" fill="#8cc65a" />
    <circle cx="30" cy="34" r="2.300" fill="#a8772b" /><circle cx="42" cy="32" r="2.300" fill="#a8772b" />
    <path d="M32 40c2.600 2.600 6.400 2.200 8.400-.8" stroke="#a8772b" strokeWidth="2.400" strokeLinecap="round" fill="none" />
  </svg>
)
export const Marke = () => <div className="marke"><Symbol /><span>Knolle</span></div>

// Farbton des Hintergrunds nach dem, was im Mittelpunkt steht
const TON: Record<string, string> = { fisch: '#cfe3ea', gefluegel: '#f3e0bb', rind: '#efcfc4', schwein: '#f3d5cf', tofu: '#dbe6c9', huelsen: '#ecd9bf', 'milch-ei': '#f6e7b4' }
// Mitte (x, y) und Größe der bis zu vier Bilder, in Prozent des Tellers
const LAGE: Record<number, [number, number, number][]> = {
  1: [[50, 50, 58]], 2: [[38, 44, 46], [64, 60, 42]], 3: [[37, 39, 44], [66, 46, 36], [47, 69, 36]], 4: [[37, 38, 44], [66, 38, 34], [35, 69, 32], [63, 67, 37]],
}
/** Der angerichtete Teller: gezeichnet aus den wichtigsten Zutaten statt fotografiert */
export function Teller({ icons, ton = '#e9e3d6', dreh = 0, className = '' }: { icons: string[]; ton?: string; dreh?: number; className?: string }) {
  const lage = LAGE[Math.min(4, Math.max(1, icons.length))]
  return (
    <span className={`teller ${className}`} style={{ '--ton': ton } as CSSProperties} aria-hidden="true">
      <i>{icons.slice(0, 4).map((name, n) => {
        const [x, y, g] = lage[n], w = (dreh * Math.PI) / 180, dx = x - 50, dy = y - 50
        return <Icon key={name} name={name} groesse={`${g}%`} lage={{ left: `${50 + dx * Math.cos(w) - dy * Math.sin(w) - g / 2}%`, top: `${50 + dx * Math.sin(w) + dy * Math.cos(w) - g / 2}%` }} />
      })}</i>
    </span>
  )
}
export function RezeptTeller({ r, className }: { r: Rezept; className?: string }) {
  let z = 0
  for (const c of r.familie) z = (z * 31 + c.charCodeAt(0)) % 997
  return <Teller icons={r.teller} ton={TON[r.eiweissart]} dreh={[0, 90, 180, 270, 45, 315][z % 6]} className={className} />
}

/** Kachel in den Farben der Kette, mit dem Namen als Schrift statt Logo */
export function KettenKachel({ id, klein }: { id: string; klein?: boolean }) {
  const k = KETTE[id]
  const laenge = k.kurz.length
  return (
    <span className={klein ? 'kette klein' : 'kette'} style={{ background: k.farbe, color: k.schrift, fontSize: klein ? (laenge > 5 ? 8.5 : 10) : laenge > 6 ? 12 : laenge > 5 ? 13.5 : laenge > 4 ? 15 : 17 }}>
      {k.kurz}
      {k.akzent && <i style={{ background: k.akzent }} />}
    </span>
  )
}

/** Zahl, deren geänderte Ziffern weich einrollen */
export function RollZahl({ wert, schnell }: { wert: string; schnell?: boolean }) {
  const zeichen = [...wert]
  return (
    <span className={`rollzahl ${schnell ? 'schnell' : ''}`} aria-label={wert} role="text">
      {zeichen.map((z, i) => <span key={`${zeichen.length - i}${z}`} aria-hidden="true" className={/\d/.test(z) ? 'ziffer' : ''}>{z === ' ' ? '\u00a0' : z}</span>)}
    </span>
  )
}

export function Taste({ children, onClick, aus, art = 'voll', className = '' }: { children: ReactNode; onClick?: () => void; aus?: boolean; art?: 'voll' | 'leise' | 'rot'; className?: string }) {
  return <button type="button" className={`taste ${art} ${className}`} disabled={aus} onClick={onClick}>{children}</button>
}
export const RundTaste = ({ name, text, onClick, children }: { name?: string; text: string; onClick?: () => void; children?: ReactNode }) => (
  <button type="button" className="rund" aria-label={text} onClick={onClick}>{children ?? <Zeichen name={name!} />}</button>
)
export const Mehr = ({ onClick }: { onClick: () => void }) => <RundTaste text="Mehr" onClick={onClick}><span className="punkte" aria-hidden="true"><i /><i /><i /></span></RundTaste>

export const Schalter = ({ an, text, onChange }: { an: boolean; text: string; onChange: (x: boolean) => void }) => (
  <button type="button" role="switch" aria-checked={an} aria-label={text} className={`schalter ${an ? 'an' : ''}`} onClick={() => onChange(!an)}><i /></button>
)

export function Schieber({ wert, min, max, schritt = 1, text, onChange, ansage }: { wert: number; min: number; max: number; schritt?: number; text: string; ansage?: string; onChange: (x: number) => void }) {
  return (
    <input type="range" className="schieber" aria-label={text} aria-valuetext={ansage} min={min} max={max} step={schritt} value={wert}
      style={{ '--teil': `${((wert - min) / (max - min || 1)) * 100}%` } as CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
  )
}

export function Segment<T extends string>({ wert, punkte, onChange }: { wert: T; punkte: [T, string][]; onChange: (x: T) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { // gewählten Reiter ganz ins Bild schieben, ohne die Seite zu bewegen
    const r = ref.current, a = r?.querySelector<HTMLElement>('.aktiv')
    if (r && a) r.scrollTo({ left: a.offsetLeft - (r.clientWidth - a.clientWidth) / 2, behavior: 'smooth' })
  }, [wert])
  return <div ref={ref} className="segment" role="tablist">
    {punkte.map(([id, name]) => <button key={id} type="button" role="tab" aria-selected={wert === id} className={wert === id ? 'aktiv' : ''} onClick={() => onChange(id)}>{name}</button>)}
  </div>
}

export const Kaestchen = ({ an, rund }: { an: boolean; rund?: boolean }) => <span className={`kaestchen ${an ? 'an' : ''} ${rund ? 'rund-form' : ''}`}>{an && <Zeichen name="haken" groesse={15} dicke={3.2} />}</span>

export interface Wischaktion { text: string; icon: string; rot?: boolean; tu: () => void }
/** Zeile, die sich nach links ziehen lässt und dahinter Tasten zeigt. Nach rechts ziehen löst `rechts` aus. Mit Tastatur oder Vorleser erreicht man die Tasten direkt. */
export function Wischzeile({ aktionen, offen, onOffen, rechts, winken, className = '', children }: { aktionen: Wischaktion[]; offen: boolean; onOffen: (x: boolean) => void; rechts?: Wischaktion; winken?: boolean; className?: string; children: ReactNode }) {
  const breite = aktionen.length * 82, zug = useRef<{ x: number; y: number; von: number; aktiv: boolean } | null>(null), gezogen = useRef(false)
  const [d, setD] = useState<number | null>(null), x = d ?? (offen ? -breite : 0)
  const ende = () => {
    const z = zug.current
    zug.current = null
    if (z?.aktiv) { if (rechts && x > 72) rechts.tu(); onOffen(x < -breite * (z.von ? 0.7 : 0.3)) }
    setD(null)
  }
  return (
    <div className={`wisch ${className} ${winken ? 'winkt' : ''} ${x ? 'bewegt' : ''}`}>
      {rechts && <span className={`wisch-rechts ${x > 72 ? 'bereit' : ''}`} style={{ opacity: x > 0 ? 1 : 0 }} aria-hidden="true"><Zeichen name={rechts.icon} groesse={24} dicke={2.6} />{rechts.text}</span>}
      <div className="wisch-aktionen" style={{ width: breite, visibility: x < 0 || winken ? 'visible' : undefined }} onFocus={(e) => e.target.matches(':focus-visible') && onOffen(true)}>
        {aktionen.map((a) => <button key={a.text} type="button" className={a.rot ? 'rot' : ''} onClick={(e) => { e.currentTarget.blur(); onOffen(false); a.tu() }}><Zeichen name={a.icon} groesse={22} />{a.text}</button>)}
      </div>
      <div className="wisch-vorn" style={{ transform: x ? `translateX(${x}px)` : undefined, transition: d === null ? undefined : 'none' }}
        onPointerDown={(e) => { if (e.button) return; gezogen.current = false; zug.current = { x: e.clientX, y: e.clientY, von: offen ? -breite : 0, aktiv: false } }}
        onPointerMove={(e) => {
          const z = zug.current
          if (!z) return
          const dx = e.clientX - z.x, dy = e.clientY - z.y
          if (!z.aktiv) {
            if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { zug.current = null; return } // hier wird gescrollt
            if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return
            z.aktiv = gezogen.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
          }
          const neu = z.von + dx
          // über das Ende hinaus wird es zäh
          setD(neu < -breite ? -breite + (neu + breite) * 0.25 : neu > 0 ? (rechts ? Math.min(neu, 110) : neu * 0.15) : neu)
        }}
        onPointerUp={ende} onPointerCancel={() => { zug.current = null; setD(null) }}
        onClickCapture={(e) => { if (gezogen.current || offen) { e.preventDefault(); e.stopPropagation(); if (!gezogen.current) onOffen(false); gezogen.current = false } }}>
        {children}
      </div>
    </div>
  )
}

/** Karte, die von unten hereinfährt. Tippen daneben, Esc oder Herunterziehen schließt sie. */
export function Blatt({ titel, children, hoch }: { titel: string; children: ReactNode; hoch?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const zug = useRef<{ y: number; d: number } | null>(null)
  const [d, setD] = useState(0)
  useEffect(() => {
    const vorher = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const taste = (e: KeyboardEvent) => e.key === 'Escape' && zurueck()
    window.addEventListener('keydown', taste)
    return () => { window.removeEventListener('keydown', taste); vorher?.focus?.({ preventScroll: true }) }
  }, [])
  return (
    <div className="blatt-grund" onClick={(e) => e.target === e.currentTarget && zurueck()}>
      <div ref={ref} className={`blatt ${hoch ? 'hoch' : ''}`} role="dialog" aria-modal="true" aria-label={titel} tabIndex={-1} style={d ? { transform: `translateY(${d}px)`, transition: 'none' } : undefined}>
        <div className="blatt-kopf"
          onPointerDown={(e) => { if ((e.target as HTMLElement).closest('button')) return; zug.current = { y: e.clientY, d: 0 }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { if (zug.current) { zug.current.d = Math.max(0, e.clientY - zug.current.y); setD(zug.current.d) } }}
          onPointerUp={() => { if ((zug.current?.d ?? 0) > 90) zurueck(); zug.current = null; setD(0) }}
          onPointerCancel={() => { zug.current = null; setD(0) }}>
          <i className="griff" />
          <h2>{titel}</h2>
          <RundTaste name="zu" text="Schließen" onClick={() => zurueck()} />
        </div>
        <div className="blatt-inhalt">{children}</div>
      </div>
    </div>
  )
}

/** Seite mit Kopfzeile, deren kleiner Titel beim Scrollen erscheint */
export function Rollseite({ titel, rechts, links, children, fuss, darueber }: { titel: string; rechts?: ReactNode; links?: ReactNode; children: ReactNode; fuss?: ReactNode; darueber?: boolean }) {
  const [unten, setUnten] = useState(false)
  return (
    <div className={`huelle ${darueber ? 'darueber' : ''}`}>
      <div className="seite" onScroll={(e) => setUnten(e.currentTarget.scrollTop > 44)}>
        <header className={`kopf ${unten ? 'fest' : ''}`}>{links ?? <span />}<strong aria-hidden="true">{titel}</strong><div className="kopf-rechts">{rechts}</div></header>
        <h1 className={links ? 'grosstitel tief' : 'grosstitel'}>{titel}</h1>
        {children}
      </div>
      {fuss && <div className="fuss">{fuss}</div>}
    </div>
  )
}
