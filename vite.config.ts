import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  // GitHub Pages serves this project from /<repository-name>/, not the domain root.
  // The local dev server and non-Pages builds continue to use /.
  base: mode === 'github-pages' ? '/tasklink-marketplace/' : '/',
  plugins: [react()],
  server: { port: 5173 },
}))
