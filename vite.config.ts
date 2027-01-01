import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// base './' : die App läuft in jedem Unterordner (GitHub Pages, eigener Server, Capacitor)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['src/**/*.test.ts'] },
})
