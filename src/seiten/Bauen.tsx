import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon, Marke, RezeptTeller, RollZahl, Taste, Zeichen } from '../bausteine/Bausteine'
import { ABNEIGUNGEN, ALLERGENE, KATALOG, REZEPT, REZEPTE } from '../logik/daten'
import { euro, euro0, mehrzahl } from '../logik/format'
import { KETTE, OHNE_MARKT } from '../logik/ketten'
import { mahlText } from '../logik/mahl'
import { passende } from '../logik/planer'
import { entwerfePlan, hauptmarkt, rechneWochen, useSpeicher } from '../logik/speicher'
import type { Plan } from '../logik/typen'

const UMFANG = 2 * Math.PI * 46
const PHASEN = [1100, 1700, 1300, 1000, 1200, 900]

/** Animation, während der Plan entsteht. Alle Zahlen darin sind die echten Ergebnisse. */
export function Bauen({ fertig, budgetAendern, abbrechen }: { fertig: () => void; budgetAendern: () => void; abbrechen: () => void }) {
  const { profil, favoriten, plan: alterPlan, setze } = useSpeicher()
  const zuletzt = useRef(alterPlan?.essen.map((e) => e.rezept) ?? [])
  const [plan, setPlan] = useState<Plan | null | undefined>(undefined)
  const [phase, setPhase] = useState(0)
  const [takt, setTakt] = useState(0)
  const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => { // erst das erste Bild zeigen, dann rechnen
    const uhr = setTimeout(() => setPlan(entwerfePlan(profil, favoriten, zuletzt.current)), 300)
    return () => clearTimeout(uhr)
  }, [])
  useEffect(() => {
    if (plan === undefined || phase >= PHASEN.length) return
    const uhr = setTimeout(() => { setPhase(phase + 1); setTakt(0) }, ruhig ? 500 : PHASEN[phase])
    return () => clearTimeout(uhr)
  }, [phase, plan === undefined])
  useEffect(() => { const uhr = setInterval(() => setTakt((t) => t + 1), 230); return () => clearInterval(uhr) }, [phase])

  const zahlen = useMemo(() => {
    if (!plan) return null
    const wochen = rechneWochen(plan, profil, {}).filter((w) => w.essen.length)
    const posten = wochen.flatMap((w) => w.korb.posten).sort((a, b) => b.preis - a.preis)
    const daheim = [...new Set(wochen.flatMap((w) => w.korb.vorhanden.filter((p) => profil.vorrat.includes(p.id)).map((p) => p.id)))]
    return { summe: wochen.reduce((s, w) => s + w.korb.summe, 0), posten, daheim, artikel: posten.length }
  }, [plan])
  const proben = useMemo(() => {
    const gut = passende(profil).sort(() => Math.random() - 0.5).slice(0, 6).map((r) => r.id)
    return [...gut.slice(0, 2), ...(plan?.essen.slice(0, 5).map((e) => e.rezept) ?? [])]
  }, [plan])

  const abbruch = plan === null
  if (abbruch) return (
    <div className="bauen"><Marke /><div className="bauen-text"><h1>Kein Gericht passt zu allen Angaben</h1><p>Lockere zum Beispiel Kochzeit, Geräte oder was du nicht magst. An Allergien rütteln wir nicht.</p></div><div style={{ flex: 1 }} /><Taste onClick={abbrechen}>Angaben ändern</Taste></div>
  )
  const wochen = profil.zeitraum === 'monat' ? 4 : 1, mittags = plan ? plan.essen.filter((e) => e.mahl === 'mittag').length : profil.mittag.length * wochen
  const was = mahlText(mittags, plan ? plan.essen.length - mittags : profil.tage.length * wochen)
  const diff = zahlen ? Math.round((profil.budget - zahlen.summe) * 100) / 100 : 0
  const schaut = (laenge: number, tempo = 1) => Math.min(laenge - 1, Math.floor(takt / tempo))
  const weg = [...ALLERGENE.filter(([id]) => profil.allergene.includes(id)), ...ABNEIGUNGEN.filter(([id]) => profil.abneigungen.includes(id))].map((x) => x[2])

  let titel = '', unter: ReactNode = '', innen: ReactNode = null
  if (phase === 0) {
    const gut = ['pasta', 'broccoli', 'tomato', 'rice', 'cheese', 'potato'].slice(0, Math.max(3, 7 - weg.length))
    const dinge = [...new Set(weg)].slice(0, 4).map((icon) => ({ icon, nein: true })).concat(gut.map((icon) => ({ icon, nein: false }))).slice(0, 7)
    titel = `Wir planen für ${profil.erwachsene + profil.kinder}`; unter = `${was} · ${profil.budget} € Budget`
    innen = <div style={{ width: '100%', height: '100%', position: 'relative' }}>{dinge.map((d, i) => {
      const w = (i / dinge.length) * 2 * Math.PI - 1.2
      return <span key={d.icon} className="schwebe" style={{ left: `calc(${50 + 32 * Math.cos(w)}% - 21px)`, top: `calc(${50 + 32 * Math.sin(w)}% - 21px)`, animationDelay: `${i * 0.14}s` }}><span className={d.nein ? 'verboten' : ''}><Icon name={d.icon} groesse={d.nein ? 34 : 42} /></span></span>
    })}</div>
  } else if (phase === 1) {
    const id = proben[schaut(proben.length)]
    titel = 'Was schmeckt euch?'; unter = <><RollZahl schnell wert={Math.min(REZEPTE.length, Math.round(((takt + 1) / 9) * REZEPTE.length)).toLocaleString('de-DE')} /> Gerichte geprüft</>
    innen = <div key={id} className="fotokreis"><RezeptTeller r={REZEPT[id]} /></div>
  } else if (phase === 2 && zahlen) {
    const p = zahlen.posten[schaut(Math.min(zahlen.posten.length, 5))]
    titel = 'Preise werden geschätzt'; unter = hauptmarkt(profil) === OHNE_MARKT ? 'Durchschnitt der Supermärkte' : `Preisniveau ${KETTE[hauptmarkt(profil)].name}`
    innen = p && <div key={p.id}><Icon name={KATALOG[p.id].icon} groesse={64} /><div style={{ fontSize: 34, fontWeight: 750, letterSpacing: '-.03em' }}><RollZahl wert={euro(p.preis)} /></div><small className="leise">{KATALOG[p.id].name.split(',')[0]}</small></div>
  } else if (phase === 3 && zahlen) {
    titel = 'Blick in deinen Vorrat'; unter = `${mehrzahl(zahlen.daheim.length, 'Zutat', 'Zutaten')} schon zu Hause`
    innen = <div className="ring-liste">{zahlen.daheim.slice(0, 5).slice(0, takt + 1).map((id) => <span key={id}><Icon name={KATALOG[id].icon} groesse={22} />{KATALOG[id].name.split(',')[0]}<b style={{ color: 'var(--gruen)', display: 'grid' }}><Zeichen name="haken" groesse={15} dicke={3} /></b></span>)}</div>
  } else if (phase === 4 && zahlen) {
    titel = 'Einkaufsliste wird geschrieben'; unter = <><RollZahl schnell wert={String(Math.min(zahlen.artikel, Math.round(((takt + 1) / 7) * zahlen.artikel)))} /> Artikel zu kaufen</>
    const von = Math.max(0, Math.min(takt, zahlen.posten.length) - 5)
    innen = <div className="ring-liste">{zahlen.posten.slice(von, von + 5).slice(0, takt + 1).map((p) => <span key={p.id}><Icon name={KATALOG[p.id].icon} groesse={22} />{KATALOG[p.id].name.split(',')[0]}</span>)}</div>
  } else if (zahlen) {
    const ende = phase >= PHASEN.length, teil = ende ? 1 : Math.min(1, (takt + 1) / 6)
    titel = ende ? (diff >= 0 ? `${euro(diff)} unter Budget` : `${euro(-diff)} über Budget`) : 'Alles zusammengerechnet'
    unter = ende ? (diff >= 0 ? `${was} ${plan?.essen.length === 1 ? 'ist' : 'sind'} geplant` : 'Günstiger geht es mit deinen Angaben kaum.') : `${was} für ${profil.erwachsene + profil.kinder}`
    innen = <div><small className="leise">Geschätzt</small><div className="ring-summe" style={{ color: ende ? (diff >= 0 ? 'var(--gruen)' : 'var(--gelb)') : undefined }}><RollZahl schnell={!ende} wert={euro0(zahlen.summe * teil)} /></div><span className="leise">von {profil.budget} €</span></div>
  }
  const ende = phase >= PHASEN.length && !!zahlen
  const ring = ende ? 1 : Math.min(0.96, (phase + 0.55) / PHASEN.length)
  const uebernehmen = () => { if (plan) setze({ plan, fertig: true, haken: {}, habIch: {}, altePlanung: false }); fertig() }
  return (
    <div className="bauen" onClick={() => plan && phase < PHASEN.length && setPhase(PHASEN.length)}>
      <Marke />
      <div className="bauen-text" key={Math.min(phase, PHASEN.length)} aria-live="polite"><h1 style={{ color: ende ? (diff >= 0 ? 'var(--gruen)' : 'var(--gelb)') : undefined }}>{titel}</h1><p>{unter}</p></div>
      <div className="ring">
        <svg viewBox="0 0 101 101"><circle cx="50.5" cy="50.5" r="46" style={{ strokeWidth: 3.2 }} /><circle cx="50.5" cy="50.5" r="46" style={{ strokeWidth: 3.2, stroke: ende && diff < 0 ? '#d98a1f' : undefined }} strokeDasharray={UMFANG} strokeDashoffset={UMFANG * (1 - ring)} /></svg>
        <div className="ring-innen">{innen}</div>
        {ende && diff >= 0 && <span className="ring-haken"><Zeichen name="haken" groesse={19} dicke={3.4} /></span>}
      </div>
      <div style={{ flex: 1 }} />
      {ende && <div style={{ width: '100%', display: 'grid', gap: 8, animation: 'blende .4s' }}><Taste onClick={uebernehmen}>Zum Wochenplan</Taste>{diff < 0 && <Taste art="leise" onClick={budgetAendern}>Budget ändern</Taste>}</div>}
    </div>
  )
}
