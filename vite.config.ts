import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// base './' : die App läuft in jedem Unterordner (GitHub Pages, eigener Server, Capacitor)
export default defineConfig({
  base: './',
  plugins: [react()],
  // Lizenztexte der mitgelieferten Bibliotheken gehören zur ausgelieferten Seite
  build: { target: 'es2022', license: { fileName: 'lizenzen.txt' }, chunkSizeWarningLimit: 4000 },
  test: { include: ['src/**/*.test.ts'], testTimeout: 30_000 },
})
