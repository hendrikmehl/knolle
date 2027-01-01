import { useDeferredValue, useMemo, useState } from 'react'
import { Herz, Icon, RezeptTeller, Rollseite, Segment, Zeichen } from '../bausteine/Bausteine'
import { useClaude } from '../logik/claude'
import { VORLAGEN } from '../logik/baukasten/index.mjs'
import { ARTEN, KATALOG, REZEPTE } from '../logik/daten'
import { heute } from '../logik/datum'
import { euro } from '../logik/format'
import { auswahl, gemischt, geschmack, hindernisse, jeFamilieEins, los, verfehlteZiele } from '../logik/planer'
import { hauptmarkt, schalteFavorit, useSpeicher } from '../logik/speicher'
import { istSalat } from '../logik/skala.mjs'
import { gehe } from '../logik/weg'
import { rezeptPreis } from '../logik/warenkorb'
import type { Rezept } from '../logik/typen'

const ART_FILTER = ARTEN.map(([id, name]) => [id, name] as [string, string])
const FILTER: [string, string][] = [['alle', 'Für dich'], ...ART_FILTER, ['eiweiss', 'Viel Eiweiß'], ['schnell', 'Bis 30 Min.'], ['leicht', 'Bis 550 kcal'], ['favoriten', 'Favoriten'], ['guenstig', 'Günstig'], ['kinder', 'Für Kinder'], ['vegetarisch', 'Vegetarisch'], ['vegan', 'Vegan']]
const ohneAkzent = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const suchtexte = new Map<string, string>()
/** Bei Gerichten aus dem Baukasten nennt schon der Titel alles Wichtige, ihre Zutaten bräuchten hier zu viel Zeit */
const suchtext = (r: Rezept) => {
  if (!suchtexte.has(r.id)) suchtexte.set(r.id, ohneAkzent((r.grund ? [r.titel, r.kueche, VORLAGEN[r.grund].name] : [r.titel, r.info, r.kueche, ...r.zutaten.map((z) => KATALOG[z.id].name)]).join(' ')))
  return suchtexte.get(r.id)!
}
const SEITE = 40

export function RezepteSeite() {
  const profil = useSpeicher((s) => s.profil), favoriten = useSpeicher((s) => s.favoriten), erfunden = useSpeicher((s) => s.erfunden), claude = useClaude()
  const [filter, setFilter] = useState('alle'), [suche, setSuche] = useState(''), [alle, setAlle] = useState(false), [zahl, setZahl] = useState(SEITE)
  const gesucht = useDeferredValue(suche)
  const liste = useMemo(() => {
    const fav = new Set(favoriten), vorrat = new Set(profil.vorrat), markt = hauptmarkt(profil), worte = ohneAkzent(gesucht).split(/\s+/).filter(Boolean)
    const { stufe } = auswahl(profil, Number(heute().slice(5, 7)))
    const preis = (r: Rezept) => rezeptPreis(r, markt, vorrat), salat = worte.length > 0 || profil.kuechen.includes('bowl')
    // Der genaue Preis braucht alle Zutaten. Gerechnet wird er deshalb nur für sichtbare Zeilen und die günstigsten Gerichte.
    const sortiert = REZEPTE
      .filter((r) => (
        ART_FILTER.some(([id]) => id === filter) ? r.arten.includes(filter) : filter === 'favoriten' ? fav.has(r.id) : filter === 'eigene' ? r.erfunden : filter === 'eiweiss' ? r.eiweiss >= 40 : filter === 'schnell' ? r.zeit <= 30 : filter === 'leicht' ? r.kcal <= 550 : filter === 'guenstig' ? r.preis <= 2
          : filter === 'kinder' ? r.kinder : filter === 'vegetarisch' ? ['vegetarisch', 'vegan'].includes(r.diaet) : filter === 'vegan' ? r.diaet === 'vegan' : salat || !istSalat(r)) && worte.every((w) => suchtext(r).includes(w)))
      .map((r) => ({ r, grund: [...hindernisse(r, profil), ...verfehlteZiele(r, profil, Math.min(2, stufe))], wert: filter === 'guenstig' ? -r.preis : filter === 'eiweiss' ? r.eiweiss : geschmack(r, profil, fav) + los(r.familie + heute()) * 2.2 + los(r.id + heute()) * 1.2 }))
      .sort((a, b) => Number(a.grund.length > 0) - Number(b.grund.length > 0) || b.wert - a.wert || (a.r.titel < b.r.titel ? -1 : 1))
    // Ohne Suche steht jedes Gericht einmal da. Wer etwas sucht, will alle Versionen sehen.
    if (filter === 'favoriten' || worte.length) return sortiert
    const eins = jeFamilieEins(sortiert, (x) => x.r)
    if (filter === 'guenstig') return eins.slice(0, 200).map((x) => ({ x, n: preis(x.r) + (x.grund.length ? 100 : 0) })).sort((a, b) => a.n - b.n).map(({ x }) => x)
    return filter === 'eiweiss' ? eins : gemischt(eins, (x) => x.wert - (x.grund.length ? 100 : 0), (x) => x.r)
  }, [profil, favoriten, erfunden, filter, gesucht])
  const passend = liste.filter((x) => !x.grund.length), rest = liste.length - passend.length
  const ganz = alle || filter === 'favoriten' || filter === 'eigene' ? liste : passend, gezeigt = ganz.slice(0, zahl).map((x) => ({ ...x, preis: rezeptPreis(x.r, hauptmarkt(profil), new Set(profil.vorrat)) }))
  const punkte = erfunden.length ? [FILTER[0], ['eigene', 'Erfunden'] as [string, string], ...FILTER.slice(1)] : FILTER
  return (
    <Rollseite titel="Rezepte">
      <label className="suchfeld" style={{ marginBottom: 12 }}><Zeichen name="suche" groesse={20} /><input type="search" placeholder="Gericht oder Zutat" aria-label="Rezepte suchen" value={suche} onChange={(e) => { setSuche(e.target.value); setZahl(SEITE) }} /></label>
      <Segment wert={filter} punkte={punkte} onChange={(f) => { setFilter(f); setZahl(SEITE) }} />
      <div className="abstand" />
      {claude && !suche && ['alle', 'eigene'].includes(filter) && <button type="button" className="kasten zeile erfinden" onClick={() => gehe({ art: 'erfinden' })}><Icon name="sparkles" groesse={38} /><span>Gericht erfinden lassen<small>Claude schreibt ein neues Rezept, passend zu dir</small></span><Zeichen name="weiter" groesse={18} /></button>}
      {gezeigt.length > 0 && <div className="kasten rezeptliste">
        {gezeigt.map(({ r, preis, grund }) => (
          <div key={r.id} className={`rezeptzeile ${grund.length ? 'passtnicht' : ''}`}>
            <button type="button" onClick={() => gehe({ art: 'rezept', id: r.id })}><RezeptTeller r={r} /><span><b>{r.titel}</b><small>{grund.length ? <em>{grund[0]}</em> : `${r.zeit} Min. · ${r.eiweiss} g Eiweiß · ${euro(preis)}`}</small></span></button>
            <button type="button" className="merken" aria-label={`${r.titel} als Favorit`} aria-pressed={favoriten.includes(r.id)} onClick={() => schalteFavorit(r.id)}><Herz voll={favoriten.includes(r.id)} /></button>
          </div>
        ))}
      </div>}
      {!gezeigt.length && (
        <div className="leerstand"><Icon name={filter === 'favoriten' ? 'sparkles' : 'pan'} groesse={70} /><h2>{filter === 'favoriten' ? 'Noch keine Favoriten' : 'Nichts gefunden'}</h2><p>{filter === 'favoriten' ? 'Tipp auf das Herz, wenn dir ein Gericht gefällt. Favoriten plant Knolle öfter ein.' : 'Probier ein anderes Wort oder einen anderen Filter.'}</p></div>
      )}
      {ganz.length > zahl && <p className="mitte" style={{ marginTop: 12 }}><button type="button" className="textknopf" onClick={() => setZahl(zahl + 60)}>Mehr zeigen</button></p>}
      {ganz.length <= zahl && !['favoriten', 'eigene'].includes(filter) && rest > 0 && <p className="mitte" style={{ marginTop: 12 }}><button type="button" className="textknopf" onClick={() => { setAlle(!alle); if (!alle) setZahl(zahl + 60) }}>{alle ? 'Nur passende zeigen' : `${rest} weitere zeigen, die nicht zu deinen Angaben passen`}</button></p>}
    </Rollseite>
  )
}
