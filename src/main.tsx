import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './stil.css'

createRoot(document.getElementById('app')!).render(<StrictMode><App /></StrictMode>)

// Offline-Betrieb auf eigener Adresse; in eingebetteten Seiten ist das nicht erlaubt und wird übersprungen.
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window.self)
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
