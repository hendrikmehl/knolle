import { useEffect, useRef, useState } from 'react'
import { Marke, RundTaste, Taste } from '../bausteine/Bausteine'
import { passende } from '../logik/planer'
import { OHNE_ORT, useSpeicher } from '../logik/speicher'
import { FRAGEN } from './fragen/Fragen'
import { Karte } from './Karte'

export function Einrichtung({ bauen }: { bauen: () => void }) {
  const { profil, schritt, setze, setzeProfil } = useSpeicher()
  const [karte, setKarte] = useState(false)
  const rolle = useRef<HTMLDivElement>(null)
  const i = Math.min(schritt, FRAGEN.length - 1), frage = FRAGEN[i]
  const letzte = i === FRAGEN.length - 1
  useEffect(() => { rolle.current?.scrollTo(0, 0) }, [i])

  const weiter = () => {
    if (letzte) bauen()
    else if (frage.id === 'plz' && profil.ort) setKarte(true)
    else if (frage.id === 'plz') { setzeProfil(OHNE_ORT); setze({ schritt: i + 1 }) }
    else setze({ schritt: i + 1 })
  }
  if (karte) return <Karte profil={profil} fertig={() => { setKarte(false); setze({ schritt: 1 }) }} />
  const gueltig = frage.gueltig?.(profil) ?? true, leer = frage.leer?.(profil)
  const auswahl = i >= 4 ? passende(profil).length : 99
  return (
    <div className="einrichten">
      <Marke />
      <div className="einrichten-kopf">
        {i > 0 ? <RundTaste name="zurueck" text="Zurück" onClick={() => setze({ schritt: i - 1 })} /> : <span style={{ width: 44 }} />}
        <div className="fortschritt" role="progressbar" aria-label="Fortschritt" aria-valuemin={0} aria-valuemax={FRAGEN.length} aria-valuenow={i + 1}><i style={{ width: `${((i + 1) / FRAGEN.length) * 100}%` }} /></div>
        {i === 0 && <span style={{ width: 44 }} />}
      </div>
      <div className="frage" key={frage.id} ref={rolle}>
        <h1>{frage.titel(profil)}</h1>
        {frage.unter && <p className="unter">{frage.unter(profil)}</p>}
        {auswahl < 12 && <p className="warnung" style={{ marginTop: 16, marginBottom: 0 }}><span>{auswahl ? `Mit deinen Angaben passen nur noch ${auswahl} Gerichte.` : 'Mit deinen Angaben passt kein Gericht mehr. Geh bitte einen Schritt zurück und lockere etwas.'}</span></p>}
        <div className="rumpf"><frage.Rumpf p={profil} setze={setzeProfil} /></div>
      </div>
      <div className="fuss"><Taste aus={!gueltig || (letzte && !auswahl)} onClick={weiter}>{letzte ? (profil.zeitraum === 'monat' ? 'Meinen Monat planen' : 'Meine Woche planen') : leer ? frage.ohne ?? 'Überspringen' : 'Weiter'}</Taste></div>
    </div>
  )
}
