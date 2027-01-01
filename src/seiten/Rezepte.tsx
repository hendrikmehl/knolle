import { useMemo, useState } from 'react'
import { Foto, Herz, Icon, Rollseite, Segment, Zeichen } from '../bausteine/Bausteine'
import { KATALOG, REZEPTE } from '../logik/daten'
import { euro } from '../logik/format'
import { geschmack, hindernisse } from '../logik/planer'
import { hauptmarkt, schalteFavorit, useSpeicher } from '../logik/speicher'
import { gehe } from '../logik/weg'
import { rezeptPreis } from '../logik/warenkorb'

type Filter = 'alle' | 'favoriten' | 'schnell' | 'guenstig' | 'kinder' | 'vegetarisch' | 'vegan'
const FILTER: [Filter, string][] = [['alle', 'Für dich'], ['favoriten', 'Favoriten'], ['schnell', 'Bis 30 Min.'], ['guenstig', 'Günstig'], ['kinder', 'Für Kinder'], ['vegetarisch', 'Vegetarisch'], ['vegan', 'Vegan']]
const ohneAkzent = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const SUCHTEXT = Object.fromEntries(REZEPTE.map((r) => [r.id, ohneAkzent([r.titel, r.info, r.kueche, ...r.zutaten.map((z) => KATALOG[z.id].name)].join(' '))]))

export function RezepteSeite() {
  const profil = useSpeicher((s) => s.profil), favoriten = useSpeicher((s) => s.favoriten)
  const [filter, setFilter] = useState<Filter>('alle')
  const [suche, setSuche] = useState('')
  const [alle, setAlle] = useState(false)
  const liste = useMemo(() => {
    const fav = new Set(favoriten), vorrat = new Set(profil.vorrat), markt = hauptmarkt(profil), worte = ohneAkzent(suche).split(/\s+/).filter(Boolean)
    return REZEPTE.map((r) => ({ r, preis: rezeptPreis(r, markt, vorrat), grund: hindernisse(r, profil), wert: geschmack(r, profil, fav) }))
      .filter(({ r, preis }) => worte.every((w) => SUCHTEXT[r.id].includes(w)) && (
        filter === 'favoriten' ? fav.has(r.id) : filter === 'schnell' ? r.zeit <= 30 : filter === 'guenstig' ? preis <= 1.6 : filter === 'kinder' ? r.kinder
          : filter === 'vegetarisch' ? ['vegetarisch', 'vegan'].includes(r.diaet) : filter === 'vegan' ? r.diaet === 'vegan' : true))
      .sort((a, b) => Number(a.grund.length > 0) - Number(b.grund.length > 0) || (filter === 'guenstig' ? a.preis - b.preis : b.wert - a.wert) || a.r.titel.localeCompare(b.r.titel))
  }, [profil, favoriten, filter, suche])
  const passend = liste.filter((x) => !x.grund.length), rest = liste.filter((x) => x.grund.length)
  const gezeigt = alle || filter === 'favoriten' ? liste : passend
  return (
    <Rollseite titel="Rezepte">
      <label className="suchfeld" style={{ marginBottom: 12 }}><Zeichen name="suche" groesse={20} /><input type="search" placeholder="Gericht oder Zutat" aria-label="Rezepte suchen" value={suche} onChange={(e) => setSuche(e.target.value)} /></label>
      <Segment wert={filter} punkte={FILTER} onChange={setFilter} />
      <div className="raster">
        {gezeigt.map(({ r, preis, grund }) => (
          <div key={r.id} className={`rezeptkarte ${grund.length ? 'passtnicht' : ''}`}>
            <button type="button" onClick={() => gehe({ art: 'rezept', id: r.id })}><Foto id={r.id} /><div><b lang="de">{r.titel}</b><small>{r.zeit} Min. · {euro(preis)} p. P.</small>{grund.length > 0 && <small className="grund">{grund[0]}</small>}</div></button>
            <button type="button" className="herz" aria-label={`${r.titel} als Favorit`} aria-pressed={favoriten.includes(r.id)} onClick={() => schalteFavorit(r.id)}><Herz voll={favoriten.includes(r.id)} /></button>
          </div>
        ))}
      </div>
      {!gezeigt.length && (
        <div className="leerstand"><Icon name={filter === 'favoriten' ? 'sparkles' : 'pan'} groesse={70} /><h2>{filter === 'favoriten' ? 'Noch keine Favoriten' : 'Nichts gefunden'}</h2><p>{filter === 'favoriten' ? 'Tipp auf das Herz, wenn dir ein Gericht gefällt. Favoriten plant Knolle öfter ein.' : 'Probier ein anderes Wort oder einen anderen Filter.'}</p></div>
      )}
      {filter !== 'favoriten' && rest.length > 0 && <p className="mitte" style={{ marginTop: 18 }}><button type="button" className="textknopf" onClick={() => setAlle(!alle)}>{alle ? 'Nur passende zeigen' : `${rest.length} weitere zeigen, die nicht zu deinen Angaben passen`}</button></p>}
    </Rollseite>
  )
}
