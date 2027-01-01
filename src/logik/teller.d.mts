import type { Produkt, Rezept, RezeptZutat } from './typen'
type Werte = Pick<Rezept, 'kcal' | 'eiweiss' | 'kohlenhydrate' | 'ballaststoffe' | 'fett' | 'gemuese' | 'saettigung' | 'eiweissart' | 'frische' | 'diaet' | 'allergene' | 'abneigungen' | 'teller' | 'huelsen' | 'preis'>
export const DIAET_NAME: string[]
export const REGELN: { eiweiss: number; gemuese: number; ballaststoffe: number; kcalVon: number; kcalBis: number }
export const HUELSEN: string[]
export const AIRFRYER: string
export function istGemuese(k: Produkt): boolean
export function inBasis(zutat: Produkt, menge: number, einheit: string): number | null
export function berechne(r: { portionen: number; zutaten: RezeptZutat[] }, katalog: Record<string, Produkt>): Werte
export function pruefeTeller(r: Werte, regeln?: typeof REGELN): string[]
export const EINFACH: { zutaten: number; aktiv: number; schritte: number }
export function istEinfach(r: Pick<Rezept, 'zutaten' | 'aktiv' | 'schritte'>, katalog: Record<string, Produkt>): boolean
export function pruefeArten(r: Rezept): string[]
