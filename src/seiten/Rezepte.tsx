import { useDeferredValue, useMemo, useState } from 'react'
import { Herz, Icon, RezeptTeller, Rollseite, Segment, Zeichen } from '../bausteine/Bausteine'
import { useClaude } from '../logik/claude'
import { ARTEN, KATALOG, REZEPTE } from '../logik/daten'
import { heute } from '../logik/datum'
import { euro } from '../logik/format'
import { auswahl, geschmack, hindernisse, jeFamilieEins, verfehlteZiele } from '../logik/planer'
import { hauptmarkt, schalteFavorit, useSpeicher } from '../logik/speicher'
import { gehe } from '../logik/weg'
import { rezeptPreis } from '../logik/warenkorb'
import type { Rezept } from '../logik/typen'

const ART_FILTER = ARTEN.map(([id, name]) => [id, name] as [string, string])
const FILTER: [string, string][] = [['alle', 'Für dich'], ...ART_FILTER, ['eiweiss', 'Viel Eiweiß'], ['schnell', 'Bis 30 Min.'], ['leicht', 'Bis 550 kcal'], ['favoriten', 'Favoriten'], ['guenstig', 'Günstig'], ['kinder', 'Für Kinder'], ['vegetarisch', 'Vegetarisch'], ['vegan', 'Vegan']]
const ohneAkzent = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const suchtexte = new Map<string, string>()
const suchtext = (r: Rezept) => {
  if (!suchtexte.has(r.id)) suchtexte.set(r.id, ohneAkzent([r.titel, r.info, r.kueche, ...r.zutaten.map((z) => KATALOG[z.id].name)].join(' ')))
  return suchtexte.get(r.id)!
}
const SEITE = 40
/** jeden Tag eine andere Reihenfolge unter gleich gut passenden Gerichten */
const laune = (id: string, tag: string) => { let z = 7; for (const c of id + tag) z = (z * 31 + c.charCodeAt(0)) % 100_003; return (z / 100_003) * 2.2 }

export function RezepteSeite() {
  const profil = useSpeicher((s) => s.profil), favoriten = useSpeicher((s) => s.favoriten), erfunden = useSpeicher((s) => s.erfunden), claude = useClaude()
  const [filter, setFilter] = useState('alle'), [suche, setSuche] = useState(''), [alle, setAlle] = useState(false), [zahl, setZahl] = useState(SEITE)
  const gesucht = useDeferredValue(suche)
  const liste = useMemo(() => {
    const fav = new Set(favoriten), vorrat = new Set(profil.vorrat), markt = hauptmarkt(profil), worte = ohneAkzent(gesucht).split(/\s+/).filter(Boolean)
    const { stufe } = auswahl(profil, Number(heute().slice(5, 7)))
    const sortiert = REZEPTE.map((r) => ({ r, preis: rezeptPreis(r, markt, vorrat), grund: [...hindernisse(r, profil), ...verfehlteZiele(r, profil, Math.min(2, stufe))], wert: geschmack(r, profil, fav) + laune(r.familie, heute()) }))
      .filter(({ r, preis }) => worte.every((w) => suchtext(r).includes(w)) && (
        ART_FILTER.some(([id]) => id === filter) ? r.arten.includes(filter) : filter === 'favoriten' ? fav.has(r.id) : filter === 'eigene' ? r.erfunden : filter === 'eiweiss' ? r.eiweiss >= 40 : filter === 'schnell' ? r.zeit <= 30 : filter === 'leicht' ? r.kcal <= 550 : filter === 'guenstig' ? preis <= 2.3
          : filter === 'kinder' ? r.kinder : filter === 'vegetarisch' ? ['vegetarisch', 'vegan'].includes(r.diaet) : filter === 'vegan' ? r.diaet === 'vegan' : true))
      .sort((a, b) => Number(a.grund.length > 0) - Number(b.grund.length > 0) || (filter === 'guenstig' ? a.preis - b.preis : filter === 'eiweiss' ? b.r.eiweiss - a.r.eiweiss : b.wert - a.wert) || a.r.titel.localeCompare(b.r.titel))
    return filter === 'favoriten' ? sortiert : jeFamilieEins(sortiert, (x) => x.r)
  }, [profil, favoriten, erfunden, filter, gesucht])
  const passend = liste.filter((x) => !x.grund.length), rest = liste.length - passend.length
  const ganz = alle || filter === 'favoriten' || filter === 'eigene' ? liste : passend, gezeigt = ganz.slice(0, zahl)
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
