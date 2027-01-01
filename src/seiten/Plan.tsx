import { useMemo, useState } from 'react'
import { Foto, Icon, Mehr, RollZahl, Rollseite, Segment, Taste, Zeichen } from '../bausteine/Bausteine'
import { REZEPT } from '../logik/daten'
import { TAGE_KURZ, heute, kurzDatum, plusTage, tagImMonat, tagName, wochentag } from '../logik/datum'
import { euro, mehrzahl } from '../logik/format'
import { hauptmarkt, planeNeu, unpassend, useSpeicher, useWochen, wochenStart, type Woche } from '../logik/speicher'
import { gehe, melde, zeigeReiter } from '../logik/weg'
import { portionen, rezeptPreis } from '../logik/warenkorb'

export const wochenName = (start: string, aktuell: string) =>
  start === aktuell ? 'Diese Woche' : start === plusTage(aktuell, 7) ? 'Nächste Woche' : start < aktuell ? 'Vergangene Woche' : `Ab ${kurzDatum(start)}`

export function useWochenwahl() {
  const plan = useSpeicher((s) => s.plan)!, wochen = useWochen()
  const aktuell = wochenStart(plan, heute())
  const ab = useMemo(() => wochen.filter((w) => w.start >= aktuell), [wochen, aktuell])
  const [wahl, setWahl] = useState('')
  const gewaehlt = ab.some((w) => w.start === wahl) || wahl === 'alle' ? wahl : aktuell
  return { ab, aktuell, wahl: gewaehlt, setWahl }
}

export function BudgetKarte({ wochen, rechts, onClick }: { wochen: Woche[]; rechts: string; onClick: () => void }) {
  const summe = wochen.reduce((s, w) => s + w.korb.summe, 0), budget = wochen.reduce((s, w) => s + w.budget, 0)
  const diff = Math.round((budget - summe) * 100) / 100
  return (
    <button type="button" className="kasten" onClick={onClick}>
      <div className="budget-zeile"><strong><RollZahl wert={euro(summe)} /></strong><span className="leise">von {euro(budget).replace(',00', '')}</span><Zeichen name="weiter" groesse={18} /></div>
      <div className={`balken ${diff < 0 ? 'drueber' : ''}`}><i style={{ width: `${Math.min(100, (summe / (budget || 1)) * 100)}%` }} /></div>
      <div className="unterzeile"><span className={diff < 0 ? 'drueber' : ''}>{diff >= 0 && <Icon name="party" groesse={20} />}{diff >= 0 ? `${euro(diff)} unter Budget` : `${euro(-diff)} über Budget`}</span><span className="leise">{rechts}</span></div>
    </button>
  )
}

const planen = (start: string) => { if (planeNeu(start)) melde('Dein Plan ist fertig'); else melde('Mit deinen Angaben passt gerade kein Gericht.') }

export function PlanSeite({ vorschau, los }: { vorschau?: boolean; los?: () => void }) {
  const profil = useSpeicher((s) => s.profil), plan = useSpeicher((s) => s.plan)!
  const { ab, aktuell, wahl, setWahl } = useWochenwahl()
  const jetzt = heute(), n = portionen(profil), markt = hauptmarkt(profil)
  const vorrat = useMemo(() => new Set(profil.vorrat), [profil.vorrat])
  const gezeigt = wahl === 'alle' ? ab.filter((w) => w.essen.length) : ab.filter((w) => w.start === wahl)
  const artikel = gezeigt.reduce((s, w) => s + w.korb.posten.length, 0)
  const naechstes = gezeigt.flatMap((w) => w.essen).find((e) => e.datum >= jetzt && !e.gekocht)
  const falsch = plan.essen.filter((e) => unpassend(e, profil))
  const unter = (id: string, lang?: boolean) => `${REZEPT[id].zeit} Min. · ${lang ? `${mehrzahl(n, 'Portion', 'Portionen')} · ` : ''}${euro(rezeptPreis(REZEPT[id], markt, vorrat))} p. P.`

  const menue = () => {
    const start = wahl === 'alle' ? aktuell : wahl
    gehe({
      art: 'menue', titel: wochenName(start, aktuell), punkte: [
        { text: 'Gerichte neu mischen', icon: 'die', tu: () => { const alt = plan; planen(start); melde('Neu gemischt', () => useSpeicher.setState({ plan: alt })) } },
        { text: 'Neuen Plan ab heute erstellen', icon: 'calendar', tu: () => window.dispatchEvent(new Event('knolle-bauen')) },
      ],
    })
  }
  const zeilen = (w: Woche) => {
    const tage = Array.from({ length: 7 }, (_, i) => plusTage(w.start, i)).filter((t) => (t >= jetzt && !vorschau) || w.essen.some((e) => e.datum === t))
    return (
      <div className="kasten gerichte">
        {tage.map((t) => {
          const e = w.essen.find((x) => x.datum === t), tag = <span className={`tag ${t === jetzt ? 'jetzt' : ''}`}>{TAGE_KURZ[wochentag(t)]}<b>{tagImMonat(t)}</b></span>
          return e ? (
            <button key={t} type="button" className={`gericht ${e.gekocht || t < jetzt ? 'vorbei' : ''}`} onClick={() => gehe({ art: 'rezept', id: e.rezept, datum: t })}>
              {tag}<Foto id={e.rezept} /><span className="gericht-text"><b>{REZEPT[e.rezept].titel}</b><small>{e.gekocht ? 'Gekocht' : unter(e.rezept)}</small></span>
            </button>
          ) : (
            <button key={t} type="button" className="gericht leer" onClick={() => gehe({ art: 'tauschen', datum: t })}>{tag}<Zeichen name="plus" groesse={19} dicke={2.6} />Abendessen</button>
          )
        })}
      </div>
    )
  }
  const titel = vorschau ? (profil.zeitraum === 'monat' ? 'Dein Monat' : 'Deine Woche') : 'Knolle'
  return (
    <Rollseite titel={titel} rechts={!vorschau && <Mehr onClick={menue} />} fuss={vorschau && <Taste onClick={los}>Los geht’s</Taste>}>
      {!vorschau && <Segment wert={wahl} onChange={setWahl} punkte={[['alle', 'Alle'], ...ab.map((w) => [w.start, wochenName(w.start, aktuell)] as [string, string])]} />}
      <div className="abstand" />
      {falsch.length > 0 && !vorschau && (
        <div className="warnung rot"><span>{falsch.length === 1 ? `„${REZEPT[falsch[0].rezept].titel}" passt` : `${falsch.length} Gerichte passen`} nicht mehr zu deinen Angaben.</span>
          <button type="button" onClick={() => { for (const s of new Set(falsch.map((e) => wochenStart(plan, e.datum)))) planeNeu(s, (e) => !unpassend(e, useSpeicher.getState().profil)); melde('Ersetzt') }}>Ersetzen</button></div>
      )}
      {gezeigt.every((w) => !w.essen.length) ? (
        <div className="leerstand"><Icon name="topf" groesse={74} /><h2>Hier ist noch nichts geplant</h2><p>Soll Knolle {mehrzahl(profil.tage.length, 'Abendessen', 'Abendessen')} vorschlagen?</p><Taste onClick={() => planen(wahl === 'alle' ? aktuell : wahl)}>Woche planen</Taste><div className="abstand" />{wahl !== 'alle' && gezeigt[0] && zeilen(gezeigt[0])}</div>
      ) : (
        <>
          <BudgetKarte wochen={gezeigt} rechts={`${artikel} Artikel`} onClick={() => !vorschau && zeigeReiter('einkauf')} />
          {naechstes && !vorschau && (
            <div className="kasten heute">
              <button type="button" className="heute-foto" aria-label={REZEPT[naechstes.rezept].titel} onClick={() => gehe({ art: 'rezept', id: naechstes.rezept, datum: naechstes.datum })}><Foto id={naechstes.rezept} sofort /></button>
              <div className="heute-text">
                <span className="leise">{naechstes.datum === jetzt ? 'Heute Abend' : tagName(naechstes.datum)}</span>
                <h2>{REZEPT[naechstes.rezept].titel}</h2><span className="leise klein">{unter(naechstes.rezept, true)}</span>
                <div className="tasten"><Taste className="schmal" onClick={() => gehe({ art: 'kochen', id: naechstes.rezept, datum: naechstes.datum, portionen: n })}>Jetzt kochen</Taste><Taste art="leise" className="schmal" onClick={() => gehe({ art: 'tauschen', datum: naechstes.datum })}><Zeichen name="tausch" groesse={19} />Tauschen</Taste></div>
              </div>
            </div>
          )}
          {gezeigt.map((w) => <div key={w.start}>{wahl === 'alle' ? <h2 className="wochentitel">{wochenName(w.start, aktuell)}<small>{euro(w.korb.summe)}</small></h2> : <div className="abstand" />}{zeilen(w)}</div>)}
          <p className="fussnote">Alle Preise sind Schätzungen. Im Markt kann es abweichen.</p>
        </>
      )}

    </Rollseite>
  )
}
