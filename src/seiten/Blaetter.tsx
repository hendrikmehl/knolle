import { useMemo, useState } from 'react'
import { Blatt, Icon, RezeptTeller, Taste, Zeichen } from '../bausteine/Bausteine'
import { KATALOG, REZEPT } from '../logik/daten'
import { TAGE, heute, kurzDatum, plusTage, wochentag } from '../logik/datum'
import { useClaude } from '../logik/claude'
import { euro, menge } from '../logik/format'
import { KETTE, OHNE_MARKT, markeIn } from '../logik/ketten'
import { mahlVon, mahle, platz as platzAus, platzName, platzVon, tagVon } from '../logik/mahl'
import { alternativen } from '../logik/planer'
import { entferneEssen, hauptmarkt, setzeEssen, setzeHabIch, useSpeicher, useWochen, verschiebe, wochenStart } from '../logik/speicher'
import type { Platz } from '../logik/typen'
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

/** Gericht für eine Mahlzeit wählen: Vorschläge nach Geschmack, mit Preisunterschied für die ganze Woche */
export function TauschBlatt({ platz }: Von<'tauschen'>) {
  const { plan, profil, favoriten } = useSpeicher()
  const claude = useClaude(), wochen = useWochen(), [suche, setSuche] = useState(''), [zahl, setZahl] = useState(12)
  const woche = wochen.find((w) => w.start === wochenStart(plan!, tagVon(platz))), bisher = woche?.essen.find((e) => platzVon(e) === platz)?.rezept
  const liste = useMemo(() => alternativen({
    profil, kette: hauptmarkt(profil), andere: woche?.essen.filter((e) => platzVon(e) !== platz).map((e) => e.rezept) ?? [], bisher,
    favoriten: new Set(favoriten), meiden: new Set(plan!.essen.map((e) => e.rezept)), reste: woche?.resteVorher, monat: Number(platz.slice(5, 7)),
  }), [])
  const s = suche.trim().toLowerCase(), treffer = s ? liste.filter((a) => `${a.rezept.titel} ${a.rezept.kueche} ${a.rezept.zutaten.map((z) => KATALOG[z.id].name).join(' ')}`.toLowerCase().includes(s)) : liste
  const nimm = (id: string) => {
    setzeEssen(platz, id)
    // liegt die Rezeptseite darunter, zeigt sie jetzt das neue Gericht
    useWeg.setState((w) => ({ stapel: w.stapel.map((x) => (x.art === 'rezept' && x.platz === platz ? { ...x, id } : x)) }))
    zurueck()
    melde(`${REZEPT[id].titel} eingeplant`, () => (bisher ? setzeEssen(platz, bisher) : entferneEssen(platz)))
  }
  return (
    <Blatt titel={bisher ? 'Tauschen gegen …' : `Was gibt es ${tagVon(platz) === heute() ? 'heute' : `am ${TAGE[wochentag(tagVon(platz))]}`}${mahlVon(platz) === 'mittag' ? ' zu Mittag' : profil.mittag.length ? ' am Abend' : ''}?`} hoch>
      <label className="suchfeld" style={{ marginBottom: 12 }}><Zeichen name="suche" groesse={20} /><input type="search" placeholder="Gericht oder Zutat" aria-label="Gericht suchen" value={suche} onChange={(e) => setSuche(e.target.value)} /></label>
      {claude && !s && <button type="button" className="kasten zeile erfinden" onClick={() => ersetze({ art: 'erfinden', platz })}><Icon name="sparkles" groesse={34} /><span>Gericht erfinden lassen<small>Claude schreibt ein neues Rezept für dich</small></span><Zeichen name="weiter" groesse={18} /></button>}
      {treffer.length ? (
        <div className="kasten liste">{treffer.slice(0, zahl).map(({ rezept: r, mehr }) => (
          <button key={r.id} type="button" className="zeile mitteller" onClick={() => nimm(r.id)}><RezeptTeller r={r} /><span>{r.titel}<small>{r.zeit} Min. · {r.eiweiss} g Eiweiß{favoriten.includes(r.id) && ' · Favorit'}</small></span>
            <em className={mehr < 0 ? 'guenstiger' : mehr > 0 ? 'teurer' : ''}>{mehr > 0 ? '+' : mehr < 0 ? '−' : '±'}{euro(Math.abs(mehr))}</em></button>
        ))}</div>
      ) : <p className="mitte leise" style={{ padding: 30 }}>Kein passendes Gericht gefunden.</p>}
      {treffer.length > zahl && <p className="mitte"><button type="button" className="textknopf" onClick={() => setZahl(200)}>Alle {treffer.length} zeigen</button></p>}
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
