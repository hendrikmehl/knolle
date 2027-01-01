import type { Produkt, Rezept, RezeptZutat } from './typen'
export function worte(id: string, name: string): string[]
export function jeSchritt(r: Pick<Rezept, 'zutaten' | 'schritte'>, katalog: Record<string, Produkt>): number[][]
export function wuerze(zutaten: RezeptZutat[], schritte: string[]): RezeptZutat[]
