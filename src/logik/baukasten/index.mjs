// Baukasten: setzt aus Grundrezepten und Bausteinen vollständige Gerichte zusammen.
// Die App speichert nur, was sie zum Suchen und Planen braucht. Zutaten und Schritte entstehen hier, sobald jemand ein Gericht öffnet.
import { TEIL1 } from './gerichte.mjs'
import { TEIL2 } from './gerichte2.mjs'
import { B, G, streu } from './teile.mjs'
import { ausGrund } from '../skala.mjs'
import { HUELSEN, inBasis } from '../teller.mjs'
import { jeSchritt, wuerze } from '../worte.mjs'

export const VORLAGEN = { ...TEIL1, ...TEIL2 }
/** Die id nennt alle Bausteine. Deshalb lässt sich jedes Gericht allein aus seiner id wieder aufbauen. */
export const idVon = (vorlage, args) => [vorlage, ...args.map((a) => a.replaceAll('+', '-'))].join('_')
export const zerlege = (id) => { const [vorlage, ...args] = id.split('_'); return VORLAGEN[vorlage] && args.length ? { vorlage, args: args.map((a) => a.replaceAll('-', '+')) } : null }
const istGemuese = (a) => a.split('+').every((x) => x in G)
/** Familie = Grundrezept mit Sauce und Eiweiß. Anderes Gemüse oder eine andere Beilage machen daraus noch kein neues Essen für dieselbe Woche. */
export const familieVon = (vorlage, args) => [vorlage, ...args.filter((a) => !istGemuese(a) && !(a in B))].join('_')

const wahl = (x, id, n) => (Array.isArray(x) ? x.filter(Boolean)[streu(id + n, x.filter(Boolean).length)] : x)
// Bohnen im Eintopf kennt jeder, Linsen in der Rahmsauce nicht. Dasselbe gilt für Sahne aus Hafer.
const MIT_HUELSEN = ['eintopf', 'chili', 'cremesuppe']
const extra = (vorlage, zutaten) => (!MIT_HUELSEN.includes(vorlage) && zutaten.some((z) => HUELSEN.includes(z.id)) ? 0.45 : 0) + (zutaten.some((z) => z.id === 'hafersahne' || z.id === 'sojajoghurt') ? 0.4 : 0)

export function baue(id, katalog) {
  const { vorlage, args } = zerlege(id), g = VORLAGEN[vorlage].baue(...args), zutaten = []
  for (const [teil, menge, einheit, zid, hinweis] of g.z) {
    const da = zutaten.find((z) => z.id === zid && z.teil === teil && z.einheit === einheit)
    if (da) { da.menge += menge; continue }
    zutaten.push({ id: zid, menge, einheit, ...(hinweis && { hinweis }), teil })
  }
  const schritte = g.schritte.map((s) => s.replace(/ {2,}/g, ' ').trim()).filter(Boolean)
  wuerze(zutaten, schritte)
  for (const z of zutaten) {
    z.menge = Math.round(z.menge * 100) / 100
    const b = katalog[z.id] && inBasis(katalog[z.id], z.menge, z.einheit)
    if (b != null) z.basis = Math.round(b * 1000) / 1000
  }
  const r = {
    id, titel: g.titel.replace(/ {2,}/g, ' '), info: g.info, zeit: g.zeit, aktiv: Math.min(g.aktiv, g.zeit), kueche: g.kueche, kinder: g.kinder, geraete: g.geraete,
    anrichten: g.anrichten, wissen: wahl(g.wissen, id, 'w'), tipp: wahl(g.tipp, id, 't'), reste: g.reste,
    portionen: 4, zutaten, schritte, familie: familieVon(vorlage, args), grund: vorlage, ausgefallen: ausGrund(g.l + extra(vorlage, zutaten)), arten: g.arten,
  }
  return { ...r, je: jeSchritt(r, katalog) }
}

/** Reihenfolge, in der die Kombinationen eines Grundrezepts in die Sammlung kommen: reihum durch alle Familien, darin bunt gemischt */
export function reihenfolge(vorlage) {
  const faecher = new Map()
  for (const args of VORLAGEN[vorlage].kombis()) { const f = familieVon(vorlage, args), id = idVon(vorlage, args); if (!faecher.has(f)) faecher.set(f, []); faecher.get(f).push(id) }
  for (const f of faecher.values()) f.sort((a, b) => streu(a, 1000003) - streu(b, 1000003) || (a < b ? -1 : 1))
  const aus = [], listen = [...faecher.values()]
  for (let i = 0; listen.some((l) => i < l.length); i++) for (const l of listen) if (i < l.length) aus.push(l[i])
  return aus
}
