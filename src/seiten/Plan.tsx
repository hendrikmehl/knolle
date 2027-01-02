import { useEffect, useMemo, useState } from 'react'
import { Icon, Kaestchen, Mehr, RezeptTeller, RollZahl, Rollseite, Segment, Taste, Wischzeile, Zeichen, type Wischaktion } from '../bausteine/Bausteine'
import { REZEPT } from '../logik/daten'
import { TAGE, TAGE_KURZ, heute, kurzDatum, plusTage, tagImMonat, wochentag } from '../logik/datum'
import { euro, mehrzahl } from '../logik/format'
import { artHinweis, auswahl, bilanz, zielText } from '../logik/planer'
import { MAHLNAME, mahlText, mahle, platz, platzVon, tageFuer } from '../logik/mahl'
import { entferneEssen, planeNeu, setzeGekocht, unpassend, useSpeicher, useWochen, wochenStart, type Woche } from '../logik/speicher'
import { gehe, melde, zeigeReiter } from '../logik/weg'
import { portionen } from '../logik/warenkorb'
import { wuerfle, zurueckAuf } from '../logik/wuerfeln'
import type { Essen, Mahl, Platz, Profil } from '../logik/typen'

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

/** Wenn die Ziele mit den übrigen Angaben zu wenig Auswahl lassen, sagen wir, was stattdessen gilt. */
export function zielHinweis(p: Profil): string | null {
  const a = auswahl(p, Number(heute().slice(5, 7)))
  if (!p.ziele.length || (!a.stufe && !a.knapp)) return null
  if (a.stufe > 2) return 'Kein Gericht erfüllt alle deine Ziele zusammen mit den übrigen Angaben. Knolle plant deshalb ohne sie. Mehr Kochzeit oder weniger Ziele helfen.'
  return `Mit deinen Angaben gibt es für ${zielText(p, 0)} zu wenig Auswahl. Knolle plant deshalb ${zielText(p, a.stufe)}.`
}

/** Was die Woche im Schnitt auf den Teller bringt */
function Bilanz({ wochen }: { wochen: Woche[] }) {
  const b = bilanz(wochen.flatMap((w) => w.essen).map((e) => REZEPT[e.rezept]))
  return (
    <div className="bilanz" aria-label="Im Schnitt pro Portion">
      <div><b>{b.eiweiss} g</b><small>Eiweiß</small></div><div><b>{b.gemuese} g</b><small>Gemüse</small></div><div><b>{b.ballaststoffe} g</b><small>Ballaststoffe</small></div><div><b>{b.kcal}</b><small>kcal</small></div>
    </div>
  )
}

export function PlanSeite() {
  const profil = useSpeicher((s) => s.profil), plan = useSpeicher((s) => s.plan)!
  const { ab, aktuell, wahl, setWahl } = useWochenwahl()
  const jetzt = heute(), n = portionen(profil), hinweis = useMemo(() => zielHinweis(profil), [profil])
  const gezeigt = wahl === 'alle' ? ab.filter((w) => w.essen.length) : ab.filter((w) => w.start === wahl)
  const artikel = gezeigt.reduce((s, w) => s + w.korb.posten.length, 0)
  const alleEssen = gezeigt.flatMap((w) => w.essen), gekocht = alleEssen.filter((e) => e.gekocht).length
  const falsch = plan.essen.filter((e) => unpassend(e, profil))
  const altePlanung = useSpeicher((s) => s.altePlanung), tipp = useSpeicher((s) => s.wischTipp), setze = useSpeicher((s) => s.setze)
  const [offen, setOffen] = useState<Platz | null>(null), [gefallen, setGefallen] = useState<{ platz: Platz; nr: number } | null>(null)
  useEffect(() => setOffen(null), [wahl])
  const unter = (id: string) => `${REZEPT[id].zeit} Min.${profil.ziele.includes('eiweiss') ? ` · ${REZEPT[id].eiweiss} g Eiweiß` : ''}`

  const wuerfeln = (p: Platz) => {
    setOffen(null)
    const e = wuerfle(p)
    if (!e) { melde('Mit deinen Angaben passt gerade kein anderes Gericht.'); return }
    setGefallen((g) => ({ platz: p, nr: (g?.nr ?? 0) + 1 }))
    melde(e.vorher ? 'Neues Gericht' : 'Gericht geplant', zurueckAuf(p, e.vorher), e.vorher ? 'Altes zurück' : 'Rückgängig')
  }
  const entferne = (e: Essen) => {
    const p = platzVon(e), alt = plan, w = ab.find((x) => x.essen.includes(e)), nur = w?.korb.posten.filter((x) => x.rezepte.every((id) => id === e.rezept)).length ?? 0
    entferneEssen(p)
    melde(nur ? `Entfernt, auch ${mehrzahl(nur, 'Zutat', 'Zutaten')} von der Einkaufsliste` : 'Entfernt', () => useSpeicher.setState({ plan: alt }))
  }
  const hake = (e: Essen) => { setzeGekocht(platzVon(e), !e.gekocht); melde(e.gekocht ? 'Noch nicht gekocht' : 'Als gekocht markiert', () => setzeGekocht(platzVon(e), !!e.gekocht)) }
  const aktionen = (e: Essen): Wischaktion[] => [
    ...(e.gekocht || e.datum < jetzt ? [] : [
      { text: 'Aussuchen', icon: 'liste', tu: () => gehe({ art: 'tauschen', platz: platzVon(e) }) },
      { text: 'Verschieben', icon: 'kalender', tu: () => gehe({ art: 'verschieben', platz: platzVon(e) }) },
    ]),
    { text: 'Entfernen', icon: 'muell', rot: true, tu: () => entferne(e) },
  ]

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
    const tage = Array.from({ length: 7 }, (_, i) => plusTage(w.start, i)).filter((t) => t >= jetzt || w.essen.some((e) => e.datum === t))
    const beide = profil.mittag.length > 0 || w.essen.some((e) => e.mahl === 'mittag')
    const leer = (t: string, m: Mahl) => <button key={m} type="button" className="ergaenzen" onClick={() => gehe({ art: 'tauschen', platz: platz(t, m) })}><Zeichen name="plus" groesse={19} dicke={2.6} />{MAHLNAME[m]}</button>
    const wuerfel = (p: Platz, text: string) => <button type="button" className="wuerfel" aria-label={text} onClick={() => wuerfeln(p)}><span key={gefallen?.platz === p ? gefallen.nr : 0} className={gefallen?.platz === p ? 'rollt' : ''}><Zeichen name="wuerfel" groesse={23} /></span></button>
    const erste = w.essen.find((e) => e.datum >= jetzt && !e.gekocht)
    return (
      <div className="kasten gerichte">
        {tage.flatMap((t) => {
          const da = w.essen.filter((e) => e.datum === t)
          // An freien Tagen kann man jede Mahlzeit ergänzen, sonst nur, was laut Profil fehlt
          const fehlt = t < jetzt ? [] : mahle(profil).filter((m) => !da.some((e) => e.mahl === m) && (!da.length || tageFuer(profil, m).includes(wochentag(t))))
          const tag = <span className={`tag ${t === jetzt ? 'jetzt' : ''}`}>{t === jetzt ? 'Heute' : TAGE_KURZ[wochentag(t)]}<b>{tagImMonat(t)}</b></span>
          if (!da.length) return [<div key={t} className="gericht leer">{tag}{fehlt.map((m) => leer(t, m))}{fehlt.length === 1 && wuerfel(platz(t, fehlt[0]), `Zufälliges Gericht für ${TAGE[wochentag(t)]}`)}</div>]
          // Das Datum steht nur an der ersten Mahlzeit des Tages
          return (['mittag', 'abend'] as const).filter((m) => da.some((e) => e.mahl === m) || fehlt.includes(m)).map((m, i) => {
            const e = da.find((x) => x.mahl === m), links = i ? <span className="tag" /> : tag
            const p = platz(t, m), titel = e && REZEPT[e.rezept].titel
            return e ? (
              <Wischzeile key={p} className={`gericht-reihe ${i ? 'folgt' : ''} ${e.gekocht ? 'vorbei' : ''}`} aktionen={aktionen(e)} offen={offen === p} winken={tipp && e === erste}
                onOffen={(x) => { setOffen(x ? p : offen === p ? null : offen); if (x && tipp) setze({ wischTipp: false }) }} rechts={{ text: e.gekocht ? 'Doch nicht' : 'Gekocht', icon: e.gekocht ? 'zu' : 'haken', tu: () => hake(e) }}>
                <button type="button" className="gericht" onClick={() => gehe({ art: 'rezept', id: e.rezept, platz: p })}>
                  {links}<RezeptTeller r={REZEPT[e.rezept]} /><span key={e.rezept} className={`gericht-text ${gefallen?.platz === p ? 'frisch' : ''}`}>{beide && <small className="mahl">{MAHLNAME[m]}</small>}<b lang="de">{titel}</b><small>{e.gekocht ? 'Gekocht' : unter(e.rezept)}</small></span>
                </button>
                <span className="griffe">
                  <button type="button" className="gekocht" role="checkbox" aria-checked={!!e.gekocht} aria-label={`${titel} gekocht`} onClick={() => hake(e)}><Kaestchen an={!!e.gekocht} rund /></button>
                  {t >= jetzt && !e.gekocht && wuerfel(p, `${titel} neu würfeln`)}
                </span>
              </Wischzeile>
            ) : <div key={p} className={`gericht leer ${i ? 'folgt' : ''}`}>{links}{leer(t, m)}{wuerfel(p, `Zufälliges ${MAHLNAME[m]} für ${TAGE[wochentag(t)]}`)}</div>
          })
        })}
      </div>
    )
  }
  return (
    <Rollseite titel="Dein Plan" rechts={<Mehr onClick={menue} />}>
      <Segment wert={wahl} onChange={setWahl} punkte={[['alle', 'Alle'], ...ab.map((w) => [w.start, wochenName(w.start, aktuell)] as [string, string])]} />
      <div className="abstand" />
      {altePlanung && (
        <div className="warnung neuheit"><Icon name="sparkles" groesse={34} /><span><b>Knolle plant jetzt anders</b>Mehr bekannte Gerichte, weniger Gemüse-Teller. Diese Woche ist noch nach der alten Art geplant.</span>
          <span className="zweitasten"><button type="button" onClick={() => window.dispatchEvent(new Event('knolle-bauen'))}>Neu planen</button><button type="button" onClick={() => setze({ altePlanung: false })}>Behalten</button></span></div>
      )}
      {falsch.length > 0 && (
        <div className="warnung rot"><span>{falsch.length === 1 ? `„${REZEPT[falsch[0].rezept].titel}“ passt` : `${falsch.length} Gerichte passen`} nicht mehr zu deinen Angaben.</span>
          <button type="button" onClick={() => { for (const s of new Set(falsch.map((e) => wochenStart(plan, e.datum)))) planeNeu(s, (e) => !unpassend(e, useSpeicher.getState().profil)); melde('Ersetzt') }}>Ersetzen</button></div>
      )}
      {gezeigt.every((w) => !w.essen.length) ? (
        <div className="leerstand"><Icon name="topf" groesse={74} /><h2>Hier ist noch nichts geplant</h2><p>Soll Knolle {mahlText(profil.mittag.length, profil.tage.length)} vorschlagen?</p><Taste onClick={() => planen(wahl === 'alle' ? aktuell : wahl)}>Woche planen</Taste><div className="abstand" />{wahl !== 'alle' && gezeigt[0] && zeilen(gezeigt[0])}</div>
      ) : (
        <>
          {gezeigt.map((w) => <div key={w.start}>{wahl === 'alle' && <h2 className="wochentitel">{wochenName(w.start, aktuell)}<small>{euro(w.korb.summe)}</small></h2>}{zeilen(w)}</div>)}
          <p className="wischtipp">{tipp ? <><Zeichen name="zurueck" groesse={17} dicke={2.6} />Wisch ein Gericht nach links für mehr</> : gekocht ? `${gekocht} von ${mehrzahl(alleEssen.length, 'Gericht', 'Gerichten')} gekocht` : ''}</p>
          <BudgetKarte wochen={gezeigt} rechts={`${artikel} Artikel`} onClick={() => zeigeReiter('einkauf')} />
          <div className="kasten"><b>Im Schnitt pro Portion</b><Bilanz wochen={gezeigt} />{[hinweis, artHinweis(profil, gezeigt.flatMap((w) => w.essen).map((e) => REZEPT[e.rezept]))].map((h) => h && <p key={h} className="leise klein" style={{ marginTop: 12 }}>{h}</p>)}</div>
          <p className="fussnote">Für {mehrzahl(n, 'Portion', 'Portionen')} pro {profil.mittag.length ? 'Mahlzeit' : 'Abend'}. Preise sind Schätzungen, Nährwerte Richtwerte.</p>
        </>
      )}
    </Rollseite>
  )
}
