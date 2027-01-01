import { useEffect, useState } from 'react'

// Läuft Knolle als Artefakt in Claude, darf die App Claude fragen. Woanders gibt es window.claude nicht,
// dann bleibt „Gericht erfinden“ einfach ausgeblendet.
interface Optionen { signal?: AbortSignal; onText?: (stand: { text: string }) => void; cache?: boolean; modelTier?: 'default' | 'complex' }
export interface Claude { json: (eingabe: string, optionen?: Optionen) => Promise<unknown> }

let anfrage: Promise<Claude | null> | undefined
let verboten = false
const holeClaude = () => (anfrage ??= (async () => {
  const c = (window as unknown as { claude?: { use?: (name: string) => Promise<Claude | null> } }).claude
  try { return (await c?.use?.('sample')) ?? null } catch { return null }
})())

/** Claude, sobald und falls die App ihn fragen darf */
export function useClaude(): Claude | null {
  const [claude, setClaude] = useState<Claude | null>(null)
  useEffect(() => {
    let da = true
    void holeClaude().then((c) => da && !verboten && setClaude(c))
    return () => { da = false }
  }, [])
  return claude
}

/** Fehler in verständlichen Worten; null = selbst abgebrochen */
export function fehlertext(e: unknown): string | null {
  const code = (e as { code?: string })?.code ?? ''
  if (code === 'cancelled' || (e as Error)?.name === 'AbortError') return null
  if (['not_granted', 'sampling_disabled', 'not_declared'].includes(code) || code.startsWith('capability_')) { verboten = true; return 'Claude darf in dieser App gerade nichts beantworten. Alle anderen Rezepte funktionieren weiter.' }
  if (code === 'rate_limited') return 'Dein Claude-Kontingent ist gerade ausgeschöpft. Versuch es später noch einmal.'
  return 'Das hat nicht geklappt. Versuch es noch einmal.'
}
