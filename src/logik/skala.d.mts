import type { Produkt, Rezept } from './typen'
export const STUFEN: [number, string, string][]
export function stufenName(x: number): string
export function ausgefallen(r: Pick<Rezept, 'zutaten' | 'kueche' | 'scharf' | 'arten' | 'titel'>, katalog: Record<string, Produkt>): number
export function ausGrund(l: number): number
export function ausEigen(x: number): number
export function istSalat(r: Pick<Rezept, 'arten' | 'titel'>): boolean
