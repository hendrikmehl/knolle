import { useMemo, useState } from 'react'
import { Herz, Icon, RezeptTeller, Rollseite, Segment, Taste, Zeichen } from '../bausteine/Bausteine'
import { aufzaehlen, besteTreffer, Suchfeld, useSuche } from '../bausteine/Suche'
import { useClaude } from '../logik/claude'
import { ARTEN, REZEPT, REZEPTE } from '../logik/daten'
import { heute } from '../logik/datum'
import { euro, mehrzahl } from '../logik/format'
import { auswahl, gemischt, geschmack, hindernisse, jeFamilieEins, los, verfehlteZiele } from '../logik/planer'
import { hauptmarkt, schalteFavorit, useSpeicher } from '../logik/speicher'
import { istSalat } from '../logik/skala.mjs'
import { gehoertZu, istArt, sortenFuer } from '../logik/sorten'
import { begriffName } from '../logik/suche'
import { gehe } from '../logik/weg'
import { rezeptPreis } from '../logik/warenkorb'
import type { Rezept } from '../logik/typen'

const FILTER: Record<string, (r: Rezept) => boolean | undefined> = {
  eigene: (r) => r.erfunden, eiweiss: (r) => r.eiweiss >= 40, schnell: (r) => r.zeit <= 30, leicht: (r) => r.kcal <= 550, guenstig: (r) => r.preis <= 2,
  kinder: (r) => r.kinder, vegetarisch: (r) => ['vegetarisch', 'vegan'].includes(r.diaet), vegan: (r) => r.diaet === 'vegan',
}
const SEITE = 40

export function RezepteSeite() {
  const profil = useSpeicher((s) => s.profil), favoriten = useSpeicher((s) => s.favoriten), erfunden = useSpeicher((s) => s.erfunden), claude = useClaude(), s = useSuche()
  const [bereich, setBereich] = useState<'alle' | 'favoriten'>('alle'), [filter, setFilter] = useState('alle'), [alle, setAlle] = useState(false), [zahl, setZahl] = useState(SEITE)
  // Wer hier ein Herz wegnimmt, soll es gleich wieder setzen können. Die Zeile bleibt stehen, bis man den Bereich wechselt.
  const [gemerkt, setGemerkt] = useState<string[]>([]), nurFavoriten = bereich === 'favoriten'
  const wechsle = (b: 'alle' | 'favoriten') => { setBereich(b); setGemerkt(favoriten); setZahl(SEITE); setFilter('alle') }
  const { liste, voll } = useMemo(() => {
    const fav = new Set(favoriten), { stufe } = auswahl(profil, Number(heute().slice(5, 7))), salat = !!s.suche || profil.kuechen.includes('bowl')
    const menge = nurFavoriten ? [...new Set([...favoriten, ...gemerkt])].map((id) => REZEPT[id]).filter(Boolean) : REZEPTE
    const passt = menge.filter((r) => nurFavoriten || (istArt(filter) ? gehoertZu(r, filter) : FILTER[filter] ? FILTER[filter](r) : salat || !istSalat(r)))
    const wahl = s.suche ? besteTreffer(passt, s.suche, s.begriffe.length) : { liste: passt, voll: true }
    // Wer etwas Bestimmtes sucht, nimmt sich dafür auch mal mehr Zeit: Eine Lasagne dauert eben länger als 45 Minuten. Die Zeit steht dabei, schließt aber nichts aus.
    const wer = s.suche || istArt(filter) ? { ...profil, zeit: 0 } : profil, zuLang = (r: Rezept) => (profil.zeit && r.zeit > profil.zeit ? 0.8 : 0)
    const bewertet = wahl.liste.map((r) => ({ r, grund: [...hindernisse(r, wer), ...verfehlteZiele(r, profil, Math.min(2, stufe))], wert: filter === 'guenstig' ? -r.preis : filter === 'eiweiss' ? r.eiweiss : geschmack(r, profil, fav) + los(r.familie + heute()) * 2.2 + los(r.id + heute()) * 1.2 - zuLang(r) + (s.suche?.(r).titel ?? 0) * 3 }))
    if (nurFavoriten && !s.suche) return { liste: bewertet, voll: true } // zuletzt gemerkt zuerst
    const sortiert = bewertet.sort((a, b) => Number(a.grund.length > 0) - Number(b.grund.length > 0) || b.wert - a.wert || (a.r.titel < b.r.titel ? -1 : 1))
    const gemischtNach = (l: typeof sortiert) => gemischt(l, (x) => x.wert - (x.grund.length ? 100 : 0), (x) => x.r)
    // Ohne Suche steht jedes Gericht einmal da. Wer etwas sucht, will alle Versionen sehen.
    if (s.suche) return { liste: gemischtNach(sortiert), voll: wahl.voll }
    const eins = jeFamilieEins(sortiert, (x) => x.r)
    if (filter === 'guenstig') {
      // Der genaue Preis braucht alle Zutaten. Gerechnet wird er deshalb nur für die günstigsten Gerichte und für sichtbare Zeilen.
      const vorrat = new Set(profil.vorrat), markt = hauptmarkt(profil)
      return { liste: eins.slice(0, 200).map((x) => ({ x, n: rezeptPreis(x.r, markt, vorrat) + (x.grund.length ? 100 : 0) })).sort((a, b) => a.n - b.n).map(({ x }) => x), voll: true }
    }
    return { liste: filter === 'eiweiss' ? eins : gemischtNach(eins), voll: true }
  }, [profil, favoriten, gemerkt, erfunden, filter, bereich, s.suche])
  const passend = liste.filter((x) => !x.grund.length), rest = liste.length - passend.length
  const ganz = alle || nurFavoriten || filter === 'eigene' || !passend.length ? liste : passend, gezeigt = ganz.slice(0, zahl).map((x) => ({ ...x, preis: rezeptPreis(x.r, hauptmarkt(profil), new Set(profil.vorrat)) }))
  const punkte: [string, string][] = [['alle', 'Für dich'], ...(erfunden.length ? [['eigene', 'Erfunden'] as [string, string]] : []), ...sortenFuer(profil.diaet).map((x) => [x[0], x[1]] as [string, string]), ...ARTEN.map(([id, name]) => [id, name] as [string, string]), ['schnell', 'Bis 30 Min.'], ['guenstig', 'Günstig'], ['kinder', 'Für Kinder'], ['eiweiss', 'Viel Eiweiß'], ['leicht', 'Bis 550 kcal'], ['vegetarisch', 'Vegetarisch'], ['vegan', 'Vegan']]
  const gesucht = s.begriffe.map(begriffName), fehlend = (r: Rezept) => s.suche!(r).fehlt.map((i) => gesucht[i])
  return (
    <Rollseite titel="Rezepte">
      <div className="bereiche" role="tablist" aria-label="Bereich">
        <button type="button" role="tab" aria-selected={!nurFavoriten} className={nurFavoriten ? '' : 'aktiv'} onClick={() => wechsle('alle')}>Alle Gerichte</button>
        <button type="button" role="tab" aria-selected={nurFavoriten} className={nurFavoriten ? 'aktiv' : ''} onClick={() => wechsle('favoriten')}><Herz voll />Favoriten{favoriten.length > 0 && <em>{favoriten.length}</em>}</button>
      </div>
      {(!nurFavoriten || favoriten.length > 5) && <Suchfeld s={s} onChange={() => setZahl(SEITE)} />}
      {!nurFavoriten && <Segment wert={filter} punkte={punkte} onChange={(f) => { setFilter(f); setZahl(SEITE) }} />}
      <div className="abstand" />
      {claude && !s.suche && !nurFavoriten && ['alle', 'eigene'].includes(filter) && <button type="button" className="kasten zeile erfinden" onClick={() => gehe({ art: 'erfinden' })}><Icon name="sparkles" groesse={38} /><span>Gericht erfinden lassen<small>Claude schreibt ein neues Rezept, passend zu dir</small></span><Zeichen name="weiter" groesse={18} /></button>}
      {s.suche && liste.length > 0 && <p className="trefferzeile">{!voll ? `Alles zusammen hat kein Gericht. Am nächsten kommen:` : !passend.length ? 'Gefunden, aber nichts davon passt zu deinen Angaben:' : `${mehrzahl(passend.length, 'Gericht', 'Gerichte')} mit ${aufzaehlen(gesucht)}`}</p>}
      {gezeigt.length > 0 && <div className="kasten rezeptliste">
        {gezeigt.map(({ r, preis, grund }) => (
          <div key={r.id} className={`rezeptzeile ${grund.length ? 'passtnicht' : ''}`}>
            <button type="button" onClick={() => gehe({ art: 'rezept', id: r.id })}><RezeptTeller r={r} /><span><b>{r.titel}</b><small>{grund.length ? <em>{grund[0]}</em> : !voll && s.suche ? `Ohne ${aufzaehlen(fehlend(r))} · ${r.zeit} Min.` : `${r.zeit} Min. · ${euro(preis)} pro Portion`}</small></span></button>
            <button type="button" className="merken" aria-label={`${r.titel} als Favorit`} aria-pressed={favoriten.includes(r.id)} onClick={() => schalteFavorit(r.id)}><Herz voll={favoriten.includes(r.id)} /></button>
          </div>
        ))}
      </div>}
      {!gezeigt.length && (nurFavoriten && !s.suche ? (
        <div className="leerstand"><span className="grossherz"><Herz voll /></span><h2>Noch keine Favoriten</h2><p>Tipp bei einem Gericht auf das Herz. Dann findest du es hier wieder, und Knolle plant es öfter ein.</p><Taste art="leise" onClick={() => wechsle('alle')}>Gerichte ansehen</Taste></div>
      ) : (
        <div className="leerstand"><Icon name="pan" groesse={70} /><h2>Nichts gefunden</h2><p>{s.suche ? `Zu „${gesucht.join(', ')}“ gibt es kein Gericht. Prüf die Schreibweise oder nimm eine andere Zutat.` : 'Probier einen anderen Filter.'}</p></div>
      ))}
      {claude && s.suche && !nurFavoriten && (!voll || !gezeigt.length) && <button type="button" className="kasten zeile erfinden" style={{ marginTop: 14 }} onClick={() => gehe({ art: 'erfinden', wunsch: `Ein Gericht mit ${aufzaehlen(gesucht)}` })}><Icon name="sparkles" groesse={38} /><span>Gericht mit allem erfinden lassen<small>Claude schreibt ein Rezept mit {aufzaehlen(gesucht)}</small></span><Zeichen name="weiter" groesse={18} /></button>}
      {ganz.length > zahl && <p className="mitte" style={{ marginTop: 12 }}><button type="button" className="textknopf" onClick={() => setZahl(zahl + 60)}>Mehr zeigen</button></p>}
      {ganz.length <= zahl && !nurFavoriten && filter !== 'eigene' && rest > 0 && passend.length > 0 && <p className="mitte" style={{ marginTop: 12 }}><button type="button" className="textknopf" onClick={() => { setAlle(!alle); if (!alle) setZahl(zahl + 60) }}>{alle ? 'Nur passende zeigen' : `${rest} weitere zeigen, die nicht zu deinen Angaben passen`}</button></p>}
    </Rollseite>
  )
}
