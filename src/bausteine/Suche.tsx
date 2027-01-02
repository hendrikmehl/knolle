import { useDeferredValue, useMemo, useState } from 'react'
import { KATALOG } from '../logik/daten'
import { alsBegriff, begriffeAus, begriffName, gleich, produktName, sucher, useZutaten, vorschlaege, type Begriff } from '../logik/suche'
import { Icon, Zeichen } from './Bausteine'

/** Zustand einer Suche nach Gerichten und mehreren Zutaten */
export function useSuche() {
  const [text, setText] = useState(''), [fest, setFest] = useState<Begriff[]>([]), bereit = useZutaten(), spaeter = useDeferredValue(text)
  // Was noch getippt wird, zählt schon mit
  const begriffe = useMemo(() => [...fest, ...begriffeAus(spaeter)], [fest, spaeter])
  const suche = useMemo(() => (begriffe.length ? sucher(begriffe) : null), [begriffe, bereit])
  return { text, setText, fest, setFest, begriffe, suche }
}
export type Suche = ReturnType<typeof useSuche>

export function Suchfeld({ s, onChange }: { s: Suche; onChange?: () => void }) {
  const { text, fest } = s, ideen = useMemo(() => vorschlaege(text, fest), [text, fest])
  const aendere = (t: string, f: Begriff[]) => { s.setText(t); s.setFest(f); onChange?.() }
  const dazu = (b: Begriff | null) => aendere('', b && !fest.some((x) => gleich(x, b)) ? [...fest, b] : fest)
  const tippe = (t: string) => {
    const teile = t.split(/[,;\n]/)
    if (teile.length === 1) { aendere(t, fest); return }
    // „Kartoffeln, Lauch, Sahne“: alles vor dem letzten Komma ist fertig
    const neu = [...fest]
    for (const x of teile.slice(0, -1)) { const b = alsBegriff(x); if (b && !neu.some((y) => gleich(y, b))) neu.push(b) }
    aendere(teile.at(-1)!.trimStart(), neu)
  }
  return (
    <div className="suche">
      <label className="suchfeld"><Zeichen name="suche" groesse={20} />
        <input type="search" placeholder={fest.length ? 'Noch eine Zutat?' : 'Gericht oder Zutaten'} aria-label="Gerichte und Zutaten suchen" value={text} enterKeyHint="search" autoComplete="off"
          onChange={(e) => tippe(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (text.trim()) dazu(alsBegriff(text)); else e.currentTarget.blur() } else if (e.key === 'Backspace' && !text && fest.length) aendere('', fest.slice(0, -1)) }} /></label>
      {(fest.length > 0 || ideen.length > 0) && (
        <div className="begriffe">
          {fest.map((b) => <button key={begriffName(b)} type="button" className="an" aria-label={`${begriffName(b)} entfernen`} onClick={() => aendere(text, fest.filter((x) => x !== b))}>{'id' in b && <Icon name={KATALOG[b.id].icon} groesse={22} />}{begriffName(b)}<Zeichen name="zu" groesse={15} dicke={2.8} /></button>)}
          {ideen.map((k) => <button key={k.id} type="button" aria-label={`Zutat ${produktName(k)} dazunehmen`} onClick={() => dazu({ id: k.id })}><Icon name={k.icon} groesse={22} />{produktName(k)}<Zeichen name="plus" groesse={15} dicke={2.8} /></button>)}
        </div>
      )}
    </div>
  )
}

export const aufzaehlen = (w: string[]) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} und ${w.at(-1)}`)
/** Sortiert nach Zahl der getroffenen Zutaten. Gibt es Gerichte mit allen, bleiben nur die. */
export function besteTreffer<T>(liste: T[], treffer: (x: T) => { da: number; fehlt: number[] }, gesamt: number): { liste: T[]; voll: boolean; da: number } {
  const mit = liste.map((x) => ({ x, n: treffer(x).da })), da = mit.reduce((m, y) => Math.max(m, y.n), 0)
  return { liste: da ? mit.filter((y) => y.n === da).map((y) => y.x) : [], voll: da === gesamt, da }
}
