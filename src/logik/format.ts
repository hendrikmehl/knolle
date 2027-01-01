const EURO = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
const EURO0 = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const ZAHL = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 })

export const euro = (x: number) => EURO.format(x)
export const euro0 = (x: number) => EURO0.format(x)
export const zahl = (x: number) => ZAHL.format(x)

const BRUCH: Record<string, string> = { '0.25': '¼', '0.5': '½', '0.75': '¾' }
function mitBruch(x: number): string {
  const ganz = Math.floor(x), rest = BRUCH[String(x - ganz)]
  if (!rest) return ZAHL.format(x)
  return ganz ? `${ganz}${rest}` : rest
}

const EINHEIT: Record<string, [string, string]> = {
  el: ['EL', 'EL'], tl: ['TL', 'TL'], stk: ['Stück', 'Stück'], bund: ['Bund', 'Bund'],
  scheibe: ['Scheibe', 'Scheiben'], zehe: ['Zehe', 'Zehen'], prise: ['Prise', 'Prisen'],
}

/** Küchentaugliche Menge: 237 g → 240 g, 2,5 stk → 2½ Stück */
export function menge(x: number, einheit: string): string {
  if (einheit === 'g' || einheit === 'ml') {
    if (x >= 1000) return `${ZAHL.format(Math.round(x / 50) / 20)} ${einheit === 'g' ? 'kg' : 'l'}`
    const schritt = x < 20 ? 1 : x < 100 ? 5 : 10
    return `${Math.max(1, Math.round(x / schritt) * schritt)} ${einheit}`
  }
  const schritt = x < 1 ? 0.25 : x < 4 ? 0.5 : 1
  const wert = Math.max(0.25, Math.round(x / schritt) * schritt)
  const [einzahl, mehrzahl] = EINHEIT[einheit] ?? [einheit, einheit]
  return `${mitBruch(wert)} ${wert > 1 ? mehrzahl : einzahl}`
}

/** Mengen in den Kochschritten gelten für 4 Portionen und werden mitgerechnet („Salz pro Liter" nicht). */
export function schrittText(text: string, faktor: number): string {
  if (faktor === 1) return text
  return text.replace(/(\d+(?:,\d+)?|½) (ml|Liter|EL|TL|g)\b(?! Salz pro)/g, (_, zahlText: string, einheit: string) => {
    const x = (zahlText === '½' ? 0.5 : Number(zahlText.replace(',', '.'))) * faktor
    if (einheit === 'EL' || einheit === 'TL') return menge(x, einheit.toLowerCase())
    if (einheit === 'g') return menge(x, 'g')
    const ml = x * (einheit === 'Liter' ? 1000 : 1)
    return ml >= 1000 ? `${ZAHL.format(Math.round(ml / 100) / 10)} Liter` : `${Math.max(50, Math.round(ml / 50) * 50)} ml`
  })
}

/** „10 Minuten", „8 bis 10 Minuten" → Sekunden für den Timer (untere Zahl zuerst prüfen) */
export function zeitenIn(text: string): { text: string; sekunden: number }[] {
  const gefunden = new Map<number, string>()
  for (const m of text.matchAll(/(\d+)(?:\s*(?:bis|–|-)\s*(\d+))? (Minuten?|Sekunden|Stunden?)/g)) {
    const einheit = m[3].startsWith('Min') ? 60 : m[3].startsWith('Sek') ? 1 : 3600
    const sekunden = Number(m[1]) * einheit
    if (sekunden >= 60) gefunden.set(sekunden, m[2] ? `${m[1]}–${m[2]} Min.` : einheit === 3600 ? `${m[1]} Std.` : `${m[1]} Min.`)
  }
  return [...gefunden].map(([sekunden, t]) => ({ text: t, sekunden }))
}

export const mehrzahl = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`
