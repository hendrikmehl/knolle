import { describe, expect, it } from 'vitest'
import { KATALOG, REZEPT, REZEPTE } from './daten'
import { kochtage, plusTage, tageZwischen, wochentag } from './datum'
import { menge, schrittText, zeitenIn } from './format'
import { findePlz, laedenBei } from './geo'
import { KETTEN, preisIn } from './ketten'
import { alternativen, hindernisse, passende, planeWoche } from './planer'
import type { Profil } from './typen'
import { besterKauf, portionen, rezeptPreis, warenkorb } from './warenkorb'

const BASIS = Object.values(KATALOG).filter((p) => p.vorrat === 'basis').map((p) => p.id)
const profil = (x: Partial<Profil> = {}): Profil => ({
  plz: '10115', ort: 'Berlin', lat: 52.53, lon: 13.38, ketten: ['lidl'], erwachsene: 2, kinder: 0, kindgerecht: false, tage: [0, 1, 2, 3, 4],
  diaet: 'alles', ziele: [], allergene: [], abneigungen: [], schaerfe: 3, zeit: 0, geraete: ['herd', 'ofen', 'mixer'], kuechen: [], vorrat: BASIS,
  budget: 60, zeitraum: 'woche', guenstig: false, ...x,
})
const tage = kochtage('2027-01-04', [0, 1, 2, 3, 4])
const woche = (p: Profil, x = {}) => planeWoche({ profil: p, kette: 'lidl', tage, budget: p.budget, saat: 1, ...x })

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
    const a = warenkorb(['spaghetti-bolognese'], o), id = REZEPTE.find((r) => r.id === 'spaghetti-bolognese') ? 'spaghetti-bolognese' : REZEPTE[0].id
    const doppelt = warenkorb([id, id], o)
    expect(doppelt.summe).toBeLessThan(2 * warenkorb([id], o).summe)
    expect(a.summe).toBeGreaterThanOrEqual(0)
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
  it('Kinder zählen ¾', () => {
    expect(portionen({ erwachsene: 2, kinder: 4 })).toBe(5)
    expect(portionen({ erwachsene: 1, kinder: 0 })).toBe(1)
  })
  it('jedes Rezept kostet beim Discounter zwischen 0,50 € und 6 € pro Portion', () => {
    for (const r of REZEPTE) {
      const p = rezeptPreis(r, 'lidl', new Set(BASIS))
      expect(p, r.id).toBeGreaterThan(0.5)
      expect(p, r.id).toBeLessThan(6)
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
  it('lässt nie ein Allergen, eine Abneigung oder eine falsche Ernährungsform durch', () => {
    const faelle: Partial<Profil>[] = [
      { allergene: ['gluten'] }, { allergene: ['milch', 'ei'] }, { allergene: ['nuesse', 'erdnuss', 'sesam'] }, { allergene: ['sellerie', 'senf'] },
      { diaet: 'vegan' }, { diaet: 'vegetarisch', allergene: ['milch'] }, { diaet: 'pescetarisch', abneigungen: ['pilze', 'aubergine'] },
      { abneigungen: ['schwein', 'koriander'], zeit: 30 }, { schaerfe: 0, geraete: ['herd'] },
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
    expect(woche(profil({ geraete: [] }))).toBeNull()
  })
  it('bevorzugt Lieblingsküchen und Kindgerechtes', () => {
    const ital = [1, 2, 3, 4].flatMap((saat) => woche(profil({ kuechen: ['italienisch'] }), { saat })!.essen).filter((e) => REZEPT[e.rezept].kueche === 'italienisch').length
    expect(ital).toBeGreaterThanOrEqual(10)
    const kind = [1, 2, 3, 4].flatMap((saat) => woche(profil({ kinder: 2, kindgerecht: true, budget: 90 }), { saat })!.essen).filter((e) => REZEPT[e.rezept].kinder).length
    expect(kind).toBeGreaterThanOrEqual(18)
  })
  it('plant eine Woche in unter einer Sekunde', () => {
    const t = performance.now()
    planeWoche({ profil: profil(), kette: 'rewe', tage: kochtage('2027-01-04', [0, 1, 2, 3, 4, 5, 6]), budget: 70, saat: 3 })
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
