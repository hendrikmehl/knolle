import { useMemo, useState } from 'react'
import { Foto, Herz, Icon, Mehr, RundTaste, Taste, Zeichen } from '../bausteine/Bausteine'
import { ALLERGEN_NAME, KATALOG, KUECHEN, REZEPT, SCHAERFEN } from '../logik/daten'
import { kurzDatum, tagName } from '../logik/datum'
import { euro, menge, mehrzahl, schrittText } from '../logik/format'
import { hindernisse, kuecheVon } from '../logik/planer'
import { entferneEssen, hauptmarkt, schalteFavorit, setzeEssen, setzeGekocht, useSpeicher } from '../logik/speicher'
import { ersetze, gehe, melde, zurueck } from '../logik/weg'
import { portionen, rezeptPreis } from '../logik/warenkorb'

export function RezeptSeite({ id, datum }: { id: string; datum?: string }) {
  const profil = useSpeicher((s) => s.profil), favorit = useSpeicher((s) => s.favoriten.includes(id)), plan = useSpeicher((s) => s.plan)
  const r = REZEPT[id], [n, setN] = useState(() => portionen(profil)), [unten, setUnten] = useState(false)
  const vorrat = useMemo(() => new Set(profil.vorrat), [profil.vorrat]), f = n / r.portionen
  const proPortion = rezeptPreis(r, hauptmarkt(profil), vorrat), essen = plan?.essen.find((e) => e.datum === datum && e.rezept === id)
  const probleme = hindernisse(r, profil), ernst = probleme.some((p) => p.startsWith('Enthält'))
  const menue = () => gehe({
    art: 'menue', titel: r.titel, punkte: essen ? [
      { text: 'Gegen ein anderes Gericht tauschen', icon: 'sparkles', wechsel: true, tu: () => ersetze({ art: 'tauschen', datum: essen.datum }) },
      { text: 'Auf einen anderen Tag legen', icon: 'calendar', wechsel: true, tu: () => ersetze({ art: 'verschieben', datum: essen.datum }) },
      { text: essen.gekocht ? 'Doch noch nicht gekocht' : 'Als gekocht markieren', icon: 'pan', tu: () => setzeGekocht(essen.datum, !essen.gekocht) },
      { text: 'Aus dem Plan nehmen', icon: 'hourglass', rot: true, tief: 2, tu: () => { const e = essen; entferneEssen(e.datum); melde('Aus dem Plan genommen', () => setzeEssen(e.datum, e.rezept)) } },
    ] : [{ text: 'In den Plan legen', icon: 'calendar', wechsel: true, tu: () => ersetze({ art: 'einplanen', id }) }],
  })
  return (
    <div className="huelle darueber">
      <div className="seite rezept" onScroll={(e) => setUnten(e.currentTarget.scrollTop > 300)}>
        <div className="rezept-kopf"><div className={unten ? 'fest' : ''}><RundTaste name="zurueck" text="Zurück" onClick={() => zurueck()} /><strong aria-hidden="true">{r.titel}</strong><RundTaste text={favorit ? 'Kein Favorit mehr' : 'Als Favorit merken'} onClick={() => schalteFavorit(id)}><Herz voll={favorit} /></RundTaste><Mehr onClick={menue} /></div></div>
        <div className="rezept-foto"><Foto id={id} sofort /></div>
        <div className="rezept-karte">
          {datum && <span className="leise">{tagName(datum)}, {kurzDatum(datum)}</span>}
          <h1>{r.titel}</h1><p>{r.info}</p>
          {probleme.length > 0 && <div className={`warnung ${ernst ? 'rot' : ''}`} style={{ margin: '14px 0 0' }}><span>{probleme.join(' · ')}</span></div>}
          <div className="werte"><div><b>{r.zeit} Min.</b><small>Zeit</small></div><div><b>{euro(proPortion)}</b><small>Pro Portion</small></div><div><b>{euro(proPortion * n)}</b><small>Gesamt</small></div></div>
          <div className="marken"><span>{KUECHEN.find((k) => k.id === kuecheVon(r))?.name}</span>{['vegetarisch', 'vegan', 'pescetarisch'].includes(r.diaet) && <span>{r.diaet[0].toUpperCase() + r.diaet.slice(1)}</span>}{r.schaerfe > 0 && <span><Icon name="chili" groesse={17} />{SCHAERFEN[r.schaerfe]}</span>}{r.kinder && <span>Kinderfreundlich</span>}{r.geraete.filter((g) => g !== 'herd').map((g) => <span key={g}><Icon name={g} groesse={18} />{g === 'ofen' ? 'Backofen' : 'Mixer'}</span>)}</div>

          <h2>Zutaten<span className="mini"><button type="button" aria-label="Weniger Portionen" disabled={n <= 1} onClick={() => setN(n - 1)}><Zeichen name="minus" groesse={18} /></button><span aria-live="polite">{mehrzahl(n, 'Portion', 'Portionen')}</span><button type="button" aria-label="Mehr Portionen" disabled={n >= 16} onClick={() => setN(n + 1)}><Zeichen name="plus" groesse={18} /></button></span></h2>
          <div className="kasten liste">{r.zutaten.map((z) => (
            <div key={z.id} className="zutat"><Icon name={KATALOG[z.id].icon} groesse={34} /><span><b>{KATALOG[z.id].name}</b>{z.hinweis && <small>{z.hinweis}</small>}</span><em>{menge(z.menge * f, z.einheit)}</em>{vorrat.has(z.id) && <span className="da" title="Hast du zu Hause"><Zeichen name="haken" groesse={18} dicke={3} /><span className="nurleser">zu Hause</span></span>}</div>
          ))}</div>

          <h2>Zubereitung</h2>
          <ol className="schritte">{r.schritte.map((s, i) => <li key={i}><b>{i + 1}</b><span>{schrittText(s, f)}</span></li>)}</ol>
          {r.airfryer && profil.geraete.includes('airfryer') && <div className="merk"><Icon name="airfryer" groesse={32} /><span><b>Heißluftfritteuse</b>{r.airfryer}</span></div>}
          <div className="merk"><Icon name="sparkles" groesse={32} /><span><b>Tipp</b>{r.tipp}</span></div>
          <div className="merk"><Icon name="basket" groesse={32} /><span><b>Reste</b>{r.reste}</span></div>

          <h2>Pro Portion</h2>
          <div className="kasten"><div className="werte" style={{ margin: 0, gridTemplateColumns: 'repeat(4, 1fr)' }}><div><b>{r.kcal}</b><small>kcal</small></div><div><b>{r.eiweiss} g</b><small>Eiweiß</small></div><div><b>{r.kohlenhydrate} g</b><small>Kohlenh.</small></div><div><b>{r.ballaststoffe} g</b><small>Ballastst.</small></div></div></div>
          <p className="fussnote" style={{ textAlign: 'left', margin: '12px 2px 0' }}>{r.allergene.length ? `Enthält ${r.allergene.map((a) => ALLERGEN_NAME[a]).join(', ')}. ` : ''}Nährwerte sind Richtwerte. Prüf bei Allergien die Etiketten deiner Produkte. Das Foto zeigt ein Beispiel.</p>
        </div>
      </div>
      <div className="fuss">{essen || plan === null ? <Taste onClick={() => gehe({ art: 'kochen', id, datum: essen?.datum, portionen: n })}>Jetzt kochen</Taste> : <div style={{ display: 'flex', gap: 10 }}><Taste onClick={() => gehe({ art: 'einplanen', id })}>In den Plan</Taste><Taste art="leise" onClick={() => gehe({ art: 'kochen', id, portionen: n })}>Kochen</Taste></div>}</div>
    </div>
  )
}
