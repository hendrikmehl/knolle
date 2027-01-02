import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ABNEIGUNGEN, ALLERGENE, ARTEN, DIAETEN, GERAETE, KATALOG, KUECHEN, ZEITEN, ZIELE } from '../../logik/daten'
import { TAGE, TAGE_KURZ, heute } from '../../logik/datum'
import { euro, mehrzahl } from '../../logik/format'
import { findePlz, laedenBei, vorladen, type Laden } from '../../logik/geo'
import { KETTE, KETTEN, beiMarkt } from '../../logik/ketten'
import { MAHLNAME, kochplaetze, mahlText, proWoche } from '../../logik/mahl'
import { ZIELWERTE, los, passende, planeWoche, zielSumme } from '../../logik/planer'
import { STUFEN, istSalat } from '../../logik/skala.mjs'
import { artName, sortenFuer } from '../../logik/sorten'
import { GRUNDVORRAT, hauptmarkt } from '../../logik/speicher'
import type { Mahl, Profil } from '../../logik/typen'
import { portionen } from '../../logik/warenkorb'
import { Icon, Kaestchen, KettenKachel, RollZahl, Schalter, Schieber, Teller, Zeichen } from '../../bausteine/Bausteine'

type Setze = (x: Partial<Profil>) => void
export interface Frage {
  id: string
  titel: (p: Profil) => string
  unter?: (p: Profil) => string
  /** darf mit „Weiter" verlassen werden */
  gueltig?: (p: Profil) => boolean
  /** noch nichts gewählt: Taste heißt „Überspringen" */
  leer?: (p: Profil) => boolean
  /** was die Taste stattdessen sagt, solange nichts gewählt ist */
  ohne?: string
  Rumpf: (x: { p: Profil; setze: Setze }) => ReactNode
}

const um = <T,>(liste: T[], x: T) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x])
const Ecke = ({ nein }: { nein?: boolean }) => <span className="ecke"><Zeichen name={nein ? 'zu' : 'haken'} groesse={13} dicke={3.4} /></span>

// ---------------------------------------------------------------- Postleitzahl
function Plz({ p, setze }: { p: Profil; setze: Setze }) {
  const [falsch, setFalsch] = useState('')
  const plz = useRef(p.plz)
  plz.current = p.plz
  const tippe = async (z: string) => {
    const neu = z === 'weg' ? plz.current.slice(0, -1) : (plz.current + z).slice(0, 5)
    if (neu === plz.current) return
    plz.current = neu
    setFalsch('')
    setze({ plz: neu, ort: '' })
    if (neu.length < 5) return
    try {
      const t = await findePlz(neu)
      if (plz.current !== neu) return
      if (t) setze({ plz: neu, ort: t.ort, lat: t.lat, lon: t.lon })
      else setFalsch('Diese Postleitzahl gibt es nicht. Tippst du sie noch mal?')
    } catch { setFalsch('Die Ortsdaten laden gerade nicht. Lösch eine Ziffer und versuch es noch mal oder überspring die Frage.') }
  }
  const aktuell = useRef(tippe)
  aktuell.current = tippe
  useEffect(() => {
    vorladen()
    const taste = (e: KeyboardEvent) => { if (/^\d$/.test(e.key)) aktuell.current(e.key); else if (e.key === 'Backspace') aktuell.current('weg') }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [])
  return (
    <>
      <div className={`plz ${falsch ? 'falsch' : ''}`} role="img" aria-label={`Postleitzahl ${p.plz || 'leer'}`}>
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={i === p.plz.length ? 'dran' : ''}>{p.plz[i] ?? ''}</span>)}
      </div>
      <p className="mitte leise" style={{ marginTop: 14, minHeight: 24 }} aria-live="polite">{falsch ? <span style={{ color: 'var(--rot)' }}>{falsch}</span> : p.ort}</p>
      <div className="tastenfeld">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'weg'].map((z, i) => (
          <button key={i} type="button" className={z ? '' : 'leer'} disabled={!z} aria-label={z === 'weg' ? 'Löschen' : z} onClick={() => tippe(z)}>{z === 'weg' ? <Zeichen name="loeschen" groesse={27} /> : z}</button>
        ))}
      </div>
    </>
  )
}

// ---------------------------------------------------------------- Supermärkte
function Maerkte({ p, setze }: { p: Profil; setze: Setze }) {
  const [laeden, setLaeden] = useState<Laden[] | null>(null)
  const [fehler, setFehler] = useState(false)
  const [alle, setAlle] = useState(false)
  useEffect(() => {
    if (!p.ort) { setLaeden([]); return } // ohne Postleitzahl gibt es keine Märkte in der Nähe, dafür gleich alle zur Auswahl
    let weg = false
    laedenBei(p).then((x) => !weg && setLaeden(x.laeden)).catch(() => !weg && setFehler(true))
    return () => { weg = true }
  }, [p.lat, p.lon])
  const nah = useMemo(() => {
    const m = new Map<string, number>()
    for (const l of laeden ?? []) if (!m.has(l.kette)) m.set(l.kette, l.km)
    return m
  }, [laeden])
  if (!laeden && !fehler) return <p className="leise">Märkte werden gesucht …</p>
  const gezeigt = [...new Set([...nah.keys(), ...p.ketten])], andere = KETTEN.filter((k) => !gezeigt.includes(k.id))
  const kachel = (id: string) => (
    <button key={id} type="button" className={`kachel ${p.ketten.includes(id) ? 'an' : ''}`} aria-pressed={p.ketten.includes(id)} onClick={() => setze({ ketten: um(p.ketten, id) })}>
      {p.ketten.includes(id) && <Ecke />}
      <KettenKachel id={id} />
      <span>{KETTE[id].name}{nah.has(id) && <><br /><small>{nah.get(id)! < 0.95 ? `${Math.max(1, Math.round(nah.get(id)! * 10)) * 100} m` : `${nah.get(id)!.toFixed(1).replace('.', ',')} km`}</small></>}</span>
    </button>
  )
  return (
    <>
      {fehler && <p className="warnung">Die Marktdaten laden gerade nicht. Wähl deine Märkte einfach selbst aus.</p>}
      <div className="kacheln">
        {gezeigt.map(kachel)}
        {alle || fehler || !p.ort ? andere.map((k) => kachel(k.id)) : (
          <button type="button" className="kachel" onClick={() => setAlle(true)}><Icon name="store" groesse={42} /><span>Anderer Markt</span></button>
        )}
      </div>
      {!p.ketten.length && <p className="fussnote">Ohne Auswahl rechnet Knolle mit Durchschnittspreisen.</p>}
      {p.ketten.length > 1 && <p className="fussnote">{KETTE[p.ketten[0]].name} ist dein Hauptmarkt. In der Einkaufsliste kannst du die Märkte vergleichen und wechseln.</p>}
    </>
  )
}

// ---------------------------------------------------------------- Personen
function Zaehler({ text, wert, min, max, onChange }: { text: string; wert: number; min: number; max: number; onChange: (x: number) => void }) {
  return (
    <div className="zaehler">
      <span className="leise">{text}</span>
      <div>
        <button type="button" aria-label={`Weniger: ${text}`} disabled={wert <= min} onClick={() => onChange(wert - 1)}><Zeichen name="minus" /></button>
        <strong><RollZahl wert={String(wert)} /></strong>
        <button type="button" aria-label={`Mehr: ${text}`} disabled={wert >= max} onClick={() => onChange(wert + 1)}><Zeichen name="plus" /></button>
      </div>
    </div>
  )
}

const Liste = <T extends string | number>({ punkte, an, mehrere, onWahl }: { punkte: [T, string, string, string?][]; an: (x: T) => boolean; mehrere?: boolean; onWahl: (x: T) => void }) => (
  <div className="wahl" role={mehrere ? 'group' : 'radiogroup'}>
    {punkte.map(([id, name, icon, dazu]) => (
      <button key={id} type="button" role={mehrere ? 'checkbox' : 'radio'} aria-checked={an(id)} className={an(id) ? 'an' : ''} onClick={() => onWahl(id)}>
        <Icon name={icon} groesse={36} /><span>{name}{dazu && <small>{dazu}</small>}</span><Kaestchen an={an(id)} rund={!mehrere} />
      </button>
    ))}
  </div>
)

// ---------------------------------------------------------------- Mahlzeiten
/** Eine Mahlzeit an- oder ausschalten und ihre Tage wählen */
function Mahlzeit({ mahl, icon, tage, onChange }: { mahl: Mahl; icon: string; tage: number[]; onChange: (x: number[]) => void }) {
  const [an, setAn] = useState(tage.length > 0), gemerkt = useRef(tage.length ? tage : [0, 1, 2, 3, 4])
  const waehle = (neu: number[]) => { if (neu.length) gemerkt.current = neu; onChange(neu) }
  const name = MAHLNAME[mahl]
  return (
    <section className={`kasten ${an ? 'an' : ''}`} aria-label={name}>
      <div><Icon name={icon} groesse={36} /><span>{name}<small>{!an ? 'Nicht planen' : tage.length ? `An ${mehrzahl(tage.length, 'Tag', 'Tagen')}` : 'Wähl mindestens einen Tag'}</small></span>
        <Schalter text={name} an={an} onChange={(x) => { setAn(x); onChange(x ? gemerkt.current : []) }} /></div>
      {an && <div className="tage">{TAGE_KURZ.map((t, i) => <button key={t} type="button" aria-label={`${name} am ${TAGE[i]}`} aria-pressed={tage.includes(i)} className={tage.includes(i) ? 'an' : ''} onClick={() => waehle(um(tage, i).sort())}>{t}<Kaestchen an={tage.includes(i)} /></button>)}</div>}
    </section>
  )
}

// ---------------------------------------------------------------- Vorlieben
const Abneigungen = ({ p, setze }: { p: Profil; setze: Setze }) => (
  <div className="kacheln vier">
    {ABNEIGUNGEN.map(([id, name, icon]) => {
      const an = p.abneigungen.includes(id)
      return <button key={id} type="button" className={`kachel ${an ? 'nein' : ''}`} aria-pressed={an} onClick={() => setze({ abneigungen: um(p.abneigungen, id) })}>{an && <Ecke nein />}<Icon name={icon} groesse={40} /><b>{name}</b></button>
    })}
  </div>
)
/** Womit jemand öfter kochen will: erst was es gibt, dann wie gekocht wird. Länderküchen nur auf Nachfrage. */
function Gern({ p, setze }: { p: Profil; setze: Setze }) {
  const [laender, setLaender] = useState(() => KUECHEN.some((k) => p.kuechen.includes(k.id)))
  const waehle = (id: string) => setze({ kuechen: um(p.kuechen, id) })
  return (
    <>
      <Liste mehrere punkte={[...sortenFuer(p.diaet), ...ARTEN].map(([id, name, icon, dazu]): [string, string, string, string] => [id, name, icon, dazu])} an={(x) => p.kuechen.includes(x)} onWahl={waehle} />
      {laender ? (
        <><h2 className="zwischen">Aus diesen Ländern</h2>
          <div className="kacheln">{KUECHEN.map((k) => <button key={k.id} type="button" className={`kachel bild ${p.kuechen.includes(k.id) ? 'an' : ''}`} aria-pressed={p.kuechen.includes(k.id)} onClick={() => waehle(k.id)}>{p.kuechen.includes(k.id) && <Ecke />}<Teller icons={KUECHENTELLER[k.id][1]} ton={KUECHENTELLER[k.id][0]} /><b>{k.name}</b></button>)}</div></>
      ) : <p className="mitte"><button type="button" className="textknopf" onClick={() => setLaender(true)}>Nach Ländern auswählen</button></p>}
    </>
  )
}
export const gernNamen = (p: Profil) => p.kuechen.map((id) => artName(id) ?? KUECHEN.find((k) => k.id === id)?.name).filter(Boolean).join(', ')
export const nichtNamen = (p: Profil) => ABNEIGUNGEN.filter(([id]) => p.abneigungen.includes(id)).map((x) => x[1]).join(', ')
/** Die meisten haben keine besonderen Vorlieben. Deshalb ist hier erst einmal nichts anzukreuzen: Wer etwas loswerden will, klappt es auf. */
function Vorlieben({ p, setze }: { p: Profil; setze: Setze }) {
  const [auf, setAuf] = useState<string | null>(null)
  const teil = (id: string, icon: string, name: string, gewaehlt: string, beispiel: string, Rumpf: typeof Gern) => (
    <section className={`klappe ${auf === id ? 'auf' : ''}`}>
      <button type="button" aria-expanded={auf === id} onClick={() => setAuf(auf === id ? null : id)}><Icon name={icon} groesse={32} /><span>{name}<small className={gewaehlt ? 'gewaehlt' : ''}>{gewaehlt || beispiel}</small></span><Zeichen name="weiter" groesse={18} /></button>
      {auf === id && <div className="klappe-inhalt"><Rumpf p={p} setze={setze} /></div>}
    </section>
  )
  return (
    <div className="klappen">
      {teil('nicht', 'mushroom', 'Etwas mag ich gar nicht', nichtNamen(p), 'Zum Beispiel Pilze, Fisch oder Koriander', Abneigungen)}
      {teil('gern', 'pasta', 'Etwas will ich besonders oft', gernNamen(p), 'Zum Beispiel Nudeln, Aufläufe oder Hausmannskost', Gern)}
    </div>
  )
}

// ---------------------------------------------------------------- Vorrat
const VORRAT = Object.values(KATALOG).filter((p) => p.vorrat).sort((a, b) => (a.vorrat === b.vorrat ? 0 : a.vorrat === 'basis' ? -1 : 1))
function Vorrat({ p, setze }: { p: Profil; setze: Setze }) {
  const [suche, setSuche] = useState('')
  const s = suche.trim().toLowerCase(), basis = GRUNDVORRAT.every((id) => p.vorrat.includes(id))
  const treffer = s ? Object.values(KATALOG).filter((x) => x.name.toLowerCase().includes(s)) : [...VORRAT, ...Object.values(KATALOG).filter((x) => !x.vorrat && p.vorrat.includes(x.id))]
  return (
    <>
      <label className="suchfeld"><Zeichen name="suche" groesse={20} /><input type="search" placeholder="Zutat suchen" aria-label="Zutat suchen" value={suche} onChange={(e) => setSuche(e.target.value)} /></label>
      {!s && (
        <div className="wahl" style={{ margin: '12px 0' }}>
          <button type="button" role="checkbox" aria-checked={basis} className={basis ? 'an' : ''} onClick={() => setze({ vorrat: basis ? p.vorrat.filter((x) => !GRUNDVORRAT.includes(x)) : [...new Set([...p.vorrat, ...GRUNDVORRAT])] })}>
            <Icon name="basket" groesse={36} /><span>Grundausstattung ist da</span><Kaestchen an={basis} />
          </button>
        </div>
      )}
      <div className="kacheln" style={{ marginTop: 12 }}>
        {treffer.map((x) => (
          <button key={x.id} type="button" className={`kachel ${p.vorrat.includes(x.id) ? 'an' : ''}`} aria-pressed={p.vorrat.includes(x.id)} onClick={() => setze({ vorrat: um(p.vorrat, x.id) })}>
            {p.vorrat.includes(x.id) && <Ecke />}<Icon name={x.icon} groesse={46} /><span>{x.name.split(',')[0]}</span>
          </button>
        ))}
      </div>
      {!treffer.length && <p className="mitte leise" style={{ marginTop: 30 }}>„{suche}" kommt in unseren Rezepten nicht vor.</p>}
    </>
  )
}

// ---------------------------------------------------------------- Wie ausgefallen
function Ausgefallen({ p, setze }: { p: Profil; setze: Setze }) {
  const [, name, text] = STUFEN[p.ausgefallen - 1]
  // Echte Gerichte, die zu den bisherigen Angaben passen. So sieht man sofort, was eine Stufe bedeutet.
  const moeglich = useMemo(() => passende(p).filter((r) => !istSalat(r)), [p.diaet, p.allergene, p.abneigungen, p.zeit, p.geraete, p.kinder, p.kindgerecht])
  const beispiele = useMemo(() => {
    const da = new Set<string>()
    return moeglich.map((r) => ({ r, n: Math.abs(r.ausgefallen - p.ausgefallen) * 2 - (r.kueche === 'deutsch' || p.kuechen.includes(r.kueche) ? 0.3 : 0) - (p.ausgefallen <= 3 ? r.bekannt * 0.8 + (r.grund ? 0 : 0.4) : 0) + los(r.id) * 0.8 })).sort((a, b) => a.n - b.n)
      .filter(({ r }) => { const k = r.grund ?? r.familie; return !da.has(k) && !!da.add(k) }).slice(0, 4).map((x) => x.r)
  }, [moeglich, p.ausgefallen, p.kuechen])
  return (
    <>
      <div className="mitte stufe"><h2>{name}</h2><p className="leise">{text}</p></div>
      <Schieber text="Wie ausgefallen" ansage={name} min={1} max={5} wert={p.ausgefallen} onChange={(ausgefallen) => setze({ ausgefallen })} />
      <div className="enden"><span>Klassisch</span><span>Ausgefallen</span></div>
      <h2 className="zwischen">Zum Beispiel</h2>
      <ul className="kasten beispiele" aria-live="polite">{beispiele.map((r) => <li key={r.id}>{r.titel}</li>)}</ul>
    </>
  )
}

// ---------------------------------------------------------------- Budget
export const budgetRahmen = (p: Profil) => {
  // Gemessen an echten Wochenplänen: ein Sockel pro Gericht (ganze Packungen) plus der Anteil je Portion
  const n = portionen(p), f = proWoche(p) * (p.zeitraum === 'monat' ? 3.6 : 1) * ((KETTE[hauptmarkt(p)]?.faktor[0] ?? 1) + (KETTE[hauptmarkt(p)]?.faktor[1] ?? 1)) / 2
  return { min: Math.max(5, Math.round(f * (3 + 1.3 * n))), max: Math.max(30, Math.round((f * (13 + 3.5 * n)) / 5) * 5), vorschlag: Math.round(f * (7.5 + 1.8 * n)) }
}
function Budget({ p, setze }: { p: Profil; setze: Setze }) {
  const { min, max, vorschlag } = budgetRahmen(p), n = proWoche(p) * (p.zeitraum === 'monat' ? 4 : 1)
  const [wuerfelt, setWuerfelt] = useState(false)
  const uhr = useRef(0)
  useEffect(() => { if (!p.budget || p.budget < min || p.budget > max) setze({ budget: vorschlag }) }, [min, max])
  useEffect(() => () => clearInterval(uhr.current), [])
  // Was kosten diese Gerichte mindestens? Echt gerechnet, damit das Budget realistisch ist.
  const ab = useMemo(() => {
    const e = planeWoche({ profil: { ...p, guenstig: true }, kette: hauptmarkt(p), plaetze: kochplaetze(heute(), p), budget: 0, saat: 7 })
    return e ? Math.ceil(e.summe) * (p.zeitraum === 'monat' ? 4 : 1) : null
  }, [p.zeitraum, p.tage, p.mittag, p.erwachsene, p.kinder, p.ketten, p.vorrat])
  const losen = () => {
    clearInterval(uhr.current)
    setWuerfelt(true)
    let i = 0
    const von = Math.max(min, Math.min(ab ?? min, max)), bis = Math.min(max, Math.round(vorschlag * 1.5))
    uhr.current = window.setInterval(() => {
      setze({ budget: von + Math.round(Math.random() * Math.max(1, bis - von)) })
      if (++i >= 12) { clearInterval(uhr.current); setWuerfelt(false) }
    }, 90)
  }
  const personen = p.erwachsene + p.kinder, hoechstens = Math.round(zielSumme({ ...p, guenstig: false }, 1e6, n) / 5) * 5
  return (
    <>
      <div className="segment voll" role="tablist" style={{ marginBottom: 26 }}>
        {([['woche', 'Eine Woche'], ['monat', 'Vier Wochen']] as const).map(([id, name]) => (
          <button key={id} type="button" role="tab" aria-selected={p.zeitraum === id} className={p.zeitraum === id ? 'aktiv' : ''}
            onClick={() => p.zeitraum !== id && setze({ zeitraum: id, budget: Math.round(id === 'monat' ? p.budget * 4 : p.budget / 4) })}>{name}</button>
        ))}
      </div>
      <div className="mitte">
        <div className="riesig" style={{ fontSize: p.budget > 999 ? 74 : undefined }}><RollZahl wert={`${p.budget} €`} /></div>
        <p className="leise" style={{ margin: '4px 0 22px' }}>{euro(p.budget / n)} pro {p.mittag.length ? 'Mahlzeit' : 'Abendessen'}{personen > 1 && ` · ${euro(p.budget / n / personen)} pro Person`}</p>
      </div>
      <Schieber text="Budget" ansage={`${p.budget} Euro`} min={min} max={max} wert={Math.min(max, Math.max(min, p.budget))} onChange={(budget) => { clearInterval(uhr.current); setWuerfelt(false); setze({ budget }) }} />
      <div className="enden"><span>{min} €</span><span>{max} €</span></div>
      {ab != null && <p className="mitte klein leise" style={{ marginTop: 12, color: p.budget < ab ? 'var(--gelb)' : undefined }}>Mit deinen Angaben {beiMarkt(hauptmarkt(p))} ab etwa {ab} € machbar</p>}
      {!p.guenstig && <p className="mitte klein leise" style={{ marginTop: 4, textWrap: 'balance' }}>{p.budget > hoechstens * 1.1 ? `Mehr als etwa ${hoechstens} € braucht es kaum, auch nicht mit Lachs und Steak.` : 'Knolle nutzt dein Budget aus: Mit mehr Geld gibt es bessere Zutaten.'}</p>}
      <div className="mitte" style={{ margin: '12px 0 20px' }}>
        <button type="button" className="taste leise schmal" style={{ display: 'inline-flex' }} disabled={wuerfelt} onClick={losen}><Icon name="die" groesse={26} />Budget auslosen</button>
      </div>
      <div className="schaltzeile"><Icon name="money" groesse={34} /><span>So günstig wie möglich<small>Preis geht vor Abwechslung</small></span><Schalter text="So günstig wie möglich" an={p.guenstig} onChange={(guenstig) => setze({ guenstig })} /></div>
    </>
  )
}

const KUECHENTELLER: Record<string, [string, string[]]> = {
  deutsch: ['#e9d9b8', ['meat', 'potato', 'rotkohl']], italienisch: ['#f1d3c5', ['pasta', 'tomato', 'herb']], asiatisch: ['#d5e6d3', ['noodles', 'shrimp', 'pakchoi']],
  mexikanisch: ['#f4dfa8', ['avocado', 'corn', 'chili']], mediterran: ['#cfe3ea', ['fish', 'lemon', 'olive']], indisch: ['#f6d9a6', ['rice', 'kurkuma', 'greenchili']],
  orientalisch: ['#ecd0d4', ['granatapfel', 'flatbread', 'eggplant']], franzoesisch: ['#dfe3d0', ['egg', 'mushroom', 'bell']], amerikanisch: ['#efd2b4', ['poultry', 'suesskartoffel', 'salad']],
}

export const FRAGEN: Frage[] = [
  // Beides ist freiwillig. Nur eine volle, aber unbekannte Postleitzahl hält auf, damit ein Tippfehler auffällt.
  { id: 'plz', titel: () => 'Wie lautet deine Postleitzahl?', unter: () => 'So finden wir Supermärkte in deiner Nähe.', gueltig: (p) => p.plz.length < 5 || !!p.ort, leer: (p) => !p.ort, Rumpf: Plz },
  { id: 'maerkte', titel: () => 'Wo kaufst du ein?', leer: (p) => !p.ketten.length, Rumpf: Maerkte },
  {
    id: 'personen', titel: () => 'Für wie viele kochst du?', Rumpf: ({ p, setze }) => (
      <>
        <Zaehler text="Erwachsene & Jugendliche" wert={p.erwachsene} min={1} max={10} onChange={(erwachsene) => setze({ erwachsene })} />
        <Zaehler text="Kinder unter 13" wert={p.kinder} min={0} max={8} onChange={(kinder) => setze({ kinder })} />
        {p.kinder > 0 && <div className="schaltzeile"><Icon name="pasta" groesse={34} /><span>Kinderfreundliche Gerichte bevorzugen</span><Schalter text="Kinderfreundliche Gerichte bevorzugen" an={p.kindgerecht} onChange={(kindgerecht) => setze({ kindgerecht })} /></div>}
      </>
    ),
  },
  {
    id: 'tage', titel: () => 'Was sollen wir planen?', unter: () => 'Mittag- und Abendessen haben jeweils eigene Tage.', gueltig: (p) => proWoche(p) > 0, Rumpf: ({ p, setze }) => (
      <div className="mahlzeiten">
        <Mahlzeit mahl="mittag" icon="salad" tage={p.mittag} onChange={(mittag) => setze({ mittag })} />
        <Mahlzeit mahl="abend" icon="topf" tage={p.tage} onChange={(tage) => setze({ tage })} />
      </div>
    ),
  },
  { id: 'diaet', titel: () => 'Wie isst du?', Rumpf: ({ p, setze }) => <Liste punkte={DIAETEN} an={(x) => p.diaet === x} onWahl={(diaet) => setze({ diaet })} /> },
  { id: 'ziele', titel: () => 'Möchtest du auf etwas achten?', unter: () => 'Ohne Auswahl planen wir ganz normales Essen.', ohne: 'Nein, ganz normal', leer: (p) => !p.ziele.length, Rumpf: ({ p, setze }) => <Liste mehrere punkte={ZIELE.map(([id, name, icon]) => [id, name, icon, `${ZIELWERTE[id].text(ZIELWERTE[id].stufen[0])} pro Portion`])} an={(x) => p.ziele.includes(x)} onWahl={(x) => setze({ ziele: um(p.ziele, x) })} /> },
  {
    id: 'allergien', titel: () => 'Hast du Allergien?', unter: () => 'Gerichte mit diesen Zutaten schlagen wir nie vor.', ohne: 'Nein, keine', leer: (p) => !p.allergene.length, Rumpf: ({ p, setze }) => (
      <>
        <Liste mehrere punkte={ALLERGENE} an={(x) => p.allergene.includes(x)} onWahl={(x) => setze({ allergene: um(p.allergene, x) })} />
        <p className="fussnote">Rezepturen und Spuren unterscheiden sich je nach Hersteller. Bitte prüf bei Allergien immer das Etikett.</p>
      </>
    ),
  },
  { id: 'vorlieben', titel: () => 'Hast du besondere Vorlieben?', unter: () => 'Die meisten tippen hier auf „Nein“. Dann gibt es jede Woche eine bunte Mischung.', ohne: 'Nein, ich esse fast alles', leer: (p) => !p.abneigungen.length && !p.kuechen.length, Rumpf: Vorlieben },
  { id: 'zeit', titel: () => 'Wie lange darf das Kochen dauern?', Rumpf: ({ p, setze }) => <Liste punkte={ZEITEN} an={(x) => p.zeit === x} onWahl={(zeit) => setze({ zeit })} /> },
  {
    id: 'geraete', titel: () => 'Womit kochst du?', gueltig: (p) => p.geraete.includes('herd') || p.geraete.includes('ofen') || p.geraete.includes('airfryer'), Rumpf: ({ p, setze }) => (
      <div className="kacheln zwei">
        {GERAETE.map(([id, name, icon]) => <button key={id} type="button" className={`kachel ${p.geraete.includes(id) ? 'an' : ''}`} aria-pressed={p.geraete.includes(id)} onClick={() => setze({ geraete: um(p.geraete, id) })}>{p.geraete.includes(id) && <Ecke />}<Icon name={icon} groesse={66} /><span>{name}</span></button>)}
      </div>
    ),
  },
  { id: 'ausgefallen', titel: () => 'Wie ausgefallen darf es sein?', unter: () => 'Von Nudeln mit Tomatensauce bis Linsennudeln mit Hüttenkäse.', Rumpf: Ausgefallen },
  { id: 'vorrat', titel: () => 'Was hast du schon zu Hause?', unter: () => 'Das landet nicht auf der Einkaufsliste.', leer: (p) => !p.vorrat.length, Rumpf: Vorrat },
  { id: 'budget', titel: (p) => { const w = p.zeitraum === 'monat' ? 4 : 1, n = proWoche(p) * w; return `Wie viel ${n === 1 ? 'darf' : 'dürfen'} ${mahlText(p.mittag.length * w, p.tage.length * w)} kosten?` }, gueltig: (p) => p.budget > 0, Rumpf: Budget },
]
/** Im Profil stehen beide Teile der Vorlieben einzeln */
const NUR_PROFIL: Frage[] = [
  { id: 'abneigungen', titel: () => 'Was magst du gar nicht?', Rumpf: Abneigungen },
  { id: 'kuechen', titel: () => 'Was soll es besonders oft geben?', unter: () => 'Ohne Auswahl gibt es eine bunte Mischung.', Rumpf: Gern },
]
export const FRAGE = Object.fromEntries([...FRAGEN, ...NUR_PROFIL].map((f) => [f.id, f]))

