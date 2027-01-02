import { useEffect, useState } from 'react'
import { useSpeicher, useWochen, wochenStart } from './logik/speicher'
import { heute } from './logik/datum'
import { useWeg, zeigeReiter, type Reiter, type Seite } from './logik/weg'
import { ArtikelBlatt, EinplanenBlatt, MenueBlatt, PostenBlatt, TauschBlatt, TextBlatt, VerschiebeBlatt } from './seiten/Blaetter'
import { Bauen } from './seiten/Bauen'
import { Einrichtung } from './seiten/Einrichtung'
import { EinkaufSeite } from './seiten/Einkauf'
import { ErfindenSeite } from './seiten/Erfinden'
import { Kochen } from './seiten/Kochen'
import { PlanSeite } from './seiten/Plan'
import { FrageSeite, ProfilSeite, QuellenSeite } from './seiten/Profil'
import { RezepteSeite } from './seiten/Rezepte'
import { RezeptSeite } from './seiten/RezeptSeite'
import { FRAGEN } from './seiten/fragen/Fragen'

const Zeichnung = ({ id }: { id: Reiter }) => (
  <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{{
    plan: <path d="M7 2.500a1 1 0 0 1 1 1V4h8v-.5a1 1 0 1 1 2 0V4h.5A2.500 2.500 0 0 1 21 6.500v12a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 18.500v-12A2.500 2.500 0 0 1 5.500 4H6v-.5a1 1 0 0 1 1-1zM5 10v8.500c0 .3.2.5.5.5h13c.3 0 .5-.2.5-.5V10zm3 2.500h2v2H8zm3 0h2v2h-2zm3 0h2v2h-2z" />,
    einkauf: <path d="M2.500 3.500a1 1 0 0 0 0 2h1.700l2.200 9.400A2 2 0 0 0 8.300 16.500h8.900a2 2 0 0 0 1.900-1.400l2-6.700a1.300 1.300 0 0 0-1.200-1.700H6.600L6 4.300a1 1 0 0 0-1-.8zM9 21a1.700 1.700 0 1 0 0-3.400A1.700 1.700 0 0 0 9 21zm7.500 0a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400z" />,
    rezepte: <path d="M11.200 5.600C9.300 4.300 6.800 3.800 4 4a1.200 1.200 0 0 0-1 1.200v12.200c0 .7.600 1.200 1.200 1.200 2.800-.1 5.100.4 7 1.600zm1.600 0v14.600c1.900-1.200 4.200-1.700 7-1.600.7 0 1.200-.5 1.200-1.200V5.200A1.200 1.200 0 0 0 20 4c-2.800-.2-5.300.3-7.200 1.600z" />,
    profil: <path d="M12 12a4.300 4.300 0 1 0 0-8.600 4.300 4.300 0 0 0 0 8.600zm0 1.800c-4.300 0-7.800 2.200-7.800 5.200 0 1 .8 1.600 1.700 1.600h12.200c1 0 1.700-.6 1.700-1.600 0-3-3.500-5.200-7.800-5.200z" />,
  }[id]}</svg>
)
const REITER: [Reiter, string][] = [['plan', 'Plan'], ['einkauf', 'Einkauf'], ['rezepte', 'Rezepte'], ['profil', 'Profil']]

const zeige = (s: Seite) => {
  switch (s.art) {
    case 'rezept': return <RezeptSeite key={s.id} {...s} />
    case 'kochen': return <Kochen {...s} />
    case 'frage': return <FrageSeite id={s.id} />
    case 'quellen': return <QuellenSeite />
    case 'erfinden': return <ErfindenSeite {...s} />
    case 'tauschen': return <TauschBlatt {...s} />
    case 'verschieben': return <VerschiebeBlatt {...s} />
    case 'einplanen': return <EinplanenBlatt {...s} />
    case 'posten': return <PostenBlatt {...s} />
    case 'artikel': return <ArtikelBlatt />
    case 'menue': return <MenueBlatt {...s} />
    case 'text': return <TextBlatt {...s} />
  }
}

function Leiste() {
  const reiter = useWeg((s) => s.reiter), { haken, eigene, plan } = useSpeicher(), wochen = useWochen()
  const woche = plan && wochen.find((w) => w.start === wochenStart(plan, heute()))
  const offen = (woche?.korb.posten.filter((p) => !haken[`${woche.start}:${p.id}`]).length ?? 0) + eigene.filter((e) => !e.erledigt).length
  return (
    <nav className="leiste" aria-label="Bereiche">
      {REITER.map(([id, name]) => <button key={id} type="button" className={reiter === id ? 'aktiv' : ''} aria-current={reiter === id ? 'page' : undefined} onClick={() => zeigeReiter(id)}><Zeichnung id={id} />{name}{id === 'einkauf' && offen > 0 && <em aria-label={`${offen} offen`}>{offen}</em>}</button>)}
    </nav>
  )
}

export function App() {
  const fertig = useSpeicher((s) => s.fertig), plan = useSpeicher((s) => s.plan), setze = useSpeicher((s) => s.setze)
  const { reiter, stapel, meldung } = useWeg()
  const [modus, setModus] = useState<'normal' | 'bauen'>(() => (fertig && !plan ? 'bauen' : 'normal')) // ohne Plan (z. B. nach einem Update der Rezepte) gleich einen neuen bauen
  const [, setTag] = useState(heute())
  useEffect(() => {
    const bauen = () => { useWeg.setState({ stapel: [] }); setModus('bauen') }
    const sicht = () => document.visibilityState === 'visible' && setTag(heute()) // nach Mitternacht neuen Tag zeigen
    window.addEventListener('knolle-bauen', bauen)
    document.addEventListener('visibilitychange', sicht)
    return () => { window.removeEventListener('knolle-bauen', bauen); document.removeEventListener('visibilitychange', sicht) }
  }, [])

  if (modus === 'bauen') return <Bauen fertig={() => { useWeg.setState({ reiter: 'plan' }); setModus('normal') }} abbrechen={() => { setModus('normal'); if (fertig) useWeg.setState({ reiter: 'profil' }); else setze({ schritt: FRAGEN.findIndex((f) => f.id === 'zeit') }) }} budgetAendern={() => { setModus('normal'); setze({ fertig: false, schritt: FRAGEN.length - 1 }) }} />
  if (!fertig || !plan) return <Einrichtung bauen={() => setModus('bauen')} />
  const Seite = { plan: PlanSeite, einkauf: EinkaufSeite, rezepte: RezepteSeite, profil: ProfilSeite }[reiter]
  return (
    <>
      <div inert={stapel.length > 0} style={{ display: 'contents' }}><Seite key={reiter} /><Leiste /></div>
      {stapel.map((s, i) => <div key={i} inert={i < stapel.length - 1} style={{ display: 'contents' }}>{zeige(s)}</div>)}
      {meldung && <div className="meldung" role="status" key={meldung.nr}>{meldung.text}{meldung.zurueck && <button type="button" onClick={() => { meldung.zurueck!(); useWeg.setState({ meldung: null }) }}>{meldung.knopf}</button>}</div>}
    </>
  )
}
