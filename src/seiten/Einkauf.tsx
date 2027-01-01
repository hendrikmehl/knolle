import { useMemo, useState } from 'react'
import { Icon, Kaestchen, KettenKachel, Mehr, RundTaste, Rollseite, Segment, Taste, Zeichen } from '../bausteine/Bausteine'
import { ABTEILUNGEN, KATALOG } from '../logik/daten'
import { TAGE_KURZ, tageZwischen, wochentag } from '../logik/datum'
import { euro, menge } from '../logik/format'
import { KETTE, OHNE_MARKT, beiMarkt, markeIn } from '../logik/ketten'
import { hauptmarkt, rechneWochen, schalteHaken, setzeHabIch, useSpeicher, type Woche } from '../logik/speicher'
import type { Posten } from '../logik/typen'
import { gehe, melde } from '../logik/weg'
import { BudgetKarte, useWochenwahl, wochenName } from './Plan'

export const packungText = (p: Posten) => p.kauf.map(({ anzahl, packung: { text } }) =>
  anzahl === 1 ? text : /^1 (Stück|Bund|Liter)$/.test(text) ? `${anzahl}${text.slice(1)}` : `${anzahl} × ${text}`).join(' + ')

/** Frisches Fleisch, das erst spät in der Woche dran ist: Hinweis für Kühlfach oder zweiten Einkauf */
const spaet = (w: Woche, p: Posten) => {
  if (KATALOG[p.id].abteilung !== 'fleisch') return ''
  const erster = w.essen.filter((e) => p.rezepte.includes(e.rezept) && !e.gekocht)[0]?.datum
  return erster && tageZwischen(w.start, erster) > 2 ? ` · erst für ${TAGE_KURZ[wochentag(erster)]}` : ''
}

function alsText(wochen: Woche[], kette: string, haken: Record<string, boolean>, eigene: { text: string; erledigt: boolean }[]) {
  const zeilen: string[] = [kette === OHNE_MARKT ? 'Einkaufsliste' : `Einkaufsliste ${KETTE[kette].name}`]
  for (const w of wochen) for (const [abt, name] of ABTEILUNGEN) {
    const p = w.korb.posten.filter((x) => KATALOG[x.id].abteilung === abt && !haken[`${w.start}:${x.id}`])
    if (p.length) zeilen.push('', name, ...p.map((x) => `- ${KATALOG[x.id].name}: ${packungText(x)}`))
  }
  const offen = eigene.filter((e) => !e.erledigt)
  if (offen.length) zeilen.push('', 'Außerdem', ...offen.map((e) => `- ${e.text}`))
  return zeilen.join('\n')
}

export function EinkaufSeite() {
  const { profil, haken, habIch, eigene, plan, setze, setzeProfil } = useSpeicher()
  const { ab, aktuell, wahl, setWahl } = useWochenwahl()
  const [vorratOffen, setVorratOffen] = useState(false)
  const wochen = wahl === 'alle' ? ab.filter((w) => w.essen.length) : ab.filter((w) => w.start === wahl)
  const markt = hauptmarkt(profil)
  const posten = wochen.flatMap((w) => w.korb.posten.map((p) => ({ p, w, k: `${w.start}:${p.id}` })))
  const daheim = wochen.flatMap((w) => w.korb.vorhanden.map((p) => ({ p, w, k: `${w.start}:${p.id}` })))
  const erledigt = posten.filter((x) => haken[x.k]).length + eigene.filter((e) => e.erledigt).length
  const gesamt = posten.length + eigene.length
  const vergleich = useMemo(() => {
    if (!plan || profil.ketten.length < 2) return []
    const starts = new Set(wochen.map((w) => w.start))
    return profil.ketten.map((id) => ({ id, summe: rechneWochen(plan, profil, habIch, id).filter((w) => starts.has(w.start)).reduce((s, w) => s + w.korb.summe, 0) })).sort((a, b) => a.summe - b.summe)
  }, [plan, profil, habIch, wahl])

  const teilen = async () => {
    const text = alsText(wochen, markt, haken, eigene)
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: 'Einkaufsliste', text }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
    }
    try { await navigator.clipboard.writeText(text); melde('Liste kopiert') } catch { gehe({ art: 'text', titel: 'Einkaufsliste', text }) }
  }
  const menue = () => gehe({
    art: 'menue', titel: 'Einkaufsliste', punkte: [
      { text: 'Liste teilen oder kopieren', icon: 'basket', tu: () => void teilen() },
      { text: 'Alle Haken entfernen', icon: 'sparkles', tu: () => { const alt = { haken, eigene }; setze({ haken: {}, eigene: eigene.map((e) => ({ ...e, erledigt: false })) }); melde('Haken entfernt', () => setze(alt)) } },
      ...(eigene.some((e) => e.erledigt) ? [{ text: 'Erledigte eigene Artikel löschen', icon: 'cart', tu: () => { const alt = eigene; setze({ eigene: eigene.filter((e) => !e.erledigt) }); melde('Gelöscht', () => setze({ eigene: alt })) } }] : []),
    ],
  })
  return (
    <Rollseite titel="Einkauf" rechts={<><RundTaste name="plus" text="Eigenen Artikel hinzufügen" onClick={() => gehe({ art: 'artikel' })} /><Mehr onClick={menue} /></>}>
      <Segment wert={wahl} onChange={setWahl} punkte={[['alle', 'Alle'], ...ab.map((w) => [w.start, wochenName(w.start, aktuell)] as [string, string])]} />
      <div className="abstand" />
      {!gesamt ? (
        <div className="leerstand"><Icon name="cart" groesse={74} /><h2>Deine Liste ist leer</h2><p>Sobald Gerichte geplant sind, steht hier alles, was du brauchst.</p></div>
      ) : (
        <>
          {posten.length > 0 && <BudgetKarte wochen={wochen} rechts={erledigt ? `${erledigt}/${gesamt} im Wagen` : `${gesamt} Artikel`} onClick={() => gehe({ art: 'frage', id: 'budget' })} />}
          {vergleich.length > 1 && posten.length > 0 && (
            <div className="maerkte" role="radiogroup" aria-label="Markt">
              {vergleich.map(({ id, summe }) => <button key={id} type="button" role="radio" aria-checked={id === markt} className={id === markt ? 'an' : ''} onClick={() => setzeProfil({ ketten: [id, ...profil.ketten.filter((x) => x !== id)] })}><KettenKachel id={id} klein />{euro(summe)}</button>)}
            </div>
          )}
          <Taste className="schmal abstand" art="leise" onClick={() => void teilen()}><Zeichen name="teilen" groesse={19} />Liste teilen</Taste>
        </>
      )}
      {ABTEILUNGEN.map(([abt, name]) => {
        const hier = posten.filter((x) => KATALOG[x.p.id].abteilung === abt)
        return hier.length > 0 && (
          <section key={abt} className="gruppe">
            <h2>{name}<small>{hier.length}</small></h2>
            <div className="kasten liste">{hier.map(({ p, w, k }) => {
              const marke = markeIn(markt, KATALOG[p.id])
              return (
                <div key={k} className={`posten ${haken[k] ? 'fertig' : ''}`}>
                  <button type="button" className="posten-haupt" onClick={() => gehe({ art: 'posten', id: p.id, start: w.start })}>
                    <Icon name={KATALOG[p.id].icon} groesse={34} /><span><b>{KATALOG[p.id].name}</b><small>{packungText(p)}{marke && ` · ${marke}`}{spaet(w, p)}{wahl === 'alle' && wochen.length > 1 && ` · ${wochenName(w.start, aktuell)}`}</small>{KATALOG[p.id].selten && <small className="ersatz">Nicht da? {KATALOG[p.id].ersatz}</small>}</span><span className="preis">{euro(p.preis)}</span>
                  </button>
                  <button type="button" className="posten-haken" role="checkbox" aria-checked={!!haken[k]} aria-label={`${KATALOG[p.id].name} abhaken`} onClick={() => schalteHaken(k)}><Kaestchen an={!!haken[k]} rund /></button>
                </div>
              )
            })}</div>
          </section>
        )
      })}
      {eigene.length > 0 && (
        <section className="gruppe">
          <h2>Eigene Artikel<small>{eigene.length}</small></h2>
          <div className="kasten liste">{eigene.map((e) => (
            <div key={e.id} className={`posten ${e.erledigt ? 'fertig' : ''}`}>
              <div className="posten-haupt"><Icon name="basket" groesse={34} /><span><b>{e.text}</b></span><button type="button" aria-label={`${e.text} löschen`} className="leise" style={{ padding: 10 }} onClick={() => { const alt = eigene; setze({ eigene: eigene.filter((x) => x.id !== e.id) }); melde('Gelöscht', () => setze({ eigene: alt })) }}><Zeichen name="zu" groesse={17} /></button></div>
              <button type="button" className="posten-haken" role="checkbox" aria-checked={e.erledigt} aria-label={`${e.text} abhaken`} onClick={() => setze({ eigene: eigene.map((x) => (x.id === e.id ? { ...x, erledigt: !x.erledigt } : x)) })}><Kaestchen an={e.erledigt} rund /></button>
            </div>
          ))}</div>
        </section>
      )}
      {daheim.length > 0 && (
        <section className="gruppe">
          <h2><button type="button" aria-expanded={vorratOffen} onClick={() => setVorratOffen(!vorratOffen)} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', minHeight: 40 }}>Schon zu Hause<small className="leise">{daheim.length}</small><span style={{ marginLeft: 'auto', transform: vorratOffen ? 'rotate(90deg)' : undefined, transition: 'transform .2s', display: 'grid' }}><Zeichen name="weiter" groesse={18} /></span></button></h2>
          {vorratOffen && <div className="kasten liste">{daheim.map(({ p, k }) => (
            <div key={k} className="posten">
              <div className="posten-haupt"><Icon name={KATALOG[p.id].icon} groesse={34} /><span><b>{KATALOG[p.id].name}</b><small>{menge(p.bedarf, KATALOG[p.id].basis)} gebraucht{p.rest > 0 && ' · Rest aus der Vorwoche'}</small></span></div>
              {!(p.rest > 0) && <button type="button" className="textknopf" style={{ paddingRight: 16 }} onClick={() => { setzeHabIch(k, false); if (profil.vorrat.includes(p.id)) setzeProfil({ vorrat: profil.vorrat.filter((x) => x !== p.id) }); melde(`${KATALOG[p.id].name.split(',')[0]} steht jetzt auf der Liste`) }}>Kaufen</button>}
            </div>
          ))}</div>}
        </section>
      )}
      {posten.some((x) => spaet(x.w, x.p)) && <p className="fussnote">Fleisch mit „erst für …“ frierst du am besten ein oder kaufst es später.</p>}
      {posten.length > 0 && <p className="fussnote">Schätzpreise für Eigenmarken {beiMarkt(markt)}. Angebote und Preise vor Ort können abweichen.</p>}
    </Rollseite>
  )
}
