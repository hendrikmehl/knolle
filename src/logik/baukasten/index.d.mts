import type { Produkt, Rezept } from '../typen'
export const VORLAGEN: Record<string, { name: string; max: number; kombis: () => string[][]; baue: (...args: string[]) => unknown }>
export function idVon(vorlage: string, args: string[]): string
export function zerlege(id: string): { vorlage: string; args: string[] } | null
export function familieVon(vorlage: string, args: string[]): string
export function baue(id: string, katalog: Record<string, Produkt>): Rezept
export function reihenfolge(vorlage: string): string[]
