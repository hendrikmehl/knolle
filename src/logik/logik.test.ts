import { describe, expect, it } from 'vitest'
import { ARTEN, KATALOG, REZEPT, REZEPTE } from './daten'
import { heute, kochtage, plusTage, tageZwischen, wochentag } from './datum'
import { menge, schrittText, zeitenIn } from './format'
import { findePlz, laedenBei } from './geo'
import { KETTEN, preisIn } from './ketten'
import { auftrag, pruefeErfundenes } from './erfinden'
import { KETTE, OHNE_MARKT, markeIn } from './ketten'
import { kochplaetze, mahlText, mahlVon, nochOffen, platz, platzVon } from './mahl'
import { alternativen, artHinweis, auswahl, erfuelltZiele, gemischt, geschmack, hindernisse, jeFamilieEins, los, istRot, kuecheVon, passende, planeWoche } from './planer'
import { ausId } from './sammlung'
import { istSalat } from './skala.mjs'
import { berechne, EINFACH, istEinfach, pruefeArten, pruefeTeller, REGELN } from './teller.mjs'
import { SORTEN, gehoertZu, sortenFuer } from './sorten'
import { useSpeicher } from './speicher'
import { alsBegriff, begriffeAus, begriffName, ladeZutaten, sucher, vorschlaege } from './suche'
import type { Profil } from './typen'
import { besterKauf, portionen, rezeptPreis, summenRechner, warenkorb } from './warenkorb'
import { lege, wuerfle, zurueckAuf } from './wuerfeln'

const BASIS = Object.values(KATALOG).filter((p) => p.vorrat === 'basis').map((p) => p.id)
const profil = (x: Partial<Profil> = {}): Profil => ({
  plz: '10115', ort: 'Berlin', lat: 52.53, lon: 13.38, ketten: ['lidl'], erwachsene: 2, kinder: 0, kindgerecht: false, tage: [0, 1, 2, 3, 4], mittag: [],
  diaet: 'alles', ziele: [], allergene: [], abneigungen: [], zeit: 0, geraete: ['herd', 'ofen', 'mixer'], kuechen: [], ausgefallen: 3, vorrat: BASIS,
  budget: 60, zeitraum: 'woche', guenstig: false, ...x,
})
const tage = kochtage('2027-01-04', [0, 1, 2, 3, 4])
/** Plätze der Woche ab Montag, 4. Januar 2027 */
const abends = (...t: number[]) => kochplaetze('2027-01-04', { ...profil(), tage: t })
const woche = (p: Profil, x = {}) => planeWoche({ profil: p, kette: 'lidl', plaetze: kochplaetze('2027-01-04', p), budget: p.budget, saat: 1, ...x })

describe('Einkauf', () => {
  it('kauft ganze Packungen und die günstigste Mischung', () => {
    const k = besterKauf(KATALOG.champignon, 600, 'lidl')
    expect(k.kauf.reduce((s, x) => s + x.anzahl * x.packung.menge, 0)).toBeGreaterThanOrEqual(600 * 0.94)
    // erschöpfend gegen Ausprobieren geprüft
    for (const p of Object.values(KATALOG)) for (const f of [0.3, 1, 1.7, 3.4]) {
      const bedarf = p.packungen[0].menge * f
      let min = Infinity
      const s = p.packungen
      for (let a = 0; a < 12; a++) for (let b = 0; b < (s[1] ? 12 : 1); b++) for (let c = 0; c < (s[2] ? 12 : 1); c++)
        if (a * s[0].menge + b * (s[1]?.menge ?? 0) + c * (s[2]?.menge ?? 0) >= bedarf * 0.94 - 0.006) min = Math.min(min, a * s[0].preis + b * (s[1]?.preis ?? 0) + c * (s[2]?.preis ?? 0))
      expect(besterKauf(p, bedarf, 'lidl').preis, `${p.id} × ${f}`).toBeCloseTo(min, 2)
    }
  })
  it('teilt Packungen zwischen Gerichten, statt doppelt zu kaufen', () => {
    const o = { portionen: 2, kette: 'lidl', vorrat: new Set(BASIS) }
    for (const { id } of REZEPTE.slice(0, 20)) expect(warenkorb([id, id], o).summe, id).toBeLessThan(2 * warenkorb([id], o).summe)
  })
  it('kauft nichts, was im Vorrat ist, und nutzt haltbare Reste', () => {
    const r = REZEPTE[0], ids = r.zutaten.map((z) => z.id)
    expect(warenkorb([r.id], { portionen: 4, kette: 'lidl', vorrat: new Set(ids) }).summe).toBe(0)
    const w1 = warenkorb([r.id], { portionen: 2, kette: 'lidl', vorrat: new Set() })
    const w2 = warenkorb([r.id], { portionen: 2, kette: 'lidl', vorrat: new Set(), reste: w1.reste })
    expect(w2.summe).toBeLessThan(w1.summe)
  })
  it('Summe entspricht den Posten, jeder Bedarf ist gedeckt', () => {
    const w = warenkorb(REZEPTE.slice(0, 7).map((r) => r.id), { portionen: 5, kette: 'rewe', vorrat: new Set(BASIS) })
    expect(w.posten.reduce((s, p) => s + p.preis, 0)).toBeCloseTo(w.summe, 2)
    for (const p of w.posten) {
      expect(p.kauf.reduce((s, k) => s + k.anzahl * k.packung.menge, 0) + p.rest).toBeGreaterThanOrEqual(p.bedarf * 0.94 - 0.01)
      expect(p.kauf.reduce((s, k) => s + k.anzahl * preisIn('rewe', KATALOG[p.id], k.packung.preis), 0)).toBeCloseTo(p.preis, 2)
    }
  })
  it('der schnelle Rechner des Planers kommt auf denselben Betrag wie der Einkaufszettel', () => {
    for (const [i, kette] of ['lidl', 'rewe', 'denns'].entries()) {
      const o = { portionen: i + 1, kette, vorrat: new Set(BASIS), reste: { reis: 300, tofu: 50, moehre: 400 } }, rechne = summenRechner(o)
      for (let k = 0; k < 60; k++) { const rs = [0, 1, 2, 3, 4].map((t) => REZEPTE[(k * 37 + t * 53) % REZEPTE.length]); expect(rechne(rs)).toBeCloseTo(warenkorb(rs.map((r) => r.id), o).summe, 1) }
    }
  })
  it('Kinder zählen ¾', () => {
    expect(portionen({ erwachsene: 2, kinder: 4 })).toBe(5)
    expect(portionen({ erwachsene: 1, kinder: 0 })).toBe(1)
  })
  it('jedes Rezept kostet beim Discounter zwischen 50 Cent und 7 € pro Portion', () => {
    for (const r of REZEPTE) {
      const p = rezeptPreis(r, 'lidl', new Set(BASIS))
      expect(p, r.id).toBeGreaterThan(0.5)
      expect(p, r.id).toBeLessThan(7)
    }
  })
  it('Preise je Kette sind positiv und Bio teurer als Discounter', () => {
    for (const k of KETTEN) for (const p of Object.values(KATALOG)) expect(preisIn(k.id, p, p.packungen[0].preis)).toBeGreaterThan(0)
    expect(preisIn('alnatura', KATALOG.milch, 1)).toBeGreaterThan(preisIn('lidl', KATALOG.milch, 1))
  })
})

describe('Planer', () => {
  it('hält Budget, Anzahl und Abwechslung ein', () => {
    for (let saat = 1; saat <= 8; saat++) {
      const e = woche(profil({ budget: 45 }), { saat })!
      expect(e.essen.map((x) => x.datum)).toEqual(tage)
      expect(new Set(e.essen.map((x) => x.rezept)).size).toBe(5)
      expect(e.summe).toBeLessThanOrEqual(45)
    }
  })
  it('schlägt Familien mit Kindern nichts Scharfes vor, allen anderen schon', () => {
    const scharf = REZEPTE.filter((r) => r.scharf)
    expect(scharf.length).toBeGreaterThan(20)
    for (const r of scharf) {
      expect(`${r.titel} ${r.info}`, r.id).toMatch(/scharf/i)
      expect(hindernisse(r, profil({ kinder: 1, kindgerecht: true }))).toContain('Zu scharf für Kinder')
      expect(hindernisse(r, profil({ kinder: 1, kindgerecht: false }))).toEqual([])
      expect(hindernisse(r, profil())).toEqual([])
    }
  })
  it('lässt nie ein Allergen, eine Abneigung oder eine falsche Ernährungsform durch', () => {
    const faelle: Partial<Profil>[] = [
      { allergene: ['gluten'] }, { allergene: ['milch', 'ei'] }, { allergene: ['nuesse', 'erdnuss', 'sesam'] }, { allergene: ['sellerie', 'senf'] },
      { diaet: 'vegan' }, { diaet: 'vegetarisch', allergene: ['milch'] }, { diaet: 'pescetarisch', abneigungen: ['pilze', 'aubergine'] },
      { abneigungen: ['schwein', 'koriander'], zeit: 30 }, { geraete: ['herd'] }, { kinder: 2, kindgerecht: true },
    ]
    for (const f of faelle) for (const saat of [1, 2, 3]) {
      const p = profil(f), e = woche(p, { saat })
      expect(e, JSON.stringify(f)).not.toBeNull()
      for (const { rezept } of e!.essen) {
        const r = REZEPT[rezept]
        expect(hindernisse(r, p), r.id).toEqual([])
        for (const z of r.zutaten) {
          const k = KATALOG[z.id]
          expect(k.allergene.filter((a) => p.allergene.includes(a)), `${r.id}/${z.id}`).toEqual([])
          expect(k.abneigungen.filter((a) => p.abneigungen.includes(a)), `${r.id}/${z.id}`).toEqual([])
          if (p.diaet === 'vegan') expect(k.art, `${r.id}/${z.id}`).toBe('pflanze')
          if (p.diaet === 'vegetarisch') expect(['pflanze', 'tier'], `${r.id}/${z.id}`).toContain(k.art)
        }
      }
    }
  })
  it('bleibt auch bei knappem Budget darunter, wenn es eine passende Woche gibt', () => {
    for (const x of [{}, { kinder: 2, kindgerecht: true }, { kuechen: ['italienisch'] }, { diaet: 'vegan' as const }]) {
      const ab = woche(profil({ ...x, budget: 1 }))!.summe
      for (const saat of [1, 2, 3, 4, 5]) {
        const budget = Math.ceil(ab * 1.06), e = woche(profil({ ...x, budget }), { saat })!
        expect(e.summe).toBeLessThanOrEqual(budget)
      }
    }
  })
  it('sagt ehrlich, wenn das Budget nicht reicht, und nimmt dann die günstigsten Gerichte', () => {
    const knapp = woche(profil({ budget: 5 }))!, locker = woche(profil({ budget: 200 }))!
    expect(knapp.summe).toBeGreaterThan(5)
    expect(knapp.summe).toBeLessThan(locker.summe)
  })
  it('„Möglichst günstig" kostet weniger', () => {
    const mittel = (guenstig: boolean) => [1, 2, 3, 4].reduce((s, saat) => s + woche(profil({ budget: 90, guenstig }), { saat })!.summe, 0)
    expect(mittel(true)).toBeLessThan(mittel(false) * 0.8)
  })
  it('gibt null zurück, wenn nichts passt', () => {
    expect(woche(profil({ geraete: [], allergene: ['soja', 'milch'] }))).toBeNull()
  })
  it('Ziele gelten für jedes Gericht im Plan, nicht nur ungefähr', () => {
    for (const ziele of [['eiweiss'], ['kohlenhydratarm'], ['kalorienarm'], ['ballaststoffe'], ['eiweiss', 'kohlenhydratarm']] as Profil['ziele'][]) for (const diaet of ['alles', 'vegetarisch'] as const) {
      const p = profil({ ziele, diaet, budget: 90 }), { stufe } = auswahl(p, 1)
      expect(stufe, `${ziele} ${diaet}`).toBeLessThan(3)
      for (const saat of [1, 2, 3]) for (const e of woche(p, { saat })!.essen) expect(erfuelltZiele(REZEPT[e.rezept], p, stufe), `${ziele} ${e.rezept}`).toBe(true)
    }
    const fleisch = woche(profil({ ziele: ['eiweiss'], budget: 90 }))!.essen.map((e) => REZEPT[e.rezept].eiweiss)
    expect(Math.min(...fleisch)).toBeGreaterThanOrEqual(40)
  })
  it('lockert Ziele nur, wenn die Auswahl sonst zu klein ist', () => {
    expect(auswahl(profil({ ziele: ['eiweiss'] })).stufe).toBe(0)
    const eng = auswahl(profil({ diaet: 'vegan', allergene: ['soja'], ziele: ['eiweiss', 'kalorienarm'], zeit: 30 }))
    expect(eng.stufe).toBeGreaterThan(0)
    expect(eng.rezepte.length).toBeGreaterThan(0)
  })
  it('plant abwechslungsreich: kein Gericht doppelt, höchstens dreimal rotes Fleisch', () => {
    for (let saat = 1; saat <= 10; saat++) {
      const rs = planeWoche({ profil: profil({ budget: 100 }), kette: 'rewe', plaetze: abends(0, 1, 2, 3, 4, 5, 6), budget: 100, saat })!.essen.map((e) => REZEPT[e.rezept])
      expect(new Set(rs.map((r) => r.familie)).size).toBe(7)
      expect(rs.filter(istRot).length).toBeLessThanOrEqual(3)
    }
  })
  it('plant nur, was gerade Saison hat', () => {
    const nichtJetzt = REZEPTE.filter((r) => r.saison && !r.saison.includes(1))
    expect(nichtJetzt.length).toBeGreaterThan(0)
    expect(auswahl(profil(), 1).rezepte.some((r) => nichtJetzt.includes(r))).toBe(false)
  })
  it('bevorzugt Lieblingsküchen und Kindgerechtes', () => {
    const ital = [1, 2, 3, 4].flatMap((saat) => woche(profil({ kuechen: ['italienisch'] }), { saat })!.essen).filter((e) => REZEPT[e.rezept].kueche === 'italienisch').length
    expect(ital).toBeGreaterThanOrEqual(10)
    const kind = [1, 2, 3, 4].flatMap((saat) => woche(profil({ kinder: 2, kindgerecht: true, budget: 90 }), { saat })!.essen).filter((e) => REZEPT[e.rezept].kinder).length
    expect(kind).toBeGreaterThanOrEqual(18)
  })
  it('plant eine Woche in unter einer Sekunde', () => {
    const t = performance.now()
    planeWoche({ profil: profil(), kette: 'rewe', plaetze: abends(0, 1, 2, 3, 4, 5, 6), budget: 70, saat: 3 })
    expect(performance.now() - t).toBeLessThan(1000)
  })
  it('Alternativen passen zum Profil und nennen den richtigen Preisunterschied', () => {
    const p = profil({ diaet: 'vegetarisch' }), e = woche(p)!
    const ids = e.essen.map((x) => x.rezept), andere = ids.slice(1)
    const liste = alternativen({ profil: p, kette: 'lidl', andere, bisher: ids[0], favoriten: new Set(), meiden: new Set() })
    expect(liste.length).toBeGreaterThan(10)
    const o = { portionen: 2, kette: 'lidl', vorrat: new Set(BASIS) }
    for (const a of liste.slice(0, 5)) expect(warenkorb([...andere, a.rezept.id], o).summe - warenkorb(ids, o).summe).toBeCloseTo(a.mehr, 2)
  })
  it('für jede Ernährungsform gibt es genug Auswahl', () => {
    for (const diaet of ['alles', 'pescetarisch', 'vegetarisch', 'vegan'] as const) expect(passende(profil({ diaet })).length).toBeGreaterThanOrEqual(20)
  })
})

describe('Anzeige', () => {
  it('rundet Mengen küchentauglich', () => {
    expect(menge(237, 'g')).toBe('240 g')
    expect(menge(1250, 'g')).toBe('1,3 kg')
    expect(menge(2.5, 'stk')).toBe('2½ Stück')
    expect(menge(0.5, 'tl')).toBe('½ TL')
    expect(menge(1, 'zehe')).toBe('1 Zehe')
  })
  it('rechnet Wasser in den Schritten um', () => {
    expect(schrittText('Brühe und 1 Liter Wasser zugeben', 1.25)).toBe('Brühe und 1,3 Liter Wasser zugeben')
    expect(schrittText('300 ml Wasser, 10 Minuten', 0.5)).toBe('150 ml Wasser, 10 Minuten')
    expect(schrittText('600 ml Wasser', 2)).toBe('1,2 Liter Wasser')
  })
  it('findet Zeiten für die Timer', () => {
    expect(zeitenIn('8 bis 10 Minuten braten, dann 30 Sekunden rühren').map((z) => z.sekunden)).toEqual([480])
  })
  it('rechnet mit Tagen auch über die Zeitumstellung', () => {
    expect(plusTage('2027-03-27', 2)).toBe('2027-03-29')
    expect(tageZwischen('2027-03-27', '2027-03-29')).toBe(2)
    expect(wochentag('2027-01-01')).toBe(4)
  })
})

describe('Rezepte', () => {
  it('jedes Gericht ist eine richtige Mahlzeit', () => {
    expect(REZEPTE.length).toBeGreaterThanOrEqual(300)
    for (const r of REZEPTE) expect(pruefeTeller(r, REGELN), r.id).toEqual([])
  })
  it('für jede Ernährungsform gibt es genug Auswahl, auch mit viel Eiweiß', () => {
    for (const [x, n] of [[{}, 150], [{ zeit: 30 }, 50], [{ ziele: ['eiweiss'] }, 100], [{ diaet: 'vegetarisch' }, 100], [{ diaet: 'vegetarisch', ziele: ['eiweiss'] }, 25], [{ diaet: 'vegan' }, 40], [{ allergene: ['gluten'] }, 80], [{ allergene: ['milch'] }, 70]] as [Partial<Profil>, number][])
      expect(new Set(auswahl(profil(x)).rezepte.map((r) => r.familie)).size, JSON.stringify(x)).toBeGreaterThanOrEqual(n)
  })
})

describe('Zehntausend Gerichte', () => {
  const gebaut = REZEPTE.filter((r) => r.grund)
  it('sind genau 10.000, jedes mit eigener id und eigenem Titel', () => {
    expect(REZEPTE).toHaveLength(10000)
    expect(new Set(REZEPTE.map((r) => r.id)).size).toBe(10000)
    expect(new Set(REZEPTE.map((r) => r.titel)).size).toBe(10000)
  })
  it('im Index steht dasselbe, was Zutaten und Schritte ergeben', () => {
    for (const r of gebaut) {
      const w = berechne({ portionen: 4, zutaten: r.zutaten }, KATALOG)
      expect([r.kcal, r.eiweiss, r.diaet, r.allergene, r.abneigungen, r.teller, r.huelsen], r.id).toEqual([w.kcal, w.eiweiss, w.diaet, w.allergene, w.abneigungen, w.teller, w.huelsen])
      expect(r.schritte.length, r.id).toBeGreaterThanOrEqual(3)
      for (const t of [r.titel, r.info, ...r.schritte, r.anrichten, r.wissen, r.tipp, r.reste]) expect(t, r.id).not.toMatch(/undefined|null|NaN| {2}|^\s*$|\[object/)
      expect(r.titel.length, r.id).toBeLessThanOrEqual(65)
    }
  })
  it('lassen sich allein aus der id wiederherstellen, auch wenn sie nicht mehr zur Sammlung gehören', () => {
    for (const r of gebaut.filter((_, i) => i % 97 === 0)) {
      const x = ausId(r.id, KATALOG)!
      expect([x.titel, x.kcal, x.allergene, x.arten, x.familie, x.ausgefallen], r.id).toEqual([r.titel, r.kcal, r.allergene, r.arten, r.familie, r.ausgefallen])
    }
    for (const id of ['', 'gibt-es-nicht', 'nudeltomate', 'nudeltomate_einhorn_moehre', '__proto__', 'constructor_x']) expect(ausId(id, KATALOG), id).toBeUndefined()
  })
  it('verteilen sich um die Mitte', () => {
    const je = [1, 2, 3, 4, 5].map((s) => REZEPTE.filter((r) => Math.round(r.ausgefallen) === s).length)
    // die meisten Gerichte liegen zwischen „bekannt“ und „gern mal anders“, die Ränder sind dünner
    expect(je[1] + je[2] + je[3]).toBeGreaterThan(8000)
    for (const n of je) expect(n).toBeGreaterThan(250)
    expect(je.reduce((s, n) => s + n, 0)).toBe(10000)
    for (const r of REZEPTE) { expect(r.ausgefallen, r.id).toBeGreaterThanOrEqual(1); expect(r.ausgefallen, r.id).toBeLessThanOrEqual(5) }
    const stufe = (t: RegExp, bekannt = 0) => { const x = REZEPTE.filter((r) => t.test(r.titel) && r.bekannt >= bekannt); return x.reduce((s, r) => s + r.ausgefallen, 0) / x.length }
    expect(stufe(/^(Nudeln|Spaghetti|Penne) mit Tomatensauce/, 2)).toBeLessThan(1.5)
    expect(stufe(/Linsennudel/)).toBeGreaterThan(4)
    expect(stufe(/Hüttenkäse/)).toBeGreaterThan(3.8)
  })
})

describe('Schieberegler', () => {
  const plan = (p: Profil) => [1, 2, 3, 4, 5].flatMap((saat) => planeWoche({ profil: p, kette: 'lidl', plaetze: abends(0, 1, 2, 3, 4, 5, 6), budget: p.budget, saat })!.essen.map((e) => REZEPT[e.rezept]))
  const mittel = (rs: { ausgefallen: number }[]) => rs.reduce((s, r) => s + r.ausgefallen, 0) / rs.length
  it('verschiebt den Plan spürbar', () => {
    for (const diaet of ['alles', 'pescetarisch', 'vegetarisch'] as const) {
      const [a, b, c] = [1, 3, 5].map((ausgefallen) => mittel(plan(profil({ ausgefallen, diaet, budget: 120 }))))
      expect(a, diaet).toBeLessThan(2.2)
      expect(b, diaet).toBeGreaterThan(2.4)
      expect(b, diaet).toBeLessThan(3.6)
      expect(c, diaet).toBeGreaterThan(3.9)
    }
  })
  it('in der Mitte gibt es normale Gerichte: kaum Linsennudeln oder Hüttenkäse, keine Salate, nicht ständig Bohnen', () => {
    const wie = { diaet: 'pescetarisch', abneigungen: ['tofu'], zeit: 30, budget: 80, kuechen: ['einfach', 'hausmannskost', 'deutsch', 'italienisch', 'mediterran', 'indisch', 'orientalisch', 'franzoesisch'] } as Partial<Profil>
    const rs = plan(profil(wie)), anteil = (id: string) => rs.filter((r) => r.zutaten.some((z) => z.id === id)).length / rs.length
    expect(passende(profil(wie)).length).toBeGreaterThan(1500)
    expect(anteil('linsennudel')).toBeLessThanOrEqual(0.06)
    expect(anteil('huettenkaese')).toBeLessThanOrEqual(0.06)
    expect(rs.filter(istSalat)).toEqual([])
    expect(rs.filter((r) => r.huelsen).length / rs.length).toBeLessThan(0.4)
  })
  it('Salat kommt nur in den Plan, wenn man ihn ausdrücklich mag', () => {
    for (const diaet of ['alles', 'vegetarisch', 'vegan'] as const) for (const ausgefallen of [1, 3, 5]) expect(plan(profil({ diaet, ausgefallen })).filter(istSalat).map((r) => r.id)).toEqual([])
    expect(plan(profil({ kuechen: ['bowl'] })).filter(istSalat).length).toBeGreaterThan(25)
    const e = woche(profil())!.essen.map((x) => x.rezept)
    expect(alternativen({ profil: profil(), kette: 'lidl', andere: e.slice(1), bisher: e[0], favoriten: new Set(), meiden: new Set() }).some((a) => istSalat(a.rezept))).toBe(false)
  })
})

describe('Gericht erfinden', () => {
  // So antwortet Claude: dieselbe Form wie das Beispiel im Auftrag
  const antwort = (id: string) => { const r = REZEPT[id]; return { titel: r.titel, info: r.info, kueche: r.kueche, zeit: r.zeit, aktiv: r.aktiv, scharf: !!r.scharf, kinder: r.kinder, geraete: r.geraete, zutaten: r.zutaten as unknown[], schritte: r.schritte, anrichten: r.anrichten, wissen: r.wissen, tipp: r.tipp, reste: r.reste } }
  it('rechnet Nährwerte und Allergene selbst und übernimmt ein gutes Rezept', () => {
    const { rezept, fehler } = pruefeErfundenes(antwort('miso-tofu-spitzkohl'), profil())
    expect(fehler).toEqual([])
    const alt = REZEPT['miso-tofu-spitzkohl']
    expect([rezept!.kcal, rezept!.eiweiss, rezept!.allergene, rezept!.teller]).toEqual([alt.kcal, alt.eiweiss, alt.allergene, alt.teller])
    expect(rezept!.erfunden).toBe(true)
  })
  it('lehnt ab, was nicht passt', () => {
    const gut = () => antwort('miso-tofu-spitzkohl'), faellt = (x: unknown, p = profil()) => pruefeErfundenes(x, p).fehler.join(' ')
    for (const x of [null, 'Text', [], {}, { titel: 'X', schritte: 'a', zutaten: 5 }]) expect(faellt(x)).not.toBe('')
    expect(faellt({ ...gut(), zutaten: [...gut().zutaten, { id: 'einhorn', menge: 1, einheit: 'g' }] })).toContain('einhorn')
    expect(faellt({ ...gut(), zutaten: [...gut().zutaten, { id: '__proto__', menge: 1, einheit: 'g' }] })).toContain('__proto__')
    expect(faellt({ ...gut(), zutaten: [...gut().zutaten, { id: 'ei', menge: 2, einheit: 'liter' }] })).toContain('Einheit')
    expect(faellt(gut(), profil({ allergene: ['soja'] }))).toContain('passt nicht')
    expect(faellt({ ...gut(), zutaten: gut().zutaten.filter((z) => (z as { id: string }).id !== 'tofu') })).toContain('Tofu')
    expect(faellt(antwort('aglio-e-olio'), profil({ ziele: ['eiweiss'] }))).toContain('Eiweiß')
    // nur im Text erwähnt, aber für Allergiker wichtig
    expect(faellt({ ...gut(), tipp: 'Dazu passt Halloumi.' }, profil({ allergene: ['milch'] }))).toContain('Halloumi')
  })
  it('jedes Rezept der Sammlung würde die Prüfung bestehen', () => {
    const schlecht = REZEPTE.map((r) => [r.id, pruefeErfundenes(antwort(r.id), profil()).fehler] as const).filter(([, f]) => f.length)
    expect(schlecht.slice(0, 5)).toEqual([])
  }, 30_000)
  it('schickt nur erlaubte Zutaten und bleibt klein genug', () => {
    const text = auftrag('etwas Cremiges', profil({ diaet: 'vegan', allergene: ['gluten'] }), 1)
    expect(text).toContain('etwas Cremiges')
    const liste = text.slice(text.indexOf('Zutatenliste (id'))
    expect(liste).not.toMatch(/^(haehnchenbrust|ei|milch|couscous) \|/m)
    expect(liste).toMatch(/^tofu \|/m)
    expect(text.length).toBeLessThan(60_000)
  })
})

describe('Orte und Märkte', () => {
  it('findet PLZ und echte Märkte', async () => {
    for (const [plz, ort] of [['10115', 'Berlin'], ['80331', 'München'], ['01945', 'Ruhland'], ['26122', 'Oldenburg']]) {
      const t = await findePlz(plz)
      expect(t?.ort, plz).toContain(ort)
      const { laeden } = await laedenBei(t!)
      expect(new Set(laeden.map((l) => l.kette)).size, plz).toBeGreaterThanOrEqual(4)
    }
    expect(await findePlz('00000')).toBeNull()
  })
})

describe('Mittag- und Abendessen', () => {
  it('plant beide Mahlzeiten getrennt, jede an ihren eigenen Tagen', () => {
    const p = profil({ mittag: [5, 6], tage: [0, 2, 5], budget: 120 }), e = woche(p)!
    expect(e.essen.map(platzVon)).toEqual(['2027-01-04/abend', '2027-01-06/abend', '2027-01-09/mittag', '2027-01-09/abend', '2027-01-10/mittag'])
    expect(new Set(e.essen.map((x) => REZEPT[x.rezept].familie)).size).toBe(5)
  })
  it('kommt mit nur Mittagessen und mit vierzehn Mahlzeiten zurecht', () => {
    expect(woche(profil({ mittag: [0, 1, 2], tage: [] }))!.essen.map((x) => x.mahl)).toEqual(['mittag', 'mittag', 'mittag'])
    const alle = [0, 1, 2, 3, 4, 5, 6]
    for (const x of [{}, { ziele: ['eiweiss'] }, { diaet: 'vegan', zeit: 45 }] as Partial<Profil>[]) {
      const p = profil({ mittag: alle, tage: alle, budget: 200, ...x }), von = performance.now(), e = woche(p)!
      const rs = e.essen.map((y) => REZEPT[y.rezept]), zeit = (m: string) => e.essen.filter((y) => y.mahl === m).map((y) => REZEPT[y.rezept].zeit)
      expect(rs).toHaveLength(14)
      expect(new Set(rs.map((r) => r.familie)).size).toBe(14)
      expect(Math.max(...zeit('mittag'))).toBeLessThanOrEqual(Math.min(...zeit('abend'))) // mittags geht es schneller
      expect(rs.filter(istRot).length).toBeLessThanOrEqual(5)
      expect(performance.now() - von).toBeLessThan(4000)
    }
  })
  it('plant nachmittags kein Mittagessen mehr für heute', () => {
    const h = heute(), m = platz(h, 'mittag'), a = platz(h, 'abend')
    expect(nochOffen([m, a], new Date(2027, 0, 1, 15))).toEqual([a])
    expect(nochOffen([m, a], new Date(2027, 0, 1, 10))).toEqual([m, a])
    expect(nochOffen([m], new Date(2027, 0, 1, 15))).toEqual([m])
    expect(mahlVon(m)).toBe('mittag')
  })
  it('benennt die Mahlzeiten richtig', () => {
    expect([mahlText(0, 5), mahlText(2, 0), mahlText(2, 5)]).toEqual(['5 Abendessen', '2 Mittagessen', '2 Mittag- und 5 Abendessen'])
  })
})

describe('Ohne Postleitzahl und Supermarkt', () => {
  it('plant mit Durchschnittspreisen und ohne Eigenmarken', () => {
    const p = profil({ plz: '', ort: '', ketten: [] }), e = planeWoche({ profil: p, kette: OHNE_MARKT, plaetze: kochplaetze('2027-01-04', p), budget: 60, saat: 2 })!
    expect(e.essen).toHaveLength(5)
    const ids = e.essen.map((x) => x.rezept), summe = (kette: string) => warenkorb(ids, { portionen: 2, kette, vorrat: new Set(BASIS) }).summe
    expect(summe(OHNE_MARKT)).toBeGreaterThan(summe('lidl'))
    expect(summe(OHNE_MARKT)).toBeLessThan(summe('edeka'))
    expect(Object.values(KATALOG).every((k) => !markeIn(OHNE_MARKT, k))).toBe(true)
    expect(KETTE[OHNE_MARKT]).toBeTruthy()
  })
})

describe('Kategorien', () => {
  const ids = ARTEN.map((a) => a[0])
  const treffer = (p: Profil, ok: (r: (typeof REZEPTE)[number]) => boolean) => {
    const rs = [1, 2, 3].flatMap((saat) => planeWoche({ profil: p, kette: 'lidl', plaetze: abends(0, 1, 2, 3, 4, 5, 6), budget: p.budget, saat })!.essen.map((e) => REZEPT[e.rezept]))
    return rs.filter(ok).length / rs.length
  }
  it('halten, was sie versprechen', () => {
    for (const r of REZEPTE) {
      expect(r.arten.every((a) => ids.includes(a)), r.id).toBe(true)
      expect(pruefeArten(r), r.id).toEqual([])
      expect(r.arten.includes('einfach'), r.id).toBe(istEinfach(r, KATALOG))
      if (r.arten.includes('einfach')) expect(r.aktiv, r.id).toBeLessThanOrEqual(EINFACH.aktiv)
    }
  })
  it('haben für jede Ernährungsweise genug Auswahl für eine Woche ohne Wiederholung', () => {
    for (const a of ids) for (const x of [{}, { diaet: 'pescetarisch' }, { diaet: 'vegetarisch' }, { diaet: 'vegan' }, { allergene: ['gluten'] }, { allergene: ['milch'] }, { zeit: 30 }] as Partial<Profil>[])
      expect(new Set(passende(profil(x)).filter((r) => r.arten.includes(a)).map((r) => r.familie)).size, `${a} ${JSON.stringify(x)}`).toBeGreaterThanOrEqual(12)
  })
  it('bestimmen den Plan wirklich, auch vegan und mit wenig Geld', () => {
    for (const a of ids) {
      expect(treffer(profil({ kuechen: [a], budget: 90 }), (r) => r.arten.includes(a)), a).toBeGreaterThanOrEqual(0.9)
      expect(treffer(profil({ kuechen: [a], budget: 90, diaet: 'vegan' }), (r) => r.arten.includes(a)), `${a} vegan`).toBeGreaterThanOrEqual(0.8)
      expect(treffer(profil({ kuechen: [a], budget: 60 }), (r) => r.arten.includes(a)), `${a} 60 €`).toBeGreaterThanOrEqual(0.75)
    }
  })
  it('bieten ohne Herd und Ofen nur Gerichte, die wirklich ohne auskommen', () => {
    const kalt = passende(profil({ geraete: [] }))
    expect(kalt.length).toBeGreaterThan(0)
    for (const r of kalt) expect(r.schritte.join(' '), r.id).not.toMatch(/Pfanne|\bTopf|braten|köcheln|backen/i)
  })
  it('lassen sich mit Küchen mischen', () => {
    const p = profil({ kuechen: ['einfach', 'italienisch'], budget: 90 })
    expect(treffer(p, (r) => r.arten.includes('einfach'))).toBeGreaterThanOrEqual(0.9)
    expect(treffer(p, (r) => kuecheVon(r) === 'italienisch')).toBeGreaterThan(treffer(profil({ kuechen: ['einfach'], budget: 90 }), (r) => kuecheVon(r) === 'italienisch'))
  })
  it('sagen Bescheid, wenn zu wenig passt', () => {
    const ohne = REZEPTE.filter((r) => !r.arten.includes('bowl')).slice(0, 4), mit = REZEPTE.filter((r) => r.arten.includes('bowl')).slice(0, 4)
    expect(artHinweis(profil({ kuechen: ['bowl'] }), [...ohne, mit[0]])).toContain('nur 1 von 5')
    expect(artHinweis(profil({ kuechen: ['bowl'] }), mit)).toBeNull()
    expect(artHinweis(profil({ kuechen: ['italienisch'] }), ohne)).toBeNull()
  })
})

describe('Normaler Alltag', () => {
  const wochen = (p: Profil, n = 8) => Array.from({ length: n }, (_, i) => planeWoche({ profil: p, kette: 'rewe', plaetze: kochplaetze('2027-01-04', p), budget: p.budget, saat: i + 1 })!)
  const gerichte = (p: Profil, n = 8) => wochen(p, n).flatMap((w) => w.essen.map((e) => REZEPT[e.rezept]))
  const mittel = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length
  it('in der Mitte kommen nur erkennbare Gerichte, in jeder Ernährungsform', () => {
    for (const diaet of ['alles', 'pescetarisch', 'vegetarisch', 'vegan'] as const) {
      const rs = gerichte(profil({ diaet, zeit: 45, budget: 60 }))
      expect(rs.filter((r) => !r.bekannt).map((r) => r.titel), diaet).toEqual([])
      // ein Gericht mit Namen, nicht nur Gemüse mit etwas dazu
      expect(rs.filter((r) => r.bekannt === 2).length / rs.length, diaet).toBeGreaterThan(0.6)
    }
  })
  it('Listen sind gemischt: nicht dreimal Enchiladas und sechsmal Gnocchi', () => {
    for (const diaet of ['alles', 'vegetarisch'] as const) for (const [id] of sortenFuer(diaet)) {
      const p = profil({ diaet }), wert = (r: (typeof REZEPTE)[number]) => geschmack(r, p, new Set()) + los(r.id)
      const alle = jeFamilieEins(passende(p).filter((r) => gehoertZu(r, id)).sort((a, b) => wert(b) - wert(a)), (r) => r), liste = gemischt(alle, wert, (r) => r)
      expect([...liste].map((r) => r.id).sort()).toEqual(alle.map((r) => r.id).sort()) // nichts geht verloren
      const oben = liste.slice(0, 12).map((r) => r.titel)
      if (id === 's-auflauf') for (const wort of ['gnocchi', 'enchilada', 'lasagne', 'quiche', 'nudelauflauf']) expect(oben.filter((t) => t.toLowerCase().includes(wort)).length, `${wort} ${diaet}: ${oben.join(' | ')}`).toBeLessThanOrEqual(3)
      // nie zweimal hintereinander dasselbe Grundrezept
      for (let i = 1; i < 12; i++) if (liste[i]?.grund) expect(liste[i].grund, `${id} ${diaet}`).not.toBe(liste[i - 1].grund)
    }
  })
  it('keine einzelne besondere Zutat macht sich breit', () => {
    const mit = (rs: typeof REZEPTE, id: string) => rs.filter((r) => r.zutaten.some((z) => z.id === id)).length
    for (const id of ['topinambur', 'raclette']) { expect(mit(REZEPTE, id), id).toBeGreaterThan(0); expect(mit(REZEPTE, id), id).toBeLessThan(10) }
    for (const diaet of ['alles', 'vegetarisch'] as const) {
      const rs = gerichte(profil({ diaet, zeit: 45, budget: 70 }), 16)
      expect(mit(rs, 'topinambur'), diaet).toBe(0)
      expect(mit(rs, 'raclette') / rs.length, diaet).toBeLessThanOrEqual(0.04)
      expect((mit(rs, 'huettenkaese') + mit(rs, 'linsennudel')) / rs.length, diaet).toBeLessThanOrEqual(0.06)
      expect((mit(rs, 'tofu') + mit(rs, 'raeuchertofu')) / rs.length, diaet).toBeLessThanOrEqual(0.3)
    }
  })
  it('viel Gemüse gibt es nur auf Wunsch, dann aber wirklich', () => {
    const normal = mittel(gerichte(profil({ diaet: 'vegetarisch' })).map((r) => r.gemuese)), viel = gerichte(profil({ diaet: 'vegetarisch', ziele: ['gemuese'] }))
    expect(normal).toBeLessThan(230)
    expect(Math.min(...viel.map((r) => r.gemuese))).toBeGreaterThanOrEqual(250)
  })
  it('nutzt das Budget aus und plant mit mehr Geld anders', () => {
    for (const [diaet, budgets] of [['alles', [30, 45, 60]], ['vegetarisch', [30, 45]]] as const) for (const budget of budgets) {
      const s = wochen(profil({ diaet, budget })).map((w) => w.summe)
      expect(Math.max(...s), `${diaet} ${budget}`).toBeLessThanOrEqual(budget)
      expect(mittel(s), `${diaet} ${budget}`).toBeGreaterThan(budget * 0.85)
    }
    const arm = new Set(gerichte(profil({ budget: 30 })).map((r) => r.familie)), reich = gerichte(profil({ budget: 90 }))
    expect(reich.filter((r) => arm.has(r.familie)).length / reich.length).toBeLessThan(0.3)
    expect(mittel(reich.map((r) => r.preis))).toBeGreaterThan(mittel(gerichte(profil({ budget: 30 })).map((r) => r.preis)) * 1.5)
  })
  it('gibt nicht alles aus, wenn das Budget viel zu hoch ist', () => {
    expect(Math.max(...wochen(profil({ budget: 300 })).map((w) => w.summe))).toBeLessThan(120)
  })
  it('Sorten wie „Nudelgerichte“ enthalten, was draufsteht, und prägen den Plan', () => {
    for (const diaet of ['alles', 'vegetarisch', 'vegan'] as const) for (const [id] of sortenFuer(diaet)) expect(new Set(passende(profil({ diaet })).filter((r) => gehoertZu(r, id)).map((r) => r.familie)).size, `${id} ${diaet}`).toBeGreaterThanOrEqual(7)
    expect(sortenFuer('vegetarisch').map((x) => x[0])).not.toContain('s-fleisch')
    expect(SORTEN.map((x) => x[0])).toContain('s-nudeln')
    for (const diaet of ['alles', 'vegetarisch'] as const) for (const [id] of sortenFuer(diaet)) {
      const rs = gerichte(profil({ kuechen: [id], diaet, budget: 60 }), 2)
      expect(rs.filter((r) => gehoertZu(r, id)).length / rs.length, `${id} ${diaet}`).toBeGreaterThanOrEqual(0.8)
    }
  })
})

describe('Suche nach Zutaten', () => {
  const finde = (...texte: string[]) => { const b = texte.map((t) => alsBegriff(t)!), f = sucher(b); return REZEPTE.filter((r) => f(r).da === b.length) }
  const hat = (r: (typeof REZEPTE)[number], ...ids: string[]) => ids.every((id) => r.zutaten.some((z) => z.id === id))
  it('findet genau die Gerichte, die alle Zutaten haben', async () => {
    await ladeZutaten()
    for (const [texte, ids] of [[['Raclette-Käse'], ['raclette']], [['Topinambur'], ['topinambur']], [['Raclette-Käse', 'Topinambur'], ['raclette', 'topinambur']], [['Brokkoli', 'Feta', 'Spaghetti'], ['brokkoli', 'feta', 'spaghetti']]] as [string[], string[]][]) {
      const t = finde(...texte)
      expect(t.length, texte.join()).toBeGreaterThan(0)
      expect(t.map((r) => r.id).sort(), texte.join()).toEqual(REZEPTE.filter((r) => hat(r, ...ids)).map((r) => r.id).sort())
    }
    // mit der üblichen Kochzeit und vegetarisch muss für Raclette und Topinambur etwas dabei sein
    expect(finde('Raclette-Käse', 'Topinambur').filter((r) => !hindernisse(r, profil({ diaet: 'vegetarisch', zeit: 45 })).length).length).toBeGreaterThan(0)
  })
  it('kennt jede Zutat, die in mindestens einem Gericht steckt', async () => {
    await ladeZutaten()
    const benutzt = new Set(REZEPTE.flatMap((r) => r.zutaten.map((z) => z.id)))
    for (const id of benutzt) { const f = sucher([{ id }]); expect(REZEPTE.some((r) => f(r).da), id).toBe(true) }
  })
  it('versteht, wie Leute schreiben', async () => {
    await ladeZutaten()
    expect(begriffeAus('Raclette-Käse')).toEqual([{ id: 'raclette' }])
    expect(begriffeAus('nudeln mit Käse').map(begriffName)).toEqual(['Nudeln', 'Käse'])
    expect(vorschlaege('topi', [])[0].id).toBe('topinambur')
    expect(vorschlaege('raclette-käse', []).map((k) => k.id)).toEqual(['raclette'])
    expect(vorschlaege('käse', []).map((k) => k.id)).not.toContain('leberkaese')
    expect(vorschlaege('Topinambur', [{ id: 'topinambur' }])).toEqual([])
    const ids = (t: string) => { const f = sucher([alsBegriff(t)!]); return Object.keys(KATALOG).filter((id) => f({ id: `test-${t}-${id}`, titel: '', info: '', kueche: '', zutaten: [{ id }] } as never).da) }
    for (const [t, ja, nein] of [['Porree', 'lauch', 'knoblauch'], ['Kartoffeln', 'kartoffel', 'suesskartoffel'], ['Hähnchen', 'haehnchenbrust', 'pute'], ['Erbsen', 'erbsen-tk', 'kichererbse'], ['Kaese', 'gouda', 'leberkaese'], ['Parmesan', 'hartkaese', 'feta'], ['Lachs', 'lachs', 'seelachs'], ['Linsen', 'rote-linsen', 'linsennudel'], ['Reis', 'basmati', 'reisessig']]) {
      if (KATALOG[ja]) expect(ids(t), t).toContain(ja)
      expect(ids(t), t).not.toContain(nein)
    }
    for (const w of ['Nudeln', 'Huhn', 'Karotten', 'Hackfleisch', 'Pilze', 'Lachs', 'Eier', 'Käse', 'Auflauf']) expect(finde(w).length, w).toBeGreaterThan(30)
    expect(finde('Einhornfleisch')).toEqual([])
    expect(alsBegriff('  ')).toBeNull()
  })
})

describe('Wochenseite', () => {
  const beginne = (p = profil({ diaet: 'vegetarisch' })) => {
    const essen = planeWoche({ profil: p, kette: 'lidl', plaetze: kochplaetze(heute(), { ...p, tage: [0, 1, 2, 3, 4, 5, 6] }), budget: p.budget, saat: 3 })!.essen
    useSpeicher.setState({ profil: p, plan: { start: heute(), wochen: 1, essen } as never, habIch: {}, favoriten: [] })
    return essen
  }
  const plan = () => useSpeicher.getState().plan!.essen
  it('würfelt immer wieder neue, passende Gerichte und lässt den Rest stehen', () => {
    const essen = beginne(), p = platzVon(essen[2]), gesehen = new Set([REZEPT[essen[2].rezept].familie])
    for (let i = 1; i <= 15; i++) {
      const e = wuerfle(p)!
      expect(hindernisse(e.neu, useSpeicher.getState().profil)).toEqual([])
      expect(istSalat(e.neu)).toBe(false)
      gesehen.add(e.neu.familie)
      expect(gesehen.size).toBe(i + 1)
      expect(plan().find((x) => platzVon(x) === p)!.rezept).toBe(e.neu.id)
    }
    expect(plan().filter((x) => platzVon(x) !== p)).toEqual(essen.filter((x) => platzVon(x) !== p))
  })
  it('bringt das alte Gericht zurück und füllt leere Plätze', () => {
    const essen = beginne(), p = platzVon(essen[0]), { vorher } = wuerfle(p)!
    expect(vorher).toBe(essen[0].rezept)
    zurueckAuf(p, vorher)()
    expect(plan().find((x) => platzVon(x) === p)!.rezept).toBe(vorher)
    zurueckAuf(p)()
    expect(plan().length).toBe(essen.length - 1)
    lege(p, 'aglio-e-olio')
    expect(plan().length).toBe(essen.length)
  })
  it('wer schon einen Plan hat, behält ihn beim Update und bekommt einen Hinweis', () => {
    const { migrate } = useSpeicher.persist.getOptions(), alt = { plan: { essen: [1] }, favoriten: ['aglio-e-olio'], profil: {} }
    expect(migrate!(alt, 2)).toMatchObject({ plan: { essen: [1] }, favoriten: ['aglio-e-olio'], altePlanung: true })
    expect(migrate!({ ...alt, plan: null }, 2)).toMatchObject({ altePlanung: false })
    expect(migrate!(alt, 1)).toMatchObject({ plan: null, favoriten: [] })
  })
})
