import { useMemo, useState } from 'react'
import { Blatt, Icon, RezeptTeller, Taste, Zeichen } from '../bausteine/Bausteine'
import { KATALOG, REZEPT } from '../logik/daten'
import { TAGE, heute, kurzDatum, plusTage, tagName, wochentag } from '../logik/datum'
import { useClaude } from '../logik/claude'
import { euro, menge } from '../logik/format'
import { KETTE, markeIn } from '../logik/ketten'
import { alternativen } from '../logik/planer'
import { hauptmarkt, setzeEssen, setzeHabIch, useSpeicher, useWochen, verschiebe, wochenStart } from '../logik/speicher'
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

/** Gericht für einen Tag wählen: Vorschläge nach Geschmack, mit Preisunterschied für die ganze Woche */
export function TauschBlatt({ datum }: Von<'tauschen'>) {
  const { plan, profil, favoriten } = useSpeicher()
  const claude = useClaude(), wochen = useWochen(), [suche, setSuche] = useState(''), [zahl, setZahl] = useState(12)
  const woche = wochen.find((w) => w.start === wochenStart(plan!, datum)), bisher = woche?.essen.find((e) => e.datum === datum)?.rezept
  const liste = useMemo(() => alternativen({
    profil, kette: hauptmarkt(profil), andere: woche?.essen.filter((e) => e.datum !== datum).map((e) => e.rezept) ?? [], bisher,
    favoriten: new Set(favoriten), meiden: new Set(plan!.essen.map((e) => e.rezept)), reste: woche?.resteVorher, monat: Number(datum.slice(5, 7)),
  }), [])
  const s = suche.trim().toLowerCase(), treffer = s ? liste.filter((a) => `${a.rezept.titel} ${a.rezept.kueche} ${a.rezept.zutaten.map((z) => KATALOG[z.id].name).join(' ')}`.toLowerCase().includes(s)) : liste
  const nimm = (id: string) => {
    setzeEssen(datum, id)
    // liegt die Rezeptseite darunter, zeigt sie jetzt das neue Gericht
    useWeg.setState((w) => ({ stapel: w.stapel.map((x) => (x.art === 'rezept' && x.datum === datum ? { ...x, id } : x)) }))
    zurueck()
    melde(`${REZEPT[id].titel} eingeplant`, () => (bisher ? setzeEssen(datum, bisher) : useSpeicher.setState((z) => ({ plan: { ...z.plan!, essen: z.plan!.essen.filter((e) => e.datum !== datum) } }))))
  }
  return (
    <Blatt titel={bisher ? 'Tauschen gegen …' : `Was gibt es ${datum === heute() ? 'heute' : `am ${TAGE[wochentag(datum)]}`}?`} hoch>
      <label className="suchfeld" style={{ marginBottom: 12 }}><Zeichen name="suche" groesse={20} /><input type="search" placeholder="Gericht oder Zutat" aria-label="Gericht suchen" value={suche} onChange={(e) => setSuche(e.target.value)} /></label>
      {claude && !s && <button type="button" className="kasten zeile erfinden" onClick={() => ersetze({ art: 'erfinden', datum })}><Icon name="sparkles" groesse={34} /><span>Gericht erfinden lassen<small>Claude schreibt ein neues Rezept für dich</small></span><Zeichen name="weiter" groesse={18} /></button>}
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

const Tagesliste = ({ tage, onWahl, aus }: { tage: string[]; aus?: string; onWahl: (t: string) => void }) => {
  const essen = useSpeicher((s) => s.plan!.essen)
  return <div className="kasten liste">{tage.map((t) => {
    const e = essen.find((x) => x.datum === t)
    return <button key={t} type="button" className="zeile" disabled={t === aus || e?.gekocht} style={t === aus || e?.gekocht ? { opacity: 0.45 } : undefined} onClick={() => onWahl(t)}><Icon name="calendar" groesse={30} /><span>{tagName(t)}, {kurzDatum(t)}<small>{e ? REZEPT[e.rezept].titel : 'Noch frei'}</small></span></button>
  })}</div>
}
export function VerschiebeBlatt({ datum }: Von<'verschieben'>) {
  const start = wochenStart(useSpeicher((s) => s.plan)!, datum)
  const tage = Array.from({ length: 7 }, (_, i) => plusTage(start, i)).filter((t) => t >= heute())
  return <Blatt titel="Auf welchen Tag?"><Tagesliste tage={tage} aus={datum} onWahl={(t) => {
    verschiebe(datum, t)
    useWeg.setState((w) => ({ stapel: w.stapel.map((x) => (x.art === 'rezept' && x.datum === datum ? { ...x, datum: t } : x)) }))
    zurueck(); melde(`Liegt jetzt auf ${tagName(t)}`)
  }} /><p className="fussnote">Liegt dort schon ein Gericht, tauschen die beiden ihren Platz.</p></Blatt>
}
export function EinplanenBlatt({ id }: Von<'einplanen'>) {
  const tage = Array.from({ length: 14 }, (_, i) => plusTage(heute(), i))
  return <Blatt titel="Für welchen Tag?" hoch><Tagesliste tage={tage} onWahl={(t) => {
    const alt = useSpeicher.getState().plan
    setzeEssen(t, id)
    useWeg.setState((w) => ({ stapel: w.stapel.map((x) => (x.art === 'rezept' && x.id === id ? { ...x, datum: t } : x)) }))
    zurueck(); melde(`${tagName(t)}: ${REZEPT[id].titel}`, () => useSpeicher.setState({ plan: alt }))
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
        <div className="zeile"><Icon name={k.icon} groesse={38} /><span>{packungText(x)}<small>{marke ? `z. B. ${marke} bei ${KETTE[markt].name}` : KETTE[markt].name}</small></span><em>{euro(x.preis)}</em></div>
        <div className="zeile"><Icon name="topf" groesse={38} /><span>{menge(x.bedarf, k.basis)} gebraucht<small>{x.rest > 0 && `${menge(x.rest, k.basis)} noch aus der Vorwoche · `}{rest > x.bedarf * 0.04 ? `${menge(rest, k.basis)} bleiben übrig` : 'Passt genau'}</small></span></div>
        {k.ersatz && <div className="zeile"><Icon name="store" groesse={38} /><span>{k.selten ? 'Gibt es oft nur in größeren Märkten' : 'Nicht gefunden?'}<small>Ersatz: {k.ersatz}</small></span></div>}
      </div>
      <h3 style={{ margin: '20px 2px 9px' }}>Dafür brauchst du es</h3>
      <div className="kasten liste">{x.rezepte.map((r) => <button key={r} type="button" className="zeile mitteller" onClick={() => gehe({ art: 'rezept', id: r, datum: woche?.essen.find((e) => e.rezept === r)?.datum })}><RezeptTeller r={REZEPT[r]} /><span>{REZEPT[r].titel}</span><Zeichen name="weiter" groesse={18} /></button>)}</div>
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
