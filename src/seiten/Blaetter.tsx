import { useMemo, useState } from 'react'
import { Blatt, Icon, RezeptTeller, Segment, Taste, Zeichen } from '../bausteine/Bausteine'
import { besteTreffer, Suchfeld, useSuche } from '../bausteine/Suche'
import { KATALOG, REZEPT } from '../logik/daten'
import { TAGE, heute, kurzDatum, plusTage, wochentag } from '../logik/datum'
import { useClaude } from '../logik/claude'
import { euro, menge } from '../logik/format'
import { KETTE, OHNE_MARKT, markeIn } from '../logik/ketten'
import { mahlVon, mahle, platz as platzAus, platzName, platzVon, tagVon } from '../logik/mahl'
import { gemischt, geschmack, jeFamilieEins, los, passende } from '../logik/planer'
import { istSalat } from '../logik/skala.mjs'
import { gehoertZu, SORTEN, sortenFuer } from '../logik/sorten'
import { hauptmarkt, setzeEssen, setzeHabIch, useSpeicher, useWochen, verschiebe, wochenStart } from '../logik/speicher'
import type { Platz, Rezept } from '../logik/typen'
import { portionen, warenkorb } from '../logik/warenkorb'
import { lege, umfeld, vorschlaegeFuer, zurueckAuf } from '../logik/wuerfeln'
import { ersetze, gehe, melde, useWeg, zurueck, type Seite } from '../logik/weg'
import { packungText } from './Einkauf'

type Von<A extends Seite['art']> = Extract<Seite, { art: A }>

export function MenueBlatt({ titel, punkte, hinweis }: Von<'menue'>) {
  return (
    <Blatt titel={titel}>
      {hinweis && <p className="leise" style={{ marginBottom: 14 }}>{hinweis}</p>}
      <div className="kasten liste">{punkte.map((p) => <button key={p.text} type="button" className={`zeile ${p.rot ? 'rot' : ''}`} onClick={() => { if (!p.wechsel) zurueck(p.tief ?? 1); p.tu() }}><Icon name={p.icon} groesse={30} /><span>{p.text}</span></button>)}</div>
    </Blatt>
  )
}

const SEITE = 15
/** Gericht für eine Mahlzeit frei aussuchen: Vorschläge, Filter, Suche nach Zutaten, mit Preisunterschied für die ganze Woche */
export function TauschBlatt({ platz }: Von<'tauschen'>) {
  const { profil, favoriten } = useSpeicher(), claude = useClaude(), s = useSuche()
  const [filter, setFilter] = useState('alle'), [zahl, setZahl] = useState(SEITE)
  const [{ woche, bisher, andere }] = useState(() => umfeld(platz)), ideen = useMemo(() => vorschlaegeFuer(platz), [])
  const korb = { portionen: portionen(profil), kette: hauptmarkt(profil), vorrat: new Set(profil.vorrat), reste: woche?.resteVorher }
  const mehrFuer = (r: Rezept) => Math.round((warenkorb([...andere, r.id], korb).summe - (woche?.korb.summe ?? 0)) * 100) / 100
  const { liste, voll } = useMemo(() => {
    if (filter === 'alle' && !s.suche) return { liste: ideen.map((x) => x.rezept), voll: true }
    const fav = new Set(favoriten), sorte = SORTEN.some((x) => x[0] === filter)
    const alle = passende(s.suche || sorte ? { ...profil, zeit: 0 } : profil).filter((r) => r.id !== bisher && (filter === 'favoriten' ? fav.has(r.id) : filter === 'schnell' ? r.zeit <= 30 : !sorte || gehoertZu(r, filter)) && (s.suche || filter === 'favoriten' || profil.kuechen.includes('bowl') || !istSalat(r)))
    const wahl = s.suche ? besteTreffer(alle, s.suche, s.begriffe.length) : { liste: alle, voll: true }
    const sortiert = wahl.liste.map((r) => ({ r, w: geschmack(r, profil, fav) + los(r.id) * 2 + (s.suche?.(r).titel ?? 0) * 3 })).sort((a, b) => b.w - a.w)
    return { liste: (s.suche ? gemischt(sortiert, (x) => x.w, (x) => x.r) : gemischt(jeFamilieEins(sortiert, (x) => x.r), (x) => x.w, (x) => x.r)).map((x) => x.r), voll: wahl.voll }
  }, [filter, s.suche, ideen])
  const nimm = (id: string) => { lege(platz, id); zurueck(); melde(`${REZEPT[id].titel} eingeplant`, zurueckAuf(platz, bisher)) }
  const punkte: [string, string][] = [['alle', 'Für dich'], ...(favoriten.length ? [['favoriten', '♥ Favoriten'] as [string, string]] : []), ...sortenFuer(profil.diaet).map((x) => [x[0], x[1]] as [string, string]), ['schnell', 'Bis 30 Min.']]
  return (
    <Blatt titel={bisher ? 'Was soll es stattdessen geben?' : `Was gibt es ${tagVon(platz) === heute() ? 'heute' : `am ${TAGE[wochentag(tagVon(platz))]}`}${mahlVon(platz) === 'mittag' ? ' zu Mittag' : profil.mittag.length ? ' am Abend' : ''}?`} hoch>
      <Suchfeld s={s} onChange={() => setZahl(SEITE)} />
      <Segment wert={filter} punkte={punkte} onChange={(f) => { setFilter(f); setZahl(SEITE) }} />
      <div className="abstand" />
      {claude && !s.suche && filter === 'alle' && <button type="button" className="kasten zeile erfinden" onClick={() => ersetze({ art: 'erfinden', platz })}><Icon name="sparkles" groesse={34} /><span>Gericht erfinden lassen<small>Claude schreibt ein neues Rezept für dich</small></span><Zeichen name="weiter" groesse={18} /></button>}
      {!voll && liste.length > 0 && <p className="trefferzeile">Alles zusammen hat kein Gericht, das zu dir passt. Am nächsten kommen:</p>}
      {liste.length ? (
        <div className="kasten liste">{liste.slice(0, zahl).map((r) => {
          const mehr = mehrFuer(r)
          return <button key={r.id} type="button" className="zeile mitteller" onClick={() => nimm(r.id)}><RezeptTeller r={r} /><span>{r.titel}<small>{r.zeit} Min.{favoriten.includes(r.id) && ' · Favorit'}</small></span>
            <em className={mehr < 0 ? 'guenstiger' : mehr > 0 ? 'teurer' : ''}>{mehr > 0 ? '+' : mehr < 0 ? '−' : '±'}{euro(Math.abs(mehr))}</em></button>
        })}</div>
      ) : <p className="mitte leise" style={{ padding: 30 }}>Dazu passt kein Gericht, das deinen Angaben entspricht.</p>}
      {liste.length > zahl && <p className="mitte"><button type="button" className="textknopf" onClick={() => setZahl(zahl + 30)}>Mehr zeigen</button></p>}
      <p className="fussnote">Der Betrag zeigt, wie sich dein Wocheneinkauf ändert.</p>
    </Blatt>
  )
}

/** alle Mahlzeiten ab einem Tag, die zur Auswahl stehen: was du planst, und dazu, was schon im Plan liegt */
function usePlaetze(start: string, tage: number): Platz[] {
  const profil = useSpeicher((s) => s.profil), essen = useSpeicher((s) => s.plan!.essen), plant = mahle(profil)
  return Array.from({ length: tage }, (_, i) => plusTage(start, i)).filter((t) => t >= heute())
    .flatMap((t) => (['mittag', 'abend'] as const).filter((m) => plant.includes(m) || essen.some((e) => e.datum === t && e.mahl === m)).map((m) => platzAus(t, m)))
}
const Platzliste = ({ plaetze, onWahl, aus }: { plaetze: Platz[]; aus?: Platz; onWahl: (t: Platz) => void }) => {
  const essen = useSpeicher((s) => s.plan!.essen), profil = useSpeicher((s) => s.profil)
  return <div className="kasten liste">{plaetze.map((t) => {
    const e = essen.find((x) => platzVon(x) === t)
    return <button key={t} type="button" className="zeile" disabled={t === aus || e?.gekocht} style={t === aus || e?.gekocht ? { opacity: 0.45 } : undefined} onClick={() => onWahl(t)}><Icon name="calendar" groesse={30} /><span>{platzName(t, profil)}, {kurzDatum(tagVon(t))}<small>{e ? REZEPT[e.rezept].titel : 'Noch frei'}</small></span></button>
  })}</div>
}
export function VerschiebeBlatt({ platz }: Von<'verschieben'>) {
  const plaetze = usePlaetze(wochenStart(useSpeicher((s) => s.plan)!, tagVon(platz)), 7), profil = useSpeicher((s) => s.profil)
  return <Blatt titel="Wohin damit?" hoch={plaetze.length > 7}><Platzliste plaetze={plaetze} aus={platz} onWahl={(t) => {
    verschiebe(platz, t)
    useWeg.setState((w) => ({ stapel: w.stapel.map((x) => (x.art === 'rezept' && x.platz === platz ? { ...x, platz: t } : x)) }))
    zurueck(); melde(`Liegt jetzt auf ${platzName(t, profil)}`)
  }} /><p className="fussnote">Liegt dort schon ein Gericht, tauschen die beiden ihren Platz.</p></Blatt>
}
export function EinplanenBlatt({ id }: Von<'einplanen'>) {
  const plaetze = usePlaetze(heute(), 14), profil = useSpeicher((s) => s.profil)
  return <Blatt titel="Wann soll es das geben?" hoch><Platzliste plaetze={plaetze} onWahl={(t) => {
    const alt = useSpeicher.getState().plan
    setzeEssen(t, id)
    useWeg.setState((w) => ({ stapel: w.stapel.map((x) => (x.art === 'rezept' && x.id === id ? { ...x, platz: t } : x)) }))
    zurueck(); melde(`${platzName(t, profil)}: ${REZEPT[id].titel}`, () => useSpeicher.setState({ plan: alt }))
  }} /></Blatt>
}

export function PostenBlatt({ id, start }: Von<'posten'>) {
  const { profil, setzeProfil } = useSpeicher()
  const woche = useWochen().find((w) => w.start === start), p = woche?.korb.posten.find((x) => x.id === id), k = KATALOG[id], markt = hauptmarkt(profil)
  const [stand] = useState(p)
  const x = p ?? stand
  if (!x) return null
  const gekauft = x.kauf.reduce((s, y) => s + y.anzahl * y.packung.menge, 0), rest = gekauft + x.rest - x.bedarf, marke = markeIn(markt, k)
  return (
    <Blatt titel={k.name}>
      <div className="kasten liste">
        <div className="zeile"><Icon name={k.icon} groesse={38} /><span>{packungText(x)}<small>{marke ? `z. B. ${marke} bei ${KETTE[markt].name}` : markt === OHNE_MARKT ? 'Durchschnittspreis' : KETTE[markt].name}</small></span><em>{euro(x.preis)}</em></div>
        <div className="zeile"><Icon name="topf" groesse={38} /><span>{menge(x.bedarf, k.basis)} gebraucht<small>{x.rest > 0 && `${menge(x.rest, k.basis)} noch aus der Vorwoche · `}{rest > x.bedarf * 0.04 ? `${menge(rest, k.basis)} bleiben übrig` : 'Passt genau'}</small></span></div>
        {k.ersatz && <div className="zeile"><Icon name="store" groesse={38} /><span>{k.selten ? 'Gibt es oft nur in größeren Märkten' : 'Nicht gefunden?'}<small>Ersatz: {k.ersatz}</small></span></div>}
      </div>
      <h3 style={{ margin: '20px 2px 9px' }}>Dafür brauchst du es</h3>
      <div className="kasten liste">{x.rezepte.map((r) => <button key={r} type="button" className="zeile mitteller" onClick={() => { const e = woche?.essen.find((y) => y.rezept === r); gehe({ art: 'rezept', id: r, platz: e && platzVon(e) }) }}><RezeptTeller r={REZEPT[r]} /><span>{REZEPT[r].titel}</span><Zeichen name="weiter" groesse={18} /></button>)}</div>
      <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
        <Taste onClick={() => { zurueck(); setzeHabIch(`${start}:${id}`, true); melde('Von der Liste genommen', () => setzeHabIch(`${start}:${id}`, false)) }}>Habe ich noch zu Hause</Taste>
        <Taste art="leise" onClick={() => { zurueck(); setzeProfil({ vorrat: [...profil.vorrat, id] }); melde('Zum Vorrat gelegt', () => setzeProfil({ vorrat: useSpeicher.getState().profil.vorrat.filter((v) => v !== id) })) }}>Habe ich immer im Vorrat</Taste>
      </div>
    </Blatt>
  )
}

export function ArtikelBlatt() {
  const [text, setText] = useState('')
  const dazu = () => {
    const t = text.trim()
    if (!t) return
    useSpeicher.setState((s) => ({ eigene: [...s.eigene, { id: `${Date.now()}`, text: t, erledigt: false }] }))
    setText('')
    melde(`${t} steht auf der Liste`)
  }
  return (
    <Blatt titel="Eigener Artikel">
      <form onSubmit={(e) => { e.preventDefault(); dazu() }} style={{ display: 'grid', gap: 12 }}>
        <input className="textfeld" autoFocus placeholder="z. B. Kaffee" aria-label="Artikel" maxLength={60} value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="done" />
        <Taste aus={!text.trim()} onClick={dazu}>Auf die Liste</Taste>
      </form>
    </Blatt>
  )
}

export const TextBlatt = ({ titel, text }: Von<'text'>) => (
  <Blatt titel={titel} hoch><textarea className="textfeld" readOnly aria-label={titel} style={{ height: '60vh', padding: 16, resize: 'none', fontSize: 15 }} value={text} onFocus={(e) => e.target.select()} /><p className="fussnote">Text antippen und kopieren.</p></Blatt>
)
