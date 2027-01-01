import { useMemo, useState } from 'react'
import { Icon, RundTaste, Rollseite, Taste, Zeichen } from '../bausteine/Bausteine'
import { ABNEIGUNGEN, ALLERGENE, ARTEN, DIAETEN, GERAETE, KUECHEN, REZEPTE, ZIELE } from '../logik/daten'
import { TAGE_KURZ } from '../logik/datum'
import { KETTE } from '../logik/ketten'
import { mehrzahl } from '../logik/format'
import { passende } from '../logik/planer'
import { stufenName } from '../logik/skala.mjs'
import { REGELN } from '../logik/teller.mjs'
import { MAHLNAME, mahle, tageFuer } from '../logik/mahl'
import { OHNE_ORT, allesLoeschen, useSpeicher } from '../logik/speicher'
import type { Profil } from '../logik/typen'
import { gehe, melde, useWeg, zurueck } from '../logik/weg'
import { FRAGE } from './fragen/Fragen'
import { zielHinweis } from './Plan'

const namen = (liste: [string | number, string, string][], an: string[]) => liste.filter(([id]) => an.includes(String(id))).map((x) => x[1]).join(', ')

export function ProfilSeite() {
  const p = useSpeicher((s) => s.profil)
  const gruppen: [string, [string, string, string, string][]][] = [
    ['Haushalt & Einkauf', [
      ['plz', 'pin', 'Wohnort', p.ort ? `${p.plz} ${p.ort}` : 'Nicht angegeben'],
      ['maerkte', 'store', 'Supermärkte', p.ketten.map((k) => KETTE[k].name).join(', ') || 'Egal, mit Durchschnittspreisen'],
      ['personen', 'house', 'Personen', `${p.erwachsene} Erw.${p.kinder ? `, ${mehrzahl(p.kinder, 'Kind', 'Kinder')}` : ''}`],
      ['tage', 'calendar', 'Mahlzeiten', mahle(p).map((m) => `${MAHLNAME[m]}: ${tageFuer(p, m).length === 7 ? 'täglich' : tageFuer(p, m).map((t) => TAGE_KURZ[t]).join(', ')}`).join(' · ')],
      ['budget', 'money', 'Budget', `${p.budget} € ${p.zeitraum === 'monat' ? 'für vier Wochen' : 'pro Woche'}`],
      ['vorrat', 'basket', 'Vorrat', mehrzahl(p.vorrat.length, 'Zutat', 'Zutaten')],
    ]],
    ['Geschmack', [
      ['diaet', 'topf', 'Ernährung', DIAETEN.find((d) => d[0] === p.diaet)![1]],
      ['allergien', 'peanut', 'Allergien', namen(ALLERGENE, p.allergene) || 'Keine'],
      ['abneigungen', 'mushroom', 'Mag ich nicht', namen(ABNEIGUNGEN, p.abneigungen) || 'Nichts'],
      ['kuechen', 'pizza', 'Am liebsten', [...ARTEN.map((a) => [a[0], a[1]]), ...KUECHEN.map((k) => [k.id, k.name])].filter(([id]) => p.kuechen.includes(id)).map((x) => x[1]).join(', ') || 'Alles'],
      ['ausgefallen', 'sparkles', 'Wie ausgefallen', stufenName(p.ausgefallen)],
      ['ziele', 'salad', 'Darauf achten', namen(ZIELE, p.ziele) || 'Nichts Besonderes'],
      ['zeit', 'hourglass', 'Kochzeit', p.zeit ? `Bis ${p.zeit} Minuten` : 'Egal'],
      ['geraete', 'pan', 'Geräte', namen(GERAETE, p.geraete)],
    ]],
  ]
  const loeschen = () => gehe({
    art: 'menue', titel: 'Alles löschen?', hinweis: 'Plan, Einkaufsliste, Favoriten und Angaben werden von diesem Gerät entfernt. Das lässt sich nicht rückgängig machen.',
    punkte: [{ text: 'Ja, alles löschen', icon: 'fire', rot: true, tu: () => setTimeout(() => { useWeg.setState({ reiter: 'plan', stapel: [] }); allesLoeschen() }, 150) }],
  })
  return (
    <Rollseite titel="Profil">
      {gruppen.map(([titel, zeilen]) => (
        <section key={titel} className="gruppe" style={{ marginTop: titel === 'Geschmack' ? undefined : 0 }}>
          <h2>{titel}</h2>
          <div className="kasten liste">{zeilen.map(([id, icon, name, wert]) => <button key={id} type="button" className="zeile" onClick={() => gehe({ art: 'frage', id })}><Icon name={icon} groesse={30} /><span>{name}<small>{wert}</small></span><Zeichen name="weiter" groesse={18} /></button>)}</div>
        </section>
      ))}
      <section className="gruppe">
        <div className="kasten liste">
          <button type="button" className="zeile" onClick={() => window.dispatchEvent(new Event('knolle-bauen'))}><Icon name="die" groesse={30} /><span>Neuen Plan erstellen<small>Ab heute, mit deinen aktuellen Angaben</small></span><Zeichen name="weiter" groesse={18} /></button>
          <button type="button" className="zeile" onClick={() => gehe({ art: 'quellen' })}><Icon name="sparkles" groesse={30} /><span>Daten & Quellen</span><Zeichen name="weiter" groesse={18} /></button>
          <button type="button" className="zeile rot" onClick={loeschen}><Icon name="fire" groesse={30} /><span>Alles löschen</span></button>
        </div>
      </section>
      <p className="fussnote">{REZEPTE.length.toLocaleString('de-DE')} Gerichte, davon {passende(p).length.toLocaleString('de-DE')} passend für dich. Deine Angaben bleiben auf diesem Gerät.</p>
    </Rollseite>
  )
}

/** Eine einzelne Frage aus der Einrichtung bearbeiten */
export function FrageSeite({ id }: { id: string }) {
  const { profil, setzeProfil, plan } = useSpeicher(), frage = FRAGE[id]
  const [entwurf, setEntwurf] = useState<Profil>(profil)
  const auswahl = useMemo(() => passende(entwurf).length, [entwurf]), hinweis = useMemo(() => zielHinweis(entwurf), [entwurf]), gueltig = (frage.gueltig?.(entwurf) ?? true) && auswahl > 0
  const sichern = () => {
    const neu = { ...entwurf, ...(!entwurf.ort && OHNE_ORT) }
    if (id === 'plz' && neu.ort && neu.plz !== profil.plz) melde('Gespeichert. Schau, ob deine Märkte noch stimmen.')
    else if (plan && ['ziele', 'diaet', 'zeit', 'kuechen', 'ausgefallen', 'geraete', 'tage', 'abneigungen', 'allergien', 'personen'].includes(id)) melde('Gespeichert', () => window.dispatchEvent(new Event('knolle-bauen')), 'Neu planen')
    else melde('Gespeichert')
    setzeProfil(neu)
    if (id === 'budget' && plan) useSpeicher.setState({ plan: { ...plan, budgetProWoche: neu.zeitraum === 'monat' ? neu.budget / 4 : neu.budget } })
    zurueck()
  }
  return (
    <div className="huelle darueber einrichten">
      <div className="einrichten-kopf" style={{ paddingTop: 0 }}><RundTaste name="zurueck" text="Zurück ohne Speichern" onClick={() => zurueck()} /></div>
      <div className="frage"><h1>{frage.titel(entwurf)}</h1>{frage.unter && <p className="unter">{frage.unter(entwurf)}</p>}
        {hinweis && auswahl > 0 && <p className="warnung" style={{ marginTop: 16, marginBottom: 0 }}><span>{hinweis}</span></p>}
        {auswahl < 12 && !hinweis && <p className="warnung" style={{ marginTop: 16, marginBottom: 0 }}><span>{auswahl ? `Damit passen nur noch ${auswahl} Gerichte.` : 'Damit passt kein Gericht mehr.'}</span></p>}
        <div className="rumpf"><frage.Rumpf p={entwurf} setze={(x) => setEntwurf((e) => ({ ...e, ...x }))} /></div></div>
      <div className="fuss"><Taste aus={!gueltig} onClick={sichern}>Speichern</Taste></div>
    </div>
  )
}

const GEBAUT = { einzeln: REZEPTE.filter((r) => !r.grund && !r.erfunden).length, gebaut: REZEPTE.filter((r) => r.grund).length, grund: new Set(REZEPTE.map((r) => r.grund)).size - 1 }
const Verweis = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
export function QuellenSeite() {
  return (
    <Rollseite darueber titel="Daten & Quellen" links={<RundTaste name="zurueck" text="Zurück" onClick={() => zurueck()} />}>
      <div className="quellen">
        <h2 style={{ marginTop: 4 }}>Preise</h2><p>Alle Preise sind Schätzungen für Eigenmarken, abgeglichen mit Kassenbons aus <Verweis href="https://prices.openfoodfacts.org">Open Prices</Verweis> (Open Database License, Stand Januar 2027). Sie werden nicht live aus den Märkten abgerufen. Knolle steht in keiner Verbindung zu den genannten Supermärkten; Namen und Marken gehören ihren Inhabern.</p>
        <h2>Rezepte</h2><p>{GEBAUT.einzeln} Gerichte hat Claude einzeln geschrieben. Die übrigen {GEBAUT.gebaut.toLocaleString('de-DE')} entstehen aus {GEBAUT.grund} Grundrezepten: Für jedes ist festgelegt, welches Gemüse, welches Eiweiß, welche Sauce und welche Beilage zusammenpassen, mit eigenen Garzeiten und Schritten. Jedes Gericht muss je Portion mindestens {REGELN.eiweiss} g Eiweiß, {REGELN.gemuese} g Gemüse und {REGELN.ballaststoffe} g Ballaststoffe bei höchstens {REGELN.kcalBis} kcal erreichen. Nährwerte, Allergene und Packungsgrößen rechnet die App aus den Zutaten aus. Nachgekocht wurden die Gerichte noch nicht, Nährwerte sind Richtwerte.</p>
        <h2>Märkte & Orte</h2><p>Standorte: <Verweis href="https://overturemaps.org">Overture Maps Foundation</Verweis> (CDLA Permissive 2.0). Postleitzahlen: <Verweis href="https://www.geonames.org">GeoNames</Verweis> (CC BY 4.0). Umrisse: Natural Earth (gemeinfrei).</p>
        <h2>Produkte</h2><p>Zuordnung der Eigenmarken: <Verweis href="https://de.openfoodfacts.org">Open Food Facts</Verweis> (Open Database License).</p>
        <h2>Symbole</h2><p>Zum Teil aus <Verweis href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji</Verweis> von Microsoft (MIT-Lizenz).</p>
      </div>
    </Rollseite>
  )
}
