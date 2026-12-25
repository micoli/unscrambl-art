import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { offlineFiles } from './tools/offlineFiles.ts'

export default defineConfig({
  // Relative, since GitHub Pages serves the game from a folder.
  base: './',
  plugins: [react(), offlineFiles()],
  test: { include: ['src/**/*.test.ts'] },
})
