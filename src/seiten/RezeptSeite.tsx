import { useMemo, useState } from 'react'
import { Herz, Icon, Mehr, RezeptTeller, RundTaste, Taste, Zeichen } from '../bausteine/Bausteine'
import { useClaude } from '../logik/claude'
import { ALLERGEN_NAME, ART_NAME, KATALOG, KUECHEN, REZEPT, verwandte } from '../logik/daten'
import { kurzDatum } from '../logik/datum'
import { euro, menge, mehrzahl, schrittText } from '../logik/format'
import { hindernisse, kuecheVon, los } from '../logik/planer'
import { platzName, platzVon, tagVon } from '../logik/mahl'
import { entferneEssen, hauptmarkt, loescheErfundenes, schalteFavorit, setzeEssen, setzeGekocht, speichereErfundenes, useSpeicher } from '../logik/speicher'
import { ersetze, gehe, melde, zurueck } from '../logik/weg'
import { portionen, rezeptPreis } from '../logik/warenkorb'
import type { Platz, Rezept, RezeptZutat } from '../logik/typen'

const WUERZEN = 'Zum Würzen'
/** Zutaten nach Komponenten, Reihenfolge wie im Rezept, Salz und Pfeffer am Schluss */
function komponenten(r: Rezept): [string, RezeptZutat[]][] {
  const g = new Map<string, RezeptZutat[]>()
  for (const z of r.zutaten) { const t = z.teil ?? ''; g.set(t, [...(g.get(t) ?? []), z]) }
  return [...g].sort(([a], [b]) => Number(a === WUERZEN) - Number(b === WUERZEN))
}

export function RezeptSeite({ id, platz }: { id: string; platz?: Platz }) {
  const profil = useSpeicher((s) => s.profil), favorit = useSpeicher((s) => s.favoriten.includes(id)), plan = useSpeicher((s) => s.plan), claude = useClaude()
  const [r] = useState(() => REZEPT[id]), [n, setN] = useState(() => portionen(profil)), [unten, setUnten] = useState(false)
  const vorrat = useMemo(() => new Set(profil.vorrat), [profil.vorrat]), f = n / r.portionen
  const proPortion = rezeptPreis(r, hauptmarkt(profil), vorrat), essen = plan?.essen.find((e) => platzVon(e) === platz && e.rezept === id)
  const probleme = hindernisse(r, profil), ernst = probleme.some((p) => p.startsWith('Enthält'))
  const auch = useMemo(() => verwandte(r).filter((x) => !hindernisse(x, profil).length).sort((a, b) => los(a.id + r.id) - los(b.id + r.id)).slice(0, 4), [r, profil])
  const abwandeln = claude ? [{ text: 'Von Claude abwandeln lassen', icon: 'sparkles', wechsel: true, tu: () => ersetze({ art: 'erfinden', vorlage: id, platz }) }] : []
  const loeschen = r.erfunden ? [{ text: 'Rezept löschen', icon: 'hourglass', rot: true, tief: 2, tu: () => { const alt = useSpeicher.getState().plan; loescheErfundenes(id); melde('Rezept gelöscht', () => { speichereErfundenes(r); useSpeicher.setState({ plan: alt }) }) } }] : []
  const menue = () => gehe({
    art: 'menue', titel: r.titel, punkte: essen ? [
      { text: 'Gegen ein anderes Gericht tauschen', icon: 'pan', wechsel: true, tu: () => ersetze({ art: 'tauschen', platz: platzVon(essen) }) },
      { text: 'Verschieben', icon: 'calendar', wechsel: true, tu: () => ersetze({ art: 'verschieben', platz: platzVon(essen) }) },
      { text: essen.gekocht ? 'Doch noch nicht gekocht' : 'Als gekocht markieren', icon: 'party', tu: () => setzeGekocht(platzVon(essen), !essen.gekocht) },
      ...abwandeln,
      { text: 'Aus dem Plan nehmen', icon: 'hourglass', rot: true, tief: 2, tu: () => { const p = platzVon(essen); entferneEssen(p); melde('Aus dem Plan genommen', () => setzeEssen(p, id)) } },
      ...loeschen,
    ] : [{ text: 'In den Plan legen', icon: 'calendar', wechsel: true, tu: () => ersetze({ art: 'einplanen', id }) }, ...abwandeln, ...loeschen],
  })
  /** für die Mahlzeit, von der man kommt, direkt einplanen */
  const fuerPlatz = () => { const alt = plan; setzeEssen(platz!, id); zurueck(9); melde(`${platzName(platz!, profil)}: ${r.titel}`, () => useSpeicher.setState({ plan: alt })) }
  return (
    <div className="huelle darueber">
      <div className="seite rezept" onScroll={(e) => setUnten(e.currentTarget.scrollTop > 230)}>
        <div className="rezept-kopf"><div className={unten ? 'fest' : ''}><RundTaste name="zurueck" text="Zurück" onClick={() => zurueck()} /><strong aria-hidden="true">{r.titel}</strong><RundTaste text={favorit ? 'Kein Favorit mehr' : 'Als Favorit merken'} onClick={() => schalteFavorit(id)}><Herz voll={favorit} /></RundTaste><Mehr onClick={menue} /></div></div>
        <div className="rezept-bild"><RezeptTeller r={r} className="gross" /></div>
        <div className="rezept-karte">
          {essen && <span className="leise">{platzName(platzVon(essen), profil)}, {kurzDatum(tagVon(platzVon(essen)))}</span>}
          <h1 lang="de">{r.titel}</h1><p>{r.info}</p>
          {probleme.length > 0 && <div className={`warnung ${ernst ? 'rot' : ''}`} style={{ margin: '14px 0 0' }}><span>{probleme.join(' · ')}</span></div>}
          <p className="eckdaten"><Zeichen name="uhr" groesse={17} /><span>{r.zeit} Min.{r.aktiv < r.zeit - 4 && <small> ({r.aktiv} aktiv)</small>}</span><span>{euro(proPortion)}<small> pro Portion</small></span></p>
          <div className="kasten werte vier"><div><b>{r.eiweiss} g</b><small>Eiweiß</small></div><div><b>{r.gemuese} g</b><small>Gemüse</small></div><div><b>{r.ballaststoffe} g</b><small>Ballaststoffe</small></div><div><b>{r.kcal}</b><small>kcal</small></div></div>
          <div className="marken">{r.erfunden && <span><Icon name="sparkles" groesse={18} />Von Claude erfunden</span>}<span>{KUECHEN.find((k) => k.id === kuecheVon(r))?.name}</span>{r.arten.map((a) => <span key={a}>{ART_NAME[a]}</span>)}{['vegetarisch', 'vegan', 'pescetarisch'].includes(r.diaet) && <span>{r.diaet[0].toUpperCase() + r.diaet.slice(1)}</span>}{r.kinder && <span>Kinderfreundlich</span>}{r.geraete.filter((g) => g !== 'herd').map((g) => <span key={g}><Icon name={g} groesse={18} />{g === 'ofen' ? 'Backofen' : 'Mixer'}</span>)}</div>

          <h2>Zutaten<span className="mini"><button type="button" aria-label="Weniger Portionen" disabled={n <= 1} onClick={() => setN(n - 1)}><Zeichen name="minus" groesse={18} /></button><span aria-live="polite">{mehrzahl(n, 'Portion', 'Portionen')}</span><button type="button" aria-label="Mehr Portionen" disabled={n >= 16} onClick={() => setN(n + 1)}><Zeichen name="plus" groesse={18} /></button></span></h2>
          {komponenten(r).map(([teil, zutaten]) => (
            <section key={teil} className="komponente">
              {teil && <h3>{teil}</h3>}
              <div className="kasten liste">{zutaten.map((z) => {
                const k = KATALOG[z.id]
                return <div key={z.id} className="zutat"><Icon name={k.icon} groesse={34} /><span><b>{k.name}</b>{z.hinweis && <small>{z.hinweis}</small>}{k.ersatz && !vorrat.has(z.id) && <small className="ersatz">Ersatz: {k.ersatz}</small>}</span><em>{teil === WUERZEN ? 'nach Geschmack' : menge(z.menge * f, z.einheit)}</em>{vorrat.has(z.id) && <span className="da" title="Hast du zu Hause"><Zeichen name="haken" groesse={18} dicke={3} /><span className="nurleser">zu Hause</span></span>}</div>
              })}</div>
            </section>
          ))}

          <h2>Zubereitung</h2>
          <ol className="schritte">{r.schritte.map((s, i) => <li key={i}><b>{i + 1}</b><span>{schrittText(s, f)}</span></li>)}</ol>
          {r.anrichten && <div className="merk anrichten"><Icon name="teller" groesse={32} /><span><b>Anrichten</b>{schrittText(r.anrichten, f)}</span></div>}
          {r.airfryer && profil.geraete.includes('airfryer') && <div className="merk"><Icon name="airfryer" groesse={32} /><span><b>Heißluftfritteuse</b>{r.airfryer}</span></div>}

          {(r.wissen || r.tipp || r.reste) && <h2>Aus der Profiküche</h2>}
          {r.wissen && <div className="merk"><Icon name="sparkles" groesse={32} /><span><b>Warum das klappt</b>{r.wissen}</span></div>}
          {r.tipp && <div className="merk"><Icon name="pan" groesse={32} /><span><b>Tipp</b>{r.tipp}</span></div>}
          {r.reste && <div className="merk"><Icon name="basket" groesse={32} /><span><b>Reste</b>{r.reste}</span></div>}

          {auch.length > 0 && <><h2>Auch als</h2><div className="kasten liste">{auch.map((x) => <button key={x.id} type="button" className="zeile mitteller" onClick={() => gehe({ art: 'rezept', id: x.id, platz })}><RezeptTeller r={x} /><span>{x.titel}<small>{x.zeit} Min. · {x.eiweiss} g Eiweiß</small></span><Zeichen name="weiter" groesse={18} /></button>)}</div></>}
          <p className="fussnote" style={{ textAlign: 'left', margin: '18px 2px 0' }}>Außerdem pro Portion: {r.kohlenhydrate} g Kohlenhydrate, {r.fett} g Fett. {r.allergene.length ? `Enthält ${r.allergene.map((a) => ALLERGEN_NAME[a]).join(', ')}. ` : ''}Nährwerte sind Richtwerte. Prüf bei Allergien die Etiketten deiner Produkte.{r.erfunden && ' Dieses Rezept hat Claude geschrieben, es wurde nicht nachgekocht.'}</p>
        </div>
      </div>
      <div className="fuss">{essen || plan === null ? <Taste onClick={() => gehe({ art: 'kochen', id, platz: essen && platzVon(essen), portionen: n })}>Jetzt kochen</Taste> : <div style={{ display: 'flex', gap: 10 }}>{platz ? <Taste onClick={fuerPlatz}>Für {platzName(platz, profil)}</Taste> : <Taste onClick={() => gehe({ art: 'einplanen', id })}>In den Plan</Taste>}<Taste art="leise" onClick={() => gehe({ art: 'kochen', id, portionen: n })}>Kochen</Taste></div>}</div>
    </div>
  )
}
