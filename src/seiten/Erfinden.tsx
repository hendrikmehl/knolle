import { useEffect, useRef, useState } from 'react'
import { Icon, RundTaste, Rollseite, Taste } from '../bausteine/Bausteine'
import { REZEPT } from '../logik/daten'
import { heute } from '../logik/datum'
import { mahlVon, platzName, tagVon } from '../logik/mahl'
import type { Platz } from '../logik/typen'
import { fehlertext, useClaude } from '../logik/claude'
import { auftrag, nachbessern, pruefeErfundenes } from '../logik/erfinden'
import { zielText } from '../logik/planer'
import { speichereErfundenes, useSpeicher } from '../logik/speicher'
import { ersetze, zurueck } from '../logik/weg'

const ZEITGEIST = ['Winterlich und würzig', 'Frühlingshaft und frisch', 'Sommerlich und leicht', 'Herbstlich und würzig'][Math.floor((Number(heute().slice(5, 7)) % 12) / 3)]
const IDEEN = ['Etwas mit Fisch', 'Schnell, in 25 Minuten', ZEITGEIST, 'Ein Gericht zum Angeben', 'Aus einer Pfanne', 'Reste: halber Kohl, Feta, Kartoffeln']
const ABWANDELN = ['Schneller', 'Mit weniger Zutaten', 'Mehr Gemüse', 'Ohne Backofen', 'Andere Beilage', 'Kräftiger gewürzt']

/** Claude denkt sich ein Gericht aus, die App prüft und rechnet es durch */
export function ErfindenSeite({ platz, vorlage, wunsch: anfang = '' }: { platz?: Platz; vorlage?: string; wunsch?: string }) {
  const profil = useSpeicher((s) => s.profil), claude = useClaude()
  const [wunsch, setWunsch] = useState(anfang), [stand, setStand] = useState<string | null>(null), [meldung, setMeldung] = useState<string | null>(null)
  const abbruch = useRef<AbortController | null>(null), r = vorlage ? REZEPT[vorlage] : undefined
  useEffect(() => () => abbruch.current?.abort(), [])

  const los = async () => {
    if (!claude || abbruch.current) return
    const a = (abbruch.current = new AbortController())
    setMeldung(null); setStand('Claude denkt nach …')
    const frage = (text: string, nochmal: boolean) => claude.json(text, {
      signal: a.signal, cache: false, onText: ({ text: t }) => {
        const titel = t.match(/"titel"\s*:\s*"([^"]{4,90})"/)?.[1]
        setStand(nochmal ? 'Wird noch abgeschmeckt …' : t.includes('"schritte"') ? `${titel}: Claude schreibt die Schritte …` : titel ? `Idee: ${titel}` : 'Claude denkt nach …')
      },
    })
    try {
      const text = auftrag(wunsch.trim().slice(0, 400), profil, Number((platz ?? heute()).slice(5, 7)), vorlage, platz && mahlVon(platz))
      const erste = await frage(text, false)
      let ergebnis = pruefeErfundenes(erste, profil)
      if (!ergebnis.rezept && !a.signal.aborted) { // genau ein zweiter Versuch, mit den gefundenen Fehlern
        setStand('Wird noch abgeschmeckt …')
        ergebnis = pruefeErfundenes(await frage(nachbessern(text, erste, ergebnis.fehler), true), profil)
      }
      if (a.signal.aborted) return
      if (ergebnis.rezept) { speichereErfundenes(ergebnis.rezept); ersetze({ art: 'rezept', id: ergebnis.rezept.id, platz }); return }
      setMeldung(`Der Vorschlag war nicht gut genug für dich: ${ergebnis.fehler[0]} Versuch es noch einmal oder formulier den Wunsch anders.`)
    } catch (e) { if (!a.signal.aborted) setMeldung(fehlertext(e)) } finally { if (abbruch.current === a) { abbruch.current = null; setStand(null) } }
  }
  const halt = () => { abbruch.current?.abort(); abbruch.current = null; setStand(null) }
  return (
    <Rollseite darueber titel={r ? 'Gericht abwandeln' : 'Gericht erfinden'} links={<RundTaste name="zurueck" text="Zurück" onClick={() => zurueck()} />}
      fuss={stand ? <Taste art="leise" onClick={halt}>Abbrechen</Taste> : <Taste aus={!claude} onClick={() => void los()}>{r ? 'Abwandeln' : wunsch.trim() ? 'Erfinden' : 'Überrasch mich'}</Taste>}>
      {stand ? (
        <div className="leerstand denkt" role="status"><Icon name="topf" groesse={84} /><h2>{stand}</h2><p>Das dauert meist unter einer Minute. Danach rechnet Knolle Nährwerte, Allergene und Preise nach.</p></div>
      ) : (
        <>
          <p className="leise" style={{ marginBottom: 16 }}>{r ? `Grundlage: ${r.titel}. Was soll anders sein?` : `Worauf hast du ${platz && tagVon(platz) !== heute() ? `für ${platzName(platz, profil)}` : 'heute'} Lust? Claude schreibt dir ein neues Rezept, passend zu deinen Angaben.`}</p>
          <textarea className="textfeld wunsch" maxLength={400} placeholder={r ? 'z. B. mit Fisch statt Fleisch' : 'z. B. etwas mit Kürbis, cremig und scharf'} aria-label="Dein Wunsch" value={wunsch} onChange={(e) => setWunsch(e.target.value)} />
          <div className="ideen">{(r ? ABWANDELN : IDEEN).map((x) => <button key={x} type="button" className={wunsch === x ? 'an' : ''} onClick={() => setWunsch(wunsch === x ? '' : x)}>{x}</button>)}</div>
          {meldung && <div className="warnung" role="alert" style={{ marginTop: 16 }}><span>{meldung}</span></div>}
          <div className="kasten" style={{ marginTop: 18 }}>
            <b>Darauf achtet Knolle</b>
            <p className="leise klein" style={{ marginTop: 4 }}>Nur Zutaten aus dem Supermarkt{profil.ziele.length > 0 && `, ${zielText(profil, 0)}`}{profil.allergene.length > 0 && ', nichts aus deinen Allergien'}. Erfundene Gerichte hat noch niemand nachgekocht. Prüf bei Allergien die Zutaten selbst.</p>
          </div>
          <p className="fussnote">Die Anfrage läuft über dein Claude-Konto und zählt zu deinem Kontingent.</p>
        </>
      )}
    </Rollseite>
  )
}
